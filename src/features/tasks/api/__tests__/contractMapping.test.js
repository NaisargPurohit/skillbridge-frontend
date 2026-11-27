import { describe, it, expect, vi, beforeEach } from 'vitest';
import { tasksApi, normalizeTask } from '../tasksApi.js';
import { normalizePlan } from '../../../premium/hooks/usePremiumPricing.js';
import { apiClient } from '../../../../lib/api/client.js';

vi.mock('../../../../lib/api/client.js', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}));

describe('Contract Response Keys Normalization (Live Wiring)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('tasksApi.getTasks extracts items and normalizes fields when projects key is absent', async () => {
    const contractResponse = {
      success: true,
      data: {
        items: [
          {
            id: '6724c3a1e2f89c0012345678',
            title: 'Solar Telemetry Web App',
            summary: 'Develop responsive telemetry charts in React for campus solar energy.',
            skills: [
              { name: 'react', level: 4, weight: 3 },
              { name: 'typescript', level: 3, weight: 2 },
            ],
            effortHours: 20,
            dueDate: '2026-11-12T12:00:00.000Z',
            compensation: 'paid',
            amountInr: 3500,
            isGreen: true,
            sdgTags: [7, 13],
            organisation: {
              name: 'Green Energy Research Lab',
              verified: true,
            },
            publishedAt: '2026-11-02T16:15:00.000Z',
          },
        ],
        page: 1,
        limit: 20,
        total: 1,
      },
    };

    apiClient.get.mockResolvedValueOnce(contractResponse);

    const result = await tasksApi.getTasks();

    expect(result.items).toHaveLength(1);
    expect(result.projects).toHaveLength(1); // backwards compat alias
    expect(result.total).toBe(1);

    const task = result.items[0];
    expect(task.description).toBe('Develop responsive telemetry charts in React for campus solar energy.');
    expect(task.estimatedHours).toBe(20);
    expect(task.effort).toBe('20 hours');
    expect(task.compensation).toBe('Paid');
    expect(task.paidAmount).toBe('₹3500');
    expect(task.isGreen).toBe(true);
    expect(task.isGreenTask).toBe(true);
    expect(task.sdg?.number).toBe(7);
    expect(task.sdg?.name).toBe('Affordable & Clean Energy');
    expect(task.organization).toBe('Green Energy Research Lab');
    expect(task.requester?.isVerified).toBe(true);
  });

  it('normalizeTask handles contract scopeCard structure on detail view', () => {
    const contractDetail = {
      id: 'proj_detail_1',
      status: 'Published',
      scopeCard: {
        title: 'Tree Census Data Cleansing',
        summary: 'Clean spreadsheet coordinates for 400 campus trees.',
        deliverable: 'GeoJSON file with verified tree species.',
        acceptanceCriteria: ['Valid GeoJSON format', 'No null coordinates'],
        skills: [{ name: 'python', level: 2 }],
        effortHours: 8,
        dueDate: '2026-11-30T00:00:00.000Z',
        compensation: 'volunteer',
        amountInr: null,
        isGreen: true,
        sdgTags: [15],
      },
      publishedAt: '2026-11-05T10:00:00.000Z',
    };

    const task = normalizeTask(contractDetail);
    expect(task.title).toBe('Tree Census Data Cleansing');
    expect(task.summary).toBe('Clean spreadsheet coordinates for 400 campus trees.');
    expect(task.description).toBe('Clean spreadsheet coordinates for 400 campus trees.');
    expect(task.deliverable).toBe('GeoJSON file with verified tree species.');
    expect(task.criteria).toHaveLength(2);
    expect(task.criteria[0]).toEqual({ id: 'crit-1', text: 'Valid GeoJSON format' });
    expect(task.effortHours).toBe(8);
    expect(task.effort).toBe('8 hours');
    expect(task.compensation).toBe('Volunteer');
    expect(task.sdg?.number).toBe(15);
    expect(task.sdg?.name).toBe('Life on Land');
  });

  it('tasksApi.getMatches parses array of preview items from contract', async () => {
    const contractMatches = {
      success: true,
      data: [
        {
          id: 'proj_m1',
          total: 88,
          reason: 'Matched react (level 3/2)',
          title: 'Fullstack Portal',
          summary: 'Community micro-work frontend',
          skills: [{ name: 'react', level: 2 }],
          effortHours: 10,
          dueDate: '2026-11-25T12:00:00.000Z',
          compensation: 'volunteer',
          isGreen: false,
          sdgTags: [4],
        },
      ],
    };

    apiClient.get.mockResolvedValueOnce(contractMatches);

    const res = await tasksApi.getMatches();
    expect(res.matches).toHaveLength(1);
    expect(res.matches[0].match.total).toBe(88);
    expect(res.matches[0].match.reason).toBe('Matched react (level 3/2)');
    expect(res.matches[0].sdg.number).toBe(4);
    expect(res.matches[0].sdg.name).toBe('Quality Education');
  });

  it('normalizePlan maps contract { plan, days, coins, description } to UI pass model', () => {
    const contractPlan7d = {
      plan: '7d',
      days: 7,
      coins: 60,
      description: '7-day premium access',
    };

    const plan = normalizePlan(contractPlan7d);
    expect(plan.id).toBe('7_days');
    expect(plan.plan).toBe('7d');
    expect(plan.days).toBe(7);
    expect(plan.coins).toBe(60);
    expect(plan.cost).toBe(60);
    expect(plan.name).toBe('7-Day Sprint Pass');
    expect(plan.badge).toBe('Popular');

    const contractPlan30d = {
      plan: '30d',
      days: 30,
      coins: 150,
      description: '30-day premium access',
    };

    const plan30 = normalizePlan(contractPlan30d);
    expect(plan30.id).toBe('30_days');
    expect(plan30.plan).toBe('30d');
    expect(plan30.days).toBe(30);
    expect(plan30.coins).toBe(150);
    expect(plan30.cost).toBe(150);
    expect(plan30.badge).toBe('Best Value');
  });
});
