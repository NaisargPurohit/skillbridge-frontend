import React, { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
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
        status: 'loading',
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
        status: 'unauthenticated',
        isAuthenticated: false,
        isLoading: false,
        role: null,
      }
    );

    expect(screen.getByText('Login Page Mock')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('shows the loading state and then the content without a redirect flash when authorization resolves', async () => {
    function TransitionWrapper() {
      const [auth, setAuth] = useState({
        status: 'loading',
        isLoading: true,
        isAuthenticated: false,
        user: null,
        role: null,
      });

      return (
        <AuthContext.Provider value={auth}>
          <MemoryRouter initialEntries={['/protected']}>
            <Routes>
              <Route path="/login" element={<div>Login Page Mock</div>} />
              <Route
                path="/protected"
                element={
                  <div>
                    <button
                      onClick={() =>
                        setAuth({
                          status: 'authenticated',
                          isLoading: false,
                          isAuthenticated: true,
                          user: { id: 'usr_1', role: 'student' },
                          role: 'student',
                        })
                      }
                    >
                      Resolve Auth
                    </button>
                    <ProtectedRoute>
                      <div>Guarded Sensitive Content</div>
                    </ProtectedRoute>
                  </div>
                }
              />
            </Routes>
          </MemoryRouter>
        </AuthContext.Provider>
      );
    }

    render(<TransitionWrapper />);

    // Step 1: Loading state is visible, NO redirect flash to /login
    expect(screen.getByRole('status', { name: /checking authorization/i })).toBeInTheDocument();
    expect(screen.queryByText('Login Page Mock')).not.toBeInTheDocument();
    expect(screen.queryByText('Guarded Sensitive Content')).not.toBeInTheDocument();

    // Step 2: Auth resolves to authenticated
    await userEvent.click(screen.getByText('Resolve Auth'));

    // Step 3: Content displays cleanly without redirecting to login
    expect(screen.getByText('Guarded Sensitive Content')).toBeInTheDocument();
    expect(screen.queryByText('Login Page Mock')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('an unauthenticated visit redirects to /login and comes back after login', async () => {
    function FullAuthFlowMock() {
      const [auth, setAuth] = useState({
        status: 'unauthenticated',
        isLoading: false,
        isAuthenticated: false,
        user: null,
        role: null,
      });

      function MockLoginPage() {
        const location = useLocation();
        const navigate = useNavigate();
        const returnTo = location.state?.from?.pathname || '/dashboard';

        return (
          <div>
            <h1>Login Page</h1>
            <p>Return destination: {returnTo}</p>
            <button
              onClick={() => {
                setAuth({
                  status: 'authenticated',
                  isLoading: false,
                  isAuthenticated: true,
                  user: { id: 'usr_1', role: 'student' },
                  role: 'student',
                });
                navigate(returnTo, { replace: true });
              }}
            >
              Sign In
            </button>
          </div>
        );
      }

      return (
        <AuthContext.Provider value={auth}>
          <MemoryRouter initialEntries={['/guarded-resource']}>
            <Routes>
              <Route path="/login" element={<MockLoginPage />} />
              <Route
                path="/guarded-resource"
                element={
                  <ProtectedRoute>
                    <div>Guarded Resource Reached</div>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </MemoryRouter>
        </AuthContext.Provider>
      );
    }

    render(<FullAuthFlowMock />);

    // 1. Redirected to /login because unauthenticated
    expect(await screen.findByText('Login Page')).toBeInTheDocument();
    expect(screen.getByText('Return destination: /guarded-resource')).toBeInTheDocument();
    expect(screen.queryByText('Guarded Resource Reached')).not.toBeInTheDocument();

    // 2. Perform sign in
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    // 3. Returned back to the remembered destination (/guarded-resource)
    expect(await screen.findByText('Guarded Resource Reached')).toBeInTheDocument();
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument();
  });

  it('renders protected content when user is authenticated without role restriction', () => {
    renderWithAuth(
      <ProtectedRoute>
        <div>Secret Student Content</div>
      </ProtectedRoute>,
      {
        status: 'authenticated',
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
        status: 'authenticated',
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
        status: 'authenticated',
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
        status: 'authenticated',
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
        status: 'authenticated',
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

