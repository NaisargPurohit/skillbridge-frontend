import { test, expect } from '@playwright/test';
import { resetMockState, loginAs } from './test-helpers.js';

test.describe('Admin and Moderator Console Flow @key-flow', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'admin');
  });

  test('approve an organisation, reject requires reason, and report action requires note', async ({ page }) => {
    test.setTimeout(60000);
    await page.goto('/admin');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/admin console/i);

    // 1. Approve an organisation
    const approveBtn = page.getByRole('button', { name: /approve robotics & ai club/i });
    await expect(approveBtn).toBeVisible();
    await approveBtn.click();

    // Confirmation dialog
    const approveDialog = page.getByRole('dialog', { name: /approve robotics & ai club/i });
    await expect(approveDialog).toBeVisible();

    const confirmApproveBtn = approveDialog.getByRole('button', { name: /confirm approval/i });
    await confirmApproveBtn.click();
    await expect(approveDialog).not.toBeVisible();

    // 2. Reject an organisation requires reason
    const rejectBtn = page.getByRole('button', { name: /reject university library special collections/i });
    await expect(rejectBtn).toBeVisible();
    await rejectBtn.click();

    const rejectDialog = page.getByRole('dialog', { name: /reject university library special collections/i });
    await expect(rejectDialog).toBeVisible();

    const submitRejectBtn = rejectDialog.getByRole('button', { name: /^reject organisation$/i });
    await submitRejectBtn.click();

    // Error message requirement
    await expect(rejectDialog.getByText(/please provide a rejection reason/i)).toBeVisible();

    // Type reason and submit
    await rejectDialog.getByLabel(/rejection reason/i).fill('Missing active faculty advisor endorsement letter.');
    await submitRejectBtn.click();
    await expect(rejectDialog).not.toBeVisible();

    // 3. Switch to Reports tab and verify action requires note
    const reportsTab = page.getByRole('tab', { name: /reports/i });
    await reportsTab.click();

    // Open report details
    const openReportBtn = page.getByRole('button', { name: /open report for suspicious commercial/i });
    await expect(openReportBtn).toBeVisible();
    await openReportBtn.click();

    const reportDetailsModal = page.getByRole('dialog', { name: /report: suspicious commercial/i });
    await expect(reportDetailsModal).toBeVisible();

    // Click Dismiss Report
    const dismissTrigger = reportDetailsModal.getByRole('button', { name: 'Dismiss Report' });
    await dismissTrigger.click();

    // Dismiss confirmation dialog opens
    const dismissConfirmDialog = page.getByRole('dialog', { name: /dismiss report/i });
    await expect(dismissConfirmDialog).toBeVisible();

    const confirmDismissBtn = dismissConfirmDialog.getByRole('button', { name: /^dismiss report$/i });
    await confirmDismissBtn.click();

    // Error requires note
    await expect(dismissConfirmDialog.getByText(/please provide a action note/i)).toBeVisible();

    // Fill note and confirm
    await dismissConfirmDialog.getByLabel(/action note/i).fill('Reviewed report details; activity complies with campus project rules.');
    await confirmDismissBtn.click();

    await expect(dismissConfirmDialog).not.toBeVisible();
  });
});

