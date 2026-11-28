/**
 * Canonical Project Status Definitions and Predicates
 * Source of truth: C:/Users/Naisarg/Desktop/skillbridge-backend/src/models/Project.js
 * values: ['Draft', 'Published', 'Assigned', 'Submitted', 'Revision', 'Accepted', 'Closed']
 */

export const PROJECT_STATUS = Object.freeze({
  DRAFT: 'Draft',
  PUBLISHED: 'Published',
  ASSIGNED: 'Assigned',
  SUBMITTED: 'Submitted',
  REVISION: 'Revision',
  ACCEPTED: 'Accepted',
  CLOSED: 'Closed',
});

export const ALL_PROJECT_STATUSES = Object.freeze(Object.values(PROJECT_STATUS));

/**
 * Normalizes any task status representation (case-insensitive, legacy 'open', etc.)
 * to the canonical backend PascalCase status string.
 *
 * @param {string} [status]
 * @returns {string}
 */
export function normalizeProjectStatus(status) {
  if (!status || typeof status !== 'string') return PROJECT_STATUS.DRAFT;
  const s = status.trim().toLowerCase();
  switch (s) {
    case 'draft':
      return PROJECT_STATUS.DRAFT;
    case 'open':
    case 'published':
      return PROJECT_STATUS.PUBLISHED;
    case 'assigned':
    case 'in_progress':
      return PROJECT_STATUS.ASSIGNED;
    case 'submitted':
    case 'under_review':
      return PROJECT_STATUS.SUBMITTED;
    case 'revision':
    case 'revision_requested':
      return PROJECT_STATUS.REVISION;
    case 'accepted':
    case 'completed':
      return PROJECT_STATUS.ACCEPTED;
    case 'closed':
      return PROJECT_STATUS.CLOSED;
    default:
      return status;
  }
}

/**
 * Checks if a task is currently published and open for student applications.
 *
 * @param {Object|string} taskOrStatus
 * @returns {boolean}
 */
export function isOpenForApplications(taskOrStatus) {
  const status = typeof taskOrStatus === 'string' ? taskOrStatus : taskOrStatus?.status;
  return normalizeProjectStatus(status) === PROJECT_STATUS.PUBLISHED;
}

/**
 * Checks if a task has been assigned to a student (Assigned, Submitted, Revision, Accepted, Closed).
 *
 * @param {Object|string} taskOrStatus
 * @returns {boolean}
 */
export function isAssigned(taskOrStatus) {
  const status = typeof taskOrStatus === 'string' ? taskOrStatus : taskOrStatus?.status;
  const s = normalizeProjectStatus(status);
  return (
    s === PROJECT_STATUS.ASSIGNED ||
    s === PROJECT_STATUS.SUBMITTED ||
    s === PROJECT_STATUS.REVISION ||
    s === PROJECT_STATUS.ACCEPTED ||
    s === PROJECT_STATUS.CLOSED
  );
}

/**
 * Checks if a task is submittable by the assigned student (Assigned or Revision).
 *
 * @param {Object|string} taskOrStatus
 * @returns {boolean}
 */
export function isSubmittable(taskOrStatus) {
  const status = typeof taskOrStatus === 'string' ? taskOrStatus : taskOrStatus?.status;
  const s = normalizeProjectStatus(status);
  return s === PROJECT_STATUS.ASSIGNED || s === PROJECT_STATUS.REVISION;
}

/**
 * Checks if a task is currently in Revision status.
 *
 * @param {Object|string} taskOrStatus
 * @returns {boolean}
 */
export function isInRevision(taskOrStatus) {
  const status = typeof taskOrStatus === 'string' ? taskOrStatus : taskOrStatus?.status;
  return normalizeProjectStatus(status) === PROJECT_STATUS.REVISION;
}

/**
 * Checks if a task is completed/accepted (Accepted or Closed).
 *
 * @param {Object|string} taskOrStatus
 * @returns {boolean}
 */
export function isCompleted(taskOrStatus) {
  const status = typeof taskOrStatus === 'string' ? taskOrStatus : taskOrStatus?.status;
  const s = normalizeProjectStatus(status);
  return s === PROJECT_STATUS.ACCEPTED || s === PROJECT_STATUS.CLOSED;
}

export default {
  PROJECT_STATUS,
  ALL_PROJECT_STATUSES,
  normalizeProjectStatus,
  isOpenForApplications,
  isAssigned,
  isSubmittable,
  isInRevision,
  isCompleted,
};
