import { describe, it, expect, beforeEach } from 'vitest';
import { apiClient } from '../../lib/api/client.js';
import { setMockUser, resetMockUser, MOCK_STUDENT } from '../handlers.js';

describe('MSW Mock Mode Handlers', () => {
  beforeEach(() => {
    resetMockUser();
  });

  it('serves current user on GET /api/me when logged in', async () => {
    const user = await apiClient.get('/api/me');
    expect(user).toBeDefined();
    expect(user.id).toBe(MOCK_STUDENT.id);
    expect(user.name).toBe('Maya Lin');
    expect(user.role).toBe('student');
    expect(user.coins).toBe(120);
  });

  it('returns 401 UNAUTHORIZED on GET /api/me when logged out', async () => {
    setMockUser(null);

    await expect(
      apiClient.get('/api/me', { skipAuthRedirect: true, skipErrorToast: true })
    ).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
      status: 401,
    });
  });

  it('signs in as requester and updates /api/me', async () => {
    const res = await apiClient.post('/api/auth/login', {
      email: 'requester@skillbridge.edu',
      password: 'Password123!',
    });

    expect(res.user.role).toBe('requester');

    const me = await apiClient.get('/api/me');
    expect(me.role).toBe('requester');
    expect(me.organization).toBe('University Green Initiative');
  });

  it('signs out via POST /api/auth/logout', async () => {
    const logoutRes = await apiClient.post('/api/auth/logout', {});
    expect(logoutRes.message).toBe('Logged out successfully');

    await expect(
      apiClient.get('/api/me', { skipAuthRedirect: true, skipErrorToast: true })
    ).rejects.toMatchObject({
      code: 'UNAUTHORIZED',
    });
  });

  it('serves projects list from GET /api/projects', async () => {
    const res = await apiClient.get('/api/projects');
    expect(res.projects).toHaveLength(3);
    expect(res.projects[0].id).toBe('proj_01');
    expect(res.projects[0].rewardCoins).toBe(50);
  });

  it('serves project detail from GET /api/projects/:id', async () => {
    const project = await apiClient.get('/api/projects/proj_01');
    expect(project.id).toBe('proj_01');
    expect(project.deliverables).toBeDefined();
  });

  it('serves wallet metrics from GET /api/wallet', async () => {
    const wallet = await apiClient.get('/api/wallet');
    expect(wallet.balance).toBe(120);
    expect(wallet.transactions.length).toBeGreaterThan(0);
  });

  it('serves streak data from GET /api/streak', async () => {
    const streak = await apiClient.get('/api/streak');
    expect(streak.currentStreak).toBe(5);
    expect(streak.longestStreak).toBe(14);
  });
});

