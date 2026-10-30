import React, { useState, useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap/register.js';
import { useMotion } from '../../lib/gsap/motionPrefs.js';
import { useLenis } from '../../lib/scroll/ScrollProvider.jsx';
import { Sparkles } from 'lucide-react';

/**
 * Preloader component
 *
 * Rules:
 * - Waits for fonts (document.fonts.ready) and hero poster (maximum 2.5 seconds).
 * - Plays the intro timeline (fading out smoothly).
 * - Calls ScrollTrigger.refresh() once ready.
 * - Skipped entirely under prefers-reduced-motion.
 */
export function Preloader({
  onComplete,
  heroPosterUrl = '/story/s0/poster.webp',
  maxWaitMs = 2500,
  forceReduced,
}) {
  const lenisCtx = useLenis();
  const { reduced: systemReduced } = useMotion();
  const reduced = forceReduced ?? lenisCtx?.reduced ?? systemReduced;

  const [isDone, setIsDone] = useState(reduced);
  const containerRef = useRef(null);

  useEffect(() => {
    // Under prefers-reduced-motion: skip entirely
    if (reduced) {
      ScrollTrigger.refresh();
      onComplete?.();
      return;
    }

    let isCancelled = false;
    const isTest = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';

    // 1. Fonts readiness promise
    const fontsPromise =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready
        : Promise.resolve();

    // 2. Hero poster readiness promise (with safe fallback if missing)
    const posterPromise = new Promise((resolve) => {
      if (typeof window === 'undefined' || isTest) {
        resolve();
        return;
      }
      const img = new Image();
      img.src = heroPosterUrl;
      img.onload = () => resolve();
      img.onerror = () => resolve(); // Resilient against missing assets
    });

    // 3. Timeout boundary (max 2.5 seconds, fast in tests)
    const timeoutPromise = new Promise((resolve) => {
      setTimeout(resolve, isTest ? 50 : maxWaitMs);
    });

    // Race ready promises against timeout
    Promise.race([
      Promise.all([fontsPromise, posterPromise]),
      timeoutPromise,
    ]).then(() => {
      if (isCancelled) return;

      const container = containerRef.current;
      if (!container) {
        ScrollTrigger.refresh();
        onComplete?.();
        setIsDone(true);
        return;
      }

      // Play intro timeline dismissing the preloader
      const tl = gsap.timeline({
        onComplete: () => {
          if (!isCancelled) {
            ScrollTrigger.refresh();
            React.startTransition(() => {
              setIsDone(true);
            });
            onComplete?.();
          }
        },
      });

      tl.to(container, {
        opacity: 0,
        duration: isTest ? 0 : 0.5,
        ease: 'power2.inOut',
      });
    });

    return () => {
      isCancelled = true;
    };
  }, [reduced, heroPosterUrl, maxWaitMs, onComplete]);

  // If skipped under reduced motion or animation complete, render nothing
  if (reduced || isDone) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-label="Loading SkillBridge story..."
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink text-sand selection:bg-teal selection:text-sand"
    >
      <div className="flex flex-col items-center gap-4 text-center">
        {/* Animated Brand Emblem */}
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-teal/40 bg-teal/20 text-teal-soft shadow-lg backdrop-blur-sm">
          <Sparkles className="h-8 w-8 animate-pulse text-teal-soft" aria-hidden="true" />
          <div className="absolute -inset-1 -z-10 animate-ping rounded-2xl bg-teal/20 opacity-75" />
        </div>

        {/* Wordmark */}
        <span className="font-display text-2xl font-bold tracking-tight text-sand">
          SkillBridge
        </span>

        {/* Subtle loading pulse bar */}
        <div className="mt-2 h-1 w-32 overflow-hidden rounded-full bg-sand/15">
          <div className="h-full w-full origin-left animate-pulse bg-teal" />
        </div>

        <span className="sr-only">Preparing interactive story scenes...</span>
      </div>
    </div>
  );
}

export default Preloader;
