import { apiClient } from '../../../lib/api/client.js';

/**
 * Sends a user message to the AI Chat API.
 *
 * @param {string} message - User query (max 500 chars).
 * @param {string} sessionId - Ephemeral session identifier.
 * @returns {Promise<{ reply: string, source?: string, sessionId: string }>}
 */
export async function sendChatMessage(message, sessionId) {
  const response = await apiClient.post(
    '/ai/chat',
    { message, sessionId },
    { skipErrorToast: true }
  );
  return response?.data || response;
}

/**
 * Clears an active chat session.
 *
 * @param {string} sessionId - Ephemeral session identifier.
 * @returns {Promise<{ cleared: boolean }>}
 */
export async function clearChatSession(sessionId) {
  const response = await apiClient.delete(
    `/ai/chat/${encodeURIComponent(sessionId)}`,
    { skipErrorToast: true }
  );
  return response?.data || response;
}
