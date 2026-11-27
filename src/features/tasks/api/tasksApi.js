import { apiClient } from '../../../lib/api/client.js';

const SDG_NAMES = {
  1: 'No Poverty',
  2: 'Zero Hunger',
  3: 'Good Health & Well-being',
  4: 'Quality Education',
  5: 'Gender Equality',
  6: 'Clean Water & Sanitation',
  7: 'Affordable & Clean Energy',
  8: 'Decent Work & Economic Growth',
  9: 'Industry, Innovation & Infrastructure',
  10: 'Reduced Inequalities',
  11: 'Sustainable Cities & Communities',
  12: 'Responsible Consumption',
  13: 'Climate Action',
  14: 'Life Below Water',
  15: 'Life on Land',
  16: 'Peace, Justice & Strong Institutions',
  17: 'Partnerships for the Goals',
};

/**
 * Normalizes a contract or legacy task/project object into a consistent shape
 * supporting both contract keys and legacy UI readers.
 *
 * Contract keys: id, title, summary, effortHours, dueDate, compensation,
 * amountInr, isGreen, sdgTags, organisation, publishedAt, status, teamSize,
 * revisionLimit, visibleToAllAt, earlyAccess, scopeCard.
 */
export function normalizeTask(task) {
  if (!task) return null;

  const scope = task.scopeCard || {};
  const id = task.id || task._id;
  const title = task.title || scope.title || '';
  const summary = task.summary || task.description || scope.summary || scope.description || '';
  const effortHours = task.effortHours ?? task.estimatedHours ?? scope.effortHours ?? null;
  const dueDate = task.dueDate || scope.dueDate || null;
  const rawComp = task.compensation || scope.compensation || 'volunteer';
  const isPaid = String(rawComp).toLowerCase() === 'paid';
  const compensation = isPaid ? 'Paid' : 'Volunteer';
  const amountInr = task.amountInr ?? scope.amountInr ?? null;
  const isGreen = Boolean(task.isGreen ?? task.isGreenTask ?? scope.isGreen);

  // SDG normalization
  const sdgTags = Array.isArray(task.sdgTags)
    ? task.sdgTags
    : Array.isArray(scope.sdgTags)
    ? scope.sdgTags
    : task.sdg?.number
    ? [task.sdg.number]
    : typeof task.sdg === 'number'
    ? [task.sdg]
    : [];

  const primarySdgNum = sdgTags[0] || (typeof task.sdg === 'number' ? task.sdg : task.sdg?.number);
  const sdg = task.sdg && typeof task.sdg === 'object' && task.sdg.name
    ? task.sdg
    : primarySdgNum
    ? {
        number: primarySdgNum,
        name: SDG_NAMES[primarySdgNum] || `Goal ${primarySdgNum}`,
        label: `SDG ${primarySdgNum}: ${SDG_NAMES[primarySdgNum] || `Goal ${primarySdgNum}`}`,
      }
    : null;

  // Organisation normalization
  const orgObj = task.organisation || task.org || null;
  const orgName = orgObj?.name || task.organization || task.requester?.organization || task.requester?.name || 'Verified Organisation';
  const isVerified = orgObj?.verified ?? task.requester?.isVerified ?? true;
  const organisation = orgObj || { name: orgName, verified: isVerified };

  // Deliverable and criteria
  const deliverable = task.deliverable || scope.deliverable || '';
  const rawCriteria = task.criteria || task.acceptanceCriteria || scope.acceptanceCriteria || [];
  const criteria = Array.isArray(rawCriteria)
    ? rawCriteria.map((c, i) => (typeof c === 'string' ? { id: `crit-${i + 1}`, text: c } : c))
    : [];

  // Skills
  const skills = Array.isArray(task.skills)
    ? task.skills
    : Array.isArray(scope.skills)
    ? scope.skills
    : [];

  // Match info
  const matchTotal = task.total ?? task.match?.total ?? null;
  const matchReason = task.reason ?? task.match?.reason ?? null;

  // Early access
  const earlyAccess = Boolean(task.earlyAccess);
  const visibleToAllAt = task.visibleToAllAt || null;
  const earlyAccessUntil = visibleToAllAt || task.earlyAccessUntil || null;

  return {
    ...task,
    id,
    title,
    summary,
    description: summary, // legacy alias
    effortHours,
    estimatedHours: effortHours, // legacy alias
    effort: effortHours ? `${effortHours} hours` : (task.effort || 'Flexible'),
    dueDate,
    compensation,
    amountInr,
    paidAmount: amountInr ? `₹${amountInr}` : (task.paidAmount || (isPaid ? '₹2,500' : null)),
    isGreen,
    isGreenTask: isGreen, // legacy alias
    sdgTags,
    sdg,
    organisation,
    organization: orgName, // legacy alias
    requester: task.requester || {
      name: orgName,
      organization: orgName,
      isVerified,
    },
    deliverable,
    criteria,
    acceptanceCriteria: criteria,
    skills,
    publishedAt: task.publishedAt || task.createdAt,
    status: task.status || 'Published',
    teamSize: task.teamSize ?? scope.teamSize ?? 1,
    revisionLimit: task.revisionLimit ?? scope.revisionLimit ?? 2,
    visibleToAllAt,
    earlyAccess,
    earlyAccessUntil,
    total: matchTotal,
    reason: matchReason,
    match: matchTotal !== null ? { total: matchTotal, reason: matchReason } : task.match,
    scopeCard: task.scopeCard,
  };
}

export const tasksApi = {
  normalizeTask,

  async getTasks(params = {}) {
    const query = params instanceof URLSearchParams ? params.toString() : new URLSearchParams(params).toString();
    const url = query ? `/api/projects?${query}` : '/api/projects';
    const res = await apiClient.get(url);
    const data = res?.data ?? res;

    const rawItems = data?.items || data?.projects || [];
    const items = rawItems.map(normalizeTask);
    const total = data?.total ?? items.length;
    const page = data?.page ?? 1;
    const limit = data?.limit ?? (items.length || 20);
    const totalPages = data?.totalPages ?? Math.max(1, Math.ceil(total / limit));

    return {
      items,
      projects: items, // legacy alias
      total,
      page,
      limit,
      totalPages,
    };
  },

  async getTask(id) {
    const res = await apiClient.get(`/api/projects/${encodeURIComponent(id)}`);
    const data = res?.data ?? res;
    return normalizeTask(data);
  },

  async getMatches() {
    const res = await apiClient.get('/api/projects/matches');
    const data = res?.data ?? res;
    const rawList = Array.isArray(data) ? data : (data?.matches || data?.items || []);
    const matches = rawList.map(normalizeTask);
    return {
      matches,
      items: matches,
    };
  },

  async withdrawApplication(applicationId) {
    const res = await apiClient.delete(`/api/applications/${encodeURIComponent(applicationId)}`);
    return res?.data ?? res;
  },

  async boostApplication(applicationId) {
    const res = await apiClient.post(`/api/applications/${encodeURIComponent(applicationId)}/boost`);
    return res?.data ?? res;
  },

  async getProjectMatch(projectId) {
    const res = await apiClient.get(`/api/projects/${encodeURIComponent(projectId)}/match`);
    return res?.data ?? res;
  },

  async getProjectMatchFull(projectId) {
    const res = await apiClient.get(`/api/projects/${encodeURIComponent(projectId)}/match/full`);
    return res?.data ?? res;
  },

  async confirmTeamApplication(applicationId, payload = {}) {
    const res = await apiClient.post(`/api/applications/${encodeURIComponent(applicationId)}/confirm`, payload);
    return res?.data ?? res;
  },
};

export default tasksApi;
