import React from 'react';
import styles from './ElegantButton.module.css';

/* From Uiverse.io by iZOXVL - https://uiverse.io/iZOXVL/wise-goat-75
 * MIT License, Copyright (c) iZOXVL (Armando VL)
 */

/**
 * Elegant radial-glow button for secondary landing CTAs ("See how it works").
 */
export const ElegantButton = React.forwardRef(function ElegantButton(
  { children, size = 'hero', className = '', type = 'button', ...props },
  ref
) {
  const sizeClass = size === 'md' ? styles.buttonMd : '';
  return (
    <button
      ref={ref}
      type={type}
      className={`${styles.button} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      <span className={styles.label}>{children}</span>
    </button>
  );
});

export default ElegantButton;
