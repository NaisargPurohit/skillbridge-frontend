import { useAuth } from './AuthContext.jsx';
import { canAccessAdmin } from './roles.js';

/**
 * useRole hook provides verified role statuses read directly from /api/me.
 * Adheres to rule: Never trust client for role or premium.
 */
export function useRole() {
  const { role, isAuthenticated, isLoading, isPremium, user } = useAuth();

  return {
    role,
    user,
    isStudent: role === 'student',
    isRequester: role === 'requester',
    isAdmin: canAccessAdmin(role),
    isPremium,
    isAuthenticated,
    isLoading,
  };
}

export default useRole;

