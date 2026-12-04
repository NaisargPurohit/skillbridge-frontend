# SkillBridge Frontend

SkillBridge is a campus micro-work platform designed for BMS College of Engineering. Students complete small, fixed-scope tasks for verified campus clubs, labs, and community partners, earn virtual SkillCoins (educational reputation points with zero cash value), and build a verified, portable Impact Passport.

---

## Tech Stack

- **Framework**: React 18 (`18.3.1`), Vite 5, JavaScript (JSX)
- **Routing**: React Router 6 (SPA with lazy loading)
- **Styling**: Tailwind CSS 3, CSS custom property design tokens (`tokens.css`), variable fonts (`@fontsource-variable/fraunces` for headings, `@fontsource-variable/dm-sans` for body)
- **Animation & Smooth Scroll**: GSAP 3 (`@gsap/react`, `ScrollTrigger`, `Flip`), custom accessible text splitter (`splitText.js`), Lenis smooth scrolling with ticker synchronization
- **State & Data Fetching**: TanStack Query 5, centralized API client (`apiClient`), React Hook Form with Zod schemas
- **Data Visualization & Icons**: Recharts (bundle-isolated), Lucide React
- **Mocking**: Mock Service Worker (MSW 2.x) with browser and test server integration
- **Testing**: Vitest 2, React Testing Library, `jest-axe` (WCAG 2.2 AA validation), Playwright
- **Code Quality**: ESLint 9 (`jsx-a11y`, `react`, `react-hooks`), Prettier

---

## Running the Application

### 1. Prerequisites

- **Node.js**: `v18.0.0` or later (tested on Node v20/v22/v24)
- **npm**: `v9.0.0` or later

### 2. Environment Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

### 3. Install Dependencies

```bash
npm install
```

---

### Option A: Running in Mock Mode (Default / Faculty Demo)

To run the full application with the Mock Service Worker (MSW) handling all `/api/*` requests in browser memory:

1. Ensure `.env` has:
   ```env
   VITE_USE_MOCKS=true
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173`.
4. Navigate to `/login` and use the **Quick Sign In** buttons to test any persona:
   - **Student**: `student@skillbridge.edu` / `Password123!` (Pragati Patel)
   - **Requester**: `requester@skillbridge.edu` / `Password123!` (Campus Partner)
   - **Admin**: `admin@skillbridge.edu` / `Password123!` (Campus Moderator)

---

### Option B: Running with the Real Backend

To connect the frontend to the real Express/Node backend:

1. Set `.env` to disable mocks and point to the backend API:
   ```env
   VITE_USE_MOCKS=false
   VITE_API_URL=http://localhost:5001/api
   ```
2. Ensure the backend server is running on port **5001** with `CLIENT_ORIGIN=http://localhost:5173`.
3. Start the frontend:
   ```bash
   npm run dev
   ```
4. Session cookies (`token`) are transferred with `credentials: 'include'`. For production deployments, see [docs/DEPLOY.md](docs/DEPLOY.md).

---

### Option C: Running End-to-End Tests (Playwright)

End-to-end tests run against mock mode (`VITE_USE_MOCKS=true`) across desktop and mobile viewports:

```bash
# Run full E2E test suite in Chromium
npm run test:e2e

# Run with interactive Playwright UI
npm run test:e2e:ui
```

---

## Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Starts Vite development server with Hot Module Replacement (HMR). |
| `npm run build` | `vite build` | Compiles production assets into `dist/`. |
| `npm run preview` | `vite preview` | Serves the production build locally at `http://localhost:4173`. |
| `npm test` | `vitest run` | Runs unit, integration, and accessibility tests via Vitest. |
| `npm run test:e2e` | `playwright test` | Runs Playwright end-to-end tests against mocks in Chromium. |
| `npm run test:e2e:ui` | `playwright test --ui` | Runs Playwright interactive UI test runner. |
| `npm run lint` | `eslint src/ --max-warnings 0` | Lints JavaScript and JSX with strict `jsx-a11y` accessibility rules. |
| `npm run format` | `prettier --write ...` | Formats all code, docs, and JSON files with Prettier. |
| `npm run format:check` | `prettier --check ...` | Verifies code formatting compliance in CI. |
| `npm run assets:process` | `node scripts/processAssets.mjs` | Transcodes creative videos/frames into WebP/WebM story assets. |
| `npm run assets:check` | `node scripts/checkAssets.mjs` | Validates frame continuity, counts, and size budgets in `public/story/`. |

---

## Folder Layout

```text
skillbridge-frontend/
├── docs/
│   ├── FRONTEND_CONTEXT.md  # Core context, brand rules, visual identity, architecture
│   ├── PROGRESS.md          # Prompts tracker (F0 - F28), decisions, and audit records
│   ├── QA_REPORT.md         # Comprehensive QA audit matrix (E2E flows, route crawl, WCAG 2.2 AA)
│   ├── DEPLOY.md            # Step-by-step Vercel guide & CORS/cookie configuration
│   ├── DEMO_SCRIPT.md       # 3-min and 6-min timed faculty walkthrough scripts
│   ├── REVIEW_CHECKLIST.md  # Pre-demo 1-page health and accessibility checklist
│   ├── ASSETS.md            # Teammate guide for story media transcoding and budgets
│   ├── MOCK_SHAPES.md       # API request/response contracts for MSW handlers
│   └── PERFORMANCE.md       # Core Web Vitals, Lighthouse metrics, and bundle audits
├── e2e/                     # Playwright end-to-end test suite (key flows, route crawl, a11y)
├── public/
│   ├── favicon.svg          # SkillBridge bridge emblem favicon
│   ├── mockServiceWorker.js # MSW service worker registration script
│   └── story/               # Story manifest and asset sequences (S0 - S9)
├── scripts/
│   ├── checkAssets.mjs      # Story sequence integrity and budget checker
│   └── processAssets.mjs    # Ffmpeg transcoding pipeline
├── src/
│   ├── app/                 # Root App component and application providers
│   ├── components/
│   │   ├── story/           # 10-scene landing story system and canvas engine
│   │   └── ui/              # 23 accessible UI primitives (Card, Button, Stepper, etc.)
│   ├── config/              # Centralized configuration (economy.js, site.js)
│   ├── content/             # Static content (faq.json)
│   ├── features/            # Domain feature slices
│   │   ├── admin/           # Moderator console, audit log, and analytics
│   │   ├── auth/            # Auth forms, validation, CaptchaField, and roles
│   │   ├── chat/            # Floating accessible AI chatbot widget
│   │   ├── dashboard/       # Student dashboard, streak calendar, notifications
│   │   ├── passport/        # Verified Impact Passport and PDF print engine
│   │   ├── premium/         # Upgrade dialog, PremiumLockOverlay, and features
│   │   ├── profile/         # Student profile editor, skills picker, and privacy
│   │   ├── requester/       # Scope Clarity Card wizard, applicants, and reviews
│   │   ├── tasks/           # Task discovery, URL filtering, ScopeCardPreview
│   │   ├── wallet/          # Navbar coin chip and transaction history
│   │   └── work/            # Student workspace, deliverables, and blind feedback
│   ├── hooks/               # Custom utility hooks
│   ├── lib/
│   │   ├── api/             # Centralized fetch client, error handling, query keys
│   │   ├── assets/          # Sequence preloader, LRU cache, and procedural fallbacks
│   │   ├── gsap/            # GSAP registration, matchMedia motion hook, splitText
│   │   └── scroll/          # Lenis smooth scroll provider and GSAP ticker sync
│   ├── mocks/               # Comprehensive MSW mock handlers and test data
│   ├── pages/               # Thin route views composing feature slices
│   ├── routes/              # Declarative React Router configuration
│   ├── styles/              # Design tokens (`tokens.css`), print (`print.css`), Tailwind
│   ├── test/                # Vitest test setup and global mocks
│   └── main.jsx             # React 18 DOM mount point and MSW initialization
├── vercel.json              # Vercel SPA routing and immutable cache headers
├── vite.config.js           # Vite build config with optimized vendor chunks
└── package.json
```

---

## Documentation Links

- [docs/FRONTEND_CONTEXT.md](docs/FRONTEND_CONTEXT.md): Mandatory rules, brand voice, visual tokens, and API error code conventions.
- [docs/PROGRESS.md](docs/PROGRESS.md): Detailed progress from F0 through F28, architecture decisions, and pre-submission checklist.
- [docs/QA_REPORT.md](docs/QA_REPORT.md): Comprehensive final QA report covering all key user journeys, route crawl, and WCAG AA verification.
- [docs/DEPLOY.md](docs/DEPLOY.md): Step-by-step Vercel deployment guide for real backend and standalone demo modes.
- [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md): Step-by-step presentation script for evaluators.
- [docs/REVIEW_CHECKLIST.md](docs/REVIEW_CHECKLIST.md): One-page pre-flight checklist before faculty review.
- [docs/ASSETS.md](docs/ASSETS.md): Asset transcoding and budget specifications.
- [docs/MOCK_SHAPES.md](docs/MOCK_SHAPES.md): API contract and data shapes.
- [docs/PERFORMANCE.md](docs/PERFORMANCE.md): Core Web Vitals, Lighthouse metrics, and bundle audits.
