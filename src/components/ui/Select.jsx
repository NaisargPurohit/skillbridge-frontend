import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Select provides an accessible native select input with custom styling and error messaging.
 *
 * @param {Object} props
 * @param {string} props.label - Accessible label.
 * @param {Array<{label: string, value: string|number, disabled?: boolean}>} [props.options] - Option items.
 * @param {string} [props.error] - Validation error text.
 * @param {string} [props.hint] - Helper hint text.
 * @param {string} [props.placeholder] - Default placeholder option.
 * @param {string} [props.id] - Element ID.
 * @param {string} [props.className=''] - Class names for <select>.
 * @param {string} [props.wrapperClassName=''] - Container class names.
 * @param {boolean} [props.required=false] - Required field flag.
 */
export const Select = React.forwardRef(function Select(
  {
    label,
    options = [],
    error,
    hint,
    placeholder,
    id: externalId,
    className = '',
    wrapperClassName = '',
    required = false,
    disabled = false,
    children,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = externalId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`w-full ${wrapperClassName}`.trim()}>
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

      <div className="relative flex items-center">
        <select
          ref={ref}
          id={id}
          required={required}
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={`disabled:bg-surface-border/40 dark:border-teal-soft/20 min-h-[44px] w-full appearance-none rounded-md border bg-white px-3.5 py-2 pr-10 text-sm text-surface-text transition-colors duration-micro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed dark:bg-[#132B29] dark:text-sand ${
            error
              ? 'border-danger focus-visible:ring-danger'
              : 'border-surface-border focus-visible:ring-teal'
          } ${className}`.trim()}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.length > 0
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>

        <span
          className="pointer-events-none absolute right-3.5 text-surface-muted"
          aria-hidden="true"
        >
          <ChevronDown className="h-4 w-4" />
        </span>
      </div>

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

export default Select;
