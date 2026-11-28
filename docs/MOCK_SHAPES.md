# SkillBridge Mock API Contract & Shapes

This document defines the mock API request and response data contracts implemented in MSW (`src/mocks/handlers.js`) for Prompt F2. Backend engineers can reference these shapes to ensure alignment across frontend and backend services.

## Backend Contract Alignment (Round 1)

All endpoints and MSW mock handlers mirror the canonical backend contract in `docs/backend-contract/openapi.yaml`:
- **Organisations**: `/api/orgs` and `/api/orgs/me` (legacy `/api/organisations/*` supported as mock aliases).
- **Admin**: `GET /api/admin/orgs?status=`, `PATCH /api/admin/orgs/:id/verify` (`{ decision, reason }`), `PATCH /api/admin/reports/:id` (`{ action, note }`), `GET /api/admin/audit`.
- **Applications**: `GET /api/projects/:id/applications`, `PATCH /api/applications/:id` (`{ action: 'select' | 'reject' }`).
- **Submissions**: `GET /api/projects/:id/submissions`, `PATCH /api/submissions/:id` (`{ action: 'accept' | 'request_revision', comment }`).
- **Insights & AI**: `GET /api/insights/profile-views/summary`, `GET /api/insights/profile-views`, `GET /api/insights/analytics?months=6`, `POST /api/ai/proposal`, `POST /api/ai/resume`, `POST /api/ai/roadmap`.
- **Saved Searches**: `/api/saved-searches` (GET, POST, PATCH, DELETE).
- **Visibility & Privacy**: `PATCH /api/students/me/visibility` (`{ hidden, passportVisible }`), `GET /api/privacy/retention`.
- **Notifications**: `PATCH /api/notifications/:id/read`, `POST /api/notifications/read-all`.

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

## Student Dashboard (`/api/dashboard/student`)

### `GET /api/dashboard/student`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "wallet": {
      "available": 120,
      "locked": 30,
      "lifetimeEarned": 240
    },
    "streak": {
      "currentStreak": 5,
      "longestStreak": 14,
      "lastActiveDate": "2026-11-05",
      "freezesRemaining": 1,
      "isFrozen": false
    },
    "activeTasks": [
      {
        "id": "proj_01",
        "title": "Audit Campus Food Waste Data",
        "organization": "University Green Initiative",
        "deliverable": "Cleaned spreadsheet and summary report",
        "dueDate": "2026-11-12",
        "effortHours": 5,
        "status": "assigned",
        "progressStep": "Assigned"
      }
    ],
    "recentApplications": [
      {
        "id": "app_01",
        "taskId": "proj_02",
        "taskTitle": "Design Flyer for Mental Health Peer Support",
        "organization": "Student Wellbeing Center",
        "appliedAt": "2026-11-04T10:00:00Z",
        "status": "pending"
      },
      {
        "id": "app_02",
        "taskId": "proj_03",
        "taskTitle": "Campus Solar Energy Output Dashboard Visuals",
        "organization": "Sustainability Office",
        "appliedAt": "2026-11-02T14:30:00Z",
        "status": "accepted"
      }
    ],
    "upcomingDeadlines": [
      {
        "taskId": "proj_01",
        "taskTitle": "Audit Campus Food Waste Data",
        "deadline": "2026-11-12T23:59:59Z",
        "daysRemaining": 7,
        "priority": "normal"
      }
    ],
    "feedbackToGive": [
      {
        "taskId": "proj_03",
        "taskTitle": "Campus Solar Energy Output Dashboard Visuals",
        "organization": "Sustainability Office",
        "acceptedAt": "2026-11-03T16:00:00Z",
        "link": "/work/proj_03"
      }
    ],
    "recentRevealedFeedback": [
      {
        "id": "rev_01",
        "taskId": "proj_04",
        "taskTitle": "Transcribe Biology Lab Oral History Interviews",
        "organization": "Department of Biological Sciences",
        "rating": 5,
        "comment": "Accurate transcription and prompt delivery ahead of the weekend.",
        "tags": ["Attention to Detail", "Reliable", "Communication"],
        "revealedAt": "2026-11-01T10:00:00Z"
      }
    ]
  }
}
```

---

## Notifications (`/api/notifications`)

### `GET /api/notifications/unread-count`
Returns the current number of unread notifications for the student.
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "unreadCount": 3
  }
}
```

### `GET /api/notifications`
Supports pagination parameters: `?page=1&limit=10`.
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
        "createdAt": "2026-11-05T08:00:00Z",
        "link": "/wallet"
      },
      {
        "id": "notif_02",
        "title": "Streak Milestone!",
        "message": "You reached a 5-day streak! Keep up the momentum to earn bonus badges.",
        "type": "streak",
        "read": false,
        "createdAt": "2026-11-04T19:00:00Z",
        "link": "/streak"
      }
    ],
    "unreadCount": 2,
    "page": 1,
    "limit": 10,
    "totalPages": 1,
    "totalCount": 2
  }
}
```

### `POST /api/notifications/:id/read`
Marks an individual notification as read.
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "notif_01",
    "read": true
  }
}
```

### `POST /api/notifications/mark-all-read`
Marks all notifications as read for the user.
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "All notifications marked as read."
  }
}
```

---

## Streak & Calendar (`/api/streak`)

### `GET /api/streak`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "currentStreak": 5,
    "longestStreak": 14,
    "lastActiveDate": "2026-11-05",
    "daysActive": 18,
    "freezesRemaining": 1,
    "isFrozen": false
  }
}
```

### `GET /api/streak/calendar`
Returns the activity calendar for a given month (`?month=YYYY-MM`).
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "year": 2026,
    "month": 11,
    "monthName": "November 2026",
    "currentStreak": 5,
    "longestStreak": 14,
    "freezesRemaining": 1,
    "isFrozen": false,
    "days": [
      {
        "date": "2026-11-01",
        "dayNumber": 1,
        "active": true,
        "status": "completed"
      }
    ]
  }
}
```

### `POST /api/streak/freeze`
Applies a streak freeze for today. Requires active Premium status.
**Response for Free User (403 Forbidden)**:
```json
{
  "success": false,
  "error": {
    "code": "PREMIUM_REQUIRED",
    "message": "Streak freeze is an exclusive Premium member feature.",
    "details": {
      "feature": "streak_freeze",
      "pricing": "7 days for 60 SkillCoins or 30 days for 150 SkillCoins"
    }
  }
}
```

**Response for Premium User (200 OK)**:
```json
{
  "success": true,
  "data": {
    "frozen": true,
    "freezesRemaining": 0,
    "message": "Streak freeze successfully applied for today."
  }
}
```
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
    "links": [
      "https://github.com/mayalin-env",
      "https://mayalin.portfolio.dev"
    ],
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
    "links": [
      "https://github.com/mayalin-env",
      "https://mayalin.portfolio.dev"
    ],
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

## Student Dashboard (`/api/dashboard/student`)

### `GET /api/dashboard/student`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "wallet": {
      "available": 120,
      "locked": 30,
      "lifetimeEarned": 240
    },
    "streak": {
      "currentStreak": 5,
      "longestStreak": 14,
      "lastActiveDate": "2026-11-05",
      "freezesRemaining": 1,
      "isFrozen": false
    },
    "activeTasks": [
      {
        "id": "proj_01",
        "title": "Audit Campus Food Waste Data",
        "organization": "University Green Initiative",
        "deliverable": "Cleaned spreadsheet and summary report",
        "dueDate": "2026-11-12",
        "effortHours": 5,
        "status": "assigned",
        "progressStep": "Assigned"
      }
    ],
    "recentApplications": [
      {
        "id": "app_01",
        "taskId": "proj_02",
        "taskTitle": "Design Flyer for Mental Health Peer Support",
        "organization": "Student Wellbeing Center",
        "appliedAt": "2026-11-04T10:00:00Z",
        "status": "pending"
      },
      {
        "id": "app_02",
        "taskId": "proj_03",
        "taskTitle": "Campus Solar Energy Output Dashboard Visuals",
        "organization": "Sustainability Office",
        "appliedAt": "2026-11-02T14:30:00Z",
        "status": "accepted"
      }
    ],
    "upcomingDeadlines": [
      {
        "taskId": "proj_01",
        "taskTitle": "Audit Campus Food Waste Data",
        "deadline": "2026-11-12T23:59:59Z",
        "daysRemaining": 7,
        "priority": "normal"
      }
    ],
    "feedbackToGive": [
      {
        "taskId": "proj_03",
        "taskTitle": "Campus Solar Energy Output Dashboard Visuals",
        "organization": "Sustainability Office",
        "acceptedAt": "2026-11-03T16:00:00Z",
        "link": "/work/proj_03"
      }
    ],
    "recentRevealedFeedback": [
      {
        "id": "rev_01",
        "taskId": "proj_04",
        "taskTitle": "Transcribe Biology Lab Oral History Interviews",
        "organization": "Department of Biological Sciences",
        "rating": 5,
        "comment": "Accurate transcription and prompt delivery ahead of the weekend.",
        "tags": ["Attention to Detail", "Reliable", "Communication"],
        "revealedAt": "2026-11-01T10:00:00Z"
      }
    ]
  }
}
```

---

## Notifications (`/api/notifications`)

### `GET /api/notifications/unread-count`
Returns the current number of unread notifications for the student.
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "unreadCount": 3
  }
}
```

### `GET /api/notifications`
Supports pagination parameters: `?page=1&limit=10`.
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
        "createdAt": "2026-11-05T08:00:00Z",
        "link": "/wallet"
      },
      {
        "id": "notif_02",
        "title": "Streak Milestone!",
        "message": "You reached a 5-day streak! Keep up the momentum to earn bonus badges.",
        "type": "streak",
        "read": false,
        "createdAt": "2026-11-04T19:00:00Z",
        "link": "/streak"
      }
    ],
    "unreadCount": 2,
    "page": 1,
    "limit": 10,
    "totalPages": 1,
    "totalCount": 2
  }
}
```

### `POST /api/notifications/:id/read`
Marks an individual notification as read.
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "notif_01",
    "read": true
  }
}
```

### `POST /api/notifications/mark-all-read`
Marks all notifications as read for the user.
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "All notifications marked as read."
  }
}
```

---

## Streak & Calendar (`/api/streak`)

### `GET /api/streak`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "currentStreak": 5,
    "longestStreak": 14,
    "lastActiveDate": "2026-11-05",
    "daysActive": 18,
    "freezesRemaining": 1,
    "isFrozen": false
  }
}
```

### `GET /api/streak/calendar`
Returns the activity calendar for a given month (`?month=YYYY-MM`).
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "year": 2026,
    "month": 11,
    "monthName": "November 2026",
    "currentStreak": 5,
    "longestStreak": 14,
    "freezesRemaining": 1,
    "isFrozen": false,
    "days": [
      {
        "date": "2026-11-01",
        "dayNumber": 1,
        "active": true,
        "status": "completed"
      }
    ]
  }
}
```

### `POST /api/streak/freeze`
Applies a streak freeze for today. Requires active Premium status.
**Response for Free User (403 Forbidden)**:
```json
{
  "success": false,
  "error": {
    "code": "PREMIUM_REQUIRED",
    "message": "Streak freeze is an exclusive Premium member feature.",
    "details": {
      "feature": "streak_freeze",
      "pricing": "7 days for 60 SkillCoins or 30 days for 150 SkillCoins"
    }
  }
}
```

**Response for Premium User (200 OK)**:
```json
{
  "success": true,
  "data": {
    "frozen": true,
    "freezesRemaining": 0,
    "message": "Streak freeze successfully applied for today."
  }
}
```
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

## Student Work Flow & Feedback (`/api/projects/:id/*` and `/api/stakes/*`) - Prompt F21

### `GET /api/projects/:id/work`
Retrieves the comprehensive workspace state for an assigned micro-task, including task metadata, active step, submission history with requester comments, revision counts, and feedback states.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "project": {
      "id": "proj_01",
      "title": "Audit Campus Food Waste Data",
      "organization": "University Green Initiative",
      "deliverable": "Cleaned spreadsheet (.csv or Google Sheet link) + brief 1-paragraph summary of discrepancies found.",
      "criteria": [
        { "id": "crit-1", "text": "Daily cafeteria logs compiled into weekly summary" },
        { "id": "crit-2", "text": "Date formats standardized to ISO 8601" }
      ],
      "skills": [
        { "name": "Excel", "level": "Level 2" },
        { "name": "Data Entry", "level": "Level 1" }
      ],
      "sdg": 12,
      "effort": "3 hours",
      "dueDate": "2026-11-20",
      "compensation": "Volunteer",
      "rewardCoins": 20,
      "status": "assigned",
      "currentStep": 1,
      "revisionLimit": 2,
      "revisionsUsed": 0
    },
    "submissions": [
      {
        "id": "sub_01",
        "submittedAt": "2026-11-06T14:00:00Z",
        "note": "Completed initial pass on cafeteria logs.",
        "links": [
          { "label": "Google Sheet", "url": "https://docs.google.com/spreadsheets/d/abc123xyz" }
        ],
        "status": "revision_requested",
        "requesterComment": "Great start! Please standardize dates in column C to ISO 8601 (YYYY-MM-DD)."
      }
    ],
    "feedback": {
      "status": "not_started",
      "studentReview": null,
      "requesterReview": null,
      "isRevealed": false
    },
    "stake": {
      "status": "held",
      "amount": 30,
      "required": false
    }
  }
}
```

### `POST /api/projects/:id/submit`
Submits student work deliverables (1 to 5 links with labels, http/https only) and a descriptive note.

**Request Body**:
```json
{
  "links": [
    { "label": "Final Deliverable", "url": "https://github.com/skillbridge/sample-work" }
  ],
  "note": "All deliverables compiled according to the Scope Clarity Card criteria."
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "sub_02",
    "projectId": "proj_01",
    "status": "submitted",
    "revisionsUsed": 1,
    "message": "Work successfully submitted for requester review."
  }
}
```

**Error Responses**:
- `400 Bad Request (REVISION_LIMIT_REACHED)`:
```json
{
  "success": false,
  "error": {
    "code": "REVISION_LIMIT_REACHED",
    "message": "Maximum revision limit (2) reached for this task. Further resubmissions are locked."
  }
}
```
- `400 Bad Request (ILLEGAL_TRANSITION)`:
```json
{
  "success": false,
  "error": {
    "code": "ILLEGAL_TRANSITION",
    "message": "This task is not in an active submission state. Please refresh the page."
  }
}
```

### `POST /api/projects/:id/feedback`
Submits double-blind mutual feedback from the student to the requester (ratings, tags, comment).

**Request Body**:
```json
{
  "ratings": {
    "clarity": 5,
    "communication": 5,
    "fairness": 5
  },
  "tags": ["Clear Scope", "Responsive", "Helpful Guidance"],
  "comment": "Clear instructions and quick answers to all questions throughout the task."
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "status": "waiting_for_other",
    "isRevealed": false,
    "message": "Feedback submitted successfully. Reviews will be revealed once both parties have submitted."
  }
}
```

### `GET /api/stakes/me`
Retrieves commitment stakes associated with the authenticated student's paid tasks.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "stakes": [
      {
        "id": "stk_01",
        "taskId": "proj_paid_01",
        "taskTitle": "Campus Solar Energy Output Dashboard Visuals",
        "amount": 30,
        "status": "held",
        "heldAt": "2026-11-02T14:30:00Z",
        "releasedAt": null
      },
      {
        "id": "stk_02",
        "taskId": "proj_04",
        "taskTitle": "Transcribe Biology Lab Oral History Interviews",
        "amount": 30,
        "status": "released",
        "heldAt": "2026-10-20T12:30:00Z",
        "releasedAt": "2026-11-01T10:00:00Z"
      }
    ]
  }
}
```

---



---

## Requester Hub & Work Management (`/api/dashboard/requester`, `/api/organisations/*`, `/api/projects/*`, `/api/ai/scope-card`) - Prompt F22

APIs for campus organisation representatives and task creators. Restricted strictly to users with role `requester` (or `admin`).

### `GET /api/dashboard/requester`

Returns overall requester hub status, tasks grouped by lifecycle stage, review queue, feedback queue, and organisation verification details.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "organisation": {
      "id": "org_req_01",
      "name": "University Green Initiative",
      "department": "Sustainability Office",
      "category": "Campus Department",
      "website": "https://sustainability.skillbridge.edu",
      "description": "Student-led campus sustainability committee overseeing food waste audits, solar mobility, and eco-audits.",
      "advisorName": "Dr. Marcus Green",
      "advisorEmail": "marcus.green@skillbridge.edu",
      "status": "verified",
      "rejectionReason": null
    },
    "metrics": {
      "activeTasks": 3,
      "totalApplicants": 4,
      "pendingReviews": 2,
      "completedTasks": 5
    },
    "tasksByStatus": [
      { "status": "draft", "label": "Drafts", "count": 1 },
      { "status": "open", "label": "Open (Accepting)", "count": 2 },
      { "status": "in_progress", "label": "In Progress", "count": 1 },
      { "status": "under_review", "label": "Under Review", "count": 1 },
      { "status": "completed", "label": "Completed", "count": 5 }
    ],
    "activeTasks": [
      {
        "id": "proj_02",
        "title": "Design Flyer for Mental Health Peer Support",
        "status": "open",
        "assignedStudent": null,
        "applicantsCount": 3,
        "revisionsUsed": 0,
        "revisionLimit": 2,
        "dueDate": "2026-11-15",
        "compensation": "Volunteer",
        "rewardCoins": 25,
        "effort": "4 hours"
      },
      {
        "id": "proj_01",
        "title": "Audit Campus Food Waste Data",
        "status": "in_progress",
        "assignedStudent": {
          "id": "usr_std_01",
          "name": "Maya Lin",
          "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
        },
        "applicantsCount": 0,
        "revisionsUsed": 0,
        "revisionLimit": 2,
        "dueDate": "2026-11-20",
        "compensation": "Volunteer",
        "rewardCoins": 20,
        "effort": "3 hours"
      },
      {
        "id": "proj_03",
        "title": "Campus Solar Energy Output Dashboard Visuals",
        "status": "under_review",
        "assignedStudent": {
          "id": "usr_std_02",
          "name": "Elena Rostova",
          "avatarUrl": "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150"
        },
        "applicantsCount": 0,
        "revisionsUsed": 1,
        "revisionLimit": 2,
        "dueDate": "2026-11-12",
        "compensation": "Paid",
        "paidAmount": 60,
        "rewardCoins": 40,
        "effort": "5 hours"
      },
      {
        "id": "proj_draft_01",
        "title": "Campus Bicycle Rack Utilization Survey",
        "status": "draft",
        "assignedStudent": null,
        "applicantsCount": 0,
        "revisionsUsed": 0,
        "revisionLimit": 2,
        "dueDate": "2026-11-30",
        "compensation": "Volunteer",
        "rewardCoins": 15,
        "effort": "2 hours"
      }
    ],
    "reviewQueue": [
      {
        "id": "sub_review_01",
        "taskId": "proj_03",
        "taskTitle": "Campus Solar Energy Output Dashboard Visuals",
        "student": {
          "id": "usr_std_02",
          "name": "Elena Rostova",
          "avatarUrl": "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150"
        },
        "submittedAt": "2026-11-05T14:30:00Z",
        "revisionsUsed": 1,
        "revisionLimit": 2,
        "links": [
          { "label": "Interactive Dashboard Preview", "url": "https://dataviz.campus.edu/solar-v2" },
          { "label": "Cleaned Dataset CSV", "url": "https://drive.google.com/file/d/solar-data" }
        ],
        "note": "Updated graph axes with kWh labels and adjusted color contrast according to feedback."
      }
    ],
    "feedbackToGive": [
      {
        "taskId": "proj_04",
        "taskTitle": "Transcribe Biology Lab Oral History Interviews",
        "student": {
          "id": "usr_std_03",
          "name": "Devon Parker",
          "avatarUrl": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
        },
        "acceptedAt": "2026-11-04T16:00:00Z"
      }
    ]
  }
}
```

### `GET /api/organisations/me`

Retrieves the requester's organisation profile and current verification status (`verified`, `pending`, `rejected`).

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "organisation": {
      "id": "org_req_01",
      "name": "University Green Initiative",
      "department": "Sustainability Office",
      "category": "Campus Department",
      "website": "https://sustainability.skillbridge.edu",
      "description": "Student-led campus sustainability committee overseeing food waste audits, solar mobility, and eco-audits.",
      "advisorName": "Dr. Marcus Green",
      "advisorEmail": "marcus.green@skillbridge.edu",
      "status": "verified",
      "rejectionReason": null
    }
  }
}
```

### `PUT /api/organisations/me`

Updates the requester's organisation details and resubmits for verification.

**Request Body**:
```json
{
  "name": "University Green Initiative",
  "department": "Sustainability Office",
  "category": "Campus Department",
  "website": "https://sustainability.skillbridge.edu",
  "description": "Student-led campus sustainability committee overseeing food waste audits, solar mobility, and eco-audits.",
  "advisorName": "Dr. Marcus Green",
  "advisorEmail": "marcus.green@skillbridge.edu"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "organisation": {
      "id": "org_req_01",
      "name": "University Green Initiative",
      "department": "Sustainability Office",
      "category": "Campus Department",
      "website": "https://sustainability.skillbridge.edu",
      "description": "Student-led campus sustainability committee overseeing food waste audits, solar mobility, and eco-audits.",
      "advisorName": "Dr. Marcus Green",
      "advisorEmail": "marcus.green@skillbridge.edu",
      "status": "pending",
      "rejectionReason": null
    }
  }
}
```

### `POST /api/projects/draft`

Saves an in-progress Scope Clarity Card as a draft without blocking on completeness.

**Request Body**:
```json
{
  "title": "Campus Bicycle Rack Utilization Survey",
  "category": "Campus Initiative",
  "deliverable": "Summary spreadsheet of rack counts",
  "criteria": [{ "id": "crit-1", "text": "Survey north quad racks" }],
  "skills": [{ "name": "Data Entry", "level": "Level 1", "weight": "primary" }],
  "effort": "2 hours",
  "dueDate": "2026-11-30",
  "compensation": "Volunteer",
  "rewardCoins": 15,
  "revisionLimit": 2,
  "isGreen": true,
  "sdg": { "number": 11, "name": "Sustainable Cities", "label": "SDG 11: Sustainable Cities" }
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "task": {
      "id": "proj_draft_01",
      "status": "draft",
      "updatedAt": "2026-11-06T08:00:00Z"
    }
  }
}
```

### `POST /api/projects/publish`

Publishes a verified task to the campus discovery board. Rejects if required Scope Clarity Card criteria are unsatisfied.

**Request Body**:
Same format as draft.

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "task": {
      "id": "proj_published_01",
      "title": "Campus Bicycle Rack Utilization Survey",
      "status": "open",
      "publishedAt": "2026-11-06T08:00:00Z"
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
    "message": "Scope Clarity Card validation failed.",
    "details": {
      "title": "Title is required and must be at least 5 characters.",
      "deliverable": "Deliverable description is required.",
      "criteria": "At least one verifiable acceptance criterion is required.",
      "skills": "At least one skill must be assigned."
    }
  }
}
```

### `POST /api/ai/scope-card`

Generates a structured Scope Clarity Card from an unstructured paragraph, highlighting any fields requiring human confirmation.

**Request Body**:
```json
{
  "prompt": "We need a student to digitize botanical specimens from the herbarium, scan them at 600 DPI, and enter the Latin names into a spreadsheet. Around 5 hours."
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "title": "Digitize Campus Herbarium Botanical Specimens",
    "category": "Research Initiative",
    "deliverable": "High-resolution 600 DPI scans and accompanying standardized metadata CSV spreadsheet.",
    "criteria": [
      { "id": "crit-ai-1", "text": "Specimen barcode visible in lower-right margin of scan" },
      { "id": "crit-ai-2", "text": "Species Latin binomial and collection date accurately entered in CSV" }
    ],
    "skills": [
      { "name": "Research", "level": "Level 2", "weight": "primary" },
      { "name": "Data Entry", "level": "Level 1", "weight": "secondary" }
    ],
    "effort": "5 hours",
    "dueDate": "2026-11-28",
    "compensation": "Volunteer",
    "rewardCoins": 25,
    "revisionLimit": 2,
    "isGreen": true,
    "sdg": {
      "number": 15,
      "name": "Life on Land",
      "label": "SDG 15: Life on Land"
    },
    "needsInput": ["criteria", "effort"],
    "aiRationale": "Extracted key botanical requirements from your paragraph. Please confirm the acceptance criteria and estimated student effort."
  }
}
```

### `GET /api/projects/:id/applicants`

Retrieves all student applications for a task, with boosted applicants prioritized at the top.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "taskId": "proj_02",
    "taskTitle": "Design Flyer for Mental Health Peer Support",
    "status": "open",
    "applicants": [
      {
        "id": "app_01",
        "studentId": "usr_std_boosted",
        "name": "Jordan Rivera",
        "email": "jordan.rivera@skillbridge.edu",
        "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
        "appliedAt": "2026-11-04T12:00:00Z",
        "isBoosted": true,
        "match": {
          "percentage": 94,
          "reasons": ["Figma Level 2 match", "Graphic Design Level 3", "Previous Peer Support flyer design"]
        },
        "note": "I designed the mental health club orientation guide last semester and would love to build this flyer with accessible contrast!"
      },
      {
        "id": "app_02",
        "studentId": "usr_std_01",
        "name": "Maya Lin",
        "email": "student@skillbridge.edu",
        "avatarUrl": "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
        "appliedAt": "2026-11-04T10:00:00Z",
        "isBoosted": false,
        "match": {
          "percentage": 82,
          "reasons": ["Figma Level 1 match", "High reliability score"]
        },
        "note": "Experienced with graphic layout in Figma and accessible typography formatting."
      }
    ]
  }
}
```

### `POST /api/projects/:id/assign`

Assigns an open task to a selected student applicant.

**Request Body**:
```json
{
  "studentId": "usr_std_boosted"
}
```

**Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "taskId": "proj_02",
    "assignedStudentId": "usr_std_boosted",
    "status": "assigned",
    "message": "Task successfully assigned to Jordan Rivera."
  }
}
```

**Conflict Response (409 Conflict - TASK_ALREADY_ASSIGNED)**:
```json
{
  "success": false,
  "error": {
    "code": "TASK_ALREADY_ASSIGNED",
    "message": "This task has already been assigned to another student."
  }
}
```

### `POST /api/projects/:id/applicants/:studentId/reject`

Rejects an applicant for the specified task.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "studentId": "usr_std_01",
    "status": "rejected",
    "message": "Application rejected."
  }
}
```

### `GET /api/projects/:id/review`

Retrieves task deliverables and submission review details for requester inspection.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "task": {
      "id": "proj_03",
      "title": "Campus Solar Energy Output Dashboard Visuals",
      "status": "under_review",
      "revisionLimit": 2,
      "revisionsUsed": 1,
      "deliverable": "Interactive dashboard component showing daily kWh output.",
      "compensation": "Paid",
      "paidAmount": 60,
      "rewardCoins": 40
    },
    "student": {
      "id": "usr_std_02",
      "name": "Elena Rostova",
      "email": "elena.rostova@skillbridge.edu",
      "avatarUrl": "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150"
    },
    "latestSubmission": {
      "id": "sub_review_01",
      "submittedAt": "2026-11-05T14:30:00Z",
      "note": "Updated graph axes with kWh labels and adjusted color contrast according to feedback.",
      "links": [
        { "label": "Interactive Dashboard Preview", "url": "https://dataviz.campus.edu/solar-v2" },
        { "label": "Cleaned Dataset CSV", "url": "https://drive.google.com/file/d/solar-data" }
      ]
    },
    "feedback": {
      "status": "not_started",
      "isRevealed": false
    }
  }
}
```

### `POST /api/projects/:id/accept`

Accepts student work deliverables and marks task as Accepted.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "taskId": "proj_03",
    "status": "accepted",
    "message": "Deliverable accepted. Please leave two-way feedback."
  }
}
```

### `POST /api/projects/:id/request-revision`

Requests adjustments from student with a required feedback comment.

**Request Body**:
```json
{
  "comment": "Please format dates in the CSV file using ISO 8601 (YYYY-MM-DD)."
}
```

**Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "taskId": "proj_03",
    "status": "revision_requested",
    "revisionsUsed": 2,
    "revisionsLeft": 0,
    "message": "Revision requested from student."
  }
}
```

**Error Responses**:
- `400 Bad Request (VALIDATION_ERROR)`:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "A feedback comment is required when requesting a revision."
  }
}
```
- `400 Bad Request (REVISION_LIMIT_REACHED)`:
```json
{
  "success": false,
  "error": {
    "code": "REVISION_LIMIT_REACHED",
    "message": "Maximum revision limit reached for this task."
  }
}
```


---

## 15. Student Impact Passport Endpoints (Prompt F24)

### `GET /api/passport/:userId`
Fetches a verified student Impact Passport record by student ID, passport reference ID, or `'me'`.

#### Parameters:
- `userId` (path): Student identifier (`'usr_std_01'`), passport reference code (`'pass_maya_01'`), or `'me'` for authenticated session owner.

#### Responses:
- `200 OK (Public or Owner Access)`:
```json
{
  "success": true,
  "data": {
    "id": "pass_maya_01",
    "userId": "usr_std_01",
    "isPublic": true,
    "student": {
      "id": "usr_std_01",
      "name": "Maya Lin",
      "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      "college": "State University",
      "joinedDate": "2026-09-01T00:00:00Z"
    },
    "totals": {
      "tasks": 4,
      "hours": 16,
      "greenTasks": 3
    },
    "tasks": [
      {
        "id": "task_pass_01",
        "title": "Audit Campus Food Waste Data",
        "organisation": "University Green Initiative",
        "sdg": "SDG 12",
        "sdgName": "Responsible Consumption",
        "estimatedHours": 5,
        "isGreen": true,
        "completedDate": "2026-11-04T12:00:00Z"
      },
      {
        "id": "task_pass_02",
        "title": "Campus Solar Energy Output Dashboard Visuals",
        "organisation": "Sustainability Office",
        "sdg": "SDG 7",
        "sdgName": "Affordable & Clean Energy",
        "estimatedHours": 5,
        "isGreen": true,
        "completedDate": "2026-10-28T16:00:00Z"
      },
      {
        "id": "task_pass_03",
        "title": "Design Flyer for Mental Health Peer Support",
        "organisation": "Student Wellbeing Center",
        "sdg": "SDG 3",
        "sdgName": "Good Health & Well-being",
        "estimatedHours": 3,
        "isGreen": false,
        "completedDate": "2026-10-15T10:00:00Z"
      },
      {
        "id": "task_pass_04",
        "title": "Bicycle Rack Density Survey",
        "organisation": "Campus Mobility Taskforce",
        "sdg": "SDG 11",
        "sdgName": "Sustainable Cities & Communities",
        "estimatedHours": 3,
        "isGreen": true,
        "completedDate": "2026-10-02T14:30:00Z"
      }
    ],
    "topSkills": [
      { "name": "Excel", "level": "Level 3", "endorsements": 4 },
      { "name": "Data Visualization", "level": "Level 2", "endorsements": 3 },
      { "name": "Research", "level": "Level 2", "endorsements": 2 }
    ],
    "sdgBadges": [
      { "sdg": 12, "label": "SDG 12: Responsible Consumption", "count": 2 },
      { "sdg": 7, "label": "SDG 7: Clean Energy", "count": 1 },
      { "sdg": 3, "label": "SDG 3: Good Health & Well-being", "count": 1 }
    ],
    "organisationStamps": [
      { "id": "org_req_01", "name": "University Green Initiative", "verifiedAt": "2026-11-04" },
      { "id": "org_req_02", "name": "Campus Sustainability Office", "verifiedAt": "2026-10-28" },
      { "id": "org_req_03", "name": "Student Wellbeing Center", "verifiedAt": "2026-10-15" }
    ],
    "badges": [
      { "id": "first-task", "label": "First Task", "description": "Completed first verified micro-work", "variant": "amber" },
      { "id": "five-star", "label": "Five-Star Work", "description": "Received 5.0 top rating", "variant": "amber" },
      { "id": "green-task", "label": "Green Champion", "description": "Verified environmental action", "variant": "leaf" },
      { "id": "streak", "label": "7-Day Streak", "description": "Active 7 consecutive days", "variant": "flame" }
    ],
    "disclaimer": "Hours are estimates from task cards."
  }
}
```
- `403 Forbidden (PASSPORT_PRIVATE)`:
Returned when a non-owner attempts to view a student's private passport.
```json
{
  "success": false,
  "error": {
    "code": "PASSPORT_PRIVATE",
    "message": "This passport is private."
  }
}
```
- `404 Not Found (PASSPORT_NOT_FOUND)`:
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Impact passport record was not found."
  }
}
```

### `GET /api/passport/:userId/pdf`
Streams or downloads a high-fidelity PDF certificate for the verified student Impact Passport.

#### Responses:
- `200 OK`: Binary `application/pdf` with `Content-Disposition: attachment; filename="skillbridge-passport-<userId>.pdf"`.
- `403 Forbidden`: If passport is private and requested by a visitor.
- `404 Not Found`: If passport record does not exist.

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

## Student Dashboard (`/api/dashboard/student`)

### `GET /api/dashboard/student`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "wallet": {
      "available": 120,
      "locked": 30,
      "lifetimeEarned": 240
    },
    "streak": {
      "currentStreak": 5,
      "longestStreak": 14,
      "lastActiveDate": "2026-11-05",
      "freezesRemaining": 1,
      "isFrozen": false
    },
    "activeTasks": [
      {
        "id": "proj_01",
        "title": "Audit Campus Food Waste Data",
        "organization": "University Green Initiative",
        "deliverable": "Cleaned spreadsheet and summary report",
        "dueDate": "2026-11-12",
        "effortHours": 5,
        "status": "assigned",
        "progressStep": "Assigned"
      }
    ],
    "recentApplications": [
      {
        "id": "app_01",
        "taskId": "proj_02",
        "taskTitle": "Design Flyer for Mental Health Peer Support",
        "organization": "Student Wellbeing Center",
        "appliedAt": "2026-11-04T10:00:00Z",
        "status": "pending"
      },
      {
        "id": "app_02",
        "taskId": "proj_03",
        "taskTitle": "Campus Solar Energy Output Dashboard Visuals",
        "organization": "Sustainability Office",
        "appliedAt": "2026-11-02T14:30:00Z",
        "status": "accepted"
      }
    ],
    "upcomingDeadlines": [
      {
        "taskId": "proj_01",
        "taskTitle": "Audit Campus Food Waste Data",
        "deadline": "2026-11-12T23:59:59Z",
        "daysRemaining": 7,
        "priority": "normal"
      }
    ],
    "feedbackToGive": [
      {
        "taskId": "proj_03",
        "taskTitle": "Campus Solar Energy Output Dashboard Visuals",
        "organization": "Sustainability Office",
        "acceptedAt": "2026-11-03T16:00:00Z",
        "link": "/work/proj_03"
      }
    ],
    "recentRevealedFeedback": [
      {
        "id": "rev_01",
        "taskId": "proj_04",
        "taskTitle": "Transcribe Biology Lab Oral History Interviews",
        "organization": "Department of Biological Sciences",
        "rating": 5,
        "comment": "Accurate transcription and prompt delivery ahead of the weekend.",
        "tags": ["Attention to Detail", "Reliable", "Communication"],
        "revealedAt": "2026-11-01T10:00:00Z"
      }
    ]
  }
}
```

---

## Notifications (`/api/notifications`)

### `GET /api/notifications/unread-count`
Returns the current number of unread notifications for the student.
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "unreadCount": 3
  }
}
```

### `GET /api/notifications`
Supports pagination parameters: `?page=1&limit=10`.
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
        "createdAt": "2026-11-05T08:00:00Z",
        "link": "/wallet"
      },
      {
        "id": "notif_02",
        "title": "Streak Milestone!",
        "message": "You reached a 5-day streak! Keep up the momentum to earn bonus badges.",
        "type": "streak",
        "read": false,
        "createdAt": "2026-11-04T19:00:00Z",
        "link": "/streak"
      }
    ],
    "unreadCount": 2,
    "page": 1,
    "limit": 10,
    "totalPages": 1,
    "totalCount": 2
  }
}
```

### `POST /api/notifications/:id/read`
Marks an individual notification as read.
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "notif_01",
    "read": true
  }
}
```

### `POST /api/notifications/mark-all-read`
Marks all notifications as read for the user.
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "All notifications marked as read."
  }
}
```

---

## Streak & Calendar (`/api/streak`)

### `GET /api/streak`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "currentStreak": 5,
    "longestStreak": 14,
    "lastActiveDate": "2026-11-05",
    "daysActive": 18,
    "freezesRemaining": 1,
    "isFrozen": false
  }
}
```

### `GET /api/streak/calendar`
Returns the activity calendar for a given month (`?month=YYYY-MM`).
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "year": 2026,
    "month": 11,
    "monthName": "November 2026",
    "currentStreak": 5,
    "longestStreak": 14,
    "freezesRemaining": 1,
    "isFrozen": false,
    "days": [
      {
        "date": "2026-11-01",
        "dayNumber": 1,
        "active": true,
        "status": "completed"
      }
    ]
  }
}
```

### `POST /api/streak/freeze`
Applies a streak freeze for today. Requires active Premium status.
**Response for Free User (403 Forbidden)**:
```json
{
  "success": false,
  "error": {
    "code": "PREMIUM_REQUIRED",
    "message": "Streak freeze is an exclusive Premium member feature.",
    "details": {
      "feature": "streak_freeze",
      "pricing": "7 days for 60 SkillCoins or 30 days for 150 SkillCoins"
    }
  }
}
```

**Response for Premium User (200 OK)**:
```json
{
  "success": true,
  "data": {
    "frozen": true,
    "freezesRemaining": 0,
    "message": "Streak freeze successfully applied for today."
  }
}
```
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
    "links": [
      "https://github.com/mayalin-env",
      "https://mayalin.portfolio.dev"
    ],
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
    "links": [
      "https://github.com/mayalin-env",
      "https://mayalin.portfolio.dev"
    ],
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

## Student Dashboard (`/api/dashboard/student`)

### `GET /api/dashboard/student`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "wallet": {
      "available": 120,
      "locked": 30,
      "lifetimeEarned": 240
    },
    "streak": {
      "currentStreak": 5,
      "longestStreak": 14,
      "lastActiveDate": "2026-11-05",
      "freezesRemaining": 1,
      "isFrozen": false
    },
    "activeTasks": [
      {
        "id": "proj_01",
        "title": "Audit Campus Food Waste Data",
        "organization": "University Green Initiative",
        "deliverable": "Cleaned spreadsheet and summary report",
        "dueDate": "2026-11-12",
        "effortHours": 5,
        "status": "assigned",
        "progressStep": "Assigned"
      }
    ],
    "recentApplications": [
      {
        "id": "app_01",
        "taskId": "proj_02",
        "taskTitle": "Design Flyer for Mental Health Peer Support",
        "organization": "Student Wellbeing Center",
        "appliedAt": "2026-11-04T10:00:00Z",
        "status": "pending"
      },
      {
        "id": "app_02",
        "taskId": "proj_03",
        "taskTitle": "Campus Solar Energy Output Dashboard Visuals",
        "organization": "Sustainability Office",
        "appliedAt": "2026-11-02T14:30:00Z",
        "status": "accepted"
      }
    ],
    "upcomingDeadlines": [
      {
        "taskId": "proj_01",
        "taskTitle": "Audit Campus Food Waste Data",
        "deadline": "2026-11-12T23:59:59Z",
        "daysRemaining": 7,
        "priority": "normal"
      }
    ],
    "feedbackToGive": [
      {
        "taskId": "proj_03",
        "taskTitle": "Campus Solar Energy Output Dashboard Visuals",
        "organization": "Sustainability Office",
        "acceptedAt": "2026-11-03T16:00:00Z",
        "link": "/work/proj_03"
      }
    ],
    "recentRevealedFeedback": [
      {
        "id": "rev_01",
        "taskId": "proj_04",
        "taskTitle": "Transcribe Biology Lab Oral History Interviews",
        "organization": "Department of Biological Sciences",
        "rating": 5,
        "comment": "Accurate transcription and prompt delivery ahead of the weekend.",
        "tags": ["Attention to Detail", "Reliable", "Communication"],
        "revealedAt": "2026-11-01T10:00:00Z"
      }
    ]
  }
}
```

---

## Notifications (`/api/notifications`)

### `GET /api/notifications/unread-count`
Returns the current number of unread notifications for the student.
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "unreadCount": 3
  }
}
```

### `GET /api/notifications`
Supports pagination parameters: `?page=1&limit=10`.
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
        "createdAt": "2026-11-05T08:00:00Z",
        "link": "/wallet"
      },
      {
        "id": "notif_02",
        "title": "Streak Milestone!",
        "message": "You reached a 5-day streak! Keep up the momentum to earn bonus badges.",
        "type": "streak",
        "read": false,
        "createdAt": "2026-11-04T19:00:00Z",
        "link": "/streak"
      }
    ],
    "unreadCount": 2,
    "page": 1,
    "limit": 10,
    "totalPages": 1,
    "totalCount": 2
  }
}
```

### `POST /api/notifications/:id/read`
Marks an individual notification as read.
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "notif_01",
    "read": true
  }
}
```

### `POST /api/notifications/mark-all-read`
Marks all notifications as read for the user.
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "message": "All notifications marked as read."
  }
}
```

---

## Streak & Calendar (`/api/streak`)

### `GET /api/streak`
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "currentStreak": 5,
    "longestStreak": 14,
    "lastActiveDate": "2026-11-05",
    "daysActive": 18,
    "freezesRemaining": 1,
    "isFrozen": false
  }
}
```

### `GET /api/streak/calendar`
Returns the activity calendar for a given month (`?month=YYYY-MM`).
**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "year": 2026,
    "month": 11,
    "monthName": "November 2026",
    "currentStreak": 5,
    "longestStreak": 14,
    "freezesRemaining": 1,
    "isFrozen": false,
    "days": [
      {
        "date": "2026-11-01",
        "dayNumber": 1,
        "active": true,
        "status": "completed"
      }
    ]
  }
}
```

### `POST /api/streak/freeze`
Applies a streak freeze for today. Requires active Premium status.
**Response for Free User (403 Forbidden)**:
```json
{
  "success": false,
  "error": {
    "code": "PREMIUM_REQUIRED",
    "message": "Streak freeze is an exclusive Premium member feature.",
    "details": {
      "feature": "streak_freeze",
      "pricing": "7 days for 60 SkillCoins or 30 days for 150 SkillCoins"
    }
  }
}
```

**Response for Premium User (200 OK)**:
```json
{
  "success": true,
  "data": {
    "frozen": true,
    "freezesRemaining": 0,
    "message": "Streak freeze successfully applied for today."
  }
}
```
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

## Student Work Flow & Feedback (`/api/projects/:id/*` and `/api/stakes/*`) - Prompt F21

### `GET /api/projects/:id/work`
Retrieves the comprehensive workspace state for an assigned micro-task, including task metadata, active step, submission history with requester comments, revision counts, and feedback states.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "project": {
      "id": "proj_01",
      "title": "Audit Campus Food Waste Data",
      "organization": "University Green Initiative",
      "deliverable": "Cleaned spreadsheet (.csv or Google Sheet link) + brief 1-paragraph summary of discrepancies found.",
      "criteria": [
        { "id": "crit-1", "text": "Daily cafeteria logs compiled into weekly summary" },
        { "id": "crit-2", "text": "Date formats standardized to ISO 8601" }
      ],
      "skills": [
        { "name": "Excel", "level": "Level 2" },
        { "name": "Data Entry", "level": "Level 1" }
      ],
      "sdg": 12,
      "effort": "3 hours",
      "dueDate": "2026-11-20",
      "compensation": "Volunteer",
      "rewardCoins": 20,
      "status": "assigned",
      "currentStep": 1,
      "revisionLimit": 2,
      "revisionsUsed": 0
    },
    "submissions": [
      {
        "id": "sub_01",
        "submittedAt": "2026-11-06T14:00:00Z",
        "note": "Completed initial pass on cafeteria logs.",
        "links": [
          { "label": "Google Sheet", "url": "https://docs.google.com/spreadsheets/d/abc123xyz" }
        ],
        "status": "revision_requested",
        "requesterComment": "Great start! Please standardize dates in column C to ISO 8601 (YYYY-MM-DD)."
      }
    ],
    "feedback": {
      "status": "not_started",
      "studentReview": null,
      "requesterReview": null,
      "isRevealed": false
    },
    "stake": {
      "status": "held",
      "amount": 30,
      "required": false
    }
  }
}
```

### `POST /api/projects/:id/submit`
Submits student work deliverables (1 to 5 links with labels, http/https only) and a descriptive note.

**Request Body**:
```json
{
  "links": [
    { "label": "Final Deliverable", "url": "https://github.com/skillbridge/sample-work" }
  ],
  "note": "All deliverables compiled according to the Scope Clarity Card criteria."
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "sub_02",
    "projectId": "proj_01",
    "status": "submitted",
    "revisionsUsed": 1,
    "message": "Work successfully submitted for requester review."
  }
}
```

**Error Responses**:
- `400 Bad Request (REVISION_LIMIT_REACHED)`:
```json
{
  "success": false,
  "error": {
    "code": "REVISION_LIMIT_REACHED",
    "message": "Maximum revision limit (2) reached for this task. Further resubmissions are locked."
  }
}
```
- `400 Bad Request (ILLEGAL_TRANSITION)`:
```json
{
  "success": false,
  "error": {
    "code": "ILLEGAL_TRANSITION",
    "message": "This task is not in an active submission state. Please refresh the page."
  }
}
```

### `POST /api/projects/:id/feedback`
Submits double-blind mutual feedback from the student to the requester (ratings, tags, comment).

**Request Body**:
```json
{
  "ratings": {
    "clarity": 5,
    "communication": 5,
    "fairness": 5
  },
  "tags": ["Clear Scope", "Responsive", "Helpful Guidance"],
  "comment": "Clear instructions and quick answers to all questions throughout the task."
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "status": "waiting_for_other",
    "isRevealed": false,
    "message": "Feedback submitted successfully. Reviews will be revealed once both parties have submitted."
  }
}
```

### `GET /api/stakes/me`
Retrieves commitment stakes associated with the authenticated student's paid tasks.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "stakes": [
      {
        "id": "stk_01",
        "taskId": "proj_paid_01",
        "taskTitle": "Campus Solar Energy Output Dashboard Visuals",
        "amount": 30,
        "status": "held",
        "heldAt": "2026-11-02T14:30:00Z",
        "releasedAt": null
      },
      {
        "id": "stk_02",
        "taskId": "proj_04",
        "taskTitle": "Transcribe Biology Lab Oral History Interviews",
        "amount": 30,
        "status": "released",
        "heldAt": "2026-10-20T12:30:00Z",
        "releasedAt": "2026-11-01T10:00:00Z"
      }
    ]
  }
}
```

---



---

## Premium Screens & Panels (Prompt F25)

### `GET /api/premium/pricing`
Returns available SkillBridge Premium pass durations, coin pricing, and current student balance.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "plans": [
      {
        "id": "7_days",
        "name": "7-Day Sprint Pass",
        "duration": "7 days",
        "days": 7,
        "cost": 60,
        "badge": "Popular",
        "description": "Unlock all premium features, roadmaps, and analytics for 1 week."
      },
      {
        "id": "30_days",
        "name": "30-Day Semester Pass",
        "duration": "30 days",
        "days": 30,
        "cost": 150,
        "badge": "Best Value",
        "description": "Extended pass for active contributors. Save coins while building your verified Impact Passport."
      }
    ],
    "balance": 120,
    "disclaimer": "SkillCoins are points with no cash value and cannot be bought."
  }
}
```

### `POST /api/premium/purchase`
Purchases a premium pass with virtual SkillCoins. Enforces an `Idempotency-Key` header to prevent double deductions on retry.

**Headers**:
- `Idempotency-Key: <UUID>` (required, reused on attempt retry)

**Request Body**:
```json
{
  "planId": "7_days"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "success": true,
    "isPremium": true,
    "premiumExpiresAt": "2026-11-13T10:00:00.000Z",
    "coinsDeducted": 60,
    "remainingBalance": 60,
    "message": "SkillBridge Premium pass activated successfully! All premium features are unlocked."
  }
}
```

**Error (400 Bad Request - INSUFFICIENT_COINS)**:
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_COINS",
    "message": "You need 60 SkillCoins for this pass, but you currently have 40 coins. Complete micro-tasks to earn more!",
    "details": {
      "required": 60,
      "available": 40,
      "planId": "7_days"
    }
  }
}
```

### `POST /api/premium/mock-toggle`
Development-only mock endpoint to switch the current student's `isPremium` status.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "isPremium": true
  }
}
```

### `GET /api/profile/views`
Retrieves 7-day and 30-day viewer totals and granular organisation viewer history.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "sevenDayCount": 14,
    "thirtyDayCount": 52,
    "totalCount": 89,
    "views": [
      {
        "id": "pv-01",
        "organization": "BMS Sustainability Council",
        "viewerRole": "Faculty Coordinator",
        "source": "Task Application",
        "viewedAt": "2026-11-05T14:32:00Z"
      }
    ]
  }
}
```

### `GET /api/analytics`
Retrieves student performance metrics, weekly profile impressions timeline, and category application win rates.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "kpis": {
      "totalViews": 142,
      "conversionRate": 75,
      "searchAppearances": 38,
      "averageRating": 4.9
    },
    "viewsTimeline": [
      { "date": "Week 1", "views": 18, "searches": 8 },
      { "date": "Week 2", "views": 27, "searches": 12 },
      { "date": "Week 3", "views": 42, "searches": 19 },
      { "date": "Week 4", "views": 55, "searches": 24 }
    ],
    "categoryBreakdown": [
      { "category": "SDG 12 (Consumption)", "applied": 4, "accepted": 3 },
      { "category": "SDG 13 (Climate)", "applied": 3, "accepted": 3 }
    ]
  }
}
```

### `GET /api/skills/roadmap`
Generates skill-gap analysis, acquired vs. missing skills, and recommended tasks for a target campus career role.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "roleTitle": "Campus Web & Frontend Contributor",
    "readinessScore": 68,
    "acquiredSkills": [
      { "name": "React", "currentLevel": 3, "targetLevel": 3 }
    ],
    "gapSkills": [
      { "name": "Tailwind CSS", "currentLevel": 0, "targetLevel": 2, "priority": "High" }
    ],
    "milestones": [
      {
        "step": 1,
        "title": "Level Up UI Styling Fundamentals",
        "description": "Learn modern CSS utility patterns by completing 1 campus styling micro-task.",
        "completed": false
      }
    ],
    "recommendedTasks": [
      {
        "id": "rec-1",
        "title": "Implement accessible filter bar for Library Archive",
        "organization": "University Library",
        "reward": 20,
        "missingSkillTargeted": "Accessibility (WCAG)"
      }
    ]
  }
}
```

### `POST /api/ai/proposal-helper`
Generates a structured, tailored application note draft for a specific micro-task. Protected by Premium.

**Request Body**:
```json
{
  "taskId": "proj_01",
  "existingNote": ""
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "draft": "Hi! I am eager to contribute to this micro-task. Having completed related coursework in data management and verified tasks on my Impact Passport, I am confident in delivering clean, accessible work well before the deadline. Looking forward to collaborating!"
  }
}
```

### `POST /api/ai/resume-generator`
Generates STAR-format resume bullet points and LinkedIn summaries based on verified completed micro-tasks. Protected by Premium.

**Request Body**:
```json
{
  "style": "action_impact"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "resumeBullets": "• Engineered accessible campus audit visualization for BMS Sustainability Council using React and Tailwind CSS, reducing reporting turnaround by 40% (SDG 12).\n• Collaborated with campus faculty lead to deliver fixed-scope micro-deliverable within 6 estimated hours, earning verified 5-star rating on Impact Passport.\n• Implemented responsive UI components adhering strictly to WCAG 2.2 AA accessibility standards across 10+ campus testing devices.",
    "linkedinSummary": "Active student contributor on SkillBridge building verified campus software and sustainability tools. Experienced in React, accessible frontend architecture, and UN SDG community alignment. Impact Passport verified across multiple campus organisations."
  }
}
```

### `GET /api/tasks/saved-searches`
Retrieves saved task search queries.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": [
    {
      "id": "search_01",
      "name": "React & Sustainability",
      "query": "react sustainability",
      "alerts": true,
      "createdAt": "2026-11-01T10:00:00Z"
    }
  ]
}
```

### `POST /api/tasks/saved-searches`
Saves a new search query. Free tier permits 1 saved search; additional saved searches require Premium.

**Request Body**:
```json
{
  "name": "Frontend & Design",
  "query": "frontend design",
  "alerts": false
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "id": "search_1730874000000",
    "name": "Frontend & Design",
    "query": "frontend design",
    "alerts": false,
    "createdAt": "2026-11-06T10:00:00.000Z"
  }
}
```

### `DELETE /api/tasks/saved-searches/:id`
Deletes a saved search.

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "search_01"
  }
}
```

---

## Testing & Mock Controls (`/api/mock/*`)

### `POST /api/mock/reset` (Mock & Demo Testing Only)
Registered strictly through the Mock Service Worker (MSW) in mock development and testing environments (`VITE_USE_MOCKS=true`). This endpoint does not exist in production builds or against live production backends. It resets all in-memory mock stores (tasks, applications, work submissions, notifications, wallet balance, organisation verification states, and mock user sessions) to clean initial fixtures between E2E and unit test runs.

**Request Body** (optional):
```json
{
  "role": "student", // "visitor" | "student" | "requester" | "admin"
  "user": null // optional custom user override object or null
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
      "coins": 120,
      "isPremium": false
    }
  }
}
```


---

## Admin AI Telemetry & Health Operations (Round 3)

### `GET /api/admin/ai-report`
- **Auth**: Moderator/Admin only
- **Query**: `from`, `to`, `format` (`json` | `csv`)
- **JSON Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "period": { "from": "all-time", "to": "latest" },
    "totals": {
      "calls": 120,
      "promptTokens": 15000,
      "completionTokens": 5000,
      "totalTokens": 20000,
      "costINR": 0.05,
      "cacheHitRate": 0.15,
      "failureRate": 0.0,
      "refusalRate": 0.0
    },
    "latency": { "p50": 35, "p95": 110 },
    "byFeature": {
      "task_matching": { "calls": 80, "tokens": 12000, "costINR": 0.03 },
      "support_chat": { "calls": 40, "tokens": 8000, "costINR": 0.02 }
    },
    "byModel": {
      "gemini-1.5-flash": { "calls": 100, "tokens": 16000, "costINR": 0.04 },
      "gemini-1.5-pro": { "calls": 20, "tokens": 4000, "costINR": 0.01 }
    },
    "costProjections": {
      "users_100": 0.40,
      "users_500": 1.98,
      "users_1000": 3.96,
      "budget_limit_inr": 5000
    },
    "isSynthetic": true
  }
}
```

### `GET /api/admin/integrity`
- **Auth**: Moderator/Admin only
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "timestamp": "2026-11-23T12:00:00.000Z",
    "clean": true,
    "errorCount": 0,
    "warningCount": 0,
    "checks": [
      {
        "name": "referential_integrity",
        "severity": "error",
        "count": 0,
        "violations": []
      },
      {
        "name": "financial_ledger_integrity",
        "severity": "error",
        "count": 0,
        "violations": []
      },
      {
        "name": "task_lifecycle_integrity",
        "severity": "warning",
        "count": 0,
        "violations": []
      }
    ]
  }
}
```

### `GET /api/health`
- **Auth**: Public
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "uptime": 12.45,
    "db": "connected"
  }
}
```

### `GET /api/health/ready`
- **Auth**: Public
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "status": "ready",
    "uptime": 14.82,
    "database": {
      "status": "connected",
      "pingMs": 5
    },
    "jobs": {
      "status": "not configured"
    },
    "llm": {
      "provider": "mock",
      "mode": "mock"
    }
  }
}
```


## Premium Status, Chat History & Skill Normalization (Round 3)

### `GET /api/premium/status`
- **Auth**: Required (`authenticate`)
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "isPremium": true,
    "premiumUntil": "2026-11-20T12:00:00.000Z",
    "daysRemaining": 7,
    "balance": 120,
    "features": [
      "full_match",
      "profile_views",
      "analytics",
      "ai_proposal",
      "roadmap",
      "streak_freeze"
    ]
  }
}
```

### `GET /api/ai/chat/:sessionId`
- **Auth**: Required (`authenticate`)
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "userId": "usr_std_01",
    "messages": [
      {
        "role": "user",
        "content": "How do I earn SkillCoins?",
        "createdAt": "2026-11-23T10:00:00.000Z"
      },
      {
        "role": "assistant",
        "content": "Students earn SkillCoins through platform milestones...",
        "createdAt": "2026-11-23T10:00:02.000Z"
      }
    ]
  }
}
```

### `POST /api/skills/normalize`
- **Auth**: Required (`authenticate`)
- **Request Body**:
```json
{
  "skill": "react development"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "normalized": "React",
    "strategy": "alias",
    "confidence": 0.95
  }
}
```

---

## Round 6 Canonical Shape & Enum Alignments

Verified against live backend responses and enforced by `src/mocks/__tests__/mockContractIntegrity.test.js` (top 25 operations):

1. **Paginated Lists**: All list endpoints (`/api/projects`, `/api/notifications`, `/api/admin/orgs`, `/api/admin/reports`, `/api/admin/audit`, `/api/wallet/history`) return `{ items, total, page, limit }` inside `data` (and `handlers.js` sets `items` as the canonical array key).
2. **Notifications Unread Count**: `GET /api/notifications/unread-count` returns `{ count, unreadCount }`.
3. **User Coin Balance**: `GET /api/me`, `POST /api/auth/login`, and `POST /api/auth/register` return `coinBalance` on the user object; `GET /api/wallet` returns `{ balance, currency, heldCoins, ... }`.
4. **Project Statuses**: `mockProjects` uses canonical backend title-case statuses (`Published`, `Draft`, `Assigned`, `InReview`, `Completed`, `Cancelled`).
5. **AI Chat Session IDs**: `POST /api/ai/chat` and `GET /api/ai/chat/:sessionId` use 24-hex Mongo ObjectId strings (e.g. `507f1f77bcf86cd799439011`).
6. **Report Reasons**: `POST /api/reports` accepts only `spam`, `unsafe`, `misleading`, `harassment`, `other` with `targetType` in `project`, `user`, `feedback`, `organisation`.
