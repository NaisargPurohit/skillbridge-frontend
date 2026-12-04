import React, { useId } from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * Input provides an accessible text input with label, error, and description wiring.
 * Supports light (default, on white/sand surfaces) and dark (on ink surfaces) visual variants.
 *
 * @param {Object} props
 * @param {string} props.label - Visual and accessible label text.
 * @param {React.ReactNode} [props.rightLabel] - Optional right-side header node (e.g. forgot password link).
 * @param {'light'|'dark'} [props.variant='light'] - Visual theme variant.
 * @param {string} [props.error] - Validation error message.
 * @param {string} [props.hint] - Supplementary helper hint.
 * @param {React.ReactNode} [props.leftIcon] - Leading icon inside input.
 * @param {React.ReactNode} [props.rightIcon] - Trailing icon inside input.
 * @param {string} [props.id] - Element ID (auto-generated if omitted).
 * @param {string} [props.className=''] - Class names for the <input> element.
 * @param {string} [props.wrapperClassName=''] - Class names for the container.
 * @param {boolean} [props.required=false] - Required form field flag.
 * @param {boolean} [props.disabled=false] - Disabled field flag.
 */
export const Input = React.forwardRef(function Input(
  {
    label,
    rightLabel,
    variant = 'light',
    error,
    hint,
    leftIcon,
    rightIcon,
    id: externalId,
    className = '',
    wrapperClassName = '',
    required = false,
    disabled = false,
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

  const inputBaseClasses = isLight
    ? 'min-h-[44px] w-full rounded-md border bg-white dark:bg-surface-card px-3.5 py-2 text-sm text-ink dark:text-surface-text transition-colors duration-micro placeholder:text-[#52525B] dark:placeholder:text-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-1 focus-visible:border-teal disabled:cursor-not-allowed disabled:bg-surface-border/40 disabled:text-surface-muted [color-scheme:light] dark:[color-scheme:dark]'
    : 'min-h-[44px] w-full rounded-md border bg-[#132B29] px-3.5 py-2 text-sm text-sand transition-colors duration-micro placeholder:text-sand/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-soft focus-visible:ring-offset-1 focus-visible:border-teal-soft/40 disabled:cursor-not-allowed disabled:bg-surface-border/40 disabled:text-sand/40 [color-scheme:dark]';

  const borderClasses = error
    ? 'border-danger focus-visible:ring-danger focus-visible:border-danger'
    : isLight
    ? 'border-surface-border hover:border-teal/40'
    : 'border-teal-soft/20 hover:border-teal-soft/40';

  const iconClasses = isLight ? 'text-surface-muted' : 'text-sand/60';
  const hintClasses = isLight ? 'mt-1 text-xs text-surface-muted' : 'mt-1 text-xs text-sand/70';

  return (
    <div className={`w-full ${wrapperClassName}`.trim()}>
      {(label || rightLabel) && (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          {label && (
            <label htmlFor={id} className={`block ${labelClasses}`}>
              {label}
              {required && (
                <span className="ml-1 font-bold text-danger dark:text-red-400" aria-hidden="true">
                  *
                </span>
              )}
            </label>
          )}
          {rightLabel && <div>{rightLabel}</div>}
        </div>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className={`pointer-events-none absolute left-3.5 ${iconClasses}`}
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
          style={{ colorScheme: isLight ? 'light' : 'dark', ...style }}
          className={`${inputBaseClasses} ${borderClasses} ${leftIcon ? 'pl-10' : ''} ${
            rightIcon || error ? 'pr-10' : ''
          } ${className}`.trim()}
          {...props}
        />

        {error ? (
          <span className="pointer-events-none absolute right-3.5 text-danger dark:text-red-400" aria-hidden="true">
            <AlertCircle className="h-4 w-4" />
          </span>
        ) : (
          rightIcon && (
            <span
              className={`pointer-events-none absolute right-3.5 ${iconClasses}`}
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
          className="mt-1.5 flex items-center gap-1 text-xs font-medium text-danger dark:text-red-400"
        >
          <span>{error}</span>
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

export default Input;
