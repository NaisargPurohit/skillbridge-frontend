import React from 'react';
import { Inbox } from 'lucide-react';

/**
 * EmptyState renders a consistent zero-data placeholder.
 *
 * @param {Object} props
 * @param {React.ReactNode} [props.icon] - Visual icon or illustration.
 * @param {string} props.title - Empty state title.
 * @param {string} [props.description] - Helpful guidance or prompt.
 * @param {React.ReactNode} [props.action] - Primary action button or CTA.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function EmptyState({ icon, title, description, action, className = '', titleLevel = 'h3' }) {
  const TitleTag = titleLevel;
  const renderedIcon = React.isValidElement(icon)
    ? icon
    : typeof icon === 'function' || (typeof icon === 'object' && icon !== null)
    ? React.createElement(icon, { className: 'h-7 w-7' })
    : <Inbox className="h-7 w-7" />;

  return (
    <div
      className={`dark:border-teal-soft/20 flex flex-col items-center justify-center rounded-card border border-dashed border-surface-border p-8 text-center ${className}`.trim()}
    >
      <div
        className="bg-teal-soft/60 dark:bg-teal-soft/10 mb-4 flex h-14 w-14 items-center justify-center rounded-full text-teal dark:text-teal-soft"
        aria-hidden="true"
      >
        {renderedIcon}
      </div>

      <TitleTag className="font-display text-lg font-bold text-surface-text dark:text-sand">{title}</TitleTag>

      {description && (
        <p className="dark:text-sand/70 mt-1.5 max-w-sm text-sm text-surface-muted">
          {description}
        </p>
      )}

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;
