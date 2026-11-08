import { test, expect } from '@playwright/test';
import { resetMockState, loginAs } from './test-helpers.js';

test.describe('Chatbot Widget Flow @key-flow', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'student');
  });

  test('open chatbot, send message, receive FAQ response, and Esc returns focus', async ({ page }) => {
    await page.goto('/about');

    // 1. Locate floating chat trigger button
    const chatBtn = page.getByRole('button', { name: /open skillbridge help chat/i });
    await expect(chatBtn).toBeVisible();

    // 2. Open chat
    await chatBtn.click();
    const chatPanel = page.getByRole('region', { name: /skillbridge help/i });
    await expect(chatPanel).toBeVisible();

    // 3. Type question into chat input
    const input = page.getByPlaceholder(/ask about tasks, skillcoins/i);
    await expect(input).toBeFocused();
    await input.fill('Tell me about SkillCoins');

    // Send question
    const sendBtn = page.getByRole('button', { name: /send message/i });
    await sendBtn.click();

    // 4. Verify message rendered and FAQ response arrives with "From our FAQ" attribution
    await expect(page.getByText('Tell me about SkillCoins')).toBeVisible();
    await expect(page.getByText('From our FAQ')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/you receive 100 coins on signup/i)).toBeVisible();

    // 5. Press Escape to close and verify focus returns to chat trigger button
    await page.keyboard.press('Escape');
    await expect(chatPanel).not.toBeVisible();
    await expect(chatBtn).toBeFocused();
  });
});

