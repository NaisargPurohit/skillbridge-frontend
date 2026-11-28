import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthContext } from '../../auth/AuthContext.jsx';
import { ProtectedRoute } from '../../auth/ProtectedRoute.jsx';
import { AdminPage } from '../../../pages/AdminPage.jsx';
import { MOCK_ADMIN, MOCK_STUDENT, resetMockUser, setMockUser } from '../../../mocks/handlers.js';
import { http, HttpResponse } from 'msw';
import { server } from '../../../mocks/server.js';

function renderAdminApp(initialPath = '/admin', authUser = MOCK_ADMIN) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
      },
    },
  });

  const authValue = {
    isAuthenticated: true,
    isLoading: false,
    user: authUser,
    role: authUser.role,
    isPremium: false,
    login: async () => {},
    logout: async () => {},
  };

  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={authValue}>
          <MemoryRouter initialEntries={[initialPath]}>
            <Routes>
              <Route
                path="/admin"
                element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/dashboard" element={<div>Dashboard Page Mock</div>} />
            </Routes>
          </MemoryRouter>
        </AuthContext.Provider>
      </QueryClientProvider>
    ),
  };
}

describe('Admin / Moderator Console Flow (Prompt F23)', () => {
  beforeEach(() => {
    resetMockUser();
    setMockUser(MOCK_ADMIN);
  });

  describe('Page Shell & Navigation', () => {
    it('renders exactly one visible h1 element on the page', async () => {
      renderAdminApp();

      const headings = await screen.findAllByRole('heading', { level: 1 });
      expect(headings).toHaveLength(1);
      expect(headings[0]).toHaveTextContent('Admin Console');
    });

    it('renders all 5 tabs and allows keyboard/click switching between them', async () => {
      const user = userEvent.setup();
      renderAdminApp();

      expect(screen.getByRole('tab', { name: /organisations to verify/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /reports/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /audit log/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /stats/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /ai usage/i })).toBeInTheDocument();

      // Default tab is organisations
      expect(await screen.findByText('Robotics & AI Club')).toBeInTheDocument();

      // Switch to Reports tab
      await user.click(screen.getByRole('tab', { name: /reports/i }));
      expect(await screen.findByText('Moderation Reports')).toBeInTheDocument();
      expect(
        await screen.findByText('Suspicious Commercial Homework Assignment')
      ).toBeInTheDocument();

      // Switch to Audit Log tab
      await user.click(screen.getByRole('tab', { name: /audit log/i }));
      expect(await screen.findByText('Administrative Audit Trail')).toBeInTheDocument();

      // Switch to Stats tab
      await user.click(screen.getByRole('tab', { name: /stats/i }));
      expect(await screen.findByText('Campus Network Overview')).toBeInTheDocument();
      expect(await screen.findByText('Task Volume by Lifecycle Status')).toBeInTheDocument();

      // Switch to AI Usage tab
      await user.click(screen.getByRole('tab', { name: /ai usage/i }));
      expect(await screen.findByText('AI & LLM Service Telemetry')).toBeInTheDocument();
      expect(await screen.findByText('Recent Daily Request Volume')).toBeInTheDocument();
    });
  });

  describe('Organisations Tab', () => {
    it('passes jest-axe accessibility audit on the organisations table', async () => {
      const { container } = renderAdminApp();

      expect(await screen.findByText('Robotics & AI Club')).toBeInTheDocument();
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('displays pending organisations with details modal', async () => {
      const user = userEvent.setup();
      renderAdminApp();

      const orgItem = await screen.findByText('Robotics & AI Club');
      expect(orgItem).toBeInTheDocument();

      // Click Details
      const detailsBtn = screen.getByRole('button', {
        name: /view details for robotics & ai club/i,
      });
      await user.click(detailsBtn);

      // Verify modal
      const detailsDialog = screen.getByRole('dialog', { name: /robotics & ai club/i });
      expect(detailsDialog).toBeInTheDocument();
      expect(within(detailsDialog).getByText('Description & Work Scope')).toBeInTheDocument();
      expect(within(detailsDialog).getByText(/autonomous ground vehicles/i)).toBeInTheDocument();

      // Close modal using accessible close dialog button
      const closeBtn = screen.getByRole('button', { name: 'Close dialog' });
      await user.click(closeBtn);
      await waitFor(() => {
        expect(
          screen.queryByRole('dialog', { name: /robotics & ai club/i })
        ).not.toBeInTheDocument();
      });
    });

    it('approves an organisation with confirmation dialog', async () => {
      const user = userEvent.setup();
      renderAdminApp();

      expect(await screen.findByText('Robotics & AI Club')).toBeInTheDocument();

      const approveBtn = screen.getByRole('button', { name: /approve robotics & ai club/i });
      await user.click(approveBtn);

      // Approve confirmation dialog
      const approveDialog = screen.getByRole('dialog', { name: /approve robotics & ai club\?/i });
      expect(approveDialog).toBeInTheDocument();

      const confirmBtn = within(approveDialog).getByRole('button', { name: /confirm approval/i });
      await user.click(confirmBtn);

      // Successfully processed and dialog closed
      await waitFor(() => {
        expect(
          screen.queryByRole('dialog', { name: /approve robotics & ai club\?/i })
        ).not.toBeInTheDocument();
      });
    });

    it('requires a reason to reject an organisation and validates required field', async () => {
      const user = userEvent.setup();
      renderAdminApp();

      expect(await screen.findByText('Robotics & AI Club')).toBeInTheDocument();

      const rejectBtn = screen.getByRole('button', { name: /reject robotics & ai club/i });
      await user.click(rejectBtn);

      // Reject confirmation dialog opens
      const rejectDialog = screen.getByRole('dialog', { name: /reject robotics & ai club\?/i });
      expect(rejectDialog).toBeInTheDocument();

      // Attempt to submit without reason
      const submitRejectBtn = within(rejectDialog).getByRole('button', {
        name: /^reject organisation$/i,
      });
      await user.click(submitRejectBtn);

      // Client validation error appears
      expect(
        await within(rejectDialog).findByText(/please provide a rejection reason\./i)
      ).toBeInTheDocument();

      // Type a reason and submit
      const reasonInput = within(rejectDialog).getByLabelText(/rejection reason/i);
      await user.type(
        reasonInput,
        'Missing official faculty endorsement letter on departmental letterhead.'
      );

      // Validation error cleared
      expect(
        within(rejectDialog).queryByText(/please provide a rejection reason\./i)
      ).not.toBeInTheDocument();

      await user.click(submitRejectBtn);

      // Dialog closes on success
      await waitFor(() => {
        expect(
          screen.queryByRole('dialog', { name: /reject robotics & ai club\?/i })
        ).not.toBeInTheDocument();
      });
    });

    it('handles backend pageResult shape with items array for organisations', async () => {
      server.use(
        http.get('*/api/admin/orgs', () => {
          return HttpResponse.json({
            success: true,
            data: {
              items: [
                {
                  id: 'org_page_result_01',
                  _id: 'org_page_result_01',
                  name: 'PageResult Robotics Lab',
                  type: 'club',
                  category: 'Student Club',
                  department: 'Engineering',
                  status: 'pending',
                  createdAt: '2026-11-01T10:00:00Z',
                },
              ],
              total: 1,
              page: 1,
              limit: 10,
              totalPages: 1,
            },
          });
        })
      );

      const user = userEvent.setup();
      renderAdminApp();

      await user.click(screen.getByRole('tab', { name: /organisations/i }));
      expect(await screen.findByText('PageResult Robotics Lab')).toBeInTheDocument();
    });
  });

  describe('Reports Tab', () => {
    it('passes jest-axe accessibility audit on the reports table', async () => {
      const user = userEvent.setup();
      const { container } = renderAdminApp();

      await user.click(screen.getByRole('tab', { name: /reports/i }));
      expect(
        await screen.findByText('Suspicious Commercial Homework Assignment')
      ).toBeInTheDocument();

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('filters reports by status', async () => {
      const user = userEvent.setup();
      renderAdminApp();

      await user.click(screen.getByRole('tab', { name: /reports/i }));
      expect(
        await screen.findByText('Suspicious Commercial Homework Assignment')
      ).toBeInTheDocument();

      const filterSelect = screen.getByLabelText(/filter status/i);
      await user.selectOptions(filterSelect, 'resolved');

      await waitFor(() => {
        expect(screen.getByText('Unauthorized Brand Logo Scraping')).toBeInTheDocument();
        expect(
          screen.queryByText('Suspicious Commercial Homework Assignment')
        ).not.toBeInTheDocument();
      });
    });

    it('opens report details and executes dismiss action with required note', async () => {
      const user = userEvent.setup();
      renderAdminApp();

      await user.click(screen.getByRole('tab', { name: /reports/i }));
      expect(
        await screen.findByText('Suspicious Commercial Homework Assignment')
      ).toBeInTheDocument();

      const reviewBtn = screen.getByRole('button', {
        name: /open report for suspicious commercial homework assignment/i,
      });
      await user.click(reviewBtn);

      const detailsModal = screen.getByRole('dialog', {
        name: /report: suspicious commercial homework assignment/i,
      });
      expect(detailsModal).toBeInTheDocument();
      expect(within(detailsModal).getByText('Incident Description & Evidence')).toBeInTheDocument();

      // Click Dismiss Report in report details dialog
      const dismissTrigger = within(detailsModal).getByRole('button', { name: 'Dismiss Report' });
      await user.click(dismissTrigger);

      // Confirmation dialog opens
      const confirmDialog = await screen.findByRole('dialog', {
        name: /dismiss report #rep_01\?/i,
      });
      expect(confirmDialog).toBeInTheDocument();

      // Submit without note
      const submitBtn = within(confirmDialog).getByRole('button', { name: /^dismiss report$/i });
      await user.click(submitBtn);

      expect(
        await within(confirmDialog).findByText(/please provide a action note\./i)
      ).toBeInTheDocument();

      // Fill note and confirm
      const noteInput = within(confirmDialog).getByLabelText(/action note/i);
      await user.type(noteInput, 'Investigation showed no commercial exchange occurred.');
      await user.click(submitBtn);

      await waitFor(() => {
        expect(
          screen.queryByRole('dialog', { name: /dismiss report #rep_01\?/i })
        ).not.toBeInTheDocument();
      });
    });

    it('executes destructive actions (remove content and suspend user) with required notes and confirmation dialogs', async () => {
      const user = userEvent.setup();
      renderAdminApp();

      await user.click(screen.getByRole('tab', { name: /reports/i }));
      expect(
        await screen.findByText('Suspicious Commercial Homework Assignment')
      ).toBeInTheDocument();

      const reviewBtn = screen.getByRole('button', {
        name: /open report for suspicious commercial homework assignment/i,
      });
      await user.click(reviewBtn);

      const detailsModal = screen.getByRole('dialog', {
        name: /report: suspicious commercial homework assignment/i,
      });

      // Click Remove Content
      const removeTrigger = within(detailsModal).getByRole('button', { name: 'Remove Content' });
      await user.click(removeTrigger);

      // Destructive confirmation dialog opens
      const confirmDialog = await screen.findByRole('dialog', {
        name: /remove reported content\?/i,
      });
      expect(confirmDialog).toBeInTheDocument();
      expect(within(confirmDialog).getByText(/high-impact moderation action/i)).toBeInTheDocument();

      // Try empty submission
      const confirmRemove = within(confirmDialog).getByRole('button', {
        name: /^remove content$/i,
      });
      await user.click(confirmRemove);
      expect(
        await within(confirmDialog).findByText(/please provide a action note\./i)
      ).toBeInTheDocument();

      // Type note and submit
      const noteInput = within(confirmDialog).getByLabelText(/action note/i);
      await user.type(noteInput, 'Removed due to explicit honor code violations.');
      await user.click(confirmRemove);

      await waitFor(() => {
        expect(
          screen.queryByRole('dialog', { name: /remove reported content\?/i })
        ).not.toBeInTheDocument();
      });
    });
  });

  describe('Audit Log Tab', () => {
    it('passes jest-axe accessibility audit on the audit log table', async () => {
      const user = userEvent.setup();
      const { container } = renderAdminApp();

      await user.click(screen.getByRole('tab', { name: /audit log/i }));
      expect(await screen.findByText('Administrative Audit Trail')).toBeInTheDocument();

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('paginates audit logs with previous and next controls', async () => {
      const user = userEvent.setup();
      renderAdminApp();

      await user.click(screen.getByRole('tab', { name: /audit log/i }));
      expect(await screen.findByText('Administrative Audit Trail')).toBeInTheDocument();

      // Page 1 is active
      const navPagination = screen.getByLabelText('Audit log pagination');
      expect(navPagination).toHaveTextContent(/showing page 1 of 2/i);

      const prevBtn = screen.getByRole('button', { name: /go to previous audit log page/i });
      const nextBtn = screen.getByRole('button', { name: /go to next audit log page/i });

      expect(prevBtn).toBeDisabled();
      expect(nextBtn).toBeEnabled();

      // Go to page 2
      await user.click(nextBtn);

      await waitFor(() => {
        expect(screen.getByLabelText('Audit log pagination')).toHaveTextContent(
          /showing page 2 of 2/i
        );
        expect(
          screen.getByRole('button', { name: /go to previous audit log page/i })
        ).toBeEnabled();
        expect(screen.getByRole('button', { name: /go to next audit log page/i })).toBeDisabled();
      });

      // Inspect entry
      const inspectButtons = screen.getAllByRole('button', { name: /view audit entry/i });
      await user.click(inspectButtons[0]);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Action Rationale & Description')).toBeInTheDocument();
    });
  });

  describe('Stats & AI Usage Tabs', () => {
    it('renders stats number cards and accessible bar chart alternative with no-cash-value disclaimer', async () => {
      const user = userEvent.setup();
      renderAdminApp();

      await user.click(screen.getByRole('tab', { name: /stats/i }));
      expect(await screen.findByText('Campus Network Overview')).toBeInTheDocument();

      expect(screen.getByText('Total Students')).toBeInTheDocument();
      expect(screen.getByText('1,420')).toBeInTheDocument();
      expect(screen.getByText('Campus Organisations')).toBeInTheDocument();
      expect(screen.getByText('Active Tasks')).toBeInTheDocument();
      expect(screen.getByText('Circulating Coins')).toBeInTheDocument();

      // No cash value disclaimer
      expect(screen.getByText(/skillcoins have no cash value\./i)).toBeInTheDocument();

      // Screen reader accessible chart table
      const srTable = screen.getByRole('table', {
        name: /tasks by lifecycle status distribution/i,
      });
      expect(srTable).toBeInTheDocument();
      expect(within(srTable).getByText('Completed')).toBeInTheDocument();
    });

    it('renders AI usage tab with calls per day, estimated cost, and fallback rate', async () => {
      const user = userEvent.setup();
      renderAdminApp();

      await user.click(screen.getByRole('tab', { name: /ai usage/i }));
      expect(await screen.findByText('AI & LLM Service Telemetry')).toBeInTheDocument();

      expect(screen.getByText('Calls Per Day')).toBeInTheDocument();
      expect(screen.getAllByText('342')[0]).toBeInTheDocument();
      expect(screen.getAllByText('Estimated Cost')[0]).toBeInTheDocument();
      expect(screen.getAllByText('$4.18')[0]).toBeInTheDocument();
      expect(screen.getByText('Fallback Rate')).toBeInTheDocument();
      expect(screen.getAllByText('1.8%')[0]).toBeInTheDocument();

      // Model breakdown cards
      expect(screen.getByText('gemini-1.5-flash')).toBeInTheDocument();
      expect(screen.getByText('91.2%')).toBeInTheDocument();
      expect(screen.getByText('rule-based-fallback')).toBeInTheDocument();
      expect(screen.getByText('gemini-1.5-pro')).toBeInTheDocument();
    });

    it('renders AI telemetry metrics, INR contract costs, synthetic disclaimer, and handles CSV export', async () => {
      const user = userEvent.setup();
      renderAdminApp();

      await user.click(screen.getByRole('tab', { name: /ai usage/i }));
      expect(await screen.findByText('Campus AI Cost & Token Volume (Contract Telemetry)')).toBeInTheDocument();

      // Incurred cost in INR and total tokens
      expect(screen.getByText('₹0.05')).toBeInTheDocument();
      expect(screen.getByText('20,000')).toBeInTheDocument();

      // Synthetic disclaimer
      expect(screen.getByRole('note', { name: /synthetic evaluation disclaimer/i })).toBeInTheDocument();
      expect(screen.getByText(/staging metrics and token volume contain simulated benchmarks/i)).toBeInTheDocument();

      // CSV export button
      const csvBtn = screen.getByRole('button', { name: /download ai telemetry csv report/i });
      expect(csvBtn).toBeInTheDocument();
      await user.click(csvBtn);
    });

    it('renders system health and platform integrity cards on stats tab with refresh action', async () => {
      const user = userEvent.setup();
      renderAdminApp();

      await user.click(screen.getByRole('tab', { name: /stats/i }));
      expect(await screen.findByText('System Health & Platform Integrity')).toBeInTheDocument();

      // System Health Card
      expect(screen.getByText('System Health & Liveness')).toBeInTheDocument();
      expect(screen.getByText(/database connectivity/i)).toBeInTheDocument();
      expect(screen.getByText(/connected/i)).toBeInTheDocument();

      // Platform Integrity Card
      expect(screen.getByText('Database & Ledger Integrity')).toBeInTheDocument();
      expect(screen.getByText(/clean \(0 violations\)/i)).toBeInTheDocument();

      // Refresh action
      const refreshBtn = screen.getByRole('button', { name: /run database and platform integrity verification/i });
      expect(refreshBtn).toBeInTheDocument();
      await user.click(refreshBtn);
    });
  });

  describe('Access Control & Role Mapping', () => {
    it('blocks student role and displays 403 Forbidden access restricted screen', async () => {
      renderAdminApp('/admin', MOCK_STUDENT);

      expect(await screen.findByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: /access restricted/i })).toBeInTheDocument();
      expect(screen.queryByRole('heading', { name: /admin console/i })).not.toBeInTheDocument();
    });
  });
});
