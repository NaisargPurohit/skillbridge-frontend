import React from 'react';

/**
 * Card provides a styled container with 16px radius and soft shadow,
 * supporting default (sand/white) and ink (dark) scene surfaces.
 *
 * @param {Object} props
 * @param {'default' | 'ink' | 'muted'} [props.variant='default'] - Surface background variant.
 * @param {boolean} [props.interactive=false] - Enables hover elevation and cursor pointer.
 * @param {React.ReactNode} props.children - Card body content.
 * @param {string} [props.className=''] - Additional class names.
 */
export function Card({
  variant = 'default',
  interactive = false,
  children,
  className = '',
  ...props
}) {
  const variantStyles = {
    default: 'bg-surface-card text-surface-text border border-surface-border shadow-soft',
    ink: 'bg-[#132B29] text-sand border border-teal-soft/20 shadow-ink',
    muted: 'bg-surface-mutedBg text-surface-text border border-surface-border/80 shadow-soft',
  };

  const interactiveStyles = interactive
    ? 'transition-all duration-micro hover:-translate-y-0.5 hover:shadow-soft-lg cursor-pointer motion-reduce:hover:translate-y-0'
    : '';

  return (
    <div
      className={`rounded-card p-6 ${variantStyles[variant] || variantStyles.default} ${interactiveStyles} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
