import { test, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import { resetMockState, loginAs } from './test-helpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const axeCorePath = path.resolve(__dirname, '../node_modules/axe-core/axe.min.js');

/**
 * Injects axe-core and evaluates accessibility rules.
 * Fails if any violation has impact critical or serious (or color-contrast).
 */
async function checkA11y(page, contextName, options = {}) {
  await page.addScriptTag({ path: axeCorePath });
  const results = await page.evaluate(async (opts) => {
    return await window.axe.run(opts.context || document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'],
      },
      ...opts.axeOptions,
    });
  }, options);

  const violations = results.violations.filter((v) => {
    // Check color contrast and standard WCAG AA violations
    return ['critical', 'serious', 'moderate'].includes(v.impact) || v.id === 'color-contrast';
  });

  if (violations.length > 0) {
    const formatted = violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      description: v.description,
      nodes: v.nodes.map((n) => n.html.slice(0, 120)),
    }));
    console.error(`Axe violations in [${contextName}]:`, JSON.stringify(formatted, null, 2));
  }

  expect(violations, `Found ${violations.length} axe violations in ${contextName}`).toHaveLength(0);
}

test.describe('F28-B: Accessibility Audits (Axe)', () => {
  // Visitor pages - Desktop 1366px Light
  const visitorRoutes = [
    { name: 'Landing', url: '/' },
    { name: 'Tasks Discovery', url: '/tasks' },
    { name: 'About Page', url: '/about' },
    { name: 'FAQ Page', url: '/faq' },
    { name: 'Terms Page', url: '/terms' },
    { name: 'Privacy Page', url: '/privacy' },
    { name: 'Accessibility Page', url: '/accessibility' },
    { name: 'Contact Page', url: '/contact' },
    { name: 'Login Page', url: '/login' },
    { name: 'Register Page', url: '/register' },
    { name: 'Forgot Password', url: '/forgot-password' },
  ];

  for (const { name, url } of visitorRoutes) {
    test(`Visitor: ${name} (${url}) at 1366px light`, async ({ page }) => {
      await page.setViewportSize({ width: 1366, height: 768 });
      await resetMockState(page, { role: 'visitor' });
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      await checkA11y(page, `Visitor ${name} 1366px Light`);
    });
  }

  // Student pages - Dark Mode and Reduced Motion
  const studentRoutes = [
    { name: 'Student Dashboard', url: '/dashboard' },
    { name: 'Student Streak', url: '/streak' },
    { name: 'Student Notifications', url: '/notifications' },
    { name: 'Student Profile', url: '/profile' },
    { name: 'Student Wallet', url: '/wallet' },
    { name: 'Student Work Workspace', url: '/work/proj_01' },
    { name: 'Student Passport', url: '/passport/me' },
  ];

  for (const { name, url } of studentRoutes) {
    test(`Student: ${name} (${url}) at 1366px dark & reduced-motion`, async ({ page }) => {
      await page.setViewportSize({ width: 1366, height: 768 });
      await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
      await loginAs(page, 'student');
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      await checkA11y(page, `Student ${name} Dark Reduced-Motion`);
    });
  }

  // Requester pages - Mobile 390px Light
  const requesterRoutes = [
    { name: 'Requester Hub', url: '/requester' },
    { name: 'Organisation Profile', url: '/requester/organisation' },
    { name: 'Task Wizard', url: '/requester/tasks/new' },
    { name: 'Applicants List', url: '/requester/tasks/proj_01/applicants' },
    { name: 'Review Submission', url: '/requester/tasks/proj_01/review' },
  ];

  for (const { name, url } of requesterRoutes) {
    test(`Requester: ${name} (${url}) at 390px mobile`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await loginAs(page, 'requester');
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      await checkA11y(page, `Requester ${name} 390px Light`);
    });
  }

  // Admin Console - 1366px Light & Dark
  test('Admin: Console (/admin) at 1366px Light & Dark', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await loginAs(page, 'admin');
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');
    await checkA11y(page, 'Admin Console 1366px Light');

    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForTimeout(300);
    await checkA11y(page, 'Admin Console 1366px Dark');
  });

  // Open Interactive Dialogs and Panels
  test('Dialogs: Filter Drawer on mobile, Notification Bell, Chatbot, and Apply Dialog', async ({
    page,
  }) => {
    // 1. Mobile Filter Drawer
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAs(page, 'student');
    await page.goto('/tasks');
    await page.waitForLoadState('networkidle');

    const filterButton = page.getByRole('button', { name: /filter tasks/i });
    if (await filterButton.isVisible()) {
      await filterButton.click();
      await page.waitForSelector('[role="dialog"]');
      await checkA11y(page, 'Filter Drawer Mobile Dialog');
      await page.keyboard.press('Escape');
    }

    // 2. Notification Bell Dropdown
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    const bellBtn = page.getByRole('button', { name: /notifications/i });
    if (await bellBtn.isVisible()) {
      await bellBtn.click();
      await page.waitForTimeout(300);
      await checkA11y(page, 'Notification Bell Dropdown');
      await page.keyboard.press('Escape');
    }

    // 3. Global Chatbot Panel
    const chatTrigger = page.getByRole('button', { name: /open skillbridge help chat/i });
    if (await chatTrigger.isVisible()) {
      await chatTrigger.click();
      const chatPanel = page.getByRole('region', { name: /skillbridge help/i });
      await expect(chatPanel).toBeVisible();
      await checkA11y(page, 'Chatbot Open Dialog');
      await page.keyboard.press('Escape');
    }

    // 4. Task Apply Dialog
    await page.goto('/tasks/proj_03');
    await page.waitForLoadState('networkidle');
    const applyBtn = page.getByRole('button', { name: /^apply for task/i });
    if (await applyBtn.isVisible()) {
      await applyBtn.click();
      await page.waitForSelector('[role="dialog"]');
      await checkA11y(page, 'Task Apply Dialog');
      await page.keyboard.press('Escape');
    }
  });
});

test.describe('F28-B: Keyboard Navigation & Focus Traps', () => {
  test('Skip Link focuses main content and navigates correctly', async ({ page }) => {
    await page.goto('/about');
    await page.waitForLoadState('networkidle');
    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: /skip to main content/i });
    await expect(skipLink).toBeFocused();

    await page.keyboard.press('Enter');
    const main = page.locator('#main-content');
    await expect(main).toBeInViewport();
  });

  test('Modals trap focus and Esc key returns focus to trigger element', async ({ page }) => {
    await loginAs(page, 'student');
    await page.goto('/tasks/proj_03');
    await page.waitForLoadState('networkidle');

    const applyBtn = page.getByRole('button', { name: /^apply for task/i });
    await applyBtn.focus();
    await page.keyboard.press('Enter');

    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(100);

    // Verify focus is inside dialog
    const focusedInside = await page.evaluate(() => {
      const active = document.activeElement;
      const dlg = document.querySelector('[role="dialog"]');
      return dlg ? dlg.contains(active) : false;
    });
    expect(focusedInside).toBe(true);

    // Esc closes dialog and returns focus
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(applyBtn).toBeFocused();
  });

  test('Notification bell dropdown closes with Escape and restores focus', async ({ page }) => {
    await loginAs(page, 'student');
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    const bellBtn = page.getByRole('button', { name: /notifications/i });
    await bellBtn.focus();
    await page.keyboard.press('Enter');

    const dropdown = page.getByTestId('notification-dropdown');
    await expect(dropdown).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dropdown).not.toBeVisible();
    await expect(bellBtn).toBeFocused();
  });

  test('Chatbot widget opens, traps Esc, closes and restores focus', async ({ page }) => {
    await page.goto('/about');
    await page.waitForLoadState('networkidle');

    const chatTrigger = page.getByRole('button', { name: /open skillbridge help chat/i });
    await chatTrigger.focus();
    await page.keyboard.press('Enter');

    const chatDialog = page.getByRole('region', { name: /skillbridge help/i });
    await expect(chatDialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(chatDialog).not.toBeVisible();
    await expect(chatTrigger).toBeFocused();
  });

  test('Task creation wizard is fully navigable via keyboard', async ({ page }) => {
    await loginAs(page, 'requester');
    await page.goto('/requester/tasks/new');
    await page.waitForLoadState('networkidle');

    // Title input
    const titleInput = page.getByLabel(/task title/i);
    await titleInput.focus();
    await expect(titleInput).toBeFocused();
    await page.keyboard.type('Keyboard Accessible Task');

    // Tab through fields to Next step
    const nextBtn = page.getByRole('button', { name: /next: deliverable/i });
    await nextBtn.focus();
    await page.keyboard.press('Enter');

    // Verify moved to Step 2
    await expect(page.getByRole('heading', { level: 2, name: /deliverable & criteria/i })).toBeVisible();
  });
});

test.describe('F28-B: Typing Focus Regression Across All Inputs', () => {
  const sentence = 'The quick brown fox jumps over the lazy dog without losing focus.';

  test('Login form inputs maintain focus while typing a full sentence', async ({ page }) => {
    await resetMockState(page, { role: 'visitor' });
    await page.goto('/login');
    const emailInput = page.getByLabel(/campus email address/i);
    await emailInput.focus();
    await page.keyboard.type(sentence);
    await expect(emailInput).toBeFocused();
    await expect(emailInput).toHaveValue(sentence);

    const passwordInput = page.getByLabel(/password/i);
    await passwordInput.focus();
    await page.keyboard.type('SecretPassword123!');
    await expect(passwordInput).toBeFocused();
  });

  test('Task search and note fields maintain focus while typing a full sentence', async ({
    page,
  }) => {
    await page.goto('/tasks');
    const searchInput = page.getByPlaceholder(/search by title/i);
    await searchInput.focus();
    await page.keyboard.type(sentence);
    await expect(searchInput).toBeFocused();
    await expect(searchInput).toHaveValue(sentence);

    // Apply note
    await loginAs(page, 'student');
    await page.goto('/tasks/proj_03');
    await page.getByRole('button', { name: /^apply for task/i }).click();

    const noteTextarea = page.getByPlaceholder(/briefly describe your relevant coursework/i);
    await noteTextarea.focus();
    await page.keyboard.type(sentence);
    await expect(noteTextarea).toBeFocused();
    await expect(noteTextarea).toHaveValue(sentence);
  });

  test('Profile bio and chat input maintain focus while typing a full sentence', async ({
    page,
  }) => {
    await loginAs(page, 'student');
    await page.goto('/profile');
    const bioTextarea = page.getByLabel(/^bio$/i);
    await bioTextarea.focus();
    await page.keyboard.type(' ' + sentence);
    await expect(bioTextarea).toBeFocused();

    // Chatbot input
    await page.goto('/about');
    const chatTrigger = page.getByRole('button', { name: /open skillbridge help chat/i });
    await chatTrigger.click();
    const chatInput = page.getByPlaceholder(/ask about tasks, skillcoins/i);
    await chatInput.focus();
    await page.keyboard.type(sentence);
    await expect(chatInput).toBeFocused();
    await expect(chatInput).toHaveValue(sentence);
  });
});

