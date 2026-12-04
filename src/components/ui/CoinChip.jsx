import React, { useState, useEffect, useRef } from 'react';
import { Coins } from 'lucide-react';

/**
 * CoinChip displays a virtual SkillCoin balance with an amber coin icon and tabular numerals.
 * Supports smooth count animation when amount changes.
 *
 * @param {Object} props
 * @param {number | string} props.amount - SkillCoin amount.
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] - Chip size.
 * @param {boolean} [props.animateBounce=false] - Triggers bounce micro-interaction for coin updates.
 * @param {boolean} [props.animateOnChange=true] - Smoothly animates numbers when amount changes.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function CoinChip({
  amount,
  size = 'md',
  animateBounce = false,
  animateOnChange = true,
  className = '',
  ...props
}) {
  const numericAmount = typeof amount === 'number' ? amount : Number(amount) || 0;
  const [displayAmount, setDisplayAmount] = useState(numericAmount);
  const [isBouncing, setIsBouncing] = useState(false);
  const prevAmountRef = useRef(numericAmount);
  const animationRef = useRef(null);

  useEffect(() => {
    const prev = prevAmountRef.current;
    if (prev !== numericAmount) {
      prevAmountRef.current = numericAmount;

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

      if (!animateOnChange || prefersReducedMotion) {
        setDisplayAmount(numericAmount);
        return;
      }

      setIsBouncing(true);
      const bounceTimeout = setTimeout(() => {
        setIsBouncing(false);
      }, 600);

      const duration = 500; // 500ms count roll
      let startTime = null;

      const step = (timestamp) => {
        const ts = typeof timestamp === 'number' ? timestamp : performance.now();
        if (startTime === null) startTime = ts;
        const elapsed = ts - startTime;
        const progress = Math.min(Math.max(elapsed / duration, 0), 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(prev + (numericAmount - prev) * ease);
        setDisplayAmount(current);

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(step);
        } else {
          setDisplayAmount(numericAmount);
        }
      };

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      animationRef.current = requestAnimationFrame(step);

      return () => {
        clearTimeout(bounceTimeout);
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
      };
    } else {
      setDisplayAmount(numericAmount);
    }
  }, [numericAmount, animateOnChange]);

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

  const shouldBounce = animateBounce || isBouncing;
  const bounceClass = shouldBounce ? 'animate-bounce motion-reduce:animate-none' : '';

  return (
    <span
      role="status"
      data-testid="coin-chip"
      aria-label={`${numericAmount} SkillCoins`}
      className={`border-amber/30 bg-amber/15 inline-flex items-center rounded-chip border font-bold text-[#92400E] dark:text-[#FCD34D] shadow-soft dark:text-amber ${
        sizeClasses[size] || sizeClasses.md
      } ${bounceClass} ${className}`.trim()}
      {...props}
    >
      <Coins
        className={`shrink-0 text-amber ${iconSizes[size] || iconSizes.md}`}
        aria-hidden="true"
      />
      <span className="font-display tabular-nums" data-testid="coin-chip-amount">
        {displayAmount}
      </span>
      <span className="sr-only">SkillCoins</span>
    </span>
  );
}

export default CoinChip;
