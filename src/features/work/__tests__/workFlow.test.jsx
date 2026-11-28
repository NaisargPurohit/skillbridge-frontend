import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '../../../components/ui/Toast.jsx';
import { AuthProvider } from '../../auth/AuthContext.jsx';
import { WorkPage } from '../../../pages/WorkPage.jsx';
import { TaskDetailPage } from '../../../pages/TaskDetailPage.jsx';
import { SubmitWorkForm } from '../components/SubmitWorkForm.jsx';
import { resetMockProjects, resetMockUser, setMockUser } from '../../../mocks/handlers.js';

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

function renderWithProviders(ui, { initialEntries = ['/work/proj_01'] } = {}) {
  const queryClient = createTestQueryClient();
  const isRoutedComponent = ui?.type === WorkPage || ui?.type === TaskDetailPage;
  const content = isRoutedComponent || !ui ? (
    <Routes>
      <Route path="/work/:projectId" element={<WorkPage />} />
      <Route path="/tasks/:id" element={<TaskDetailPage />} />
      <Route path="/dashboard" element={<div data-testid="dashboard-page">Dashboard</div>} />
    </Routes>
  ) : (
    ui
  );

  return {
    ...render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <MemoryRouter initialEntries={initialEntries}>
              {content}
            </MemoryRouter>
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    ),
    queryClient,
  };
}

describe('Student Work Flow (/work/:projectId) - Prompt F21', () => {
  beforeEach(() => {
    resetMockUser();
    resetMockProjects();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Workspace Structure & Scope Baseline', () => {
    it('renders single H1, status Stepper, Scope Card preview, and initial submission history', async () => {
      renderWithProviders(<WorkPage />, { initialEntries: ['/work/proj_01'] });

      // 1. Single visible H1
      const headings = await screen.findAllByRole('heading', { level: 1 });
      expect(headings).toHaveLength(1);
      expect(headings[0]).toHaveTextContent(/Work Workspace: Audit Campus Food Waste Data/i);

      // 2. Status Stepper
      const stepper = await screen.findByTestId('work-status-stepper');
      expect(stepper).toBeInTheDocument();
      expect(within(stepper).getByText('Applied')).toBeInTheDocument();
      expect(within(stepper).getByText('Assigned')).toBeInTheDocument();
      expect(within(stepper).getByText('Submitted')).toBeInTheDocument();
      expect(within(stepper).getByText('Revision')).toBeInTheDocument();
      expect(within(stepper).getByText('Accepted')).toBeInTheDocument();

      // 3. Scope Clarity Card
      const scopeCard = await screen.findByTestId('scope-card-container');
      expect(scopeCard).toBeInTheDocument();
      expect(within(scopeCard).getByText('Audit Campus Food Waste Data')).toBeInTheDocument();
      expect(within(scopeCard).getByText(/Responsible Consumption/i)).toBeInTheDocument();

      // 4. Submission History shows empty state & revision badge
      const history = await screen.findByTestId('submission-history');
      expect(within(history).getByTestId('revisions-count-badge')).toHaveTextContent('0 of 2 revisions used');
      expect(within(history).getByTestId('submissions-empty')).toBeInTheDocument();

      // 5. Volunteer task has no stake panel
      expect(screen.queryByTestId('stake-panel')).not.toBeInTheDocument();
    });
  });

  describe('Submit Form Validation & Dynamic Links', () => {
    it('validates deliverable links and notes, rejecting non-http/https schemes', async () => {
      const user = userEvent.setup();
      renderWithProviders(<WorkPage />, { initialEntries: ['/work/proj_01'] });

      const submitButton = await screen.findByTestId('submit-work-button');
      expect(submitButton).toBeInTheDocument();

      // Attempt submit without note or url
      await user.click(submitButton);

      expect(await screen.findByText('Please include a brief note explaining your submission.')).toBeInTheDocument();
      expect(screen.getByText('Deliverable URL is required.')).toBeInTheDocument();
      expect(screen.getByText(/Label is required/i)).toBeInTheDocument();

      // Provide invalid scheme (e.g. ftp:// or plain string)
      const urlInput = screen.getByLabelText(/Link #1 URL/i);
      const labelInput = screen.getByLabelText(/Link #1 Label/i);
      const noteInput = screen.getByLabelText(/Submission Note/i);

      await user.type(labelInput, 'Data Spreadsheet');
      await user.type(urlInput, 'ftp://files.example.com/sheet.csv');
      await user.type(noteInput, 'Here is the completed campus food waste audit sheet.');

      await user.click(submitButton);

      expect(await screen.findByText('URL must begin with http:// or https://')).toBeInTheDocument();

      // Fix URL to valid https://
      await user.clear(urlInput);
      await user.type(urlInput, 'https://docs.google.com/spreadsheets/d/audit-123');

      await user.click(submitButton);

      // Verify successful submission toast / updated state
      await waitFor(() => {
        expect(screen.getByText(/Work successfully submitted for requester review/i)).toBeInTheDocument();
      });
    });

    it('allows dynamically adding up to 5 links and removing extra links', async () => {
      const user = userEvent.setup();
      renderWithProviders(<WorkPage />, { initialEntries: ['/work/proj_01'] });

      await screen.findByTestId('submit-work-form');

      // Add link 2
      const addLinkButton = screen.getByText('Add another link');
      await user.click(addLinkButton);
      expect(screen.getByLabelText(/Link #2 URL/i)).toBeInTheDocument();

      // Add link 3
      await user.click(addLinkButton);
      expect(screen.getByLabelText(/Link #3 URL/i)).toBeInTheDocument();

      // Remove link 3
      const removeBtn = screen.getByLabelText('Remove link #3');
      await user.click(removeBtn);
      expect(screen.queryByLabelText(/Link #3 URL/i)).not.toBeInTheDocument();
    });
  });

  describe('Late Submission Handling', () => {
    it('displays gentle late notice without blocking submission on past-due task', async () => {
      renderWithProviders(<WorkPage />, { initialEntries: ['/work/proj_late'] });

      // Verify gentle late notice is shown
      const lateNotice = await screen.findByTestId('late-submission-notice');
      expect(lateNotice).toBeInTheDocument();
      expect(lateNotice).toHaveTextContent(/Scheduled deadline passed: Late submissions are fully accepted with grace!/i);

      // Form remains active, NOT blocked
      const submitButton = screen.getByTestId('submit-work-button');
      expect(submitButton).not.toBeDisabled();
      const noteInput = screen.getByLabelText(/Submission Note/i);
      expect(noteInput).not.toBeDisabled();
    });
  });

  describe('Revision Limit & Illegal Transition Guardrails', () => {
    it('displays REVISION_LIMIT_REACHED clear message and disables submission when limit is exhausted', async () => {
      renderWithProviders(<WorkPage />, { initialEntries: ['/work/proj_rev_limit'] });

      // Verify REVISION_LIMIT_REACHED banner
      const limitBanner = await screen.findByTestId('revision-limit-reached-message');
      expect(limitBanner).toBeInTheDocument();
      expect(limitBanner).toHaveTextContent('REVISION_LIMIT_REACHED');
      expect(limitBanner).toHaveTextContent(/maximum number of revisions \(2\) for this task has been reached/i);

      // Form controls are disabled
      const submitButton = screen.getByTestId('submit-work-button');
      expect(submitButton).toBeDisabled();
      const noteInput = screen.getByLabelText(/Submission Note/i);
      expect(noteInput).toBeDisabled();

      // History shows 2 of 2 revisions used
      const badge = screen.getByTestId('revisions-count-badge');
      expect(badge).toHaveTextContent('2 of 2 revisions used');
    });

    it('displays ILLEGAL_TRANSITION clear message when task is not in an active submission state', async () => {
      renderWithProviders(<WorkPage />, { initialEntries: ['/work/proj_illegal'] });

      // Verify ILLEGAL_TRANSITION banner
      const illegalBanner = await screen.findByTestId('illegal-transition-message');
      expect(illegalBanner).toBeInTheDocument();
      expect(illegalBanner).toHaveTextContent('ILLEGAL_TRANSITION');
      expect(illegalBanner).toHaveTextContent(/is not accepting work submissions/i);

      const submitButton = screen.getByTestId('submit-work-button');
      expect(submitButton).toBeDisabled();
    });

    it('allows submission when status is canonical PascalCase Assigned or Revision', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <SubmitWorkForm
          projectId="proj_assigned_test"
          status="Assigned"
          revisionsUsed={0}
          revisionLimit={2}
        />
      );

      expect(screen.getByTestId('submit-work-form')).toBeInTheDocument();
      expect(screen.queryByText(/not in an active submission state/i)).not.toBeInTheDocument();

      const submitButton = screen.getByTestId('submit-work-button');
      await user.click(submitButton);

      expect(await screen.findByText('Please include a brief note explaining your submission.')).toBeInTheDocument();
      expect(screen.queryByText(/not in an active submission state/i)).not.toBeInTheDocument();
    });
  });

  describe('Two-Way Double-Blind Feedback Flow', () => {
    it('renders 3 star ratings, suggested tags, and blind-reveal explainer on accepted unreviewed task', async () => {
      const user = userEvent.setup();
      renderWithProviders(<WorkPage />, { initialEntries: ['/work/proj_accepted_unreviewed'] });

      // Feedback form is present
      const feedbackForm = await screen.findByTestId('feedback-form-container');
      expect(feedbackForm).toBeInTheDocument();

      // Double-blind explainer banner
      const explainer = screen.getByTestId('blind-reveal-explanation');
      expect(explainer).toHaveTextContent('Double-Blind Review Policy');
      expect(explainer).toHaveTextContent(/Both sides review blind/i);

      // 3 rating dimensions
      expect(screen.getByText('Clarity of Scope & Brief:')).toBeInTheDocument();
      expect(screen.getByText('Communication & Responsiveness:')).toBeInTheDocument();
      expect(screen.getByText('Fairness & Respectful Collaboration:')).toBeInTheDocument();

      // Tag chips
      const tagChip = screen.getByRole('button', { name: 'Clear Scope' });
      expect(tagChip).toBeInTheDocument();
      expect(tagChip).toHaveAttribute('aria-pressed', 'true');

      // Submit feedback
      const commentInput = screen.getByLabelText(/Feedback Comment/i);
      await user.type(commentInput, 'The project lead was very communicative and responsive to questions.');

      const submitFeedbackBtn = screen.getByTestId('submit-feedback-button');
      await user.click(submitFeedbackBtn);

      // Verifies toast and transition to waiting state
      await waitFor(() => {
        expect(screen.getByTestId('feedback-waiting-state')).toBeInTheDocument();
      });
      expect(screen.getByText('Waiting for the other side')).toBeInTheDocument();
    });

    it('blind state: shows "Waiting for the other side" and NEVER reveals requester review before API returns it', async () => {
      renderWithProviders(<WorkPage />, { initialEntries: ['/work/proj_03'] });

      // Waiting state is active
      const waitingState = await screen.findByTestId('feedback-waiting-state');
      expect(waitingState).toBeInTheDocument();
      expect(waitingState).toHaveTextContent('Waiting for the other side');
      expect(waitingState).toHaveTextContent(/ratings remain hidden until the requester submits their review/i);

      // STRICT CHECK: Requester review MUST NOT be rendered
      expect(screen.queryByTestId('requester-review-card')).not.toBeInTheDocument();
      expect(screen.queryByText(/Requester's Review of You/i)).not.toBeInTheDocument();
    });

    it('revealed state: shows both student review and requester review once both sides submitted', async () => {
      renderWithProviders(<WorkPage />, { initialEntries: ['/work/proj_04'] });

      // Revealed state container
      const revealedContainer = await screen.findByTestId('feedback-revealed-state');
      expect(revealedContainer).toBeInTheDocument();
      expect(revealedContainer).toHaveTextContent('Verified Mutual Reviews');

      // Both review cards are rendered
      const studentCard = screen.getByTestId('student-review-card');
      expect(studentCard).toHaveTextContent('Your Review of Requester');
      expect(studentCard).toHaveTextContent(/Audio files were very clear/i);

      const requesterCard = screen.getByTestId('requester-review-card');
      expect(requesterCard).toHaveTextContent("Requester's Review of You");
      expect(requesterCard).toHaveTextContent(/Accurate transcription and prompt delivery/i);
      expect(requesterCard).toHaveTextContent('5.0 Verified Rating');
    });
  });

  describe('Paid Task Stake Panel', () => {
    it('shows "Held in Escrow" stake badge and 30 SkillCoins disclaimer on active paid task', async () => {
      renderWithProviders(<WorkPage />, { initialEntries: ['/work/proj_03'] });

      const stakePanel = await screen.findByTestId('stake-panel');
      expect(stakePanel).toBeInTheDocument();
      expect(within(stakePanel).getByTestId('stake-status-badge')).toHaveTextContent('Held in Escrow');
      expect(within(stakePanel).getByText('30')).toBeInTheDocument();
      expect(within(stakePanel).getByText(/SkillCoins are virtual tokens with no cash value/i)).toBeInTheDocument();
    });

    it('shows "Stake Released" badge on accepted paid task with released stake', async () => {
      renderWithProviders(<WorkPage />, { initialEntries: ['/work/proj_04'] });

      const stakePanel = await screen.findByTestId('stake-panel');
      expect(stakePanel).toBeInTheDocument();
      expect(within(stakePanel).getByTestId('stake-status-badge')).toHaveTextContent('Stake Released');
      expect(within(stakePanel).getByText(/Your 30 SkillCoins commitment stake has been returned in full/i)).toBeInTheDocument();
    });
  });

  describe('TaskDetailPage Workspace Linking', () => {
    it('renders "Open Work Workspace" primary button when task is assigned to the current student', async () => {
      setMockUser({
        id: 'usr_stu_01',
        name: 'Alex Rivera',
        email: 'alex.rivera@campus.edu',
        role: 'student',
      });

      renderWithProviders(<TaskDetailPage />, { initialEntries: ['/tasks/proj_assigned_to_me'] });

      const openWorkspaceBtn = await screen.findByTestId('open-workspace-btn');
      expect(openWorkspaceBtn).toBeInTheDocument();
      expect(openWorkspaceBtn).toHaveTextContent('Open Work Workspace');
      expect(openWorkspaceBtn.closest('a')).toHaveAttribute('href', '/work/proj_assigned_to_me');
    });
  });
});
