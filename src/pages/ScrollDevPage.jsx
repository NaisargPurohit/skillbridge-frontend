/**
 * /dev/scroll — Scroll Engine Demonstration & Test Page
 *
 * Verifies Prompt F3 requirements:
 * 1. Lenis smooth scrolling driven by GSAP ticker
 * 2. Three pinned test sections with ScrollTrigger that pin and unpin cleanly
 * 3. Anchor jumps via useLenis().scrollTo()
 * 4. prefers-reduced-motion: turns off Lenis, disables pins and scrubs,
 *    and falls back cleanly to static layouts
 * 5. useScrollProgress() reporting overall page progress (0 to 1)
 */

import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { gsap } from '../lib/gsap/register.js';
import { useMotion } from '../lib/gsap/motionPrefs.js';
import { useLenis, ScrollProvider } from '../lib/scroll/ScrollProvider.jsx';
import { useScrollProgress } from '../lib/scroll/useScrollProgress.js';
import { useRefreshOnReady } from '../lib/scroll/useRefreshOnReady.js';
import { Button } from '../components/ui/Button.jsx';
import {
  ArrowDown,
  ArrowUp,
  Sliders,
  CheckCircle2,
  Sparkles,
  Shield,
  Award,
  Layers,
} from 'lucide-react';

function ScrollDevContent() {
  const containerRef = useRef(null);
  const { reduced: systemReduced, isMobile } = useMotion();
  const [overrideReduced, setOverrideReduced] = useState(false);

  // If system requests reduced motion or user toggles simulation, disable motion
  const isReduced = systemReduced || overrideReduced;

  const { lenis, scrollTo } = useLenis();
  const pageProgress = useScrollProgress();

  // Refresh ScrollTrigger when ready and on debounced resize
  useRefreshOnReady();

  // Three pinned test sections with ScrollTrigger
  useGSAP(
    () => {
      if (isReduced) {
        // Reduced motion: no pins, no scrubs, normal static layouts
        return;
      }

      const sections = ['#section-1', '#section-2', '#section-3'];

      sections.forEach((id) => {
        const sectionEl = containerRef.current?.querySelector(id);
        if (!sectionEl) return;

        const pinTarget = sectionEl.querySelector('.pin-content');
        const progressBar = sectionEl.querySelector('.pin-progress-bar');
        const animatedCard = sectionEl.querySelector('.pin-card');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionEl,
            pin: pinTarget || sectionEl,
            start: 'top top',
            end: '+=100%',
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        if (progressBar) {
          tl.fromTo(progressBar, { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0);
        }

        if (animatedCard) {
          tl.fromTo(
            animatedCard,
            { y: 60, opacity: 0.2, scale: 0.95 },
            { y: 0, opacity: 1, scale: 1, ease: 'power2.out' },
            0
          );
        }
      });
    },
    { scope: containerRef, dependencies: [isReduced] }
  );

  return (
    <div ref={containerRef} className="min-h-screen bg-surface-page text-surface-text">
      {/* Sticky Progress & Control Bar */}
      <div className="sticky top-0 z-50 border-b border-surface-border bg-surface-card/95 px-4 py-3 shadow-soft backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-surface-heading">Scroll Engine Demo</span>
            <span className="rounded-chip bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-text">
              /dev/scroll
            </span>
            <span
              className={`rounded-chip px-2.5 py-0.5 text-xs font-bold ${
                isReduced ? 'bg-amber/20 text-[#92400E] dark:text-[#FCD34D]' : 'bg-leaf/15 text-[#15803d] dark:text-green-400'
              }`}
            >
              {isReduced ? 'Reduced Motion: ON' : 'Smooth Scroll: Active'}
            </span>
          </div>

          {/* Anchor Navigation via lenis.scrollTo */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => scrollTo('#section-1')}
              className="rounded-chip border border-surface-border bg-surface-page px-3 py-1 font-semibold text-brand-text hover:bg-teal-soft"
            >
              Scene 1
            </button>
            <button
              type="button"
              onClick={() => scrollTo('#section-2')}
              className="rounded-chip border border-surface-border bg-surface-page px-3 py-1 font-semibold text-brand-text hover:bg-teal-soft"
            >
              Scene 2
            </button>
            <button
              type="button"
              onClick={() => scrollTo('#section-3')}
              className="rounded-chip border border-surface-border bg-surface-page px-3 py-1 font-semibold text-brand-text hover:bg-teal-soft"
            >
              Scene 3
            </button>
            <button
              type="button"
              onClick={() => scrollTo(0)}
              title="Scroll to top"
              className="rounded-chip bg-teal p-1.5 text-sand hover:bg-teal/90"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Simulation Toggle & Metric */}
          <div className="flex items-center gap-4 text-xs">
            <label className="flex cursor-pointer items-center gap-2 font-medium text-surface-muted hover:text-ink">
              <input
                type="checkbox"
                checked={overrideReduced}
                onChange={(e) => setOverrideReduced(e.target.checked)}
                className="rounded border-teal/30 text-brand-text focus:ring-teal"
              />
              <span>Simulate Reduced Motion</span>
            </label>

            <div className="font-mono text-xs font-bold text-surface-heading">
              Progress: {Math.round(pageProgress * 100)}%
            </div>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="absolute bottom-0 left-0 h-1 w-full bg-teal/10">
          <div
            className="h-full bg-teal transition-all duration-75"
            style={{ width: `${Math.round(pageProgress * 100)}%` }}
          />
        </div>
      </div>

      {/* Intro Hero Section */}
      <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-surface-heading sm:text-5xl">
          GSAP + Lenis Scroll Engine
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-surface-muted leading-relaxed">
          This test environment validates the single GSAP ticker loop, ScrollTrigger pinning and
          release, anchor navigation through <code>lenis.scrollTo()</code>, and automatic fallback
          to static layouts when <code>prefers-reduced-motion</code> is active.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4 text-xs font-medium text-surface-muted">
          <span className="flex items-center gap-1.5 rounded-card border border-surface-border bg-surface-card p-3 shadow-soft">
            <CheckCircle2 className="h-4 w-4 text-[#15803d] dark:text-green-400" />
            <span>Lenis Instance: {lenis ? 'Active' : 'Disabled (Reduced)'}</span>
          </span>
          <span className="flex items-center gap-1.5 rounded-card border border-surface-border bg-surface-card p-3 shadow-soft">
            <Sliders className="h-4 w-4 text-brand-text" />
            <span>Viewport: {isMobile ? 'Mobile (<768px)' : 'Desktop (≥768px)'}</span>
          </span>
          <span className="flex items-center gap-1.5 rounded-card border border-surface-border bg-surface-card p-3 shadow-soft">
            <Layers className="h-4 w-4 text-amber" />
            <span>3 Pinned Scenes with Scrub 0.6</span>
          </span>
        </div>

        <div className="mt-8">
          <Button
            variant="primary"
            onClick={() => scrollTo('#section-1')}
            rightIcon={<ArrowDown className="h-4 w-4" />}
          >
            Start Scroll Test
          </Button>
        </div>
      </section>

      {/* Section 1: Pinned Test Section */}
      <section
        id="section-1"
        className={`relative ${isReduced ? 'py-16' : 'min-h-[160vh]'}`}
      >
        <div className="pin-content flex min-h-screen flex-col items-center justify-center px-4">
          <div className="pin-card mx-auto max-w-2xl rounded-card border-2 border-surface-border bg-surface-card p-8 shadow-soft-lg text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-chip bg-brand-soft text-brand-text shadow-soft">
              <Sparkles className="h-7 w-7" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-text">Scene 1 / 3</span>
            <h2 className="mt-2 font-display text-2xl font-bold text-surface-heading sm:text-3xl">
              Scene S1: The Scope Gap
            </h2>
            <p className="mt-3 text-sm text-surface-muted leading-relaxed">
              When smooth scrolling is active, this section pins to the viewport as you scroll,
              animates progress from 0% to 100%, and unpins seamlessly to transition to Scene 2.
            </p>

            <div className="mt-6 overflow-hidden rounded-full bg-surface-page h-2 w-full border border-surface-border">
              <div className="pin-progress-bar h-full w-full origin-left bg-teal" />
            </div>

            <p className="mt-4 text-xs font-mono text-surface-muted">
              Pin rule: <code>anticipatePin: 1</code> &bull; <code>scrub: 0.6</code> &bull;{' '}
              <code>invalidateOnRefresh: true</code>
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Pinned Test Section */}
      <section
        id="section-2"
        className={`relative bg-ink text-sand ${isReduced ? 'py-16' : 'min-h-[160vh]'}`}
      >
        <div className="pin-content flex min-h-screen flex-col items-center justify-center px-4">
          <div className="pin-card mx-auto max-w-2xl rounded-card border border-teal-soft/20 bg-[#071614] p-8 shadow-ink text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-chip bg-amber/20 text-amber shadow-soft">
              <Shield className="h-7 w-7" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber">Scene 2 / 3</span>
            <h2 className="mt-2 font-display text-2xl font-bold text-sand sm:text-3xl">
              Scene S2: Verified Community Trust
            </h2>
            <p className="mt-3 text-sm text-surface-muted leading-relaxed">
              Testing contrast and pin timing on dark ink surfaces. Demonstrates that pinned DOM nodes
              release cleanly into normal page flow without causing cumulative layout shift (CLS).
            </p>

            <div className="mt-6 overflow-hidden rounded-full bg-black/40 h-2 w-full border border-teal-soft/10">
              <div className="pin-progress-bar h-full w-full origin-left bg-amber" />
            </div>

            <p className="mt-4 text-xs font-mono text-surface-muted">
              Surface: Ink (#0B1F1D) &bull; Single GSAP Ticker Loop
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Pinned Test Section */}
      <section
        id="section-3"
        className={`relative ${isReduced ? 'py-16' : 'min-h-[160vh]'}`}
      >
        <div className="pin-content flex min-h-screen flex-col items-center justify-center px-4">
          <div className="pin-card mx-auto max-w-2xl rounded-card border-2 border-leaf/30 bg-surface-card p-8 shadow-soft-lg text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-chip bg-leaf/15 text-[#15803d] dark:text-green-400 shadow-soft">
              <Award className="h-7 w-7" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#15803d] dark:text-green-400">Scene 3 / 3</span>
            <h2 className="mt-2 font-display text-2xl font-bold text-surface-heading sm:text-3xl">
              Scene S3: The Impact Outcome
            </h2>
            <p className="mt-3 text-sm text-surface-muted leading-relaxed">
              Final test section. Unpins at bottom to smoothly reveal the completion footer and
              navigation actions.
            </p>

            <div className="mt-6 overflow-hidden rounded-full bg-surface-page h-2 w-full border border-leaf/20">
              <div className="pin-progress-bar h-full w-full origin-left bg-leaf" />
            </div>

            <div className="mt-8 flex justify-center gap-3">
              <Button
                variant="primary"
                onClick={() => scrollTo(0)}
                leftIcon={<ArrowUp className="h-4 w-4" />}
              >
                Back to Top
              </Button>
              <Link to="/dev/ui">
                <Button variant="secondary">UI Showcase</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-border bg-surface-card py-12 text-center text-xs text-surface-muted">
        <p>SkillBridge Scroll Engine &bull; Lenis + GSAP ScrollTrigger Integration</p>
        <p className="mt-1">
          Zero-dependency text splitting &bull; Single rAF animation ticker &bull; WCAG 2.2 AA Accessible
        </p>
      </footer>
    </div>
  );
}

export function ScrollDevPage() {
  return (
    <ScrollProvider>
      <ScrollDevContent />
    </ScrollProvider>
  );
}

export default ScrollDevPage;
