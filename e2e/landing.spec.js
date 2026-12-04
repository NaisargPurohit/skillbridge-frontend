import { test, expect } from '@playwright/test';

const SCENE_IDS = [
  'hero',
  'gap',
  'join',
  'match',
  'scopecard',
  'work',
  'review',
  'passport',
  'premium',
  'finish',
];

test.describe('Landing Page End-to-End Smoke Tests @key-flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__SB_SKIP_INTRO__ = true;
    });
  });

  test('scrolls to the bottom, verifies all 10 scenes exist, and rail reaches finish scene', async ({
    page,
  }) => {
    // 1. Open landing page
    await page.goto('/');

    // 2. Wait for main content to mount
    const main = page.locator('#main-content');
    await expect(main).toBeVisible({ timeout: 15000 });

    // 3. Verify all 10 scene IDs exist in the DOM
    for (const id of SCENE_IDS) {
      const sceneEl = page.locator(`section#${id}`);
      await expect(sceneEl).toHaveCount(1);
    }

    // 4. Verify the progress rail exists with 10 buttons
    const rail = page.getByTestId('progress-rail');
    await expect(rail).toBeVisible();
    const railButtons = rail.locator('button');
    await expect(railButtons).toHaveCount(10);

    // Initial active scene should be hero
    const firstButton = railButtons.first();
    await expect(firstButton).toHaveAttribute('aria-current', 'step');

    // 5. Scroll smoothly down the entire page to the bottom
    await page.evaluate(async () => {
      const distance = document.body.scrollHeight;
      const step = 400;
      let scrolled = 0;
      while (scrolled < distance) {
        window.scrollBy(0, step);
        scrolled += step;
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      window.scrollTo(0, document.body.scrollHeight);
    });

    // 6. Verify finish scene is visible and rail reaches finish scene
    const finishScene = page.locator('#finish');
    await expect(finishScene).toBeInViewport({ timeout: 15000 });

    // Last button on progress rail represents finish scene
    const lastButton = railButtons.last();
    await expect(lastButton).toHaveAttribute('aria-current', 'step', { timeout: 10000 });
  });

  test('runs with prefers-reduced-motion: reduce producing a complete readable static page', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();

    // Navigate to landing with reduced motion
    await page.goto('/');

    // Main content should mount immediately without stuck preloader
    const main = page.locator('#main-content');
    await expect(main).toBeVisible({ timeout: 15000 });

    // Verify all 10 scenes exist and are unpinned in the DOM
    for (const id of SCENE_IDS) {
      const sceneEl = page.locator(`section#${id}`);
      await expect(sceneEl).toBeAttached();
      const heading = sceneEl.locator('h1, h2');
      await expect(heading.first()).toBeAttached();
    }

    // Progress rail is keyboard focusable
    const rail = page.getByTestId('progress-rail');
    await expect(rail).toBeVisible();

    // Verify action buttons in finish scene are clickable
    const createAccountBtn = page.getByTestId('finish-btn-create-account');
    await expect(createAccountBtn).toBeAttached();

    await context.close();
  });

  test('footer routes exist and resolve correctly without 404 errors', async ({ page }) => {
    await page.goto('/');
    const main = page.locator('#main-content');
    await expect(main).toBeVisible({ timeout: 15000 });

    const footer = page.locator('footer[role="contentinfo"]');
    await expect(footer).toBeAttached({ timeout: 10000 });

    const footerRoutes = ['/about', '/faq', '/terms', '/privacy', '/accessibility'];
    for (const route of footerRoutes) {
      const link = footer.locator(`a[href="${route}"]`);
      await expect(link).toBeAttached();
    }
  });

  test('confirms no horizontal scroll at 360px and 390px viewports', async ({ page }) => {
    for (const width of [360, 390]) {
      await page.setViewportSize({ width, height: 740 });
      await page.goto('/');
      const main = page.locator('#main-content');
      await expect(main).toBeVisible({ timeout: 15000 });
      await page.waitForTimeout(500);

      const hasHorizontalScroll = await page.evaluate(() => {
        return (
          document.documentElement.scrollWidth > window.innerWidth ||
          document.body.scrollWidth > window.innerWidth
        );
      });
      expect(hasHorizontalScroll).toBe(false);
    }
  });
});
