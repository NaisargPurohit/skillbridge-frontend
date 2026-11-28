/**
 * Canonical Feedback Tags Vocabulary & Rating Dimensions
 * Source of truth: backend src/config/feedbackTags.js & src/validators/feedbackValidators.js
 */

export const STUDENT_RATING_DIMENSIONS = Object.freeze([
  'clarity',
  'responsiveness',
  'fairness',
]);

export const REQUESTER_RATING_DIMENSIONS = Object.freeze([
  'quality',
  'communication',
  'timeliness',
]);

export const FEEDBACK_TAGS = Object.freeze([
  'clear_requirements',
  'prompt_feedback',
  'supportive',
  'fair_evaluator',
  'responsive',
  'flexible_deadlines',
  'great_guidance',
  'high_quality_work',
  'quick_delivery',
  'strong_communication',
  'detail_oriented',
  'creative_solutions',
  'reliable',
  'fast_learner',
  'problem_solver',
  'met_all_criteria',
]);

export const FEEDBACK_TAG_LABELS = Object.freeze({
  clear_requirements: 'Clear Requirements',
  prompt_feedback: 'Prompt Feedback',
  supportive: 'Supportive',
  fair_evaluator: 'Fair Evaluator',
  responsive: 'Responsive',
  flexible_deadlines: 'Flexible Deadlines',
  great_guidance: 'Great Guidance',
  high_quality_work: 'High Quality Work',
  quick_delivery: 'Quick Delivery',
  strong_communication: 'Strong Communication',
  detail_oriented: 'Detail Oriented',
  creative_solutions: 'Creative Solutions',
  reliable: 'Reliable',
  fast_learner: 'Fast Learner',
  problem_solver: 'Problem Solver',
  met_all_criteria: 'Met All Criteria',
});

// Mapping from legacy UI labels to canonical snake_case tags
const LEGACY_TAG_TO_CANONICAL = Object.freeze({
  'clear scope': 'clear_requirements',
  'clear requirements': 'clear_requirements',
  'responsive': 'responsive',
  'helpful guidance': 'great_guidance',
  'great guidance': 'great_guidance',
  'appreciative': 'supportive',
  'supportive': 'supportive',
  'fair expectations': 'fair_evaluator',
  'fair evaluator': 'fair_evaluator',
  'prompt review': 'prompt_feedback',
  'prompt feedback': 'prompt_feedback',
  'exceeded expectations': 'high_quality_work',
  'high quality deliverable': 'high_quality_work',
  'high quality work': 'high_quality_work',
  'great communication': 'strong_communication',
  'strong communication': 'strong_communication',
  'attention to detail': 'detail_oriented',
  'detail oriented': 'detail_oriented',
  'fast delivery': 'quick_delivery',
  'quick delivery': 'quick_delivery',
  'responsive to feedback': 'responsive',
  'creative solutions': 'creative_solutions',
  'flexible deadlines': 'flexible_deadlines',
  'reliable': 'reliable',
  'fast learner': 'fast_learner',
  'problem solver': 'problem_solver',
  'met all criteria': 'met_all_criteria',
});

export function toCanonicalFeedbackTag(tag) {
  if (!tag || typeof tag !== 'string') return null;
  const trimmed = tag.trim();
  if (FEEDBACK_TAGS.includes(trimmed)) return trimmed;
  const lower = trimmed.toLowerCase();
  if (LEGACY_TAG_TO_CANONICAL[lower]) return LEGACY_TAG_TO_CANONICAL[lower];
  const snake = lower.replace(/[\s-]+/g, '_');
  if (FEEDBACK_TAGS.includes(snake)) return snake;
  return null;
}

export function getFeedbackTagLabel(tag) {
  const canonical = toCanonicalFeedbackTag(tag);
  if (canonical && FEEDBACK_TAG_LABELS[canonical]) {
    return FEEDBACK_TAG_LABELS[canonical];
  }
  return tag;
}

export const STUDENT_SUGGESTED_TAGS = Object.freeze([
  { value: 'clear_requirements', label: 'Clear Requirements' },
  { value: 'responsive', label: 'Responsive' },
  { value: 'great_guidance', label: 'Great Guidance' },
  { value: 'supportive', label: 'Supportive' },
  { value: 'fair_evaluator', label: 'Fair Evaluator' },
  { value: 'prompt_feedback', label: 'Prompt Feedback' },
]);

export const REQUESTER_SUGGESTED_TAGS = Object.freeze([
  { value: 'high_quality_work', label: 'High Quality Work' },
  { value: 'strong_communication', label: 'Strong Communication' },
  { value: 'detail_oriented', label: 'Detail Oriented' },
  { value: 'quick_delivery', label: 'Quick Delivery' },
  { value: 'creative_solutions', label: 'Creative Solutions' },
  { value: 'reliable', label: 'Reliable' },
]);

export default {
  STUDENT_RATING_DIMENSIONS,
  REQUESTER_RATING_DIMENSIONS,
  FEEDBACK_TAGS,
  FEEDBACK_TAG_LABELS,
  toCanonicalFeedbackTag,
  getFeedbackTagLabel,
  STUDENT_SUGGESTED_TAGS,
  REQUESTER_SUGGESTED_TAGS,
};
