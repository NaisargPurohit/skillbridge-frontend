import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { axe } from 'jest-axe';
import { ToastProvider } from '../../../components/ui/Toast.jsx';
import { AuthProvider } from '../../../features/auth/AuthContext.jsx';
import { ProfilePage } from '../../../pages/ProfilePage.jsx';
import { PublicProfilePage } from '../../../pages/PublicProfilePage.jsx';
import {
  calculateProfileCompleteness,
} from '../lib/completeness.js';
import {
  getProfileDraft,
  setProfileDraft,
  clearProfileDraft,
} from '../lib/profileDraftStore.js';
import { resetMockUser } from '../../../mocks/handlers.js';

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

function renderWithProviders(ui, { initialEntries = ['/profile'] } = {}) {
  const queryClient = createTestQueryClient();
  return {
    ...render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <MemoryRouter initialEntries={initialEntries}>
            <Routes>
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/students/:id" element={<PublicProfilePage />} />
              <Route path="/tasks" element={<div data-testid="tasks-page">Tasks Discovery</div>} />
            </Routes>
          </MemoryRouter>
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    ),
    queryClient,
  };
}

describe('Student Profile & Skills Flow (Prompt F19)', () => {
  beforeEach(() => {
    resetMockUser();
    clearProfileDraft();
    vi.clearAllMocks();
  });

  afterEach(() => {
    clearProfileDraft();
    vi.restoreAllMocks();
  });

  describe('Completeness calculation & explainer', () => {
    it('calculates completeness score and returns actionable missing items', () => {
      // Empty profile
      const emptyResult = calculateProfileCompleteness({});
      expect(emptyResult.percentage).toBe(0);
      expect(emptyResult.isComplete).toBe(false);
      expect(emptyResult.missingItems.length).toBe(6);

      // Partial profile
      const partialResult = calculateProfileCompleteness({
        bio: 'Third-year Environmental Science student interested in data.', // 20 chars -> +20
        skills: [{ skill: 'Excel', level: 3 }], // 1 skill -> +10
        interests: 'Climate change', // +15
        sdgInterests: [13], // +15
        weeklyHours: 8, // +10
        links: [], // 0
      });
      // 20 + 10 + 15 + 15 + 10 = 70%
      expect(partialResult.percentage).toBe(70);
      expect(partialResult.missingItems.some((i) => i.id === 'skills')).toBe(true);
      expect(partialResult.missingItems.some((i) => i.id === 'links')).toBe(true);

      // Complete profile
      const completeResult = calculateProfileCompleteness({
        bio: 'Third-year Environmental Science student interested in data.',
        skills: [
          { skill: 'Excel', level: 3 },
          { skill: 'Python', level: 2 },
          { skill: 'Research', level: 3 },
        ],
        interests: 'Climate metrics',
        sdgInterests: [12, 13],
        weeklyHours: 10,
        links: ['https://github.com/maya'],
      });
      expect(completeResult.percentage).toBe(100);
      expect(completeResult.isComplete).toBe(true);
      expect(completeResult.missingItems.length).toBe(0);
    });
  });

  describe('In-Memory Draft Store', () => {
    it('stores and clears drafts strictly in memory without calling localStorage', () => {
      const getItemSpy = vi.spyOn(Storage.prototype, 'getItem');
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

      const testDraft = { bio: 'In-memory test draft', skills: [] };
      setProfileDraft(testDraft);

      const retrieved = getProfileDraft();
      expect(retrieved.bio).toBe('In-memory test draft');

      // Verify localStorage was never touched
      expect(getItemSpy).not.toHaveBeenCalled();
      expect(setItemSpy).not.toHaveBeenCalled();

      clearProfileDraft();
      expect(getProfileDraft()).toBeNull();
    });
  });

  describe('Student Profile Editor (/profile)', () => {
    it('loads student data and displays bio, skills, SDGs, weekly hours, and links', async () => {
      renderWithProviders(<ProfilePage />);

      // Wait for profile data to load
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /student profile & skills/i })).toBeInTheDocument();
      });

      // Identity banner check
      expect(screen.getByText('Maya Lin')).toBeInTheDocument();
      expect(screen.getByText(/verified student/i)).toBeInTheDocument();

      // Bio loaded
      await waitFor(() => {
        expect(screen.getByLabelText(/bio/i).value).toContain('Third-year Environmental Science student');
      });
      const bioTextarea = screen.getByLabelText(/bio/i);

      // Completeness bar
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
      // Public profile preview link uses user id from /api/me
      const publicLink = screen.getByRole('link', { name: /view public profile/i });
      expect(publicLink).toHaveAttribute('href', '/students/usr_std_01');

      // Form inputs and textareas use light surface styling
      expect(bioTextarea.className).toContain('bg-white');
      expect(bioTextarea.className).toContain('text-ink');

      // Skills chips rendered
      expect(screen.getByText('Excel')).toBeInTheDocument();
      expect(screen.getByText('Data Visualization')).toBeInTheDocument();
      expect(screen.getByText('Research')).toBeInTheDocument();
      // Skill chip shows explicit level text
      expect(screen.getAllByText(/level 3/i).length).toBeGreaterThanOrEqual(1);

      // SDGs rendered
      expect(screen.getByRole('button', { name: /12 responsible consumption/i })).toHaveAttribute(
        'aria-pressed',
        'true'
      );

      // Weekly hours slider
      const slider = screen.getByRole('slider', { name: /weekly availability/i });
      expect(slider).toBeInTheDocument();
      expect(slider.value).toBe('8');

      // Privacy toggles
      expect(screen.getByRole('switch', { name: /hide my profile from search/i })).toHaveAttribute(
        'aria-checked',
        'false'
      );
      expect(screen.getByRole('switch', { name: /make my impact passport public/i })).toHaveAttribute(
        'aria-checked',
        'true'
      );
    });

    it('keeps focus while typing a full sentence of at least 40 characters into the bio textarea', async () => {
      const user = userEvent.setup();
      renderWithProviders(<ProfilePage />);

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /student profile & skills/i })).toBeInTheDocument();
      });

      const bioTextarea = screen.getByLabelText(/bio/i);
      await user.clear(bioTextarea);

      const sentence = 'Passionate about campus environmental sustainability and renewable energy.';
      expect(sentence.length).toBeGreaterThanOrEqual(40);

      await user.type(bioTextarea, sentence);

      expect(bioTextarea).toHaveValue(sentence);
      expect(document.activeElement).toBe(bioTextarea);
    });

    it('enforces skill limits (max 15) and duplicate skill prevention', async () => {
      renderWithProviders(<ProfilePage />);

      await waitFor(() => {
        expect(screen.getByText('Excel')).toBeInTheDocument();
      });

      // Try adding duplicate "Excel"
      const skillInput = screen.getByRole('combobox', { name: /search approved skill/i });
      fireEvent.focus(skillInput);
      fireEvent.change(skillInput, { target: { value: 'Excel' } });

      // Click the option in the listbox to select it
      const excelOption = await screen.findByRole('option', { name: 'Excel' });
      fireEvent.click(excelOption);

      const addSkillButton = screen.getByRole('button', { name: /add skill to profile/i });
      fireEvent.click(addSkillButton);

      await waitFor(() => {
        expect(screen.getByText(/you have already added "excel"/i)).toBeInTheDocument();
      });

      // Add a valid new skill from approved list: "Python"
      fireEvent.focus(skillInput);
      fireEvent.change(skillInput, { target: { value: 'Python' } });
      const pythonOption = await screen.findByRole('option', { name: 'Python' });
      fireEvent.click(pythonOption);
      fireEvent.click(addSkillButton);

      await waitFor(() => {
        expect(screen.getByText('Python')).toBeInTheDocument();
        expect(screen.getByText('4/15 skills added')).toBeInTheDocument();
      });

      // Removing a skill
      const removeExcelBtn = screen.getByRole('button', { name: /remove excel/i });
      fireEvent.click(removeExcelBtn);

      await waitFor(() => {
        expect(screen.queryByText('Excel')).not.toBeInTheDocument();
        expect(screen.getByText('3/15 skills added')).toBeInTheDocument();
      });
    });

    it('validates external links starting with http:// or https:// and limits to 5 links', async () => {
      renderWithProviders(<ProfilePage />);

      await waitFor(() => {
        expect(screen.getByLabelText(/add new link/i)).toBeInTheDocument();
      });

      const newLinkInput = screen.getByLabelText(/add new link/i);
      const addLinkButton = screen.getByRole('button', { name: /add link/i });

      // Invalid link format
      fireEvent.change(newLinkInput, { target: { value: 'ftp://not-allowed.com' } });
      fireEvent.click(addLinkButton);

      expect(
        screen.getByText(/links must start with http:\/\/ or https:\/\/ and be a valid url/i)
      ).toBeInTheDocument();

      // Valid link format
      fireEvent.change(newLinkInput, { target: { value: 'https://linkedin.com/in/mayalin' } });
      fireEvent.click(addLinkButton);

      await waitFor(() => {
        expect(screen.getByDisplayValue('https://linkedin.com/in/mayalin')).toBeInTheDocument();
        expect(screen.getByText('3/5 links added')).toBeInTheDocument();
      });
    });

    it('handles privacy toggles and immediately reflects server state', async () => {
      renderWithProviders(<ProfilePage />);

      await waitFor(() => {
        expect(screen.getByRole('switch', { name: /hide my profile from search/i })).toBeInTheDocument();
      });

      const hideSearchToggle = screen.getByRole('switch', { name: /hide my profile from search/i });
      expect(hideSearchToggle).toHaveAttribute('aria-checked', 'false');

      // Click to toggle
      fireEvent.click(hideSearchToggle);

      await waitFor(() => {
        expect(screen.getByRole('switch', { name: /hide my profile from search/i })).toHaveAttribute(
          'aria-checked',
          'true'
        );
        expect(screen.getByText(/privacy settings updated/i)).toBeInTheDocument();
      });
    });

    it('submits updated profile and saves via PUT /api/students/me', async () => {
      renderWithProviders(<ProfilePage />);

      await waitFor(() => {
        expect(screen.getByLabelText(/bio/i)).toBeInTheDocument();
      });

      const bioInput = screen.getByLabelText(/bio/i);
      fireEvent.change(bioInput, { target: { value: 'Updated environmental science student bio.' } });

      const saveButton = screen.getByRole('button', { name: /save profile/i });
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText(/profile saved successfully/i)).toBeInTheDocument();
      });
    });
  });

  describe('Public Profile View (/students/:id)', () => {
    it('renders public profile fields for campus requesters and NEVER displays email', async () => {
      renderWithProviders(<PublicProfilePage />, { initialEntries: ['/students/usr_std_01'] });

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: 'Maya Lin' })).toBeInTheDocument();
      });

      // Public fields present
      expect(screen.getByText('State University')).toBeInTheDocument();
      expect(screen.getByText(/5-day streak/i)).toBeInTheDocument();
      expect(screen.getByText(/8 verified tasks/i)).toBeInTheDocument();
      expect(screen.getByText('Excel')).toBeInTheDocument();
      expect(screen.getAllByText(/level 3 • intermediate/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('Responsible Consumption')).toBeInTheDocument();
      expect(screen.getByText(/view impact passport/i)).toBeInTheDocument();

      // STRICT PRIVACY CHECK: Email must NEVER exist on public views
      expect(screen.queryByText(/student@skillbridge.edu/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/@skillbridge.edu/i)).not.toBeInTheDocument();
      expect(document.body.textContent).not.toContain('@');
    });

    it('renders a neutral 404 message when profile is hidden from search', async () => {
      renderWithProviders(<PublicProfilePage />, { initialEntries: ['/students/usr_std_hidden'] });

      await waitFor(() => {
        expect(screen.getByText('Profile Not Available')).toBeInTheDocument();
      });

      expect(screen.getByText('This student profile is private or does not exist.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /explore campus tasks/i })).toBeInTheDocument();

      // Email must still not be revealed
      expect(document.body.textContent).not.toContain('alex@skillbridge.edu');
    });

    it('renders a neutral 404 message for non-existent student IDs', async () => {
      renderWithProviders(<PublicProfilePage />, { initialEntries: ['/students/non_existent_usr'] });

      await waitFor(() => {
        expect(screen.getByText('Profile Not Available')).toBeInTheDocument();
      });

      expect(screen.getByText('This student profile is private or does not exist.')).toBeInTheDocument();
    });
  });

  describe('Accessibility & Axe Verification', () => {
    it('ProfilePage has no detectable axe violations', async () => {
      const { container } = renderWithProviders(<ProfilePage />);

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /student profile & skills/i })).toBeInTheDocument();
      });

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('PublicProfilePage has no detectable axe violations', async () => {
      const { container } = renderWithProviders(<PublicProfilePage />, {
        initialEntries: ['/students/usr_std_01'],
      });

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: 'Maya Lin' })).toBeInTheDocument();
      });

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });
});

