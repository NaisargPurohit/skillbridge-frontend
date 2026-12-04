import React, { createContext, useContext, useCallback, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../lib/api/client.js';
import { queryKeys } from '../../lib/api/query.js';

export const AuthContext = createContext(null);

/**
 * AuthProvider wraps the application to provide authentication state,
 * user details (role, isPremium, coins) derived directly from /api/me,
 * and auth mutation functions (login, register, logout).
 *
 * Enforces security rules:
 * - Never store tokens or identity in localStorage / sessionStorage (cookies only).
 * - Never trust client for role or premium: always read from /api/me.
 * - Explicit status: 'loading' | 'authenticated' | 'unauthenticated'.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [authOverride, setAuthOverride] = useState(null); // 'authenticated' | 'unauthenticated' | null

  const {
    data: user = null,
    isLoading,
    isSuccess,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      try {
        const data = await apiClient.get('/api/me', {
          skipAuthRedirect: true,
          skipErrorToast: true,
        });
        return data;
      } catch (err) {
        if (err?.code === 'UNAUTHORIZED' || err?.status === 401) {
          return null;
        }
        throw err;
      }
    },
    staleTime: 1000 * 60, // 60 seconds fresh
    retry: false,
  });

  const cachedUser = queryClient.getQueryData(queryKeys.auth.me);
  const resolvedUser = user || cachedUser || null;

  // Calculate status strictly derived from /api/me query and explicit actions
  let status = 'loading';
  if (authOverride) {
    status = authOverride;
  } else if (resolvedUser) {
    status = 'authenticated';
  } else if (isLoading) {
    status = 'loading';
  } else if (isSuccess) {
    status = user ? 'authenticated' : 'unauthenticated';
  } else if (isError) {
    status = 'unauthenticated';
  }

  const rawUser = status === 'authenticated' ? resolvedUser : null;
  const isPremium = Boolean(
    rawUser?.isPremium ||
      (rawUser?.premiumUntil && new Date(rawUser.premiumUntil).getTime() > Date.now())
  );
  const activeUser = rawUser ? { ...rawUser, isPremium } : null;

  const login = useCallback(async ({ email, password }) => {
    const res = await apiClient.post(
      '/api/auth/login',
      { email, password },
      { skipErrorToast: true, skipAuthRedirect: true }
    );
    const loggedInUser = res?.user || res?.data?.user;
    if (loggedInUser) {
      queryClient.setQueryData(queryKeys.auth.me, loggedInUser);
      setAuthOverride('authenticated');
    }
    return res;
  }, [queryClient]);

  const register = useCallback(async ({ name, email, password, college, role, captchaToken }) => {
    const res = await apiClient.post(
      '/api/auth/register',
      {
        name,
        email,
        password,
        college,
        role,
        captchaToken,
      },
      { skipErrorToast: true, skipAuthRedirect: true }
    );
    const registeredUser = res?.user || res?.data?.user;
    if (registeredUser) {
      queryClient.setQueryData(queryKeys.auth.me, registeredUser);
      setAuthOverride('authenticated');
      // Backend credits the student signup bonus asynchronously via USER_REGISTERED listener;
      // refresh /api/me and /api/wallet shortly after registration so coinBalance is up to date.
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
        queryClient.invalidateQueries({ queryKey: queryKeys.wallet.root });
      }, 350);
    }
    return res;
  }, [queryClient]);

  const googleAuth = useCallback(async ({ credential, role, college }) => {
    const payload = { credential };
    if (role) payload.role = role;
    if (college) payload.college = college;
    const res = await apiClient.post('/api/auth/google', payload, {
      skipErrorToast: true,
      skipAuthRedirect: true,
    });
    const authedUser = res?.user || res?.data?.user;
    if (authedUser) {
      queryClient.setQueryData(queryKeys.auth.me, authedUser);
      setAuthOverride('authenticated');
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
        queryClient.invalidateQueries({ queryKey: queryKeys.wallet.root });
      }, 350);
    }
    return res;
  }, [queryClient]);

  const forgotPassword = useCallback(async ({ email }) => {
    return await apiClient.post(
      '/api/auth/forgot-password',
      { email },
      { skipErrorToast: true }
    );
  }, []);

  const resetPassword = useCallback(async ({ token, password }) => {
    return await apiClient.post(
      '/api/auth/reset-password',
      { token, password },
      { skipErrorToast: true }
    );
  }, []);

  const logout = useCallback(async () => {
    try {
      setAuthOverride('unauthenticated');
      await apiClient.post('/api/auth/logout', {});
    } finally {
      queryClient.setQueryData(queryKeys.auth.me, null);
      queryClient.clear();
      setAuthOverride('unauthenticated');
    }
  }, [queryClient]);

  const value = {
    user: activeUser,
    status, // 'loading' | 'authenticated' | 'unauthenticated'
    isAuthenticated: status === 'authenticated',
    role: activeUser?.role || null,
    isPremium,
    coins: activeUser?.coinBalance ?? activeUser?.coins ?? 0,
    isLoading: status === 'loading',
    error,
    login,
    register,
    googleAuth,
    forgotPassword,
    resetPassword,
    logout,
    refreshUser: useCallback(async () => {
      setAuthOverride(null);
      return refetch();
    }, [refetch]),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an <AuthProvider>');
  }
  return context;
}

export default AuthProvider;

