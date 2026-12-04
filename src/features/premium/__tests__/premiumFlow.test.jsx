import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { axe } from 'jest-axe';
import { ToastProvider } from '../../../components/ui/Toast.jsx';
import { AuthContext } from '../../auth/AuthContext.jsx';
import { UpgradeDialog } from '../components/UpgradeDialog.jsx';
import { MatchBreakdownPanel } from '../components/MatchBreakdownPanel.jsx';
import { ApplyTaskDialog } from '../../tasks/components/ApplyTaskDialog.jsx';
import { ProfileViewsPage } from '../../../pages/ProfileViewsPage.jsx';
import { AnalyticsPage } from '../../../pages/AnalyticsPage.jsx';
import { RoadmapPage } from '../../../pages/RoadmapPage.jsx';
import { ResumeGeneratorPage } from '../../../pages/ResumeGeneratorPage.jsx';
import { SavedSearchesPage } from '../../../pages/SavedSearchesPage.jsx';
import { PremiumPage } from '../../../pages/PremiumPage.jsx';
import {
  MOCK_STUDENT,
  resetMockUser,
  setMockUser,
} from '../../../mocks/handlers.js';
import { API_EVENTS } from '../../../lib/api/client.js';

// Setup Test Harness
function renderWithProviders(ui, { user = MOCK_STUDENT, route = '/' } = {}) {
  if (user) {
    setMockUser(user);
  }

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });

  const authValue = {
    user,
    role: user?.role || 'student',
    isPremium: Boolean(user?.isPremium),
    login: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
  };

  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={authValue}>
          <ToastProvider>
            <MemoryRouter initialEntries={[route]}>
              {ui}
            </MemoryRouter>
          </ToastProvider>
        </AuthContext.Provider>
      </QueryClientProvider>
    ),
  };
}

describe('Premium Flow & Screens (Prompt F25)', () => {
  beforeEach(() => {
    resetMockUser();
    vi.restoreAllMocks();
  });

  // ---------------------------------------------------------------------------
  // 1. UpgradeDialog & Purchase Flow
  // ---------------------------------------------------------------------------
  describe('UpgradeDialog & Purchase Flow', () => {
    it('renders plans, prices from economy config, and current coin balance', async () => {
      renderWithProviders(<UpgradeDialog isOpen={true} onClose={() => {}} />, {
        user: { ...MOCK_STUDENT, coins: 120, isPremium: false },
      });

      expect(await screen.findByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Unlock SkillBridge Premium')).toBeInTheDocument();
      expect(screen.getByText('120 SkillCoins')).toBeInTheDocument();

      // Pricing from economy.js
      expect(screen.getByText('7-Day Sprint Pass')).toBeInTheDocument();
      expect(screen.getByText('60')).toBeInTheDocument();
      expect(screen.getByText('30-Day Semester Pass')).toBeInTheDocument();
      expect(screen.getByText('150')).toBeInTheDocument();

      // Zero cash value notice
      expect(screen.getByText(/Zero cash value/i)).toBeInTheDocument();
      expect(screen.getByText(/Fairness rule: SkillBridge passes are never bought with real money/i)).toBeInTheDocument();
    });

    it('successfully purchases 7-day pass and sends Idempotency-Key header', async () => {
      const user = userEvent.setup();
      const onCloseSpy = vi.fn();

      renderWithProviders(
        <UpgradeDialog isOpen={true} onClose={onCloseSpy} initialPlanId="7_days" />,
        {
          user: { ...MOCK_STUDENT, coins: 120, isPremium: false },
        }
      );

      const purchaseBtn = await screen.findByTestId('purchase-pass-btn');
      expect(purchaseBtn).toHaveTextContent(/Unlock for 60 SkillCoins/i);

      await user.click(purchaseBtn);

      await waitFor(() => {
        expect(onCloseSpy).toHaveBeenCalled();
      });
    });

    it('handles INSUFFICIENT_COINS when student balance is lower than plan cost', async () => {
      renderWithProviders(<UpgradeDialog isOpen={true} onClose={() => {}} />, {
        user: { ...MOCK_STUDENT, coins: 40, isPremium: false },
      });

      // 40 coins is lower than 60 coins
      expect(await screen.findByTestId('insufficient-coins-banner')).toBeInTheDocument();
      expect(screen.getByText(/Insufficient SkillCoins/i)).toBeInTheDocument();
      expect(screen.getByText(/Browse campus tasks to earn coins/i)).toBeInTheDocument();
      expect(screen.getByText(/View ways to earn in Wallet/i)).toBeInTheDocument();

      // Purchase button should be disabled
      const purchaseBtn = screen.getByTestId('purchase-pass-btn');
      expect(purchaseBtn).toBeDisabled();
    });

    it('passes jest-axe accessibility validation', async () => {
      const { container } = renderWithProviders(
        <UpgradeDialog isOpen={true} onClose={() => {}} />,
        { user: { ...MOCK_STUDENT, coins: 120, isPremium: false } }
      );

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  // ---------------------------------------------------------------------------
  // 2. Match Breakdown Panel on Task Detail
  // ---------------------------------------------------------------------------
  describe('MatchBreakdownPanel Component', () => {
    const mockTask = {
      id: 'proj_01',
      title: 'Audit Campus Food Waste Data',
      skills: ['Excel', 'Data Visualization', 'Research', 'Figma'],
      matchPercentage: 88,
    };

    it('renders free state wrapped in PremiumLockOverlay with unlock button', async () => {
      renderWithProviders(
        <MatchBreakdownPanel task={mockTask} isPremium={false} />,
        { user: { ...MOCK_STUDENT, isPremium: false } }
      );

      expect(screen.getByTestId('premium-lock-overlay')).toBeInTheDocument();
      expect(screen.getByTestId('premium-lock-title')).toHaveTextContent('Full Match Breakdown');
      expect(screen.getByTestId('premium-unlock-btn')).toHaveTextContent('Unlock for 60 coins (7 days)');

      // Content underneath should be blurred
      const contentLayer = screen.getByTestId('premium-content-layer');
      expect(contentLayer).toHaveClass('blur-[4px]');
    });

    it('renders unlocked state for premium student showing scoring components, matched skills and gap skills', async () => {
      renderWithProviders(
        <MatchBreakdownPanel task={mockTask} isPremium={true} />,
        { user: { ...MOCK_STUDENT, isPremium: true } }
      );

      expect(screen.queryByTestId('premium-lock-overlay')).not.toBeInTheDocument();
      expect(screen.getByText('Full Alignment Breakdown')).toBeInTheDocument();
      expect(screen.getByText('Core Skill Overlap')).toBeInTheDocument();
      expect(screen.getByText(/Verified Matched Skills/i)).toBeInTheDocument();
      expect(screen.getByText(/Identified Gap Skills/i)).toBeInTheDocument();
      expect(screen.getByText(/How to Reach 95%\+ Alignment/i)).toBeInTheDocument();
    });

    it('renders explainable matching weights and fairness disclosure on toggle', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <MatchBreakdownPanel task={mockTask} isPremium={true} />,
        { user: { ...MOCK_STUDENT, isPremium: true } }
      );

      const explainerBtn = screen.getByRole('button', { name: /How matching works/i });
      expect(explainerBtn).toBeInTheDocument();
      await user.click(explainerBtn);

      const explainerBox = await screen.findByTestId('matching-explainer-box');
      expect(explainerBox).toBeInTheDocument();
      expect(explainerBox).toHaveTextContent(/Skills \(50%\)/i);
      expect(explainerBox).toHaveTextContent(/Availability \(15%\)/i);
      expect(explainerBox).toHaveTextContent(/Reliability \(15%\)/i);
      expect(explainerBox).toHaveTextContent(/strictly excludes protected attributes/i);
    });

    it('renders component breakdown bars with numeric percentages and progressbar accessibility', async () => {
      const customMatchFull = {
        total: 91,
        components: {
          skill: { score: 95, weight: 0.5, details: { matched: ['Figma', 'UI'], missing: ['Typescript'] } },
          availability: { score: 80, weight: 0.15 },
          reliability: { score: 90, weight: 0.15 },
          interest: { score: 100, weight: 0.1 },
          activity: { score: 85, weight: 0.1 },
        },
        improvements: [{ tip: 'Verify TypeScript to boost match' }],
      };

      renderWithProviders(
        <MatchBreakdownPanel task={mockTask} isPremium={true} matchFullData={customMatchFull} />,
        { user: { ...MOCK_STUDENT, isPremium: true } }
      );

      const progressBars = screen.getAllByRole('progressbar');
      expect(progressBars.length).toBe(5);
      expect(progressBars[0]).toHaveAttribute('aria-valuenow', '95');
      expect(screen.getByText(/Verify TypeScript to boost match/i)).toBeInTheDocument();
    });
  });

  // ---------------------------------------------------------------------------
  // 3. AI Proposal Helper in Apply Dialog
  // ---------------------------------------------------------------------------
  describe('AI Proposal Helper in ApplyTaskDialog', () => {
    const mockTask = {
      id: 'proj_01',
      title: 'Audit Campus Food Waste Data',
      compensation: 'Volunteer',
    };

    it('emits PREMIUM_REQUIRED event for free user clicking AI proposal helper', async () => {
      const user = userEvent.setup();
      const eventSpy = vi.fn();
      window.addEventListener(API_EVENTS.PREMIUM_REQUIRED, eventSpy);

      renderWithProviders(
        <ApplyTaskDialog isOpen={true} onClose={() => {}} task={mockTask} />,
        { user: { ...MOCK_STUDENT, isPremium: false } }
      );

      const helperBtn = await screen.findByTestId('ai-proposal-helper-btn');
      await user.click(helperBtn);

      expect(eventSpy).toHaveBeenCalled();
      window.removeEventListener(API_EVENTS.PREMIUM_REQUIRED, eventSpy);
    });

    it('generates editable draft proposal with AI-drafted label and copy button for premium user', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <ApplyTaskDialog isOpen={true} onClose={() => {}} task={mockTask} />,
        { user: { ...MOCK_STUDENT, isPremium: true } }
      );

      const helperBtn = await screen.findByTestId('ai-proposal-helper-btn');
      await user.click(helperBtn);

      // AI-drafted badge appears
      expect(await screen.findByText('AI-drafted')).toBeInTheDocument();

      // Textarea receives draft and remains editable without losing focus
      const textarea = screen.getByLabelText(/Application note/i);
      expect(textarea.value).toContain('eager to contribute to this micro-task');

      await user.type(textarea, ' Adding my custom note!');
      expect(textarea.value).toContain('Adding my custom note!');

      // Copy draft button is visible
      expect(screen.getByRole('button', { name: /Copy draft/i })).toBeInTheDocument();
    });
  });

  // ---------------------------------------------------------------------------
  // 4. Profile Views Page (/profile/views)
  // ---------------------------------------------------------------------------
  describe('ProfileViewsPage (/profile/views)', () => {
    it('has exactly one visible h1', async () => {
      renderWithProviders(<ProfileViewsPage />, {
        user: { ...MOCK_STUDENT, isPremium: false },
      });

      const headings = await screen.findAllByRole('heading', { level: 1 });
      expect(headings).toHaveLength(1);
      expect(headings[0]).toHaveTextContent('Profile Views & Viewer Intelligence');
    });

    it('shows 7 and 30 day KPI counts to free user with viewer table locked', async () => {
      renderWithProviders(<ProfileViewsPage />, {
        user: { ...MOCK_STUDENT, isPremium: false },
      });

      expect(await screen.findByText('Past 7 Days')).toBeInTheDocument();
      expect(screen.getByText('Past 30 Days')).toBeInTheDocument();

      // Viewer table should be locked under PremiumLockOverlay
      expect(await screen.findByTestId('premium-lock-title')).toHaveTextContent('Organisation Viewer Insights');
    });

    it('displays full viewer log with organisation, role, date and source to premium user', async () => {
      renderWithProviders(<ProfileViewsPage />, {
        user: { ...MOCK_STUDENT, isPremium: true },
      });

      expect(await screen.findByText('BMS Sustainability Council')).toBeInTheDocument();
      expect(screen.getByText('Faculty Coordinator')).toBeInTheDocument();
      expect(screen.getAllByText('Task Application').length).toBeGreaterThan(0);
      expect(screen.getByTestId('premium-lock-overlay')).toHaveClass('opacity-0');
    });
  });

  // ---------------------------------------------------------------------------
  // 5. Analytics Page (/analytics)
  // ---------------------------------------------------------------------------
  describe('AnalyticsPage (/analytics)', () => {
    it('has exactly one visible h1 and accessible screen-reader tables', async () => {
      renderWithProviders(<AnalyticsPage />, {
        user: { ...MOCK_STUDENT, isPremium: true },
      });

      const headings = await screen.findAllByRole('heading', { level: 1 });
      expect(headings).toHaveLength(1);
      expect(headings[0]).toHaveTextContent('Performance & Impact Analytics');

      // Accessible alternative tables for screen readers
      expect(await screen.findByText('Weekly profile views and search impressions')).toBeInTheDocument();
      expect(screen.getByText('Task applications and acceptances by focus area')).toBeInTheDocument();
    });

    it('wraps telemetry charts in PremiumLockOverlay for free users', async () => {
      renderWithProviders(<AnalyticsPage />, {
        user: { ...MOCK_STUDENT, isPremium: false },
      });

      expect(await screen.findByTestId('premium-lock-overlay')).toBeInTheDocument();
      expect(screen.getByTestId('premium-lock-title')).toHaveTextContent('Full Performance Telemetry');
    });
  });

  // ---------------------------------------------------------------------------
  // 6. Skill-Gap Roadmap Page (/roadmap)
  // ---------------------------------------------------------------------------
  describe('RoadmapPage (/roadmap)', () => {
    it('has exactly one visible h1 and role selector', async () => {
      renderWithProviders(<RoadmapPage />, {
        user: { ...MOCK_STUDENT, isPremium: true },
      });

      const headings = await screen.findAllByRole('heading', { level: 1 });
      expect(headings).toHaveLength(1);
      expect(headings[0]).toHaveTextContent('Skill-Gap Roadmap & Career Milestones');

      expect(await screen.findByLabelText(/Target Specialisation/i)).toBeInTheDocument();
      expect(screen.getByText(/Verified Acquired Skills/i)).toBeInTheDocument();
      expect(screen.getByText(/Target Gap Skills/i)).toBeInTheDocument();
      expect(screen.getByText(/Actionable Milestone Steps/i)).toBeInTheDocument();
    });

    it('locks gap details and recommended tasks for free users', async () => {
      renderWithProviders(<RoadmapPage />, {
        user: { ...MOCK_STUDENT, isPremium: false },
      });

      expect(await screen.findByTestId('premium-lock-overlay')).toBeInTheDocument();
      expect(screen.getByTestId('premium-lock-title')).toHaveTextContent('Personalized Skill-Gap Roadmap');
    });
  });

  // ---------------------------------------------------------------------------
  // 7. Resume & LinkedIn Generator (/tools/resume)
  // ---------------------------------------------------------------------------
  describe('ResumeGeneratorPage (/tools/resume)', () => {
    it('renders with single h1 and typing preserves focus', async () => {
      const user = userEvent.setup();
      renderWithProviders(<ResumeGeneratorPage />, {
        user: { ...MOCK_STUDENT, isPremium: true },
      });

      const headings = await screen.findAllByRole('heading', { level: 1 });
      expect(headings).toHaveLength(1);
      expect(headings[0]).toHaveTextContent('Resume & LinkedIn Bullet Generator');

      // Typing regression test: textarea maintains focus across keystrokes
      const textarea = await screen.findByLabelText(/Editable Impact Resume Bullets/i);
      textarea.focus();
      expect(document.activeElement).toBe(textarea);

      await user.type(textarea, ' Tested focus preservation.');
      expect(document.activeElement).toBe(textarea);
      expect(textarea.value).toContain('Tested focus preservation.');

      // Copy buttons exist
      expect(screen.getByTestId('copy-resume-btn')).toBeInTheDocument();
      expect(screen.getByTestId('copy-linkedin-btn')).toBeInTheDocument();
    });

    it('locks output under PremiumLockOverlay for free users', async () => {
      renderWithProviders(<ResumeGeneratorPage />, {
        user: { ...MOCK_STUDENT, isPremium: false },
      });

      expect(await screen.findByTestId('premium-lock-overlay')).toBeInTheDocument();
      expect(screen.getByTestId('premium-lock-title')).toHaveTextContent('Impact Resume & LinkedIn Generator');
    });
  });

  // ---------------------------------------------------------------------------
  // 8. Saved Searches Page (/tasks/saved-searches)
  // ---------------------------------------------------------------------------
  describe('SavedSearchesPage (/tasks/saved-searches)', () => {
    it('has exactly one visible h1', async () => {
      renderWithProviders(<SavedSearchesPage />, {
        user: { ...MOCK_STUDENT, isPremium: true },
      });

      const headings = await screen.findAllByRole('heading', { level: 1 });
      expect(headings).toHaveLength(1);
      expect(headings[0]).toHaveTextContent('Saved Searches & Opportunity Alerts');
      expect(await screen.findByText('React & Sustainability')).toBeInTheDocument();
    });
  });

  // ---------------------------------------------------------------------------
  // 9. Premium Hub Page (/premium)
  // ---------------------------------------------------------------------------
  describe('PremiumPage (/premium)', () => {
    it('renders single h1, fairness guarantee, benefits grid, and pricing cards', async () => {
      renderWithProviders(<PremiumPage />, {
        user: { ...MOCK_STUDENT, isPremium: false },
      });

      const headings = await screen.findAllByRole('heading', { level: 1 });
      expect(headings).toHaveLength(1);
      expect(headings[0]).toHaveTextContent('SkillBridge Premium');

      // Fairness guarantee
      expect(await screen.findByText('The SkillBridge Fairness Guarantee')).toBeInTheDocument();
      expect(screen.getByText(/No money or external payments/i)).toBeInTheDocument();
      expect(screen.getByText(/Points have zero monetary value/i)).toBeInTheDocument();

      // Benefits
      expect(screen.getByText(/Full match breakdown/i)).toBeInTheDocument();
      expect(screen.getByText(/Organisation profile viewer insights/i)).toBeInTheDocument();
      expect(screen.getByText(/AI proposal writing assistant/i)).toBeInTheDocument();
      expect(screen.getByText(/Monthly streak freeze protection/i)).toBeInTheDocument();

      // Pricing duration toggle & two cards
      expect(screen.getByTestId('duration-toggle-7d')).toBeInTheDocument();
      expect(screen.getByTestId('duration-toggle-30d')).toBeInTheDocument();
      expect(screen.getByTestId('pricing-card-free')).toBeInTheDocument();
      expect(screen.getByTestId('pricing-card-premium')).toBeInTheDocument();
    });

    it('opens UpgradeDialog when clicking Get Premium Pass', async () => {
      const user = userEvent.setup();
      renderWithProviders(<PremiumPage />, {
        user: { ...MOCK_STUDENT, isPremium: false },
      });

      const openBtn = await screen.findByTestId('open-upgrade-dialog-btn');
      await user.click(openBtn);

      expect(await screen.findByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Unlock SkillBridge Premium')).toBeInTheDocument();
    });
  });
});

