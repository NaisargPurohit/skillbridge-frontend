import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthContext } from '../AuthContext.jsx';
import { LoginPage } from '../../../pages/LoginPage.jsx';
import { RegisterPage } from '../../../pages/RegisterPage.jsx';

function renderAuthRoute(initialRoute, authValue) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider
        value={{
          login: async () => ({}),
          register: async () => ({}),
          googleAuth: async () => ({}),
          ...authValue,
        }}
      >
        <MemoryRouter initialEntries={[initialRoute]}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/dashboard" element={<div>Student Dashboard</div>} />
            <Route path="/requester" element={<div>Requester Dashboard</div>} />
            <Route path="/admin" element={<div>Admin Dashboard</div>} />
            <Route path="/tasks" element={<div>Tasks Page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}

describe('Auth page redirects', () => {
  it('redirects authenticated student from /login and /register to /dashboard', () => {
    const auth = { status: 'authenticated', isAuthenticated: true, role: 'student' };
    const { unmount } = renderAuthRoute('/login', auth);
    expect(screen.getByText('Student Dashboard')).toBeInTheDocument();
    unmount();

    renderAuthRoute('/register', auth);
    expect(screen.getByText('Student Dashboard')).toBeInTheDocument();
  });

  it('redirects authenticated requester and admin to their respective dashboards', () => {
    const { unmount } = renderAuthRoute('/login', {
      status: 'authenticated',
      isAuthenticated: true,
      role: 'requester',
    });
    expect(screen.getByText('Requester Dashboard')).toBeInTheDocument();
    unmount();

    renderAuthRoute('/register', {
      status: 'authenticated',
      isAuthenticated: true,
      role: 'moderator',
    });
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
  });

  it('honors returnTo for authenticated user on /login', () => {
    renderAuthRoute('/login?returnTo=%2Ftasks', {
      status: 'authenticated',
      isAuthenticated: true,
      role: 'student',
    });
    expect(screen.getByText('Tasks Page')).toBeInTheDocument();
  });

  it('renders register form for unauthenticated user on /register', () => {
    renderAuthRoute('/register', {
      status: 'unauthenticated',
      isAuthenticated: false,
      role: null,
    });
    expect(screen.getByRole('heading', { name: /join skillbridge/i })).toBeInTheDocument();
  });
});
