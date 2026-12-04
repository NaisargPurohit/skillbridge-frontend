import React, { useId } from 'react';

/**
 * Textarea provides an accessible multi-line text input with label and error wiring.
 *
 * @param {Object} props
 * @param {string} props.label - Visual and accessible label.
 * @param {string} [props.error] - Validation error string.
 * @param {string} [props.hint] - Helper description.
 * @param {number} [props.maxLength] - Maximum allowed character length.
 * @param {'light'|'dark'} [props.variant='light'] - Visual theme variant.
 * @param {string} [props.id] - Element ID.
 * @param {string} [props.className=''] - Class names for <textarea>.
 * @param {string} [props.wrapperClassName=''] - Container class names.
 * @param {boolean} [props.required=false] - Required field flag.
 * @param {number} [props.rows=4] - Number of visible text rows.
 */
export const Textarea = React.forwardRef(function Textarea(
  {
    label,
    error,
    hint,
    maxLength,
    variant = 'light',
    id: externalId,
    className = '',
    wrapperClassName = '',
    required = false,
    disabled = false,
    rows = 4,
    value,
    style,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = externalId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  const currentLength = typeof value === 'string' ? value.length : 0;
  const isLight = variant === 'light';

  const labelClasses = isLight
    ? 'text-sm font-medium text-ink dark:text-surface-heading'
    : 'text-sm font-medium text-sand';

  const textareaBaseClasses = isLight
    ? 'w-full rounded-md border bg-white dark:bg-surface-card p-3 text-sm text-ink dark:text-surface-text transition-colors duration-micro placeholder:text-[#52525B] dark:placeholder:text-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-1 focus-visible:border-teal disabled:cursor-not-allowed disabled:bg-surface-border/40 disabled:text-surface-muted [color-scheme:light] dark:[color-scheme:dark]'
    : 'w-full rounded-md border bg-[#132B29] p-3 text-sm text-sand transition-colors duration-micro placeholder:text-sand/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-soft focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-surface-border/40 disabled:text-sand/40 border-teal-soft/20 [color-scheme:dark]';

  const borderClasses = error
    ? 'border-danger focus-visible:ring-danger focus-visible:border-danger'
    : isLight
    ? 'border-surface-border hover:border-teal/40'
    : 'border-teal-soft/20 hover:border-teal-soft/40';

  const hintClasses = isLight ? 'mt-1 text-xs text-surface-muted' : 'mt-1 text-xs text-sand/70';

  return (
    <div className={`w-full ${wrapperClassName}`.trim()}>
      <div className="flex items-center justify-between">
        {label && (
          <label htmlFor={id} className={`mb-1.5 block ${labelClasses}`}>
            {label}
            {required && (
              <span className="ml-1 font-bold text-danger dark:text-red-400" aria-hidden="true">
                *
              </span>
            )}
          </label>
        )}
        {maxLength && (
          <span className="text-xs tabular-nums text-surface-muted" aria-live="polite">
            {currentLength}/{maxLength}
          </span>
        )}
      </div>

      <textarea
        ref={ref}
        id={id}
        rows={rows}
        maxLength={maxLength}
        required={required}
        disabled={disabled}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        value={value}
        style={{ colorScheme: isLight ? 'light' : 'dark', ...style }}
        className={`${textareaBaseClasses} ${borderClasses} ${className}`.trim()}
        {...props}
      />

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-danger dark:text-red-400">
          {error}
        </p>
      )}

      {hint && !error && (
        <p id={hintId} className={hintClasses}>
          {hint}
        </p>
      )}
    </div>
  );
});

export default Textarea;
