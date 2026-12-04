import React from 'react';
import { Loader2 } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const VARIANTS = {
  primary:
    'bg-teal text-sand hover:bg-teal/90 active:bg-teal/95 shadow-soft focus-visible:ring-teal',
  secondary:
    'bg-brand-soft text-brand-text hover:opacity-90 active:opacity-95 focus-visible:ring-teal border border-teal/20 dark:border-teal-soft/20',
  outline:
    'bg-transparent text-brand-text border border-teal/30 dark:border-teal-soft/30 hover:bg-teal-soft/50 dark:hover:bg-teal-soft/10 hover:border-teal active:bg-teal-soft/80 focus-visible:ring-teal',
  ghost:
    'bg-transparent text-surface-text hover:bg-black/5 active:bg-black/10 focus-visible:ring-teal dark:text-sand dark:hover:bg-white/10',
  'ghost-light':
    'bg-transparent text-sand hover:bg-white/10 hover:text-white focus-visible:ring-sand border border-sand/30',
  danger:
    'bg-danger text-sand hover:bg-danger/90 active:bg-danger/95 shadow-soft focus-visible:ring-danger',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-chip gap-1.5 min-h-[36px]',
  md: 'px-4 py-2 text-sm rounded-chip gap-2 min-h-[44px]',
  lg: 'px-6 py-3 text-base rounded-chip gap-2.5 min-h-[48px]',
};

/**
 * Button component supporting multiple variants, sizes, and accessible loading states.
 *
 * @param {Object} props
 * @param {'primary' | 'secondary' | 'outline' | 'ghost' | 'ghost-light' | 'danger'} [props.variant='primary'] - Visual style variant.
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] - Button size.
 * @param {boolean} [props.isLoading=false] - When true, shows an accessible spinner and disables the button.
 * @param {React.ReactNode} [props.leftIcon] - Icon to display before children.
 * @param {React.ReactNode} [props.rightIcon] - Icon to display after children.
 * @param {React.ReactNode} props.children - Button label content.
 * @param {boolean} [props.disabled=false] - Disables interaction.
 * @param {string} [props.className=''] - Additional CSS classes.
 * @param {'button' | 'submit' | 'reset'} [props.type='button'] - Button type.
 */
export const Button = React.forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    isLoading = false,
    leftIcon,
    rightIcon,
    children,
    disabled = false,
    className = '',
    type = 'button',
    ...props
  },
  ref
) {
  const isDisabled = disabled || isLoading;
  const variantClass = VARIANTS[variant] || VARIANTS.primary;
  const sizeClass = SIZES[size] || SIZES.md;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading ? 'true' : undefined}
      className={twMerge(
        'inline-flex items-center justify-center font-medium transition-all duration-micro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        variantClass,
        sizeClass,
        className
      )}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          <span>{children}</span>
        </>
      ) : (
        <>
          {leftIcon && (
            <span className="inline-flex shrink-0 items-center" aria-hidden="true">
              {leftIcon}
            </span>
          )}
          <span>{children}</span>
          {rightIcon && (
            <span className="inline-flex shrink-0 items-center" aria-hidden="true">
              {rightIcon}
            </span>
          )}
        </>
      )}
    </button>
  );
});

export default Button;
