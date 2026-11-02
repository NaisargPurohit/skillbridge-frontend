import React, { useRef, useEffect } from 'react';
import { Award } from 'lucide-react';
import { SceneMedia } from '../SceneMedia.jsx';
import { PassportCard } from '../../../features/passport/components/PassportCard.jsx';
import { gsap } from '../../../lib/gsap/register.js';

/**
 * Helper to mutate the PassportCard DOM totals elements synchronously during GSAP scrub.
 * Keeps scroll scrub smooth at 60/120 fps without causing React component re-renders.
 *
 * @param {HTMLElement} cardRoot - Root passport card DOM container.
 * @param {Object} totals - Current animated numeric totals.
 */
export function updatePassportTotalsDOM(cardRoot, totals) {
  if (!cardRoot) return;

  const tasksEl = cardRoot.querySelector('.passport-total-tasks');
  const hoursEl = cardRoot.querySelector('.passport-total-hours');
  const greenEl = cardRoot.querySelector('.passport-total-green');

  if (tasksEl && typeof totals.tasks === 'number') {
    tasksEl.textContent = `${Math.round(totals.tasks)}`;
  }
  if (hoursEl && typeof totals.hours === 'number') {
    hoursEl.textContent = `${Math.round(totals.hours)}`;
  }
  if (greenEl && typeof totals.greenTasks === 'number') {
    greenEl.textContent = `${Math.round(totals.greenTasks)}`;
  }
}

/**
 * PassportScene (S7) - Your verified Impact Passport.
 *
 * Assembles the verified student Impact Passport:
 * - Left/Centered heading: 'Your verified Impact Passport.'
 * - Reusable PassportCard component featuring name, three completed tasks with
 *   organisation and SDG chips, summary totals (tasks, estimated hours, green tasks),
 *   badges rack (First task, Five-star, Green task, 7-day streak) with shine sweep,
 *   and mandatory non-measured disclaimer: 'Hours are estimates from task cards.'
 * - Timeline: card rises into place, totals count up with proxy tweens, badges pop in
 *   with overshoot and shine sweep, and 'Download PDF' button pulses once.
 * - Mobile safe padding (pr-14) strictly preventing collision with the 44px right progress rail.
 */
export function PassportScene({ scene }) {
  const rootRef = useRef(null);
  const mediaRef = useRef(null);

  // Expose mediaRef on DOM element for GSAP timeline scrub binding
  useEffect(() => {
    if (rootRef.current) {
      rootRef.current.__passportMedia = mediaRef.current;
    }
  }, []);

  return (
    <div
      ref={rootRef}
      data-testid="passport-scene"
      className="passport-scene relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-ink pl-4 pr-14 py-4 text-sand selection:bg-teal-soft selection:text-teal sm:px-6 sm:py-6 lg:px-8 lg:py-8"
    >
      {/* 1. Background: SceneMedia for 'passport' scene (s7) */}
      <div className="absolute inset-0 z-0 h-full w-full pointer-events-none">
        <SceneMedia
          ref={mediaRef}
          sceneId={scene?.manifestId || 's7'}
          className="h-full w-full object-cover"
          altOverride="Digital Impact Passport stamped with verified campus organisation credentials and earned skills."
        />
        {/* Base dark tint layer ensuring WCAG AA >= 4.5:1 text contrast */}
        <div
          className="passport-scene-base-dark absolute inset-0 bg-ink/80 pointer-events-none"
          aria-hidden="true"
        />
        {/* Dark gradient overlay */}
        <div
          data-testid="passport-scene-overlay"
          className="passport-scene-overlay absolute inset-0 bg-gradient-to-b from-ink/95 via-ink/85 to-ink/95 lg:bg-gradient-to-r lg:from-ink/95 lg:via-ink/90 lg:to-ink/75 pointer-events-none"
          aria-hidden="true"
        />
        {/* Subtle leaf ambient glow honoring the green passport theme on ink */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-leaf/10 via-transparent to-transparent opacity-60 pointer-events-none"
          aria-hidden="true"
        />
      </div>

      {/* 2. Content Container: Two columns on desktop (>=1024px), single column on tablet/phone */}
      <div className="scene-container relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
        {/* Left Column (Desktop) / Top (Mobile): Heading & Eyebrow & Description */}
        <div className="passport-header flex flex-col justify-center text-center lg:text-left lg:col-span-5">
          <div
            data-testid="passport-eyebrow"
            className="mb-2.5 sm:mb-4 inline-flex items-center gap-2 self-center lg:self-start rounded-chip border border-teal-soft/30 bg-teal-soft/10 px-3 py-1 text-xs font-semibold text-teal-soft shadow-soft"
          >
            <Award className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" />
            <span>Permanent Campus Record</span>
          </div>

          <h2
            data-testid="passport-heading"
            className="font-display text-3xl font-bold tracking-tight text-sand sm:text-4xl lg:text-5xl"
          >
            Your verified Impact Passport.
          </h2>

          <p
            data-testid="passport-description"
            className="font-body mt-2 sm:mt-4 text-sm text-sand/90 sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0"
          >
            Every completed micro-task builds your portable record of real work. Verified endorsements and tangible campus contributions, permanently yours.
          </p>
        </div>

        {/* Right Column (Desktop) / Bottom (Mobile): Reusable PassportCard Wrapper */}
        <div className="w-full lg:col-span-7">
          <div className="passport-card-wrapper transition-transform mx-auto max-w-xl lg:max-w-none">
            <PassportCard compact={true} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Builds the GSAP timeline mapping for Scene S7:
 * - 0.00 to 0.30: Card rises and settles into place.
 * - 0.25 to 0.65: Totals count up using proxy tweens (tasks: 0->3, hours: 0->14, greenTasks: 0->2).
 * - 0.55 to 0.85: Badges pop in one by one with overshoot and shine sweep.
 * - 0.85 to 0.98: 'Download PDF' button pulses once.
 * - 0.98 to 1.00: Settle at final state.
 */
export function build(ctx) {
  const { timeline, q, reduced } = ctx;
  if (!timeline || !q) return;

  const cardWrapper = q('.passport-card-wrapper')[0];
  const cardRoot = q('.passport-card')[0];
  const badges = q('.passport-badge');
  const shineEl = q('.badge-shine-sweep')[0];
  const downloadBtn = q('.passport-download-btn')[0];

  // Set initial states via GSAP
  if (cardWrapper) {
    gsap.set(cardWrapper, { y: 30, rotationX: 4 });
  }

  // If reduced motion is requested, show final state directly without animations
  if (reduced) {
    if (cardWrapper) {
      gsap.set(cardWrapper, { y: 0, opacity: 1, rotationX: 0, transform: 'none' });
    }
    if (cardRoot) {
      updatePassportTotalsDOM(cardRoot, { tasks: 3, hours: 14, greenTasks: 2 });
    }
    if (badges) {
      gsap.set(badges, { scale: 1, opacity: 1, transform: 'none' });
    }
    if (downloadBtn) {
      gsap.set(downloadBtn, { scale: 1, opacity: 1 });
    }
    return;
  }

  // Initialize animated counters to 0 at the start of timeline
  if (cardRoot) {
    updatePassportTotalsDOM(cardRoot, { tasks: 0, hours: 0, greenTasks: 0 });
  }
  if (badges && badges.length) {
    gsap.set(badges, { scale: 0, opacity: 0 });
  }
  if (shineEl) {
    gsap.set(shineEl, { xPercent: -150 });
  }

  // 1. Card rises and tilts slightly into place (0.00 -> 0.30)
  if (cardWrapper) {
    timeline.to(
      cardWrapper,
      {
        y: 0,
        rotationX: 0,
        duration: 0.30,
        ease: 'power2.out',
      },
      0.00
    );
  }

  // 2. Totals count up using proxy tweens (0.25 -> 0.65)
  const totalsProxy = { tasks: 0, hours: 0, greenTasks: 0 };
  timeline.to(
    totalsProxy,
    {
      tasks: 3,
      hours: 14,
      greenTasks: 2,
      duration: 0.40,
      ease: 'power2.out',
      onUpdate: () => {
        updatePassportTotalsDOM(cardRoot, totalsProxy);
      },
    },
    0.25
  );

  // 3. Badges pop in one by one with a small overshoot (0.55 -> 0.85)
  if (badges && badges.length) {
    timeline.to(
      badges,
      {
        scale: 1,
        opacity: 1,
        duration: 0.15,
        stagger: 0.05,
        ease: 'back.out(2)',
      },
      0.55
    );
  }

  // Shine sweep: translated gradient overlay across the badges rack (0.65 -> 0.85)
  if (shineEl) {
    timeline.to(
      shineEl,
      {
        xPercent: 250,
        duration: 0.25,
        ease: 'power2.inOut',
      },
      0.65
    );
  }

  // 4. 'Download PDF' button pulses once at the end (0.85 -> 0.98)
  if (downloadBtn) {
    timeline.to(
      downloadBtn,
      {
        scale: 1.08,
        duration: 0.06,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
      },
      0.85
    );
  }
}

/**
 * Static layout under prefers-reduced-motion:
 * Shows card in final position, counters at final values (3 tasks, 14 hours, 2 green tasks),
 * all 4 badges visible, download button at rest, and disclaimer visible.
 */
export function buildStatic(ctx) {
  const { q } = ctx;
  if (!q) return;

  const cardWrapper = q('.passport-card-wrapper')[0];
  const cardRoot = q('.passport-card')[0];
  const badges = q('.passport-badge');
  const downloadBtn = q('.passport-download-btn')[0];

  if (cardWrapper) {
    cardWrapper.style.opacity = '1';
    cardWrapper.style.transform = 'none';
  }

  if (cardRoot) {
    updatePassportTotalsDOM(cardRoot, { tasks: 3, hours: 14, greenTasks: 2 });
  }

  if (badges && badges.length) {
    badges.forEach((badge) => {
      badge.style.opacity = '1';
      badge.style.transform = 'none';
    });
  }

  if (downloadBtn) {
    downloadBtn.style.opacity = '1';
    downloadBtn.style.transform = 'none';
  }
}

PassportScene.build = build;
PassportScene.buildStatic = buildStatic;

export default PassportScene;
