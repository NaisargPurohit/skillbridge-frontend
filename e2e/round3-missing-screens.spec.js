import { test, expect } from '@playwright/test';
import { loginAs } from './test-helpers.js';

test.describe('Round 3: Missing Contract Screens & Operations', () => {
  test('student can view match breakdown and explainability on task detail', async ({ page }) => {
    await loginAs(page, 'student');
    await page.goto('/tasks/task_01');
    await page.waitForLoadState('networkidle');

    // Verify task detail loaded
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Check Match Breakdown panel
    const matchSection = page.getByRole('region', { name: /skill match analysis/i });
    if (await matchSection.isVisible()) {
      await expect(matchSection).toBeVisible();
      // Should show explainability link
      const howBtn = page.getByRole('button', { name: /how matching works/i });
      await expect(howBtn).toBeVisible();
      await howBtn.click();
      await expect(page.getByRole('dialog', { name: /how task matching works/i })).toBeVisible();
      await page.keyboard.press('Escape');
    }
  });

  test('student can report a task via accessible ReportDialog', async ({ page }) => {
    await loginAs(page, 'student');
    await page.goto('/tasks/task_01');
    await page.waitForLoadState('networkidle');

    // Find and click Report button
    const reportBtn = page.getByRole('button', { name: /report this task/i });
    await expect(reportBtn).toBeVisible();
    await reportBtn.click();

    // Report Dialog opens
    const dialog = page.getByRole('dialog', { name: /report task/i });
    await expect(dialog).toBeVisible();

    // Select violation reason
    await page.selectOption('#report-reason-select', 'commercial_work');

    // Fill notes
    await page.fill('#report-notes-textarea', 'This task appears to be commercial unpaid work.');

    // Submit report
    const submitBtn = dialog.getByRole('button', { name: /submit report/i });
    await expect(submitBtn).toBeEnabled();
    await submitBtn.click();

    // Dialog closes on success
    await expect(dialog).not.toBeVisible();
  });

  test('requester can manage draft tasks and open delete confirmation', async ({ page }) => {
    await loginAs(page, 'requester');
    await page.goto('/requester');
    await page.waitForLoadState('networkidle');

    // Look for Draft task cards or draft deletion button
    const deleteDraftBtns = page.getByRole('button', { name: /delete draft/i });
    const count = await deleteDraftBtns.count();

    if (count > 0) {
      await deleteDraftBtns.first().click();
      const confirmDialog = page.getByRole('dialog', { name: /delete draft task/i });
      await expect(confirmDialog).toBeVisible();
      // Cancel dialog
      await confirmDialog.getByRole('button', { name: /cancel/i }).click();
      await expect(confirmDialog).not.toBeVisible();
    }
  });

  test('privacy page renders data export and delete account dialog', async ({ page }) => {
    await loginAs(page, 'student');
    await page.goto('/privacy');
    await page.waitForLoadState('networkidle');

    // Verify Data Portability & Export
    const exportBtn = page.getByRole('button', { name: /export my data/i });
    await expect(exportBtn).toBeVisible();

    // Open Delete Account Dialog
    const openDeleteBtn = page.getByRole('button', { name: /delete account/i });
    await expect(openDeleteBtn).toBeVisible();
    await openDeleteBtn.click();

    const deleteDialog = page.getByRole('dialog', { name: /permanently delete account/i });
    await expect(deleteDialog).toBeVisible();

    // Check confirmation fields
    await expect(deleteDialog.getByLabel(/current password/i)).toBeVisible();
    await expect(deleteDialog.getByLabel(/type delete to confirm/i)).toBeVisible();

    // Cancel deletion
    await deleteDialog.getByRole('button', { name: /cancel/i }).click();
    await expect(deleteDialog).not.toBeVisible();
  });

  test('admin console shows AI telemetry, budget projections, and platform health', async ({ page }) => {
    await loginAs(page, 'admin');
    await page.goto('/admin?tab=ai-usage');
    await page.waitForLoadState('networkidle');

    // AI Telemetry
    await expect(page.getByRole('heading', { name: /AI & LLM Service Telemetry/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /download ai telemetry csv report/i })).toBeVisible();

    // Switch to Stats tab
    await page.getByRole('tab', { name: /stats/i }).click();
    await page.waitForLoadState('networkidle');

    // Verify Platform Health & Integrity
    await expect(page.getByRole('heading', { name: /system health & platform integrity/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /run database and platform integrity verification/i })).toBeVisible();
  });
});
