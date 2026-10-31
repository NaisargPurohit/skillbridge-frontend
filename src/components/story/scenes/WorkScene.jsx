import React, { useRef, useEffect } from 'react';
import { Sparkles, Coins, Check, Zap } from 'lucide-react';
import { SceneMedia } from '../SceneMedia.jsx';
import { TimelineStepper, WORK_TIMELINE_STEPS } from '../TimelineStepper.jsx';
import { StreakCalendar } from '../../../features/dashboard/components/StreakCalendar.jsx';

/**
 * Helper to mutate the Stepper DOM elements synchronously during GSAP scrub.
 * Keeps scroll at 60/120 fps without causing React component re-renders.
 */
export function updateStepperDOM(stepperRoot, currentStepIndex) {
  if (!stepperRoot) return;

  const listItems = stepperRoot.querySelectorAll('ol > li');
  if (!listItems || listItems.length === 0) return;

  listItems.forEach((li, idx) => {
    const stepWrapper = li.querySelector('.flex.items-center.gap-2\\.5') || li.firstElementChild;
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
      // Clear previous dynamic classes
      circle.classList.remove(
        'bg-teal',
        'text-sand',
        'border-2',
        'border-teal',
        'bg-teal-soft',
        'font-extrabold',
        'text-teal',
        'ring-4',
        'ring-teal/20',
        'border-surface-border',
        'bg-white',
        'text-surface-muted',
        'dark:bg-[#132B29]',
        'dark:border-teal-soft/20'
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
          'bg-teal-soft',
          'font-extrabold',
          'text-teal',
          'ring-4',
          'ring-teal/20'
        );
        circle.innerHTML = `<span class="tabular-nums">${idx + 1}</span>`;
      } else {
        circle.classList.add(
          'border',
          'border-surface-border',
          'bg-white',
          'text-surface-muted',
          'dark:bg-[#132B29]',
          'dark:border-teal-soft/20'
        );
        circle.innerHTML = `<span class="tabular-nums">${idx + 1}</span>`;
      }
    }

    // 3. Update label text color
    if (label) {
      label.classList.remove(
        'font-bold',
        'text-teal',
        'dark:text-teal-soft',
        'text-surface-text',
        'dark:text-sand',
        'text-surface-muted'
      );

      if (isCurrent) {
        label.classList.add('font-bold', 'text-teal', 'dark:text-teal-soft');
      } else if (isCompleted) {
        label.classList.add('font-semibold', 'text-surface-text', 'dark:text-sand');
      } else {
        label.classList.add('font-semibold', 'text-surface-muted');
      }
    }

    // 4. Update connecting bar
    if (bar) {
      if (isCompleted) {
        bar.classList.add('bg-teal');
        bar.classList.remove('bg-surface-border', 'dark:bg-teal-soft/20');
      } else {
        bar.classList.remove('bg-teal');
        bar.classList.add('bg-surface-border', 'dark:bg-teal-soft/20');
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
      cell.classList.remove('border-white/10', 'bg-white/5', 'text-sand/40');
      if (activeEl) {
        activeEl.style.opacity = '1';
        activeEl.style.transform = 'scale(1)';
      }
      if (patternEl) {
        patternEl.style.opacity = '1';
      }
    } else {
      cell.classList.remove('border-teal', 'bg-teal/20', 'text-sand');
      cell.classList.add('border-white/10', 'bg-white/5', 'text-sand/40');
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
 * Rules:
 * - Ink background with strong dark gradient overlay (>= 65-75% ink coverage) over afternoon-to-evening sequence.
 * - All text guarantees >= 4.5:1 WCAG contrast against background at every scroll position.
 * - Left: heading 'Do the work. Keep the streak.' + context copy.
 * - Right: glass-style panel with:
 *   (a) TimelineStepper with 5 steps (Applied, Assigned, Submitted, Revision, Accepted)
 *   (b) StreakCalendar mini heatmap of 14 days lighting up one by one with growing flame icon
 *   (c) Small coin chip ticking 100 to 120 with '+20 SkillCoins' pop on Acceptance
 * - Safe padding on mobile (`pr-14`) ensuring no content sits under the 44px right progress rail.
 * - buildStatic: full static state under reduced-motion.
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
      className="work-scene relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-ink pl-4 pr-14 py-16 text-sand selection:bg-teal-soft selection:text-teal sm:px-6 sm:py-24 lg:px-8"
    >
      {/* 1. Background: SceneMedia for 'work' scene (ScrollSequence, afternoon to evening) */}
      <div className="absolute inset-0 z-0 h-full w-full pointer-events-none">
        <SceneMedia
          ref={mediaRef}
          sceneId={scene?.manifestId || 's5'}
          className="h-full w-full object-cover"
          altOverride="Afternoon to evening sequence showing focused campus project execution."
        />
        {/* Base dark tint layer ensuring no text ever sits on pale or white placeholder areas */}
        <div
          className="work-scene-base-dark absolute inset-0 bg-ink/75 pointer-events-none"
          aria-hidden="true"
        />
        {/* Strong dark ink gradient overlay ensuring WCAG 2.2 AA (>= 4.5:1) contrast across all scroll positions */}
        <div
          data-testid="work-scene-overlay"
          className="work-scene-overlay absolute inset-0 bg-gradient-to-b from-ink/95 via-ink/90 to-ink/95 sm:bg-gradient-to-r sm:from-ink/95 sm:via-ink/90 sm:to-ink/85 pointer-events-none"
          aria-hidden="true"
        />
        {/* Ambient subtle teal glow */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-teal/15 via-transparent to-transparent opacity-60 pointer-events-none"
          aria-hidden="true"
        />
      </div>

      {/* 2. Content Container: Left Heading + Right Glass-Style Panel */}
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Heading and Context (Stacks on top on mobile) */}
          <div className="work-header lg:col-span-5 flex flex-col justify-center text-left">
            <div
              data-testid="work-eyebrow"
              className="mb-4 inline-flex w-fit items-center gap-2 rounded-chip border border-teal-soft/30 bg-teal-soft/10 px-3.5 py-1 text-xs font-semibold text-teal-soft shadow-soft"
            >
              <Zap className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" />
              <span>Milestone Delivery</span>
            </div>

            <h2
              data-testid="work-heading"
              className="font-display text-4xl font-bold tracking-tight text-sand sm:text-5xl lg:text-6xl"
            >
              Do the work. Keep the streak.
            </h2>

            <p
              data-testid="work-description"
              className="font-body mt-4 max-w-xl text-base text-sand/90 sm:text-lg leading-relaxed"
            >
              Deliver your project step by step with zero ambiguity. Track your active daily streak, collaborate directly with organisations, and earn virtual SkillCoins the moment your deliverable is accepted.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-sand/90">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sand/10 px-3 py-1 font-medium">
                <Check className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" />
                Verified Acceptance
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sand/10 px-3 py-1 font-medium">
                <Sparkles className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
                +20 SkillCoins on Acceptance
              </span>
            </div>
          </div>

          {/* Right Column: Glass-Style Interactive Panel */}
          <div className="work-panel-wrapper lg:col-span-7">
            <div
              data-testid="work-glass-panel"
              className="work-glass-panel dark relative rounded-card border border-white/20 bg-ink/75 p-6 shadow-card backdrop-blur-md sm:p-8 text-sand"
              style={
                reduced
                  ? { opacity: 1, transform: 'none' }
                  : { opacity: 0, transform: 'translateY(24px)' }
              }
            >
              {/* (a) TimelineStepper with 5 steps */}
              <div className="mb-8">
                <div className="mb-3 flex items-center justify-between">
                  <h3
                    data-testid="work-panel-title"
                    className="font-display text-xs font-bold uppercase tracking-wider text-teal-soft"
                  >
                    Workflow Progress
                  </h3>
                  <span className="text-xs font-medium text-sand/90">5 Milestone Stages</span>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/25 p-4 sm:p-5">
                  <TimelineStepper
                    steps={WORK_TIMELINE_STEPS}
                    currentStep={reduced ? 4 : 0}
                  />
                </div>
              </div>

              {/* (b) StreakCalendar Mini Heatmap of 14 Days */}
              <div className="mb-6">
                <div className="rounded-xl border border-white/10 bg-black/25 p-4 sm:p-5">
                  <StreakCalendar
                    days={14}
                    activeCount={reduced ? 14 : 0}
                    streakCount={7}
                    streakLabel="Day 7"
                    reduced={reduced}
                  />
                </div>
              </div>

              {/* (c) Coin Chip and Reward Pop */}
              <div className="work-reward-panel rounded-xl border border-white/15 bg-black/35 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="relative inline-flex items-center">
                      {/* Small Coin Chip ticking 100 to 120 */}
                      <span
                        data-testid="work-coin-chip"
                        role="status"
                        aria-label={reduced ? '120 SkillCoins' : '100 SkillCoins'}
                        className="work-coin-chip inline-flex items-center gap-1.5 rounded-chip border border-amber/40 bg-amber/15 px-3.5 py-1 text-sm font-bold text-amber shadow-soft"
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
                        className="coin-pop absolute -top-8 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full border border-amber/60 bg-amber px-2.5 py-0.5 text-xs font-bold text-ink shadow-[0_4px_16px_rgba(245,158,11,0.55)] whitespace-nowrap"
                        style={
                          reduced
                            ? { opacity: 1, transform: 'translateX(-50%) scale(1)' }
                            : { opacity: 0, transform: 'translateX(-50%) scale(0)' }
                        }
                      >
                        <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>+20 SkillCoins</span>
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
