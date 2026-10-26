import React from 'react';
import { Coins } from 'lucide-react';

/**
 * CoinChip displays a virtual SkillCoin balance with an amber coin icon and tabular numerals.
 *
 * @param {Object} props
 * @param {number | string} props.amount - SkillCoin amount.
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] - Chip size.
 * @param {boolean} [props.animateBounce=false] - Triggers bounce micro-interaction for coin updates.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function CoinChip({ amount, size = 'md', animateBounce = false, className = '', ...props }) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-3 py-1 text-sm gap-1.5',
    lg: 'px-4 py-1.5 text-base gap-2',
  };

  const iconSizes = {
    sm: 'h-3.5 w-3.5',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  const bounceClass = animateBounce ? 'animate-bounce motion-reduce:animate-none' : '';

  return (
    <span
      role="status"
      aria-label={`${amount} SkillCoins`}
      className={`border-amber/30 bg-amber/15 inline-flex items-center rounded-chip border font-bold text-[#B45309] shadow-soft dark:text-amber ${
        sizeClasses[size] || sizeClasses.md
      } ${bounceClass} ${className}`.trim()}
      {...props}
    >
      <Coins
        className={`shrink-0 text-amber ${iconSizes[size] || iconSizes.md}`}
        aria-hidden="true"
      />
      <span className="font-display tabular-nums">{amount}</span>
      <span className="sr-only">SkillCoins</span>
    </span>
  );
}

export default CoinChip;
