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

---

## 5. Scene S1 Real-Pixel Contrast Audit (Over Footage)

**Audit Tool**: Playwright Automated Canvas Pixel Sampling (`e2e/scene-contrast.spec.js`)  
**Methodology**: S1 ("The Gap") plays real video footage (`public/story/s1`, golden-hour river, buildings, and sky). At scrub progress points (0.15, 0.40, 0.60, 0.85, 1.00) and under `prefers-reduced-motion: reduce`, the test renders the scene, temporarily hides text elements (`visibility: hidden`) with a double-rAF paint flush, takes a viewport screenshot, and samples the worst-case (maximum) background pixel luminance across each element's exact bounding box using an in-browser canvas. Contrast ratios are computed using the standard WCAG 2.2 AA relative luminance formula against the element's rendered computed text color.

### 5.1 Desktop Viewport (1366x650) Across Progress Points

| Progress | Element | Font Size | Required Contrast | Worst-Case Measured | Status |
| :---: | :--- | :---: | :---: | :---: | :---: |
| 0.15 | Eyebrow Chip ("The Real-World Disconnect") | 12px | 4.5:1 | **13.10:1** | **PASS** |
| 0.15 | Line 1 ("Asha has skills.") | 60px | 3.5:1 | **3.69:1** | **PASS** |
| 0.40 | Eyebrow Chip | 12px | 4.5:1 | **12.95:1** | **PASS** |
| 0.40 | Line 2 ("A campus club has tasks.") | 48px | 3.5:1 | **3.70:1** | **PASS** |
| 0.40 | Marker "Asha" | 12px | 4.5:1 | **4.82:1** | **PASS** |
| 0.40 | Marker "Campus club" | 12px | 4.5:1 | **15.45:1** | **PASS** |
| 0.60 | Eyebrow Chip | 12px | 4.5:1 | **12.95:1** | **PASS** |
| 0.60 | Line 3 ("Between them, a gap.") | 48px | 3.5:1 | **3.69:1** | **PASS** |
| 0.60 | Marker "Asha" | 12px | 4.5:1 | **4.82:1** | **PASS** |
| 0.60 | Marker "Campus club" | 12px | 4.5:1 | **15.21:1** | **PASS** |
| 0.85 | Eyebrow Chip | 12px | 4.5:1 | **12.78:1** | **PASS** |
| 0.85 | Line 4 ("SkillBridge builds the bridge.") | 60px | 3.5:1 | **3.69:1** | **PASS** |
| 0.85 | Marker "Asha" | 12px | 4.5:1 | **4.77:1** | **PASS** |
| 0.85 | Marker "Campus club" | 12px | 4.5:1 | **14.91:1** | **PASS** |
| 1.00 | Eyebrow Chip | 12px | 4.5:1 | **12.74:1** | **PASS** |
| 1.00 | Line 4 ("SkillBridge builds the bridge.") | 60px | 3.5:1 | **3.69:1** | **PASS** |
| 1.00 | Marker "Asha" | 12px | 4.5:1 | **4.81:1** | **PASS** |
| 1.00 | Marker "Campus club" | 12px | 4.5:1 | **14.91:1** | **PASS** |

### 5.2 Mobile Viewport (390x700) Across Progress Points

| Progress | Element | Font Size | Required Contrast | Worst-Case Measured | Status |
| :---: | :--- | :---: | :---: | :---: | :---: |
| 0.15 | Eyebrow Chip ("The Real-World Disconnect") | 12px | 4.5:1 | **12.75:1** | **PASS** |
| 0.15 | Line 1 ("Asha has skills.") | 30px | 3.5:1 | **3.69:1** | **PASS** |
| 0.40 | Eyebrow Chip | 12px | 4.5:1 | **12.77:1** | **PASS** |
| 0.40 | Line 2 ("A campus club has tasks.") | 24px | 3.5:1 | **3.69:1** | **PASS** |
| 0.40 | Marker "Asha" | 12px | 4.5:1 | **5.08:1** | **PASS** |
| 0.40 | Marker "Campus club" | 12px | 4.5:1 | **16.00:1** | **PASS** |
| 0.60 | Eyebrow Chip | 12px | 4.5:1 | **12.79:1** | **PASS** |
| 0.60 | Line 3 ("Between them, a gap.") | 24px | 3.5:1 | **3.70:1** | **PASS** |
| 0.60 | Marker "Asha" | 12px | 4.5:1 | **5.09:1** | **PASS** |
| 0.60 | Marker "Campus club" | 12px | 4.5:1 | **16.00:1** | **PASS** |
| 0.85 | Eyebrow Chip | 12px | 4.5:1 | **12.95:1** | **PASS** |
| 0.85 | Line 4 ("SkillBridge builds the bridge.") | 30px | 3.5:1 | **3.69:1** | **PASS** |
| 0.85 | Marker "Asha" | 12px | 4.5:1 | **5.09:1** | **PASS** |
| 0.85 | Marker "Campus club" | 12px | 4.5:1 | **16.00:1** | **PASS** |
| 1.00 | Eyebrow Chip | 12px | 4.5:1 | **12.95:1** | **PASS** |
| 1.00 | Line 4 ("SkillBridge builds the bridge.") | 30px | 3.5:1 | **3.69:1** | **PASS** |
| 1.00 | Marker "Asha" | 12px | 4.5:1 | **5.09:1** | **PASS** |
| 1.00 | Marker "Campus club" | 12px | 4.5:1 | **16.00:1** | **PASS** |

### 5.3 Prefers-Reduced-Motion (Static Poster Layout)

| Viewport | Element | Font Size | Required Contrast | Measured Contrast | Status |
| :---: | :--- | :---: | :---: | :---: | :---: |
| 1366x650 (Desktop) | Eyebrow Chip | 12px | 4.5:1 | **12.95:1** | **PASS** |
| 1366x650 (Desktop) | Line 1 ("Asha has skills.") | 36px | 3.0:1 | **3.70:1** | **PASS** |
| 1366x650 (Desktop) | Line 2 ("A campus club has tasks.") | 30px | 3.0:1 | **3.69:1** | **PASS** |
| 1366x650 (Desktop) | Line 3 ("Between them, a gap.") | 30px | 3.0:1 | **3.70:1** | **PASS** |
| 1366x650 (Desktop) | Line 4 ("SkillBridge builds the bridge.") | 30px | 3.0:1 | **3.70:1** | **PASS** |
| 1366x650 (Desktop) | Marker "Asha" | 12px | 4.5:1 | **4.90:1** | **PASS** |
| 1366x650 (Desktop) | Marker "Campus club" | 12px | 4.5:1 | **15.21:1** | **PASS** |
| 390x700 (Mobile) | Eyebrow Chip | 12px | 4.5:1 | **12.77:1** | **PASS** |
| 390x700 (Mobile) | Line 1 ("Asha has skills.") | 24px | 3.0:1 | **5.22:1** | **PASS** |
| 390x700 (Mobile) | Line 2 ("A campus club has tasks.") | 20px | 3.0:1 | **3.70:1** | **PASS** |
| 390x700 (Mobile) | Line 3 ("Between them, a gap.") | 20px | 3.0:1 | **3.74:1** | **PASS** |
| 390x700 (Mobile) | Line 4 ("SkillBridge builds the bridge.") | 24px | 3.0:1 | **3.70:1** | **PASS** |
| 390x700 (Mobile) | Marker "Asha" | 12px | 4.5:1 | **5.08:1** | **PASS** |
| 390x700 (Mobile) | Marker "Campus club" | 12px | 4.5:1 | **15.86:1** | **PASS** |

### 5.4 Frame Luminance Comparison Outside Plates (vs Original 9bc196f)

Comparison of average frame pixel luminance outside the caption plates (grown by 24px) between the current build and the original reference build (`9bc196f`). Target is within 2.0% difference from original.

| Progress | Viewport | Original (9bc196f) Avg Lum | Current Build Avg Lum | Difference (%) | Target | Status |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.15 | 1366x650 (Desktop) | 0.3303 | 0.3289 | **-0.41%** | < 2% | **PASS** |
| 0.40 | 1366x650 (Desktop) | 0.3407 | 0.3407 | **-0.00%** | < 2% | **PASS** |
| 0.60 | 1366x650 (Desktop) | 0.3396 | 0.3396 | **-0.00%** | < 2% | **PASS** |
| 1.00 | 1366x650 (Desktop) | 0.3472 | 0.3473 | **+0.01%** | < 2% | **PASS** |
| 0.15 | 390x700 (Mobile) | 0.5644 | 0.5550 | **-1.65%** | < 2% | **PASS** |
| 0.40 | 390x700 (Mobile) | 0.5872 | 0.5871 | **-0.01%** | < 2% | **PASS** |
| 0.60 | 390x700 (Mobile) | 0.5999 | 0.5999 | **-0.01%** | < 2% | **PASS** |
| 1.00 | 390x700 (Mobile) | 0.5944 | 0.5943 | **-0.01%** | < 2% | **PASS** |

### 5.5 Visual Frame Inspection & Screenshot Analysis

Detailed inspection of viewport captures across progress points (0.15, 0.40, 0.60, 1.00):
- **Text Appearance & Stacking**: Every text line renders in full, brilliant light sand (`#FAF7F2`) at 100% opacity once entrance animation completes, with a crisp, subtle 1px dark shadow (`0 1px 2px rgba(0, 0, 0, 0.8)`). The text is strictly stacked ABOVE the plate (`isolate`, `-z-10`), eliminating any dimness, grey-olive cast, or dark stroke.
- **Caption Plate Geometry**: Each text line possesses its own discrete, rounded rectangular caption plate (`rounded-[16px]`, 20px horizontal and 8px vertical padding). It reads as a high-end, clean frosted chip with a delicate 10% white border and subtle 6px backdrop blur, matching the visual language of the "The Real-World Disconnect" chip. Short lines receive compact plates; wrapped lines on mobile receive plates cleanly hugging the wrapped bounding dimensions. No dark smudges, radial blobs, or vignettes exist across the sky.
- **Footage Preservation**: All surrounding video footage (river, buildings, trees, bridge) outside the discrete caption plates remains 100% untouched and matches original commit `9bc196f` within 0.01% to 1.65% luminance.

---

## 5.6 Scene S9 Real-Pixel Contrast Audit ("Build your bridge")

**Audit Tool**: Playwright Chromium real-pixel frame sampler (`e2e/scene-contrast.spec.js`)  
**Standard**: WCAG 2.2 Level AA ($\ge 4.5:1$ for normal text, $\ge 3.0:1$ for text $\ge 24\text{px}$, $\ge 3.0:1$ for graphical/button edges)  
**Footage Integrity Target**: Average frame luminance outside caption plates ($\ge 24\text{px}$ buffer) within 2.0% difference from raw footage.

### 5.6.1 Desktop (1366x650) Scrubbing Sequence

| Progress | Element | Font Size | Required Contrast | Measured Contrast | Status |
| :---: | :--- | :---: | :---: | :---: | :---: |
| 0.50 | Eyebrow Chip ("Your Turn") | 12px | 4.5:1 | **13.64:1** | **PASS** |
| 0.50 | Heading ("Build your bridge.") | 36px | 3.0:1 | **8.51:1** | **PASS** |
| 0.50 | Sub-line ("Real tasks. Verified work...") | 18px | 4.5:1 | **8.51:1** | **PASS** |
| 0.80 | Eyebrow Chip ("Your Turn") | 12px | 4.5:1 | **13.78:1** | **PASS** |
| 0.80 | Heading ("Build your bridge.") | 36px | 3.0:1 | **8.51:1** | **PASS** |
| 0.80 | Sub-line ("Real tasks. Verified work...") | 18px | 4.5:1 | **8.50:1** | **PASS** |
| 0.80 | Primary CTA ("Create your account") | 14px | 4.5:1 | **5.12:1** | **PASS** |
| 0.80 | Secondary CTA ("Post a task") | 14px | 4.5:1 | **4.86:1** | **PASS** |
| 1.00 | Eyebrow Chip ("Your Turn") | 12px | 4.5:1 | **13.49:1** | **PASS** |
| 1.00 | Heading ("Build your bridge.") | 36px | 3.0:1 | **8.52:1** | **PASS** |
| 1.00 | Sub-line ("Real tasks. Verified work...") | 18px | 4.5:1 | **8.49:1** | **PASS** |
| 1.00 | Primary CTA ("Create your account") | 14px | 4.5:1 | **5.12:1** | **PASS** |
| 1.00 | Secondary CTA ("Post a task") | 14px | 4.5:1 | **4.86:1** | **PASS** |

### 5.6.2 Mobile (390x700) Scrubbing Sequence

| Progress | Element | Font Size | Required Contrast | Measured Contrast | Status |
| :---: | :--- | :---: | :---: | :---: | :---: |
| 0.50 | Eyebrow Chip ("Your Turn") | 12px | 4.5:1 | **11.79:1** | **PASS** |
| 0.50 | Heading ("Build your bridge.") | 30px | 3.0:1 | **11.24:1** | **PASS** |
| 0.50 | Sub-line ("Real tasks. Verified work...") | 16px | 4.5:1 | **8.52:1** | **PASS** |
| 0.80 | Eyebrow Chip ("Your Turn") | 12px | 4.5:1 | **11.79:1** | **PASS** |
| 0.80 | Heading ("Build your bridge.") | 30px | 3.0:1 | **11.08:1** | **PASS** |
| 0.80 | Sub-line ("Real tasks. Verified work...") | 16px | 4.5:1 | **8.52:1** | **PASS** |
| 0.80 | Primary CTA ("Create your account") | 14px | 4.5:1 | **5.12:1** | **PASS** |
| 0.80 | Secondary CTA ("Post a task") | 14px | 4.5:1 | **4.86:1** | **PASS** |
| 1.00 | Eyebrow Chip ("Your Turn") | 12px | 4.5:1 | **11.64:1** | **PASS** |
| 1.00 | Heading ("Build your bridge.") | 30px | 3.0:1 | **9.51:1** | **PASS** |
| 1.00 | Sub-line ("Real tasks. Verified work...") | 16px | 4.5:1 | **8.64:1** | **PASS** |
| 1.00 | Primary CTA ("Create your account") | 14px | 4.5:1 | **5.12:1** | **PASS** |
| 1.00 | Secondary CTA ("Post a task") | 14px | 4.5:1 | **4.86:1** | **PASS** |

### 5.6.3 Prefers-Reduced-Motion (Static Layout)

| Viewport | Element | Font Size | Required Contrast | Measured Contrast | Status |
| :---: | :--- | :---: | :---: | :---: | :---: |
| 1366x650 (Desktop) | Eyebrow Chip ("Your Turn") | 12px | 4.5:1 | **13.64:1** | **PASS** |
| 1366x650 (Desktop) | Heading ("Build your bridge.") | 36px | 3.0:1 | **8.51:1** | **PASS** |
| 1366x650 (Desktop) | Sub-line ("Real tasks. Verified work...") | 18px | 4.5:1 | **8.51:1** | **PASS** |
| 1366x650 (Desktop) | Primary CTA ("Create your account") | 14px | 4.5:1 | **5.12:1** | **PASS** |
| 1366x650 (Desktop) | Secondary CTA ("Post a task") | 14px | 4.5:1 | **4.86:1** | **PASS** |
| 390x700 (Mobile) | Eyebrow Chip ("Your Turn") | 12px | 4.5:1 | **11.79:1** | **PASS** |
| 390x700 (Mobile) | Heading ("Build your bridge.") | 30px | 3.0:1 | **11.24:1** | **PASS** |
| 390x700 (Mobile) | Sub-line ("Real tasks. Verified work...") | 16px | 4.5:1 | **8.52:1** | **PASS** |
| 390x700 (Mobile) | Primary CTA ("Create your account") | 14px | 4.5:1 | **5.12:1** | **PASS** |
| 390x700 (Mobile) | Secondary CTA ("Post a task") | 14px | 4.5:1 | **4.86:1** | **PASS** |

### 5.6.4 Frame Luminance Outside Plates Comparison (Raw Footage vs With UI Plates)

Comparison of average frame pixel luminance outside the caption plates (grown by 24px) against raw footage with all overlays hidden. Target is within 2.0% difference.

| Progress | Viewport | Raw Footage Avg Lum | Current Build Avg Lum | Difference (%) | Target | Status |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.50 | 1366x650 (Desktop) | 0.1847 | 0.1847 | **0.00%** | < 2% | **PASS** |
| 0.80 | 1366x650 (Desktop) | 0.1806 | 0.1806 | **0.00%** | < 2% | **PASS** |
| 1.00 | 1366x650 (Desktop) | 0.2038 | 0.2038 | **0.00%** | < 2% | **PASS** |
| 0.50 | 390x700 (Mobile) | 0.4418 | 0.4418 | **0.00%** | < 2% | **PASS** |
| 0.80 | 390x700 (Mobile) | 0.4446 | 0.4446 | **0.00%** | < 2% | **PASS** |
| 1.00 | 390x700 (Mobile) | 0.4599 | 0.4599 | **0.00%** | < 2% | **PASS** |

### 5.6.5 Visual Frame Inspection & Footbridge Preservation

- **Full-Strength Footage**: With the elimination of the 90% opaque pale sand tint and bottom radial glow, the rich sunrise morning footage of the finished footbridge, pedestrians crossing, lanterns, and golden horizon renders at full optical fidelity.
- **Finished Bridge Visibility**: Relocating text and CTA buttons to the upper third leaves the lower two-thirds of the viewport completely clear across both desktop and mobile resolutions. The viewer clearly sees the physical bridge rather than having it obscured by text blocks.
- **Omission of SVG Arc**: In real footage mode, the drawn SVG bridge arc is suppressed so it no longer floats disconnected from the physical structure. In placeholder mode, the drawn arc remains active.
- **F15 Keyboard Accessibility**: Buttons remain un-focusable (`tabindex="-1"`, `aria-hidden="true"`) until the reveal completes at progress $\ge 0.80$, at which point keyboard focus and Tab traversal function smoothly without trapping.
- **No Progress Rail Interference**: Safe mobile layout (`pl-4 pr-14`) prevents any text or button elements from colliding with the 44px right-hand progress rail at 360px and 390px viewports with zero horizontal scroll.

---

## 5.7 Scene S5 Real Footage & Caption Plates Audit (Task F11/S5)

### 5.7.1 Scope & Context
- **Scene**: S5 ("Do the work. Keep the streak.") with real footage (`public/story/s5`).
- **Audit Tool**: Playwright real-pixel audit test suite (`e2e/scene-contrast.spec.js`).
- **Viewports Tested**: Desktop (1366x650), Mobile (390x700), Prefers-Reduced-Motion.
- **Scrub Points Tested**: $p = 0.20, 0.50, 0.80, 1.00$ on desktop, and static layout under `prefers-reduced-motion: reduce`.
- **Asha Face Overlap Tested**: $p = 0, 0.25, 0.50, 0.75, 1.00$ at 1366x650. Target: 0.00% overlap.

### 5.7.2 Worst-Case Desktop Real-Pixel Contrast Summary (1366x650)

| Element | Level / Font Size | Required Ratio | Worst-Case Measured | Scrub Point | Status |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Eyebrow Chip ("Milestone Delivery") | Small (12px) | 4.5:1 | **11.95:1** | $p=0.20$ | **PASS** |
| Heading ("Do the work. Keep the streak.") | Large (30px) | 3.0:1 | **11.52:1** | $p=0.20$ | **PASS** |
| Description ("Deliver your project...") | Body (14px) | 4.5:1 | **11.25:1** | $p=0.80$ | **PASS** |
| Stepper Label 1 ("Applied") | Small (11px) | 4.5:1 | **16.95:1** | $p=0.20$ | **PASS** |
| Stepper Label 2 ("Assigned") | Small (11px) | 4.5:1 | **17.49:1** | $p=0.20$ | **PASS** |
| Stepper Label 3 ("Submitted") | Small (11px) | 4.5:1 | **16.70:1** | $p=0.50$ | **PASS** |
| Stepper Label 4 ("Revision") | Small (11px) | 4.5:1 | **17.49:1** | $p=0.20$ | **PASS** |
| Stepper Label 5 ("Accepted") | Small (11px) | 4.5:1 | **14.34:1** | $p=1.00$ | **PASS** |
| Streak Count ("Day 14") | Medium (20px bold) | 4.5:1 | **8.76:1** | $p=0.20$ | **PASS** |
| Streak Label ("Active Streak") | Small (12px) | 4.5:1 | **17.49:1** | $p=0.20$ | **PASS** |
| Heatmap Legend ("Active Days") | Small (12px) | 4.5:1 | **11.34:1** | $p=0.20$ | **PASS** |
| Heatmap Day 1 Label | Small (11px) | 4.5:1 | **12.55:1** | $p=0.80$ | **PASS** |
| Heatmap Day 7 Label | Small (11px) | 4.5:1 | **11.90:1** | $p=0.50$ | **PASS** |
| Heatmap Day 14 Label | Small (11px) | 4.5:1 | **12.40:1** | $p=1.00$ | **PASS** |
| Coin Chip ("100/120 SkillCoins") | Body (14px bold) | 4.5:1 | **8.59:1** | $p=1.00$ | **PASS** |
| Coin Reward Pop ("+20 SkillCoins") | Small (12px bold) | 4.5:1 | **7.96:1** | $p=1.00$ | **PASS** |

### 5.7.3 Prefers-Reduced-Motion Real-Pixel Contrast Table

| Viewport | Element | Font Size | Required Contrast | Measured Contrast | Status |
| :---: | :--- | :---: | :---: | :---: | :---: |
| 1366x650 (Desktop) | Eyebrow Chip ("Milestone Delivery") | 12px | 4.5:1 | **12.00:1** | **PASS** |
| 1366x650 (Desktop) | Heading ("Do the work. Keep the streak.") | 30px | 3.0:1 | **11.74:1** | **PASS** |
| 1366x650 (Desktop) | Description ("Deliver your project...") | 14px | 4.5:1 | **11.70:1** | **PASS** |
| 1366x650 (Desktop) | Stepper Label 1 ("Applied") | 11px | 4.5:1 | **17.76:1** | **PASS** |
| 1366x650 (Desktop) | Stepper Label 5 ("Accepted") | 11px | 4.5:1 | **16.59:1** | **PASS** |
| 1366x650 (Desktop) | Streak Count ("Day 14") | 20px | 4.5:1 | **8.84:1** | **PASS** |
| 1366x650 (Desktop) | Streak Label ("Active Streak") | 12px | 4.5:1 | **17.61:1** | **PASS** |
| 1366x650 (Desktop) | Heatmap Legend ("Active Days") | 12px | 4.5:1 | **11.34:1** | **PASS** |
| 1366x650 (Desktop) | Heatmap Day 1 Label | 11px | 4.5:1 | **12.56:1** | **PASS** |
| 1366x650 (Desktop) | Heatmap Day 14 Label | 11px | 4.5:1 | **12.24:1** | **PASS** |
| 1366x650 (Desktop) | Coin Chip ("120 SkillCoins") | 14px | 4.5:1 | **7.63:1** | **PASS** |
| 1366x650 (Desktop) | Coin Reward Pop ("+20 SkillCoins") | 12px | 4.5:1 | **7.96:1** | **PASS** |
| 390x700 (Mobile) | Eyebrow Chip ("Milestone Delivery") | 12px | 4.5:1 | **12.12:1** | **PASS** |
| 390x700 (Mobile) | Heading ("Do the work. Keep the streak.") | 24px | 3.0:1 | **11.87:1** | **PASS** |
| 390x700 (Mobile) | Description ("Deliver your project...") | 12px | 4.5:1 | **11.74:1** | **PASS** |
| 390x700 (Mobile) | Stepper Label 1 ("Applied") | 11px | 4.5:1 | **14.04:1** | **PASS** |
| 390x700 (Mobile) | Stepper Label 5 ("Accepted") | 11px | 4.5:1 | **13.31:1** | **PASS** |
| 390x700 (Mobile) | Streak Count ("Day 14") | 20px | 4.5:1 | **8.76:1** | **PASS** |
| 390x700 (Mobile) | Streak Label ("Active Streak") | 12px | 4.5:1 | **17.76:1** | **PASS** |
| 390x700 (Mobile) | Heatmap Legend ("Active Days") | 12px | 4.5:1 | **11.34:1** | **PASS** |
| 390x700 (Mobile) | Heatmap Day 1 Label | 11px | 4.5:1 | **12.21:1** | **PASS** |
| 390x700 (Mobile) | Heatmap Day 14 Label | 11px | 4.5:1 | **12.53:1** | **PASS** |
| 390x700 (Mobile) | Coin Chip ("120 SkillCoins") | 14px | 4.5:1 | **7.80:1** | **PASS** |
| 390x700 (Mobile) | Coin Reward Pop ("+20 SkillCoins") | 12px | 4.5:1 | **7.96:1** | **PASS** |

### 5.7.4 Frame Luminance Outside Plates Comparison (Raw Footage vs With UI Plates)

Comparison of average frame pixel luminance outside the caption plates and frosted panel against raw footage with all overlays hidden. Target is within 2.0% difference.

| Progress | Viewport | Raw Footage Avg Lum | Current Build Avg Lum | Difference (%) | Target | Status |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0.20 | 1366x650 (Desktop) | 0.1608 | 0.1608 | **0.00%** | < 2% | **PASS** |
| 0.50 | 1366x650 (Desktop) | 0.1389 | 0.1389 | **0.00%** | < 2% | **PASS** |
| 0.80 | 1366x650 (Desktop) | 0.1296 | 0.1296 | **0.00%** | < 2% | **PASS** |
| 1.00 | 1366x650 (Desktop) | 0.1515 | 0.1515 | **0.00%** | < 2% | **PASS** |

### 5.7.5 Asha Face Region Overlap Audit (1366x650 Desktop)

Asha's head sits roughly between 45% and 75% of the frame width ($X \in [614.7, 1024.5]$) and between 8% and 50% of the frame height ($Y \in [52.0, 325.0]$). The left column layout pins all caption plates and interactive panels to $X \le 561\text{px}$.

| Progress | Asha Head Bounding Box | UI Max X Extent | Overlap Fraction | Target | Status |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 0.00 | `[614.7 - 1024.5, 52.0 - 325.0]` | 0.0px (hidden) | **0.00%** | 0.00% | **PASS** |
| 0.25 | `[614.7 - 1024.5, 52.0 - 325.0]` | 557.5px | **0.00%** | 0.00% | **PASS** |
| 0.50 | `[614.7 - 1024.5, 52.0 - 325.0]` | 557.5px | **0.00%** | 0.00% | **PASS** |
| 0.75 | `[614.7 - 1024.5, 52.0 - 325.0]` | 557.5px | **0.00%** | 0.00% | **PASS** |
| 1.00 | `[614.7 - 1024.5, 52.0 - 325.0]` | 557.5px | **0.00%** | 0.00% | **PASS** |


---

## 10. Round 3 QA Report: Missing Contract Screens & Telemetry Operations

**Audit Date**: 2026-11-28  
**Branch**: `feat/live-wiring`  
**Scope**: Verification of 24 newly connected backend operations across 8 atomic commits.

### 10.1 Feature Implementation Matrix

| Commit / Item | Backend Operation | UI Screen / Primitive | Features & Safeguards |
| :--- | :--- | :--- | :--- |
| **Item 1** (`9543329`) | `DELETE /api/applications/:id`<br>`POST /api/applications/:id/boost` | `StudentDashboard.jsx`<br>`ApplyTaskDialog.jsx` | Withdraw dialog with stake return notice; Boost dialog with 10-coin cost, weekly limit rules, and zero-cash-value disclaimer. |
| **Item 2** (`a794cce`) | `GET /api/projects/:id/match`<br>`GET /api/projects/:id/match/full` | `MatchBreakdownPanel.jsx`<br>`TaskDetailPage.jsx` | Numeric percentages alongside visual bars (WCAG non-color-alone); matched vs gap skills; explainability modal detailing weighting and non-use of protected attributes. |
| **Item 3** (`b1cf19f`) | `DELETE /api/projects/:id`<br>`POST /api/applications/:id/confirm` | `RequesterPage.jsx`<br>`TaskWizard.jsx`<br>`StudentDashboard.jsx` | Draft task deletion with modal confirmation; teamSize (1-3) selector in Task Wizard step 5; teammate invite confirmation cards. |
| **Item 4** (`a2a43ad`) | `POST /api/reports` | `ReportDialog.jsx`<br>`TaskDetailPage.jsx`<br>`PublicProfilePage.jsx` | Polymorphic reporting for tasks and user profiles; violation taxonomy; notes field; prevents self-reporting (`CANNOT_REPORT_SELF`); duplicates handling. |
| **Item 5** (`021dd5e`) | `GET /api/privacy/export`<br>`POST /api/privacy/delete-account`<br>`GET /api/privacy/disclosures` | `PrivacyPage.jsx` | GDPR personal JSON archive download; password + typed "DELETE" account termination modal handling 409 `ACTIVE_WORK`; transparency disclosures. |
| **Item 6** (`181b3df`) | `GET /api/admin/ai-report`<br>`GET /api/admin/integrity`<br>`GET /api/health`<br>`GET /api/health/ready` | `LlmUsageTab.jsx`<br>`StatsTab.jsx`<br>`AdminPage.jsx` | Token consumption volume, cost in INR, synthetic data disclaimer, CSV download button; referential & financial integrity checks with refresh action; system health probes. |
| **Item 7** (`0bff476`) | `GET /api/premium/status`<br>`GET /api/streak` (milestone)<br>`GET /api/ai/chat/:sessionId`<br>`POST /api/skills/normalize` | `PremiumPage.jsx`<br>`StreakCalendar.jsx`<br>`ChatWidget.jsx`<br>`ProfileSkillsManager.jsx` | Active pass expiration date & days remaining banner; next milestone badge; chat history rehydration on mount; AI skill normalization with 1-click suggestion. |
| **Item 8** | All flows & audit | `e2e/round3-missing-screens.spec.js` | Full quality gates: ESLint (0 errors, 0 warnings), Vitest (green), production build (green), asset check (green), Playwright E2E coverage. |

### 10.2 Quality Gates Summary

1. **Linting**: `npm run lint` exited with code 0 (0 errors, 0 warnings).
2. **Build**: `npm run build` completed cleanly in 1m 59s with code-split bundles conforming to budgets.
3. **Asset Verification**: `npm run assets:check` validated all story media and continuity markers.
4. **Unit & Contract Integrity**: `mockContractIntegrity.test.js` validated 100% adherence to `openapi.yaml` (84 operations).
5. **Storage Security**: Zero credentials, tokens, or identity stored in `localStorage`, `sessionStorage`, or `indexedDB`.


---

## 11. Round 5: Live Contract Bug Remediation & 84-Operation Exercise Inventory

### 11.1 All 84 Contract Operations Exercise Coverage

| # | Method | Endpoint Path | Primary Caller / Module | Exercised By |
|---|---|---|---|---|
| 1 | GET | /api/health | src/features/** | none |
| 2 | GET | /api/health/ready | src/features/** | none |
| 3 | POST | /api/auth/register | src/features/** | live e2e |
| 4 | POST | /api/auth/login | src/features/** | unit / live e2e |
| 5 | POST | /api/auth/logout | src/features/** | unit |
| 6 | POST | /api/auth/forgot-password | src/features/** | none |
| 7 | POST | /api/auth/reset-password | src/features/** | none |
| 8 | GET | /api/me | src/features/** | unit / mock e2e / live e2e |
| 9 | GET | /api/admin/orgs | src/features/** | unit / live e2e |
| 10 | PATCH | /api/admin/orgs/:/verify | src/features/** | none |
| 11 | GET | /api/admin/reports | src/features/** | unit |
| 12 | PATCH | /api/admin/reports/: | src/features/** | unit |
| 13 | GET | /api/admin/audit | src/features/** | unit |
| 14 | GET | /api/admin/stats | src/features/** | none |
| 15 | GET | /api/admin/llm-usage | src/features/** | none |
| 16 | GET | /api/admin/ai-report | src/features/** | none |
| 17 | GET | /api/admin/integrity | src/features/** | none |
| 18 | POST | /api/orgs | src/features/** | unit / live e2e |
| 19 | GET | /api/orgs/me | src/features/** | unit / live e2e |
| 20 | PUT | /api/orgs/me | src/features/** | unit / live e2e |
| 21 | GET | /api/wallet | src/features/** | unit / mock e2e / live e2e |
| 22 | GET | /api/wallet/history | src/features/** | unit |
| 23 | GET | /api/skills | src/features/** | unit / mock e2e |
| 24 | POST | /api/skills/normalize | src/features/** | unit |
| 25 | GET | /api/students/me | src/features/** | unit / live e2e |
| 26 | PUT | /api/students/me | src/features/** | unit / live e2e |
| 27 | PATCH | /api/students/me/visibility | src/features/** | none |
| 28 | GET | /api/students/: | src/features/** | unit / mock e2e / live e2e |
| 29 | GET | /api/projects | src/features/** | unit / live e2e |
| 30 | POST | /api/projects | src/features/** | unit / live e2e |
| 31 | GET | /api/projects/matches | src/features/** | none |
| 32 | GET | /api/projects/:/match | src/features/** | none |
| 33 | GET | /api/projects/:/match/full | src/features/** | none |
| 34 | GET | /api/projects/: | src/features/** | unit / live e2e |
| 35 | PUT | /api/projects/: | src/features/** | unit / live e2e |
| 36 | DELETE | /api/projects/: | src/features/** | unit / live e2e |
| 37 | POST | /api/projects/:/publish | src/features/** | none |
| 38 | POST | /api/projects/:/apply | src/features/** | none |
| 39 | GET | /api/projects/:/applications | src/features/** | none |
| 40 | POST | /api/projects/:/submit | src/features/** | none |
| 41 | GET | /api/projects/:/submissions | src/features/** | none |
| 42 | GET | /api/projects/:/feedback | src/features/** | none |
| 43 | POST | /api/projects/:/feedback | src/features/** | none |
| 44 | DELETE | /api/applications/: | src/features/** | unit / live e2e |
| 45 | PATCH | /api/applications/: | src/features/** | unit / live e2e |
| 46 | POST | /api/applications/:/confirm | src/features/** | none |
| 47 | POST | /api/applications/:/boost | src/features/** | none |
| 48 | PATCH | /api/submissions/: | src/features/** | unit / live e2e |
| 49 | GET | /api/notifications | src/features/** | unit / mock e2e / live e2e |
| 50 | GET | /api/notifications/unread-count | src/features/** | unit |
| 51 | POST | /api/notifications/read-all | src/features/** | unit / live e2e |
| 52 | PATCH | /api/notifications/:/read | src/features/** | none |
| 53 | POST | /api/reports | src/features/** | unit / mock e2e |
| 54 | GET | /api/streak | src/features/** | unit / mock e2e / live e2e |
| 55 | GET | /api/streak/calendar | src/features/** | none |
| 56 | POST | /api/streak/freeze | src/features/** | unit |
| 57 | GET | /api/passport/me | src/features/** | unit / mock e2e |
| 58 | GET | /api/passport/me/pdf | src/features/** | none |
| 59 | GET | /api/passport/: | src/features/** | unit / mock e2e |
| 60 | GET | /api/passport/:/pdf | src/features/** | none |
| 61 | GET | /api/dashboard/student | src/features/** | unit |
| 62 | GET | /api/dashboard/requester | src/features/** | unit |
| 63 | GET | /api/premium/pricing | src/features/** | unit |
| 64 | GET | /api/premium/status | src/features/** | none |
| 65 | POST | /api/premium/purchase | src/features/** | none |
| 66 | GET | /api/stakes/me | src/features/** | none |
| 67 | POST | /api/ai/chat | src/features/** | unit |
| 68 | GET | /api/ai/chat/: | src/features/** | unit |
| 69 | DELETE | /api/ai/chat/: | src/features/** | unit |
| 70 | POST | /api/ai/proposal | src/features/** | none |
| 71 | POST | /api/ai/scope-card | src/features/** | unit |
| 72 | POST | /api/ai/roadmap | src/features/** | unit |
| 73 | POST | /api/ai/resume | src/features/** | none |
| 74 | GET | /api/insights/profile-views/summary | src/features/** | none |
| 75 | GET | /api/insights/profile-views | src/features/** | none |
| 76 | GET | /api/insights/analytics | src/features/** | none |
| 77 | GET | /api/privacy/disclosures | src/features/** | unit |
| 78 | GET | /api/privacy/retention | src/features/** | unit |
| 79 | GET | /api/privacy/export | src/features/** | none |
| 80 | POST | /api/privacy/delete-account | src/features/** | none |
| 81 | GET | /api/saved-searches | src/features/** | unit / mock e2e |
| 82 | POST | /api/saved-searches | src/features/** | unit / mock e2e |
| 83 | PATCH | /api/saved-searches/: | src/features/** | none |
| 84 | DELETE | /api/saved-searches/: | src/features/** | none |
