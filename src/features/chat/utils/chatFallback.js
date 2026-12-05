const GENERIC_REFUSAL_PREFIX =
  'i cannot provide medical, legal, financial, or tax advice.';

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
];

export function isSensitiveUserQuery(message) {
  if (typeof message !== 'string') return false;
  const lower = message.toLowerCase();
  return SENSITIVE_KEYWORDS.some((kw) => lower.includes(kw));
}

export function buildHarmlessFallbackReply(userMessage) {
  const lower = typeof userMessage === 'string' ? userMessage.trim().toLowerCase() : '';

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(lower)) {
    return 'Hi there! I am the SkillBridge Help Assistant. Ask me about campus micro-tasks, SkillCoins, Premium passes, or your Verified Impact Passport.';
  }
  if (lower.includes('skillcoin') || lower.includes('coin') || lower.includes('wallet')) {
    return 'SkillCoins are virtual points (with zero monetary value) earned by completing verified campus tasks, maintaining streaks, and completing your profile. You can spend them on SkillBridge Premium passes.';
  }
  if (lower.includes('premium') || lower.includes('roadmap') || lower.includes('resume')) {
    return 'SkillBridge Premium unlocks explainable task match breakdowns, skill-gap roadmaps, AI proposal and resume drafts, and early access to tasks. You can unlock a 7-day or 30-day pass using earned SkillCoins.';
  }
  if (lower.includes('passport') || lower.includes('verify') || lower.includes('verification')) {
    return 'Your Impact Passport records verified campus tasks, hours, skills, and supervisor reviews. You can share its public link or export a PDF from the Passport page.';
  }
  if (lower.includes('skillbridge') || lower.includes('task') || lower.includes('apply')) {
    return 'SkillBridge connects students with campus organisations for short, fixed-scope micro-work tasks. Browse open tasks on the Tasks page, apply with a short note, and earn verified Impact Passport credentials and SkillCoins.';
  }
  return 'SkillBridge is a campus micro-work platform where students complete verified tasks for campus organisations to earn SkillCoins and build their Impact Passport. Visit the FAQ page for full details.';
}

/**
 * Resolves the assistant reply text. When the backend mock/guardrail returns
 * the generic sensitive-topic refusal for a harmless user message, returns a
 * helpful FAQ-grounded fallback while preserving real refusals for sensitive queries.
 */
export function resolveChatReply(userMessage, apiReply) {
  const rawReply =
    typeof apiReply === 'string' && apiReply.trim()
      ? apiReply
      : 'I am sorry, I did not receive an answer. Please check our FAQ.';

  if (
    rawReply.toLowerCase().startsWith(GENERIC_REFUSAL_PREFIX) &&
    !isSensitiveUserQuery(userMessage)
  ) {
    return buildHarmlessFallbackReply(userMessage);
  }

  return rawReply;
}
