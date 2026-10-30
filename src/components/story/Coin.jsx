import React, { useId } from 'react';

/**
 * Coin
 *
 * An SVG amber coin with a simple bridge emblem and a soft highlight.
 * Reusable across landing scenes, wallet displays, and reward cards.
 *
 * @param {Object} props
 * @param {number} [props.size=28] - Size in pixels (width and height).
 * @param {string} [props.className=''] - Additional CSS classes.
 * @param {Object} [props.style] - Inline styles.
 * @param {boolean} [props.ariaHidden=true] - Whether to hide from screen readers.
 */
export function Coin({
  size = 28,
  className = '',
  style,
  ariaHidden = true,
  ...props
}) {
  const generatedId = useId();
  const id = props.id || `coin-${generatedId.replace(/:/g, '')}`;

  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`.trim()}
      style={style}
      aria-hidden={ariaHidden ? 'true' : undefined}
      data-testid="skill-coin"
      {...props}
    >
      <defs>
        {/* Outer rim gradient */}
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>

        {/* Main coin face gradient */}
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>

        {/* Inner circle rim */}
        <linearGradient id={`${id}-inner-stroke`} x1="0" y1="0" x2="0" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#92400E" stopOpacity="0.8" />
        </linearGradient>

        {/* Soft highlight ellipse on the top hemisphere */}
        <linearGradient id={`${id}-highlight`} x1="16" y1="4" x2="16" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
          <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer coin rim with bevel shadow */}
      <circle cx="16" cy="16" r="15" fill={`url(#${id}-rim)`} stroke="#B45309" strokeWidth="0.75" />

      {/* Main coin face */}
      <circle cx="16" cy="16" r="13" fill={`url(#${id}-face)`} stroke="#B45309" strokeWidth="0.5" />

      {/* Inner decorative groove */}
      <circle
        cx="16"
        cy="16"
        r="11"
        fill="none"
        stroke={`url(#${id}-inner-stroke)`}
        strokeWidth="0.75"
        strokeDasharray="1.5 1.5"
      />

      {/* Soft top highlight */}
      <ellipse cx="16" cy="10" rx="9" ry="4.5" fill={`url(#${id}-highlight)`} />

      {/* Simple bridge emblem */}
      <g className="coin-bridge-emblem" stroke="#78350F" strokeLinecap="round" strokeLinejoin="round">
        {/* Road deck across */}
        <line x1="8" y1="18" x2="24" y2="18" strokeWidth="1.5" />
        {/* Subtle deck highlight line */}
        <line x1="8.5" y1="17.25" x2="23.5" y2="17.25" stroke="#FEF3C7" strokeWidth="0.5" />
        {/* Arch beneath the deck */}
        <path d="M 9.5 21.5 C 11.5 16 20.5 16 22.5 21.5" strokeWidth="1.5" fill="none" />
        {/* Left and right bridge support posts */}
        <line x1="9.5" y1="18" x2="9.5" y2="21.5" strokeWidth="1.25" />
        <line x1="22.5" y1="18" x2="22.5" y2="21.5" strokeWidth="1.25" />
        {/* Keystone / center accent */}
        <circle cx="16" cy="14" r="1" fill="#78350F" stroke="none" />
      </g>
    </svg>
  );
}

export default Coin;
