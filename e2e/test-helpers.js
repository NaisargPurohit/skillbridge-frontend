/**
 * Shared Playwright E2E Test Helpers
 */

/**
 * Resets all mock data on the mock service worker and establishes clean role session.
 * @param {import('@playwright/test').Page} page
 * @param {Object} [options]
 * @param {'visitor'|'student'|'requester'|'admin'} [options.role='student']
 * @param {Object} [options.user]
 */
export async function resetMockState(page, options = { role: 'student' }) {
  // Navigate to app origin if not already there
  const currentUrl = page.url();
  if (!currentUrl || !currentUrl.startsWith('http')) {
    await page.goto('/login');
  }

  // Wait for MSW worker to be actively controlling network
  await page.waitForFunction(() => window.__MSW_ACTIVE__ === true, { timeout: 15000 });

  // Ensure MSW Service Worker intercepts reset
  await page.evaluate(async (opts) => {
    const res = await fetch('/api/mock/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(opts || {}),
    });
    if (!res.ok) {
      throw new Error(`Mock reset failed: HTTP ${res.status}`);
    }
  }, options);

  await page.evaluate((opts) => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      const targetRole = opts?.role || 'student';
      document.cookie = `sb_mock_role=${encodeURIComponent(targetRole)}; path=/; max-age=86400; SameSite=Lax`;
      document.cookie = 'sb_cookie_consent=dismissed; path=/; max-age=86400; SameSite=Lax';
    } catch {
      // ignore
    }
  }, options);
}

/**
 * Clean login helper for given role.
 * Sets mock session and navigates to the role's default landing page.
 */
export async function loginAs(page, role = 'student') {
  await resetMockState(page, { role });
  if (role === 'visitor') {
    await page.goto('/');
  } else if (role === 'requester') {
    await page.goto('/requester');
    await page.waitForLoadState('networkidle');
  } else if (role === 'admin') {
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');
  } else {
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
  }
}
