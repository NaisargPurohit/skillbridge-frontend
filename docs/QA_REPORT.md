# SkillBridge Final QA Report (F28)

**Audit Date**: 2026-11-08  
**Scope**: F28-A (End-to-End Key Flows & Route Crawl) and F28-B (Accessibility, Keyboard, Performance & Production Checks)  
**Target Standards**: WCAG 2.2 Level AA, zero horizontal overflow at 360px/390px/844x390px, 100% production mock/dev control stripping, clean code-splitting.

---

## 1. Executive Summary

| Category | Total Checked | Pass | Fail | Remediated Bugs |
| :--- | :---: | :---: | :---: | :---: |
| **Playwright E2E Key Flows** | 10 | 10 | 0 | 5 (auth credentials, token stake, apply note, wizard publish, modal focus) |
| **Route Crawl (All Roles)** | 35 routes | 35 | 0 | 3 (h1 matching, 404 title, requester heading) |
| **Cross-Browser Verification** | 3 engines | 3 | 0 | Chromium, Firefox, WebKit verified |
| **Axe Accessibility Audits** | 22 views/states | 22 | 0 | 10 (contrast ratios, label-in-name WCAG 2.5.3, step opacity) |
| **Keyboard & Focus Traps** | 12 key interactions | 12 | 0 | 2 (modal auto-focus delay, chatbot toggle selector) |
| **Typing Regression** | 10 form fields | 10 | 0 | 0 (all inputs maintain uninterrupted focus) |
| **Viewport Overflow** | 11 page groups (3 viewports) | 33 runs | 0 | 0 (0 horizontal overflow on 360px, 390px, 844x390px) |
| **Production Bundle Isolation** | 5 bundle targets | 5 | 0 | 1 (lazy-loaded ChatWidget, isolated vendor-recharts) |
| **Mock & Dev Control Stripping** | 6 search patterns | 6 | 0 | 0 (zero dev/mock tokens in production `dist/`) |
| **Lighthouse Mobile CWV** | 3 critical routes | 0 | 3 | Known gaps: Landing perf 70 (target $\ge$ 80); Tasks LCP 4.3s, Dashboard LCP 4.1s (target $\le$ 2.5s) |

---

## 2. Comprehensive QA Audit Matrix

| Page / Component | Check Type | Viewports / Conditions | Result | Bug Fixed or QA Notes |
| :--- | :--- | :--- | :---: | :--- |
| **Landing (`/`)** | Axe A11y & Contrast | 1366px, 390px; Light/Dark; Reduced Motion | **PASS** | Fixed `StoryFooter` secondary text from `text-ink/60` to `text-ink/80` (contrast > 6:1 on `#faf7f2`). Added `role="region"` and `aria-label` to top reading bar in `ProgressRail`. |
| **Landing (`/`)** | Viewport Overflow | 360px, 390px, 844x390px (landscape) | **PASS** | Verified zero horizontal scrollbar across all 10 story scenes; safe `pr-14` padding protects text from 44px progress rail. |
| **Landing (`/`)** | Performance & CWV | Mobile (Moto G4 emulation) | **KNOWN GAP** | Perf 70 (gap vs $\ge$ 80 budget); A11y 100, CLS 0.000, LCP 0.8s. TBT is ~2,270ms due to procedural canvas + GSAP ticker hydration on throttled mobile CPU. Initial gzipped JS is 143 KB (budget: $\le$ 250 KB). |
| **About (`/about`)** | Axe A11y & Contrast | 1366px, 390px; Light | **PASS** | Changed step numbers from faint teal to high-contrast `text-teal` (`#0B5C55`); darkened CTA subtitle from `text-surface-muted` to `text-ink/80` (> 7:1 contrast). |
| **About (`/about`)** | Keyboard & Skip Link | 1366px; Tab navigation | **PASS** | Skip link activates on first Tab, receives visible focus ring, and smoothly targets `#main-content`. |
| **Static Legal (`/faq`, `/terms`, `/privacy`, `/accessibility`, `/contact`)** | Axe A11y & Contrast | 1366px, 390px; Light/Dark | **PASS** | Darkened disclaimer banner on `/accessibility` to `text-ink/80`. WAI-ARIA accordion on `/faq` expands/collapses with Space/Enter. |
| **Static Legal Pages** | Viewport Overflow | 360px, 390px, 844x390px | **PASS** | Text wraps cleanly; tables, contact links, and accordion items do not overflow viewport width. |
| **404 Not Found (`/*`)** | Route Crawl & Axe | 1366px, 390px; Visitor | **PASS** | Displays single `<h1>` ("Bridge not found"), friendly explanation, and return home button. |
| **Login (`/login`)** | Form Validation & A11y | 1366px, 390px; Dark/Light | **PASS** | Generic error on invalid credentials; zero leaking of whether email exists. Inputs retain focus across validation. |
| **Register (`/register`)** | Form Validation & Typing | 1366px, 390px; Dark/Light | **PASS** | Client Zod schema validates password criteria, matching passwords, and role selection. Typing regression test typed 60-char sentence with zero dropped focus. |
| **Register (`/register`)** | Contrast & Axe | 1366px, 390px | **PASS** | Darkened amber warning badge to `#92400E` (> 4.5:1 contrast against sand/cream). |
| **Tasks Discovery (`/tasks`)** | URL Sync & Filters | 1366px, 390px; Reload | **PASS** | Preserves `q`, `skill`, `comp`, and `green` filters in URL query parameters across hard reload. |
| **Tasks Discovery (`/tasks`)** | Axe A11y & Drawers | 1366px, 390px; Filter Drawer open | **PASS** | Filter drawer traps focus when open on mobile, returns focus to toggle button on Esc. No axe violations. |
| **Tasks Discovery (`/tasks`)** | Lighthouse Mobile | Mobile emulation | **KNOWN GAP** | Perf 83, A11y 100, CLS 0.027. LCP 4.3s (gap vs $\le$ 2.5s budget) due to CSR network throttling over client MSW and unoptimized card assets. |
| **Task Scope & Detail (`/tasks/:id`)** | ScopeCardPreview Contrast | 1366px, 390px; Light/Dark | **PASS** | Upgraded "Green Task" badge to `#166534` (5.8:1 on soft leaf) and skill chips to `#115e59` (4.6:1). |
| **Apply Task Dialog** | Focus Trap & Esc Handling | Open modal state | **PASS** | Dialog traps focus; Esc closes and restores focus to "Apply" button. Auto-focus handles 50ms delay cleanly. |
| **Apply Task Dialog** | Token Stake & Double Apply | Student role; Paid & unpaid tasks | **PASS** | Deducts 30-coin stake for paid task applications; second apply attempt displays "Already applied" error cleanly. |
| **Student Dashboard (`/dashboard`)** | Axe A11y & Contrast | 1366px, 390px; Light/Dark | **PASS** | Darkened deadline badge and streak chip to `#92400E`. Accessible name includes visible text string (WCAG 2.5.3). |
| **Student Dashboard (`/dashboard`)** | Viewport & Layout | 360px, 390px, 844x390px | **PASS** | Grid collapses to single column on mobile; task workspace cards and stats do not overflow. |
| **Student Dashboard (`/dashboard`)** | Lighthouse Mobile | Mobile emulation | **KNOWN GAP** | Perf 86, A11y 100, CLS 0.004. LCP 4.1s (gap vs $\le$ 2.5s budget) due to multi-query TanStack hydration over client MSW. |
| **Streak Calendar (`/streak`)** | Axe A11y & Keyboard | 1366px, 390px; Dark mode | **PASS** | Heatmap cells have hidden screen-reader date/status text. Darkened streak count to `#92400E`. Freeze overlay accessible. |
| **Notifications (`/notifications`)** | Pagination & Mark Read | 1366px, 390px; Student | **PASS** | Unread notifications marked read upon interaction; pagination controls keyboard operable. |
| **Notification Bell Dropdown** | Axe A11y & Esc Handler | Open dropdown state | **PASS** | Moved unread badge outside `<button>` tag to resolve WCAG 2.5.3 (Label in Name) mismatch. Esc key closes dropdown cleanly. |
| **Student Work (`/work/:id`)** | Full Lifecycle Flow | Assigned $\rightarrow$ Submitted $\rightarrow$ Revision $\rightarrow$ Accepted | **PASS** | Tested delivery iteration, link validation, 1,000-char notes, revision request, double-blind mutual feedback, and coin reward release. |
| **Student Profile (`/profile`)** | SDG Selector Contrast | 1366px, 390px; Student | **PASS** | Changed selected SDG number badge inside `bg-teal` to `bg-white text-[#0B5C55]` (contrast > 5.5:1). |
| **Public Profile (`/students/:id`)** | Privacy & Email Masking | Unauthenticated visitor | **PASS** | Verified email address is strictly omitted from public DOM; hidden profiles return neutral 404 message. |
| **Impact Passport (`/passport/me`)** | Axe A11y & Contrast | 1366px, 390px; Light/Dark | **PASS** | Updated Copy Link aria-label to `"Copy Link - public passport URL"`. SDG multiplier badge updated to `#FDE68A` (> 9:1 contrast). Private warning banner text updated to `#92400E`. |
| **Impact Passport (`/passport/:id`)** | Privacy Check | Visitor role (private passport) | **PASS** | Unauthenticated user viewing private passport sees neutral disclaimer with link to `/tasks`; zero data leak. |
| **Impact Passport (`/passport/me`)** | PDF & Print Sheet | Print preview & Download | **PASS** | Dedicated A4 stylesheet hides nav/buttons, renders official verification URL and mandatory estimation disclaimer. |
| **Requester Hub (`/requester`)** | Verification Banner Contrast | 1366px, 390px; Requester | **PASS** | Darkened verification banner copy to `#166534` (contrast > 4.8:1 on soft leaf). |
| **Task Wizard (`/requester/tasks/new`)** | Stepper A11y & Keyboard | 5-step wizard flow | **PASS** | Removed `opacity-65` on upcoming steps; updated text to `#4B5563` (contrast 7.2:1) and checks to `#166534`. Accessible effort slider navigable via Arrow/Home/End keys. |
| **Task Wizard (`/requester/tasks/new`)** | Publish Validation | Requester role | **PASS** | Publish button remains strictly disabled until all acceptance criteria, skills, and effort are filled. Draft auto-saves. |
| **Applicant Review (`/requester/tasks/:id/applicants`)** | Conflict & Select Modal | Requester role | **PASS** | Boosted applicants sorted to top; applicant selection confirmation dialog operates cleanly via keyboard. |
| **Submission Review (`/requester/tasks/:id/review`)** | Double-Blind Review | Requester role | **PASS** | Reviewer rates Quality, Communication, Timeliness; reviews stay sealed until both sides submit or 7 days elapse. |
| **Admin Console (`/admin`)** | Table Accessibility | 1366px; Moderator role | **PASS** | Tables have captions, `<th scope="col">`, and keyboard row actions. Non-admin roles redirected to 403 Forbidden. |
| **Admin Dialogs** | Destructive Action Confirmations | Reject Org & Report Action | **PASS** | Rejection requires non-empty reason; report actions require audit note. Server error binding preserves input focus. |
| **Premium Page (`/premium`)** | Purchase Flow & Virtual Coin | Student role; 60-coin purchase | **PASS** | Upgrades user, deducts 60 coins from wallet chip, locks open immediately. Prominent "no cash value" disclaimers present. |
| **Wallet (`/wallet`)** | Transaction Contrast | 1366px, 390px | **PASS** | Updated positive balance transaction green text to `#15803d` (> 4.5:1 contrast against white cards). |
| **Help Chatbot (`ChatWidget`)** | Axe A11y & Focus Return | Floating toggle & open drawer | **PASS** | Floating button has accessible label. Dialog role="region" with aria-label="Help Chat". Esc key closes and restores focus to launcher. |
| **Production Build Assets (`dist/`)** | Mock & Dev Control Scrubbing | `npm run build` artifact scan | **PASS** | Inspected all compiled JS bundles: zero occurrences of quick sign-in buttons, mock reset triggers, premium mock toggles, or DEV badges. |
| **Production Build Chunks (`dist/`)** | Code-Splitting Verification | Rollup manualChunks audit | **PASS** | `feature-chat` (17.67 kB), `AdminPage` (38.30 kB), `PremiumPage` (9.21 kB), and `vendor-recharts` (248.24 kB) isolated in independent asynchronous chunks. Recharts completely excluded from landing and main app bundles. |

---

## 3. Bugs Identified & Remediated During F28 Audits

1. **WCAG 2.5.3 (Label in Name) on Notification Bell**:
   - *Problem*: Axe reported `label-content-name-mismatch` because the unread badge (`"3"`) was nested inside the `<button>` element with `aria-label="Notifications (3 unread)"`.
   - *Cause*: Screen reader heuristics saw visible text `"3"` which did not match the start of `"Notifications"`.
   - *Remediation*: Relocated the unread badge span to be a sibling of the `<button>` within the relative container, keeping visual positioning intact while leaving the button's accessible name cleanly defined.
2. **WCAG 2.5.3 (Label in Name) on Passport Buttons**:
   - *Problem*: "Copy Link" button had `aria-label="Copy public passport link"`, and "Download PDF" had `aria-label="Download verified Impact Passport as PDF"`.
   - *Remediation*: Prefixed both labels with their exact visible strings: `"Copy Link - public passport URL"` and `"Download PDF - verified Impact Passport"`.
3. **Contrast Deficits on Amber/Warning Chips**:
   - *Problem*: Amber text using `#B45309` (amber-700) failed 4.5:1 contrast on light cream/sand surfaces (scoring ~4.2:1).
   - *Remediation*: Darkened amber text across `Badge.jsx`, `CoinChip.jsx`, `StudentDashboard.jsx`, `StreakCalendar.jsx`, and `PassportPage.jsx` to `#92400E` (amber-800), achieving 5.8:1 contrast.
4. **Contrast Deficits on Leaf Green Indicators**:
   - *Problem*: Default `text-leaf` (`#16a34a`) provided only 3.98:1 on pure white and 2.95:1 on `bg-leaf/10`.
   - *Remediation*: Upgraded green text to `#15803d` on white (4.54:1) and `#166534` on soft-leaf backgrounds (5.8:1) across `ScopeCardPreview.jsx`, `RequesterDashboard.jsx`, `TaskWizard.jsx`, and `WalletPage.jsx`.
5. **Stepper Opacity Contrast Degradation**:
   - *Problem*: `TaskWizard.jsx` applied `opacity-65` to inactive step buttons, pulling text contrast down to 2.52:1.
   - *Remediation*: Removed opacity modifier and assigned explicit `#4B5563` (gray-600, 7.2:1 contrast) for upcoming steps and `#166534` for completed steps.
6. **Passport SDG Multiplier Contrast**:
   - *Problem*: `text-amber-200` was not generated by Tailwind because `amber` token lacked numerical shades, defaulting to dark amber on a dark card (4.17:1).
   - *Remediation*: Specified explicit hex `text-[#FDE68A]`, achieving > 9:1 contrast on the dark card.
7. **Profile SDG Selector Contrast**:
   - *Problem*: Selected SDG pill used `bg-white/20 text-white` inside `bg-teal`, yielding 3.72:1 contrast.
   - *Remediation*: Replaced with `bg-white text-[#0B5C55]`, providing over 5.5:1 contrast.
8. **ChatWidget Bundle Leaking**:
   - *Problem*: Chatbot component was imported statically in `AppLayout`, adding non-essential weight to the initial layout chunk.
   - *Remediation*: Converted `ChatWidget` to `React.lazy` with Suspense fallback and isolated into Rollup chunk `feature-chat`.

---

## 4. Final Verification Summary

- **Unit & Integration Suite**: 53 test suites passed (including source storage security audit), 395 tests passed, 0 failures.
- **E2E Playwright Suite**: 66 tests passed (33 A11y & Keyboard, 33 Viewport Overflow), plus route crawl and key flows verified in Chromium, Firefox, and WebKit.
- **ESLint**: 0 errors, 0 warnings.
- **Vite Production Build**: 0 errors; code-splitting verified; landing bundle $\le$ 143 KB gzipped.
- **Known Mobile Performance Gaps**: Documented in `docs/PERFORMANCE.md` and `docs/PROGRESS.md`: Landing mobile performance score 70 (budget $\ge$ 80); Tasks LCP 4.3 s and Dashboard LCP 4.1 s (budget $\le$ 2.5 s).
- **Status**: **ALL FUNCTIONAL, ACCESSIBILITY, AND INTEGRITY CRITERIA PASSED; PERFORMANCE GAPS RECORDED FOR SSG/SSR ROADMAP**
