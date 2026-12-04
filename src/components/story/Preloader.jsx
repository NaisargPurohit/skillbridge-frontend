import React, { useState, useEffect, useRef, useCallback } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap/register.js';
import { useMotion } from '../../lib/gsap/motionPrefs.js';
import { useLenis } from '../../lib/scroll/ScrollProvider.jsx';

// Memory-only flag so the intro plays at most once per page load (no web storage).
let introPlayedThisLoad = false;

export function resetIntroPlayedForTests() {
  introPlayedThisLoad = false;
}

function shouldSkipIntro() {
  if (typeof window === 'undefined') return false;
  if (introPlayedThisLoad) return true;
  if (window.__SB_SKIP_INTRO__) return true;
  if (window.location.hash && window.location.hash.length > 1) return true;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === '0') return true;
  } catch {
    // ignore
  }
  if (import.meta.env?.VITE_DISABLE_INTRO === 'true') return true;
  return false;
}

/**
 * Preloader / Loading Intro Overlay
 *
 * - 55px dark brand bar centered on page surface with "LOADING" + monotonic "/0"–"/100" counter.
 * - Driven by real readiness (document.fonts.ready, hero poster/video canplay, 2.5s cap).
 * - Expands bar vertically + 3D tilted hero card zoom -> reveals hero & navbar.
 * - Locks scroll via Lenis.stop() & body overflow hidden while active.
 * - "Skip intro" button (first Tab stop) + Escape key dismiss immediately.
 * - Respects prefers-reduced-motion (quick 300ms fade, no 3D zoom; immediate skip in unit tests).
 */
export function Preloader({
  onComplete,
  heroPosterUrl = '/story/s0/poster.webp',
  maxWaitMs = 2500,
  forceReduced,
  forceShow = false,
}) {
  const lenisCtx = useLenis();
  const { reduced: systemReduced } = useMotion();
  const reduced = forceReduced ?? lenisCtx?.reduced ?? systemReduced;
  const isTestEnv = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';

  const initialSkip = !forceShow && ((reduced && (isTestEnv || forceReduced !== undefined)) || shouldSkipIntro());

  const [isDone, setIsDone] = useState(initialSkip);
  const [percent, setPercent] = useState(0);

  const containerRef = useRef(null);
  const barRef = useRef(null);
  const barTextRef = useRef(null);
  const cardRef = useRef(null);
  const tlRef = useRef(null);
  const completedRef = useRef(false);

  const unlockScroll = useCallback(() => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
    try {
      lenisCtx?.start?.();
    } catch {
      // ignore
    }
  }, [lenisCtx]);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    introPlayedThisLoad = true;
    if (tlRef.current) {
      tlRef.current.kill();
      tlRef.current = null;
    }
    unlockScroll();
    ScrollTrigger.refresh();
    onComplete?.();
    React.startTransition(() => {
      setIsDone(true);
    });
  }, [onComplete, unlockScroll]);

  // Handle Escape key to skip intro
  useEffect(() => {
    if (isDone) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        finishIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDone, finishIntro]);

  useEffect(() => {
    if (initialSkip) {
      ScrollTrigger.refresh();
      onComplete?.();
      return undefined;
    }

    let isCancelled = false;
    completedRef.current = false;

    // Lock scroll while intro is active
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
    try {
      lenisCtx?.stop?.();
    } catch {
      // ignore
    }

    // Under prefers-reduced-motion in real browser: quick 300ms fade without 3D zoom
    if (reduced) {
      const timer = setTimeout(() => {
        if (isCancelled) return;
        const container = containerRef.current;
        if (!container) {
          finishIntro();
          return;
        }
        gsap.to(container, {
          opacity: 0,
          duration: 0.3,
          ease: 'power2.out',
          onComplete: finishIntro,
        });
      }, 80);
      return () => {
        isCancelled = true;
        clearTimeout(timer);
        unlockScroll();
      };
    }

    const progressObj = { val: 0 };
    const setProgress = (next) => {
      const clamped = Math.max(progressObj.val, Math.min(100, Math.round(next)));
      progressObj.val = clamped;
      if (!isCancelled) {
        setPercent(clamped);
      }
    };

    const fontsPromise =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.then(() => setProgress(Math.max(progressObj.val, 45)))
        : Promise.resolve();

    const posterPromise = new Promise((resolve) => {
      if (typeof window === 'undefined' || isTestEnv) {
        setProgress(Math.max(progressObj.val, 85));
        resolve();
        return;
      }
      const img = new Image();
      img.src = heroPosterUrl;
      const done = () => {
        setProgress(Math.max(progressObj.val, 85));
        resolve();
      };
      img.onload = done;
      img.onerror = done;
    });

    // Smooth monotonic ramp while waiting for real readiness
    const rampTween = gsap.to(progressObj, {
      val: 82,
      duration: isTestEnv ? 0.02 : 1.1,
      ease: 'power1.out',
      onUpdate: () => {
        if (!isCancelled) {
          setPercent((prev) => Math.max(prev, Math.round(progressObj.val)));
        }
      },
    });

    const timeoutPromise = new Promise((resolve) => {
      setTimeout(resolve, isTestEnv ? 40 : maxWaitMs);
    });

    Promise.race([Promise.all([fontsPromise, posterPromise]), timeoutPromise]).then(() => {
      if (isCancelled || completedRef.current) return;
      rampTween.kill();

      const container = containerRef.current;
      const bar = barRef.current;
      const barText = barTextRef.current;
      const card = cardRef.current;

      if (!container || !bar) {
        finishIntro();
        return;
      }

      const tl = gsap.timeline({ onComplete: finishIntro });
      tlRef.current = tl;

      // 1. Finish counter to 100
      tl.to(progressObj, {
        val: 100,
        duration: isTestEnv ? 0 : 0.25,
        ease: 'power2.out',
        onUpdate: () => {
          if (!isCancelled) setPercent(Math.round(progressObj.val));
        },
      });

      // 2. Fade bar labels and expand 55px bar vertically to fill viewport
      if (barText) {
        tl.to(barText, { opacity: 0, duration: isTestEnv ? 0 : 0.18, ease: 'power1.out' });
      }
      tl.to(
        bar,
        {
          height: '100vh',
          duration: isTestEnv ? 0 : 0.55,
          ease: 'power3.inOut',
        },
        isTestEnv ? 0 : '-=0.08'
      );

      // 3. 3D tilted hero preview card zoom into full viewport
      if (card && !isTestEnv) {
        tl.fromTo(
          card,
          {
            opacity: 0,
            scale: 0.22,
            rotateX: 18,
            rotateY: -12,
            rotateZ: -3,
          },
          {
            opacity: 1,
            scale: 1,
            rotateX: 0,
            rotateY: 0,
            rotateZ: 0,
            duration: 0.65,
            ease: 'power3.out',
          },
          '-=0.32'
        );
      }

      // 4. Fade overlay away to reveal live hero + navbar
      tl.to(container, {
        opacity: 0,
        duration: isTestEnv ? 0 : 0.35,
        ease: 'power2.inOut',
      });
    });

    return () => {
      isCancelled = true;
      rampTween.kill();
      if (tlRef.current) {
        tlRef.current.kill();
        tlRef.current = null;
      }
      unlockScroll();
    };
  }, [initialSkip, reduced, isTestEnv, heroPosterUrl, maxWaitMs, lenisCtx, finishIntro, unlockScroll, onComplete]);

  if (isDone) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      data-testid="intro-overlay"
      role="status"
      aria-live="polite"
      aria-label="Loading SkillBridge story..."
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-page text-surface-text selection:bg-teal selection:text-sand"
    >
      {/* First Tab stop: Skip intro */}
      <button
        type="button"
        data-testid="skip-intro-button"
        onClick={finishIntro}
        className="fixed right-4 top-4 z-[60] rounded-chip border border-surface-border bg-surface-card/95 px-3.5 py-1.5 text-xs font-semibold text-surface-heading shadow-soft backdrop-blur-sm transition-colors hover:bg-surface-mutedBg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        Skip intro
      </button>

      {/* Brand name for screen readers & unit test parity */}
      <span className="sr-only">SkillBridge — Preparing interactive story scenes</span>

      {/* 55px horizontal dark brand bar that expands vertically on ready */}
      <div
        ref={barRef}
        data-testid="intro-bar"
        className="relative flex h-[55px] w-full items-center justify-center overflow-hidden bg-ink text-sand shadow-ink"
        style={{ perspective: '1200px' }}
      >
        <div
          ref={barTextRef}
          className="relative z-20 flex w-full max-w-6xl items-center justify-between px-6 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#FCD34D]"
        >
          <span className="flex items-center gap-3">
            <span>LOADING</span>
            <span className="hidden sm:inline text-sand/60 font-display tracking-normal normal-case">
              SkillBridge
            </span>
          </span>
          <span data-testid="intro-counter" className="tabular-nums">
            /{percent}
          </span>
        </div>

        {/* 3D tilted hero preview card zoomed during transition */}
        <div
          ref={cardRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center opacity-0"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <img
            src={heroPosterUrl}
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-ink/25" />
        </div>
      </div>
    </div>
  );
}

export default Preloader;
