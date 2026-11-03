/**
 * TanStack Query Configuration & Query Key Convention
 */

import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2, // 2 minutes
      gcTime: 1000 * 60 * 10, // 10 minutes (garbage collection time)
      retry: (failureCount, error) => {
        // Do not retry client auth/forbidden errors
        if (
          error?.status === 401 ||
          error?.status === 403 ||
          error?.code === 'UNAUTHORIZED' ||
          error?.code === 'FORBIDDEN'
        ) {
          return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});

/**
 * Standard query key factory following TanStack conventions.
 */
export const queryKeys = {
  auth: {
    all: ['auth'],
    me: ['auth', 'me'],
  },
  projects: {
    all: ['projects'],
    list: (filters = {}) => ['projects', 'list', filters],
    detail: (id) => ['projects', 'detail', id],
    matches: ['projects', 'matches'],
  },
  wallet: {
    root: ['wallet'],
    history: ['wallet', 'history'],
  },
  notifications: {
    all: ['notifications'],
  },
  streak: {
    root: ['streak'],
  },
  passport: {
    detail: (id) => ['passport', id],
  },
  skills: {
    all: ['skills'],
  },
  students: {
    me: ['students', 'me'],
    detail: (id) => ['students', 'detail', id],
  },
};

