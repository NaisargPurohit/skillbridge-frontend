/**
 * In-Memory Profile Draft Store
 *
 * Strict Rule: Profile drafts live strictly in JavaScript memory only.
 * No localStorage or sessionStorage is ever used.
 */

let inMemoryProfileDraft = null;

/**
 * Retrieve the current in-memory draft.
 * @returns {Object|null}
 */
export function getProfileDraft() {
  return inMemoryProfileDraft ? { ...inMemoryProfileDraft } : null;
}

/**
 * Save an updated draft to memory.
 * @param {Object} draft
 */
export function setProfileDraft(draft) {
  if (!draft) {
    inMemoryProfileDraft = null;
    return;
  }
  inMemoryProfileDraft = {
    ...draft,
    _savedAt: Date.now(),
  };
}

/**
 * Clear the in-memory draft (e.g. after a successful server save or reset).
 */
export function clearProfileDraft() {
  inMemoryProfileDraft = null;
}

