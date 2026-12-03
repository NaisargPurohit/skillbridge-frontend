import React, { useRef, useEffect } from 'react';
import { Sparkles, Eye, TrendingUp, ShieldCheck, Coins, Info } from 'lucide-react';
import { SceneMedia } from '../SceneMedia.jsx';
import { PremiumLockOverlay } from '../../../features/premium/components/PremiumLockOverlay.jsx';
import { ECONOMY, PRICING_COPY } from '../../../config/economy.js';
import { gsap } from '../../../lib/gsap/register.js';

/**
 * Default preview items demonstrated inside the premium panel.
 */
export const DEFAULT_PREMIUM_EXAMPLES = [
  {
    id: 'example-breakdown',
    title: 'Full match breakdown',
    description: 'Detailed skill-gap weights, course prerequisites, and match boost tips.',
    tag: '90% Boost',
    icon: Sparkles,
  },
  {
    id: 'example-views',
    title: 'Who viewed your profile',
    description: '3 campus clubs & sustainability coordinators inspected your passport this week.',
    tag: '3 verified orgs',
    icon: Eye,
  },
  {
    id: 'example-analytics',
    title: 'Your analytics',
    description: 'Task completion velocity, 100% acceptance rate & milestone streak trends.',
    tag: 'Top 5% on campus',
    icon: TrendingUp,
  },
];

/**
 * Synchronously update wallet coin count in DOM during GSAP scroll scrub.
 * Prevents React component re-renders during high-frequency timeline scrubbing.
 *
 * @param {HTMLElement} rootEl - Scene or card DOM root.
 * @param {number} coins - Animated coin value.
 */
export function updatePremiumWalletDOM(rootEl, coins) {
  if (!rootEl) return;
  const counterEl = rootEl.querySelector('.premium-wallet-counter');
  if (counterEl && typeof coins === 'number') {
    counterEl.textContent = `${Math.round(coins)}`;
  }
}

/**
 * PremiumScene (S8) - Spend coins, unlock more.
 *
 * Explains the platform's fair virtual economy:
 * - Premium is earned with coins, never bought with money.
 * - Reusable PremiumLockOverlay component protects premium feature previews.
 * - Timeline: lock shakes, shackle lifts and rotates open, blur fades, wallet counts down 100 -> 40
 *   with coin leaving animation, and three examples stagger in.
 * - Fixed pricing line and no-cash-value disclaimer visible from first frame to last.
 * - Two-column responsive desktop layout (lg:grid-cols-12) fitting inside 1366x650 and 390x700 viewports.
 */
export function PremiumScene({ scene, _isMobile = false }) {
  const rootRef = useRef(null);
  const mediaRef = useRef(null);

  // Expose mediaRef on DOM element for GSAP timeline scrub binding
  useEffect(() => {
    if (rootRef.current) {
      rootRef.current.__premiumMedia = mediaRef.current;
    }
  }, []);

  return (
    <div
      ref={rootRef}
      data-testid="premium-scene"
      className="premium-scene relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-ink pl-4 pr-14 py-4 text-sand selection:bg-amber selection:text-ink sm:px-6 sm:py-6 lg:px-8 lg:py-8"
    >
      {/* 1. Background: SceneMedia for 'premium' scene (s8) */}
      <div className="absolute inset-0 z-0 h-full w-full pointer-events-none">
        <SceneMedia
          ref={mediaRef}
          sceneId={scene?.manifestId || 's8'}
          className="h-full w-full object-cover"
          altOverride="SkillBridge store displaying coin expenditure options: premium features, mentorship, and paid-task stakes."
        />
        {/* Base dark tint layer ensuring WCAG AA >= 4.5:1 text contrast */}
        <div
          className="premium-scene-base-dark absolute inset-0 bg-ink/80 pointer-events-none"
          aria-hidden="true"
        />
        {/* Dark gradient overlay */}
        <div
          data-testid="premium-scene-overlay"
          className="premium-scene-overlay absolute inset-0 bg-gradient-to-b from-ink/95 via-ink/85 to-ink/95 pointer-events-none"
          aria-hidden="true"
        />
        {/* Amber ambient glow reflecting the coin & premium theme */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber/15 via-transparent to-transparent opacity-60 pointer-events-none"
          aria-hidden="true"
        />
      </div>

      {/* 2. Content Container: Two columns on desktop (>=1024px), single column on mobile */}
      <div className="scene-container relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-5 sm:gap-6 lg:grid-cols-12 lg:gap-10 my-auto">
        {/* Left Column (Desktop) / Top (Mobile): Heading, Sub-line, Wallet & Pricing */}
        <div className="premium-header flex flex-col justify-center text-center lg:text-left lg:col-span-5">
          <div
            data-testid="premium-eyebrow"
            className="mb-2 sm:mb-3 inline-flex items-center gap-1.5 self-center lg:self-start rounded-chip border border-amber/30 bg-amber/15 px-3 py-0.5 text-xs font-semibold text-amber shadow-soft"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
            <span>Fair Campus Economy</span>
          </div>

          <h2
            data-testid="premium-heading"
            className="font-display text-2xl font-bold tracking-tight text-sand sm:text-4xl lg:text-5xl"
          >
            Spend coins, unlock more.
          </h2>

          <p
            data-testid="premium-subline"
            className="font-body mt-1.5 sm:mt-2 text-xs sm:text-sm font-semibold text-amber-300 leading-snug"
          >
            Premium is earned with coins, never bought with money.
          </p>

          <p
            data-testid="premium-no-cash-value"
            className="font-body mt-1 text-[11px] sm:text-xs text-sand/80"
          >
            {PRICING_COPY.NO_CASH_VALUE}
          </p>

          {/* Wallet Balance Display */}
          <div
            data-testid="premium-wallet-card"
            className="premium-wallet-card mt-3 sm:mt-4 flex items-center justify-between rounded-xl border border-sand/15 bg-sand/[0.04] p-2.5 sm:p-3"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-amber/20 border border-amber/40 text-amber shadow-soft">
                <Coins className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>
              <div className="text-left">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-sand/65 block">
                  Pragati&apos;s Balance
                </span>
                <div className="flex items-baseline gap-1">
                  <span
                    data-testid="premium-wallet-counter"
                    className="premium-wallet-counter font-display text-lg sm:text-xl font-extrabold text-sand tabular-nums"
                  >
                    {ECONOMY.INITIAL_WELCOME_COINS}
                  </span>
                  <span className="text-xs font-semibold text-amber">SkillCoins</span>
                </div>
              </div>
            </div>

            {/* Coin Leaving Animated Pill */}
            <div className="relative">
              <span
                data-testid="coin-leaving-pill"
                className="coin-leaving-pill inline-flex items-center gap-1 rounded-chip border border-amber/40 bg-amber/20 px-2 py-0.5 text-[11px] font-bold text-amber shadow-soft"
                style={{ opacity: 0 }}
              >
                <Coins className="h-3 w-3" aria-hidden="true" />
                <span>-{ECONOMY.PREMIUM_7_DAYS_COST} coins</span>
              </span>
            </div>
          </div>

          {/* Mandatory Pricing Line: Always visible from first frame to last */}
          <div
            data-testid="premium-pricing-line"
            className="premium-pricing-line mt-3 sm:mt-4 rounded-lg border border-sand/15 bg-sand/[0.03] p-2 sm:p-2.5 text-left text-xs sm:text-sm text-sand/85 leading-relaxed"
          >
            <div className="flex items-start gap-1.5">
              <Info className="h-3.5 w-3.5 text-amber shrink-0 mt-0.5" aria-hidden="true" />
              <span>{PRICING_COPY.FULL_DISCLAIMER}</span>
            </div>
          </div>
        </div>

        {/* Right Column (Desktop) / Bottom (Mobile): Reusable PremiumLockOverlay with 3 Examples */}
        <div className="w-full lg:col-span-7">
          <div className="premium-panel-wrapper mx-auto max-w-xl lg:max-w-none">
            <PremiumLockOverlay
              isLocked={true}
              cost={ECONOMY.PREMIUM_7_DAYS_COST}
              duration="7 days"
              title="Premium Unlock Preview"
              description="Full match insights, passport visitor analytics, and advanced telemetry."
            >
              {/* Underlying Premium Examples (Revealed and sharpened upon unlock) */}
              <div
                data-testid="premium-examples-list"
                className="premium-examples-list space-y-2 p-3 sm:p-4 text-left"
              >
                <div className="flex items-center justify-between border-b border-sand/15 pb-2 mb-2">
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber">
                    Active Premium Features
                  </span>
                  <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-300 border border-emerald-500/30">
                    Unlocked for 7 Days
                  </span>
                </div>

                {DEFAULT_PREMIUM_EXAMPLES.map((item) => {
                  const IconComp = item.icon;
                  return (
                    <div
                      key={item.id}
                      data-testid={`premium-example-${item.id}`}
                      className="premium-example-item flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-sand/15 bg-sand/[0.04] p-2.5 sm:p-3 transition-colors hover:border-sand/30"
                    >
                      <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                        <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-md bg-amber/15 border border-amber/30 text-amber mt-0.5 sm:mt-0">
                          <IconComp className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-display text-xs sm:text-sm lg:text-base font-bold text-sand leading-snug break-words">
                            {item.title}
                          </h4>
                          <p className="font-body text-[11px] sm:text-xs lg:text-sm text-sand/80 leading-normal break-words mt-0.5">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 self-start sm:self-auto pl-9 sm:pl-0">
                        <span className="inline-flex items-center rounded-chip border border-teal-soft/30 bg-teal-soft/10 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-teal-soft">
                          {item.tag}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </PremiumLockOverlay>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Builds the GSAP timeline mapping for Scene S8 (Premium):
 * - 0.00 to 0.15: Initial settled state.
 * - 0.15 to 0.30: Lock icon shakes slightly.
 * - 0.30 to 0.50: Shackle lifts and rotates open (SVG transform).
 * - 0.45 to 0.70: Blur layer fades, panel sharpens, wallet counts down 100 -> 40 with coin leaving pill animation.
 * - 0.65 to 0.90: Three premium examples stagger in smoothly.
 * - 0.90 to 1.00: Settle at unlocked final state.
 */
export function build(ctx) {
  const { timeline, q, reduced } = ctx;
  if (!timeline || !q) return;

  const sceneRoot = q('.premium-scene')[0];
  const lockSvg = q('.premium-lock-svg')[0];
  const lockShackle = q('.premium-lock-shackle')[0];
  const lockOverlay = q('.premium-lock-overlay')[0];
  const contentLayer = q('.premium-content-layer')[0];
  const coinLeavingPill = q('.coin-leaving-pill')[0];
  const exampleItems = q('.premium-example-item');

  // If reduced motion is requested, show unlocked state statically
  if (reduced) {
    if (lockOverlay) {
      gsap.set(lockOverlay, { opacity: 0, pointerEvents: 'none' });
    }
    if (lockShackle) {
      gsap.set(lockShackle, { y: -4, rotation: 35, transformOrigin: '17px 11px' });
    }
    if (contentLayer) {
      gsap.set(contentLayer, { opacity: 1, filter: 'none', pointerEvents: 'auto' });
    }
    if (exampleItems && exampleItems.length) {
      gsap.set(exampleItems, { opacity: 1, y: 0, transform: 'none' });
    }
    if (sceneRoot) {
      updatePremiumWalletDOM(sceneRoot, ECONOMY.INITIAL_WELCOME_COINS - ECONOMY.PREMIUM_7_DAYS_COST);
    }
    return;
  }

  // Initial states
  if (sceneRoot) {
    updatePremiumWalletDOM(sceneRoot, ECONOMY.INITIAL_WELCOME_COINS);
  }
  if (lockShackle) {
    gsap.set(lockShackle, { y: 0, rotation: 0, transformOrigin: '17px 11px' });
  }
  if (lockOverlay) {
    gsap.set(lockOverlay, { opacity: 1, pointerEvents: 'auto' });
  }
  if (contentLayer) {
    gsap.set(contentLayer, { opacity: 0.4, filter: 'blur(4px)', pointerEvents: 'none' });
  }
  if (coinLeavingPill) {
    gsap.set(coinLeavingPill, { opacity: 0, y: 0, scale: 0.9 });
  }
  if (exampleItems && exampleItems.length) {
    gsap.set(exampleItems, { opacity: 0.5, y: 8 });
  }

  // 1. Lock icon shakes slightly (0.15 -> 0.30)
  if (lockSvg) {
    timeline.to(
      lockSvg,
      {
        x: -3,
        duration: 0.03,
        repeat: 5,
        yoyo: true,
        ease: 'power1.inOut',
      },
      0.15
    );
  }

  // 2. Shackle lifts and rotates open (0.30 -> 0.50)
  if (lockShackle) {
    timeline.to(
      lockShackle,
      {
        y: -4,
        rotation: 35,
        duration: 0.20,
        ease: 'back.out(2)',
      },
      0.30
    );
  }

  // 3. Lock overlay fades out and content layer sharpens (0.45 -> 0.70)
  if (lockOverlay) {
    timeline.to(
      lockOverlay,
      {
        opacity: 0,
        pointerEvents: 'none',
        duration: 0.25,
        ease: 'power2.out',
      },
      0.45
    );
  }

  if (contentLayer) {
    timeline.to(
      contentLayer,
      {
        opacity: 1,
        filter: 'blur(0px)',
        pointerEvents: 'auto',
        duration: 0.25,
        ease: 'power2.out',
      },
      0.45
    );
  }

  // 4. Wallet counts down by 60 (100 -> 40) using proxy (0.45 -> 0.75)
  const walletProxy = { coins: ECONOMY.INITIAL_WELCOME_COINS };
  timeline.to(
    walletProxy,
    {
      coins: ECONOMY.INITIAL_WELCOME_COINS - ECONOMY.PREMIUM_7_DAYS_COST,
      duration: 0.30,
      ease: 'power2.out',
      onUpdate: () => {
        updatePremiumWalletDOM(sceneRoot, walletProxy.coins);
      },
    },
    0.45
  );

  // Coin leaving animation: flies out and fades (0.45 -> 0.75)
  if (coinLeavingPill) {
    timeline.fromTo(
      coinLeavingPill,
      { opacity: 0, y: 0, scale: 0.9 },
      {
        opacity: 1,
        y: -14,
        scale: 1,
        duration: 0.12,
        ease: 'power2.out',
      },
      0.45
    );
    timeline.to(
      coinLeavingPill,
      {
        opacity: 0,
        y: -24,
        scale: 0.8,
        duration: 0.15,
        ease: 'power2.in',
      },
      0.58
    );
  }

  // 5. Three premium examples stagger in (0.65 -> 0.90)
  if (exampleItems && exampleItems.length) {
    timeline.to(
      exampleItems,
      {
        opacity: 1,
        y: 0,
        duration: 0.15,
        stagger: 0.08,
        ease: 'power2.out',
      },
      0.65
    );
  }
}

/**
 * Static layout under prefers-reduced-motion:
 * Shows unlocked state, unblurred panel, wallet at 40 coins, all three examples visible,
 * and pricing line clearly rendered.
 */
export function buildStatic(ctx) {
  const { q } = ctx;
  if (!q) return;

  const sceneRoot = q('.premium-scene')[0];
  const lockShackle = q('.premium-lock-shackle')[0];
  const lockOverlay = q('.premium-lock-overlay')[0];
  const contentLayer = q('.premium-content-layer')[0];
  const exampleItems = q('.premium-example-item');

  if (lockOverlay) {
    lockOverlay.style.opacity = '0';
    lockOverlay.style.pointerEvents = 'none';
  }

  if (lockShackle) {
    lockShackle.style.transform = 'translateY(-4px) rotate(35deg)';
    lockShackle.style.transformOrigin = '17px 11px';
  }

  if (contentLayer) {
    contentLayer.style.opacity = '1';
    contentLayer.style.filter = 'none';
    contentLayer.style.pointerEvents = 'auto';
  }

  if (exampleItems && exampleItems.length) {
    exampleItems.forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }

  if (sceneRoot) {
    updatePremiumWalletDOM(sceneRoot, ECONOMY.INITIAL_WELCOME_COINS - ECONOMY.PREMIUM_7_DAYS_COST);
  }
}

PremiumScene.build = build;
PremiumScene.buildStatic = buildStatic;

export default PremiumScene;
