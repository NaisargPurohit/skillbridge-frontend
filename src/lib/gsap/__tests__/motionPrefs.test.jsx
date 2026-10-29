import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useMotion, MOTION_CONDITIONS } from '../motionPrefs.js';

describe('useMotion hook', () => {
  const originalMatchMedia = window.matchMedia;
  let listeners = {};

  beforeEach(() => {
    listeners = {};
    window.matchMedia = vi.fn().mockImplementation((query) => {
      const matchObj = {
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn((event, cb) => {
          listeners[query] = cb;
        }),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      };
      return matchObj;
    });
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  it('returns default motion preferences when queries do not match', () => {
    const { result } = renderHook(() => useMotion());

    expect(result.current.reduced).toBe(false);
    expect(result.current.isMobile).toBe(false);
  });

  it('detects prefers-reduced-motion: reduce', () => {
    window.matchMedia = vi.fn().mockImplementation((query) => {
      const isReduced = query === MOTION_CONDITIONS.reduce;
      return {
        matches: isReduced,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      };
    });

    const { result } = renderHook(() => useMotion());
    expect(result.current.reduced).toBe(true);
    expect(result.current.isMobile).toBe(false);
  });

  it('detects mobile viewport (max-width: 767px)', () => {
    window.matchMedia = vi.fn().mockImplementation((query) => {
      const isMobile = query === MOTION_CONDITIONS.mobile;
      return {
        matches: isMobile,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      };
    });

    const { result } = renderHook(() => useMotion());
    expect(result.current.reduced).toBe(false);
    expect(result.current.isMobile).toBe(true);
  });

  it('detects both reduced motion and mobile', () => {
    window.matchMedia = vi.fn().mockImplementation((query) => {
      return {
        matches: query === MOTION_CONDITIONS.reduce || query === MOTION_CONDITIONS.mobile,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      };
    });

    const { result } = renderHook(() => useMotion());
    expect(result.current.reduced).toBe(true);
    expect(result.current.isMobile).toBe(true);
  });
});
