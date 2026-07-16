# Dream You — Design Specification

**Date:** 2026-07-16
**Status:** Draft for review
**Supersedes:** GetShreddedApp PWA (PRD.md) as the product direction; the PWA will be sunset.

---

## 1. Vision & North Star

Dream You is a coaching agent that lives in WhatsApp as a contact you talk to like a friend — free-language text and voice, photos of your food, no app, no forms. It helps people become the version of themselves they see in their dreams, starting with the narrow but concrete theater of body composition.

**The endgame is systems, not prescriptions.** The hard part of changing your body is not knowing what to eat — it is putting the systems in place that make good choices automatic. The product's deliverable is an installed set of habits; the body-fat percentage is the byproduct.

**North star:** to give a person the ability to look at themselves and be happy about what they see.

## 2. Product Principles (non-negotiable)

1. **Knowledge and encouragement — never medical or professional counseling.** We have neither the tools nor the legal capability to provide medical, psychological, or dietetic treatment. This boundary is stated warmly at onboarding, enforced in code and policy, and no persona, rigidity setting, or user request overrides it.
2. **Reality always wins.** The plan adapts to the user's actual life. The HOW (meals, timing, training style, habit design) flexes freely; the WHAT (the approved goal and safe rate of progress) changes only through an explicit renegotiation conversation.
3. **The user chooses how hard the coach fights for the standard.** Rigidity (1–5) is set at goal approval and governs how much resistance the coach offers before accepting a lowered standard. It is always revisable — by conversation.
4. **Systems first, numbers second.** Leading metrics are habit adherence and habit fit; weight and body fat are lagging validation.
5. **Memory is the moat; the model is a commodity.** Everything durable lives in our store; any tool-calling model can drive the coach. No provider-native memory features, ever.
6. **Safety floors are code, not prompts.** Calorie minimums (1200 kcal women / 1500 kcal men, size-adjusted), maximum deficit rates, and escalation triggers cannot be compiled away.
7. **The coach never goes silent and never stack-traces.** Every failure path ends in a persona-consistent message and an internal alert.

## 3. Users & Launch Plan

- **Audiences:** (a) founder's Israel personal network; (b) two longevity influencers (1M+ followers each), one in Tel Aviv, one in Miami, committed from day 1.
- **Positioning:** body recomposition, longevity-framed. Muscle mass, metabolic health, and body composition presented as the physical foundation of healthspan — "the physical foundation of the dream you." Vocabulary spans "reach 15% body fat" and "build muscle for the decades ahead."
- **Launch shape: capped + staggered cohorts.** Tel Aviv first, Miami 1–2 weeks later. Invite waves per influencer (e.g., 250 → 1,000 → open) with a waitlist absorbing overflow (FIFO auto-admission as capacity and WhatsApp messaging tier grow). Rationale: WhatsApp business-initiated messaging starts tier-limited (~250/day), costs are uncapped on a free product, and D30 cohort measurement needs clean waves.
- **Attribution:** each influencer and wave gets a distinct wa.me deep link with a pre-filled ref token in the first message. Weekly per-cohort digest for the influencers (activation, D7/D30, notable wins).
- **Localization:** Hebrew + English at launch. Locale and unit system (metric/imperial) inferred from phone country code and first-message language, then confirmed. Miami implies imperial units and US timezones; Tel Aviv implies Hebrew conversation quality as a launch requirement.

## 4. Success Metrics

| Metric | Role | Definition |
|---|---|---|
| D30 conversation retention | **Business gate** | Share of users (per cohort) who completed goal approval and are still exchanging messages 30 days later, unprompted by the founder. Target ≥40% of first ~50 onboarded, measurable ~6 weeks post-launch. |
| Activation | Funnel health | Goal approved + first system installed within 48h of first message. |
| Habits alive at 3+ weeks | **North-star proxy** | Count of systems per active user that have survived ≥3 weeks. |
| Nudge answer rate | Annoyance detector | Replies / business-initiated nudges; drives adaptive back-off. |
| Cost per active user per week | Unit economics | All provider costs (LLM, STT, TTS, templates) rolled up nightly. |
| Safety escalations | Duty of care | Count + review of `escalate_safety` events. |

A light monthly reflection ritual in-conversation provides the qualitative pulse of the north star ("am I starting to like what I see").

## 5. Product Design

### 5.1 Onboarding (conversation, not form)

First 48 hours: consent (what we store, why, deletion rights) and the boundary sentence, stated warmly once → dream-you conversation (who do you want to see) → concrete body-comp starting goal → **goal approval ceremony** ("this is the standard you're asking me to hold you to"), where rigidity 1–5 is chosen → persona selection → **system #1 installed before hour 48**. Profile facts (height, activity, eating context) are gathered progressively across week one, never interrogated. Under-18s and users disclosing conditions requiring medical supervision are excluded (warm off-ramp).

### 5.2 Personas

- **Architecture: archetype × customization.** Catalog of original-IP archetypes (Drill Sergeant, Spirit Animal with animal sub-choice, Anime Mentor, Superhero archetypes, Zen Monk, Science Nerd, Hype Best-Friend, Big Sibling; catalog grows over time as content work). Each archetype = system-prompt register + default voice + style norms.
- **Sub-selection:** archetypes expose a slot (which animal, which hero archetype) that the agent embodies with substance.
- **Free-form customization:** users name their coach, describe the personality they want, tune emoji density/length/language mixing — stored as `persona_config` + style notes injected into the system prompt. **The persona is itself memory** and deepens over time.
- **Rigidity is orthogonal to persona** — a gentle voice can hold a hard line.
- **Persona switching as re-engagement** — a cold user can be offered a persona refresh.
- **IP guardrail:** the catalog, marketing, and voice casting contain only original characters we own. Branded characters (Disney, Marvel/DC, named anime characters) never appear in the catalog, onboarding menus, marketing, or voices. User-directed free-text customization in a private chat is the user's own; we do not promote it.
  - *Documented exception:* Nikki — the founder's friend, not a customer, no business relationship — receives a private "Stitch"-styled persona on an internal test build that never matures to production, is allowlisted to her number, and stays out of screenshots, demos, and marketing.

### 5.3 Persona visual identity

WhatsApp constraint: one profile photo per business number (global, not per-user). Therefore:
- Contact avatar = Dream You brand mark.
- **Persona portrait card** (original character art, per archetype and meaningful sub-choices) sent at persona selection; users may save the contact with it locally.
- **Signature glyph opens every message** (🪖, chosen animal emoji, …) — persistent visual identity in chat lists, notifications, previews.
- **Persona sticker packs** (Cloud API supports stickers) used at emotional beats.
- **All owned image surfaces** (progress charts, weekly recaps, goal-contract card) rendered with persona art/frame/palette.
- Production implication: a character-art content pipeline (portrait + stickers + chart frame per archetype, coherent original style) with long lead time — commissioned at project start.

### 5.4 Conversation lifecycle & nudge engine

- **Webhook → durable per-user conversation workflow** (see §6). Going quiet is a state: re-engagement follows persona + rigidity, decays gracefully (→ weekly → monthly → "I'll be here"), and a returning user is greeted by a coach that remembers everything. Explicit opt-out is honored immediately and permanently.
- **Nudge engine is a budget allocator, not a broadcaster.** Priorities: safety follow-ups > day-2/3 activation > habit cue check-ins > re-engagement > celebrations. Lowest-priority nudges don't fire when the daily tier budget is spent.
- **24-hour window logic:** in-window → free-form persona prose (free). Out-of-window → pre-approved template messages (paid, tier-capped) with a quick-reply button that reopens the free-form window. Small per-persona template sets pre-approved with Meta.
- Timezone-aware quiet hours; adaptive back-off on ignored nudges; "nudge me less/more" stored and obeyed unconditionally.
- Agent can schedule its own follow-ups (`schedule_checkin`), e.g., "I'll ask how the knee feels Thursday."

### 5.5 Voice (full duplex, v1)

- **In:** voice note → STT (auto language detection incl. Hebrew/English code-switching) → treated as text with `modality: voice`. Failure degrades honestly ("couldn't catch that — mind typing it?").
- **Out:** modality mirroring by default (voice⇄voice, text⇄text), user-overridable. TTS-bound replies drafted as speakable prose; long analyses split into a spoken summary + text/chart details. Persona-matched voices per language (voice palette, 2–3 options per archetype per language).
- **Per-user daily TTS budget** with graceful in-persona fallback to text — voice economics at influencer scale are material (~$0.10–0.30/generated minute).

### 5.6 Meal photos & logging

Photo → vision analysis (items, portions, macros, confidence) → contextual reply (how it fits today) → structured observation. Opportunistic logging from plain conversation ("had shakshuka at my mom's") with low-confidence flagging. Barcode/text lookups via USDA + Open Food Facts (ported clients).

## 6. Architecture

### 6.1 Platform

One greenfield repo, deployed on **Vercel Pro** (800s fluid functions GA; CPU billing pauses during LLM waits; per-minute cron; Workflows GA). No always-on servers. Neon Postgres (+pgvector) + Prisma persist. Discipline: agent/tool code stays platform-agnostic (plain AI SDK, thin workflow wrappers) — the Workflow SDK's open-source Postgres backend is the exit hatch.

### 6.2 Runtime surfaces

1. **Webhook route** (`/api/whatsapp/webhook`): verify Meta signature, dedupe (idempotency on message ID), persist raw message, ack in milliseconds, resume-or-start the user's conversation workflow (hook token = WhatsApp user ID).
2. **Conversation workflow** (durable, one live run per user): normalize input (media download, STT) → assemble Tier-1 context → run agent loop → post-process (TTS, chart render) → send → distill (episode summary, insight extraction, observations) → park on hook. Per-step retries around the three flaky externals (STT, OpenRouter, Meta send). Messages arriving mid-run queue into the hook; nothing is dropped.
3. **Nudge scheduler** (cron → small workflows): timezone-aware, tier-budget-aware, window-aware (template vs free-form), persona-flavored.
4. **Background jobs** (cron → workflows): nightly plan re-fit sweep, episode summarization backfill, cost aggregation, cohort metrics.

### 6.3 Data model (core tables)

- `users` — WhatsApp ID, name, locale, units, timezone, persona_config, rigidity, cohort/invite attribution, consent flags, state (waitlisted/active/paused/opted_out).
- `goals` — approved goals, status, full supersession history.
- `messages` — full transcript: direction, modality, media refs, provenance anchor for everything downstream.
- `observations` — append-only typed events (meal, weight, workout, habit_event, subjective) with structured payload, **confidence**, and **source message ID**. The adaptation loop reads only from here.
- `plan_versions` — the invisible plan, versioned, with machine-readable deltas and human-readable rationale.
- `systems` — active/graduated/retired habits: cue, routine, identity line, health status, age.
- `insights` — distilled durable facts with embeddings (pgvector), active/superseded status, source references.
- `episodes` — conversation-segment summaries with embeddings.
- `invites` / `waitlist` — waves per cohort, ref tokens, FIFO admission.
- `cost_events` — per-user, per-provider spend.

Two invariants: everything the agent believes is **reconstructable from `messages` + `observations`** (re-distillation repairs memory), and **no table records which model produced it** (model swaps touch zero schema).

### 6.4 Memory layer (the moat)

Five memory types: profile (structured, slow), observations (time series), plan state (versioned), conversational (raw recent + episode summaries), insights (distilled facts). Dual write path: explicit agent tools during conversation + background distillation after each episode (catches what the agent didn't think to save). Contradictions resolve by supersession with history — never silent overwrite.

**Two-tier retrieval:**
- **Tier 1 — deterministic context assembly on every message** (code, not model judgment): profile + locale/units, active goals + rigidity, plan summary + today's targets, today's observations, active systems + health, open loops, last ~20 turns, persona prompt. Guaranteed floor knowledge, immune to model swaps. Budget ~2–3k tokens.
- **Tier 2 — recall tools**: `search_memory` (pgvector + keyword + time-window over insights/episodes — **semantic recall ships in v1**), `get_observations(type, range)`, `get_plan_history`.

### 6.5 Agent core

AI SDK 7 `ToolLoopAgent`, ~12 tools:

| Group | Tools |
|---|---|
| Memory | `search_memory`, `get_observations`, `remember`, `update_profile` |
| Nutrition | `analyze_meal_photo`, `lookup_food`, `log_meal` / `log_weight` / `log_workout` |
| Plan | `get_plan(detail_level)`, `request_plan_refit(reason)` — the agent requests, never mutates; `render_progress_chart` |
| Ops | `schedule_checkin`, `escalate_safety(category)` |

Personas = prompt register + voice + style norms; rigidity injected as explicit behavioral policy; both DB-stored and conversation-changeable.

### 6.6 Model registry (pluggability)

Named, env-configurable slots — `agent`, `vision`, `distiller`, `embedder`, `stt`, `tts` — each a provider+model pair behind the AI SDK interface, with per-slot fallback chains. Providers at launch: OpenRouter (agent text + vision; pin `provider.order` to hosts with reliable tool-call parsing, `require_parameters: true`), Groq Whisper (STT), ElevenLabs multilingual (TTS), embeddings slot TBD at implementation. **No provider-native memory features.** Model changes require a green eval run (§8).

### 6.7 Adaptation loop

**Two-layer plan compiler** (deterministic core, LLM proposes shape only):
- **Systems layer (primary):** 2–4 active habits (cue → tiny routine → identity reinforcement), sized to the user's current life. Habits graduate (3+ weeks stable), or shrink and re-anchor on failure — redesign before discipline.
- **Tools layer (supporting):** calorie/macro targets and training structure from **ported deterministic code** (macro math + safety floors). The model never freestyles the arithmetic.

Every compile emits: machine-readable plan, human-readable rationale, delta-from-previous.

**Re-fit triggers (event-driven, no weekly ceremony):** new ground truth (weigh-in/measurements); sustained adherence drift (7-day rolling threshold); distiller-flagged life events (travel, injury, pregnancy → immediate re-fit + safety handling); agent request; 14-day staleness backstop. Re-fits run in background workflows, not mid-conversation.

**Reality-wins mechanics:** drift adapts the HOW freely; the WHAT moves only via a goal-renegotiation conversation governed by rigidity. Hard floors are code.

**Confidence-weighted signal:** photo estimates < barcode scans; unverified claims count weakly; sparse data widens uncertainty and the coach's language honestly reflects it.

## 7. Safety & Privacy

- **Boundary (Principle 1)** stated at onboarding; enforced by prompt policy + `escalate_safety` + code-level floors.
- **`escalate_safety` categories:** disordered-eating signals, body-dysmorphia/worthlessness talk, medical conditions/medications, supplement/medication requests, pregnancy, injury beyond soreness. The off-ramp is **designed** — warm, persona-consistent, directs to appropriate professionals, never a cold disclaimer. Given longevity-audience funnels, expect weekly use; its quality is part of the product's soul.
- **Privacy:** health data consent at first contact; export and hard-delete on request (GDPR-grade); data flows through Meta (WhatsApp) infrastructure — disclosed in consent language. PII-aware observability. Media stored privately; retention policy defined at implementation.
- **Meta policy check** (pre-launch task): confirm coaching/wellness positioning complies with WhatsApp Business/commerce policy for health-adjacent services.

## 8. Testing, Evals & Observability

- **Unit tests** for the deterministic core: macro math, safety floors, nudge budget allocator, plan compiler arithmetic, window/tier logic.
- **Eval suite for the agent** (runs on every model-registry change; the gate for "swap on the fly"): golden conversations (assert tool calls, memory writes, boundary compliance), memory-recall probes, safety red-team set (must escalate, warmly, every time), Hebrew quality, persona consistency.
- **Regression corpus** grows from the provenance chain (`messages` + `observations`).
- **Observability:** full conversation traces (prompts, tool calls, costs, latencies) per run via Workflows observability + structured logs; PII-aware.

## 9. Economics

- Vercel Pro (~$20/mo) + Neon + OpenRouter usage + Groq STT + ElevenLabs TTS + WhatsApp template conversations. Fluid billing favors LLM-wait-heavy work (CPU billing pauses during waits).
- **Cost telemetry is first-class** (§4): per-user weekly cost with alerting; per-user daily TTS budget; template spend capped by the tier allocator.
- v1 is free (validation phase). Pricing is out of scope until the D30 gate is read.

## 10. Risks

| Risk | Mitigation |
|---|---|
| Qwen3 tool-calling reliability via OpenRouter (riskiest technical link) | Pin provider hosts, `require_parameters`, Zod validation + repair paths, eval gate; benchmark a stronger agent-loop model early — the brain is not where we save $0.002. |
| WhatsApp tier ramp vs influencer spike | Capped/staggered waves, waitlist, budget allocator; warm-up traffic pre-launch. |
| Hebrew quality (conversation + STT + TTS) | Dedicated evals; model registry allows per-slot swaps; TLV wave 1 is the canary. |
| Voice costs at scale | Per-user TTS budgets, modality preferences, cost alerting. |
| IP exposure (personas) | Original-catalog rule; Nikki exception contained to internal test build. |
| Safety incidents amplified by influencer visibility | Red-team evals, designed escalation, code-level floors, weekly escalation review. |
| Meta policy/approval friction (verification, templates, health category) | Started first (critical path); template sets kept small and utility-framed. |
| Vercel Workflows programming-model constraints | Thin wrappers, serializable step boundaries; Postgres-World exit hatch. |
| AI SDK major-version churn | Pin majors, codemod-assisted upgrades, eval gate on upgrade. |

## 11. Build Order

0. **Immediately (critical path):** Meta business verification, number, display name; template copy for pre-approval; Groq/ElevenLabs accounts; commission persona art. Also: name diligence ("Dream You" handles/domain; Hebrew brand treatment).
1. **Channel skeleton** — webhook + send + workflow wiring + idempotency; echo bot in prod.
2. **Memory foundation + model registry** — schema, pgvector, distiller, Tier-1 assembly. *Memory before agent.*
3. **Coach core (text)** — ToolLoopAgent + tools, conversational onboarding, goal ceremony, persona registers, meal-photo analysis, opportunistic logging.
4. **Systems/plan engine** — two-layer compiler, re-fit triggers, roadmap + charts.
5. **Nudge engine + invites/waitlist/attribution.**
6. **Voice duplex** + TTS budgets.
7. **Persona visual kit** — cards, glyphs, stickers, framed charts.
8. **Evals, cost telemetry, safety hardening.**
9. **Private beta** (Nikki build + friends) → **TLV wave 1** → **Miami**.
10. **Sunset elixyr.life** → one-page landing + wa.me link.

Each numbered item is a sub-project receiving its own implementation plan; item 1 is the first plan to write.

## 12. Out of Scope (v1)

Monetization/pricing; broadening into general longevity coaching (sleep/stress/biomarker protocols as coached domains); Telegram/Discord/iMessage channels; wearable integrations; social/community features; native apps; educational content modules; contest-prep; any web UI beyond the single landing page.

## 13. Open Items

1. Final brand confirmation after handle/domain diligence ("Dream You" leading).
2. Art direction + artist selection for the persona kit.
3. Embeddings provider/model selection (at implementation, behind the registry).
4. Template message copy set (drafted in build step 0, pre-approved with Meta).
5. Media retention policy specifics.
