// Ported from Aceternity UI moving-border (CSS conic-gradient fallback for TBT budget)
// Source: https://ui.aceternity.com/registry/moving-border-demo.json

import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useMotion } from '../../lib/gsap/motionPrefs.js';
import styles from './MovingBorderButton.module.css';

/**
 * MovingBorderButton renders a rounded navbar button/link with an animated brand-token
 * conic-gradient border glow. Pauses when off-screen, tab is hidden, or reduced-motion is active.
 */
export const MovingBorderButton = React.forwardRef(function MovingBorderButton(
  {
    to,
    children,
    variant = 'glass', // 'primary' | 'glass'
    surface = 'hero', // 'hero' | 'surface'
    active = false,
    borderRadius = '0.85rem',
    duration = 3200,
    containerClassName = '',
    className = '',
    onClick,
    ...props
  },
  ref
) {
  const hostRef = useRef(null);
  const { reduced } = useMotion();
  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setInView(entries[0].isIntersecting);
      },
      { threshold: 0.01 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onVis = () => setTabHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const isPrimary = variant === 'primary';
  const isHero = surface === 'hero';
  const paused = reduced || !inView || tabHidden;

  const conicGradient = isPrimary
    ? 'conic-gradient(from 0deg, transparent 0deg 250deg, #ccfbf1 300deg, #ffffff 335deg, #0f766e 360deg)'
    : 'conic-gradient(from 0deg, transparent 0deg 245deg, #0f766e 295deg, #f59e0b 335deg, transparent 360deg)';

  const innerSurfaceClass = isPrimary
    ? active
      ? 'border-teal-soft bg-teal/95 font-semibold text-sand ring-2 ring-teal/50'
      : 'border-teal-soft/35 bg-teal text-sand hover:bg-teal/90'
    : isHero
      ? active
        ? 'border-teal-soft/50 bg-white/15 font-semibold text-teal-soft'
        : 'border-sand/25 bg-ink/85 text-sand hover:bg-white/12 hover:text-white'
      : active
        ? 'border-teal/50 bg-brand-soft font-semibold text-brand-text'
        : 'border-surface-border bg-surface-card/90 text-surface-heading hover:bg-surface-mutedBg';

  const outerClasses = `relative inline-flex overflow-hidden bg-transparent p-[1.5px] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 ${
    reduced ? 'border border-teal/40' : ''
  } ${paused ? styles.paused : ''} ${containerClassName}`.trim();

  const innerClasses = `relative flex h-full w-full items-center justify-center border px-3.5 py-1.5 text-sm font-medium antialiased transition-colors duration-200 ${innerSurfaceClass} ${className}`.trim();

  const innerContent = (
    <>
      {!reduced && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <span
            className={styles.spinner}
            style={{
              background: conicGradient,
              '--mb-duration': `${duration}ms`,
            }}
          />
        </span>
      )}
      <span
        className={innerClasses}
        style={{ borderRadius: `calc(${borderRadius} * 0.92)` }}
      >
        {children}
      </span>
    </>
  );

  if (to) {
    return (
      <Link
        ref={(node) => {
          hostRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        to={to}
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
        className={outerClasses}
        style={{ borderRadius }}
        {...props}
      >
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      ref={(node) => {
        hostRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      type="button"
      onClick={onClick}
      className={outerClasses}
      style={{ borderRadius }}
      {...props}
    >
      {innerContent}
    </button>
  );
});

export default MovingBorderButton;
