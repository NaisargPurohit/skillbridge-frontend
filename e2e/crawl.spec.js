import { test, expect } from '@playwright/test';
import { resetMockState, loginAs } from './test-helpers.js';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.__SB_SKIP_INTRO__ = true;
  });
});

/**
 * Checks page layout and accessibility constraints:
 * - Exactly one visible h1
 * - No horizontal scroll at 1366px and 390px
 * - No console errors
 */
async function assertRouteHealth(page, url, { expectedH1, expectedUrl } = {}) {
  const consoleErrors = [];
  const handleConsole = (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      // Ignore harmless MSW or external asset 404s (e.g. mock avatars from unsplash)
      if (!text.includes('Failed to load resource') && !text.includes('favicon')) {
        consoleErrors.push(text);
      }
    }
  };
  page.on('console', handleConsole);

  // 1. Check at desktop viewport (1366x768)
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(url);

  if (expectedUrl) {
    await expect(page).toHaveURL(expectedUrl, { timeout: 10000 });
  }

  // Exactly one visible h1
  const h1sDesktop = page.locator('h1:visible');
  await expect(h1sDesktop).toHaveCount(1, { timeout: 15000 });
  if (expectedH1) {
    await expect(h1sDesktop.first()).toHaveText(expectedH1, { timeout: 15000 });
  }

  // No horizontal scroll at 1366px (allow 1px subpixel tolerance)
  const hasDesktopHScroll = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  });
  expect(hasDesktopHScroll).toBeFalsy();

  // 2. Check at mobile viewport (390x844)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(100);

  // Exactly one visible h1 at mobile
  const h1sMobile = page.locator('h1:visible');
  await expect(h1sMobile).toHaveCount(1, { timeout: 10000 });

  // No horizontal scroll at 390px (allow 1px subpixel tolerance)
  const hasMobileHScroll = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
  });
  expect(hasMobileHScroll).toBeFalsy();

  page.off('console', handleConsole);
  expect(consoleErrors).toEqual([]);
}

test.describe('Route Crawl: Visitor Role', () => {
  test.beforeEach(async ({ page }) => {
    await resetMockState(page, { role: 'visitor' });
  });

  const publicRoutes = [
    { path: '/', expectedH1: /skills meet real work/i },
    { path: '/login', expectedH1: /welcome back/i },
    { path: '/register', expectedH1: /join skillbridge/i },
    { path: '/forgot-password', expectedH1: /reset your password/i },
    { path: '/reset-password', expectedH1: /create new password/i },
    { path: '/about', expectedH1: /skills meet real campus work/i },
    { path: '/faq', expectedH1: /frequently asked questions/i },
    { path: '/terms', expectedH1: /platform terms/i },
    { path: '/privacy', expectedH1: /your privacy/i },
    { path: '/accessibility', expectedH1: /inclusive digital access/i },
    { path: '/contact', expectedH1: /get in touch/i },
    { path: '/passport/pass_maya_01', expectedH1: /passport/i },
    { path: '/students/usr_std_01', expectedH1: /maya lin/i },
  ];

  for (const { path, expectedH1 } of publicRoutes) {
    test(`renders public route ${path}`, async ({ page }) => {
      await assertRouteHealth(page, path, { expectedH1 });
    });
  }

  const devRoutes = [
    { path: '/dev/ui', expectedH1: /skillbridge ui showcase/i },
    { path: '/dev/scroll', expectedH1: /scroll engine/i },
    { path: '/dev/media', expectedH1: /asset manifest & media engine/i },
  ];

  for (const { path, expectedH1 } of devRoutes) {
    test(`handles dev route ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.locator('h1:visible').first().waitFor({ state: 'visible', timeout: 10000 });
      const is404 = (await page.locator('h1:visible').filter({ hasText: /bridge not found|page not found/i }).count()) > 0;
      if (is404) {
        // In production builds, dev routes are tree-shaken and return 404
        await assertRouteHealth(page, path, { expectedH1: /bridge not found|page not found/i });
      } else {
        // In development mode, dev routes render their showcases
        await assertRouteHealth(page, path, { expectedH1 });
      }
    });
  }

  const guardedVisitorRoutes = [
    '/dashboard',
    '/streak',
    '/notifications',
    '/tasks',
    '/tasks/proj_01',
    '/work/proj_01',
    '/profile',
    '/profile/views',
    '/analytics',
    '/roadmap',
    '/tools/resume',
    '/tasks/saved-searches',
    '/premium',
    '/wallet',
    '/requester',
    '/admin',
  ];

  for (const path of guardedVisitorRoutes) {
    test(`guarded route ${path} sends visitor to login`, async ({ page }) => {
      await assertRouteHealth(page, path, {
        expectedUrl: new RegExp(`/login\\?returnTo=`),
        expectedH1: /welcome back/i,
      });
    });
  }

  test('unknown path displays 404 page with single h1', async ({ page }) => {
    await assertRouteHealth(page, '/unknown-route-that-does-not-exist-xyz', {
      expectedH1: /bridge not found|page not found/i,
    });
  });
});

test.describe('Route Crawl: Student Role', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'student');
  });

  const studentRoutes = [
    { path: '/dashboard', expectedH1: /welcome back/i },
    { path: '/streak', expectedH1: /streak calendar/i },
    { path: '/notifications', expectedH1: /notification centre/i },
    { path: '/tasks', expectedH1: /discover micro-tasks/i },
    { path: '/tasks/proj_01' },
    { path: '/work/proj_01', expectedH1: /workspace/i },
    { path: '/profile', expectedH1: /student profile/i },
    { path: '/profile/views', expectedH1: /profile views/i },
    { path: '/analytics', expectedH1: /performance & impact analytics/i },
    { path: '/roadmap', expectedH1: /skill-gap roadmap/i },
    { path: '/tools/resume', expectedH1: /resume & linkedin bullet generator/i },
    { path: '/tasks/saved-searches', expectedH1: /saved searches/i },
    { path: '/premium', expectedH1: /skillbridge premium/i },
    { path: '/wallet', expectedH1: /skillcoin wallet/i },
    { path: '/passport/me' },
  ];

  for (const { path, expectedH1 } of studentRoutes) {
    test(`renders student route ${path}`, async ({ page }) => {
      await assertRouteHealth(page, path, { expectedH1 });
    });
  }

  const guardedStudentRoutes = [
    '/admin',
    '/requester',
    '/requester/organisation',
    '/requester/tasks/new',
    '/requester/tasks/proj_02/applicants',
    '/requester/tasks/proj_03/review',
  ];

  for (const path of guardedStudentRoutes) {
    test(`guarded route ${path} sends student to Access Restricted`, async ({ page }) => {
      await assertRouteHealth(page, path, {
        expectedH1: /access restricted/i,
      });
    });
  }
});

test.describe('Route Crawl: Requester Role', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'requester');
  });

  const requesterRoutes = [
    { path: '/requester', expectedH1: /requester hub/i },
    { path: '/requester/organisation', expectedH1: /organisation verification & profile/i },
    { path: '/requester/tasks/new', expectedH1: /create verified task scope/i },
    { path: '/requester/tasks/proj_02/applicants', expectedH1: /applicants for:/i },
    { path: '/requester/tasks/proj_03/review', expectedH1: /review submission:/i },
  ];

  for (const { path, expectedH1 } of requesterRoutes) {
    test(`renders requester route ${path}`, async ({ page }) => {
      await assertRouteHealth(page, path, { expectedH1 });
    });
  }

  test('admin route sends requester to Access Restricted', async ({ page }) => {
    await assertRouteHealth(page, '/admin', {
      expectedH1: /access restricted/i,
    });
  });
});

test.describe('Route Crawl: Admin Role', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'admin');
  });

  test('renders admin console', async ({ page }) => {
    await assertRouteHealth(page, '/admin', {
      expectedH1: /admin console/i,
    });
  });
});

test.describe('Internal Link Integrity: Footer, Navbar, and Sidebar', () => {
  test('footer internal links resolve to valid pages without dead links', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();

    const internalLinks = await footer.locator('a[href^="/"]').evaluateAll((links) =>
      links.map((a) => a.getAttribute('href')).filter(Boolean)
    );

    const uniqueLinks = [...new Set(internalLinks)];
    for (const href of uniqueLinks) {
      const response = await page.goto(href);
      expect(response?.status()).toBeLessThan(400);
      const h1 = page.locator('h1:visible');
      await expect(h1).toHaveCount(1);
      await expect(h1).not.toHaveText(/page not found/i);
    }
  });

  test('authenticated sidebar links resolve to valid pages without dead links', async ({ page }) => {
    await loginAs(page, 'student');
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    const sidebar = page.locator('aside[aria-label="Sidebar Navigation"]');
    await expect(sidebar).toBeVisible();

    const internalLinks = await sidebar.locator('a[href^="/"]').evaluateAll((links) =>
      links.map((a) => a.getAttribute('href')).filter(Boolean)
    );

    const uniqueLinks = [...new Set(internalLinks)];
    for (const href of uniqueLinks) {
      await page.goto(href);
      await page.waitForLoadState('networkidle');
      const h1 = page.locator('h1:visible');
      await expect(h1).toHaveCount(1);
      await expect(h1).not.toHaveText(/page not found/i);
    }
  });
});
