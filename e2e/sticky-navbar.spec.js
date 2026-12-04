import { test, expect } from '@playwright/test';
import { loginAs } from './test-helpers.js';

test.describe('Sticky Navbar across all layouts @sticky-navbar', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__SB_SKIP_INTRO__ = true;
    });
  });

  test('stays pinned at top after 1500px scroll on / and skip link works', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#main-content')).toBeVisible({ timeout: 15000 });

    const header = page.locator('header.hero-navbar');
    await expect(header).toBeVisible();

    // Test skip link at top
    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: /skip to main content/i });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();

    // Scroll down 1500px
    await page.evaluate(() => window.scrollTo(0, 1500));
    await page.waitForTimeout(300);

    const box = await header.boundingBox();
    expect(box).not.toBeNull();
    expect(box.y).toBeGreaterThanOrEqual(-1);
    expect(box.y).toBeLessThanOrEqual(20);

    // Verify navbar link/button is clickable while scrolled
    const loginBtn = header.getByRole('button', { name: /login/i });
    await expect(loginBtn).toBeVisible();
    await loginBtn.click({ trial: true });
  });

  test('stays pinned at top after 1500px scroll on /tasks (public/student)', async ({ page }) => {
    await loginAs(page, 'student');
    await page.goto('/tasks');
    await expect(page.locator('header').first()).toBeVisible({ timeout: 15000 });

    await page.evaluate(() => {
      const main = document.getElementById('app-content');
      if (main) main.style.minHeight = '3000px';
      window.scrollTo(0, 1500);
    });
    await page.waitForTimeout(200);

    const header = page.locator('header').first();
    const box = await header.boundingBox();
    expect(box).not.toBeNull();
    expect(box.y).toBeGreaterThanOrEqual(-1);
    expect(box.y).toBeLessThanOrEqual(20);
  });

  test('stays pinned at top after 1500px scroll on /dashboard and skip link works', async ({
    page,
  }) => {
    await loginAs(page, 'student');
    await expect(page.locator('#app-content')).toBeVisible({ timeout: 15000 });

    // Skip link test
    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: /skip to main content/i });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#app-content')).toBeFocused();

    await page.evaluate(() => {
      const main = document.getElementById('app-content');
      if (main) main.style.minHeight = '3000px';
      window.scrollTo(0, 1500);
    });
    await page.waitForTimeout(200);

    const header = page.locator('header').first();
    const box = await header.boundingBox();
    expect(box).not.toBeNull();
    expect(box.y).toBeGreaterThanOrEqual(-1);
    expect(box.y).toBeLessThanOrEqual(20);

    const bell = header.getByRole('button', { name: /notifications/i });
    await expect(bell).toBeVisible();
    await bell.click({ trial: true });
  });

  test('stays pinned at top after 1500px scroll on /requester', async ({ page }) => {
    await loginAs(page, 'requester');
    await expect(page.locator('#app-content')).toBeVisible({ timeout: 15000 });

    await page.evaluate(() => {
      const main = document.getElementById('app-content');
      if (main) main.style.minHeight = '3000px';
      window.scrollTo(0, 1500);
    });
    await page.waitForTimeout(200);

    const header = page.locator('header').first();
    const box = await header.boundingBox();
    expect(box).not.toBeNull();
    expect(box.y).toBeGreaterThanOrEqual(-1);
    expect(box.y).toBeLessThanOrEqual(20);
  });

  test('stays pinned at top after 1500px scroll on /admin', async ({ page }) => {
    await loginAs(page, 'admin');
    await expect(page.locator('#app-content')).toBeVisible({ timeout: 15000 });

    await page.evaluate(() => {
      const main = document.getElementById('app-content');
      if (main) main.style.minHeight = '3000px';
      window.scrollTo(0, 1500);
    });
    await page.waitForTimeout(200);

    const header = page.locator('header').first();
    const box = await header.boundingBox();
    expect(box).not.toBeNull();
    expect(box.y).toBeGreaterThanOrEqual(-1);
    expect(box.y).toBeLessThanOrEqual(20);
  });
});
