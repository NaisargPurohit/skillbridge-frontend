import React, { useState, useId, useRef } from 'react';

/**
 * Tooltip provides an accessible tooltip triggered by hover or keyboard focus.
 *
 * @param {Object} props
 * @param {string} props.content - Text displayed inside tooltip.
 * @param {React.ReactElement} props.children - Single interactive trigger element.
 * @param {'top' | 'bottom' | 'left' | 'right'} [props.position='top'] - Tooltip alignment.
 * @param {string} [props.className=''] - Additional CSS classes for tooltip popup.
 */
export function Tooltip({ content, children, position = 'top', className = '' }) {
  const [isVisible, setIsVisible] = useState(false);
  const tooltipId = useId();
  const timeoutRef = useRef(null);

  const show = () => {
    timeoutRef.current = setTimeout(() => setIsVisible(true), 150);
  };

  const hide = () => {
    clearTimeout(timeoutRef.current);
    setIsVisible(false);
  };

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const child = React.Children.only(children);

  return (
    <span className="relative inline-flex">
      {React.cloneElement(child, {
        'aria-describedby': isVisible ? tooltipId : undefined,
        onMouseEnter: (e) => {
          show();
          child.props.onMouseEnter?.(e);
        },
        onMouseLeave: (e) => {
          hide();
          child.props.onMouseLeave?.(e);
        },
        onFocus: (e) => {
          show();
          child.props.onFocus?.(e);
        },
        onBlur: (e) => {
          hide();
          child.props.onBlur?.(e);
        },
        onKeyDown: (e) => {
          if (e.key === 'Escape') {
            hide();
          }
          child.props.onKeyDown?.(e);
        },
      })}

      {isVisible && (
        <div
          id={tooltipId}
          role="tooltip"
          className={`dark:border-teal-soft/20 animate-in fade-in pointer-events-none absolute z-50 whitespace-nowrap rounded-md bg-ink px-2.5 py-1 text-xs font-medium text-sand shadow-soft duration-micro dark:border dark:bg-[#132B29] ${
            positionClasses[position] || positionClasses.top
          } ${className}`.trim()}
        >
          {content}
        </div>
      )}
    </span>
  );
}

export default Tooltip;
