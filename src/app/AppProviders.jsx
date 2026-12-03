import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../lib/api/query.js';
import { AuthProvider } from '../features/auth/AuthContext.jsx';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { GlobalApiToast } from '../components/ui/GlobalApiToast.jsx';
import { CookieNotice } from '../components/ui/CookieNotice.jsx';
import { ErrorBoundary } from '../components/ui/ErrorBoundary.jsx';
import { ThemeProvider } from '../lib/theme/ThemeContext.jsx';

/**
 * AppProviders composes global state, network queries, authentication,
 * toast notifications, cookie notice, and error boundary wrappers.
 */
export function AppProviders({ children }) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <ToastProvider>
              <GlobalApiToast />
              {children}
              <CookieNotice />
            </ToastProvider>
          </AuthProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default AppProviders;
