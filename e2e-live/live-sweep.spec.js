import { test, expect } from '@playwright/test';

const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/about',
  '/faq',
  '/terms',
  '/privacy',
  '/accessibility',
  '/contact',
  '/passport/me',
  '/nonexistent-404',
];

const AUTH_ROUTES = [
  '/dashboard',
  '/streak',
  '/notifications',
  '/tasks',
  '/tasks/saved-searches',
  '/profile',
  '/profile/views',
  '/analytics',
  '/roadmap',
  '/tools/resume',
  '/premium',
  '/wallet',
  '/requester',
  '/requester/organisation',
  '/requester/tasks/new',
  '/admin',
];

async function attachSweepGuards(page, { role, allowOrg404 = false }) {
  const pageErrors = [];
  const consoleErrors = [];
  const badHttp = [];

  page.on('pageerror', (err) => {
    pageErrors.push(err?.message || String(err));
  });

  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    // Allow-list expected unauthenticated GET /api/me 401 on logged-out pages or initial auth probe before login
    if (text.includes('status of 401')) {
      return;
    }
    // Allow-list expected 404 on /api/orgs/me for fresh requester without an org
    if (allowOrg404 && text.includes('status of 404')) {
      return;
    }
    consoleErrors.push(text);
  });

  page.on('response', async (res) => {
    const url = res.url();
    if (!url.includes('/api/')) return;
    const status = res.status();
    if (status < 400) return;

    const method = res.request().method();
    const pathname = new URL(url).pathname;

    if (method === 'GET' && pathname === '/api/me' && status === 401) {
      return;
    }
    if (allowOrg404 && method === 'GET' && pathname === '/api/orgs/me' && status === 404) {
      return;
    }
    const body = await res.text().catch(() => '');
    badHttp.push(`${method} ${pathname} -> ${status}: ${body.slice(0, 180)}`);
  });

  return {
    assertClean: (label) => {
      expect(pageErrors, `Uncaught pageerror on ${label}`).toEqual([]);
      expect(consoleErrors, `Console error on ${label}`).toEqual([]);
      expect(badHttp, `Unexpected 4xx/5xx on ${label}`).toEqual([]);
    },
  };
}

const FORBIDDEN_DEV_TEXTS = [
  'Mock Verification Switcher',
  'DEV/Demo only',
  'Demo only',
  'Set Verified',
  'Set Pending',
  'Set Rejected',
];

async function visitAndAssertClean(page, route, label, guard) {
  await page.goto(route, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const bodyText = await page.locator('body').innerText();
  if (bodyText.includes("Something didn't go as planned")) {
    guard?.assertClean(label);
  }
  expect(bodyText, `Error boundary on ${label}`).not.toContain("Something didn't go as planned");
  expect(bodyText, `Access Denied toast on ${label}`).not.toContain('Access Denied');
  expect(bodyText, `Access forbidden toast on ${label}`).not.toContain('Access forbidden');
  for (const forbidden of FORBIDDEN_DEV_TEXTS) {
    expect(bodyText, `Forbidden dev-only text "${forbidden}" on ${label}`).not.toContain(
      forbidden
    );
  }
}

test.describe('Live Route & Role Sweep (Round 12)', () => {
  test('logged_out: all public routes and auth redirects produce zero errors', async ({ page }) => {
    const guard = await attachSweepGuards(page, { role: 'logged_out' });
    for (const route of [...PUBLIC_ROUTES, '/dashboard', '/tasks', '/profile']) {
      await visitAndAssertClean(page, route, `logged_out ${route}`);
    }
    guard.assertClean('logged_out sweep');
  });

  test('student (premium): all routes + profile save + roadmap + resume + chat', async ({
    page,
    request,
  }) => {
    const email = `sweep_stu_${Date.now()}@live.edu`;
    const guard = await attachSweepGuards(page, { role: 'student' });

    await page.goto('/register');
    await page.fill('input[name="name"]', 'Sweep Student');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', 'Password123!');
    await page.fill('input[name="college"]', 'BMS College');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard', { timeout: 15000 });

    const cookies = await page.context().cookies();
    const tokenCookie = cookies.find((c) => c.name === 'token');
    const cookieHeader = tokenCookie ? `token=${tokenCookie.value}` : '';

    // Forward POST /api/premium/purchase to avoid cross-origin Idempotency-Key CORS preflight
    await page.route('**/api/premium/purchase', async (route) => {
      const req = route.request();
      if (req.method() !== 'POST') return route.continue();
      const headers = req.headers();
      const apiRes = await request.post('http://localhost:5001/api/premium/purchase', {
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': headers['idempotency-key'] || '',
          Cookie: cookieHeader,
        },
        data: req.postDataJSON(),
      });
      await route.fulfill({
        status: apiRes.status(),
        contentType: 'application/json',
        body: await apiRes.text(),
      });
    });

    await page.goto('/premium');
    await page.locator('[data-testid="open-upgrade-dialog-btn"]').first().click();
    const purchaseBtn = page.getByTestId('purchase-pass-btn');
    await expect(purchaseBtn).toBeEnabled({ timeout: 5000 });
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/premium/purchase') && r.status() === 200),
      purchaseBtn.click(),
    ]);

    for (const route of [...PUBLIC_ROUTES, ...AUTH_ROUTES]) {
      await visitAndAssertClean(page, route, `student ${route}`, guard);
    }

    // Exercise Profile save
    await page.goto('/profile', { waitUntil: 'networkidle' });
    await page.fill('textarea[name="bio"], #profile-bio, textarea', 'Building accessible campus micro-work apps.').catch(() => {});
    const saveBtn = page.locator('button[type="submit"]:has-text("Save")').first();
    if (await saveBtn.count()) {
      await saveBtn.click();
      await page.waitForTimeout(500);
    }

    // Exercise Help Chat
    await page.locator('button[aria-label="Open SkillBridge Help Chat"]').first().click();
    await page.fill('#chat-message-input', 'How do SkillCoins work?');
    await page.click('button[aria-label="Send message to AI help"]');
    await page.waitForTimeout(800);
    const chatText = await page.getByTestId('chat-panel').innerText();
    expect(chatText).not.toContain('I cannot provide medical, legal, financial, or tax advice.');

    guard.assertClean('student sweep');
  });

  test('requester: all routes including /tasks produce zero 403s or Access Denied toasts', async ({
    page,
  }) => {
    const email = `sweep_req_${Date.now()}@live.edu`;
    const guard = await attachSweepGuards(page, { role: 'requester', allowOrg404: true });

    await page.goto('/register?role=requester');
    await page.fill('input[name="name"]', 'Sweep Requester');
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', 'Password123!');
    await page.fill('input[name="college"]', 'BMS Lab');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(1500);

    for (const route of AUTH_ROUTES) {
      await visitAndAssertClean(page, route, `requester ${route}`);
    }

    guard.assertClean('requester sweep');
  });

  test('admin (moderator): all routes produce zero 403s or Access Denied toasts', async ({
    page,
  }) => {
    const guard = await attachSweepGuards(page, { role: 'admin' });

    await page.goto('/login');
    await page.fill('input[name="email"]', 'moderator@skillbridge.edu');
    await page.fill('input[name="password"]', 'ModPassword123!');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(1500);

    for (const route of AUTH_ROUTES) {
      await visitAndAssertClean(page, route, `admin ${route}`);
    }

    guard.assertClean('admin sweep');
  });
});
