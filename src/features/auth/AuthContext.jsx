import React, { createContext, useContext, useCallback } from 'react';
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
 * - Never store tokens in localStorage (cookies only).
 * - Never trust client for role or premium: always read from /api/me.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();

  const {
    data: user = null,
    isLoading,
    isFetching,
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
    staleTime: 1000 * 60 * 5, // 5 minutes fresh
    retry: false,
  });

  const cachedUser = queryClient.getQueryData(queryKeys.auth.me);
  const activeUser = user || cachedUser || null;

  const login = useCallback(async ({ email, password }) => {
    const res = await apiClient.post(
      '/api/auth/login',
      { email, password },
      { skipErrorToast: true }
    );
    const loggedInUser = res?.user || res?.data?.user;
    if (loggedInUser) {
      queryClient.setQueryData(queryKeys.auth.me, loggedInUser);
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
      { skipErrorToast: true }
    );
    const registeredUser = res?.user || res?.data?.user;
    if (registeredUser) {
      queryClient.setQueryData(queryKeys.auth.me, registeredUser);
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
      await apiClient.post('/api/auth/logout', {});
    } finally {
      queryClient.setQueryData(queryKeys.auth.me, null);
      queryClient.clear();
    }
  }, [queryClient]);

  const value = {
    user: activeUser,
    isAuthenticated: Boolean(activeUser),
    role: activeUser?.role || null,
    isPremium: Boolean(activeUser?.isPremium),
    coins: activeUser?.coins ?? 0,
    isLoading: (isLoading || (isFetching && !activeUser)) && !activeUser,
    error,
    login,
    register,
    forgotPassword,
    resetPassword,
    logout,
    refreshUser: refetch,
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

