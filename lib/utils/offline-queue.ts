const DB_NAME = "offlineQueue";
const DB_VERSION = 1;
const STORE_NAME = "requests";

interface QueuedRequest {
  url: string;
  method: string;
  body: unknown;
  createdAt: string;
}

function openQueueDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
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

export async function enqueueRequest(
  url: string,
  method: string,
  body: unknown
): Promise<void> {
  const db = await openQueueDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.add({ url, method, body, createdAt: new Date().toISOString() } satisfies QueuedRequest);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function dequeueAll(): Promise<number> {
  const db = await openQueueDB();

  const items = await new Promise<{ id: number; value: QueuedRequest }[]>(
    (resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const request = store.openCursor();
      const results: { id: number; value: QueuedRequest }[] = [];

      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          results.push({ id: cursor.key as number, value: cursor.value as QueuedRequest });
          cursor.continue();
        } else {
          resolve(results);
        }
      };
      request.onerror = () => reject(request.error);
    }
  );

  let replayed = 0;

  for (const item of items) {
    try {
      await fetch(item.value.url, {
        method: item.value.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item.value.body),
      });

      // Delete on successful replay
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        store.delete(item.id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });

      replayed++;
    } catch {
      // Stop replaying if a request fails (likely still offline)
      break;
    }
  }

  return replayed;
}

export async function getQueueCount(): Promise<number> {
  const db = await openQueueDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.count();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
