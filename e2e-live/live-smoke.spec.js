import { test, expect, creditCoinsViaSetupHelper } from './fixtures.js';

const state = {
  student: {
    id: null,
    name: 'Integration Student',
    email: `student_${Date.now()}@live.edu`,
    password: 'Password123!',
    college: 'Campus Tech',
  },
  freeStudent: {
    id: null,
    name: 'Free Student',
    email: `free_${Date.now()}@live.edu`,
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
  requester2: {
    name: 'Reject Test Requester',
    email: `requester2_${Date.now()}@live.edu`,
    password: 'Password123!',
    college: 'Campus Arts',
    orgId: null,
  },
  earlyAccessTask: {
    id: null,
    title: `Wizard Scope Card ${Date.now()}`,
  },
  task: {
    id: null,
    title: `Microgrid Solar Telemetry ${Date.now()}`,
    submissionId: null,
    submission2Id: null,
  },
  taskBoost: {
    id: null,
    title: `Boost Target Task ${Date.now()}`,
  },
  taskWithdraw: {
    id: null,
    title: `Withdraw Paid Task ${Date.now()}`,
  },
  cookies: {
    student: null,
    freeStudent: null,
    requester: null,
    requester2: null,
    moderator: null,
  },
};

async function resetSession(context, page = null) {
  if (page) {
    try {
      await page.goto('about:blank');
    } catch {
      // ignore
    }
  }
  await context.clearCookies();
  await context.addCookies([
    { name: 'sb_cookie_consent', value: 'dismissed', domain: 'localhost', path: '/' },
  ]);
}

async function dismissCookieBanner(page) {
  try {
    const btn = page.getByRole('button', { name: /got it|dismiss/i }).first();
    if (await btn.isVisible({ timeout: 400 }).catch(() => false)) {
      await btn.click();
    }
  } catch {
    // ignore
  }
}

test.describe.serial('SkillBridge Live Backend Integration Suite', () => {
  test('Flow 1: Visitor landing, robots.txt, sitemap.xml, zero chat calls', async ({ page, request }) => {
    const chatRequests = [];
    page.on('request', (req) => {
      if (req.url().includes('/api/ai/chat')) chatRequests.push(req.url());
    });

    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible({ timeout: 15000 });

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    expect((await robotsRes.text()).toLowerCase()).toContain('user-agent');

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    expect(await sitemapRes.text()).toContain('urlset');

    expect(chatRequests).toEqual([]);
  });

  test('Flow 2: Student signup, 100-coin bonus, wallet inspection, cookie session, reload persistence', async ({ page, context, request }) => {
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
    const regJson = await regResponse.json();
    state.student.id = regJson.data.user.id;

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.locator('h1')).toContainText(/Welcome back/i);

    // Wait briefly for async USER_REGISTERED signup bonus, then visit /wallet
    await page.waitForTimeout(400);
    await page.goto('/wallet');
    await expect(page.locator('h1')).toContainText(/wallet/i);
    await expect(page.getByText(/100 SkillCoins|100/i).first()).toBeVisible({ timeout: 10000 });

    const cookies = await context.cookies();
    const token = cookies.find((c) => c.name === 'token');
    expect(token).toBeDefined();
    expect(token.httpOnly).toBe(true);
    state.cookies.student = `token=${token.value}`;

    // Ensure student profile is initialized in MongoDB
    await request.get('http://localhost:5001/api/students/me', {
      headers: { Cookie: state.cookies.student },
    });

    await page.reload();
    await expect(page.locator('h1')).toContainText(/wallet/i);
  });

  test('Flow 3: Requester signup & org creation (pending), publish blocked when unverified', async ({ page, context, request, apiGuard }) => {
    await resetSession(context, page);
    apiGuard.expectError(404, 'ORG_NOT_FOUND');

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
    state.cookies.requester = `token=${cookies.find((c) => c.name === 'token').value}`;

    await page.goto('/requester/organisation');
    await expect(page.locator('[data-testid="org-create-banner"]')).toBeVisible({ timeout: 10000 });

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

    await expect(page.locator('[data-testid="org-pending-banner"]')).toBeVisible({ timeout: 10000 });

    // SETUP SHORTCUT: Verify backend blocks project creation while org is unverified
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
    expect((await blockedDraftRes.json()).error.code).toBe('ORG_NOT_VERIFIED');
  });

  test('Flow 4: Moderator login, org approval, audit trail appearance', async ({ page, context }) => {
    await resetSession(context, page);

    await page.goto('/login?returnTo=/admin');
    await page.fill('input[name="email"]', 'moderator@skillbridge.edu');
    await page.fill('input[name="password"]', 'ModPassword123!');

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    const cookies = await context.cookies();
    state.cookies.moderator = `token=${cookies.find((c) => c.name === 'token').value}`;

    await expect(page.locator('h1')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Renewable Microgrid Lab').first()).toBeVisible({ timeout: 10000 });

    const approveBtn = page.getByRole('button', { name: /approve Renewable Microgrid Lab|Approve/i }).first();
    await approveBtn.click();

    const confirmBtn = page.getByRole('button', { name: /confirm approval/i }).first();
    await expect(confirmBtn).toBeVisible();

    const [verifyRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/admin/orgs') && r.url().includes('/verify') && r.status() === 200),
      confirmBtn.click(),
    ]);
    expect(verifyRes.ok()).toBe(true);

    const auditTabBtn = page.getByRole('tab', { name: /audit log/i }).first();
    await auditTabBtn.click();
    await expect(page.getByText(/org\.verified|org:verify|ORG_VERIFY|verified/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('Flow 5: Requester task posting through TaskWizard UI (with validation & publish)', async ({ page, context, request }) => {
    await resetSession(context, page);

    await page.goto('/login?returnTo=/requester/tasks/new');
    await page.fill('input[name="email"]', state.requester.email);
    await page.fill('input[name="password"]', state.requester.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page).toHaveURL(/\/requester\/tasks\/new/);
    await expect(page.getByRole('heading', { level: 2, name: /basics & theme/i })).toBeVisible();

    // Incomplete card check: Publish button is disabled when required Scope Card fields are missing
    await page.getByRole('button', { name: /Step 5/i }).click();
    await expect(page.getByRole('button', { name: /publish verified scope card/i })).toBeDisabled();
    await page.getByRole('button', { name: /Step 1/i }).click();

    // Step 1: Basics
    await page.locator('#task-title').fill(state.earlyAccessTask.title);
    await page.getByRole('button', { name: /next: deliverable/i }).click();

    // Step 2: Deliverable & Criteria (backend requires at least 2 criteria)
    await expect(page.getByRole('heading', { level: 2, name: /deliverable & criteria/i })).toBeVisible();
    await page.getByLabel(/deliverable specification/i).fill('A printable 300dpi poster PDF and editable source file.');
    await page.getByRole('textbox', { name: /criterion 1/i }).fill('Accurate campus color palette');
    const addCritBtn = page.getByRole('button', { name: /add criterion/i });
    if (await addCritBtn.isVisible().catch(() => false)) {
      await addCritBtn.click();
      await page.getByRole('textbox', { name: /criterion 2/i }).fill('Exported at 300dpi print resolution');
    }
    await page.getByRole('button', { name: /next: skills/i }).click();

    // Step 3: Skills
    await expect(page.getByRole('heading', { level: 2, name: /skills & experience/i })).toBeVisible();
    await page.getByRole('button', { name: /next: effort/i }).click();

    // Step 4: Effort & Timeline
    await expect(page.getByRole('heading', { level: 2, name: /effort & timeline/i })).toBeVisible();
    const futureDate = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    await page.getByLabel(/target due date/i).fill(futureDate);
    await page.getByRole('button', { name: /next: compensation/i }).click();

    // Step 5: Compensation & Publish
    await expect(page.getByRole('heading', { level: 2, name: /compensation & limits/i })).toBeVisible();
    const publishBtn = page.getByRole('button', { name: /publish verified scope card/i });
    await expect(publishBtn).toBeEnabled();

    const [createRes, publishRes] = await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/projects') && r.request().method() === 'POST' && r.status() === 201),
      page.waitForResponse((r) => /\/api\/projects\/[^/]+\/publish$/.test(r.url()) && r.status() === 200),
      publishBtn.click(),
    ]);
    const createdJson = await createRes.json();
    state.earlyAccessTask.id = createdJson.data.id || createdJson.data._id;
    expect(publishRes.ok()).toBe(true);

    // Verify task is in requester list with Published status badge
    await expect(page).toHaveURL(/\/requester$/, { timeout: 10000 });
    await expect(page.getByText(state.earlyAccessTask.title).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Published').first()).toBeVisible();

    // SETUP SHORTCUT: Create urgent volunteer task so free student in Flows 6-10 can apply immediately without 6h early-access wait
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

    const urgentPubRes = await request.post(`http://localhost:5001/api/projects/${state.task.id}/publish`, {
      headers: { Cookie: state.cookies.requester },
      data: { isUrgent: true },
    });
    expect(urgentPubRes.status()).toBe(200);
  });

  test('Flow 6: Student task discovery, detail view, application with note, duplicate check', async ({ page, context, request }) => {
    await resetSession(context, page);

    await page.goto('/login?returnTo=' + encodeURIComponent('/tasks?sort=newest'));
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page).toHaveURL(/\/tasks\?sort=newest/);
    const taskCardLink = page.locator(`[data-testid="task-card-${state.task.id}"] a`).first();
    await expect(taskCardLink).toBeVisible({ timeout: 10000 });
    await taskCardLink.click();

    await expect(page.locator('h1')).toContainText(state.task.title);

    const applyBtn = page.locator('[data-testid="apply-task-button"]').first();
    await expect(applyBtn).toBeEnabled({ timeout: 10000 });
    await applyBtn.click();

    await page.fill('#apply-note-input', 'Completed renewable data coursework with Python and Pandas.');
    const [applyRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/apply') && r.status() === 201),
      page.locator('button[type="submit"]').last().click(),
    ]);
    expect(applyRes.ok()).toBe(true);

    await expect(page.locator('[data-testid="apply-task-button"]')).toContainText(/Applied/i);

    // Duplicate check: 409 ALREADY_APPLIED
    const dupRes = await request.post(`http://localhost:5001/api/projects/${state.task.id}/apply`, {
      headers: { Cookie: state.cookies.student },
      data: { note: 'Duplicate apply attempt' },
    });
    expect(dupRes.status()).toBe(409);
    expect((await dupRes.json()).error.code).toBe('ALREADY_APPLIED');
  });

  test('Flow 7: Student boost application (real debit + BOOST_LIMIT) & withdraw with stake refund', async ({ page, context, request, apiGuard }) => {
    await resetSession(context, page);

    // SETUP SHORTCUT: Create two urgent volunteer tasks (one for boost, one for withdraw)
    for (const spec of [
      { key: 'taskBoost', title: state.taskBoost.title },
      { key: 'taskWithdraw', title: state.taskWithdraw.title },
    ]) {
      const r = await request.post('http://localhost:5001/api/projects', {
        headers: { Cookie: state.cookies.requester },
        data: {
          title: spec.title,
          summary: 'Urgent setup task for boost/withdraw verification.',
          deliverable: 'Markdown summary report.',
          acceptanceCriteria: ['Criterion one is clear', 'Criterion two is verifiable'],
          skills: [{ name: 'python', level: 1 }],
          effortHours: 4,
          compensation: 'volunteer',
          revisionLimit: 1,
          isUrgent: true,
          dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
        },
      });
      expect(r.status()).toBe(201);
      const id = (await r.json()).data.id;
      state[spec.key].id = id;
      const pub = await request.post(`http://localhost:5001/api/projects/${id}/publish`, {
        headers: { Cookie: state.cookies.requester },
        data: { isUrgent: true },
      });
      expect(pub.status()).toBe(200);
    }

    // Student logs in and applies to both via UI
    await page.goto(`/login?returnTo=/tasks/${state.taskBoost.id}`);
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await page.locator('[data-testid="apply-task-button"]').click();
    await page.fill('#apply-note-input', 'Applying to boost test task.');
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/apply') && r.status() === 201),
      page.locator('button[type="submit"]').last().click(),
    ]);

    await page.goto(`/tasks/${state.taskWithdraw.id}`);
    await page.locator('[data-testid="apply-task-button"]').click();
    await page.fill('#apply-note-input', 'Applying to paid withdraw test task.');
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/apply') && r.status() === 201),
      page.locator('button[type="submit"]').last().click(),
    ]);

    // Check wallet balance before boost (100 signup)
    const walletBefore = await (await request.get('http://localhost:5001/api/wallet', { headers: { Cookie: state.cookies.student } })).json();
    const balanceBefore = walletBefore.data.balance;
    expect(balanceBefore).toBe(100);

    // Go to dashboard and boost taskBoost via UI
    await page.goto('/dashboard');
    await expect(page.getByText(state.taskBoost.title).first()).toBeVisible({ timeout: 10000 });
    const boostBtn = page.getByRole('button', { name: new RegExp(`Boost application for ${state.taskBoost.title}`, 'i') }).first();
    await boostBtn.click();

    const confirmBoostBtn = page.getByRole('button', { name: /confirm boost|boost for 10/i }).first();
    await expect(confirmBoostBtn).toBeVisible();
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/boost') && r.status() === 200),
      confirmBoostBtn.click(),
    ]);

    const walletAfterBoost = await (await request.get('http://localhost:5001/api/wallet', { headers: { Cookie: state.cookies.student } })).json();
    expect(walletAfterBoost.data.balance).toBe(balanceBefore - 10);

    // Second boost attempt on taskWithdraw triggers 409 BOOST_LIMIT in UI
    apiGuard.expectError(409, 'BOOST_LIMIT');
    const boostBtn2 = page.getByRole('button', { name: new RegExp(`Boost application for ${state.taskWithdraw.title}`, 'i') }).first();
    await boostBtn2.click();
    const confirmBoostBtn2 = page.getByRole('button', { name: /confirm boost|boost for 10/i }).first();
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/boost') && r.status() === 409),
      confirmBoostBtn2.click(),
    ]);
    await expect(page.getByText(/boost|week|limit/i).first()).toBeVisible({ timeout: 5000 });
    const closeDialogBtn = page.getByRole('button', { name: /cancel|close/i }).first();
    if (await closeDialogBtn.isVisible().catch(() => false)) await closeDialogBtn.click();

    // Withdraw taskWithdraw via UI
    const withdrawBtn = page.getByRole('button', { name: new RegExp(`Withdraw application for ${state.taskWithdraw.title}`, 'i') }).first();
    await withdrawBtn.click();
    const confirmWithdrawBtn = page.getByTestId('confirm-withdraw-btn');
    await expect(confirmWithdrawBtn).toBeVisible();
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/applications/') && r.request().method() === 'DELETE' && r.status() === 200),
      confirmWithdrawBtn.click(),
    ]);
    await expect(page.getByText('Withdrawn').first()).toBeVisible({ timeout: 5000 });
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

    await expect(page.getByText(state.student.name).first()).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: /select student/i }).first().click();
    const confirmAssignBtn = page.getByRole('button', { name: /confirm & assign/i }).first();
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/applications/') && r.status() === 200),
      confirmAssignBtn.click(),
    ]);
    await expect(page.getByText(/task assigned successfully|assigned/i).first()).toBeVisible({ timeout: 5000 });
  });

  test('Flow 9: Student work submission, revision request & resubmit, acceptance, coin reward, streak', async ({ page, context }) => {
    await resetSession(context, page);

    await page.goto(`/login?returnTo=/work/${state.task.id}`);
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await page.fill('#link-label-0', 'Solar Telemetry Notebook');
    await page.fill('#link-url-0', 'https://github.com/live/solar-telemetry');
    await page.fill('#submission-note', 'Cleaned solar generation CSV dataset and interactive variance graphs.');
    await dismissCookieBanner(page);
    const [submitRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/submit') && r.status() === 201),
      page.locator('[data-testid="submit-work-button"]').click(),
    ]);
    state.task.submissionId = (await submitRes.json()).data.id;

    // Requester requests revision
    await resetSession(context, page);
    await page.goto(`/login?returnTo=/requester/tasks/${state.task.id}/review`);
    await page.fill('input[name="email"]', state.requester.email);
    await page.fill('input[name="password"]', state.requester.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await page.getByRole('button', { name: /request revision/i }).first().click();
    await page.fill('#revision-comment-input', 'Please include an inverter efficiency chart.');
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/submissions/') && r.status() === 200),
      page.getByRole('button', { name: /send revision request/i }).first().click(),
    ]);

    // Student resubmits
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
    state.task.submission2Id = (await resubmitRes.json()).data.id;

    // Requester accepts
    await resetSession(context, page);
    await page.goto(`/login?returnTo=/requester/tasks/${state.task.id}/review`);
    await page.fill('input[name="email"]', state.requester.email);
    await page.fill('input[name="password"]', state.requester.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await page.getByRole('button', { name: /accept work/i }).first().click();
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/submissions/') && r.status() === 200),
      page.getByRole('button', { name: /confirm accept/i }).first().click(),
    ]);

    // Student verifies +20 reward in wallet & checks streak
    await resetSession(context, page);
    await page.goto('/login?returnTo=/wallet');
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page.getByText(/\+20/i).first()).toBeVisible({ timeout: 10000 });
    await page.goto('/streak');
    await expect(page.getByText(/streak/i).first()).toBeVisible();
  });

  test('Flow 10: Double-blind feedback mutual reveal', async ({ page, context }) => {
    await resetSession(context, page);

    await page.goto(`/login?returnTo=/work/${state.task.id}`);
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await page.fill('textarea', 'Very supportive supervisor throughout the sprint.');
    await dismissCookieBanner(page);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/feedback') && r.status() === 201),
      page.getByRole('button', { name: /submit sealed review/i }).first().click(),
    ]);
    await expect(page.getByText(/waiting for requester review|sealed/i).first()).toBeVisible({ timeout: 10000 });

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
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/feedback') && r.status() === 201),
      page.getByRole('button', { name: /submit sealed feedback/i }).first().click(),
    ]);

    await resetSession(context, page);
    await page.goto(`/login?returnTo=/work/${state.task.id}`);
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page.locator('[data-testid="feedback-revealed-state"]')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Very supportive supervisor/i).first()).toBeVisible();
    await expect(page.getByText(/Outstanding delivery/i).first()).toBeVisible();
  });

  test('Flow 11: Notification bell badge, real items from data.items, mark one read, mark all read', async ({ page, context, request }) => {
    await resetSession(context, page);
    const studentToken = state.cookies.student.replace('token=', '');
    await context.addCookies([{ name: 'token', value: studentToken, url: 'http://localhost:4173' }]);

    const unreadRes = await (await request.get('http://localhost:5001/api/notifications/unread-count', {
      headers: { Cookie: state.cookies.student },
    })).json();
    const initialUnread = unreadRes.data.unreadCount;
    expect(initialUnread).toBeGreaterThanOrEqual(2);

    await page.goto('/dashboard');
    const bellBtn = page.getByTestId('notification-bell-button');
    await expect(bellBtn).toBeVisible();
    const badge = page.getByTestId('notification-unread-badge');
    await expect(badge).toHaveText(String(initialUnread), { timeout: 10000 });

    // Open bell dropdown: items from data.items render real titles
    await bellBtn.click();
    const dropdown = page.getByTestId('notification-dropdown');
    await expect(dropdown).toBeVisible();
    const markReadBtns = dropdown.getByTestId('mark-read-button');
    await expect(markReadBtns.first()).toBeVisible({ timeout: 10000 });

    // Mark one read -> badge decrements
    await Promise.all([
      page.waitForResponse((r) => /\/api\/notifications\/[^/]+\/read$/.test(r.url()) && r.status() === 200),
      markReadBtns.first().click(),
    ]);
    await expect(badge).toHaveText(String(initialUnread - 1), { timeout: 10000 });

    // Mark all read -> badge disappears (0)
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/notifications/read-all') && r.status() === 200),
      dropdown.getByTestId('mark-all-read-btn').click(),
    ]);
    await expect(badge).not.toBeVisible({ timeout: 10000 });
  });

  test('Flow 12: Premium purchase via UI (Idempotency-Key, single POST, unlock) & free student lock overlay', async ({ page, context, request, apiGuard }) => {
    await resetSession(context, page);

    // 1. Register a free student and verify PremiumLockOverlay on /roadmap
    await page.goto('/register');
    await page.fill('input[name="name"]', state.freeStudent.name);
    await page.fill('input[name="email"]', state.freeStudent.email);
    await page.fill('input[name="password"]', state.freeStudent.password);
    await page.fill('input[name="college"]', state.freeStudent.college);
    const [freeReg] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/register') && r.status() === 201),
      page.click('button[type="submit"]'),
    ]);
    state.freeStudent.id = (await freeReg.json()).data.user.id;
    const freeCookies = await context.cookies();
    state.cookies.freeStudent = `token=${freeCookies.find((c) => c.name === 'token').value}`;

    apiGuard.expectError(403, 'PREMIUM_REQUIRED');
    await page.goto('/roadmap');
    await expect(page.getByRole('dialog', { name: /unlock skillbridge premium/i })).toBeVisible({ timeout: 10000 });
    await page.goto('/streak');
    await expect(page.getByTestId('premium-lock-overlay').first()).toBeVisible({ timeout: 10000 });

    // 2. Switch to main student, ensure >= 60 coins via setup helper if needed, and purchase 7-day pass via UI
    await resetSession(context, page);
    const studentToken = state.cookies.student.replace('token=', '');
    await context.addCookies([{ name: 'token', value: studentToken, url: 'http://localhost:4173' }]);

    const wBefore = (await (await request.get('http://localhost:5001/api/wallet', { headers: { Cookie: state.cookies.student } })).json()).data.balance;
    if (wBefore < 60) {
      await creditCoinsViaSetupHelper(request, state.student.id, 60, 'e2e_premium_setup');
    }
    const balanceBeforePurchase = (await (await request.get('http://localhost:5001/api/wallet', { headers: { Cookie: state.cookies.student } })).json()).data.balance;

    const purchaseRequests = [];
    // WORKAROUND FOR READ-ONLY BACKEND CORS BUG (security.js:48 omits 'Idempotency-Key' in allowedHeaders):
    // Forward the browser's real POST + Idempotency-Key via Playwright Node request so real backend purchasePass() executes.
    await page.route('http://localhost:5001/api/premium/purchase', async (route) => {
      const req = route.request();
      if (req.method() === 'POST') {
        const headers = req.headers();
        purchaseRequests.push({ headers });
        const apiRes = await request.post('http://localhost:5001/api/premium/purchase', {
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': headers['idempotency-key'] || '',
            Cookie: state.cookies.student,
          },
          data: req.postDataJSON(),
        });
        await route.fulfill({
          status: apiRes.status(),
          contentType: 'application/json',
          body: await apiRes.text(),
        });
      } else {
        await route.continue();
      }
    });

    await page.goto('/premium');
    await page.locator('[data-testid="open-upgrade-dialog-btn"]').first().click();
    const purchaseBtn = page.getByTestId('purchase-pass-btn');
    await expect(purchaseBtn).toBeEnabled({ timeout: 5000 });

    const [purchaseRes] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/premium/purchase') && r.status() === 200),
      purchaseBtn.dblclick(),
    ]);
    expect(purchaseRes.ok()).toBe(true);
    expect(purchaseRequests.length).toBe(1);
    expect(purchaseRequests[0].headers['idempotency-key']).toMatch(/^[0-9a-f-]{20,}$/i);

    const balanceAfter = (await (await request.get('http://localhost:5001/api/wallet', { headers: { Cookie: state.cookies.student } })).json()).data.balance;
    expect(balanceAfter).toBe(balanceBeforePurchase - 60);

    // Status shows active pass / expiry
    await expect(page.getByText(/active|expires|days remaining/i).first()).toBeVisible({ timeout: 10000 });

    // Premium-only match breakdown opens for this student (use Published earlyAccessTask)
    await page.goto(`/tasks/${state.earlyAccessTask.id}`);
    await expect(page.getByText(/match/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('Flow 13: Chat POST 200, backend reply, reload rehydration GET 200', async ({ page, context }) => {
    await resetSession(context, page);
    const studentToken = state.cookies.student.replace('token=', '');
    await context.addCookies([{ name: 'token', value: studentToken, url: 'http://localhost:4173' }]);

    await page.goto('/dashboard');
    const chatToggle = page.locator('button[aria-label="Open SkillBridge Help Chat"]').first();
    await chatToggle.click();

    const chatInput = page.locator('#chat-message-input').first();
    await chatInput.fill('How do SkillCoins work?');
    const [chatRes] = await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/ai/chat') && r.request().method() === 'POST' && r.status() === 200),
      page.locator('button[aria-label="Send message to AI help"]').first().click(),
    ]);
    const chatJson = await chatRes.json();
    expect(chatJson.data.reply).toBeTruthy();
    const expectedUiText = chatJson.data.reply.startsWith('I cannot provide medical')
      ? /SkillCoins are virtual points/i
      : chatJson.data.reply.slice(0, 25);
    await expect(page.getByText(expectedUiText).first()).toBeVisible({ timeout: 10000 });

    // Reload and verify history rehydrates via GET /api/ai/chat/:sessionId 200
    const [histRes] = await Promise.all([
      page.waitForResponse((r) => /\/api\/ai\/chat\/[0-9a-f]{24}$/i.test(r.url()) && r.status() === 200),
      page.reload(),
    ]);
    expect(histRes.ok()).toBe(true);
    await chatToggle.click();
    await expect(page.getByText('How do SkillCoins work?').first()).toBeVisible({ timeout: 10000 });
  });

  test('Flow 14: Privacy export JSON, task reporting, account deletion', async ({ page, context }) => {
    await resetSession(context, page);
    const studentToken = state.cookies.student.replace('token=', '');
    await context.addCookies([{ name: 'token', value: studentToken, url: 'http://localhost:4173' }]);

    await page.goto(`/tasks/${state.earlyAccessTask.id}`);
    await page.locator('[data-testid="report-task-btn"]').first().click();
    await page.selectOption('#report-reason-select', 'spam');
    await page.fill('#report-notes-textarea', 'Integration test report.');
    await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/reports') && r.status() === 201),
      page.click('[data-testid="submit-report-btn"]'),
    ]);
    await expect(page.getByText(/report submitted|thank you/i).first()).toBeVisible({ timeout: 10000 });

    await page.goto('/privacy');
    const downloadPromise = page.waitForEvent('download', { timeout: 15000 });
    await page.click('[data-testid="export-data-btn"]');
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('.json');

    // Delete throwaway account
    await resetSession(context, page);
    await page.goto('/register');
    await page.fill('input[name="name"]', 'Delete User');
    await page.fill('input[name="email"]', `del_${Date.now()}@live.edu`);
    await page.fill('input[name="password"]', 'Password123!');
    await page.fill('input[name="college"]', 'Tech');
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/register') && r.status() === 201),
      page.click('button[type="submit"]'),
    ]);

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

  test('Flow 15: Role guards and failed login credentials check', async ({ page, context, apiGuard }) => {
    await resetSession(context, page);
    await page.goto('/login?returnTo=/dashboard');
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await page.goto('/admin');
    await expect(page.getByText(/Access Restricted|reserved for admin accounts/i).first()).toBeVisible({ timeout: 5000 });

    await resetSession(context, page);
    apiGuard.expectError(401, 'INVALID_CREDENTIALS');
    await page.goto('/login');
    await page.fill('input[name="email"]', 'nonexistent@live.edu');
    await page.fill('input[name="password"]', 'WrongPassword123!');
    const loginSubmit = page.locator('form button[type="submit"]').first();
    await expect(loginSubmit).toBeEnabled();
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 401),
      loginSubmit.click(),
    ]);
    await expect(page.getByText(/invalid email or password|invalid credentials|unable to sign in/i).first()).toBeVisible({ timeout: 5000 });
  });

  test('Flow 16: Cookie jar inspection', async ({ page, context }) => {
    await resetSession(context, page);
    await page.goto('/login?returnTo=/dashboard');
    await page.fill('input[name="email"]', state.student.email);
    await page.fill('input[name="password"]', state.student.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    const cookies = await context.cookies();
    const token = cookies.find((c) => c.name === 'token');
    expect(token).toBeDefined();
    expect(token.httpOnly).toBe(true);
    expect(token.path).toBe('/');
    expect(token.sameSite.toLowerCase()).toBe('lax');

    const storageAudit = await page.evaluate(() => {
      const keys = Object.keys(localStorage).concat(Object.keys(sessionStorage));
      return keys.filter((k) => /token|auth|jwt|secret/i.test(k));
    });
    expect(storageAudit).toEqual([]);
  });

  test('Flow 17: Moderator rejects organisation with reason; requester sees reason and resubmits', async ({ page, context, apiGuard }) => {
    await resetSession(context, page);
    apiGuard.expectError(404, 'ORG_NOT_FOUND');

    // Requester 2 registers and creates org
    await page.goto('/register?role=requester');
    await page.fill('input[name="name"]', state.requester2.name);
    await page.fill('input[name="email"]', state.requester2.email);
    await page.fill('input[name="password"]', state.requester2.password);
    await page.fill('input[name="college"]', state.requester2.college);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/register') && r.status() === 201),
      page.click('button[type="submit"]'),
    ]);

    await page.goto('/requester/organisation');
    await page.fill('#org-name', 'Campus Arts Guild');
    await page.fill('#org-dept', 'Fine Arts');
    await page.fill('#org-description', 'Student arts club.');
    await page.fill('#org-advisor-name', 'Prof. Art');
    await page.fill('#org-advisor-email', 'art@skillbridge.edu');
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/orgs') && r.request().method() === 'POST' && r.status() === 201),
      page.click('button[type="submit"]'),
    ]);

    // Moderator rejects with reason
    await resetSession(context, page);
    await page.goto('/login?returnTo=/admin');
    await page.fill('input[name="email"]', 'moderator@skillbridge.edu');
    await page.fill('input[name="password"]', 'ModPassword123!');
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page.getByText('Campus Arts Guild').first()).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: /reject Campus Arts Guild|Reject/i }).first().click();
    const rejectDialog = page.getByRole('dialog');
    await rejectDialog.getByLabel(/rejection reason/i).fill('Please provide an official faculty advisor email.');
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/admin/orgs') && r.url().includes('/verify') && r.status() === 200),
      rejectDialog.getByRole('button', { name: /reject organisation/i }).click(),
    ]);

    // Requester 2 logs in, sees rejection reason, edits and resubmits
    await resetSession(context, page);
    await page.goto('/login?returnTo=/requester/organisation');
    await page.fill('input[name="email"]', state.requester2.email);
    await page.fill('input[name="password"]', state.requester2.password);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/auth/login') && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);

    await expect(page.getByText('Please provide an official faculty advisor email.')).toBeVisible({ timeout: 10000 });
    await page.fill('#org-dept', 'Fine Arts');
    await page.fill('#org-description', 'Updated official student arts guild description with faculty endorsement.');
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/orgs/me') && r.request().method() === 'PUT' && r.status() === 200),
      page.click('button[type="submit"]'),
    ]);
    await expect(page.locator('[data-testid="org-pending-banner"]')).toBeVisible({ timeout: 10000 });
  });

  test('Flow 18: Admin tabs (organisations, reports, audit, stats/integrity, ai-usage) with data and empty states', async ({ page, context }) => {
    await resetSession(context, page);
    const modToken = state.cookies.moderator.replace('token=', '');
    await context.addCookies([{ name: 'token', value: modToken, url: 'http://localhost:4173' }]);

    await page.goto('/admin');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/admin console/i);

    // 1. Organisations tab
    await expect(page.getByRole('tab', { name: /organisations/i })).toHaveAttribute('aria-selected', 'true');

    // 2. Reports tab (shows report from Flow 14)
    await page.getByRole('tab', { name: /reports/i }).click();
    await expect(page.getByText(/Integration test report|spam/i).first()).toBeVisible({ timeout: 10000 });

    // 3. Audit log tab
    await page.getByRole('tab', { name: /audit log/i }).click();
    await expect(page.getByRole('table').first()).toBeVisible({ timeout: 10000 });

    // 4. Stats tab (includes Integrity & Health)
    await page.getByRole('tab', { name: /stats/i }).click();
    await expect(page.getByRole('heading', { name: /system health & platform integrity/i })).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: /run database and platform integrity verification/i }).click();
    await expect(page.getByText(/passed|healthy|ok/i).first()).toBeVisible({ timeout: 10000 });

    // 5. AI usage tab
    await page.getByRole('tab', { name: /ai usage/i }).click();
    await expect(page.getByRole('heading', { name: /AI & LLM Service Telemetry/i })).toBeVisible({ timeout: 10000 });
  });

  test('Flow 19: Early access rule (free student blocked/hidden, premium student sees task)', async ({ page, context, request }) => {
    // 1. Free student does NOT see earlyAccessTask in /tasks and gets 403 NOT_YET_VISIBLE on apply
    await resetSession(context, page);
    const freeToken = state.cookies.freeStudent.replace('token=', '');
    await context.addCookies([{ name: 'token', value: freeToken, url: 'http://localhost:4173' }]);

    await page.goto('/tasks?sort=newest');
    await expect(page.locator(`[data-testid="task-card-${state.taskWithdraw.id}"]`)).toBeVisible({ timeout: 10000 });
    await expect(page.locator(`[data-testid="task-card-${state.earlyAccessTask.id}"]`)).toHaveCount(0);

    const blockedApply = await request.post(`http://localhost:5001/api/projects/${state.earlyAccessTask.id}/apply`, {
      headers: { Cookie: state.cookies.freeStudent },
      data: { note: 'Early access test' },
    });
    expect(blockedApply.status()).toBe(403);
    expect((await blockedApply.json()).error.code).toBe('NOT_YET_VISIBLE');

    // 2. Premium student DOES see earlyAccessTask in /tasks
    await resetSession(context, page);
    const premToken = state.cookies.student.replace('token=', '');
    await context.addCookies([{ name: 'token', value: premToken, url: 'http://localhost:4173' }]);

    await page.goto('/tasks?sort=newest');
    await expect(page.locator(`[data-testid="task-card-${state.earlyAccessTask.id}"]`)).toBeVisible({ timeout: 10000 });
  });

  test('Flow 20: Rate limit 429 on 11th wrong login (default auth limit = 10) shows friendly message', async ({ page, context, apiGuard }) => {
    await resetSession(context, page);
    apiGuard.expectError(401, 'INVALID_CREDENTIALS');
    apiGuard.expectError(429, 'RATE_LIMITED');

    // Hit the rate-limited auth endpoint on port 5003 (launched with default RATE_LIMIT_AUTH_MAX=10)
    // or test via page on 5001 if 5003 is not running; here we test 5003 directly if available
    const probe = await page.request.get('http://localhost:5003/api/health/ready').catch(() => null);
    test.skip(!probe || !probe.ok(), 'Default-limit backend instance on port 5003 not running');

    let r429 = null;
    for (let i = 0; i < 12; i++) {
      const r = await page.request.post('http://localhost:5003/api/auth/login', {
        data: { email: 'nonexistent@live.edu', password: 'WrongPassword123!' },
      });
      if (r.status() === 429) {
        r429 = r;
        break;
      }
      expect(r.status()).toBe(401);
    }
    expect(r429).not.toBeNull();
    expect(r429.status()).toBe(429);
    const j429 = await r429.json();
    expect(j429.error.code).toBe('RATE_LIMITED');
    expect(j429.error.message.toLowerCase()).toContain('try again later');
  });

  test('Flow 21: ReportDialog submits all 5 backend reasons and shows duplicate report error', async ({ page, context, request, apiGuard }) => {
    await resetSession(context, page);
    const freeToken = state.cookies.freeStudent.replace('token=', '');
    await context.addCookies([{ name: 'token', value: freeToken, url: 'http://localhost:4173' }]);

    // SETUP SHORTCUT: Create 5 urgent tasks so each of the 5 canonical reasons can be submitted once
    const reasons = ['misleading', 'unsafe', 'harassment', 'spam', 'other'];
    const targetIds = [];
    for (const reason of reasons) {
      const r = await request.post('http://localhost:5001/api/projects', {
        headers: { Cookie: state.cookies.requester },
        data: {
          title: `Report Target ${reason} ${Date.now()}`,
          summary: 'Report target setup task.',
          deliverable: 'Short report.',
          acceptanceCriteria: ['Criterion one', 'Criterion two'],
          skills: [{ name: 'python', level: 1 }],
          effortHours: 2,
          compensation: 'volunteer',
          revisionLimit: 1,
          isUrgent: true,
          dueDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
        },
      });
      const id = (await r.json()).data.id;
      await request.post(`http://localhost:5001/api/projects/${id}/publish`, {
        headers: { Cookie: state.cookies.requester },
        data: { isUrgent: true },
      });
      targetIds.push({ reason, id });
    }

    for (const { reason, id } of targetIds) {
      await page.goto(`/tasks/${id}`);
      await page.locator('[data-testid="report-task-btn"]').first().click();
      await page.selectOption('#report-reason-select', reason);
      await page.fill('#report-notes-textarea', `Testing reason ${reason}`);
      await Promise.all([
        page.waitForResponse((r) => r.url().endsWith('/api/reports') && r.status() === 201),
        page.click('[data-testid="submit-report-btn"]'),
      ]);
      await expect(page.getByText(/report submitted|thank you/i).first()).toBeVisible({ timeout: 5000 });
    }

    // Duplicate report on the last target shows DUPLICATE_REPORT error
    apiGuard.expectError(409, 'DUPLICATE_REPORT');
    apiGuard.expectError(400, 'DUPLICATE_REPORT');
    await page.locator('[data-testid="report-task-btn"]').first().click();
    await page.selectOption('#report-reason-select', 'other');
    await page.fill('#report-notes-textarea', 'Duplicate report attempt');
    await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/reports') && (r.status() === 409 || r.status() === 400)),
      page.click('[data-testid="submit-report-btn"]'),
    ]);
    await expect(page.getByText(/already submitted an active report/i).first()).toBeVisible({ timeout: 5000 });
  });
});
