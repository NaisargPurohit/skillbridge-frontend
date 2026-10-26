import React from 'react';

/**
 * SkipLink provides a keyboard-navigable link allowing screen readers
 * and keyboard users to bypass navigation and jump to main content.
 *
 * @param {Object} props
 * @param {string} [props.targetId='main-content'] - ID of the target element.
 * @param {string} [props.children='Skip to main content'] - Link label.
 * @param {string} [props.className=''] - Additional class names.
 */
export function SkipLink({
  targetId = 'main-content',
  children = 'Skip to main content',
  className = '',
  ...props
}) {
  return (
    <a
      href={`#${targetId}`}
      className={`fixed left-3 top-3 z-[9999] -translate-y-24 rounded-chip bg-teal px-4 py-2 text-sm font-semibold text-sand shadow-soft transition-transform duration-micro focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-teal focus:ring-offset-2 ${className}`.trim()}
      {...props}
    >
      {children}
    </a>
  );
}

export default SkipLink;
