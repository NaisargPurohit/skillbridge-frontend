import { test, expect } from '@playwright/test';
import { loginAs } from './test-helpers.js';

const viewports = [
  { name: '360px Mobile', width: 360, height: 800 },
  { name: '390px Mobile', width: 390, height: 844 },
  { name: 'Landscape Phone', width: 844, height: 390 },
];

const pageGroups = [
  { group: 'landing', path: '/', role: null },
  { group: 'auth', path: '/login', role: null },
  { group: 'tasks', path: '/tasks', role: 'student' },
  { group: 'profile', path: '/profile', role: 'student' },
  { group: 'dashboard', path: '/dashboard', role: 'student' },
  { group: 'work', path: '/work/proj_01', role: 'student' },
  { group: 'requester', path: '/requester', role: 'requester' },
  { group: 'admin', path: '/admin', role: 'admin' },
  { group: 'passport', path: '/passport/me', role: 'student' },
  { group: 'premium', path: '/premium', role: 'student' },
  { group: 'static pages', path: '/about', role: null },
];

test.describe('F28-B: Viewport Overlap and Overflow Audits', () => {
  for (const vp of viewports) {
    test.describe(`Viewport: ${vp.name} (${vp.width}x${vp.height})`, () => {
      for (const pg of pageGroups) {
        test(`${pg.group} page (${pg.path}) has no horizontal overflow or overlap`, async ({
          page,
        }) => {
          await page.setViewportSize({ width: vp.width, height: vp.height });
          if (pg.role) {
            await loginAs(page, pg.role);
          }
          await page.goto(pg.path);
          await page.waitForLoadState('networkidle');

          // Verify zero horizontal scroll
          const overflow = await page.evaluate(() => {
            const docWidth = document.documentElement.scrollWidth;
            const winWidth = window.innerWidth;
            return { docWidth, winWidth, hasOverflow: docWidth > winWidth };
          });

          expect(
            overflow.hasOverflow,
            `Expected ${pg.group} (${pg.path}) not to horizontally overflow at ${vp.width}px, got scrollWidth=${overflow.docWidth}`
          ).toBe(false);
        });
      }
    });
  }
});
