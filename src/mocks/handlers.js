/**
 * Mock Service Worker (MSW) Handlers
 *
 * Implements realistic mock responses for:
 * - /api/auth/* (login, register, logout)
 * - /api/me
 * - /api/projects & /api/projects/:id
 * - /api/wallet
 * - /api/notifications
 * - /api/streak
 */

import { http, HttpResponse } from 'msw';

export const MOCK_STUDENT = {
  id: 'usr_std_01',
  name: 'Maya Lin',
  email: 'student@skillbridge.edu',
  role: 'student',
  isPremium: false,
  coins: 120,
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
  bio: 'Third-year Environmental Science student interested in data visualisation and campus sustainability.',
  streak: 5,
  completedTasksCount: 8,
  university: 'State University',
  passportId: 'pass_maya_01',
};

export const MOCK_REQUESTER = {
  id: 'usr_req_01',
  name: 'Marcus Green',
  email: 'requester@skillbridge.edu',
  role: 'requester',
  avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  organization: 'University Green Initiative',
  department: 'Sustainability Office',
};

export const MOCK_ADMIN = {
  id: 'usr_adm_01',
  name: 'Admin Sarah',
  email: 'admin@skillbridge.edu',
  role: 'admin',
  avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
};

export const MOCK_PROJECTS = [
  {
    id: 'proj_01',
    title: 'Audit Campus Food Waste Data',
    description:
      'Compile daily cafeteria compost metrics from spreadsheet logs into a clean weekly summary sheet.',
    deliverables: [
      'Cleaned spreadsheet (.csv or Google Sheet link)',
      'Brief 1-paragraph summary of discrepancies found',
    ],
    requirements: [
      'Basic familiarity with Google Sheets or Excel',
      'Attention to date format details',
    ],
    rewardCoins: 20,
    isGreenTask: true,
    category: 'Data & Research',
    estimatedHours: 3,
    status: 'open',
    requester: {
      id: 'req_01',
      name: 'Campus Sustainability Office',
      organization: 'University Green Initiative',
      avatarUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=150',
    },
    tags: ['Excel', 'Sustainability', 'Data Entry'],
    matchScore: 94,
    createdAt: '2026-10-24T10:00:00Z',
  },
  {
    id: 'proj_02',
    title: 'Design Flyer for Mental Health Peer Support',
    description:
      'Create an accessible A4 digital and printable poster announcing weekly peer check-in circles.',
    deliverables: [
      'High-resolution PDF export with accessible contrast',
      'Editable Canva or Figma link',
    ],
    requirements: [
      'Experience with basic layout tools',
      'Adherence to campus visual guidelines',
    ],
    rewardCoins: 20,
    isGreenTask: false,
    category: 'Design & Media',
    estimatedHours: 2,
    status: 'open',
    requester: {
      id: 'req_02',
      name: 'Student Wellbeing Center',
      organization: 'Dean of Students Office',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    },
    tags: ['Canva', 'Graphic Design', 'Mental Health'],
    matchScore: 88,
    createdAt: '2026-10-25T14:30:00Z',
  },
  {
    id: 'proj_03',
    title: 'Transcribe Biology Lab Oral History Interviews',
    description:
      'Review and clean automated transcripts of 3 short interviews with retiring botany professors.',
    deliverables: ['Accurately timestamped Word or Markdown document'],
    requirements: ['Accurate spelling of scientific terminology', 'Prompt turnaround'],
    rewardCoins: 20,
    isGreenTask: false,
    category: 'Writing & Translation',
    estimatedHours: 4,
    status: 'open',
    requester: {
      id: 'req_03',
      name: 'Department of Biological Sciences',
      organization: 'Faculty of Science',
      avatarUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=150',
    },
    tags: ['Transcription', 'Biology', 'Editing'],
    matchScore: 78,
    createdAt: '2026-10-26T09:15:00Z',
  },
];

export const MOCK_NOTIFICATIONS = [
  {
    id: 'notif_01',
    title: 'Task Assigned',
    message: "Your submission for 'Audit Campus Food Waste Data' was approved! +20 SkillCoins.",
    type: 'reward',
    read: false,
    createdAt: '2026-10-27T08:00:00Z',
  },
  {
    id: 'notif_02',
    title: 'Streak Milestone!',
    message: 'You reached a 5-day streak! Keep up the momentum to earn bonus badges.',
    type: 'info',
    read: true,
    createdAt: '2026-10-26T19:00:00Z',
  },
];

export const MOCK_STREAK = {
  currentStreak: 5,
  longestStreak: 14,
  lastActiveDate: '2026-10-27',
  daysActive: 18,
  freezesRemaining: 1,
};

export const MOCK_TRANSACTIONS = [
  {
    id: 'tx_01',
    type: 'earned',
    amount: 20,
    description: 'Completed: Audit Campus Food Waste Data',
    date: '2026-10-22T16:00:00Z',
    relatedTaskId: 'proj_01',
  },
  {
    id: 'tx_02',
    type: 'bonus',
    amount: 100,
    description: 'Welcome bonus for completing student onboarding',
    date: '2026-10-15T09:00:00Z',
  },
  {
    id: 'tx_03',
    type: 'spent',
    amount: -30,
    description: 'Paid-task stake: Transcribe Biology Lab Oral History Interviews',
    date: '2026-10-20T12:30:00Z',
  },
];

// Current mock session state
let currentMockUser = { ...MOCK_STUDENT };
let mockWalletBalance = null;

/**
 * Helper to update current mock user in tests or dev tools
 */
export function setMockUser(user) {
  currentMockUser = user ? { ...user } : null;
}

export function resetMockUser() {
  currentMockUser = { ...MOCK_STUDENT };
  mockWalletBalance = null;
}

export function setMockWalletBalance(balance) {
  mockWalletBalance = balance;
}

export function resetMockWallet() {
  mockWalletBalance = null;
}

export const handlers = [
  // POST /api/auth/login
  http.post('*/api/auth/login', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const email = body.email || '';
    if (!email || !body.password) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Please provide both email and password.',
            details: {
              email: !email ? ['Email is required'] : [],
              password: !body.password ? ['Password is required'] : [],
            },
          },
        },
        { status: 400 }
      );
    }

    // Invalid credentials check
    if (body.password === 'WrongPassword' || email === 'invalid@skillbridge.edu') {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid email or password. Please try again.',
          },
        },
        { status: 401 }
      );
    }

    // Role simulation by email
    let user;
    if (email.includes('requester')) {
      user = { ...MOCK_REQUESTER, email };
    } else if (email.includes('admin')) {
      user = { ...MOCK_ADMIN, email };
    } else {
      user = {
        ...MOCK_STUDENT,
        email,
        name: body.name || (email.split('@')[0] ? email.split('@')[0].replace('.', ' ') : 'Student'),
      };
    }

    currentMockUser = user;

    return HttpResponse.json({
      success: true,
      data: { user },
    });
  }),

  // POST /api/auth/register
  http.post('*/api/auth/register', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (!body.email || !body.password || !body.name) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Name, email, and password are required to create an account.',
            details: {
              name: !body.name ? ['Full name is required'] : [],
              email: !body.email ? ['Email is required'] : [],
              password: !body.password ? ['Password is required'] : [],
            },
          },
        },
        { status: 400 }
      );
    }

    // Existing email simulation for server validation error test
    if (body.email === 'existing@skillbridge.edu') {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'An account with this email address already exists.',
            details: {
              email: ['An account with this email address already exists.'],
            },
          },
        },
        { status: 400 }
      );
    }

    // Server-side college validation
    if (!body.college) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'College or institution is required.',
            details: {
              college: ['College or institution is required.'],
            },
          },
        },
        { status: 400 }
      );
    }

    const role = body.role || 'student';
    const base = role === 'requester' ? MOCK_REQUESTER : role === 'admin' ? MOCK_ADMIN : MOCK_STUDENT;

    const user = {
      ...base,
      id: `usr_${Date.now()}`,
      name: body.name,
      email: body.email,
      college: body.college,
      university: body.college,
      role,
      coins: 100, // 100 welcome coins as per Scene S2
    };

    currentMockUser = user;

    return HttpResponse.json(
      {
        success: true,
        data: { user },
      },
      { status: 201 }
    );
  }),

  // POST /api/auth/forgot-password
  http.post('*/api/auth/forgot-password', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (!body.email) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Email address is required.',
            details: {
              email: ['Email address is required.'],
            },
          },
        },
        { status: 400 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: {
        message: 'If an account exists for this email, a password reset link has been sent.',
      },
    });
  }),

  // POST /api/auth/reset-password
  http.post('*/api/auth/reset-password', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (!body.token || body.token === 'invalid-token') {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_TOKEN',
            message: 'The password reset link is invalid or has expired. Please request a new one.',
          },
        },
        { status: 400 }
      );
    }

    if (!body.password || body.password.length < 8) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Password must be at least 8 characters long.',
            details: {
              password: ['Password must be at least 8 characters long.'],
            },
          },
        },
        { status: 400 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: {
        message: 'Password has been reset successfully. You can now sign in.',
      },
    });
  }),

  // POST /api/auth/logout
  http.post('*/api/auth/logout', () => {
    currentMockUser = null;
    return HttpResponse.json({
      success: true,
      data: { message: 'Logged out successfully' },
    });
  }),

  // GET /api/me
  http.get('*/api/me', () => {
    if (!currentMockUser) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required. Please sign in.',
          },
        },
        { status: 401 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: currentMockUser,
    });
  }),

  // GET /api/projects
  http.get('*/api/projects', ({ request }) => {
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const greenOnly = url.searchParams.get('greenOnly') === 'true';

    let list = [...MOCK_PROJECTS];
    if (category) {
      list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    if (greenOnly) {
      list = list.filter((p) => p.isGreenTask);
    }

    return HttpResponse.json({
      success: true,
      data: {
        projects: list,
        total: list.length,
      },
    });
  }),

  // GET /api/projects/:id
  http.get('*/api/projects/:id', ({ params }) => {
    const project = MOCK_PROJECTS.find((p) => p.id === params.id);
    if (!project) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: `Task #${params.id} was not found.`,
          },
        },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: project,
    });
  }),

  // GET /api/wallet
  http.get('*/api/wallet', () => {
    const coins = mockWalletBalance !== null
      ? mockWalletBalance
      : (currentMockUser ? currentMockUser.coins : 120);
    return HttpResponse.json({
      success: true,
      data: {
        balance: coins,
        pendingBalance: 20,
        lifetimeEarned: coins + 120,
        transactions: MOCK_TRANSACTIONS,
      },
    });
  }),

  // GET /api/wallet/history
  http.get('*/api/wallet/history', () => {
    return HttpResponse.json({
      success: true,
      data: {
        transactions: MOCK_TRANSACTIONS,
      },
    });
  }),

  // GET /api/notifications
  http.get('*/api/notifications', () => {
    const unread = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;
    return HttpResponse.json({
      success: true,
      data: {
        notifications: MOCK_NOTIFICATIONS,
        unreadCount: unread,
      },
    });
  }),

  // GET /api/streak
  http.get('*/api/streak', () => {
    return HttpResponse.json({
      success: true,
      data: currentMockUser?.streak
        ? { ...MOCK_STREAK, currentStreak: currentMockUser.streak }
        : MOCK_STREAK,
    });
  }),
  // GET /api/privacy/retention (Prompt F27)
  http.get('*/api/privacy/retention', () => {
    return HttpResponse.json({
      success: true,
      data: {
        activeAccounts: 'Retained while account is active plus 365 days after last login',
        passportRecords: '5 years after graduation or last activity for verification',
        taskApplications: 'Deleted 30 days after task assignment concludes',
        auditLogs: '90 days for security review and anomaly detection',
        messages: '180 days after project signoff',
      },
    });
  }),
  // POST /api/ai/chat (Prompt F26)
  http.post('*/api/ai/chat', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      // empty
    }

    const { message = '', sessionId = 'sess_default' } = body;
    const lower = message.toLowerCase();

    // Simulated error triggers
    if (lower.includes('[trigger:ai_unavailable]') || lower.includes('sim_unavailable')) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'AI_UNAVAILABLE',
            message: 'AI assistant is temporarily unavailable. Please refer to our /faq or contact support.',
          },
        },
        { status: 503 }
      );
    }

    if (lower.includes('[trigger:ai_quota]') || lower.includes('sim_quota')) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'AI_QUOTA',
            message: 'AI generation quota exceeded. Please check our /faq for assistance.',
          },
        },
        { status: 429 }
      );
    }

    if (lower.includes('[trigger:rate_limited]') || lower.includes('sim_rate_limited')) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'RATE_LIMITED',
            message: 'You are sending messages too quickly. Please wait a moment.',
          },
        },
        { status: 429 }
      );
    }

    // FAQ source responses
    if (lower.includes('coin') || lower.includes('skillcoin')) {
      return HttpResponse.json({
        success: true,
        data: {
          reply: 'SkillCoins have no cash value and cannot be bought. You receive 100 coins on signup, +20 on an accepted task, and +5 for ratings of 4 or more. Visit /faq or /about for details.',
          source: 'faq',
          sessionId,
        },
      });
    }

    if (lower.includes('upload') || lower.includes('file')) {
      return HttpResponse.json({
        success: true,
        data: {
          reply: 'SkillBridge does not support direct file uploads. All deliverables must be submitted via external links such as Google Drive, GitHub, or Figma. See /about for our platform policies.',
          source: 'faq',
          sessionId,
        },
      });
    }

    if (lower.includes('review') || lower.includes('blind')) {
      return HttpResponse.json({
        success: true,
        data: {
          reply: 'Reviews on SkillBridge are two-way and blind. Feedback remains hidden until both parties submit or until 7 days pass, preventing retaliation. Check /terms for details.',
          source: 'faq',
          sessionId,
        },
      });
    }

    if (lower.includes('premium')) {
      return HttpResponse.json({
        success: true,
        data: {
          reply: 'Premium membership costs 60 coins for 7 days or 150 coins for 30 days. It is earned strictly through campus contributions, never bought with real money. Check /about for pricing.',
          source: 'faq',
          sessionId,
        },
      });
    }

    // Default assistant response
    return HttpResponse.json({
      success: true,
      data: {
        reply: `Here to help with SkillBridge campus micro-work! You asked: "${message}". Check our /faq or explore tasks on /tasks anytime.`,
        source: 'model',
        sessionId,
      },
    });
  }),

  // DELETE /api/ai/chat/:sessionId (Prompt F26)
  http.delete('*/api/ai/chat/:sessionId', ({ params }) => {
    const { sessionId } = params;
    return HttpResponse.json({
      success: true,
      data: {
        cleared: true,
        sessionId,
      },
    });
  }),
];
