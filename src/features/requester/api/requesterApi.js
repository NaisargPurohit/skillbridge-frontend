import { apiClient } from '../../../lib/api/client.js';

/**
 * Requester Hub and Scope Clarity Card API methods.
 */
export const requesterApi = {
  /**
   * Fetches overall requester dashboard metrics, tasks by status, and review/feedback queues.
   */
  async getDashboard() {
    return apiClient.get('/api/dashboard/requester');
  },

  /**
   * Fetches the current requester organisation details and verification status.
   */
  async getOrganisation() {
    return apiClient.get('/api/organisations/me');
  },

  /**
   * Updates or registers requester organisation details.
   * @param {Object} data
   */
  async updateOrganisation(data) {
    return apiClient.put('/api/organisations/me', data);
  },

  /**
   * DEV helper: Toggles mock organisation verification status ('verified', 'pending', 'rejected').
   * @param {string} status
   * @param {string} [reason]
   */
  async toggleOrganisationStatus(status, reason) {
    return apiClient.post('/api/organisations/status-toggle', { status, reason });
  },

  /**
   * Saves an in-progress Scope Clarity Card as a draft without blocking on completeness.
   * @param {Object} taskData
   */
  async saveDraft(taskData) {
    return apiClient.post('/api/projects/draft', taskData);
  },

  /**
   * Submits a completed Scope Clarity Card for verification and publishing.
   * @param {Object} taskData
   */
  async publishTask(taskData) {
    return apiClient.post('/api/projects/publish', taskData);
  },

  /**
   * Generates a structured Scope Clarity Card from an unstructured paragraph.
   * @param {string} prompt
   */
  async generateAiScopeCard(prompt) {
    return apiClient.post('/api/ai/scope-card', { prompt });
  },

  /**
   * Fetches student applications for a specific task.
   * @param {string} taskId
   */
  async getApplicants(taskId) {
    return apiClient.get(`/api/projects/${encodeURIComponent(taskId)}/applicants`);
  },

  /**
   * Assigns an open task to a selected student.
   * @param {string} taskId
   * @param {string} studentId
   */
  async assignApplicant(taskId, studentId) {
    return apiClient.post(`/api/projects/${encodeURIComponent(taskId)}/assign`, { studentId });
  },

  /**
   * Rejects an application for a task.
   * @param {string} taskId
   * @param {string} studentId
   */
  async rejectApplicant(taskId, studentId) {
    return apiClient.post(
      `/api/projects/${encodeURIComponent(taskId)}/applicants/${encodeURIComponent(studentId)}/reject`
    );
  },

  /**
   * Fetches latest submission, links, and revision context for requester review.
   * @param {string} taskId
   */
  async getReview(taskId) {
    return apiClient.get(`/api/projects/${encodeURIComponent(taskId)}/review`);
  },

  /**
   * Marks a student's submission as Accepted.
   * @param {string} taskId
   */
  async acceptSubmission(taskId) {
    return apiClient.post(`/api/projects/${encodeURIComponent(taskId)}/accept`);
  },

  /**
   * Requests adjustments from student with a required feedback comment.
   * @param {string} taskId
   * @param {string} comment
   */
  async requestRevision(taskId, comment) {
    return apiClient.post(`/api/projects/${encodeURIComponent(taskId)}/request-revision`, { comment });
  },

  /**
   * Submits double-blind mutual review from requester to student.
   * @param {string} taskId
   * @param {Object} feedbackData
   */
  async submitFeedback(taskId, feedbackData) {
    return apiClient.post(`/api/projects/${encodeURIComponent(taskId)}/feedback`, feedbackData);
  },
};

export default requesterApi;

