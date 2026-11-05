# SkillBridge Mock API Contract & Shapes

This document defines the mock API request and response data contracts implemented in MSW (`src/mocks/handlers.js`) for Prompt F2. Backend engineers can reference these shapes to ensure alignment across frontend and backend services.

## Common Envelope Convention

All API endpoints strictly follow the envelope pattern specified in `docs/FRONTEND_CONTEXT.md`.

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Failure Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE_STRING",
    "message": "Human readable, plain-spoken error message.",
    "details": { ... } // Optional context-specific payload
  }
}
```

### Standard Error Codes
- `UNAUTHORIZED`: Session expired or not logged in.
- `FORBIDDEN`: User lacks permissions for requested resource or role.
- `VALIDATION_ERROR`: Field validation failed (details maps field to error strings).
- `PREMIUM_REQUIRED`: Requires active Premium membership (details contains pricing/plan).
- `INSUFFICIENT_COINS`: Not enough SkillCoins to perform transaction.
- `RATE_LIMITED`: Too many requests.
- `AI_UNAVAILABLE`: Fallback for matching or generative AI services.
- `TASK_ALREADY_ASSIGNED`: Conflict when attempting to apply for or start a task.
- `ILLEGAL_TRANSITION`: State transition not permitted in workflow.

---

## Authentication & User (`/api/auth/*` and `/api/me`)

Authentication is cookie-based via `credentials: 'include'`. The frontend never stores tokens in `localStorage`.

### `POST /api/auth/login`
**Request Body**:
```json
{
  "email": "student@skillbridge.edu",
  "password": "Password123!"
}
```
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_std_01",
      "name": "Maya Lin",
      "email": "maya.lin@skillbridge.edu",
      "role": "student",
      "isPremium": false,
      "coins": 120,
      "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
    }
  }
}
```

### `POST /api/auth/register`
**Request Body**:
```json
{
  "name": "Maya Lin",
  "email": "maya.lin@skillbridge.edu",
  "password": "Password123!",
  "role": "student"
}
```
**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_std_01",
      "name": "Maya Lin",
      "email": "maya.lin@skillbridge.edu",
      "role": "student",
      "isPremium": false,
      "coins": 100,
      "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
    }
  }
}
```

### `POST /api/auth/logout`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  }
}
```

### `GET /api/me`
**Response (200 OK - Authenticated)**:
```json
{
  "success": true,
  "data": {
    "id": "usr_std_01",
    "name": "Maya Lin",
    "email": "maya.lin@skillbridge.edu",
    "role": "student",
    "isPremium": false,
    "coins": 120,
    "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    "bio": "Third-year Environmental Science student interested in data visualisation and campus sustainability.",
    "streak": 5,
    "completedTasksCount": 8,
    "university": "State University",
    "passportId": "pass_maya_01"
  }
}
```
**Response (401 Unauthorized - Unauthenticated)**:
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required. Please sign in."
  }
}
```

---

## Projects / Tasks (`/api/projects` and `/api/projects/:id`)

### `GET /api/projects`
**Query Parameters**:
- `category` (optional)
- `search` (optional)
- `greenOnly` (optional boolean)

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "id": "proj_01",
        "title": "Audit Campus Food Waste Data",
        "description": "Compile daily cafeteria compost metrics from spreadsheet logs into a clean weekly summary sheet.",
        "rewardCoins": 20,
        "isGreenTask": true,
        "category": "Data & Research",
        "estimatedHours": 3,
        "status": "open",
        "requester": {
          "id": "req_01",
          "name": "Campus Sustainability Office",
          "organization": "University Green Initiative",
          "avatarUrl": "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=150"
        },
        "tags": ["Excel", "Sustainability", "Data Entry"],
        "matchScore": 94,
        "createdAt": "2026-10-24T10:00:00Z"
      },
      {
        "id": "proj_02",
        "title": "Design Flyer for Mental Health Peer Support",
        "description": "Create an accessible A4 digital and printable poster announcing weekly peer check-in circles.",
        "rewardCoins": 20,
        "isGreenTask": false,
        "category": "Design & Media",
        "estimatedHours": 2,
        "status": "open",
        "requester": {
          "id": "req_02",
          "name": "Student Wellbeing Center",
          "organization": "Dean of Students Office",
          "avatarUrl": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150"
        },
        "tags": ["Canva", "Graphic Design", "Mental Health"],
        "matchScore": 88,
        "createdAt": "2026-10-25T14:30:00Z"
      }
    ],
    "total": 2
  }
}
```

### `GET /api/projects/:id`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "proj_01",
    "title": "Audit Campus Food Waste Data",
    "description": "Compile daily cafeteria compost metrics from spreadsheet logs into a clean weekly summary sheet.",
    "deliverables": [
      "Cleaned spreadsheet (.csv or Google Sheet link)",
      "Brief 1-paragraph summary of discrepancies found"
    ],
    "requirements": [
      "Basic familiarity with Google Sheets or Excel",
      "Attention to date format details"
    ],
    "rewardCoins": 20,
    "isGreenTask": true,
    "category": "Data & Research",
    "estimatedHours": 3,
    "status": "open",
    "requester": {
      "id": "req_01",
      "name": "Campus Sustainability Office",
      "organization": "University Green Initiative",
      "avatarUrl": "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=150"
    },
    "tags": ["Excel", "Sustainability", "Data Entry"],
    "matchScore": 94,
    "createdAt": "2026-10-24T10:00:00Z"
  }
}
```

---

## Wallet (`/api/wallet`)

SkillCoins have no cash value.

### `GET /api/wallet`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "balance": 120,
    "pendingBalance": 20,
    "lifetimeEarned": 240,
    "transactions": [
      {
        "id": "tx_01",
        "type": "earned",
        "amount": 20,
        "description": "Completed: Audit Campus Food Waste Data",
        "date": "2026-10-22T16:00:00Z",
        "relatedTaskId": "proj_01"
      },
      {
        "id": "tx_02",
        "type": "bonus",
        "amount": 100,
        "description": "Welcome bonus for completing student onboarding",
        "date": "2026-10-15T09:00:00Z"
      },
      {
        "id": "tx_03",
        "type": "spent",
        "amount": -30,
        "description": "Paid-task stake: Transcribe Biology Lab Oral History Interviews",
        "date": "2026-10-20T12:30:00Z"
      }
    ]
  }
}
```

---

## Notifications (`/api/notifications`)

### `GET /api/notifications`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "notif_01",
        "title": "Task Assigned",
        "message": "Your submission for 'Audit Campus Food Waste Data' was approved! +20 SkillCoins.",
        "type": "reward",
        "read": false,
        "createdAt": "2026-10-27T08:00:00Z"
      },
      {
        "id": "notif_02",
        "title": "Streak Milestone!",
        "message": "You reached a 5-day streak! Keep up the momentum to earn bonus badges.",
        "type": "info",
        "read": true,
        "createdAt": "2026-10-26T19:00:00Z"
      }
    ],
    "unreadCount": 1
  }
}
```

---

## Streak (`/api/streak`)

### `GET /api/streak`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "currentStreak": 5,
    "longestStreak": 14,
    "lastActiveDate": "2026-10-27",
    "daysActive": 18,
    "freezesRemaining": 1
  }
}
```


---

## Privacy (`/api/privacy/*`)

### `GET /api/privacy/retention`
Retrieves data retention policies and durations for account data, passport records, applications, logs, and communication artifacts.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "activeAccounts": "Retained while account is active plus 365 days after last login",
    "passportRecords": "5 years after graduation or last activity for verification",
    "taskApplications": "Deleted 30 days after task assignment concludes",
    "auditLogs": "90 days for security review and anomaly detection",
    "messages": "180 days after project signoff"
  }
}
```

---

## AI Chat Assistant (`/api/ai/chat/*`)

### `POST /api/ai/chat`
Sends a message to the AI assistant with an ephemeral session ID.

**Request Body**:
```json
{
  "message": "How do SkillCoins work?",
  "sessionId": "sess_1730000000_abc123"
}
```

**Response (200 OK - Standard Model Response)**:
```json
{
  "success": true,
  "data": {
    "reply": "SkillBridge connects you with verified campus tasks where you earn SkillCoins.",
    "source": "model",
    "sessionId": "sess_1730000000_abc123"
  }
}
```

**Response (200 OK - Sourced from FAQ)**:
```json
{
  "success": true,
  "data": {
    "reply": "SkillCoins have no cash value and cannot be bought. You receive 100 coins on signup, +20 on an accepted task, and +5 for ratings of 4 or more.",
    "source": "faq",
    "sessionId": "sess_1730000000_abc123"
  }
}
```

**Error Responses**:
- `503 Service Unavailable`:
```json
{
  "success": false,
  "error": {
    "code": "AI_UNAVAILABLE",
    "message": "AI assistant is temporarily unavailable. Please refer to our /faq or contact support."
  }
}
```
- `429 Too Many Requests (Quota)`:
```json
{
  "success": false,
  "error": {
    "code": "AI_QUOTA",
    "message": "AI generation quota exceeded. Please check our /faq for assistance."
  }
}
```
- `429 Too Many Requests (Rate Limited)`:
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMITED",
    "message": "You are sending messages too quickly. Please wait a moment."
  }
}
```

### `DELETE /api/ai/chat/:sessionId`
Clears chat history and conversational context for the given session ID.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "cleared": true,
    "sessionId": "sess_1730000000_abc123"
  }
}
```
