import React, { useRef } from 'react';
import { Leaf, Check, AlertCircle, Clock, Sparkles, Lock, Building2, Timer } from 'lucide-react';

/**
 * MatchScene (Scene S3: See exactly why you match)
 *
 * Rules:
 * - Ink background (`bg-ink text-sand`).
 * - Heading 'See exactly why you match.' plus one supporting sentence.
 * - Three mock task cards (title, organisation, effort, a Green Task leaf badge on one)
 *   that stagger in from below with a slight rotation. One card is highlighted.
 * - On the highlighted card, an SVG ProgressRing fills from 0 to 82 with the
 *   number counting in sync, then reason chips slide in one by one:
 *   'Meets 4 of 5 required skills', 'Figma 3 of 3', 'Missing: Illustrator',
 *   'You have 8 free hours, 6 needed'.
 * - A second panel titled 'How to reach 90%' appears blurred with a small premium
 *   lock icon and the caption 'Full breakdown is a premium feature, unlocked with SkillCoins.'
 * - Timeline map: 0 to 0.25 cards in; 0.25 to 0.6 ring and counter; 0.6 to 0.85 chips; 0.85 to 1 blurred panel.
 * - buildStatic: everything visible in the final state.
 * - Chips are real list items.
 * - Ring has role img with an aria-label giving the value in words: '82 percent match'.
 * - Blur and opacity only (no filter animation on large areas; use a pre-blurred layer that fades).
 */
export function MatchScene({ scene: _scene, isMobile: _isMobile = false, reduced = false }) {
  const rootRef = useRef(null);

  // Circumference for r=44 circle (2 * PI * 44 ≈ 276.46)
  const circumference = 276.46;
  const targetOffset = circumference * (1 - 0.82); // 49.76 for 82%

  return (
    <div
      ref={rootRef}
      data-testid="match-scene"
      className="match-scene relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-ink px-4 py-16 text-sand selection:bg-teal-soft selection:text-teal sm:px-6 sm:py-24 lg:px-8"
    >
      {/* Decorative ambient gradient backdrop */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal/15 via-transparent to-transparent opacity-60"
        aria-hidden="true"
      />

      <div className="scene-container relative z-10 mx-auto w-full max-w-6xl">
        {/* Header: Heading and supporting sentence */}
        <div className="match-header mb-10 text-center sm:mb-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-chip border border-teal/30 bg-teal/15 px-3.5 py-1 text-xs font-semibold text-teal-soft shadow-soft">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Smart Fit Engine</span>
          </div>

          <h2 className="font-display text-4xl font-bold tracking-tight text-sand sm:text-5xl lg:text-6xl">
            See exactly why you match.
          </h2>

          <p className="font-body mx-auto mt-4 max-w-2xl text-base text-sand/80 sm:text-lg lg:text-xl">
            A transparent breakdown of your skills, course tools, and availability before you apply.
          </p>
        </div>

        {/* Three Mock Task Cards Grid */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Card 1: Campus Bike Share Map (Green Task) */}
          <div
            className="match-card relative rounded-card border border-sand/10 bg-[#0E2422]/90 p-5 shadow-card backdrop-blur-sm sm:p-6 lg:col-span-3 lg:mt-6"
            style={reduced ? { opacity: 1, transform: 'none' } : undefined}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-chip border border-leaf/40 bg-leaf/15 px-2.5 py-0.5 text-xs font-semibold text-[#4ADE80]">
                <Leaf className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Green Task</span>
              </span>
              <span className="text-xs font-bold text-sand/60">65% match</span>
            </div>

            <h3 className="font-display mt-3 text-lg font-bold text-sand">
              Campus Bike Share Map
            </h3>

            <div className="mt-3 flex items-center gap-3 text-xs text-sand/70">
              <span className="flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-sand/50" aria-hidden="true" />
                Sustainability Office
              </span>
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-xs text-sand/60">
              <Timer className="h-3.5 w-3.5 text-sand/50" aria-hidden="true" />
              <span>3 hours</span>
            </div>

            <div className="mt-4 border-t border-sand/10 pt-3">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand/10">
                <div className="h-full rounded-full bg-leaf/80" style={{ width: '65%' }} />
              </div>
            </div>
          </div>

          {/* Card 2: Club Fair Visual Identity (HIGHLIGHTED CARD) */}
          <div
            className="match-card match-card-highlighted relative rounded-card border-2 border-teal/60 bg-[#122E2B] p-6 shadow-[0_0_35px_rgba(15,118,110,0.25)] backdrop-blur-sm sm:p-8 lg:col-span-6"
            style={reduced ? { opacity: 1, transform: 'none' } : undefined}
          >
            {/* Top row: Highlight badge & Effort */}
            <div className="flex items-center justify-between gap-2 border-b border-sand/10 pb-4">
              <div className="inline-flex items-center gap-1.5 rounded-chip border border-teal/50 bg-teal/25 px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-soft shadow-soft">
                <Sparkles className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" />
                <span>Top Match</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-teal-soft">
                <Timer className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                <span>6 hours</span>
              </div>
            </div>

            {/* Task Info */}
            <div className="mt-4">
              <h3 className="font-display text-2xl font-bold tracking-tight text-sand sm:text-3xl">
                Club Fair Visual Identity
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-sand/70">
                <Building2 className="h-4 w-4 text-teal" aria-hidden="true" />
                <span>Student Union Board</span>
              </p>
            </div>

            {/* Match Breakdown Section: ProgressRing & Reason Chips */}
            <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
              {/* SVG ProgressRing with role="img" and aria-label in words */}
              <div
                role="img"
                aria-label="82 percent match"
                className="match-ring relative inline-flex shrink-0 items-center justify-center self-center sm:self-auto"
                style={{ width: 96, height: 96 }}
              >
                <svg
                  width="96"
                  height="96"
                  viewBox="0 0 96 96"
                  className="-rotate-90 transform"
                  aria-hidden="true"
                >
                  {/* Background Track */}
                  <circle
                    cx="48"
                    cy="48"
                    r="44"
                    strokeWidth="8"
                    className="fill-none stroke-teal-soft/10"
                  />
                  {/* Animated Progress Arc */}
                  <circle
                    cx="48"
                    cy="48"
                    r="44"
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={reduced ? targetOffset : circumference}
                    strokeLinecap="round"
                    className="match-ring-circle fill-none stroke-teal transition-none"
                  />
                </svg>

                {/* Counter text inside ring */}
                <span
                  className="match-ring-counter absolute font-display text-2xl font-bold tabular-nums text-sand"
                  aria-hidden="true"
                >
                  {reduced ? '82%' : '0%'}
                </span>
              </div>

              {/* Reason Chips: Real list items (<ul> <li>) */}
              <ul
                className="match-chips-list flex flex-1 flex-col gap-2"
                aria-label="Match breakdown reasons"
              >
                <li
                  className="match-chip inline-flex items-center gap-2 rounded-chip border border-teal/40 bg-teal/20 px-3 py-1.5 text-xs font-semibold text-teal-soft shadow-soft"
                  style={reduced ? { opacity: 1, transform: 'none' } : undefined}
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-teal-soft" aria-hidden="true" />
                  <span>Meets 4 of 5 required skills</span>
                </li>

                <li
                  className="match-chip inline-flex items-center gap-2 rounded-chip border border-teal/40 bg-teal/20 px-3 py-1.5 text-xs font-semibold text-teal-soft shadow-soft"
                  style={reduced ? { opacity: 1, transform: 'none' } : undefined}
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-teal-soft" aria-hidden="true" />
                  <span>Figma 3 of 3</span>
                </li>

                <li
                  className="match-chip match-chip-missing inline-flex items-center gap-2 rounded-chip border border-amber/40 bg-amber/20 px-3 py-1.5 text-xs font-semibold text-amber shadow-soft"
                  style={reduced ? { opacity: 1, transform: 'none' } : undefined}
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-amber" aria-hidden="true" />
                  <span>Missing: Illustrator</span>
                </li>

                <li
                  className="match-chip inline-flex items-center gap-2 rounded-chip border border-teal/40 bg-teal/20 px-3 py-1.5 text-xs font-semibold text-teal-soft shadow-soft"
                  style={reduced ? { opacity: 1, transform: 'none' } : undefined}
                >
                  <Clock className="h-3.5 w-3.5 shrink-0 text-teal-soft" aria-hidden="true" />
                  <span>You have 8 free hours, 6 needed</span>
                </li>
              </ul>
            </div>

            {/* Second Panel: 'How to reach 90%' with pre-blurred layer & lock icon */}
            <div
              className="match-premium-panel relative mt-6 overflow-hidden rounded-2xl border border-amber/35 bg-[#091D1B] p-4 text-center shadow-card sm:p-5"
              style={reduced ? { opacity: 1, transform: 'none' } : undefined}
            >
              {/* Pre-blurred content layer underneath (fades in as a unit without dynamic filter animations) */}
              <div
                className="match-blurred-layer pointer-events-none select-none blur-[3px] opacity-35"
                aria-hidden="true"
              >
                <div className="mb-2 flex items-center justify-between text-xs text-sand/80">
                  <span className="font-medium">1. Complete Illustrator Primer micro-task</span>
                  <span className="font-bold text-amber">+5%</span>
                </div>
                <div className="mb-2 flex items-center justify-between text-xs text-sand/80">
                  <span className="font-medium">2. Verify Vector Graphics badge</span>
                  <span className="font-bold text-amber">+3%</span>
                </div>
                <div className="flex items-center justify-between text-xs text-sand/80">
                  <span className="font-medium">3. Allocate 6 free Friday hours</span>
                  <span className="font-bold text-amber">+2%</span>
                </div>
              </div>

              {/* Overlay card content: lock icon, title, and caption */}
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink/65 p-4 text-center backdrop-blur-[2px]">
                <div className="mb-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-amber/40 bg-amber/20 text-amber shadow-soft">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <h4 className="font-display text-sm font-bold tracking-wide text-sand">
                  How to reach 90%
                </h4>
                <p className="font-body mt-1 max-w-xs text-xs text-sand/85">
                  Full breakdown is a premium feature, unlocked with SkillCoins.
                </p>
              </div>
            </div>
          </div>

          {/* Card 3: Alumni Mentorship Directory */}
          <div
            className="match-card relative rounded-card border border-sand/10 bg-[#0E2422]/90 p-5 shadow-card backdrop-blur-sm sm:p-6 lg:col-span-3 lg:mt-6"
            style={reduced ? { opacity: 1, transform: 'none' } : undefined}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-sand/50">Campus Service</span>
              <span className="text-xs font-bold text-sand/60">58% match</span>
            </div>

            <h3 className="font-display mt-3 text-lg font-bold text-sand">
              Alumni Mentorship Directory
            </h3>

            <div className="mt-3 flex items-center gap-3 text-xs text-sand/70">
              <span className="flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-sand/50" aria-hidden="true" />
                Career Services
              </span>
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-xs text-sand/60">
              <Timer className="h-3.5 w-3.5 text-sand/50" aria-hidden="true" />
              <span>4 hours</span>
            </div>

            <div className="mt-4 border-t border-sand/10 pt-3">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand/10">
                <div className="h-full rounded-full bg-teal/60" style={{ width: '58%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Master GSAP timeline builder for Scene S3 (Match).
 *
 * Timeline Map:
 * - 0.00 to 0.25: Cards in (stagger in from below with slight rotation).
 * - 0.25 to 0.60: Ring and counter (ProgressRing fills 0 to 82, number counts 0 to 82 in sync).
 * - 0.60 to 0.85: Chips (reason chips slide in one by one).
 * - 0.85 to 1.00: Blurred panel ('How to reach 90%') fades in.
 *
 * Rules:
 * - Transform and opacity only.
 * - No filter animation on large areas (pre-blurred layer fades in via panel opacity).
 */
export function build(ctx) {
  const { timeline, q, isMobile } = ctx;
  if (!timeline) return;

  const header = q('.match-header');
  const cards = q('.match-card');
  const ringCircle = q('.match-ring-circle')[0];
  const ringCounter = q('.match-ring-counter')[0];
  const chips = q('.match-chip');
  const premiumPanel = q('.match-premium-panel');

  const circumference = 276.46;
  const targetOffset = circumference * (1 - 0.82); // 49.76 for 82%

  // Initial states (transform and opacity only)
  ctx.gsap.set(header, { opacity: 0, y: -20 });
  ctx.gsap.set(cards[0], { opacity: 0, y: 60, rotation: isMobile ? 0 : -3 });
  ctx.gsap.set(cards[1], { opacity: 0, y: 70, rotation: 0 });
  ctx.gsap.set(cards[2], { opacity: 0, y: 60, rotation: isMobile ? 0 : 3 });

  if (ringCircle) {
    ctx.gsap.set(ringCircle, { strokeDashoffset: circumference });
  }
  if (ringCounter) {
    ringCounter.textContent = '0%';
  }

  ctx.gsap.set(chips, { opacity: 0, x: -20 });
  ctx.gsap.set(premiumPanel, { opacity: 0, y: 16 });

  // 1. Cards in (0.00 to 0.25)
  timeline.to(
    header,
    { opacity: 1, y: 0, duration: 0.16, ease: 'power2.out' },
    0.00
  );
  timeline.to(
    cards[0],
    { opacity: 1, y: 0, rotation: isMobile ? 0 : -1.5, duration: 0.22, ease: 'power2.out' },
    0.00
  );
  timeline.to(
    cards[1],
    { opacity: 1, y: 0, rotation: 0, duration: 0.24, ease: 'power2.out' },
    0.03
  );
  timeline.to(
    cards[2],
    { opacity: 1, y: 0, rotation: isMobile ? 0 : 1.5, duration: 0.22, ease: 'power2.out' },
    0.06
  );

  // 2. Ring and counter (0.25 to 0.60)
  if (ringCircle) {
    timeline.to(
      ringCircle,
      {
        strokeDashoffset: targetOffset,
        duration: 0.35,
        ease: 'power2.out',
      },
      0.25
    );
  }

  const counterProxy = { val: 0 };
  timeline.to(
    counterProxy,
    {
      val: 82,
      snap: { val: 1 },
      duration: 0.35,
      ease: 'power2.out',
      onUpdate: () => {
        if (ringCounter) {
          ringCounter.textContent = `${Math.round(counterProxy.val)}%`;
        }
      },
    },
    0.25
  );

  // 3. Reason chips slide in one by one (0.60 to 0.85)
  timeline.to(
    chips,
    {
      opacity: 1,
      x: 0,
      stagger: 0.05,
      duration: 0.08,
      ease: 'power2.out',
    },
    0.60
  );

  // 4. Blurred panel (0.85 to 1.00)
  timeline.to(
    premiumPanel,
    {
      opacity: 1,
      y: 0,
      duration: 0.14,
      ease: 'power2.out',
    },
    0.85
  );
}

/**
 * Static layout under prefers-reduced-motion:
 * Everything visible in the final state.
 */
export function buildStatic(ctx) {
  const { q } = ctx;
  if (!q) return;

  const header = q('.match-header');
  const cards = q('.match-card');
  const ringCircle = q('.match-ring-circle');
  const ringCounter = q('.match-ring-counter');
  const chips = q('.match-chip');
  const premiumPanel = q('.match-premium-panel');

  const circumference = 276.46;
  const targetOffset = circumference * (1 - 0.82);

  [header, cards, chips, premiumPanel].forEach((elements) => {
    if (elements && elements.length) {
      elements.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    }
  });

  if (ringCircle && ringCircle.length) {
    ringCircle.forEach((circle) => {
      circle.style.strokeDashoffset = `${targetOffset}`;
    });
  }

  if (ringCounter && ringCounter.length) {
    ringCounter.forEach((counter) => {
      counter.textContent = '82%';
    });
  }
}

MatchScene.build = build;
MatchScene.buildStatic = buildStatic;

export default MatchScene;
