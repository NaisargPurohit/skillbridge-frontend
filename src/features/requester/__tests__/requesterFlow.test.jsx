import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { axe } from 'jest-axe';
import { http, HttpResponse } from 'msw';
import { server } from '../../../mocks/server.js';
import { AuthContext } from '../../auth/AuthContext.jsx';
import { ToastProvider } from '../../../components/ui/Toast.jsx';
import { RequesterDashboard } from '../components/RequesterDashboard.jsx';
import { OrganisationManager } from '../components/OrganisationManager.jsx';
import { TaskWizard } from '../components/TaskWizard.jsx';
import { ApplicantsManager } from '../components/ApplicantsManager.jsx';
import { SubmissionReviewManager } from '../components/SubmissionReviewManager.jsx';
import {
  MOCK_REQUESTER,
  resetRequesterMockData,
  resetMockProjects,
} from '../../../mocks/handlers.js';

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

function renderWithProviders(ui, { route = '/requester', path = '/requester' } = {}) {
  const queryClient = createTestQueryClient();
  const mockAuthContext = {
    user: MOCK_REQUESTER,
    role: 'requester',
    isAuthenticated: true,
    isLoading: false,
    isPremium: false,
    coins: 100,
  };

  return {
    user: userEvent.setup(),
    ...render(
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={mockAuthContext}>
          <ToastProvider>
            <MemoryRouter initialEntries={[route]}>
              <Routes>
                <Route path={path} element={ui} />
              </Routes>
            </MemoryRouter>
          </ToastProvider>
        </AuthContext.Provider>
      </QueryClientProvider>
    ),
  };
}

describe('Requester Hub & Work Management Flow (Prompt F22)', () => {
  beforeEach(() => {
    resetRequesterMockData();
    resetMockProjects();
  });

  // ==========================================
  // 1. Requester Dashboard Tests
  // ==========================================
  describe('Requester Dashboard (/requester)', () => {
    it('renders single H1, organisation status banner, summary metrics, and task listings', async () => {
      renderWithProviders(<RequesterDashboard />);

      // Exactly one H1
      const h1s = await screen.findAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0]).toHaveTextContent(/requester hub/i);

      // Organisation verification status
      expect(
        await screen.findByText(/verified organisation: university green initiative/i)
      ).toBeInTheDocument();

      // Metric summary cards
      expect(screen.getByText('Active Tasks')).toBeInTheDocument();
      expect(screen.getByText('Pending Applicants')).toBeInTheDocument();
      expect(screen.getByText('Submissions to Review')).toBeInTheDocument();
      expect(screen.getByText('Approved Impact')).toBeInTheDocument();

      // Active tasks list
      expect(
        await screen.findByText('Design Flyer for Mental Health Peer Support')
      ).toBeInTheDocument();
      expect(screen.getByText('Audit Campus Food Waste Data')).toBeInTheDocument();

      // Review queue & feedback queue
      expect(screen.getByText(/submissions awaiting your review/i)).toBeInTheDocument();
      expect(screen.getByText(/leave student feedback/i)).toBeInTheDocument();
    });

    it('opens delete draft confirmation dialog and deletes draft project', async () => {
      let deletedId = null;
      server.use(
        http.delete('*/api/projects/:id', ({ params }) => {
          deletedId = params.id;
          return HttpResponse.json({
            success: true,
            data: { message: 'Project deleted successfully' },
          });
        })
      );

      const { user } = renderWithProviders(<RequesterDashboard />);

      const deleteDraftBtn = await screen.findByTestId('delete-draft-btn-proj_draft_01');
      expect(deleteDraftBtn).toBeInTheDocument();
      await user.click(deleteDraftBtn);

      expect(screen.getByRole('heading', { name: /Delete Draft Task/i })).toBeInTheDocument();
      const confirmBtn = screen.getByTestId('confirm-delete-draft-btn');
      await user.click(confirmBtn);

      await waitFor(() => {
        expect(deletedId).toBe('proj_draft_01');
      });
    });

    it('passes jest-axe accessibility audit on the requester dashboard', async () => {
      const { container } = renderWithProviders(<RequesterDashboard />);
      await screen.findByText(/requester hub/i);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  // ==========================================
  // 2. Organisation Management Tests
  // ==========================================
  describe('Organisation Screen (/requester/organisation)', () => {
    it('displays Verified, Pending, and Rejected banners with rejection reason', async () => {
      const { user } = renderWithProviders(<OrganisationManager />);

      // Initially Verified
      expect(await screen.findByTestId('org-verified-banner')).toBeInTheDocument();
      expect(screen.getByText(/verified campus organisation/i)).toBeInTheDocument();

      // Switch to Pending via DEV switcher
      const setPendingButton = screen.getByRole('button', { name: /set pending/i });
      await user.click(setPendingButton);
      expect(await screen.findByTestId('org-pending-banner')).toBeInTheDocument();

      // Switch to Rejected via DEV switcher
      const setRejectedButton = screen.getByRole('button', { name: /set rejected/i });
      await user.click(setRejectedButton);
      expect(await screen.findByTestId('org-rejected-banner')).toBeInTheDocument();
      expect(
        screen.getByText(/missing required faculty advisor endorsement letter/i)
      ).toBeInTheDocument();
    });

    it('retains keyboard focus while typing long text in organisation inputs', async () => {
      const { user } = renderWithProviders(<OrganisationManager />);

      const nameInput = await screen.findByLabelText(/organisation name/i);
      nameInput.focus();
      expect(document.activeElement).toBe(nameInput);

      // Type 45 characters into the organisation name input
      const testString = 'Sustainable Campus Agroforestry Initiative 2026';
      await user.type(nameInput, testString);

      expect(nameInput).toHaveValue(`University Green Initiative${testString}`);
      expect(document.activeElement).toBe(nameInput);
    });

    it('renders creation form when requester has no organisation (404), and creates organisation', async () => {
      server.use(
        http.get('*/api/orgs/me', () => {
          return HttpResponse.json(
            {
              success: false,
              error: {
                code: 'ORG_NOT_FOUND',
                message: 'Requester has not created an organisation yet.',
              },
            },
            { status: 404 }
          );
        })
      );

      const { user } = renderWithProviders(<OrganisationManager />);

      expect(await screen.findByTestId('org-create-banner')).toBeInTheDocument();
      expect(screen.getByText(/create your campus organisation profile/i)).toBeInTheDocument();

      const nameInput = screen.getByLabelText(/organisation name/i);
      const deptInput = screen.getByLabelText(/campus department/i);
      await user.type(nameInput, 'Robotics Initiative');
      await user.type(deptInput, 'Robotics Lab');

      const createBtn = screen.getByRole('button', { name: /create organisation/i });
      expect(createBtn).toBeInTheDocument();
      await user.click(createBtn);

      expect(await screen.findByText(/created successfully/i)).toBeInTheDocument();
    });

    it('passes jest-axe accessibility audit on organisation screen', async () => {
      const { container } = renderWithProviders(<OrganisationManager />);
      await screen.findByLabelText(/organisation name/i);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  // ==========================================
  // 3. Task Wizard & Scope Clarity Card Tests
  // ==========================================
  describe('Task Wizard (/requester/tasks/new)', () => {
    it('validates each step sequentially and disables Publish until valid', async () => {
      const { user } = renderWithProviders(<TaskWizard />);

      // Step 1: Basics
      expect(await screen.findByRole('heading', { level: 2, name: /basics & theme/i })).toBeInTheDocument();

      // Next step button
      const nextButton = screen.getByRole('button', { name: /next: deliverable & criteria/i });
      await user.click(nextButton);

      // Step 2: Deliverable & Criteria
      expect(await screen.findByRole('heading', { level: 2, name: /deliverable & criteria/i })).toBeInTheDocument();

      // Enter deliverable
      const deliverableInput = screen.getByLabelText(/deliverable specification/i);
      await user.type(deliverableInput, 'Complete audit spreadsheet and summary discrepancy report.');

      // Enter criterion
      const criterionInput = screen.getByRole('textbox', { name: /criterion 1/i });
      await user.type(criterionInput, 'All cafeteria waste containers logged.');

      // Advance to Step 3: Skills
      const step3Next = screen.getByRole('button', { name: /next: skills & experience/i });
      await user.click(step3Next);
      expect(await screen.findByRole('heading', { level: 2, name: /skills & experience/i })).toBeInTheDocument();

      // Advance to Step 4: Effort
      const step4Next = screen.getByRole('button', { name: /next: effort & timeline/i });
      await user.click(step4Next);
      expect(await screen.findByRole('heading', { level: 2, name: /effort & timeline/i })).toBeInTheDocument();

      // Set due date
      const dueDateInput = screen.getByLabelText(/target due date/i);
      await user.type(dueDateInput, '2026-11-25');

      // Advance to Step 5: Compensation & Limits
      const step5Next = screen.getByRole('button', { name: /next: compensation & limits/i });
      await user.click(step5Next);
      expect(await screen.findByRole('heading', { level: 2, name: /compensation & limits/i })).toBeInTheDocument();

      // Publish button should be disabled because title in Step 1 is empty
      const publishButton = screen.getByRole('button', { name: /publish verified scope card/i });
      expect(publishButton).toBeDisabled();

      // Go back to step 1 and add title
      const step1Button = screen.getByRole('button', { name: /step 1/i });
      await user.click(step1Button);

      const titleInput = screen.getByLabelText(/task title/i);
      await user.type(titleInput, 'Comprehensive Food Waste Survey');

      // Go back to step 5
      const step5Button = screen.getByRole('button', { name: /step 5/i });
      await user.click(step5Button);

      // Now Publish button is enabled!
      expect(publishButton).not.toBeDisabled();
    }, 60000);

    it('saves draft via API without requiring full validation', async () => {
      const { user } = renderWithProviders(<TaskWizard />);

      const saveDraftButton = await screen.findByRole('button', { name: /save as draft/i });
      await user.click(saveDraftButton);

      expect(await screen.findByText(/draft saved to server successfully/i)).toBeInTheDocument();
    });

    it('generates AI draft and highlights needsInput fields requiring confirmation', async () => {
      const { user } = renderWithProviders(<TaskWizard />);

      // Open AI Assistant Dialog
      const aiButton = await screen.findByRole('button', { name: /draft from a paragraph/i });
      await user.click(aiButton);

      expect(await screen.findByText(/ai scope assistant: draft from a paragraph/i)).toBeInTheDocument();

      // Type prompt
      const promptInput = screen.getByLabelText(/project description paragraph/i);
      await user.type(
        promptInput,
        'We need students to digitize campus herbarium specimens at 600 DPI and record Latin binomial names.'
      );

      // Click Generate
      const generateButton = screen.getByRole('button', { name: /generate scope card/i });
      await user.click(generateButton);

      // Confirms needsInput warning
      expect(await screen.findByText(/requires user review/i)).toBeInTheDocument();
      expect(screen.getByText(/criteria, effort/i)).toBeInTheDocument();

      // Confirm & Apply
      const confirmButton = screen.getByRole('button', { name: /confirm & apply ai draft/i });
      await user.click(confirmButton);

      // Verifies fields populated
      expect(await screen.findByDisplayValue(/digitize campus herbarium/i)).toBeInTheDocument();
    });

    it('retains keyboard focus while typing in wizard text fields', async () => {
      const { user } = renderWithProviders(<TaskWizard />);

      const titleInput = await screen.findByLabelText(/task title/i);
      titleInput.focus();
      expect(document.activeElement).toBe(titleInput);

      const longTitle = 'University Food Waste & Compost Audit Fall 2026 Campaign';
      await user.type(titleInput, longTitle);

      expect(titleInput).toHaveValue(longTitle);
      expect(document.activeElement).toBe(titleInput);
    });

    it('renders a visible track for the effort slider and supports keyboard change', async () => {
      const { user } = renderWithProviders(<TaskWizard />);

      // Navigate to step 4
      const step4Button = await screen.findByRole('button', { name: /step 4/i });
      await user.click(step4Button);

      const slider = screen.getByRole('slider', { name: /estimated student effort/i });
      expect(slider).toBeInTheDocument();
      expect(slider).toHaveAttribute('aria-valuenow', '4');

      // Slider has visible filled gradient track
      expect(slider.style.background).toContain('linear-gradient');

      // Keyboard arrow key change
      slider.focus();
      await user.keyboard('{ArrowRight}');
      expect(slider).toHaveAttribute('aria-valuenow', '5');
    });

    it('renders team size select field in step 5 with solo and collaborative options', async () => {
      const { user } = renderWithProviders(<TaskWizard />);

      const step5Button = await screen.findByRole('button', { name: /step 5/i });
      await user.click(step5Button);

      const teamSizeSelect = await screen.findByLabelText(/Team Size/i);
      expect(teamSizeSelect).toBeInTheDocument();
      expect(screen.getByText(/1 for solo tasks, 2-3 for small collaborative sprints/i)).toBeInTheDocument();
    });

    it('passes jest-axe accessibility audit on the task wizard', async () => {
      const { container } = renderWithProviders(<TaskWizard />);
      await screen.findByLabelText(/task title/i);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  // ==========================================
  // 4. Applicants Screen Tests
  // ==========================================
  describe('Applicants Screen (/requester/tasks/:id/applicants)', () => {
    it('prioritizes boosted applicant first and displays match-lite reasons', async () => {
      renderWithProviders(<ApplicantsManager />, {
        route: '/requester/tasks/proj_02/applicants',
        path: '/requester/tasks/:id/applicants',
      });

      // Verify Boosted badge is rendered
      expect(await screen.findByTestId('boosted-badge')).toBeInTheDocument();

      // Boosted student (Jordan Rivera) is in the list
      const applicantCards = screen.getAllByTestId(/applicant-card-/i);
      expect(applicantCards[0]).toHaveTextContent('Jordan Rivera');
      expect(applicantCards[0]).toHaveTextContent('94% Match');
      expect(applicantCards[0]).toHaveTextContent('Figma Level 2 match');
    });

    it('selects applicant with confirmation dialog', async () => {
      const { user } = renderWithProviders(<ApplicantsManager />, {
        route: '/requester/tasks/proj_02/applicants',
        path: '/requester/tasks/:id/applicants',
      });

      const selectButtons = await screen.findAllByRole('button', { name: /select student/i });
      await user.click(selectButtons[0]);

      // Confirmation dialog opens
      expect(await screen.findByRole('heading', { name: /assign task to/i })).toBeInTheDocument();

      const confirmButton = screen.getByRole('button', { name: /confirm & assign/i });
      await user.click(confirmButton);

      expect(await screen.findByText(/task assigned successfully/i)).toBeInTheDocument();
    });

    it('handles TASK_ALREADY_ASSIGNED conflict with clear alert message', async () => {
      const { user } = renderWithProviders(<ApplicantsManager />, {
        route: '/requester/tasks/proj_already_assigned/applicants',
        path: '/requester/tasks/:id/applicants',
      });

      const selectButtons = await screen.findAllByRole('button', { name: /select student/i });
      await user.click(selectButtons[0]);

      const confirmButton = await screen.findByRole('button', { name: /confirm & assign/i });
      await user.click(confirmButton);

      expect(
        await screen.findByText(/this task has already been assigned to another student/i)
      ).toBeInTheDocument();
    });

    it('rejects applicant with confirmation dialog', async () => {
      const { user } = renderWithProviders(<ApplicantsManager />, {
        route: '/requester/tasks/proj_02/applicants',
        path: '/requester/tasks/:id/applicants',
      });

      const rejectButtons = await screen.findAllByRole('button', { name: /^reject$/i });
      await user.click(rejectButtons[0]);

      expect(await screen.findByRole('heading', { name: /decline application/i })).toBeInTheDocument();

      const confirmDeclineButton = screen.getByRole('button', { name: /decline application/i });
      await user.click(confirmDeclineButton);

      expect(await screen.findByText(/application declined/i)).toBeInTheDocument();
    });

    it('handles direct array response with populated student objects from backend', async () => {
      server.use(
        http.get('*/api/projects/:id/applications', () => {
          return HttpResponse.json({
            success: true,
            data: [
              {
                _id: 'app_direct_01',
                projectId: 'proj_02',
                studentId: {
                  _id: 'usr_direct_std',
                  name: 'Alex Direct',
                  avatarUrl: 'https://images.unsplash.com/photo-1534528741775?w=150',
                },
                status: 'applied',
                matchScore: 91,
                matchReasons: ['React Level 2', 'Accessibility'],
                note: 'Direct array application test note',
                createdAt: '2026-11-05T12:00:00Z',
              },
            ],
          });
        })
      );

      renderWithProviders(<ApplicantsManager />, {
        route: '/requester/tasks/proj_02/applicants',
        path: '/requester/tasks/:id/applicants',
      });

      expect(await screen.findByText('Alex Direct')).toBeInTheDocument();
      expect(screen.getByText('91% Match')).toBeInTheDocument();
      expect(screen.getByText(/Direct array application test note/i)).toBeInTheDocument();
    });
  });

  // ==========================================
  // 5. Submission Review & Feedback Tests
  // ==========================================
  describe('Submission Review Screen (/requester/tasks/:id/review)', () => {
    it('renders latest submission links, student note, and revision counter', async () => {
      renderWithProviders(<SubmissionReviewManager />, {
        route: '/requester/tasks/proj_03/review',
        path: '/requester/tasks/:id/review',
      });

      expect(
        await screen.findByText(/campus solar energy output dashboard visuals/i)
      ).toBeInTheDocument();

      // Deliverable links
      expect(screen.getByText('Interactive Dashboard Preview')).toBeInTheDocument();
      expect(screen.getByText('Cleaned Dataset CSV')).toBeInTheDocument();

      // Student note
      expect(
        screen.getByText(/updated graph axes with kwh labels/i)
      ).toBeInTheDocument();

      // Revision counter (1 of 2 used)
      expect(screen.getByText(/1 of 2 used \(1 remaining\)/i)).toBeInTheDocument();
    });

    it('requires a feedback comment when requesting a revision and tracks limit', async () => {
      const { user } = renderWithProviders(<SubmissionReviewManager />, {
        route: '/requester/tasks/proj_03/review',
        path: '/requester/tasks/:id/review',
      });

      const requestRevisionButton = await screen.findByRole('button', {
        name: /request revision/i,
      });
      await user.click(requestRevisionButton);

      expect(
        await screen.findByRole('heading', { name: /request submission revision/i })
      ).toBeInTheDocument();

      // Type 45 characters into revision comment and verify focus retention
      const commentInput = screen.getByLabelText(/revision instructions for student/i);
      commentInput.focus();
      expect(document.activeElement).toBe(commentInput);

      const instruction = 'Please ensure column C timestamps are strictly formatted in ISO 8601.';
      await user.type(commentInput, instruction);
      expect(commentInput).toHaveValue(instruction);
      expect(document.activeElement).toBe(commentInput);

      // Submit revision request
      const sendButton = screen.getByRole('button', { name: /send revision request/i });
      await user.click(sendButton);

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    it('accepts deliverable and reveals double-blind feedback form with quality, communication, timeliness', async () => {
      const { user } = renderWithProviders(<SubmissionReviewManager />, {
        route: '/requester/tasks/proj_03/review',
        path: '/requester/tasks/:id/review',
      });

      const acceptButton = await screen.findByRole('button', { name: /accept work/i });
      await user.click(acceptButton);

      const confirmAcceptButton = await screen.findByRole('button', {
        name: /confirm acceptance/i,
      });
      await user.click(confirmAcceptButton);

      // Feedback form is now revealed!
      expect(
        await screen.findByRole('heading', { name: /requester review & feedback/i })
      ).toBeInTheDocument();

      // Double-blind explainer
      expect(screen.getByText(/double-blind review policy/i)).toBeInTheDocument();

      // Verify the 3 requester rating dimensions (NO clarity asked!)
      expect(screen.getByText('Quality of Deliverable')).toBeInTheDocument();
      expect(screen.getByText('Communication & Responsiveness')).toBeInTheDocument();
      expect(screen.getByText('Timeliness & Reliability')).toBeInTheDocument();
      expect(screen.queryByText('Clarity of Scope & Brief')).not.toBeInTheDocument();

      // Select a tag
      const tagButton = screen.getByRole('button', { name: /exceeded expectations/i });
      await user.click(tagButton);

      // Type comment with focus test
      const commentInput = screen.getByLabelText(/constructive feedback & recommendation/i);
      commentInput.focus();
      expect(document.activeElement).toBe(commentInput);

      const feedbackText = 'Elena did an extraordinary job updating the charts with clean styling.';
      await user.type(commentInput, feedbackText);
      expect(commentInput).toHaveValue(feedbackText);
      expect(document.activeElement).toBe(commentInput);

      // Submit sealed feedback
      const submitFeedbackButton = screen.getByRole('button', {
        name: /submit sealed feedback/i,
      });
      await user.click(submitFeedbackButton);

      expect(
        await screen.findByText(/your feedback has been sealed and saved/i)
      ).toBeInTheDocument();
    });

    it('sends PATCH to submission ID rather than task ID when accepting', async () => {
      let patchedId = null;
      server.use(
        http.patch('*/api/submissions/:id', ({ params }) => {
          patchedId = params.id;
          return HttpResponse.json({
            success: true,
            data: { id: params.id, status: 'accepted' },
          });
        })
      );

      const { user } = renderWithProviders(<SubmissionReviewManager />, {
        route: '/requester/tasks/proj_03/review',
        path: '/requester/tasks/:id/review',
      });

      const acceptButton = await screen.findByRole('button', { name: /accept work/i });
      await user.click(acceptButton);

      const confirmAcceptButton = await screen.findByRole('button', {
        name: /confirm acceptance/i,
      });
      await user.click(confirmAcceptButton);

      await waitFor(() => {
        expect(patchedId).toBe('sub_review_01');
      });
    });
  });
});

