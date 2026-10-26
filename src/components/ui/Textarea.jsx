import React, { useId } from 'react';

/**
 * Textarea provides an accessible multi-line text input with label and error wiring.
 *
 * @param {Object} props
 * @param {string} props.label - Visual and accessible label.
 * @param {string} [props.error] - Validation error string.
 * @param {string} [props.hint] - Helper description.
 * @param {number} [props.maxLength] - Maximum allowed character length.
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
    id: externalId,
    className = '',
    wrapperClassName = '',
    required = false,
    disabled = false,
    rows = 4,
    value,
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

  return (
    <div className={`w-full ${wrapperClassName}`.trim()}>
      <div className="flex items-center justify-between">
        {label && (
          <label
            htmlFor={id}
            className="mb-1.5 block text-sm font-medium text-surface-text dark:text-sand"
          >
            {label}
            {required && (
              <span className="ml-1 text-danger" aria-hidden="true">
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
        className={`disabled:bg-surface-border/40 dark:border-teal-soft/20 w-full rounded-md border bg-white p-3 text-sm text-surface-text transition-colors duration-micro placeholder:text-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed dark:bg-[#132B29] dark:text-sand ${
          error
            ? 'border-danger focus-visible:ring-danger'
            : 'border-surface-border focus-visible:ring-teal'
        } ${className}`.trim()}
        {...props}
      />

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-danger">
          {error}
        </p>
      )}

      {hint && !error && (
        <p id={hintId} className="mt-1 text-xs text-surface-muted">
          {hint}
        </p>
      )}
    </div>
  );
});

export default Textarea;
