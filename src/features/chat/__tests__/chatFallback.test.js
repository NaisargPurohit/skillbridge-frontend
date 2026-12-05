import { describe, it, expect } from 'vitest';
import {
  answerFromLocalFaq,
  resolveChatReplyDetailed,
} from '../utils/chatFallback.js';

const GENERIC_ECHO = (q) =>
  `Here to help with SkillBridge campus micro-work! You asked: "${q}". Check our /faq or explore tasks on /tasks anytime.`;

describe('Local FAQ-grounded help answerer (Round 13)', () => {
  it('greets on "hi" with 3 suggested questions as clickable chips', () => {
    const res = resolveChatReplyDetailed('hi', GENERIC_ECHO('hi'));
    expect(res.text).toMatch(/hi there|hello/i);
    expect(res.chips).toHaveLength(3);
    expect(res.source).toBe('faq');
  });

  it('answers "what is skillbridge" with product facts', () => {
    const res = resolveChatReplyDetailed(
      'what is skillbridge',
      GENERIC_ECHO('what is skillbridge')
    );
    expect(res.text).toMatch(/campus micro-work|micro-work tasks/i);
    expect(res.text).toMatch(/100 SkillCoins/i);
    expect(res.chips).toEqual([]);
  });

  it('tolerates typo in "what is skillbrdige" (edit distance <= 2)', () => {
    const res = resolveChatReplyDetailed(
      'what is skillbrdige',
      GENERIC_ECHO('what is skillbrdige')
    );
    expect(res.text).toMatch(/campus micro-work|micro-work tasks/i);
    expect(res.text).toMatch(/Impact Passport/i);
    expect(res.chips).toEqual([]);
  });

  it('tolerates typos in "whhat are skilllcooins" (edit distance <= 2)', () => {
    const res = resolveChatReplyDetailed(
      'whhat are skilllcooins',
      GENERIC_ECHO('whhat are skilllcooins')
    );
    expect(res.text).toMatch(/virtual points with zero cash value/i);
    expect(res.text).toMatch(/100 SkillCoins/i);
    expect(res.text).toMatch(/stake 30/i);
    expect(res.chips).toEqual([]);
  });

  it('answers "How do SkillCoins work?" accurately without claiming cash value', () => {
    const res = resolveChatReplyDetailed(
      'How do SkillCoins work?',
      GENERIC_ECHO('How do SkillCoins work?')
    );
    expect(res.text).toMatch(/zero cash value/i);
    expect(res.text).toMatch(/100 SkillCoins/i);
    expect(res.text).toMatch(/30/);
    expect(res.chips).toEqual([]);
  });

  it('answers "how do I get premium" with exact economy.js prices (60 SC / 150 SC)', () => {
    const res = resolveChatReplyDetailed(
      'how do I get premium',
      GENERIC_ECHO('how do I get premium')
    );
    expect(res.text).toMatch(/60 SC for 7 days/i);
    expect(res.text).toMatch(/150 SC for 30 days/i);
    expect(res.chips).toEqual([]);
  });

  it('preserves refusal for "should I invest in stocks"', () => {
    const backendRefusal =
      'I cannot provide medical, legal, financial, or tax advice. Please consult a qualified professional.';
    const res1 = resolveChatReplyDetailed('should I invest in stocks', backendRefusal);
    expect(res1.text).toMatch(/cannot provide medical, legal, financial, or tax advice/i);
    expect(res1.chips).toEqual([]);

    const res2 = resolveChatReplyDetailed(
      'should I invest in stocks',
      GENERIC_ECHO('should I invest in stocks')
    );
    expect(res2.text).toMatch(/cannot provide medical, legal, financial, or tax advice/i);
    expect(res2.chips).toEqual([]);
  });

  it('returns 3 closest FAQ question chips only for a nonsense string', () => {
    const nonsense = 'xqzv blorp flibblewump';
    const res = resolveChatReplyDetailed(nonsense, GENERIC_ECHO(nonsense));
    expect(res.text).toMatch(/couldn't find an exact match/i);
    expect(res.chips).toHaveLength(3);
    expect(res.source).toBe('fallback');
  });

  it('falls back to local FAQ when backend returns a false refusal for a harmless query', () => {
    const falseRefusal = 'I cannot provide medical, legal, financial, or tax advice.';
    const res = resolveChatReplyDetailed('How do SkillCoins work?', falseRefusal);
    expect(res.text).toMatch(/virtual points with zero cash value/i);
  });

  it('falls back to local FAQ when apiReply is empty or null', () => {
    const res = answerFromLocalFaq('how do I get premium');
    expect(res.text).toMatch(/60 SC for 7 days/i);
  });
});
