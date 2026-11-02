import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from '../../../routes/index.jsx';
import { setMockUser, resetMockUser } from '../../../mocks/handlers.js';
import { queryClient } from '../../../lib/api/query.js';

describe('Password Recovery: Forgot Password and Reset Password', () => {
  beforeEach(() => {
    resetMockUser();
    setMockUser(null);
    queryClient.clear();
  });

  describe('Forgot Password (/forgot-password)', () => {
    it('validates email field on submission', async () => {
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/forgot-password'],
      });

      render(<RouterProvider router={router} />);

      const heading = await screen.findByRole('heading', { name: /reset your password/i });
      expect(heading).toBeInTheDocument();

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      expect(await screen.findByText(/please enter a valid campus email address/i)).toBeInTheDocument();
    });

    it('submits valid email and renders check inbox confirmation', async () => {
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/forgot-password'],
      });

      const { container } = render(<RouterProvider router={router} />);

      await screen.findByRole('heading', { name: /reset your password/i });

      const emailInput = screen.getByLabelText(/campus email address/i);
      await user.type(emailInput, 'student@skillbridge.edu');

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      expect(await screen.findByRole('heading', { name: /check your inbox/i })).toBeInTheDocument();
      expect(
        screen.getByText(/if an account exists for that email, a password reset link has been sent/i)
      ).toBeInTheDocument();

      const returnLink = screen.getByRole('link', { name: /return to sign in/i });
      expect(returnLink).toHaveAttribute('href', '/login');

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('Reset Password (/reset-password)', () => {
    it('displays error alert when reset token is missing from query string', async () => {
      const router = createMemoryRouter(routes, {
        initialEntries: ['/reset-password'],
      });

      render(<RouterProvider router={router} />);

      expect(await screen.findByRole('heading', { name: /invalid or missing link/i })).toBeInTheDocument();
      expect(screen.getByText(/this password reset link is missing a valid reset token/i)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /request new reset link/i })).toHaveAttribute(
        'href',
        '/forgot-password'
      );
    });

    it('validates password complexity and confirmation match when token is present', async () => {
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/reset-password?token=sample-reset-token-123'],
      });

      render(<RouterProvider router={router} />);

      await screen.findByRole('heading', { name: /create new password/i });

      const passwordInput = screen.getByLabelText(/^new password/i);
      const confirmInput = screen.getByLabelText(/confirm new password/i);
      const submitButton = screen.getByRole('button', { name: /save new password/i });

      // Mismatch
      await user.type(passwordInput, 'ValidPass123!');
      await user.type(confirmInput, 'DifferentPass456!');
      await user.click(submitButton);

      expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    });

    it('handles invalid token from server gracefully', async () => {
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/reset-password?token=invalid-token'],
      });

      render(<RouterProvider router={router} />);

      await screen.findByRole('heading', { name: /create new password/i });

      await user.type(screen.getByLabelText(/^new password/i), 'ValidPass123!');
      await user.type(screen.getByLabelText(/confirm new password/i), 'ValidPass123!');
      await user.click(screen.getByRole('button', { name: /save new password/i }));

      const alert = await screen.findByRole('alert');
      expect(alert).toHaveTextContent(/this password reset link is invalid or has expired/i);
    });

    it('successfully resets password and presents sign in button', async () => {
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/reset-password?token=valid-reset-token-777'],
      });

      const { container } = render(<RouterProvider router={router} />);

      await screen.findByRole('heading', { name: /create new password/i });

      await user.type(screen.getByLabelText(/^new password/i), 'NewSecurePass99!');
      await user.type(screen.getByLabelText(/confirm new password/i), 'NewSecurePass99!');
      await user.click(screen.getByRole('button', { name: /save new password/i }));

      expect(
        await screen.findByRole('heading', { name: /password reset complete/i })
      ).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /sign in to your account/i })).toHaveAttribute(
        'href',
        '/login'
      );

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });
});

