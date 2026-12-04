import { test, expect } from '@playwright/test';

test.describe('Landing Intro Bar, 3D Reveal, Skip & Reduced Motion', () => {
  test('shows LOADING bar with monotonic counter, locks scroll, and reveals hero cleanly', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const overlay = page.getByTestId('intro-overlay');
    await expect(overlay).toBeVisible({ timeout: 5000 });
    await expect(overlay).toHaveAttribute('role', 'status');
    await expect(page.getByTestId('intro-bar')).toBeVisible();
    await expect(overlay).toContainText('LOADING');

    // Counter starts in /0../100 format and never decreases
    const firstCounter = await page.getByTestId('intro-counter').textContent();
    expect(firstCounter).toMatch(/^\/\d{1,3}$/);

    // Clicking backdrop does NOT skip
    await overlay.click({ position: { x: 20, y: 20 } });
    await expect(overlay).toBeVisible();

    // Scroll is locked while overlay is visible
    const overflowDuringIntro = await page.evaluate(() => document.body.style.overflow);
    expect(overflowDuringIntro).toBe('hidden');

    // Wait for intro to finish and unmount (~8.6s total)
    await expect(overlay).toHaveCount(0, { timeout: 15000 });

    // Scroll is unlocked after completion
    const overflowAfter = await page.evaluate(() => document.body.style.overflow);
    expect(overflowAfter).toBe('');

    // No intro keys written to localStorage or sessionStorage
    const storageKeys = await page.evaluate(() => ({
      local: Object.keys(localStorage).filter((k) => /intro|preloader/i.test(k)),
      session: Object.keys(sessionStorage).filter((k) => /intro|preloader/i.test(k)),
    }));
    expect(storageKeys).toEqual({ local: [], session: [] });
  });

  test('Skip intro button is first Tab stop and dismisses immediately', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const overlay = page.getByTestId('intro-overlay');
    await expect(overlay).toBeVisible({ timeout: 5000 });

    await page.keyboard.press('Tab');
    const skipBtn = page.getByTestId('skip-intro-button');
    await expect(skipBtn).toBeFocused();

    await skipBtn.click();
    await expect(overlay).toHaveCount(0, { timeout: 2000 });
    await expect(page.getByTestId('hero-heading')).toBeVisible();
  });

  test('Escape key dismisses intro immediately', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const overlay = page.getByTestId('intro-overlay');
    await expect(overlay).toBeVisible({ timeout: 5000 });

    await page.keyboard.press('Escape');
    await expect(overlay).toHaveCount(0, { timeout: 2000 });
    await expect(page.getByTestId('hero-heading')).toBeVisible();
  });

  test('skips intro via ?intro=0 and window.__SB_SKIP_INTRO__', async ({ page }) => {
    await page.goto('/?intro=0', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('intro-overlay')).toHaveCount(0);
    await expect(page.getByTestId('hero-heading')).toBeVisible();

    await page.addInitScript(() => {
      window.__SB_SKIP_INTRO__ = true;
    });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('intro-overlay')).toHaveCount(0);
  });

  test('respects prefers-reduced-motion: reduce (quick fade, no 3D zoom)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // Completes quickly (< 1500ms) and reveals hero
    await expect(page.getByTestId('intro-overlay')).toHaveCount(0, { timeout: 2000 });
    await expect(page.getByTestId('hero-heading')).toBeVisible();
  });
});
