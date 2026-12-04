# SkillBridge Faculty Demo Script

This document provides a timed demonstration script for faculty evaluators, detailing exact URLs, accounts, sample data, and talking points.

---

## 1. Demo Prerequisites & Accounts

Create the **Student** and **Requester** demo accounts via `/register` against the running backend, and create the **Admin** (`moderator`) account using the backend seed script (with password from your environment, never hardcoded in the repo):

| Role | How to Provision | Persona | Primary Routes |
| :--- | :--- | :--- | :--- |
| **Student** | Register on `/register` (role: Student) | **Pragati Patel** (BMS College of Engineering) | `/`, `/dashboard`, `/tasks`, `/work/proj_01`, `/passport/me`, `/premium` |
| **Requester** | Register on `/register?role=requester` | **Campus Partner** (Eco-Club & Sustainability Office) | `/requester`, `/requester/tasks/new`, `/requester/tasks/proj_02/applicants` |
| **Admin** (`moderator`) | Backend seed script (`ADMIN_EMAIL` / `ADMIN_PASSWORD` env) | **Campus Admin** | `/admin` |

Sign in on `/login` with each account's email and password (admin accounts redirect automatically to `/admin`).

---

## 2. Three-Minute Core Walkthrough (Following Pragati)

> **Goal**: Demonstrate how a student discovers bounded tasks, completes verified work, earns educational tokens, and builds an Impact Passport.

### Step 1: The Landing Story
- **URL**: `http://localhost:5173/` (or your deployed URL)
- **Action**: Scroll smoothly through the story scenes. Pause briefly at Scene S1 (The Gap), S2 (100 Coins), S4 (Scope Clarity Card), and S7 (Impact Passport).
- **Say**: *"SkillBridge bridges the gap between student skills and verified campus work. Every task requires a Scope Clarity Card with bounded deliverables, and students earn virtual SkillCoins with zero cash value."*

### Step 2: Sign In as Pragati
- **URL**: `http://localhost:5173/login`
- **Action**: Sign in with Pragati's registered email and password.
- **Say**: *"Students sign in with their campus credentials. Upon registration, Pragati receives a 100-SkillCoin welcome grant displayed in the live navbar wallet."*

### Step 3: Task Discovery & Match Breakdown
- **URL**: `http://localhost:5173/tasks`
- **Action**: View top match recommendations. Point to the **ProgressRing** showing match percentage. Click **Audit Campus Food Waste Data** (`proj_01`).
- **Say**: *"Tasks display clear effort estimates in hours, SDG impact tags, and match rationale. The locked Scope Clarity Card guarantees clear acceptance criteria before work begins."*

### Step 4: Applying for a Task
- **URL**: `http://localhost:5173/tasks/proj_02` (Design Flyer for Mental Health Peer Support)
- **Action**: Click **Apply for Task**. Show the 500-character application note counter and point out the 30-coin commitment stake for paid tasks.
- **Say**: *"Paid micro-tasks use a 30-coin commitment stake that is fully refunded if the student is not selected, preventing spam while ensuring serious applications."*

### Step 5: The Student Workspace
- **URL**: `http://localhost:5173/work/proj_01`
- **Action**: View the status Stepper (Applied &rarr; Assigned &rarr; Submitted &rarr; Revision &rarr; Accepted). Show the deliverable submission form accepting external links (GitHub, Figma, Google Drive).
- **Say**: *"SkillBridge does not host file uploads—deliverables are submitted via verified external links. Deadlines include gentle reminders without harsh lockouts."*

### Step 6: Two-Way Blind Review
- **URL**: `http://localhost:5173/work/proj_03` (Campus Solar Energy Output Dashboard Visuals)
- **Action**: Scroll to the feedback section showing **Waiting for the other side**. Then open `http://localhost:5173/work/proj_04` to show the **Revealed Mutual Feedback**.
- **Say**: *"Feedback is double-blind: neither party can view the other's rating until both submit or seven days elapse. Completing a task earns +20 SkillCoins, with a +5 bonus for high ratings."*

### Step 7: The Verified Impact Passport
- **URL**: `http://localhost:5173/passport/me`
- **Action**: Scroll through the passport card. Point to completed tasks, estimated hours disclaimer, UN SDG badges, and click **Copy Share Link**.
- **Say**: *"The Impact Passport is a permanent, verifiable graduation credential. Hours are estimates from task cards, endorsed by campus organisations, and printable in clean A4 format."*

### Step 8: Unlocking Premium Features
- **URL**: `http://localhost:5173/premium`
- **Action**: Show the pricing cards (60 coins for 7 days, 150 coins for 30 days). Click **Get Premium Pass** &rarr; confirm unlock. Watch the navbar wallet chip animate down.
- **Say**: *"Premium features like advanced career analytics and AI draft assistance are unlocked strictly with earned SkillCoins—they can never be bought with real money."*

---

## 3. Six-Minute Extended Walkthrough (Requester & Admin)

> **Goal**: Demonstrate the complete campus ecosystem, including faculty task creation, applicant screening, and administrative governance.

### Part A: Campus Requester Portal
1. **Switch Role**:
   - Log out and sign in on `/login` with your registered **Requester** credentials.
2. **Requester Dashboard (`/requester`)**:
   - Point to active task metrics, organization verification badge ("Verified Campus Partner"), and the incoming review queue.
   - **Say**: *"Campus clubs and faculty manage tasks, review incoming deliverables, and track community impact from a single hub."*
3. **The 5-Step Scope Clarity Card Wizard (`/requester/tasks/new`)**:
   - Click **Create New Task**.
   - Step 1 (Basics): Title & deliverable. Click **Draft from a paragraph** to demonstrate the AI assistant highlighting fields needing input.
   - Step 2 (Criteria): Add acceptance criteria checkboxes.
   - Step 3 (Skills): Select required skills from the controlled vocabulary with weight levels.
   - Step 4 (Effort & Timeline): Drag the accessible effort slider (1-20 hours) and select due date.
   - Step 5 (Compensation): Review live card preview and publish.
   - **Say**: *"The wizard enforces complete scope definition before publishing. No card, no task."*
4. **Applicant Screening (`/requester/tasks/proj_02/applicants`)**:
   - Open applicants for *Design Flyer for Mental Health Peer Support*.
   - Point out the **Boosted Application** badge, match scores, and student skills.
   - **Say**: *"Requesters see objective skill match ratings and student commitment notes to assign tasks fairly."*
5. **Reviewing Deliverables (`/requester/tasks/proj_01/review`)**:
   - Inspect external deliverable links and revision history counter.
   - Demonstrate the three-dimensional student rating dialog (Quality, Communication, Timeliness).

### Part B: Campus Administration & Governance
1. **Switch Role**:
   - Log out or navigate to `/login` and click **Admin** (`admin@skillbridge.edu`).
2. **Moderator Console (`/admin`)**:
   - **Organisations Tab**: Review pending campus student clubs; open the approval dialog with mandatory administrative review notes.
   - **Reports Tab**: Inspect reported content or student dispute flags.
   - **Audit Log Tab**: Point to the tamper-evident chronological ledger of actions taken by campus moderators.
   - **Stats Tab**: View real-time Recharts visualizations showing tasks by lifecycle status, token circulation metrics, and AI usage telemetry.
   - **Say**: *"Campus administrators retain complete governance, ensuring academic integrity, reviewing club accreditations, and monitoring token circulation."*

---

## 4. If Something Goes Wrong (Demo Troubleshooting)

| Issue | Cause | Immediate Resolution |
| :--- | :--- | :--- |
| **Page appears blank or data fails to load** | Browser extension or network interceptor blocked the service worker. | Press `Ctrl + Shift + R` (or `Cmd + Shift + R`) to force a hard reload. Check DevTools console for `[SkillBridge Mock] MSW active`. |
| **Signed in as wrong role / balance out of sync** | Previous demo session left cached query state in browser memory. | Click the avatar dropdown &rarr; **Sign Out** (or navigate to `/login`). Logging out automatically clears the TanStack query cache via `queryClient.clear()`. |
| **"Insufficient Coins" error during demo** | Balance was spent on stakes or premium during earlier steps. | Re-login with the **Student** quick-sign-in button on `/login` to reset Pragati's active wallet balance. |
| **Pages NOT to hard-refresh in Mock Mode** | In mock mode, state updates (such as newly submitted applications or drafted tasks) live in browser memory. | **Avoid hard refreshing mid-wizard** at `/requester/tasks/new` before clicking Save Draft or Publish. In mock mode, refreshing reloads the baseline mock state. |
| **Scroll is too fast / jerky on projector** | High-refresh-rate external display or touchpad calibration. | Use keyboard arrow keys or click the dots on the **Progress Rail** at the right edge of the screen to jump directly to any scene. |

