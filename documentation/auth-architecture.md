# Authentication Architecture

**Last updated:** 2026-03-01
**Platform:** GetShreddedApp PWA

---

## 1. Tech Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| Auth Framework | NextAuth.js (Auth.js v5) | 5.0.0-beta.30 |
| Password Hashing | bcryptjs | 3.0.3 |
| Input Validation | Zod | 4.3.6 |
| Email Delivery | Resend | 6.9.3 |
| Database ORM | Prisma | 7.4.2 |
| DB Adapter | @prisma/adapter-pg | — |
| Session Strategy | JWT (not database sessions) | — |

**Environment Variables:**

| Variable | Purpose |
|----------|---------|
| `NEXTAUTH_SECRET` | JWT signing secret (43-char base64) |
| `NEXTAUTH_URL` | Base URL for auth callbacks |
| `RESEND_API_KEY` | Email delivery API key |
| `DATABASE_URL` | PostgreSQL connection string |

---

## 2. User Registration Flow

**Endpoint:** `POST /api/auth/register`
**File:** `app/api/auth/register/route.ts`

### Process

1. Rate limiting check — 10 requests per 15 minutes per IP
2. Zod schema validation:
   - Name: minimum 2 characters
   - Email: valid email format
   - Password: minimum 8 characters
   - Confirm password must match
3. Check for existing account with same email
4. Hash password with **bcryptjs** (12 salt rounds)
5. Create `User` record with hashed password
6. Create associated `UserProfile` with onboarding state (step 0, incomplete)
7. Return `{ success: true, data: { id, email, name } }` (status 201)

### Validation Schema

```typescript
registerSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  password: z.string().min(8),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword);
```

---

## 3. Login / Authentication Flow

**File:** `lib/auth.ts`

### Configuration

- **Session strategy:** JWT
- **Provider:** Credentials (email + password only; OAuth deferred to v2)
- **Sign-in path:** `/login`
- **Adapter:** PrismaAdapter for NextAuth standard tables

### Process

1. `signIn("credentials", { email, password })` posts to `/api/auth/[...nextauth]`
2. Rate limiting — 10 requests per 15 minutes per IP
3. Zod validation of email and password
4. Database lookup: `prisma.user.findUnique({ where: { email, deletedAt: null } })`
   - Soft-deleted accounts are excluded
5. Password comparison: `bcrypt.compare(password, user.passwordHash)`
6. On success: JWT generated with `{ id, email, name }` payload
7. Token stored in secure HttpOnly cookie

---

## 4. Session Management & JWT Handling

### JWT Callbacks

**Token creation (first login):**

```typescript
jwt({ token, user }) {
  if (user) {
    token.id = user.id;
  }
  return token;
}
```

**Token validation (subsequent requests):**

```typescript
jwt({ token }) {
  // Check if token was invalidated
  const dbUser = await prisma.user.findUnique({
    where: { id: token.id },
    select: { tokenInvalidatedAt: true },
  });

  if (
    dbUser?.tokenInvalidatedAt &&
    dbUser.tokenInvalidatedAt.getTime() / 1000 > token.iat
  ) {
    throw new Error("Session invalidated");
  }
  return token;
}
```

**Session enrichment:**

```typescript
session({ session, token }) {
  session.user.id = token.id;
  return session;
}
```

### Cookie Configuration

| Setting | Value |
|---------|-------|
| HttpOnly | `true` (inaccessible to JavaScript) |
| Secure | `true` in production (HTTPS only) |
| SameSite | `strict` (CSRF protection) |
| Domain | Inferred from `NEXTAUTH_URL` |

---

## 5. Route Protection (Middleware)

**File:** `middleware.ts`

### Public Routes (no auth required)

- `/login`
- `/signup`
- `/forgot-password`
- `/reset-password`
- `/api/auth/*`

### Protection Logic

```typescript
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public paths
  if (publicPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // Verify JWT token (no database call)
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
    secureCookie: req.nextUrl.protocol === "https:",
  });

  if (!token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}
```

### Matcher

```typescript
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
```

---

## 6. Token Invalidation

**Database column:** `User.tokenInvalidatedAt` (DateTime, nullable)

### Mechanism

1. Set `User.tokenInvalidatedAt = new Date()` when invalidation is triggered
2. On every request, the JWT callback compares:
   - Token's `iat` (issued-at timestamp) vs `tokenInvalidatedAt`
   - If `iat < tokenInvalidatedAt`, the token is rejected
3. User must re-authenticate to get a new token

### Example Timeline

| Time | Event |
|------|-------|
| 14:00 | User logs in (token `iat = 14:00`) |
| 14:05 | Password reset triggers `tokenInvalidatedAt = 14:05` |
| 14:06 | Request with old token rejected (`14:00 < 14:05`) |
| 14:07 | User logs in again (new token `iat = 14:07`, valid) |

---

## 7. Password Reset Flow

### Step 1: Request Reset

**Endpoint:** `POST /api/auth/forgot-password`
**File:** `app/api/auth/forgot-password/route.ts`

1. Rate limiting (10 req / 15 min per IP)
2. Validate email via `forgotPasswordSchema`
3. Look up user by email (exclude soft-deleted)
4. Generate token: `randomUUID()`
5. Hash token: `createHash("sha256").update(rawToken).digest("hex")`
6. Delete any existing reset tokens for this email
7. Store hashed token in `VerificationToken` table (1-hour expiry)
8. Send reset email via Resend with raw token in URL
9. **Always return 200 OK** — prevents email enumeration

### Step 2: Reset Password

**Endpoint:** `POST /api/auth/reset-password`
**File:** `app/api/auth/reset-password/route.ts`

1. Rate limiting (10 req / 15 min per IP)
2. Validate token and new password via `resetPasswordSchema`
3. Hash submitted token with SHA-256
4. Look up hashed token in `VerificationToken` table
5. Verify token exists and hasn't expired
6. Hash new password with bcryptjs (12 salt rounds)
7. Update user's `passwordHash`
8. Delete the used token (one-time use)
9. Return success

### Token Security

| Property | Implementation |
|----------|---------------|
| Storage | SHA-256 hash in database (raw token only in email) |
| Expiry | 1 hour from creation |
| Usage | One-time (deleted after successful reset) |
| Scope | Tied to email address as identifier |

---

## 8. Rate Limiting

**File:** `lib/utils/rate-limit.ts`

### Implementation

Custom in-memory sliding-window rate limiter with per-IP tracking.

```typescript
createRateLimiter({ windowMs, maxRequests })
```

Stale entries cleaned every 60 seconds via `setInterval`.

### Limiter Instances

| Limiter | Window | Max Requests | Applied To |
|---------|--------|-------------|------------|
| `authLimiter` | 15 min | 10 | Signup, login, forgot/reset password |
| `aiLimiter` | 1 min | 10 | AI inference (standard) |
| `aiHighLimiter` | 1 min | 20 | AI inference (high-throughput) |

### IP Extraction

```typescript
function getClientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}
```

### Rate Limit Response

```
Status: 429 Too Many Requests
Headers: { "Retry-After": "<seconds>" }
Body: { success: false, error: "Too many requests" }
```

---

## 9. Security Summary

### Password Security

- **Algorithm:** bcryptjs with 12 salt rounds
- **Comparison:** Timing-safe via `bcrypt.compare()`

### Email Enumeration Prevention

- Forgot password returns 200 OK regardless of whether email exists
- Generic message: "If an account with that email exists, a reset link has been sent."

### Token & Session Security

- JWT signed with 43-character base64 secret
- HttpOnly cookies (no JavaScript access)
- Secure flag in production (HTTPS only)
- SameSite strict (CSRF protection)
- Token invalidation infrastructure for per-user revocation

### Database

- Soft-delete users (`deletedAt` timestamp)
- Auth queries exclude deleted users: `{ email, deletedAt: null }`

### Input Validation

- Zod schema validation on all auth endpoints
- No unvalidated data reaches the database

---

## 10. Database Schema (Auth-Related)

```
User
  id                  String    UUID, PK
  name                String?
  email               String    unique
  emailVerified       DateTime?
  passwordHash        String?   bcrypt hash
  deletedAt           DateTime? soft-delete flag
  tokenInvalidatedAt  DateTime? token revocation
  createdAt           DateTime
  updatedAt           DateTime

Account (for future OAuth)
  id                  String    UUID, PK
  userId              String    FK -> User
  type                String
  provider            String
  providerAccountId   String
  refresh_token       String?
  access_token        String?
  expires_at          Int?
  @@unique([provider, providerAccountId])

Session (not used — JWT strategy)
  id                  String    UUID, PK
  sessionToken        String    unique
  userId              String    FK -> User
  expires             DateTime

VerificationToken (password reset)
  identifier          String    email address
  token               String    SHA-256 hash, unique
  expires             DateTime
  @@unique([identifier, token])

UserProfile
  id                  String    UUID, PK
  userId              String    unique FK -> User
  onboardingStep      Int
  onboardingComplete  Boolean
  ...profile fields
```

---

## 11. Client-Side Auth Components

| Component | File | Purpose |
|-----------|------|---------|
| LoginForm | `components/features/auth/LoginForm.tsx` | Email/password login, auto-redirect to `/onboarding` |
| SignupForm | `components/features/auth/SignupForm.tsx` | Registration + auto sign-in |
| ForgotPasswordForm | `components/features/auth/ForgotPasswordForm.tsx` | Email input, shows confirmation |
| ResetPasswordForm | `components/features/auth/ResetPasswordForm.tsx` | Token from URL, new password input |

---

## 12. Deployment

| Layer | Service |
|-------|---------|
| Frontend | Vercel (https://elixyr.life) |
| Backend | Vercel (Next.js API routes) |
| Database | PostgreSQL on Render (encryption at rest) |
| Email | Resend API |

**Notes:**
- `NEXTAUTH_URL` must match the exact deployment domain
- Rate limiter is in-memory (resets on cold start) — acceptable for MVP
- All traffic over HTTPS (enforced by Vercel)

---

## 13. Known Gaps & Future Work

| Gap | Status |
|-----|--------|
| Email verification on signup | Not implemented — accounts created unverified |
| Active session logout | `tokenInvalidatedAt` ready but not wired to logout |
| Refresh token rotation | Not implemented (JWT strategy) |
| Two-factor authentication | Not implemented |
| OAuth providers (Google, GitHub) | Schema ready, no providers configured |
| Persistent rate limiting | In-memory only, resets on deploy/restart |
