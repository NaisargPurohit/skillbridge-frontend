import React, { useRef } from 'react';
import { Coin } from '../Coin.jsx';
import { VisuallyHidden } from '../../ui/VisuallyHidden.jsx';
import { ECONOMY } from '../../../config/economy.js';
import { Sparkles, ShieldCheck, Check } from 'lucide-react';

/**
 * Deterministic pseudo-random trajectory for coins to maintain
 * continuity across re-renders and tests without SSR mismatch.
 */
function getCoinTrajectory(index, total) {
  const seed = (index + 1) * 7.919;
  const sin1 = Math.sin(seed);
  const sin2 = Math.sin(seed * 2.31);
  const sin3 = Math.sin(seed * 3.73);

  // Spread x across above the card (-260px to +60px relative to wallet anchor)
  const spreadX = -260 + ((index % total) / Math.max(1, total - 1)) * 320 + sin1 * 30;
  // Drop from -240px to -420px above
  const startY = -240 - Math.abs(sin2) * 160;
  // Initial and ending spin
  const startRot = sin3 * 180;
  const endRot = sin1 * 45;

  return {
    startX: spreadX,
    startY,
    startRot,
    endRot,
  };
}

/**
 * JoinScene (Scene S2: Join and 100 SkillCoins)
 *
 * Rules:
 * - Light sand background (`bg-sand text-ink`).
 * - Left: heading 'Join and get 100 SkillCoins.', sub-copy, and small note.
 * - Right: mock sign-up card (static HTML, not a real form) with name,
 *   email and role chips that fill in one by one, and a wallet chip in
 *   the top-right of the card with tabular numerals and wide layout for '100 SkillCoins'.
 * - Timeline: 24 coins (14 on mobile) drop from above with random x,
 *   rotation and stagger using an accelerating ease (power2.in), settle
 *   with a small bounce into the wallet coin icon (without covering the label) and fade.
 * - Proxy counter rolls 0 to 100 in sync with tabular numerals.
 * - Counter text exposes final value to screen readers once (aria-live off
 *   during animation, final value in a visually hidden span).
 * - Transform and opacity only.
 */
export function JoinScene({ scene: _scene, isMobile = false, reduced = false }) {
  const rootRef = useRef(null);

  const coinCount = isMobile ? 14 : 24;
  const coinIndices = Array.from({ length: coinCount }, (_, i) => i);

  return (
    <div
      ref={rootRef}
      data-testid="join-scene"
      className="join-scene relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-sand dark:bg-surface-page px-4 py-16 text-ink dark:text-surface-heading selection:bg-teal-soft selection:text-teal sm:px-6 sm:py-24 lg:px-8"
    >
      {/* Decorative ambient backdrop */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber/10 via-transparent to-transparent opacity-70"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Left Column: Heading, Context, and Small Note */}
        <div className="join-left flex flex-col justify-center lg:col-span-6">
          <div className="mb-4 inline-flex items-center gap-2 self-start rounded-chip border border-teal/20 bg-brand-soft px-3.5 py-1 text-xs font-semibold text-brand-text shadow-soft">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Welcome Grant</span>
          </div>

          <h2 className="join-heading font-display text-4xl font-bold tracking-tight text-ink dark:text-surface-heading sm:text-5xl lg:text-6xl">
            Join and get {ECONOMY.INITIAL_WELCOME_COINS} SkillCoins.
          </h2>

          <p className="join-subtext font-body mt-4 max-w-lg text-lg text-surface-muted sm:text-xl">
            Create your student profile in seconds, claim your welcome balance, and step directly into verified campus micro-tasks.
          </p>

          {/* Small Note: 'SkillCoins are points, not money. They cannot be bought or sold.' */}
          <div
            className="join-note mt-8 flex max-w-md items-start gap-2.5 rounded-xl border border-amber/30 bg-amber/10 p-3.5 text-xs text-ink/85 dark:text-surface-text sm:text-sm"
            style={reduced ? { opacity: 1, transform: 'none' } : undefined}
          >
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#92400E] dark:text-[#FCD34D]" aria-hidden="true" />
            <span className="font-medium">
              SkillCoins are points, not money. They cannot be bought or sold.
            </span>
          </div>
        </div>

        {/* Right Column: Mock Sign-Up Card */}
        <div className="join-right flex items-center justify-center lg:col-span-6">
          <div
            className="join-card relative w-full max-w-md rounded-card border border-ink/10 dark:border-surface-border bg-white dark:bg-surface-card p-6 shadow-card sm:p-8"
            style={reduced ? { opacity: 1, transform: 'none' } : undefined}
          >
            {/* Card Header & Wallet Chip */}
            <div className="flex items-center justify-between gap-3 border-b border-ink/5 dark:border-surface-border pb-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-surface-muted">
                  Sign Up
                </span>
                <h3 className="font-display text-lg font-bold text-ink dark:text-surface-heading">
                  Student Profile
                </h3>
              </div>

              {/* Wallet Chip in top-right */}
              <div className="relative shrink-0">
                <div
                  className="join-wallet-chip relative z-10 inline-flex min-w-[9.75rem] items-center justify-center rounded-chip border border-amber/40 bg-amber/15 px-3.5 py-1.5 font-bold text-[#92400E] dark:text-[#FCD34D] shadow-soft whitespace-nowrap select-none"
                  aria-label={`Wallet: ${ECONOMY.INITIAL_WELCOME_COINS} SkillCoins`}
                >
                  {/* Final value exposed to screen readers once */}
                  <VisuallyHidden>{ECONOMY.INITIAL_WELCOME_COINS} SkillCoins</VisuallyHidden>

                  {/* Animated visual presentation, aria-hidden to prevent live announcements while rolling */}
                  <span aria-hidden="true" className="flex items-center gap-1.5 whitespace-nowrap">
                    <Coin size={18} className="shrink-0" />
                    <span className="join-wallet-counter font-display tabular-nums text-base font-bold text-ink dark:text-surface-heading">
                      {reduced ? 100 : 0}
                    </span>
                    <span className="text-xs font-semibold text-[#92400E] dark:text-[#FCD34D] whitespace-nowrap">
                      SkillCoins
                    </span>
                  </span>
                </div>

                {/* Floating Coins Layer (origin at center of wallet coin) */}
                <div
                  className="join-coins-layer pointer-events-none absolute left-[22px] top-1/2 z-0 h-0 w-0 -translate-y-1/2"
                  aria-hidden="true"
                >
                  {coinIndices.map((i) => (
                    <div
                      key={i}
                      className="join-coin pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                      style={{ opacity: 0 }}
                    >
                      <Coin size={24} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Static HTML Mock Form Fields */}
            <div className="mt-5 space-y-4">
              {/* Field 1: Name */}
              <div className="join-field">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Full Name
                </span>
                <div className="relative flex h-11 items-center rounded-xl border border-ink/15 dark:border-surface-border bg-sand/30 dark:bg-surface-mutedBg px-3.5">
                  <span
                    className="join-val-name absolute font-body text-sm font-semibold text-ink dark:text-surface-heading"
                    style={reduced ? { opacity: 1, transform: 'none' } : undefined}
                  >
                    Pragati Patel
                  </span>
                </div>
              </div>

              {/* Field 2: Email */}
              <div className="join-field">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Campus Email
                </span>
                <div className="relative flex h-11 items-center rounded-xl border border-ink/15 dark:border-surface-border bg-sand/30 dark:bg-surface-mutedBg px-3.5">
                  <span
                    className="join-val-email absolute font-body text-sm font-semibold text-ink dark:text-surface-heading"
                    style={reduced ? { opacity: 1, transform: 'none' } : undefined}
                  >
                    pragati.patel@university.edu
                  </span>
                </div>
              </div>

              {/* Field 3: Role Chips */}
              <div className="join-field">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Role
                </span>
                <div className="flex flex-wrap gap-2">
                  <span
                    className="join-role-chip join-role-student inline-flex items-center gap-1.5 rounded-chip border border-teal dark:border-teal-soft bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-text shadow-soft"
                    style={reduced ? { opacity: 1, transform: 'none' } : undefined}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Student</span>
                  </span>
                  <span
                    className="join-role-chip inline-flex items-center rounded-chip border border-ink/15 dark:border-surface-border bg-sand/40 dark:bg-surface-mutedBg px-3 py-1 text-xs font-medium text-surface-muted"
                    style={reduced ? { opacity: 1, transform: 'none' } : undefined}
                  >
                    <span>Campus Club</span>
                  </span>
                  <span
                    className="join-role-chip inline-flex items-center rounded-chip border border-ink/15 dark:border-surface-border bg-sand/40 dark:bg-surface-mutedBg px-3 py-1 text-xs font-medium text-surface-muted"
                    style={reduced ? { opacity: 1, transform: 'none' } : undefined}
                  >
                    <span>Community Partner</span>
                  </span>
                </div>
              </div>

              {/* Mock Submit Action */}
              <div className="pt-2">
                <div className="w-full rounded-button bg-teal py-3 text-center text-sm font-semibold text-sand shadow-soft select-none">
                  Create Account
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
 * Master GSAP timeline builder for Scene S2.
 *
 * Sequence:
 * 1. Card and left content slide in (0.00 - 0.20)
 * 2. Name, email, and role chips fill in one by one (0.18 - 0.40)
 * 3. 24 coins (14 on mobile) drop from above with accelerating ease (power2.in),
 *    settle with a small bounce into the wallet chip and fade (0.38 - 0.80)
 * 4. Tabular numerals counter rolls 0 to 100 in sync via proxy object tween (0.40 - 0.78)
 * 5. Small note fades in at the end (0.80 - 0.94)
 * 6. Final state hold (0.94 - 1.00)
 *
 * Transform and opacity only.
 */
export function build(ctx) {
  const { timeline, q, isMobile } = ctx;
  if (!timeline) return;

  const left = q('.join-left');
  const card = q('.join-card');
  const nameVal = q('.join-val-name');
  const emailVal = q('.join-val-email');
  const roleChips = q('.join-role-chip');
  const walletChip = q('.join-wallet-chip');
  const counterEl = q('.join-wallet-counter')[0];
  const note = q('.join-note');
  const coinElements = q('.join-coin');

  const totalCoins = isMobile ? 14 : 24;
  const activeCoins = Array.from(coinElements).slice(0, totalCoins);

  // Set initial states (Transform and opacity only)
  ctx.gsap.set(card, { opacity: 0, x: isMobile ? 0 : 50, y: isMobile ? 30 : 0 });
  ctx.gsap.set(left, { opacity: 0, x: isMobile ? 0 : -30, y: isMobile ? -20 : 0 });
  ctx.gsap.set([nameVal, emailVal], { opacity: 0, y: 8 });
  ctx.gsap.set(roleChips, { opacity: 0, y: 8 });
  ctx.gsap.set(note, { opacity: 0, y: 10 });
  ctx.gsap.set(activeCoins, { opacity: 0 });

  if (counterEl) {
    counterEl.textContent = '0';
  }

  // 1. Card & Left Content slide in at the start (0.00 - 0.20)
  timeline.to(
    card,
    { opacity: 1, x: 0, y: 0, duration: 0.20, ease: 'power2.out' },
    0.00
  );
  timeline.to(
    left,
    { opacity: 1, x: 0, y: 0, duration: 0.20, ease: 'power2.out' },
    0.00
  );

  // 2. Mock fields fill in one by one (0.18 - 0.40)
  // Name
  timeline.to(
    nameVal,
    { opacity: 1, y: 0, duration: 0.08, ease: 'power2.out' },
    0.18
  );

  // Email
  timeline.to(
    emailVal,
    { opacity: 1, y: 0, duration: 0.08, ease: 'power2.out' },
    0.26
  );

  // Role chips
  timeline.to(
    roleChips,
    { opacity: 1, y: 0, stagger: 0.03, duration: 0.08, ease: 'power2.out' },
    0.32
  );

  // 3. Coins drop from above and settle with bounce into wallet chip (0.38 - 0.80)
  const rainStart = 0.38;
  const rainSpan = 0.26;
  const dropDuration = 0.14;

  activeCoins.forEach((coin, i) => {
    const { startX, startY, startRot, endRot } = getCoinTrajectory(i, totalCoins);
    const dropTime = rainStart + (i / Math.max(1, totalCoins - 1)) * rainSpan;
    const hitTime = dropTime + dropDuration;

    // Drop phase: accelerating ease (power2.in)
    timeline.fromTo(
      coin,
      {
        x: startX,
        y: startY,
        rotation: startRot,
        scale: 0.85,
        opacity: 0,
      },
      {
        x: 0,
        y: 0,
        rotation: endRot,
        scale: 1,
        opacity: 1,
        ease: 'power2.in',
        duration: dropDuration,
      },
      dropTime
    );

    // Settle bounce & fade phase (transform and opacity only)
    timeline.to(
      coin,
      {
        keyframes: [
          { y: -8, scale: 1.15, opacity: 0.9, duration: 0.04, ease: 'power1.out' },
          { y: 0, scale: 0.75, opacity: 0, duration: 0.04, ease: 'power1.in' },
        ],
      },
      hitTime
    );
  });

  // 4. Counter rolls 0 to 100 in sync via proxy object tween with snap 1
  const counterProxy = { val: 0 };
  const counterStartTime = 0.40;
  const counterEndTime = 0.78;

  timeline.to(
    counterProxy,
    {
      val: 100,
      snap: { val: 1 },
      ease: 'power1.inOut',
      duration: counterEndTime - counterStartTime,
      onUpdate: () => {
        if (counterEl) {
          counterEl.textContent = Math.round(counterProxy.val);
        }
      },
    },
    counterStartTime
  );

  // Wallet chip pulse at completion
  timeline.fromTo(
    walletChip,
    { scale: 1 },
    { scale: 1.08, yoyo: true, repeat: 1, duration: 0.06, ease: 'power1.out' },
    0.76
  );

  // 5. Small note fades in at the end (0.80 - 0.94)
  timeline.to(
    note,
    { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' },
    0.80
  );

  // 0.94 - 1.00: Natural hold
}

/**
 * Static layout under prefers-reduced-motion:
 * Card filled, wallet shows 100, note visible.
 */
export function buildStatic(ctx) {
  const { q } = ctx;
  if (!q) return;

  const left = q('.join-left');
  const card = q('.join-card');
  const nameVal = q('.join-val-name');
  const emailVal = q('.join-val-email');
  const roleChips = q('.join-role-chip');
  const counter = q('.join-wallet-counter');
  const note = q('.join-note');
  const coins = q('.join-coin');

  [left, card, nameVal, emailVal, roleChips, note].forEach((elements) => {
    if (elements && elements.length) {
      elements.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    }
  });

  if (counter && counter.length) {
    counter.forEach((el) => {
      el.textContent = '100';
    });
  }

  if (coins && coins.length) {
    coins.forEach((el) => {
      el.style.opacity = '0';
    });
  }
}

JoinScene.build = build;
JoinScene.buildStatic = buildStatic;

export default JoinScene;
