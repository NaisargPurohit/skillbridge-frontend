import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TasksPage } from '../../../pages/TasksPage.jsx';
import { AuthContext } from '../../auth/AuthContext.jsx';
import { ToastProvider } from '../../../components/ui/Toast.jsx';
import { tasksApi } from '../api/tasksApi.js';

vi.mock('../api/tasksApi.js', () => ({
  tasksApi: {
    getTasks: vi.fn(),
    getMatches: vi.fn(),
  },
}));

function renderTasksAs(role) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const user = { id: `u_${role}`, role, name: `Test ${role}`, isPremium: false };
  return render(
    <QueryClientProvider client={qc}>
      <AuthContext.Provider
        value={{
          user,
          role,
          isPremium: false,
          isAuthenticated: true,
          isLoading: false,
        }}
      >
        <ToastProvider>
          <MemoryRouter>
            <TasksPage />
          </MemoryRouter>
        </ToastProvider>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}

describe('TasksPage role gating', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    tasksApi.getTasks.mockResolvedValue({ items: [], total: 0, totalPages: 1 });
    tasksApi.getMatches.mockResolvedValue({ matches: [] });
  });

  it('does not call student-only /api/projects/matches when opened by a requester', async () => {
    renderTasksAs('requester');

    await waitFor(() => {
      expect(tasksApi.getTasks).toHaveBeenCalledTimes(1);
    });
    expect(tasksApi.getMatches).not.toHaveBeenCalled();
    expect(screen.queryByText(/Access Denied/i)).not.toBeInTheDocument();
  });

  it('does not call student-only /api/projects/matches when opened by an admin (moderator)', async () => {
    renderTasksAs('moderator');

    await waitFor(() => {
      expect(tasksApi.getTasks).toHaveBeenCalledTimes(1);
    });
    expect(tasksApi.getMatches).not.toHaveBeenCalled();
    expect(screen.queryByText(/Access Denied/i)).not.toBeInTheDocument();
  });

  it('calls /api/projects/matches when opened by a student', async () => {
    renderTasksAs('student');

    await waitFor(() => {
      expect(tasksApi.getTasks).toHaveBeenCalledTimes(1);
      expect(tasksApi.getMatches).toHaveBeenCalledTimes(1);
    });
  });
});
