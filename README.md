# SkillBridge Frontend

SkillBridge is a campus micro-work platform where students complete small fixed-scope tasks for verified campus and community organisations, earn virtual SkillCoins (no cash value), and build a verified Impact Passport.

## Tech Stack

- **Framework**: React 18, Vite, JavaScript (JSX)
- **Routing**: React Router 6
- **Styling**: Tailwind CSS, CSS Custom Properties, `@fontsource-variable/fraunces` (display), `@fontsource-variable/dm-sans` (body)
- **Motion & Scroll**: GSAP, `@gsap/react` (`useGSAP`), `ScrollTrigger`, `Flip`, accessible text splitter (`splitText`), Lenis smooth scroll
- **State & Data**: TanStack Query, React Hook Form with Zod validation
- **Visualization & Icons**: Recharts, Lucide React
- **Mocking**: Mock Service Worker (MSW)
- **Testing**: Vitest, React Testing Library, `jest-axe`, Playwright
- **Linting & Code Quality**: ESLint (with `jsx-a11y` and `react-hooks`), Prettier

---

## Getting Started

### 1. Prerequisites

- **Node.js**: `v18.0.0` or later (tested on Node v24)
- **npm**: `v9.0.0` or later

### 2. Environment Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Environment variables:

- `VITE_API_URL`: Backend API endpoint (e.g. `http://localhost:3000/api`)
- `VITE_USE_MOCKS`: Enable Mock Service Worker (MSW) in development (`true` or `false`)
- `VITE_SITE_NAME`: Brand site display name (`SkillBridge`)

### 3. Install Dependencies

```bash
npm install
```

> **Note on Mock Service Worker (MSW)**: `public/mockServiceWorker.js` is tracked in git. If the service worker file is ever missing or needs to be re-initialized in a fresh workspace, run:
>
> ```bash
> npx msw init public/ --save
> ```

### 4. Run Development Server

```bash
npm run dev
```

The application will start on `http://localhost:3000`.

---

## Available Scripts

| Script                 | Command                        | Description                                        |
| :--------------------- | :----------------------------- | :------------------------------------------------- |
| `npm run dev`          | `vite`                         | Starts the Vite development server with HMR.       |
| `npm run build`        | `vite build`                   | Compiles production assets into `dist/`.           |
| `npm run preview`      | `vite preview`                 | Serves the production build locally.               |
| `npm test`             | `vitest run`                   | Runs unit and accessibility tests with Vitest.     |
| `npm run test:e2e`     | `playwright test`              | Runs Playwright end-to-end tests against mocks.    |
| `npm run test:e2e:ui`  | `playwright test --ui`         | Runs Playwright interactive UI test runner.        |
| `npm run lint`         | `eslint src/ --max-warnings 0` | Lints JavaScript and JSX with jsx-a11y validation. |
| `npm run format`       | `prettier --write ...`         | Formats source files with Prettier.                |
| `npm run assets:check` | `node scripts/assets-check.js` | Placeholder asset verification script.             |

---

## Project Structure

```text
skillbridge-frontend/
├── assets-raw/             # Raw creative assets (git-ignored)
├── docs/
│   ├── FRONTEND_CONTEXT.md # Core context, brand rules, visual identity, architecture
│   └── PROGRESS.md         # Milestone tracker (F0 - F28), decisions, and gaps
├── e2e/                    # Playwright end-to-end tests
├── public/
│   └── story/              # Story manifests, audio, and image frame sequences
├── scripts/
│   └── assets-check.js     # Asset validation script
├── src/
│   ├── app/                # Root App component and application providers
│   ├── components/
│   │   ├── story/          # Landing-page scene sequence system
│   │   └── ui/             # Reusable accessible UI primitives
│   ├── config/             # Environment and site configuration
│   ├── features/           # Feature slices (auth, tasks, passport, coins)
│   ├── hooks/              # Custom application hooks
│   ├── lib/
│   │   ├── api/            # API client and error handling
│   │   ├── assets/         # Sequence preloader and manifest loaders
│   │   ├── gsap/           # GSAP plugins, ticker, and accessible splitText
│   │   └── scroll/         # Lenis smooth scroll configuration
│   ├── mocks/              # MSW mock handlers
│   ├── pages/              # Thin page views composing feature slices
│   ├── routes/             # React Router route configuration
│   ├── styles/             # Global CSS and token definitions
│   ├── test/               # Test configuration and setup (jest-axe, RTL)
│   └── main.jsx            # React 18 DOM entry point
└── package.json
```

---

## Memory & Context

- Read `docs/FRONTEND_CONTEXT.md` before starting any development task.
- Track prompt milestones and decisions in `docs/PROGRESS.md`.
