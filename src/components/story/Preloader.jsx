import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap/register.js';
import { useMotion } from '../../lib/gsap/motionPrefs.js';
import { useLenis } from '../../lib/scroll/ScrollProvider.jsx';

/**
 * Configurable phase durations for the landing intro sequence (total ~8.6s overlay + 2.0s hero reveal).
 */
export const TIMINGS = {
  loadingMinSec: 4.5,
  loadingMaxSec: 7.0,
  holdAt100Sec: 0.35,
  labelFadeSec: 0.35,
  barOpenSec: 1.1,
  cardGrowSec: 1.0,
  cardHoldSec: 0.4,
  cardFullSec: 0.9,
  headlineRevealSec: 1.4,
  supportingFadeSec: 0.6,
  reducedFadeSec: 0.3,
};

// Memory-only flag so the intro plays at most once per page load (no web storage).
let introPlayedThisLoad = false;

export function resetIntroPlayedForTests() {
  introPlayedThisLoad = false;
}

function removeBootPreloader() {
  if (typeof document === 'undefined') return;
  const bootEl = document.getElementById('sb-boot-preloader');
  if (bootEl && bootEl.parentNode) {
    bootEl.parentNode.removeChild(bootEl);
  }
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
 * - First paint handled by #sb-boot-preloader in index.html (light sand / dark base + 55px bar).
 * - Loading phase >= 4.5s (0 to 100, power2.inOut, holds at 90 if readiness > 4.5s, max 7s).
 * - Hold at 100 (0.35s) -> label/counter fade (0.35s) -> bar opens vertically (1.1s)
 *   -> 3D tilted video card grows to ~78% viewport (1.0s) -> hold tilted card (0.4s)
 *   -> straighten & scale to full-bleed (0.9s) -> handoff to HeroScene headline reveal (1.4s)
 *   -> supporting items & navbar fade in (0.6s).
 * - No hero video frame is visible before the card phase.
 * - "Skip intro" button (first Tab stop) + Escape key dismiss immediately; clicking backdrop does NOT skip.
 * - Respects prefers-reduced-motion (300ms fade; immediate skip in unit tests).
 */
export function Preloader({
  onComplete,
  onRevealStart,
  heroPosterUrl = '/story/s0/poster.webp',
  heroVideoUrl = '/story/s0/loop.mp4',
  maxWaitMs = TIMINGS.loadingMaxSec * 1000,
  forceReduced,
  forceShow = false,
}) {
  const lenisCtx = useLenis();
  const { reduced: systemReduced } = useMotion();
  const reduced = forceReduced ?? lenisCtx?.reduced ?? systemReduced;
  const isTestEnv = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';

  const initialSkip =
    !forceShow && ((reduced && (isTestEnv || forceReduced !== undefined)) || shouldSkipIntro());

  const [isDone, setIsDone] = useState(initialSkip);
  const [percent, setPercent] = useState(0);
  const [videoReady, setVideoReady] = useState(false);

  const containerRef = useRef(null);
  const barRef = useRef(null);
  const barFillRef = useRef(null);
  const barTextRef = useRef(null);
  const cardRef = useRef(null);
  const tlRef = useRef(null);
  const rampTweenRef = useRef(null);
  const completedRef = useRef(false);

  // Synchronously remove the static boot preloader once React's overlay is in the DOM
  useLayoutEffect(() => {
    removeBootPreloader();
  }, []);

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
    removeBootPreloader();
    if (rampTweenRef.current) {
      rampTweenRef.current.kill();
      rampTweenRef.current = null;
    }
    if (tlRef.current) {
      tlRef.current.kill();
      tlRef.current = null;
    }
    unlockScroll();
    ScrollTrigger.refresh();
    onRevealStart?.();
    onComplete?.({ skipped: Boolean(reduced) });
    React.startTransition(() => {
      setIsDone(true);
    });
  }, [onComplete, onRevealStart, unlockScroll, reduced]);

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
      removeBootPreloader();
      ScrollTrigger.refresh();
      onRevealStart?.();
      onComplete?.({ skipped: true });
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
          duration: TIMINGS.reducedFadeSec,
          ease: 'power2.out',
          onComplete: finishIntro,
        });
      }, 60);
      return () => {
        isCancelled = true;
        clearTimeout(timer);
        unlockScroll();
      };
    }

    const readiness = { ready: isTestEnv };

    const fontsPromise =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready
        : Promise.resolve();

    const posterPromise = new Promise((resolve) => {
      if (typeof window === 'undefined' || isTestEnv) {
        resolve();
        return;
      }
      const img = new Image();
      img.src = heroPosterUrl;
      img.onload = resolve;
      img.onerror = resolve;
    });

    const videoCanPlayPromise = new Promise((resolve) => {
      if (typeof document === 'undefined' || isTestEnv || !heroVideoUrl) {
        resolve();
        return;
      }
      const vid = document.createElement('video');
      vid.preload = 'auto';
      vid.muted = true;
      vid.playsInline = true;
      const done = (ok) => {
        if (ok && !isCancelled) {
          setVideoReady(true);
        }
        vid.oncanplay = null;
        vid.onerror = null;
        resolve();
      };
      vid.oncanplay = () => done(true);
      vid.onerror = () => done(false);
      vid.src = heroVideoUrl;
      try {
        vid.load();
      } catch {
        done(false);
      }
    });

    const maxTimeoutPromise = new Promise((resolve) => {
      setTimeout(resolve, isTestEnv ? 40 : maxWaitMs);
    });

    const minLoadingDuration = isTestEnv ? 0.02 : TIMINGS.loadingMinSec;
    const minLoadingPromise = new Promise((resolve) => {
      setTimeout(resolve, isTestEnv ? 20 : minLoadingDuration * 1000);
    });

    Promise.race([
      Promise.all([fontsPromise, posterPromise, videoCanPlayPromise]),
      maxTimeoutPromise,
    ]).then(() => {
      readiness.ready = true;
    });

    const progressObj = { val: 0 };
    let displayedVal = 0;

    const syncBarAndCounter = (rawVal) => {
      const targetCap = readiness.ready ? 100 : 90;
      const next = Math.max(displayedVal, Math.min(targetCap, Math.round(rawVal)));
      displayedVal = next;
      if (!isCancelled) {
        setPercent(next);
        if (barFillRef.current) {
          barFillRef.current.style.transform = `scaleX(${next / 100})`;
        }
      }
    };

    const rampTween = gsap.to(progressObj, {
      val: 100,
      duration: minLoadingDuration,
      ease: 'power2.inOut',
      onUpdate: () => syncBarAndCounter(progressObj.val),
    });
    rampTweenRef.current = rampTween;

    const readinessGate = Promise.race([
      Promise.all([fontsPromise, posterPromise, videoCanPlayPromise]),
      maxTimeoutPromise,
    ]);

    Promise.all([minLoadingPromise, readinessGate]).then(() => {
      if (isCancelled || completedRef.current) return;
      rampTween.kill();
      readiness.ready = true;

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

      // Finish 90->100 if readiness arrived after 4.5s
      if (displayedVal < 100) {
        const catchup = { val: displayedVal };
        tl.to(catchup, {
          val: 100,
          duration: isTestEnv ? 0 : 0.25,
          ease: 'power2.out',
          onUpdate: () => {
            const v = Math.max(displayedVal, Math.min(100, Math.round(catchup.val)));
            displayedVal = v;
            if (!isCancelled) {
              setPercent(v);
              if (barFillRef.current) {
                barFillRef.current.style.transform = `scaleX(${v / 100})`;
              }
            }
          },
        });
      }

      // Hold at 100 (0.35s)
      tl.to({}, { duration: isTestEnv ? 0 : TIMINGS.holdAt100Sec });

      // Label and counter fade (0.35s)
      if (barText) {
        tl.to(barText, {
          opacity: 0,
          duration: isTestEnv ? 0 : TIMINGS.labelFadeSec,
          ease: 'power1.out',
        });
      }

      // Bar opens vertically (1.1s) via clip-path so layout never shifts (CLS = 0)
      tl.to(bar, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: isTestEnv ? 0 : TIMINGS.barOpenSec,
        ease: 'power3.inOut',
      });

      // Tilted video card appears inside open bar and grows to ~78% viewport (1.0s)
      if (card && !isTestEnv) {
        tl.fromTo(
          card,
          {
            opacity: 0,
            scale: 0.24,
            rotateX: 16,
            rotateY: -10,
            rotateZ: -2.5,
            borderRadius: '24px',
          },
          {
            opacity: 1,
            scale: 0.78,
            rotateX: 14,
            rotateY: -9,
            rotateZ: -2,
            borderRadius: '20px',
            duration: TIMINGS.cardGrowSec,
            ease: 'power3.out',
          }
        );

        // Hold the tilted card (0.4s)
        tl.to({}, { duration: TIMINGS.cardHoldSec });

        // Straighten and scale to full-bleed (0.9s)
        tl.to(card, {
          scale: 1,
          rotateX: 0,
          rotateY: 0,
          rotateZ: 0,
          borderRadius: '0px',
          duration: TIMINGS.cardFullSec,
          ease: 'power3.inOut',
        });
      }

      // Signal HeroScene to begin headline mask reveal (1.4s) + supporting/nav fade (0.6s)
      tl.call(() => {
        if (!isCancelled) {
          onRevealStart?.();
        }
      });

      // Fade overlay cleanly after full-bleed handoff
      tl.to(container, {
        opacity: 0,
        duration: isTestEnv ? 0 : 0.2,
        ease: 'power2.out',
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
  }, [
    initialSkip,
    reduced,
    isTestEnv,
    heroPosterUrl,
    heroVideoUrl,
    maxWaitMs,
    lenisCtx,
    finishIntro,
    unlockScroll,
    onComplete,
    onRevealStart,
  ]);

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
      className="fixed inset-0 z-[55] flex items-center justify-center bg-surface-page text-surface-text selection:bg-teal selection:text-sand"
    >
      {/* First Tab stop: Skip intro (only Skip intro button and Escape skip; clicking backdrop does not) */}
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

      {/* 55px horizontal dark brand bar slightly above vertical center, expands vertically via clip-path */}
      <div
        ref={barRef}
        data-testid="intro-bar"
        className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-ink text-sand shadow-ink"
        style={{
          perspective: '1200px',
          clipPath: 'inset(calc(44vh - 27.5px) 0% calc(56vh - 27.5px) 0%)',
        }}
      >
        {/* Growing progress fill from left */}
        <div
          ref={barFillRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 z-0 h-[55px] origin-left bg-teal/35"
          style={{ top: 'calc(44vh - 27.5px)', transform: 'scaleX(0)' }}
        />

        <div
          ref={barTextRef}
          className="relative z-20 flex w-full max-w-6xl items-center justify-between px-6 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#FCD34D]"
          style={{ transform: 'translateY(-6vh)' }}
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
          data-testid="intro-card"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden opacity-0 shadow-2xl"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {videoReady && heroVideoUrl ? (
            <video
              src={heroVideoUrl}
              poster={heroPosterUrl}
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <img src={heroPosterUrl} alt="" className="h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-ink/25" />
        </div>
      </div>
    </div>
  );
}

export default Preloader;
