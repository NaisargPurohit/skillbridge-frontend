import React, { useRef, useEffect } from 'react';
import { Lock, ShieldCheck, CheckCheck, Check, Coins, Star } from 'lucide-react';
import { SceneMedia } from '../SceneMedia.jsx';
import { gsap } from '../../../lib/gsap/register.js';
import { ECONOMY } from '../../../config/economy.js';

/**
 * Helper to update the submission progress star indicators on the hidden card backs.
 * Runs synchronously during GSAP timeline scrub without triggering React re-renders.
 *
 * @param {HTMLElement} container - The container element holding the 5 star icons.
 * @param {number} count - Number of stars to fill (0 to 5).
 */
export function updateBackStarsDOM(container, count) {
  if (!container) return;
  const stars = container.querySelectorAll('.back-star-icon');
  stars.forEach((star, idx) => {
    if (idx < count) {
      star.classList.remove('fill-transparent', 'text-sand/30');
      star.classList.add('fill-amber', 'text-amber');
    } else {
      star.classList.remove('fill-amber', 'text-amber');
      star.classList.add('fill-transparent', 'text-sand/30');
    }
  });
  container.setAttribute('aria-label', `Submission progress: ${count} of 5 steps completed`);
}

/**
 * ReviewScene (S6) - Both sides review. Neither sees first.
 *
 * Implements the double-blind two-way feedback reveal:
 * - Left & Right review cards ('Pragati reviews the club' & 'The club reviews Pragati').
 * - Face down initially with lock icon, 'Hidden until both are in', and placeholder dashes.
 * - Progress indication stars fill on hidden backs.
 * - 'Both submitted' badge confirms mutual completion.
 * - 3D rotateY flip (transform only with backface-visibility hidden) revealing ratings.
 * - Coin pop '+5 SkillCoins' for ratings >= 4.
 * - Caption: 'Reviews stay hidden until both are submitted, or 7 days pass.'
 * - Safe mobile padding (pr-14) avoiding the 44px right progress rail between 360px and 430px.
 */
export function ReviewScene({ scene }) {
  const rootRef = useRef(null);
  const mediaRef = useRef(null);

  // Expose mediaRef on DOM element for GSAP timeline scrub binding
  useEffect(() => {
    if (rootRef.current) {
      rootRef.current.__reviewMedia = mediaRef.current;
    }
  }, []);

  return (
    <div
      ref={rootRef}
      data-testid="review-scene"
      className="review-scene relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-ink pl-4 pr-14 py-16 text-sand selection:bg-teal-soft selection:text-teal sm:px-6 sm:py-24 lg:px-8"
    >
      {/* 1. Background: SceneMedia for 'review' scene (s6) */}
      <div className="absolute inset-0 z-0 h-full w-full pointer-events-none">
        <SceneMedia
          ref={mediaRef}
          sceneId={scene?.manifestId || 's6'}
          className="h-full w-full object-cover"
          altOverride="Two sealed review envelopes unlocking simultaneously only after both student and requester submit feedback."
        />
        {/* Base dark tint layer ensuring WCAG AA >= 4.5:1 text contrast */}
        <div
          className="review-scene-base-dark absolute inset-0 bg-ink/80 pointer-events-none"
          aria-hidden="true"
        />
        {/* Dark gradient overlay */}
        <div
          data-testid="review-scene-overlay"
          className="review-scene-overlay absolute inset-0 bg-gradient-to-b from-ink/95 via-ink/85 to-ink/95 pointer-events-none"
          aria-hidden="true"
        />
        {/* Ambient subtle teal glow */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-teal/15 via-transparent to-transparent opacity-60 pointer-events-none"
          aria-hidden="true"
        />
      </div>

      {/* 2. Content Container */}
      <div className="relative z-10 mx-auto w-full max-w-5xl">
        {/* Header Section */}
        <div className="review-header mx-auto max-w-3xl text-center">
          <div
            data-testid="review-eyebrow"
            className="mb-4 inline-flex items-center gap-2 rounded-chip border border-teal-soft/30 bg-teal-soft/10 px-3.5 py-1 text-xs font-semibold text-teal-soft shadow-soft"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" />
            <span>Double-Blind Review</span>
          </div>

          <h2
            data-testid="review-heading"
            className="font-display text-4xl font-bold tracking-tight text-sand sm:text-5xl lg:text-6xl"
          >
            Both sides review. Neither sees first.
          </h2>

          <p
            data-testid="review-description"
            className="font-body mt-4 text-base text-sand/90 sm:text-lg leading-relaxed max-w-2xl mx-auto"
          >
            Neither party sees the other’s rating until both have submitted. Honest ratings, zero retaliation, verified on the campus reputation ledger.
          </p>

          {/* Center 'Both submitted' badge */}
          <div className="mt-5 flex justify-center">
            <div
              data-testid="both-submitted-badge"
              className="both-submitted-badge inline-flex items-center gap-2 rounded-full border border-teal/40 bg-teal/20 px-4 py-1.5 text-xs sm:text-sm font-semibold text-teal-soft shadow-soft"
            >
              <CheckCheck className="h-4 w-4 text-teal-soft" aria-hidden="true" />
              <span>Both submitted</span>
              <span className="text-[11px] text-teal-soft/75 font-normal ml-1">· Sealed & ready to reveal</span>
            </div>
          </div>
        </div>

        {/* 3. Two Review Cards Container (Side by side on desktop, stacked on mobile) */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {/* Card 1: Pragati reviews the club */}
          <div
            data-testid="review-card-container-0"
            className="review-card-container-left [perspective:1000px] relative w-full h-[400px] sm:h-[420px]"
          >
            <div
              data-testid="review-card-flipper-0"
              className="review-card-flipper relative w-full h-full [transform-style:preserve-3d] transition-transform"
              style={{
                transformStyle: 'preserve-3d',
                WebkitTransformStyle: 'preserve-3d',
              }}
            >
              {/* Hidden Locked Back Face (Initial Face-Down) */}
              <div
                data-testid="review-card-back-0"
                className="review-card-back absolute inset-0 w-full h-full [backface-visibility:hidden] rounded-card border border-sand/20 bg-ink/85 p-4 sm:p-7 flex flex-col justify-between shadow-xl backdrop-blur-md"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-sand/10 pb-3">
                    <span className="text-xs font-semibold text-sand/70 uppercase tracking-wider">
                      Review 1
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-sand/10 px-2.5 py-0.5 text-[11px] font-medium text-sand/80">
                      <Lock className="h-3 w-3 text-amber" aria-hidden="true" />
                      <span>Sealed Feedback</span>
                    </span>
                  </div>
                  <h3 className="font-display mt-3 text-xl font-bold text-sand">
                    Pragati reviews the club
                  </h3>
                  <p className="text-xs text-sand/70">Campus Organisation: Eco-Club Lead</p>
                </div>

                {/* Center Lock and Status */}
                <div className="my-auto flex flex-col items-center justify-center text-center py-3">
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-amber/15 border border-amber/30 text-amber shadow-soft">
                    <Lock className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-sand">
                    Hidden until both are in
                  </p>
                  <p className="text-xs text-sand/70 mt-1 max-w-[240px]">
                    Ratings stay confidential until both sides complete their review.
                  </p>

                  {/* Submission Progress Stars (Visual indication only, no readable content) */}
                  <div
                    role="img"
                    data-testid="back-stars-pragati"
                    aria-label="Submission progress: 0 of 5 steps completed"
                    className="back-stars-pragati mt-3 inline-flex items-center gap-1.5"
                  >
                    {[1, 2, 3, 4, 5].map((s) => (
                      <svg
                        key={s}
                        data-star-index={s}
                        className="back-star-icon h-4 w-4 fill-transparent text-sand/30 transition-colors"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    ))}
                  </div>
                </div>

                {/* Bottom: Placeholder Dashes in DOM (strictly no real review text or numbers) */}
                <div className="space-y-2.5 pt-3 border-t border-sand/10" aria-hidden="true">
                  <div className="flex items-center justify-between text-sand/40 font-mono text-xs">
                    <span>——— ————</span>
                    <span>—————</span>
                  </div>
                  <div className="flex items-center justify-between text-sand/40 font-mono text-xs">
                    <span>—————— ———</span>
                    <span>—————</span>
                  </div>
                  <div className="flex items-center justify-between text-sand/40 font-mono text-xs">
                    <span>——— —————</span>
                    <span>—————</span>
                  </div>
                </div>
              </div>

              {/* Revealed Front Face (Ratings) */}
              <div
                data-testid="review-card-front-0"
                className="review-card-front absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-card border border-teal/40 bg-ink/90 p-4 sm:p-7 flex flex-col justify-between shadow-2xl backdrop-blur-md"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-sand/10 pb-3">
                    <span className="text-xs font-semibold text-teal-soft uppercase tracking-wider">
                      Verified Review
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                      <span className="text-amber">★</span>
                      <span data-testid="overall-rating-pragati">5.0</span>
                    </span>
                  </div>
                  <h3 className="font-display mt-3 text-xl font-bold text-sand">
                    Pragati reviews the club
                  </h3>
                  <p className="text-xs text-sand/70">Campus Organisation: Eco-Club</p>
                </div>

                {/* Criteria Breakdown */}
                <div
                  data-testid="ratings-pragati"
                  className="my-auto space-y-3 py-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-medium text-sand">Clarity</span>
                    <div className="flex items-center gap-2">
                      <div className="flex text-amber" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-amber text-amber" />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-sand tabular-nums">5.0</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-medium text-sand">Responsiveness</span>
                    <div className="flex items-center gap-2">
                      <div className="flex text-amber" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-amber text-amber" />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-sand tabular-nums">5.0</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-medium text-sand">Fairness</span>
                    <div className="flex items-center gap-2">
                      <div className="flex text-amber" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-amber text-amber" />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-sand tabular-nums">5.0</span>
                    </div>
                  </div>
                </div>

                {/* Short Tag & Footer */}
                <div className="pt-3 border-t border-sand/10">
                  <div className="inline-flex items-center gap-1.5 rounded-md bg-teal-soft/10 border border-teal-soft/20 px-2.5 py-1 text-xs text-teal-soft">
                    <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="font-medium">Clear brief & supportive mentorship</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: The club reviews Pragati */}
          <div
            data-testid="review-card-container-1"
            className="review-card-container-right [perspective:1000px] relative w-full h-[400px] sm:h-[420px]"
          >
            <div
              data-testid="review-card-flipper-1"
              className="review-card-flipper relative w-full h-full [transform-style:preserve-3d] transition-transform"
              style={{
                transformStyle: 'preserve-3d',
                WebkitTransformStyle: 'preserve-3d',
              }}
            >
              {/* Hidden Locked Back Face (Initial Face-Down) */}
              <div
                data-testid="review-card-back-1"
                className="review-card-back absolute inset-0 w-full h-full [backface-visibility:hidden] rounded-card border border-sand/20 bg-ink/85 p-4 sm:p-7 flex flex-col justify-between shadow-xl backdrop-blur-md"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-sand/10 pb-3">
                    <span className="text-xs font-semibold text-sand/70 uppercase tracking-wider">
                      Review 2
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-sand/10 px-2.5 py-0.5 text-[11px] font-medium text-sand/80">
                      <Lock className="h-3 w-3 text-amber" aria-hidden="true" />
                      <span>Sealed Feedback</span>
                    </span>
                  </div>
                  <h3 className="font-display mt-3 text-xl font-bold text-sand">
                    The club reviews Pragati
                  </h3>
                  <p className="text-xs text-sand/70">Verified Student: Designer</p>
                </div>

                {/* Center Lock and Status */}
                <div className="my-auto flex flex-col items-center justify-center text-center py-3">
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-amber/15 border border-amber/30 text-amber shadow-soft">
                    <Lock className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-sand">
                    Hidden until both are in
                  </p>
                  <p className="text-xs text-sand/70 mt-1 max-w-[240px]">
                    Ratings stay confidential until both sides complete their review.
                  </p>

                  {/* Submission Progress Stars (Visual indication only, no readable content) */}
                  <div
                    role="img"
                    data-testid="back-stars-club"
                    aria-label="Submission progress: 0 of 5 steps completed"
                    className="back-stars-club mt-3 inline-flex items-center gap-1.5"
                  >
                    {[1, 2, 3, 4, 5].map((s) => (
                      <svg
                        key={s}
                        data-star-index={s}
                        className="back-star-icon h-4 w-4 fill-transparent text-sand/30 transition-colors"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    ))}
                  </div>
                </div>

                {/* Bottom: Placeholder Dashes in DOM (strictly no real review text or numbers) */}
                <div className="space-y-2.5 pt-3 border-t border-sand/10" aria-hidden="true">
                  <div className="flex items-center justify-between text-sand/40 font-mono text-xs">
                    <span>——— ————</span>
                    <span>—————</span>
                  </div>
                  <div className="flex items-center justify-between text-sand/40 font-mono text-xs">
                    <span>—————— ———</span>
                    <span>—————</span>
                  </div>
                  <div className="flex items-center justify-between text-sand/40 font-mono text-xs">
                    <span>——— —————</span>
                    <span>—————</span>
                  </div>
                </div>
              </div>

              {/* Revealed Front Face (Ratings) */}
              <div
                data-testid="review-card-front-1"
                className="review-card-front absolute inset-0 w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-card border border-teal/40 bg-ink/90 p-4 sm:p-7 flex flex-col justify-between shadow-2xl backdrop-blur-md"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-sand/10 pb-3">
                    <span className="text-xs font-semibold text-teal-soft uppercase tracking-wider">
                      Verified Review
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                      <span className="text-amber">★</span>
                      <span data-testid="overall-rating-club">5.0</span>
                    </span>
                  </div>
                  <h3 className="font-display mt-3 text-xl font-bold text-sand">
                    The club reviews Pragati
                  </h3>
                  <p className="text-xs text-sand/70">Student Contributor: Pragati Patel</p>
                </div>

                {/* Criteria Breakdown */}
                <div
                  data-testid="ratings-club"
                  className="my-auto space-y-3 py-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-medium text-sand">Quality</span>
                    <div className="flex items-center gap-2">
                      <div className="flex text-amber" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-amber text-amber" />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-sand tabular-nums">5.0</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-medium text-sand">Communication</span>
                    <div className="flex items-center gap-2">
                      <div className="flex text-amber" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-amber text-amber" />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-sand tabular-nums">5.0</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm font-medium text-sand">Timeliness</span>
                    <div className="flex items-center gap-2">
                      <div className="flex text-amber" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-amber text-amber" />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-sand tabular-nums">5.0</span>
                    </div>
                  </div>
                </div>

                {/* Short Tag & Coin Pop Reward */}
                <div className="pt-3 border-t border-sand/10 relative">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="inline-flex items-center gap-1.5 rounded-md bg-teal-soft/10 border border-teal-soft/20 px-2.5 py-1 text-xs text-teal-soft">
                      <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="font-medium">High quality & ahead of deadline</span>
                    </div>

                    {/* Coin Chip Pop for 4+ rating: +5 SkillCoins */}
                    <div
                      data-testid="review-coin-pop"
                      className="review-coin-pop inline-flex items-center gap-1.5 rounded-chip border border-amber/40 bg-amber/20 px-3 py-1 text-xs font-bold text-amber shadow-soft"
                    >
                      <Coins className="h-3.5 w-3.5 text-amber shrink-0" aria-hidden="true" />
                      <span>+{ECONOMY.RATING_BONUS_REWARD} SkillCoins</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Caption */}
        <div className="mt-8 text-center">
          <p
            data-testid="review-caption"
            className="review-caption text-sm sm:text-base font-medium text-sand/85"
          >
            Reviews stay hidden until both are submitted, or 7 days pass.
          </p>
          <p className="mt-1 text-xs text-sand/65">
            SkillCoins are points with no cash value · Earned automatically upon receiving 4+ stars
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Builds the GSAP timeline mapping for Scene S6:
 * - 0.00 to 0.25: Cards slide in from opposite sides.
 * - 0.20 to 0.45: Stars fill in on each hidden back (progress indication only).
 * - 0.45 to 0.58: 'Both submitted' badge appears.
 * - 0.60 to 0.80: Both cards flip together with 3D rotateY flip revealing ratings.
 *                 (Cross-fades under reduced motion).
 * - 0.80 to 0.95: Coin chip pops '+5 SkillCoins' for rating >= 4.
 */
export function build(ctx) {
  const { timeline, q, reduced } = ctx;
  if (!timeline || !q) return;

  const cardLeft = q('.review-card-container-left')[0];
  const cardRight = q('.review-card-container-right')[0];
  const flippers = q('.review-card-flipper');
  const backFaces = q('.review-card-back');
  const frontFaces = q('.review-card-front');
  const bothSubmittedBadge = q('.both-submitted-badge')[0];
  const coinPop = q('.review-coin-pop')[0];
  const backStarsPragatiEl = q('.back-stars-pragati')[0];
  const backStarsClubEl = q('.back-stars-club')[0];

  // Set initial states via GSAP
  if (cardLeft) gsap.set(cardLeft, { x: -60, opacity: 0 });
  if (cardRight) gsap.set(cardRight, { x: 60, opacity: 0 });
  if (frontFaces) gsap.set(frontFaces, { opacity: 0 });
  if (backFaces) gsap.set(backFaces, { opacity: 1 });
  if (bothSubmittedBadge) gsap.set(bothSubmittedBadge, { scale: 0.8, opacity: 0 });
  if (coinPop) gsap.set(coinPop, { scale: 0, opacity: 0, y: 8 });

  // 1. Cards slide in from opposite sides (0.00 -> 0.25)
  if (cardLeft) {
    timeline.to(
      cardLeft,
      {
        x: 0,
        opacity: 1,
        duration: 0.25,
        ease: 'power2.out',
      },
      0.00
    );
  }
  if (cardRight) {
    timeline.to(
      cardRight,
      {
        x: 0,
        opacity: 1,
        duration: 0.25,
        ease: 'power2.out',
      },
      0.00
    );
  }

  // 2. Stars fill in on each hidden back (0.20 -> 0.45)
  const starProxy = { pragati: 0, club: 0 };
  timeline.to(
    starProxy,
    {
      pragati: 5,
      duration: 0.20,
      ease: 'none',
      onUpdate: () => {
        updateBackStarsDOM(backStarsPragatiEl, Math.min(5, Math.floor(starProxy.pragati + 0.1)));
      },
    },
    0.20
  );
  timeline.to(
    starProxy,
    {
      club: 5,
      duration: 0.20,
      ease: 'none',
      onUpdate: () => {
        updateBackStarsDOM(backStarsClubEl, Math.min(5, Math.floor(starProxy.club + 0.1)));
      },
    },
    0.24
  );

  // 3. Small 'Both submitted' badge appears (0.45 -> 0.58)
  if (bothSubmittedBadge) {
    timeline.to(
      bothSubmittedBadge,
      {
        opacity: 1,
        scale: 1,
        duration: 0.13,
        ease: 'back.out(1.5)',
      },
      0.45
    );
  }

  // 4. Both cards flip together with a 3D rotateY flip revealing the ratings (0.60 -> 0.80)
  if (reduced) {
    // Cross-fade for reduced motion
    timeline.to(
      backFaces,
      {
        opacity: 0,
        duration: 0.20,
        ease: 'power1.inOut',
      },
      0.60
    );
    timeline.to(
      frontFaces,
      {
        opacity: 1,
        duration: 0.20,
        ease: 'power1.inOut',
      },
      0.60
    );
  } else {
    // 3D rotateY flip (transform only, with backface-visibility hidden)
    timeline.to(
      flippers,
      {
        rotateY: 180,
        duration: 0.20,
        ease: 'power2.inOut',
      },
      0.60
    );

    // Front faces opacity reveals at 0.60 to 0.70 for jsdom & cross-browser support
    timeline.to(
      frontFaces,
      {
        opacity: 1,
        duration: 0.10,
        ease: 'none',
      },
      0.60
    );
    timeline.to(
      backFaces,
      {
        opacity: 0,
        duration: 0.10,
        ease: 'none',
      },
      0.65
    );
  }

  // 5. Coin chip pops '+5 SkillCoins' for a rating of 4 or more (0.80 -> 0.95)
  if (coinPop) {
    timeline.to(
      coinPop,
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.15,
        ease: 'back.out(2)',
      },
      0.80
    );
  }
}

/**
 * Static layout under prefers-reduced-motion:
 * Shows both cards face up, 'Both submitted' badge, '+5 SkillCoins' coin pop,
 * and filled star submission progress indicators.
 */
export function buildStatic(ctx) {
  const { q } = ctx;
  if (!q) return;

  const cardLeft = q('.review-card-container-left')[0];
  const cardRight = q('.review-card-container-right')[0];
  const flippers = q('.review-card-flipper');
  const backFaces = q('.review-card-back');
  const frontFaces = q('.review-card-front');
  const bothSubmittedBadge = q('.both-submitted-badge')[0];
  const coinPop = q('.review-coin-pop')[0];
  const backStarsPragatiEl = q('.back-stars-pragati')[0];
  const backStarsClubEl = q('.back-stars-club')[0];

  // Cards positioned at normal coordinates and full opacity
  [cardLeft, cardRight].forEach((card) => {
    if (card) {
      card.style.opacity = '1';
      card.style.transform = 'none';
    }
  });

  // Both cards face up: flippers rotated 180deg (or front visible)
  flippers.forEach((flipper) => {
    flipper.style.transform = 'rotateY(180deg)';
  });
  backFaces.forEach((back) => {
    back.style.opacity = '0';
  });
  frontFaces.forEach((front) => {
    front.style.opacity = '1';
  });

  // 'Both submitted' badge visible
  if (bothSubmittedBadge) {
    bothSubmittedBadge.style.opacity = '1';
    bothSubmittedBadge.style.transform = 'scale(1)';
  }

  // Coin pop visible
  if (coinPop) {
    coinPop.style.opacity = '1';
    coinPop.style.transform = 'scale(1)';
  }

  // Submission progress stars complete
  updateBackStarsDOM(backStarsPragatiEl, 5);
  updateBackStarsDOM(backStarsClubEl, 5);
}

ReviewScene.build = build;
ReviewScene.buildStatic = buildStatic;

export default ReviewScene;
