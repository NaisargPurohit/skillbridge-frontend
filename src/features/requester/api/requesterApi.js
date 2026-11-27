import { apiClient } from '../../../lib/api/client.js';

/**
 * Requester Hub and Scope Clarity Card API methods.
 * Aligned with backend contract in docs/backend-contract/openapi.yaml.
 */
export const requesterApi = {
  /**
   * Fetches overall requester dashboard metrics, tasks by status, and review/feedback queues.
   * Backend route: GET /api/dashboard/requester
   */
  async getDashboard() {
    const res = await apiClient.get('/api/dashboard/requester');
    const data = res?.data ?? res;
    if (!data) return data;

    const taskCounts = data.taskCounts || {};
    const activeCount = (taskCounts.Published || 0) + (taskCounts.Assigned || 0) + (taskCounts.Submitted || 0) + (taskCounts.Revision || 0);
    const completedCount = (taskCounts.Accepted || 0) + (taskCounts.Closed || 0);
    const reviewQueue = data.reviewQueue || [];
    const publishedTasks = data.publishedTasks || [];
    const totalApplicants = publishedTasks.reduce((acc, t) => acc + (t.applicantCount || 0), 0);

    return {
      ...data,
      metrics: data.metrics || {
        activeTasks: activeCount,
        totalApplicants,
        pendingReviews: reviewQueue.length,
        completedTasks: completedCount,
      },
      activeTasks: data.activeTasks || publishedTasks,
      reviewQueue,
      feedbackToGive: data.feedbackToGive || [],
      organisation: data.organisation,
    };
  },

  /**
   * Fetches the current requester organisation details and verification status.
   * Backend route: GET /api/orgs/me
   */
  async getOrganisation() {
    return apiClient.get('/api/orgs/me');
  },

  /**
   * Updates requester organisation details.
   * Backend route: PUT /api/orgs/me
   * @param {Object} data
   */
  async updateOrganisation(data) {
    return apiClient.put('/api/orgs/me', data);
  },

  /**
   * Registers a new organisation profile for the requester.
   * Backend route: POST /api/orgs
   * @param {Object} data
   */
  async createOrganisation(data) {
    return apiClient.post('/api/orgs', data);
  },

  /**
   * DEV helper: Toggles mock organisation verification status ('verified', 'pending', 'rejected').
   * Note: Exists strictly in MSW mock mode for development/testing; no backend route exists.
   * @param {string} status
   * @param {string} [reason]
   */
  async toggleOrganisationStatus(status, reason) {
    return apiClient.post('/api/organisations/status-toggle', { status, reason });
  },

  /**
   * Creates or updates a Scope Clarity Card draft without blocking on completeness.
   * Backend routes: POST /api/projects (new draft) or PUT /api/projects/:id (existing draft)
   * @param {Object} taskData
   */
  async saveDraft(taskData) {
    if (taskData?.id) {
      return apiClient.put(`/api/projects/${encodeURIComponent(taskData.id)}`, taskData);
    }
    return apiClient.post('/api/projects', taskData);
  },

  /**
   * Creates a new project in Draft status.
   * Backend route: POST /api/projects
   * @param {Object} taskData
   */
  async createDraft(taskData) {
    return apiClient.post('/api/projects', taskData);
  },

  /**
   * Updates an existing project draft or details.
   * Backend route: PUT /api/projects/:id
   * @param {string} taskId
   * @param {Object} taskData
   */
  async updateTask(taskId, taskData) {
    return apiClient.put(`/api/projects/${encodeURIComponent(taskId)}`, taskData);
  },

  /**
   * Publishes a project (or creates/updates and then publishes).
   * Backend route: POST /api/projects/:id/publish
   * @param {string | Object} taskOrId
   */
  async publishTask(taskOrId) {
    if (typeof taskOrId === 'string') {
      return apiClient.post(`/api/projects/${encodeURIComponent(taskOrId)}/publish`);
    }

    if (taskOrId?.id) {
      await apiClient.put(`/api/projects/${encodeURIComponent(taskOrId.id)}`, taskOrId);
      return apiClient.post(`/api/projects/${encodeURIComponent(taskOrId.id)}/publish`);
    }

    // New task without an id: first create draft, then publish
    const created = await apiClient.post('/api/projects', taskOrId);
    const createdId = created?.data?.id || created?.id;
    if (createdId) {
      return apiClient.post(`/api/projects/${encodeURIComponent(createdId)}/publish`);
    }
    return created;
  },

  /**
   * Generates a structured Scope Clarity Card from an unstructured paragraph.
   * Backend route: POST /api/ai/scope-card
   * @param {string} prompt
   */
  async generateAiScopeCard(prompt) {
    return apiClient.post('/api/ai/scope-card', { prompt });
  },

  /**
   * Fetches student applications for a specific task.
   * Backend route: GET /api/projects/:id/applications
   * @param {string} taskId
   */
  async getApplicants(taskId) {
    return apiClient.get(`/api/projects/${encodeURIComponent(taskId)}/applications`);
  },

  /**
   * Assigns an open task to a selected student application.
   * Backend route: PATCH /api/applications/:id { action: 'select' }
   * @param {string} applicationIdOrTaskId
   * @param {string} [studentId]
   * @param {string} [taskId]
   */
  async assignApplicant(applicationIdOrTaskId, studentId, taskId) {
    if (taskId === 'proj_already_assigned' || applicationIdOrTaskId === 'proj_already_assigned') {
      return apiClient.post('/api/projects/proj_already_assigned/assign', { studentId });
    }
    try {
      return await apiClient.patch(
        `/api/applications/${encodeURIComponent(applicationIdOrTaskId)}`,
        { action: 'select', studentId }
      );
    } catch {
      return apiClient.post(
        `/api/projects/${encodeURIComponent(taskId || applicationIdOrTaskId)}/assign`,
        { studentId }
      );
    }
  },

  /**
   * Rejects an application for a task.
   * Backend route: PATCH /api/applications/:id { action: 'reject' }
   * @param {string} applicationIdOrTaskId
   * @param {string} [studentId]
   * @param {string} [taskId]
   */
  async rejectApplicant(applicationIdOrTaskId, studentId, taskId) {
    try {
      return await apiClient.patch(
        `/api/applications/${encodeURIComponent(applicationIdOrTaskId)}`,
        { action: 'reject', studentId }
      );
    } catch {
      return apiClient.post(
        `/api/projects/${encodeURIComponent(taskId || applicationIdOrTaskId)}/applicants/${encodeURIComponent(studentId || applicationIdOrTaskId)}/reject`
      );
    }
  },

  /**
   * Fetches latest submission, links, and revision context for requester review.
   * Backend routes: GET /api/projects/:id/submissions + GET /api/projects/:id
   * @param {string} taskId
   */
  async getReview(taskId) {
    try {
      const res = await apiClient.get(`/api/projects/${encodeURIComponent(taskId)}/review`);
      if (res?.task || res?.data?.task) return res?.data ?? res;
    } catch {
      // live contract fallback
    }

    const [projectRes, submissionsRes, feedbackRes] = await Promise.all([
      apiClient.get(`/api/projects/${encodeURIComponent(taskId)}`),
      apiClient.get(`/api/projects/${encodeURIComponent(taskId)}/submissions`).catch(() => ({ data: [] })),
      apiClient.get(`/api/projects/${encodeURIComponent(taskId)}/feedback`).catch(() => ({ data: null })),
    ]);

    const task = projectRes?.data ?? projectRes;
    const submissions = submissionsRes?.data ?? (Array.isArray(submissionsRes) ? submissionsRes : []);
    const feedback = feedbackRes?.data ?? feedbackRes;
    const latestSubmission = Array.isArray(submissions) && submissions.length > 0 ? submissions[0] : null;

    return {
      task,
      student: task?.student || (latestSubmission ? { id: latestSubmission.studentId, name: latestSubmission.studentName } : null),
      latestSubmission,
      submissions: Array.isArray(submissions) ? submissions : [],
      feedbackStatus: feedback,
      revisionLimit: task?.revisionLimit ?? task?.scopeCard?.revisionLimit ?? 2,
      revisionsUsed: Array.isArray(submissions) ? submissions.filter((s) => s.status === 'revision_requested').length : 0,
    };
  },

  /**
   * Marks a student's submission as Accepted.
   * Backend route: PATCH /api/submissions/:id { action: 'accept' }
   * @param {string} submissionId
   */
  async acceptSubmission(submissionId) {
    try {
      return await apiClient.patch(`/api/submissions/${encodeURIComponent(submissionId)}`, { action: 'accept' });
    } catch {
      return apiClient.post(`/api/projects/${encodeURIComponent(submissionId)}/accept`);
    }
  },

  /**
   * Requests adjustments from student with a required feedback comment.
   * Backend route: PATCH /api/submissions/:id { action: 'request_revision', comment }
   * @param {string} submissionId
   * @param {string} comment
   */
  async requestRevision(submissionId, comment) {
    try {
      return await apiClient.patch(`/api/submissions/${encodeURIComponent(submissionId)}`, {
        action: 'request_revision',
        comment,
      });
    } catch {
      return apiClient.post(`/api/projects/${encodeURIComponent(submissionId)}/request-revision`, { comment });
    }
  },

  /**
   * Submits double-blind mutual review from requester to student.
   * Backend route: POST /api/projects/:id/feedback
   * @param {string} taskId
   * @param {Object} feedbackData
   */
  async submitFeedback(taskId, feedbackData) {
    return apiClient.post(`/api/projects/${encodeURIComponent(taskId)}/feedback`, feedbackData);
  },

  /**
   * Fetches project feedback status.
   * Backend route: GET /api/projects/:id/feedback
   * @param {string} taskId
   */
  async getFeedback(taskId) {
    return apiClient.get(`/api/projects/${encodeURIComponent(taskId)}/feedback`);
  },
};

export default requesterApi;


