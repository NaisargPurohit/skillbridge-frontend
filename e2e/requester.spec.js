import { test, expect } from '@playwright/test';
import { resetMockState, loginAs } from './test-helpers.js';

test.describe('Requester Workflow @key-flow', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'requester');
  });

  test('new task wizard: walk through steps 1-5 and publish verified scope card', async ({ page }) => {
    await page.goto('/requester/tasks/new');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Step 1: Basics
    await expect(page.getByRole('heading', { level: 2, name: /basics & theme/i })).toBeVisible();
    await page.getByLabel(/task title/i).fill('Redesign Campus Recycling Infographic');
    await page.getByRole('button', { name: /next: deliverable/i }).click();

    // Step 2: Deliverable & Criteria
    await expect(page.getByRole('heading', { level: 2, name: /deliverable & criteria/i })).toBeVisible();
    await page.getByLabel(/deliverable specification/i).fill('A printable 300dpi poster PDF and editable Figma vector file.');
    await page.getByRole('textbox', { name: /criterion 1/i }).fill('Accurate campus color palette');
    await page.getByRole('button', { name: /next: skills/i }).click();

    // Step 3: Skills
    await expect(page.getByRole('heading', { level: 2, name: /skills & experience/i })).toBeVisible();
    await page.getByRole('button', { name: /next: effort/i }).click();

    // Step 4: Effort & Timeline
    await expect(page.getByRole('heading', { level: 2, name: /effort & timeline/i })).toBeVisible();
    await page.getByLabel(/target due date/i).fill('2026-11-30');
    await page.getByRole('button', { name: /next: compensation/i }).click();

    // Step 5: Compensation & Limits
    await expect(page.getByRole('heading', { level: 2, name: /compensation & limits/i })).toBeVisible();
    const publishButton = page.getByRole('button', { name: /publish verified scope card/i });
    await expect(publishButton).toBeEnabled();
    await publishButton.click();

    // Verification redirect to requester portal
    await expect(page).toHaveURL(/\/requester/, { timeout: 10000 });
  });

  test('applicants selection: view boosted applicant and select with confirmation dialog', async ({ page }) => {
    await page.goto('/requester/tasks/proj_02/applicants');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Verify boosted badge
    await expect(page.getByTestId('boosted-badge').first()).toBeVisible();

    // Select first applicant
    const selectBtn = page.getByRole('button', { name: /select student/i }).first();
    await selectBtn.click();

    // Confirmation dialog
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(/assign task to/i);

    const confirmBtn = dialog.getByRole('button', { name: /confirm & assign/i });
    await confirmBtn.click();

    // Confirmation toast / alert
    await expect(page.getByText(/task assigned successfully/i)).toBeVisible();
  });

  test('review cycle: accept work and submit double-blind mutual feedback', async ({ page }) => {
    await page.goto('/requester/tasks/proj_03/review');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Click Accept Work
    const acceptBtn = page.getByRole('button', { name: /accept work/i });
    await acceptBtn.click();

    // Confirmation modal
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    const confirmAcceptBtn = dialog.getByRole('button', { name: /confirm acceptance/i });
    await confirmAcceptBtn.click();

    // Double-blind feedback form appears
    const feedbackCard = page.getByTestId('requester-feedback-form');
    await expect(feedbackCard).toBeVisible();
    await expect(feedbackCard).toContainText(/double-blind review policy/i);

    const commentInput = page.getByLabel(/constructive feedback|feedback comment/i);
    await commentInput.fill('Excellent attention to detail and delivered ahead of the deadline.');

    const submitFeedbackBtn = page.getByRole('button', { name: /submit sealed feedback|submit feedback/i });
    await submitFeedbackBtn.click();

    await expect(
      page.getByText(/thank you! your feedback has been sealed|feedback submitted successfully/i)
    ).toBeVisible();
  });
});

