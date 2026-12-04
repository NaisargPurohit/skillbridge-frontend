/**
 * Maps internal backend role identifiers to user-facing display labels.
 * Keeps backend role values ('moderator', 'student', 'requester') intact at the API boundary.
 *
 * @param {string | null | undefined} role
 * @returns {string}
 */
export function roleLabel(role) {
  if (!role || typeof role !== 'string') return '';
  const normalized = role.trim().toLowerCase();
  switch (normalized) {
    case 'moderator':
    case 'admin':
      return 'Admin';
    case 'student':
      return 'Student';
    case 'requester':
      return 'Requester';
    default:
      return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  }
}

export default roleLabel;
