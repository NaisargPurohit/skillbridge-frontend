import { apiClient } from '../../../lib/api/client.js';

/**
 * Admin and moderation API client methods.
 */
export const adminApi = {
  /**
   * Fetches organisations list (e.g. pending verifications).
   * @param {string} [status='pending']
   * @returns {Promise<{ organisations: Array, total: number }>}
   */
  async getOrganisations(status = 'pending') {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return apiClient.get(`/api/admin/organisations${query}`);
  },

  /**
   * Approves an organisation verification request.
   * @param {string} id
   * @returns {Promise<{ organisation: Object }>}
   */
  async approveOrganisation(id) {
    return apiClient.post(`/api/admin/organisations/${id}/approve`);
  },

  /**
   * Rejects an organisation verification request.
   * @param {string} id
   * @param {string} reason
   * @returns {Promise<{ organisation: Object }>}
   */
  async rejectOrganisation(id, reason) {
    return apiClient.post(`/api/admin/organisations/${id}/reject`, { reason });
  },

  /**
   * Fetches moderation reports.
   * @param {string} [status='all']
   * @returns {Promise<{ reports: Array, total: number }>}
   */
  async getReports(status = 'all') {
    const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    return apiClient.get(`/api/admin/reports${query}`);
  },

  /**
   * Performs an action on a report (dismiss, remove_content, suspend_user, warn).
   * @param {string} id
   * @param {'dismiss' | 'remove_content' | 'suspend_user' | 'warn'} action
   * @param {string} note
   * @returns {Promise<{ report: Object }>}
   */
  async takeReportAction(id, action, note) {
    return apiClient.post(`/api/admin/reports/${id}/action`, { action, note });
  },

  /**
   * Fetches paginated platform audit log.
   * @param {number} [page=1]
   * @param {number} [limit=10]
   * @returns {Promise<{ logs: Array, pagination: Object }>}
   */
  async getAuditLog(page = 1, limit = 10) {
    return apiClient.get(`/api/admin/audit-log?page=${page}&limit=${limit}`);
  },

  /**
   * Fetches platform statistics and tasks by status breakdown.
   * @returns {Promise<{ metrics: Object, tasksByStatus: Array }>}
   */
  async getStats() {
    return apiClient.get('/api/admin/stats');
  },

  /**
   * Fetches AI usage metrics (calls per day, estimated cost, fallback rate).
   * @returns {Promise<{ summary: Object, history: Array, modelBreakdown: Array }>}
   */
  async getLlmUsage() {
    return apiClient.get('/api/admin/llm-usage');
  },
};

