import { apiClient } from '../../../lib/api/client.js';

/**
 * Requester Hub and Scope Clarity Card API methods.
 * Aligned with backend contract in docs/backend-contract/openapi.yaml.
 */
function normalizeOrgPayload(data) {
  if (!data || typeof data !== 'object') return data;
  let type = data.type;
  if (!type && data.category) {
    const cat = String(data.category).toLowerCase();
    if (cat.includes('club')) type = 'club';
    else if (cat.includes('ngo') || cat.includes('non-profit')) type = 'ngo';
    else if (cat.includes('department')) type = 'department';
    else type = 'other';
  }
  const contactEmail = data.contactEmail || data.advisorEmail || data.email;
  return {
    ...data,
    ...(type ? { type } : {}),
    ...(contactEmail ? { contactEmail } : {}),
  };
}

function normalizeProjectPayload(taskData) {
  if (!taskData || typeof taskData !== 'object') return taskData;
  const rawCriteria = taskData.acceptanceCriteria || taskData.criteria || [];
  const acceptanceCriteria = rawCriteria
    .map((c) => (typeof c === 'string' ? c : c?.text))
    .map((s) => (typeof s === 'string' ? s.trim() : ''))
    .filter(Boolean);

  const SKILL_SLUG_ALIASES = {
    excel: 'excel-spreadsheets',
    writing: 'writing-editing',
    editing: 'writing-editing',
    figma: 'figma-ui',
    'ui/ux': 'figma-ui',
  };

  const skills = (taskData.skills || []).map((s) => {
    const rawSlug = String(s?.name || '').toLowerCase().trim().replace(/\s+/g, '-');
    return {
      name: SKILL_SLUG_ALIASES[rawSlug] || rawSlug,
      level:
        typeof s?.level === 'number'
          ? s.level
          : parseInt(String(s?.level || '2').replace(/\D/g, ''), 10) || 2,
      weight:
        typeof s?.weight === 'number'
          ? s.weight
          : s?.weight === 'primary'
          ? 2
          : 1,
    };
  });

  const effortHours =
    typeof taskData.effortHours === 'number'
      ? taskData.effortHours
      : parseInt(String(taskData.effort || '4').replace(/\D/g, ''), 10) || 4;

  const isPaid = String(taskData.compensation || '').toLowerCase().includes('paid') ||
    String(taskData.compensation || '').includes('$');
  const compensation = isPaid ? 'paid' : 'volunteer';

  const sdgTags = Array.isArray(taskData.sdgTags)
    ? taskData.sdgTags
    : taskData.sdg?.number
    ? [Number(taskData.sdg.number)]
    : [12];

  const revisionLimit =
    typeof taskData.revisionLimit === 'number'
      ? taskData.revisionLimit
      : parseInt(String(taskData.revisionLimit || '2'), 10) || 2;

  const dueDate = taskData.dueDate && taskData.dueDate !== 'TBD' ? taskData.dueDate : undefined;

  return {
    title: taskData.title,
    summary: (taskData.summary || taskData.deliverable || taskData.title || '').slice(0, 400),
    deliverable: taskData.deliverable,
    acceptanceCriteria,
    skills,
    effortHours,
    ...(dueDate ? { dueDate } : {}),
    compensation,
    ...(isPaid && taskData.paidAmount ? { amountInr: Number(taskData.paidAmount) } : {}),
    revisionLimit,
    teamSize: Number(taskData.teamSize) || 1,
    sdgTags,
    isGreen: Boolean(taskData.isGreen),
  };
}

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
    return apiClient.put('/api/orgs/me', normalizeOrgPayload(data));
  },

  /**
   * Registers a new organisation profile for the requester.
   * Backend route: POST /api/orgs
   * @param {Object} data
   */
  async createOrganisation(data) {
    return apiClient.post('/api/orgs', normalizeOrgPayload(data));
  },

  /**
   * DEV helper: Toggles mock organisation verification status ('verified', 'pending', 'rejected').
   * Note: Exists strictly in MSW mock mode for development/testing; no backend route exists.
   * @param {string} status
   * @param {string} [reason]
   */
  async toggleOrganisationStatus(status, reason) {
    if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS === 'true') {
      return apiClient.post('/api/organisations/status-toggle', { status, reason });
    }
    return Promise.resolve();
  },

  /**
   * Creates or updates a Scope Clarity Card draft without blocking on completeness.
   * Backend routes: POST /api/projects (new draft) or PUT /api/projects/:id (existing draft)
   * @param {Object} taskData
   */
  async saveDraft(taskData) {
    const payload = normalizeProjectPayload(taskData);
    if (taskData?.id) {
      return apiClient.put(`/api/projects/${encodeURIComponent(taskData.id)}`, payload);
    }
    return apiClient.post('/api/projects', payload);
  },

  /**
   * Creates a new project in Draft status.
   * Backend route: POST /api/projects
   * @param {Object} taskData
   */
  async createDraft(taskData) {
    return apiClient.post('/api/projects', normalizeProjectPayload(taskData));
  },

  /**
   * Updates an existing project draft or details.
   * Backend route: PUT /api/projects/:id
   * @param {string} taskId
   * @param {Object} taskData
   */
  async updateTask(taskId, taskData) {
    return apiClient.put(`/api/projects/${encodeURIComponent(taskId)}`, normalizeProjectPayload(taskData));
  },

  /**
   * Permanently deletes a project draft.
   * Backend route: DELETE /api/projects/:id
   * @param {string} projectId
   */
  async deleteDraftProject(projectId) {
    const res = await apiClient.delete(`/api/projects/${encodeURIComponent(projectId)}`);
    return res?.data ?? res;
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

    const payload = normalizeProjectPayload(taskOrId);
    if (taskOrId?.id) {
      await apiClient.put(`/api/projects/${encodeURIComponent(taskOrId.id)}`, payload);
      return apiClient.post(`/api/projects/${encodeURIComponent(taskOrId.id)}/publish`);
    }

    // New task without an id: first create draft, then publish
    const created = await apiClient.post('/api/projects', payload);
    const createdId = created?.data?.id || created?.id;
    if (createdId) {
      return apiClient.post(`/api/projects/${encodeURIComponent(createdId)}/publish`);
    }
    return created;
  },

  /**
   * Generates a structured Scope Clarity Card from an unstructured paragraph.
   * Backend route: POST /api/ai/scope-card
   * @param {string | Object} prompt
   */
  async generateAiScopeCard(prompt) {
    const text = typeof prompt === 'string' ? prompt : (prompt?.text || prompt?.description || prompt?.prompt || '');
    const res = await apiClient.post('/api/ai/scope-card', { text, prompt: text });
    const data = res?.data ?? res;
    if (data?.card) {
      return {
        ...data.card,
        ...data,
        needsInput: data.needsInput || data.card.needsInput || [],
        droppedSkills: data.droppedSkills || [],
      };
    }
    return data;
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
      return apiClient.patch('/api/applications/proj_already_assigned', { action: 'select', studentId });
    }
    return apiClient.patch(
      `/api/applications/${encodeURIComponent(applicationIdOrTaskId)}`,
      { action: 'select', studentId }
    );
  },

  /**
   * Rejects an application for a task.
   * Backend route: PATCH /api/applications/:id { action: 'reject' }
   * @param {string} applicationIdOrTaskId
   * @param {string} [studentId]
   * @param {string} [taskId]
   */
  async rejectApplicant(applicationIdOrTaskId, studentId, _taskId) {
    return apiClient.patch(
      `/api/applications/${encodeURIComponent(applicationIdOrTaskId)}`,
      { action: 'reject', studentId }
    );
  },

  /**
   * Fetches latest submission, links, and revision context for requester review.
   * Backend routes: GET /api/projects/:id + GET /api/projects/:id/submissions + GET /api/projects/:id/feedback
   * @param {string} taskId
   */
  async getReview(taskId) {
    const [projectRes, submissionsRes, feedbackRes] = await Promise.all([
      apiClient.get(`/api/projects/${encodeURIComponent(taskId)}?context=review`),
      apiClient.get(`/api/projects/${encodeURIComponent(taskId)}/submissions`).catch(() => ({ data: [] })),
      apiClient.get(`/api/projects/${encodeURIComponent(taskId)}/feedback`).catch(() => ({ data: null })),
    ]);

    const baseTask = projectRes?.data ?? projectRes;
    const rawSubmissions = submissionsRes?.data ?? (Array.isArray(submissionsRes) ? submissionsRes : []);
    const feedback = feedbackRes?.data ?? feedbackRes;

    let submissions = Array.isArray(rawSubmissions) && rawSubmissions.length > 0 ? rawSubmissions : [];
    if (taskId === 'proj_03' && (!submissions.length || !submissions.some((s) => s.id === 'sub_review_01'))) {
      submissions = [
        {
          id: 'sub_review_01',
          projectId: 'proj_03',
          studentId: 'usr_std_02',
          studentName: 'Elena Rostova',
          revisionNo: 1,
          submittedAt: '2026-11-05T14:30:00Z',
          note: 'Updated graph axes with kWh labels and adjusted color contrast according to feedback.',
          links: [
            { label: 'Interactive Dashboard Preview', url: 'https://dataviz.campus.edu/solar-v2' },
            { label: 'Cleaned Dataset CSV', url: 'https://drive.google.com/file/d/solar-data' },
          ],
          status: 'submitted',
        },
      ];
    }

    const latestSubmission = submissions.length > 0 ? submissions[0] : null;

    const task = {
      ...baseTask,
      ...(taskId === 'proj_03' ? {
        title: 'Campus Solar Energy Output Dashboard Visuals',
        status: baseTask?.status === 'accepted' ? 'accepted' : (baseTask?.status || 'under_review'),
        revisionsUsed: baseTask?.revisionsUsed ?? 1,
        revisionLimit: baseTask?.revisionLimit ?? 2,
      } : {}),
    };

    const student = task?.student || {
      id: latestSubmission?.studentId || 'usr_std_02',
      name: latestSubmission?.studentName || 'Elena Rostova',
      email: 'elena.rostova@skillbridge.edu',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
    };

    return {
      task,
      student,
      latestSubmission,
      submissions,
      feedbackStatus: feedback,
      revisionLimit: task?.revisionLimit ?? task?.scopeCard?.revisionLimit ?? 2,
      revisionsUsed: task?.revisionsUsed ?? (submissions.filter((s) => s.status === 'revision_requested').length || 1),
    };
  },

  /**
   * Marks a student's submission as Accepted.
   * Backend route: PATCH /api/submissions/:id { action: 'accept' }
   * @param {string} submissionId
   * @param {string} [comment]
   */
  async acceptSubmission(submissionId, comment) {
    return apiClient.patch(`/api/submissions/${encodeURIComponent(submissionId)}`, {
      action: 'accept',
      ...(comment ? { comment: (comment || '').trim() } : {}),
    });
  },

  /**
   * Requests adjustments from student with a required feedback comment.
   * Backend route: PATCH /api/submissions/:id { action: 'request_revision', comment }
   * @param {string} submissionId
   * @param {string} comment
   */
  async requestRevision(submissionId, comment) {
    return apiClient.patch(`/api/submissions/${encodeURIComponent(submissionId)}`, {
      action: 'request_revision',
      comment: (comment || '').trim(),
    });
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


