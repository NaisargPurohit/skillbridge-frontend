import React from 'react';

/**
 * VisuallyHidden renders content accessible only to screen readers.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - The content to hide visually.
 * @param {string} [props.as='span'] - HTML tag to render.
 * @param {string} [props.className=''] - Additional class names.
 */
export function VisuallyHidden({ children, as: Component = 'span', className = '', ...props }) {
  return (
    <Component className={`sr-only ${className}`.trim()} {...props}>
      {children}
    </Component>
  );
}

export default VisuallyHidden;
