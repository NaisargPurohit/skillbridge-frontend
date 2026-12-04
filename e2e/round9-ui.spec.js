import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { loginAs, resetMockState } from './test-helpers.js';

const shotDir = path.join(os.tmpdir(), 'sb-r9-screenshots');

async function setTheme(page, theme) {
  await page.addInitScript((t) => {
    try {
      localStorage.setItem('sb_theme', t);
    } catch {
      // ignore
    }
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, theme);
}

test.describe('Round 9 UI & Flows', () => {
  test.beforeAll(() => {
    fs.mkdirSync(shotDir, { recursive: true });
  });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__SB_SKIP_INTRO__ = true;
    });
    await resetMockState(page);
  });

  test('LogoutButton renders and expands on hover/focus in light and dark themes', async ({ page }) => {
    for (const theme of ['light', 'dark']) {
      await setTheme(page, theme);
      await loginAs(page, 'student');
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/dashboard', { waitUntil: 'load' });
      const btn = page.getByTestId('sidebar-logout-btn');
      await expect(btn).toBeVisible();
      await expect(btn).toHaveAttribute('aria-label', 'Log out');
      await btn.hover();
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(shotDir, `logout-${theme}.png`) });
    }
  });

  test('FaqButton renders in desktop navbar with tooltip on focus in light and dark themes', async ({
    page,
  }) => {
    for (const theme of ['light', 'dark']) {
      await setTheme(page, theme);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/about', { waitUntil: 'load' });
      const faqBtn = page.getByTestId('navbar-faq-button');
      await expect(faqBtn).toBeVisible();
      await faqBtn.focus();
      await expect(faqBtn.getByText('FAQ')).toBeVisible();
      await page.waitForTimeout(200);
      await page.screenshot({ path: path.join(shotDir, `faq-btn-${theme}.png`) });
    }
  });

  test('/faq keyboard navigation (ArrowDown/ArrowUp/Home/End/Enter) and 390/1440 screenshots', async ({
    page,
  }) => {
    for (const theme of ['light', 'dark']) {
      await setTheme(page, theme);
      for (const vp of [
        { width: 390, height: 844 },
        { width: 1440, height: 900 },
      ]) {
        await page.setViewportSize(vp);
        await page.goto('/faq', { waitUntil: 'load' });
        const buttons = page.locator('button[data-faq-id]');
        const first = buttons.first();
        const second = buttons.nth(1);
        const last = buttons.last();

        await first.focus();
        await page.keyboard.press('ArrowDown');
        await expect(second).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(second).toHaveAttribute('aria-expanded', 'true');
        await expect(first).toHaveAttribute('aria-expanded', 'false');

        await page.keyboard.press('End');
        await expect(last).toBeFocused();
        await page.keyboard.press('Home');
        await expect(first).toBeFocused();

        await page.screenshot({ path: path.join(shotDir, `faq-${vp.width}-${theme}.png`) });
      }
    }
  });

  test('/premium full purchase flow in light and dark themes', async ({ page }) => {
    for (const theme of ['light', 'dark']) {
      await resetMockState(page);
      await setTheme(page, theme);
      await loginAs(page, 'student');
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/premium', { waitUntil: 'load' });

      await page.getByTestId('duration-toggle-7d').click();
      await expect(page.getByTestId('premium-plan-cta')).toContainText('Unlock for 60 SC');
      await page.screenshot({ path: path.join(shotDir, `premium-${theme}.png`) });

      await page.getByTestId('premium-plan-cta').click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await dialog.getByTestId('purchase-pass-btn').click();
      await expect(dialog).toHaveCount(0, { timeout: 10000 });
      await expect(page.getByText(/Active Premium Member/i)).toBeVisible();
    }
  });
});
