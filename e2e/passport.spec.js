import { test, expect } from '@playwright/test';
import { resetMockState, loginAs } from './test-helpers.js';

test.describe('Impact Passport Public and Private States Flow @key-flow', () => {
  test('public passport view: renders verified passport card, tasks, and single H1', async ({ page }) => {
    // Visitor viewing public passport
    await page.goto('/passport/usr_std_01');

    // Single visible H1
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toBeVisible({ timeout: 15000 });
    await expect(h1).toContainText(/impact passport/i);

    // Verified PassportCard is visible
    const card = page.getByTestId('passport-card');
    await expect(card).toBeVisible();
    await expect(page.getByTestId('passport-holder-name')).toHaveText('Maya Lin');

    // Email address must never be shown
    await expect(page.getByText(/@skillbridge\.edu/i)).toHaveCount(0);
  });

  test('private passport view for visitor: renders neutral private screen with zero leaked data', async ({ page }) => {
    // Visitor viewing private user's passport
    await page.goto('/passport/usr_std_private');

    // Single H1 with "This Passport is Private"
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toBeVisible();
    await expect(h1).toHaveText(/this passport is private/i);

    // Callout and link to explore tasks
    await expect(page.getByRole('link', { name: /explore available tasks/i })).toBeVisible();

    // Passport card and student identity are NOT in the DOM
    await expect(page.getByTestId('passport-card')).toHaveCount(0);
    await expect(page.getByText('Lucas Vance')).toHaveCount(0);
  });

  test('private passport view for owner: renders passport with private reminder banner', async ({ page }) => {
    await loginAs(page, 'student');

    // In mock, set passport privacy to private for current user
    await page.evaluate(async () => {
      await fetch('/api/students/me/visibility', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passportVisible: false }),
      });
    });

    await page.goto('/passport/me');

    // Owner can view passport card
    await expect(page.getByTestId('passport-card')).toBeVisible();

    // Owner sees private reminder banner with shortcut to profile
    const privateBanner = page.getByTestId('passport-private-banner');
    await expect(privateBanner).toBeVisible();
    await expect(privateBanner).toContainText(/your impact passport is private/i);
    await expect(page.getByRole('link', { name: /change privacy in profile/i })).toBeVisible();
  });
});

