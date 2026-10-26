import React from 'react';

/**
 * Skeleton renders an accessible animated placeholder for loading states.
 *
 * @param {Object} props
 * @param {'text' | 'circle' | 'rect' | 'card'} [props.variant='rect'] - Shape variant.
 * @param {string | number} [props.width] - Custom width.
 * @param {string | number} [props.height] - Custom height.
 * @param {string} [props.className=''] - Additional class names.
 */
export function Skeleton({ variant = 'rect', width, height, className = '', ...props }) {
  const variantClasses = {
    text: 'h-4 w-full rounded',
    circle: 'rounded-full',
    rect: 'rounded-md',
    card: 'rounded-card h-48 w-full',
  };

  const style = {
    width: width !== undefined ? width : undefined,
    height: height !== undefined ? height : undefined,
  };

  return (
    <div
      role="status"
      aria-label="Loading content"
      style={style}
      className={`bg-surface-border/70 dark:bg-teal-soft/10 animate-pulse motion-reduce:animate-none ${
        variantClasses[variant] || variantClasses.rect
      } ${className}`.trim()}
      {...props}
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
}

export default Skeleton;
