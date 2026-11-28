import { describe, it, expect } from 'vitest';
import { getTaskTitle } from '../taskHelpers.js';

describe('taskHelpers utility', () => {
  it('extracts title from scopeCard.title when root title is missing or empty', () => {
    expect(getTaskTitle({ scopeCard: { title: 'Audit Campus Food Waste Data' }, title: '' })).toBe(
      'Audit Campus Food Waste Data'
    );
    expect(getTaskTitle({ scopeCard: { title: 'Audit Campus Food Waste Data' } })).toBe(
      'Audit Campus Food Waste Data'
    );
  });

  it('falls back to root title or name when scopeCard is absent', () => {
    expect(getTaskTitle({ title: 'Root Project Title' })).toBe('Root Project Title');
    expect(getTaskTitle({ name: 'Project Name' })).toBe('Project Name');
  });

  it('returns Untitled Task for null, undefined, or empty objects', () => {
    expect(getTaskTitle(null)).toBe('Untitled Task');
    expect(getTaskTitle(undefined)).toBe('Untitled Task');
    expect(getTaskTitle({})).toBe('Untitled Task');
    expect(getTaskTitle({ title: '   ' })).toBe('Untitled Task');
  });
});
