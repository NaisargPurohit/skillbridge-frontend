import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthContext } from '../AuthContext.jsx';
import { ProtectedRoute } from '../ProtectedRoute.jsx';

function renderWithAuth(ui, authValue, initialRoute = '/protected') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={[initialRoute]}>
          <Routes>
            <Route path="/login" element={<div>Login Page Mock</div>} />
            <Route path="/protected" element={ui} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}

describe('ProtectedRoute component', () => {
  it('renders loading skeleton while checking authentication', () => {
    renderWithAuth(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>,
      {
        isAuthenticated: false,
        isLoading: true,
        role: null,
      }
    );

    expect(screen.getByRole('status', { name: /checking authorization/i })).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('redirects unauthenticated users to /login', () => {
    renderWithAuth(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>,
      {
        isAuthenticated: false,
        isLoading: false,
        role: null,
      }
    );

    expect(screen.getByText('Login Page Mock')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('renders protected content when user is authenticated without role restriction', () => {
    renderWithAuth(
      <ProtectedRoute>
        <div>Secret Student Content</div>
      </ProtectedRoute>,
      {
        isAuthenticated: true,
        isLoading: false,
        role: 'student',
      }
    );

    expect(screen.getByText('Secret Student Content')).toBeInTheDocument();
  });

  it('blocks access when user role does not match required roles (renders 403 screen)', () => {
    renderWithAuth(
      <ProtectedRoute roles={['admin']}>
        <div>Super Secret Admin Panel</div>
      </ProtectedRoute>,
      {
        isAuthenticated: true,
        isLoading: false,
        role: 'student',
      }
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /access restricted/i })).toBeInTheDocument();
    expect(screen.queryByText('Super Secret Admin Panel')).not.toBeInTheDocument();
  });

  it('grants access when user role matches one of allowed roles', () => {
    renderWithAuth(
      <ProtectedRoute roles={['admin', 'requester']}>
        <div>Management Section</div>
      </ProtectedRoute>,
      {
        isAuthenticated: true,
        isLoading: false,
        role: 'requester',
      }
    );

    expect(screen.getByText('Management Section')).toBeInTheDocument();
  });

  it('maps backend moderator role to admin console permissions and grants access', () => {
    renderWithAuth(
      <ProtectedRoute roles={['admin']}>
        <div>Moderator Console Access</div>
      </ProtectedRoute>,
      {
        isAuthenticated: true,
        isLoading: false,
        role: 'moderator',
      }
    );

    expect(screen.getByText('Moderator Console Access')).toBeInTheDocument();
  });

  it('blocks non-moderator students from admin console with 403 Forbidden screen', () => {
    renderWithAuth(
      <ProtectedRoute roles={['admin']}>
        <div>Moderator Console Access</div>
      </ProtectedRoute>,
      {
        isAuthenticated: true,
        isLoading: false,
        role: 'student',
      }
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /access restricted/i })).toBeInTheDocument();
    expect(screen.queryByText('Moderator Console Access')).not.toBeInTheDocument();
  });
});

