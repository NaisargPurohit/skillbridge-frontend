import React from 'react';
import { Navigate, useLocation, Outlet, Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from './AuthContext.jsx';
import { queryKeys } from '../../lib/api/query.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { isRoleAuthorized } from './roles.js';

/**
 * ProtectedRoute component for route authorization.
 *
 * Checks if user is authenticated and verifies their role against authorized roles.
 * Reads verified session from /api/me and TanStack cache.
 *
 * @param {Object} props
 * @param {string[]} [props.roles] - Optional list of authorized roles (e.g. ['admin'], ['student'])
 * @param {React.ReactNode} [props.children] - Child elements or Outlet fallback
 */
export function ProtectedRoute({ roles, children }) {
  const { isAuthenticated: contextAuth, role: contextRole, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const cachedUser = queryClient.getQueryData(queryKeys.auth.me);
  const isAuthenticated = contextAuth || Boolean(cachedUser);
  const role = contextRole || cachedUser?.role;
  const location = useLocation();

  if (isLoading && !isAuthenticated) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Checking authorization..."
        className="flex min-h-[50vh] flex-col items-center justify-center p-8"
      >
        <div className="w-full max-w-md space-y-4 text-center">
          <Skeleton className="mx-auto h-12 w-12 rounded-full" />
          <Skeleton className="mx-auto h-6 w-48" />
          <Skeleton className="mx-auto h-4 w-64" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?returnTo=${encodeURIComponent(returnTo)}`} replace />;
  }

  if (roles && roles.length > 0 && !isRoleAuthorized(roles, role)) {
    return (
      <div
        role="alert"
        className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center"
      >
        <div className="border-danger/20 max-w-md rounded-card border bg-white p-8 shadow-soft">
          <div className="bg-danger/10 mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-danger">
            <ShieldAlert className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="mb-2 font-display text-2xl font-bold text-ink">Access Restricted</h1>
          <p className="font-body text-sm text-surface-muted">
            This section is reserved for {roles.join(' or ')} accounts. Your account has the role{' '}
            <strong className="text-ink">{role || 'guest'}</strong>.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link to="/dashboard">
              <Button variant="primary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Go to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children ? children : <Outlet />;
}

export default ProtectedRoute;
