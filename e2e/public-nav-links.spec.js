import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { resetMockState } from './test-helpers.js';

const navShotDir = path.join(os.tmpdir(), 'sb-r10-nav');

test.describe('Public Navbar About us and FAQs Links', () => {
  test.beforeAll(() => {
    fs.mkdirSync(navShotDir, { recursive: true });
  });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.__SB_SKIP_INTRO__ = true;
    });
  });

  test('desktop 1024px shows About us and FAQs without wrapping on landing and public pages', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/', { waitUntil: 'load' });

    const nav = page.getByRole('navigation', { name: 'Main Navigation' });
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeHidden();
    const aboutLink = nav.getByRole('link', { name: 'About us' });
    const faqLink = nav.getByRole('link', { name: 'FAQs' });

    await expect(aboutLink).toBeVisible();
    await expect(faqLink).toBeVisible();

    const aboutBox = await aboutLink.boundingBox();
    const faqBox = await faqLink.boundingBox();
    expect(aboutBox.height).toBeLessThanOrEqual(44);
    expect(faqBox.height).toBeLessThanOrEqual(44);

    // Tooltip appears on keyboard focus
    await faqLink.focus();
    await expect(faqLink.getByText('FAQ')).toBeVisible();

    await aboutLink.click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(nav.getByRole('link', { name: 'About us' })).toHaveAttribute('aria-current', 'page');

    await nav.getByRole('link', { name: 'FAQs' }).click();
    await expect(page).toHaveURL(/\/faq$/);
    await expect(nav.getByRole('link', { name: 'FAQs' })).toHaveAttribute('aria-current', 'page');
  });

  test('mobile 390px menu exposes About us and FAQs on landing and public pages', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'load' });

    await page.getByRole('button', { name: 'Open navigation' }).click();
    const mobileNav = page.getByRole('navigation', { name: 'Mobile Navigation' });
    await expect(mobileNav.getByRole('link', { name: 'About us' })).toBeVisible();
    await expect(mobileNav.getByRole('link', { name: 'FAQs' })).toBeVisible();
    await expect(mobileNav.getByRole('link', { name: 'Login' })).toBeVisible();
    await expect(mobileNav.getByRole('link', { name: 'Sign up' })).toBeVisible();

    await mobileNav.getByRole('link', { name: 'FAQs' }).click();
    await expect(page).toHaveURL(/\/faq$/);

    await page.getByRole('button', { name: 'Open navigation' }).click();
    const pubMobileNav = page.getByRole('navigation', { name: 'Mobile Navigation' });
    await expect(pubMobileNav.getByRole('link', { name: 'About us' })).toBeVisible();
    await expect(pubMobileNav.getByRole('link', { name: 'FAQs' })).toHaveAttribute('aria-current', 'page');
  });

  test('auth links in desktop and mobile drawer navigate to /register and /login with aria-current', async ({
    page,
  }) => {
    await resetMockState(page, { role: 'visitor' });

    // Desktop: / -> Sign up -> /register; /login -> Get Started -> /register; /register -> Sign In -> /login
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'load' });

    // Hero "Get started" CTA -> /register
    await page.getByTestId('hero-btn-get-started').click();
    await expect(page).toHaveURL(/\/register$/);

    const regNav = page.getByRole('navigation', { name: 'Main Navigation' });
    await expect(regNav.getByRole('link', { name: 'Get Started' })).toHaveAttribute('aria-current', 'page');

    await regNav.getByRole('link', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/login$/);

    const loginNav = page.getByRole('navigation', { name: 'Main Navigation' });
    await expect(loginNav.getByRole('link', { name: 'Sign In' })).toHaveAttribute('aria-current', 'page');
    await expect(loginNav.getByRole('link', { name: 'Get Started' })).not.toHaveAttribute('aria-current');

    await loginNav.getByRole('link', { name: 'Get Started' }).click();
    await expect(page).toHaveURL(/\/register$/);

    // Desktop landing navbar "Sign up" -> /register
    await page.goto('/', { waitUntil: 'load' });
    await page.getByRole('navigation', { name: 'Main Navigation' }).getByRole('link', { name: 'Sign up' }).click();
    await expect(page).toHaveURL(/\/register$/);

    // Mobile drawer: / -> Sign up -> /register; /login -> Get Started -> /register; /register -> Sign In -> /login
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'load' });
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.getByRole('navigation', { name: 'Mobile Navigation' }).getByRole('link', { name: 'Sign up' }).click();
    await expect(page).toHaveURL(/\/register$/);

    await page.getByRole('button', { name: 'Open navigation' }).click();
    const mobileRegNav = page.getByRole('navigation', { name: 'Mobile Navigation' });
    await expect(mobileRegNav.getByRole('link', { name: 'Get Started' })).toHaveAttribute('aria-current', 'page');
    await mobileRegNav.getByRole('link', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.getByRole('button', { name: 'Open navigation' }).click();
    const mobileLoginNav = page.getByRole('navigation', { name: 'Mobile Navigation' });
    await expect(mobileLoginNav.getByRole('link', { name: 'Sign In' })).toHaveAttribute('aria-current', 'page');
    await mobileLoginNav.getByRole('link', { name: 'Get Started' }).click();
    await expect(page).toHaveURL(/\/register$/);
  });

  test('screenshots across 1440, 1280, 1024, 768, 390 px in light and dark themes', async ({ page }) => {
    test.setTimeout(150000);
    const widths = [1440, 1280, 1024, 768, 390];
    for (const theme of ['light', 'dark']) {
      await page.addInitScript((t) => {
        localStorage.setItem('sb_theme', t);
      }, theme);
      for (const w of widths) {
        await page.setViewportSize({ width: w, height: 844 });
        await page.goto('/', { waitUntil: 'load' });
        await page.getByTestId('landing-navbar').waitFor({ state: 'visible' });
        await page.waitForTimeout(250);
        if (w >= 768) {
          await expect(page.getByRole('button', { name: 'Open navigation' })).toBeHidden();
        } else {
          await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible();
        }
        await page.screenshot({
          path: path.join(navShotDir, `nav-${w}-${theme}.png`),
          clip: { x: 0, y: 0, width: w, height: 120 },
        });
      }
    }
  });
});
