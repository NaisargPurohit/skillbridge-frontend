import { apiClient } from '../../../lib/api/client.js';

/**
 * Sends a user message to the AI Chat API.
 *
 * @param {string} message - User query (max 500 chars).
 * @param {string} sessionId - Ephemeral session identifier.
 * @returns {Promise<{ reply: string, source?: string, sessionId: string }>}
 */
export async function sendChatMessage(message, sessionId) {
  const payload = sessionId ? { message, sessionId } : { message };
  const response = await apiClient.post(
    '/ai/chat',
    payload,
    { skipErrorToast: true }
  );
  return response?.data || response;
}

/**
 * Fetches active chat session history by sessionId.
 * Backend route: GET /api/ai/chat/:sessionId
 *
 * @param {string} sessionId - Ephemeral session identifier.
 * @returns {Promise<{ id: string, userId: string, messages: Array }>}
 */
export async function getChatSession(sessionId) {
  const response = await apiClient.get(
    `/ai/chat/${encodeURIComponent(sessionId)}`,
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
