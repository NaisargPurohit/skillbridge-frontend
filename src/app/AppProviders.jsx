import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../lib/api/query.js';
import { AuthProvider } from '../features/auth/AuthContext.jsx';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { GlobalApiToast } from '../components/ui/GlobalApiToast.jsx';
import { ErrorBoundary } from '../components/ui/ErrorBoundary.jsx';

/**
 * AppProviders composes global state, network queries, authentication,
 * toast notifications, and error boundary wrappers.
 */
export function AppProviders({ children }) {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <GlobalApiToast />
            {children}
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default AppProviders;

