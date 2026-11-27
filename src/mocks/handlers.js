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
import { ECONOMY, PRICING_COPY } from '../config/economy.js';

export const CONTROLLED_SKILLS = [
  'Excel',
  'Figma',
  'Graphic Design',
  'Data Visualization',
  'Data Entry',
  'Writing',
  'Editing',
  'Transcription',
  'Research',
  'Python',
  'Public Speaking',
  'Social Media',
  'Translation',
  'Photography',
  'Project Management',
  'UX Design',
  'Content Strategy',
  'Illustration',
  'JavaScript',
  'Video Editing',
  'Community Outreach',
  'Event Planning',
  'Copywriting',
  'Market Research',
  'Audio Production',
];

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
  skills: [
    { skill: 'Excel', level: 3 },
    { skill: 'Data Visualization', level: 2 },
    { skill: 'Research', level: 3 },
  ],
  interests: 'Campus sustainability, climate metrics, open data, renewable energy',
  sdgInterests: [12, 13, 7],
  weeklyHours: 8,
  links: [
    'https://github.com/mayalin-env',
    'https://mayalin.portfolio.dev',
  ],
  hideFromSearch: false,
  passportPublic: true,
};

export const MOCK_HIDDEN_STUDENT = {
  id: 'usr_std_hidden',
  name: 'Alex Rivera',
  email: 'alex@skillbridge.edu',
  role: 'student',
  isPremium: false,
  coins: 60,
  avatarUrl: null,
  bio: 'Private student testing privacy mode.',
  streak: 2,
  completedTasksCount: 1,
  university: 'State University',
  passportId: 'pass_alex_02',
  skills: [{ skill: 'Python', level: 2 }],
  interests: 'Machine Learning',
  sdgInterests: [9],
  weeklyHours: 5,
  links: ['https://github.com/alexrivera'],
  hideFromSearch: true,
  passportPublic: false,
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
  role: 'moderator',
  avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
};

export const MOCK_PROJECTS = [
  {
    id: 'proj_01',
    title: 'Audit Campus Food Waste Data',
    description:
      'Compile daily cafeteria compost metrics from spreadsheet logs into a clean weekly summary sheet.',
    deliverable:
      'Cleaned spreadsheet (.csv or Google Sheet link) + brief 1-paragraph summary of discrepancies found.',
    deliverables: [
      'Cleaned spreadsheet (.csv or Google Sheet link)',
      'Brief 1-paragraph summary of discrepancies found',
    ],
    criteria: [
      { id: 'crit-1', text: 'Daily cafeteria logs compiled into weekly summary' },
      { id: 'crit-2', text: 'Date formats standardized to ISO 8601' },
      { id: 'crit-3', text: 'Summary notes discrepancies over 10%' },
    ],
    requirements: [
      'Basic familiarity with Google Sheets or Excel',
      'Attention to date format details',
    ],
    skills: [
      { name: 'Excel', level: 'Level 2' },
      { name: 'Data Entry', level: 'Level 1' },
    ],
    rewardCoins: 20,
    isGreenTask: true,
    isGreen: true,
    category: 'Data & Research',
    estimatedHours: 3,
    effort: '3 hours',
    dueDate: '2026-11-20',
    compensation: 'Volunteer',
    status: 'open',
    requester: {
      id: 'req_01',
      name: 'Campus Sustainability Office',
      organization: 'University Green Initiative',
      isVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=150',
    },
    sdg: {
      number: 12,
      name: 'Responsible Consumption',
      label: 'SDG 12: Responsible Consumption',
    },
    tags: ['Excel', 'Sustainability', 'Data Entry'],
    matchScore: 94,
    matchPercentage: 94,
    matchReason: 'Top match for your Data & Research skills and campus sustainability focus',
    earlyAccess: false,
    revisionLimit: 2,
    createdAt: '2026-10-30T12:00:00Z',
  },
  {
    id: 'proj_02',
    title: 'Design Flyer for Mental Health Peer Support',
    description:
      'Create an accessible A4 digital and printable poster announcing weekly peer check-in circles.',
    deliverable:
      'High-resolution PDF export with accessible contrast + editable Canva or Figma link.',
    deliverables: [
      'High-resolution PDF export with accessible contrast',
      'Editable Canva or Figma link',
    ],
    criteria: [
      { id: 'crit-1', text: 'Readable typography adhering to campus brand' },
      { id: 'crit-2', text: 'Includes QR code to peer circles sign-up' },
    ],
    requirements: [
      'Experience with basic layout tools',
      'Adherence to campus visual guidelines',
    ],
    skills: [
      { name: 'Figma', level: 'Level 2' },
      { name: 'Graphic Design', level: 'Level 3' },
    ],
    rewardCoins: 20,
    isGreenTask: false,
    isGreen: false,
    category: 'Design & Media',
    estimatedHours: 2,
    effort: '2 hours',
    dueDate: '2026-11-15',
    compensation: 'Volunteer',
    status: 'open',
    requester: {
      id: 'req_02',
      name: 'Student Wellbeing Center',
      organization: 'Dean of Students Office',
      isVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    },
    sdg: {
      number: 3,
      name: 'Good Health & Well-being',
      label: 'SDG 3: Good Health and Well-being',
    },
    tags: ['Canva', 'Graphic Design', 'Mental Health'],
    matchScore: 88,
    matchPercentage: 88,
    matchReason: 'Matches your design coursework and peer support background',
    earlyAccess: false,
    revisionLimit: 2,
    createdAt: '2026-10-30T11:00:00Z',
  },
  {
    id: 'proj_03',
    title: 'Transcribe Biology Lab Oral History Interviews',
    description:
      'Review and clean automated transcripts of 3 short interviews with retiring botany professors.',
    deliverable:
      'Accurately timestamped Word or Markdown document with identified speakers.',
    deliverables: ['Accurately timestamped Word or Markdown document'],
    criteria: [
      { id: 'crit-1', text: 'Timestamps every 2 minutes or speaker change' },
      { id: 'crit-2', text: 'Accurate spelling of scientific terminology' },
    ],
    requirements: ['Accurate spelling of scientific terminology', 'Prompt turnaround'],
    skills: [
      { name: 'Transcription', level: 'Level 1' },
      { name: 'Editing', level: 'Level 2' },
    ],
    rewardCoins: 20,
    isGreenTask: false,
    isGreen: false,
    category: 'Writing & Translation',
    estimatedHours: 4,
    effort: '4 hours',
    dueDate: '2026-11-25',
    compensation: 'Paid',
    paidAmount: '$60',
    status: 'open',
    requester: {
      id: 'req_03',
      name: 'Department of Biological Sciences',
      organization: 'Faculty of Science',
      isVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=150',
    },
    sdg: {
      number: 4,
      name: 'Quality Education',
      label: 'SDG 4: Quality Education',
    },
    tags: ['Transcription', 'Biology', 'Editing'],
    matchScore: 78,
    matchPercentage: 78,
    matchReason: 'Great fit for your academic writing and attention to detail',
    earlyAccess: true,
    earlyAccessUntil: '2026-11-04T12:00:00Z',
    revisionLimit: 1,
    createdAt: '2026-10-30T10:00:00Z',
  },
  {
    id: 'proj_04',
    title: 'Campus Solar Energy Output Dashboard Visuals',
    description:
      'Design clean vector chart templates showing daily and monthly solar array power output across campus roofs.',
    deliverable:
      'Set of 3 SVG chart components + design documentation detailing accessible color contrast.',
    deliverables: ['Interactive SVG chart mockups', 'Palette accessibility report'],
    criteria: [
      { id: 'crit-1', text: 'Three chart variations (daily, monthly, annual)' },
      { id: 'crit-2', text: 'Accessible color palette passing WCAG AA' },
    ],
    requirements: ['Experience with Figma or Illustrator', 'Understanding of basic chart types'],
    skills: [
      { name: 'Data Visualization', level: 'Level 3' },
      { name: 'Figma', level: 'Level 2' },
    ],
    rewardCoins: 20,
    isGreenTask: true,
    isGreen: true,
    category: 'Data & Research',
    estimatedHours: 6,
    effort: '6 hours',
    dueDate: '2026-12-01',
    compensation: 'Paid',
    paidAmount: '$90',
    status: 'open',
    requester: {
      id: 'req_04',
      name: 'Campus Facilities Office',
      organization: 'Green Energy Initiative',
      isVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    },
    sdg: {
      number: 7,
      name: 'Affordable & Clean Energy',
      label: 'SDG 7: Affordable and Clean Energy',
    },
    tags: ['Data Visualization', 'Figma', 'Solar'],
    matchScore: 92,
    matchPercentage: 92,
    matchReason: 'Aligns with your sustainability focus and visualization coursework',
    earlyAccess: true,
    earlyAccessUntil: '2026-11-05T18:00:00Z',
    revisionLimit: 2,
    createdAt: '2026-10-30T09:00:00Z',
  },
  {
    id: 'proj_05',
    title: 'Map Campus Bicycle Repair Stations',
    description:
      'Produce a clear, mobile-optimized vector map of student bicycle repair pumps and stands across east campus.',
    deliverable:
      'Vector map PDF + web-ready SVG highlighting all 8 campus repair stations.',
    deliverables: ['Printable vector PDF', 'Optimized SVG map asset'],
    criteria: [
      { id: 'crit-1', text: 'All 8 repair stations mapped with exact GPS coordinates' },
      { id: 'crit-2', text: 'High-contrast symbols readable on mobile screens' },
    ],
    requirements: ['Vector design skills', 'Campus geography familiarity'],
    skills: [
      { name: 'Illustrator', level: 'Level 2' },
      { name: 'Graphic Design', level: 'Level 2' },
    ],
    rewardCoins: 20,
    isGreenTask: true,
    isGreen: true,
    category: 'Design & Media',
    estimatedHours: 5,
    effort: '5 hours',
    dueDate: '2026-11-18',
    compensation: 'Volunteer',
    status: 'open',
    requester: {
      id: 'req_05',
      name: 'Active Commute Coalition',
      organization: 'Campus Mobility Office',
      isVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    },
    sdg: {
      number: 11,
      name: 'Sustainable Cities & Communities',
      label: 'SDG 11: Sustainable Cities',
    },
    tags: ['Illustrator', 'Graphic Design', 'Mobility'],
    matchScore: 85,
    matchPercentage: 85,
    matchReason: 'Matches your interest in sustainable transit and vector layout',
    earlyAccess: false,
    revisionLimit: 2,
    createdAt: '2026-10-30T08:00:00Z',
  },
  {
    id: 'proj_06',
    title: 'Draft Student Union Sustainability Policy Summary',
    description:
      'Synthesize 30-page student union climate action report into a friendly 2-page plain-language briefing for students.',
    deliverable:
      '2-page formatted Google Doc or Markdown document in plain, engaging language.',
    deliverables: ['2-page executive summary briefing'],
    criteria: [
      { id: 'crit-1', text: 'No bureaucratic jargon; plain language accessible to freshmen' },
      { id: 'crit-2', text: 'Includes clear student action checklist' },
    ],
    requirements: ['Clear writing skills', 'Ability to summarize complex text'],
    skills: [
      { name: 'Writing', level: 'Level 3' },
      { name: 'Editing', level: 'Level 2' },
    ],
    rewardCoins: 20,
    isGreenTask: true,
    isGreen: true,
    category: 'Writing & Translation',
    estimatedHours: 4,
    effort: '4 hours',
    dueDate: '2026-11-22',
    compensation: 'Volunteer',
    status: 'open',
    requester: {
      id: 'req_06',
      name: 'Student Government Association',
      organization: 'Student Union Senate',
      isVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    },
    sdg: {
      number: 13,
      name: 'Climate Action',
      label: 'SDG 13: Climate Action',
    },
    tags: ['Writing', 'Editing', 'Policy'],
    matchScore: 82,
    matchPercentage: 82,
    matchReason: 'Matches your plain-language writing and environmental policy interests',
    earlyAccess: false,
    revisionLimit: 1,
    createdAt: '2026-10-30T07:00:00Z',
  },
  {
    id: 'proj_assigned',
    title: 'Closed Task for Assignment Conflict Testing',
    description: 'This task has already been assigned to another student to test conflict handling.',
    deliverable: 'Completed research memo.',
    deliverables: ['Completed research memo'],
    criteria: [{ id: 'crit-1', text: 'Deliver research memo' }],
    requirements: ['Research skills'],
    skills: [{ name: 'Research', level: 'Level 1' }],
    rewardCoins: 20,
    isGreenTask: false,
    isGreen: false,
    category: 'Data & Research',
    estimatedHours: 2,
    effort: '2 hours',
    dueDate: '2026-11-10',
    compensation: 'Volunteer',
    status: 'assigned',
    requester: {
      id: 'req_01',
      name: 'Campus Sustainability Office',
      organization: 'University Green Initiative',
      isVerified: true,
    },
    sdg: { number: 9, name: 'Industry & Innovation', label: 'SDG 9' },
    tags: ['Research'],
    matchScore: 70,
    matchPercentage: 70,
    matchReason: 'Standard matching score',
    earlyAccess: false,
    revisionLimit: 1,
    createdAt: '2026-10-20T10:00:00Z',
  },
  {
    id: 'proj_assigned_to_me',
    title: 'Audit Campus Food Waste Data (Assigned)',
    description:
      'Compile daily cafeteria compost metrics from spreadsheet logs into a clean weekly summary sheet.',
    deliverable:
      'Cleaned spreadsheet (.csv or Google Sheet link) + brief 1-paragraph summary of discrepancies found.',
    deliverables: [
      'Cleaned spreadsheet (.csv or Google Sheet link)',
      'Brief 1-paragraph summary of discrepancies found',
    ],
    criteria: [
      { id: 'crit-1', text: 'Daily cafeteria logs compiled into weekly summary' },
      { id: 'crit-2', text: 'Date formats standardized to ISO 8601' },
      { id: 'crit-3', text: 'Summary notes discrepancies over 10%' },
    ],
    requirements: ['Basic familiarity with Google Sheets or Excel'],
    skills: [
      { name: 'Excel', level: 'Level 2' },
      { name: 'Data Entry', level: 'Level 1' },
    ],
    rewardCoins: 20,
    isGreenTask: true,
    isGreen: true,
    category: 'Data & Research',
    estimatedHours: 3,
    effort: '3 hours',
    dueDate: '2026-11-20',
    compensation: 'Volunteer',
    status: 'assigned',
    isAssignedToMe: true,
    assignedStudentId: 'usr_stu_01',
    requester: {
      id: 'req_01',
      name: 'Campus Sustainability Office',
      organization: 'University Green Initiative',
      isVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=150',
    },
    sdg: {
      number: 12,
      name: 'Responsible Consumption',
      label: 'SDG 12: Responsible Consumption',
    },
    tags: ['Excel', 'Sustainability', 'Data Entry'],
    matchScore: 94,
    matchPercentage: 94,
    revisionLimit: 2,
    createdAt: '2026-10-30T12:00:00Z',
  },
  {
    id: 'proj_early_locked',
    title: 'Exclusive Early Access Premium Task',
    description: 'This task is reserved for Premium students during the early access countdown period.',
    deliverable: 'Exclusive policy draft.',
    deliverables: ['Exclusive policy draft'],
    criteria: [{ id: 'crit-1', text: 'Exclusive draft' }],
    requirements: ['Advanced writing'],
    skills: [{ name: 'Writing', level: 'Level 3' }],
    rewardCoins: 20,
    isGreenTask: false,
    isGreen: false,
    category: 'Writing & Translation',
    estimatedHours: 5,
    effort: '5 hours',
    dueDate: '2026-12-05',
    compensation: 'Volunteer',
    status: 'open',
    requester: {
      id: 'req_03',
      name: 'Department of Biological Sciences',
      organization: 'Faculty of Science',
      isVerified: true,
    },
    sdg: { number: 4, name: 'Quality Education', label: 'SDG 4' },
    tags: ['Writing'],
    matchScore: 80,
    matchPercentage: 80,
    matchReason: 'Early access exclusive',
    earlyAccess: true,
    lockedForStudent: true,
    earlyAccessUntil: '2026-11-06T12:00:00Z',
    revisionLimit: 1,
    createdAt: '2026-10-29T10:00:00Z',
  },
  {
    id: 'proj_already_applied',
    title: 'Applied Task for Repeat Application Testing',
    description: 'This task is already in the student application queue to test duplicate prevention.',
    deliverable: 'Application test report.',
    deliverables: ['Application test report'],
    criteria: [{ id: 'crit-1', text: 'Test criteria' }],
    requirements: ['General skills'],
    skills: [{ name: 'General', level: 'Level 1' }],
    rewardCoins: 20,
    isGreenTask: false,
    isGreen: false,
    category: 'Data & Research',
    estimatedHours: 2,
    effort: '2 hours',
    dueDate: '2026-11-30',
    compensation: 'Volunteer',
    status: 'open',
    applied: true,
    requester: {
      id: 'req_02',
      name: 'Student Wellbeing Center',
      organization: 'Dean of Students Office',
      isVerified: true,
    },
    sdg: { number: 3, name: 'Good Health', label: 'SDG 3' },
    tags: ['General'],
    matchScore: 75,
    matchPercentage: 75,
    matchReason: 'Already applied',
    earlyAccess: false,
    revisionLimit: 2,
    createdAt: '2026-10-21T10:00:00Z',
  },
];

export const MOCK_NOTIFICATIONS = [
  {
    id: 'notif_01',
    title: 'Task Assigned',
    message: "Your submission for 'Audit Campus Food Waste Data' was approved! +20 SkillCoins.",
    type: 'reward',
    read: false,
    createdAt: '2026-11-05T08:00:00Z',
    link: '/wallet',
  },
  {
    id: 'notif_02',
    title: 'Streak Milestone!',
    message: 'You reached a 5-day streak! Keep up the momentum to earn bonus badges.',
    type: 'streak',
    read: false,
    createdAt: '2026-11-04T19:00:00Z',
    link: '/streak',
  },
  {
    id: 'notif_03',
    title: 'Feedback Required',
    message: "The requester has reviewed your work for 'Campus Solar Energy Output Dashboard Visuals'. Share your review to reveal mutual feedback.",
    type: 'task',
    read: false,
    createdAt: '2026-11-03T16:30:00Z',
    link: '/work/proj_03',
  },
  {
    id: 'notif_04',
    title: 'Application Accepted',
    message: "Your application for 'Audit Campus Food Waste Data' was accepted by University Green Initiative.",
    type: 'task',
    read: true,
    createdAt: '2026-11-02T10:00:00Z',
    link: '/work/proj_01',
  },
  {
    id: 'notif_05',
    title: 'Upcoming Deadline Reminder',
    message: "Reminder: 'Audit Campus Food Waste Data' is due in 7 days.",
    type: 'info',
    read: true,
    createdAt: '2026-11-01T09:00:00Z',
    link: '/work/proj_01',
  },
  {
    id: 'notif_06',
    title: 'Welcome Bonus Credited',
    message: 'Welcome to SkillBridge! 100 SkillCoins have been added to your campus wallet.',
    type: 'reward',
    read: true,
    createdAt: '2026-10-26T12:00:00Z',
    link: '/wallet',
  },
];

export const MOCK_STUDENT_DASHBOARD = {
  wallet: {
    available: 120,
    locked: 30,
    lifetimeEarned: 240,
  },
  streak: {
    currentStreak: 5,
    longestStreak: 14,
    lastActiveDate: '2026-11-05',
    freezesRemaining: 1,
    isFrozen: false,
  },
  activeTasks: [
    {
      id: 'proj_01',
      title: 'Audit Campus Food Waste Data',
      organization: 'University Green Initiative',
      deliverable: 'Cleaned spreadsheet and summary report',
      dueDate: '2026-11-12',
      effortHours: 5,
      status: 'assigned',
      progressStep: 'Assigned',
    },
  ],
  recentApplications: [
    {
      id: 'app_01',
      taskId: 'proj_02',
      taskTitle: 'Design Flyer for Mental Health Peer Support',
      organization: 'Student Wellbeing Center',
      appliedAt: '2026-11-04T10:00:00Z',
      status: 'pending',
    },
    {
      id: 'app_02',
      taskId: 'proj_03',
      taskTitle: 'Campus Solar Energy Output Dashboard Visuals',
      organization: 'Sustainability Office',
      appliedAt: '2026-11-02T14:30:00Z',
      status: 'accepted',
    },
  ],
  upcomingDeadlines: [
    {
      taskId: 'proj_01',
      taskTitle: 'Audit Campus Food Waste Data',
      deadline: '2026-11-12T23:59:59Z',
      daysRemaining: 7,
      priority: 'normal',
    },
  ],
  feedbackToGive: [
    {
      taskId: 'proj_03',
      taskTitle: 'Campus Solar Energy Output Dashboard Visuals',
      organization: 'Sustainability Office',
      acceptedAt: '2026-11-03T16:00:00Z',
      link: '/work/proj_03',
    },
  ],
  recentRevealedFeedback: [
    {
      id: 'rev_01',
      taskId: 'proj_04',
      taskTitle: 'Transcribe Biology Lab Oral History Interviews',
      organization: 'Department of Biological Sciences',
      rating: 5,
      comment: 'Accurate transcription and prompt delivery ahead of the weekend.',
      tags: ['Attention to Detail', 'Reliable', 'Communication'],
      revealedAt: '2026-11-01T10:00:00Z',
    },
  ],
};

export function getMockStreakCalendar(monthStr = '2026-11') {
  const parts = (monthStr || '2026-11').split('-');
  const year = parseInt(parts[0], 10) || 2026;
  const month = parseInt(parts[1], 10) || 11;
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const monthName = `${monthNames[month - 1]} ${year}`;
  const daysInMonth = new Date(year, month, 0).getDate();

  const days = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dayStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isActive = month === 11 && year === 2026 && d <= 5;
    days.push({
      date: dayStr,
      dayNumber: d,
      active: isActive,
      status: isActive ? 'completed' : 'none',
    });
  }

  return {
    year,
    month,
    monthName,
    currentStreak: 5,
    longestStreak: 14,
    freezesRemaining: 1,
    isFrozen: false,
    days,
  };
}

export const MOCK_STREAK = {
  current: 5,
  longest: 14,
  activeToday: true,
  freezeAvailable: true,
  nextMilestone: 7,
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

let appliedTaskIds = new Set(['proj_already_applied']);

export const MOCK_WORK_DATA = {
  proj_01: {
    project: {
      id: 'proj_01',
      title: 'Audit Campus Food Waste Data',
      organization: 'University Green Initiative',
      deliverable: 'Cleaned spreadsheet (.csv or Google Sheet link) + brief 1-paragraph summary of discrepancies found.',
      criteria: [
        { id: 'crit-1', text: 'Daily cafeteria logs compiled into weekly summary' },
        { id: 'crit-2', text: 'Date formats standardized to ISO 8601' },
        { id: 'crit-3', text: 'Summary notes discrepancies over 10%' },
      ],
      skills: [
        { name: 'Excel', level: 'Level 2' },
        { name: 'Data Entry', level: 'Level 1' },
      ],
      sdg: 12,
      effort: '3 hours',
      dueDate: '2026-11-20',
      compensation: 'Volunteer',
      rewardCoins: 20,
      status: 'assigned',
      currentStep: 1,
      revisionLimit: 2,
      revisionsUsed: 0,
    },
    submissions: [],
    feedback: {
      status: 'not_started',
      studentReview: null,
      requesterReview: null,
      isRevealed: false,
    },
    stake: null,
  },
  proj_revision: {
    project: {
      id: 'proj_revision',
      title: 'Design Flyer for Mental Health Peer Support',
      organization: 'Student Wellbeing Center',
      deliverable: 'Print-ready A4 PDF and editable Figma link.',
      criteria: [
        { id: 'crit-1', text: 'Clear contact phone number & office hours' },
        { id: 'crit-2', text: 'Complies with campus accessibility color contrast rules' },
      ],
      skills: [
        { name: 'Graphic Design', level: 'Level 2' },
        { name: 'Figma', level: 'Level 2' },
      ],
      sdg: 3,
      effort: '4 hours',
      dueDate: '2026-11-15',
      compensation: 'Volunteer',
      rewardCoins: 25,
      status: 'revision_requested',
      currentStep: 3,
      revisionLimit: 2,
      revisionsUsed: 1,
    },
    submissions: [
      {
        id: 'sub_r1',
        submittedAt: '2026-11-04T12:00:00Z',
        note: 'Initial flyer draft using the university color scheme.',
        links: [
          { label: 'Figma Canvas', url: 'https://figma.com/file/sample-flyer-v1' },
        ],
        status: 'revision_requested',
        requesterComment: 'Colors look wonderful! Could you increase the hotline number font size at the bottom to at least 18pt for accessibility?',
      },
    ],
    feedback: {
      status: 'not_started',
      studentReview: null,
      requesterReview: null,
      isRevealed: false,
    },
    stake: null,
  },
  proj_rev_limit: {
    project: {
      id: 'proj_rev_limit',
      title: 'Student Center Accessibility Signage Review',
      organization: 'Accessibility Services Office',
      deliverable: 'Comprehensive audit spreadsheet with photo links.',
      criteria: [
        { id: 'crit-1', text: 'All third-floor entrance signs checked for braille height' },
      ],
      skills: [{ name: 'Research', level: 'Level 2' }],
      sdg: 10,
      effort: '5 hours',
      dueDate: '2026-11-18',
      compensation: 'Volunteer',
      rewardCoins: 20,
      status: 'revision_requested',
      currentStep: 3,
      revisionLimit: 2,
      revisionsUsed: 2,
    },
    submissions: [
      {
        id: 'sub_l1',
        submittedAt: '2026-11-02T10:00:00Z',
        note: 'Initial pass of signs.',
        links: [{ label: 'Audit Notes', url: 'https://docs.google.com/document/d/sample1' }],
        status: 'revision_requested',
        requesterComment: 'Please recheck braille measurements in wing B.',
      },
      {
        id: 'sub_l2',
        submittedAt: '2026-11-04T15:00:00Z',
        note: 'Updated with second round measurements.',
        links: [{ label: 'Updated Notes', url: 'https://docs.google.com/document/d/sample2' }],
        status: 'revision_requested',
        requesterComment: 'Measurements in wing B still missing sign IDs.',
      },
    ],
    feedback: {
      status: 'not_started',
      studentReview: null,
      requesterReview: null,
      isRevealed: false,
    },
    stake: null,
  },
  proj_illegal: {
    project: {
      id: 'proj_illegal',
      title: 'Archived Campus Tree Census',
      organization: 'Arboretum Project',
      deliverable: 'Tree coordinates list.',
      criteria: [],
      skills: [],
      sdg: 15,
      effort: '2 hours',
      dueDate: '2026-10-01',
      compensation: 'Volunteer',
      rewardCoins: 15,
      status: 'cancelled',
      currentStep: 0,
      revisionLimit: 2,
      revisionsUsed: 0,
    },
    submissions: [],
    feedback: { status: 'not_started' },
    stake: null,
  },
  proj_accepted_unreviewed: {
    project: {
      id: 'proj_accepted_unreviewed',
      title: 'Campus Solar Energy Output Dashboard Visuals',
      organization: 'Sustainability Office',
      deliverable: 'Vector SVG graphs for monthly kilowatt production.',
      criteria: [
        { id: 'crit-1', text: 'Graphs exported at 2x resolution' },
      ],
      skills: [{ name: 'Data Visualization', level: 'Level 3' }],
      sdg: 7,
      effort: '6 hours',
      dueDate: '2026-11-08',
      compensation: 'Paid',
      rewardCoins: 30,
      status: 'accepted',
      currentStep: 4,
      revisionLimit: 2,
      revisionsUsed: 1,
    },
    submissions: [
      {
        id: 'sub_acc_1',
        submittedAt: '2026-11-03T14:00:00Z',
        note: 'Completed all high-resolution charts.',
        links: [{ label: 'SVG Bundle', url: 'https://github.com/campus/solar-dash' }],
        status: 'accepted',
        requesterComment: 'Outstanding visual quality! Approved for university publication.',
      },
    ],
    feedback: {
      status: 'not_started',
      studentReview: null,
      requesterReview: null,
      isRevealed: false,
    },
    stake: {
      id: 'stk_01',
      taskId: 'proj_accepted_unreviewed',
      taskTitle: 'Campus Solar Energy Output Dashboard Visuals',
      status: 'held',
      amount: 30,
      required: true,
    },
  },
  proj_03: {
    project: {
      id: 'proj_03',
      title: 'Campus Solar Energy Output Dashboard Visuals',
      organization: 'Sustainability Office',
      deliverable: 'Vector SVG graphs for monthly kilowatt production.',
      criteria: [
        { id: 'crit-1', text: 'Graphs exported at 2x resolution' },
      ],
      skills: [{ name: 'Data Visualization', level: 'Level 3' }],
      sdg: 7,
      effort: '6 hours',
      dueDate: '2026-11-08',
      compensation: 'Paid',
      rewardCoins: 30,
      status: 'accepted',
      currentStep: 4,
      revisionLimit: 2,
      revisionsUsed: 1,
    },
    submissions: [
      {
        id: 'sub_03_1',
        submittedAt: '2026-11-03T14:00:00Z',
        note: 'Completed all high-resolution charts.',
        links: [{ label: 'SVG Bundle', url: 'https://github.com/campus/solar-dash' }],
        status: 'accepted',
        requesterComment: 'Outstanding visual quality! Approved for university publication.',
      },
    ],
    feedback: {
      status: 'waiting_for_other',
      studentReview: {
        ratings: { clarity: 5, communication: 4, fairness: 5 },
        tags: ['Clear Scope', 'Responsive', 'Helpful Guidance'],
        comment: 'Great support from the sustainability team throughout the task.',
        submittedAt: '2026-11-04T12:00:00Z',
      },
      requesterReview: null,
      isRevealed: false,
    },
    stake: {
      id: 'stk_01',
      taskId: 'proj_03',
      taskTitle: 'Campus Solar Energy Output Dashboard Visuals',
      status: 'held',
      amount: 30,
      required: true,
    },
  },
  proj_04: {
    project: {
      id: 'proj_04',
      title: 'Transcribe Biology Lab Oral History Interviews',
      organization: 'Department of Biological Sciences',
      deliverable: 'Timecoded transcription doc (.docx or Google Doc).',
      criteria: [
        { id: 'crit-1', text: 'All speaker names tagged' },
        { id: 'crit-2', text: 'Timestamps every 5 minutes' },
      ],
      skills: [{ name: 'Transcription', level: 'Level 2' }],
      sdg: 4,
      effort: '4 hours',
      dueDate: '2026-11-01',
      compensation: 'Paid',
      rewardCoins: 25,
      status: 'accepted',
      currentStep: 4,
      revisionLimit: 2,
      revisionsUsed: 1,
    },
    submissions: [
      {
        id: 'sub_04_1',
        submittedAt: '2026-10-31T18:00:00Z',
        note: 'Finalized full 60-minute interview transcript.',
        links: [{ label: 'Google Doc', url: 'https://docs.google.com/document/d/transcription-sample' }],
        status: 'accepted',
        requesterComment: 'Super accurate and delivered ahead of schedule!',
      },
    ],
    feedback: {
      status: 'revealed',
      isRevealed: true,
      studentReview: {
        ratings: { clarity: 5, communication: 5, fairness: 5 },
        tags: ['Clear Scope', 'Responsive', 'Fair Expectations'],
        comment: 'Audio files were very clear and requirements were straightforward.',
        submittedAt: '2026-11-01T09:00:00Z',
      },
      requesterReview: {
        rating: 5,
        ratings: { clarity: 5, quality: 5, reliability: 5 },
        tags: ['Attention to Detail', 'Reliable', 'Communication'],
        comment: 'Accurate transcription and prompt delivery ahead of the weekend.',
        submittedAt: '2026-11-01T10:00:00Z',
      },
    },
    stake: {
      id: 'stk_02',
      taskId: 'proj_04',
      taskTitle: 'Transcribe Biology Lab Oral History Interviews',
      status: 'released',
      amount: 30,
      required: true,
    },
  },
  proj_late: {
    project: {
      id: 'proj_late',
      title: 'Past Due Library Archive Tagging',
      organization: 'University Archives',
      deliverable: 'Metadata tags in catalog spreadsheet.',
      criteria: [
        { id: 'crit-1', text: '100 archival photo tags complete' },
      ],
      skills: [{ name: 'Data Entry', level: 'Level 1' }],
      sdg: 11,
      effort: '2 hours',
      dueDate: '2026-10-15',
      compensation: 'Volunteer',
      rewardCoins: 20,
      status: 'assigned',
      currentStep: 1,
      revisionLimit: 2,
      revisionsUsed: 0,
    },
    submissions: [],
    feedback: { status: 'not_started', studentReview: null, requesterReview: null, isRevealed: false },
    stake: null,
  },
};

function cloneWorkData() {
  return JSON.parse(JSON.stringify(MOCK_WORK_DATA));
}

let mockWorkProjects = cloneWorkData();

export function resetMockWork() {
  mockWorkProjects = cloneWorkData();
}

export function resetMockProjects() {
  appliedTaskIds = new Set(['proj_already_applied']);
  resetMockWork();
}

function getMockCookie(name) {
  if (typeof document !== 'undefined' && document.cookie) {
    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
  }
  return null;
}

function setMockCookie(name, value) {
  if (typeof document !== 'undefined') {
    if (value === null || value === undefined) {
      document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
    } else {
      document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=86400; SameSite=Lax`;
    }
  }
}

function getInitialMockUser() {
  const storedRole = getMockCookie('sb_mock_role');
  if (storedRole === 'visitor' || storedRole === 'guest') return null;

  const storedUser = getMockCookie('sb_mock_user');
  if (storedUser) {
    try {
      const parsed = JSON.parse(storedUser);
      if (parsed) return parsed;
    } catch {
      // ignore
    }
  }

  if (storedRole === 'requester') return { ...MOCK_REQUESTER };
  if (storedRole === 'admin') return { ...MOCK_ADMIN };
  if (storedRole === 'student') return { ...MOCK_STUDENT };
  return { ...MOCK_STUDENT };
}

// Current mock session state
let currentMockUser = getInitialMockUser();
let mockWalletBalance = null;
let mockNotifications = MOCK_NOTIFICATIONS.map((n) => ({ ...n }));
let mockStreakFreezeActive = false;

/**
 * Helper to update current mock user in tests or dev tools
 */
export function setMockUser(user) {
  currentMockUser = user ? { ...user } : null;
  if (!currentMockUser) {
    setMockCookie('sb_mock_role', 'visitor');
    setMockCookie('sb_mock_user', null);
  } else {
    setMockCookie('sb_mock_role', currentMockUser.role || 'student');
    setMockCookie('sb_mock_user', JSON.stringify(currentMockUser));
  }
}

export const MOCK_PROFILE_VIEWS = {
  sevenDayCount: 14,
  thirtyDayCount: 52,
  totalCount: 89,
  views: [
    {
      id: 'pv-01',
      organization: 'BMS Sustainability Council',
      viewerRole: 'Faculty Coordinator',
      source: 'Task Application',
      viewedAt: '2026-11-05T14:32:00Z',
    },
    {
      id: 'pv-02',
      organization: 'University Robotics Club',
      viewerRole: 'Project Lead',
      source: 'Skill Search',
      viewedAt: '2026-11-04T10:15:00Z',
    },
    {
      id: 'pv-03',
      organization: 'Campus Library Special Collections',
      viewerRole: 'Archive Director',
      source: 'Impact Passport',
      viewedAt: '2026-11-02T16:45:00Z',
    },
    {
      id: 'pv-04',
      organization: 'Eco-Living Campus Initiative',
      viewerRole: 'Student Lead',
      source: 'Task Application',
      viewedAt: '2026-10-30T11:20:00Z',
    },
    {
      id: 'pv-05',
      organization: 'Campus Outreach Network',
      viewerRole: 'Coordinator',
      source: 'Direct Link',
      viewedAt: '2026-10-28T09:00:00Z',
    },
  ],
};

export const MOCK_ANALYTICS = {
  kpis: {
    totalViews: 142,
    conversionRate: 75,
    searchAppearances: 38,
    averageRating: 4.9,
  },
  viewsTimeline: [
    { date: 'Week 1', views: 18, searches: 8 },
    { date: 'Week 2', views: 27, searches: 12 },
    { date: 'Week 3', views: 42, searches: 19 },
    { date: 'Week 4', views: 55, searches: 24 },
  ],
  categoryBreakdown: [
    { category: 'SDG 12 (Consumption)', applied: 4, accepted: 3 },
    { category: 'SDG 13 (Climate)', applied: 3, accepted: 3 },
    { category: 'SDG 3 (Health)', applied: 2, accepted: 1 },
    { category: 'Campus Tech', applied: 3, accepted: 2 },
  ],
};

export const MOCK_ROADMAP = {
  roleTitle: 'Campus Web & Frontend Contributor',
  readinessScore: 68,
  acquiredSkills: [
    { name: 'React', currentLevel: 3, targetLevel: 3 },
    { name: 'JavaScript', currentLevel: 3, targetLevel: 3 },
    { name: 'Git & GitHub', currentLevel: 2, targetLevel: 2 },
  ],
  gapSkills: [
    { name: 'Tailwind CSS', currentLevel: 0, targetLevel: 2, priority: 'High' },
    { name: 'Accessibility (WCAG)', currentLevel: 1, targetLevel: 2, priority: 'Medium' },
  ],
  milestones: [
    {
      step: 1,
      title: 'Level Up UI Styling Fundamentals',
      description: 'Learn modern CSS utility patterns by completing 1 campus styling micro-task.',
      completed: false,
    },
    {
      step: 2,
      title: 'Deliver an Accessible Campus Dashboard',
      description: 'Collaborate with a student club on an accessible interactive tool.',
      completed: false,
    },
    {
      step: 3,
      title: 'Earn Verified Impact Passport Credential',
      description: 'Receive 5-star feedback to unlock senior campus contributor badge.',
      completed: false,
    },
  ],
  recommendedTasks: [
    {
      id: 'rec-1',
      title: 'Implement accessible filter bar for Library Archive',
      organization: 'University Library',
      reward: 20,
      missingSkillTargeted: 'Accessibility (WCAG)',
    },
    {
      id: 'rec-2',
      title: 'Refactor Solar Initiative dashboard to Tailwind CSS',
      organization: 'Campus Solar Team',
      reward: 20,
      missingSkillTargeted: 'Tailwind CSS',
    },
  ],
};

export let mockSavedSearches = [
  {
    id: 'search_01',
    name: 'React & Sustainability',
    query: 'react sustainability',
    alerts: true,
    createdAt: '2026-11-01T10:00:00Z',
  },
];

export const mockPurchasesByIdempotencyKey = new Map();

export function resetPremiumMockData() {
  mockPurchasesByIdempotencyKey.clear();
  mockSavedSearches = [
    {
      id: 'search_01',
      name: 'React & Sustainability',
      query: 'react sustainability',
      alerts: true,
      createdAt: '2026-11-01T10:00:00Z',
    },
  ];
}


export function resetMockUser() {
  setMockUser({ ...MOCK_STUDENT });
  mockWalletBalance = null;
  mockNotifications = MOCK_NOTIFICATIONS.map((n) => ({ ...n }));
  mockStreakFreezeActive = false;
  resetMockProjects();
  resetAdminMockData();
}

export function setMockWalletBalance(balance) {
  mockWalletBalance = balance;
}

export function resetMockWallet() {
  mockWalletBalance = null;
}




// ==========================================
// ADMIN & MODERATION CONSOLE MOCK DATA (Prompt F23)
// ==========================================
export const INITIAL_ADMIN_ORGANISATIONS = [
  {
    id: 'org_pending_01',
    name: 'Robotics & AI Club',
    department: 'School of Engineering',
    category: 'Student Club',
    submittedBy: 'Prof. Alan Turing (Advisor)',
    submittedByEmail: 'alan.turing@skillbridge.edu',
    description:
      'Student organisation building autonomous ground vehicles, robotic arms, and competitive quadcopters. Seeking to post hardware documentation and computer vision tasks.',
    website: 'https://robotics.skillbridge.edu',
    submittedAt: '2026-11-03T10:15:00Z',
    status: 'pending',
    rejectionReason: null,
  },
  {
    id: 'org_pending_02',
    name: 'University Library Special Collections',
    department: 'Campus Library Services',
    category: 'Campus Department',
    submittedBy: 'Dr. Evelyn Reed (Head Archivist)',
    submittedByEmail: 'evelyn.reed@skillbridge.edu',
    description:
      'Archival digitization department processing 19th-century campus historical manuscripts, pamphlets, and oral histories. Tasks involve OCR proofreading and metadata tagging.',
    website: 'https://library.skillbridge.edu/archives',
    submittedAt: '2026-11-04T14:40:00Z',
    status: 'pending',
    rejectionReason: null,
  },
  {
    id: 'org_pending_03',
    name: 'Campus Solar Mobility Initiative',
    department: 'Office of Campus Sustainability',
    category: 'Research Group',
    submittedBy: 'Marcus Vance (Project Lead)',
    submittedByEmail: 'marcus.vance@skillbridge.edu',
    description:
      'Interdisciplinary research project prototyping solar-assisted campus commuter shuttles. Tasks involve telemetry data cleaning and route efficiency analysis.',
    website: 'https://sustainability.skillbridge.edu/solar',
    submittedAt: '2026-11-05T08:20:00Z',
    status: 'pending',
    rejectionReason: null,
  },
];

export const INITIAL_ADMIN_REPORTS = [
  {
    id: 'rep_01',
    targetType: 'task',
    targetId: 'proj_01',
    targetTitle: 'Suspicious Commercial Homework Assignment',
    reportedUser: {
      id: 'usr_req_99',
      name: 'Derek Commercial',
      email: 'derek.commercial@external.org',
    },
    reporterUser: {
      id: 'usr_std_01',
      name: 'Maya Lin',
      email: 'maya.lin@skillbridge.edu',
    },
    reason: 'Academic Dishonesty / Paid Homework Proxy',
    details:
      'This task is offering off-platform monetary compensation to write a mid-term essay for an outside business school course, violating academic honor code policies.',
    status: 'pending',
    createdAt: '2026-11-04T11:30:00Z',
    actionTaken: null,
    resolutionNote: null,
  },
  {
    id: 'rep_02',
    targetType: 'user',
    targetId: 'usr_std_88',
    targetTitle: 'User Profile Impersonation',
    reportedUser: {
      id: 'usr_std_88',
      name: 'Fake Faculty Coordinator',
      email: 'coordinator@unofficial-bridge.org',
    },
    reporterUser: {
      id: 'usr_req_01',
      name: 'Elena Rostova',
      email: 'elena.rostova@skillbridge.edu',
    },
    reason: 'Impersonation of University Faculty',
    details:
      'User is posing as an official department chair in chat messages to bypass verification protocols and solicit external work.',
    status: 'pending',
    createdAt: '2026-11-04T16:15:00Z',
    actionTaken: null,
    resolutionNote: null,
  },
  {
    id: 'rep_03',
    targetType: 'review',
    targetId: 'rev_77',
    targetTitle: 'Offensive Language in Task Feedback',
    reportedUser: {
      id: 'usr_std_77',
      name: 'Alex Thorne',
      email: 'alex.thorne@skillbridge.edu',
    },
    reporterUser: {
      id: 'usr_std_02',
      name: 'Kiran Patel',
      email: 'kiran.patel@skillbridge.edu',
    },
    reason: 'Code of Conduct Violation / Harassment',
    details:
      'Task review contains derogatory comments directed at the student instead of constructive feedback on the deliverable.',
    status: 'pending',
    createdAt: '2026-11-05T09:00:00Z',
    actionTaken: null,
    resolutionNote: null,
  },
  {
    id: 'rep_04',
    targetType: 'task',
    targetId: 'proj_88',
    targetTitle: 'Unauthorized Brand Logo Scraping',
    reportedUser: {
      id: 'usr_req_55',
      name: 'Graphic Club Outpost',
      email: 'graphics@outpost.org',
    },
    reporterUser: {
      id: 'usr_std_03',
      name: 'Jordan Smith',
      email: 'jordan.smith@skillbridge.edu',
    },
    reason: 'Copyright Infringement',
    details:
      'Task deliverable asked for proprietary vector assets belonging to an external corporate sponsor.',
    status: 'resolved',
    createdAt: '2026-11-02T13:20:00Z',
    actionTaken: 'remove_content',
    resolutionNote:
      'Task listing was removed. Requester notified of trademark and copyright restrictions.',
  },
  {
    id: 'rep_05',
    targetType: 'user',
    targetId: 'usr_std_44',
    targetTitle: 'Multiple Account Creation Dispute',
    reportedUser: {
      id: 'usr_std_44',
      name: 'Sam Wilson',
      email: 'sam.wilson@skillbridge.edu',
    },
    reporterUser: {
      id: 'usr_std_01',
      name: 'Maya Lin',
      email: 'maya.lin@skillbridge.edu',
    },
    reason: 'Duplicate Account Suspicion',
    details: 'User has duplicate student ID registration.',
    status: 'dismissed',
    createdAt: '2026-11-01T10:00:00Z',
    actionTaken: 'dismiss',
    resolutionNote:
      'Investigated registrar records; accounts belong to different students with matching names.',
  },
];

export const INITIAL_ADMIN_AUDIT_LOGS = [
  {
    id: 'aud_15',
    action: 'APPROVED_ORGANIZATION',
    targetType: 'organisation',
    targetId: 'org_00',
    targetName: 'University Green Initiative',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Verified departmental charter and faculty endorsement.',
    timestamp: '2026-11-05T12:00:00Z',
  },
  {
    id: 'aud_14',
    action: 'WARN',
    targetType: 'user',
    targetId: 'usr_std_92',
    targetName: 'Taylor Swift',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Issued warning for excessive cancellation rate on accepted tasks.',
    timestamp: '2026-11-05T10:30:00Z',
  },
  {
    id: 'aud_13',
    action: 'REMOVE_CONTENT',
    targetType: 'task',
    targetId: 'proj_88',
    targetName: 'Unauthorized Brand Logo Scraping',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Removed task violating platform intellectual property guidelines.',
    timestamp: '2026-11-04T18:20:00Z',
  },
  {
    id: 'aud_12',
    action: 'DISMISS',
    targetType: 'user',
    targetId: 'usr_std_44',
    targetName: 'Multiple Account Creation Dispute',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Confirmed legitimate separate student enrollment.',
    timestamp: '2026-11-04T15:00:00Z',
  },
  {
    id: 'aud_11',
    action: 'SUSPEND_USER',
    targetType: 'user',
    targetId: 'usr_req_12',
    targetName: 'Commercial Homework Syndicate',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Suspended account for attempting off-platform cash transactions.',
    timestamp: '2026-11-04T09:15:00Z',
  },
  {
    id: 'aud_10',
    action: 'APPROVED_ORGANIZATION',
    targetType: 'organisation',
    targetId: 'org_prev_01',
    targetName: 'Campus Debating Union',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Approved club charter and verified student union affiliation.',
    timestamp: '2026-11-03T16:45:00Z',
  },
  {
    id: 'aud_09',
    action: 'REJECTED_ORGANIZATION',
    targetType: 'organisation',
    targetId: 'org_prev_02',
    targetName: 'Unregistered Commercial Tutoring Service',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Rejected: Non-campus commercial business without academic affiliation.',
    timestamp: '2026-11-03T11:20:00Z',
  },
  {
    id: 'aud_08',
    action: 'WARN',
    targetType: 'user',
    targetId: 'usr_std_33',
    targetName: 'Casey Miller',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Warned regarding incomplete deliverable submission placeholder links.',
    timestamp: '2026-11-02T14:10:00Z',
  },
  {
    id: 'aud_07',
    action: 'REMOVE_CONTENT',
    targetType: 'review',
    targetId: 'rev_12',
    targetName: 'Harassing Peer Feedback',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Removed feedback containing non-constructive personal attacks.',
    timestamp: '2026-11-02T08:50:00Z',
  },
  {
    id: 'aud_06',
    action: 'APPROVED_ORGANIZATION',
    targetType: 'organisation',
    targetId: 'org_prev_03',
    targetName: 'Campus Wildlife Conservation Society',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Approved environmental society for Green Task postings.',
    timestamp: '2026-11-01T17:30:00Z',
  },
  {
    id: 'aud_05',
    action: 'DISMISS',
    targetType: 'task',
    targetId: 'proj_30',
    targetName: 'Math Tutoring Poster Review',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Report dismissed; task scope verified as volunteer peer tutoring.',
    timestamp: '2026-11-01T13:00:00Z',
  },
  {
    id: 'aud_04',
    action: 'SUSPEND_USER',
    targetType: 'user',
    targetId: 'usr_std_09',
    targetName: 'Spam Bot Account',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Suspended automated account generating invalid task applications.',
    timestamp: '2026-10-31T19:00:00Z',
  },
  {
    id: 'aud_03',
    action: 'APPROVED_ORGANIZATION',
    targetType: 'organisation',
    targetId: 'org_prev_04',
    targetName: 'Community Garden Collective',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Approved community partner for urban agriculture tasks.',
    timestamp: '2026-10-30T10:40:00Z',
  },
  {
    id: 'aud_02',
    action: 'REJECTED_ORGANIZATION',
    targetType: 'organisation',
    targetId: 'org_prev_05',
    targetName: 'Crypto Investment Club',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Rejected: Violates policy on speculative financial promotion.',
    timestamp: '2026-10-29T14:15:00Z',
  },
  {
    id: 'aud_01',
    action: 'APPROVED_ORGANIZATION',
    targetType: 'organisation',
    targetId: 'org_prev_06',
    targetName: 'Design System Guild',
    actorName: 'Admin Sarah',
    actorEmail: 'admin@skillbridge.edu',
    details: 'Initial verification of university UI design research lab.',
    timestamp: '2026-10-28T09:00:00Z',
  },
];

export const MOCK_ADMIN_STATS = {
  metrics: {
    totalStudents: 1420,
    totalOrganisations: 38,
    activeTasks: 92,
    circulatingCoins: 84500,
    pendingVerifications: 3,
    resolvedReports: 26,
  },
  tasksByStatus: [
    { status: 'Draft', count: 14 },
    { status: 'Open', count: 46 },
    { status: 'In Progress', count: 28 },
    { status: 'Under Review', count: 18 },
    { status: 'Completed', count: 162 },
  ],
};

export const MOCK_ADMIN_LLM_USAGE = {
  summary: {
    callsPerDay: 342,
    estimatedCost: '$4.18',
    fallbackRate: '1.8%',
  },
  history: [
    { date: '2026-10-30', calls: 280, cost: 3.42, fallbackCount: 4 },
    { date: '2026-10-31', calls: 310, cost: 3.85, fallbackCount: 6 },
    { date: '2026-11-01', calls: 295, cost: 3.6, fallbackCount: 5 },
    { date: '2026-11-02', calls: 330, cost: 4.05, fallbackCount: 7 },
    { date: '2026-11-03', calls: 365, cost: 4.45, fallbackCount: 6 },
    { date: '2026-11-04', calls: 340, cost: 4.15, fallbackCount: 5 },
    { date: '2026-11-05', calls: 342, cost: 4.18, fallbackCount: 6 },
  ],
  modelBreakdown: [
    { model: 'gemini-1.5-flash', calls: 2180, percentage: '91.2%' },
    { model: 'rule-based-fallback', calls: 42, percentage: '1.8%' },
    { model: 'gemini-1.5-pro', calls: 168, percentage: '7.0%' },
  ],
};

let adminOrganisations = INITIAL_ADMIN_ORGANISATIONS.map((o) => ({ ...o }));
let adminReports = INITIAL_ADMIN_REPORTS.map((r) => ({
  ...r,
  reportedUser: { ...r.reportedUser },
  reporterUser: { ...r.reporterUser },
}));
let adminAuditLogs = INITIAL_ADMIN_AUDIT_LOGS.map((a) => ({ ...a }));

export function resetAdminMockData() {
  adminOrganisations = INITIAL_ADMIN_ORGANISATIONS.map((o) => ({ ...o }));
  adminReports = INITIAL_ADMIN_REPORTS.map((r) => ({
    ...r,
    reportedUser: { ...r.reportedUser },
    reporterUser: { ...r.reporterUser },
  }));
  adminAuditLogs = INITIAL_ADMIN_AUDIT_LOGS.map((a) => ({ ...a }));
}


// ==========================================
// REQUESTER HUB & WORK MANAGEMENT MOCK DATA (Prompt F22)
// ==========================================
export const MOCK_REQUESTER_ORGANISATION = {
  id: 'org_req_01',
  name: 'University Green Initiative',
  department: 'Sustainability Office',
  category: 'Campus Department',
  website: 'https://sustainability.skillbridge.edu',
  description:
    'Student-led campus sustainability committee overseeing food waste audits, solar mobility, and eco-audits across all university facilities.',
  advisorName: 'Dr. Marcus Green',
  advisorEmail: 'marcus.green@skillbridge.edu',
  status: 'verified', // 'verified' | 'pending' | 'rejected'
  rejectionReason: null,
};

export const MOCK_REQUESTER_DASHBOARD = {
  organisation: { ...MOCK_REQUESTER_ORGANISATION },
  metrics: {
    activeTasks: 3,
    totalApplicants: 4,
    pendingReviews: 2,
    completedTasks: 5,
  },
  tasksByStatus: [
    { status: 'draft', label: 'Drafts', count: 1 },
    { status: 'open', label: 'Open', count: 2 },
    { status: 'in_progress', label: 'In Progress', count: 1 },
    { status: 'under_review', label: 'Under Review', count: 1 },
    { status: 'completed', label: 'Completed', count: 5 },
  ],
  activeTasks: [
    {
      id: 'proj_02',
      title: 'Design Flyer for Mental Health Peer Support',
      status: 'open',
      assignedStudent: null,
      applicantsCount: 3,
      revisionsUsed: 0,
      revisionLimit: 2,
      dueDate: '2026-11-15',
      compensation: 'Volunteer',
      rewardCoins: 25,
      effort: '4 hours',
    },
    {
      id: 'proj_01',
      title: 'Audit Campus Food Waste Data',
      status: 'in_progress',
      assignedStudent: {
        id: 'usr_std_01',
        name: 'Maya Lin',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      },
      applicantsCount: 0,
      revisionsUsed: 0,
      revisionLimit: 2,
      dueDate: '2026-11-20',
      compensation: 'Volunteer',
      rewardCoins: 20,
      effort: '3 hours',
    },
    {
      id: 'proj_03',
      title: 'Campus Solar Energy Output Dashboard Visuals',
      status: 'under_review',
      assignedStudent: {
        id: 'usr_std_02',
        name: 'Elena Rostova',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
      },
      applicantsCount: 0,
      revisionsUsed: 1,
      revisionLimit: 2,
      dueDate: '2026-11-12',
      compensation: 'Paid',
      paidAmount: 60,
      rewardCoins: 40,
      effort: '5 hours',
    },
    {
      id: 'proj_draft_01',
      title: 'Campus Bicycle Rack Utilization Survey',
      status: 'draft',
      assignedStudent: null,
      applicantsCount: 0,
      revisionsUsed: 0,
      revisionLimit: 2,
      dueDate: '2026-11-30',
      compensation: 'Volunteer',
      rewardCoins: 15,
      effort: '2 hours',
    },
  ],
  reviewQueue: [
    {
      id: 'sub_review_01',
      taskId: 'proj_03',
      taskTitle: 'Campus Solar Energy Output Dashboard Visuals',
      student: {
        id: 'usr_std_02',
        name: 'Elena Rostova',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
      },
      submittedAt: '2026-11-05T14:30:00Z',
      revisionsUsed: 1,
      revisionLimit: 2,
      links: [
        { label: 'Interactive Dashboard Preview', url: 'https://dataviz.campus.edu/solar-v2' },
        { label: 'Cleaned Dataset CSV', url: 'https://drive.google.com/file/d/solar-data' },
      ],
      note: 'Updated graph axes with kWh labels and adjusted color contrast according to feedback.',
    },
  ],
  feedbackToGive: [
    {
      taskId: 'proj_04',
      taskTitle: 'Transcribe Biology Lab Oral History Interviews',
      student: {
        id: 'usr_std_03',
        name: 'Devon Parker',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      },
      acceptedAt: '2026-11-04T16:00:00Z',
    },
  ],
};

export const MOCK_APPLICANTS = {
  proj_02: [
    {
      id: 'app_01',
      studentId: 'usr_std_boosted',
      name: 'Jordan Rivera',
      email: 'jordan.rivera@skillbridge.edu',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      appliedAt: '2026-11-04T12:00:00Z',
      isBoosted: true,
      match: {
        percentage: 94,
        reasons: ['Figma Level 2 match', 'Graphic Design Level 3', 'Previous Peer Support flyer design'],
      },
      note: 'I designed the mental health club orientation guide last semester and would love to build this flyer with accessible contrast!',
    },
    {
      id: 'app_02',
      studentId: 'usr_std_01',
      name: 'Maya Lin',
      email: 'student@skillbridge.edu',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
      appliedAt: '2026-11-04T10:00:00Z',
      isBoosted: false,
      match: {
        percentage: 82,
        reasons: ['Figma Level 1 match', 'High reliability score'],
      },
      note: 'Experienced with graphic layout in Figma and accessible typography formatting.',
    },
    {
      id: 'app_03',
      studentId: 'usr_std_04',
      name: 'Samir Patel',
      email: 'samir.patel@skillbridge.edu',
      avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
      appliedAt: '2026-11-04T15:30:00Z',
      isBoosted: false,
      match: {
        percentage: 75,
        reasons: ['Graphic Design Level 2'],
      },
      note: 'Passionate about student mental wellbeing and skilled in creating clean, eye-catching flyers.',
    },
  ],
  proj_assigned: [],
};

let mockRequesterOrganisation = { ...MOCK_REQUESTER_ORGANISATION };
let mockRequesterDashboard = JSON.parse(JSON.stringify(MOCK_REQUESTER_DASHBOARD));
let mockApplicantsMap = JSON.parse(JSON.stringify(MOCK_APPLICANTS));
let mockPublishedTasks = [];

const INITIAL_REQUESTER_TASK_REVIEWS = {
  proj_03: {
    status: 'under_review',
    revisionsUsed: 1,
    revisionLimit: 2,
    feedback: {
      status: 'not_started',
      isRevealed: false,
    },
  },
};
let mockRequesterTaskReviews = JSON.parse(JSON.stringify(INITIAL_REQUESTER_TASK_REVIEWS));

export function resetRequesterMockData() {
  mockRequesterOrganisation = { ...MOCK_REQUESTER_ORGANISATION };
  mockRequesterDashboard = JSON.parse(JSON.stringify(MOCK_REQUESTER_DASHBOARD));
  mockApplicantsMap = JSON.parse(JSON.stringify(MOCK_APPLICANTS));
  mockPublishedTasks = [];
  mockRequesterTaskReviews = JSON.parse(JSON.stringify(INITIAL_REQUESTER_TASK_REVIEWS));
}


// ==========================================
// STUDENT IMPACT PASSPORT MOCK DATA (Prompt F24)
// ==========================================
export const MOCK_PASSPORTS = {
  usr_std_01: {
    id: 'pass_maya_01',
    userId: 'usr_std_01',
    isPublic: true,
    student: {
      id: 'usr_std_01',
      name: 'Maya Lin',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      college: 'State University',
      joinedDate: '2026-09-01T00:00:00Z',
    },
    totals: {
      tasks: 4,
      hours: 16,
      greenTasks: 3,
    },
    tasks: [
      {
        id: 'task_pass_01',
        title: 'Audit Campus Food Waste Data',
        organisation: 'University Green Initiative',
        sdg: 'SDG 12',
        sdgName: 'Responsible Consumption',
        estimatedHours: 5,
        isGreen: true,
        completedDate: '2026-11-04T12:00:00Z',
      },
      {
        id: 'task_pass_02',
        title: 'Campus Solar Energy Output Dashboard Visuals',
        organisation: 'Sustainability Office',
        sdg: 'SDG 7',
        sdgName: 'Affordable & Clean Energy',
        estimatedHours: 5,
        isGreen: true,
        completedDate: '2026-10-28T16:00:00Z',
      },
      {
        id: 'task_pass_03',
        title: 'Design Flyer for Mental Health Peer Support',
        organisation: 'Student Wellbeing Center',
        sdg: 'SDG 3',
        sdgName: 'Good Health & Well-being',
        estimatedHours: 3,
        isGreen: false,
        completedDate: '2026-10-15T10:00:00Z',
      },
      {
        id: 'task_pass_04',
        title: 'Bicycle Rack Density Survey',
        organisation: 'Campus Mobility Taskforce',
        sdg: 'SDG 11',
        sdgName: 'Sustainable Cities & Communities',
        estimatedHours: 3,
        isGreen: true,
        completedDate: '2026-10-02T14:30:00Z',
      },
    ],
    topSkills: [
      { name: 'Excel', level: 'Level 3', endorsements: 4 },
      { name: 'Data Visualization', level: 'Level 2', endorsements: 3 },
      { name: 'Research', level: 'Level 2', endorsements: 2 },
    ],
    sdgBadges: [
      { sdg: 12, label: 'SDG 12: Responsible Consumption', count: 2 },
      { sdg: 7, label: 'SDG 7: Clean Energy', count: 1 },
      { sdg: 3, label: 'SDG 3: Good Health & Well-being', count: 1 },
    ],
    organisationStamps: [
      { id: 'org_req_01', name: 'University Green Initiative', verifiedAt: '2026-11-04' },
      { id: 'org_req_02', name: 'Campus Sustainability Office', verifiedAt: '2026-10-28' },
      { id: 'org_req_03', name: 'Student Wellbeing Center', verifiedAt: '2026-10-15' },
    ],
    badges: [
      { id: 'first-task', label: 'First Task', description: 'Completed first verified micro-work', variant: 'amber' },
      { id: 'five-star', label: 'Five-Star Work', description: 'Received 5.0 top rating', variant: 'amber' },
      { id: 'green-task', label: 'Green Champion', description: 'Verified environmental action', variant: 'leaf' },
      { id: 'streak', label: '7-Day Streak', description: 'Active 7 consecutive days', variant: 'flame' },
    ],
    disclaimer: 'Hours are estimates from task cards.',
  },
  usr_std_02: {
    id: 'pass_elena_02',
    userId: 'usr_std_02',
    isPublic: true,
    student: {
      id: 'usr_std_02',
      name: 'Elena Rostova',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
      college: 'Institute of Environmental Sciences',
      joinedDate: '2026-08-15T00:00:00Z',
    },
    totals: {
      tasks: 3,
      hours: 12,
      greenTasks: 2,
    },
    tasks: [
      {
        id: 'task_elena_01',
        title: 'Solar Grid Battery Monitoring Script',
        organisation: 'Sustainability Office',
        sdg: 'SDG 7',
        sdgName: 'Clean Energy',
        estimatedHours: 5,
        isGreen: true,
        completedDate: '2026-10-25T14:00:00Z',
      },
      {
        id: 'task_elena_02',
        title: 'Wildlife Camera Trap Photo Sorting',
        organisation: 'Department of Ecology',
        sdg: 'SDG 15',
        sdgName: 'Life on Land',
        estimatedHours: 4,
        isGreen: true,
        completedDate: '2026-10-10T12:00:00Z',
      },
    ],
    topSkills: [
      { name: 'Python', level: 'Level 3', endorsements: 5 },
      { name: 'Data Entry', level: 'Level 2', endorsements: 3 },
    ],
    sdgBadges: [
      { sdg: 7, label: 'SDG 7: Clean Energy', count: 1 },
      { sdg: 15, label: 'SDG 15: Life on Land', count: 1 },
    ],
    organisationStamps: [
      { id: 'org_req_02', name: 'Campus Sustainability Office', verifiedAt: '2026-10-25' },
    ],
    badges: [
      { id: 'first-task', label: 'First Task', description: 'Completed first verified task', variant: 'amber' },
      { id: 'five-star', label: 'Five-Star Work', description: 'Received 5.0 top rating', variant: 'amber' },
    ],
    disclaimer: 'Hours are estimates from task cards.',
  },
  usr_std_private: {
    id: 'pass_lucas_03',
    userId: 'usr_std_private',
    isPublic: false,
    student: {
      id: 'usr_std_private',
      name: 'Lucas Vance',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      college: 'State University',
      joinedDate: '2026-10-01T00:00:00Z',
    },
    totals: {
      tasks: 2,
      hours: 7,
      greenTasks: 1,
    },
    tasks: [
      {
        id: 'task_lucas_01',
        title: 'Campus Compost Signage Design',
        organisation: 'University Green Initiative',
        sdg: 'SDG 12',
        sdgName: 'Responsible Consumption',
        estimatedHours: 4,
        isGreen: true,
        completedDate: '2026-10-20T10:00:00Z',
      },
    ],
    topSkills: [
      { name: 'Graphic Design', level: 'Level 2', endorsements: 2 },
    ],
    sdgBadges: [
      { sdg: 12, label: 'SDG 12: Responsible Consumption', count: 1 },
    ],
    organisationStamps: [
      { id: 'org_req_01', name: 'University Green Initiative', verifiedAt: '2026-10-20' },
    ],
    badges: [
      { id: 'first-task', label: 'First Task', description: 'Completed first task', variant: 'amber' },
    ],
    disclaimer: 'Hours are estimates from task cards.',
  },
};

let mockPassports = JSON.parse(JSON.stringify(MOCK_PASSPORTS));

export function resetPassportMockData() {
  mockPassports = JSON.parse(JSON.stringify(MOCK_PASSPORTS));
}

export function setPassportPrivacy(userId, isPublic) {
  if (mockPassports[userId]) {
    mockPassports[userId].isPublic = isPublic;
  }
  if (currentMockUser && (currentMockUser.id === userId || currentMockUser.passportId === userId)) {
    currentMockUser.passportPublic = isPublic;
  }
}

/**
 * Resets all mock data and optionally resets currentMockUser according to role or user
 */
export function resetAllMocks(options = {}) {
  const { role, user } = options;
  resetMockUser();
  resetMockProjects();
  resetMockWork();
  resetPremiumMockData();
  resetMockWallet();
  resetAdminMockData();
  resetRequesterMockData();
  resetPassportMockData();

  if (role === 'visitor' || role === 'guest' || user === null) {
    setMockUser(null);
  } else if (role === 'requester') {
    setMockUser({ ...MOCK_REQUESTER });
  } else if (role === 'admin' || role === 'moderator') {
    setMockUser({ ...MOCK_ADMIN });
  } else if (role === 'student') {
    setMockUser({ ...MOCK_STUDENT });
  } else if (user) {
    setMockUser({ ...user });
  }
}

export const handlers = [
  // POST /api/mock/reset
  http.post('*/api/mock/reset', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    resetAllMocks(body);
    return HttpResponse.json({
      success: true,
      data: { user: currentMockUser },
    });
  }),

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
      const nameParts = email.split('@')[0] ? email.split('@')[0].split('.') : ['Student'];
      const formattedName = nameParts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
      user = {
        ...MOCK_STUDENT,
        email,
        name: body.name || formattedName,
      };
    }

    setMockUser(user);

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

    setMockUser(user);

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
    setMockUser(null);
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
    const q = (url.searchParams.get('q') || url.searchParams.get('search') || '').toLowerCase().trim();
    const skill = (url.searchParams.get('skill') || '').toLowerCase().trim();
    const effortMin = parseInt(url.searchParams.get('effortMin'), 10);
    const effortMax = parseInt(url.searchParams.get('effortMax'), 10);
    const dueBefore = url.searchParams.get('dueBefore');
    const comp = (url.searchParams.get('comp') || '').toLowerCase();
    const green = url.searchParams.get('green');
    const greenOnly = url.searchParams.get('greenOnly') === 'true';
    const sdg = parseInt(url.searchParams.get('sdg'), 10);
    const sort = url.searchParams.get('sort');
    const category = url.searchParams.get('category');

    let list = [...MOCK_PROJECTS];

    // Search query filter (title, description, tags, category, deliverable)
    if (q) {
      list = list.filter((p) => {
        const inTitle = p.title.toLowerCase().includes(q);
        const inDesc = p.description.toLowerCase().includes(q);
        const inCategory = p.category.toLowerCase().includes(q);
        const inTags = p.tags?.some((t) => t.toLowerCase().includes(q));
        const inDeliverable = p.deliverable?.toLowerCase().includes(q);
        return inTitle || inDesc || inCategory || inTags || inDeliverable;
      });
    }

    // Category filter
    if (category && category.toLowerCase() !== 'all') {
      list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    // Skill filter
    if (skill && skill !== 'all') {
      list = list.filter((p) => {
        const hasSkill = p.skills?.some((s) => s.name.toLowerCase() === skill || s.name.toLowerCase().includes(skill));
        const hasTag = p.tags?.some((t) => t.toLowerCase() === skill || t.toLowerCase().includes(skill));
        return hasSkill || hasTag;
      });
    }

    // Effort range filter (hours)
    if (!isNaN(effortMin) && effortMin > 0) {
      list = list.filter((p) => (p.estimatedHours || 0) >= effortMin);
    }
    if (!isNaN(effortMax) && effortMax > 0) {
      list = list.filter((p) => (p.estimatedHours || 0) <= effortMax);
    }

    // Due date filter (due on or before specified date)
    if (dueBefore) {
      list = list.filter((p) => {
        if (!p.dueDate) return true;
        return p.dueDate <= dueBefore;
      });
    }

    // Compensation filter ('paid' or 'volunteer')
    if (comp === 'paid') {
      list = list.filter((p) => p.compensation === 'Paid');
    } else if (comp === 'volunteer') {
      list = list.filter((p) => p.compensation === 'Volunteer');
    }

    // Green Task filter
    if (green === 'true' || greenOnly) {
      list = list.filter((p) => p.isGreenTask || p.isGreen);
    } else if (green === 'false') {
      list = list.filter((p) => !p.isGreenTask && !p.isGreen);
    }

    // SDG filter (1-17)
    if (!isNaN(sdg) && sdg >= 1 && sdg <= 17) {
      list = list.filter((p) => p.sdg?.number === sdg);
    }

    // Sort order
    if (sort === 'match') {
      list.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
    } else if (sort === 'due') {
      list.sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
    } else if (sort === 'effort') {
      list.sort((a, b) => (a.estimatedHours || 0) - (b.estimatedHours || 0));
    } else if (sort === 'recent') {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    const total = list.length;
    const page = Math.max(1, parseInt(url.searchParams.get('page'), 10) || 1);

    // Limit determination:
    // If limit explicitly specified: use it
    // If no search params at all: default 3 (backward compatibility for mockMode.test.js)
    // Otherwise: default 6
    let limit = 6;
    if (url.searchParams.has('limit')) {
      limit = Math.max(1, parseInt(url.searchParams.get('limit'), 10) || 6);
    } else if (!url.searchParams.has('page') && !q && !skill && !comp && !green && !dueBefore) {
      limit = 3;
    }

    const totalPages = Math.max(1, Math.ceil(total / limit));
    const startIndex = (page - 1) * limit;
    const paginated = list.slice(startIndex, startIndex + limit).map((p) => ({
      ...p,
      applied: appliedTaskIds.has(p.id) || Boolean(p.applied),
    }));

    return HttpResponse.json({
      success: true,
      data: {
        items: paginated,
        projects: paginated,
        total,
        page,
        limit,
        totalPages,
      },
    });
  }),

  // GET /api/projects/matches
  http.get('*/api/projects/matches', () => {
    const matches = MOCK_PROJECTS
      .filter((p) => p.status === 'open')
      .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))
      .slice(0, 3)
      .map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        organization: p.requester?.organization || p.organization,
        requester: p.requester,
        matchPercentage: p.matchScore,
        matchReason: p.matchReason,
        isGreenTask: p.isGreenTask || p.isGreen,
        compensation: p.compensation,
        paidAmount: p.paidAmount,
        estimatedHours: p.estimatedHours,
        dueDate: p.dueDate,
        sdg: p.sdg,
        earlyAccess: p.earlyAccess,
        earlyAccessUntil: p.earlyAccessUntil,
      }));

    return HttpResponse.json({
      success: true,
      data: {
        matches,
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
      data: {
        ...project,
        applied: appliedTaskIds.has(project.id) || Boolean(project.applied),
      },
    });
  }),

  // POST /api/projects/:id/apply
  http.post('*/api/projects/:id/apply', async ({ params, request }) => {
    const id = params.id;
    let _body = {};
    try {
      _body = await request.json();
    } catch {
      _body = {};
    }

    const project = MOCK_PROJECTS.find((p) => p.id === id);
    if (!project) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Task not found.',
          },
        },
        { status: 404 }
      );
    }

    if (!_body.note || typeof _body.note !== 'string' || !_body.note.trim()) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Application note is required (max 2000 characters).',
          },
        },
        { status: 400 }
      );
    }

    // Error simulation 1: ALREADY_APPLIED
    if (id === 'proj_already_applied' || appliedTaskIds.has(id) || project.applied) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'ALREADY_APPLIED',
            message: 'You have already applied for this task.',
          },
        },
        { status: 400 }
      );
    }

    // Error simulation 2: NOT_YET_VISIBLE (Early access premium exclusive)
    if (id === 'proj_early_locked' || (project.earlyAccess && project.lockedForStudent)) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_YET_VISIBLE',
            message: 'This task is in early access for Premium students. It will open to everyone shortly.',
          },
        },
        { status: 403 }
      );
    }

    // Error simulation 3: TASK_ALREADY_ASSIGNED (Task closed/assigned)
    if (id === 'proj_assigned' || project.status === 'assigned') {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'TASK_ALREADY_ASSIGNED',
            message: 'This task has already been assigned to another student.',
          },
        },
        { status: 409 }
      );
    }

    // Error simulation 4: INSUFFICIENT_COINS for Paid tasks (requires 30-coin stake)
    const userCoins = mockWalletBalance !== null ? mockWalletBalance : (currentMockUser ? currentMockUser.coins : 120);
    if (project.compensation === 'Paid' && userCoins < 30) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'INSUFFICIENT_COINS',
            message: 'Applying for paid tasks requires a 30-coin stake. You do not have enough SkillCoins.',
            details: {
              required: 30,
              available: userCoins,
            },
          },
        },
        { status: 400 }
      );
    }

    // Record application
    appliedTaskIds.add(id);

    // Deduct stake for Paid tasks
    if (project.compensation === 'Paid') {
      if (currentMockUser) {
        currentMockUser.coins = Math.max(0, currentMockUser.coins - 30);
      }
      if (mockWalletBalance !== null) {
        mockWalletBalance = Math.max(0, mockWalletBalance - 30);
      }
    }

    return HttpResponse.json({
      success: true,
      data: {
        applicationId: `app_${Date.now()}`,
        taskId: id,
        status: 'applied',
        message: 'Your application has been submitted successfully.',
      },
    });
  }),

  // GET /api/wallet
  http.get('*/api/wallet', () => {
    const coins = mockWalletBalance !== null
      ? mockWalletBalance
      : (currentMockUser ? currentMockUser.coins : 120);
    const entries = MOCK_TRANSACTIONS.map((tx) => ({
      ...tx,
      id: tx.id,
      userId: 'mock-user-1',
      delta: tx.amount,
      type: tx.amount > 0 ? 'earn' : 'spend',
      reason: tx.type === 'bonus' ? 'signup_bonus' : (tx.amount > 0 ? 'task_completed' : 'task_stake'),
      balanceAfter: coins,
      createdAt: tx.date,
      description: tx.description,
      meta: {
        note: tx.description,
      },
    }));
    return HttpResponse.json({
      success: true,
      data: {
        balance: coins,
        entries,
        pendingBalance: 20,
        lifetimeEarned: coins + 120,
        transactions: MOCK_TRANSACTIONS,
      },
    });
  }),

  // GET /api/wallet/history
  http.get('*/api/wallet/history', () => {
    const items = MOCK_TRANSACTIONS.map((tx) => ({
      ...tx,
      id: tx.id,
      userId: 'mock-user-1',
      delta: tx.amount,
      type: tx.amount > 0 ? 'earn' : 'spend',
      reason: tx.type === 'bonus' ? 'signup_bonus' : (tx.amount > 0 ? 'task_completed' : 'task_stake'),
      balanceAfter: 120,
      createdAt: tx.date,
      description: tx.description,
      meta: {
        note: tx.description,
      },
    }));
    return HttpResponse.json({
      success: true,
      data: {
        items,
        total: items.length,
        page: 1,
        limit: 20,
        transactions: MOCK_TRANSACTIONS,
      },
    });
  }),

  // GET /api/dashboard/student
  http.get('*/api/dashboard/student', () => {
    return HttpResponse.json({
      success: true,
      data: MOCK_STUDENT_DASHBOARD,
    });
  }),

  // GET /api/notifications/unread-count
  http.get('*/api/notifications/unread-count', () => {
    const unreadCount = mockNotifications.filter((n) => !n.read).length;
    return HttpResponse.json({
      success: true,
      data: { unreadCount },
    });
  }),

  // GET /api/notifications (paginated list)
  http.get('*/api/notifications', ({ request }) => {
    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page'), 10) || 1);
    const limit = Math.max(1, parseInt(url.searchParams.get('limit'), 10) || 5);
    const totalCount = mockNotifications.length;
    const totalPages = Math.ceil(totalCount / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginated = mockNotifications.slice(startIndex, startIndex + limit);
    const unreadCount = mockNotifications.filter((n) => !n.read).length;

    return HttpResponse.json({
      success: true,
      data: {
        notifications: paginated,
        unreadCount,
        page,
        limit,
        totalPages,
        totalCount,
      },
    });
  }),

  // POST /api/notifications/:id/read
  http.post('*/api/notifications/:id/read', ({ params }) => {
    const notif = mockNotifications.find((n) => n.id === params.id);
    if (notif) notif.read = true;
    return HttpResponse.json({
      success: true,
      data: { id: params.id, read: true },
    });
  }),

  // PATCH /api/notifications/:id/read
  http.patch('*/api/notifications/:id/read', ({ params }) => {
    const notif = mockNotifications.find((n) => n.id === params.id);
    if (notif) notif.read = true;
    return HttpResponse.json({
      success: true,
      data: { id: params.id, read: true },
    });
  }),

  // POST /api/notifications/mark-all-read (legacy) & POST /api/notifications/read-all (contract)
  http.post('*/api/notifications/read-all', () => {
    mockNotifications.forEach((n) => {
      n.read = true;
    });
    return HttpResponse.json({
      success: true,
      data: { message: 'All notifications marked as read.' },
    });
  }),

  http.post('*/api/notifications/mark-all-read', () => {
    mockNotifications.forEach((n) => {
      n.read = true;
    });
    return HttpResponse.json({
      success: true,
      data: { message: 'All notifications marked as read.' },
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

  // GET /api/streak/calendar
  http.get('*/api/streak/calendar', ({ request }) => {
    const url = new URL(request.url);
    const month = url.searchParams.get('month') || '2026-11';
    const cal = getMockStreakCalendar(month);
    if (mockStreakFreezeActive) {
      cal.isFrozen = true;
      cal.freezesRemaining = 0;
    }
    return HttpResponse.json({
      success: true,
      data: cal,
    });
  }),

  // POST /api/streak/freeze
  http.post('*/api/streak/freeze', async ({ request }) => {
    if (!currentMockUser?.isPremium) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'PREMIUM_REQUIRED',
            message: 'Streak freeze is an exclusive Premium member feature.',
            details: {
              feature: 'streak_freeze',
              pricing: '7 days for 60 SkillCoins or 30 days for 150 SkillCoins',
            },
          },
        },
        { status: 403 }
      );
    }
    let body = {};
    try {
      body = await request.json();
    } catch {
      // optional body
    }
    mockStreakFreezeActive = true;
    return HttpResponse.json({
      success: true,
      data: {
        frozenDate: body?.date || '2026-11-26',
        freezeUsed: true,
        currentStreak: 5,
        longestStreak: 14,
        frozen: true,
        freezesRemaining: 0,
        message: 'Streak freeze successfully applied for today.',
      },
    });
  }),

  // GET /api/skills (Controlled vocabulary for SkillPicker)
  http.get('*/api/skills', () => {
    return HttpResponse.json({
      success: true,
      data: CONTROLLED_SKILLS,
    });
  }),

  // GET /api/students/me (Full private profile for logged-in student)
  http.get('*/api/students/me', () => {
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

  // PUT /api/students/me (Update student profile)
  http.put('*/api/students/me', async ({ request }) => {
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

    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const errors = {};

    // 1. bio validation (max 500)
    if (body.bio !== undefined) {
      if (typeof body.bio === 'string' && body.bio.length > 500) {
        errors.bio = ['Bio cannot exceed 500 characters.'];
      }
    }

    // 2. skills validation (max 15, no duplicates, controlled list only, level 1-5)
    if (body.skills !== undefined) {
      if (!Array.isArray(body.skills)) {
        errors.skills = ['Skills must be an array.'];
      } else {
        if (body.skills.length > 15) {
          errors.skills = ['You can add at most 15 skills.'];
        } else {
          const seen = new Set();
          for (const item of body.skills) {
            const skillName = typeof item === 'string' ? item : item?.skill;
            if (!skillName) continue;
            const lower = skillName.trim().toLowerCase();
            if (seen.has(lower)) {
              errors.skills = ['Duplicate skills are not allowed.'];
              break;
            }
            seen.add(lower);

            // Controlled list validation
            const inControlled = CONTROLLED_SKILLS.some(
              (s) => s.toLowerCase() === lower
            );
            if (!inControlled) {
              errors.skills = [`"${skillName}" is not in the approved skills list.`];
              break;
            }
          }
        }
      }
    }

    // 3. links validation (max 5, valid http/https URLs)
    if (body.links !== undefined) {
      if (!Array.isArray(body.links)) {
        errors.links = ['Links must be an array.'];
      } else {
        if (body.links.length > 5) {
          errors.links = ['You can add at most 5 links.'];
        } else {
          for (const link of body.links) {
            if (typeof link !== 'string' || (!link.startsWith('http://') && !link.startsWith('https://'))) {
              errors.links = ['All links must begin with http:// or https://'];
              break;
            }
            try {
              new URL(link);
            } catch {
              errors.links = ['Please provide valid URL addresses.'];
              break;
            }
          }
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Validation failed. Please correct the highlighted errors.',
            details: errors,
          },
        },
        { status: 422 }
      );
    }

    // Merge updates into currentMockUser
    currentMockUser = {
      ...currentMockUser,
      ...body,
    };

    if (body.passportPublic !== undefined && currentMockUser.id && mockPassports[currentMockUser.id]) {
      mockPassports[currentMockUser.id].isPublic = body.passportPublic;
    }

    return HttpResponse.json({
      success: true,
      data: currentMockUser,
    });
  }),

  // PATCH /api/students/me/visibility (Contract route for student privacy)
  http.patch('*/api/students/me/visibility', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    const hidden = body.hidden !== undefined ? body.hidden : body.hideFromSearch;
    const passportVisible = body.passportVisible !== undefined ? body.passportVisible : body.passportPublic;

    if (currentMockUser) {
      if (hidden !== undefined) {
        currentMockUser.hidden = hidden;
        currentMockUser.hideFromSearch = hidden;
      }
      if (passportVisible !== undefined) {
        currentMockUser.passportVisible = passportVisible;
        currentMockUser.passportPublic = passportVisible;
        if (currentMockUser.id && mockPassports[currentMockUser.id]) {
          mockPassports[currentMockUser.id].isPublic = passportVisible;
        }
      }
    }
    return HttpResponse.json({
      success: true,
      data: {
        hidden: currentMockUser?.hidden ?? false,
        passportVisible: currentMockUser?.passportVisible ?? true,
        hideFromSearch: currentMockUser?.hidden ?? false,
        passportPublic: currentMockUser?.passportVisible ?? true,
      },
    });
  }),

  // PATCH /api/profile/privacy (Mock shortcut for privacy settings)
  http.patch('*/api/profile/privacy', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    if (currentMockUser) {
      currentMockUser = { ...currentMockUser, ...body };
      if (body.passportPublic !== undefined && currentMockUser.id && mockPassports[currentMockUser.id]) {
        mockPassports[currentMockUser.id].isPublic = body.passportPublic;
      }
    }
    if (body.passportPublic !== undefined) {
      setMockCookie('sb_passport_privacy_usr_std_01', String(body.passportPublic));
      setMockCookie('sb_passport_privacy_pass_maya_01', String(body.passportPublic));
    }
    return HttpResponse.json({
      success: true,
      data: currentMockUser,
    });
  }),

  // GET /api/students/:id (Public profile for requesters & students)
  // NEVER returns email!
  http.get('*/api/students/:id', ({ params }) => {
    const { id } = params;

    let student = null;
    if (id === 'me' || (currentMockUser && currentMockUser.id === id)) {
      student = currentMockUser;
    } else if (id === MOCK_STUDENT.id) {
      student = MOCK_STUDENT;
    } else if (id === MOCK_HIDDEN_STUDENT.id) {
      student = MOCK_HIDDEN_STUDENT;
    }

    if (!student) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'This profile is private or does not exist.',
          },
        },
        { status: 404 }
      );
    }

    // Hidden profile check: if hidden and viewer is not this student, return 404 neutral message
    if (student.hideFromSearch && (!currentMockUser || currentMockUser.id !== student.id)) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'This profile is private or does not exist.',
          },
        },
        { status: 404 }
      );
    }

    // Public view only - NEVER INCLUDE EMAIL!
    const publicProfile = {
      id: student.id,
      name: student.name,
      avatarUrl: student.avatarUrl,
      bio: student.bio,
      skills: student.skills || [],
      interests: student.interests || '',
      sdgInterests: student.sdgInterests || [],
      weeklyHours: student.weeklyHours || 0,
      links: student.links || [],
      streak: student.streak || 0,
      completedTasksCount: student.completedTasksCount || 0,
      university: student.university || 'State University',
      passportId: student.passportId,
      passportPublic: student.passportPublic ?? false,
    };

    return HttpResponse.json({
      success: true,
      data: publicProfile,
    });
  }),

  // GET /api/privacy/retention (Prompt F27 & Round 1 contract alignment)
  http.get('*/api/privacy/retention', () => {
    return HttpResponse.json({
      success: true,
      data: {
        profileViews: '30 days before automatic deletion',
        chatSessions: '90 days for temporary support sessions',
        notifications: '60 days in user notification inbox',
        activeAccounts: 'Retained while account is active plus 365 days after last login',
        passportRecords: '5 years after graduation or last activity for verification',
        taskApplications: 'Deleted 30 days after task assignment concludes',
        auditLogs: '90 days for security review and anomaly detection',
        messages: '90 days after project signoff',
        retention: {
          profileViews: 30,
          chatSessions: 90,
          notifications: 60,
          account: 365,
          audit: 90,
        },
        days: {
          profileViews: 30,
          chatSessions: 90,
          notifications: 60,
          account: 365,
          audit: 90,
        },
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

  // GET /api/projects/:id/work (Prompt F21)
  http.get('*/api/projects/:id/work', ({ params }) => {
    const { id } = params;
    const work = mockWorkProjects[id];
    if (!work) {
      const p = MOCK_PROJECTS.find((proj) => proj.id === id);
      if (!p) {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'NOT_FOUND',
              message: `Project #${id} was not found.`,
            },
          },
          { status: 404 }
        );
      }
      return HttpResponse.json({
        success: true,
        data: {
          project: {
            ...p,
            currentStep: 1,
            revisionLimit: 2,
            revisionsUsed: 0,
            status: 'assigned',
          },
          submissions: [],
          feedback: { status: 'not_started', studentReview: null, requesterReview: null, isRevealed: false },
          stake: p.compensation === 'Paid' ? { status: 'held', amount: 30, required: true } : null,
        },
      });
    }

    return HttpResponse.json({
      success: true,
      data: work,
    });
  }),

  // POST /api/projects/:id/submit (Prompt F21)
  http.post('*/api/projects/:id/submit', async ({ params, request }) => {
    const { id } = params;
    const work = mockWorkProjects[id];
    if (!work) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: `Project #${id} was not found.`,
          },
        },
        { status: 404 }
      );
    }

    // Check revision limit
    if (work.project.revisionsUsed >= work.project.revisionLimit) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'REVISION_LIMIT_REACHED',
            message: `Maximum revision limit (${work.project.revisionLimit}) reached for this task. Further submissions are locked.`,
          },
        },
        { status: 400 }
      );
    }

    // Check illegal transition
    if (work.project.status !== 'assigned' && work.project.status !== 'revision_requested') {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'ILLEGAL_TRANSITION',
            message: 'This task is not in an active submission state. Please refresh the page.',
          },
        },
        { status: 400 }
      );
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (
      !body.links ||
      !Array.isArray(body.links) ||
      body.links.length === 0 ||
      !body.note ||
      typeof body.note !== 'string' ||
      !body.note.trim()
    ) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Both submission note and deliverable links are required.',
          },
        },
        { status: 400 }
      );
    }

    const newSub = {
      id: `sub_${Date.now()}`,
      submittedAt: new Date().toISOString(),
      note: body.note || '',
      links: body.links || [],
      status: 'submitted',
      requesterComment: null,
    };

    work.submissions.push(newSub);
    work.project.revisionsUsed += 1;
    work.project.status = 'submitted';
    work.project.currentStep = 2;

    return HttpResponse.json({
      success: true,
      data: {
        id: newSub.id,
        projectId: id,
        status: 'submitted',
        revisionsUsed: work.project.revisionsUsed,
        message: 'Work successfully submitted for requester review.',
      },
    });
  }),

  // POST /api/projects/:id/feedback (Prompt F21)
  http.post('*/api/projects/:id/feedback', async ({ params, request }) => {
    const { id } = params;
    const work = mockWorkProjects[id];
    if (!work) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: `Project #${id} was not found.`,
          },
        },
        { status: 404 }
      );
    }

    if (work.project.status !== 'accepted') {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'ILLEGAL_TRANSITION',
            message: 'Feedback can only be submitted for accepted tasks.',
          },
        },
        { status: 400 }
      );
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (!body.ratings || typeof body.ratings !== 'object') {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Ratings object is required.',
          },
        },
        { status: 400 }
      );
    }

    const isRequesterReview =
      body.ratings?.quality !== undefined || body.ratings?.timeliness !== undefined;

    if (isRequesterReview) {
      if (
        body.ratings.quality === undefined ||
        body.ratings.communication === undefined ||
        body.ratings.timeliness === undefined
      ) {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Requester review requires quality, communication, and timeliness ratings.',
            },
          },
          { status: 400 }
        );
      }
    } else {
      if (
        body.ratings.clarity === undefined ||
        (body.ratings.responsiveness === undefined && body.ratings.communication === undefined) ||
        body.ratings.fairness === undefined
      ) {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Student review requires clarity, responsiveness, and fairness ratings.',
            },
          },
          { status: 400 }
        );
      }
    }

    if (isRequesterReview) {
      const studentReview = work.feedback?.studentReview || {
        ratings: { clarity: 5, communication: 5, fairness: 5 },
        tags: ['Clear Scope'],
        comment: 'Great project experience.',
        submittedAt: '2026-11-04T12:00:00Z',
      };
      const requesterReview = {
        ratings: body.ratings || { quality: 5, communication: 5, timeliness: 5 },
        tags: body.tags || [],
        comment: body.comment || '',
        submittedAt: new Date().toISOString(),
      };
      work.feedback = {
        status: 'revealed',
        isRevealed: true,
        studentReview,
        requesterReview,
      };
      if (mockRequesterTaskReviews[id]) {
        mockRequesterTaskReviews[id].feedback = work.feedback;
      }
      return HttpResponse.json({
        success: true,
        data: {
          status: 'revealed',
          isRevealed: true,
          message: 'Requester review submitted. Both reviews are now revealed.',
        },
      });
    }

    work.feedback = {
      status: 'waiting_for_other',
      isRevealed: false,
      studentReview: {
        ratings: body.ratings || { clarity: 5, communication: 5, fairness: 5 },
        tags: body.tags || [],
        comment: body.comment || '',
        submittedAt: new Date().toISOString(),
      },
      requesterReview: work.feedback?.requesterReview || null,
    };

    return HttpResponse.json({
      success: true,
      data: {
        status: 'waiting_for_other',
        isRevealed: false,
        message: 'Feedback submitted successfully. Reviews will be revealed once both parties have submitted.',
      },
    });
  }),

  // GET /api/stakes/me (Prompt F21)
  http.get('*/api/stakes/me', () => {
    const stakes = Object.values(mockWorkProjects)
      .map((w) => w.stake)
      .filter(Boolean);

    return HttpResponse.json({
      success: true,
      data: {
        stakes: stakes.length > 0 ? stakes : [
          {
            id: 'stk_01',
            taskId: 'proj_03',
            taskTitle: 'Campus Solar Energy Output Dashboard Visuals',
            amount: 30,
            status: 'held',
            heldAt: '2026-11-02T14:30:00Z',
            releasedAt: null,
          },
          {
            id: 'stk_02',
            taskId: 'proj_04',
            taskTitle: 'Transcribe Biology Lab Oral History Interviews',
            amount: 30,
            status: 'released',
            heldAt: '2026-10-20T12:30:00Z',
            releasedAt: '2026-11-01T10:00:00Z',
          },
        ],
      },
    });
  }),

  // ==========================================
  // ADMIN & MODERATION CONSOLE (Prompt F23 & Live Contract)
  // ==========================================

  // GET /api/admin/orgs (contract) & GET /api/admin/organisations (legacy)
  http.get('*/api/admin/orgs', ({ request }) => {
    const url = new URL(request.url);
    const status = url.searchParams.get('status') || 'pending';

    let filtered = adminOrganisations;
    if (status && status !== 'all') {
      filtered = adminOrganisations.filter((o) => o.status === status || (status === 'verified' && o.status === 'approved'));
    }

    return HttpResponse.json({
      success: true,
      data: {
        organisations: filtered,
        total: filtered.length,
      },
    });
  }),

  http.get('*/api/admin/organisations', ({ request }) => {
    const url = new URL(request.url);
    const status = url.searchParams.get('status') || 'pending';

    let filtered = adminOrganisations;
    if (status && status !== 'all') {
      filtered = adminOrganisations.filter((o) => o.status === status || (status === 'verified' && o.status === 'approved'));
    }

    return HttpResponse.json({
      success: true,
      data: {
        organisations: filtered,
        total: filtered.length,
      },
    });
  }),

  // PATCH /api/admin/orgs/:id/verify (Contract route)
  http.patch('*/api/admin/orgs/:id/verify', async ({ params, request }) => {
    const { id } = params;
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const decision = body.decision; // 'approve' | 'reject'
    const reason = (body.reason || '').trim();

    if (!decision || (decision !== 'approve' && decision !== 'reject')) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid decision. Must be "approve" or "reject".',
          },
        },
        { status: 400 }
      );
    }

    const org = adminOrganisations.find((o) => o.id === id);
    if (!org) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Organisation verification request not found.',
          },
        },
        { status: 404 }
      );
    }

    if (decision === 'reject') {
      if (!reason) {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Rejection reason is required.',
              details: {
                reason: 'Please provide a valid reason for rejecting this organisation.',
              },
            },
          },
          { status: 400 }
        );
      }
      org.status = 'rejected';
      org.rejectionReason = reason;

      adminAuditLogs.unshift({
        id: `aud_${Date.now()}`,
        action: 'REJECTED_ORGANIZATION',
        targetType: 'organisation',
        targetId: org.id,
        targetName: org.name,
        actorName: currentMockUser?.name || 'Admin Sarah',
        actorEmail: currentMockUser?.email || 'admin@skillbridge.edu',
        details: `Rejected verification request: ${reason}`,
        timestamp: new Date().toISOString(),
      });
    } else {
      org.status = 'verified';
      org.isApproved = true;
      org.rejectionReason = null;

      adminAuditLogs.unshift({
        id: `aud_${Date.now()}`,
        action: 'APPROVED_ORGANIZATION',
        targetType: 'organisation',
        targetId: org.id,
        targetName: org.name,
        actorName: currentMockUser?.name || 'Admin Sarah',
        actorEmail: currentMockUser?.email || 'admin@skillbridge.edu',
        details: `Approved verification request for ${org.name}.`,
        timestamp: new Date().toISOString(),
      });
    }

    return HttpResponse.json({
      success: true,
      data: {
        organisation: org,
      },
    });
  }),

  // POST /api/admin/organisations/:id/approve (legacy)
  http.post('*/api/admin/organisations/:id/approve', ({ params }) => {
    const { id } = params;
    const org = adminOrganisations.find((o) => o.id === id);

    if (!org) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Organisation verification request not found.',
          },
        },
        { status: 404 }
      );
    }

    org.status = 'approved';

    adminAuditLogs.unshift({
      id: `aud_${Date.now()}`,
      action: 'APPROVED_ORGANIZATION',
      targetType: 'organisation',
      targetId: org.id,
      targetName: org.name,
      actorName: currentMockUser?.name || 'Admin Sarah',
      actorEmail: currentMockUser?.email || 'admin@skillbridge.edu',
      details: `Approved verification request for ${org.name}.`,
      timestamp: new Date().toISOString(),
    });

    return HttpResponse.json({
      success: true,
      data: {
        organisation: org,
      },
    });
  }),

  // POST /api/admin/organisations/:id/reject
  http.post('*/api/admin/organisations/:id/reject', async ({ params, request }) => {
    const { id } = params;
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const reason = (body.reason || '').trim();

    if (!reason) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Rejection reason is required.',
            details: {
              reason: 'Please provide a valid reason for rejecting this organisation.',
            },
          },
        },
        { status: 400 }
      );
    }

    const org = adminOrganisations.find((o) => o.id === id);
    if (!org) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Organisation verification request not found.',
          },
        },
        { status: 404 }
      );
    }

    org.status = 'rejected';
    org.rejectionReason = reason;

    adminAuditLogs.unshift({
      id: `aud_${Date.now()}`,
      action: 'REJECTED_ORGANIZATION',
      targetType: 'organisation',
      targetId: org.id,
      targetName: org.name,
      actorName: currentMockUser?.name || 'Admin Sarah',
      actorEmail: currentMockUser?.email || 'admin@skillbridge.edu',
      details: `Rejected organisation: ${reason}`,
      timestamp: new Date().toISOString(),
    });

    return HttpResponse.json({
      success: true,
      data: {
        organisation: org,
      },
    });
  }),

  // POST /api/reports (Contract route)
  http.post('*/api/reports', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const { targetType, targetId, reason, details, note } = body;
    const validTargetTypes = ['project', 'user', 'feedback', 'organisation'];
    const validReasons = ['spam', 'unsafe', 'misleading', 'harassment', 'other'];

    if (!targetType || !validTargetTypes.includes(targetType)) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: `targetType must be one of: ${validTargetTypes.join(', ')}`,
          },
        },
        { status: 400 }
      );
    }

    if (!targetId || typeof targetId !== 'string') {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'targetId is required.',
          },
        },
        { status: 400 }
      );
    }

    if (!reason || !validReasons.includes(reason)) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: `reason must be one of: ${validReasons.join(', ')}`,
          },
        },
        { status: 400 }
      );
    }

    const newReport = {
      id: `rep_${Date.now()}`,
      reporterId: currentMockUser?.id || 'usr_std_01',
      targetType,
      targetId,
      reason,
      details: details || note || '',
      status: 'open',
      actionBy: null,
      actionNote: null,
      actionAt: null,
      createdAt: new Date().toISOString(),
    };

    return HttpResponse.json(
      {
        success: true,
        data: newReport,
      },
      { status: 201 }
    );
  }),

  // GET /api/admin/reports?status=...
  http.get('*/api/admin/reports', ({ request }) => {
    const url = new URL(request.url);
    const status = url.searchParams.get('status') || 'all';

    let filtered = adminReports;
    if (status && status !== 'all') {
      filtered = adminReports.filter((r) => r.status === status);
    }

    return HttpResponse.json({
      success: true,
      data: {
        reports: filtered,
        total: filtered.length,
      },
    });
  }),

  // PATCH /api/admin/reports/:id (Contract route)
  http.patch('*/api/admin/reports/:id', async ({ params, request }) => {
    const { id } = params;
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const action = body.action || '';
    const note = (body.note || '').trim();

    if (!['dismiss', 'remove_content', 'suspend_user', 'warn'].includes(action)) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Action must be one of: dismiss, remove_content, suspend_user, warn.',
          },
        },
        { status: 400 }
      );
    }

    if (!note) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'An action note is required.',
            details: {
              note: 'Please provide a note or rationale for this moderation action.',
            },
          },
        },
        { status: 400 }
      );
    }

    const report = adminReports.find((r) => r.id === id);
    if (!report) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Report not found.',
          },
        },
        { status: 404 }
      );
    }

    report.status = action === 'dismiss' ? 'dismissed' : 'resolved';
    report.actionTaken = action;
    report.resolutionNote = note;

    const actionNameMap = {
      dismiss: 'DISMISS',
      warn: 'WARN',
      remove_content: 'REMOVE_CONTENT',
      suspend_user: 'SUSPEND_USER',
    };

    adminAuditLogs.unshift({
      id: `aud_${Date.now()}`,
      action: actionNameMap[action] || action.toUpperCase(),
      targetType: report.targetType,
      targetId: report.targetId,
      targetName: report.targetTitle,
      actorName: currentMockUser?.name || 'Admin Sarah',
      actorEmail: currentMockUser?.email || 'admin@skillbridge.edu',
      details: `Moderation action (${action}): ${note}`,
      timestamp: new Date().toISOString(),
    });

    return HttpResponse.json({
      success: true,
      data: {
        report,
      },
    });
  }),

  // POST /api/admin/reports/:id/action (legacy)
  http.post('*/api/admin/reports/:id/action', async ({ params, request }) => {
    const { id } = params;
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const action = body.action || '';
    const note = (body.note || '').trim();

    if (!note) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'An action note is required.',
            details: {
              note: 'Please provide a note or rationale for this moderation action.',
            },
          },
        },
        { status: 400 }
      );
    }

    const report = adminReports.find((r) => r.id === id);
    if (!report) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Report not found.',
          },
        },
        { status: 404 }
      );
    }

    report.status = action === 'dismiss' ? 'dismissed' : 'resolved';
    report.actionTaken = action;
    report.resolutionNote = note;

    const actionNameMap = {
      dismiss: 'DISMISS',
      warn: 'WARN',
      remove_content: 'REMOVE_CONTENT',
      suspend_user: 'SUSPEND_USER',
    };

    adminAuditLogs.unshift({
      id: `aud_${Date.now()}`,
      action: actionNameMap[action] || action.toUpperCase(),
      targetType: report.targetType,
      targetId: report.targetId,
      targetName: report.targetTitle,
      actorName: currentMockUser?.name || 'Admin Sarah',
      actorEmail: currentMockUser?.email || 'admin@skillbridge.edu',
      details: `Moderation action (${action}): ${note}`,
      timestamp: new Date().toISOString(),
    });

    return HttpResponse.json({
      success: true,
      data: {
        report,
      },
    });
  }),

  // GET /api/admin/audit (contract) & GET /api/admin/audit-log (legacy)
  http.get('*/api/admin/audit', ({ request }) => {
    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
    const limit = Math.max(1, parseInt(url.searchParams.get('limit') || '10', 10));

    const startIndex = (page - 1) * limit;
    const pagedLogs = adminAuditLogs.slice(startIndex, startIndex + limit);

    return HttpResponse.json({
      success: true,
      data: {
        logs: pagedLogs,
        pagination: {
          page,
          limit,
          total: adminAuditLogs.length,
          totalPages: Math.ceil(adminAuditLogs.length / limit) || 1,
        },
      },
    });
  }),

  // GET /api/admin/audit-log?page=1&limit=10
  http.get('*/api/admin/audit-log', ({ request }) => {
    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
    const limit = Math.max(1, parseInt(url.searchParams.get('limit') || '10', 10));

    const startIndex = (page - 1) * limit;
    const pagedLogs = adminAuditLogs.slice(startIndex, startIndex + limit);

    return HttpResponse.json({
      success: true,
      data: {
        logs: pagedLogs,
        pagination: {
          page,
          limit,
          total: adminAuditLogs.length,
          totalPages: Math.ceil(adminAuditLogs.length / limit) || 1,
        },
      },
    });
  }),

  // GET /api/admin/stats
  http.get('*/api/admin/stats', () => {
    return HttpResponse.json({
      success: true,
      data: {
        metrics: {
          ...MOCK_ADMIN_STATS.metrics,
          pendingVerifications: adminOrganisations.filter((o) => o.status === 'pending').length,
          resolvedReports: adminReports.filter((r) => r.status === 'resolved').length,
        },
        tasksByStatus: MOCK_ADMIN_STATS.tasksByStatus,
      },
    });
  }),

  // GET /api/admin/llm-usage
  http.get('*/api/admin/llm-usage', () => {
    return HttpResponse.json({
      success: true,
      data: MOCK_ADMIN_LLM_USAGE,
    });
  }),

  // ==========================================
  // REQUESTER SCREENS & TASK WIZARD (Prompt F22)
  // ==========================================

  // GET /api/dashboard/requester
  http.get('*/api/dashboard/requester', () => {
    return HttpResponse.json({
      success: true,
      data: {
        ...mockRequesterDashboard,
        organisation: mockRequesterOrganisation,
      },
    });
  }),

  // GET /api/orgs/me (contract) & GET /api/organisations/me (legacy)
  http.get('*/api/orgs/me', () => {
    return HttpResponse.json({
      success: true,
      data: {
        organisation: mockRequesterOrganisation,
      },
    });
  }),

  http.get('*/api/organisations/me', () => {
    return HttpResponse.json({
      success: true,
      data: {
        organisation: mockRequesterOrganisation,
      },
    });
  }),

  // POST /api/orgs (contract) & POST /api/organisations (legacy)
  http.post('*/api/orgs', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (!body.name || !body.department) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Organisation name and department are required.',
            details: {
              name: !body.name ? 'Organisation name is required.' : null,
              department: !body.department ? 'Department is required.' : null,
            },
          },
        },
        { status: 400 }
      );
    }

    mockRequesterOrganisation = {
      ...mockRequesterOrganisation,
      ...body,
      status: 'pending',
      rejectionReason: null,
    };

    return HttpResponse.json({
      success: true,
      data: {
        organisation: mockRequesterOrganisation,
      },
    });
  }),

  http.post('*/api/organisations', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (!body.name || !body.department) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Organisation name and department are required.',
            details: {
              name: !body.name ? 'Organisation name is required.' : null,
              department: !body.department ? 'Department is required.' : null,
            },
          },
        },
        { status: 400 }
      );
    }

    mockRequesterOrganisation = {
      ...mockRequesterOrganisation,
      ...body,
      status: 'pending',
      rejectionReason: null,
    };

    return HttpResponse.json({
      success: true,
      data: {
        organisation: mockRequesterOrganisation,
      },
    });
  }),

  // PUT /api/orgs/me (contract) & PUT /api/organisations/me (legacy)
  http.put('*/api/orgs/me', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (!body.name || !body.department) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Organisation name and department are required.',
            details: {
              name: !body.name ? 'Organisation name is required.' : null,
              department: !body.department ? 'Department is required.' : null,
            },
          },
        },
        { status: 400 }
      );
    }

    mockRequesterOrganisation = {
      ...mockRequesterOrganisation,
      ...body,
      status: 'pending',
      rejectionReason: null,
    };

    return HttpResponse.json({
      success: true,
      data: {
        organisation: mockRequesterOrganisation,
      },
    });
  }),

  http.put('*/api/organisations/me', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (!body.name || !body.department) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Organisation name and department are required.',
            details: {
              name: !body.name ? 'Organisation name is required.' : null,
              department: !body.department ? 'Department is required.' : null,
            },
          },
        },
        { status: 400 }
      );
    }

    mockRequesterOrganisation = {
      ...mockRequesterOrganisation,
      ...body,
      status: 'pending',
      rejectionReason: null,
    };

    return HttpResponse.json({
      success: true,
      data: {
        organisation: mockRequesterOrganisation,
      },
    });
  }),

  // POST /api/organisations/status-toggle (DEV helper for verifying Pending, Verified, Rejected)
  http.post('*/api/organisations/status-toggle', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const nextStatus = body.status || 'verified';
    mockRequesterOrganisation.status = nextStatus;
    if (nextStatus === 'rejected') {
      mockRequesterOrganisation.rejectionReason =
        body.reason || 'Missing required departmental faculty endorsement letter.';
    } else {
      mockRequesterOrganisation.rejectionReason = null;
    }

    return HttpResponse.json({
      success: true,
      data: {
        organisation: mockRequesterOrganisation,
      },
    });
  }),

  // POST /api/projects (Contract: create draft project)
  http.post('*/api/projects', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const draftTask = {
      id: body.id || `proj_draft_${Date.now()}`,
      ...body,
      status: 'draft',
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json({
      success: true,
      data: {
        task: draftTask,
        id: draftTask.id,
      },
    });
  }),

  // PUT /api/projects/:id (Contract: update draft or project)
  http.put('*/api/projects/:id', async ({ params, request }) => {
    const { id } = params;
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const updatedTask = {
      id,
      ...body,
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json({
      success: true,
      data: {
        task: updatedTask,
        id,
      },
    });
  }),

  // POST /api/projects/:id/publish (Contract: publish project)
  http.post('*/api/projects/:id/publish', async ({ params, request }) => {
    const { id } = params;
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const publishedTask = {
      id,
      ...body,
      status: 'open',
      publishedAt: new Date().toISOString(),
    };

    mockPublishedTasks.push(publishedTask);
    mockRequesterDashboard.activeTasks.unshift({
      id: publishedTask.id,
      title: publishedTask.title || 'Untitled Task',
      status: 'open',
      assignedStudent: null,
      applicantsCount: 0,
      revisionsUsed: 0,
      revisionLimit: Number(publishedTask.revisionLimit) || 2,
      dueDate: publishedTask.dueDate,
      compensation: publishedTask.compensation || 'Volunteer',
      rewardCoins: publishedTask.rewardCoins || 20,
      effort: publishedTask.effort,
    });

    return HttpResponse.json(
      {
        success: true,
        data: {
          task: publishedTask,
          message: 'Task published successfully to campus discovery board.',
        },
      },
      { status: 200 }
    );
  }),

  // POST /api/projects/draft (legacy)
  http.post('*/api/projects/draft', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const draftTask = {
      id: body.id || `proj_draft_${Date.now()}`,
      ...body,
      status: 'draft',
      updatedAt: new Date().toISOString(),
    };

    return HttpResponse.json({
      success: true,
      data: {
        task: draftTask,
      },
    });
  }),

  // POST /api/projects/publish (legacy)
  http.post('*/api/projects/publish', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const errors = {};
    if (!body.title || body.title.trim().length < 5) {
      errors.title = 'Title is required and must be at least 5 characters.';
    }
    if (!body.deliverable || body.deliverable.trim().length < 10) {
      errors.deliverable = 'Deliverable description is required (at least 10 characters).';
    }
    if (!body.criteria || !Array.isArray(body.criteria) || body.criteria.filter((c) => c && c.text && c.text.trim()).length === 0) {
      errors.criteria = 'At least one verifiable acceptance criterion is required.';
    }
    if (!body.skills || !Array.isArray(body.skills) || body.skills.length === 0) {
      errors.skills = 'At least one skill must be assigned to this task.';
    }
    if (!body.effort) {
      errors.effort = 'Estimated effort in hours is required.';
    }
    if (!body.dueDate) {
      errors.dueDate = 'Due date is required.';
    }

    if (Object.keys(errors).length > 0) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Scope Clarity Card validation failed.',
            details: errors,
          },
        },
        { status: 400 }
      );
    }

    const publishedTask = {
      id: body.id || `proj_${Date.now()}`,
      ...body,
      status: 'open',
      publishedAt: new Date().toISOString(),
    };

    mockPublishedTasks.push(publishedTask);
    mockRequesterDashboard.activeTasks.unshift({
      id: publishedTask.id,
      title: publishedTask.title,
      status: 'open',
      assignedStudent: null,
      applicantsCount: 0,
      revisionsUsed: 0,
      revisionLimit: Number(publishedTask.revisionLimit) || 2,
      dueDate: publishedTask.dueDate,
      compensation: publishedTask.compensation || 'Volunteer',
      rewardCoins: publishedTask.rewardCoins || 20,
      effort: publishedTask.effort,
    });

    return HttpResponse.json(
      {
        success: true,
        data: {
          task: publishedTask,
          message: 'Task published successfully to campus discovery board.',
        },
      },
      { status: 201 }
    );
  }),

  // POST /api/ai/scope-card
  http.post('*/api/ai/scope-card', async ({ request }) => {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const promptText = (body.text || body.prompt || '').trim();
    if (!promptText) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Unstructured text is required to generate a scope card.',
          },
        },
        { status: 400 }
      );
    }
    
    // Provide intelligent contextual Scope Card based on prompt
    const generated = {
      title: promptText.length > 10
        ? promptText.slice(0, 45).replace(/^[a-z]/, (c) => c.toUpperCase()).trim()
        : 'Digitize Campus Herbarium Botanical Specimens',
      category: 'Research Initiative',
      deliverable: 'High-resolution 600 DPI scans and accompanying standardized metadata CSV spreadsheet.',
      criteria: [
        { id: 'crit-ai-1', text: 'Specimen barcode visible in lower-right margin of scan' },
        { id: 'crit-ai-2', text: 'Species Latin binomial and collection date accurately entered in CSV' },
      ],
      skills: [
        { name: 'Research', level: 'Level 2', weight: 'primary' },
        { name: 'Data Entry', level: 'Level 1', weight: 'secondary' },
      ],
      effort: '5 hours',
      dueDate: '2026-11-28',
      compensation: 'Volunteer',
      rewardCoins: 25,
      revisionLimit: 2,
      isGreen: true,
      sdg: {
        number: 15,
        name: 'Life on Land',
        label: 'SDG 15: Life on Land',
      },
      needsInput: ['criteria', 'effort'],
      aiRationale:
        'Extracted key requirements from your paragraph. Please confirm the acceptance criteria and estimated student effort.',
    };

    return HttpResponse.json({
      success: true,
      data: {
        card: generated,
        ...generated,
        needsInput: ['dueDate', 'criteria', 'effort'],
        droppedSkills: [],
      },
    });
  }),

  // GET /api/projects/:id/applications (Contract) & GET /api/projects/:id/applicants (legacy)
  http.get('*/api/projects/:id/applications', ({ params }) => {
    const { id } = params;
    const applicants = mockApplicantsMap[id] || [
      {
        id: 'app_default_01',
        studentId: 'usr_std_boosted',
        name: 'Jordan Rivera',
        email: 'jordan.rivera@skillbridge.edu',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        appliedAt: '2026-11-04T12:00:00Z',
        isBoosted: true,
        match: {
          percentage: 94,
          reasons: ['Figma Level 2 match', 'Graphic Design Level 3', 'Previous Peer Support flyer design'],
        },
        note: 'I designed the mental health club orientation guide last semester and would love to build this flyer with accessible contrast!',
      },
      {
        id: 'app_default_02',
        studentId: 'usr_std_01',
        name: 'Maya Lin',
        email: 'student@skillbridge.edu',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
        appliedAt: '2026-11-04T10:00:00Z',
        isBoosted: false,
        match: {
          percentage: 82,
          reasons: ['Figma Level 1 match', 'High reliability score'],
        },
        note: 'Experienced with graphic layout in Figma and accessible typography formatting.',
      },
    ];

    const sorted = [...applicants].sort((a, b) => (b.isBoosted ? 1 : 0) - (a.isBoosted ? 1 : 0));

    return HttpResponse.json({
      success: true,
      data: {
        taskId: id,
        taskTitle: 'Design Flyer for Mental Health Peer Support',
        status: 'open',
        applicants: sorted,
      },
    });
  }),

  // PATCH /api/applications/:id (Contract route for select/reject)
  http.patch('*/api/applications/:id', async ({ params, request }) => {
    const { id } = params;
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const action = body.action; // 'select' | 'reject'
    if (!action || (action !== 'select' && action !== 'reject')) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid action. Must be "select" or "reject".',
          },
        },
        { status: 400 }
      );
    }

    if (id === 'proj_already_assigned' || body.taskId === 'proj_already_assigned') {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'TASK_ALREADY_ASSIGNED',
            message: 'This task has already been assigned to another student.',
          },
        },
        { status: 409 }
      );
    }

    if (action === 'reject') {
      return HttpResponse.json({
        success: true,
        data: {
          id,
          status: 'rejected',
          message: 'Applicant declined.',
        },
      });
    }

    return HttpResponse.json({
      success: true,
      data: {
        id,
        status: 'selected',
        message: 'Task successfully assigned to student.',
      },
    });
  }),

  // GET /api/projects/:id/applicants (legacy)
  http.get('*/api/projects/:id/applicants', ({ params }) => {
    const { id } = params;
    const applicants = mockApplicantsMap[id] || [
      {
        id: 'app_default_01',
        studentId: 'usr_std_boosted',
        name: 'Jordan Rivera',
        email: 'jordan.rivera@skillbridge.edu',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        appliedAt: '2026-11-04T12:00:00Z',
        isBoosted: true,
        match: {
          percentage: 94,
          reasons: ['Figma Level 2 match', 'Graphic Design Level 3', 'Previous Peer Support flyer design'],
        },
        note: 'I designed the mental health club orientation guide last semester and would love to build this flyer with accessible contrast!',
      },
      {
        id: 'app_default_02',
        studentId: 'usr_std_01',
        name: 'Maya Lin',
        email: 'student@skillbridge.edu',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
        appliedAt: '2026-11-04T10:00:00Z',
        isBoosted: false,
        match: {
          percentage: 82,
          reasons: ['Figma Level 1 match', 'High reliability score'],
        },
        note: 'Experienced with graphic layout in Figma and accessible typography formatting.',
      },
    ];

    // Ensure boosted applicants appear first
    const sorted = [...applicants].sort((a, b) => (b.isBoosted ? 1 : 0) - (a.isBoosted ? 1 : 0));

    return HttpResponse.json({
      success: true,
      data: {
        taskId: id,
        taskTitle: 'Design Flyer for Mental Health Peer Support',
        status: 'open',
        applicants: sorted,
      },
    });
  }),

  // POST /api/projects/:id/assign
  http.post('*/api/projects/:id/assign', async ({ params, request }) => {
    const { id } = params;
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    if (id === 'proj_already_assigned') {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'TASK_ALREADY_ASSIGNED',
            message: 'This task has already been assigned to another student.',
          },
        },
        { status: 409 }
      );
    }

    // Assign student
    const studentId = body.studentId;
    return HttpResponse.json({
      success: true,
      data: {
        taskId: id,
        assignedStudentId: studentId,
        status: 'assigned',
        message: 'Task successfully assigned to student.',
      },
    });
  }),

  // POST /api/projects/:id/applicants/:studentId/reject
  http.post('*/api/projects/:id/applicants/:studentId/reject', ({ params }) => {
    const { id, studentId } = params;
    if (mockApplicantsMap[id]) {
      mockApplicantsMap[id] = mockApplicantsMap[id].filter((a) => a.studentId !== studentId);
    }

    return HttpResponse.json({
      success: true,
      data: {
        studentId,
        status: 'rejected',
        message: 'Applicant declined.',
      },
    });
  }),

  // GET /api/projects/:id/submissions (Contract route)
  http.get('*/api/projects/:id/submissions', ({ params }) => {
    const { id } = params;
    const work = mockWorkProjects[id];
    const reviewState = mockRequesterTaskReviews[id];

    const submissions = work?.submissions || [
      {
        id: 'sub_review_01',
        projectId: id,
        studentId: 'usr_std_02',
        studentName: 'Elena Rostova',
        revisionNo: 1,
        submittedAt: '2026-11-05T14:30:00Z',
        createdAt: '2026-11-05T14:30:00Z',
        note: 'Updated graph axes with kWh labels and adjusted color contrast according to feedback.',
        links: [
          { label: 'Interactive Dashboard Preview', url: 'https://dataviz.campus.edu/solar-v2' },
          { label: 'Cleaned Dataset CSV', url: 'https://drive.google.com/file/d/solar-data' },
        ],
        isLate: false,
        status: reviewState?.status === 'accepted' ? 'accepted' : 'submitted',
      },
    ];

    return HttpResponse.json({
      success: true,
      data: submissions,
    });
  }),

  // PATCH /api/submissions/:id (Contract route for accept & revision)
  http.patch('*/api/submissions/:id', async ({ params, request }) => {
    const { id } = params;
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const action = body.action; // 'accept' | 'request_revision'
    const comment = (body.comment || '').trim();

    if (!action || (action !== 'accept' && action !== 'request_revision')) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid action. Must be "accept" or "request_revision".',
          },
        },
        { status: 400 }
      );
    }

    // Update mock reviews and work state for the target project
    const taskKey = id.startsWith('sub_') ? 'proj_03' : id;
    if (mockRequesterTaskReviews[taskKey]) {
      mockRequesterTaskReviews[taskKey].status = action === 'accept' ? 'accepted' : 'revision_requested';
      if (action === 'request_revision') {
        mockRequesterTaskReviews[taskKey].revisionsUsed =
          (mockRequesterTaskReviews[taskKey].revisionsUsed || 0) + 1;
      }
    }
    if (mockWorkProjects[taskKey]) {
      mockWorkProjects[taskKey].project.status = action === 'accept' ? 'accepted' : 'revision_requested';
      if (action === 'accept') {
        mockWorkProjects[taskKey].project.currentStep = 4;
      }
    }

    if (action === 'request_revision') {
      if (!comment) {
        return HttpResponse.json(
          {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'A feedback comment is required when requesting a revision.',
            },
          },
          { status: 400 }
        );
      }

      return HttpResponse.json({
        success: true,
        data: {
          id,
          status: 'revision_requested',
          requesterComment: comment,
          message: 'Revision requested from student.',
        },
      });
    }

    return HttpResponse.json({
      success: true,
      data: {
        id,
        status: 'accepted',
        decidedAt: new Date().toISOString(),
        message: 'Deliverable accepted.',
      },
    });
  }),

  // GET /api/projects/:id/feedback (Contract route)
  http.get('*/api/projects/:id/feedback', ({ params }) => {
    const { id } = params;
    const work = mockWorkProjects[id];
    const reviewState = mockRequesterTaskReviews[id];

    return HttpResponse.json({
      success: true,
      data: {
        revealed: false,
        myFeedback: reviewState?.feedback || work?.feedback || null,
        counterpartSubmitted: true,
        counterpartFeedback: null,
      },
    });
  }),

  // GET /api/projects/:id/review (legacy)
  http.get('*/api/projects/:id/review', ({ params }) => {
    const { id } = params;
    const work = mockWorkProjects[id];
    const reviewState = mockRequesterTaskReviews[id];

    return HttpResponse.json({
      success: true,
      data: {
        task: {
          id,
          title: work?.project?.title || 'Campus Solar Energy Output Dashboard Visuals',
          status: reviewState?.status || (work?.project?.status === 'accepted' ? 'under_review' : work?.project?.status) || 'under_review',
          revisionLimit: reviewState?.revisionLimit ?? work?.project?.revisionLimit ?? 2,
          revisionsUsed: reviewState?.revisionsUsed ?? work?.project?.revisionsUsed ?? 1,
          deliverable:
            work?.project?.deliverable ||
            'Interactive dashboard component showing daily kWh output and discrepancy summaries.',
          compensation: work?.project?.compensation || 'Paid',
          paidAmount: 60,
          rewardCoins: 40,
        },
        student: {
          id: 'usr_std_02',
          name: 'Elena Rostova',
          email: 'elena.rostova@skillbridge.edu',
          avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
        },
        latestSubmission: {
          id: 'sub_review_01',
          submittedAt: '2026-11-05T14:30:00Z',
          note: 'Updated graph axes with kWh labels and adjusted color contrast according to feedback.',
          links: [
            { label: 'Interactive Dashboard Preview', url: 'https://dataviz.campus.edu/solar-v2' },
            { label: 'Cleaned Dataset CSV', url: 'https://drive.google.com/file/d/solar-data' },
          ],
        },
        feedback: reviewState?.feedback || work?.feedback || {
          status: 'not_started',
          isRevealed: false,
        },
      },
    });
  }),

  // POST /api/projects/:id/accept
  http.post('*/api/projects/:id/accept', ({ params }) => {
    const { id } = params;
    if (mockRequesterTaskReviews[id]) {
      mockRequesterTaskReviews[id].status = 'accepted';
    }
    if (mockWorkProjects[id]) {
      mockWorkProjects[id].project.status = 'accepted';
      mockWorkProjects[id].project.currentStep = 4;
    }

    return HttpResponse.json({
      success: true,
      data: {
        taskId: id,
        status: 'accepted',
        message: 'Deliverable accepted. Please leave two-way feedback.',
      },
    });
  }),

  // POST /api/projects/:id/request-revision
  http.post('*/api/projects/:id/request-revision', async ({ params, request }) => {
    const { id } = params;
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const comment = (body.comment || '').trim();
    if (!comment) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'A feedback comment is required when requesting a revision.',
          },
        },
        { status: 400 }
      );
    }

    const work = mockWorkProjects[id] || { project: { revisionLimit: 2, revisionsUsed: 1 } };
    if (work.project.revisionsUsed >= work.project.revisionLimit) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'REVISION_LIMIT_REACHED',
            message: 'Maximum revision limit reached for this task.',
          },
        },
        { status: 400 }
      );
    }

    work.project.revisionsUsed += 1;
    work.project.status = 'revision_requested';
    if (mockRequesterTaskReviews[id]) {
      mockRequesterTaskReviews[id].revisionsUsed += 1;
      mockRequesterTaskReviews[id].status = 'revision_requested';
    }

    return HttpResponse.json({
      success: true,
      data: {
        taskId: id,
        status: 'revision_requested',
        revisionsUsed: work.project.revisionsUsed,
        revisionsLeft: work.project.revisionLimit - work.project.revisionsUsed,
        message: 'Revision requested from student.',
      },
    });
  }),


  // GET /api/passport/:userId/pdf (Prompt F24)
  http.get('*/api/passport/:userId/pdf', ({ params }) => {
    const { userId } = params;
    const targetId = userId === 'me' ? currentMockUser?.id || 'usr_std_01' : userId;
    const passport =
      mockPassports[targetId] ||
      Object.values(mockPassports).find(
        (p) => p.id === targetId || p.userId === targetId || p.student?.id === targetId
      );

    if (!passport) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Impact passport record was not found.',
          },
        },
        { status: 404 }
      );
    }

    const isOwner =
      currentMockUser?.id === passport.userId ||
      currentMockUser?.passportId === passport.id ||
      userId === 'me';

    if (!passport.isPublic && !isOwner) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'PASSPORT_PRIVATE',
            message: 'This passport is private.',
          },
        },
        { status: 403 }
      );
    }

    const pdfData = new TextEncoder().encode(
      `%PDF-1.4\n%SkillBridge Verified Impact Passport: ${passport.student.name}\n%%EOF`
    );

    return new HttpResponse(pdfData, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="skillbridge-passport-${passport.userId}.pdf"`,
      },
    });
  }),

  // GET /api/passport/:userId (Prompt F24)
  http.get('*/api/passport/:userId', ({ params }) => {
    const { userId } = params;
    const targetId = userId === 'me' ? currentMockUser?.id || 'usr_std_01' : userId;
    const passport =
      mockPassports[targetId] ||
      Object.values(mockPassports).find(
        (p) => p.id === targetId || p.userId === targetId || p.student?.id === targetId
      );

    if (!passport) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Impact passport record was not found.',
          },
        },
        { status: 404 }
      );
    }

    const isOwner =
      currentMockUser?.id === passport.userId ||
      currentMockUser?.passportId === passport.id ||
      targetId === 'me' ||
      params.userId === 'me';

    let isPassportPublic = passport.isPublic;

    const persisted =
      getMockCookie(`sb_passport_privacy_${passport.userId}`) ||
      getMockCookie(`sb_passport_privacy_${passport.id}`);
    if (persisted !== null) {
      isPassportPublic = persisted === 'true';
    }

    if (!isPassportPublic && !isOwner) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'PASSPORT_PRIVATE',
            message: 'This passport is private.',
          },
        },
        { status: 403 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: {
        ...passport,
        isPublic: isPassportPublic,
        isOwner,
      },
    });
  }),



  // PROMPT F25: Premium Screens & Panels Endpoints
  // =========================================================================

  // GET /api/premium/pricing
  http.get('*/api/premium/pricing', () => {
    const coins = mockWalletBalance !== null ? mockWalletBalance : currentMockUser?.coins ?? 120;
    return HttpResponse.json({
      success: true,
      data: {
        plans: [
          {
            plan: '7d',
            days: 7,
            coins: ECONOMY.PREMIUM_7_DAYS_COST,
            description: '7-day premium access',
            id: '7_days',
            name: '7-Day Sprint Pass',
            duration: '7 days',
            cost: ECONOMY.PREMIUM_7_DAYS_COST,
            badge: 'Popular',
          },
          {
            plan: '30d',
            days: 30,
            coins: ECONOMY.PREMIUM_30_DAYS_COST,
            description: '30-day premium access',
            id: '30_days',
            name: '30-Day Semester Pass',
            duration: '30 days',
            cost: ECONOMY.PREMIUM_30_DAYS_COST,
            badge: 'Best Value',
          },
        ],
        features: [
          { key: 'explainable_match', name: 'Explainable Match', description: 'AI and breakdown for task matches' },
          { key: 'profile_views', name: 'Profile Views', description: 'See who viewed your student profile' },
          { key: 'proposal_helper', name: 'Proposal Helper', description: 'AI assistant for drafting task proposals' },
          { key: 'analytics', name: 'Analytics', description: 'In-depth performance and activity analytics' },
          { key: 'roadmap', name: 'Roadmap', description: 'Personalised skill and learning roadmap' },
          { key: 'resume', name: 'Resume Generator', description: 'Export verified skill and experience resume' },
          { key: 'saved_searches', name: 'Saved Searches', description: 'Save search filters and get alerts' },
          { key: 'team_tasks', name: 'Team Tasks', description: 'Collaborate with peers on team tasks' },
          { key: 'streak_freeze', name: 'Streak Freeze', description: 'Protect your active streak during missed days' },
          { key: 'early_access', name: 'Early Access', description: '6-hour early access window to newly published tasks' },
        ],
        balance: coins,
        disclaimer: PRICING_COPY.NO_CASH_VALUE,
      },
    });
  }),

  // POST /api/premium/purchase
  http.post('*/api/premium/purchase', async ({ request }) => {
    const idempotencyKey =
      request.headers.get('Idempotency-Key') || request.headers.get('idempotency-key');

    // Idempotency: return existing result if key was previously executed
    if (idempotencyKey && mockPurchasesByIdempotencyKey.has(idempotencyKey)) {
      return HttpResponse.json({
        success: true,
        data: mockPurchasesByIdempotencyKey.get(idempotencyKey),
      });
    }

    const body = await request.json().catch(() => ({}));
    const rawPlan = body?.plan || body?.planId || '7d';
    const is30 = rawPlan === '30d' || rawPlan === '30_days';
    const planId = is30 ? '30_days' : '7_days';
    const cost = is30 ? ECONOMY.PREMIUM_30_DAYS_COST : ECONOMY.PREMIUM_7_DAYS_COST;
    const days = is30 ? 30 : 7;

    const currentCoins =
      mockWalletBalance !== null ? mockWalletBalance : currentMockUser?.coins ?? 120;

    // Check coin balance sufficiency
    if (currentCoins < cost) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'INSUFFICIENT_COINS',
            message: `You need ${cost} SkillCoins for this pass, but you currently have ${currentCoins} coins. Complete micro-tasks to earn more!`,
            details: {
              required: cost,
              available: currentCoins,
              planId,
            },
          },
        },
        { status: 409 }
      );
    }

    // Deduct coins & activate premium
    const remaining = currentCoins - cost;
    mockWalletBalance = remaining;
    if (currentMockUser) {
      currentMockUser.coins = remaining;
      currentMockUser.isPremium = true;
      currentMockUser.premiumUntil = new Date(Date.now() + days * 86400000).toISOString();
      currentMockUser.premiumExpiresAt = currentMockUser.premiumUntil;
      setMockCookie('sb_mock_user', JSON.stringify(currentMockUser));
    }

    const responseData = {
      success: true,
      isPremium: true,
      premiumUntil: currentMockUser?.premiumUntil,
      premiumExpiresAt: currentMockUser?.premiumExpiresAt,
      coinsDeducted: cost,
      remainingBalance: remaining,
      message: 'SkillBridge Premium pass activated successfully! All premium features are unlocked.',
    };

    if (idempotencyKey) {
      mockPurchasesByIdempotencyKey.set(idempotencyKey, responseData);
    }

    return HttpResponse.json({
      success: true,
      data: responseData,
    });
  }),

  // POST /api/premium/mock-toggle
  http.post('*/api/premium/mock-toggle', () => {
    if (currentMockUser) {
      currentMockUser.isPremium = !currentMockUser.isPremium;
      if (currentMockUser.isPremium) {
        currentMockUser.premiumUntil = new Date(Date.now() + 30 * 86400000).toISOString();
        currentMockUser.premiumExpiresAt = currentMockUser.premiumUntil;
      } else {
        currentMockUser.premiumUntil = null;
        currentMockUser.premiumExpiresAt = null;
      }
    }
    return HttpResponse.json({
      success: true,
      data: {
        isPremium: Boolean(currentMockUser?.isPremium),
        premiumUntil: currentMockUser?.premiumUntil,
      },
    });
  }),

  // GET /api/insights/profile-views/summary (Contract route)
  http.get('*/api/insights/profile-views/summary', () => {
    return HttpResponse.json({
      success: true,
      data: {
        count7d: 14,
        count30d: 52,
        isLocked: false,
        locked: false,
      },
    });
  }),

  // GET /api/insights/profile-views (Contract route)
  http.get('*/api/insights/profile-views', () => {
    return HttpResponse.json({
      success: true,
      data: {
        items: MOCK_PROFILE_VIEWS.views || [],
        total: MOCK_PROFILE_VIEWS.views?.length || 0,
        page: 1,
        limit: 20,
      },
    });
  }),

  // GET /api/profile/views (legacy)
  http.get('*/api/profile/views', () => {
    return HttpResponse.json({
      success: true,
      data: MOCK_PROFILE_VIEWS,
    });
  }),

  // GET /api/insights/analytics (Contract route)
  http.get('*/api/insights/analytics', () => {
    return HttpResponse.json({
      success: true,
      data: MOCK_ANALYTICS,
    });
  }),

  // GET /api/analytics (legacy)
  http.get('*/api/analytics', () => {
    return HttpResponse.json({
      success: true,
      data: MOCK_ANALYTICS,
    });
  }),

  // POST /api/ai/roadmap (Contract route)
  http.post('*/api/ai/roadmap', () => {
    return HttpResponse.json({
      success: true,
      data: MOCK_ROADMAP,
    });
  }),

  // GET /api/skills/roadmap (legacy)
  http.get('*/api/skills/roadmap', () => {
    return HttpResponse.json({
      success: true,
      data: MOCK_ROADMAP,
    });
  }),

  // POST /api/ai/proposal (Contract route)
  http.post('*/api/ai/proposal', async () => {
    if (!currentMockUser?.isPremium) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'PREMIUM_REQUIRED',
            message: 'AI proposal assistant requires an active SkillBridge Premium pass.',
            details: {
              feature: 'AI Proposal Writing Assistant',
              price: ECONOMY.PREMIUM_7_DAYS_COST,
            },
          },
        },
        { status: 403 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: {
        draft:
          "Hi! I am eager to contribute to this micro-task. Having completed related coursework in data management and verified tasks on my Impact Passport, I am confident in delivering clean, accessible work well before the deadline. Looking forward to collaborating!",
        source: 'ai',
      },
    });
  }),

  // POST /api/ai/proposal-helper (legacy)
  http.post('*/api/ai/proposal-helper', async () => {
    if (!currentMockUser?.isPremium) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'PREMIUM_REQUIRED',
            message: 'AI proposal assistant requires an active SkillBridge Premium pass.',
            details: {
              feature: 'AI Proposal Writing Assistant',
              price: ECONOMY.PREMIUM_7_DAYS_COST,
            },
          },
        },
        { status: 403 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: {
        draft:
          "Hi! I am eager to contribute to this micro-task. Having completed related coursework in data management and verified tasks on my Impact Passport, I am confident in delivering clean, accessible work well before the deadline. Looking forward to collaborating!",
      },
    });
  }),

  // POST /api/ai/resume (Contract route)
  http.post('*/api/ai/resume', async () => {
    if (!currentMockUser?.isPremium) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'PREMIUM_REQUIRED',
            message:
              'Resume & LinkedIn bullet generator requires an active SkillBridge Premium pass.',
            details: {
              feature: 'Resume & LinkedIn Generator',
            },
          },
        },
        { status: 403 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: {
        resumeBullets:
          "• Engineered accessible campus audit visualization for BMS Sustainability Council using React and Tailwind CSS, reducing reporting turnaround by 40% (SDG 12).\n• Collaborated with campus faculty lead to deliver fixed-scope micro-deliverable within 6 estimated hours, earning verified 5-star rating on Impact Passport.\n• Implemented responsive UI components adhering strictly to WCAG 2.2 AA accessibility standards across 10+ campus testing devices.",
        linkedinSummary:
          "Active student contributor on SkillBridge building verified campus software and sustainability tools. Experienced in React, accessible frontend architecture, and UN SDG community alignment. Impact Passport verified across multiple campus organisations.",
        source: 'ai',
      },
    });
  }),

  // POST /api/ai/resume-generator (legacy)
  http.post('*/api/ai/resume-generator', async () => {
    if (!currentMockUser?.isPremium) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'PREMIUM_REQUIRED',
            message:
              'Resume & LinkedIn bullet generator requires an active SkillBridge Premium pass.',
            details: {
              feature: 'Resume & LinkedIn Generator',
            },
          },
        },
        { status: 403 }
      );
    }

    return HttpResponse.json({
      success: true,
      data: {
        resumeBullets:
          "• Engineered accessible campus audit visualization for BMS Sustainability Council using React and Tailwind CSS, reducing reporting turnaround by 40% (SDG 12).\n• Collaborated with campus faculty lead to deliver fixed-scope micro-deliverable within 6 estimated hours, earning verified 5-star rating on Impact Passport.\n• Implemented responsive UI components adhering strictly to WCAG 2.2 AA accessibility standards across 10+ campus testing devices.",
        linkedinSummary:
          "Active student contributor on SkillBridge building verified campus software and sustainability tools. Experienced in React, accessible frontend architecture, and UN SDG community alignment. Impact Passport verified across multiple campus organisations.",
      },
    });
  }),

  // GET /api/saved-searches (Contract route)
  http.get('*/api/saved-searches', () => {
    return HttpResponse.json({
      success: true,
      data: mockSavedSearches,
    });
  }),

  // POST /api/saved-searches (Contract route)
  http.post('*/api/saved-searches', async ({ request }) => {
    if (!currentMockUser?.isPremium && mockSavedSearches.length >= 1) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'PREMIUM_REQUIRED',
            message:
              'Free students can save 1 search. Upgrade to Premium for unlimited saved searches and instant notifications.',
            details: {
              feature: 'Unlimited Saved Searches & Alerts',
            },
          },
        },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const newSearch = {
      id: `search_${Date.now()}`,
      name: body.name || 'Custom Search',
      query: body.query || '',
      alerts: Boolean(body.alerts),
      createdAt: new Date().toISOString(),
    };

    mockSavedSearches.push(newSearch);

    return HttpResponse.json(
      {
        success: true,
        data: newSearch,
      },
      { status: 201 }
    );
  }),

  // PATCH /api/saved-searches/:id (Contract route)
  http.patch('*/api/saved-searches/:id', async ({ params, request }) => {
    const { id } = params;
    const body = await request.json().catch(() => ({}));
    const search = mockSavedSearches.find((s) => s.id === id);
    if (!search) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: 'Saved search not found.',
          },
        },
        { status: 404 }
      );
    }
    Object.assign(search, body);
    return HttpResponse.json({
      success: true,
      data: search,
    });
  }),

  // DELETE /api/saved-searches/:id (Contract route)
  http.delete('*/api/saved-searches/:id', ({ params }) => {
    const { id } = params;
    mockSavedSearches = mockSavedSearches.filter((s) => s.id !== id);
    return HttpResponse.json({
      success: true,
      data: { id },
    });
  }),

  // GET /api/tasks/saved-searches (legacy)
  http.get('*/api/tasks/saved-searches', () => {
    return HttpResponse.json({
      success: true,
      data: mockSavedSearches,
    });
  }),

  // POST /api/tasks/saved-searches (legacy)
  http.post('*/api/tasks/saved-searches', async ({ request }) => {
    if (!currentMockUser?.isPremium && mockSavedSearches.length >= 1) {
      return HttpResponse.json(
        {
          success: false,
          error: {
            code: 'PREMIUM_REQUIRED',
            message:
              'Free students can save 1 search. Upgrade to Premium for unlimited saved searches and instant notifications.',
            details: {
              feature: 'Unlimited Saved Searches & Alerts',
            },
          },
        },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const newSearch = {
      id: `search_${Date.now()}`,
      name: body.name || 'Custom Search',
      query: body.query || '',
      alerts: Boolean(body.alerts),
      createdAt: new Date().toISOString(),
    };

    mockSavedSearches.push(newSearch);

    return HttpResponse.json(
      {
        success: true,
        data: newSearch,
      },
      { status: 201 }
    );
  }),

  // DELETE /api/tasks/saved-searches/:id (legacy)
  http.delete('*/api/tasks/saved-searches/:id', ({ params }) => {
    const { id } = params;
    mockSavedSearches = mockSavedSearches.filter((s) => s.id !== id);
    return HttpResponse.json({
      success: true,
      data: { id },
    });
  }),
];

