# SkillBridge Pre-Demo Review Checklist

Run through this one-page checklist 15 minutes before presenting to faculty or evaluators.

---

## 1. Environment & Setup

- [ ] **Dependencies**: Run `npm install` to ensure all packages match `package-lock.json`.
- [ ] **Environment File**:
  - For local mock development: verify `.env` contains `VITE_USE_MOCKS=true`.
  - For standalone preview: verify `VITE_DEMO_MODE=true` in build environment.
- [ ] **Local Server**:
  - Run `npm run dev` &rarr; verify local server starts cleanly at `http://localhost:5173`.
  - Check browser console: confirm message `[SkillBridge Mock] Mock Service Worker (MSW) active.` appears.

---

## 2. Production Build Health Check

- [ ] **Linter**: Run `npm run lint` &rarr; verify `0 warnings, 0 errors`.
- [ ] **Build Validation**: Run `npm run build` &rarr; verify production compilation succeeds without errors.
- [ ] **Local Preview**: Run `npm run preview` &rarr; confirm application loads cleanly at `http://localhost:4173`.

---

## 3. Demo Sign-In Accounts

Verify all three test credentials on `/login`:

- [ ] **Student Account**:
  - Email: `student@skillbridge.edu` / Password: `Password123!` (Pragati Patel).
  - Verify: Redirects to `/dashboard`; wallet shows 100+ SkillCoins.
- [ ] **Requester Account**:
  - Email: `requester@skillbridge.edu` / Password: `Password123!` (Campus Partner).
  - Verify: Redirects to `/requester`; organization badge shows "Verified Campus Partner".
- [ ] **Admin Account**:
  - Email: `admin@skillbridge.edu` / Password: `Password123!` (Campus Moderator).
  - Verify: Accesses `/admin` with full moderation tabs.

---

## 4. Key Browser Tabs to Stage Before Presentation

Pre-open these URLs in clean browser tabs:

1. **Tab 1 — Landing Page**: `http://localhost:5173/` (Demonstrate 10-scene scroll story).
2. **Tab 2 — Login**: `http://localhost:5173/login` (Show quick sign-in demo accounts).
3. **Tab 3 — Student Dashboard**: `http://localhost:5173/dashboard` (Pragati's active tasks and wallet).
4. **Tab 4 — Task Discovery**: `http://localhost:5173/tasks` (Match rings, filters, Scope Clarity Cards).
5. **Tab 5 — Student Work Workspace**: `http://localhost:5173/work/proj_01` (Workflow stepper and deliverables).
6. **Tab 6 — Impact Passport**: `http://localhost:5173/passport/me` (Verified credentials, SDG badges, PDF download).
7. **Tab 7 — Premium Center**: `http://localhost:5173/premium` (Earned tier pricing: 60/150 coins, zero cash value).
8. **Tab 8 — Requester Hub**: `http://localhost:5173/requester` (5-step wizard and review queue).
9. **Tab 9 — Admin Console**: `http://localhost:5173/admin` (Governance, moderation, telemetry).

---

## 5. Mobile & Viewport Verification

Open DevTools Device Emulation (`Ctrl + Shift + M` / `Cmd + Option + M`):

- [ ] **Phone Dimensions**: Select iPhone 12/14/15 (`390 x 844 px`).
- [ ] **Progress Rail Clearance**: Verify that landing scenes have `56px` (`pr-14`) safe padding and no text or buttons sit under the right progress rail.
- [ ] **Mobile Navigation**: Test burger menu and mobile drawer navigation.
- [ ] **Touch Targets**: Confirm buttons, links, and form fields are >= `44 x 44 px`.

---

## 6. Accessibility & Reduced Motion Verification

- [ ] **Reduced Motion**:
  - In DevTools &rarr; Rendering &rarr; check **Emulate CSS media feature prefers-reduced-motion: reduce**.
  - Navigate to `/` &rarr; verify Lenis smooth scrolling disables, scenes render as static unpinned sections, and all final copy is immediately visible.
- [ ] **Keyboard Navigation**:
  - Press `Tab` on `/` &rarr; verify "Skip to main content" link appears.
  - Tab through `/tasks` and `/login` &rarr; confirm high-contrast visible focus rings on all inputs and buttons.
- [ ] **Contrast & Zoom**:
  - Zoom browser to `200%` &rarr; verify layout reflows without overlapping text or horizontal clipping.

---

## 7. Policy & Copy Safeguards

- [ ] **No-Cash-Value Rule**: Confirm nothing on landing, wallet, or premium pages implies SkillCoins can be bought or redeemed for money.
- [ ] **Economy Numbers**:
  - Welcome grant: **100 coins**
  - Accepted task reward: **+20 coins**
  - High rating bonus (4+ stars): **+5 coins**
  - Paid-task commitment stake: **30 coins** (returned in full if not selected)
  - Premium membership: **60 coins** (7 days) / **150 coins** (30 days)
- [ ] **Estimated Hours**: Confirm task hours are explicitly labeled as estimates from task cards.

