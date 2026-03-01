# Product Requirements Document: GetShreddedApp (v1.0)

**Project Owner:** Peter Blond
**Status:** Draft — Pending Final Review
**Date:** February 2026
**Platform:** Progressive Web App (PWA)

---

## 1. Executive Summary

GetShreddedApp is an AI-powered body recomposition coaching platform that delivers personalized getting-lean programs in an interactive, course-like format. Unlike static calorie trackers (MyFitnessPal, Lose It!) that set a goal once and never adapt, GetShreddedApp uses an adaptive AI coaching engine that continuously recalculates nutrition and training targets based on the user's real progress, adherence, and body composition changes.

The app combines three capabilities that no single competitor currently offers together:
1. **Adaptive AI coaching** — nutrition and training targets that evolve weekly based on actual body data (comparable to MacroFactor/Carbon Diet Coach, but covering both nutrition and training)
2. **Full training programming** — AI-generated workout plans with progressive overload, not just calorie tracking with exercise logging bolted on
3. **AI-powered meal recognition** — photo-based food logging to eliminate the friction that causes 77% of users to abandon tracking apps within 3 days

The program is structured as a week-by-week interactive journey (inspired by online course platforms), giving users a sense of progression and completion rather than open-ended tracking.

---

## 2. Target Users and Goals

### 2.1 Target Audience
Metabolically healthy individuals of all ages who want to reduce body fat percentage and improve body composition — whether or not that involves losing scale weight. This includes:
- People starting their first intentional cut
- Gym-goers who train but have never dialed in their nutrition
- Intermediate lifters pursuing body recomposition (losing fat while maintaining/building muscle)

**Exclusions:** The app is not designed for individuals with eating disorders, metabolic conditions requiring medical supervision, or competitive bodybuilders in contest prep (a potential v2 expansion).

### 2.2 Primary Objective
Guide users to hit their body fat percentage and body composition goals within their AI-recommended program duration.

### 2.3 Secondary Objectives
- Educate users on the fundamentals of nutrition, metabolism, and training so they can sustain results long-term
- Build consistent tracking and exercise habits through low-friction logging and daily engagement
- Provide a coaching experience that replaces the need for a human nutrition coach or personal trainer

---

## 3. Functional Requirements

### 3.1 Onboarding & Program Design

#### 3.1.1 User Profile Data Collection
The onboarding process gathers the following data to generate the user's program:

**Required:**
- Age, sex, weight, height
- Body composition: body fat percentage (estimated via photo-based tool, manual entry, or DEXA/caliper input)
- Goal: target body fat percentage and/or target weight
- Current activity level (sedentary, lightly active, moderately active, very active, extremely active — with detailed explanations for each)
- Current exercise routine (type, frequency, experience level)
- Food allergies and dietary restrictions

**Optional (improves program quality):**
- 1-week eating diary (logged or described)
- Prescription medications that may affect metabolism or appetite
- Sleep patterns
- Stress level self-assessment

#### 3.1.2 Interactive Program Design Process
After data collection, the AI initiates an interactive Q&A to customize the program:

- Questions cover: favorite foods, preferred meal count and timing, preferred workout types (strength, cardio, hybrid), available equipment, training schedule preferences, dietary approach preferences (flexible macro tracking, meal plan, hybrid)
- Each question presents a visual list of options; the user selects one or more as appropriate
- Users can always add a custom answer
- Each option includes an expandable tooltip with a plain-language explanation (e.g., hovering over "high daily activity level" explains: "This means at least 60 minutes of combined walking, cycling, house cleaning, or similar movement throughout the day")

#### 3.1.3 AI Program Generation
Based on the collected data, the AI generates:

- **Recommended program duration** (typically 6-16 weeks, based on the gap between current and goal body composition, sustainable rate of fat loss of 0.5-1% bodyweight per week, and the user's experience level)
- **Nutrition program:** daily calorie target, macro split (protein/carbs/fat), meal-by-meal breakdown for each day of the week. Training days and rest days have different targets (higher carbs on training days)
- **Training program:** full workout plan with exercises, sets, reps, rest periods, and progressive overload schedule. Adapted to the user's experience level, available equipment, and preferences
- **Weekly milestones** tied to program progression

The user reviews the generated program and either:
- **Approves it** — the program starts
- **Requests revisions** — the app returns to the interactive design process with specific revision prompts ("What would you like to change about the nutrition plan?")

#### 3.1.4 Coaching Tone Selection
During onboarding, users select their preferred AI coaching personality:
- **Science coach** — evidence-based, explains the reasoning behind every recommendation
- **Motivational trainer** — energetic, celebrates wins, pushes through plateaus with encouragement
- **Calm mentor** — supportive, non-judgmental, focused on habit building and patience

The coaching tone applies to all AI feedback, daily summaries, and weekly check-ins.

---

### 3.2 Daily Tracking & Adaptive Coaching

#### 3.2.1 Daily Program View
- The app populates a calendar with the planned nutrition and training program for each day of the program duration
- Each morning, the user receives a notification summarizing their plan for the day (meals, workout, activity target)

#### 3.2.2 Nutrition Logging

**Logging methods (in order of priority):**
1. **AI photo recognition ("Snap & Log")** — see Section 3.3
2. **Barcode scanning** — for packaged foods
3. **Food database search** — text search against a verified food database
4. **Quick-add from history** — re-log frequent meals with one tap
5. **Manual macro entry** — direct calorie/protein/carb/fat input

**Immediate feedback on every logged item:**
- Nutritional breakdown (calories, protein, carbs, fat, fiber)
- Contextual analysis: how this item fits into the day's remaining targets
- Real-time adjustment of remaining meal suggestions for the day to keep the user on track

**Pre-meal consultation:**
- Users can ask the AI about a food or meal *before* eating it
- The AI provides: general nutritional analysis, how it fits the user's current daily targets, and a suggested portion size to stay on plan

#### 3.2.3 Training Logging

**Workout tracking:**
- The app presents the day's planned workout with exercises, target sets, reps, and weight
- Users log their actual performance: sets completed, reps achieved, weight used
- The AI provides feedback on each exercise: performance vs. plan, progressive overload tracking, form cues if relevant

**Pre-workout consultation:**
- Users can ask the AI about an exercise before performing it
- The AI provides: muscles targeted, cardiovascular and metabolic effects, estimated calorie burn, and how it fits the day's training plan

**Adaptive training adjustments:**
- If the user consistently exceeds or falls short of prescribed volume/intensity, the AI adjusts future workouts
- Missed workouts are rescheduled intelligently (not just appended)

#### 3.2.4 Daily Activity Logging
- Users can manually log their daily non-exercise activity level
- The app uses this data to refine calorie expenditure estimates

#### 3.2.5 Handling Unlogged Days
If a user has not logged any food, drink, or exercise by the evening, the app sends an end-of-day prompt:
- "Did you follow today's plan?" with options: **Yes** / **No**
- If **Yes**: the app records full adherence to the planned program
- If **No**: the app asks a brief follow-up to capture the nature of the deviation (e.g., "Did you eat more, less, or differently than planned?" and "Did you complete your workout?")
- This ensures the adaptive algorithm always has usable data without burdening the user with retroactive logging

#### 3.2.6 Gamification & Engagement
- Daily badges awarded for: adherence to nutrition plan, completing workouts, hitting protein targets, maintaining a logging streak, reaching step goals
- Badges reflect both health benefits ("You hit 150g protein — that's optimal for muscle retention during a cut") and goal progress ("You're 2.1% closer to your target body fat")
- Daily summary at end of day: nutrition adherence %, workout completion, estimated daily energy balance, and a coaching note from the AI

---

### 3.3 AI Photo Meal Recognition ("Snap & Log")

#### 3.3.1 User Flow
1. User taps the Camera icon from any logging screen
2. Camera opens with a framing guide overlay
3. AI processes the image and identifies food items with estimated portions
4. Results appear as labeled nutrient tags over each identified item
5. User can tap any tag to adjust the item or portion size
6. One-tap "Log All" confirms and updates the daily tracker

#### 3.3.2 Technical Requirements
- **Multi-item detection:** identify at least 5 distinct food items per image
- **Confidence threshold:** if AI confidence < 70% on any item, show a "Did you mean...?" disambiguation list
- **Portion estimation:** use visual cues and common serving sizes to estimate weight/volume
- **Manual override:** always allow the user to correct, remove, or manually add items
- **Accuracy target:** 90%+ identification accuracy on common single-ingredient foods; 80%+ on mixed dishes

---

### 3.4 Weekly Progress Check-In

#### 3.4.1 Weekly Data Collection
Once per week (user selects their preferred check-in day during onboarding), the user enters:
- Current weight
- Current body fat percentage (same method used during onboarding for consistency)
- Optional: body measurements (waist, chest, arms, etc.)
- Optional: progress photo

#### 3.4.2 Adaptive Algorithm
The weekly check-in triggers the program's adaptive recalculation:

**Inputs to the algorithm:**
- Weight trend over the past 1-4 weeks (smoothed to remove daily fluctuations)
- Body fat percentage trend
- Nutrition adherence rate (% of days on plan)
- Training adherence rate (% of workouts completed)
- Training performance trend (progressive overload trajectory)
- Daily activity levels logged during the week

**Algorithm behavior:**
- Compares actual rate of fat loss against the target rate (0.5-1% bodyweight/week)
- If progress is on track: maintain current targets with a positive coaching note
- If progress is too slow: adjust calorie target down by 5-10%, or increase activity target, depending on current adherence and how close the user already is to minimum safe calorie intake
- If progress is too fast (risk of muscle loss): increase calories by 5-10%, particularly carbs around training
- If adherence is low: the AI addresses this in coaching feedback — suggests simplifying meals, adjusting meal timing, or modifying the plan to be more realistic
- All adjustments are explained to the user with clear reasoning

#### 3.4.3 Weekly Summary Report
- Weight and body fat trend graphs (line chart)
- Week-over-week comparison: calories consumed vs. target, macros hit rate, workouts completed
- AI coaching summary: what went well, what to focus on next week, any program adjustments made and why
- Updated program calendar for the coming week

---

### 3.5 Photo Journal
- Private "Before & After" gallery that organizes progress photos by date
- Side-by-side comparison view between any two photos
- Photos are stored locally on the user's device (not uploaded to servers) unless the user explicitly enables cloud backup

---

### 3.6 Navigation Architecture

| Tab | Contents |
|---|---|
| **Home** | Today's planned meals and workout vs. actual logged diary. Calories/macros remaining gauge. Water tracker. Quick-access Snap & Log button. |
| **Calendar** | Google Calendar-style view (daily/weekly/monthly) of the full program. Planned vs. actual for each day. Color-coded adherence indicators. |
| **Journal** | Timeline of progress photos, weight entries, and body measurements. |
| **Insights** | Weekly/monthly trends: weight graph, body fat graph, macro breakdowns, training volume trends, adherence rates. |
| **Profile** | Physical stats, goal settings, coaching tone preference, notification preferences, account settings. |

---

## 4. Non-Functional Requirements

| Requirement | Target |
|---|---|
| **Privacy** | All health data encrypted at rest and in transit. GDPR compliant. No health data sold or shared with third parties. |
| **Latency — Food search** | < 200ms for database search results |
| **Latency — AI photo recognition** | < 3 seconds from capture to nutrient tag display |
| **Latency — AI coaching responses** | < 5 seconds for pre-meal/pre-workout consultations |
| **Offline mode** | Users can log food and workouts offline; data syncs when connection is restored |
| **PWA performance** | Lighthouse score > 90 on mobile. Installable on iOS and Android home screens. |
| **Accessibility** | WCAG 2.1 AA compliance |
| **Browser support** | Chrome, Safari, Firefox, Edge (latest 2 versions) |

---

## 5. Success Metrics (KPIs)

### Engagement
- **Day-7 retention:** % of users who log at least once on day 7 after signup
- **Day-30 retention:** % of users still active at day 30
- **Daily active users (DAU) / Monthly active users (MAU)** ratio
- **Logging consistency:** average % of days logged per active user per week

### Outcomes
- **Program completion rate:** % of users who complete their full program duration
- **Goal achievement rate:** % of users who reach their target body fat % within 120% of recommended program duration
- **Average body fat % reduction** at program midpoint and completion

### Product Quality
- **AI photo recognition accuracy:** % of food items correctly identified without manual correction
- **Net Promoter Score (NPS):** quarterly survey
- **Churn rate:** weekly cohort analysis (what week do users drop off?)

---

## 6. AI Agent Architecture (Conceptual)

The "brain" of GetShreddedApp is an AI agent powered by a large language model. This section defines what the agent does and its boundaries.

### 6.1 What the Agent Does
- **Generates programs:** creates personalized nutrition and training plans from onboarding data
- **Provides real-time coaching:** responds to food/exercise logging with contextual feedback
- **Adapts programs:** recalculates targets weekly based on progress data
- **Answers questions:** serves as an on-demand nutrition and training consultant
- **Generates engagement:** crafts daily summaries, badges, and coaching notes in the user's selected tone

### 6.2 Agent Boundaries
- The agent does NOT provide medical advice. If a user describes symptoms or conditions requiring medical attention, the agent directs them to consult a healthcare professional.
- The agent does NOT recommend calorie targets below established safe minimums (1200 kcal for women, 1500 kcal for men, adjusted for body size).
- The agent does NOT prescribe supplements or medications.
- All agent recommendations are grounded in established sports nutrition and exercise science principles.

### 6.3 Observability
Agent decisions (program generation, weekly adjustments, coaching responses) are logged for debugging and quality assurance. Observability tooling (e.g., LangSmith, Phoenix) can be connected to trace why the agent gave specific advice.

---

## 7. Monetization

**v1 Strategy:** Fully free. Focus on user acquisition, retention, and validating product-market fit.

**Future monetization (post-PMF):** to be defined based on user feedback and engagement data. Likely candidates based on market research:
- Freemium subscription ($9.99-14.99/month) with advanced AI features gated
- Premium coaching tier with deeper personalization
- One-time program purchases

---

## 8. Future Scope (v2.0+)

| Feature | Description |
|---|---|
| **Educational content** | Structured weekly lessons/modules on nutrition science, metabolism, and training principles — making the "course" format literal. Users learn while they cut. |
| **Wearable integration** | Apple Health, Google Fit, Fitbit sync for step count, active calories, sleep, and heart rate data feeding into the adaptive algorithm. |
| **Social features** | Accountability groups, transformation sharing, step/activity challenges with friends. |
| **Contest prep mode** | Advanced features for competitive bodybuilders: peak week protocols, water/sodium manipulation guidance, posing practice tracking. |
| **Meal planning** | AI-generated weekly meal plans with grocery lists and recipes, not just macro targets. |
| **Native mobile apps** | iOS and Android native apps for deeper device integration (camera, notifications, HealthKit). |

---

## Appendix A: Competitive Landscape Summary

| App | Adaptive Targets | AI Photo Logging | Training Programs | Body Recomp Focus | Price |
|---|---|---|---|---|---|
| MyFitnessPal | No | No | No | No | $19.99/mo |
| Lose It! | No | No | No | No | $39.99/yr |
| MacroFactor | Yes (best-in-class) | Yes | Beta | Moderate | ~$12.99/mo |
| Carbon Diet Coach | Yes | No | No | Yes | ~$14.99/mo |
| RP Diet Coach | Yes | No | No | Yes (rigid) | ~$14.99-19.99/mo |
| Cal AI | No | Yes (core) | No | No | Freemium |
| **GetShreddedApp** | **Yes** | **Yes** | **Yes** | **Yes** | **Free (v1)** |
