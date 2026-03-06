# Optimization V1 — Architecture Audit & Plan

**Date:** 2026-03-06
**Status:** In Progress

---

## Current Architecture Summary

- **Frontend + API:** Next.js 16 (App Router) on Vercel — all API routes run as Vercel serverless functions
- **Database:** PostgreSQL on Render, accessed via Prisma 7 with `@prisma/adapter-pg`
- **AI Engine:** Anthropic SDK (Claude Sonnet 4.6) — all calls server-side through `lib/ai/client.ts`
- **Auth:** NextAuth.js v5 (JWT strategy)
- **Client State:** React Query v5 (60s default staleTime)
- **No separate backend service** — no Express, no FastAPI

---

## Audit Findings

### API Routes: 32 endpoints across 6 areas

| Area | Endpoints | AI Calls | DB Queries | Rate Limited |
|------|-----------|----------|------------|--------------|
| AI (program gen, revision) | 2 | Yes (8192 tokens) | Yes | 10 req/60s |
| Meal Recognition (Snap & Log) | 1 | Yes (vision, 2048 tokens) | Yes | 20 req/60s |
| Consultation | 1 | Yes (1024 tokens) | Yes | 20 req/60s |
| Meal Logging | 5 | No | Yes | No |
| Workout Logging | 3 | Partial | Yes | No |
| Dashboard/Badges | 2 | Partial | Heavy (5+ queries) | No |
| Weekly Check-In | 1 | Yes (2 sequential calls) | Heavy (7 queries + 2 writes) | No |
| Profile/Account | 5 | No | Yes | No |
| Calendar/Journal | 3 | No | Yes | No |
| Notifications | 2 | No | Yes | No |

### Strengths
- All AI calls through central adapter (`lib/ai/client.ts`) — easy to swap models
- Graceful degradation (check-in succeeds even if AI fails)
- Request ID tracking across all AI operations
- Zod validation on all inputs and outputs
- Composite indexes on hot queries (userId+date, userId+status)

### Gaps Identified
1. **No connection pooling config** — PrismaPg uses defaults (~10 connections), Vercel spawns new function per request
2. **No optimistic locking** — Program model has no version field, concurrent writes silently overwrite
3. **No response streaming** — all AI calls block until full response (5-10s for program generation)
4. **No caching on /api/dashboard/today** — 5+ DB queries on every app open, no HTTP or server cache
5. **No request deduplication** — double-click sends duplicate expensive AI requests
6. **Middleware runs on all routes** — JWT re-verified even on API routes that check auth internally

---

## Optimization Priorities

### Priority 1: Connection Pooling (High Impact, Low Effort)
**Problem:** Default pool (~10 connections) exhausts under traffic spikes. Vercel serverless = 1 connection per function instance.
**Solution:** Configure explicit pool limits in `lib/db/prisma.ts` via PrismaPg pool options.

### Priority 2: Optimistic Locking on Program (High Impact, Medium Effort)
**Problem:** No `version` field on Program. Concurrent writes (double-click, simultaneous check-ins) cause data loss.
**Solution:** Add `version Int @default(0)` to Program schema. Check version in WHERE clause on updates, return 409 on conflict.

### Priority 3: Response Streaming for AI Endpoints (High UX Impact, Medium Effort)
**Problem:** All 7 AI endpoints await full response. Program generation blocks 5-10 seconds with no feedback.
**Solution:** Stream consultation/daily notes via Anthropic `stream: true` + ReadableStream. For structured JSON outputs (program gen, meal recognition), use progress indicators.

### Priority 4: Caching /api/dashboard/today (High Impact, Low Effort)
**Problem:** Most-hit endpoint runs 5 DB queries every request.
**Solution:** Increase React Query staleTime to 2-5 min for dashboard. Add Cache-Control headers. Consider `unstable_cache()` with invalidation tags.

### Priority 5: Request Deduplication (Medium Impact, Low Effort)
**Problem:** Double-click on "Generate Plan" sends two expensive AI requests.
**Solution:** Client: disable button on click + React Query mutation guards. Server: idempotency key pattern.

### Priority 6: Index Optimization (Low Impact Now, Scales Later)
**Current indexes are solid.** Add `@@unique([userId, date])` on DailyActivityLog to prevent duplicates.

### Priority 7: Middleware Thinning (Low Impact, Quick Win)
**Problem:** Middleware runs JWT verification on all requests including API routes.
**Solution:** Exclude `/api/` from middleware matcher — routes already check auth internally.

---

## Rejected Approaches

| Suggestion | Why Rejected |
|---|---|
| Switch to FastAPI (Python) | Adds second language/runtime. Node.js is already async/non-blocking. No benefit for this workload. |
| SQLAlchemy + asyncpg | Python ecosystem. Prisma + pg adapter is the JS equivalent and already async. |
| Add Redis caching | Premature. React Query + HTTP caching covers MVP. Add Redis at >10k DAU. |
| Separate backend service | Adds network hops, deployment complexity, auth duplication. Next.js API routes handle this fine. |

---

## Implementation Log

| Priority | Status | Date | Notes |
|----------|--------|------|-------|
| 1. Connection Pooling | Done | 2026-03-06 | Pool max:5, idle 30s, connect timeout 10s in lib/db/prisma.ts |
| 2. Optimistic Locking | Done | 2026-03-06 | Program.version field + updateProgramWithLock() in lib/db/optimistic-lock.ts. Applied to check-in, revise-program, approve routes. |
| 3. AI Streaming | Done | 2026-03-06 | Consultation endpoint streams via SSE. Added chatCompletionStream() to AI client, streamMealConsultation/streamWorkoutConsultation generators, SSE ReadableStream in API route, token-by-token rendering in ConsultationSheet. |
| 4. Dashboard Caching | Done | 2026-03-06 | staleTime 5min on all 3 dashboard query consumers + Cache-Control: private, max-age=60 on API response. Mutations still invalidate immediately. |
| 5. Request Deduplication | Done | 2026-03-06 | Client: all AI buttons already had disabled guards. Server: generate-program returns existing DRAFT if one exists + in-flight lock prevents concurrent AI calls per user. Check-in already had duplicate-week guard. |
| 6. Index Optimization | Done | 2026-03-06 | Upgraded @@index to @@unique on WeeklyCheckIn(userId,weekNumber) and DailyActivityLog(userId,date). Prevents duplicate entries at DB level. |
| 7. Middleware Thinning | Done | 2026-03-06 | Added `api/` to middleware matcher exclusion. All API routes have their own auth(). Also fixed latent bug: cron endpoint (send-morning) was being intercepted by middleware. |
