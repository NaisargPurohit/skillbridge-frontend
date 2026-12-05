import { describe, it, expect } from 'vitest';
import { toArray, toText } from '../safeData.js';

describe('safeData helpers', () => {
  it('toArray handles arrays, null, undefined, empty string, and single values', () => {
    expect(toArray(['a', 'b'])).toEqual(['a', 'b']);
    expect(toArray(null)).toEqual([]);
    expect(toArray(undefined)).toEqual([]);
    expect(toArray('')).toEqual([]);
    expect(toArray('single')).toEqual(['single']);
  });

  it('toText handles strings, arrays, numbers, booleans, null, undefined, and objects', () => {
    expect(toText('hello')).toBe('hello');
    expect(toText(['React', ' Tailwind ', ''])).toBe('React, Tailwind');
    expect(toText(42)).toBe('42');
    expect(toText(null)).toBe('');
    expect(toText(undefined, 'fallback')).toBe('fallback');
    expect(toText({}, 'fallback')).toBe('fallback');
  });
});
