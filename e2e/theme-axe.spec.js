import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { loginAs, resetMockState } from './test-helpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const axeCorePath = path.resolve(__dirname, '../node_modules/axe-core/axe.min.js');
const screenshotDir = path.join(os.tmpdir(), 'sb-theme-screenshots');

const PUBLIC_ROUTES = [
  { path: '/', slug: 'landing' },
  { path: '/login', slug: 'login' },
  { path: '/register', slug: 'register' },
  { path: '/forgot-password', slug: 'forgot-password' },
  { path: '/reset-password?token=demo', slug: 'reset-password' },
  { path: '/about', slug: 'about' },
  { path: '/faq', slug: 'faq' },
  { path: '/terms', slug: 'terms' },
  { path: '/privacy', slug: 'privacy' },
  { path: '/accessibility', slug: 'accessibility' },
  { path: '/contact', slug: 'contact' },
  { path: '/passport/me', slug: 'passport-me' },
  { path: '/students/stu_01', slug: 'student-public' },
  { path: '/nonexistent-404', slug: 'not-found-404' },
];

const STUDENT_ROUTES = [
  { path: '/dashboard', slug: 'dashboard' },
  { path: '/streak', slug: 'streak' },
  { path: '/notifications', slug: 'notifications' },
  { path: '/tasks', slug: 'tasks' },
  { path: '/tasks/task_01', slug: 'task-detail' },
  { path: '/work/proj_01', slug: 'work-proj' },
  { path: '/profile', slug: 'profile' },
  { path: '/profile/views', slug: 'profile-views' },
  { path: '/analytics', slug: 'analytics' },
  { path: '/roadmap', slug: 'roadmap' },
  { path: '/tools/resume', slug: 'tools-resume' },
  { path: '/tasks/saved-searches', slug: 'saved-searches' },
  { path: '/premium', slug: 'premium' },
  { path: '/wallet', slug: 'wallet' },
];

const REQUESTER_ROUTES = [
  { path: '/requester', slug: 'requester' },
  { path: '/requester/organisation', slug: 'requester-org' },
  { path: '/requester/tasks/new', slug: 'requester-new-task' },
  { path: '/requester/tasks/task_01/applicants', slug: 'requester-applicants' },
  { path: '/requester/tasks/proj_01/review', slug: 'requester-review' },
];

const ADMIN_ROUTES = [{ path: '/admin', slug: 'admin' }];

async function setThemeAndVisit(page, routePath, theme) {
  await page.addInitScript((t) => {
    try {
      localStorage.setItem('sb_theme', t);
    } catch {
      // ignore
    }
  }, theme);
  await page.goto(routePath);
  await page.evaluate((t) => {
    try {
      localStorage.setItem('sb_theme', t);
      if (t === 'dark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    } catch {
      // ignore
    }
  }, theme);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(350);
}

async function runAxeCheck(page, routeLabel, theme) {
  await page.addScriptTag({ path: axeCorePath });
  const results = await page.evaluate(async () => {
    return await window.axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'],
      },
    });
  });

  const severe = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical'
  );
  if (severe.length > 0) {
    const summary = severe
      .map(
        (v) =>
          `[${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes) -> ${v.nodes
            .slice(0, 2)
            .map((n) => n.target.join(' '))
            .join(', ')}`
      )
      .join('\n');
    expect(severe, `Axe violations on ${routeLabel} (${theme}):\n${summary}`).toEqual([]);
  }
}

test.describe('Theme Axe & Contrast Audit across all routes @theme-audit', () => {
  test.beforeAll(() => {
    fs.mkdirSync(screenshotDir, { recursive: true });
  });

  for (const theme of ['light', 'dark']) {
    test(`public routes in ${theme} mode`, async ({ page }) => {
      test.setTimeout(120000);
      await resetMockState(page, { role: 'visitor' });

      for (const r of PUBLIC_ROUTES) {
        await setThemeAndVisit(page, r.path, theme);
        await runAxeCheck(page, r.path, theme);
        await page.screenshot({
          path: path.join(screenshotDir, `${theme}-${r.slug}.png`),
          fullPage: false,
        });
      }
    });

    test(`student routes in ${theme} mode`, async ({ page }) => {
      test.setTimeout(120000);
      await loginAs(page, 'student');

      for (const r of STUDENT_ROUTES) {
        await setThemeAndVisit(page, r.path, theme);
        await runAxeCheck(page, r.path, theme);
        await page.screenshot({
          path: path.join(screenshotDir, `${theme}-${r.slug}.png`),
          fullPage: false,
        });
      }
    });

    test(`requester & admin routes in ${theme} mode`, async ({ page }) => {
      test.setTimeout(120000);
      await loginAs(page, 'requester');

      for (const r of REQUESTER_ROUTES) {
        await setThemeAndVisit(page, r.path, theme);
        await runAxeCheck(page, r.path, theme);
        await page.screenshot({
          path: path.join(screenshotDir, `${theme}-${r.slug}.png`),
          fullPage: false,
        });
      }

      await loginAs(page, 'admin');
      for (const r of ADMIN_ROUTES) {
        await setThemeAndVisit(page, r.path, theme);
        await runAxeCheck(page, r.path, theme);
        await page.screenshot({
          path: path.join(screenshotDir, `${theme}-${r.slug}.png`),
          fullPage: false,
        });
      }
    });
  }
});
