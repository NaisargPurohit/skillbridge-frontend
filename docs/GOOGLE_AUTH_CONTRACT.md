# Google Sign-In Contract (`POST /api/auth/google`)

**Status**: Frontend ready, backend pending.

This document defines the API contract between the SkillBridge React frontend (Google Identity Services `renderButton` / ID token flow) and the SkillBridge backend.

---

## 1. Endpoint

`POST /api/auth/google`

- **Transport**: HTTPS (or `http://localhost:5001/api` in local dev; `/api` same-origin rewrite on Vercel in production).
- **Credentials**: `credentials: 'include'` (sets the same `httpOnly`, `SameSite` session cookie as `POST /api/auth/login` and `POST /api/auth/register`).
- **No client secret**: Only `VITE_GOOGLE_CLIENT_ID` (public Web Client ID) is used in the frontend. The backend verifies the Google ID token (`credential`) using Google's public keys / `google-auth-library` with `audience: GOOGLE_CLIENT_ID`.

---

## 2. Request Body

```json
{
  "credential": "<Google ID token JWT string>",
  "role": "student | requester (optional on first call; required when completing NEEDS_PROFILE)",
  "college": "string (optional on first call; required when completing NEEDS_PROFILE, max 200 chars)"
}
```

### Role Rule
- `role` is strictly restricted to `"student"` or `"requester"`.
- `"moderator"` (displayed as `"Admin"` in the UI) **MUST NEVER** be assignable via `/api/auth/google`. If `"moderator"` or any unknown role is supplied, return `422 VALIDATION_ERROR`.

---

## 3. Responses

### 3.1 Existing Account (or New Account with `role` & `college` provided) — `200 OK`

Sets the `httpOnly` session cookie and returns the same envelope as `/api/auth/login`:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_...",
      "name": "Maya Lin",
      "email": "maya@campus.edu",
      "role": "student",
      "college": "BMS College of Engineering",
      "coinBalance": 100,
      "isPremium": false
    }
  }
}
```

For newly created student accounts, award the standard `100` welcome SkillCoins (same as `/api/auth/register`).

### 3.2 New Account Missing Profile Fields — `409 Conflict` or `422 Unprocessable Entity`

When the verified Google email does not match an existing account and `role` or `college` is missing:

```json
{
  "success": false,
  "error": {
    "code": "NEEDS_PROFILE",
    "message": "Please choose your role and college to finish setting up your account."
  }
}
```

The frontend keeps the verified `credential` in memory only, renders a **"Finish your profile"** step (role chooser: Student / Campus Org & Requester, plus College input), and resubmits `POST /api/auth/google` with `{ credential, role, college }`.

### 3.3 Error Codes

| HTTP Status | `error.code` | Meaning |
| :---: | :--- | :--- |
| `400` / `401` | `INVALID_GOOGLE_TOKEN` | Missing, expired, malformed, or wrong-audience Google ID token. |
| `403` | `EMAIL_NOT_VERIFIED` | Google token payload has `email_verified !== true`. |
| `403` | `ACCOUNT_SUSPENDED` | Existing account is suspended/banned. |
| `409` / `422` | `NEEDS_PROFILE` | New user must supply `role` (`student`\|`requester`) and `college`. |
| `422` | `VALIDATION_ERROR` | Invalid `role` or `college` length/format. |
| `429` | `RATE_LIMITED` | Too many auth attempts. |

---

## 4. Account Linking & Password Rules

- **Google-created accounts have no password**: Store `passwordHash: null` (or unset) and `authProvider: 'google'` (or `providers: ['google']`).
  - If a Google-only user attempts password login on `/login`, return `401 INVALID_CREDENTIALS` (or a neutral hint to sign in with Google, without leaking account existence on arbitrary emails).
  - On `/forgot-password`, either send no reset link or send an informational email explaining the account uses Google Sign-In.
- **Same email registered previously by password**: Link by verified email **only** when Google's token has `email_verified === true`. Do not auto-link unverified emails. Once linked, the existing user can sign in with either their password or Google, and keeps their existing `role`, `coinBalance`, tasks, and Impact Passport.

---

## 5. CORS & Vercel `/api` Rewrite

- In production, the frontend calls `/api/auth/google` on the same origin (Vercel `vercel.json` rewrites `/api/*` to the backend), so `httpOnly` cookies are first-party.
- In local dev (`http://localhost:5173` -> `http://localhost:5001/api`), ensure `CORS_ORIGIN` includes `http://localhost:5173` and `credentials: true` is enabled.

---

## 6. Google Cloud Setup Steps (for Owner)

1. Open [Google Cloud Console](https://console.cloud.google.com/) and select or create the SkillBridge project.
2. Go to **APIs & Services > OAuth consent screen**:
   - Choose **External** (or Internal if restricted to a single Google Workspace domain).
   - Fill App name (`SkillBridge`), User support email, and Developer contact email.
   - Scopes: `openid`, `email`, `profile` (default for GSI ID token).
3. Go to **APIs & Services > Credentials > Create Credentials > OAuth client ID**:
   - Application type: **Web application**.
   - **Authorised JavaScript origins**:
     - `http://localhost:5173` (and `http://localhost:3000` if using Vite dev on 3000)
     - Your Vercel production URL (e.g. `https://skillbridge-frontend.vercel.app`)
   - **Authorised redirect URIs**: *None required* for the Google Identity Services (`gsi/client`) `renderButton` credential callback flow.
4. Copy the generated **Client ID** (never a Client Secret) into:
   - Frontend `.env` / Vercel env: `VITE_GOOGLE_CLIENT_ID=<your-client-id>`
   - Backend `.env`: `GOOGLE_CLIENT_ID=<your-client-id>`
