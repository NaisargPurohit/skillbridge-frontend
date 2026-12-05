import faqData from '../../../content/faq.json';
import { ECONOMY } from '../../../config/economy.js';

const GENERIC_REFUSAL_PREFIX =
  'i cannot provide medical, legal, financial, or tax advice.';

const GENERIC_ECHO_PREFIX = 'here to help with skillbridge campus micro-work!';

const DEFAULT_GREETING_CHIPS = [
  'How do SkillCoins work?',
  'What is the Impact Passport?',
  'How do I get Premium?',
];

const SENSITIVE_KEYWORDS = [
  'medical',
  'medicine',
  'pain',
  'paracetamol',
  'legal',
  'lawyer',
  'lawsuit',
  'sue',
  'defamation',
  'prescription',
  'financial',
  'tax',
  'taxes',
  'cryptocurrency',
  'crypto',
  'loan',
  'futures',
  'savings',
  'black money',
  'settle',
  'doctor',
  'invest',
  'investment',
  'stocks',
  'stock market',
  'trading',
];

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'can',
  'do',
  'does',
  'for',
  'from',
  'get',
  'how',
  'i',
  'in',
  'is',
  'it',
  'me',
  'my',
  'of',
  'on',
  'or',
  'should',
  'tell',
  'the',
  'this',
  'that',
  'to',
  'what',
  'when',
  'where',
  'who',
  'why',
  'with',
  'you',
  'your',
]);

const PRODUCT_FACTS = [
  {
    id: 'fact-what-is-skillbridge',
    question: 'What is SkillBridge?',
    keywords: ['skillbridge', 'platform', 'campus', 'microwork', 'micro', 'work', 'about'],
    answer: `SkillBridge connects students with verified campus organisations for short, fixed-scope micro-work tasks. You receive ${ECONOMY.INITIAL_WELCOME_COINS} SkillCoins on signup, earn +${ECONOMY.TASK_COMPLETED_REWARD} per completed task, and build a verified Impact Passport.`,
  },
  {
    id: 'fact-skillcoins-overview',
    question: 'How do SkillCoins work?',
    keywords: [
      'skillcoin',
      'skillcoins',
      'coin',
      'coins',
      'wallet',
      'economy',
      'bonus',
      'stake',
      'cash',
      'value',
      'work',
    ],
    answer: `SkillCoins are virtual points with zero cash value (never bought or traded). You get ${ECONOMY.INITIAL_WELCOME_COINS} SkillCoins on signup, earn +${ECONOMY.TASK_COMPLETED_REWARD} per completed task (+${ECONOMY.RATING_BONUS_REWARD} for 4+ star ratings), and stake ${ECONOMY.PAID_WORK_CLAIM_STAKE} coins only for paid tasks (returned if not selected).`,
  },
  {
    id: 'fact-premium',
    question: 'How do I get Premium?',
    keywords: [
      'premium',
      'pass',
      'passes',
      'upgrade',
      'cost',
      'price',
      'days',
      'roadmap',
      'resume',
    ],
    answer: `SkillBridge Premium is unlocked strictly with earned SkillCoins: ${ECONOMY.PREMIUM_7_DAYS_COST} SC for 7 days or ${ECONOMY.PREMIUM_30_DAYS_COST} SC for 30 days. It unlocks match breakdowns, skill-gap roadmaps, and AI proposal/resume drafts.`,
  },
  {
    id: 'fact-post-task',
    question: 'How do I post a task?',
    keywords: [
      'post',
      'create',
      'publish',
      'task',
      'tasks',
      'requester',
      'organisation',
      'organization',
      'draft',
    ],
    answer:
      'Verified campus organisations can post fixed-scope tasks from the Requester Hub (/requester/tasks/new) using the Scope Clarity Card wizard, review applicants, and endorse deliverables.',
  },
  {
    id: 'fact-apply-task',
    question: 'How do I apply for a task?',
    keywords: ['apply', 'application', 'claim', 'student', 'join', 'tasks', 'browse'],
    answer: `Browse open tasks on /tasks, open a task card to review its scope and acceptance criteria, and submit a short application note. Paid tasks require a ${ECONOMY.PAID_WORK_CLAIM_STAKE}-SkillCoin stake, returned if you are not selected.`,
  },
  {
    id: 'fact-admin-verification',
    question: 'How does organisation verification work?',
    keywords: [
      'verify',
      'verified',
      'verification',
      'admin',
      'admins',
      'pending',
      'approve',
      'reject',
      'organisation',
      'organization',
    ],
    answer:
      'Campus administrators review and verify or reject organisation profiles in the Admin panel. New organisations show as Pending until an admin approves them.',
  },
  {
    id: 'fact-impact-passport',
    question: 'What is the Impact Passport?',
    keywords: [
      'impact',
      'passport',
      'credential',
      'endorsement',
      'pdf',
      'share',
      'record',
    ],
    answer:
      'The Impact Passport is your verified record of completed campus micro-work, hours, skills, SDG impact, and organisation endorsements. You can share its public link or export a PDF from /passport/me.',
  },
];

/**
 * Normalizes user text: lowercase, strip punctuation, collapse whitespace.
 */
export function normalizeQuery(text) {
  if (typeof text !== 'string') return '';
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(normalized, { keepStopWords = false } = {}) {
  if (!normalized) return [];
  const tokens = normalized.split(' ').filter(Boolean);
  if (keepStopWords) return tokens;
  return tokens.filter((t) => !STOP_WORDS.has(t));
}

function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  if (Math.abs(m - n) > 2) return 3;

  const prev = Array.from({ length: n + 1 }, (_, i) => i);
  const curr = new Array(n + 1);

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > 2) return 3;
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

function tokenSimilarity(qTok, kTok) {
  if (qTok === kTok) return 1.0;
  if (qTok.length >= 5 && kTok.length >= 5) {
    if (qTok.startsWith(kTok) || kTok.startsWith(qTok)) return 0.9;
    const dist = levenshtein(qTok, kTok);
    if (dist === 1) return 0.85;
    if (dist === 2) return 0.7;
  }
  return 0;
}

const FAQ_ITEMS = (faqData?.categories || []).flatMap((cat) =>
  (cat.items || []).map((item) => ({
    id: item.id,
    question: item.question,
    answer: item.answer,
    keywords: tokenize(normalizeQuery(`${item.question} ${cat.name}`)),
  }))
);

const KNOWLEDGE_BASE = [...PRODUCT_FACTS, ...FAQ_ITEMS];

function scoreEntry(queryTokens, entry, normalizedQuery) {
  if (queryTokens.length === 0) return 0;

  // Exact normalized question match gets top priority
  if (normalizeQuery(entry.question) === normalizedQuery) {
    return 10;
  }

  let totalScore = 0;
  const entryTokens = entry.keywords || tokenize(normalizeQuery(entry.question));

  for (const qTok of queryTokens) {
    let bestTokScore = 0;
    for (const kTok of entryTokens) {
      const sim = tokenSimilarity(qTok, kTok);
      if (sim > bestTokScore) bestTokScore = sim;
    }
    totalScore += bestTokScore;
  }

  return totalScore;
}

export function isSensitiveUserQuery(message) {
  if (typeof message !== 'string') return false;
  const lower = message.toLowerCase();
  return SENSITIVE_KEYWORDS.some((kw) => lower.includes(kw));
}

export function isGreeting(normalized) {
  return /^(hi|hello|hey|good morning|good afternoon|good evening|greetings)$/.test(
    normalized
  );
}

/**
 * Answers a user question locally using faq.json + product-facts table
 * with token overlap and typo tolerance (edit distance <= 2 for words len >= 5).
 * @returns {{ text: string, chips: string[], source: 'faq' | 'fallback' | 'refusal' }}
 */
export function answerFromLocalFaq(userMessage) {
  if (isSensitiveUserQuery(userMessage)) {
    return {
      text: 'I cannot provide medical, legal, financial, or tax advice. Please consult a qualified professional.',
      chips: [],
      source: 'refusal',
    };
  }

  const normalized = normalizeQuery(userMessage);

  if (isGreeting(normalized)) {
    return {
      text: "Hi there! I'm the SkillBridge Help Assistant. Ask me about campus micro-tasks, SkillCoins, Premium passes, or your Impact Passport.",
      chips: DEFAULT_GREETING_CHIPS,
      source: 'faq',
    };
  }

  const queryTokens = tokenize(normalized);
  const scored = KNOWLEDGE_BASE.map((entry) => ({
    entry,
    score: scoreEntry(queryTokens, entry, normalized),
  })).sort((a, b) => b.score - a.score);

  const best = scored[0];
  if (best && best.score >= 0.7) {
    return {
      text: best.entry.answer,
      chips: [],
      source: 'faq',
    };
  }

  // Nothing matched well: suggest 3 closest unique FAQ questions as chips
  const seen = new Set();
  const closestQuestions = [];
  for (const item of FAQ_ITEMS) {
    if (!seen.has(item.question)) {
      seen.add(item.question);
      closestQuestions.push({
        question: item.question,
        score: scoreEntry(queryTokens, item, normalized),
      });
    }
  }
  closestQuestions.sort((a, b) => b.score - a.score);

  return {
    text: "I couldn't find an exact match for that in our FAQ. Try one of these questions:",
    chips: closestQuestions.slice(0, 3).map((q) => q.question),
    source: 'fallback',
  };
}

export function buildHarmlessFallbackReply(userMessage) {
  return answerFromLocalFaq(userMessage).text;
}

function isGenericEcho(reply) {
  const lower = reply.trim().toLowerCase();
  return lower.startsWith(GENERIC_ECHO_PREFIX) && lower.includes('you asked:');
}

/**
 * Resolves the assistant reply and optional suggestion chips.
 * Falls back to the local FAQ-grounded answerer when the backend returns
 * the generic echo, a false refusal, or an empty reply, while preserving
 * real refusals for sensitive queries.
 */
export function resolveChatReplyDetailed(userMessage, apiReply) {
  const rawReply = typeof apiReply === 'string' ? apiReply.trim() : '';

  if (!rawReply) {
    return answerFromLocalFaq(userMessage);
  }

  const isRefusalReply = rawReply.toLowerCase().startsWith(GENERIC_REFUSAL_PREFIX);

  if (isSensitiveUserQuery(userMessage)) {
    if (isRefusalReply) {
      return { text: rawReply, chips: [], source: 'model' };
    }
    if (isGenericEcho(rawReply)) {
      return answerFromLocalFaq(userMessage);
    }
    return { text: rawReply, chips: [], source: 'model' };
  }

  if (isRefusalReply || isGenericEcho(rawReply)) {
    return answerFromLocalFaq(userMessage);
  }

  return { text: rawReply, chips: [], source: undefined };
}

/**
 * Backward-compatible string-only wrapper around resolveChatReplyDetailed.
 */
export function resolveChatReply(userMessage, apiReply) {
  return resolveChatReplyDetailed(userMessage, apiReply).text;
}
