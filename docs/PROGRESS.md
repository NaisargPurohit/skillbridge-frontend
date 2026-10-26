# SkillBridge Frontend Progress Tracker

## Prompts & Milestones (F0 to F28)

| Number  | Name                                                 | Status   | Date       | Notes                                                                                  |
| :------ | :--------------------------------------------------- | :------- | :--------- | :------------------------------------------------------------------------------------- |
| **F0**  | Bootstrap frontend and memory files                  | **Done** | 2026-10-26 | Vite + React 18 skeleton initialized, dependencies configured, memory files created.   |
| **F1**  | Asset pipeline, story manifest schema & placeholders | Pending  |            | Schema for `public/story/manifest.json`, check script, placeholder fallback system.    |
| **F2**  | Design system tokens, Tailwind config & typography   | Pending  |            | CSS vars (`ink`, `teal`, `sand`, `amber`, etc.), Fraunces/DM Sans setup, 8px grid.     |
| **F3**  | Reusable UI primitives                               | Pending  |            | Accessible button, card, dialog, toast, badge, input, skip-link components.            |
| **F4**  | GSAP, ScrollTrigger, Lenis ticker & text splitter    | Pending  |            | Core motion setup, Lenis ticker hook, custom accessible text splitter.                 |
| **F5**  | Story scene system & canvas sequence renderer        | Pending  |            | Canvas sequence renderer, focal-point cover fit, frame-skipping preloader.             |
| **F6**  | Landing Scene 1 (Bridge Hero / Hook)                 | Pending  |            | Hero scene scrubbed timeline, headline split, poster fallback.                         |
| **F7**  | Landing Scene 2 (Campus Reality / Micro-work)        | Pending  |            | Alternating background, scroll-driven visual transitions.                              |
| **F8**  | Landing Scene 3 (Task Discovery & Verification)      | Pending  |            | Verified organization cards and interactive micro-work preview.                        |
| **F9**  | Landing Scene 4 (SkillCoins & Virtual Wallet)        | Pending  |            | SkillCoins visualization, coin bouncing micro-interaction.                             |
| **F10** | Landing Scene 5 (Impact Passport & Credential)       | Pending  |            | Verified credential badge display, passport preview.                                   |
| **F11** | Landing Scene 6 (Call to Action & Bridge Crossing)   | Pending  |            | Final scene, CTA to register/login, smooth footer handoff.                             |
| **F12** | Landing navigation, progress rail & reduced motion   | Pending  |            | Scene rail navigation, aria-live progress, static fallback for prefers-reduced-motion. |
| **F13** | API client, error handling & MSW mocks               | Pending  |            | Axios/Fetch wrapper with cookie credentials, ApiError mapping, MSW worker.             |
| **F14** | Auth feature & session state                         | Pending  |            | Login/signup flows, session provider, protected route guards.                          |
| **F15** | Task discovery & filtering                           | Pending  |            | Search, category filters (Green Tasks, etc.), sort, empty states.                      |
| **F16** | Task details & verification requirements             | Pending  |            | Task details, scope, coin rewards, organization metadata.                              |
| **F17** | Task application & submission flow                   | Pending  |            | React Hook Form + Zod application flow, submission confirmation.                       |
| **F18** | Impact Passport & skill credentials                  | Pending  |            | Verified skills visualization, badge grid, exportable passport summary.                |
| **F19** | SkillCoin wallet & transaction history               | Pending  |            | Virtual coin ledger, earning guide toast, balance counter.                             |
| **F20** | Premium upgrade dialog & pricing details             | Pending  |            | Modal triggered on server `PREMIUM_REQUIRED` code.                                     |
| **F21** | Organization portal & task management                | Pending  |            | Org dashboard, applicant review, task completion sign-off.                             |
| **F22** | Student dashboard & active micro-work                | Pending  |            | Active task trackers, deadline reminders, submission status.                           |
| **F23** | Notification system & global error boundaries        | Pending  |            | Friendly toast notifications, rate-limit wait message, fallback notice.                |
| **F24** | Accessibility audit & automated a11y tests           | Pending  |            | WCAG 2.2 AA verification with `jest-axe`, focus trap tests, contrast check.            |
| **F25** | Sequence preloading & bundle budget audit            | Pending  |            | Gzip bundle size under 250 KB check, lazy loading, LCP/CLS audits.                     |
| **F26** | Playwright E2E smoke tests                           | Pending  |            | Landing scroll interaction, login journey, and accessibility smoke tests.              |
| **F27** | Mobile responsiveness & touch hardening              | Pending  |            | 60% pin distance on mobile, touch gestures, responsive canvas sizing.                  |
| **F28** | Production hardening, SEO metadata & polish          | Pending  |            | Final meta tags, sitemap, Lighthouse audit verification, build polish.                 |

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
5. **No Feature Code in F0**:
   - Skeleton files, configuration, directory hierarchy, memory files, and placeholder scripts only.

---

## Known Gaps

1. **Asset Manifest & Story Media (`public/story/manifest.json`)**:
   - Story assets and sequences are not yet populated; placeholder system will be introduced in F1.
2. **Mock API Handlers**:
   - MSW service worker and handlers will be implemented in F13.
3. **Playwright Browser Binaries**:
   - Playwright test runner configured; browser installation (`npx playwright install`) can be executed as needed before E2E runs.
