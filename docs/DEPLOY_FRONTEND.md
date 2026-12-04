# Frontend Deployment Guide (Vercel)

This document covers deploying `skillbridge-frontend` to Vercel with same-origin `/api/*` proxying to the Render backend (`https://skillbridge-api-eueu.onrender.com`).

## 1. Vercel Project & Environment Variables

`vercel.json` configures:

- **Framework:** `vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Rewrites:**
  1. `/api/:path*` -> `https://skillbridge-api-eueu.onrender.com/api/:path*`
  2. `/((?!api/).*)` -> `/index.html` (SPA fallback)
- **Headers:** immutable long-cache for `/assets/*` and `no-cache` for `/index.html`.

Set the following environment variables in **Vercel Project Settings -> Environment Variables**:

| Variable | Value | Required | Notes |
| --- | --- | --- | --- |
| `VITE_USE_MOCKS` | `false` | Yes | Disables Mock Service Worker (MSW). |
| `VITE_DEMO_MODE` | *(unset)* | No | Leave unset so production hits the real `/api/*` backend rather than MSW demo mode. |
| `VITE_API_URL` | *(unset)* | No | Leave unset (or empty) so the client uses relative `/api/...` paths on the same origin. |
| `VITE_GOOGLE_CLIENT_ID` | `<your-google-client-id>` | Optional | Required only if Google Sign-In is enabled. |

## 2. Render Backend Settings (Update After Vercel URL Exists)

Once Vercel assigns the production URL, update the backend service environment variables on **Render**:

- `CLIENT_ORIGIN`: Set to the exact `https` Vercel URL **with no trailing slash** (for example: `https://skillbridge-frontend.vercel.app`).
- `TRUST_PROXY`: Set to `1` (trusts the first reverse proxy hop on Render so `secure` session cookies, `req.ip`, and rate limiting work properly over HTTPS).

## 3. Post-Deploy Smoke Checklist

Run through these checks against the live Vercel URL:

- [ ] **Register:** Create a new user account and confirm registration succeeds without CORS or network errors.
- [ ] **Login:** Sign in with the registered account and verify session persistence across a page reload.
- [ ] **Wallet:** Confirm the wallet displays `100 SC` initial balance.
- [ ] **Create Task:** Create a new task and verify it persists and appears in the task list.
- [ ] **Logout:** Sign out and confirm the authenticated session is cleared.
- [ ] **Deep-link Refresh:** Navigate directly to or refresh a deep link such as `/tasks` (as well as `/login`, `/faq`, `/premium`) and confirm it renders the app without a `404`.
