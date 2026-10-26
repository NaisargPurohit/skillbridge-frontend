import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-teal text-sand hover:bg-teal/90 active:bg-teal/95 shadow-soft focus-visible:ring-teal',
  secondary:
    'bg-teal-soft text-teal hover:bg-teal-soft/80 active:bg-teal-soft/90 focus-visible:ring-teal border border-teal/20',
  ghost:
    'bg-transparent text-surface-text hover:bg-black/5 active:bg-black/10 focus-visible:ring-teal dark:text-sand dark:hover:bg-white/10',
  danger:
    'bg-danger text-sand hover:bg-danger/90 active:bg-danger/95 shadow-soft focus-visible:ring-danger',
};

const SIZES = {
  sm: 'h-9 w-9 text-sm',
  md: 'h-11 w-11 text-base min-h-[44px] min-w-[44px]',
  lg: 'h-12 w-12 text-lg min-h-[48px] min-w-[48px]',
};

/**
 * IconButton provides an accessible icon-only button requiring an accessible name.
 *
 * @param {Object} props
 * @param {'primary' | 'secondary' | 'ghost' | 'danger'} [props.variant='ghost'] - Visual style variant.
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] - Button size.
 * @param {string} props.label - Accessible label announced by assistive technologies.
 * @param {boolean} [props.isLoading=false] - When true, shows an accessible spinner and disables the button.
 * @param {React.ReactNode} props.icon - Icon element to display.
 * @param {boolean} [props.disabled=false] - Disables interaction.
 * @param {string} [props.className=''] - Additional CSS classes.
 * @param {'button' | 'submit' | 'reset'} [props.type='button'] - Button type.
 */
export const IconButton = React.forwardRef(function IconButton(
  {
    variant = 'ghost',
    size = 'md',
    label,
    isLoading = false,
    icon,
    disabled = false,
    className = '',
    type = 'button',
    ...props
  },
  ref
) {
  const isDisabled = disabled || isLoading;
  const variantClass = VARIANTS[variant] || VARIANTS.ghost;
  const sizeClass = SIZES[size] || SIZES.md;

  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      disabled={isDisabled}
      aria-busy={isLoading ? 'true' : undefined}
      className={`inline-flex items-center justify-center rounded-chip transition-all duration-micro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${variantClass} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      ) : (
        <span aria-hidden="true" className="inline-flex items-center justify-center">
          {icon}
        </span>
      )}
    </button>
  );
});

export default IconButton;
