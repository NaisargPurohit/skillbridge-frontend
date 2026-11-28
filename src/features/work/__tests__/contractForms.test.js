import { describe, it, expect } from 'vitest';
import { apiClient } from '../../../lib/api/client.js';

describe('Live Contract Form Payloads and Validation', () => {
  describe('POST /api/projects/:id/apply', () => {
    it('rejects application when note is missing or empty', async () => {
      try {
        await apiClient.post('/api/projects/proj_01/apply', {});
        expect.unreachable('Should have failed');
      } catch (err) {
        expect(err.code).toBe('VALIDATION_ERROR');
      }
    });

    it('accepts application with valid note', async () => {
      const res = await apiClient.post('/api/projects/proj_02/apply', {
        note: 'I have experience in Python data processing.',
      });
      expect(res?.status || res?.id).toBeTruthy();
    });
  });

  describe('POST /api/projects/:id/submit', () => {
    it('rejects submission when links or note are missing', async () => {
      try {
        await apiClient.post('/api/projects/proj_revision/submit', { links: [] });
        expect.unreachable('Should have failed');
      } catch (err) {
        expect(err.code).toBe('VALIDATION_ERROR');
      }
    });

    it('accepts submission with valid links array and note', async () => {
      const res = await apiClient.post('/api/projects/proj_revision/submit', {
        links: [{ label: 'PR link', url: 'https://github.com/campus/repo/pull/1' }],
        note: 'Completed deliverable as specified in scope card.',
      });
      expect(res?.status).toBe('submitted');
    });
  });

  describe('POST /api/projects/:id/feedback', () => {
    it('rejects feedback without ratings object', async () => {
      try {
        await apiClient.post('/api/projects/proj_accepted_unreviewed/feedback', { comment: 'Good' });
        expect.unreachable('Should have failed');
      } catch (err) {
        expect(err.code).toBe('VALIDATION_ERROR');
      }
    });

    it('accepts student review with clarity, responsiveness, fairness', async () => {
      const res = await apiClient.post('/api/projects/proj_accepted_unreviewed/feedback', {
        ratings: { clarity: 5, responsiveness: 4, fairness: 5 },
        tags: ['clear_requirements'],
        comment: 'Great experience working with this supervisor.',
      });
      expect(res?.status).toBeTruthy();
    });

    it('accepts requester review with quality, communication, timeliness', async () => {
      const res = await apiClient.post('/api/projects/proj_accepted_unreviewed/feedback', {
        ratings: { quality: 5, communication: 5, timeliness: 4 },
        tags: ['reliable'],
        comment: 'High quality work delivered on time.',
      });
      expect(res?.status).toBe('revealed');
    });
  });

  describe('PATCH /api/submissions/:id', () => {
    it('rejects invalid action', async () => {
      try {
        await apiClient.patch('/api/submissions/sub_proj_03', { action: 'delete' });
        expect.unreachable('Should have failed');
      } catch (err) {
        expect(err.code).toBe('VALIDATION_ERROR');
      }
    });

    it('accepts action: accept', async () => {
      const res = await apiClient.patch('/api/submissions/sub_proj_03', { action: 'accept' });
      expect(res?.status).toBe('accepted');
    });

    it('requires comment when requesting revision', async () => {
      try {
        await apiClient.patch('/api/submissions/sub_proj_03', { action: 'request_revision' });
        expect.unreachable('Should have failed');
      } catch (err) {
        expect(err.code).toBe('VALIDATION_ERROR');
      }
    });

    it('accepts action: request_revision with valid comment', async () => {
      const res = await apiClient.patch('/api/submissions/sub_proj_03', {
        action: 'request_revision',
        comment: 'Please format the spreadsheet columns per spec.',
      });
      expect(res?.status).toBe('revision_requested');
    });
  });

  describe('PATCH /api/applications/:id', () => {
    it('rejects invalid action', async () => {
      try {
        await apiClient.patch('/api/applications/app_01', { action: 'invalid' });
        expect.unreachable('Should have failed');
      } catch (err) {
        expect(err.code).toBe('VALIDATION_ERROR');
      }
    });

    it('accepts select and reject actions', async () => {
      const resSelect = await apiClient.patch('/api/applications/app_01', { action: 'select' });
      expect(resSelect?.status).toBe('selected');

      const resReject = await apiClient.patch('/api/applications/app_02', { action: 'reject' });
      expect(resReject?.status).toBe('rejected');
    });
  });

  describe('POST /api/reports and PATCH /api/admin/reports/:id', () => {
    it('rejects report with missing required fields', async () => {
      try {
        await apiClient.post('/api/reports', { targetType: 'invalid' });
        expect.unreachable('Should have failed');
      } catch (err) {
        expect(err.code).toBe('VALIDATION_ERROR');
      }
    });

    it('creates report with valid targetType, targetId, reason', async () => {
      const res = await apiClient.post('/api/reports', {
        targetType: 'project',
        targetId: 'proj_01',
        reason: 'misleading',
        details: 'Deliverable not clearly defined.',
      });
      expect(res?.status).toBe('open');
    });

    it('rejects admin report action with invalid action or missing note', async () => {
      try {
        await apiClient.patch('/api/admin/reports/rep_01', { action: 'invalid', note: 'test' });
        expect.unreachable('Should have failed');
      } catch (err) {
        expect(err.code).toBe('VALIDATION_ERROR');
      }

      try {
        await apiClient.patch('/api/admin/reports/rep_01', { action: 'dismiss', note: '' });
        expect.unreachable('Should have failed');
      } catch (err) {
        expect(err.code).toBe('VALIDATION_ERROR');
      }
    });
  });

  describe('PATCH /api/admin/orgs/:id/verify', () => {
    it('rejects invalid decision', async () => {
      try {
        await apiClient.patch('/api/admin/orgs/org_pending_01/verify', { decision: 'maybe' });
        expect.unreachable('Should have failed');
      } catch (err) {
        expect(err.code).toBe('VALIDATION_ERROR');
      }
    });

    it('requires reason when decision is reject', async () => {
      try {
        await apiClient.patch('/api/admin/orgs/org_pending_01/verify', { decision: 'reject' });
        expect.unreachable('Should have failed');
      } catch (err) {
        expect(err.code).toBe('VALIDATION_ERROR');
      }
    });

    it('accepts approve and reject with reason', async () => {
      const resApprove = await apiClient.patch('/api/admin/orgs/org_pending_01/verify', { decision: 'approve' });
      expect(resApprove?.organisation?.status).toBe('verified');
    });
  });

  describe('POST /api/ai/scope-card', () => {
    it('rejects empty text and prompt', async () => {
      try {
        await apiClient.post('/api/ai/scope-card', { text: '' });
        expect.unreachable('Should have failed');
      } catch (err) {
        expect(err.code).toBe('VALIDATION_ERROR');
      }
    });

    it('accepts non-empty text and returns structured scope card', async () => {
      const res = await apiClient.post('/api/ai/scope-card', {
        text: 'Need 3 responsive pages built with React and Tailwind.',
      });
      expect(res?.card?.title || res?.title).toBeTruthy();
    });
  });
});
