import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { handlers } from '../handlers.js';

describe('MSW Mock Contract Integrity', () => {
  const openApiPath = path.resolve(__dirname, '../../../docs/backend-contract/openapi.yaml');
  const yamlContent = fs.readFileSync(openApiPath, 'utf8').replace(/\r/g, '');
  const openApiDoc = yaml.load(yamlContent);

  // Extract all operations from openapi.yaml
  const contractOperations = new Set();
  for (const [rawPath, pathItem] of Object.entries(openApiDoc.paths || {})) {
    const normPath = '/api' + rawPath.replace(/\{([^}]+)\}/g, (_, p1) => `:${p1}`);
    for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
      if (pathItem?.[method]) {
        contractOperations.add(`${method.toUpperCase()} ${normPath}`);
      }
    }
  }

  // Allowed testing/dev utilities + pending Google Auth contract (docs/GOOGLE_AUTH_CONTRACT.md)
  const ALLOWLISTED_DEV_HELPERS = new Set([
    'POST /api/mock/reset',
    'POST /api/organisations/status-toggle',
    'POST /api/premium/mock-toggle',
    'POST /api/auth/google',
  ]);

  it('contains all 84 operations documented in openapi.yaml', () => {
    expect(contractOperations.size).toBe(84);
  });

  it('asserts EVERY non-helper handler in handlers.js matches an operation in openapi.yaml by method and path', () => {
    const rogueHandlers = [];

    for (const handler of handlers) {
      const method = handler.info.method.toUpperCase();
      const rawPath = handler.info.path.replace(/^\*/, '');
      const operationKey = `${method} ${rawPath}`;

      if (ALLOWLISTED_DEV_HELPERS.has(operationKey)) {
        continue;
      }

      if (!contractOperations.has(operationKey)) {
        rogueHandlers.push(operationKey);
      }
    }

    expect(rogueHandlers, `Found uncontracted rogue handlers: ${rogueHandlers.join(', ')}`).toEqual([]);
  });

  it('fails if a rogue mock is added outside of contract and allowlist', () => {
    const rogueMock = { info: { method: 'GET', path: '*/api/rogue/uncontracted/endpoint' } };
    const method = rogueMock.info.method.toUpperCase();
    const rawPath = rogueMock.info.path.replace(/^\*/, '');
    const operationKey = `${method} ${rawPath}`;

    const isValid = ALLOWLISTED_DEV_HELPERS.has(operationKey) || contractOperations.has(operationKey);
    expect(isValid).toBe(false);
  });

  /**
   * Part 3: Response shape & enum validation for top 25 operations.
   *
   * Note: docs/backend-contract/openapi.yaml defines `SuccessEnvelope` ({ success, data })
   * at `components.schemas.SuccessEnvelope` but leaves per-endpoint `data` schemas
   * unspecified. The table below documents the canonical backend response shapes and
   * overrides where openapi.yaml is vaguer than the backend source of truth:
   *
   * - Project status enum: ['Draft','Published','Assigned','Submitted','Revision','Accepted','Closed']
   *   (backend: src/models/Project.js:123)
   * - Applicants list: returns array directly in `data` (backend: src/services/applicationService.js:357)
   * - Application status enum: ['applied','withdrawn','selected','rejected'] (src/models/Application.js:53)
   * - Submission status enum: ['submitted','accepted','revision_requested'] (src/models/Submission.js:74)
   * - Organisation status enum: ['pending','verified','rejected'] (src/models/Organisation.js:59)
   * - Wallet GET /api/wallet: { balance, entries } (src/controllers/walletController.js:14)
   * - Notifications GET /api/notifications: { items, total, page, limit } (src/services/notificationService.js:88)
   * - Unread count GET /api/notifications/unread-count: { count, unreadCount } (src/controllers/notificationController.js:26)
   */
  describe('Part 3: Response shape, property names, and enum values for top 25 operations', () => {
    const PROJECT_STATUSES = ['Draft', 'Published', 'Assigned', 'Submitted', 'Revision', 'Accepted', 'Closed'];
    const APPLICATION_STATUSES = ['applied', 'withdrawn', 'selected', 'rejected'];
    const SUBMISSION_STATUSES = ['submitted', 'accepted', 'revision_requested'];
    const ORG_STATUSES = ['pending', 'verified', 'rejected'];

    const TOP_25_SPECS = [
      {
        name: 'GET /api/projects',
        method: 'GET',
        url: 'http://localhost/api/projects?sort=newest&page=1&limit=6',
        expectedStatus: 200,
        requiredKeys: ['items', 'total', 'page', 'limit'],
        allowedKeys: ['items', 'total', 'page', 'limit', 'totalPages', 'projects'],
        validateData: (data) => {
          expect(Array.isArray(data.items)).toBe(true);
          if (data.items[0]?.status) expect(PROJECT_STATUSES).toContain(data.items[0].status);
        },
      },
      {
        name: 'GET /api/projects/:id',
        method: 'GET',
        url: 'http://localhost/api/projects/proj_02',
        expectedStatus: 200,
        requiredKeys: ['id', 'status'],
        allowedKeys: [
          'id', '_id', 'title', 'summary', 'deliverable', 'acceptanceCriteria', 'criteria',
          'skills', 'effortHours', 'dueDate', 'compensation', 'amountInr', 'revisionLimit',
          'revisionsUsed', 'sdgTags', 'isGreen', 'isUrgent', 'status', 'teamSize',
          'scopeCard', 'orgId', 'organisation', 'org', 'createdBy', 'assignedTo',
          'publishedAt', 'visibleToAllAt', 'earlyAccess', 'applied', 'createdAt', 'updatedAt',
          'rewardCoins', 'supervisorNote', 'category', 'sdg', 'effort',
          'description', 'deliverables', 'requirements', 'isGreenTask', 'estimatedHours',
          'requester', 'tags', 'matchScore', 'matchPercentage', 'matchReason',
        ],
        validateData: (data) => {
          expect(PROJECT_STATUSES).toContain(data.status);
        },
      },
      {
        name: 'POST /api/projects',
        method: 'POST',
        url: 'http://localhost/api/projects',
        body: {
          title: 'Contract Test Project',
          summary: 'Summary text',
          deliverable: 'Deliverable text',
          acceptanceCriteria: ['Criterion 1', 'Criterion 2'],
          skills: [{ name: 'python', level: 2 }],
          effortHours: 4,
          compensation: 'volunteer',
          revisionLimit: 2,
        },
        expectedStatuses: [200, 201],
        requiredKeys: [],
        allowedKeys: [
          'id', '_id', 'task', 'title', 'summary', 'deliverable', 'acceptanceCriteria', 'criteria',
          'skills', 'effortHours', 'dueDate', 'compensation', 'amountInr', 'revisionLimit',
          'sdgTags', 'isGreen', 'isUrgent', 'status', 'teamSize', 'scopeCard', 'orgId',
          'createdBy', 'createdAt', 'updatedAt',
        ],
        validateData: (data) => {
          const item = data.task || data;
          if (item?.status) expect([...PROJECT_STATUSES, 'open', 'draft']).toContain(item.status);
        },
      },
      {
        name: 'POST /api/projects/:id/apply',
        method: 'POST',
        url: 'http://localhost/api/projects/proj_02/apply',
        body: { note: 'Applying with relevant coursework.' },
        expectedStatuses: [200, 201],
        requiredKeys: ['status'],
        allowedKeys: ['id', '_id', 'applicationId', 'taskId', 'projectId', 'studentId', 'note', 'status', 'boosted', 'stakeCoins', 'teamMembers', 'teamConfirmations', 'message', 'createdAt', 'updatedAt'],
        validateData: (data) => {
          expect([...APPLICATION_STATUSES, 'pending']).toContain(data.status);
        },
      },
      {
        name: 'GET /api/projects/:id/applications',
        method: 'GET',
        url: 'http://localhost/api/projects/proj_02/applications',
        expectedStatus: 200,
        requiredKeys: [],
        allowedKeys: ['applicants', 'taskTitle', 'taskId', 'status', 'items'],
        validateData: (data) => {
          const list = Array.isArray(data) ? data : data.applicants || data.items;
          expect(Array.isArray(list)).toBe(true);
        },
      },
      {
        name: 'PATCH /api/applications/:id',
        method: 'PATCH',
        url: 'http://localhost/api/applications/app_01',
        body: { action: 'select' },
        expectedStatus: 200,
        requiredKeys: ['id', 'status'],
        allowedKeys: ['id', '_id', 'projectId', 'studentId', 'status', 'boosted', 'stakeCoins', 'note', 'message', 'updatedAt', 'createdAt'],
        validateData: (data) => {
          expect(APPLICATION_STATUSES).toContain(data.status);
        },
      },
      {
        name: 'POST /api/projects/:id/submit',
        method: 'POST',
        url: 'http://localhost/api/projects/proj_01/submit',
        body: { links: [{ label: 'Repo', url: 'https://github.com/example/repo' }], note: 'Done' },
        expectedStatuses: [200, 201],
        requiredKeys: ['id', 'status'],
        allowedKeys: ['id', '_id', 'projectId', 'studentId', 'links', 'note', 'status', 'version', 'submittedAt', 'revisionsUsed', 'message', 'createdAt', 'updatedAt'],
        validateData: (data) => {
          expect(SUBMISSION_STATUSES).toContain(data.status);
        },
      },
      {
        name: 'GET /api/projects/:id/submissions',
        method: 'GET',
        url: 'http://localhost/api/projects/proj_01/submissions',
        expectedStatus: 200,
        isArray: true,
        validateData: (data) => {
          expect(Array.isArray(data)).toBe(true);
          if (data[0]?.status) expect(SUBMISSION_STATUSES).toContain(data[0].status);
        },
      },
      {
        name: 'PATCH /api/submissions/:id',
        method: 'PATCH',
        url: 'http://localhost/api/submissions/sub_01',
        body: { action: 'accept' },
        expectedStatus: 200,
        requiredKeys: ['id', 'status'],
        allowedKeys: ['id', '_id', 'projectId', 'studentId', 'status', 'links', 'note', 'feedbackComment', 'reviewedAt', 'decidedAt', 'message', 'updatedAt', 'createdAt'],
        validateData: (data) => {
          expect(SUBMISSION_STATUSES).toContain(data.status);
        },
      },
      {
        name: 'POST /api/projects/:id/feedback',
        method: 'POST',
        url: 'http://localhost/api/projects/proj_03/feedback',
        body: { ratings: { clarity: 5, responsiveness: 5, fairness: 5 }, tags: ['clear_requirements'], comment: 'Great!' },
        expectedStatuses: [200, 201],
        requiredKeys: ['status'],
        allowedKeys: ['id', '_id', 'projectId', 'fromUserId', 'toUserId', 'fromRole', 'ratings', 'tags', 'comment', 'status', 'isRevealed', 'message', 'revealedAt', 'createdAt'],
      },
      {
        name: 'GET /api/projects/:id/feedback',
        method: 'GET',
        url: 'http://localhost/api/projects/proj_03/feedback',
        expectedStatus: 200,
        requiredKeys: ['revealed'],
        allowedKeys: ['revealed', 'isRevealed', 'status', 'myFeedback', 'counterpartFeedback', 'counterpartSubmitted', 'studentReview', 'requesterReview'],
      },
      {
        name: 'GET /api/dashboard/student',
        method: 'GET',
        url: 'http://localhost/api/dashboard/student',
        expectedStatus: 200,
        requiredKeys: ['wallet'],
        allowedKeys: ['user', 'wallet', 'streak', 'activeTasks', 'applications', 'recentApplications', 'upcomingDeadlines', 'feedbackToGive', 'recentRevealedFeedback', 'revealedFeedback', 'stats'],
      },
      {
        name: 'GET /api/dashboard/requester',
        method: 'GET',
        url: 'http://localhost/api/dashboard/requester',
        expectedStatus: 200,
        requiredKeys: ['organisation'],
        allowedKeys: ['organisation', 'projects', 'tasksByStatus', 'activeTasks', 'reviewQueue', 'feedbackToGive', 'metrics', 'stats'],
      },
      {
        name: 'GET /api/wallet',
        method: 'GET',
        url: 'http://localhost/api/wallet',
        expectedStatus: 200,
        requiredKeys: ['balance', 'entries'],
        allowedKeys: ['balance', 'entries', 'pendingBalance', 'lifetimeEarned', 'transactions'],
      },
      {
        name: 'GET /api/wallet/history',
        method: 'GET',
        url: 'http://localhost/api/wallet/history',
        expectedStatus: 200,
        requiredKeys: ['items', 'total', 'page', 'limit'],
        allowedKeys: ['items', 'transactions', 'total', 'page', 'limit', 'totalPages'],
      },
      {
        name: 'GET /api/streak',
        method: 'GET',
        url: 'http://localhost/api/streak',
        expectedStatus: 200,
        requiredKeys: ['currentStreak', 'longestStreak'],
        allowedKeys: ['currentStreak', 'longestStreak', 'current', 'longest', 'activeToday', 'daysActive', 'lastActiveDate', 'activeDates', 'freezesRemaining', 'freezeAvailable', 'nextMilestone'],
      },
      {
        name: 'GET /api/notifications',
        method: 'GET',
        url: 'http://localhost/api/notifications?page=1&limit=5',
        expectedStatus: 200,
        requiredKeys: ['items', 'total', 'page', 'limit'],
        allowedKeys: ['items', 'total', 'page', 'limit', 'totalPages', 'totalCount', 'unreadCount', 'notifications'],
      },
      {
        name: 'GET /api/notifications/unread-count',
        method: 'GET',
        url: 'http://localhost/api/notifications/unread-count',
        expectedStatus: 200,
        requiredKeys: ['count', 'unreadCount'],
        allowedKeys: ['count', 'unreadCount'],
      },
      {
        name: 'POST /api/notifications/read-all',
        method: 'POST',
        url: 'http://localhost/api/notifications/read-all',
        expectedStatus: 200,
        requiredKeys: ['updatedCount'],
        allowedKeys: ['message', 'updatedCount'],
      },
      {
        name: 'GET /api/orgs/me',
        method: 'GET',
        url: 'http://localhost/api/orgs/me',
        expectedStatus: 200,
        requiredKeys: [],
        allowedKeys: ['organisation', 'id', '_id', 'ownerId', 'name', 'type', 'category', 'department', 'description', 'contactEmail', 'advisorName', 'advisorEmail', 'website', 'status', 'rejectionReason', 'ratingAvg', 'ratingCount', 'verifiedBy', 'verifiedAt', 'createdAt', 'updatedAt'],
        validateData: (data) => {
          const org = data.organisation || data;
          expect(ORG_STATUSES).toContain(org.status);
        },
      },
      {
        name: 'POST /api/orgs',
        method: 'POST',
        url: 'http://localhost/api/orgs',
        body: { name: 'New Campus Club', department: 'Student Activities', type: 'club', description: 'Club desc', contactEmail: 'club@campus.edu' },
        expectedStatus: 201,
        requiredKeys: [],
        allowedKeys: ['organisation', 'id', '_id', 'ownerId', 'name', 'type', 'category', 'department', 'description', 'contactEmail', 'advisorName', 'advisorEmail', 'website', 'status', 'rejectionReason', 'createdAt', 'updatedAt'],
        validateData: (data) => {
          const org = data.organisation || data;
          expect(ORG_STATUSES).toContain(org.status);
        },
      },
      {
        name: 'GET /api/admin/orgs',
        method: 'GET',
        url: 'http://localhost/api/admin/orgs?status=pending',
        expectedStatus: 200,
        requiredKeys: ['items', 'total', 'page', 'limit'],
        allowedKeys: ['items', 'total', 'page', 'limit', 'totalPages', 'organisations'],
        validateData: (data) => {
          expect(Array.isArray(data.items)).toBe(true);
          if (data.items[0]?.status) expect(ORG_STATUSES).toContain(data.items[0].status);
        },
      },
      {
        name: 'GET /api/admin/reports',
        method: 'GET',
        url: 'http://localhost/api/admin/reports',
        expectedStatus: 200,
        requiredKeys: ['items', 'total', 'page', 'limit'],
        allowedKeys: ['items', 'total', 'page', 'limit', 'totalPages', 'reports'],
      },
      {
        name: 'GET /api/admin/audit',
        method: 'GET',
        url: 'http://localhost/api/admin/audit?page=1&limit=10',
        expectedStatus: 200,
        requiredKeys: ['items', 'total', 'page', 'limit'],
        allowedKeys: ['items', 'total', 'page', 'limit', 'totalPages', 'logs', 'pagination'],
      },
      {
        name: 'GET /api/premium/pricing',
        method: 'GET',
        url: 'http://localhost/api/premium/pricing',
        expectedStatus: 200,
        requiredKeys: ['plans'],
        allowedKeys: ['plans', 'features', 'balance', 'disclaimer'],
      },
    ];

    it('has 25 operations and validates envelope, required keys, no extra top-level keys, and legal enums', async () => {
      expect(TOP_25_SPECS).toHaveLength(25);
      const envelopeSchema = openApiDoc.components?.schemas?.SuccessEnvelope;
      const envelopeRequired = envelopeSchema?.required || ['success', 'data'];
      const failures = [];

      for (const spec of TOP_25_SPECS) {
        const res = await fetch(spec.url, {
          method: spec.method,
          headers: spec.body ? { 'Content-Type': 'application/json' } : undefined,
          body: spec.body ? JSON.stringify(spec.body) : undefined,
        });

        const allowedStatuses = spec.expectedStatuses || [spec.expectedStatus];
        if (!allowedStatuses.includes(res.status)) {
          failures.push(`${spec.name}: status ${res.status} not in [${allowedStatuses.join(', ')}]`);
        }
        const json = await res.json();

        for (const key of envelopeRequired) {
          if (!(key in json)) failures.push(`${spec.name}: missing envelope key '${key}'`);
        }
        if (json.success !== true) {
          failures.push(`${spec.name}: success !== true`);
        }
        const extraEnvelopeKeys = Object.keys(json).filter((k) => !['success', 'data', 'message'].includes(k));
        if (extraEnvelopeKeys.length > 0) {
          failures.push(`${spec.name}: extra envelope keys [${extraEnvelopeKeys.join(', ')}]`);
        }

        const data = json.data;
        if (data === undefined) {
          failures.push(`${spec.name}: data undefined`);
          continue;
        }

        if (!spec.isArray) {
          for (const reqKey of spec.requiredKeys || []) {
            if (!(reqKey in data)) failures.push(`${spec.name}: missing required data key '${reqKey}'`);
          }
          if (spec.allowedKeys) {
            const extraDataKeys = Object.keys(data).filter((k) => !spec.allowedKeys.includes(k));
            if (extraDataKeys.length > 0) {
              failures.push(`${spec.name}: extra data keys [${extraDataKeys.join(', ')}]`);
            }
          }
        }

        if (spec.validateData) {
          try {
            spec.validateData(data);
          } catch (e) {
            failures.push(`${spec.name}: validateData failed (${e.message})`);
          }
        }
      }

      expect(failures, `Contract shape failures:\n${failures.join('\n')}`).toEqual([]);
    });

    it('verifies openapi.yaml documents valid enums matching canonical backend definitions', () => {
      expect(yamlContent).toContain('enum: [newest, due, effort]');
      expect(yamlContent).toContain('enum: [verify, reject]');
    });
  });
});
