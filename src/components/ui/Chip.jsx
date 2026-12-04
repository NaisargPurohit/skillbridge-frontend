import React from 'react';
import { X } from 'lucide-react';

const VARIANTS = {
  default: 'bg-surface-border/50 text-surface-text border-transparent hover:bg-surface-border',
  teal: 'bg-brand-soft text-brand-text border-surface-border hover:bg-teal-soft/80',
  amber: 'bg-amber/15 text-amber border-amber/30 hover:bg-amber/25',
  leaf: 'bg-leaf/15 text-[#15803d] dark:text-green-400 border-leaf/30 hover:bg-leaf/25',
  ink: 'bg-brand-soft text-teal-soft border-teal-soft/20 hover:bg-teal-soft/20',
};

/**
 * Chip provides a pill-shaped tag supporting interactive selection and removal.
 *
 * @param {Object} props
 * @param {'default' | 'teal' | 'amber' | 'leaf' | 'ink'} [props.variant='default'] - Visual style.
 * @param {boolean} [props.selected=false] - Selected toggle state.
 * @param {React.ReactNode} [props.icon] - Leading icon.
 * @param {React.ReactNode} props.children - Chip text content.
 * @param {Function} [props.onClick] - Click handler when chip is interactive.
 * @param {Function} [props.onRemove] - Callback when remove button is clicked.
 * @param {string} [props.removeLabel='Remove tag'] - Accessible label for the remove button.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function Chip({
  variant = 'default',
  selected = false,
  icon,
  children,
  onClick,
  onRemove,
  removeLabel = 'Remove tag',
  className = '',
  ...props
}) {
  const isClickable = typeof onClick === 'function';
  const baseVariantClass = VARIANTS[variant] || VARIANTS.default;
  const selectedClass = selected
    ? 'ring-2 ring-teal bg-teal text-sand border-transparent font-semibold'
    : baseVariantClass;

  const content = (
    <>
      {icon && (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="truncate">{children}</span>
    </>
  );

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-chip border px-3 py-1 text-xs font-medium transition-all duration-micro ${selectedClass} ${
        isClickable
          ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal'
          : ''
      } ${className}`.trim()}
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      {...props}
    >
      {content}
      {onRemove && (
        <button
          type="button"
          aria-label={removeLabel}
          onClick={(e) => {
            e.stopPropagation();
            onRemove(e);
          }}
          className="ml-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-current hover:bg-black/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      )}
    </span>
  );
}

export default Chip;
