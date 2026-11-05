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

- `q` (optional text search over title, description, category, tags, deliverable)
- `skill` (optional skill name filter)
- `effortMin` (optional integer, minimum hours)
- `effortMax` (optional integer, maximum hours)
- `dueBefore` (optional ISO date string YYYY-MM-DD)
- `comp` (optional: `paid` | `volunteer`)
- `green` (optional boolean: `true` | `false`)
- `sdg` (optional integer 1-17)
- `sort` (optional: `recent` | `match` | `due` | `effort`)
- `page` (optional integer, default 1)
- `limit` (optional integer, default 6)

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
        "deliverable": "Cleaned spreadsheet (.csv or Google Sheet link) + brief 1-paragraph summary of discrepancies found.",
        "deliverables": [
          "Cleaned spreadsheet (.csv or Google Sheet link)",
          "Brief 1-paragraph summary of discrepancies found"
        ],
        "criteria": [
          { "id": "crit-1", "text": "Daily cafeteria logs compiled into weekly summary" },
          { "id": "crit-2", "text": "Date formats standardized to ISO 8601" }
        ],
        "skills": [
          { "name": "Excel", "level": "Level 2" },
          { "name": "Data Entry", "level": "Level 1" }
        ],
        "rewardCoins": 20,
        "isGreenTask": true,
        "category": "Data & Research",
        "estimatedHours": 3,
        "effort": "3 hours",
        "dueDate": "2026-11-20",
        "compensation": "Volunteer",
        "status": "open",
        "applied": false,
        "earlyAccess": false,
        "matchScore": 94,
        "matchPercentage": 94,
        "matchReason": "Top match for your Data & Research skills and campus sustainability focus",
        "requester": {
          "id": "req_01",
          "name": "Campus Sustainability Office",
          "organization": "University Green Initiative",
          "isVerified": true,
          "avatarUrl": "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=150"
        },
        "sdg": {
          "number": 12,
          "name": "Responsible Consumption",
          "label": "SDG 12: Responsible Consumption"
        }
      }
    ],
    "total": 6,
    "page": 1,
    "limit": 6,
    "totalPages": 1
  }
}
```

### `GET /api/projects/matches`

Returns top 3 match recommendations for the current student.

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "matches": [
      {
        "id": "proj_01",
        "title": "Audit Campus Food Waste Data",
        "category": "Data & Research",
        "organization": "University Green Initiative",
        "matchPercentage": 94,
        "matchReason": "Top match for your Data & Research skills and campus sustainability focus",
        "isGreenTask": true,
        "compensation": "Volunteer",
        "estimatedHours": 3,
        "dueDate": "2026-11-20",
        "sdg": { "number": 12, "name": "Responsible Consumption" }
      }
    ]
  }
}
```

### `GET /api/projects/:id`

Returns full task details including Scope Clarity Card specifications. Never returns applicant personal data on student views.

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "id": "proj_03",
    "title": "Transcribe Biology Lab Oral History Interviews",
    "description": "Review and clean automated transcripts of 3 short interviews with retiring botany professors.",
    "deliverable": "Accurately timestamped Word or Markdown document with identified speakers.",
    "criteria": [
      { "id": "crit-1", "text": "Timestamps every 2 minutes or speaker change" },
      { "id": "crit-2", "text": "Accurate spelling of scientific terminology" }
    ],
    "skills": [
      { "name": "Transcription", "level": "Level 1" },
      { "name": "Editing", "level": "Level 2" }
    ],
    "rewardCoins": 20,
    "isGreenTask": false,
    "category": "Writing & Translation",
    "estimatedHours": 4,
    "effort": "4 hours",
    "dueDate": "2026-11-25",
    "compensation": "Paid",
    "paidAmount": "$60",
    "status": "open",
    "applied": false,
    "earlyAccess": true,
    "earlyAccessUntil": "2026-11-04T12:00:00Z",
    "revisionLimit": 1,
    "matchScore": 78,
    "matchPercentage": 78,
    "matchReason": "Great fit for your academic writing and attention to detail",
    "requester": {
      "id": "req_03",
      "name": "Department of Biological Sciences",
      "organization": "Faculty of Science",
      "isVerified": true
    },
    "sdg": {
      "number": 4,
      "name": "Quality Education",
      "label": "SDG 4: Quality Education"
    }
  }
}
```

### `POST /api/projects/:id/apply`

Submit student application note (max 500 characters). For Paid tasks, requires a 30-coin stake deducted from user's balance.

**Request Body**:

```json
{
  "note": "I have experience with transcription and academic editing from my botany coursework."
}
```

**Response (200 OK - Success)**:

```json
{
  "success": true,
  "data": {
    "applicationId": "app_1730000000000",
    "taskId": "proj_03",
    "status": "applied",
    "message": "Your application has been submitted successfully."
  }
}
```

**Response (400 Bad Request - ALREADY_APPLIED)**:

```json
{
  "success": false,
  "error": {
    "code": "ALREADY_APPLIED",
    "message": "You have already applied for this task."
  }
}
```

**Response (400 Bad Request - INSUFFICIENT_COINS)**:

```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_COINS",
    "message": "Applying for paid tasks requires a 30-coin stake. You do not have enough SkillCoins.",
    "details": {
      "required": 30,
      "available": 10
    }
  }
}
```

**Response (403 Forbidden - NOT_YET_VISIBLE)**:

```json
{
  "success": false,
  "error": {
    "code": "NOT_YET_VISIBLE",
    "message": "This task is in early access for Premium students. It will open to everyone shortly."
  }
}
```

**Response (409 Conflict - TASK_ALREADY_ASSIGNED)**:

```json
{
  "success": false,
  "error": {
    "code": "TASK_ALREADY_ASSIGNED",
    "message": "This task has already been assigned to another student."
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

## Skills & Student Profile (`/api/skills` and `/api/students/*`)

### `GET /api/skills`

Returns controlled vocabulary array of skills available for profile SkillPicker.

**Response (200 OK)**:

```json
{
  "success": true,
  "data": [
    "Excel",
    "Figma",
    "Graphic Design",
    "Data Visualization",
    "Data Entry",
    "Writing",
    "Editing",
    "Transcription",
    "Research",
    "Python",
    "Public Speaking",
    "Social Media",
    "Translation",
    "Photography",
    "Project Management",
    "UX Design",
    "Content Strategy",
    "Illustration",
    "JavaScript",
    "Video Editing",
    "Community Outreach",
    "Event Planning",
    "Copywriting",
    "Market Research",
    "Audio Production"
  ]
}
```

### `GET /api/students/me`

Returns full private profile data for the authenticated student (including `email` and privacy toggle states).

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "id": "usr_std_01",
    "name": "Maya Lin",
    "email": "student@skillbridge.edu",
    "role": "student",
    "isPremium": false,
    "coins": 120,
    "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    "bio": "Third-year Environmental Science student interested in data visualisation and campus sustainability.",
    "streak": 5,
    "completedTasksCount": 8,
    "university": "State University",
    "passportId": "pass_maya_01",
    "skills": [
      { "skill": "Excel", "level": 3 },
      { "skill": "Data Visualization", "level": 2 },
      { "skill": "Research", "level": 3 }
    ],
    "interests": "Campus sustainability, climate metrics, open data, renewable energy",
    "sdgInterests": [12, 13, 7],
    "weeklyHours": 8,
    "links": ["https://github.com/mayalin-env", "https://mayalin.portfolio.dev"],
    "hideFromSearch": false,
    "passportPublic": true
  }
}
```

### `PUT /api/students/me`

Updates student profile fields. Enforces validations:

- `bio`: max 500 characters
- `skills`: max 15 skills, controlled vocabulary only, proficiency levels 1-5, no duplicate skills
- `links`: max 5 links, each validated to start with `http://` or `https://`
- `hideFromSearch` / `passportPublic`: boolean privacy toggles

**Request Body**:

```json
{
  "bio": "Updated bio text...",
  "skills": [
    { "skill": "Excel", "level": 4 },
    { "skill": "Python", "level": 3 }
  ],
  "interests": "Renewable energy, data science",
  "sdgInterests": [7, 13],
  "weeklyHours": 10,
  "links": ["https://github.com/mayalin-env"],
  "hideFromSearch": false,
  "passportPublic": true
}
```

**Response (200 OK)**:

```json
{
  "success": true,
  "data": { ...updatedStudent }
}
```

**Failure Response (422 Unprocessable Entity)**:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed. Please correct the highlighted errors.",
    "details": {
      "bio": ["Bio cannot exceed 500 characters."],
      "skills": ["You can add at most 15 skills."],
      "links": ["All links must begin with http:// or https://"]
    }
  }
}
```

### `GET /api/students/:id`

Returns public profile view for campus requesters and students.
**STRICT RULE: Email is NEVER included in public responses.**
If `hideFromSearch` is true and the viewer is not the profile owner, returns 404 neutral message.

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "id": "usr_std_01",
    "name": "Maya Lin",
    "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    "bio": "Third-year Environmental Science student interested in data visualisation and campus sustainability.",
    "skills": [
      { "skill": "Excel", "level": 3 },
      { "skill": "Data Visualization", "level": 2 },
      { "skill": "Research", "level": 3 }
    ],
    "interests": "Campus sustainability, climate metrics, open data, renewable energy",
    "sdgInterests": [12, 13, 7],
    "weeklyHours": 8,
    "links": ["https://github.com/mayalin-env", "https://mayalin.portfolio.dev"],
    "streak": 5,
    "completedTasksCount": 8,
    "university": "State University",
    "passportId": "pass_maya_01",
    "passportPublic": true
  }
}
```

**Response (404 Not Found)**:

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "This profile is private or does not exist."
  }
}
```

---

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

---

## Admin & Moderation Console (`/api/admin/*`) (Prompt F23)

Moderator and administrator governance APIs. Restricted strictly to users with backend role `moderator` (mapped to admin console).

### `GET /api/admin/organisations`

Retrieves organisations list filtered by verification status (`pending`, `approved`, `rejected`, or `all`). Defaults to `pending`.

**Query Parameters**:

- `status`: `'pending'` (default), `'approved'`, `'rejected'`, or `'all'`

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "organisations": [
      {
        "id": "org_pending_01",
        "name": "Robotics & AI Club",
        "department": "School of Engineering",
        "category": "Student Club",
        "submittedBy": "Prof. Alan Turing (Advisor)",
        "submittedByEmail": "alan.turing@skillbridge.edu",
        "description": "Student organisation building autonomous ground vehicles, robotic arms, and competitive quadcopters.",
        "website": "https://robotics.skillbridge.edu",
        "submittedAt": "2026-11-03T10:15:00Z",
        "status": "pending",
        "rejectionReason": null
      }
    ],
    "total": 1
  }
}
```

### `POST /api/admin/organisations/:id/approve`

Approves an organisation verification request and logs the action in the administrative audit log.

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "organisation": {
      "id": "org_pending_01",
      "name": "Robotics & AI Club",
      "status": "approved"
    }
  }
}
```

### `POST /api/admin/organisations/:id/reject`

Rejects an organisation verification request. Requires a non-empty `reason`.

**Request Body**:

```json
{
  "reason": "Missing required faculty advisor endorsement letter on departmental letterhead."
}
```

**Success Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "organisation": {
      "id": "org_pending_01",
      "name": "Robotics & AI Club",
      "status": "rejected",
      "rejectionReason": "Missing required faculty advisor endorsement letter on departmental letterhead."
    }
  }
}
```

**Validation Error Response (400 Bad Request)**:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Rejection reason is required.",
    "details": {
      "reason": "Please provide a valid reason for rejecting this organisation."
    }
  }
}
```

### `GET /api/admin/reports`

Retrieves moderation reports filed by campus users.

**Query Parameters**:

- `status`: `'all'` (default), `'pending'`, `'resolved'`, `'dismissed'`

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "reports": [
      {
        "id": "rep_01",
        "targetType": "task",
        "targetId": "proj_01",
        "targetTitle": "Suspicious Commercial Homework Assignment",
        "reportedUser": {
          "id": "usr_req_99",
          "name": "Derek Commercial",
          "email": "derek.commercial@external.org"
        },
        "reporterUser": {
          "id": "usr_std_01",
          "name": "Maya Lin",
          "email": "maya.lin@skillbridge.edu"
        },
        "reason": "Academic Dishonesty / Paid Homework Proxy",
        "details": "This task is offering off-platform monetary compensation to write a mid-term essay for an outside business school course.",
        "status": "pending",
        "createdAt": "2026-11-04T11:30:00Z",
        "actionTaken": null,
        "resolutionNote": null
      }
    ],
    "total": 1
  }
}
```

### `POST /api/admin/reports/:id/action`

Executes a moderation decision on a report. Requires a non-empty `note`.

**Request Body**:

```json
{
  "action": "remove_content",
  "note": "Content violates Section 3 of Academic Honor Code. Removed immediately."
}
```

Supported `action` values: `'dismiss'`, `'warn'`, `'remove_content'`, `'suspend_user'`.

**Success Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "report": {
      "id": "rep_01",
      "status": "resolved",
      "actionTaken": "remove_content",
      "resolutionNote": "Content violates Section 3 of Academic Honor Code. Removed immediately."
    }
  }
}
```

**Validation Error Response (400 Bad Request)**:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "An action note is required.",
    "details": {
      "note": "Please provide a note or rationale for this moderation action."
    }
  }
}
```

### `GET /api/admin/audit-log`

Returns paginated platform governance actions.

**Query Parameters**:

- `page`: default `1`
- `limit`: default `10`

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "aud_15",
        "action": "APPROVED_ORGANIZATION",
        "targetType": "organisation",
        "targetId": "org_00",
        "targetName": "University Green Initiative",
        "actorName": "Admin Sarah",
        "actorEmail": "admin@skillbridge.edu",
        "details": "Verified departmental charter and faculty endorsement.",
        "timestamp": "2026-11-05T12:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 15,
      "totalPages": 2
    }
  }
}
```

### `GET /api/admin/stats`

Returns campus network overview metrics and tasks by status breakdown.

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "metrics": {
      "totalStudents": 1420,
      "totalOrganisations": 38,
      "activeTasks": 92,
      "circulatingCoins": 84500,
      "pendingVerifications": 3,
      "resolvedReports": 26
    },
    "tasksByStatus": [
      { "status": "Draft", "count": 14 },
      { "status": "Open", "count": 46 },
      { "status": "In Progress", "count": 28 },
      { "status": "Under Review", "count": 18 },
      { "status": "Completed", "count": 162 }
    ]
  }
}
```

### `GET /api/admin/llm-usage`

Returns operational metrics for Gemini and fallback heuristic routing.

**Response (200 OK)**:

```json
{
  "success": true,
  "data": {
    "summary": {
      "callsPerDay": 342,
      "estimatedCost": "$4.18",
      "fallbackRate": "1.8%"
    },
    "history": [
      { "date": "2026-10-30", "calls": 280, "cost": 3.42, "fallbackCount": 4 },
      { "date": "2026-10-31", "calls": 310, "cost": 3.85, "fallbackCount": 6 },
      { "date": "2026-11-01", "calls": 295, "cost": 3.6, "fallbackCount": 5 },
      { "date": "2026-11-02", "calls": 330, "cost": 4.05, "fallbackCount": 7 },
      { "date": "2026-11-03", "calls": 365, "cost": 4.45, "fallbackCount": 6 },
      { "date": "2026-11-04", "calls": 340, "cost": 4.15, "fallbackCount": 5 },
      { "date": "2026-11-05", "calls": 342, "cost": 4.18, "fallbackCount": 6 }
    ],
    "modelBreakdown": [
      { "model": "gemini-1.5-flash", "calls": 2180, "percentage": "91.2%" },
      { "model": "rule-based-fallback", "calls": 42, "percentage": "1.8%" },
      { "model": "gemini-1.5-pro", "calls": 168, "percentage": "7.0%" }
    ]
  }
}
```
