import React from 'react';
import { render, screen, waitFor, act, within } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from '../../../routes/index.jsx';
import { setMockUser, resetMockUser, setMockWalletBalance, MOCK_STUDENT } from '../../../mocks/handlers.js';
import { queryClient, queryKeys } from '../../../lib/api/query.js';

describe('Wallet & Navbar CoinChip', () => {
  beforeEach(() => {
    resetMockUser();
    setMockUser({ ...MOCK_STUDENT });
    setMockWalletBalance(null);
    queryClient.clear();
  });

  it('displays the wallet balance in the navbar and updates after a mock change', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/dashboard'],
    });

    render(<RouterProvider router={router} />);

    // Verify initial navbar coin chip renders 120
    const navbarChip = await screen.findByTestId('navbar-coin-chip');
    expect(navbarChip).toBeInTheDocument();
    expect(navbarChip).toHaveAttribute('aria-label', expect.stringContaining('120'));
    expect(within(navbarChip).getByTestId('coin-chip-amount')).toHaveTextContent('120');

    // Trigger mock wallet balance change to 160
    setMockWalletBalance(160);

    // Invalidate query to trigger live refetch
    await act(async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.wallet.root });
    });

    // Wait for the animated chip to update to 160
    await waitFor(
      () => {
        expect(navbarChip).toHaveAttribute('aria-label', expect.stringContaining('160'));
        expect(within(navbarChip).getByTestId('coin-chip-amount')).toHaveTextContent('160');
      },
      { timeout: 4000 }
    );
  });

  it('renders /wallet page with metrics, plain-language no-cash-value note, and history', async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ['/wallet'],
    });

    const { container } = render(<RouterProvider router={router} />);

    // Verify headings
    expect(await screen.findByRole('heading', { name: /skillcoin wallet/i })).toBeInTheDocument();

    // Verify plain-language no-cash-value notice
    expect(
      screen.getByText(/skillcoins have no cash value and cannot be bought/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/new accounts receive/i)
    ).toHaveTextContent(/100 skillcoins/i);

    // Verify balance metrics
    expect(screen.getByText(/current balance/i)).toBeInTheDocument();
    expect(screen.getByText(/pending verification/i)).toBeInTheDocument();
    expect(screen.getByText(/lifetime earned/i)).toBeInTheDocument();

    // Verify transaction history from GET /api/wallet/history
    expect(screen.getByRole('heading', { name: /transaction history/i })).toBeInTheDocument();
    expect(
      await screen.findByText(/completed: audit campus food waste data/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/welcome bonus for completing student onboarding/i)
    ).toBeInTheDocument();

    // Check accessibility
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
