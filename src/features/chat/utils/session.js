/**
 * Chat Session Management
 *
 * Keeps the backend-issued session ID in memory or sessionStorage only.
 * Never generates synthetic client session IDs (backend expects Mongo ObjectId).
 * Never uses localStorage or cookies.
 */

const SESSION_KEY = 'sb_chat_session_id';
let inMemorySessionId = null;

export function getChatSessionId() {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage.getItem(SESSION_KEY) || null;
    }
  } catch {
    // sessionStorage not available (restricted environments)
  }

  return inMemorySessionId || null;
}

export function setChatSessionId(id) {
  if (!id || typeof id !== 'string') return null;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(SESSION_KEY, id);
      return id;
    }
  } catch {
    // sessionStorage not available
  }
  inMemorySessionId = id;
  return id;
}

export function resetChatSessionId() {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // sessionStorage not available
  }
  inMemorySessionId = null;
  return null;
}
