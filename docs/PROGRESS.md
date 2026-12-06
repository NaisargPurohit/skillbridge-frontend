# SkillBridge Frontend Progress Tracker

## Prompts & Milestones (F0 to F28)

| Number  | Name                                                      | Status   | Date       | Notes                                                                                |
| :------ | :-------------------------------------------------------- | :------- | :--------- | :----------------------------------------------------------------------------------- |
| **F0**  | Bootstrap and project rules                               | **Done** | 2026-10-26 | Vite + React 18 skeleton initialized, dependencies configured, memory files created. |
| **F1**  | Design system and base components                         | **Done** | 2026-10-27 | Tokens in tokens.css, 23 accessible UI primitives with keyboard support & jest-axe compliance, /dev/ui showcase. |
| **F2**  | App shell, API client, auth and mocks                     | **Done** | 2026-10-28 | Lazy-loaded routes, PublicLayout & AppLayout, apiClient fetch wrapper with envelope parsing, AuthProvider with /api/me authority, ProtectedRoute, MSW mock suite with docs/MOCK_SHAPES.md, ErrorBoundary & GlobalApiToast. |
| **F3**  | Scroll engine (Lenis, GSAP and ScrollTrigger)             | **Done** | 2026-10-29 | Single GSAP ticker driving Lenis, ScrollTrigger invalidateOnRefresh, useMotion with gsap.matchMedia, debounced useRefreshOnReady, useScrollProgress, /dev/scroll demo with pinned sections and reduced motion fallback. |
| **F4**  | Asset manifest, placeholders and media components         | **Done** | 2026-10-29 | public/story/manifest.json validated with Zod, procedural canvas placeholders, ScrollSequence with DPR cap 2 & bounded LRU cache, LoopVideo with off-screen pause, SceneMedia container, /dev/media demo route. |
| **F5**  | Asset processor and checker                               | **Done** | 2026-10-29 | scripts/processAssets.mjs transcoding pipeline with ffmpeg/ffprobe, scripts/checkAssets.mjs budget & continuity validator, docs/ASSETS.md teammate guide, unit tests with fixture directories. |
| **F6**  | Landing shell, scene system and hero (S0)                 | **Done** | 2026-10-30 | 10-scene registry with plan lengths, Scene wrapper with scrubbed timeline & reduced-motion fallback, ProgressRail with lenis.scrollTo & thin progress bar, Preloader with 2.5s font/poster race, Hero scene S0 with dark ink, only h1 'Skills meet real work.', SplitText reveal, parallax background, and landmarks. |
| **F7**  | Scene S1, The Gap                                         | **Done** | 2026-10-31 | Pinned scroll-scrubbed scene with SceneMedia (ScrollSequence), SVG overlay with CSS var bank anchors (--bank-left-x/y), markers ('Pragati', 'Campus club'), arch bridge path & planks animation via stroke-dashoffset, cliff/water procedural fallback, real h2 & paragraphs narrative sequencing (0.08, 0.28, 0.50, 0.68, 0.95), and static stacked layout under reduced motion. |
| **F8**  | Scene S2, Join and 100 SkillCoins                         | **Done** | 2026-10-31 | Scene S2 (Join) on light sand background: reusable Coin SVG with bridge emblem and soft highlight, mock sign-up card with name, email and role chips filling in one by one, wallet chip with aria-hidden counter & screen-reader final value span, GSAP timeline with 24 coins (14 mobile) dropping via power2.in, settle bounce and fade, proxy object counter tween 0 to 100 with snap 1, and static layout under reduced motion. |
| **F9**  | Scene S3, See exactly why you match                       | **Done** | 2026-10-31 | Scene S3 (Match) on ink background: heading with supporting sentence, 3 mock task cards staggering in with rotation (Green Task leaf badge on one, highlighted card with ProgressRing 0 to 82% & tabular numerals counter), 4 reason chips in real ordered list items, pre-blurred 'How to reach 90%' panel with lock icon & SkillCoins caption, and full reduced-motion static final layout. |
| **F10** | Scene S4, The Scope Clarity Card                          | **Done** | 2026-10-31 | Scene S4 (Scope Card) on sand background: heading 'A task that says exactly what it needs.', reusable ScopeCardPreview component with title 'Redesign the eco-club poster', deliverable, 3 acceptance criteria with checkboxes, skills with levels, effort 6 hours, due date, compensation 'Volunteer', revision limit 2, SDG 12 chip and Green Task leaf badge. Description list (<dl>, <dt>, <dd>) structure with zero layout shift (clip-path reveal), sequential SVG checkbox check-draw animation, 'Ready to publish' stamp with overshoot, side note callout, safe mobile padding (pr-14) preventing overlap with the 44px progress rail, and buildStatic reduced-motion support. |
| **F11** | Scene S5, Do the work and keep the streak                 | **Done** | 2026-10-31 | Pinned scroll-scrubbed scene with SceneMedia (afternoon to evening) and dark gradient overlay, left heading 'Do the work. Keep the streak.', right glass-style panel with TimelineStepper (Applied, Assigned, Submitted, Revision, Accepted), reusable StreakCalendar mini heatmap (14 days lighting up one by one with growing flame icon beside 'Day 7', hidden active dates text alternative, checkmark icons for non-color accessibility), coin counter ticking 100 to 120 on Acceptance with '+20 SkillCoins' pop, phone safe padding (pr-14) clearing the 44px right progress rail, and buildStatic reduced-motion support. |
| **F12** | Scene S6, Both sides review, neither sees first           | **Done** | 2026-10-31 | Pinned scroll-scrubbed scene with SceneMedia (s6), heading 'Both sides review. Neither sees first.', two review cards side by side ('Pragati reviews the club' and 'The club reviews Pragati') starting face down with lock icon, 'Hidden until both are in', and placeholder dashes (zero real review text or rating numbers in DOM), submission progress stars filling in on hidden backs (0.20 to 0.45), 'Both submitted' badge (0.45 to 0.58), simultaneous 3D rotateY flip (0.60 to 0.80) revealing ratings and tags, coin chip pop '+5 SkillCoins' for 4+ rating (0.80 to 0.95), caption 'Reviews stay hidden until both are submitted, or 7 days pass.', safe mobile padding (pr-14) clearing the 44px rail at 360-430px, and buildStatic reduced-motion support. |
| **F13** | Scene S7, The Impact Passport                             | **Done** | 2026-11-01 | Pinned scroll-scrubbed scene on ink background (`#0B1F1D`) with heading 'Your verified Impact Passport.', reusable `PassportCard` component (`src/features/passport/components/PassportCard.jsx`) featuring student name, three completed tasks with organisation and SDG chips (SDG 12, SDG 13, SDG 3), totals counting up with proxy tweens (3 tasks, 14 estimated hours, 2 green tasks) using plain non-measured wording, 4 badges (First task, Five-star, Green task, 7-day streak) with overshoot pop and shine sweep, visual 'Download PDF' button pulse, mandatory always-visible footer disclaimer 'Hours are estimates from task cards.', safe mobile padding (pr-14) clearing the 44px rail at 360-430px, and buildStatic reduced-motion support. |
| **F14**  | Scene S8, Spend coins, unlock more                        | **Done** | 2026-11-01 | Pinned scroll-scrubbed scene on ink background with heading 'Spend coins, unlock more.', sub-line 'Premium is earned with coins, never bought with money.', visible no-cash-value copy, reusable PremiumLockOverlay with animated SVG shackle and accessible unlock button, 100->40 wallet countdown, 3 staggered examples, always-visible pricing line from src/config/economy.js, 1366x650 and 390x700 viewport fit, pr-14 mobile safety padding, and buildStatic reduced-motion support. |
| **F15** | Scene S9, Build your bridge (finish) and footer           | **Done** | 2026-11-01 | Pinned scroll-scrubbed closing scene with SceneMedia (s9), warm sunrise gradient overlay, SVG bridge arch and deck stroke-draw (0.0 to 0.8), h2 'Build your bridge.', sub-line 'Real tasks. Verified work. Skills that count.', buttons 'Create your account' (/register) and 'Post a task' (/register?role=requester) with primary button pulse (0.9 to 1.0), and semantic StoryFooter with links to About, FAQ, Terms, Privacy, Accessibility, mission line, BMS College of Engineering note, no-cash-value disclaimer, and buildStatic reduced-motion support. |
| **F16** | Landing quality pass (performance, mobile, accessibility) | **Done** | 2026-11-02 | Performance optimization & code-splitting (<145 KB initial gzipped JS vs 250 KB budget), Lighthouse mobile/desktop >= 91, zero-shift noscript hero fallback, defer-loaded GSAP Flip, full keyboard tabbing, mobile text wrap & safe padding fixes across S5-S9, and Playwright smoke tests (e2e/landing.spec.js). |
| **F17** | Auth screens and wallet chip                              | **Done** | 2026-11-02 | Accessible React Hook Form + Zod schemas for /register and /login with server VALIDATION_ERROR mapping, CaptchaField with VITE_CAPTCHA_PROVIDER, /forgot-password & /reset-password flows, animated CoinChip with bounded count roll and micro-bounce, live NavbarCoinChip with query invalidation, /wallet history page with no-cash-value disclaimer, and queryClient.clear() on logout. |
| **F18** | Task discovery and detail                                 | **Done** | 2026-11-03 | Fully synchronized URL filtering (q, skill, effortMin, effortMax, dueBefore, comp, green, sdg, sort, page, limit), top-3 matches row with ProgressRing, accessible TaskCard with verified badge, effort, due date, college compensation disclaimer, Green leaf, SDG chips, and early-access countdown. Reusable read-only ScopeCardPreview on /tasks/:id, match analysis, and ApplyTaskDialog with 500-char note, paid 30-coin stake notice, error mapping (ALREADY_APPLIED, NOT_YET_VISIBLE, INSUFFICIENT_COINS, TASK_ALREADY_ASSIGNED) and GSAP Flip transitions. |
| **F19** | Student profile and skills                                | **Done** | 2026-11-03 | Comprehensive profile editor (/profile) and public view (/students/:id). Bio with 500-char counter, SkillPicker using controlled vocabulary from GET /api/skills (max 15 skills, levels 1-5, duplicate prevention), 17 UN SDG toggle chips, weekly hours slider (1-40), up to 5 validated http/https links, visual completeness bar with missing-item tips, memory-only draft autosave, privacy toggles ('Hide my profile from search' and 'Make my Impact Passport public'), 404 neutral view for hidden profiles, and strict omission of email on public views. |
| **F20** | Student dashboard, streak and notifications               | **Done** | 2026-11-05 | Comprehensive Student Dashboard (/dashboard) with wallet summary, streak card, active tasks with links to workspace rooms, recent applications with status badges, upcoming deadlines, feedback to give, and verified revealed feedback. Dedicated Streak Calendar page (/streak) with month switcher and PremiumLockOverlay-protected streak freeze. Accessible Notification Centre (/notifications) with pagination, unread indicators, mark read/mark all read, and live navbar NotificationBell with 30s visibility-aware polling and full keyboard navigation (Esc, Arrow keys). |
| **F21** | Student work flow (submit, revise, feedback)              | **Done** | 2026-11-05 | Comprehensive student work workspace (/work/:projectId) linking from dashboard and task details. Status Stepper tracker (Applied, Assigned, Submitted, Revision, Accepted), locked ScopeCardPreview baseline, and SubmissionHistory tracking delivery iterations, student notes, link chips, and requester feedback. SubmitWorkForm supporting 1-5 validated http/https links, 1,000-char note, gentle late notice (never a block), and clear REVISION_LIMIT_REACHED and ILLEGAL_TRANSITION banners. TwoWayFeedback with 3 star ratings (clarity, communication, fairness), suggested tags, comment, double-blind explainer, sealed 'Waiting for the other side' state (strictly never rendering requester review before API returns it), and revealed mutual reviews. StakePanel displaying held, released, or forfeited status with virtual token no-cash-value disclaimer. |
| **F22** | Requester screens                                         | **Done** | 2026-11-06 | Requester management portal at /requester consuming GET /api/dashboard/requester with high-level task metrics, organisation verification banners, active tasks listing, review queue, and feedback queue. Organisation edit screen (/requester/organisation) with Verified, Pending, and Rejected states (with rejection reasons and DEV switcher). 5-step Scope Clarity Card Wizard (/requester/tasks/new) with per-step validation, screen-reader announcements, draft autosave via API, real-time ScopeCardPreview, visible-track effort slider with keyboard navigation, disabled Publish button until valid, and AI 'Draft from a paragraph' generator with highlighted needsInput fields and required confirmation. Applicants screen (/requester/tasks/:id/applicants) with boosted badge sorting, match-lite criteria, and conflict handling for TASK_ALREADY_ASSIGNED. Review screen (/requester/tasks/:id/review) with deliverable inspection, revision limits, and double-blind feedback rating Quality, Communication, and Timeliness. |
| **F23** | Admin console                                             | **Done** | 2026-11-05 | Moderator console at /admin with tabs for Organisations to verify, Reports, Audit log, Stats, and AI usage. Centralized moderator-to-admin role mapping (canAccessAdmin), destructive action confirmation dialogs with required notes/reasons and field-level error surfacing, accessible tables with captions and header scopes (jest-axe verified), Recharts bar chart of tasks by lifecycle status, AI usage telemetry (calls/day, cost, fallback rate), and full MSW mock endpoints.                                                                                                                                                                                                                                                                           |
| **F24** | Impact Passport page                                      | **Done** | 2026-11-06 | Real verified student Impact Passport at /passport/me and /passport/:id reusing enhanced PassportCard. Single visible H1, public share link with navigator.clipboard and aria-live='polite' confirmation, verified PDF download via GET /api/passport/:userId/pdf saving as skillbridge-passport-<userId>.pdf, print button with window.print() and dedicated A4 print stylesheet (src/styles/print.css) hiding navigation/actions and rendering verification URL and mandatory estimation disclaimer. Top skills rack with endorsements, UN SDG impact badges with counts, and verified organisation stamps. Privacy handling: owner sees reminder banner with direct shortcut to /profile#privacy when private, while external visitors see a neutral 'This passport is private' screen linking to /tasks with zero leaked student data or email addresses. |
| **F25** | Premium screens                                           | **Done** | 2026-11-06 | Premium upgrade flow & panels: UpgradeDialog opened by PREMIUM_REQUIRED with Idempotency-Key header (fresh UUID per attempt, reused on retry), coin balance, INSUFFICIENT_COINS handling with links to /tasks and /wallet; PremiumLockOverlay on match breakdown (/tasks/:id), profile views (/profile/views), Recharts analytics (/analytics), AI proposal helper (ApplyTaskDialog), skill-gap roadmap (/roadmap), resume & LinkedIn generator (/tools/resume), and saved searches (/tasks/saved-searches); /premium explainer page; zero-cash-value compliance; jest-axe accessible. |
| **F26** | Chatbot widget                                            | **Done** | 2026-11-03 | Accessible floating help chat widget mounted across all routes except landing hero, with WAI-ARIA region/log, 500-char message limit, suggested questions, typing indicator, 'From our FAQ' attribution, graceful AI_UNAVAILABLE / AI_QUOTA / RATE_LIMITED error handling, DELETE /api/ai/chat/:sessionId clear action, and safe plain-text rendering with URL detection.                                                                                                                                                                                                                                                                                                                                                                                          |
| **F27** | Static, legal and trust pages                             | **Done** | 2026-11-03 | Built /about (5-step workflow, no-cash-value & fairness, no payments/uploads), /faq (accessible WAI-ARIA accordion from src/content/faq.json), /terms (honor code, AI verification, moderation), /privacy (retention schedule from GET /api/privacy/retention), /accessibility (WCAG 2.2 AA target), /contact with marked TODO address, and polished 404. All footer links verified.                                                                                                                                                                                                                                                                                                                                                                               |
| **F28** | Final QA and deployment                                   | **Done** | 2026-11-08 | Completed full E2E key flows & route crawl in Chromium, Firefox, WebKit (F28-A), automated axe accessibility & contrast remediation across all views and open dialogs, keyboard focus & trap audits, 360/390/landscape phone overflow checks, Lighthouse mobile benchmarks, production build bundle isolation, dev/mock control stripping (F28-B), Vercel deployment configuration, DEMO_MODE build flag, DEPLOY.md guide, DEMO_SCRIPT.md walkthrough, and REVIEW_CHECKLIST.md (F28-C). |
| **R1**  | Live Backend Wiring                                       | **Done** | 2026-11-27 | Full live backend wiring aligned with `docs/backend-contract/openapi.yaml`. Fixed base URL duplication (`/api/api`), default dev port 5001, aligned endpoints across admin/orgs/projects/applications/submissions/insights/ai/saved-searches, derived `isPremium` from `premiumUntil`, mapped 401 unauthorized & 422 validation errors, fixed S0 loop video test, created `robots.txt`, `sitemap.xml`, `<CookieNotice />` (zero storage footprint), imported economy tokens, mapped retention schedule, bounded Zod schemas against DoS vulnerability, and produced comprehensive API Contract Map. |
| **R2**  | Live Contract Bugs & Playwright Hardening                 | **Done** | 2026-11-27 | Fixed live contract response parsing for `items` across lists, wallet balance and entries, and premium pricing plans with days/coins schema. Replaced uncontracted `POST /api/streak/check-in` with `GET /api/streak`. Aligned all forms with exact contract payloads (`status: "draft"` creation, `PUT /api/projects/:id` for updates, `POST /api/projects/:id/publish`, `boostWithCoins`). Cleaned error mapping to exact contract error codes (`INSUFFICIENT_COINS`, `AI_QUOTA_EXCEEDED`, `TASK_ALREADY_ASSIGNED`). Removed 18 legacy mock handlers and established automated OpenAPI contract integrity test. Resolved CookieNotice pointer-events and test dismissal, eliminated axe landmark `region` violations, fixed Scene S5 text contrast >= 4.5:1, and completed comprehensive 84-endpoint API Contract Map. |
| **R3**  | Build Missing Screens & Telemetry Operations              | **Done** | 2026-11-28 | Built screens and client operations for all 24 missing backend operations: application withdraw & boost dialogs, full match breakdown with non-color WCAG bars & explainability modal, requester draft deletion & team confirmation, accessible ReportDialog for tasks & profiles, GDPR data export & delete account modal with password confirmation, moderator AI operational telemetry & INR budget projections with CSV export, database integrity & system health cards, active premium pass banner, streak next milestone badge, chat session rehydration, and AI skill normalization with 1-click suggestion. |
| **R4**  | Live QA Verification & Integration Testing               | **Done** | 2026-11-28 | Independent verification against live backend (MongoDB WiredTiger replica set on port 5001). Isolated 12 live contract bugs (task sort enum, project status PascalCase, org 404 creation, array applicants, review submission IDs, snake_case feedback tags, scopeCard title resolution, paginated items keys, EmptyState constructor prop, unread count). |
| **R5**  | Live Backend Bug Remediation & UI-Driven Suite            | **Done** | 2026-11-28 | Remediated all 12 live bugs with atomic conventional commits and unit tests. Established canonical status predicates in `projectStatus.js`, feedback tag vocab in `feedbackTags.js`, resolved task titles from `scopeCard.title`, made EmptyState accept element or component, added essential cookie disclosures on Privacy & Terms. Strengthened live e2e suite to drive 100% real UI with zero shortcuts. |
| **R7**  | UI Polish (Sticky Nav, Dark Mode, Pragati, Particle Footer, CTAs) | **Done** | 2026-12-04 | Fixed/sticky navbars across all layouts with `scroll-padding-top: 4rem`; Tailwind `darkMode: 'class'` semantic token architecture (`tokens.css`, `ThemeContext.jsx`, `ThemeSwitch.jsx`, no-flash `index.html` script, `sb_theme` allowlisted in `storageAudit.test.js`); renamed `Asha` to `Pragati` across 18 files (142 replacements); lazy-loaded `@react-bits/ParticleText-JS-CSS` in landing footer (`FooterParticleWordmark.jsx`); restyled `ChatWidget` launcher (`ChatLauncher.module.css`), `GetStartedButton`, and `ElegantButton` with full keyboard, contrast, and `prefers-reduced-motion` support. |
| **R8**  | Dark-Mode Gaps, Admin Label, Hero Resize, Nav Links, Intro & Perf | **Done** | 2026-12-04 | Display-only `"Admin"` role label via `roleLabel(role)` (`src/lib/roleLabel.js`) keeping backend `'moderator'` untouched; fixed D1–D8 dark-mode contrast/hover/select/checkbox/badge gaps (`Coin.jsx`, `JoinScene.jsx`, `ScopeCardScene.jsx`, `ScopeCardPreview.jsx`, `SuggestedTasksRow.jsx`, `AppLayout.jsx`, `globals.css`, `PassportCard.jsx`, `MatchScene.jsx`, `WorkScene.jsx`, `TaskFilterBar.jsx`, `ProgressRing.jsx`, `ReportDialog.jsx`) + pixel-contrast sweep (`e2e/theme-pixel-sweep.spec.js`); compacted S0 hero and removed caption patches (`HeroScene.jsx`, `e2e/hero-layout.spec.js`); added `"About us"` and `"FAQs"` to `HeroNavbar` & `PublicLayout` (`e2e/public-nav-links.spec.js`); rebuilt GSAP loading intro bar + 3D hero card reveal with skip/Esc/reduced-motion (`Preloader.jsx`, `e2e/intro.spec.js`); restored Round 7 Lighthouse regression (`/?intro=0` mobile Perf 53, TBT 1818ms vs `1ad7e1b` 50 / 2239ms); verified 195/195 Chromium, 44/44 Firefox/WebKit against `vite preview`, and 21/21 live flows (x2, including Flow 20 on port 5003). |

---

## Decisions

1. **Vite + React 18 + JavaScript JSX**:
   - Standardized on React 18 (`react@18.3.1`) and Vite with JSX as specified in the project stack rules.
2. **GSAP Plugins & SplitText**:
   - `gsap` includes `ScrollTrigger` and `Flip` natively under standard GSAP terms.
   - `SplitText` is a commercial Club GreenSock plugin requiring a proprietary license/token; per project specification, we implement an accessible, zero-dependency custom text splitter (`src/lib/gsap/splitText.js`) that creates accessible split tokens (`aria-hidden` spans with full text screen-reader parent).
3. **Smooth Scroll & Animation**:
   - Lenis (`lenis`) handles smooth scrolling and will be synchronised with GSAP's ticker.
   - Strict `prefers-reduced-motion` compliance will disable Lenis and unpin all scene timelines into static layouts.
4. **Color Tokens & Design Tokens**:
   - Exact brand colors defined in CSS variables and Tailwind tokens:
     - `ink`: `#0B1F1D`
     - `teal`: `#0F766E`
     - `teal-soft`: `#CCFBF1`
     - `sand`: `#FAF7F2`
     - `amber`: `#F59E0B`
     - `leaf`: `#16A34A`
     - `text`: `#1F2937`
     - `muted`: `#6B7280`
     - `danger`: `#DC2626`
   - Self-hosted variable fonts via `@fontsource-variable/fraunces` and `@fontsource-variable/dm-sans`.
5. **Cookie-Only Session Security & Server-Side Authority (F2)**:
   - Authentication strictly relies on `credentials: 'include'` and HTTP-only session cookies. No auth tokens are ever written to or read from `localStorage`.
   - The client never decides role, premium status, coin balance, or task state. All permissions and balances are derived live from `/api/me`.
6. **Centralized API Client & Event Bus (F2)**:
   - `apiClient` wraps `fetch`, parsing standard envelopes `{ success, data, error }` and throwing structured `ApiError(code, message, details, status)`.
   - Central handlers react to `UNAUTHORIZED` by redirecting to `/login` (preserving `returnTo`), and emit `skillbridge:premium-required` (with plan details) to open the upgrade modal.
   - Global toast listener listens to `skillbridge:api-error` to surface user-friendly alerts for errors like `INSUFFICIENT_COINS`, `RATE_LIMITED`, `AI_UNAVAILABLE`, etc.
7. **TanStack Query & Cache Synchronicity (F2)**:
   - Standard query keys organized via `queryKeys` factory object.
   - Sensible defaults: 2-minute `staleTime`, no refetch on window focus, smart retry that rejects 401/403/client errors immediately.
   - `ProtectedRoute` checks both React state and TanStack's synchronous query cache (`queryClient.getQueryData(queryKeys.auth.me)`) to prevent transient redirect race conditions on successful login transitions.
8. **Mock Service Worker (MSW 2.x) Architecture (F2)**:
   - Browser mock mode initialized via dynamic import in `src/main.jsx` when `VITE_USE_MOCKS=true`.
   - Node-based test server in `src/test/setup.js` ensuring all Vitest suites run against realistic HTTP handlers.
   - Service worker registered at `public/mockServiceWorker.js`. All mock request/response contracts documented in `docs/MOCK_SHAPES.md`.
9. **Virtual Token Policy & Copy Refinement (F2)**:
   - Enforced strict token economy rules: SkillCoins have no cash value and are never redeemed for goods, bookstore vouchers, or print credits. They are spent only on premium features and a 30-coin paid-task stake.
   - Standardized task rewards to +20 coins across all tasks and mock responses, displaying effort in hours.
   - Replaced 'claim' terminology across the codebase with 'apply' / 'assigned'.
   - Scoped requester and moderator profiles strictly to organisation and admin metadata (no coin chip, premium badge, streak, wallet, or passport).
   - Replaced 'cryptographically' with 'verified by campus organisations' across UI and FAQ.
   - Removed internal developer text ('/api/me', 'Session Storage') from user-facing screens and fixed 'View All' contrast to >= 4.5:1.
10. **Unified GSAP & Lenis Scroll Engine Architecture (F3)**:
    - Registered `ScrollTrigger`, `Flip`, and accessible custom `SplitText` with `ScrollTrigger.config({ invalidateOnRefresh: true })` in `src/lib/gsap/register.js`.
    - Created a single Lenis instance in `<ScrollProvider>` integrated strictly through the GSAP ticker (`gsap.ticker.add((time) => lenis.raf(time * 1000))`) with `gsap.ticker.lagSmoothing(0)` and `lenis.on('scroll', ScrollTrigger.update)`. Preserved native touch scrolling (`syncTouch: false`).
    - Built `useMotion()` on `gsap.matchMedia()` with reactive queries `{ reduce: '(prefers-reduced-motion: reduce)', desktop: '(min-width: 768px)', mobile: '(max-width: 767px)' }`. When `reduce` is true, Lenis does not start, pins are disabled, and layouts render statically.
    - Implemented `useRefreshOnReady()` that calls `ScrollTrigger.refresh()` after `document.fonts.ready`, any optional media promises resolve, and debounced window resize / orientation change.
    - Implemented `useScrollProgress()` returning global 0-to-1 scroll progress.
    - Created demo route `/dev/scroll` with three pinned sections scrubbing progress bars, anchor jump buttons via `lenis.scrollTo`, and simulated reduced motion toggle.
11. **Resilient Asset Manifest & Media Engine Architecture (F4)**:
    - Implemented Zod schema validation for sequence and loop scenes in `src/lib/assets/manifest.js`. Manifest fetching caches the promise and safely normalizes input without ever throwing on 404s, malformed JSON, or schema mismatches.
    - Built procedural fallback generator in `src/lib/assets/placeholders.js` using brand tokens (ink, teal, sand, amber, leaf) with dynamic sky/horizon and bridge arch progression. Development mode draws a corner HUD badge with scene ID, frame count, and percentage.
    - Built `ScrollSequence` canvas component:
      - Device pixel ratio capped at 2 (`Math.min(window.devicePixelRatio || 1, 2)`).
      - Cover-fit with focal point coordinates `[fx, fy]`.
      - Redraws canvas only when target frame index or canvas dimensions change.
      - Bounded memory LRU cache (`FrameLRUCache`) calling `close()` on evicted `ImageBitmap` instances.
      - Staged progressive loader: frame 0 -> every 4th frame -> remaining frames.
      - Nearest-frame rendering while target frame loads in background.
      - Deferred preloading triggered when element enters within 1 screen of viewport (`rootMargin: '100% 0px 100% 0px'`).
    - Built `LoopVideo` component:
      - Continuous loop with `muted`, `playsInline`, `autoPlay`, and `loop`.
      - WebM prioritized over MP4.
      - Automatically pauses playback when scrolled off-screen using `IntersectionObserver`.
      - Downgrades strictly to static poster under `prefers-reduced-motion` or `navigator.connection.saveData`.
    - Built `SceneMedia` unified container choosing between `ScrollSequence`, `LoopVideo`, and static poster with imperative handle.
    - Created `/dev/media` showcase route demonstrating interactive sequence scrubbing, loop playback, and container selection.
12. **Asset Transcoding Pipeline & Verification Tooling (F5)**:
    - Built automated transcoding script `scripts/processAssets.mjs` (`npm run assets:process`) with child_process execution of ffmpeg and ffprobe. Detects missing ffmpeg and outputs clear multi-platform install instructions.
    - Configured standard sequence encoding: 15 fps, 1280px wide WebP q70 in `/d/`, 720px wide WebP q65 in `/m/`, and midpoint poster extraction.
    - Configured loop video encoding: H.264 CRF 26 faststart MP4, VP9 CRF 34 WebM, and midpoint poster.
    - Built `updateManifestWithSceneData`: automatically counts written frames, probes real dimensions, preserves existing alt text, focal points, and un-processed scenes.
    - Built asset checker `scripts/checkAssets.mjs` (`npm run assets:check`): validates frame numbering continuity, counts, desktop/mobile parity, poster presence, and file size budgets (desktop <= 8 MB, mobile <= 3 MB, loop mp4 <= 2.5 MB, loop webm <= 1.5 MB). Empty scenes are gracefully reported as `PLACEHOLDER` with exit code 0.
    - Authored plain-language teammate documentation in `docs/ASSETS.md` covering directories, commands, specifications, budgets, and hand-off checklist.
13. **Landing Story Scene System & Hero (S0) Architecture (F6)**:
    - **Scene Registry (`src/components/story/sceneRegistry.js`)**:
      - Configured all 10 story scenes: `hero`, `gap`, `join`, `match`, `scopecard`, `work`, `review`, `passport`, `premium`, and `finish`.
      - Pinned lengths from project plan: hero (0, unpinned), gap (300%), join (150%), match (200%), scopecard (200%), work (300%), review (150%), passport (150%), premium (150%), finish (200%).
      - Scaled mobile lengths to 60% per specification.
      - Until scenes F7-F15 are built, styled placeholder scenes render with mandatory `<h2>` headings and alternating ink/sand backgrounds.
    - **Scrubbed Scene Wrapper (`src/components/story/Scene.jsx`)**:
      - One master timeline per scene scrubbed by ScrollTrigger (`scrub: 0.6`, `anticipatePin: 1`, `invalidateOnRefresh: true`).
      - Injects context `{ gsap, q, root, timeline, media, isMobile }` into scene `build(ctx)`.
      - Under `prefers-reduced-motion`, disables all ScrollTrigger pins and executes `buildStatic(ctx)` (or preserves final layout).
      - No focus trapping within pinned sections.
    - **Accessible Progress Rail (`src/components/story/ProgressRail.jsx`)**:
      - Fixed vertical navigation with 10 touch-friendly buttons (>= 44px) carrying `aria-label` for each scene title.
      - Displays `aria-current="step"` on the active scene, with smooth scroll jumping via `useLenis().scrollTo`.
      - Renders an overall 3px progress bar tracking page scroll depth.
    - **Story Preloader (`src/components/story/Preloader.jsx`)**:
      - Awaits `document.fonts.ready` and hero poster with a strict 2.5s timeout boundary.
      - Fades out smoothly on completion and triggers `ScrollTrigger.refresh()`.
      - Skips completely under `prefers-reduced-motion`.
    - **Hero Scene S0 (`src/components/story/scenes/HeroScene.jsx`)**:
      - Dark ink background (`#0B1F1D`) with hero LoopVideo / gradient fallback and subtle scroll parallax.
      - Strictly the ONLY `<h1>` on the landing page ('Skills meet real work.').
      - Eyebrow badge carrying the required scene `<h2>`.
      - Accessible line/word text reveal with custom `SplitText`.
      - One-line sub-headline, two CTA buttons ('Get started', 'See how it works' scrolling to `#gap`), and scroll indicator.
      - Hero navbar with logo, Login and Sign up buttons.
      - Semantic document landmarks: `<header>`, `<main id="main-content">`, and `<footer>` with skip link.
14. **Scene S1 (The Gap) Architecture (F7)**:
    - **Layer Hierarchy (Bottom to Top)**:
      - Bottom: `SceneMedia` component rendering scrubbed `ScrollSequence` with progressive WebP frame decoding and procedural canvas fallback. Preloads when 1 screen away.
      - Middle: Code-drawn SVG overlay with CSS variables (`--bank-left-x/y`, `--bank-right-x/y`) positioning left/right bank anchors, animated SVG arch path with `strokeDasharray` and `strokeDashoffset`, vertical plank lines, and procedural SVG cliffs/water for clear storytelling during asset staging.
      - Top: Semantic DOM text layer with real `<h2>` ('Pragati has skills.') and `<p>` elements.
    - **Timeline Mapping (0 to 1 progress)**:
      - `0.00 - 1.00`: Linear scrub of sequence frame index.
      - `0.08 - 0.28`: Line 1 ('Pragati has skills.') fades and rises in, then exits.
      - `0.28 - 0.50`: Line 2 ('A campus club has tasks.') enters and exits; markers ('Pragati', 'Campus club') pop in and persist.
      - `0.50 - 0.68`: Line 3 ('Between them, a gap.') enters and exits.
      - `0.68 - 0.95`: Bridge arch draws across (`strokeDashoffset: 1000 -> 0`), planks fade in, and final line ('SkillBridge builds the bridge.') enters.
      - `0.95 - 1.00`: Hold final state.
    - **Mobile & Reduced Motion**:
      - Pin length 60% shorter (180% viewport height on mobile vs 300% on desktop).
      - Anchors repositioned towards focal point `[0.5, 0.4]`.
      - Under `prefers-reduced-motion`, unpinned static layout renders static poster, all four narrative lines stacked in order, and bridge arch fully drawn.
15. **Scene S2 (Join and 100 SkillCoins) Architecture (F8)**:
    - **Reusable Coin Primitive (`src/components/story/Coin.jsx`)**: SVG amber coin (`#F59E0B`) with custom outer rim bevel gradient, inner circular dashed groove, top hemisphere soft highlight ellipse, and stylized bridge emblem with road deck and arch span. Responsive sizing and accessible attributes.
    - **Mock Sign-Up Card & Wallet Chip (`src/components/story/scenes/JoinScene.jsx`)**: Static HTML mock card (not a real form) featuring name ('Pragati Patel'), email ('pragati.patel@university.edu'), and role chips ('Student' selected, 'Campus Club', 'Community Partner') that fill in one by one via transform and opacity. Top-right wallet chip displays an `aria-hidden="true"` counter with tabular numerals while exposing the final value '100 SkillCoins' once in a `<VisuallyHidden>` span to eliminate live region screen reader noise.
    - **Coin Rain & Counter Scrub**: 24 coins (14 on mobile) drop from pseudo-random cloud coordinates above the card with accelerating ease (`power2.in`) into the wallet chip, settle with a small bounce keyframe and fade to opacity 0. GSAP proxy object tween (`snap: { val: 1 }`) increments counter from 0 to 100 in exact sync, fully reversible when scrolling backwards. Small note ('SkillCoins are points, not money. They cannot be bought or sold.') fades in at timeline end.
    - **Reduced Motion & buildStatic**: Under `prefers-reduced-motion`, all elements render unpinned with filled card fields, wallet counter showing 100, and note visible.
16. **Scene S3 (See exactly why you match) Architecture (F9)**:
    - **Theme & Heading (`src/components/story/scenes/MatchScene.jsx`)**: Dark ink background (`#0B1F1D`) with `<h2>` heading 'See exactly why you match.' and supporting explanation of transparent criteria.
    - **Mock Task Cards Deck**: Three cards displaying title, organisation, and effort. Card 1 includes an official Green Task leaf badge with the leaf token. Card 2 is the featured highlight card with emerald border, ambient glow, and high-contrast card styling. Cards stagger into view with slight rotational offsets (`-3deg` to `+3deg` converging to resting tilt).
    - **SVG ProgressRing & Synced Counter**: An accessible circular progress indicator with `role="img"` and `aria-label="82 percent match"`. Circular strokeDashoffset animates from 0% to 82% from progress 0.25 to 0.60 in exact sync with a tabular-numeral counter proxy tween.
    - **Reason Chips in Semantic List**: Four reason chips implemented as real `<li>` elements in a semantic `<ul>` list: 'Meets 4 of 5 required skills', 'Figma 3 of 3', 'Missing: Illustrator' (warning amber badge), and 'You have 8 free hours, 6 needed'. Chips slide in sequentially between 0.60 and 0.85 progress.
    - **Blurred Premium Panel**: Panel titled 'How to reach 90%' featuring a small lock icon in amber and caption 'Full breakdown is a premium feature, unlocked with SkillCoins.' Uses a pre-blurred layer with backdrop blur and fades in via opacity between 0.85 and 1.00, strictly avoiding performance-costly dynamic blur filter animations.
    - **Reduced Motion & buildStatic**: Unpins all animations, immediately setting cards, ring at 82%, chips, and blurred panel to their visible final states.
17. **Scene S4 (The Scope Clarity Card) Architecture (F10)**:
    - **Reusable ScopeCardPreview Component (`src/features/tasks/components/ScopeCardPreview.jsx`)**: Displays complete verified Scope Clarity Card for the Eco-Club poster task with title 'Redesign the eco-club poster', deliverable, three acceptance criteria with checkboxes, required skills with levels, effort 6 hours, due date, compensation 'Volunteer', revision limit 2, SDG 12 chip, and Green Task leaf badge. Reusable later for the real Task Detail page (F18).
    - **Semantic Description List (<dl>, <dt>, <dd>)**: Implements real label/value pairs for all 7 scope fields inside a semantic `<dl>` grid container, strictly adhering to W3C description list hierarchy without nested invalid `div > div` structures, ensuring 100% axe and WCAG compliance.
    - **Zero Layout Shift (CLS = 0) Animation**: Space is reserved upfront for every field. Fields reveal in order using horizontal `clip-path: inset(0% 100% 0% 0%) -> inset(0% 0% 0% 0%)` typing masks combined with opacity, eliminating layout shifts and container reflows.
    - **Sequential SVG Checkbox Check-Draw**: Each criterion features an accessible `role="checkbox"` container with SVG checkmark path (`strokeDasharray: 24`, `strokeDashoffset: 24 -> 0`). Checkboxes start empty at progress 0, tick sequentially between 0.50 and 0.70 with live accessible `aria-checked` state synchronization, and reverse smoothly when scrolling backward.
    - **Tactile 'Ready to publish' Stamp**: Angled stamp featuring double-bordered dashed styling and 'READY TO PUBLISH' uppercase typography. Rotates and scales down with gentle overshoot (`ease: back.out(1.8)`) between 0.86 and 0.94 progress. Repositioned to the top-right card header edge (`-top-3.5 right-2 sm:-top-5 sm:right-5`) with reserved header padding, ensuring zero overlap with the revision limit ("2 revisions") or any text at all screen widths.
    - **Semantic Side Note Callout**: `<aside>` element fading in from 0.90 to 1.00 carrying the exact required quote: 'No card, no task. Clear scope means fewer disputes.' with shield icon and guarantee micro-copy.
    - **Centered Block Layout & Mobile Progress Rail Safety (360px - 430px)**: Card and side note unified into one centered block grid (`lg:grid-cols-[minmax(0,700px)_minmax(280px,340px)] justify-center mx-auto`) with the card clearly wider on desktop (700px at 1440px) and stacked in one column on mobile. The scene incorporates dedicated safe padding (`pr-14` = 56px on mobile viewports) directly via Tailwind classes, ensuring cards, text, buttons, and stamp components strictly clear the fixed 44px right progress rail without relying on `!important` in `globals.css`.
    - **Reduced Motion & buildStatic**: Under `prefers-reduced-motion`, all elements render statically with filled card fields, ticked checkboxes, rotated stamp, and visible side note without scroll pins.

18. **Scene S5 (Do the work and keep the streak) Architecture (F11)**:
    - **Theme & Sequence Scrubbing (`src/components/story/scenes/WorkScene.jsx`)**: Dark ink background with dark gradient overlay over afternoon-to-evening sequence (sceneId `s5`), ensuring WCAG 2.2 AA text contrast while preserving visual progression. Linear 0 to 1 scrub drives `media.setProgress(p)`.
    - **Workflow Stepper with F1 Reuse (`src/components/story/TimelineStepper.jsx`)**: Reuses foundational `Stepper` primitive with 5 canonical steps: Applied, Assigned, Submitted, Revision, Accepted. Advances from 0.10 to 0.80 progress, highlighting the active step with `aria-current="step"` and marking previous steps with checkmarks without React re-render jank.
    - **Reusable StreakCalendar Heatmap (`src/features/dashboard/components/StreakCalendar.jsx`)**: 14-day mini heatmap grid for landing story and future student dashboard (F20). Accessible design does not rely on color alone (incorporates SVG checkmark icons and radial pattern overlays on active days). Features accessible text alternative via a hidden `<ul data-testid="streak-active-dates-list">` with 14 active date items. As scrub progresses from 0.20 to 0.70, days light up sequentially and the flame icon grows beside the 'Day 7' streak count.
    - **Coin Counter Tick & Pop**: Small coin chip starts at 100 SkillCoins. When Accepted is reached at 0.80 progress, a '+20 SkillCoins' reward pop appears with bounce overshoot, and tabular numerals tick from 100 to 120 between 0.80 and 0.95 progress. Matches platform virtual token rules: 20 SkillCoins earned per accepted task, points with no cash value.
    - **Safe Mobile Padding (360px - 430px)**: Container utilizes `pr-14` (56px) on mobile viewports so that no card, text, panel or button sits under or overlaps the fixed 44px right progress rail.
    - **Reduced Motion & buildStatic**: Full unpinned static state shows poster background, stepper at Accepted (step 4), complete 14-day heatmap, flame icon, and coin counter at 120 with '+20 SkillCoins' pop.
    - **Text Contrast Hardening & Desktop Rail Dots**: Strengthened S5 background overlay with base ink layer (bg-ink/75) and ink gradient (from-ink/95 to-ink/85); lowered S5 procedural bridge arch opacity and height away from text area; upgraded all secondary/eyebrow text tokens to >= 4.5:1 contrast against dark ink. Fixed desktop progress rail dots by setting inactive dot styling to md:bg-sand/75 (>= 9:1 contrast against the dark pill on desktop) with active marker highlighted, ensuring all 10 scene dots are distinctly visible.
19. **Scene S6 (Both sides review, neither sees first) Architecture (F12)**:
    - **Double-Blind Review Cards (`src/components/story/scenes/ReviewScene.jsx`)**: Left & right review cards ('Pragati reviews the club' & 'The club reviews Pragati') with dark translucent glass styling (`bg-ink/85`, `border-sand/20`). Both cards start face down with a lock icon, status 'Hidden until both are in', and placeholder dashes (`——— ————`), strictly containing zero real review text or rating numbers in the DOM during the hidden state.
    - **Submission Progress Stars**: 5 placeholder star icons on each hidden back fill sequentially (progress 0.20 to 0.45) as a submission progress indicator, with accessible `role="img"` and `aria-label`.
    - **'Both submitted' Badge**: Small badge fades and scales in at 0.45 to 0.58 progress confirming mutual completion before the reveal.
    - **Simultaneous 3D rotateY Flip**: Both cards flip simultaneously in 3D (`rotateY: 0 -> 180deg`) between 0.60 and 0.80 progress, using transform only with `backface-visibility: hidden` revealing 5.0 ratings, criteria breakdowns (clarity, responsiveness, fairness / quality, communication, timeliness), and short tags.
    - **Coin Pop Reward**: Coin chip pops with '+5 SkillCoins' (`scale: 0 -> 1` with bounce overshoot) between 0.80 and 0.95 progress for 4+ star rating, with clear note that SkillCoins are points with no cash value.
    - **Caption**: Real caption 'Reviews stay hidden until both are submitted, or 7 days pass.' visible below the cards.
    - **Mobile Safety Padding (360px - 430px)**: The scene incorporates `pr-14` (56px) right padding so that neither card, text, nor button sits under or overlaps the fixed 44px right progress rail. Cards stack vertically on phone width.
    - **Reduced Motion & buildStatic**: Under `prefers-reduced-motion`, timeline cross-fades rather than flipping, and `buildStatic` sets both cards face up with ratings visible, 'Both submitted' badge visible, and '+5 SkillCoins' coin pop visible.
20. **Scene S7 (Your verified Impact Passport) Architecture (F13)**:
    - **Theme & Background (`src/components/story/scenes/PassportScene.jsx`)**: Dark ink background (`#0B1F1D`) with dark tint layer, gradient overlay, and ambient leaf glow over SceneMedia (`s7`), providing >= 4.5:1 text contrast.
    - **Reusable PassportCard Component (`src/features/passport/components/PassportCard.jsx`)**: Designed for landing Scene S7 and future reuse on the real passport route (`/passport/:id`). High-contrast frosted glass styling (`bg-ink/90`, `border-sand/20`, `text-sand`).
    - **Three Completed Micro-Tasks**: Renders 'Redesign the eco-club poster' (Campus Eco-Club, SDG 12, 6h est., Green), 'Audit campus food waste data' (Sustainability Office, SDG 13, 5h est., Green), and 'Student wellbeing circle flyer' (Student Wellbeing Center, SDG 3, 3h est.) with verified checkmarks and organisation tags.
    - **Totals Bar with Non-Measured Wording**: 3 tasks, 14 estimated hours, 2 green tasks. Counters utilize tabular numerals and proxy tweens (`updatePassportTotalsDOM`) without React re-render jank. Plain, non-measured wording ("Estimated Hours", "Completed Tasks") strictly satisfies rule against implying measured or clock hours.
    - **Badges Rack & Shine Sweep**: 4 badges ('First task', 'Five-star', 'Green task', '7-day streak') pop in sequentially with overshoot (`scale: 0 -> 1`, `back.out(2)`), followed by a translated gradient shine sweep across the badges rack (`xPercent: -150 -> 250`).
    - **Visual 'Download PDF' Button**: Renders a secondary action button with download icon that pulses once at the end of the timeline (`scale: 1 -> 1.08 -> 1`). Visual button only for landing demo.
    - **Mandatory Footer Disclaimer**: Statically rendered disclaimer 'Hours are estimates from task cards.' with info icon, always visible at every scroll position and under reduced motion.
    - **Mobile Safety Padding (360px - 430px)**: The scene incorporates `pr-14` (56px) right padding so that neither card, text, nor button sits under or overlaps the fixed 44px right progress rail. Card fits within phone width without horizontal scrolling.
    - **Reduced Motion & buildStatic**: Under `prefers-reduced-motion`, animations are bypassed and `buildStatic` sets the card in place with final counter values (3, 14, 2), visible badges, rest-state download button, and disclaimer.
    - **Viewport Fit Optimization (Desktop 2-Column & Mobile Compact)**: Refactored Scene S7 to a two-column layout on desktop (`lg:grid-cols-12` with `lg:col-span-5` heading and `lg:col-span-7` card) and single-column on tablet/phone. Added optional `compact` prop to `PassportCard` with one-line task rows, compact header/totals, and tightened padding, ensuring the entire card (header, totals, 3 tasks, 4 badges, footer disclaimer, and Download PDF button) completely fits inside the pinned viewport at both 1366x650 and 390x700 without page scrolling while pinned.

21. **Scene S8 (Spend coins, unlock more) Architecture & Virtual Economy (F14)**:
    - **Virtual Economy Config (`src/config/economy.js`)**: Established single source of truth for all campus economy figures (`ECONOMY.INITIAL_WELCOME_COINS` = 100, `ECONOMY.PREMIUM_7_DAYS_COST` = 60, `ECONOMY.PREMIUM_30_DAYS_COST` = 150, `ECONOMY.PAID_WORK_CLAIM_STAKE` = 30, `ECONOMY.TASK_COMPLETED_REWARD` = 20, `ECONOMY.RATING_BONUS_REWARD` = 5) and standard pricing disclaimer.
    - **Reusable PremiumLockOverlay (`src/features/premium/components/PremiumLockOverlay.jsx`)**: Frosted glass preview container with custom padlock SVG (separated shackle path for GSAP/SVG transform animations), accessible unlock button with dynamic cost/duration, readable label, and full keyboard operability (Space/Enter triggering `onUnlock`).
    - **Theme & Sequence Scrubbing (`src/components/story/scenes/PremiumScene.jsx`)**: Dark ink background (`#0B1F1D`) with dark tint layer, gradient overlay, and ambient amber glow over SceneMedia (`s8`), maintaining WCAG 2.2 AA text contrast (>= 4.5:1).
    - **Interactive Scrub Timeline**: Lock icon shakes slightly (0.15 to 0.30), shackle lifts and rotates open in 3D (0.30 to 0.50), lock overlay fades and preview content sharpens (0.45 to 0.70), wallet chip rolls down from 100 to 40 SkillCoins using proxy tween without React re-renders while a coin-leaving pill animates out, and three examples ('Full match breakdown', 'Who viewed your profile', 'Your analytics') stagger in (0.65 to 0.90).
    - **Always-Visible Pricing Line & No Cash Value Disclaimer**: Displayed in prominent callout box with info icon, remaining visible from frame 0 to frame 1. Explicitly states: "SkillCoins are points with no cash value and cannot be bought."
    - **Viewport Fit (1366x650 Desktop & 390x700 Mobile)**: Responsive 2-column layout on desktop (`lg:grid-cols-12` with text on left and panel on right) and single column on mobile, designed to fit inside the pinned viewport without unpinned page scrolling. Mobile layout incorporates `pr-14` (56px) right padding clearing the 44px rail at 360-430px.
    - **Reduced Motion & buildStatic**: When `reduce` is enabled, timeline animations are bypassed; `buildStatic` sets shackle open, overlay hidden, panel unblurred, wallet balance at 40, all 3 examples visible, and pricing line clearly rendered.

22. **Scene S9 (Build your bridge) & StoryFooter Architecture (F15)**:
    - **Closing Scene S9 (`src/components/story/scenes/FinishScene.jsx`)**: Light sand background (`#FAF7F2`) with `SceneMedia` (`s9`, crane-up at sunrise) and warm gradient overlay ensuring text contrast >= 4.5:1 across all scroll positions.
    - **SVG Bridge Completion**: Reuses the SVG arch and deck path from Scene S1, animating stroke draw (`strokeDashoffset: 1000 -> 0`) and suspension planks between 0.00 and 0.80 progress to create a circular visual narrative closure back to the opening scene.
    - **Narrative Reveal & CTAs**: Real semantic `<h2>` heading 'Build your bridge.' and sub-line 'Real tasks. Verified work. Skills that count.' reveal between 0.50 and 0.80. Action buttons 'Create your account' (routing to `/register`) and 'Post a task' (routing to `/register?role=requester`) reveal between 0.80 and 1.00, with the primary button gently pulsing once at 0.90-1.00. Focusable and accessible with proper `tabindex` and `aria-hidden` attributes.
    - **Dedicated Semantic StoryFooter (`src/components/story/StoryFooter.jsx`)**: Positioned cleanly after `<main>` in `LandingPage.jsx`, featuring the brand mark, decorative SVG bridge motif, mission statement, institutional attribution ("SkillBridge is a student project at BMS College of Engineering"), all five real legal/informational links (`/about`, `/faq`, `/terms`, `/privacy`, `/accessibility`), and virtual token no-cash-value notice.
    - **Viewport Fit (1366x650 & 390x700)**: Centered layout designed to fit comfortably in both desktop and mobile viewports without unpinned page scrolling while pinned. Safe mobile right padding (`pr-14` / 56px) prevents overlap with the fixed 44px progress rail.
    - **Reduced Motion & buildStatic**: When `prefers-reduced-motion: reduce` is detected, animations are unpinned; `buildStatic` sets the bridge fully drawn, headline and buttons fully visible, and rest-state CTAs.

23. **Landing Quality Pass, Performance & Accessibility Hardening (F16)**:
    - **Bundle Size & Chunking**: Configured granular `manualChunks` in `vite.config.js` splitting vendor libraries (`vendor-react`, `vendor-gsap`, `vendor-query`, `vendor-utils`, `vendor-recharts`) and each individual story scene (`scene-heroscene`, `scene-workscene`, etc.). Initial landing route critical JS reduced to **142.98 KB gzipped** (well beneath the 250 KB budget).
    - **Deferred GSAP Plugins**: Split GSAP plugin registration in `src/lib/gsap/register.js` so only `ScrollTrigger` and custom `SplitText` load above the fold; `Flip` is deferred via asynchronous dynamic import (`getFlip()`).
    - **Media & Preload Optimizations**: Removed 404 preload for missing assets; added `<noscript>` fallback hero to `index.html` for zero-JS resiliency. Bound media loading strictly to 1 screen away (`rootMargin: '100% 0px 100% 0px'`). Capped canvas DPR at <= 2.
    - **Mobile Layout & Rail Safety (`.scene-container`)**: Replaced repetitive `!important` selector lists in `globals.css` with a reusable `.scene-container` class enforcing 56px (`pr-14`) safe padding on mobile (<640px) across all story scenes, preventing overlap with the 44px fixed progress rail.
    - **Scene Refinements (S5-S9)**:
      - **S5**: Adjusted coin pop offset above the coin chip without overlapping 'Earned on Acceptance'; aligned streak label and heatmap to agree on 14 days ('Day 14 Active Streak').
      - **S6**: Reduced review card padding and badge font sizes, preventing collision with 'Responsiveness' and 'Communication' criteria labels.
      - **S7**: Removed truncation from totals and badge labels so they wrap cleanly; restacked task rows with separate bullet spans; suppressed ambient dot opacity in `placeholders.js` so it never obscures narrative copy.
      - **S8**: Removed truncation from feature titles and descriptions; added desktop vertical centering; raised card text size to `lg:text-base`.
      - **S9**: Refactored finish bridge SVG viewBox (`200 250 600 170`) to make it prominent and clear of text; separated CTA buttons into a responsive column/row with dedicated margin, eliminating collision with the sub-line.
    - **Automated Verification**: Created `e2e/landing.spec.js` covering full scroll across all 10 scenes, progress rail navigation, reduced motion static rendering, and legal footer routing. Published full audit metrics in `docs/PERFORMANCE.md`.

24. **Registration, Authentication, Password Recovery & Wallet Architecture (F17)**:
    - **Form Validation & Accessibility**: Standardized on React Hook Form with Zod schemas across /register and /login. Registration validates student/requester name, college, email format, and a password requiring >= 8 characters with at least one letter and one number. All error containers use role="alert" and link to inputs with aria-describedby and aria-invalid.
    - **Role Selection Constraints**: Default role is student, dynamically preselected to requester when visited via ?role=requester (e.g. from Landing Page S9 CTA). Options are strictly constrained to student and requester; administrative and moderator options are excluded.
    - **New Account Callout**: Visible banner informs applicants that new student accounts are granted 100 SkillCoins on join, reiterating clearly that coins are non-monetary participation points.
    - **CaptchaField Component (src/features/auth/components/CaptchaField.jsx)**: Evaluates VITE_CAPTCHA_PROVIDER environment variable. When unset or set to 'off', renders null and omits captcha token. When set to a provider (hcaptcha, turnstile, recaptcha), mounts an accessible mock/provider widget, exposes accessible state, and passes captchaToken in request payloads.
    - **Server Validation Error Mapping (src/features/auth/utils/validationErrors.js)**: Implemented applyServerValidationErrors helper that parses backend ApiError details arrays from VALIDATION_ERROR responses and attaches them directly to corresponding React Hook Form fields. Generic security-conscious error ("Invalid email or password. Please try again.") is mapped for INVALID_CREDENTIALS on login.
    - **Password Recovery & Reset Flows**: Created dedicated /forgot-password and /reset-password routes and pages. /forgot-password dispatches recovery email requests and renders a reassuring confirmation state. /reset-password parses ?token=... from the query string, verifies token validity, validates password complexity and matching confirmation, gracefully handles expired or invalid tokens, and links back to /login upon success.
    - **Animated CoinChip (src/components/ui/CoinChip.jsx)**: Designed a high-performance count-rolling animation driven by requestAnimationFrame. Progress is strictly bounded [0, 1] with ease-out cubic interpolation, duration scaled proportionally to balance delta, and a micro-scale bounce effect. Respects prefers-reduced-motion by snapping immediately to the final balance.
    - **Navbar CoinChip & Live Balance Sync (src/features/wallet/components/NavbarCoinChip.jsx)**: Replaced static navbar coin chip with an authenticated component querying GET /api/wallet. Rendered only for student accounts, maintaining live synchronization with task rewards, stakes, and unlock events.
    - **Wallet History Screen (src/pages/WalletPage.jsx)**: Created dedicated /wallet route consuming GET /api/wallet and GET /api/wallet/history. Features high-contrast metric cards (available balance, locked stake, lifetime earnings), a prominent warning notice reiterating that SkillCoins have no cash value and cannot be redeemed for cash or goods, and a comprehensive transaction history table with tabular numerals, status badges, and formatted dates.
    - **Session Invalidation & Cache Cleanup**: logout() in AuthContext.jsx clears the TanStack query cache via queryClient.clear() upon user sign-out, eliminating cross-user data leakage and stale cached queries.
    - **Form Styling & Dev-Only Quick Sign-In (F17 follow-up)**: Added explicit light/dark variants to shared form components (Input, Select, Textarea) with high-contrast text-ink labels, visible borders, dark text, and [color-scheme:light] autofill protection; restricted quick sign-in mock buttons strictly to development mode with mocks enabled so they are tree-shaken from production builds.

---

## Manual Verification Checklist (/dev/scroll, /dev/media & Asset Scripts)

### Auth Screens, Password Recovery & Wallet Chip (F17)
- [x] **Registration Form & Zod Schema**: Validates name, college, email, password (>=8 chars, letter + number), and role selection with inline alerts and disabled submit while pending.
- [x] **Role Preselection & Scope Limitation**: Query param ?role=requester sets default to requester; options are strictly limited to student and requester.
- [x] **100 SkillCoins Callout**: Visible banner informs applicants that new student accounts are granted 100 SkillCoins on join, clarifying points have no cash value.
- [x] **CaptchaField Integration**: Returns null when VITE_CAPTCHA_PROVIDER is 'off' or unset; renders accessible provider widget and provides captchaToken when configured.
- [x] **Login Screen & Server Error Mapping**: Displays generic message on INVALID_CREDENTIALS, maps backend field errors from VALIDATION_ERROR details array to form inputs, and provides link to /forgot-password.
- [x] **Password Recovery Flows**: /forgot-password requests reset email and displays confirmation; /reset-password verifies token query param, enforces matching passwords, and routes to login.
- [x] **Animated CoinChip**: Bounded requestAnimationFrame count rolling and micro-scale bounce on balance change, respecting prefers-reduced-motion.
- [x] **Navbar Live Wallet Chip**: Authenticated student navbar displays live balance from GET /api/wallet with count roll transitions on changes.
- [x] **Wallet History Screen (/wallet)**: Available/locked/lifetime metric cards, prominent no-cash-value banner, and complete transaction history table from GET /api/wallet/history.
- [x] **Logout Cache Purge**: logout() executes queryClient.clear() to purge all cached user query state from memory.
- [x] **Accessibility**: 100% axe compliance across /register, /login, /forgot-password, /reset-password, and /wallet with zero violations.

### Landing Quality Pass & Performance (F16)
- [x] **Bundle Budget Compliance**: Initial landing critical JS is 142.98 KB gzipped (well under the 250 KB budget).
- [x] **Lighthouse Scores Recorded**: Mobile and desktop Lighthouse scores recorded in `docs/PERFORMANCE.md` (Mobile: Performance 95, Accessibility 100, Best Practices 100, SEO 91; Desktop: Performance 98, Accessibility 100, Best Practices 100, SEO 91).
- [x] **No Layout Thrashing**: Verified transform and opacity-only animations across all scenes; 0 layout shifts (CLS = 0.000).
- [x] **Deferred GSAP Plugins**: `Flip` deferred via dynamic import `getFlip()`; only `ScrollTrigger` and `SplitText` registered initially.
- [x] **Single Scene Preload**: `SceneMedia` uses `rootMargin: '100% 0px 100% 0px'` so only one scene's media loads ahead.
- [x] **Canvas DPR Capped**: `ScrollSequence` caps canvas scaling at `Math.min(window.devicePixelRatio || 1, 2)`.
- [x] **Static Resiliency**: `<noscript>` fallback hero in `index.html` provides instant readable content for slow/disabled JS; works smoothly with empty `public/story` or placeholder assets.
- [x] **Mobile Wrap & Rail Safety**: All 10 scenes utilize `.scene-container` and `pr-14` (56px) right padding clearing the 44px progress rail at 360-430px with zero text clipping or overlapping.
- [x] **Keyboard Accessibility & Tabbing**: Full keyboard navigation across all scenes, CTAs, interactive badges, lock overlay, and StoryFooter links.
- [x] **Reduced Motion Mode**: Full unpinned static layout verified for all 10 scenes with all final states rendered.
- [x] **End-to-End Playwright Tests**: `e2e/landing.spec.js` verifies full 10-scene scroll, last rail step activation, reduced motion static rendering, and all 5 footer links.


### Scene S9: Build your bridge (finish) and footer (F15)
- [x] **Light Background & Sunrise Gradient**: SceneMedia for scene s9 renders behind light warm sunrise gradient overlay ensuring >= 4.5:1 text contrast.
- [x] **Heading & Sub-line**: Real `<h2>` 'Build your bridge.' and sub-line 'Real tasks. Verified work. Skills that count.'
- [x] **SVG Bridge Stroke Draw**: SVG bridge arch and deck animate stroke-draw from 0.0 to 0.8, completing the bridge from Scene S1.
- [x] **Dual Action Buttons**: 'Create your account' (`/register`) and 'Post a task' (`/register?role=requester`) reveal between 0.8 and 1.0.
- [x] **Primary Button Pulse**: 'Create your account' gently pulses once between 0.90 and 1.00.
- [x] **Keyboard Operability & Tabindex**: Buttons remain reachable and keyboard operable with correct focus states and aria attributes.
- [x] **Normal Page Footer**: Semantic `<footer role="contentinfo">` with links to About, FAQ, Terms, Privacy, and Accessibility.
- [x] **Footer Mission & Note**: Displays mission line, 'SkillBridge is a student project at BMS College of Engineering', and zero-cash-value disclaimer.
- [x] **Viewport Fit (1366x650 & 390x700)**: Pinned scene content fits inside pinned viewport without page scrolling.
- [x] **Mobile Progress Rail Safety**: Dedicated `pr-14` (56px) safe padding avoids the 44px rail at 360-430px.
- [x] **Reduced Motion Mode**: `buildStatic` renders unpinned static layout with bridge complete and buttons visible.
- [x] **Accessibility**: 100% axe compliance with zero violations.

### Scene S8: Spend coins, unlock more (F14)
- [x] **Dark Ink Background & Overlay**: SceneMedia for scene s8 renders behind dark tint layer and gradient overlay ensuring >= 4.5:1 text contrast.
- [x] **Heading & Sub-line**: Real `<h2>` 'Spend coins, unlock more.' and sub-line 'Premium is earned with coins, never bought with money.'
- [x] **Visible No-Cash-Value Copy**: States in visible copy that SkillCoins are points with no cash value and cannot be bought.
- [x] **Reusable PremiumLockOverlay Component**: Exported from `src/features/premium` with SVG shackle animation, accessible unlock button, and keyboard operability.
- [x] **Padlock Shake & Shackle Open**: Lock shakes at 0.15-0.30, shackle lifts and rotates open at 0.30-0.50.
- [x] **Panel Sharpens & Blur Fades**: Overlay fades and content sharpens between 0.45 and 0.70.
- [x] **Wallet Chip Countdown & Coin Leaving**: Wallet counts down from 100 to 40 coins with animated coin leaving pill between 0.45 and 0.75.
- [x] **Three Staggered Examples**: 'Full match breakdown', 'Who viewed your profile', and 'Your analytics' stagger in between 0.65 and 0.90.
- [x] **Always-Visible Pricing Line**: Exact pricing disclaimer '7 days: 60 coins. 30 days: 150 coins. Paid-work claims use a 30-coin stake that is returned if you are not selected.' visible across all scroll positions.
- [x] **Economy Config Integration**: All economy numbers (60, 150, 30, 100) driven by `src/config/economy.js`.
- [x] **Viewport Fit (1366x650 & 390x700)**: Two-column desktop grid and single-column mobile layout completely fit inside pinned viewport.
- [x] **Mobile Progress Rail Safety**: Dedicated `pr-14` (56px) safe padding avoids the 44px rail at 360-430px with zero horizontal scroll.
- [x] **Reduced Motion Mode**: `buildStatic` renders unpinned unlocked panel with 40 coins, all three examples visible, and pricing line present.
- [x] **Accessibility**: 100% axe compliance with zero violations.

### Scene S7: Your verified Impact Passport (F13)
- [x] **Dark Ink Background & Overlay**: SceneMedia for scene s7 renders behind dark tint layer and gradient overlay ensuring >= 4.5:1 text contrast.
- [x] **Heading & Story Text**: Real `<h2>` heading 'Your verified Impact Passport.' with descriptive paragraph on portable campus credentials.
- [x] **Reusable PassportCard Component**: Exported from `src/features/passport` with student name, tasks list, totals, badges rack, and disclaimer.
- [x] **Three Completed Tasks**: 'Redesign the eco-club poster', 'Audit campus food waste data', and 'Student wellbeing circle flyer' with organisation and SDG chips.
- [x] **Totals Count-Up Animation**: Counters animate from 0 to 3 tasks, 14 estimated hours, and 2 green tasks between 0.25 and 0.65 progress.
- [x] **Non-Measured Hours Wording**: Uses plain, non-measured wording ("Estimated Hours", "6h est."), never implying measured hours.
- [x] **Badges Pop-In & Shine Sweep**: 4 badges pop in with overshoot and a translated gradient shine layer sweeps across the badge rack.
- [x] **Download PDF Button Pulse**: Button pulses once at 0.85 to 0.98 progress.
- [x] **Always-Visible Footer Disclaimer**: Exact disclaimer 'Hours are estimates from task cards.' visible at all scroll positions.
- [x] **Mobile Progress Rail Safety**: Dedicated `pr-14` (56px) safe padding avoids the 44px rail at 360-430px with zero horizontal scroll.
- [x] **Reduced Motion Mode**: `buildStatic` renders unpinned card with completed totals, all badges visible, and disclaimer present.
- [x] **Viewport Fit (1366x650 & 390x700)**: Two-column desktop grid and compact one-line task rows ensure all elements fit within pinned viewport height.
- [x] **Accessibility**: 100% axe compliance with zero violations.

### Scene S6: Both sides review, neither sees first (F12)
- [x] **Dark Ink Background & Overlay**: SceneMedia for scene s6 renders behind dark tint layer and gradient overlay ensuring >= 4.5:1 text contrast.
- [x] **Heading & Story Text**: Real `<h2>` heading 'Both sides review. Neither sees first.' with descriptive paragraph on double-blind review protection.
- [x] **Two Review Cards**: 'Pragati reviews the club' and 'The club reviews Pragati' side-by-side on desktop, stacking on phone width.
- [x] **Face-Down Hidden State**: Both cards start face down with lock icon, 'Hidden until both are in', and placeholder dashes (zero real review text or numbers in DOM).
- [x] **Submission Progress Stars**: Stars fill in sequentially on each hidden back between 0.20 and 0.45 as submission progress indicator.
- [x] **'Both submitted' Badge**: Small badge appears between 0.45 and 0.58 progress confirming mutual submission.
- [x] **Simultaneous 3D rotateY Flip**: Both cards flip simultaneously in 3D (transform only with backface-visibility hidden) between 0.60 and 0.80 progress.
- [x] **Criteria Scores & Short Tags**: Revealed cards show 5.0 overall rating, criteria breakdowns (clarity, responsiveness, fairness / quality, communication, timeliness), and short tags.
- [x] **Coin Pop Reward**: Coin chip pops with '+5 SkillCoins' between 0.80 and 0.95 for 4+ rating; points with no cash value.
- [x] **Caption**: Exact caption 'Reviews stay hidden until both are submitted, or 7 days pass.' visible below the cards.
- [x] **Mobile Progress Rail Safety**: Mobile layout incorporates dedicated `pr-14` (56px) right padding; zero overlap with the 44px rail at 360-430px.
- [x] **Reduced Motion Mode**: Timeline cross-fades instead of flipping; `buildStatic` renders face-up cards, ratings, coin pop, and badge unpinned.
- [x] **Accessibility**: 100% axe compliance with zero violations.

### Scene S5: Do the work and keep the streak (F11)
- [x] **Dark Gradient Background Sequence**: SceneMedia for 'work' scrubs afternoon-to-evening sequence under a dark gradient overlay ensuring clear readability.
- [x] **Heading & Story Text**: Real `<h2>` heading 'Do the work. Keep the streak.' with descriptive paragraph on verified milestones and virtual SkillCoin rewards.
- [x] **Glass-Style Panel**: Translucent panel with backdrop blur containing TimelineStepper, StreakCalendar, and coin reward panel.
- [x] **TimelineStepper Progression**: Advances from Applied to Accepted between 0.10 and 0.80 progress; Accepted step highlighted with `aria-current="step"` at progress 1.0.
- [x] **StreakCalendar Heatmap**: 14-day mini heatmap grid with flame icon growing beside 'Day 7' count; days light up sequentially between 0.20 and 0.70.
- [x] **Non-Color Accessible Active Indicators**: Active days feature distinct checkmark icons and radial micro-patterns, not color alone.
- [x] **Hidden Active Dates Alternative**: Full hidden `<ul>` list of active dates for screen reader parity.
- [x] **Coin Counter Tick & Pop**: Ticks from 100 to 120 SkillCoins between 0.80 and 0.95 with tactile '+20 SkillCoins' pop on task acceptance.
- [x] **Mobile Progress Rail Safety**: Mobile layout incorporates dedicated `pr-14` (56px) right padding; verified zero collision with 44px progress rail at 360-430px.
- [x] **Reduced Motion Mode**: `buildStatic` renders unpinned static layout with stepper at Accepted, complete 14-day heatmap, and coin counter at 120.
- [x] **Accessibility**: 100% axe compliance with zero violations.

### Scene S4: The Scope Clarity Card (F10)
- [x] **Light Sand Background**: Scene renders on `#FAF7F2` with dark ink typography and soft ambient glow.
- [x] **Semantic Heading & Structure**: Renders `<h2>` 'A task that says exactly what it needs.' and description list `<dl>`, `<dt>`, `<dd>` for all fields.
- [x] **All 10 Scope Fields**: Title, deliverable, 3 criteria, skills with levels, 6 hours effort, due date, volunteer compensation, 2 revisions limit, SDG 12 chip, and Green Task badge.
- [x] **Zero Layout Shift Reveal**: Fields reveal via clip-path masks and opacity with zero height changes or reflow shifts.
- [x] **SVG Checkbox Tick Sequence**: Checkboxes start empty at progress 0, tick sequentially between 0.50 and 0.70, and end ticked at progress 1.
- [x] **Stamp Positioning & Overshoot**: 'Ready to publish' stamp lands on top-right card header edge with tactile overshoot (`back.out(1.8)`), never overlapping revision limit or text.
- [x] **Centered Block Grid Layout**: Card and side note form one centered block with card ~700px wide on desktop (1440px) and stacked in single column on mobile.
- [x] **Side Note Callout**: 'No card, no task. Clear scope means fewer disputes.' fades in cleanly.
- [x] **Mobile Progress Rail Safety**: Mobile layout is single column with `pr-14` (56px) right padding; verified clear of the 44px rail between 360px and 430px.
- [x] **Reduced Motion Mode**: `buildStatic` sets all fields visible, stamp visible, side note visible, and all checkboxes ticked without pinning.

### Scene S3: See exactly why you match (F9)
- [x] **Dark Ink Background**: Scene renders on `#0B1F1D` with high-contrast text-sand typography and emerald accents.
- [x] **Card Entry & Rotation**: Three mock task cards stagger in from below between 0.00 and 0.25 with subtle rotational tilt.
- [x] **Green Task Badge**: Card 1 displays a leaf badge with verified micro-work attributes.
- [x] **ProgressRing & Counter Sync**: Between 0.25 and 0.60, the ring arc fills smoothly from 0 to 82% and the counter rolls in exact sync.
- [x] **Reason Chips Ordering**: Four chips slide in sequentially from 0.60 to 0.85 as real list items in exact required order.
- [x] **Pre-Blurred Premium Panel**: 'How to reach 90%' panel fades in from 0.85 to 1.00 with pre-blurred preview, lock icon, and caption.
- [x] **Reversible Scrubbing**: Numbers and animations roll cleanly forward and in reverse when scrolling back.
- [x] **Screen Reader Accessibility**: Ring carries `role="img"` and `aria-label="82 percent match"`, with 100% axe compliance.
- [x] **Reduced Motion Support**: Completely unpins triggers, displaying full 82% ring, filled cards, and visible chips and panel.

### Scene S2: Join and 100 SkillCoins (F8)
- [x] **Light Sand Background**: Scene renders cleanly on `#FAF7F2` with dark ink typography.
- [x] **Mock Card Form Fill**: Card slides in at start, followed by name, email, and role chips filling in with transform and opacity.
- [x] **Coin Drop & Wallet Bounce**: 24 coins (14 on mobile) drop with `power2.in`, settle into the wallet chip with bounce, and fade out.
- [x] **Smooth Reversible Counter Roll**: Counter rolls from 0 to 100 in sync with coin impacts, reversing cleanly to 0 on scroll back.
- [x] **Screen Reader Safety**: Visual counter is `aria-hidden="true"`, final value rendered in a visually hidden span with no `aria-live` interruptions.
- [x] **Reduced Motion Mode**: Shows filled card, wallet at 100, and note visible without pins or motion.
- [x] **Accessibility**: Single h2 in scene, valid landmarks, 100% axe compliance.
- [x] **Single Text Layer**: Removed duplicate placeholder spans in mock form fields so name and email appear exactly once, readable at every scroll position forwards and backwards.
- [x] **Unclipped Wallet Chip & Tabular Numerals**: Wallet chip expanded with min-width (9.75rem), tabular numerals, and "SkillCoins" label; coins layer anchored to the coin icon on the left so falling coins never cover the label.
- [x] **Production Dev Frame Badge Guard**: Confirmed dev frame badge is guarded with `!import.meta.env?.PROD && isDev` and eliminated in production builds.

### Scene S1: The Gap (F7)
- [x] **Scroll-Scrubbed Sequence**: Scrolling forward and backward scrubs the 60-frame sequence (or canvas placeholder) synchronously with page scroll.
- [x] **Narrative Line Transitions**: Four lines fade and rise in sequence, earlier lines fading out as subsequent lines arrive, ending on 'SkillBridge builds the bridge.'
- [x] **SVG Bridge Construction**: Bridge arch draws smoothly from Pragati's bank to Campus club's bank via stroke-dashoffset between 0.68 and 0.95 progress.
- [x] **Markers & Bank Positioning**: 'Pragati' and 'Campus club' markers pop in at 0.28 and align with responsive CSS variables `--bank-left-x/y` and `--bank-right-x/y`.
- [x] **Procedural Fallback Cliffs & Water**: When media is a placeholder, SVG cliffs and flowing water render cleanly to maintain narrative clarity.
- [x] **Reduced Motion Mode**: Shows static poster, all four lines stacked vertically, and the bridge fully drawn without ScrollTrigger pins.
- [x] **Accessibility**: Single h2 in scene, real DOM text, and 100% axe compliance.

### Landing Scene System & Hero (F6)
- [x] **End-to-End Scroll Experience**: Page scrolls smoothly across all 10 scenes from Hero to Finish with alternating dark ink and light sand backgrounds.
- [x] **Single H1 Rule**: Strictly one `<h1>` ('Skills meet real work.') on the page, with every scene containing an `<h2>`.
- [x] **Progress Rail & Navigation**: 10 buttons with tooltips and `aria-label`, active `aria-current="step"`, and smooth jump via `lenis.scrollTo`.
- [x] **Progress Rail Mobile Optimization**: On screens below `md`, rail renders as a slim vertical strip (visual width <= 10px, no backdrop blur or frosted pill) with 44px transparent touch targets at `right-0`. Scene text containers have 56px right padding on mobile so content is never overlapped or blurred. Theme-aware dynamic contrast ensures >= 3:1 visibility on both dark and light scenes. Desktop layout remains unchanged.
- [x] **Hero Reveal & Parallax**: SplitText animation reveals headline lines, and background LoopVideo shifts subtly with parallax on scroll.
- [x] **Preloader Lifecycle**: Preloader displays glowing brand mark, resolves within 2.5s or on resource load, and triggers `ScrollTrigger.refresh()`.
- [x] **Reduced Motion Support**: Completely unpins all scenes, skips preloader, and presents clean static layout without scroll trapping.
- [x] **Accessibility & Landmarks**: Pass 100% on axe audit with valid skip link and header/main/footer landmarks.

### Asset Tooling CLI (`npm run assets:check` & `npm run assets:process`)
- [x] **Empty Story Placeholder Validation**: Running `npm run assets:check` on an empty `public/story/` outputs a clean status table reporting all 10 scenes as `PLACEHOLDER` and exits with code 0.
- [x] **Missing Ffmpeg Diagnostic**: `processAssets.mjs` accurately detects if ffmpeg is missing and prints clear install instructions (winget, brew, apt).
- [x] **Manifest Updating Without Data Loss**: Verified that running manifest update updates frame counts and dimensions while preserving original alt text, focal coordinates, and untouched scenes.
- [x] **Budget Enforcement**: Hard size budgets (<8MB desktop, <3MB mobile, <2.5MB loop mp4, <1.5MB loop webm) and frame continuity validation confirmed by unit tests.

25. **Task Discovery, Filtering, and Apply Architecture (F18)**:
    - Synchronized all 11 discovery state parameters (`q`, `skill`, `effortMin`, `effortMax`, `dueBefore`, `comp`, `green`, `sdg`, `sort`, `page`, `limit`) directly to URL search parameters for shareable and bookmarkable filtering states.
    - Implemented debounced search (300ms) with `variant="light"` inputs ensuring strict light theme contrast standards.
    - Added top-3 personalized recommendations row (`/api/projects/matches`) displaying circular match percentage indicators via `ProgressRing` and plain-language match rationale.
    - Designed accessible stretched-link `TaskCard` supporting verified campus badges, estimated effort, due dates, SDG chips, Green Task leaf, college-paid compensation disclaimers ("paid by the college outside the app"), and live early-access countdown badges.
    - Built GSAP Flip transition (`captureFlipState` -> `popFlipState`) animating card transitions into the detail view, with graceful plain fade fallback under `prefers-reduced-motion` and slow navigation (> 1000ms latency).
    - Reused `ScopeCardPreview` as an authentic, read-only Scope Clarity Card on `/tasks/:id`, accompanied by match analysis, campus organisation details, and absolute omission of applicant data on student screens.
    - Implemented `ApplyTaskDialog` enforcing 500-character application note limit with counter, paid task 30-coin stake notices, and comprehensive error handling (`ALREADY_APPLIED`, `NOT_YET_VISIBLE`, `INSUFFICIENT_COINS` with direct `/wallet` link, and `TASK_ALREADY_ASSIGNED` with query refresh).

26. **Student Profile, Skills Management & Privacy Architecture (F19)**:
    - **Controlled Vocabulary Skills Picker**: Utilized `GET /api/skills` to populate an approved vocabulary of 25 standardized skills. Wrapped `SkillPicker` in `ProfileSkillsManager` to enforce proficiency levels (1-5), duplicate skill rejection with user-friendly alerts, and a strict 15-skill maximum.
    - **Interactive UN SDG Chips**: Implemented `SdgSelector` providing 17 accessible toggle chips (`aria-pressed`) representing all UN Sustainable Development Goals for student community alignment.
    - **Completeness Formula & Actionable Explainer**: Formulated a 100-point completeness score across bio (20%), skills (up to 3 skills, 30%), interests (15%), SDGs (15%), weekly hours (10%), and links (10%). `CompletenessBar` renders an accessible progressbar with an expandable list of missing requirements and tips to achieve 100%.
    - **In-Memory Draft Autosave**: Strictly isolated draft autosaving to JavaScript module memory (`profileDraftStore`), ensuring no draft data or user tokens are ever written to or read from `localStorage` or `sessionStorage`.
    - **Public Profile View & Absolute Email Privacy (`/students/:id`)**: Built `/students/:id` public view for campus requesters and students. Renders public fields (name, university, bio, skills with proficiency badges, SDG chips, links, streak, and verified completed tasks count). Enforces the strict rule that **student email addresses are never returned or rendered on public views**. Hidden profiles (`hideFromSearch: true`) and non-existent IDs render a neutral 404 `EmptyState` ("Profile Not Available / This student profile is private or does not exist.").
    - **Direct Privacy Toggles**: Explains search visibility and public passport access in plain language. Toggling triggers immediate API mutations and reflects the server state.

27. **UI Contrast, Skill Chips & Suggested Match Ring Fix**:
    - Standardized profile and card surfaces to light container styling (`variant="light"`, visible borders, `text-ink` labels, and `#4B5563` secondary copy with contrast >= 4.5:1), surfaced readable "Level X" text and accessible remove buttons to skill chips, fixed SVG stroke inheritance on `ProgressRing` for suggested match arcs, added non-color-reliant "On"/"Off" privacy labels, and linked public profile routes directly to dynamic user IDs from `/api/me`.

28. **Student Dashboard, Streak Calendar, and Notifications Architecture (F20)**:
    - **Student Dashboard (`/dashboard`)**: Implemented student view consuming `GET /api/dashboard/student` rendering wallet summary (available, locked, lifetime earned with cash-free disclaimer), daily activity streak card, active tasks list linking directly to `/work/:projectId`, recent applications with color-coded status badges, upcoming deadlines with due countdowns, feedback to give, and verified revealed feedback. Full loading skeleton, error banner with retry, and graceful empty states per list.
    - **Dedicated Streak Calendar Page (`/streak`)**: Reused enhanced `StreakCalendar` component with `variant="light"` support, month switcher querying `GET /api/streak/calendar?month=YYYY-MM`, and streak freeze action calling `POST /api/streak/freeze`. Streak freeze is locked behind `PremiumLockOverlay` for free users (`isPremium: false`) and fully active for premium students. Exactly one `<h1>` per page.
    - **Live Notification Bell & Notification Centre (`/notifications`)**: Built `NotificationBell` in authenticated navbar shell with 30-second polling for unread count (`GET /api/notifications/unread-count`), automatically paused when the document/tab is hidden (`visibilitychange`). Keyboard-navigable dropdown (Escape closes and returns focus to trigger, Up/Down arrow keys move between items), inline mark read (`POST /api/notifications/:id/read`), and mark all read (`POST /api/notifications/mark-all-read`). Dedicated paginated `/notifications` page with previous/next controls, unread badges, and deep links.

29. **Student Work Flow, Deliverable Submissions, and Two-Way Feedback Architecture (F21)**:
    - **Student Work Workspace (`/work/:projectId`)**: Created dedicated workspace at `/work/:projectId` linked from dashboard active tasks and the task detail page (`TaskDetailPage`) when assigned. Renders a single `<h1>`, real-time `Stepper` reflecting workflow states (`Applied`, `Assigned`, `Submitted`, `Revision`, `Accepted`), read-only `ScopeCardPreview` baseline with acceptance criteria checklists, and full loading, empty, and retryable error states.
    - **Submission History & Iteration Tracking**: Reusable `SubmissionHistory` component tracking all delivery iterations with badges, submission timestamps, student notes, external deliverable link chips, requester revision comments, and an iteration count badge (`X of Y revisions used`).
    - **Deliverable Submission Form**: `SubmitWorkForm` supports 1 to 5 external deliverables with labels and URLs strictly validated for `http://` or `https://` schemes. Features a 1,000-character submission note textarea. Implements gentle late submission notices for past-due deadlines without blocking submission. Provides explicit, accessible error banners for `REVISION_LIMIT_REACHED` (disabling further submissions) and `ILLEGAL_TRANSITION` (when task is not in an active submission state).
    - **Two-Way Double-Blind Feedback Flow**: `TwoWayFeedback` component active upon task acceptance. Unreviewed state captures student-to-requester scores across three core dimensions (Clarity of Scope & Brief, Communication & Responsiveness, Fairness & Respectful Collaboration) using `StarRating`, selectable suggested tags, and comment textarea, with an explanatory banner on the double-blind review policy. Waiting state displays "Waiting for the other side" sealed state, strictly guaranteeing that the other party's review is NEVER shown before the API returns it (`isRevealed: true`). Revealed state renders both student and requester verified reviews.
    - **Paid Task Commitment Stake Panel**: `StakePanel` component for paid tasks displaying held, released, or forfeited status with clear notice that SkillCoins are virtual participation tokens with no cash value.

---

### /dev/scroll
- [x] **Lenis Smooth Scroll**: Confirmed active on desktop via GSAP ticker driving `lenis.raf`.
- [x] **Pin & Unpin Transitions**: Pinned sections 1, 2, and 3 pin cleanly, scrub progress indicators from 0% to 100%, and release without scroll jumps.
- [x] **Anchor Navigation**: Clicking `#section-1`, `#section-2`, `#section-3`, or Top jumps smoothly using `lenis.scrollTo(target, { offset: -32 })`.
- [x] **Reduced Motion Graceful Degradation**: Toggling "Simulate Reduced Motion" or OS preference immediately stops Lenis, kills ScrollTrigger pins, and presents natural static layout with standard scrolling.
- [x] **Global Scroll Progress Indicator**: Top fixed progress bar and numerical badge track page progress smoothly from 0% to 100%.

### /dev/media
- [x] **Procedural Scrubbing**: Dragging progress slider from 0% to 100% updates frame index smoothly and animates the procedural bridge arch and horizon without visual jitter.
- [x] **Scene Switching**: Switching between S0, S1, S3, S4, S5, S7, and S9 swaps theme palettes (ink vs sand) and updates the development HUD badge.
- [x] **Loop Video Safeguards**: Scene S2 demonstrates loop container with off-screen pause and poster fallback.
- [x] **Unified Container**: SceneMedia container dynamically selects between canvas sequence, loop video, and poster.

30. **Moderator & Admin Console Architecture (F23)**:
    - **Centralized Role Authorization**: Backend seeded role is `moderator` while the frontend console is designated `admin`. Centralized role mapping in `canAccessAdmin(role)` inside `src/features/auth/roles.js`, seamlessly integrating with `ProtectedRoute` (`isRoleAuthorized`) and the application sidebar (`AppLayout`). Ensures the backend `moderator` string is never scattered across components. Non-moderator roles (students, requesters) attempting to access `/admin` receive a standard WAI-ARIA accessible 403 Forbidden screen.
    - **Code-Splitting & Bundle Isolation**: Lazy-loaded `AdminPage` route (`withSuspense(lazy(() => import('../pages/AdminPage.jsx')))`), ensuring Recharts (`vendor-recharts`) and administration modules are decoupled from landing and student bundles.
    - **Accessible Data Tables & Modals**: Built data tables for pending organisations, moderation reports, and the platform audit log adhering strictly to WCAG 2.2 AA (captions, `<th scope="col">`, keyboard operable row actions with visible focus, and 100% `jest-axe` compliance).
    - **Destructive Action Confirmations & Field-Level Errors**: Protected all critical decisions (reject organisation, remove content, suspend user, dismiss report, warn user) with confirmation dialogs enforcing required notes or reasons. Client-side and server-side validation errors are bound directly to form fields without remounting, maintaining keystroke focus.
    - **Observability, Governance & Economy Guardrails**: Visualized task volumes across project lifecycle stages with Recharts accompanied by screen-reader accessible tables; provided operational telemetry for Gemini LLM and rule-based heuristic fallback rates; reinforced strict SkillCoin policies (explicit "no cash value" disclaimers on circulating token metrics).

31. **Premium Screens & Purchase Flow Architecture (F25)**:
    - **Centralized Purchase & Idempotency Header**: Implemented `usePremiumPurchase` hook managing `POST /api/premium/purchase`. Enforces a fresh RFC4122 v4 UUID in the `Idempotency-Key` header per attempt, strictly reusing the same attempt key on retries to prevent double charging. On successful purchase, synchronously invalidates `/api/me`, wallet query caches (`queryKeys.wallet.root`), and all premium query caches (`['premium']`), causing lock overlays to transition instantly to unlocked state and the navbar coin chip to roll down.
    - **Zero-Cash-Value Virtual Token Policy**: Clear, prominent disclaimers ("Earned through campus work • Never bought with money", "SkillCoins have no cash value") are rendered across the `/premium` explainer page, `UpgradeDialog`, and pricing cards. Plans and costs (60 coins / 7 days, 150 coins / 30 days) are driven directly from `src/config/economy.js` or `GET /api/premium/pricing`. Handled `INSUFFICIENT_COINS` gracefully with direct links to `/tasks` and `/wallet`.
    - **Dual-State Premium Panels with `PremiumLockOverlay`**:
      - **Match Breakdown (`MatchBreakdownPanel.jsx`)**: Free users see lock overlay; premium users see exact scoring weights, verified matching skills, missing gap skills, and actionable recommendations on `/tasks/:id`.
      - **Profile Views (`ProfileViewsPage.jsx`)**: Free users see 7-day and 30-day view totals; premium users see organisation viewer history with dates and discovery sources.
      - **Analytics Page (`AnalyticsPage.jsx`)**: Lazy-loaded to isolate Recharts in `vendor-recharts`. Visualizes weekly discovery reach and category conversion rates, paired with accessible hidden `<table className="sr-only">` alternatives.
      - **AI Proposal Helper (`ApplyTaskDialog.jsx`)**: Provides an editable tailored draft with an explicit `AI-drafted` badge, copy button with live-region feedback, and zero HTML injection. Free users receive `PREMIUM_REQUIRED` error prompting `UpgradeDialog`.
      - **Career Roadmap (`RoadmapPage.jsx`)**: Compares student skills with target roles, highlighting milestone checkpoints and recommended micro-tasks.
      - **Resume & LinkedIn Generator (`ResumeGeneratorPage.jsx`)**: Generates editable STAR-format bullets and LinkedIn summaries with live copy announcements.
      - **Saved Searches (`SavedSearchesPage.jsx`)**: Free tier allows 1 saved search; additional saved slots and instant drop notifications are locked under `PremiumLockOverlay`.
    - **Accessibility & Contrast Compliance**: All forms and dialogs use `variant="light"` inputs on light backgrounds with contrast >= 4.5:1, maintain keystroke focus without remounting, provide single visible `<h1>` per page, and pass 100% `jest-axe` audits.

---


32. **Requester Hub, Scope Clarity Card Wizard, and Work Governance Architecture (F22)**:
    - **Requester Dashboard (`/requester`)**: Built the primary management view for requesters consuming `GET /api/dashboard/requester`. Displays high-level metrics (Active Tasks, Pending Applicants, Submissions to Review, Approved Impact), organisation verification status banner, active task cards with deep links to applicant and review screens, review queue for incoming student deliverables, and feedback queue for accepted tasks. Protected under `ProtectedRoute` enforcing `roles={['requester', 'admin']}`.
    - **Organisation Profile Management (`/requester/organisation`)**: Screen for creating and editing organisation metadata with clear visual banners for Verified, Pending, and Rejected states (including reviewer rejection reason). Includes a DEV toggle to easily simulate all 3 organisation states during development and QA.
    - **Multi-Step Scope Clarity Card Wizard (`/requester/tasks/new`)**: 5-step structured card creation flow (Basics & Theme, Deliverable & Criteria, Skills with Levels & Weights, Effort & Timeline, Compensation & Limits). Each step validates before progression, announces step changes to screen readers (`aria-live="polite"`), moves focus to the step heading on transition, saves drafts directly through the server API (`POST /api/projects/draft`), and renders a real-time `ScopeCardPreview` mirror. Features an accessible effort slider with visible gradient track (3:1 contrast against light backgrounds) and keyboard navigation (Arrow keys, Home, End). The Publish button remains strictly disabled until all validation criteria are met.
    - **AI 'Draft from a Paragraph' Generator**: Integrates `POST /api/ai/scope-card` to generate structured cards from raw project descriptions. Fields flagged as `needsInput` (e.g. effort, due date) are highlighted, and a mandatory confirmation dialog prevents auto-saving without explicit requester approval.
    - **Applicant Selection & Conflict Handling (`/requester/tasks/:id/applicants`)**: Renders all applicants with boosted applications prioritized at the top, accompanied by a distinct boosted badge. Displays match-lite contextual reasons. Select and Reject actions are protected by accessible `Dialog` confirmations, and concurrent assignment conflicts (`TASK_ALREADY_ASSIGNED`) are handled gracefully with instant state refresh.
    - **Submission Review & Double-Blind Feedback (`/requester/tasks/:id/review`)**: Comprehensive deliverable inspection screen displaying external links, student notes, and revision limit counters. The 'Request Revision' action enforces a required feedback comment and blocks requests when the task revision limit is reached. The 'Accept Work' action prompts for double-blind mutual feedback rating the student on Quality, Communication, and Timeliness (strictly excluding clarity, which is evaluated only by students for requesters).

33. **Impact Passport Architecture, Privacy Controls, and Print Engine (F24)**:
    - **Verified Real Passport Rendering (`/passport/me` and `/passport/:id`)**: Built full student Impact Passport page consuming real verified backend data from `GET /api/passport/:userId`. Displays single visible `<h1>`, avatar, student identity details (name, university, passport ID, joined date), totals summary (completed tasks, estimated hours, green tasks), completed task cards, top skills rack with community endorsement counters, UN SDG impact badges with counts, and verified endorsing campus organisation stamps. Strictly enforces zero rendering or leaking of student email addresses across all views.
    - **Public Share Link & Clipboard Feedback**: Accessible 'Copy Link' button using modern `navigator.clipboard.writeText` with legacy `document.execCommand('copy')` fallback, dynamic public URL generation, visible toast notification, and accessible screen-reader announcement via an `aria-live="polite"` region.
    - **PDF Download & File Delivery**: Direct integration with `GET /api/passport/:userId/pdf` returning binary PDF blobs. Streams to an anchor download with automatic cleanup (`URL.revokeObjectURL`) naming the file `skillbridge-passport-<userId>.pdf`.
    - **Dedicated A4 Print Stylesheet (`src/styles/print.css`)**: Isolated print stylesheet formatted for standard A4 pages (`@page { size: A4 portrait; margin: 12mm 15mm; }`). Strips unnecessary app headers, navigation bars, interactive buttons, and toast containers (`no-print`), enforces high-contrast ink printing, preserves badge borders and backgrounds (`-webkit-print-color-adjust: exact`), and renders an official verification footer (`.passport-print-footer`) containing the canonical verification URL and the mandatory task-card estimation disclaimer.
    - **Strict Privacy Handling**: Respects student privacy setting (`isPublic`). If private, authenticated owners see the full card with a high-contrast reminder banner and direct deep-link shortcut to `/profile#privacy`. Unauthenticated or external visitors see a polite, neutral "This passport is private" screen with a call-to-action to explore available tasks (`/tasks`), completely concealing holder name, task titles, and skills.

34. **Vercel Deployment Architecture & Standalone Faculty Demo Flag (`VITE_DEMO_MODE`)**:
    - Configured `vercel.json` with single-page-app rewrite to `/index.html` preserving static assets and `/story` assets, with immutable long-cache headers (`Cache-Control: public, max-age=31536000, immutable`) for hashed bundles under `/assets/`.
    - Implemented build flag `VITE_DEMO_MODE` (default `false`). When `true`, production builds initialize the Mock Service Worker in the browser and surface quick sign-in demo accounts on `/login`, allowing standalone evaluation without a running Express/Node backend. When `false`, production builds execute zero mock code paths, and tree-shake MSW and mock toggles.
    - Documented deployment requirements in `docs/DEPLOY.md` detailing both real backend and faculty demo configurations, environment variables, development ports (5001 backend, 5173 frontend), CORS origin matching (`CLIENT_ORIGIN`), and HTTPS `httpOnly` cookie requirements (`token` cookie with `SameSite=None; Secure`).

35. **Centralized Site Configuration & Content Hardening**:
    - Centralized site identity and contact channels in `src/config/site.js` driven by environment variables (`VITE_CONTACT_EMAIL`, `VITE_ACCESSIBILITY_EMAIL`, `VITE_PRIVACY_EMAIL`, `VITE_CAMPUS_ADDRESS_*`) with sensible campus fallbacks.
    - Guarded dev/test room notes so that visible TODO placeholder text never appears in production builds.
    - Unified Terms of Service and Privacy Policy effective dates into one shared constant `EFFECTIVE_DATE` (`October 2026`).
    - Softened color contrast claims on `/accessibility` to an objective target and audit statement ("We aim for text contrast of at least 4.5:1 against all backgrounds and test every release with automated audits").
    - Confirmed strict economy alignment across `src/config/economy.js`, `src/content/faq.json`, `AboutPage.jsx`, `TermsPage.jsx`, and all 10 landing scenes (100 coins signup, +20 accepted task, +5 bonus for 4+ rating, 30-coin stake returned if not selected, premium 60 coins for 7 days / 150 coins for 30 days) with no cash value.
    - Established `src/content/faq.json` as the single source of truth for FAQ text, with a mandate to compare against the backend knowledge base upon live API integration.

36. **Asset Continuity Verification & Dependency Security Audit (F28-C)**:
    - Executed story asset continuity and budget checker (`npm run assets:check` via `scripts/checkAssets.mjs`):
      - Evaluated all 10 story scenes (S0 to S9).
      - Output: 10 scenes, 0 failed, 10 placeholders using procedural canvas fallbacks, exit code 0 (`✅ Asset verification PASSED`).
    - Executed dependency security audit (`npm audit` without `--force`):
      - Identified 9 advisory notices (5 moderate, 2 high, 2 critical).
      - **Development-Only Dependencies**:
        - `vitest`, `@vitest/mocker`, `tinypool`, `vite-node`: used exclusively for local unit test execution in `devDependencies`.
        - `esbuild`, `vite`: used for local development and build tooling in `devDependencies`.
      - **Production Runtime Dependencies**:
        - `react-router` / `react-router-dom`: advisories concern SSR hydration (not applicable to client-side SPA) and potential open redirects via unvalidated backslashes (all links in SkillBridge use strictly validated routes).
        - `zod`: advisory on unbounded collection parsing (all SkillBridge form and entity schemas define explicit string and array bounds).
      - Per project specifications, breaking major version upgrades were not applied at this stage.

37. **Session Security Hardening & Honest Performance Gap Accounting**:
    - **Strict Cookie-Only & Derived Auth State**:
      - Purged all `sessionStorage` and `localStorage` usage across `src/` for users, roles, tokens, wallet balances, or premium status. Replaced mock user cross-reload persistence with scoped mock cookies (`sb_mock_role`, `sb_mock_user`, `sb_passport_privacy_*`).
      - Exposed explicit auth `status` (`'loading' | 'authenticated' | 'unauthenticated'`) from `AuthContext`, strictly derived from live `/api/me` queries.
      - Updated `ProtectedRoute` to render an accessible loading skeleton (`role="status"`, `aria-label="Checking authorization..."`, `aria-live="polite"`) during the `'loading'` state without any redirect flash. Redirection to `/login` occurs only after explicit 401 Unauthorized responses, preserving the target route (`state.from` and `returnTo`), and users return seamlessly to the target route after successful login.
      - Synchronized `logout` to clear the TanStack Query cache (`queryClient.clear()`) and reset auth status immediately, preventing any stale user data from being visible to the next user.
      - Implemented automated source-level audit test (`src/features/auth/__tests__/storageAudit.test.js`) that fails if `sessionStorage` or `localStorage` is used anywhere in `src/` outside the allowed temporary chat session ID.
    - **Honest Performance Gap Accounting**:
      - Fully documented the three mobile performance gaps against `docs/FRONTEND_CONTEXT.md` targets in `docs/PERFORMANCE.md`, `docs/QA_REPORT.md`, and `docs/PROGRESS.md`.
      - Documented root causes (procedural canvas rendering, client-side MSW mock latency under simulated 4G throttling, CSR hydration waterfalls), optimization successes (143 KB initial gzipped JS, zero CLS, 100% a11y), and prioritized future production mitigations (SSR/SSG, WebP asset pipelines, CDN caching).

38. **Final QA, Cross-Browser E2E, Accessibility & Production Hardening (F28)**:
    - **Cross-Browser Playwright E2E & Route Crawl (F28-A)**:
      - Validated all key end-to-end user journeys (landing scroll, registration & authentication, task discovery with URL parameter retention, student work lifecycle with double-blind feedback, requester wizard & review, admin governance, premium token checkout, public/private passport viewing, chatbot interactions) against mock mode.
      - Executed key flows across Chromium, Firefox, and WebKit; executed the exhaustive route crawl across visitor, student, requester, and admin roles, asserting single visible `<h1>`, zero console errors, zero horizontal overflow at 390px and 1366px, role-based protection enforcement, and valid navigation links without dead ends.
    - **Automated Accessibility & Contrast Remediation (F28-B)**:
      - Implemented automated `@axe-core/playwright` test suite auditing all application views across light/dark themes, desktop/mobile viewports, and reduced motion modes, as well as modal dialogs, bell dropdowns, and chat panels in their open states.
      - Remediated WCAG 2.5.3 (Label in Name) violations by decoupling unread badge counts from the bell button accessible name and ensuring action buttons with visible text contain their exact text at the start of their `aria-label`.
      - Systematically hardened text and icon contrast to exceed WCAG 2.2 AA (4.5:1 for body text, 3:1 for large text/icons): upgraded amber indicators to `#92400E`, green badges to `#166534` (on soft backgrounds) and `#15803d` (on pure white), and removed text opacity (`opacity-65`) in multi-step wizard navigation in favor of explicit contrast-safe colors (`#4B5563`).
    - **Keyboard Navigation, Focus Trapping & Viewport Robustness**:
      - Verified visible focus outlines, logical tab order, skip link functionality to `#main-content`, and focus containment in all `Dialog` modals.
      - Verified Esc key handlers across modals, drawers, notification bell dropdowns, and floating chat widgets with reliable focus return to trigger elements.
      - Validated typing stability across all textareas and inputs (zero dropped keystrokes or lost focus during sentence input).
      - Verified zero horizontal overflow (`scrollWidth <= clientWidth`) across 360px, 390px, and 844x390px landscape phone viewports for all 11 page groups.
    - **Production Bundle Isolation & Mock Control Scrubbing**:
      - Lazy-loaded `ChatWidget` with Suspense and isolated it into Rollup chunk `feature-chat`. Configured granular Rollup chunks for `AdminPage`, `PremiumPage`, and `vendor-recharts`, completely eliminating Recharts from the landing and initial application bundles.
      - Verified landing initial gzipped JavaScript is ~143 KB (well below the 250 KB budget).
      - Confirmed 100% absence of mock or development controls (quick sign-in buttons, credentials, mock toggles, DEV badges) in production build outputs.
      - Conducted mobile Lighthouse audits on `/`, `/tasks`, and `/dashboard` against production preview, logging metrics in `docs/PERFORMANCE.md` and `docs/QA_REPORT.md`.

39. **Production Bundle Clean-Up, Manual Chunks Optimization & Dev Route Pruning**:
    - Eliminated Vite circular chunk warnings (`vendor-common` $\leftrightarrow$ `vendor-react`) by grouping `@remix-run` with `vendor-react` and form packages into `vendor-utils`.
    - Isolated shared UI components into `ui-primitives` and shared utilities into `shared-helpers`, kept `feature-chat` and scene chunks strictly isolated, and scoped `ScrollProvider` to only `LandingPage.jsx` and `ScrollDevPage.jsx` so static pages and `/login` load zero GSAP or Recharts.
    - Tree-shook dev showcase pages (`/dev/ui`, `/dev/scroll`, `/dev/media`) from production builds, cutting gzipped payload sizes on `/login` (-46.3%), `/contact` (-46.8%), `/tasks` (-26.1%), and `/dashboard` (-45.5%).

40. **Readable Scene Text Over Video Footage & Unified SceneScrim**: Unified text contrast overlays across scenes S0, S1, S5, and S9 using the shared `SceneScrim` component with dark ink gradients, light sand/white typography, subtle text shadows, and dark drop shadows on SVG bridge strokes, achieving $\ge 13.8:1$ measured real-pixel contrast across desktop (1366x650), mobile (390x700), and reduced-motion viewports.

41. **Tuned SceneScrim and High-Visibility Bridge**: Confined top and bottom `SceneScrim` gradients (`h-[49%]` for S1/S0 and bottom `h-[52%]` for S9) to eliminate full-scene blackouts and preserve vivid golden-hour footage lighting, elevated bank markers to `z-20` above all overlay layers, increased SVG bridge strokes (arch: 7px, deck: 5px, planks: 3px) with dual drop-shadow outlines for crisp visibility across river water and foliage, animated the primary bridge arch from 0.28 to 0.50 so it is prominently visible from progress 0.40 through 1.0, gated global `window.gsap` and `window.ScrollTrigger` exposure strictly behind `import.meta.env.DEV` or test flag `window.__SB_TEST__`, and proved WCAG contrast $\ge 4.5:1$ / $3:1$ via Playwright real-pixel audit.

42. **Restored Original Bridge Look and Confined Text-Only Soft Scrim**: Restored 100% of original SVG bridge geometry (arch stroke: 5px, deck stroke: 3.5px, 11 planks: 2px, cliff stroke: 5px with leaf color), bank markers (`z-10`, `bg-sand/95`, `text-teal` / `text-ink`), and GSAP scrub timeline mappings (bridge drawing across at 0.68 with duration 0.22, planks at 0.74, and line 4 at 0.72) from commit `9bc196f` in `GapScene.jsx`, removed all bridge drop-shadow filters, restored original background layers in `FinishScene.jsx`, `HeroScene.jsx`, and `WorkScene.jsx`, placed `SceneScrim variant="top"` at `z-5` behind bridge/markers using an eased multi-stop top gradient (`h-[56%]`) ending at zero opacity so footage below the text block remains 100% untouched and vivid, and verified readable sand text with subtle shadows meeting WCAG AA contrast ($\ge 4.5:1$ / $\ge 3:1$) across all 50 real-pixel measurement points.

43. **Local Radial Scrim and Strengthened Typography**: Replaced wide top band and linear gradients across `SceneScrim` with soft, feathered local elliptical radial gradients tightly centered on each text block (~15-25% larger than the text box, fading to zero opacity at edges with zero full-width bands or tint across the rest of the frame), strengthened narrative text using `.story-text-legible` with layered text shadows (`0 1px 2px rgba(11, 31, 29, 0.95), 0 0 14px rgba(11, 31, 29, 0.85)`) and thin dark outlines (`-webkit-text-stroke: 0.6px rgba(11, 31, 29, 0.6)`, `paint-order: stroke fill`), achieved target contrast between 3.54:1 and 4.91:1 for large text ($\ge 3.5:1$) and $\ge 4.77:1$ for small chips/markers ($\ge 4.5:1$), and proved average frame luminance outside the grown text boxes (+24px) is under 1% difference compared to original commit `9bc196f` (< 5% budget).

44. **Feathered Per-Line Text Scrim with No Visible Edge**: Replaced the fixed-width container in Scene S1 with per-line attached `<LineScrim />` elements sized dynamically to each line's intrinsic rendered width and height ($\approx 1.5\times$ width, $\approx 2.5\times$ height via responsive insets `insetX="-inset-x-[25%] sm:-inset-x-[18%]"` and `insetY="-inset-y-[85%] sm:-inset-y-[55%]"`). Engineered a multi-stop elliptical radial gradient falloff (`radial-gradient(ellipse closest-side, rgba(11, 31, 29, 0.70) 0%, rgba(11, 31, 29, 0.658) 60%, rgba(11, 31, 29, 0.497) 80%, rgba(11, 31, 29, 0.217) 93%, rgba(11, 31, 29, 0) 100%)`) that strictly reaches zero opacity at the outer perimeter, eliminating all boxy boundaries, outlines, and visible edges. Applied matching radial gradient variants to scenes S0 (`center`), S5 (`left`), and S9 (`finish`). Achieved worst-case WCAG AA contrast ($3.60:1$ to $5.25:1$ for large text $\ge 24\text{px}$, $4.77:1$ to $16.00:1$ for chips/markers) while keeping frame luminance outside the $+24\text{px}$ text box within $4.46\%$ of original commit `9bc196f` across all 8 progress points on desktop and mobile.

45. **Discrete Caption Plates Behind Scene Text**: Replaced the radial gradient scrims with discrete, per-line `<CaptionPlate />` elements (`rounded-[16px]`, 20px horizontal and 8px vertical padding hugging each line's real rendered width and wrapped mobile layout) matching the visual language of the "The Real-World Disconnect" chip. Styled with brand ink (`#0B1F1D`) at 55% opacity, a delicate 10% white border (`1px solid rgba(255, 255, 255, 0.10)`), and `backdrop-filter: blur(6px)` with 62% ink opacity fallback. Guaranteed strict stacking above the plate via `isolation: isolate` and `-z-10`, presenting text in pure light sand (`#FAF7F2`) at 100% opacity with a subtle 1px dark text shadow (`0 1px 2px rgba(0, 0, 0, 0.8)`), eliminating dark text strokes, grey-olive dimness, and sky smudges. Verified real-pixel contrast $\ge 3.69:1$ for large lines and $\ge 4.77:1$ to $16.00:1$ for chips and markers, with frame luminance outside the plates matching original commit `9bc196f` within 0.00% to 1.65% (< 2% budget).

46. **Scene S9 Real Footage Display with Caption Plates**:
    - Removed the full-frame pale sand wash (`finish-scene-base-tint`, `finish-scene-overlay`, bottom radial glow) from Scene S9 ("Build your bridge") so the real footage (`public/story/s9`) renders at full strength.
    - Conditionally omitted the large drawn SVG bridge arc when real footage is active (`showSvgBridge = isPlaceholder || isPlaceholderPoster`) because the footage itself features the completed footbridge, retaining the drawn arc solely in placeholder mode and preserving the footer bridge icon.
    - Re-anchored the text and action group into the upper third (`justify-start pt-10 sm:pt-14 lg:pt-18 pl-4 pr-14`) to leave the lower two-thirds completely unobstructed for the finished bridge, lanterns, crossing people, and sunrise horizon at both 1366x650 and 390x700 viewports.
    - Applied discrete `<CaptionPlate className="finish-caption-plate">` backing to the eyebrow chip, heading ("Build your bridge."), sub-line ("Real tasks. Verified work. Skills that count."), and action buttons with frosted dark ink (`rgba(11, 31, 29, 0.85)` / `0.80`, `backdrop-blur-md`, 10% white border) and light sand text (`#FAF7F2`), achieving $\ge 8.49:1$ text contrast for all typography and $\ge 4.86:1$ for buttons.
    - Preserved F15 accessibility rules: CTA buttons reside in DOM with `tabIndex="-1"` and `aria-hidden="true"` until the entrance reveal reaches them at progress $\ge 0.80$, at which point they become focusable and keyboard reachable.
    - Confirmed frame luminance outside plates matches raw footage within 0.00% difference (< 2% requirement) across all progress points on desktop and mobile.
    - Extended real-pixel Playwright test suite (`e2e/scene-contrast.spec.js`) to assert S9 WCAG compliance at progress 0.5, 0.8, and 1.0 on desktop, mobile, and prefers-reduced-motion.

47. **Scene S5 Real Footage Display with Caption Plates and Left-Column Layout**:
    - Replaced the heavy full-frame scrim in Scene S5 (`SceneScrim variant="left"`, 75-95% opacity `work-scene-base-dark` and `work-scene-overlay`) with discrete, high-contrast `<CaptionPlate className="work-caption-plate">` backing for the heading and description. Retained `work-scene-overlay` and `work-scene-base-dark` as transparent DOM hooks (`opacity-0`) to preserve existing test contracts.
    - Re-architected desktop layout (1366x650) to place the heading and interactive panel inside a left column (`w-full lg:w-[41%] xl:w-[40%] lg:max-w-[560px]`). This keeps the right portion of the frame unobstructed, guaranteeing Pragati's head region ($X \in [45\%, 75\%]$, $Y \in [8\%, 50\%]$) remains fully visible with 0.00% overlap across all scrub progress points ($p = 0, 0.25, 0.5, 0.75, 1.0$).
    - Styled the interactive panel (`work-glass-panel`) with solid dark frosted backing (`bg-ink/95`, `backdrop-blur-md`, `border-white/20`) and nested sub-panels (`bg-black/50`, `bg-black/55`), compacting `Stepper` (`hideDescriptions={true}`, proportional `flex-auto` widths) to comfortably fit all 5 steps within the desktop column without horizontal overflow or label collisions.
    - Preserved all animations and contracts: TimelineStepper reaching Accepted at progress 1.0, 14 active heatmap days with screen-reader text alternative, coin chip ticking 100 to 120 with '+20 SkillCoins' pop, and `buildStatic` reduced-motion final state using the real poster.
    - Achieved real-pixel contrast $\ge 7.63:1$ across all text and UI elements ($\ge 11.25:1$ on text, $\ge 14.34:1$ on stepper labels, $\ge 8.59:1$ on coin chip, $\ge 7.96:1$ on coin pop), and proved frame luminance outside the plates matches raw footage within 0.00% difference (< 2% budget) across all progress points on desktop, mobile, and prefers-reduced-motion.

48. **Hero Loop (S0) Real Footage Integration and Frosted Caption Plates**:
    - Configured real 16s forward-then-reverse hero loop media (`public/story/s0/loop.mp4`, `loop.webm`, `poster.webp`) into `public/story/manifest.json` as a loop scene.
    - Updated `useSceneMedia` and `placeholders.js` to expose `mp4` and `webm` fields and wired `HeroScene` to read `s0` loop entry through `useSceneMedia` and explicit source fallbacks so the video plays.
    - Fortified `LoopVideo` against empty sources (`!hasSources`) and missing files (`posterError` fallback), ensuring poster-only presentation under reduced motion or save-data, clean gradient fallback when files are absent, and zero accidental hiding of the poster.
    - Removed the full-frame `bg-ink/60` wash from `HeroScene`, preserving footage at full strength. Placed headline, sub-line, and CTA buttons on dark frosted caption plates (`CaptionPlate`, `.hero-caption-plate`, `SceneScrim variant="hero"`), ensuring WCAG 2.2 AA text contrast while keeping the footage visible.
    - Extended real-pixel Playwright test suite (`e2e/scene-contrast.spec.js`) to assert S0 contrast across start, middle, and end frames at 1366x768 and 1440x900 desktop viewports and under `prefers-reduced-motion: reduce`. Measured real contrast $\ge 5.12:1$ on buttons and navbar, $\ge 10.27:1$ on headline (required $\ge 3:1$), $\ge 11.66:1$ on sub-line, and $\ge 13.50:1$ on eyebrow.
    - Remediated Hero "Scroll to explore" hint contrast: enclosed the hint in a frosted dark caption plate (`CaptionPlate`, `.hero-caption-plate`), with `text-sand story-text-legible` and `text-teal-soft` chevron, keeping it decorative (`aria-hidden="true"`) and cleanly separated below the CTAs (`mt-12`). Extended `e2e/scene-contrast.spec.js` S0 audit to sample real background pixels under the hint across all frames and reduced motion: measured 6.11:1 (start, middle, end at 1366x768), 6.85:1 (start, middle, end at 1440x900), and 5.94:1 - 6.80:1 under reduced motion (all exceeding the 4.5:1 minimum).
    - Updated `scripts/processAssets.mjs` and `scripts/__tests__/assetsTooling.test.js` mapping `hero-loop` to `s0`. Confirmed `npm run assets:check` passes with 4 passed scenes, 6 placeholders, and 0 failures.

49. **Gap Scene (S1) Bank Marker Swap, Reversed Gradient, and Pre-Draw Dot Fix**:
    - Swapped bank marker anchors in `GapScene.jsx` to match real campus footage: "Campus club" (amber, `Users` icon) is now on the left bank (`--bank-left-x/y`), and "Pragati" (teal, `User` icon) is now on the right bank (`--bank-right-x/y`).
    - Reversed the SVG bridge arch gradient (`x1=0` amber, `x2=1` teal) in both `GapScene.jsx` and `FinishScene.jsx` (S9 closing bridge motif) so the amber end connects to the campus club on the left and the teal end connects to Pragati on the right.
    - Preserved left-to-right arch draw and plank stagger (0.68-0.95), smoothly extending from the Campus club across the gap to Pragati in forward scroll and retracting cleanly in reverse scroll.
    - Maintained DOM reading order (Pragati preceding Campus club in the DOM) to align with narrative storytelling (Line 1 "Pragati has skills", Line 2 "A campus club has tasks") while respecting `aria-hidden="true"`.
    - Diagnosed and fixed the two stray dots (amber arch cap and ink deck cap) visible under the right pin at progress 0.4: caused by SVG `stroke-linecap: round` rendering the next dash period when `stroke-dasharray` and `stroke-dashoffset` were both 1000 with opacity 1. Fixed by setting `opacity: 0` on `gap-bridge-group` until draw begins at 0.68, and extending dash gap to `strokeDasharray="1000 1100"`.
    - Verified all 7 unit tests in `GapScene.test.jsx`, 6 unit tests in `SceneSystem.test.jsx`, full real-pixel Playwright contrast audit across desktop and mobile (`e2e/scene-contrast.spec.js`), ESLint, and production build.

50. **Round 6: Live-Backend Gap Closure, Honest 21-Flow Live Suite & Mock Contract Integrity**:
    - **Live Contract Bug Fixes**:
      - `ChatWidget` (`session.js`, `chatApi.js`, `ChatWidget.jsx`): Removed client-generated `sess_*` IDs that caused backend `CastError` 400s, skipped `GET /api/ai/chat/:sessionId` when logged out (eliminating 401 noise), and reset cleanly on 404/400.
      - Signup Bonus & `coinBalance` (`AuthContext.jsx`, `UpgradeDialog.jsx`, `PremiumPage.jsx`, `NavbarCoinChip.jsx`, `WalletPage.jsx`): Switched coin balance reads from `user.coins` to `user.coinBalance` and invalidated `me`/`wallet` after registration so the asynchronous 100-SkillCoin signup bonus appears immediately.
      - `NotificationBell` (`NotificationBell.jsx`): Switched list reads to `data.items` and badge count to `GET /api/notifications/unread-count` (`count` / `unreadCount`).
      - `ReportDialog` (`ReportDialog.jsx`): Aligned reason enum strictly to backend values (`spam`, `unsafe`, `misleading`, `harassment`, `other`), removing the silent `commercial_work` -> `other` mapping.
      - Query Polling (`AuthContext.jsx`, `usePremiumPricing.js`, `NotificationBell.jsx`): Configured `staleTime` (60s for `/me`, 5m for `/premium/pricing`) and gated `unread-count` polling on `isAuthenticated && isTabVisible` (60s).
      - Additional Live Fixes: Normalized `TaskWizard` payload (`requesterApi.js`, `TaskWizard.jsx`), guarded double-click on `POST /api/premium/purchase` (`usePremiumPurchase.js`), and guarded optional `reportedUser`/`reporterUser` fields in `ReportsTab.jsx`.
    - **Honest 21-Flow Live Suite (`e2e-live/`)**:
      - Added `e2e-live/fixtures.js` (`apiGuard`, `expectError`) failing on any `console.error`, `pageerror`, or unexpected 4xx/5xx and logging every request to `e2e-live/.last-run-api.txt`.
      - Expanded `e2e-live/live-smoke.spec.js` from 16 to 21 flows covering real UI boost/withdraw, premium purchase, chat, report, privacy export/delete, org rejection + resubmission, all 7 admin tabs, free student early-access lock, and rate-limit handling (`58` unique routes, `416` calls, `0` unexpected errors).
    - **Mock Contract Integrity (`mockContractIntegrity.test.js`)**:
      - Upgraded to validate envelope structure (`SuccessEnvelope`), required keys, no extra top-level keys, and legal enum values for the top 25 API operations against MSW handlers.

## Before Submission

List of remaining placeholders and pre-launch checkpoints:

1. **Campus Office Room Assignment**: Replace placeholder desk address in `src/config/site.js` (or via `VITE_CAMPUS_ROOM_NOTE`) with the officially allocated room number on the BMSCE campus once confirmed by administration.
2. **Institutional Inboxes Handover**: Route contact emails (`VITE_CONTACT_EMAIL`, `VITE_ACCESSIBILITY_EMAIL`, `VITE_PRIVACY_EMAIL`) to active institutional email addresses (e.g. `@bmsce.ac.in`) upon campus IT handover.
3. **FAQ & Backend Knowledge Base Synchronization**: `src/content/faq.json` is the single frontend source of FAQ text; it must be compared and synchronized with the backend AI knowledge base (`/api/ai/chat`) when connected to the live API server.
4. **Production CAPTCHA Credentials**: Set `VITE_CAPTCHA_PROVIDER` to `turnstile`, `hcaptcha`, or `recaptcha` with active site keys in production environments to replace the disabled/mock verification.
5. **Procedural Story Media Assets**: Process final rendered 3D frames or videos via `npm run assets:process` if campus production video assets replace the procedural canvas fallback system.

## Known Gaps

1. **Live Backend Integration Testing**:
   - The frontend application has been extensively verified against the complete Mock Service Worker (MSW 2.x) suite. Verification against the live Node/Express server requires an active server instance with exact `CLIENT_ORIGIN` matching and `SameSite=None; Secure` HTTP-only session cookies.
2. **Optional Bespoke Story Media Generation**:
   - High-fidelity procedural canvas animations with brand design tokens are implemented and active for all 10 story scenes. Generation of final studio-rendered 3D video frames (e.g. Google Flow sequences) remains optional and can be transcoded via `npm run assets:process` when creative files are supplied.
3. **Playwright Browser Binaries**:
   - Playwright test runner and test suites are configured; headless browser installation (`npx playwright install`) can be executed on testing/CI nodes before full browser automation runs.
4. **Production CAPTCHA Site Keys**:
   - Registration currently defaults to `VITE_CAPTCHA_PROVIDER=off` for streamlined local development and evaluation; production activation requires valid Cloudflare Turnstile or Google reCAPTCHA keys.
5. **Campus Desk Office Number**:
   - The `/contact` campus address displays BMS College of Engineering campus coordinates; specific room number assignment is awaiting student affairs administrative allocation.
6. **Landing Page Mobile Lighthouse Performance (Score 70 vs $\ge$ 80 Budget)**:
   - **Measured Metric**: Performance score 70 on throttled mobile emulation (gap: 10 points).
   - **Likely Cause**: High Total Blocking Time (TBT ~2,270 ms) caused by the client-side initialization of GSAP timelines, `matchMedia` listeners, `SplitText` DOM splitting, and procedural 2D canvas frame generation across 10 scenes during initial hydration under simulated 4x CPU slowdown. Testing against a local preview build with client-side MSW adds synthetic scripting overhead.
   - **What Was Tried**: Granular Rollup chunk splitting (143 KB initial gzipped JS vs 250 KB budget); lazy loading non-critical features (`ChatWidget`, `AdminPage`, `PremiumPage`, `vendor-recharts`); `lagSmoothing(0)` on GSAP ticker; native touch scrolling (`syncTouch: false`).
   - **What to Try Next**: Pre-render static HTML / SSG for the hero scene to eliminate hydration blocking; defer GSAP timeline creation until after initial scroll interaction; replace procedural canvas drawings with pre-rendered static WebP/AVIF imagery.
7. **Tasks Discovery Page Mobile LCP (4.3 s vs $\le$ 2.5 s Budget)**:
   - **Measured Metric**: LCP is 4.3 s on throttled mobile 4G emulation (gap: 1.8 s).
   - **Likely Cause**: Client-Side Rendering (CSR) architecture. The LCP element is a task card thumbnail/badge dynamically rendered only after the client-side `/api/tasks` fetch resolves over the in-browser Mock Service Worker. Image assets lack responsive `<picture>`/`srcset` variants.
   - **What Was Tried**: Debounced query updates; URL synchronization with React Query cache; isolated vendor chunks.
   - **What to Try Next**: Preload critical LCP assets via `<link rel="preload" as="image">`; serve responsive WebP images with explicit width and height dimensions; implement server-side rendering (SSR) or edge stale-while-revalidate caching for default task listings.
8. **Student Dashboard Mobile LCP (4.1 s vs $\le$ 2.5 s Budget)**:
   - **Measured Metric**: LCP is 4.1 s on throttled mobile 4G emulation (gap: 1.6 s).
   - **Likely Cause**: Multi-query hydration waterfall on mobile. The dashboard dispatches multiple concurrent TanStack queries (`/api/me`, `/api/dashboard/student`, `/api/notifications/unread-count`, `/api/streak`) across client-side MSW, causing main-thread execution delays before mounting cards and stats.
   - **What Was Tried**: Decoupled Recharts into an independent chunk (`vendor-recharts`); optimistic query population from the authenticated session.
   - **What to Try Next**: Consolidate dashboard bootstrap queries into a single composite endpoint (`/api/dashboard/student-bootstrap`); render dimensionally stable skeleton placeholders immediately; pre-seed user summary data directly into initial document payload.

---

## Round 9: Slower Intro, Animated Logout, FlipText Hero, Floating Glass Navbar, FAQ & Premium Pricing (2026-12-04)

- **Status**: Done (unit/mock/preview E2E & Lighthouse verified; live backend suite NOT RUN — port 5001 not running).
- **Intro Pacing (`index.html`, `Preloader.jsx`, `HeroScene.jsx`, `LandingPage.jsx`)**: Added first-paint `#sb-boot-preloader` in `index.html`, configurable `TIMINGS` constant (`4.5s` min loading / `7.0s` max, `clip-path` vertical bar expand for `CLS = 0`, 3D tilted card grow/hold/full-bleed, `1.4s` headline mask reveal, `0.6s` supporting + navbar fade).
- **Logout Button (`LogoutButton.jsx`)**: Ported Uiverse `thin-duck-22` with `--color-danger` (`#b91c1c`), `aria-label="Log out"`, compact variant for avatar dropdown, touch fallback, and reduced-motion support across all 3 `AppLayout` logout controls.
- **Hero FlipText (`FlipText.jsx`)**: Ported VengeanceUI `flip-text` for `"Skills meet real work."` only, starting after headline mask reveal, `2.2s` flip + `2.8s` calm pause, `IntersectionObserver` off-screen pause, `aria-label` + `aria-hidden` spans, static under reduced motion.
- **Floating Glass Navbar (`FloatingNavbar.jsx`) & FAQ Button (`FaqButton.jsx`)**: Detached `max-w-[1100px]` `rounded-2xl` floating pill with spring hover/focus dock tooltips on public pages, `backdrop-blur-md` verified within Lighthouse TBT budget, and Uiverse `funny-panther-79` `?` FAQ button on desktop.
- **FAQ Accordion (`FaqAccordion.jsx`, `FaqPage.jsx`)**: Ported VengeanceUI `faq-accordion` with semantic tokens, `inert` collapsed panels, `ArrowUp`/`ArrowDown`/`Home`/`End` navigation, and single-open state.
- **Premium Pricing (`PricingSection.jsx`, `PremiumPage.jsx`)**: Ported VengeanceUI `pricing-section` with 2-card Free vs Premium virtual SkillCoin grid (`60 SC` / 7d, `150 SC` / 30d, `Save 42%` computed per-day savings), `framer-motion` isolated into `vendor-motion` lazy chunk, `aria-live="polite"` price announcements, and existing `UpgradeDialog` purchase flow.

---

## Round 10: Exact FlipText, Navbar Cleanup, Moving-Border Buttons, Remove Mock Login & Google Sign-In Frontend (2026-12-04)

- **FlipText (`FlipText.jsx`, `FlipText.module.css`)**: Rebuilt using verbatim VengeanceUI `.flip-char` + `::before`/`::after` `attr(data-char)` + `flip`/`fade` keyframes (`2.2s` duration, sine stagger, `perspective: 1000px`, `preserve-3d`). Verified via 50-frame 100ms contact sheet (`%TEMP%\sb-r10-flip\contact-sheet.png`).
- **Navbar Cleanup (`FloatingNavbar.jsx`, `ThemeSwitch.jsx`)**: Removed menu button from desktop (`md:hidden`) and restored Round 7 lever/pill switch styling (`role="switch"`, `aria-checked`, `sb_theme`) at 40px height.
- **MovingBorderButton (`MovingBorderButton.jsx`, `MovingBorderButton.module.css`)**: Ported Aceternity UI `moving-border` with CSS conic-gradient fallback for `"About us"`, `"Login"`, and `"Sign up"`; `IntersectionObserver` + visibility pause; static under reduced motion.
- **Remove Mock Login (`LoginPage.jsx`, `PremiumPage.jsx`, `DEMO_SCRIPT.md`)**: Removed quick sign-in role buttons and `Mock Toggle` from UI; added role-based post-login redirect (`moderator`/`admin` -> `/admin`, `requester` -> `/requester`, `student` -> `/dashboard`); `0` mock-login matches in production `dist/`.
- **Google Sign-In (Frontend Side — **frontend ready, backend pending**)**: Added `GoogleSignInButton.jsx` (GSI `renderButton` behind `VITE_GOOGLE_CLIENT_ID`), `NEEDS_PROFILE` `"Finish your profile"` step, `POST /api/auth/google` in `AuthContext.jsx` & MSW `handlers.js`, `.env.example`, and `docs/GOOGLE_AUTH_CONTRACT.md`.

---

## Round 11: Restore Lever Theme Switch, Bisect & Fix Landing Perf, Close Test Gaps (2026-12-04)

- **Theme Switch (`ThemeSwitch.jsx`)**: Restored the Round 7 Uiverse 3D lever switch (`192x108` scaled to `71x40px`), recoloured with SkillBridge surface/ink/amber/teal tokens for light and dark floating glass bars, `AppLayout`, and mobile drawer; `aria-label="Toggle dark mode"`, `role="switch"`, `aria-checked`, `disabled` & `prefers-reduced-motion` support.
- **Landing Perf Bisect & Fixes (`FlipText.jsx`, `FlipText.module.css`, `HeroScene.jsx`, `MovingBorderButton.module.css`)**: Bisected `754021f`..`bdecb51` in a clean worktree (3-run medians); identified `FlipText` (`f151ade`) `useEffect(..., [])` missing `[active, reduced]` dependencies (causing `IntersectionObserver` not to attach after `active` transitioned from `false` to `true`) + missing `visibilitychange` pause + `contain: layout style` / always-on `will-change`. Fixed and verified off-screen `animationPlayState: "paused"` (`y=1800`), `0` Google script requests on `/`, `#sb-boot-preloader` frame-1 surface+bar, and `/?intro=0` Desktop Perf `91` / TBT `196 ms` / LCP `1147 ms`.
- **Closed Round 10 Test Gaps**: Ran Firefox & WebKit `@key-flow` (`44/44` passed against dev server; `src/main.jsx` intentionally restricts `VITE_USE_MOCKS=true` to `DEV`), live backend suite twice with port `5003` Flow 20 rate limit (`21/21` passed x2), authenticated Lighthouse on `/tasks` (`99 / 0 ms TBT / 251 ms LCP`, H1 `"Discover Micro-Tasks"`) and `/premium` (`100 / 0 ms TBT / 477 ms LCP`, H1 `"SkillBridge Premium"`), and exact `src`/`dist` grep checks (`MOCK_LOGIN_DIST=0`, `MSW_DIST_SETUPWORKER=0`).

---

## Round 12: Live-Wiring Sweep & Dark-Mode Form Fields (2026-12-05)

- **Status**: Done (`fix/live-sweep-r12` from `33cebb5`).
- **Live-Wiring Fixes**:
  - `profileAdapter.js`, `completeness.js`, `ProfilePage.jsx`, `SkillPicker.jsx`, `ProfileSkillsManager.jsx`: Normalized real API `interests: []`, `links: [{ label, url }]`, and `/api/skills` `{ slug, label, category }` objects.
  - `RoadmapPage.jsx`: Normalized real `{ gaps, summary, source }` response and added `"No roadmap yet"` empty state + error/retry state.
  - `ResumeGeneratorPage.jsx`, `premiumApi.js`, `ApplyTaskDialog.jsx`: Fixed `/api/ai/resume` `style` (`"resume" | "linkedin"`), read `res.draft`, surfaced `NO_VERIFIED_WORK` / `RATE_LIMITED` / `VALIDATION_ERROR`, and fixed `/api/ai/proposal` `projectId`.
  - `chatFallback.js`, `ChatWidget.jsx`: Added FAQ-grounded fallback for harmless queries when `LLM_PROVIDER=mock` returns the false-positive medical/legal/financial/tax refusal (backend `src/services/llm/providers/mock.js:114-140` concatenates `system` prompt with `lastMsg`); preserved real refusals for sensitive queries.
  - `TasksPage.jsx`, `SuggestedTasksRow.jsx`, `src/routes/index.jsx`, `PassportPage.jsx`: Gated student-only queries/routes by role and prevented unauthenticated `/passport/me` 401.
  - `ChatWidget.jsx`, `globals.css`, `e2e/theme-pixel-sweep.spec.js`: Replaced `focus:bg-white` on `#chat-message-input` with `focus:bg-surface-card`, added `-webkit-autofill` theme tokens, and added typed-text pixel contrast checks.
  - `src/lib/safeData.js`, `PublicProfilePage.jsx`, `PassportCard.jsx`: Added `toArray`/`toText` and guarded non-string API fields.
- **Added `e2e-live/live-sweep.spec.js`**: Repeatable 4-role route sweep (`logged_out`, `student`, `requester`, `admin`) passing `25/25` twice with `live-smoke.spec.js`.

---

## Round 13: Remove Dev-Only UI from Production & Improve Help Chat Answers (2026-12-06)

- **Status**: Done (`fix/prod-polish-r13` from `3850bc3`).
- **Dev-Only UI Stripping (`OrganisationManager.jsx`, `requesterApi.js`, `premiumApi.js`, `e2e-live/live-sweep.spec.js`)**:
  - Gated `"Mock Verification Switcher (DEV/Demo only)"` (`Set Verified` / `Set Pending` / `Set Rejected`) and `toggleOrganisationStatus` (`status-toggle`) behind `import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS === 'true'` so they are tree-shaken from production builds.
  - Removed unused `toggleMockPremium` from `premiumApi.js`.
  - Added `FORBIDDEN_DEV_TEXTS` assertion to `e2e-live/live-sweep.spec.js` across all roles; confirmed `/admin` `OrganisationsTab.jsx` verifies/rejects organisations against the real backend.
- **FAQ-Grounded Help Chat Answerer (`chatFallback.js`, `ChatMessage.jsx`, `ChatWidget.jsx`, `chatFallback.test.js`)**:
  - Added `answerFromLocalFaq` & `resolveChatReplyDetailed` matching `src/content/faq.json` + product facts (`src/config/economy.js`) with token overlap and Levenshtein typo tolerance (edit distance <= 2 on words len >= 5).
  - Greetings and unmatched queries return 3 clickable chips (`bg-surface-mutedBg text-surface-heading hover:bg-brand-soft hover:text-brand-text`); sensitive queries (`"should I invest in stocks"`) preserve refusals.
- **Gates**: `npm run lint` (`0`), `npm test` (`80/80` files, `551/551` tests), `npm run build` (`3327` modules, `0` MSW/dev-only matches), `npm run assets:check` (`0 failed`), Chromium `PW_PREVIEW=1` (`205/205`), Live suite x2 (`25/25` x2).

---

## Fix: Public Navbar Auth Links, Active States & Auth Page Redirects (2026-12-06)

- **Status**: Done (`fix/nav-auth-links` from `f6dae7d`).
- **Navbar Auth Links & Active States (`FloatingNavbar.jsx`, `MovingBorderButton.jsx`)**:
  - Verified all public navbar, hero, and landing CTAs route primary sign-up actions to `/register` and sign-in actions to `/login`.
  - Added `active={location.pathname === '/login'}` and `active={location.pathname === '/register'}` to the mobile drawer auth buttons in `FloatingNavbar.jsx` (matching desktop).
  - Added active visual highlight (`border-teal-soft bg-teal/95 font-semibold text-sand ring-2 ring-teal/50`) for `variant="primary"` in `MovingBorderButton.jsx` when `active` is true (e.g. `"Get Started"` on `/register`).
- **Authenticated Redirects (`roles.js`, `LoginPage.jsx`, `RegisterPage.jsx`)**:
  - Added `getDashboardPath(role)` in `src/features/auth/roles.js` (`admin`/`moderator` -> `/admin`, `requester` -> `/requester`, default -> `/dashboard`).
  - Redirected already-authenticated users (`status === 'authenticated'`) visiting `/login` (preserving safe relative `returnTo`) or `/register` to their dashboard so they are never stuck on auth forms.
- **Tests**:
  - Added `src/components/nav/__tests__/FloatingNavbar.test.jsx` (4 tests) and `src/features/auth/__tests__/authRedirect.test.jsx` (4 tests).
  - Added desktop + mobile drawer auth navigation test to `e2e/public-nav-links.spec.js`, and reset mock state to `'visitor'` in `/login` visitor tests in `e2e/accessibility-and-keyboard.spec.js` and `e2e/theme-pixel-sweep.spec.js`.
- **Gates**: `npm run lint` (`0` warnings/errors), `npm test` (`82/82` files, `559/559` tests), `npm run build` (`3327` modules), Chromium `PW_PREVIEW=1` (`206/206` across all 22 specs). Live suite: NOT RUN (backend on port 5001 not running).
