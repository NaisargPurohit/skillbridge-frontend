import React from 'react';

/**
 * ProgressRing renders an SVG circular progress indicator with accessible progressbar semantics.
 *
 * @param {Object} props
 * @param {number} props.value - Current progress percentage (0 - 100).
 * @param {number} [props.size=80] - Overall diameter in pixels.
 * @param {number} [props.strokeWidth=8] - Ring thickness in pixels.
 * @param {string} [props.colorClass='text-teal'] - Color class for the active stroke.
 * @param {boolean} [props.showLabel=true] - Display percentage text in center.
 * @param {string} [props.label='Progress'] - Accessible label description.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function ProgressRing({
  value = 0,
  size = 80,
  strokeWidth = 8,
  colorClass = 'text-teal',
  showLabel = true,
  label = 'Progress',
  className = '',
}) {
  const clamped = Math.min(100, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${label}: ${clamped}%`}
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`.trim()}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90 transform"
        aria-hidden="true"
      >
        {/* Background Track Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke="currentColor"
          className="stroke-teal/15 fill-none"
        />
        {/* Animated Progress Arc Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          stroke="currentColor"
          className={`fill-none ${colorClass} transition-[stroke-dashoffset] duration-scene ease-power2-out motion-reduce:transition-none`}
        />
      </svg>

      {showLabel && (
        <span
          className="absolute font-display text-xs sm:text-sm font-bold tabular-nums text-ink dark:text-surface-heading select-none"
          aria-hidden="true"
        >
          {Math.round(clamped)}%
        </span>
      )}
    </div>
  );
}

export default ProgressRing;
