# SkillBridge Frontend Progress Tracker

## Prompts & Milestones (F0 to F28)

| Number  | Name                                                      | Status   | Date       | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| :------ | :-------------------------------------------------------- | :------- | :--------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **F0**  | Bootstrap and project rules                               | **Done** | 2026-10-26 | Vite + React 18 skeleton initialized, dependencies configured, memory files created.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **F1**  | Design system and base components                         | **Done** | 2026-10-27 | Tokens in tokens.css, 23 accessible UI primitives with keyboard support & jest-axe compliance, /dev/ui showcase.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **F2**  | App shell, API client, auth and mocks                     | **Done** | 2026-10-28 | Lazy-loaded routes, PublicLayout & AppLayout, apiClient fetch wrapper with envelope parsing, AuthProvider with /api/me authority, ProtectedRoute, MSW mock suite with docs/MOCK_SHAPES.md, ErrorBoundary & GlobalApiToast.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **F3**  | Scroll engine (Lenis, GSAP and ScrollTrigger)             | **Done** | 2026-10-29 | Single GSAP ticker driving Lenis, ScrollTrigger invalidateOnRefresh, useMotion with gsap.matchMedia, debounced useRefreshOnReady, useScrollProgress, /dev/scroll demo with pinned sections and reduced motion fallback.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **F4**  | Asset manifest, placeholders and media components         | **Done** | 2026-10-29 | public/story/manifest.json validated with Zod, procedural canvas placeholders, ScrollSequence with DPR cap 2 & bounded LRU cache, LoopVideo with off-screen pause, SceneMedia container, /dev/media demo route.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **F5**  | Asset processor and checker                               | **Done** | 2026-10-29 | scripts/processAssets.mjs transcoding pipeline with ffmpeg/ffprobe, scripts/checkAssets.mjs budget & continuity validator, docs/ASSETS.md teammate guide, unit tests with fixture directories.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **F6**  | Landing shell, scene system and hero (S0)                 | **Done** | 2026-10-30 | 10-scene registry with plan lengths, Scene wrapper with scrubbed timeline & reduced-motion fallback, ProgressRail with lenis.scrollTo & thin progress bar, Preloader with 2.5s font/poster race, Hero scene S0 with dark ink, only h1 'Skills meet real work.', SplitText reveal, parallax background, and landmarks.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **F7**  | Scene S1, The Gap                                         | **Done** | 2026-10-31 | Pinned scroll-scrubbed scene with SceneMedia (ScrollSequence), SVG overlay with CSS var bank anchors (--bank-left-x/y), markers ('Asha', 'Campus club'), arch bridge path & planks animation via stroke-dashoffset, cliff/water procedural fallback, real h2 & paragraphs narrative sequencing (0.08, 0.28, 0.50, 0.68, 0.95), and static stacked layout under reduced motion.                                                                                                                                                                                                                                                                                                                                                                                     |
| **F8**  | Scene S2, Join and 100 SkillCoins                         | **Done** | 2026-10-31 | Scene S2 (Join) on light sand background: reusable Coin SVG with bridge emblem and soft highlight, mock sign-up card with name, email and role chips filling in one by one, wallet chip with aria-hidden counter & screen-reader final value span, GSAP timeline with 24 coins (14 mobile) dropping via power2.in, settle bounce and fade, proxy object counter tween 0 to 100 with snap 1, and static layout under reduced motion.                                                                                                                                                                                                                                                                                                                                |
| **F9**  | Scene S3, See exactly why you match                       | **Done** | 2026-10-31 | Scene S3 (Match) on ink background: heading with supporting sentence, 3 mock task cards staggering in with rotation (Green Task leaf badge on one, highlighted card with ProgressRing 0 to 82% & tabular numerals counter), 4 reason chips in real ordered list items, pre-blurred 'How to reach 90%' panel with lock icon & SkillCoins caption, and full reduced-motion static final layout.                                                                                                                                                                                                                                                                                                                                                                      |
| **F10** | Scene S4, The Scope Clarity Card                          | **Done** | 2026-10-31 | Scene S4 (Scope Card) on sand background: heading 'A task that says exactly what it needs.', reusable ScopeCardPreview component with title 'Redesign the eco-club poster', deliverable, 3 acceptance criteria with checkboxes, skills with levels, effort 6 hours, due date, compensation 'Volunteer', revision limit 2, SDG 12 chip and Green Task leaf badge. Description list (<dl>, <dt>, <dd>) structure with zero layout shift (clip-path reveal), sequential SVG checkbox check-draw animation, 'Ready to publish' stamp with overshoot, side note callout, safe mobile padding (pr-14) preventing overlap with the 44px progress rail, and buildStatic reduced-motion support.                                                                            |
| **F11** | Scene S5, Do the work and keep the streak                 | **Done** | 2026-10-31 | Pinned scroll-scrubbed scene with SceneMedia (afternoon to evening) and dark gradient overlay, left heading 'Do the work. Keep the streak.', right glass-style panel with TimelineStepper (Applied, Assigned, Submitted, Revision, Accepted), reusable StreakCalendar mini heatmap (14 days lighting up one by one with growing flame icon beside 'Day 7', hidden active dates text alternative, checkmark icons for non-color accessibility), coin counter ticking 100 to 120 on Acceptance with '+20 SkillCoins' pop, phone safe padding (pr-14) clearing the 44px right progress rail, and buildStatic reduced-motion support.                                                                                                                                  |
| **F12** | Scene S6, Both sides review, neither sees first           | **Done** | 2026-10-31 | Pinned scroll-scrubbed scene with SceneMedia (s6), heading 'Both sides review. Neither sees first.', two review cards side by side ('Asha reviews the club' and 'The club reviews Asha') starting face down with lock icon, 'Hidden until both are in', and placeholder dashes (zero real review text or rating numbers in DOM), submission progress stars filling in on hidden backs (0.20 to 0.45), 'Both submitted' badge (0.45 to 0.58), simultaneous 3D rotateY flip (0.60 to 0.80) revealing ratings and tags, coin chip pop '+5 SkillCoins' for 4+ rating (0.80 to 0.95), caption 'Reviews stay hidden until both are submitted, or 7 days pass.', safe mobile padding (pr-14) clearing the 44px rail at 360-430px, and buildStatic reduced-motion support. |
| **F13** | Scene S7, The Impact Passport                             | **Done** | 2026-11-01 | Pinned scroll-scrubbed scene on ink background (`#0B1F1D`) with heading 'Your verified Impact Passport.', reusable `PassportCard` component (`src/features/passport/components/PassportCard.jsx`) featuring student name, three completed tasks with organisation and SDG chips (SDG 12, SDG 13, SDG 3), totals counting up with proxy tweens (3 tasks, 14 estimated hours, 2 green tasks) using plain non-measured wording, 4 badges (First task, Five-star, Green task, 7-day streak) with overshoot pop and shine sweep, visual 'Download PDF' button pulse, mandatory always-visible footer disclaimer 'Hours are estimates from task cards.', safe mobile padding (pr-14) clearing the 44px rail at 360-430px, and buildStatic reduced-motion support.        |
| **F14** | Scene S8, Spend coins, unlock more                        | **Done** | 2026-11-01 | Pinned scroll-scrubbed scene on ink background with heading 'Spend coins, unlock more.', sub-line 'Premium is earned with coins, never bought with money.', visible no-cash-value copy, reusable PremiumLockOverlay with animated SVG shackle and accessible unlock button, 100->40 wallet countdown, 3 staggered examples, always-visible pricing line from src/config/economy.js, 1366x650 and 390x700 viewport fit, pr-14 mobile safety padding, and buildStatic reduced-motion support.                                                                                                                                                                                                                                                                        |
| **F15** | Scene S9, Build your bridge (finish) and footer           | **Done** | 2026-11-01 | Pinned scroll-scrubbed closing scene with SceneMedia (s9), warm sunrise gradient overlay, SVG bridge arch and deck stroke-draw (0.0 to 0.8), h2 'Build your bridge.', sub-line 'Real tasks. Verified work. Skills that count.', buttons 'Create your account' (/register) and 'Post a task' (/register?role=requester) with primary button pulse (0.9 to 1.0), and semantic StoryFooter with links to About, FAQ, Terms, Privacy, Accessibility, mission line, BMS College of Engineering note, no-cash-value disclaimer, and buildStatic reduced-motion support.                                                                                                                                                                                                  |
| **F16** | Landing quality pass (performance, mobile, accessibility) | **Done** | 2026-11-02 | Performance optimization & code-splitting (<145 KB initial gzipped JS vs 250 KB budget), Lighthouse mobile/desktop >= 91, zero-shift noscript hero fallback, defer-loaded GSAP Flip, full keyboard tabbing, mobile text wrap & safe padding fixes across S5-S9, and Playwright smoke tests (e2e/landing.spec.js).                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **F17** | Auth screens and wallet chip                              | **Done** | 2026-11-02 | Accessible React Hook Form + Zod schemas for /register and /login with server VALIDATION_ERROR mapping, CaptchaField with VITE_CAPTCHA_PROVIDER, /forgot-password & /reset-password flows, animated CoinChip with bounded count roll and micro-bounce, live NavbarCoinChip with query invalidation, /wallet history page with no-cash-value disclaimer, and queryClient.clear() on logout.                                                                                                                                                                                                                                                                                                                                                                         |
| **F18** | Task discovery and detail                                 | Pending  |            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **F19** | Student profile and skills                                | Pending  |            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **F20** | Student dashboard, streak and notifications               | Pending  |            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **F21** | Student work flow (submit, revise, feedback)              | Pending  |            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **F22** | Requester screens                                         | Pending  |            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **F23** | Admin console                                             | Pending  |            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **F24** | Impact Passport page                                      | Pending  |            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **F25** | Premium screens                                           | Pending  |            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **F26** | Chatbot widget                                            | **Done** | 2026-11-03 | Accessible floating help chat widget mounted across all routes except landing hero, with WAI-ARIA region/log, 500-char message limit, suggested questions, typing indicator, 'From our FAQ' attribution, graceful AI_UNAVAILABLE / AI_QUOTA / RATE_LIMITED error handling, DELETE /api/ai/chat/:sessionId clear action, and safe plain-text rendering with URL detection.                                                                                                                                                                                                                                                                                                                                                                                          |
| **F27** | Static, legal and trust pages                             | **Done** | 2026-11-03 | Built /about (5-step workflow, no-cash-value & fairness, no payments/uploads), /faq (accessible WAI-ARIA accordion from src/content/faq.json), /terms (honor code, AI verification, moderation), /privacy (retention schedule from GET /api/privacy/retention), /accessibility (WCAG 2.2 AA target), /contact with marked TODO address, and polished 404. All footer links verified.                                                                                                                                                                                                                                                                                                                                                                               |
| **F28** | Final QA and deployment                                   | Pending  |            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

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
      - Top: Semantic DOM text layer with real `<h2>` ('Asha has skills.') and `<p>` elements.
    - **Timeline Mapping (0 to 1 progress)**:
      - `0.00 - 1.00`: Linear scrub of sequence frame index.
      - `0.08 - 0.28`: Line 1 ('Asha has skills.') fades and rises in, then exits.
      - `0.28 - 0.50`: Line 2 ('A campus club has tasks.') enters and exits; markers ('Asha', 'Campus club') pop in and persist.
      - `0.50 - 0.68`: Line 3 ('Between them, a gap.') enters and exits.
      - `0.68 - 0.95`: Bridge arch draws across (`strokeDashoffset: 1000 -> 0`), planks fade in, and final line ('SkillBridge builds the bridge.') enters.
      - `0.95 - 1.00`: Hold final state.
    - **Mobile & Reduced Motion**:
      - Pin length 60% shorter (180% viewport height on mobile vs 300% on desktop).
      - Anchors repositioned towards focal point `[0.5, 0.4]`.
      - Under `prefers-reduced-motion`, unpinned static layout renders static poster, all four narrative lines stacked in order, and bridge arch fully drawn.
15. **Scene S2 (Join and 100 SkillCoins) Architecture (F8)**:
    - **Reusable Coin Primitive (`src/components/story/Coin.jsx`)**: SVG amber coin (`#F59E0B`) with custom outer rim bevel gradient, inner circular dashed groove, top hemisphere soft highlight ellipse, and stylized bridge emblem with road deck and arch span. Responsive sizing and accessible attributes.
    - **Mock Sign-Up Card & Wallet Chip (`src/components/story/scenes/JoinScene.jsx`)**: Static HTML mock card (not a real form) featuring name ('Asha Patel'), email ('asha.patel@university.edu'), and role chips ('Student' selected, 'Campus Club', 'Community Partner') that fill in one by one via transform and opacity. Top-right wallet chip displays an `aria-hidden="true"` counter with tabular numerals while exposing the final value '100 SkillCoins' once in a `<VisuallyHidden>` span to eliminate live region screen reader noise.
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
    - **Double-Blind Review Cards (`src/components/story/scenes/ReviewScene.jsx`)**: Left & right review cards ('Asha reviews the club' & 'The club reviews Asha') with dark translucent glass styling (`bg-ink/85`, `border-sand/20`). Both cards start face down with a lock icon, status 'Hidden until both are in', and placeholder dashes (`——— ————`), strictly containing zero real review text or rating numbers in the DOM during the hidden state.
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
25. **Static, Legal, and Trust Pages Architecture & Cookie Policy (F27)**:
    - **Cookie Notice Decision**: SkillBridge strictly uses a single essential, secure, HTTP-only session cookie (`credentials: 'include'`) for user authentication. The platform sets zero third-party tracking, analytics, or advertising cookies. Under ePrivacy Directive and GDPR Article 5(3), strictly necessary authentication cookies do not require prior consent or a cookie banner. Therefore, no intrusive cookie banner is rendered. This policy is explicitly documented on `/privacy`.
    - **Shared Knowledge Base (`src/content/faq.json`)**: Established single source of truth for platform Q&As matching backend knowledge base. Structured into 4 categories (SkillCoins & Economy, Tasks & Workflow, Reviews & Academic Integrity, Impact Passport & Verification).
    - **Accessible Accordion (`src/pages/FaqPage.jsx`)**: Built WAI-ARIA accordion pattern with `aria-expanded`, `aria-controls`, `role="region"`, and `aria-labelledby`. Supports full keyboard arrow navigation (Up/Down/Home/End) and instant keyword/category filtering.
    - **Economy Configuration Integration**: All static and legal pages reference `src/config/economy.js` for tokens (`INITIAL_WELCOME_COINS` = 100, `TASK_COMPLETED_REWARD` = 20, `RATING_BONUS_REWARD` = 5, `PAID_WORK_CLAIM_STAKE` = 30, `PREMIUM_7_DAYS_COST` = 60, `PREMIUM_30_DAYS_COST` = 150) rather than hardcoded figures.
    - **Explicit Non-Features**: Clear disclosures in `/about` and `/terms` that SkillBridge never processes financial payments and never provides direct file uploads (external links to Google Docs, GitHub, Figma only).
    - **Honor Code & AI Policy**: `/terms` requires that all AI-generated drafts must be reviewed and verified by the student before submission, with moderator removal authority for honor code violations.
    - **Privacy Retention Schedule (`GET /api/privacy/retention`)**: `/privacy` fetches data retention schedules dynamically with robust static fallbacks; distinguishes public Impact Passport URLs from authenticated student dashboards.
    - **Polished 404 & Contact Page**: Refactored `NotFound.jsx` with accessible navigation links; built `/contact` with light-variant form controls (`variant="light"`), validation, and marked campus office address placeholder.
    - **Placeholder Tracking**: Recorded active TODO for campus office room address in `docs/PROGRESS.md`.

---

28. **Help Chatbot Widget Architecture & Safe Text Rendering (F26)**:
    - **Global Mounting & Landing Hero Suppression**: Mounted in Root app component (`src/routes/index.jsx`) to provide persistent support across public and authenticated screens. On the landing page (`/`), scroll detection suppresses the widget while the hero scene is in view, revealing it only after scrolling into Scene S1.
    - **Mobile Viewport & Rail Protection (390px)**: The chat panel uses responsive right positioning (`right-12 sm:right-6`) and capped width (`max-w-[calc(100vw-3.75rem)]`), ensuring the right 48px remains unobstructed so the fixed 44px progress rail and page controls on 390px screens are never blocked.
    - **WAI-ARIA Accessibility**: The panel is rendered as a labelled region with heading ID (`aria-labelledby="chat-widget-title"`), while the message stream uses `role="log"` and `aria-live="polite"`. Esc closes the panel, and focus strictly returns to the floating trigger button via reference preservation.
    - **Safe Plain-Text Output**: In strict compliance with security rules, model output is never rendered as HTML. `formatSafeText` tokenizes plain text and maps recognized URLs and platform routes (`/faq`, `/about`, etc.) to React Link/anchor elements without `dangerouslySetInnerHTML`.
    - **Ephemeral Session Management**: Session IDs are stored strictly in memory or `sessionStorage` (`sb_chat_session_id`), never in cookies or local storage. 'Clear chat' triggers `DELETE /api/ai/chat/:sessionId` and resets the conversational state.
    - **Resilient Fallback Handling**: Network or quota exceptions (`AI_UNAVAILABLE`, `AI_QUOTA`, `RATE_LIMITED`) are caught and surfaced as friendly in-chat guidance with direct links to `/faq` and `/contact`, avoiding disruptive global toast overlays.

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
- [x] **Two Review Cards**: 'Asha reviews the club' and 'The club reviews Asha' side-by-side on desktop, stacking on phone width.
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
- [x] **SVG Bridge Construction**: Bridge arch draws smoothly from Asha's bank to Campus club's bank via stroke-dashoffset between 0.68 and 0.95 progress.
- [x] **Markers & Bank Positioning**: 'Asha' and 'Campus club' markers pop in at 0.28 and align with responsive CSS variables `--bank-left-x/y` and `--bank-right-x/y`.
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

---

### Help Chatbot Widget (F26)

- [x] **Global Route Availability**: Floating button renders across public, auth, and dashboard pages; automatically hidden on the landing hero scene until scrolled past.
- [x] **Interaction & Live Log**: Displays user and assistant messages with role headers, animated typing indicator during API dispatch, and 500-character input limit with live character counter.
- [x] **'From our FAQ' Attribution**: Automatically detects and highlights FAQ-sourced responses with a distinct teal badge.
- [x] **Error Recovery**: Handles simulated or real `AI_UNAVAILABLE`, `AI_QUOTA`, and `RATE_LIMITED` states with clear in-panel recovery messages.
- [x] **Chat Clearing**: 'Clear chat' action calls `DELETE /api/ai/chat/:sessionId`, resets session storage ID, and restores initial assistant greeting.
- [x] **Keyboard & Screen Reader Safety**: Full Esc-to-close handling with focus restoration to the floating trigger button; passes 100% axe audit.
- [x] **Safe Text Output**: Validated that malicious HTML/script payloads returned by mock or external APIs render purely as inert text nodes without execution.
- [x] **390px Screen Safety**: Verified that the widget panel at `right-12` and `max-w-[calc(100vw-3.75rem)]` completely avoids overlapping the right progress rail on phone viewports.

### Static, Legal & Trust Pages (F27)

- [x] **/about (How It Works)**: 5-step workflow (Explore & Match, Apply & Stake, Do the Work, Two-Way Blind Review, Impact Passport), plain language explanation of SkillCoins and premium fairness, explicit limitations (no financial payments, no file uploads).
- [x] **/faq (Knowledge Base Accordion)**: WAI-ARIA accessible accordion rendering from `src/content/faq.json` with keyboard navigation (Up/Down/Home/End/Enter/Space), category filtering, and keyword search.
- [x] **/terms (Terms of Service)**: Academic honor code, virtual token terms (no cash value), AI draft verification mandate, 7-day reciprocal blind reviews, and moderator content removal rights.
- [x] **/privacy (Privacy Policy)**: Educational privacy rules, dynamic data retention fetched from `GET /api/privacy/retention` with static fallbacks, profile-view behaviour (public passport vs private dashboard), and export/deletion instructions.
- [x] **/accessibility (Accessibility Statement)**: WCAG 2.2 AA target statement, key technical measures, documented known gaps (canvas sequence text fallbacks), and accessibility feedback channel.
- [x] **/contact**: Responsive contact form with light-variant components (`variant="light"`), validation, direct department inboxes, and marked placeholder address with visible TODO.
- [x] **Polished 404 (NotFound)**: Compass motif, accessible 404 status badge, and recovery navigation to Home, Tasks, and FAQ.
- [x] **Footer Routing**: All footer links across `StoryFooter` and `PublicLayout` resolve to active pages.
- [x] **Cookie Notice Policy**: Documented rationale for zero cookie banners based on single strictly necessary HTTP-only authentication cookie.

---

## Active TODOs (Placeholders to be Replaced)

- [ ] `TODO: Replace with official campus office room address`: In `src/pages/ContactPage.jsx`, the campus office address is set to `BMS College of Engineering, Bull Temple Road, Basavanagudi, Bengaluru, Karnataka 560019`. Needs final campus room/office assignment prior to production launch.

---

## Known Gaps

1. **Playwright Browser Binaries**:
   - Playwright test runner configured; browser installation (`npx playwright install`) can be executed as needed before E2E runs.
