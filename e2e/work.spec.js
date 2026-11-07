import { test, expect } from '@playwright/test';
import { resetMockState, loginAs } from './test-helpers.js';

test.describe('Student Work Cycle Flow @key-flow', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'student');
  });

  test('assigned state: view scope card, fill deliverable links & note, and submit', async ({ page }) => {
    await page.goto('/work/proj_01');

    // 1. Verify single visible H1 and stepper
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Work Workspace/i);
    const stepper = page.getByTestId('work-status-stepper');
    await expect(stepper).toBeVisible();
    await expect(stepper).toContainText('Assigned');

    // 2. Fill submit work form
    const linkUrlInput = page.getByPlaceholder(/https:\/\//i).first();
    await linkUrlInput.fill('https://docs.google.com/spreadsheets/d/sample-audit-final');

    const noteInput = page.getByLabel(/submission note/i);
    await noteInput.fill('Completed the cafeteria waste audit and verified all discrepancies under 10%.');

    // 3. Submit deliverable
    const submitBtn = page.getByTestId('submit-work-button');
    await submitBtn.click();

    // Verify status updates to Submitted
    await expect(stepper).toContainText('Submitted');
  });

  test('revision requested state: inspect requester feedback and resubmit deliverable', async ({ page }) => {
    await page.goto('/work/proj_revision');

    // Verify Stepper is at Revision
    const stepper = page.getByTestId('work-status-stepper');
    await expect(stepper).toContainText('Revision');

    // Check requester feedback comment is visible in history
    const history = page.getByTestId('submission-history');
    await expect(history).toBeVisible();
    await expect(history).toContainText(/Colors look wonderful/i);

    // Resubmit deliverable
    const linkUrlInput = page.getByPlaceholder(/https:\/\//i).first();
    await linkUrlInput.fill('https://figma.com/file/sample-flyer-v2-accessibility');

    const noteInput = page.getByLabel(/submission note/i);
    await noteInput.fill('Increased contact hotline font size to 20pt for accessibility compliance.');

    const submitBtn = page.getByTestId('submit-work-button');
    await submitBtn.click();

    // Updates to Submitted
    await expect(stepper).toContainText('Submitted');
  });

  test('accepted and feedback states: give feedback, waiting state, and revealed mutual reviews', async ({ page }) => {
    // 1. Accepted task needing feedback (proj_accepted_unreviewed)
    await page.goto('/work/proj_accepted_unreviewed');
    const stepper = page.getByTestId('work-status-stepper');
    await expect(stepper).toContainText('Accepted');

    // Verify Double-Blind Review Policy banner
    const blindExplainer = page.getByTestId('blind-reveal-explanation');
    await expect(blindExplainer).toBeVisible();
    await expect(blindExplainer).toContainText(/Double-Blind Review Policy/i);

    // Give Feedback: select star ratings and submit
    const commentInput = page.getByLabel(/feedback comment/i);
    await commentInput.fill('The campus partner gave very clear guidelines and prompt answers.');

    const submitFeedbackBtn = page.getByTestId('submit-feedback-button');
    await submitFeedbackBtn.click();

    // Moves to "Waiting for the other side"
    await expect(page.getByTestId('feedback-waiting-state')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/waiting for the other side/i)).toBeVisible();

    // 2. Waiting state (proj_03): strictly no requester review is visible
    await page.goto('/work/proj_03');
    await expect(page.getByTestId('feedback-waiting-state')).toBeVisible();
    await expect(page.getByTestId('requester-review-card')).toHaveCount(0);

    // 3. Revealed mutual reviews (proj_04): both student and requester reviews are visible
    await page.goto('/work/proj_04');
    const revealedContainer = page.getByTestId('feedback-revealed-state');
    await expect(revealedContainer).toBeVisible();
    await expect(revealedContainer).toContainText(/Verified Mutual Reviews/i);

    await expect(page.getByTestId('student-review-card')).toBeVisible();
    await expect(page.getByTestId('requester-review-card')).toBeVisible();
    await expect(page.getByTestId('requester-review-card')).toContainText(/5\.0 Verified Rating/i);
  });
});

