import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2, // 2 minutes
      gcTime: 1000 * 60 * 10, // 10 minutes
      retry: (failureCount, error) => {
        // Do not retry 4xx errors
        if (error?.status >= 400 && error?.status < 500) {
          return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});

export const queryKeys = {
  auth: {
    me: ['auth', 'me'],
    csrf: ['auth', 'csrf'],
  },
  projects: {
    all: ['projects'],
    list: (filters) => ['projects', 'list', filters],
    detail: (id) => ['projects', 'detail', id],
    matches: ['projects', 'matches'],
  },
  proposals: {
    all: ['proposals'],
    list: (filters) => ['proposals', 'list', filters],
    detail: (id) => ['proposals', 'detail', id],
  },
  reviews: {
    detail: (id) => ['reviews', 'detail', id],
  },
  wallet: {
    root: ['wallet'],
    history: ['wallet', 'history'],
    pricing: ['wallet', 'pricing'],
  },
  dashboard: {
    student: ['dashboard', 'student'],
  },
  disputes: {
    all: ['disputes'],
    detail: (id) => ['disputes', 'detail', id],
  },
  notifications: {
    all: ['notifications'],
    list: (params) => ['notifications', 'list', params],
    unreadCount: ['notifications', 'unread-count'],
  },
  streak: {
    root: ['streak'],
    calendar: (month) => ['streak', 'calendar', month],
  },
  passport: {
    detail: (id) => ['passport', id],
  },
  skills: {
    all: ['skills'],
  },
  students: {
    me: ['students', 'me'],
    detail: (id) => ['students', 'detail', id],
  },
  work: {
    project: (id) => ['work', 'project', id],
  },
  stakes: {
    me: ['stakes', 'me'],
  },
  privacy: {
    retention: ['privacy', 'retention'],
    disclosures: ['privacy', 'disclosures'],
  },
  admin: {
    organisations: (status) => ['admin', 'organisations', { status }],
    reports: (status) => ['admin', 'reports', { status }],
    auditLog: (page, limit) => ['admin', 'audit-log', { page, limit }],
    stats: ['admin', 'stats'],
    llmUsage: ['admin', 'llm-usage'],
    aiReport: (from, to, format) => ['admin', 'ai-report', { from, to, format }],
    integrity: ['admin', 'integrity'],
  },
  system: {
    health: ['system', 'health'],
    readiness: ['system', 'health', 'ready'],
  },
  premium: {
    pricing: ['premium', 'pricing'],
    status: ['premium', 'status'],
    profileViews: ['premium', 'profile-views'],
    analytics: ['premium', 'analytics'],
    roadmap: (roleId) => ['premium', 'roadmap', roleId || 'default'],
    savedSearches: ['premium', 'saved-searches'],
  },
  ai: {
    chatSession: (sessionId) => ['ai', 'chat', sessionId],
  },
};
