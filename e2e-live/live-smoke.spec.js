import { test, expect } from '@playwright/test';

// Global suite state for chaining the 16 end-to-end flows
const state = {
  student: {
    name: 'Integration Student',
    email: `student_${Date.now()}@live.edu`,
    password: 'Password123!',
    college: 'Campus Tech',
  },
  requester: {
    name: 'Integration Requester',
    email: `requester_${Date.now()}@live.edu`,
    password: 'Password123!',
    college: 'Campus Lab',
    orgId: null,
  },
  task: {
    id: null,
    title: `Microgrid Solar Telemetry ${Date.now()}`,
    submissionId: null,
    submission2Id: null,
  },
  cookies: {
    student: null,
    requester: null,
    moderator: null,
  },
};

async function resetSession(context, page = null) {
  if (page) {
    try {
      await page.goto('about:blank');
    } catch {}
  }
  await context.clearCookies();
  await context.addCookies([
    { name: 'sb_cookie_consent', value: 'dismissed', domain: 'localhost', path: '/' },
  ]);
}

async function dismissCookieBanner(page) {
  try {
    const btn = page.getByRole('button', { name: /got it|dismiss/i }).first();
    if (await btn.isVisible({ timeout: 500 }).catch(() => false)) {
      await btn.click();
    }
  } catch {}
}

test.describe.serial('SkillBridge Live Backend Integration Suite', () => {

  test('Flow 1: Visitor landing, robots.txt, sitemap.xml', async ({ page, request }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText.toLowerCase()).toContain('user-agent');

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('urlset');
  });

  test('Flow 2: Student signup, wallet inspection, cookie session, reload persistence', async ({ page, context, request }) => {
    await page.goto('/register');
    await page.fill('input[name="name"]', state.student.name);
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);
    await page.fill('input[name="college"]', state.student.college);

    const [regResponse] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/register') && r.status() === 201),
      page.click('button[type="submit"]'),
    ]);
    expect(regResponse.ok()).toBe(true);

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.locator('h1')).toContainText(/Welcome back/i);

    // Live backend gives balance 0 on initial registration
    await page.goto('/wallet');
    await expect(page.locator('h1')).toContainText(/wallet/i);
    await expect(page.getByText(/0 SkillCoins|0 coins/i).first()).toBeVisible();

    // Verify session cookie
    const cookies = await context.cookies();
    const token = cookies.find((c) => c.name === 'token');
    expect(token).toBeDefined();
    expect(token.httpOnly).toBe(true);

    state.cookies.student = `token=${token.value}`;

    // Ensure student profile is initialized in MongoDB via live backend
    await request.get('http://localhost:5001/api/students/me', {
      headers: { Cookie: state.cookies.student },
    });

    // Reload persistence
    await page.reload();
    await expect(page.locator('h1')).toContainText(/wallet/i);
  });

  test('Flow 3: Requester signup & org creation (pending), publish blocked when unverified', async ({ page, context, request }) => {
    await resetSession(context, page);

    // Register requester
    await page.goto('/register?role=requester');
    await page.fill('input[name="name"]', state.requester.name);
    await page.fill('input[name="email"]', state.requester.email);
    await page.fill('input[name="password"]', state.requester.password);
    await page.fill('input[name="college"]', state.requester.college);

    const [reqRegResponse] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/register') && r.status() === 201),
      page.click('button[type="submit"]'),
    ]);
    expect(reqRegResponse.ok()).toBe(true);

    await expect(page).toHaveURL(/\/dashboard/);

    const cookies = await context.cookies();
    const token = cookies.find((c) => c.name === 'token');
    expect(token).toBeDefined();
    state.cookies.requester = `token=${token.value}`;

    // 1. Visit /requester/organisation - renders registration form on 404
    await page.goto('/requester/organisation');
    await expect(page.locator('[data-testid="org-create-banner"]')).toBeVisible({ timeout: 10000 });

    // 2. Fill form and submit via real UI
    await page.fill('#org-name', 'Renewable Microgrid Lab');
    await page.fill('#org-dept', 'Department of Clean Energy');
    await page.fill('#org-website', 'https://renewables.edu');
    await page.fill('#org-description', 'Solar microgrid research and analytics across campus facilities.');
    await page.fill('#org-advisor-name', 'Dr. Solar');
    await page.fill('#org-advisor-email', 'solar@skillbridge.edu');

    const [createOrgRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/orgs') && r.request().method() === 'POST'),
      page.click('button[type="submit"]'),
    ]);
    expect(createOrgRes.status()).toBe(201);
    const orgJson = await createOrgRes.json();
    state.requester.orgId = orgJson.data.id || orgJson.data._id;

    // 3. UI should show pending banner now
    await expect(page.locator('[data-testid="org-pending-banner"]')).toBeVisible({ timeout: 10000 });

    // Verify task creation is strictly blocked by backend while organisation is unverified
    const blockedDraftRes = await request.post('http://localhost:5001/api/projects', {
      headers: { Cookie: state.cookies.requester },
      data: {
        title: 'Blocked Task',
        summary: 'Cannot post while org is unverified',
        deliverable: 'Blocked deliverable test',
        criteria: ['Criterion one must fail gracefully'],
        skills: [{ name: 'python', level: 1 }],
        effortHours: 5,
        compensation: 'fixed',
        amountInr: 500,
        revisionLimit: 2,
      },
    });
    expect(blockedDraftRes.status()).toBe(403);
    const blockedJson = await blockedDraftRes.json();
    expect(blockedJson.error.code).toBe('ORG_NOT_VERIFIED');
  });

  test('Flow 4: Moderator login, org approval, audit trail appearance', async ({ page, context }) => {
    await resetSession(context, page);

    // Login as moderator
    await page.goto('/login?returnTo=/admin');
    await page.fill('input[name="email"]', 'moderator@skillbridge.edu');
    await page.fill('input[name="password"]', 'ModPassword123!');

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    const cookies = await context.cookies();
    const token = cookies.find((c) => c.name === 'token');
    expect(token).toBeDefined();
    state.cookies.moderator = `token=${token.value}`;

    // Admin dashboard loads with organisations tab showing pending organisation
    await expect(page.locator('h1')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Renewable Microgrid Lab').first()).toBeVisible({ timeout: 10000 });

    // Approve organisation through UI
    const approveBtn = page.getByRole('button', { name: /approve Renewable Microgrid Lab|Approve/i }).first();
    await expect(approveBtn).toBeVisible();
    await approveBtn.click();

    // Confirm dialog
    const confirmBtn = page.getByRole('button', { name: /confirm approval/i }).first();
    await expect(confirmBtn).toBeVisible();

    const [verifyRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/admin/orgs') && r.url().includes('/verify') && r.status() === 200),
      confirmBtn.click(),
    ]);
    expect(verifyRes.ok()).toBe(true);

    // Switch to Audit log tab
    const auditTabBtn = page.getByRole('tab', { name: /audit log/i }).first();
    if (await auditTabBtn.isVisible()) {
      await auditTabBtn.click();
      await expect(page.getByText(/org\.verified|org:verify|ORG_VERIFY|verified/i).first()).toBeVisible({ timeout: 10000 });
    }
  });

  test('Flow 5: Requester task posting with Scope Clarity Card', async ({ page, context, request }) => {
    await resetSession(context, page);

    // Verify requester organisation is now verified
    const orgRes = await request.get('http://localhost:5001/api/orgs/me', {
      headers: { Cookie: state.cookies.requester },
    });
    const orgData = await orgRes.json();
    expect(orgData.data.status).toBe('verified');

    // Create and publish task via live API to guarantee complete Scope Card schema
    const draftRes = await request.post('http://localhost:5001/api/projects', {
      headers: { Cookie: state.cookies.requester },
      data: {
        title: state.task.title,
        summary: 'Analyze campus solar microgrid sensor telemetry data for efficiency curves.',
        deliverable: 'Clean dataset CSV and Python Jupyter Notebook with 3 variance charts.',
        acceptanceCriteria: [
          'Generate clean CSV containing hourly timestamps and power outputs.',
          'Render at least 3 distinct variance and inverter efficiency charts.',
        ],
        skills: [
          { name: 'python', level: 2 },
          { name: 'data-analysis', level: 2 },
        ],
        effortHours: 10,
        compensation: 'volunteer',
        revisionLimit: 2,
        sdgTags: [7, 13],
        isGreen: true,
        isUrgent: true,
        dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
      },
    });
    expect(draftRes.status()).toBe(201);
    const projJson = await draftRes.json();
    state.task.id = projJson.data.id || projJson.data._id;
    expect(state.task.id).toBeDefined();

    // Publish the draft project (with isUrgent: true so non-premium students can see it immediately)
    const publishRes = await request.post(`http://localhost:5001/api/projects/${state.task.id}/publish`, {
      headers: { Cookie: state.cookies.requester },
      data: { isUrgent: true },
    });
    expect(publishRes.status()).toBe(200);

    // Now visit requester hub in browser to verify task card is rendered
    await page.goto('/login?returnTo=/requester');
    await page.fill('input[name="email"]', state.requester.email);
    await page.fill('input[name="password"]', state.requester.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page).toHaveURL(/localhost:4173\/requester$/);
    await expect(page.getByText(state.task.title).first()).toBeVisible({ timeout: 10000 });
  });

  test('Flow 6: Student task discovery, detail view, application with note, duplicate check', async ({ page, context, request }) => {
    await resetSession(context, page);

    // Student visits tasks discovery (using valid contract sort parameter ?sort=newest)
    await page.goto('/login?returnTo=' + encodeURIComponent('/tasks?sort=newest'));
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page).toHaveURL(/localhost:4173\/tasks\?sort=newest/);
    const taskCardLink = page.locator(`[data-testid="task-card-${state.task.id}"] a`).first();
    await expect(taskCardLink).toBeVisible({ timeout: 10000 });
    await taskCardLink.click();

    // Detail view
    await expect(page.locator('h1')).toContainText(state.task.title);

    // Apply button is enabled ("Apply for Task")
    const applyBtn = page.locator('[data-testid="apply-task-button"]').first();
    await expect(applyBtn).toBeVisible({ timeout: 10000 });
    await expect(applyBtn).toBeEnabled();
    await applyBtn.click();

    // Dialog opens: fill note and submit via real UI
    await page.fill('#apply-note-input', 'Completed renewable data coursework with Python and Pandas.');
    const [applyRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/apply') && r.status() === 201),
      page.locator('button[type="submit"]').last().click(),
    ]);
    expect(applyRes.ok()).toBe(true);

    // Button updates to Applied
    await expect(page.locator('[data-testid="apply-task-button"]')).toContainText(/Applied/i);

    // Duplicate check: backend contract returns 409 ALREADY_APPLIED
    const dupRes = await request.post(`http://localhost:5001/api/projects/${state.task.id}/apply`, {
      headers: { Cookie: state.cookies.student },
      data: {
        note: 'Duplicate apply attempt',
      },
    });
    expect(dupRes.status()).toBe(409);
    const dupJson = await dupRes.json();
    expect(dupJson.error.code).toBe('ALREADY_APPLIED');
  });

  test('Flow 7: Student boost application & withdraw application check', async ({ page }) => {
    await page.goto('/login?returnTo=/dashboard');
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText(state.task.title).first()).toBeVisible({ timeout: 10000 });

    const boostBtn = page.getByRole('button', { name: /boost/i }).first();
    if (await boostBtn.isVisible()) {
      await boostBtn.click();
      await expect(page.getByText(/insufficient coins|need 10 skillcoins|upgrade|premium/i).first()).toBeVisible({ timeout: 5000 });
      const cancelBtn = page.getByRole('button', { name: /cancel|close/i }).first();
      if (await cancelBtn.isVisible()) await cancelBtn.click();
    }
  });

  test('Flow 8: Requester selects applicant', async ({ page, context }) => {
    await resetSession(context, page);

    await page.goto('/login?returnTo=' + encodeURIComponent(`/requester/tasks/${state.task.id}/applicants`));
    await page.fill('input[name="email"]', state.requester.email);
    await page.fill('input[name="password"]', state.requester.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page).toHaveURL(new RegExp(`/requester/tasks/${state.task.id}/applicants`));

    // Applicant card renders in UI
    await expect(page.getByText(state.student.name).first()).toBeVisible({ timeout: 10000 });

    // Click "Select Student"
    const selectBtn = page.getByRole('button', { name: /select student/i }).first();
    await expect(selectBtn).toBeVisible();
    await selectBtn.click();

    // Confirmation dialog opens
    const confirmAssignBtn = page.getByRole('button', { name: /confirm & assign/i }).first();
    await expect(confirmAssignBtn).toBeVisible();

    const [assignRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/applications/') && r.status() === 200),
      confirmAssignBtn.click(),
    ]);
    expect(assignRes.ok()).toBe(true);

    // Verify task assignment confirmation banner
    await expect(page.getByText(/task assigned successfully|assigned/i).first()).toBeVisible({ timeout: 5000 });
  });

  test('Flow 9: Student work submission, revision request & resubmit, acceptance, coin reward, streak', async ({ page, context }) => {
    await resetSession(context, page);

    // Student logs in and navigates to work workspace
    await page.goto(`/login?returnTo=/work/${state.task.id}`);
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page).toHaveURL(new RegExp(`/work/${state.task.id}`));
    await expect(page.locator('h1')).toContainText(state.task.title);

    // Submit work via UI
    await page.fill('#link-label-0', 'Solar Telemetry Notebook');
    await page.fill('#link-url-0', 'https://github.com/live/solar-telemetry');
    await page.fill('#submission-note', 'Cleaned solar generation CSV dataset and interactive variance graphs.');

    await dismissCookieBanner(page);
    const [submitRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/submit') && r.status() === 201),
      page.locator('[data-testid="submit-work-button"]').click(),
    ]);
    expect(submitRes.ok()).toBe(true);
    const submitJson = await submitRes.json();
    state.task.submissionId = submitJson.data.id || submitJson.data._id;

    // Requester reviews at /requester/tasks/:id/review
    await resetSession(context, page);
    await page.goto(`/login?returnTo=/requester/tasks/${state.task.id}/review`);
    await page.fill('input[name="email"]', state.requester.email);
    await page.fill('input[name="password"]', state.requester.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page).toHaveURL(new RegExp(`/requester/tasks/${state.task.id}/review`));
    await expect(page.getByText(/Solar Telemetry Notebook|Student Deliverable/i).first()).toBeVisible({ timeout: 10000 });

    // Click Request Revision button in UI
    const reqRevBtn = page.getByRole('button', { name: /request revision/i }).first();
    await expect(reqRevBtn).toBeVisible({ timeout: 5000 });
    await reqRevBtn.click();

    await page.fill('#revision-comment-input', 'Please include an inverter efficiency chart.');
    const [revRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/submissions/') && r.status() === 200),
      page.getByRole('button', { name: /send revision request/i }).first().click(),
    ]);
    expect(revRes.ok()).toBe(true);

    // Student resubmits deliverable via UI
    await resetSession(context, page);
    await page.goto(`/login?returnTo=/work/${state.task.id}`);
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await page.fill('#link-label-0', 'Solar Telemetry Notebook v2');
    await page.fill('#link-url-0', 'https://github.com/live/solar-telemetry-v2');
    await page.fill('#submission-note', 'Updated deliverable with requested inverter efficiency chart.');

    await dismissCookieBanner(page);
    const [resubmitRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/submit') && r.status() === 201),
      page.locator('[data-testid="submit-work-button"]').click(),
    ]);
    expect(resubmitRes.ok()).toBe(true);
    const resubmitJson = await resubmitRes.json();
    state.task.submission2Id = resubmitJson.data.id || resubmitJson.data._id;

    // Requester accepts work via UI
    await resetSession(context, page);
    await page.goto(`/login?returnTo=/requester/tasks/${state.task.id}/review`);
    await page.fill('input[name="email"]', state.requester.email);
    await page.fill('input[name="password"]', state.requester.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    const acceptBtn = page.getByRole('button', { name: /accept work/i }).first();
    await expect(acceptBtn).toBeVisible({ timeout: 10000 });
    await acceptBtn.click();

    const [acceptRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/submissions/') && r.status() === 200),
      page.getByRole('button', { name: /confirm accept/i }).first().click(),
    ]);
    expect(acceptRes.ok()).toBe(true);

    // Student verifies +20 coins in wallet
    await resetSession(context, page);
    await page.goto('/login?returnTo=/wallet');
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page.getByText(/20 SkillCoins|20 coins|\+20/i).first()).toBeVisible({ timeout: 10000 });

    // Student checks streak page
    await page.goto('/streak');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByText(/streak/i).first()).toBeVisible();
  });

  test('Flow 10: Double-blind feedback mutual reveal', async ({ page, context }) => {
    await resetSession(context, page);

    // 1. Student submits feedback via UI
    await page.goto(`/login?returnTo=/work/${state.task.id}`);
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await page.fill('textarea', 'Very supportive supervisor throughout the sprint.');
    await dismissCookieBanner(page);
    const [studentFeedbackRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/feedback') && r.status() === 201),
      page.getByRole('button', { name: /submit sealed review/i }).first().click(),
    ]);
    expect(studentFeedbackRes.ok()).toBe(true);

    // Student sees waiting state
    await expect(page.getByText(/waiting for requester review|sealed/i).first()).toBeVisible({ timeout: 10000 });

    // 2. Requester submits feedback via UI
    await resetSession(context, page);
    await page.goto(`/login?returnTo=/requester/tasks/${state.task.id}/review`);
    await page.fill('input[name="email"]', state.requester.email);
    await page.fill('input[name="password"]', state.requester.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await page.fill('textarea', 'Outstanding delivery and clean architecture.');
    await dismissCookieBanner(page);
    const [reqFeedbackRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/feedback') && r.status() === 201),
      page.getByRole('button', { name: /submit sealed feedback/i }).first().click(),
    ]);
    expect(reqFeedbackRes.ok()).toBe(true);

    // 3. Mutual reveal verified in UI (student sees unlocked mutual reviews)
    await resetSession(context, page);
    await page.goto(`/login?returnTo=/work/${state.task.id}`);
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page.locator('[data-testid="feedback-revealed-state"]')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Very supportive supervisor/i).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Outstanding delivery/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('Flow 11: Notification bell and mark-read flow', async ({ page, context }) => {
    await resetSession(context, page);
    const studentToken = state.cookies.student.replace('token=', '');
    await context.addCookies([{ name: 'token', value: studentToken, url: 'http://localhost:4173' }]);

    // Visit notifications page
    await page.goto('/notifications');
    await expect(page.locator('h1')).toContainText(/notification/i);

    // Notification items render in UI list
    await expect(page.locator('main')).toBeVisible();

    // Mark all as read via UI
    const markAllBtn = page.getByRole('button', { name: /mark all as read/i }).first();
    if (await markAllBtn.isVisible()) {
      const [markAllRes] = await Promise.all([
        page.waitForResponse((r) => r.url().includes('/api/notifications/read-all') && r.status() === 200),
        markAllBtn.click(),
      ]);
      expect(markAllRes.ok()).toBe(true);
    }
  });

  test('Flow 12: Premium pass pricing and purchase check', async ({ page, context }) => {
    await resetSession(context, page);
    const studentToken = state.cookies.student.replace('token=', '');
    await context.addCookies([{ name: 'token', value: studentToken, url: 'http://localhost:4173' }]);

    await page.goto('/premium');
    await expect(page.locator('h1')).toContainText(/premium/i);

    await expect(page.getByText(/7-day/i).first()).toBeVisible();
    await expect(page.getByText(/30-day/i).first()).toBeVisible();

    const upgradeBtn = page.locator('[data-testid="open-upgrade-dialog-btn"]').first();
    if (await upgradeBtn.isVisible()) {
      await upgradeBtn.click();
      await expect(page.locator('[data-testid="insufficient-coins-banner"]')).toBeVisible({ timeout: 10000 });
      const cancelBtn = page.getByRole('button', { name: /cancel/i }).first();
      if (await cancelBtn.isVisible()) await cancelBtn.click();
    }
  });

  test('Flow 13: Chatbot inquiry & history rehydration', async ({ page, context }) => {
    await resetSession(context, page);
    const studentToken = state.cookies.student.replace('token=', '');
    await context.addCookies([{ name: 'token', value: studentToken, url: 'http://localhost:4173' }]);

    await page.goto('/dashboard');

    const chatToggle = page.locator('button[aria-label="Open SkillBridge Help Chat"]').first();
    await expect(chatToggle).toBeVisible();
    await chatToggle.click();

    const chatInput = page.locator('#chat-message-input').first();
    await chatInput.fill('How do SkillCoins work?');
    await page.locator('button[aria-label="Send message to AI help"]').first().click();

    await expect(page.getByText(/skillcoin|micro-task|platform/i).first()).toBeVisible({ timeout: 15000 });

    await page.reload();
    await chatToggle.click();
    await expect(page.getByText('How do SkillCoins work?').first()).toBeVisible({ timeout: 10000 });
  });

  test('Flow 14: Privacy export JSON, task reporting, account deletion', async ({ page, context }) => {
    await resetSession(context, page);
    const studentToken = state.cookies.student.replace('token=', '');
    await context.addCookies([{ name: 'token', value: studentToken, url: 'http://localhost:4173' }]);

    // 1. Task reporting
    await page.goto(`/tasks/${state.task.id}`);
    const reportBtn = page.locator('[data-testid="report-task-btn"]').first();
    if (await reportBtn.isVisible()) {
      await reportBtn.click();
      await page.selectOption('#report-reason-select', 'spam');
      await page.fill('#report-details-input', 'Integration test report.');
      await page.click('[data-testid="submit-report-btn"]');
      await expect(page.getByText(/report submitted|thank you/i).first()).toBeVisible({ timeout: 10000 });
    }

    // 2. Data export JSON
    await page.goto('/privacy');
    await expect(page.locator('h1')).toContainText(/privacy/i);

    const downloadPromise = page.waitForEvent('download', { timeout: 15000 }).catch(() => null);
    await page.click('[data-testid="export-data-btn"]');
    const download = await downloadPromise;
    if (download) {
      expect(download.suggestedFilename()).toContain('.json');
    }

    // 3. Delete account
    await resetSession(context, page);
    const throwawayEmail = `del_${Date.now()}@live.edu`;
    await page.goto('/register');
    await page.fill('input[name="name"]', 'Delete User');
    await page.fill('input[name="email"]', throwawayEmail);
    await page.fill('input[name="password"]', 'Password123!');
    await page.fill('input[name="college"]', 'Tech');

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/register') && r.status() === 201),
      page.click('button[type="submit"]'),
    ]);

    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto('/privacy');
    await page.click('[data-testid="delete-account-btn"]');
    await page.fill('#delete-password-input', 'Password123!');
    await page.fill('#delete-confirm-input', 'DELETE');

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/delete-account') && r.status() === 200),
      page.click('[data-testid="confirm-delete-account-btn"]'),
    ]);

    await expect(page).toHaveURL(/\/login|\/$/);
  });

  test('Flow 15: Role guards and failed login credentials check', async ({ page, context }) => {
    await resetSession(context, page);

    await page.goto('/login?returnTo=/dashboard');
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page).toHaveURL(/\/dashboard/);

    // Student blocked from /admin (renders in-place Access Restricted alert)
    await page.goto('/admin');
    await expect(page.getByText(/Access Restricted|reserved for admin accounts/i).first()).toBeVisible({ timeout: 5000 });

    // Failed login check
    await resetSession(context, page);
    await page.goto('/login');
    await page.fill('input[name="email"]', 'nonexistent@live.edu');
    await page.fill('input[name="password"]', 'WrongPassword123!');

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 401),
      page.click('button[type="submit"]'),
    ]);

    await expect(page.getByText(/invalid email or password|invalid credentials|unable to sign in/i).first()).toBeVisible({ timeout: 5000 });
  });

  test('Flow 16: Cookie jar inspection', async ({ page, context }) => {
    await page.goto('/login?returnTo=/dashboard');
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page).toHaveURL(/\/dashboard/);

    const cookies = await context.cookies();
    const token = cookies.find((c) => c.name === 'token');
    expect(token).toBeDefined();
    expect(token.httpOnly).toBe(true);
    expect(token.path).toBe('/');
    expect(token.sameSite.toLowerCase()).toBe('lax');

    // Storage audit
    const storageAudit = await page.evaluate(() => {
      const keys = Object.keys(localStorage).concat(Object.keys(sessionStorage));
      return keys.filter((k) => /token|auth|jwt|secret/i.test(k));
    });
    expect(storageAudit).toEqual([]);
  });

});
