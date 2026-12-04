import { describe, it, expect } from 'vitest';
import { roleLabel } from '../roleLabel.js';

describe('roleLabel', () => {
  it('maps moderator and admin to Admin', () => {
    expect(roleLabel('moderator')).toBe('Admin');
    expect(roleLabel('MODERATOR')).toBe('Admin');
    expect(roleLabel('admin')).toBe('Admin');
  });

  it('maps student and requester to title case', () => {
    expect(roleLabel('student')).toBe('Student');
    expect(roleLabel('requester')).toBe('Requester');
  });

  it('handles empty or unknown values safely', () => {
    expect(roleLabel('')).toBe('');
    expect(roleLabel(null)).toBe('');
    expect(roleLabel(undefined)).toBe('');
    expect(roleLabel('reviewer')).toBe('Reviewer');
  });
});
