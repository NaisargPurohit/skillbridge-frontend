import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from '../../../routes/index.jsx';
import { setMockUser, resetMockUser } from '../../../mocks/handlers.js';
import { queryClient } from '../../../lib/api/query.js';

describe('Auth Flow: Register, Login, and Logout', () => {
  beforeEach(() => {
    resetMockUser();
    queryClient.clear();
  });

  describe('Registration (/register)', () => {
    it('displays client-side validation errors when submitting an empty form', async () => {
      setMockUser(null);
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/register'],
      });

      render(<RouterProvider router={router} />);

      const heading = await screen.findByRole('heading', { name: /join skillbridge/i }, { timeout: 8000 });
      expect(heading).toBeInTheDocument();

      const submitButton = screen.getByRole('button', {
        name: /create account & receive 100 coins/i,
      });

      await user.click(submitButton);

      // Validate required error messages
      expect(await screen.findByText(/full name must be at least 2 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/please enter a valid campus email address/i)).toBeInTheDocument();
      expect(screen.getByText(/password must be at least 8 characters long/i)).toBeInTheDocument();
      expect(screen.getByText(/please enter your college or institution/i)).toBeInTheDocument();
    });

    it('enforces password rules: at least 8 characters with a letter and a number', async () => {
      setMockUser(null);
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/register'],
      });

      render(<RouterProvider router={router} />);

      await screen.findByRole('heading', { name: /join skillbridge/i }, { timeout: 8000 });

      const passwordInput = screen.getByLabelText(/^password/i);
      const submitButton = screen.getByRole('button', {
        name: /create account & receive 100 coins/i,
      });

      // Too short
      await user.type(passwordInput, 'abc1');
      await user.click(submitButton);
      expect(await screen.findByText(/password must be at least 8 characters long/i)).toBeInTheDocument();

      // Only letters
      await user.clear(passwordInput);
      await user.type(passwordInput, 'abcdefgh');
      await user.click(submitButton);
      expect(await screen.findByText(/password must contain at least one number/i)).toBeInTheDocument();

      // Only numbers
      await user.clear(passwordInput);
      await user.type(passwordInput, '12345678');
      await user.click(submitButton);
      expect(await screen.findByText(/password must contain at least one letter/i)).toBeInTheDocument();
    });

    it('preselects role from query parameter and defaults to student', async () => {
      setMockUser(null);

      // 1. Default to student
      const routerDefault = createMemoryRouter(routes, {
        initialEntries: ['/register'],
      });
      const { unmount } = render(<RouterProvider router={routerDefault} />);

      await screen.findByRole('heading', { name: /join skillbridge/i }, { timeout: 8000 });
      const studentRadio = screen.getByRole('radio', { name: /^student$/i });
      const requesterRadio = screen.getByRole('radio', { name: /campus org \/ requester/i });

      expect(studentRadio).toBeChecked();
      expect(requesterRadio).not.toBeChecked();

      // Ensure moderator and admin are never offered
      expect(screen.queryByRole('radio', { name: /admin/i })).toBeNull();
      expect(screen.queryByRole('radio', { name: /moderator/i })).toBeNull();

      unmount();

      // 2. Preselected requester from ?role=requester
      const routerRequester = createMemoryRouter(routes, {
        initialEntries: ['/register?role=requester'],
      });
      render(<RouterProvider router={routerRequester} />);

      await screen.findByRole('heading', { name: /join skillbridge/i }, { timeout: 8000 });
      const requesterRadioPreselected = screen.getByRole('radio', { name: /campus org \/ requester/i });
      expect(requesterRadioPreselected).toBeChecked();
    });

    it('displays the 100 SkillCoins notice and no-cash-value disclaimer', async () => {
      setMockUser(null);
      const router = createMemoryRouter(routes, {
        initialEntries: ['/register'],
      });

      render(<RouterProvider router={router} />);

      await screen.findByRole('heading', { name: /join skillbridge/i }, { timeout: 8000 });

      expect(
        screen.getByText(/new accounts receive 100 skillcoins on sign up!/i)
      ).toBeInTheDocument();
      expect(
        screen.getByText(/points with/i)
      ).toHaveTextContent(/no cash value/i);
    });

    it('maps server field errors from VALIDATION_ERROR details to form fields', async () => {
      setMockUser(null);
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/register'],
      });

      render(<RouterProvider router={router} />);

      await screen.findByRole('heading', { name: /join skillbridge/i }, { timeout: 8000 });

      // Fill valid client fields but using the duplicate mock email
      await user.type(screen.getByLabelText(/full name/i), 'Maya Lin');
      await user.type(screen.getByLabelText(/campus email address/i), 'existing@skillbridge.edu');
      await user.type(screen.getByLabelText(/^password/i), 'Password123!');
      await user.type(screen.getByLabelText(/college or institution/i), 'BMS College of Engineering');

      const submitButton = screen.getByRole('button', {
        name: /create account & receive 100 coins/i,
      });
      await user.click(submitButton);

      // Verify server error was mapped directly to email field error
      const emailError = await screen.findByText(/an account with this email address already exists/i);
      expect(emailError).toBeInTheDocument();
      expect(screen.getByLabelText(/campus email address/i)).toHaveAttribute('aria-invalid', 'true');
    });

    it(
      'successfully registers against mocks, awards 100 SkillCoins, and navigates to /dashboard',
      async () => {
        setMockUser(null);
        const user = userEvent.setup();
        const router = createMemoryRouter(routes, {
          initialEntries: ['/register'],
        });

        const { container } = render(<RouterProvider router={router} />);

        await screen.findByRole('heading', { name: /join skillbridge/i }, { timeout: 8000 });

        await user.type(screen.getByLabelText(/full name/i), 'Pragati Patel');
        await user.type(screen.getByLabelText(/campus email address/i), 'pragati.patel@bmsce.ac.in');
        await user.type(screen.getByLabelText(/^password/i), 'SecurePass2026!');
        await user.type(screen.getByLabelText(/college or institution/i), 'BMS College of Engineering');

        // Accessible registration form without violations
        const results = await axe(container);
        expect(results).toHaveNoViolations();

        const submitButton = screen.getByRole('button', {
          name: /create account & receive 100 coins/i,
        });
        await user.click(submitButton);

        // Verify redirect to dashboard
        const dashboardElement = await screen.findByRole(
          'heading',
          { level: 1, name: /welcome back/i },
          { timeout: 15000 }
        );
        expect(dashboardElement).toBeInTheDocument();
      },
      45000
    );
  });

  describe('Login (/login)', () => {
    it('displays client validation error for empty fields', async () => {
      setMockUser(null);
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/login'],
      });

      render(<RouterProvider router={router} />);

      await screen.findByRole('heading', { name: /welcome back to skillbridge/i }, { timeout: 8000 });

      const submitButton = screen.getByRole('button', { name: /sign in to your account/i });
      await user.click(submitButton);

      expect(await screen.findByText(/please enter a valid campus email address/i)).toBeInTheDocument();
      expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    });

    it('displays the generic message for INVALID_CREDENTIALS', async () => {
      setMockUser(null);
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/login'],
      });

      render(<RouterProvider router={router} />);

      await screen.findByRole('heading', { name: /welcome back to skillbridge/i }, { timeout: 8000 });

      await user.type(screen.getByLabelText(/campus email address/i), 'student@skillbridge.edu');
      await user.type(screen.getByLabelText(/^password/i), 'WrongPassword');

      const submitButton = screen.getByRole('button', { name: /sign in to your account/i });
      await user.click(submitButton);

      const alert = await screen.findByRole('alert');
      expect(alert).toHaveTextContent(/invalid email or password\. please try again\./i);
    });

    it('contains an accessible link to /forgot-password', async () => {
      setMockUser(null);
      const router = createMemoryRouter(routes, {
        initialEntries: ['/login'],
      });

      render(<RouterProvider router={router} />);

      await screen.findByRole('heading', { name: /welcome back to skillbridge/i }, { timeout: 8000 });

      const forgotLink = screen.getByRole('link', { name: /forgot password\?/i });
      expect(forgotLink).toHaveAttribute('href', '/forgot-password');
    });

    it('clears query cache on logout', async () => {
      // Start as logged-in student
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/dashboard'],
      });

      render(<RouterProvider router={router} />);

      // Wait until dashboard loads
      await screen.findByRole('heading', { level: 1, name: /welcome back/i }, { timeout: 8000 });

      // Put some dummy data in queryCache to verify it gets cleared
      queryClient.setQueryData(['test-key'], { dummy: 'data' });
      expect(queryClient.getQueryData(['test-key'])).toBeDefined();

      // Click sign out button
      const signOutButton = screen.getByRole('button', { name: /log out|sign out/i });
      await user.click(signOutButton);

      // Verify redirect back to /login
      await waitFor(() => {
        expect(
          screen.getByRole('heading', { name: /welcome back to skillbridge/i })
        ).toBeInTheDocument();
      });

      // Verify query cache is cleared
      expect(queryClient.getQueryData(['test-key'])).toBeUndefined();
    });

    it('renders labels and inputs with readable light styling and text-ink color', async () => {
      setMockUser(null);
      const router = createMemoryRouter(routes, {
        initialEntries: ['/login'],
      });

      render(<RouterProvider router={router} />);

      await screen.findByRole('heading', { name: /welcome back to skillbridge/i }, { timeout: 8000 });

      const emailLabel = screen.getByText(/campus email address/i);
      expect(emailLabel).toHaveClass('text-ink');
      expect(emailLabel).not.toHaveClass('dark:text-sand');

      const passwordLabel = screen.getByText(/^password/i);
      expect(passwordLabel).toHaveClass('text-ink');
      expect(passwordLabel).not.toHaveClass('dark:text-sand');

      const emailInput = screen.getByLabelText(/campus email address/i);
      expect(emailInput).toHaveClass('text-ink');
      expect(emailInput).toHaveClass('bg-white');

      const passwordInput = screen.getByLabelText(/^password/i);
      expect(passwordInput).toHaveClass('text-ink');
      expect(passwordInput).toHaveClass('bg-white');
    });

    it('renders quick sign-in mock buttons in dev/mock mode, but hides them when DEV is false', async () => {
      setMockUser(null);
      const router = createMemoryRouter(routes, {
        initialEntries: ['/login'],
      });

      const { unmount } = render(<RouterProvider router={router} />);
      await screen.findByRole('heading', { name: /welcome back to skillbridge/i }, { timeout: 8000 });

      // In dev mode with mock mode enabled:
      expect(screen.getByTestId('quick-sign-in-section')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /student/i })).toBeInTheDocument();

      unmount();

      // When DEV is false (production build):
      const originalDev = import.meta.env.DEV;
      try {
        import.meta.env.DEV = false;
        const routerProd = createMemoryRouter(routes, {
          initialEntries: ['/login'],
        });
        render(<RouterProvider router={routerProd} />);
        await screen.findByRole('heading', { name: /welcome back to skillbridge/i }, { timeout: 8000 });
        expect(screen.queryByTestId('quick-sign-in-section')).toBeNull();
        expect(screen.queryByRole('button', { name: /^student$/i })).toBeNull();
      } finally {
        import.meta.env.DEV = originalDev;
      }
    });
  });
});

