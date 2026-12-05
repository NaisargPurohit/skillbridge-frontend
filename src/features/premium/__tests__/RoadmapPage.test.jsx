import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RoadmapPage, normalizeRoadmapData } from '../../../pages/RoadmapPage.jsx';
import { premiumApi } from '../api/premiumApi.js';
import { AuthContext } from '../../auth/AuthContext.jsx';

vi.mock('../api/premiumApi.js', () => ({
  premiumApi: {
    getRoadmap: vi.fn(),
  },
}));

function renderRoadmap({ user = { id: 'stu_1', role: 'student', isPremium: true } } = {}) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <AuthContext.Provider
        value={{
          user,
          role: user?.role || null,
          isPremium: Boolean(user?.isPremium),
          isAuthenticated: Boolean(user),
          isLoading: false,
        }}
      >
        <MemoryRouter>
          <RoadmapPage />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}

describe('RoadmapPage & normalizeRoadmapData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('normalizes empty, null, and partial responses safely', () => {
    for (const sample of [null, undefined, {}, { gaps: undefined }, { summary: 'No gaps' }]) {
      const res = normalizeRoadmapData(sample);
      expect(Array.isArray(res.acquiredSkills)).toBe(true);
      expect(Array.isArray(res.gapSkills)).toBe(true);
      expect(Array.isArray(res.milestones)).toBe(true);
      expect(Array.isArray(res.recommendedTasks)).toBe(true);
      expect(typeof res.readinessScore).toBe('number');
    }
  });

  it('renders empty state with Generate Roadmap action for real empty-gaps API response', async () => {
    premiumApi.getRoadmap.mockResolvedValue({
      gaps: [],
      summary: 'You currently match all required skill levels for open tasks on SkillBridge!',
      source: 'template',
    });

    renderRoadmap();

    await waitFor(() => {
      expect(screen.getByTestId('roadmap-empty-state')).toBeInTheDocument();
    });
    expect(screen.getByText('No roadmap yet')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /generate roadmap/i })).toBeInTheDocument();
  });

  it('renders gaps, milestones, and recommended tasks from real API gaps response', async () => {
    premiumApi.getRoadmap.mockResolvedValue({
      gaps: [
        {
          skill: 'react',
          label: 'React',
          currentLevel: 1,
          targetLevel: 3,
          demandCount: 3,
          stepTasks: [{ projectId: 'proj_1', title: 'Build Campus Portal' }],
        },
      ],
      summary: 'Focus on React to unlock 3 open tasks.',
      source: 'ai',
    });

    renderRoadmap();

    await waitFor(() => {
      expect(screen.getByText(/Target Gap Skills \(1\)/i)).toBeInTheDocument();
    });
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Build Campus Portal')).toBeInTheDocument();
    expect(screen.getByText(/Build React to Level 3/i)).toBeInTheDocument();
  });

  it('renders error state with Try Again button when API fails', async () => {
    premiumApi.getRoadmap.mockRejectedValue(new Error('Roadmap service unavailable'));

    renderRoadmap();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
    expect(screen.getByText('Roadmap service unavailable')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});
