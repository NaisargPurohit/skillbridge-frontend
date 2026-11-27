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

  /**
   * Fetches platform-wide AI operational telemetry, token consumption volume,
   * cost in INR, cache hit rates, latency percentiles, and budget projections.
   * Backend route: GET /api/admin/ai-report?from=&to=&format=
   * @param {Object} [options={}]
   * @param {string} [options.from]
   * @param {string} [options.to]
   * @param {'json'|'csv'} [options.format='json']
   * @returns {Promise<Object>}
   */
  async getAiReport(options = {}) {
    const params = new URLSearchParams();
    if (options.from) params.set('from', options.from);
    if (options.to) params.set('to', options.to);
    if (options.format) params.set('format', options.format);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return apiClient.get(`/api/admin/ai-report${queryString}`);
  },

  /**
   * Downloads AI cost and quality telemetry report in CSV format.
   * Backend route: GET /api/admin/ai-report?format=csv
   * @param {Object} [options={}]
   * @returns {Promise<Blob>}
   */
  async downloadAiReportCsv(options = {}) {
    const params = new URLSearchParams({ format: 'csv' });
    if (options.from) params.set('from', options.from);
    if (options.to) params.set('to', options.to);

    const baseUrl = import.meta.env.VITE_API_URL || '';
    const res = await fetch(`${baseUrl}/api/admin/ai-report?${params.toString()}`, {
      credentials: 'include',
      headers: {
        Accept: 'text/csv',
      },
    });
    if (!res.ok) {
      throw new Error(`Failed to download AI telemetry CSV (status ${res.status})`);
    }
    return res.blob();
  },

  /**
   * Fetches database referential, financial, and lifecycle integrity status.
   * Backend route: GET /api/admin/integrity
   * @returns {Promise<{ timestamp: string, clean: boolean, errorCount: number, warningCount: number, checks: Array }>}
   */
  async getIntegrity() {
    return apiClient.get('/api/admin/integrity');
  },

  /**
   * Fetches HTTP server process health and uptime.
   * Backend route: GET /api/health
   * @returns {Promise<{ status: string, uptime: number, db: string }>}
   */
  async getHealth() {
    return apiClient.get('/api/health');
  },

  /**
   * Fetches database ping, background job scheduler status, and LLM configuration.
   * Backend route: GET /api/health/ready
   * @returns {Promise<{ status: string, uptime: number, database: Object, jobs: Object, llm: Object }>}
   */
  async getReadiness() {
    return apiClient.get('/api/health/ready');
  },
};


