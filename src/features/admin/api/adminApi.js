import { apiClient } from '../../../lib/api/client.js';

/**
 * Admin and moderation API client methods.
 * Aligned with backend contract in docs/backend-contract/openapi.yaml.
 */
export const adminApi = {
  /**
   * Fetches organisations list (e.g. pending verifications).
   * Backend route: GET /api/admin/orgs?status=
   * @param {string} [status='pending']
   * @returns {Promise<{ organisations: Array, total: number }>}
   */
  async getOrganisations(status = 'pending') {
    const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    return apiClient.get(`/api/admin/orgs${query}`);
  },

  /**
   * Verifies an organisation (approve or reject with decision & reason).
   * Backend route: PATCH /api/admin/orgs/:id/verify
   * @param {string} id
   * @param {'approve' | 'reject'} decision
   * @param {string} [reason]
   * @returns {Promise<{ organisation: Object }>}
   */
  async verifyOrganisation(id, decision, reason) {
    const body = { decision };
    if (reason) body.reason = reason;
    return apiClient.patch(`/api/admin/orgs/${encodeURIComponent(id)}/verify`, body);
  },

  /**
   * Approves an organisation verification request.
   * @param {string} id
   * @returns {Promise<{ organisation: Object }>}
   */
  async approveOrganisation(id) {
    return this.verifyOrganisation(id, 'approve');
  },

  /**
   * Rejects an organisation verification request.
   * @param {string} id
   * @param {string} [reason]
   * @returns {Promise<{ organisation: Object }>}
   */
  async rejectOrganisation(id, reason) {
    return this.verifyOrganisation(id, 'reject', reason);
  },

  /**
   * Fetches moderation reports.
   * Backend route: GET /api/admin/reports?status=
   * @param {string} [status='all']
   * @returns {Promise<{ reports: Array, total: number }>}
   */
  async getReports(status = 'all') {
    const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    return apiClient.get(`/api/admin/reports${query}`);
  },

  /**
   * Performs an action on a report (dismiss, remove_content, suspend_user, warn).
   * Backend route: PATCH /api/admin/reports/:id
   * @param {string} id
   * @param {'dismiss' | 'remove_content' | 'suspend_user' | 'warn'} action
   * @param {string} note
   * @returns {Promise<{ report: Object }>}
   */
  async takeReportAction(id, action, note) {
    return apiClient.patch(`/api/admin/reports/${encodeURIComponent(id)}`, { action, note });
  },

  /**
   * Fetches paginated platform audit log.
   * Backend route: GET /api/admin/audit?page=&limit=
   * @param {number} [page=1]
   * @param {number} [limit=10]
   * @returns {Promise<{ logs: Array, pagination: Object }>}
   */
  async getAuditLog(page = 1, limit = 10) {
    return apiClient.get(`/api/admin/audit?page=${page}&limit=${limit}`);
  },

  /**
   * Fetches platform statistics and tasks by status breakdown.
   * Backend route: GET /api/admin/stats
   * @returns {Promise<{ metrics: Object, tasksByStatus: Array }>}
   */
  async getStats() {
    return apiClient.get('/api/admin/stats');
  },

  /**
   * Fetches AI usage metrics (calls per day, estimated cost, fallback rate).
   * Backend route: GET /api/admin/llm-usage
   * @returns {Promise<{ summary: Object, history: Array, modelBreakdown: Array }>}
   */
  async getLlmUsage() {
    return apiClient.get('/api/admin/llm-usage');
  },
};


