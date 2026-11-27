# SkillBridge Frontend Deployment Guide

This guide walks through deploying the SkillBridge frontend on [Vercel](https://vercel.com/) for student projects and evaluators.

---

## 1. Quick Overview & Deployment Modes

SkillBridge supports two production deployment architectures:

| Mode | Use Case | Key Environment Settings | Description |
| :--- | :--- | :--- | :--- |
| **Real Backend Deployment** | Production evaluation with active API server | `VITE_DEMO_MODE=false`<br>`VITE_USE_MOCKS=false`<br>`VITE_API_URL=https://api.yourdomain.com/api` | Full production build. Connects to the Express/Node backend. No mock code or test buttons are executed. |
| **Standalone Faculty Demo** | Faculty presentation or preview without a live backend | `VITE_DEMO_MODE=true`<br>`VITE_USE_MOCKS=false` | Production build bundled with the Mock Service Worker (MSW). Simulates full campus workflow and displays quick sign-in demo accounts on `/login`. |

---

## 2. Step-by-Step Vercel Deployment

Follow these steps to deploy from GitHub to Vercel:

1. **Log in to Vercel**:
   - Go to [vercel.com](https://vercel.com/) and sign in with your GitHub account.

2. **Import Repository**:
   - Click **Add New...** &rarr; **Project**.
   - Select your SkillBridge frontend repository (e.g. `skillbridge-frontend`).

3. **Configure Project Settings**:
   - **Framework Preset**: `Vite` (Vercel automatically detects this).
   - **Root Directory**: `./` (leave default unless inside a monorepo subfolder).
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

4. **Add Environment Variables**:
   - Expand the **Environment Variables** panel in the Vercel dashboard.
   - Enter variables according to the table below (see Section 3).

5. **Deploy**:
   - Click **Deploy**. Vercel will clone, install dependencies, run `npm run build`, and publish your application to an `https://<project-name>.vercel.app` domain.

---

## 3. Environment Variables Reference

Configure these variables in Vercel under **Project Settings &rarr; Environment Variables**:

| Variable | Required | Default | Description | Example |
| :--- | :--- | :--- | :--- | :--- |
| `VITE_API_URL` | Yes (Real Mode) | `/api` | Base URL for the backend API. In production, points to your deployed backend. In development, the backend typically runs on port 5001 (`http://localhost:5001/api`). | `https://api.skillbridge.edu/api` |
| `VITE_USE_MOCKS` | Optional | `false` | Enable Mock Service Worker in local development (`npm run dev`). Set to `false` in production. | `false` |
| `VITE_DEMO_MODE` | Optional | `false` | Set to `true` to enable Mock Service Worker and quick sign-in buttons in a production build for standalone faculty demos. Defaults to `false`. | `true` (Demo) / `false` (Real) |
| `VITE_SITE_NAME` | Optional | `SkillBridge` | Application branding name displayed in headers, titles, and toasts. | `SkillBridge` |
| `VITE_CAPTCHA_PROVIDER` | Optional | `off` | Captcha provider for registration and auth. Options: `off`, `turnstile`, `recaptcha`, `hcaptcha`. | `off` |
| `VITE_CAPTCHA_SITE_KEY` | Optional | - | Public site key provided by your CAPTCHA provider when active. | `0x4AAAAAA...` |
| `VITE_CONTACT_EMAIL` | Optional | `contact@skillbridge.edu` | General contact email displayed on `/contact`. | `contact@bmsce.ac.in` |
| `VITE_ACCESSIBILITY_EMAIL` | Optional | `accessibility@skillbridge.edu` | Accessibility desk contact email displayed on `/accessibility` and `/contact`. | `accessibility@bmsce.ac.in` |
| `VITE_PRIVACY_EMAIL` | Optional | `privacy@skillbridge.edu` | Privacy officer email displayed on `/privacy` and `/contact`. | `privacy@bmsce.ac.in` |
| `VITE_CAMPUS_ADDRESS_LINE1`| Optional | `SkillBridge Campus Desk` | First line of physical campus desk address on `/contact`. | `SkillBridge Campus Desk` |
| `VITE_CAMPUS_ADDRESS_LINE2`| Optional | `BMS College of Engineering` | College name on `/contact`. | `BMS College of Engineering` |
| `VITE_CAMPUS_ADDRESS_LINE3`| Optional | `Bull Temple Road, Basavanagudi` | Street address on `/contact`. | `Bull Temple Road, Basavanagudi` |
| `VITE_CAMPUS_ADDRESS_CITY` | Optional | `Bengaluru, Karnataka 560019` | City, state, postal code on `/contact`. | `Bengaluru, Karnataka 560019` |

---

## 4. Backend Configuration & CORS Notice

When deploying the frontend and backend to separate domains:

> [!IMPORTANT]
> **CORS Origin Match (`CLIENT_ORIGIN`)**:
> The backend `CLIENT_ORIGIN` environment variable must **exactly** match your frontend deployment URL (for example, `https://skillbridge.vercel.app` without a trailing slash). Any mismatch will cause browser pre-flight (`OPTIONS`) requests to fail.

> [!NOTE]
> **Trust Proxy Setting**:
> Because the Express backend runs behind reverse proxies (Render, Railway, Fly.io, AWS ALB, Nginx), `app.set('trust proxy', 1);` must be set in Express so that `req.secure` and `req.ip` are correctly resolved for HTTPS and rate limiters.

### Cookie Security & SameSite Configuration

SkillBridge stores authentication sessions exclusively in a single `httpOnly` cookie named `token`:

- **HTTPS Required**: Browsers reject cross-domain credentials over plain HTTP.
- **Cross-Domain Setup**: If the frontend is at `https://frontend.vercel.app` and backend is at `https://backend.railway.app`, the backend cookie must be issued with:
  ```
  Set-Cookie: token=<jwt>; HttpOnly; Secure; SameSite=None; Path=/
  ```
- **Same-Origin Rewrite Setup**: If routing through Vercel `/api` rewrites, `SameSite=Lax; Secure` can be utilized.
- **Client Configuration**: The frontend API client automatically passes `credentials: 'include'` on all fetch requests.

---

## 5. Single-Page Application (SPA) Routing & Vercel Config

The included `vercel.json` provides:
1. **API Rewrites (Optional for Single Origin)**: Route `/api/:path*` directly to the backend destination to eliminate cross-origin cookies.
2. **SPA Rewrites**: All non-asset routes (such as `/tasks`, `/dashboard`, `/passport/me`) rewrite to `/index.html` so client-side React Router handles navigation on direct page loads and refreshes.
3. **Static Asset Integrity**: Static files (including story media in `/story/*` and `mockServiceWorker.js`) are served directly from the root output directory.
4. **Cache Optimization**: Immutable, long-term caching (`Cache-Control: public, max-age=31536000, immutable`) for hashed bundles and stylesheets in `/assets/*`.

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://your-backend-api.com/api/:path*"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

---

## 6. Service Worker Static Asset Verification

When deploying in **Faculty Demo Mode** (`VITE_DEMO_MODE=true`):
- The Mock Service Worker registration file `public/mockServiceWorker.js` is automatically placed into `dist/mockServiceWorker.js` during `npm run build`.
- It is served at `https://<your-domain>/mockServiceWorker.js` with root scope (`/`).
- On page load, `src/main.jsx` initializes MSW via dynamic import, intercepting `/api/*` endpoints in the browser and simulating full database and role mechanics.

---

## 7. Local Build & Preview Verification

Before pushing to production, verify both real and demo builds locally:

### A. Testing the Real Production Build (Mocks Disabled)
```bash
# 1. Clean and build for real backend
VITE_DEMO_MODE=false npm run build

# 2. Preview the production output
npm run preview
```
- Open `http://localhost:4173/login`.
- Verify that **no** "Quick Sign In" buttons appear.
- Verify that no service worker is registered in browser DevTools &rarr; Application &rarr; Service Workers.

### B. Testing the Faculty Demo Build (Mocks Enabled)
```bash
# 1. Clean and build with demo mode enabled
VITE_DEMO_MODE=true npm run build

# 2. Preview the demo output
npm run preview
```
- Open `http://localhost:4173/login`.
- Verify the **Quick Sign In (Demo Mode)** buttons appear (Student, Requester, Admin).
- Click **Student** &rarr; verify instant sign-in, redirect to `/dashboard`, and active wallet balance.

### C. Go-Live Smoke Checklist (Real Backend)
Before declaring a deployment production-ready with the live backend:
1. **Health & Me Endpoint**: Load the app; observe initial `GET /api/me` returning 401 (guest) or 200 (authenticated) with envelope `{ success: true, data: { ... } }`.
2. **Cookie Credentials**: In browser DevTools &rarr; Network, confirm requests send `credentials: 'include'` and the `token` cookie is present on authenticated calls. Confirm no JWT or identity keys are stored in `localStorage` or `sessionStorage`.
3. **CORS Headers**: Ensure response headers from API include `Access-Control-Allow-Origin: <exact frontend origin>` and `Access-Control-Allow-Credentials: true`.
4. **Login / Register**: Submit credentials; verify 200 response with `user` and `wallet` data, and immediate session transition without full page reload.
5. **Role Transitions**:
   - Verify `student` role lands on `/dashboard`.
   - Verify `requester` role lands on `/requester`.
   - Verify `moderator` role accesses `/admin` console (`canAccessAdmin`).
6. **Task Actions & Stakes**: Verify applying for paid tasks passes `Idempotency-Key` header and respects 30-coin stake rules.
7. **Error Handling**: Test invalid credentials (401), validation errors (422), rate limits (429), or insufficient coins (409) and verify user-friendly toast and field feedback without crashing.
8. **Static Files**: Confirm `/robots.txt` and `/sitemap.xml` resolve cleanly with 200 OK and valid XML/text content.

