import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { server } from '../../../mocks/server.js';
import { AuthProvider } from '../../auth/AuthContext.jsx';
import { ToastProvider } from '../../../components/ui/Toast.jsx';
import { StudentDashboard } from '../components/StudentDashboard.jsx';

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

function renderDashboard() {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={['/dashboard']}>
            <StudentDashboard />
          </MemoryRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('StudentDashboard Component (Prompt F20)', () => {
  it('renders student dashboard with single H1 and each block from mock data', async () => {
    renderDashboard();

    // Verify exactly one visible H1
    const headings = await screen.findAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/Welcome back/i);

    // Verify wallet card rendered with metrics & cash disclaimer
    const walletCard = await screen.findByTestId('dashboard-wallet-card');
    expect(walletCard).toBeInTheDocument();
    expect(walletCard).toHaveTextContent('120');
    expect(walletCard).toHaveTextContent(/SkillCoins available/i);
    expect(walletCard).toHaveTextContent(/locked in stakes/i);
    expect(walletCard).toHaveTextContent(/SkillCoins are points with no cash value/i);

    // Verify streak card rendered
    const streakCard = screen.getByTestId('dashboard-streak-card');
    expect(streakCard).toBeInTheDocument();
    expect(streakCard).toHaveTextContent('5');
    expect(streakCard).toHaveTextContent(/days consecutive/i);

    // Verify active tasks block
    const activeTasksList = await screen.findByTestId('active-tasks-list');
    expect(activeTasksList).toBeInTheDocument();
    expect(activeTasksList).toHaveTextContent('Audit Campus Food Waste Data');

    // Verify recent applications with status chips
    const applicationsList = screen.getByTestId('recent-apps-list');
    expect(applicationsList).toBeInTheDocument();
    expect(screen.getByText('Design Flyer for Mental Health Peer Support')).toBeInTheDocument();

    // Verify upcoming deadlines
    const deadlinesList = screen.getByTestId('deadlines-list');
    expect(deadlinesList).toBeInTheDocument();
    expect(deadlinesList).toHaveTextContent('Audit Campus Food Waste Data');

    // Verify feedback to give
    const feedbackList = screen.getByTestId('feedback-give-list');
    expect(feedbackList).toBeInTheDocument();
    expect(feedbackList).toHaveTextContent('Campus Solar Energy Output Dashboard Visuals');

    // Verify recent revealed feedback
    const revealedFeedbackList = screen.getByTestId('feedback-revealed-list');
    expect(revealedFeedbackList).toBeInTheDocument();
    expect(screen.getByText(/Accurate transcription and prompt delivery ahead of the weekend/i)).toBeInTheDocument();
  });

  it('renders empty states gracefully when student has no active items', async () => {
    server.use(
      http.get('*/api/dashboard/student', () => {
        return HttpResponse.json({
          wallet: { available: 50, locked: 0, lifetimeEarned: 50 },
          streak: { currentStreak: 1, longestStreak: 1, freezesRemaining: 0 },
          activeTasks: [],
          recentApplications: [],
          upcomingDeadlines: [],
          feedbackToGive: [],
          recentRevealedFeedback: [],
        });
      })
    );

    renderDashboard();

    expect(await screen.findByText('No Active Tasks')).toBeInTheDocument();
    expect(screen.getByText('No Applications')).toBeInTheDocument();
    expect(screen.getByText('No Upcoming Deadlines')).toBeInTheDocument();
    expect(screen.getByText('No Pending Feedback')).toBeInTheDocument();
    expect(screen.getByText('No Revealed Feedback Yet')).toBeInTheDocument();
  });

  it('renders error alert and handles retry when request fails', async () => {
    server.use(
      http.get('*/api/dashboard/student', () => {
        return HttpResponse.json({ message: 'Internal server error' }, { status: 500 });
      })
    );

    renderDashboard();

    const errorAlert = await screen.findByRole('alert');
    expect(errorAlert).toBeInTheDocument();
    expect(errorAlert).toHaveTextContent(/Internal Server Error|Failed to load your student dashboard/i);
    expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
  });

  it('opens withdraw dialog and calls DELETE /api/applications/:id on confirmation', async () => {
    let deleteCalledWith = null;
    server.use(
      http.delete('*/api/applications/:id', ({ params }) => {
        deleteCalledWith = params.id;
        return HttpResponse.json({
          success: true,
          data: { id: params.id, status: 'withdrawn' },
        });
      })
    );

    renderDashboard();

    const withdrawBtn = await screen.findByRole('button', { name: /Withdraw application for Design Flyer for Mental Health Peer Support/i });
    expect(withdrawBtn).toBeInTheDocument();
    fireEvent.click(withdrawBtn);

    expect(screen.getByRole('heading', { name: /Withdraw Application/i })).toBeInTheDocument();
    const confirmBtn = screen.getByTestId('confirm-withdraw-btn');
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(deleteCalledWith).toBe('app_01');
    });
  });

  it('displays error alert when withdraw is blocked', async () => {
    server.use(
      http.delete('*/api/applications/:id', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'WITHDRAW_BLOCKED',
              message: 'Cannot withdraw selected application',
            },
          },
          { status: 409 }
        );
      })
    );

    renderDashboard();

    const withdrawBtn = await screen.findByRole('button', { name: /Withdraw application for Design Flyer for Mental Health Peer Support/i });
    fireEvent.click(withdrawBtn);

    const confirmBtn = screen.getByTestId('confirm-withdraw-btn');
    fireEvent.click(confirmBtn);

    expect(await screen.findByText(/Cannot withdraw after being selected for a paid task/i)).toBeInTheDocument();
  });

  it('opens boost dialog and calls POST /api/applications/:id/boost on confirmation', async () => {
    let boostCalledWith = null;
    server.use(
      http.post('*/api/applications/:id/boost', ({ params }) => {
        boostCalledWith = params.id;
        return HttpResponse.json({
          success: true,
          data: {
            id: params.id,
            boosted: true,
            boostExpiresAt: new Date(Date.now() + 86400000 * 7).toISOString(),
          },
        });
      })
    );

    renderDashboard();

    const boostBtn = await screen.findByRole('button', { name: /Boost application for Design Flyer for Mental Health Peer Support/i });
    expect(boostBtn).toBeInTheDocument();
    fireEvent.click(boostBtn);

    expect(screen.getByRole('heading', { name: /Boost Application/i })).toBeInTheDocument();
    const confirmBtn = screen.getByTestId('confirm-boost-btn');
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(boostCalledWith).toBe('app_01');
    });
  });

  it('displays error alert when boost limit reached', async () => {
    server.use(
      http.post('*/api/applications/:id/boost', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'BOOST_LIMIT',
              message: 'Weekly boost limit reached',
            },
          },
          { status: 409 }
        );
      })
    );

    renderDashboard();

    const boostBtn = await screen.findByRole('button', { name: /Boost application for Design Flyer for Mental Health Peer Support/i });
    fireEvent.click(boostBtn);

    const confirmBtn = screen.getByTestId('confirm-boost-btn');
    fireEvent.click(confirmBtn);

    expect(await screen.findByText(/You have already boosted an application this week/i)).toBeInTheDocument();
  });

  it('confirms team invite and calls POST /api/applications/:id/confirm', async () => {
    let confirmCalledWith = null;
    server.use(
      http.get('*/api/dashboard/student', () => {
        return HttpResponse.json({
          wallet: { available: 100, locked: 0, lifetimeEarned: 100 },
          streak: { currentStreak: 3, longestStreak: 5, freezesRemaining: 1 },
          activeTasks: [],
          recentApplications: [
            {
              id: 'app_invite_01',
              taskId: 'proj_02',
              taskTitle: 'Design Flyer for Mental Health Peer Support',
              organization: 'Student Wellbeing Center',
              status: 'invited',
              isInvite: true,
            },
          ],
          upcomingDeadlines: [],
          feedbackToGive: [],
          recentRevealedFeedback: [],
        });
      }),
      http.post('*/api/applications/:id/confirm', ({ params }) => {
        confirmCalledWith = params.id;
        return HttpResponse.json({
          success: true,
          data: { confirmed: true, application: { id: params.id, status: 'applied' } },
        });
      })
    );

    renderDashboard();

    const confirmBtn = await screen.findByTestId('confirm-invite-app_invite_01');
    expect(confirmBtn).toBeInTheDocument();
    fireEvent.click(confirmBtn);

    await waitFor(() => {
      expect(confirmCalledWith).toBe('app_invite_01');
    });
  });
});
