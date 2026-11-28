import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { server } from '../../mocks/server.js';
import { AuthContext } from '../../features/auth/AuthContext.jsx';
import { ToastProvider } from '../../components/ui/Toast.jsx';
import { StreakPage } from '../StreakPage.jsx';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
      },
    },
  });
}

function renderStreakPage({ isPremium = false } = {}) {
  const queryClient = createTestQueryClient();
  const mockAuthContext = {
    user: { id: 'u_1', name: 'Alex River', role: 'student', isPremium },
    role: 'student',
    isPremium,
    isAuthenticated: true,
    login: vi.fn(),
    logout: vi.fn(),
    switchRole: vi.fn(),
  };

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={mockAuthContext}>
        <ToastProvider>
          <MemoryRouter initialEntries={['/streak']}>
            <StreakPage />
          </MemoryRouter>
        </ToastProvider>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}

describe('StreakPage Component (Prompt F20)', () => {
  it('renders single H1, month switcher, and streak calendar grid', async () => {
    renderStreakPage({ isPremium: false });

    // Single H1 assertion
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('Streak Calendar');

    // Month switcher heading
    expect(await screen.findByText('November 2026')).toBeInTheDocument();

    // Previous and Next month buttons
    const prevBtn = screen.getByRole('button', { name: /Previous month/i });
    const nextBtn = screen.getByRole('button', { name: /Next month/i });
    expect(prevBtn).toBeInTheDocument();
    expect(nextBtn).toBeInTheDocument();

    // Heatmap calendar cells rendered
    const dayCells = await screen.findAllByTestId('streak-day-cell');
    expect(dayCells.length).toBeGreaterThan(20);
  });

  it('navigates months when clicking previous and next month buttons', async () => {
    renderStreakPage({ isPremium: false });

    await screen.findByText('November 2026');
    const prevBtn = screen.getByRole('button', { name: /Previous month/i });

    fireEvent.click(prevBtn);
    expect(await screen.findByText('October 2026')).toBeInTheDocument();

    const nextBtn = screen.getByRole('button', { name: /Next month/i });
    fireEvent.click(nextBtn);
    expect(await screen.findByText('November 2026')).toBeInTheDocument();
  });

  it('locks streak freeze under PremiumLockOverlay for non-premium student', async () => {
    renderStreakPage({ isPremium: false });

    const lockContainer = await screen.findByTestId('freeze-lock-container');
    expect(lockContainer).toBeInTheDocument();
    expect(screen.getByText(/Streak Freeze \(Premium Feature\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Unlock for 60/i)).toBeInTheDocument();
  });

  it('renders active streak freeze button for premium student and triggers freeze mutation', async () => {
    let freezeCalled = false;
    server.use(
      http.post('*/api/streak/freeze', () => {
        freezeCalled = true;
        return HttpResponse.json({
          success: true,
          message: 'Streak freeze activated for today.',
          isFrozen: true,
          freezesRemaining: 0,
        });
      })
    );

    renderStreakPage({ isPremium: true });

    const premiumContainer = await screen.findByTestId('freeze-premium-active');
    expect(premiumContainer).toBeInTheDocument();

    const freezeBtn = screen.getByRole('button', { name: /Activate Freeze/i });
    expect(freezeBtn).toBeInTheDocument();
    expect(freezeBtn).not.toBeDisabled();

    fireEvent.click(freezeBtn);

    await waitFor(() => {
      expect(freezeCalled).toBe(true);
    });
  });

  it('displays streak stats and milestone from GET /api/streak', async () => {
    server.use(
      http.get('*/api/streak', () => {
        return HttpResponse.json({
          success: true,
          data: {
            current: 9,
            longest: 18,
            activeToday: true,
            freezeAvailable: true,
            nextMilestone: 30,
          },
        });
      })
    );

    renderStreakPage({ isPremium: false });

    expect(await screen.findByText(/Next milestone: 30 days/i)).toBeInTheDocument();

    const currentStreakCard = screen.getByTestId('current-streak-card');
    expect(currentStreakCard).toHaveTextContent('9');

    const longestStreakCard = screen.getByTestId('longest-streak-card');
    expect(longestStreakCard).toHaveTextContent('18');
  });

  it('dispatches skillbridge:premium-required event when freeze returns 403 PREMIUM_REQUIRED', async () => {
    server.use(
      http.post('*/api/streak/freeze', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'PREMIUM_REQUIRED',
              message: 'Streak freeze requires premium pass.',
            },
          },
          { status: 403 }
        );
      })
    );

    let eventFired = false;
    const listener = () => {
      eventFired = true;
    };
    window.addEventListener('skillbridge:premium-required', listener);

    renderStreakPage({ isPremium: true });

    const freezeBtn = await screen.findByRole('button', { name: /Activate Freeze/i });
    fireEvent.click(freezeBtn);

    await waitFor(() => {
      expect(eventFired).toBe(true);
    });

    window.removeEventListener('skillbridge:premium-required', listener);
  });
});
