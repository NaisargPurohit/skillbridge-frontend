import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { resetMockState } from './test-helpers.js';

const shotDir = path.join(os.tmpdir(), 'sb-r10-google');

async function installMockGsi(page, credentialValue) {
  await page.addInitScript((cred) => {
    window.__SB_GOOGLE_CLIENT_ID__ = 'mock-google-client-id';
    let cb = null;
    window.google = {
      accounts: {
        id: {
          initialize: (cfg) => {
            cb = cfg.callback;
          },
          renderButton: (el, opts) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.setAttribute('data-testid', 'mock-gsi-render-btn');
            btn.textContent = opts?.text === 'signup_with' ? 'Sign up with Google' : 'Continue with Google';
            btn.style.cssText =
              opts?.theme === 'filled_black'
                ? 'background:#131314;color:#e3e3e3;border:1px solid #8e918f;border-radius:9999px;padding:10px 24px;font-weight:500;cursor:pointer;'
                : 'background:#ffffff;color:#1f1f1f;border:1px solid #747775;border-radius:9999px;padding:10px 24px;font-weight:500;cursor:pointer;';
            btn.onclick = () => cb && cb({ credential: cred });
            el.appendChild(btn);
          },
        },
      },
    };
  }, credentialValue);
}

test.describe('Google Sign-In Frontend Flow (Mocked)', () => {
  test.beforeAll(() => {
    fs.mkdirSync(shotDir, { recursive: true });
  });

  test.beforeEach(async ({ page }) => {
    await resetMockState(page, { role: 'visitor' });
  });

  test('existing user signs in with Google on /login and screenshots light/dark', async ({ page }) => {
    for (const theme of ['light', 'dark']) {
      await page.addInitScript((t) => localStorage.setItem('sb_theme', t), theme);
      await installMockGsi(page, 'mock-google-credential-student');
      await page.goto('/login', { waitUntil: 'load' });
      const gsiBtn = page.getByTestId('mock-gsi-render-btn');
      await expect(gsiBtn).toBeVisible();
      await page.screenshot({ path: path.join(shotDir, `login-google-${theme}.png`) });
      if (theme === 'dark') {
        await gsiBtn.click();
        await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
      }
    }
  });

  test('new user sees Finish your profile step (NEEDS_PROFILE) on /register and completes sign in', async ({
    page,
  }) => {
    await installMockGsi(page, 'mock-google-credential-new');
    await page.goto('/register', { waitUntil: 'load' });
    const gsiBtn = page.getByTestId('mock-gsi-render-btn');
    await expect(gsiBtn).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, 'register-google-light.png') });

    await gsiBtn.click();
    const form = page.getByTestId('google-finish-profile-form');
    await expect(form).toBeVisible();
    await form.getByLabel(/college or institution/i).fill('BMS College of Engineering');
    await form.getByTestId('google-finish-submit').click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10000 });
  });
});
