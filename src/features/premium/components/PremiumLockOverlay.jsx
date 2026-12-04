import React from 'react';
import { Sparkles, Coins } from 'lucide-react';
import { ECONOMY } from '../../../config/economy.js';

/**
 * Reusable PremiumLockOverlay component.
 *
 * Renders a frosted/blurred preview panel protected by a padlock.
 * Keyboard accessible: button triggers `onUnlock` or dialog prompt.
 *
 * @param {Object} props
 * @param {boolean} [props.isLocked=true] - Whether the overlay is active and content blurred.
 * @param {number} [props.cost=ECONOMY.PREMIUM_7_DAYS_COST] - Coin unlock cost.
 * @param {string} [props.duration='7 days'] - Duration of the unlock.
 * @param {Function} [props.onUnlock] - Callback when unlock button is triggered.
 * @param {React.ReactNode} [props.children] - Preview content rendered underneath.
 * @param {string} [props.title='Premium Feature'] - Accessible title for locked panel.
 * @param {string} [props.description] - Short description of the locked feature.
 * @param {string} [props.className=''] - Additional styling classes.
 */
export function PremiumLockOverlay({
  isLocked = true,
  cost = ECONOMY.PREMIUM_7_DAYS_COST,
  duration = '7 days',
  onUnlock,
  children,
  title = 'Premium Feature',
  description = 'Earned with SkillCoins, never bought with money.',
  className = '',
  variant = 'dark',
}) {
  const isLight = variant === 'light';
  const buttonText = `Unlock for ${cost} coins (${duration})`;

  return (
    <div
      data-testid="premium-lock-container"
      className={`premium-lock-container relative overflow-hidden rounded-2xl min-h-[200px] flex flex-col justify-center border ${
        isLight
          ? 'border-amber/40 bg-surface-mutedBg shadow-soft'
          : 'border-amber/30 bg-[#091D1B] shadow-2xl'
      } ${className}`.trim()}
    >
      {/* 1. Underlying Content Layer */}
      <div
        data-testid="premium-content-layer"
        className={`premium-content-layer w-full transition-all duration-300 ${
          isLocked ? 'pointer-events-none select-none filter blur-[4px] opacity-40' : 'opacity-100 filter-none'
        }`}
        aria-hidden={isLocked}
        inert={isLocked ? '' : undefined}
      >
        {children}
      </div>

      {/* 2. Frosted Blur Overlay & Shackle Lock */}
      <div
        data-testid="premium-lock-overlay"
        aria-hidden={!isLocked}
        className={`premium-lock-overlay absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center transition-opacity duration-300 ${
          isLocked
            ? isLight
              ? 'bg-surface-card/85 backdrop-blur-[3px] opacity-100 pointer-events-auto'
              : 'bg-ink/75 backdrop-blur-[2px] opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none invisible hidden'
        }`}
      >
        {/* Animated Padlock with Separated SVG Shackle */}
        <div
          data-testid="premium-lock-icon"
          className="premium-lock-icon mb-2 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-amber/40 bg-amber/20 shadow-soft shrink-0"
        >
          <svg
            data-testid="premium-lock-svg"
            className="premium-lock-svg h-5 w-5 sm:h-6 sm:w-6 text-amber-700 dark:text-amber"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {/* Shackle: lifts and rotates open on unlock */}
            <path
              className="premium-lock-shackle"
              data-testid="premium-lock-shackle"
              d="M7 11V7a5 5 0 0 1 10 0v4"
              style={{ transformOrigin: '17px 11px' }}
            />
            {/* Padlock Body */}
            <rect
              className="premium-lock-body"
              x="3"
              y="11"
              width="18"
              height="11"
              rx="2"
              ry="2"
            />
            {/* Keyhole */}
            <circle cx="12" cy="16" r="1.5" fill="currentColor" />
            <path d="M12 17.5v2" />
          </svg>
        </div>

        {/* Feature Title */}
        <div className="flex items-center gap-1.5 mb-1">
          <Sparkles className="h-3.5 w-3.5 text-amber-700 dark:text-amber" aria-hidden="true" />
          <h3
            data-testid="premium-lock-title"
            className={`font-display text-base font-bold tracking-tight ${
              isLight ? 'text-surface-heading' : 'text-sand'
            }`}
          >
            {title}
          </h3>
        </div>

        {/* Description / Subtext */}
        {description && (
          <p
            data-testid="premium-lock-description"
            className={`font-body mb-3 max-w-sm text-xs leading-relaxed ${
              isLight ? 'text-[#4B5563] dark:text-surface-muted' : 'text-sand/80'
            }`}
          >
            {description}
          </p>
        )}

        {/* Accessible Unlock Action Button */}
        <button
          type="button"
          data-testid="premium-unlock-btn"
          aria-label={buttonText}
          tabIndex={isLocked ? 0 : -1}
          disabled={!isLocked}
          onClick={onUnlock}
          className="premium-unlock-btn inline-flex items-center gap-2 rounded-chip border border-amber/40 bg-amber px-4 py-2 text-xs font-bold text-ink shadow-soft hover:bg-amber/90 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber focus-visible:ring-offset-2 focus-visible:ring-offset-white"
        >
          <Coins className="h-3.5 w-3.5 text-ink shrink-0" aria-hidden="true" />
          <span>{buttonText}</span>
        </button>
      </div>
    </div>
  );
}

export default PremiumLockOverlay;
