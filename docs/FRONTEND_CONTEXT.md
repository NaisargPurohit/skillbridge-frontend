# SkillBridge frontend context (read before every task)

## Product and tone

SkillBridge is a campus micro-work platform: students complete small fixed-
scope tasks for verified campus and community organisations, earn virtual
SkillCoins (no cash value) and build a verified Impact Passport. The brand
voice is warm, hopeful and plain-spoken. No jargon.

## Visual identity (SkillBridge's own; do not imitate any other site)

- Metaphor: a bridge between skills and real work.
- Colours (define as CSS variables and Tailwind tokens): ink #0B1F1D, teal
  #0F766E, teal-soft #CCFBF1, sand #FAF7F2, amber #F59E0B (coins and premium),
  leaf #16A34A (Green Tasks), text #1F2937, muted #4B5563, danger #B91C1C.
  Landing scenes alternate dark (ink) and light (sand/surface-page) backgrounds.
- Dark Mode & ThemeSwitch: Tailwind `darkMode: 'class'` on `<html>` driven by
  `ThemeContext` (`src/lib/theme/ThemeContext.jsx`) and `ThemeSwitch`
  (`src/components/ui/ThemeSwitch.jsx`) on every navbar. Semantic surface tokens
  (`--surface-page`, `--surface-bg`, `--surface-card`, `--surface-muted-bg`,
  `--surface-border`, `--surface-text`, `--surface-heading`, `--surface-muted`,
  `--color-brand-text`, `--color-focus`, `--chart-*`) adapt automatically in
  `html.dark`. Initial theme follows `prefers-color-scheme` via an inline
  no-flash script in `index.html`; manual toggles persist ONLY the
  non-identifying `sb_theme` (`"light"` | `"dark"`) key in `localStorage`
  (allowlisted in `storageAudit.test.js`, wrapped in `try/catch`).
- Fonts: Fraunces (display headings) and DM Sans (body), each with a system
  fallback. Tabular numerals for counters.
- Shapes: 16px card radius, pill chips, soft shadows, 8px spacing grid.
- Motion: micro-interactions 150 to 250 ms; scene motion 0.6 to 1.0 s; easing
  power2.out and power3.inOut; nothing bounces except coins and badges.

## Architecture

src/features/<name> holds a feature's components, hooks and API functions.
src/components/ui holds reusable primitives. src/components/story holds the
landing-page scene system. src/lib holds the API client, GSAP and scroll
setup, role display mapping (`roleLabel` maps backend `'moderator'` to `'Admin'`),
and the asset system. Pages are thin and compose features.

## API rules (mirrors the backend)

Base URL from VITE_API_URL, cookies with credentials include. Success:
{success:true, data}. Failure: {success:false, error:{code, message,
details}}. Throw an ApiError carrying the code. UI action by code:
VALIDATION_ERROR shows field errors; UNAUTHORIZED goes to login; FORBIDDEN
shows a no-access page; PREMIUM_REQUIRED opens the upgrade dialog with the
pricing in details; INSUFFICIENT_COINS shows a toast with a link to ways to
earn coins; RATE_LIMITED shows a friendly wait message; AI_UNAVAILABLE shows
the fallback notice; TASK_ALREADY_ASSIGNED and ILLEGAL_TRANSITION refresh the
data and show a toast; anything else shows a generic error. The UI never
decides premium, role, coins or status: the server does. Hiding a button is
only a courtesy.

## Scroll and animation rules

- Lenis for smooth scrolling, synchronised with ScrollTrigger through the
  single GSAP ticker.
- One pinned section per scene with one master timeline scrubbed by scroll
  (scrub about 0.6), anticipatePin 1, invalidateOnRefresh true.
- Image sequences are drawn on a canvas, only when the frame index changes,
  device pixel ratio capped at 2, cover-fit with a focal point; load the first
  frame and every fourth frame first, then the rest; load one scene ahead of
  the scroll position.
- Animate only transform and opacity inside timelines. No CSS scroll-behavior
  smooth. Kill triggers on unmount (use useGSAP with a scope).
- prefers-reduced-motion: Lenis off, no pins, no scrub, each scene becomes a
  normal static section showing its poster and final layout.
- Mobile: smaller media set, pin lengths about 60 percent, native touch
  scrolling.
- ScrollTrigger.refresh() after fonts and scene media are ready and on
  debounced resize.

## Performance budgets

Landing initial JavaScript at most 250 KB gzipped; first-scene media at most
1.5 MB; LCP at most 2.5 s and CLS below 0.1 on a throttled mid-range mobile;
Lighthouse mobile performance at least 80 and accessibility at least 95.

## Accessibility

WCAG 2.2 AA. All story text is real HTML text with one h1 and an h2 per
scene. Decorative layers are aria-hidden. Keyboard reachable controls,
visible focus, a skip link, a progress rail with a button per scene, touch
targets at least 44 px, colour never the only signal, alt text for media
comes from the manifest.

## Asset contract

All generated media is described by public/story/manifest.json. Scenes may be
missing or incomplete; the site must then show generated placeholders and
never break. File naming and sizes are defined in docs/ASSETS.md.

## Testing

Vitest for hooks and utilities; React Testing Library with jest-axe for
components and forms; Playwright smoke tests for landing scroll and login.
Never assert on animation timing.

## Finish routine (every task ends with this)

1. Run npm run lint, npm test and npm run build; fix failures.
2. Update docs/PROGRESS.md: status, date, decisions, known gaps.
3. Commit with the message given in the task (conventional commits).
4. Reply with: files changed, assumptions, what to look at while scrolling or
   clicking, and anything blocked.

## Out of scope

Payments, file uploads (links only), websockets, translations (later).

## Round 9 UI & Intro Architecture

- **Preloader `TIMINGS` (`src/components/story/Preloader.jsx`)**:
  `loadingMinSec: 4.5`, `loadingMaxSec: 7.0`, `holdAt100Sec: 0.35`, `labelFadeSec: 0.35`, `barOpenSec: 1.1`, `cardGrowSec: 1.0`, `cardHoldSec: 0.4`, `cardFullSec: 0.9`, `headlineRevealSec: 1.4`, `supportingFadeSec: 0.6`, `reducedFadeSec: 0.3`. First-paint boot overlay `#sb-boot-preloader` in `index.html` prevents flash of hero or dark screen before React hydrates.
- **New UI Components & Credits** (full notices in `THIRD_PARTY_NOTICES.md`):
  - `LogoutButton` (`src/components/ui/LogoutButton.jsx` + CSS module) — Uiverse `thin-duck-22` (MIT).
  - `FlipText` (`src/components/ui/FlipText.jsx` + CSS module) — VengeanceUI `flip-text`.
  - `FloatingNavbar` (`src/components/nav/FloatingNavbar.jsx` + CSS module) — VengeanceUI `glass-dock` (MorphSVGPlugin omitted; paid Club GSAP licence not present).
  - `FaqButton` (`src/components/nav/FaqButton.jsx` + CSS module) — Uiverse `funny-panther-79` (MIT).
  - `FaqAccordion` (`src/components/ui/FaqAccordion.jsx`) — VengeanceUI `faq-accordion`.
  - `PricingSection` (`src/features/premium/components/PricingSection.jsx`) — VengeanceUI `pricing-section` (with `framer-motion` isolated into `vendor-motion` lazy chunk).
  - `MovingBorderButton` (`src/components/ui/MovingBorderButton.jsx` + CSS module) — Aceternity UI `moving-border-demo` (CSS conic-gradient fallback for lower mobile TBT).
  - `GoogleSignInButton` (`src/features/auth/components/GoogleSignInButton.jsx`) — Google Identity Services (`gsi/client`), gated by `VITE_GOOGLE_CLIENT_ID` and loaded only on `/login` and `/register` (never requested on `/`), contract in `docs/GOOGLE_AUTH_CONTRACT.md` (mock login UI removed from `LoginPage` and `PremiumPage`).
- **Round 11 Switch & Perf Architecture**:
  - `ThemeSwitch` (`src/components/ui/ThemeSwitch.jsx`): Restored Round 7 Uiverse 3D lever switch (`192x108` scaled to `71x40px`), recoloured with SkillBridge light (`#FAF7F2` / `#131615` / amber `#F59E0B`) and dark (`#0F2926` / `#5EEAD4` / teal `#14B8A6`) tokens, `aria-label="Toggle dark mode"`, `role="switch"`, `aria-checked`, `sb_theme` persistence, and `motion-reduce:transition-none`.
  - `FlipText` (`src/components/ui/FlipText.jsx` + `FlipText.module.css`) & `HeroScene.jsx`: Fixed `IntersectionObserver` effect dependencies (`[active, reduced]`) so off-screen scroll actually pauses CSS animations (`animation-play-state: paused`), added `visibilitychange` pause, `contain: layout style`, scoped `will-change`, and matched `leading-[1.2]` on static fallback. Note: `src/main.jsx` gates `VITE_USE_MOCKS === 'true'` behind `import.meta.env.DEV`, so production builds (`vite build`) without `VITE_DEMO_MODE=true` never bundle MSW (`setupWorker = 0`).
- **Round 12 Live-Wiring & Dark-Mode Form Hardening**:
  - `profileAdapter.js` (`src/features/profile/lib/profileAdapter.js`): Normalizes `GET /api/students/me` (`interests: string[]`, `links: [{ label, url }]`, `skills: [{ name, level }]`) and legacy mock shapes; serializes `PUT /api/students/me` back to the strict backend contract. `SkillPicker` and `ProfileSkillsManager` accept `{ slug, label, category }` objects from `/api/skills`.
  - `RoadmapPage.jsx`: `normalizeRoadmapData` adapts `{ gaps, summary, source }` from `POST /api/ai/roadmap` and renders `"No roadmap yet"` when `gaps` is empty.
  - `ResumeGeneratorPage.jsx` & `premiumApi.js`: Sends `style: 'resume' | 'linkedin'`, reads `res.draft`, surfaces specific error codes (`NO_VERIFIED_WORK`), and sends `projectId` for `POST /api/ai/proposal`.
  - `chatFallback.js`: Shields harmless queries from `LLM_PROVIDER=mock`'s `system + lastMsg` sensitive-keyword bug (`mock.js:114-140`) while keeping real refusals intact.
  - `globals.css` & `ChatWidget.jsx`: Theme-tokenized `-webkit-autofill` rules and `focus:bg-surface-card` on `#chat-message-input`.
  - `e2e-live/live-sweep.spec.js`: Repeatable 4-role (`logged_out`, `student`, `requester`, `admin`) live route sweep.
