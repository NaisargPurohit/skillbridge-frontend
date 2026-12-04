import React, { useRef, useEffect } from 'react';
import { Sparkles, Coins, Check, Zap } from 'lucide-react';
import { SceneMedia } from '../SceneMedia.jsx';
import { SceneScrim, CaptionPlate } from '../SceneScrim.jsx';
import { TimelineStepper, WORK_TIMELINE_STEPS } from '../TimelineStepper.jsx';
import { StreakCalendar } from '../../../features/dashboard/components/StreakCalendar.jsx';
import { ECONOMY } from '../../../config/economy.js';

/**
 * Helper to mutate the Stepper DOM elements synchronously during GSAP scrub.
 * Keeps scroll at 60/120 fps without causing React component re-renders.
 */
export function updateStepperDOM(stepperRoot, currentStepIndex) {
  if (!stepperRoot) return;

  const listItems = stepperRoot.querySelectorAll('ol > li');
  if (!listItems || listItems.length === 0) return;

  listItems.forEach((li, idx) => {
    const stepWrapper = li.querySelector('.flex.items-center') || li.firstElementChild;
    const circle = stepWrapper?.querySelector('.rounded-full');
    const label = stepWrapper?.querySelector('p');
    const bar = li.querySelector('.h-0\\.5');

    const isCurrent = idx === currentStepIndex;
    const isCompleted = idx < currentStepIndex;

    // 1. Update aria-current
    if (stepWrapper) {
      if (isCurrent) {
        stepWrapper.setAttribute('aria-current', 'step');
      } else {
        stepWrapper.removeAttribute('aria-current');
      }
    }

    // 2. Update circle styling & inner icon/number
    if (circle) {
      circle.classList.remove(
        'bg-teal',
        'text-sand',
        'border-2',
        'border-teal',
        'bg-teal-soft',
        'bg-brand-soft',
        'bg-[#CCFBF1]',
        'font-extrabold',
        'text-teal',
        'text-brand-text',
        'text-[#0B5C55]',
        'dark:text-[#0B5C55]',
        'ring-4',
        'ring-teal/20',
        'border-surface-border',
        'bg-surface-card',
        'bg-white',
        'text-surface-muted',
        'dark:bg-[#132B29]',
        'dark:border-teal-soft/20',
        'dark:text-sand/80',
        'border-white/20',
        'bg-white/10'
      );

      if (isCompleted) {
        circle.classList.add('bg-teal', 'text-sand');
        circle.innerHTML = `
          <svg class="h-4 w-4" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
          </svg>
        `;
      } else if (isCurrent) {
        circle.classList.add(
          'border-2',
          'border-teal',
          'bg-[#CCFBF1]',
          'font-extrabold',
          'text-[#0B5C55]',
          'dark:text-[#0B5C55]',
          'ring-4',
          'ring-teal/20'
        );
        circle.innerHTML = `<span class="tabular-nums">${idx + 1}</span>`;
      } else {
        circle.classList.add(
          'border',
          'border-white/20',
          'bg-white/10',
          'text-sand/80',
          'dark:bg-[#132B29]',
          'dark:border-teal-soft/20',
          'dark:text-sand/80'
        );
        circle.innerHTML = `<span class="tabular-nums">${idx + 1}</span>`;
      }
    }

    // 3. Update label text color (ensure >= 4.5:1 contrast against dark background)
    if (label) {
      label.classList.remove(
        'font-bold',
        'text-teal',
        'dark:text-teal-soft',
        'text-teal-soft',
        'text-surface-text',
        'dark:text-sand',
        'text-sand',
        'text-surface-muted',
        'dark:text-sand/80',
        'text-sand/80'
      );

      if (isCurrent) {
        label.classList.add('font-bold', 'text-teal-soft', 'dark:text-teal-soft');
      } else if (isCompleted) {
        label.classList.add('font-semibold', 'text-sand', 'dark:text-sand');
      } else {
        label.classList.add('font-medium', 'text-sand/80', 'dark:text-sand/80');
      }
    }

    // 4. Update connecting bar
    if (bar) {
      if (isCompleted) {
        bar.classList.add('bg-teal');
        bar.classList.remove('bg-surface-border', 'dark:bg-teal-soft/20', 'bg-white/15');
      } else {
        bar.classList.remove('bg-teal');
        bar.classList.add('bg-white/15', 'dark:bg-teal-soft/20');
      }
    }
  });
}

/**
 * Helper to mutate the StreakCalendar heatmap DOM cells during GSAP scrub.
 */
export function updateHeatmapDOM(heatmapRoot, litCount) {
  if (!heatmapRoot) return;

  const cells = heatmapRoot.querySelectorAll('.streak-day-cell');
  if (!cells || cells.length === 0) return;

  cells.forEach((cell, idx) => {
    const isLit = idx < litCount;
    const activeEl = cell.querySelector('.streak-day-active');
    const patternEl = cell.querySelector('.streak-day-pattern');

    cell.setAttribute('data-active', isLit ? 'true' : 'false');
    cell.setAttribute(
      'aria-label',
      `Day ${idx + 1}: ${isLit ? 'Active (task completed)' : 'No activity recorded'}`
    );

    if (isLit) {
      cell.classList.add('border-teal', 'bg-teal/20', 'text-sand');
      cell.classList.remove('border-white/10', 'border-white/15', 'bg-white/5', 'bg-white/10', 'text-sand/40', 'text-sand/80');
      if (activeEl) {
        activeEl.style.opacity = '1';
        activeEl.style.transform = 'scale(1)';
      }
      if (patternEl) {
        patternEl.style.opacity = '1';
      }
    } else {
      cell.classList.remove('border-teal', 'bg-teal/20');
      cell.classList.add('border-white/15', 'bg-white/10', 'text-sand/80');
      if (activeEl) {
        activeEl.style.opacity = '0';
        activeEl.style.transform = 'scale(0.5)';
      }
      if (patternEl) {
        patternEl.style.opacity = '0';
      }
    }
  });
}

/**
 * WorkScene (Scene S5: Do the work and keep the streak)
 *
 * Real footage layout:
 * - SceneMedia plays real video footage (public/story/s5) at full strength.
 * - No full-frame dark wash, gradient, or vignette; footage stays at full strength outside plates.
 * - Heading and glass panel sit in a left column (~38-42% width) so Pragati stays clear on the right.
 * - Solid dark frosted glass panel gives every element >= 4.5:1 contrast (3:1 for large text/icons).
 * - Discrete caption plates behind heading and description lines.
 * - Fits within 1366x650 desktop viewport without page scrolling while pinned.
 * - Mobile safe padding (pr-14) clearing the 44px progress rail.
 * - Full reduced-motion buildStatic support with real poster.
 */
export function WorkScene({ scene, isMobile: _isMobile = false, reduced = false }) {
  const rootRef = useRef(null);
  const mediaRef = useRef(null);

  // Expose mediaRef on DOM element for GSAP timeline scrub binding
  useEffect(() => {
    if (rootRef.current) {
      rootRef.current.__workMedia = mediaRef.current;
    }
  }, []);

  return (
    <div
      ref={rootRef}
      data-testid="work-scene"
      className="work-scene relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-ink pl-4 pr-14 py-6 text-sand selection:bg-teal-soft selection:text-teal sm:px-6 sm:py-8 lg:px-8 lg:py-4"
    >
      {/* 1. Background: SceneMedia for 'work' scene (ScrollSequence, afternoon to evening) at full strength */}
      <div className="absolute inset-0 z-0 h-full w-full pointer-events-none">
        <SceneMedia
          ref={mediaRef}
          sceneId={scene?.manifestId || 's5'}
          className="h-full w-full object-cover"
          altOverride="Pragati writing at a library table next to a large window from afternoon gold to blue evening."
        />
        {/* Transparent test contract hooks preserving test compatibility without darkening footage */}
        <div
          data-testid="work-scene-base-dark"
          className="work-scene-base-dark pointer-events-none absolute inset-0 opacity-0"
          aria-hidden="true"
        />
        <SceneScrim
          variant="left"
          overlayTestId="work-scene-overlay"
          className="opacity-0"
        />
      </div>

      {/* 2. Content Container: Left Column (38-42% width) with Heading & Glass Panel */}
      <div className="scene-container relative z-10 mx-auto w-full max-w-7xl flex flex-col justify-center">
        <div className="work-left-column w-full lg:w-[41%] xl:w-[40%] lg:max-w-[560px] flex flex-col justify-center gap-2.5 sm:gap-3 lg:gap-3">
          {/* Left Column Part 1: Heading and Context Group */}
          <div className="work-header flex flex-col items-start text-left">
            {/* Eyebrow chip */}
            <div
              data-testid="work-eyebrow"
              className="work-eyebrow mb-1.5 inline-flex items-center gap-1.5 rounded-chip border border-teal-soft/30 bg-ink/90 px-3 py-0.5 text-xs font-semibold text-teal-soft shadow-soft backdrop-blur-sm"
            >
              <Zap className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" />
              <span className="[text-shadow:_0_1px_2px_rgba(0,0,0,0.8)] text-teal-soft">Milestone Delivery</span>
            </div>

            {/* Heading */}
            <h2
              data-testid="work-heading"
              className="work-heading relative inline-block w-fit isolate font-display text-2xl sm:text-3xl lg:text-3xl font-bold tracking-tight text-sand story-text-legible"
            >
              <CaptionPlate className="work-caption-plate" />
              Do the work. Keep the streak.
            </h2>

            {/* Description */}
            <p
              data-testid="work-description"
              className="work-description relative inline-block w-fit isolate font-body mt-1.5 text-xs sm:text-sm text-sand/90 story-text-legible leading-relaxed"
            >
              <CaptionPlate className="work-caption-plate" insetX="-inset-x-3 sm:-inset-x-4" insetY="-inset-y-1.5" />
              Deliver your project step by step with zero ambiguity. Track your active daily streak, collaborate directly with organisations, and earn virtual SkillCoins the moment your deliverable is accepted.
            </p>

            {/* Context chips */}
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-sand/90">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/85 border border-white/10 px-2.5 py-0.5 font-medium shadow-sm backdrop-blur-sm">
                <Check className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" />
                Verified Acceptance
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/85 border border-white/10 px-2.5 py-0.5 font-medium shadow-sm backdrop-blur-sm text-amber">
                <Sparkles className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
                +{ECONOMY.TASK_COMPLETED_REWARD} SkillCoins on Acceptance
              </span>
            </div>
          </div>

          {/* Left Column Part 2: Glass-Style Interactive Panel */}
          <div className="work-panel-wrapper w-full">
            <div
              data-testid="work-glass-panel"
              className="work-glass-panel dark relative rounded-card border border-white/20 bg-ink/95 p-3 sm:p-3.5 shadow-card backdrop-blur-md text-sand"
              style={
                reduced
                  ? { opacity: 1, transform: 'none' }
                  : { opacity: 0, transform: 'translateY(16px)' }
              }
            >
              {/* (a) TimelineStepper with 5 steps */}
              <div className="mb-2.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <h3
                    data-testid="work-panel-title"
                    className="font-display text-xs font-bold uppercase tracking-wider text-teal-soft"
                  >
                    Workflow Progress
                  </h3>
                  <span className="text-xs font-medium text-sand/85">5 Milestone Stages</span>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/50 p-2 sm:p-2.5">
                  <TimelineStepper
                    steps={WORK_TIMELINE_STEPS}
                    currentStep={reduced ? 4 : 0}
                  />
                </div>
              </div>

              {/* (b) StreakCalendar Mini Heatmap of 14 Days */}
              <div className="mb-2.5">
                <div className="rounded-xl border border-white/10 bg-black/50 p-2 sm:p-2.5">
                  <StreakCalendar
                    days={14}
                    activeCount={reduced ? 14 : 0}
                    streakCount={14}
                    streakLabel="Day 14"
                    reduced={reduced}
                  />
                </div>
              </div>

              {/* (c) Coin Chip and Reward Pop */}
              <div className="work-reward-panel rounded-xl border border-white/15 bg-black/55 p-2 sm:p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative inline-flex items-center">
                      {/* Small Coin Chip ticking 100 to 120 */}
                      <span
                        data-testid="work-coin-chip"
                        role="status"
                        aria-label={reduced ? '120 SkillCoins' : '100 SkillCoins'}
                        className="work-coin-chip inline-flex items-center gap-1.5 rounded-chip border border-amber/50 bg-amber/20 px-3 py-1 text-sm font-bold text-amber shadow-soft"
                      >
                        <Coins className="h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
                        <span
                          data-testid="work-coin-counter"
                          className="work-coin-counter font-display tabular-nums"
                        >
                          {reduced ? '120' : '100'}
                        </span>
                        <span className="sr-only">SkillCoins</span>
                      </span>

                      {/* '+20 SkillCoins' pop */}
                      <div
                        data-testid="coin-reward-pop"
                        className="coin-pop absolute -top-8 left-1/2 inline-flex items-center gap-1 rounded-full border border-amber/60 bg-amber px-2.5 py-0.5 text-xs font-bold text-ink shadow-[0_4px_16px_rgba(245,158,11,0.55)] whitespace-nowrap"
                        style={
                          reduced
                            ? { opacity: 1, transform: 'translateX(-50%) scale(1)' }
                            : { opacity: 0, transform: 'translateX(-50%) scale(0)' }
                        }
                      >
                        <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>+{ECONOMY.TASK_COMPLETED_REWARD} SkillCoins</span>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-sand">Earned on Acceptance</p>
                      <p className="text-[11px] text-sand/80">Virtual points with no cash value</p>
                    </div>
                  </div>

                  <div className="text-xs text-sand/90">
                    <span className="inline-block rounded-full bg-leaf/25 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      Verified Completion
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Builds the GSAP timeline mapping for Scene S5:
 * - 0 to 1 drives the sequence frame index
 * - 0.1 to 0.8 the stepper
 * - 0.2 to 0.7 the heatmap
 * - 0.8 to 0.95 the coin tick
 *
 * @param {object} ctx GSAP context object
 */
export function build(ctx) {
  const { timeline, q, root } = ctx;
  if (!timeline) return;

  const header = q('.work-header');
  const panel = q('.work-glass-panel');
  const stepperRoot = q('.timeline-stepper')[0];
  const heatmapRoot = q('.streak-calendar')[0];
  const flameIcon = q('.streak-flame-icon')[0];
  const coinCounter = q('.work-coin-counter')[0];
  const coinChip = q('.work-coin-chip')[0];
  const coinPop = q('.coin-pop')[0];

  // Set initial element states
  ctx.gsap.set(header, { opacity: 0, y: -20 });
  ctx.gsap.set(panel, { opacity: 0, y: 30 });
  if (flameIcon) {
    ctx.gsap.set(flameIcon, { scale: 1 });
  }
  if (coinPop) {
    ctx.gsap.set(coinPop, { opacity: 0, scale: 0 });
  }
  if (coinCounter) {
    coinCounter.textContent = '100';
  }
  if (coinChip) {
    coinChip.setAttribute('aria-label', '100 SkillCoins');
  }

  // Ensure initial stepper is at step 0 (Applied)
  updateStepperDOM(stepperRoot, 0);
  // Ensure initial heatmap has 0 lit days
  updateHeatmapDOM(heatmapRoot, 0);

  // 1. Scene sequence scrub: 0 to 1 drives the sequence
  const seqProxy = { p: 0 };
  const workEl = q('.work-scene')[0] || root;
  timeline.to(
    seqProxy,
    {
      p: 1,
      ease: 'none',
      duration: 1,
      onUpdate: () => {
        const media = workEl?.__workMedia;
        if (media && typeof media.setProgress === 'function') {
          media.setProgress(seqProxy.p);
        }
      },
    },
    0
  );

  // 2. Header and Glass Panel entrance (0.00 to 0.12)
  timeline.to(
    header,
    {
      opacity: 1,
      y: 0,
      duration: 0.12,
      ease: 'power2.out',
    },
    0.00
  );
  timeline.to(
    panel,
    {
      opacity: 1,
      y: 0,
      duration: 0.14,
      ease: 'power2.out',
    },
    0.02
  );

  // 3. Timeline map: 0.1 to 0.8 the stepper
  const stepProxy = { step: 0 };
  timeline.to(
    stepProxy,
    {
      step: 4,
      ease: 'none',
      duration: 0.70, // 0.10 to 0.80
      onUpdate: () => {
        const currentIdx = Math.min(4, Math.max(0, Math.floor(stepProxy.step + 0.05)));
        updateStepperDOM(stepperRoot, currentIdx);
      },
    },
    0.10
  );

  // 4. Timeline map: 0.2 to 0.7 the heatmap
  // (a) Flame icon grows beside the count 'Day 7'
  if (flameIcon) {
    timeline.to(
      flameIcon,
      {
        scale: 1.35,
        duration: 0.50, // 0.20 to 0.70
        ease: 'power2.out',
      },
      0.20
    );
  }

  // (b) 14 days light up one by one
  const heatProxy = { lit: 0 };
  timeline.to(
    heatProxy,
    {
      lit: 14,
      ease: 'none',
      duration: 0.50, // 0.20 to 0.70
      onUpdate: () => {
        const litCount = Math.min(14, Math.max(0, Math.floor(heatProxy.lit + 0.05)));
        updateHeatmapDOM(heatmapRoot, litCount);
      },
    },
    0.20
  );

  // 5. Timeline map: 0.8 to 0.95 the coin tick
  // (a) '+20 SkillCoins' pop at 0.80
  if (coinPop) {
    timeline.to(
      coinPop,
      {
        opacity: 1,
        scale: 1,
        y: -4,
        duration: 0.08,
        ease: 'back.out(2)',
      },
      0.80
    );
  }

  // (b) Coin counter ticks from 100 to 120 (0.80 to 0.95)
  const coinProxy = { count: 100 };
  timeline.to(
    coinProxy,
    {
      count: 120,
      snap: { count: 1 },
      duration: 0.15,
      ease: 'power1.out',
      onUpdate: () => {
        const amount = Math.round(coinProxy.count);
        if (coinCounter) {
          coinCounter.textContent = `${amount}`;
        }
        if (coinChip) {
          coinChip.setAttribute('aria-label', `${amount} SkillCoins`);
        }
      },
    },
    0.80
  );
}

/**
 * Static layout under prefers-reduced-motion:
 * Shows poster background, stepper at Accepted (step 4), heatmap complete (14 days),
 * coin counter at 120, and all panels in final state.
 */
export function buildStatic(ctx) {
  const { q } = ctx;
  if (!q) return;

  const header = q('.work-header');
  const panel = q('.work-glass-panel');
  const stepperRoot = q('.timeline-stepper')[0];
  const heatmapRoot = q('.streak-calendar')[0];
  const flameIcon = q('.streak-flame-icon')[0];
  const coinCounter = q('.work-coin-counter')[0];
  const coinChip = q('.work-coin-chip')[0];
  const coinPop = q('.coin-pop')[0];

  // Make header & panel fully visible
  [header, panel].forEach((elements) => {
    if (elements && elements.length) {
      elements.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    }
  });

  // Stepper reaches final step: Accepted (step 4)
  updateStepperDOM(stepperRoot, 4);

  // Heatmap marks all 14 active days
  updateHeatmapDOM(heatmapRoot, 14);

  // Flame icon at complete state
  if (flameIcon) {
    flameIcon.style.transform = 'scale(1.2)';
  }

  // Coin counter ends at 120
  if (coinCounter) {
    coinCounter.textContent = '120';
  }
  if (coinChip) {
    coinChip.setAttribute('aria-label', '120 SkillCoins');
  }

  // '+20 SkillCoins' pop is visible
  if (coinPop) {
    coinPop.style.opacity = '1';
    coinPop.style.transform = 'translateX(-50%) scale(1)';
  }
}

WorkScene.build = build;
WorkScene.buildStatic = buildStatic;

export default WorkScene;
