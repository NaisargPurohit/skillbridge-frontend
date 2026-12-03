import React from 'react';
import { Navigate, useLocation, Outlet, Link } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { isRoleAuthorized } from './roles.js';

/**
 * ProtectedRoute component for route authorization.
 *
 * Checks if user is authenticated and verifies their role against authorized roles.
 * Reads verified session directly from useAuth (derived from GET /api/me).
 *
 * @param {Object} props
 * @param {string[]} [props.roles] - Optional list of authorized roles (e.g. ['admin'], ['student'])
 * @param {React.ReactNode} [props.children] - Child elements or Outlet fallback
 */
export function ProtectedRoute({ roles, children }) {
  const { status, role, isLoading } = useAuth();
  const location = useLocation();

  // While /api/me is resolving, render accessible loading status and never redirect
  if (status === 'loading' || isLoading) {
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

  // Once /api/me has answered UNAUTHORIZED, redirect to /login remembering intended destination
  if (status === 'unauthenticated') {
    const returnTo = `${location.pathname}${location.search}${location.hash || ''}`;
    return (
      <Navigate
        to={`/login?returnTo=${encodeURIComponent(returnTo)}`}
        state={{ from: location }}
        replace
      />
    );
  }

  // Once role is known, if not authorized for this section, display accessible 403 Forbidden
  if (roles && roles.length > 0 && !isRoleAuthorized(roles, role)) {
    return (
      <div
        role="alert"
        className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center"
      >
        <div className="border-danger/20 max-w-md rounded-card border bg-surface-card p-8 shadow-soft">
          <div className="bg-danger/10 mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-danger dark:text-red-400">
            <ShieldAlert className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="mb-2 font-display text-2xl font-bold text-surface-heading">Access Restricted</h1>
          <p className="font-body text-sm text-surface-muted">
            This section is reserved for {roles.join(' or ')} accounts. Your account has the role{' '}
            <strong className="text-surface-heading">{role || 'guest'}</strong>.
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
