// Ported from Aceternity UI moving-border
// Source: https://ui.aceternity.com/registry/moving-border-demo.json

import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import { useMotion } from '../../lib/gsap/motionPrefs.js';

/**
 * Animated SVG-path border glow driven by framer-motion's useAnimationFrame.
 * Pauses automatically when off-screen, tab is hidden, or prefers-reduced-motion is active.
 */
export function MovingBorder({
  children,
  duration = 3200,
  rx = '30%',
  ry = '30%',
  paused = false,
  ...otherProps
}) {
  const pathRef = useRef(null);
  const progress = useMotionValue(0);

  useAnimationFrame((time) => {
    if (paused) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    try {
      const length = pathRef.current?.getTotalLength?.();
      if (length && length > 0) {
        const pxPerMs = length / duration;
        progress.set((time * pxPerMs) % length);
      }
    } catch {
      // ignore hidden/zero-size SVG path
    }
  });

  const x = useTransform(progress, (val) => {
    try {
      const el = pathRef.current;
      if (!el) return 0;
      const len = el.getTotalLength();
      if (!len) return 0;
      return el.getPointAtLength(val % len)?.x ?? 0;
    } catch {
      return 0;
    }
  });
  const y = useTransform(progress, (val) => {
    try {
      const el = pathRef.current;
      if (!el) return 0;
      const len = el.getTotalLength();
      if (!len) return 0;
      return el.getPointAtLength(val % len)?.y ?? 0;
    } catch {
      return 0;
    }
  });
  const transform = useMotionTemplate`translateX(${x}px) translateY(${y}px) translateX(-50%) translateY(-50%)`;

  if (paused) {
    return null;
  }

  return (
    <>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        width="100%"
        height="100%"
        aria-hidden="true"
        {...otherProps}
      >
        <rect fill="none" width="100%" height="100%" rx={rx} ry={ry} ref={pathRef} />
      </svg>
      <motion.div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          display: 'inline-block',
          willChange: 'transform',
          transform,
        }}
      >
        {children}
      </motion.div>
    </>
  );
}

/**
 * MovingBorderButton renders a rounded navbar button/link with an animated brand-token border glow.
 * Variants: 'primary' (teal fill, teal/white glow) | 'glass' (transparent/glass fill, teal/amber glow).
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

  const isPrimary = variant === 'primary';
  const isHero = surface === 'hero';

  const glowClass = isPrimary
    ? 'h-16 w-16 bg-[radial-gradient(#ccfbf1_35%,#0f766e_60%,transparent_75%)] opacity-90'
    : 'h-16 w-16 bg-[radial-gradient(#f59e0b_30%,#0f766e_60%,transparent_75%)] opacity-85';

  const innerSurfaceClass = isPrimary
    ? 'border-teal-soft/35 bg-teal text-sand hover:bg-teal/90'
    : isHero
      ? active
        ? 'border-teal-soft/50 bg-white/15 font-semibold text-teal-soft'
        : 'border-sand/25 bg-ink/70 text-sand hover:bg-white/12 hover:text-white'
      : active
        ? 'border-teal/50 bg-brand-soft font-semibold text-brand-text'
        : 'border-surface-border bg-surface-card/85 text-surface-heading hover:bg-surface-mutedBg';

  const outerClasses = `relative inline-flex overflow-hidden bg-transparent p-[1.5px] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 ${
    reduced ? 'border border-teal/40' : ''
  } ${containerClassName}`.trim();

  const innerClasses = `relative flex h-full w-full items-center justify-center border px-3.5 py-1.5 text-sm font-medium antialiased transition-colors duration-200 ${innerSurfaceClass} ${className}`.trim();

  const content = (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ borderRadius: `calc(${borderRadius} * 0.96)` }}
      >
        <MovingBorder duration={duration} rx="30%" ry="30%" paused={reduced || !inView}>
          <div className={glowClass} />
        </MovingBorder>
      </div>

      <span className={innerClasses} style={{ borderRadius: `calc(${borderRadius} * 0.96)` }}>
        {children}
      </span>
    </>
  );

  const setRefs = (node) => {
    hostRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  if (to) {
    return (
      <Link
        ref={setRefs}
        to={to}
        onClick={onClick}
        aria-current={active ? 'page' : undefined}
        className={outerClasses}
        style={{ borderRadius }}
        {...props}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={setRefs}
      type="button"
      onClick={onClick}
      className={outerClasses}
      style={{ borderRadius }}
      {...props}
    >
      {content}
    </button>
  );
});

export default MovingBorderButton;
