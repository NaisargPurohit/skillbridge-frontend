import { describe, it, expect } from 'vitest';
import {
  FEEDBACK_TAGS,
  STUDENT_RATING_DIMENSIONS,
  REQUESTER_RATING_DIMENSIONS,
  toCanonicalFeedbackTag,
  getFeedbackTagLabel,
} from '../feedbackTags.js';

describe('feedbackTags config & helpers', () => {
  it('defines the 16 canonical feedback tags matching backend contract', () => {
    expect(FEEDBACK_TAGS).toHaveLength(16);
    expect(FEEDBACK_TAGS).toEqual([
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
  });

  it('defines canonical rating dimensions', () => {
    expect(STUDENT_RATING_DIMENSIONS).toEqual(['clarity', 'responsiveness', 'fairness']);
    expect(REQUESTER_RATING_DIMENSIONS).toEqual(['quality', 'communication', 'timeliness']);
  });

  it('maps legacy and UI labels to canonical snake_case tags', () => {
    expect(toCanonicalFeedbackTag('Clear Scope')).toBe('clear_requirements');
    expect(toCanonicalFeedbackTag('Clear Requirements')).toBe('clear_requirements');
    expect(toCanonicalFeedbackTag('clear_requirements')).toBe('clear_requirements');
    expect(toCanonicalFeedbackTag('Responsive')).toBe('responsive');
    expect(toCanonicalFeedbackTag('Helpful Guidance')).toBe('great_guidance');
    expect(toCanonicalFeedbackTag('Exceeded Expectations')).toBe('high_quality_work');
    expect(toCanonicalFeedbackTag('Great Communication')).toBe('strong_communication');
    expect(toCanonicalFeedbackTag('Fast Delivery')).toBe('quick_delivery');
    expect(toCanonicalFeedbackTag('Attention to Detail')).toBe('detail_oriented');
    expect(toCanonicalFeedbackTag('Nonexistent Tag 12345')).toBeNull();
  });

  it('formats canonical tags into clean user-facing labels', () => {
    expect(getFeedbackTagLabel('clear_requirements')).toBe('Clear Requirements');
    expect(getFeedbackTagLabel('high_quality_work')).toBe('High Quality Work');
  });
});
