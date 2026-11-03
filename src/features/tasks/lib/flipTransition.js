/**
 * Flip Transition Manager
 *
 * Implements GSAP Flip animation when opening a task card into its detail page.
 * Strictly complies with accessibility and navigation constraints:
 * - Falls back to a plain fade under prefers-reduced-motion.
 * - Falls back to a plain fade on slow navigation (> 1000ms latency) or direct URL loads.
 * - Restores DOM styling with clearProps: 'all' to never disrupt keyboard focus order or Back button flow.
 */

import { getFlip } from '../../../lib/gsap/register.js';

let lastFlipRecord = null;

/**
 * Capture state of a card before navigating to detail
 * @param {HTMLElement} element - Card DOM element
 * @param {string} taskId - Target task ID
 */
export async function captureFlipState(element, taskId) {
  if (typeof window === 'undefined' || !element) return;
  const isReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if (isReduced) {
    lastFlipRecord = null;
    return;
  }

  try {
    const Flip = await getFlip();
    if (!Flip) return;
    const state = Flip.getState(element);
    lastFlipRecord = {
      taskId,
      state,
      capturedAt: Date.now(),
    };
  } catch {
    lastFlipRecord = null;
  }
}

/**
 * Retrieve and consume the last captured flip state for a specific task.
 * Returns null if navigation was slow (> 1000ms) or on direct link loads.
 *
 * @param {string} taskId
 * @returns {Object|null}
 */
export function popFlipState(taskId) {
  if (!lastFlipRecord) return null;
  if (lastFlipRecord.taskId !== taskId) {
    lastFlipRecord = null;
    return null;
  }

  const elapsed = Date.now() - lastFlipRecord.capturedAt;
  const state = lastFlipRecord.state;
  lastFlipRecord = null;

  // Fall back to plain fade on slow navigation (> 1000ms)
  if (elapsed > 1000) {
    return null;
  }

  return state;
}

