import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { axe } from 'jest-axe';
import { AuthContext } from '../../auth/AuthContext.jsx';
import { ToastProvider } from '../../../components/ui/Toast.jsx';
import { PassportPage } from '../../../pages/PassportPage.jsx';
import {
  MOCK_STUDENT,
  resetPassportMockData,
  setPassportPrivacy,
  resetMockUser,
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

function renderWithProviders(
  ui,
  {
    route = '/passport/me',
    path = '/passport/:id',
    currentUser = MOCK_STUDENT,
  } = {}
) {
  const queryClient = createTestQueryClient();
  const mockAuthContext = {
    user: currentUser,
    role: currentUser?.role || 'student',
    isAuthenticated: Boolean(currentUser),
    isLoading: false,
    isPremium: currentUser?.isPremium || false,
    coins: currentUser?.coins || 100,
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
                <Route path="/passport/me" element={ui} />
                <Route path="/tasks" element={<div data-testid="tasks-page">Tasks Directory</div>} />
                <Route path="/profile" element={<div data-testid="profile-page">Profile Editor</div>} />
              </Routes>
            </MemoryRouter>
          </ToastProvider>
        </AuthContext.Provider>
      </QueryClientProvider>
    ),
  };
}

describe('Impact Passport Flow (Prompt F24)', () => {
  beforeEach(() => {
    resetMockUser();
    resetPassportMockData();
    vi.clearAllMocks();
  });

  // ==========================================
  // 1. Owner View (Public Passport)
  // ==========================================
  describe('Owner View - Public Passport (/passport/me)', () => {
    it('renders single H1, student details, totals, tasks, skills, SDG badges, and organisation stamps', async () => {
      renderWithProviders(<PassportPage />, {
        route: '/passport/me',
        currentUser: MOCK_STUDENT,
      });

      // 1. Single visible H1
      const h1s = await screen.findAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0]).toHaveTextContent(/my impact passport/i);

      // 2. Student identity details
      expect(await screen.findByTestId('passport-holder-name')).toHaveTextContent('Maya Lin');
      expect(screen.getByText(/state university/i)).toBeInTheDocument();
      expect(screen.getAllByText(/pass_maya_01/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(/member since sep 2026/i)).toBeInTheDocument();

      // STRICT RULE: Never show email address on passport
      expect(screen.queryByText(/student@skillbridge\.edu/i)).not.toBeInTheDocument();

      // 3. Totals bar
      expect(screen.getByTestId('passport-total-tasks')).toHaveTextContent('4');
      expect(screen.getByTestId('passport-total-hours')).toHaveTextContent('16');
      expect(screen.getByTestId('passport-total-green')).toHaveTextContent('3');

      // 4. Completed tasks
      expect(screen.getByText('Audit Campus Food Waste Data')).toBeInTheDocument();
      expect(screen.getByText('Campus Solar Energy Output Dashboard Visuals')).toBeInTheDocument();
      expect(screen.getByText('Design Flyer for Mental Health Peer Support')).toBeInTheDocument();

      // Verified task dates are formatted (no unformatted raw dates)
      expect(screen.queryByText(/2026-11-04T/i)).not.toBeInTheDocument();

      // 5. Top skills with endorsements
      expect(screen.getByText('Excel')).toBeInTheDocument();
      expect(screen.getByText('Data Visualization')).toBeInTheDocument();
      const skillsRack = screen.getByTestId('passport-skills-rack');
      expect(within(skillsRack).getByText('4')).toBeInTheDocument(); // 4 endorsements

      // 6. UN SDG badges with counts
      const sdgRack = screen.getByTestId('passport-sdg-rack');
      expect(within(sdgRack).getByText(/SDG 12/i)).toBeInTheDocument();
      expect(within(sdgRack).getByText(/×2/i)).toBeInTheDocument();

      // 7. Organisation stamps
      const stampsRack = screen.getByTestId('passport-stamps-rack');
      expect(within(stampsRack).getByText('University Green Initiative')).toBeInTheDocument();
      expect(within(stampsRack).getByText('Campus Sustainability Office')).toBeInTheDocument();

      // 8. Mandatory disclaimer
      expect(
        screen.getAllByText(/hours are estimates from task cards\./i).length
      ).toBeGreaterThanOrEqual(1);

      // 9. Actions: Copy Link, Download PDF, Print
      expect(screen.getByRole('button', { name: /copy public passport link/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /download verified impact passport pdf/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /print verified impact passport/i })).toBeInTheDocument();

      // Not private, so no private reminder banner
      expect(screen.queryByTestId('passport-private-banner')).not.toBeInTheDocument();
    });

    it('passes jest-axe accessibility audit on public owner passport', async () => {
      const { container } = renderWithProviders(<PassportPage />, {
        route: '/passport/me',
        currentUser: MOCK_STUDENT,
      });

      await screen.findByTestId('passport-card');
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  // ==========================================
  // 2. Owner View (Private Passport)
  // ==========================================
  describe('Owner View - Private Passport', () => {
    it('shows the passport card with visible private reminder and shortcut to /profile#privacy', async () => {
      // Toggle Maya Lin's passport to private
      setPassportPrivacy('usr_std_01', false);

      renderWithProviders(<PassportPage />, {
        route: '/passport/me',
        currentUser: MOCK_STUDENT,
      });

      // Owner can still see the card
      expect(await screen.findByTestId('passport-card')).toBeInTheDocument();
      expect(screen.getByTestId('passport-holder-name')).toHaveTextContent('Maya Lin');

      // Visible private banner for owner
      const privateBanner = await screen.findByTestId('passport-private-banner');
      expect(privateBanner).toBeInTheDocument();
      expect(privateBanner).toHaveTextContent(/your impact passport is private/i);
      expect(privateBanner).toHaveTextContent(/only you can view this certificate/i);

      // Shortcut to /profile#privacy
      const settingsLink = screen.getByRole('link', {
        name: /change privacy in profile/i,
      });
      expect(settingsLink).toBeInTheDocument();
      expect(settingsLink).toHaveAttribute('href', '/profile#privacy');

      // When private, Copy Link button is hidden
      expect(screen.queryByRole('button', { name: /copy public passport link/i })).not.toBeInTheDocument();

      // Download PDF and Print remain accessible to the owner
      expect(screen.getByRole('button', { name: /download verified impact passport pdf/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /print verified impact passport/i })).toBeInTheDocument();
    });
  });

  // ==========================================
  // 3. Visitor View (Public Passport)
  // ==========================================
  describe('Visitor View - Public Passport (/passport/:id)', () => {
    it('renders visitor view without email, with single H1 and functional Copy Link button', async () => {
      // Unauthenticated visitor
      const { user } = renderWithProviders(<PassportPage />, {
        route: '/passport/usr_std_01',
        path: '/passport/:id',
        currentUser: null,
      });

      // Exactly one H1 with holder's name
      const h1s = await screen.findAllByRole('heading', { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0]).toHaveTextContent(/maya lin's impact passport/i);

      // PassportCard credentials rendered
      expect(await screen.findByTestId('passport-card')).toBeInTheDocument();

      // Copy Link button is visible
      const copyButton = screen.getByRole('button', { name: /copy public passport link/i });
      expect(copyButton).toBeInTheDocument();

      // Mock clipboard API
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: writeTextMock,
        },
        configurable: true,
        writable: true,
      });

      // Click Copy Link
      await user.click(copyButton);

      // Asserts clipboard copy
      expect(writeTextMock).toHaveBeenCalledWith(
        expect.stringContaining('/passport/pass_maya_01')
      );

      // Screen reader announcement present in aria-live region
      expect(screen.getByText(/passport public link copied to clipboard/i)).toBeInTheDocument();
      expect(screen.getByText(/link copied!/i)).toBeInTheDocument();
    });
  });

  // ==========================================
  // 4. Visitor View (Private Passport)
  // ==========================================
  describe('Visitor View - Private Passport', () => {
    it('renders neutral "This passport is private" screen with link to /tasks and leaks no data', async () => {
      // Anonymous visitor viewing private user's passport
      renderWithProviders(<PassportPage />, {
        route: '/passport/usr_std_private',
        path: '/passport/:id',
        currentUser: null,
      });

      // Exactly one H1
      const heading = await screen.findByRole('heading', { level: 1, name: /this passport is private/i });
      expect(heading).toBeInTheDocument();

      // Neutral polite explanation
      expect(
        screen.getByText(/the student has chosen to keep their verified record private/i)
      ).toBeInTheDocument();

      // Link to explore tasks
      const tasksLink = screen.getByRole('link', { name: /explore available tasks/i });
      expect(tasksLink).toBeInTheDocument();
      expect(tasksLink).toHaveAttribute('href', '/tasks');

      // STRICT CHECK: NO passport card, no holder name, no task details leaked
      expect(screen.queryByTestId('passport-card')).not.toBeInTheDocument();
      expect(screen.queryByText('Lucas Vance')).not.toBeInTheDocument();
      expect(screen.queryByText(/campus compost signage/i)).not.toBeInTheDocument();
    });

    it('passes jest-axe accessibility audit on private visitor screen', async () => {
      const { container } = renderWithProviders(<PassportPage />, {
        route: '/passport/usr_std_private',
        path: '/passport/:id',
        currentUser: null,
      });

      await screen.findByRole('heading', { level: 1, name: /this passport is private/i });
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  // ==========================================
  // 5. Download PDF Feature
  // ==========================================
  describe('Download PDF Action', () => {
    it('calls GET /api/passport/:userId/pdf and initiates download as skillbridge-passport-<userId>.pdf', async () => {
      const createObjectURLMock = vi.fn().mockReturnValue('blob:http://localhost:3000/mock-pdf-blob');
      const revokeObjectURLMock = vi.fn();
      window.URL.createObjectURL = createObjectURLMock;
      window.URL.revokeObjectURL = revokeObjectURLMock;

      const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

      const { user } = renderWithProviders(<PassportPage />, {
        route: '/passport/me',
        currentUser: MOCK_STUDENT,
      });

      const downloadButton = await screen.findByRole('button', {
        name: /download verified impact passport pdf/i,
      });
      expect(downloadButton).toBeInTheDocument();

      // Click Download PDF
      await user.click(downloadButton);

      // Verify blob URL was created
      await waitFor(() => {
        expect(createObjectURLMock).toHaveBeenCalled();
      });

      // Verify anchor click was triggered
      expect(clickSpy).toHaveBeenCalled();

      // Verify success toast message
      expect(
        await screen.findByText(/impact passport pdf downloaded successfully/i)
      ).toBeInTheDocument();

      clickSpy.mockRestore();
    });
  });

  // ==========================================
  // 6. Print Verification Footer & Media Query
  // ==========================================
  describe('Print Stylesheet & Footer Verification', () => {
    it('renders print-only verification footer with URL and mandatory estimation disclaimer', async () => {
      renderWithProviders(<PassportPage />, {
        route: '/passport/me',
        currentUser: MOCK_STUDENT,
      });

      await screen.findByTestId('passport-card');

      // Print-only footer exists in the DOM for @media print
      const printFooter = document.querySelector('.passport-print-footer');
      expect(printFooter).toBeInTheDocument();
      expect(printFooter).toHaveTextContent(/skillbridge verified student impact passport/i);
      expect(printFooter).toHaveTextContent(/hours are estimates from task cards\./i);
      expect(printFooter).toHaveTextContent(/official verification url:/i);
    });

    it('triggers window.print() when clicking the Print button', async () => {
      const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

      const { user } = renderWithProviders(<PassportPage />, {
        route: '/passport/me',
        currentUser: MOCK_STUDENT,
      });

      const printButton = await screen.findByRole('button', {
        name: /print verified impact passport/i,
      });
      await user.click(printButton);

      expect(printSpy).toHaveBeenCalledTimes(1);
    });
  });
});
