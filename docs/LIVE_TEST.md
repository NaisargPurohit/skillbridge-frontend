# SkillBridge Live Backend Integration Testing Guide

This guide describes how to run the end-to-end live backend test suite (`e2e-live/live-smoke.spec.js`, 21 flows) against the real SkillBridge backend repository.

---

## 1. Architecture & Design Principles

The live integration testing suite verifies that the frontend correctly interfaces with the real Node/Express backend contract without MSW mocks.

- **Zero Database Persistence**: The backend runs against an isolated, in-memory MongoDB replica set (`MongoMemoryReplSet` with the wiredTiger engine), initialized from the backend's own `node_modules`.
- **Zero Mock LLM/External Traffic**: `LLM_PROVIDER=mock`, `CAPTCHA_PROVIDER=mock`, `EMAIL_PROVIDER=mock` ensure deterministic and instant responses without consuming API quota.
- **Strict UI Driving & `apiGuard` Fixture**: All core flows (registration, organization setup & rejection/resubmission, task discovery, application, boost, withdraw, review, resubmission, acceptance, mutual feedback, notifications, chat, report, privacy export/delete, rate-limit, and all 7 admin tabs) interact strictly through real form inputs, button clicks, and DOM assertions. Every flow uses the shared `e2e-live/fixtures.js` (`apiGuard`) which fails on any `console.error`, `pageerror`, failed network request, or unexpected 4xx/5xx from `localhost:5001` (unless explicitly expected via `expectError(status, code)`), and writes the deduplicated API call log to `e2e-live/.last-run-api.txt` (git-ignored).
- **Test-Only Coin Helper (Port 5002)**: The external launcher (`$env:TEMP\sb-live\launch.mjs`) also exposes a local test-only endpoint on `http://127.0.0.1:5002/test/credit-coins` calling the backend's `ledgerService.earn` directly in memory for flows that require specific coin balances (e.g. paid task stakes, boosts, and premium purchases).

---

## 2. Prerequisites

1. **Frontend repository**: Active on `c:\Users\Naisarg\Desktop\frontend\skillbridge-frontend` on branch `feat/live-wiring`.
2. **Backend repository**: Available at `C:\Users\Naisarg\Desktop\skillbridge-backend` (read-only, tag `release-v1`).
3. **Node.js**: v20+ or v24+.

---

## 3. Step-by-Step Execution Guide (PowerShell)

Execute the following commands in order from PowerShell in the frontend root:

### Step 1: Build Frontend for Live Mode
```powershell
$env:VITE_API_URL = "http://localhost:5001/api"
$env:VITE_USE_MOCKS = "false"
$env:VITE_DEMO_MODE = "false"
npm run build
```

### Step 2: Prepare & Start the Backend Launcher Daemon
Create and launch the background launcher script outside both repositories (in `$env:TEMP\sb-live\launch.mjs`):

```powershell
New-Item -ItemType Directory -Force -Path "$env:TEMP\sb-live"

@'
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const backendPath = 'C:/Users/Naisarg/Desktop/skillbridge-backend';

// 1. Start in-memory replica set
const { MongoMemoryReplSet } = require(path.join(backendPath, 'node_modules/mongodb-memory-server'));
console.log('[Launcher] Starting MongoMemoryReplSet (wiredTiger)...');
const replSet = await MongoMemoryReplSet.create({
  replSet: { count: 1, storageEngine: 'wiredTiger' },
});
const mongoUri = replSet.getUri();
console.log('[Launcher] MongoMemoryReplSet URI:', mongoUri);

// 2. Set backend configuration
process.env.MONGO_URI = mongoUri;
process.env.PORT = '5001';
process.env.NODE_ENV = 'development';
process.env.CLIENT_ORIGIN = 'http://localhost:4173';
process.env.JWT_SECRET = 'throwaway_jwt_secret_for_e2e_testing_min_32_chars_12345';
process.env.MODERATOR_EMAIL = 'moderator@skillbridge.edu';
process.env.MODERATOR_PASSWORD = 'ModPassword123!';
process.env.LLM_PROVIDER = 'mock';
process.env.CAPTCHA_PROVIDER = 'mock';
process.env.EMAIL_PROVIDER = 'mock';
process.env.ENABLE_JOBS = 'false';
process.env.TRUST_PROXY = 'false';
process.env.RATE_LIMIT_AUTH_MAX = '500';
process.env.RATE_LIMIT_GLOBAL_MAX = '5000';

// 3. Start Express server
console.log('[Launcher] Starting backend server...');
const serverModuleUrl = pathToFileURL(path.join(backendPath, 'src/server.js')).href;
const { startServer, gracefulShutdown } = await import(serverModuleUrl);
const { app, server } = await startServer();

// 4. Seed initial platform moderator
console.log('[Launcher] Seeding moderator account...');
const seedModuleUrl = pathToFileURL(path.join(backendPath, 'scripts/seedModerator.js')).href;
const { seedModerator } = await import(seedModuleUrl);
await seedModerator();

// 5. Readiness check
const checkReady = () =>
  new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:5001/api/health/ready', (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        if (res.statusCode === 200) resolve(JSON.parse(data));
        else reject(new Error(`Status ${res.statusCode}: ${data}`));
      });
    }).on('error', reject);
  });

for (let i = 0; i < 30; i++) {
  try {
    const res = await checkReady();
    console.log('[Launcher] Backend is READY on port 5001:', res);
    break;
  } catch (err) {
    await new Promise((r) => setTimeout(r, 500));
  }
}
'@ | Set-Content "$env:TEMP\sb-live\launch.mjs"

# Start backend daemon
Start-Process node -ArgumentList "$env:TEMP\sb-live\launch.mjs" -WindowStyle Hidden
Start-Sleep -Seconds 5
```

### Step 3: Start Frontend Preview Server
```powershell
Start-Process npx -ArgumentList "vite", "preview", "--port", "4173" -WindowStyle Hidden
Start-Sleep -Seconds 3
```

### Step 4: Execute Live Playwright Smoke Suite
```powershell
npx playwright test --config=playwright.live.config.js
```

### Step 5: Clean Up Background Processes
```powershell
# Stop processes listening on 5001 and 4173
Get-Process -Name node | Where-Object { $_.CommandLine -like "*5001*" -or $_.CommandLine -like "*4173*" } | Stop-Process -Force
```
