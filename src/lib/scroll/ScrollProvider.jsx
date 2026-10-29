/**
 * SkillBridge Scroll Engine Provider
 *
 * Integrates Lenis smooth scroll with GSAP ScrollTrigger through a single animation loop:
 * - Creates one Lenis instance when reduced motion is false
 * - Connects Lenis scroll event to ScrollTrigger.update
 * - Drives Lenis from gsap.ticker (time in seconds multiplied by 1000)
 * - Sets gsap.ticker.lagSmoothing(0) to avoid jumpiness
 * - Keeps native touch scrolling (syncTouch: false)
 * - When reduced motion is true, Lenis is not started and standard scrolling is preserved
 * - Exposes useLenis() with scrollTo(target, options), start(), and stop()
 */

import React, { createContext, useContext, useEffect, useRef, useState, useMemo } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../gsap/register.js';
import { useMotion } from '../gsap/motionPrefs.js';

const LenisContext = createContext(null);

export function ScrollProvider({ children, forceReduced }) {
  const { reduced: systemReduced } = useMotion();
  const reduced = forceReduced !== undefined ? forceReduced : systemReduced;

  const lenisRef = useRef(null);
  const [lenisInstance, setLenisInstance] = useState(null);

  useEffect(() => {
    // When reduced motion is active, do NOT start Lenis
    if (reduced) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
        setLenisInstance(null);
      }
      return;
    }

    if (typeof window === 'undefined') return;

    // Create single Lenis instance keeping native touch scrolling
    const lenis = new Lenis({
      smoothWheel: true,
      syncTouch: false, // Keep native touch scrolling
      autoRaf: false, // Driven strictly by gsap.ticker
    });

    lenisRef.current = lenis;
    setLenisInstance(lenis);

    // Synchronise Lenis scroll event with ScrollTrigger
    const handleScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', handleScroll);

    // Drive Lenis from the single GSAP animation ticker
    const handleTicker = (time) => {
      lenis.raf(time * 1000); // GSAP provides seconds, Lenis expects ms
    };
    gsap.ticker.add(handleTicker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(handleTicker);
      lenis.off('scroll', handleScroll);
      lenis.destroy();
      lenisRef.current = null;
      setLenisInstance(null);
    };
  }, [reduced]);

  const value = useMemo(() => {
    return {
      lenis: lenisInstance,
      reduced,
      scrollTo: (target, options = {}) => {
        if (lenisRef.current && !reduced) {
          lenisRef.current.scrollTo(target, options);
        } else if (typeof window !== 'undefined') {
          // Native fallback when Lenis is not running
          if (typeof target === 'number') {
            window.scrollTo({ top: target, behavior: 'auto' });
          } else if (typeof target === 'string') {
            const el = document.querySelector(target);
            el?.scrollIntoView({ behavior: 'auto' });
          } else if (target instanceof HTMLElement) {
            target.scrollIntoView({ behavior: 'auto' });
          }
        }
      },
      start: () => {
        lenisRef.current?.start();
      },
      stop: () => {
        lenisRef.current?.stop();
      },
    };
  }, [lenisInstance, reduced]);

  return <LenisContext.Provider value={value}>{children}</LenisContext.Provider>;
}

/**
 * Access Lenis smooth-scroll controls.
 *
 * @returns {{
 *   lenis: import('lenis').default | null,
 *   reduced: boolean,
 *   scrollTo: (target: string | number | HTMLElement, options?: object) => void,
 *   start: () => void,
 *   stop: () => void
 * }}
 */
export function useLenis() {
  const context = useContext(LenisContext);
  if (!context) {
    return {
      lenis: null,
      reduced: false,
      scrollTo: (target) => {
        if (typeof window !== 'undefined') {
          if (typeof target === 'number') {
            window.scrollTo({ top: target });
          } else if (typeof target === 'string') {
            document.querySelector(target)?.scrollIntoView();
          } else if (target instanceof HTMLElement) {
            target.scrollIntoView();
          }
        }
      },
      start: () => {},
      stop: () => {},
    };
  }
  return context;
}

export default ScrollProvider;
