const CACHE_NAME = "getshreddedapp-v2";
const STATIC_ASSETS = ["/", "/home", "/calendar", "/journal", "/insights", "/profile"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// ─── Push Notifications ──────────────────────────────────

self.addEventListener("push", (event) => {
  if (!event.data) return;

  try {
    const payload = event.data.json();
    const { title, body, icon, url } = payload;

    event.waitUntil(
      self.registration.showNotification(title || "GetShreddedApp", {
        body: body || "",
        icon: icon || "/icons/icon-192x192.png",
        data: { url: url || "/home" },
      })
    );
  } catch {
    // Ignore malformed push data
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = event.notification.data?.url || "/home";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      // Focus existing window if available
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      // Open new window
      return self.clients.openWindow(url);
    })
  );
});

// ─── Offline Write Queue (IndexedDB) ─────────────────────

const QUEUE_DB_NAME = "offlineQueue";
const QUEUE_STORE = "requests";

function openQueueDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(QUEUE_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(QUEUE_STORE)) {
        const store = db.createObjectStore(QUEUE_STORE, {
          keyPath: "id",
          autoIncrement: true,
        });
        store.createIndex("url", "url", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function enqueueInSW(url, method, body) {
  return openQueueDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(QUEUE_STORE, "readwrite");
      const store = tx.objectStore(QUEUE_STORE);
      store.add({ url, method, body, createdAt: new Date().toISOString() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  });
}

function replayQueue() {
  return openQueueDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(QUEUE_STORE, "readonly");
      const store = tx.objectStore(QUEUE_STORE);
      const request = store.openCursor();
      const items = [];
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          items.push({ id: cursor.key, value: cursor.value });
          cursor.continue();
        } else {
          resolve(items);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }).then(async (items) => {
    const db = await openQueueDB();
    for (const item of items) {
      try {
        await fetch(item.value.url, {
          method: item.value.method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item.value.body),
        });
        await new Promise((resolve, reject) => {
          const tx = db.transaction(QUEUE_STORE, "readwrite");
          tx.objectStore(QUEUE_STORE).delete(item.id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
        break;
      }
    }
  });
}

// Intercept write requests to logging APIs when offline
const OFFLINE_QUEUE_PATHS = ["/api/meals", "/api/workouts", "/api/activity", "/api/check-in", "/api/journal", "/api/profile"];

self.addEventListener("sync", (event) => {
  if (event.tag === "replay-queue") {
    event.waitUntil(replayQueue());
  }
});

// ─── Fetch Strategies ────────────────────────────────────

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Intercept POST/PUT/DELETE to logging APIs when offline
  if (
    ["POST", "PUT", "DELETE"].includes(request.method) &&
    OFFLINE_QUEUE_PATHS.some((p) => url.pathname.startsWith(p))
  ) {
    event.respondWith(
      fetch(request.clone()).catch(async () => {
        // Network failed — queue for later
        try {
          const body = await request.clone().json();
          await enqueueInSW(url.pathname + url.search, request.method, body);
        } catch {
          // If body read fails, still queue without body
          await enqueueInSW(url.pathname + url.search, request.method, null);
        }

        // Register background sync if available
        if (self.registration.sync) {
          try {
            await self.registration.sync.register("replay-queue");
          } catch {
            // Background sync not supported
          }
        }

        return new Response(
          JSON.stringify({ success: true, offline: true }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        );
      })
    );
    return;
  }

  // Skip other non-GET requests
  if (request.method !== "GET") return;

  // Network-first for API calls
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Cache-first for static assets (JS, CSS, fonts, icons, images)
  if (
    url.pathname.match(/\.(js|css|woff2?|ttf|otf|svg|png|jpg|ico)$/) ||
    url.pathname.startsWith("/_next/static/")
  ) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            return response;
          })
      )
    );
    return;
  }

  // Network-first for navigation (HTML pages)
  event.respondWith(
    fetch(request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match("/")))
  );
});
