import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ResumeGeneratorPage } from '../../../pages/ResumeGeneratorPage.jsx';
import { premiumApi } from '../api/premiumApi.js';
import { AuthContext } from '../../auth/AuthContext.jsx';
import { ToastProvider } from '../../../components/ui/Toast.jsx';

vi.mock('../api/premiumApi.js', () => ({
  premiumApi: {
    generateResumeBullets: vi.fn(),
  },
}));

function renderResume({ user = { id: 'stu_1', role: 'student', isPremium: true } } = {}) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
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
        <ToastProvider>
          <MemoryRouter>
            <ResumeGeneratorPage />
          </MemoryRouter>
        </ToastProvider>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}

describe('ResumeGeneratorPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sends valid contract style "resume" and displays returned draft', async () => {
    premiumApi.generateResumeBullets.mockResolvedValue({
      draft: '• Delivered verified solar audit on SkillBridge.',
      source: 'template',
    });

    renderResume();

    const btn = screen.getByRole('button', { name: /generate fresh draft/i });
    fireEvent.click(btn);

    await waitFor(() => {
      expect(premiumApi.generateResumeBullets).toHaveBeenCalledWith({ style: 'resume' });
    });

    await waitFor(() => {
      expect(screen.getByDisplayValue(/Delivered verified solar audit/i)).toBeInTheDocument();
    });
  });

  it('shows specific message when backend returns NO_VERIFIED_WORK', async () => {
    premiumApi.generateResumeBullets.mockRejectedValue({
      code: 'NO_VERIFIED_WORK',
      message: 'No verified completed tasks found on SkillBridge.',
    });

    renderResume();

    const btn = screen.getByRole('button', { name: /generate fresh draft/i });
    fireEvent.click(btn);

    await waitFor(() => {
      expect(
        screen.getByText(/Complete at least one verified task first/i)
      ).toBeInTheDocument();
    });
  });
});
