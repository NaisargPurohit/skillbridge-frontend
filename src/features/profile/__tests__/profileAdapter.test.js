import { describe, it, expect } from 'vitest';
import {
  normalizeStudentProfile,
  toStudentProfilePayload,
  toProfileStringArray,
} from '../lib/profileAdapter.js';
import { calculateProfileCompleteness } from '../lib/completeness.js';

describe('profileAdapter', () => {
  it('normalizes the real live API response captured from GET /api/students/me', () => {
    const liveApiResponse = {
      id: '6b14245e9fad5bff2e078e97',
      userId: '6b14245e9fad5bff2e078e93',
      bio: '',
      skills: [],
      interests: [],
      sdgInterests: [],
      weeklyHours: 0,
      links: [],
      passportVisible: false,
      profileCompletedAwarded: false,
      ratingAvg: 0,
      ratingCount: 0,
      onTimeRate: 0,
      tasksCompleted: 0,
      name: 'R12 Student',
      email: 'r12_student@campus.edu',
      college: 'BMS College',
      hidden: false,
      user: {
        id: '6b14245e9fad5bff2e078e93',
        name: 'R12 Student',
        email: 'r12_student@campus.edu',
        college: 'BMS College',
        hidden: false,
      },
    };

    const normalized = normalizeStudentProfile(liveApiResponse);
    expect(normalized.interests).toEqual([]);
    expect(normalized.interestsText).toBe('');
    expect(normalized.bio).toBe('');
    expect(normalized.skills).toEqual([]);
    expect(normalized.sdgInterests).toEqual([]);
    expect(normalized.weeklyHours).toBe(0);
    expect(normalized.links).toEqual([]);
    expect(normalized.hideFromSearch).toBe(false);
    expect(normalized.passportPublic).toBe(false);
    expect(() => calculateProfileCompleteness(normalized)).not.toThrow();
    expect(calculateProfileCompleteness(normalized).percentage).toBe(0);
  });

  it('normalizes null, undefined, and missing fields without throwing', () => {
    for (const variant of [null, undefined, {}, { interests: null, bio: null, skills: null }]) {
      const normalized = normalizeStudentProfile(variant);
      expect(normalized.interests).toEqual([]);
      expect(normalized.interestsText).toBe('');
      expect(normalized.bio).toBe('');
      expect(normalized.skills).toEqual([]);
      expect(normalized.links).toEqual([]);
      expect(normalized.weeklyHours).toBe(0);
      expect(() => calculateProfileCompleteness(normalized)).not.toThrow();
    }
  });

  it('normalizes array and comma-separated string interests', () => {
    expect(toProfileStringArray(['Web Dev', ' AI ', ''])).toEqual(['Web Dev', 'AI']);
    expect(toProfileStringArray('Web Dev, AI, ')).toEqual(['Web Dev', 'AI']);
    expect(toProfileStringArray(null)).toEqual([]);

    const fromArray = normalizeStudentProfile({
      bio: 'Building campus tools and sustainability projects.',
      interests: ['Sustainability', 'React'],
      skills: [{ name: 'react', level: 4 }],
      sdgInterests: [4, 13],
      weeklyHours: 10,
      links: [{ label: 'GitHub', url: 'https://github.com/example' }],
    });
    expect(fromArray.interests).toEqual(['Sustainability', 'React']);
    expect(fromArray.interestsText).toBe('Sustainability, React');
    expect(calculateProfileCompleteness(fromArray).percentage).toBe(80);
  });

  it('serializes form data into backend contract payload with array interests', () => {
    const payload = toStudentProfilePayload({
      bio: '  Passionate about campus climate work.  ',
      skills: [{ skill: 'react', level: 4 }],
      interests: 'Climate, Web Dev, ',
      sdgInterests: [13],
      weeklyHours: '12',
      links: ['https://example.com', { label: 'Portfolio', url: 'https://my.dev' }],
    });

    expect(payload).toEqual({
      bio: 'Passionate about campus climate work.',
      skills: [{ name: 'react', level: 4 }],
      interests: ['Climate', 'Web Dev'],
      sdgInterests: [13],
      weeklyHours: 12,
      links: [
        { label: 'example.com', url: 'https://example.com' },
        { label: 'Portfolio', url: 'https://my.dev' },
      ],
    });
  });
});
