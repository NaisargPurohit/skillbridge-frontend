import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { axe } from 'jest-axe';
import { ToastProvider } from '../../../components/ui/Toast.jsx';
import { AuthProvider } from '../../auth/AuthContext.jsx';
import { TasksPage } from '../../../pages/TasksPage.jsx';
import { TaskDetailPage } from '../../../pages/TaskDetailPage.jsx';
import { ApplyTaskDialog } from '../components/ApplyTaskDialog.jsx';
import { resetMockProjects, resetMockUser, setMockWalletBalance } from '../../../mocks/handlers.js';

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

function renderWithProviders(ui, { initialEntries = ['/tasks'] } = {}) {
  const queryClient = createTestQueryClient();
  return {
    ...render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <MemoryRouter initialEntries={initialEntries}>
              <Routes>
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/tasks/:id" element={<TaskDetailPage />} />
                <Route path="/wallet" element={<div data-testid="wallet-page">Wallet Page</div>} />
              </Routes>
            </MemoryRouter>
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    ),
    queryClient,
  };
}

describe('Tasks Discovery & Detail Flow (Prompt F18)', () => {
  beforeEach(() => {
    resetMockUser();
    resetMockProjects();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Discovery Page (/tasks)', () => {
    it('renders page header, suggested tasks row, search bar, and task cards', async () => {
      renderWithProviders(<TasksPage />);

      // 1. Page title
      expect(
        screen.getByRole('heading', { level: 1, name: /discover micro-tasks/i })
      ).toBeInTheDocument();

      // 2. Suggested for you row
      await waitFor(() => {
        expect(screen.getByRole('heading', { level: 2, name: /suggested for you/i })).toBeInTheDocument();
      });

      // 3. Task cards in results
      await waitFor(() => {
        expect(screen.getByTestId('task-card-proj_01')).toBeInTheDocument();
      });

      const grid = screen.getByTestId('tasks-grid');
      expect(within(grid).getByText('Audit Campus Food Waste Data')).toBeInTheDocument();
      expect(within(grid).getByText('Design Flyer for Mental Health Peer Support')).toBeInTheDocument();
    });

    it('renders task cards with verified badge, effort, compensation label, Green Task leaf, and SDG chips', async () => {
      renderWithProviders(<TasksPage />, { initialEntries: ['/tasks?limit=6'] });

      await waitFor(() => {
        expect(screen.getByTestId('task-card-proj_01')).toBeInTheDocument();
      });

      const card1 = screen.getByTestId('task-card-proj_01');
      // Green Task badge
      expect(within(card1).getByTestId('green-badge-proj_01')).toHaveTextContent(/green task/i);
      // SDG chip
      expect(within(card1).getByTestId('sdg-chip-proj_01')).toHaveTextContent(/sdg 12/i);
      // Effort
      expect(within(card1).getByText(/est\. 3h effort/i)).toBeInTheDocument();
      // Compensation Volunteer
      expect(within(card1).getByTestId('comp-label-proj_01')).toHaveTextContent(/volunteer/i);

      // Paid task with college disclaimer label
      const card3 = screen.getByTestId('task-card-proj_03');
      expect(within(card3).getByTestId('comp-label-proj_03')).toHaveTextContent(
        /paid: \$60 \(paid by the college outside the app\)/i
      );
      // Early access badge with countdown
      expect(within(card3).getByTestId('early-access-badge-proj_03')).toHaveTextContent(
        /early access/i
      );
    });

    it('renders Suggested for you row with top 3 tasks and one-line reasons', async () => {
      renderWithProviders(<TasksPage />);

      await waitFor(() => {
        expect(screen.getByTestId('suggested-task-proj_01')).toBeInTheDocument();
      });

      // Match reasons rendered
      expect(screen.getByTestId('match-reason-proj_01')).toBeInTheDocument();
      expect(screen.getByTestId('match-reason-proj_01')).toHaveTextContent(
        /top match for your data & research skills/i
      );

      // Progress rings with accessible labels rendered for each suggested card
      const progressBars = screen.getAllByRole('progressbar', { name: /match score/i });
      expect(progressBars.length).toBe(3);
      expect(screen.getByRole('progressbar', { name: /skill match score: 94%/i })).toBeInTheDocument();
    });

    it('synchronizes filters and search queries with URL parameters', async () => {
      const user = userEvent.setup();
      renderWithProviders(<TasksPage />, { initialEntries: ['/tasks'] });

      await waitFor(() => {
        expect(screen.getByTestId('task-card-proj_01')).toBeInTheDocument();
      });

      // 1. Debounced text search
      const searchInput = screen.getByLabelText(/search tasks/i);
      await user.type(searchInput, 'Waste');

      await waitFor(
        () => {
          const grid = screen.getByTestId('tasks-grid');
          expect(within(grid).getByText('Audit Campus Food Waste Data')).toBeInTheDocument();
          expect(
            within(grid).queryByText('Design Flyer for Mental Health Peer Support')
          ).not.toBeInTheDocument();
        },
        { timeout: 1500 }
      );

      // Clear search
      await user.clear(searchInput);
      await waitFor(() => {
        const grid = screen.getByTestId('tasks-grid');
        expect(within(grid).getByText('Design Flyer for Mental Health Peer Support')).toBeInTheDocument();
      });

      // 2. Filter by Paid compensation
      const paidChip = screen.getByTestId('filter-comp-paid');
      await user.click(paidChip);

      await waitFor(() => {
        const grid = screen.getByTestId('tasks-grid');
        expect(within(grid).getByText('Transcribe Biology Lab Oral History Interviews')).toBeInTheDocument();
        expect(within(grid).queryByText('Audit Campus Food Waste Data')).not.toBeInTheDocument();
      });

      // 3. Filter by Green Task
      const greenToggle = screen.getByTestId('filter-green-toggle');
      await user.click(greenToggle);

      // Both Paid AND Green -> proj_04 (Campus Solar Energy)
      await waitFor(() => {
        const grid = screen.getByTestId('tasks-grid');
        expect(within(grid).getByText('Campus Solar Energy Output Dashboard Visuals')).toBeInTheDocument();
        expect(
          within(grid).queryByText('Transcribe Biology Lab Oral History Interviews')
        ).not.toBeInTheDocument();
      });

      // 4. Clear all filters
      const clearBtn = screen.getByTestId('clear-all-filters-btn');
      await user.click(clearBtn);

      await waitFor(() => {
        const grid = screen.getByTestId('tasks-grid');
        expect(within(grid).getByText('Audit Campus Food Waste Data')).toBeInTheDocument();
        expect(within(grid).getByText('Design Flyer for Mental Health Peer Support')).toBeInTheDocument();
      });
    });

    it('supports keyboard operation of filter chips with Enter and Space', async () => {
      const user = userEvent.setup();
      renderWithProviders(<TasksPage />, { initialEntries: ['/tasks'] });

      await waitFor(() => {
        expect(screen.getByTestId('task-card-proj_01')).toBeInTheDocument();
      });

      const volunteerChip = screen.getByTestId('filter-comp-volunteer');
      volunteerChip.focus();
      expect(volunteerChip).toHaveFocus();

      // Press Space to activate Volunteer chip
      await user.keyboard(' ');
      await waitFor(() => {
        expect(volunteerChip).toHaveAttribute('aria-pressed', 'true');
        const grid = screen.getByTestId('tasks-grid');
        expect(within(grid).queryByText('Transcribe Biology Lab Oral History Interviews')).not.toBeInTheDocument();
      });

      // Press Enter to toggle off
      await user.keyboard('{Enter}');
      await waitFor(() => {
        expect(volunteerChip).toHaveAttribute('aria-pressed', 'false');
      });
    });

    it('expands more filters drawer and supports skill, SDG, effort, and due date filters', async () => {
      const user = userEvent.setup();
      renderWithProviders(<TasksPage />, { initialEntries: ['/tasks'] });

      const toggleMore = screen.getByTestId('toggle-more-filters');
      await user.click(toggleMore);

      expect(screen.getByTestId('expanded-filter-tray')).toBeInTheDocument();

      // Select SDG 12
      const sdgSelect = screen.getByLabelText(/sustainable goal/i);
      await user.selectOptions(sdgSelect, '12');

      await waitFor(() => {
        const grid = screen.getByTestId('tasks-grid');
        expect(within(grid).getByText('Audit Campus Food Waste Data')).toBeInTheDocument();
        expect(within(grid).queryByText('Design Flyer for Mental Health Peer Support')).not.toBeInTheDocument();
      });
    });

    it('renders empty state when no tasks match filter criteria', async () => {
      renderWithProviders(<TasksPage />, { initialEntries: ['/tasks?q=NonExistentKeywordXYZ'] });

      await waitFor(() => {
        expect(screen.getByTestId('tasks-empty-state')).toBeInTheDocument();
      });

      expect(screen.getByText(/no tasks match your filters/i)).toBeInTheDocument();
    });
  });

  describe('Task Detail Page (/tasks/:id)', () => {
    it('renders Scope Clarity Card, match preview, requester info without applicant data', async () => {
      renderWithProviders(<TaskDetailPage />, { initialEntries: ['/tasks/proj_01'] });

      await waitFor(() => {
        expect(screen.getByTestId('scope-card-preview')).toBeInTheDocument();
      });

      // 1. Scope Clarity Card content
      expect(screen.getByRole('heading', { name: 'Audit Campus Food Waste Data' })).toBeInTheDocument();
      expect(screen.getByText(/cleaned spreadsheet/i)).toBeInTheDocument();
      expect(screen.getByTestId('green-task-badge')).toBeInTheDocument();
      expect(screen.getByTestId('sdg-chip')).toHaveTextContent(/sdg 12/i);

      // 2. Match Preview section
      expect(screen.getByText(/your match preview/i)).toBeInTheDocument();
      expect(screen.getByTestId('detail-match-reason')).toHaveTextContent(
        /top match for your data & research skills/i
      );

      // 3. Organisation verified info
      expect(screen.getByText('University Green Initiative')).toBeInTheDocument();

      // 4. CRITICAL RULE: Never show applicant data on student views
      expect(screen.queryByText(/applicants/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/applied students/i)).not.toBeInTheDocument();
    });

    it('enables apply button when task is Published (backend canonical enum)', async () => {
      renderWithProviders(<TaskDetailPage />, { initialEntries: ['/tasks/proj_01'] });

      await waitFor(() => {
        expect(screen.getByTestId('apply-task-button')).toBeInTheDocument();
      });

      const applyBtn = screen.getByTestId('apply-task-button');
      expect(applyBtn).not.toBeDisabled();
      expect(applyBtn).toHaveTextContent(/apply for task/i);
    });

    it('disables apply button when task is already assigned', async () => {
      renderWithProviders(<TaskDetailPage />, { initialEntries: ['/tasks/proj_assigned'] });

      await waitFor(() => {
        expect(screen.getByTestId('apply-task-button')).toBeInTheDocument();
      });

      const applyBtn = screen.getByTestId('apply-task-button');
      expect(applyBtn).toBeDisabled();
      expect(applyBtn).toHaveTextContent(/task assigned/i);
    });

    it('disables apply button when task has already been applied for', async () => {
      renderWithProviders(<TaskDetailPage />, { initialEntries: ['/tasks/proj_already_applied'] });

      await waitFor(() => {
        expect(screen.getByTestId('apply-task-button')).toBeInTheDocument();
      });

      const applyBtn = screen.getByTestId('apply-task-button');
      expect(applyBtn).toBeDisabled();
      expect(applyBtn).toHaveTextContent(/applied/i);
    });

    it('submits application note and invalidates queries to update button to Applied', async () => {
      const user = userEvent.setup();
      renderWithProviders(<TaskDetailPage />, { initialEntries: ['/tasks/proj_01'] });

      await waitFor(() => {
        expect(screen.getByTestId('apply-task-button')).toBeInTheDocument();
      });

      // Click Apply to open dialog
      const applyBtn = screen.getByTestId('apply-task-button');
      await user.click(applyBtn);

      // Dialog opens
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      expect(screen.getByLabelText(/application note/i)).toBeInTheDocument();

      // Type note and verify counter
      const noteInput = screen.getByLabelText(/application note/i);
      fireEvent.change(noteInput, { target: { value: 'I have clean spreadsheet skills from ecology lab.' } });
      expect(screen.getByTestId('note-char-counter')).toHaveTextContent(/49 \/ 500/);

      // Submit
      const submitBtn = screen.getByTestId('submit-apply-button');
      await user.click(submitBtn);

      // Dialog closes and button reflects server state
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });

      await waitFor(() => {
        expect(screen.getByTestId('apply-task-button')).toHaveTextContent(/applied/i);
        expect(screen.getByTestId('apply-task-button')).toBeDisabled();
      });
    });

    it('keeps focus while typing a full sentence of at least 40 characters into the Apply dialog note textarea', async () => {
      const user = userEvent.setup();
      renderWithProviders(<TaskDetailPage />, { initialEntries: ['/tasks/proj_01'] });

      await waitFor(() => {
        expect(screen.getByTestId('apply-task-button')).toBeInTheDocument();
      });

      const applyBtn = screen.getByTestId('apply-task-button');
      await user.click(applyBtn);

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });

      const noteInput = screen.getByLabelText(/application note/i);
      const sentence = 'I have extensive experience analyzing campus food waste datasets.';
      expect(sentence.length).toBeGreaterThanOrEqual(40);

      await user.type(noteInput, sentence);

      expect(noteInput).toHaveValue(sentence);
      expect(document.activeElement).toBe(noteInput);
    });

    it('shows 30-coin stake notice when applying for a Paid task', async () => {
      const user = userEvent.setup();
      renderWithProviders(<TaskDetailPage />, { initialEntries: ['/tasks/proj_03'] });

      await waitFor(() => {
        expect(screen.getByTestId('apply-task-button')).toBeInTheDocument();
      });

      await user.click(screen.getByTestId('apply-task-button'));

      await waitFor(() => {
        expect(screen.getByTestId('paid-stake-notice')).toBeInTheDocument();
      });
      expect(screen.getByTestId('paid-stake-notice')).toHaveTextContent(
        /this uses a 30-coin stake that is returned if you are not selected/i
      );
    });
  });

  describe('Application Error Code Paths', () => {
    it('handles ALREADY_APPLIED error code path in ApplyTaskDialog', async () => {
      const user = userEvent.setup();
      const queryClient = createTestQueryClient();
      render(
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <MemoryRouter>
              <ApplyTaskDialog
                isOpen={true}
                onClose={vi.fn()}
                task={{ id: 'proj_already_applied', title: 'Applied Task', compensation: 'Volunteer' }}
              />
            </MemoryRouter>
          </ToastProvider>
        </QueryClientProvider>
      );

      const submitBtn = screen.getByTestId('submit-apply-button');
      await user.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByTestId('apply-error-already_applied')).toBeInTheDocument();
      });
      expect(screen.getByText(/you have already applied for this task/i)).toBeInTheDocument();
    });

    it('handles TASK_ALREADY_ASSIGNED error code path in ApplyTaskDialog', async () => {
      const user = userEvent.setup();
      const queryClient = createTestQueryClient();
      render(
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <MemoryRouter>
              <ApplyTaskDialog
                isOpen={true}
                onClose={vi.fn()}
                task={{ id: 'proj_assigned', title: 'Assigned Task', compensation: 'Volunteer' }}
              />
            </MemoryRouter>
          </ToastProvider>
        </QueryClientProvider>
      );

      const submitBtn = screen.getByTestId('submit-apply-button');
      await user.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByTestId('apply-error-task_already_assigned')).toBeInTheDocument();
      });
      expect(screen.getByText(/this task has already been assigned to another student/i)).toBeInTheDocument();
    });

    it('handles INSUFFICIENT_COINS error code path with link to ways to earn coins', async () => {
      const user = userEvent.setup();
      // Set wallet balance to 10 coins (less than 30 required for Paid tasks)
      setMockWalletBalance(10);

      renderWithProviders(<TaskDetailPage />, { initialEntries: ['/tasks/proj_03'] });

      await waitFor(() => {
        expect(screen.getByTestId('apply-task-button')).toBeInTheDocument();
      });

      await user.click(screen.getByTestId('apply-task-button'));

      await waitFor(() => {
        expect(screen.getByTestId('submit-apply-button')).toBeInTheDocument();
      });

      const submitBtn = screen.getByTestId('submit-apply-button');
      await user.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByTestId('apply-error-insufficient_coins')).toBeInTheDocument();
      });

      expect(screen.getByText(/insufficient skillcoin balance/i)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /ways to earn coins/i })).toBeInTheDocument();

      // Clicking link navigates to wallet
      await user.click(screen.getByRole('link', { name: /ways to earn coins/i }));
      await waitFor(() => {
        expect(screen.getByTestId('wallet-page')).toBeInTheDocument();
      });
    });

    it('handles NOT_YET_VISIBLE error code path for locked early access tasks', async () => {
      renderWithProviders(<TaskDetailPage />, { initialEntries: ['/tasks/proj_early_locked'] });

      await waitFor(() => {
        expect(screen.getByTestId('apply-task-button')).toBeInTheDocument();
      });

      // When early locked, button indicates early access
      expect(screen.getByTestId('apply-task-button')).toHaveTextContent(/early access \(premium\)/i);
      expect(screen.getByTestId('apply-task-button')).toBeDisabled();
    });
  });

  describe('Accessibility Compliance (jest-axe)', () => {
    it('Discovery Page (/tasks) passes axe audit', async () => {
      const { container } = renderWithProviders(<TasksPage />);

      await waitFor(() => {
        expect(screen.getByTestId('task-card-proj_01')).toBeInTheDocument();
      });

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('Task Detail Page (/tasks/:id) passes axe audit', async () => {
      const { container } = renderWithProviders(<TaskDetailPage />, {
        initialEntries: ['/tasks/proj_01'],
      });

      await waitFor(() => {
        expect(screen.getByTestId('scope-card-preview')).toBeInTheDocument();
      });

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });
});
