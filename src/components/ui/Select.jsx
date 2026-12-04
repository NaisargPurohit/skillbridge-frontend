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
 * @param {'light'|'dark'} [props.variant='light'] - Visual theme variant.
 * @param {string} [props.id] - Element ID.
 * @param {string} [props.className=''] - Class names for <select>.
 * @param {string} [props.wrapperClassName=''] - Container class names.
 * @param {boolean} [props.required=false] - Required field flag.
 * @param {boolean} [props.disabled=false] - Disabled field flag.
 */
export const Select = React.forwardRef(function Select(
  {
    label,
    options = [],
    error,
    hint,
    placeholder,
    variant = 'light',
    id: externalId,
    className = '',
    wrapperClassName = '',
    required = false,
    disabled = false,
    children,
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

  const isLight = variant === 'light';

  const labelClasses = isLight
    ? 'text-sm font-medium text-ink dark:text-surface-heading'
    : 'text-sm font-medium text-sand';

  const selectBaseClasses = isLight
    ? 'min-h-[44px] w-full appearance-none rounded-md border bg-white dark:bg-surface-card px-3.5 py-2 pr-10 text-sm text-ink dark:text-surface-text transition-colors duration-micro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-1 focus-visible:border-teal disabled:cursor-not-allowed disabled:bg-surface-border/40 disabled:text-surface-muted [color-scheme:light] dark:[color-scheme:dark]'
    : 'min-h-[44px] w-full appearance-none rounded-md border bg-[#132B29] px-3.5 py-2 pr-10 text-sm text-sand transition-colors duration-micro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-soft focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-surface-border/40 disabled:text-sand/40 border-teal-soft/20 [color-scheme:dark]';

  const borderClasses = error
    ? 'border-danger focus-visible:ring-danger focus-visible:border-danger'
    : isLight
    ? 'border-surface-border hover:border-teal/40'
    : 'border-teal-soft/20 hover:border-teal-soft/40';

  const iconClasses = isLight ? 'text-surface-muted' : 'text-sand/60';
  const hintClasses = isLight ? 'mt-1 text-xs text-surface-muted' : 'mt-1 text-xs text-sand/70';

  return (
    <div className={`w-full ${wrapperClassName}`.trim()}>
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

      <div className="relative flex items-center">
        <select
          ref={ref}
          id={id}
          required={required}
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          style={{ colorScheme: isLight ? 'light' : 'dark', ...style }}
          className={`${selectBaseClasses} ${borderClasses} ${className}`.trim()}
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
          className={`pointer-events-none absolute right-3.5 ${iconClasses}`}
          aria-hidden="true"
        >
          <ChevronDown className="h-4 w-4" />
        </span>
      </div>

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

export default Select;
