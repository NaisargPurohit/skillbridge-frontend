/**
 * Role mapping and authorization helper.
 *
 * The frontend console role name is 'admin', but the backend seeded role is 'moderator'.
 * This helper centralizes the mapping in one place so the string 'moderator' is not scattered.
 */

/**
 * Checks if a user's role has permission to access the admin / moderator console.
 *
 * @param {string | null | undefined} role - Role returned by /api/me
 * @returns {boolean} True if user is authorized for the admin console.
 */
export function canAccessAdmin(role) {
  return role === 'moderator' || role === 'admin';
}

/**
 * Returns the default dashboard path for a given user role.
 *
 * @param {string | null | undefined} role - User role
 * @returns {string}
 */
export function getDashboardPath(role) {
  if (canAccessAdmin(role)) return '/admin';
  if (role === 'requester') return '/requester';
  return '/dashboard';
}

/**
 * Checks if an effective user role satisfies any of the required route roles.
 *
 * @param {string[]} [requiredRoles] - List of authorized role names (e.g. ['admin', 'student']).
 * @param {string | null | undefined} userRole - Current user role.
 * @returns {boolean}
 */
export function isRoleAuthorized(requiredRoles, userRole) {
  if (!requiredRoles || requiredRoles.length === 0) return true;
  if (!userRole) return false;

  return requiredRoles.some((reqRole) => {
    if (reqRole === 'admin') {
      return canAccessAdmin(userRole);
    }
    return reqRole === userRole;
  });
}

