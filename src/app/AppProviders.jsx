import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../lib/api/query.js';
import { AuthProvider } from '../features/auth/AuthContext.jsx';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { GlobalApiToast } from '../components/ui/GlobalApiToast.jsx';
import { ErrorBoundary } from '../components/ui/ErrorBoundary.jsx';
import { ScrollProvider } from '../lib/scroll/ScrollProvider.jsx';

/**
 * AppProviders composes global state, network queries, authentication,
 * toast notifications, scroll engine, and error boundary wrappers.
 */
export function AppProviders({ children }) {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <ScrollProvider>
              <GlobalApiToast />
              {children}
            </ScrollProvider>
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default AppProviders;
