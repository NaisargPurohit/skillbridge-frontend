import React from 'react';
import { Sparkles } from 'lucide-react';

/**
 * PremiumBadge renders the amber premium tier badge with sparkle icon.
 *
 * @param {Object} props
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] - Badge size.
 * @param {boolean} [props.animateBounce=false] - Triggers bounce micro-interaction on upgrade.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function PremiumBadge({ size = 'md', animateBounce = false, className = '', ...props }) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[10px] gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3.5 py-1.5 text-sm gap-2',
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-3.5 w-3.5',
    lg: 'h-4 w-4',
  };

  const bounceClass = animateBounce ? 'animate-bounce motion-reduce:animate-none' : '';

  return (
    <span
      role="status"
      aria-label="SkillBridge Premium Member"
      className={`border-amber/40 from-amber/20 to-amber/30 inline-flex items-center rounded-chip border bg-gradient-to-r font-bold uppercase tracking-wider text-[#92400E] dark:text-[#FCD34D] shadow-soft dark:text-amber ${
        sizeClasses[size] || sizeClasses.md
      } ${bounceClass} ${className}`.trim()}
      {...props}
    >
      <Sparkles
        className={`shrink-0 text-amber ${iconSizes[size] || iconSizes.md}`}
        aria-hidden="true"
      />
      <span>PREMIUM</span>
    </span>
  );
}

export default PremiumBadge;
