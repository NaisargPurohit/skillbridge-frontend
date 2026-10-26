import React, { useId } from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * Input provides an accessible text input with label, error, and description wiring.
 *
 * @param {Object} props
 * @param {string} props.label - Visual and accessible label text.
 * @param {string} [props.error] - Validation error message.
 * @param {string} [props.hint] - Supplementary helper hint.
 * @param {React.ReactNode} [props.leftIcon] - Leading icon inside input.
 * @param {React.ReactNode} [props.rightIcon] - Trailing icon inside input.
 * @param {string} [props.id] - Element ID (auto-generated if omitted).
 * @param {string} [props.className=''] - Class names for the <input> element.
 * @param {string} [props.wrapperClassName=''] - Class names for the container.
 * @param {boolean} [props.required=false] - Required form field flag.
 */
export const Input = React.forwardRef(function Input(
  {
    label,
    error,
    hint,
    leftIcon,
    rightIcon,
    id: externalId,
    className = '',
    wrapperClassName = '',
    required = false,
    disabled = false,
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
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3.5 text-surface-muted"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={id}
          required={required}
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={`disabled:bg-surface-border/40 dark:border-teal-soft/20 min-h-[44px] w-full rounded-md border bg-white px-3.5 py-2 text-sm text-surface-text transition-colors duration-micro placeholder:text-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed dark:bg-[#132B29] dark:text-sand ${
            leftIcon ? 'pl-10' : ''
          } ${rightIcon || error ? 'pr-10' : ''} ${
            error
              ? 'border-danger focus-visible:ring-danger'
              : 'border-surface-border focus-visible:ring-teal'
          } ${className}`.trim()}
          {...props}
        />

        {error ? (
          <span className="pointer-events-none absolute right-3.5 text-danger" aria-hidden="true">
            <AlertCircle className="h-4 w-4" />
          </span>
        ) : (
          rightIcon && (
            <span
              className="pointer-events-none absolute right-3.5 text-surface-muted"
              aria-hidden="true"
            >
              {rightIcon}
            </span>
          )
        )}
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-center gap-1 text-xs font-medium text-danger"
        >
          <span>{error}</span>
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

export default Input;
