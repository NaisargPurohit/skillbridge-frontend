/**
 * Motion Preferences & Viewport Breakpoints
 *
 * Configures gsap.matchMedia with standard conditions:
 * - reduce: (prefers-reduced-motion: reduce)
 * - desktop: (min-width: 768px)
 * - mobile: (max-width: 767px)
 *
 * Exports useMotion() hook providing { reduced, isMobile }.
 */

import { useState, useEffect } from 'react';
import { gsap } from './register.js';

export const MOTION_CONDITIONS = {
  reduce: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 768px)',
  mobile: '(max-width: 767px)',
};

/**
 * Hook to subscribe to user motion preferences and viewport breakpoint.
 *
 * @returns {{ reduced: boolean, isMobile: boolean }}
 */
export function useMotion() {
  const [motion, setMotion] = useState(() => {
    if (typeof window === 'undefined') {
      return { reduced: false, isMobile: false };
    }
    const reduced = window.matchMedia?.(MOTION_CONDITIONS.reduce)?.matches ?? false;
    const isMobile = window.matchMedia?.(MOTION_CONDITIONS.mobile)?.matches ?? false;
    return { reduced, isMobile };
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mm = gsap.matchMedia();

    mm.add(MOTION_CONDITIONS, (context) => {
      const { reduce = false, mobile = false } = context.conditions || {};
      setMotion({
        reduced: Boolean(reduce),
        isMobile: Boolean(mobile),
      });
    });

    return () => {
      mm.revert();
    };
  }, []);

  return motion;
}

export default useMotion;
