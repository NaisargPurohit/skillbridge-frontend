import React from 'react';
import { Check } from 'lucide-react';

/**
 * Stepper renders an accessible step progress indicator for multi-step processes.
 *
 * @param {Object} props
 * @param {Array<{ label: string, description?: string }>} props.steps - Array of steps.
 * @param {number} props.currentStep - Zero-based index of current active step.
 * @param {string} [props.ariaLabel='Progress steps'] - Accessible label for the navigation list.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function Stepper({
  steps = [],
  currentStep = 0,
  ariaLabel = 'Progress steps',
  className = '',
  variant = 'light',
  hideDescriptions = false,
}) {
  const isLight = variant === 'light';
  return (
    <nav aria-label={ariaLabel} className={`w-full ${className}`.trim()}>
      <ol className="flex items-center justify-between">
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStep;
          const isCurrent = idx === currentStep;

          return (
            <li
              key={step.label}
              className={`relative flex ${hideDescriptions ? 'flex-auto' : 'flex-1'} items-center min-w-0 ${
                idx === steps.length - 1 ? 'flex-none' : ''
              }`}
            >
              <div
                className={`flex items-center ${hideDescriptions ? 'gap-1' : 'gap-1.5'} shrink-0`}
                aria-current={isCurrent ? 'step' : undefined}
              >
                {/* Step Circle */}
                <div
                  className={`flex ${hideDescriptions ? 'h-6 w-6 sm:h-6.5 sm:w-6.5' : 'h-6.5 w-6.5 sm:h-7 sm:w-7'} shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-micro ${
                    isCompleted
                      ? 'bg-teal text-white shadow-xs'
                      : isCurrent
                        ? 'border-2 border-teal bg-brand-soft font-extrabold text-brand-text ring-4 ring-teal/20'
                        : isLight
                          ? 'border border-surface-border bg-surface-mutedBg text-[#4B5563] dark:text-surface-muted'
                          : 'dark:border-teal-soft/20 border border-surface-border bg-surface-card text-surface-muted dark:bg-[#132B29] dark:text-sand/80'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <span className="tabular-nums">{idx + 1}</span>
                  )}
                </div>

                {/* Step Label */}
                <div className="hidden sm:block">
                  <p
                    className={`text-[11px] ${hideDescriptions ? '' : 'sm:text-xs'} ${
                      isCurrent
                        ? 'font-bold text-brand-text dark:text-teal-soft'
                        : isCompleted
                          ? isLight
                            ? 'font-semibold text-surface-heading'
                            : 'text-surface-text dark:text-sand'
                          : isLight
                            ? 'font-medium text-[#4B5563] dark:text-surface-muted'
                            : 'text-surface-muted dark:text-sand/80'
                    }`}
                  >
                    {step.label}
                  </p>
                  {!hideDescriptions && step.description && (
                    <p className={`text-[11px] ${isLight ? 'text-surface-muted' : 'text-surface-muted'}`}>
                      {step.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Connecting Bar */}
              {idx < steps.length - 1 && (
                <div
                  className={`mx-1 ${hideDescriptions ? '' : 'sm:mx-1.5'} hidden h-0.5 min-w-[6px] flex-1 transition-colors duration-micro sm:block ${
                    idx < currentStep
                      ? 'bg-teal'
                      : isLight
                        ? 'bg-teal/15'
                        : 'dark:bg-teal-soft/20 bg-surface-border'
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default Stepper;
