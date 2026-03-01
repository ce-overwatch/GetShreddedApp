# Sign In with Google — OAuth 2.0

## Why We Create OAuth 2.0 Credentials in Google Cloud Console

Google doesn't let random websites display "Sign in with Google" and access user data. You need to **register your app with Google** first. This is what creating OAuth 2.0 credentials does — it tells Google:

> "There's a web app at `localhost:3000` (and later your production domain) that wants to identify users via their Google account. Here's its name, here's where it's allowed to redirect back to."

Google gives you back two values:

- **Client ID** (`AUTH_GOOGLE_ID`) — A public identifier. Think of it as your app's "name tag" when talking to Google. It's embedded in the authorization URL that users get redirected to. Google uses it to look up which app is requesting access, what it's called, and what permissions it asked for (to show the consent screen).

- **Client Secret** (`AUTH_GOOGLE_SECRET`) — A private key that **only your server knows**. It proves to Google that the token exchange request is actually coming from your app's backend, not from someone who intercepted the Client ID (which is visible in URLs). This never leaves your server.

---

## The Full Flow, Step by Step

Here's exactly what happens when a user clicks "Continue with Google" on the login page:

```
User's Browser              Your Server (NextAuth)              Google's Servers
     |                              |                                  |
     |  1. Click "Continue          |                                  |
     |     with Google"             |                                  |
     |----------------------------->|                                  |
     |                              |                                  |
     |  2. Redirect to Google       |                                  |
     |     with Client ID           |                                  |
     |<-----------------------------|                                  |
     |                                                                 |
     |  3. Browser goes to Google's consent screen                     |
     |---------------------------------------------------------------->|
     |                                                                 |
     |  4. User signs into Google, clicks "Allow"                      |
     |                                                                 |
     |  5. Google redirects back with authorization CODE               |
     |<----------------------------------------------------------------|
     |                                                                 |
     |  6. Browser hits your callback URL                              |
     |     /api/auth/callback/google?code=abc123                       |
     |----------------------------->|                                  |
     |                              |                                  |
     |                              |  7. Server sends code +          |
     |                              |     Client ID + Client Secret    |
     |                              |     to Google's token endpoint   |
     |                              |--------------------------------->|
     |                              |                                  |
     |                              |  8. Google verifies everything,  |
     |                              |     returns access_token +       |
     |                              |     id_token (with user's email, |
     |                              |     name, profile picture)       |
     |                              |<---------------------------------|
     |                              |                                  |
     |                              |  9. NextAuth extracts user info  |
     |                              |     from id_token, creates/finds |
     |                              |     User + Account in DB,        |
     |                              |     creates JWT session          |
     |                              |                                  |
     | 10. Set session cookie,      |                                  |
     |     redirect to /home        |                                  |
     |<-----------------------------|                                  |
```

### Step 1-2: The Click

When the user clicks the button, it calls `signIn("google", { callbackUrl: "/home" })`. NextAuth constructs a URL like:

```
https://accounts.google.com/o/oauth2/v2/auth?
  client_id=YOUR_AUTH_GOOGLE_ID&
  redirect_uri=http://localhost:3000/api/auth/callback/google&
  response_type=code&
  scope=openid+email+profile&
  state=random_csrf_token
```

The browser is redirected there.

### Step 3-4: Google's Consent Screen

Google sees the `client_id`, looks it up in their database, and shows the user a consent screen: *"GetShreddedApp wants to access your email and profile info. Allow?"* The user signs into their Google account (if not already) and clicks Allow.

### Step 5-6: The Authorization Code

Google redirects the browser back to the registered callback URL:

```
http://localhost:3000/api/auth/callback/google?code=4/0abc123...&state=random_csrf_token
```

This `code` is a **one-time-use, short-lived token** (expires in ~10 minutes). It's useless on its own — it can only be exchanged for real tokens by someone who also has the Client Secret.

### Step 7-8: The Token Exchange (Server-Side)

This is why the Client Secret matters. The NextAuth server makes a **backend-to-backend** POST request to Google:

```
POST https://oauth2.googleapis.com/token
  client_id=YOUR_AUTH_GOOGLE_ID
  client_secret=YOUR_AUTH_GOOGLE_SECRET
  code=4/0abc123...
  redirect_uri=http://localhost:3000/api/auth/callback/google
  grant_type=authorization_code
```

Google verifies:
- The `client_id` and `client_secret` match (proves it's really your app)
- The `code` is valid and hasn't been used before
- The `redirect_uri` matches what was registered

If everything checks out, Google returns:
- `access_token` — for calling Google APIs on behalf of the user (we don't need this)
- `id_token` — a signed JWT containing the user's email, name, and profile picture

### Step 9: NextAuth Does the Database Work

This is where the code in `lib/auth.ts` kicks in:

1. NextAuth decodes the `id_token` and extracts `{ email, name, image }`
2. The **PrismaAdapter** checks: does a User with this email exist?
   - **New user:** Creates a `User` record + an `Account` record with `provider: "google"` and `providerAccountId` (Google's user ID)
   - **Existing user** (signed up with email/password earlier): Because we set `allowDangerousEmailAccountLinking: true`, it creates an `Account` record linked to the existing `User` — no duplicate user
3. The `signIn` callback fires: checks if a `UserProfile` exists for this user. If not (first-time Google user), it creates one with `onboardingStep: 0, onboardingComplete: false`
4. NextAuth creates a JWT session token (same as the credentials flow)

### Step 10: Session Cookie Set

The browser receives a session cookie and gets redirected to `/home`. The existing middleware checks `onboardingComplete` — if false, it redirects to `/onboarding`.

---

## Why the neckar@gmail.com Account Specifically

The Google Cloud Console account used to create credentials is the **developer/owner account**. It:

- Owns the OAuth consent screen configuration
- Controls which domains are authorized
- Manages the app's verification status with Google
- Receives billing/quota notifications if you ever hit API limits

It has **nothing to do with end users**. Users sign in with their own Google accounts. The credentials created are for the *app*, not for any specific user. Any Google account that has access to a Google Cloud project could be used — `neckar@gmail.com` is simply the account that owns the GCP project.

---

## What Gets Stored in the Database

After a Google sign-in, the database contains:

| Table | Key Fields |
|-------|-----------|
| `User` | `id`, `name` (from Google profile), `email` (from Google), `image` (Google avatar URL), `passwordHash: null` (no password — they used OAuth) |
| `Account` | `userId` (FK to User), `provider: "google"`, `providerAccountId: "1148..."` (Google's ID), `access_token`, `id_token`, `expires_at` |
| `UserProfile` | `userId` (FK to User), `onboardingStep: 0`, `onboardingComplete: false` |

---

## Account Linking Behavior

| Scenario | Result |
|----------|--------|
| Sign up email/password, later sign in with Google (same email) | Accounts linked, same User |
| Sign up with Google, try email/password login | Won't work (no password set). Could add "set password" flow later |
| Sign up with Google, sign in with Google again | Works, same User |

---

## Security Model Summary

- The **Client ID** is semi-public (visible in redirect URLs) — knowing it alone isn't enough to do anything
- The **Client Secret** stays on the server, never sent to the browser — it proves server-to-server requests are legitimate
- The **authorization code** is one-time-use and only valuable with the secret
- Users never give the app their Google password — Google handles authentication entirely on their own domain
- The `allowDangerousEmailAccountLinking` flag is safe because Google guarantees verified emails — there's no risk of someone claiming an email they don't own

---

## Setup Prerequisites

1. **Google Cloud Console** (APIs & Services > Credentials) — Create OAuth 2.0 Client ID
   - Type: "Web application"
   - Authorized JavaScript origins: `http://localhost:3000` + production domain
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google` + production URL
   - Set up OAuth consent screen (app name, scopes: `email`, `profile`, `openid`)
2. **Environment variables** — add to `.env.local` (and Vercel for production):
   ```
   AUTH_GOOGLE_ID=<client-id>
   AUTH_GOOGLE_SECRET=<client-secret>
   ```

---

## Implementation Files

| File | Purpose |
|------|---------|
| `lib/auth.ts` | Google provider config + `signIn` callback for auto-creating UserProfile |
| `components/ui/GoogleIcon.tsx` | Official Google "G" multicolor SVG icon |
| `components/features/auth/LoginForm.tsx` | "Continue with Google" button + "or" divider |
| `components/features/auth/SignupForm.tsx` | Same pattern as login |
| `lib/i18n/messages/en.ts` | English translations (`continueWithGoogle`, `orDivider`) |
| `lib/i18n/messages/ru.ts` | Russian translations |
