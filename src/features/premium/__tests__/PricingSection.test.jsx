import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { axe } from 'jest-axe';
import { ToastProvider } from '../../../components/ui/Toast.jsx';
import { AuthContext } from '../../auth/AuthContext.jsx';
import { PremiumPage } from '../../../pages/PremiumPage.jsx';
import { MOCK_STUDENT, resetMockUser, setMockUser } from '../../../mocks/handlers.js';

function renderPremium(user = { ...MOCK_STUDENT, coins: 200, coinBalance: 200, isPremium: false }) {
  if (user) setMockUser(user);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
  });
  const authValue = {
    user,
    role: user?.role || 'student',
    isPremium: Boolean(user?.isPremium),
    login: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
  };
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={authValue}>
        <ToastProvider>
          <MemoryRouter initialEntries={['/premium']}>
            <PremiumPage />
          </MemoryRouter>
        </ToastProvider>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}

describe('Premium PricingSection', () => {
  beforeEach(() => {
    resetMockUser();
    vi.restoreAllMocks();
  });

  it('toggles between 7 days (60 SC) and 30 days (150 SC), updates aria-live text, and opens UpgradeDialog with selected duration', async () => {
    const user = userEvent.setup();
    const { container } = renderPremium();

    expect(await screen.findByTestId('pricing-live-announcement')).toHaveTextContent(
      'Premium for 30 days costs 150 SkillCoins'
    );
    expect(screen.getByTestId('premium-plan-cta')).toHaveTextContent('Unlock for 150 SC');

    await user.click(screen.getByTestId('duration-toggle-7d'));
    expect(screen.getByTestId('pricing-live-announcement')).toHaveTextContent(
      'Premium for 7 days costs 60 SkillCoins'
    );
    expect(screen.getByTestId('premium-plan-cta')).toHaveTextContent('Unlock for 60 SC');

    await user.click(screen.getByTestId('premium-plan-cta'));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(await screen.findByTestId('purchase-pass-btn')).toHaveTextContent(
      /Unlock for 60 SkillCoins/i
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('shows insufficient balance hint and disabled purchase inside UpgradeDialog when coins < cost', async () => {
    const user = userEvent.setup();
    renderPremium({ ...MOCK_STUDENT, coins: 20, coinBalance: 20, isPremium: false });

    expect(await screen.findByText(/Need 130 more SC/i)).toBeInTheDocument();
    await user.click(screen.getByTestId('premium-plan-cta'));
    expect(await screen.findByTestId('insufficient-coins-banner')).toBeInTheDocument();
    expect(screen.getByTestId('purchase-pass-btn')).toBeDisabled();
  });

  it('renders visitor links when logged out and never shows cash/trial/credit card copy', async () => {
    renderPremium(null);
    expect(await screen.findByTestId('free-plan-cta')).toHaveAttribute('href', '/register');
    expect(screen.getByTestId('premium-plan-cta')).toHaveAttribute('href', '/login');
    await waitFor(() => {
      const body = document.body.textContent || '';
      expect(body).not.toMatch(/credit card|trial|\$/i);
    });
  });
});
