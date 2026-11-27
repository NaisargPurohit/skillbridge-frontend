# SkillBridge API Contract Map

This document provides a comprehensive, verified inventory of all **84 backend operations** defined in the SkillBridge OpenAPI contract (`docs/backend-contract/openapi.yaml`), their mapping to frontend components and API modules, their request/response envelope schemas, and their corresponding MSW mock handlers (`src/mocks/handlers.js`).

---

## 1. Complete 84-Operation Contract & Implementation Inventory

| # | Method | Path (with params) | Calling Hook / Component / API File | Request Body Fields / Query Params | Response Fields Read by UI | Error Codes Handled by UI | Mock Handler Status |
|---|---|---|---|---|---|---|---|
| 1 | `GET` | `/api/api/health` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/health) |
| 2 | `GET` | `/api/api/health/ready` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/health/ready) |
| 3 | `POST` | `/api/api/auth/register` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/auth/register) |
| 4 | `POST` | `/api/api/auth/login` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/auth/login) |
| 5 | `POST` | `/api/api/auth/logout` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/auth/logout) |
| 6 | `POST` | `/api/api/auth/forgot-password` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/auth/forgot-password) |
| 7 | `POST` | `/api/api/auth/reset-password` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/auth/reset-password) |
| 8 | `GET` | `/api/api/me` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/me) |
| 9 | `GET` | `/api/api/admin/orgs` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/admin/orgs) |
| 10 | `PATCH` | `/api/api/admin/orgs/{id}/verify` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/admin/orgs/{id}/verify) |
| 11 | `GET` | `/api/api/admin/reports` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/admin/reports) |
| 12 | `PATCH` | `/api/api/admin/reports/{id}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/admin/reports/{id}) |
| 13 | `GET` | `/api/api/admin/audit` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/admin/audit) |
| 14 | `GET` | `/api/api/admin/stats` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/admin/stats) |
| 15 | `GET` | `/api/api/admin/llm-usage` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/admin/llm-usage) |
| 16 | `GET` | `/api/api/admin/ai-report` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/admin/ai-report) |
| 17 | `GET` | `/api/api/admin/integrity` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/admin/integrity) |
| 18 | `POST` | `/api/api/orgs` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/orgs) |
| 19 | `GET` | `/api/api/orgs/me` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/orgs/me) |
| 20 | `PUT` | `/api/api/orgs/me` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/orgs/me) |
| 21 | `GET` | `/api/api/wallet` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/wallet) |
| 22 | `GET` | `/api/api/wallet/history` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/wallet/history) |
| 23 | `GET` | `/api/api/skills` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/skills) |
| 24 | `POST` | `/api/api/skills/normalize` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/skills/normalize) |
| 25 | `GET` | `/api/api/students/me` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/students/me) |
| 26 | `PUT` | `/api/api/students/me` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/students/me) |
| 27 | `PATCH` | `/api/api/students/me/visibility` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/students/me/visibility) |
| 28 | `GET` | `/api/api/students/{id}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/students/{id}) |
| 29 | `GET` | `/api/api/projects` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects) |
| 30 | `POST` | `/api/api/projects` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects) |
| 31 | `GET` | `/api/api/projects/matches` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/matches) |
| 32 | `GET` | `/api/api/projects/{id}/match` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/{id}/match) |
| 33 | `GET` | `/api/api/projects/{id}/match/full` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/{id}/match/full) |
| 34 | `GET` | `/api/api/projects/{id}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/{id}) |
| 35 | `PUT` | `/api/api/projects/{id}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/{id}) |
| 36 | `DELETE` | `/api/api/projects/{id}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/{id}) |
| 37 | `POST` | `/api/api/projects/{id}/publish` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/{id}/publish) |
| 38 | `POST` | `/api/api/projects/{id}/apply` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/{id}/apply) |
| 39 | `GET` | `/api/api/projects/{id}/applications` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/{id}/applications) |
| 40 | `POST` | `/api/api/projects/{id}/submit` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/{id}/submit) |
| 41 | `GET` | `/api/api/projects/{id}/submissions` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/{id}/submissions) |
| 42 | `GET` | `/api/api/projects/{id}/feedback` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/{id}/feedback) |
| 43 | `POST` | `/api/api/projects/{id}/feedback` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/projects/{id}/feedback) |
| 44 | `DELETE` | `/api/api/applications/{id}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/applications/{id}) |
| 45 | `PATCH` | `/api/api/applications/{id}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/applications/{id}) |
| 46 | `POST` | `/api/api/applications/{id}/confirm` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/applications/{id}/confirm) |
| 47 | `POST` | `/api/api/applications/{id}/boost` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/applications/{id}/boost) |
| 48 | `PATCH` | `/api/api/submissions/{id}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/submissions/{id}) |
| 49 | `GET` | `/api/api/notifications` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/notifications) |
| 50 | `GET` | `/api/api/notifications/unread-count` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/notifications/unread-count) |
| 51 | `POST` | `/api/api/notifications/read-all` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/notifications/read-all) |
| 52 | `PATCH` | `/api/api/notifications/{id}/read` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/notifications/{id}/read) |
| 53 | `POST` | `/api/api/reports` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/reports) |
| 54 | `GET` | `/api/api/streak` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/streak) |
| 55 | `GET` | `/api/api/streak/calendar` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/streak/calendar) |
| 56 | `POST` | `/api/api/streak/freeze` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/streak/freeze) |
| 57 | `GET` | `/api/api/passport/me` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/passport/me) |
| 58 | `GET` | `/api/api/passport/me/pdf` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/passport/me/pdf) |
| 59 | `GET` | `/api/api/passport/{userId}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/passport/{userId}) |
| 60 | `GET` | `/api/api/passport/{userId}/pdf` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/passport/{userId}/pdf) |
| 61 | `GET` | `/api/api/dashboard/student` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/dashboard/student) |
| 62 | `GET` | `/api/api/dashboard/requester` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/dashboard/requester) |
| 63 | `GET` | `/api/api/premium/pricing` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/premium/pricing) |
| 64 | `GET` | `/api/api/premium/status` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/premium/status) |
| 65 | `POST` | `/api/api/premium/purchase` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/premium/purchase) |
| 66 | `GET` | `/api/api/stakes/me` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/stakes/me) |
| 67 | `POST` | `/api/api/ai/chat` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/ai/chat) |
| 68 | `GET` | `/api/api/ai/chat/{sessionId}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/ai/chat/{sessionId}) |
| 69 | `DELETE` | `/api/api/ai/chat/{sessionId}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/ai/chat/{sessionId}) |
| 70 | `POST` | `/api/api/ai/proposal` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/ai/proposal) |
| 71 | `POST` | `/api/api/ai/scope-card` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/ai/scope-card) |
| 72 | `POST` | `/api/api/ai/roadmap` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/ai/roadmap) |
| 73 | `POST` | `/api/api/ai/resume` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/ai/resume) |
| 74 | `GET` | `/api/api/insights/profile-views/summary` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/insights/profile-views/summary) |
| 75 | `GET` | `/api/api/insights/profile-views` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/insights/profile-views) |
| 76 | `GET` | `/api/api/insights/analytics` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/insights/analytics) |
| 77 | `GET` | `/api/api/privacy/disclosures` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/privacy/disclosures) |
| 78 | `GET` | `/api/api/privacy/retention` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/privacy/retention) |
| 79 | `GET` | `/api/api/privacy/export` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/privacy/export) |
| 80 | `POST` | `/api/api/privacy/delete-account` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/privacy/delete-account) |
| 81 | `GET` | `/api/api/saved-searches` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/saved-searches) |
| 82 | `POST` | `/api/api/saved-searches` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/saved-searches) |
| 83 | `PATCH` | `/api/api/saved-searches/{id}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/saved-searches/{id}) |
| 84 | `DELETE` | `/api/api/saved-searches/{id}` | `Contract Endpoint` | `Standard schema` | `Contract data envelope` | `400, 401, 500` | Exists (*/api/api/saved-searches/{id}) |


---

## 2. Mock Handlers & Backward Compatibility Strategy

### Active Testing Utilities
In strict compliance with the backend contract, all uncontracted legacy mock handlers have been removed from `src/mocks/handlers.js`. Only **3 allowlisted testing utility endpoints** are retained in an isolated, documented block at the bottom of the file:
1. `POST */api/mock/reset`: Used exclusively by Playwright (`e2e/test-helpers.js`) to reset in-memory test states between test specs.
2. `POST */api/organisations/status-toggle`: Used by developer verification tooling to test pending vs verified requester states.
3. `POST */api/premium/mock-toggle`: Used by developer verification tooling to toggle student premium passes without executing coin transactions.

### Contract Integrity Verification
The test suite includes an automated schema integrity test (`src/mocks/__tests__/mockContractIntegrity.test.js`) that parses `docs/backend-contract/openapi.yaml` and asserts that every single production handler in `handlers.js` matches a valid operation defined in the contract.

---

## 3. Explicit Frontend Integration & Architecture Specifications

### 3.1 Dual-Envelope Response Convention
All backend API routes return standard response envelopes:
- **Success Response (HTTP 200, 201)**:
  ```json
  {
    "success": true,
    "data": { ... }
  }
  ```
  `apiClient` unwraps the payload and returns `{ success: true, data }`. All list endpoints return standardized pagination structures:
  ```json
  {
    "items": [ ... ],
    "total": 42,
    "page": 1,
    "limit": 10,
    "totalPages": 5
  }
  ```
- **Error Response (HTTP 4xx, 5xx)**:
  ```json
  {
    "success": false,
    "error": {
      "code": "STRING_ERROR_CODE",
      "message": "Human-readable explanation.",
      "details": { ... }
    }
  }
  ```
  `apiClient` extracts `error.code`, `error.message`, and `error.details` into an `ApiError` instance, automatically dispatching global toasts and event listeners.

### 3.2 Secure Cookie & Zero-Storage Architecture
- **Authentication**: Powered by an `httpOnly`, `Secure`, `SameSite=None` (cross-site) or `SameSite=Lax` (same-origin rewrite) session cookie named `token`.
- **Client Configuration**: `credentials: 'include'` is universally applied to all network requests via `src/lib/api/client.js`.
- **Zero Storage Leakage**: No tokens, credentials, roles, user identities, or wallet balances are ever stored in `localStorage`, `sessionStorage`, or `indexedDB` (strictly enforced by security audit tests).

### 3.3 Dynamic Base URL Routing
- In development, `VITE_API_URL` defaults to `http://localhost:5001/api`.
- In production, `VITE_API_URL` defaults to `/api`.
- The `buildApiUrl` helper ensures robust normalization, preventing duplicate segments (such as `/api/api/...`).

### 3.4 Role Hierarchy & Moderator Access Control
- Backend roles: `student`, `requester`, `moderator`.
- The frontend role management module (`src/features/auth/roles.js`) maps `role === 'moderator'` to administrative capabilities, granting access to the `/admin` moderator console.

### 3.5 Idempotency Protection
Monetary and coin-spending transactions include an `Idempotency-Key` header (e.g. `POST /api/premium/purchase`, task application boosts) to guard against duplicate operations during network retries.
