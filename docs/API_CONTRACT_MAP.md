# SkillBridge API Contract Map

This document provides a comprehensive inventory of every API call made by the SkillBridge frontend, mapped directly to the backend OpenAPI contract (`docs/backend-contract/openapi.yaml`) and verified against the MSW mock implementation (`src/mocks/handlers.js`).

---

## 1. Complete Frontend API Call Inventory

| Method | Path (with params) | Calling Hook / Component / API File | Request Body Fields / Query Params | Response Fields Read by UI | Error Codes Handled by UI | Mock Handler Status |
|---|---|---|---|---|---|---|
| `GET` | `/api/me` | `src/features/auth/AuthContext.jsx` (`useAuth`) | None | `user` (`id`, `name`, `email`, `role`, `isPremium`, `premiumUntil`, `coins`, `avatarUrl`) | `401 UNAUTHORIZED` (silent redirect/clear session) | Exists (`*/api/me`) |
| `POST` | `/api/auth/login` | `src/features/auth/AuthContext.jsx` (`login`) | `{ email, password }` | `user` (`id`, `name`, `email`, `role`, `isPremium`, `coins`, `avatarUrl`) | `401 INVALID_CREDENTIALS`, `422 VALIDATION_ERROR`, `429 RATE_LIMITED` | Exists (`*/api/auth/login`) |
| `POST` | `/api/auth/register` | `src/features/auth/AuthContext.jsx` (`register`) | `{ name, email, password, role }` | `user` (`id`, `name`, `email`, `role`, `isPremium`, `coins`, `avatarUrl`) | `409 USER_ALREADY_EXISTS`, `422 VALIDATION_ERROR`, `429 RATE_LIMITED` | Exists (`*/api/auth/register`) |
| `POST` | `/api/auth/forgot-password` | `src/features/auth/AuthContext.jsx` (`forgotPassword`) | `{ email }` | `message` | `404 USER_NOT_FOUND`, `422 VALIDATION_ERROR`, `429 RATE_LIMITED` | Exists (`*/api/auth/forgot-password`) |
| `POST` | `/api/auth/reset-password` | `src/features/auth/AuthContext.jsx` (`resetPassword`) | `{ token, password }` | `message` | `400 INVALID_OR_EXPIRED_TOKEN`, `422 VALIDATION_ERROR` | Exists (`*/api/auth/reset-password`) |
| `POST` | `/api/auth/logout` | `src/features/auth/AuthContext.jsx` (`logout`) | `{}` | `message` | `401 UNAUTHORIZED` (clears client state regardless) | Exists (`*/api/auth/logout`) |
| `GET` | `/api/dashboard/student` | `src/features/dashboard/components/StudentDashboard.jsx` | None | `activeProjects`, `completedProjects`, `totalEarnedCoins`, `streak`, `suggestedTasks`, `stats` | `401`, `500` (error state with retry) | Exists (`*/api/dashboard/student`) |
| `GET` | `/api/dashboard/requester` | `src/features/requester/api/requesterApi.js` (`getDashboardData`) | None | `activeTasks`, `draftTasks`, `completedTasks`, `organisation`, `stats` | `401`, `403` (redirect/error state) | Exists (`*/api/dashboard/requester`) |
| `GET` | `/api/orgs/me` | `src/features/requester/api/requesterApi.js` (`getOrganisation`) | None | `organisation` (`id`, `name`, `department`, `category`, `website`, `description`, `advisorName`, `advisorEmail`, `status`, `rejectionReason`) | `401`, `404 ORG_NOT_FOUND` | Exists (`*/api/orgs/me` & legacy `*/api/organisations/me`) |
| `PUT` | `/api/orgs/me` | `src/features/requester/api/requesterApi.js` (`updateOrganisation`) | `{ name, department, category, website, description, advisorName, advisorEmail }` | `organisation` (`id`, `name`, `status`, ...) | `400 VALIDATION_ERROR`, `401`, `403` | Exists (`*/api/orgs/me` & legacy `*/api/organisations/me`) |
| `POST` | `/api/orgs` | `src/features/requester/api/requesterApi.js` (`createOrganisation`) | `{ name, department, category, website, description, advisorName, advisorEmail }` | `organisation` (`id`, `name`, `status`) | `400 VALIDATION_ERROR`, `409 ORG_EXISTS` | Exists (`*/api/orgs` & legacy `*/api/organisations`) |
| `POST` | `/api/organisations/status-toggle` | `src/features/requester/api/requesterApi.js` (`toggleOrganisationStatus`) [DEV/mock only] | `{ status, reason }` | `organisation` | None (Mock only helper) | Exists (`*/api/organisations/status-toggle`) |
| `GET` | `/api/projects` | `src/pages/TasksPage.jsx` (`useQuery`) | Query params: `q`, `category`, `level`, `coins_min`, `coins_max`, `sort`, `page`, `limit` | `projects` / items (`id`, `title`, `description`, `category`, `rewardCoins`, `difficultyLevel`, `durationEstimate`, `skills`, `status`, `organisationName`), `total`, `page`, `totalPages` | `400 VALIDATION_ERROR`, `500` | Exists (`*/api/projects`) |
| `GET` | `/api/projects/matches` | `src/features/tasks/components/SuggestedTasksRow.jsx` | None | `matches` / array of projects | `401`, `500` (soft fallback to empty list) | Exists (`*/api/projects/matches`) |
| `GET` | `/api/projects/:id` | `src/pages/TaskDetailPage.jsx`, `src/pages/WorkPage.jsx`, `requesterApi.getReview` | Route param: `id` | `id`, `title`, `description`, `category`, `rewardCoins`, `difficultyLevel`, `deliverables`, `prerequisites`, `skills`, `organisation`, `status`, `assignedTo` | `404 TASK_NOT_FOUND`, `500` | Exists (`*/api/projects/:id`) |
| `POST` | `/api/projects` | `src/features/requester/api/requesterApi.js` (`saveDraft`, `createAndPublishTask`) | `{ title, description, category, rewardCoins, difficultyLevel, deliverables, prerequisites, skills, status: 'draft' }` | `project` / `task` (`id`, `title`, `status`) | `400 VALIDATION_ERROR`, `401`, `403` | Exists (`*/api/projects`) |
| `PUT` | `/api/projects/:id` | `src/features/requester/api/requesterApi.js` (`saveDraft`, `createAndPublishTask`) | Route param: `id`, Body: partial project fields | `project` / `task` (`id`, `title`, `status`) | `400 VALIDATION_ERROR`, `404 NOT_FOUND` | Exists (`*/api/projects/:id`) |
| `POST` | `/api/projects/:id/publish` | `src/features/requester/api/requesterApi.js` (`createAndPublishTask`) | Route param: `id`, Body: `{}` | `project` / `task` (`id`, `status: 'open'`) | `400 INCOMPLETE_DRAFT`, `403 ORG_NOT_VERIFIED`, `404 NOT_FOUND` | Exists (`*/api/projects/:id/publish`) |
| `POST` | `/api/projects/:id/apply` | `src/features/tasks/components/ApplyTaskDialog.jsx` | Route param: `id`, Body: `{ motivation, estimatedHours, experienceLevel, proposalText, portfolioLinks, boostWithCoins }` | `application` (`id`, `status`, `appliedAt`) | `400 VALIDATION_ERROR`, `401`, `403`, `409 TASK_ALREADY_ASSIGNED`, `409 ALREADY_APPLIED`, `409 INSUFFICIENT_COINS` | Exists (`*/api/projects/:id/apply`) |
| `GET` | `/api/projects/:id/applications` | `src/features/requester/api/requesterApi.js` (`getApplicants`) | Route param: `id` | `applications` / `applicants` array (`id`, `studentId`, `studentName`, `avatarUrl`, `motivation`, `experienceLevel`, `isBoosted`, `status`, `appliedAt`) | `401`, `403 NOT_OWNER`, `404 NOT_FOUND` | Exists (`*/api/projects/:id/applications` & legacy `*/api/projects/:id/applicants`) |
| `PATCH` | `/api/applications/:id` | `src/features/requester/api/requesterApi.js` (`assignApplicant`, `rejectApplicant`) | Route param: `id`, Body: `{ action: 'select' \| 'reject' }` | `application` (`id`, `status`) | `400 INVALID_ACTION`, `404 APPLICATION_NOT_FOUND`, `409 TASK_ALREADY_ASSIGNED` | Exists (`*/api/applications/:id` & legacy `/assign`, `/reject`) |
| `GET` | `/api/projects/:id/submissions` | `src/pages/WorkPage.jsx`, `src/features/requester/api/requesterApi.js` (`getReview`) | Route param: `id` | `submissions` array (`id`, `deliverableUrl`, `notes`, `submittedAt`, `status`, `feedback`) | `401`, `404 NOT_FOUND` | Exists (`*/api/projects/:id/submissions`) |
| `POST` | `/api/projects/:id/submit` | `src/features/work/components/SubmitWorkForm.jsx` | Route param: `id`, Body: `{ deliverableUrl, repoUrl, liveDemoUrl, notes, attachments }` | `submission` (`id`, `status: 'submitted'`, `submittedAt`) | `400 VALIDATION_ERROR`, `403 NOT_ASSIGNED_STUDENT`, `409 ILLEGAL_TRANSITION` | Exists (`*/api/projects/:id/submit`) |
| `PATCH` | `/api/submissions/:id` | `src/features/requester/api/requesterApi.js` (`acceptDeliverable`, `requestRevision`) | Route param: `id`, Body: `{ action: 'accept' \| 'request_revision', comment }` | `submission` (`id`, `status`) | `400 VALIDATION_ERROR`, `404 SUBMISSION_NOT_FOUND`, `409 ILLEGAL_TRANSITION` | Exists (`*/api/submissions/:id` & legacy `/accept`, `/request-revision`) |
| `GET` | `/api/projects/:id/work` | `src/pages/WorkPage.jsx` [Aggregated mock/legacy helper] | Route param: `id` | `task`, `deliverables`, `submissions`, `feedback`, `stake` | `401`, `404` (automatically falls back to split endpoints in live mode) | Exists (`*/api/projects/:id/work`) |
| `GET` | `/api/projects/:id/feedback` | `src/pages/WorkPage.jsx`, `src/features/requester/api/requesterApi.js` (`getReview`) | Route param: `id` | `feedback` (`id`, `rating`, `comment`, `badgeEarned`, `from`) | `404` (returns null safely) | Exists (`*/api/projects/:id/feedback`) |
| `POST` | `/api/projects/:id/feedback` | `src/features/work/components/TwoWayFeedback.jsx`, `requesterApi.submitFeedback` | Route param: `id`, Body: `{ rating, comment, endorseSkills, badgeEarned }` | `feedback` (`id`, `rating`, `comment`, `submittedAt`) | `400 VALIDATION_ERROR`, `403 NOT_PARTICIPANT`, `409 ALREADY_REVIEWED` | Exists (`*/api/projects/:id/feedback`) |
| `GET` | `/api/stakes/me` | `src/pages/WorkPage.jsx` | None | `activeStakes` (`projectId`, `stakedCoins`, `status`, `expiryDate`) | `401`, `500` (fallback to empty list) | Exists (`*/api/stakes/me`) |
| `GET` | `/api/wallet` | `src/pages/WalletPage.jsx`, `src/features/wallet/components/NavbarCoinChip.jsx` | None | `balance`, `heldInEscrow`, `earnedTotal`, `spentTotal`, `currencyName` | `401`, `500` | Exists (`*/api/wallet`) |
| `GET` | `/api/wallet/history` | `src/pages/WalletPage.jsx` | Query params: `page`, `limit` | `transactions` (`id`, `type`, `amount`, `description`, `referenceId`, `createdAt`), `total` | `401`, `500` | Exists (`*/api/wallet/history`) |
| `GET` | `/api/streak` | `src/pages/StreakPage.jsx`, `src/features/streak/components/*` | None | `currentStreak`, `longestStreak`, `lastActiveDate`, `freezeAvailable`, `freezeCount` | `401`, `500` | Exists (`*/api/streak`) |
| `GET` | `/api/streak/calendar` | `src/pages/StreakPage.jsx` | Query param: `month` (e.g. `2026-11`) | `month`, `activityDays` (array of ISO date strings), `freezesUsed` | `401`, `500` | Exists (`*/api/streak/calendar`) |
| `POST` | `/api/streak/freeze` | `src/pages/StreakPage.jsx` | `{}` | `streak` (`currentStreak`, `freezeCount`) | `400 NO_FREEZES_AVAILABLE`, `401`, `409 ALREADY_FROZEN_TODAY` | Exists (`*/api/streak/freeze`) |
| `GET` | `/api/notifications` | `src/pages/NotificationsPage.jsx`, `src/features/notifications/components/NotificationBell.jsx` | Query params: `page`, `limit` | `notifications` (`id`, `type`, `title`, `message`, `read`, `link`, `createdAt`), `total`, `unreadCount` | `401`, `500` | Exists (`*/api/notifications`) |
| `GET` | `/api/notifications/unread-count` | `src/features/notifications/components/NotificationBell.jsx` | None | `unreadCount` | `401` (silent default 0) | Exists (`*/api/notifications/unread-count`) |
| `PATCH` | `/api/notifications/:id/read` | `src/pages/NotificationsPage.jsx`, `src/features/notifications/components/NotificationBell.jsx` | Route param: `id`, Body: `{}` | `id`, `read: true` | `404 NOT_FOUND` | Exists (`*/api/notifications/:id/read`) |
| `POST` | `/api/notifications/read-all` | `src/pages/NotificationsPage.jsx`, `src/features/notifications/components/NotificationBell.jsx` | `{}` | `success: true` | `401` | Exists (`*/api/notifications/read-all` & legacy `mark-all-read`) |
| `GET` | `/api/students/me` | `src/pages/ProfilePage.jsx` | None | `student` (`id`, `name`, `bio`, `avatarUrl`, `skills`, `department`, `university`, `year`, `portfolioLinks`, `visibility`) | `401`, `404` | Exists (`*/api/students/me`) |
| `PUT` | `/api/students/me` | `src/pages/ProfilePage.jsx` | `{ bio, skills, department, university, year, portfolioLinks }` | `student` updated object | `400 VALIDATION_ERROR`, `401` | Exists (`*/api/students/me`) |
| `PATCH` | `/api/students/me/visibility` | `src/pages/ProfilePage.jsx` | `{ hidden: boolean, passportVisible: boolean }` | `visibility` (`hidden`, `passportVisible`) | `400 VALIDATION_ERROR`, `401` | Exists (`*/api/students/me/visibility` & legacy `profile/privacy`) |
| `GET` | `/api/students/:id` | `src/pages/PublicProfilePage.jsx` | Route param: `id` | `student` (`id`, `name`, `bio`, `avatarUrl`, `skills`, `department`, `university`, `visibility`) | `404 PROFILE_NOT_FOUND`, `403 PROFILE_HIDDEN` | Exists (`*/api/students/:id`) |
| `GET` | `/api/skills` | `src/features/profile/components/ProfileSkillsManager.jsx` | None | `skills` array (`id`, `name`, `category`, `demand`) | `500` (fallback to static skill list) | Exists (`*/api/skills`) |
| `GET` | `/api/passport/me` | `src/features/passport/api/passportApi.js` (`getPassport`) | None | `passport` (`userId`, `userName`, `badgeCount`, `verifiedHours`, `sdgDistribution`, `skillsAcquired`, `achievements`, `shareUrl`) | `401`, `404` | Exists (`*/api/passport/:userId`) |
| `GET` | `/api/passport/:userId` | `src/features/passport/api/passportApi.js` (`getPassport`) | Route param: `userId` | `passport` object | `404 PASSPORT_NOT_FOUND`, `403 PRIVATE_PASSPORT` | Exists (`*/api/passport/:userId`) |
| `GET` | `/api/passport/me/pdf` | `src/features/passport/api/passportApi.js` (`downloadPassportPdf`) | None | Binary PDF blob | `401`, `500` | Exists (`*/api/passport/:userId/pdf`) |
| `GET` | `/api/passport/:userId/pdf` | `src/features/passport/api/passportApi.js` (`downloadPassportPdf`) | Route param: `userId` | Binary PDF blob | `404`, `500` | Exists (`*/api/passport/:userId/pdf`) |
| `GET` | `/api/premium/pricing` | `src/features/premium/api/premiumApi.js` (`getPlans`) | None | `plans` array (`id`, `name`, `priceCents`, `billingPeriod`, `features`, `badge`) | `500` | Exists (`*/api/premium/pricing`) |
| `POST` | `/api/premium/purchase` | `src/features/premium/api/premiumApi.js` (`purchasePass`) | Headers: `Idempotency-Key`, Body: `{ plan: '7d' \| '30d' }` | `success: true`, `premiumUntil`, `orderId` | `400 INVALID_PLAN`, `401`, `402 PAYMENT_FAILED` | Exists (`*/api/premium/purchase`) |
| `POST` | `/api/premium/mock-toggle` | `src/features/premium/api/premiumApi.js` [DEV/demo only] | `{ enable: boolean }` | `isPremium`, `premiumUntil` | None (DEV mock only) | Exists (`*/api/premium/mock-toggle`) |
| `GET` | `/api/insights/profile-views/summary` | `src/features/premium/api/premiumApi.js` (`getProfileViewsSummary`) | None | `totalViews`, `weeklyChangePercent`, `uniqueViewersCount`, `topViewerRole` | `401`, `403 PREMIUM_REQUIRED` | Exists (`*/api/insights/profile-views/summary`) |
| `GET` | `/api/insights/profile-views` | `src/features/premium/api/premiumApi.js` (`getProfileViewsList`) | Query params: `page`, `limit` | `views` array (`id`, `viewerName`, `viewerRole`, `viewerOrg`, `timestamp`), `total` | `401`, `403 PREMIUM_REQUIRED` | Exists (`*/api/insights/profile-views` & legacy `profile/views`) |
| `GET` | `/api/insights/analytics` | `src/features/premium/api/premiumApi.js` (`getAnalytics`) | Query param: `months` (e.g. `6`) | `monthlyEarnings`, `tasksCompleted`, `skillGrowth`, `categoryBreakdown`, `percentile` | `401`, `403 PREMIUM_REQUIRED` | Exists (`*/api/insights/analytics` & legacy `analytics`) |
| `POST` | `/api/ai/roadmap` | `src/features/premium/api/premiumApi.js` (`getRoadmap`) | Body: `{ targetRole }` | `role`, `milestones` array (`title`, `description`, `skills`, `recommendedTasks`) | `401`, `403 PREMIUM_REQUIRED`, `429 AI_QUOTA_EXCEEDED` / `AI_QUOTA`, `503 AI_UNAVAILABLE` | Exists (`*/api/ai/roadmap` & legacy `skills/roadmap`) |
| `POST` | `/api/ai/proposal` | `src/features/premium/api/premiumApi.js` (`generateProposal`) | Body: `{ taskId, userSkills, notes }` | `proposalText`, `keyPoints`, `suggestedTimeline` | `401`, `403 PREMIUM_REQUIRED`, `429 AI_QUOTA`, `503 AI_UNAVAILABLE` | Exists (`*/api/ai/proposal` & legacy `proposal-helper`) |
| `POST` | `/api/ai/resume` | `src/features/premium/api/premiumApi.js` (`generateResumeBullets`) | Body: `{ completedProjectIds, targetRole }` | `bullets` array, `summary` | `401`, `403 PREMIUM_REQUIRED`, `429 AI_QUOTA`, `503 AI_UNAVAILABLE` | Exists (`*/api/ai/resume` & legacy `resume-generator`) |
| `GET` | `/api/saved-searches` | `src/features/premium/api/premiumApi.js` (`getSavedSearches`) | None | `searches` array (`id`, `title`, `filters`, `notificationEnabled`, `createdAt`) | `401`, `403 PREMIUM_REQUIRED` | Exists (`*/api/saved-searches` & legacy `tasks/saved-searches`) |
| `POST` | `/api/saved-searches` | `src/features/premium/api/premiumApi.js` (`createSavedSearch`) | `{ title, filters, notificationEnabled }` | `search` (`id`, `title`, `filters`, `notificationEnabled`) | `400 VALIDATION_ERROR`, `401`, `403 PREMIUM_REQUIRED` | Exists (`*/api/saved-searches` & legacy `tasks/saved-searches`) |
| `PATCH` | `/api/saved-searches/:id` | `src/features/premium/api/premiumApi.js` (`updateSavedSearch`) | Route param: `id`, Body: partial search fields | `search` updated object | `400 VALIDATION_ERROR`, `404 NOT_FOUND` | Exists (`*/api/saved-searches/:id`) |
| `DELETE` | `/api/saved-searches/:id` | `src/features/premium/api/premiumApi.js` (`deleteSavedSearch`) | Route param: `id` | `success: true` | `401`, `404 NOT_FOUND` | Exists (`*/api/saved-searches/:id` & legacy `tasks/saved-searches/:id`) |
| `POST` | `/api/ai/scope-card` | `src/features/requester/api/requesterApi.js` (`generateScopeCard`) | `{ prompt, category, difficultyLevel, estimatedBudget }` | `draft` (`title`, `description`, `deliverables`, `prerequisites`, `skills`, `suggestedRewardCoins`) | `401`, `429 AI_QUOTA`, `503 AI_UNAVAILABLE` | Exists (`*/api/ai/scope-card`) |
| `POST` | `/api/ai/chat` | `src/features/chat/api/chatApi.js` (`sendChatMessage`) | `{ message, sessionId, context }` | `reply`, `sessionId`, `suggestedActions` | `401`, `429 AI_QUOTA`, `503 AI_UNAVAILABLE` | Exists (`*/api/ai/chat`) |
| `DELETE` | `/api/ai/chat/:sessionId` | `src/features/chat/api/chatApi.js` (`clearChatSession`) | Route param: `sessionId` | `success: true` | `404` | Exists (`*/api/ai/chat/:sessionId`) |
| `GET` | `/api/privacy/retention` | `src/pages/PrivacyPage.jsx` | None | `retention` (`profileViews`, `chatSessions`, `notifications`, `account`, `audit`) | `500` (falls back to static defaults) | Exists (`*/api/privacy/retention`) |
| `GET` | `/api/admin/orgs` | `src/features/admin/api/adminApi.js` (`getOrganisations`) | Query param: `status` (e.g. `pending`, `verified`, `rejected`, `all`) | `organisations` array (`id`, `name`, `department`, `category`, `advisorEmail`, `status`, `submittedAt`) | `401`, `403 FORBIDDEN` (moderator role required) | Exists (`*/api/admin/orgs` & legacy `*/api/admin/organisations`) |
| `PATCH` | `/api/admin/orgs/:id/verify` | `src/features/admin/api/adminApi.js` (`verifyOrganisation`, `approveOrganisation`, `rejectOrganisation`) | Route param: `id`, Body: `{ decision: 'approve' \| 'reject', reason? }` | `organisation` (`id`, `status`) | `400 VALIDATION_ERROR`, `403 FORBIDDEN`, `404 NOT_FOUND` | Exists (`*/api/admin/orgs/:id/verify` & legacy `approve`/`reject`) |
| `GET` | `/api/admin/reports` | `src/features/admin/api/adminApi.js` (`getReports`) | Query param: `status` | `reports` array (`id`, `targetType`, `targetId`, `reason`, `reportedBy`, `status`, `createdAt`) | `401`, `403 FORBIDDEN` | Exists (`*/api/admin/reports`) |
| `PATCH` | `/api/admin/reports/:id` | `src/features/admin/api/adminApi.js` (`resolveReport`, `actionReport`) | Route param: `id`, Body: `{ action: 'dismiss' \| 'resolve' \| 'escalate', note? }` | `report` (`id`, `status`) | `400 VALIDATION_ERROR`, `403 FORBIDDEN`, `404 NOT_FOUND` | Exists (`*/api/admin/reports/:id` & legacy `action`) |
| `GET` | `/api/admin/audit` | `src/features/admin/api/adminApi.js` (`getAuditLog`) | Query params: `page`, `limit` | `logs` array (`id`, `actorId`, `actorRole`, `action`, `targetId`, `details`, `timestamp`), `total` | `401`, `403 FORBIDDEN` | Exists (`*/api/admin/audit` & legacy `audit-log`) |
| `GET` | `/api/admin/stats` | `src/features/admin/api/adminApi.js` (`getStats`) | None | `stats` (`totalUsers`, `activeProjects`, `totalCoinsInCirculation`, `verificationQueueCount`, `openReportsCount`) | `401`, `403 FORBIDDEN` | Exists (`*/api/admin/stats`) |
| `GET` | `/api/admin/llm-usage` | `src/features/admin/api/adminApi.js` (`getLlmUsage`) | None | `usage` (`totalTokensToday`, `dailyLimitTokens`, `requestsCount`, `estimatedCostCents`, `byEndpoint`) | `401`, `403 FORBIDDEN` | Exists (`*/api/admin/llm-usage`) |

---

## 2. Mock Handlers with No Caller vs API Calls with No Handler

### Mock Handlers with No Direct Caller
The following mock handlers exist in MSW (`src/mocks/handlers.js`) as standard contract endpoints or test utility endpoints, but currently do not have dedicated UI callers in the frontend:
1. `POST */api/mock/reset`: Testing utility for resetting in-memory mock state.
2. `POST */api/projects/draft`: Legacy alias preserved for test backwards compatibility.
3. `POST */api/projects/publish`: Legacy alias preserved for test backwards compatibility.
4. `POST */api/organisations`: Legacy alias for `POST /api/orgs`.
5. `GET */api/organisations`: Legacy alias for `GET /api/orgs`.
6. `GET */api/organisations/me`: Legacy alias for `GET /api/orgs/me`.
7. `PUT */api/organisations/me`: Legacy alias for `PUT /api/orgs/me`.
8. `POST */api/admin/organisations/:id/approve`: Legacy alias for `PATCH /api/admin/orgs/:id/verify`.
9. `POST */api/admin/organisations/:id/reject`: Legacy alias for `PATCH /api/admin/orgs/:id/verify`.
10. `POST */api/admin/reports/:id/action`: Legacy alias for `PATCH /api/admin/reports/:id`.
11. `GET */api/admin/audit-log`: Legacy alias for `GET /api/admin/audit`.
12. `GET */api/projects/:id/applicants`: Legacy alias for `GET /api/projects/:id/applications`.
13. `POST */api/projects/:id/assign`: Legacy alias for `PATCH /api/applications/:id`.
14. `POST */api/projects/:id/applicants/:studentId/reject`: Legacy alias for `PATCH /api/applications/:id`.
15. `POST */api/projects/:id/accept`: Legacy alias for `PATCH /api/submissions/:id`.
16. `POST */api/projects/:id/request-revision`: Legacy alias for `PATCH /api/submissions/:id`.
17. `POST */api/notifications/mark-all-read`: Legacy alias for `POST /api/notifications/read-all`.
18. `GET */api/profile/views`: Legacy alias for `GET /api/insights/profile-views`.
19. `GET */api/analytics`: Legacy alias for `GET /api/insights/analytics`.
20. `GET */api/skills/roadmap`: Legacy alias for `POST /api/ai/roadmap`.
21. `POST */api/ai/proposal-helper`: Legacy alias for `POST /api/ai/proposal`.
22. `POST */api/ai/resume-generator`: Legacy alias for `POST /api/ai/resume`.
23. `GET / POST / DELETE */api/tasks/saved-searches`: Legacy aliases for `/api/saved-searches`.
24. `PATCH */api/profile/privacy`: Legacy alias for `PATCH /api/students/me/visibility`.
25. Contract endpoints in `openapi.yaml` without dedicated frontend views:
    - `POST /applications/{id}/boost` (boost is currently handled during initial apply via `boostWithCoins` payload)
    - `POST /applications/{id}/confirm`
    - `DELETE /applications/{id}`
    - `POST /reports` (public reporting dialog)
    - `POST /privacy/delete-account`
    - `GET /privacy/export`
    - `GET /privacy/disclosures`
    - `GET /skills/normalize`
    - `GET /health` and `GET /health/ready`
    - `GET /admin/ai-report`
    - `GET /admin/integrity`
    - `GET /premium/status`

### API Calls with No Handler
- **None**: Every frontend API call has an exact matching handler in `src/mocks/handlers.js`.

---

## 3. Explicit Frontend Integration Contracts

### 3.1 Response Envelope Convention
The client expects all API responses to adhere strictly to the dual-envelope model:
- **Success Envelope (2xx)**:
  ```json
  {
    "success": true,
    "data": { ... }
  }
  ```
  `apiClient` unwraps the payload and returns `{ success: true, data }`. Components read either `res.data` or destructure top-level fields.
- **Failure Envelope (4xx / 5xx)**:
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
  `apiClient` extracts `error.code`, `error.message`, and `error.details` into an `ApiError` instance, triggering global toasts and dispatching `skillbridge:api-error` custom events.

### 3.2 Cookie & Authentication Model
- **Mechanism**: Single `httpOnly` secure session cookie named `token`.
- **Client Configuration**: `credentials: 'include'` is automatically applied on every `fetch()` in `src/lib/api/client.js`.
- **Zero Storage Leakage**: No bearer tokens, session identifiers, or identity objects are ever stored in `localStorage`, `sessionStorage`, or `indexedDB` (strictly enforced by `tests/storageAudit.test.js`). The only permitted storage key is an ephemeral chat session UUID in `sessionStorage`.

### 3.3 Base URL & Environment Variables
- `VITE_API_URL`: Base API URL. In DEV defaults to `http://localhost:5001/api`. In production defaults to `/api`. `buildApiUrl` automatically ensures exactly one `/api` segment is present without duplicating `/api/api`.
- `VITE_ENABLE_MSW`: Controls whether Mock Service Worker is initialized. Defaults to `true` in DEV if `VITE_DEMO_MODE` is true. Set to `'false'` in live integration environments.
- `VITE_DEMO_MODE`: When set to `'true'`, runs in standalone demonstration mode with full MSW mock database and preset accounts.
- `VITE_APP_ENV`: Deployment environment identifier (`development`, `staging`, `production`).

### 3.4 Login & Signup Payload & Response
- **Login Request**: `POST /api/auth/login` with `{ email, password }`.
- **Signup Request**: `POST /api/auth/register` with `{ name, email, password, role: 'student' | 'requester' }`.
- **Response Fields Used**:
  - `user.id`: User ID string
  - `user.name`: Full display name
  - `user.email`: Email address
  - `user.role`: Role identifier (`student`, `requester`, or `moderator`)
  - `user.isPremium`: Boolean flag for premium entitlement
  - `user.premiumUntil`: ISO timestamp for pass expiration
  - `user.coins`: SkillCoins balance integer
  - `user.avatarUrl`: Profile image URL

### 3.5 Role Reading & Moderator Mapping
- Role is retrieved from `GET /api/me` via `data.user.role`.
- Supported backend roles: `'student'`, `'requester'`, `'moderator'`.
- **Moderator Mapping**: In `src/features/auth/roles.js` and `ProtectedRoute.jsx`, role `'moderator'` is explicitly mapped to admin privileges:
  ```js
  export const ROLES = {
    STUDENT: 'student',
    REQUESTER: 'requester',
    ADMIN: 'moderator', // backend role 'moderator' grants admin console access
  };
  ```
  Users with `role === 'moderator'` (or legacy `'admin'`) are granted access to `/admin` routes.

### 3.6 Premium Entitlement Derivation
- Premium status is derived from `/api/me` using both `isPremium` boolean and `premiumUntil` timestamp:
  ```js
  const isPremium = Boolean(
    user?.isPremium ||
    (user?.premiumUntil && new Date(user.premiumUntil).getTime() > Date.now())
  );
  ```
- This ensures compatibility whether the backend populates a computed boolean or an expiration timestamp.

### 3.7 Pagination Parameter Standards
- Query parameter names: `page` (1-based integer) and `limit` (page size integer).
- Standard page sizes: `limit=5` (notifications dropdown), `limit=10` (tasks list, notifications page, audit log, saved searches).
- Response pagination envelope: `{ items, total, page, totalPages }` or `{ data: [...], total }`.

### 3.8 Idempotency-Key Header Usage
- Any monetary, coin-spending, or subscription checkout operation includes a unique `Idempotency-Key` header:
  - `POST /api/premium/purchase`: Generates `Idempotency-Key: purchase-${plan}-${Date.now()}-${uuid}` to prevent double billing or duplicate subscription passes on network retries.
  - Task applications with coin boost and wallet transactions honor backend idempotent deduplication.
