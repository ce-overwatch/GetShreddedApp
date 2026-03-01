---
name: frontend-design
description: Create distinctive, production-grade frontend interfaces with high design quality. Use this skill when building web components, pages, or application UI for GetShreddedApp. Generates creative, polished code and UI design that avoids generic AI aesthetics. Applies to all work in /app, /components, and any visual UI implementation.
---

This skill guides creation of distinctive, production-grade frontend interfaces that avoid generic "AI slop" aesthetics. Implement real working code with exceptional attention to aesthetic details and creative choices.

## Project Context

GetShreddedApp is a body recomposition coaching PWA. The UI must feel like a premium fitness coaching experience — not a generic dashboard.

**Stack:** Next.js (App Router), Tailwind CSS, shadcn/ui, TypeScript
**Target users:** Fitness-conscious people who care about aesthetics and take their physique seriously. The UI should reflect that energy.

## Design Thinking

Before coding any UI, understand the context and commit to a BOLD aesthetic direction:
- **Purpose**: What problem does this interface solve? Who uses it?
- **Tone**: Pick an extreme: brutally minimal, maximalist chaos, retro-futuristic, organic/natural, luxury/refined, playful/toy-like, editorial/magazine, brutalist/raw, art deco/geometric, soft/pastel, industrial/utilitarian, etc. There are so many flavors to choose from. Use these for inspiration but design one that is true to the aesthetic direction.
- **Constraints**: Technical requirements (framework, performance, accessibility).
- **Differentiation**: What makes this UNFORGETTABLE? What's the one thing someone will remember?

**CRITICAL**: Choose a clear conceptual direction and execute it with precision. Bold maximalism and refined minimalism both work — the key is intentionality, not intensity.

Then implement working code that is:
- Production-grade and functional
- Visually striking and memorable
- Cohesive with a clear aesthetic point-of-view
- Meticulously refined in every detail

## Frontend Aesthetics Guidelines

Focus on:
- **Typography**: Choose fonts that are beautiful, unique, and interesting. Avoid generic fonts like Arial and Inter; opt instead for distinctive choices that elevate the frontend's aesthetics; unexpected, characterful font choices. Pair a distinctive display font with a refined body font.
- **Color & Theme**: Commit to a cohesive aesthetic. Use CSS variables and Tailwind's theme system for consistency. Dominant colors with sharp accents outperform timid, evenly-distributed palettes.
- **Motion**: Use animations for effects and micro-interactions. Prioritize CSS-only solutions or Tailwind's animation utilities. Focus on high-impact moments: one well-orchestrated page load with staggered reveals (animation-delay) creates more delight than scattered micro-interactions. Use scroll-triggering and hover states that surprise.
- **Spatial Composition**: Unexpected layouts. Asymmetry. Overlap. Diagonal flow. Grid-breaking elements. Generous negative space OR controlled density.
- **Backgrounds & Visual Details**: Create atmosphere and depth rather than defaulting to solid colors. Apply creative forms like gradient meshes, noise textures, geometric patterns, layered transparencies, dramatic shadows, decorative borders, and grain overlays.

NEVER use generic AI-generated aesthetics like overused font families (Inter, Roboto, Arial, system fonts), cliched color schemes (particularly purple gradients on white backgrounds), predictable layouts and component patterns, and cookie-cutter design that lacks context-specific character.

Interpret creatively and make unexpected choices that feel genuinely designed for the context. No design should be the same. Vary between light and dark themes, different fonts, different aesthetics. NEVER converge on common choices (Space Grotesk, for example) across generations.

## GetShreddedApp-Specific UI Patterns

When building UI for this app, keep these patterns in mind:

**Data-heavy screens (Home, Insights, Calendar):**
- Macro gauges, calorie rings, and progress bars should feel dynamic and alive — not flat static charts
- Use color to communicate state: on-track vs. behind vs. ahead of targets
- Numbers should be large, bold, and scannable at a glance

**Logging screens (Snap & Log, meal/workout entry):**
- Minimize friction — every extra tap loses users
- Camera/photo UI should feel native and fast
- Food/exercise items should be visually distinct, not a wall of text

**Onboarding:**
- Each question screen should feel like a premium app experience, not a form
- Visual option cards > radio buttons and checkboxes
- Progress indicator should build excitement, not anxiety

**Weekly check-in / Progress:**
- Line graphs and body composition charts should be beautiful, not clinical
- Progress photos in the journal should feel like a private, motivating gallery
- Coaching feedback from the AI should be styled differently from user content — give it presence

**IMPORTANT**: Match implementation complexity to the aesthetic vision. Maximalist designs need elaborate code with extensive animations and effects. Minimalist or refined designs need restraint, precision, and careful attention to spacing, typography, and subtle details. Elegance comes from executing the vision well.
