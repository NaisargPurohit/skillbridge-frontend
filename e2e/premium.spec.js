import { test, expect } from '@playwright/test';
import { resetMockState, loginAs } from './test-helpers.js';

test.describe('Premium Purchase and Feature Unlock Flow @key-flow', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'student');
  });

  test('premium purchase unlocks features and drops coin chip by 60', async ({ page }) => {
    // 1. Initially on /roadmap, free student sees PremiumLockOverlay
    await page.goto('/roadmap');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByTestId('premium-lock-overlay').first()).toBeVisible();

    // 2. Go to /premium page
    await page.goto('/premium');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/skillbridge premium/i);

    // Initial coin balance: 120
    const coinChip = page.getByTestId('navbar-coin-chip');
    await expect(coinChip).toBeVisible();
    await expect(coinChip).toContainText('120');

    // Open upgrade dialog for 7-day pass
    const getPassBtn = page.getByRole('button', { name: /unlock for 60 coins|get premium pass/i }).first();
    await expect(getPassBtn).toBeVisible();
    await getPassBtn.click();

    // Verify upgrade dialog opened
    const dialog = page.getByRole('dialog', { name: /unlock skillbridge premium/i });
    await expect(dialog).toBeVisible();

    // Purchase 7-day pass (60 coins)
    const purchaseBtn = dialog.getByTestId('purchase-pass-btn');
    await expect(purchaseBtn).toContainText('60');
    await purchaseBtn.click();

    // Dialog closes
    await expect(dialog).not.toBeVisible({ timeout: 10000 });

    // Coin chip drops by 60 (120 - 60 = 60)
    await expect(coinChip).toContainText('60', { timeout: 10000 });

    // 3. Now verify locks open on /roadmap
    await page.goto('/roadmap');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/full roadmap active/i)).toBeVisible({ timeout: 15000 });

    // Lock overlay is not visible because user is now premium!
    await expect(page.getByTestId('premium-lock-overlay')).not.toBeVisible();
  });
});

