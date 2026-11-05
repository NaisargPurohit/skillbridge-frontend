/**
 * Task discovery & detail formatters and helper utilities.
 */

/**
 * Format due date for friendly presentation
 * @param {string} dateStr - ISO date string or formatted date
 * @returns {string}
 */
export function formatDueDate(dateStr) {
  if (!dateStr) return 'Flexible';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Calculate countdown string for early access tasks from API timestamp
 * @param {string} untilStr - ISO date string
 * @returns {string}
 */
export function getEarlyAccessCountdown(untilStr) {
  if (!untilStr) return 'Early Access';
  try {
    const target = new Date(untilStr).getTime();
    const now = Date.now();
    const diffMs = target - now;

    if (diffMs <= 0) return 'Ends soon';

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const days = Math.floor(hours / 24);

    if (days > 1) {
      return `${days}d left`;
    }
    if (hours > 0) {
      return `${hours}h ${minutes}m left`;
    }
    return `${minutes}m left`;
  } catch {
    return 'Early Access';
  }
}

/**
 * Format compensation label adhering to product guidelines:
 * Paid tasks show amount as a label only: 'paid by the college outside the app'.
 *
 * @param {Object} task
 * @returns {string}
 */
export function formatCompensationLabel(task) {
  if (!task) return 'Volunteer';
  if (task.compensation === 'Paid') {
    const amount = task.paidAmount || '$50';
    return `Paid: ${amount} (paid by the college outside the app)`;
  }
  return 'Volunteer';
}

