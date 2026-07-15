# Project: GetShreddedApp — AI-Powered Body Recomposition Coach

See @PRD.md for the full product requirements document.

## Core Philosophy
- **Build for Speed:** Prioritize MVP features over scalability. Ship a working PWA fast.
- **Minimal Dependencies:** Use built-in browser APIs and our specific stack. Do not add libraries without checking if the stack already covers the need.
- **YAGNI:** Do not add features, abstractions, or infrastructure until they are required by the current sprint. The PRD's v2 features (educational content, wearable integration, social features, native mobile apps) are explicitly out of scope.
- **Agile Sprints:** Work is organized in 1-week sprints. Each sprint delivers a vertical slice of user-facing functionality that can be demo'd. Refer to the Current Focus section for active sprint goals.

## Technical Stack
- **Frontend:** Next.js (App Router) deployed on Vercel. Use React Server Components where possible; client components only when interactivity requires it.
- **Styling:** Tailwind CSS. Use shadcn/ui for base component primitives. Do not install other UI component libraries.
- **Backend:** Next.js API routes on Vercel (serverless). Keep it simple.
- **Database:** PostgreSQL on Neon (via the Vercel Marketplace). Use Prisma as ORM. Use the pooled `DATABASE_URL` at runtime.
- **Authentication:** NextAuth.js (Auth.js v5). Email/password for MVP; OAuth providers are v2.
- **AI/LLM:** OpenRouter (OpenAI-compatible HTTP API) via `lib/ai/client.ts`. Models are configurable through `OPENROUTER_MODEL` (text) and `OPENROUTER_VISION_MODEL` (vision) env vars — defaults are open models (Qwen3-235B for text, Qwen3-VL-32B for vision). Do not add provider SDKs; call OpenRouter through the shared client.
- **Image Recognition:** A vision-capable OpenRouter model (`OPENROUTER_VISION_MODEL`) for Snap & Log meal photo analysis. Send base64 images via `chatCompletionWithImage` in `lib/ai/client.ts`.
- **State Management:** React Context + `useReducer` for global state (user profile, active program). No Redux, Zustand, or Jotai.
- **Package Manager:** npm. Do not use yarn, pnpm, or bun.

## Code Conventions
- **Components:** Functional components with TypeScript. No class components.
- **Naming:** PascalCase for components (`MealLogger.tsx`), camelCase for utilities (`calculateMacros.ts`), kebab-case for routes and CSS classes.
- **Imports:** Use `@/` path alias for all project imports. Destructure when possible.
- **Data Fetching:** Server Components fetch data directly. Client components use React Query (`@tanstack/react-query`) for server state. Do not use `useEffect` + `fetch` for data loading.
- **API Routes:** All AI interactions go through server-side API routes — never expose the OpenRouter API key to the client.
- **Types:** Define shared types in `/lib/types/`. Colocate component-specific types in the component file. Do not use `any`.
- **Error Handling:** Use error boundaries for UI. API routes return structured `{ success, data, error }` responses.

## Project Structure
```
/app                    → Next.js App Router pages and layouts
  /api                  → API routes (AI endpoints, auth, data)
  /(auth)               → Login, signup, onboarding pages
  /(dashboard)          → Main app pages (home, calendar, journal, insights, profile)
/components
  /ui                   → shadcn/ui primitives and shared UI components
  /features             → Feature-specific components (meal-logger, workout-tracker, program-calendar, etc.)
  /onboarding           → Onboarding flow components (questions, program review)
/lib
  /ai                   → AI agent logic: prompt templates, program generation, coaching responses
  /types                → Shared TypeScript types and Zod schemas
  /utils                → Pure utility functions (macro calculations, date helpers, unit conversions)
  /db                   → Prisma client, database queries, data access layer
  /constants            → App-wide constants (activity levels, macro ratios, coaching tones)
/hooks                  → Custom React hooks
/prisma                 → Prisma schema and migrations
/public                 → Static assets, PWA manifest, icons
```

## Build & Dev Commands
```bash
npm run dev             # Start dev server (Next.js)
npm run build           # Production build
npm run lint            # ESLint
npm run typecheck       # TypeScript type checking (tsc --noEmit)
npx prisma migrate dev  # Run database migrations
npx prisma generate     # Regenerate Prisma client after schema changes
npx prisma studio       # Open Prisma Studio (DB browser)
```

IMPORTANT: After making code changes, always run `npm run typecheck` and `npm run lint` to verify. Fix any errors before considering the task complete.

## Testing
- No unit tests for MVP. Verify features by manual testing and visual inspection.
- Use the `webapp-testing` skill for Playwright-based visual verification of UI flows (onboarding, dashboard, logging). Run `python .claude/skills/webapp-testing/scripts/with_server.py --help` to see usage.
- For AI-related features, log prompts and responses to the console during development for debugging.
- When implementing API routes, test with `curl` or the built-in Next.js route testing.
- Add `data-testid` attributes to key interactive elements for reliable Playwright selector targeting.

## AI Agent Guidelines
- All prompts sent to the model are defined in `/lib/ai/`. Do not write prompt strings inline in components or API routes.
- System prompts MUST include the agent boundary rules from PRD Section 6.2: no medical advice, no calories below safe minimums (1200 kcal women / 1500 kcal men), no supplement/medication recommendations.
- The coaching tone (science coach, motivational trainer, calm mentor) is stored in the user profile and injected into every prompt's system message.
- Log all AI interactions (prompt + response) for observability. Use structured logging with request IDs.

## Database Conventions
- All tables use `id` (UUID) as primary key, plus `createdAt` and `updatedAt` timestamps.
- User health data (weight, body fat, measurements) is stored as time-series entries, never overwritten.
- Soft-delete user accounts; hard-delete health data on user request (GDPR compliance).

## Current Focus (Sprint Backlog)
1. [ ] Set up Next.js project with Tailwind, shadcn/ui, and Prisma
2. [ ] Implement auth flow (signup, login, session management)
3. [ ] Build onboarding data collection UI (profile form, interactive Q&A)
4. [ ] Design and migrate database schema (users, programs, meals, workouts, weekly check-ins)
5. [ ] Integrate Anthropic SDK and build first AI endpoint (program generation from onboarding data)

## Constraints & Rules
- Do NOT suggest adding Redux, Zustand, MobX, or other state management libraries.
- Do NOT add unit testing frameworks yet. Focus on manual verification for MVP speed.
- Do NOT implement v2 features (educational content, wearables, social, native apps, meal planning).
- Route all LLM calls through OpenRouter via `lib/ai/client.ts`. Do not add provider SDKs (Anthropic, OpenAI) — the client speaks OpenRouter's OpenAI-compatible HTTP API directly.
- Always check `/lib/utils/` before writing a new helper function.
- Always check `/components/ui/` before creating a new base component — shadcn/ui likely has it.
- Keep the OpenRouter API key server-side only. Never call `lib/ai/client.ts` from client components.
- All health data must be encrypted in transit (HTTPS enforced). Database encryption at rest is handled by Neon's managed PostgreSQL.
