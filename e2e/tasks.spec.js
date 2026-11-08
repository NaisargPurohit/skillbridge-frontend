import { test, expect } from '@playwright/test';
import { resetMockState, loginAs } from './test-helpers.js';

test.describe('Task Discovery, Filtering, and Application Flow @key-flow', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'student');
  });

  test('discover, filter, and confirm URL keeps filters after reload', async ({ page }) => {
    await page.goto('/tasks');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/discover micro-tasks/i);

    // 1. Apply a text filter in the search input
    const searchInput = page.getByPlaceholder(/search by title/i);
    await searchInput.fill('solar');

    // Wait for URL to update with query param ?q=solar
    await expect(page).toHaveURL(/q=solar/, { timeout: 5000 });

    // 2. Reload the page and verify the search filter is preserved in both URL and input
    await page.reload();
    await expect(page).toHaveURL(/q=solar/);
    await expect(searchInput).toHaveValue('solar');
  });

  test('open and apply to a Paid task with 30-coin stake notice and full sentence note', async ({ page }) => {
    // Navigate to paid task proj_03
    await page.goto('/tasks/proj_03');

    // Verify Scope Clarity Card renders with h1
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Click "Apply for Task"
    const applyButton = page.getByRole('button', { name: /apply for task/i });
    await expect(applyButton).toBeVisible();
    await applyButton.click();

    // Verify dialog opens
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    // Verify Paid Task 30-coin stake requirement notice
    const stakeNotice = page.getByTestId('paid-stake-notice');
    await expect(stakeNotice).toBeVisible();
    await expect(stakeNotice).toContainText(/30-coin stake/i);

    // Type a full sentence into the Apply note textarea
    const noteInput = page.getByPlaceholder(/briefly describe your relevant coursework/i);
    const fullSentence = 'I have three semesters of coursework in environmental data visualization and can deliver all charts on time.';
    await noteInput.fill(fullSentence);

    // Verify note value and character counter
    await expect(noteInput).toHaveValue(fullSentence);
    const charCounter = page.getByTestId('note-char-counter');
    await expect(charCounter).toContainText(`${fullSentence.length} / 500`);

    // Submit application
    const submitBtn = page.getByTestId('submit-apply-button');
    await submitBtn.click();

    // Dialog closes and button updates to "Applied"
    await expect(dialog).not.toBeVisible({ timeout: 5000 });
    await expect(page.getByRole('button', { name: /applied/i })).toBeVisible();
  });

  test('second apply shows already applied message', async ({ page }) => {
    // Navigate to task that was already applied (proj_already_applied)
    await page.goto('/tasks/proj_already_applied');

    // Button shows already applied
    const appliedBtn = page.getByRole('button', { name: /applied/i });
    await expect(appliedBtn).toBeVisible();
    await expect(appliedBtn).toBeDisabled();
  });
});

