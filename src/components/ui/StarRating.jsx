import React, { useState } from 'react';
import { Star } from 'lucide-react';

/**
 * StarRating provides a fully keyboard-accessible 5-star rating control.
 *
 * @param {Object} props
 * @param {number} [props.value=0] - Current rating value (0 to 5).
 * @param {Function} props.onChange - Callback fired with selected rating (1-5).
 * @param {number} [props.max=5] - Maximum stars.
 * @param {boolean} [props.readOnly=false] - Read-only mode.
 * @param {string} [props.label='Rating'] - Accessible label for the rating group.
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] - Star size.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function StarRating({
  value = 0,
  onChange,
  max = 5,
  readOnly = false,
  label = 'Rating',
  size = 'md',
  className = '',
}) {
  const [hoverValue, setHoverValue] = useState(0);

  const starSizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
  };

  const current = hoverValue || value;

  const handleKeyDown = (e, starIndex) => {
    if (readOnly) return;

    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(value + 1, max);
      onChange?.(next);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      const prev = Math.max(value - 1, 1);
      onChange?.(prev);
    } else if (e.key === 'Home') {
      e.preventDefault();
      onChange?.(1);
    } else if (e.key === 'End') {
      e.preventDefault();
      onChange?.(max);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onChange?.(starIndex);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={`${label}: ${value} out of ${max} stars`}
      className={`inline-flex items-center gap-1.5 ${className}`.trim()}
    >
      {Array.from({ length: max }, (_, i) => {
        const starNumber = i + 1;
        const isFilled = starNumber <= current;
        const isSelected = starNumber === value;

        return (
          <button
            key={starNumber}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={`${starNumber} of ${max} stars`}
            disabled={readOnly}
            tabIndex={readOnly ? -1 : isSelected || (value === 0 && starNumber === 1) ? 0 : -1}
            onClick={() => !readOnly && onChange?.(starNumber)}
            onMouseEnter={() => !readOnly && setHoverValue(starNumber)}
            onMouseLeave={() => !readOnly && setHoverValue(0)}
            onKeyDown={(e) => handleKeyDown(e, starNumber)}
            className={`rounded-full p-1 transition-transform duration-micro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber disabled:cursor-default ${
              !readOnly ? 'hover:scale-110 active:scale-95 motion-reduce:hover:scale-100' : ''
            }`}
          >
            <Star
              className={`${starSizes[size] || starSizes.md} ${
                isFilled
                  ? 'fill-amber text-amber'
                  : 'dark:text-teal-soft/20 fill-transparent text-surface-border'
              }`}
              aria-hidden="true"
            />
          </button>
        );
      })}
      <span
        className="ml-2 text-xs font-semibold tabular-nums text-surface-muted"
        aria-hidden="true"
      >
        {value}/{max}
      </span>
    </div>
  );
}

export default StarRating;
