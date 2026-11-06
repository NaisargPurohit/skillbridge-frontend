/**
 * Date and presentation formatters for verified Impact Passport records.
 * Enforces human-friendly formatting and prevents raw ISO strings.
 */

/**
 * Formats an ISO date into month and year (e.g. "Sep 2026").
 * @param {string} dateStr
 * @returns {string}
 */
export function formatMonthYear(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Formats a completion date into a clean date string (e.g. "Nov 2026" or "Nov 4, 2026").
 * @param {string} dateStr
 * @returns {string}
 */
export function formatCompletedDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

