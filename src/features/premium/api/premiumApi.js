import { apiClient } from '../../../lib/api/client.js';

/**
 * Premium API service module.
 * Aligned with backend contract in docs/backend-contract/openapi.yaml.
 *
 * Encapsulates network operations for premium pricing, pass purchase (with Idempotency-Key),
 * analytics, profile views, skill roadmaps, AI drafting, and saved searches.
 */
export const premiumApi = {
  /**
   * Fetch current premium pricing plans and coin costs.
   * Backend route: GET /api/premium/pricing
   */
  getPricing: async () => {
    return apiClient.get('/api/premium/pricing');
  },

  /**
   * Fetch active premium pass status, expiration date, and remaining days.
   * Backend route: GET /api/premium/status
   */
  getStatus: async () => {
    return apiClient.get('/api/premium/status');
  },

  /**
   * Purchase a premium pass using virtual SkillCoins.
   * Requires an Idempotency-Key header (fresh UUID per attempt, reused on retry).
   * Backend route: POST /api/premium/purchase
   * Backend expects body: { plan: '7d' | '30d' }
   *
   * @param {string} planId - '7_days' | '30_days' | '7d' | '30d'
   * @param {string} idempotencyKey - UUID string
   */
  purchasePass: async (planId, idempotencyKey) => {
    const plan = planId === '30_days' || planId === '30d' ? '30d' : '7d';
    return apiClient.post(
      '/api/premium/purchase',
      { plan },
      {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      }
    );
  },

  /**
   * Fetch profile viewers and telemetry.
   * Backend routes: GET /api/insights/profile-views/summary and GET /api/insights/profile-views
   * @param {number} [page=1]
   * @param {number} [limit=20]
   */
  getProfileViews: async (page = 1, limit = 20) => {
    try {
      const [summaryRes, viewsRes] = await Promise.allSettled([
        apiClient.get('/api/insights/profile-views/summary'),
        apiClient.get(`/api/insights/profile-views?page=${page}&limit=${limit}`),
      ]);

      const summary = summaryRes.status === 'fulfilled' ? (summaryRes.value?.data ?? summaryRes.value) : {};
      const viewsData = viewsRes.status === 'fulfilled' ? (viewsRes.value?.data ?? viewsRes.value) : {};
      const items = viewsData?.items || viewsData?.views || [];

      return {
        sevenDayCount: summary?.count7d ?? summary?.sevenDayCount ?? 0,
        thirtyDayCount: summary?.count30d ?? summary?.thirtyDayCount ?? 0,
        totalCount: summary?.count30d ?? summary?.totalCount ?? 0,
        views: items,
        items,
        isLocked: summary?.isLocked ?? summary?.locked ?? false,
      };
    } catch {
      return apiClient.get('/api/insights/profile-views');
    }
  },

  /**
   * Fetch 30-day profile views summary.
   * Backend route: GET /api/insights/profile-views/summary
   */
  getProfileViewsSummary: async () => {
    return apiClient.get('/api/insights/profile-views/summary');
  },

  /**
   * Fetch performance analytics telemetry and chart metrics.
   * Backend route: GET /api/insights/analytics?months=6
   * @param {number} [months=6]
   */
  getAnalytics: async (months = 6) => {
    return apiClient.get(`/api/insights/analytics?months=${months}`);
  },

  /**
   * Fetch skill-gap analysis and personalized career roadmap.
   * Backend route: POST /api/ai/roadmap
   * @param {string} [roleId]
   */
  getRoadmap: async (roleId) => {
    const body = roleId ? { targetRole: roleId } : {};
    return apiClient.post('/api/ai/roadmap', body);
  },

  /**
   * Generate an AI-drafted proposal for a task.
   * Backend route: POST /api/ai/proposal
   *
   * @param {Object} payload
   * @param {string} payload.taskId
   * @param {string} [payload.existingNote]
   */
  generateProposal: async ({ taskId, projectId, existingNote }) => {
    return apiClient.post('/api/ai/proposal', {
      projectId: projectId || taskId,
      ...(existingNote ? { existingNote } : {}),
    });
  },

  /**
   * Generate AI-drafted resume bullets and LinkedIn summary.
   * Backend route: POST /api/ai/resume
   *
   * @param {Object} [options]
   * @param {'resume' | 'linkedin'} [options.style]
   */
  generateResumeBullets: async (options = {}) => {
    const style = options.style === 'linkedin' ? 'linkedin' : 'resume';
    return apiClient.post('/api/ai/resume', { style });
  },

  /**
   * Fetch student's saved task searches.
   * Backend route: GET /api/saved-searches
   */
  getSavedSearches: async () => {
    return apiClient.get('/api/saved-searches');
  },

  /**
   * Save a task search query.
   * Backend route: POST /api/saved-searches
   *
   * @param {Object} search
   * @param {string} search.name
   * @param {string} search.query
   * @param {Object} [search.filters]
   * @param {boolean} [search.alerts]
   */
  createSavedSearch: async (search) => {
    return apiClient.post('/api/saved-searches', search);
  },

  /**
   * Updates a saved search.
   * Backend route: PATCH /api/saved-searches/:id
   * @param {string} id
   * @param {Object} patch
   */
  updateSavedSearch: async (id, patch) => {
    return apiClient.patch(`/api/saved-searches/${encodeURIComponent(id)}`, patch);
  },

  /**
   * Delete a saved search.
   * Backend route: DELETE /api/saved-searches/:id
   * @param {string} id
   */
  deleteSavedSearch: async (id) => {
    return apiClient.delete(`/api/saved-searches/${encodeURIComponent(id)}`);
  },

  /**
   * Dev-only helper to toggle user's mock premium status.
   * Note: Exists strictly in MSW mock mode for development/testing; no backend route exists.
   */
  toggleMockPremium: async () => {
    return apiClient.post('/api/premium/mock-toggle', {});
  },
};

export default premiumApi;


