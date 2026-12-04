import { test, expect } from '@playwright/test';
import { resetMockState } from './test-helpers.js';

test.describe('Auth Flow: Register, Login, and User Switching @key-flow', () => {
  test.beforeEach(async ({ page }) => {
    await resetMockState(page, { role: 'visitor' });
  });

  test('register validation errors, then successful registration and login', async ({ page }) => {
    await page.goto('/register');

    // 1. Verify register form renders with single h1
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toHaveText(/join skillbridge/i);

    // 2. Submit empty form to trigger validation errors
    const submitButton = page.getByRole('button', { name: /create account/i });
    await submitButton.click();

    // Verify client validation error alerts appear
    await expect(page.getByText(/full name must be at least 2 characters/i)).toBeVisible();
    await expect(page.getByText(/please enter a valid campus email/i)).toBeVisible();
    await expect(page.getByText(/please enter your college or institution/i)).toBeVisible();

    // 3. Fill in valid registration details
    await page.getByLabel(/full name/i).fill('Test Student');
    await page.getByLabel(/campus email address/i).fill('test.newstudent@skillbridge.edu');
    await page.getByLabel(/^password/i).fill('ValidPass123!');
    await page.getByLabel(/college or institution/i).fill('BMS College of Engineering');

    // Role defaults to Student
    await expect(page.getByRole('radio', { name: /^student$/i })).toBeChecked();

    // 4. Submit valid form
    await submitButton.click();

    // Redirects to /dashboard upon successful registration
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Verify 100 SkillCoins welcome balance
    await expect(page.getByText(/100/i).first()).toBeVisible();
  });

  test('login with wrong password displays one generic error message', async ({ page }) => {
    await page.goto('/login');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/welcome back/i);

    // Fill valid email but invalid password
    await page.getByLabel(/campus email address/i).fill('student@skillbridge.edu');
    await page.getByLabel(/^password/i).fill('WrongPassword');

    const signInButton = page.locator('form').getByRole('button', { name: /sign in/i });
    await signInButton.click();

    // Verify generic error message appears in role="alert"
    const alert = page.getByRole('alert');
    await expect(alert).toBeVisible();
    await expect(alert).toHaveText(/invalid email or password\. please try again\./i);
  });

  test('logout then login as another user shows no previous user data', async ({ page }) => {
    // 1. Sign in as first student (Pragati Sharma)
    await page.goto('/login');
    await page.getByLabel(/campus email address/i).fill('pragati.sharma@skillbridge.edu');
    await page.getByLabel(/^password/i).fill('Password123!');
    await page.locator('form').getByRole('button', { name: /sign in/i }).click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
    await expect(page.getByText('Pragati Sharma').first()).toBeVisible();

    // 2. Log out
    const signOutBtn = page.getByRole('button', { name: /log out|sign out/i }).first();
    await signOutBtn.click();

    // Redirected to /login
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 });

    // 3. Login as another student (Rohan Verma)
    await page.getByLabel(/campus email address/i).fill('rohan.verma@skillbridge.edu');
    await page.getByLabel(/^password/i).fill('Password123!');
    await page.locator('form').getByRole('button', { name: /sign in/i }).click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });

    // 4. Verify previous user's name is completely absent, new user is present
    await expect(page.getByText('Pragati Sharma')).toHaveCount(0);
    await expect(page.getByText('Rohan Verma').first()).toBeVisible();
  });
});

