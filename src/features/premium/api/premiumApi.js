import { apiClient } from '../../../lib/api/client.js';

/**
 * Premium API service module.
 *
 * Encapsulates network operations for premium pricing, pass purchase (with Idempotency-Key),
 * analytics, profile views, skill roadmaps, AI drafting, and saved searches.
 */
export const premiumApi = {
  /**
   * Fetch current premium pricing plans and coin costs.
   */
  getPricing: async () => {
    return apiClient.get('/api/premium/pricing');
  },

  /**
   * Purchase a premium pass using virtual SkillCoins.
   * Requires an Idempotency-Key header (fresh UUID per attempt, reused on retry).
   *
   * @param {string} planId - '7_days' | '30_days'
   * @param {string} idempotencyKey - UUID string
   */
  purchasePass: async (planId, idempotencyKey) => {
    return apiClient.post(
      '/api/premium/purchase',
      { planId },
      {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      }
    );
  },

  /**
   * Fetch profile viewers and telemetry.
   */
  getProfileViews: async () => {
    return apiClient.get('/api/profile/views');
  },

  /**
   * Fetch performance analytics telemetry and chart metrics.
   */
  getAnalytics: async () => {
    return apiClient.get('/api/analytics');
  },

  /**
   * Fetch skill-gap analysis and personalized career roadmap.
   * @param {string} [roleId]
   */
  getRoadmap: async (roleId) => {
    const query = roleId ? `?roleId=${encodeURIComponent(roleId)}` : '';
    return apiClient.get(`/api/skills/roadmap${query}`);
  },

  /**
   * Generate an AI-drafted proposal for a task.
   *
   * @param {Object} payload
   * @param {string} payload.taskId
   * @param {string} [payload.existingNote]
   */
  generateProposal: async ({ taskId, existingNote }) => {
    return apiClient.post('/api/ai/proposal-helper', { taskId, existingNote });
  },

  /**
   * Generate AI-drafted resume bullets and LinkedIn summary.
   *
   * @param {Object} [options]
   * @param {'standard' | 'action_impact' | 'academic'} [options.style]
   */
  generateResumeBullets: async (options = {}) => {
    return apiClient.post('/api/ai/resume-generator', options);
  },

  /**
   * Fetch student's saved task searches.
   */
  getSavedSearches: async () => {
    return apiClient.get('/api/tasks/saved-searches');
  },

  /**
   * Save a task search query.
   *
   * @param {Object} search
   * @param {string} search.name
   * @param {string} search.query
   * @param {Object} [search.filters]
   * @param {boolean} [search.alerts]
   */
  createSavedSearch: async (search) => {
    return apiClient.post('/api/tasks/saved-searches', search);
  },

  /**
   * Delete a saved search.
   * @param {string} id
   */
  deleteSavedSearch: async (id) => {
    return apiClient.delete(`/api/tasks/saved-searches/${id}`);
  },

  /**
   * Dev-only helper to toggle user's mock premium status.
   */
  toggleMockPremium: async () => {
    return apiClient.post('/api/premium/mock-toggle', {});
  },
};

export default premiumApi;

