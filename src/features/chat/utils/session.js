/**
 * Chat Session Management
 *
 * Keeps the session ID in memory or sessionStorage only.
 * Never uses localStorage or cookies.
 */

const SESSION_KEY = 'sb_chat_session_id';
let inMemorySessionId = null;

export function getChatSessionId() {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      let id = window.sessionStorage.getItem(SESSION_KEY);
      if (!id) {
        id = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        window.sessionStorage.setItem(SESSION_KEY, id);
      }
      return id;
    }
  } catch {
    // sessionStorage not available (restricted environments)
  }

  if (!inMemorySessionId) {
    inMemorySessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }
  return inMemorySessionId;
}

export function resetChatSessionId() {
  const newId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(SESSION_KEY, newId);
    }
  } catch {
    // sessionStorage not available
  }
  inMemorySessionId = newId;
  return newId;
}

