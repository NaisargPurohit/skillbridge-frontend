import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from '../../routes/index.jsx';
import { setMockUser, resetMockUser } from '../../mocks/handlers.js';

describe('Sign-in against mocks and reach /dashboard', () => {
  beforeEach(() => {
    resetMockUser();
  });

  it(
    'allows unauthenticated student to sign in on /login and redirects to /dashboard',
    async () => {
      // Start unauthenticated
      setMockUser(null);

      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/login'],
      });

      const { container } = render(<RouterProvider router={router} />);

      // Verify login form is displayed
      const heading = await screen.findByRole('heading', {
        name: /welcome back to skillbridge/i,
      });
      expect(heading).toBeInTheDocument();

      const emailInput = screen.getByLabelText(/campus email address/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /sign in to your account/i });

      // Enter student credentials
      await user.type(emailInput, 'student@skillbridge.edu');
      await user.type(passwordInput, 'Password123!');
      await user.click(submitButton);

      // Verify user arrives on /dashboard by waiting for unique dashboard elements
      const dashboardElement = await screen.findByRole(
        'heading',
        { level: 1, name: /welcome back/i },
        { timeout: 8000 }
      );
      expect(dashboardElement).toBeInTheDocument();

      expect(screen.getByTestId('dashboard-streak-card')).toBeInTheDocument();
      expect(screen.getByRole('navigation', { name: /sidebar navigation/i })).toBeInTheDocument();

      // Verify accessibility on dashboard
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    },
    20000
  );

  it('redirects unauthenticated direct visits to /dashboard back to /login', async () => {
    setMockUser(null);

    const router = createMemoryRouter(routes, {
      initialEntries: ['/dashboard'],
    });

    render(<RouterProvider router={router} />);

    // Should redirect to login page
    await waitFor(
      () => {
        expect(
          screen.getByRole('heading', { name: /welcome back to skillbridge/i })
        ).toBeInTheDocument();
      },
      { timeout: 5000 }
    );
  });
});
