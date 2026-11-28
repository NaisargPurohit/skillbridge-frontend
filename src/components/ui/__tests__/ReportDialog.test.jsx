import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { server } from '../../../mocks/server.js';
import { AuthContext } from '../../../features/auth/AuthContext.jsx';
import { ToastProvider } from '../Toast.jsx';
import { ReportDialog } from '../ReportDialog.jsx';

function renderReportDialog(props = {}, currentUser = { id: 'usr_std_01', name: 'Maya Lin' }) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const authValue = {
    user: currentUser,
    isAuthenticated: Boolean(currentUser),
    role: 'student',
  };

  return {
    user: userEvent.setup(),
    ...render(
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={authValue}>
          <ToastProvider>
            <ReportDialog
              isOpen={true}
              onClose={vi.fn()}
              targetType="project"
              targetId="proj_02"
              targetTitle="Design Flyer for Mental Health Peer Support"
              {...props}
            />
          </ToastProvider>
        </AuthContext.Provider>
      </QueryClientProvider>
    ),
  };
}

describe('ReportDialog Component', () => {
  it('renders report dialog with title, reason selector, details input, and passes axe audit', async () => {
    const { container } = renderReportDialog();

    expect(screen.getByRole('heading', { name: /Report Task/i })).toBeInTheDocument();
    expect(screen.getByText(/Reporting:/i)).toBeInTheDocument();
    expect(screen.getByText('Design Flyer for Mental Health Peer Support')).toBeInTheDocument();
    expect(screen.getByLabelText(/Reason for Report/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Additional Details/i)).toBeInTheDocument();
    expect(screen.getByTestId('submit-report-btn')).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('submits report with reason and details calling POST /api/reports', async () => {
    let reportPayload = null;
    server.use(
      http.post('*/api/reports', async ({ request }) => {
        reportPayload = await request.json();
        return HttpResponse.json({
          success: true,
          data: {
            id: 'rep_123',
            status: 'open',
            createdAt: new Date().toISOString(),
          },
        });
      })
    );

    const onClose = vi.fn();
    const { user } = renderReportDialog({ onClose });

    const detailsInput = screen.getByLabelText(/Additional Details/i);
    await user.type(detailsInput, 'The project requires 40 hours of work instead of 4.');

    const submitBtn = screen.getByTestId('submit-report-btn');
    await user.click(submitBtn);

    await waitFor(() => {
      expect(reportPayload).not.toBeNull();
      expect(reportPayload.targetType).toBe('project');
      expect(reportPayload.targetId).toBe('proj_02');
      expect(reportPayload.reason).toBe('misleading');
      expect(reportPayload.details).toBe('The project requires 40 hours of work instead of 4.');
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('prevents self-reporting when targetId matches currentUser.id', async () => {
    renderReportDialog(
      { targetId: 'usr_std_01', targetType: 'user', targetTitle: 'Maya Lin' },
      { id: 'usr_std_01', name: 'Maya Lin' }
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/You cannot report your own profile/i);
    const submitBtn = screen.getByTestId('submit-report-btn');
    expect(submitBtn).toBeDisabled();
  });

  it('displays error alert on duplicate report submission', async () => {
    server.use(
      http.post('*/api/reports', () => {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'DUPLICATE_REPORT',
              message: 'You have already submitted an active report for this item.',
            },
          },
          { status: 400 }
        );
      })
    );

    const { user } = renderReportDialog();

    const submitBtn = screen.getByTestId('submit-report-btn');
    await user.click(submitBtn);

    expect(await screen.findByText(/You have already submitted an active report for this item/i)).toBeInTheDocument();
  });

  it('exposes only the 5 canonical backend report reason enum values', () => {
    renderReportDialog();
    const select = screen.getByLabelText(/Reason for Report/i);
    const optionValues = Array.from(select.querySelectorAll('option')).map((o) => o.value);
    expect(optionValues).toEqual(['misleading', 'unsafe', 'harassment', 'spam', 'other']);
  });
});
