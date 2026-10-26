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
}) {
  return (
    <nav aria-label={ariaLabel} className={`w-full ${className}`.trim()}>
      <ol className="flex items-center justify-between">
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStep;
          const isCurrent = idx === currentStep;

          return (
            <li
              key={step.label}
              className={`relative flex flex-1 items-center ${
                idx === steps.length - 1 ? 'flex-none' : ''
              }`}
            >
              <div
                className="flex items-center gap-2.5"
                aria-current={isCurrent ? 'step' : undefined}
              >
                {/* Step Circle */}
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-micro ${
                    isCompleted
                      ? 'bg-teal text-sand'
                      : isCurrent
                        ? 'ring-teal/20 border-2 border-teal bg-teal-soft font-extrabold text-teal ring-4'
                        : 'dark:border-teal-soft/20 border border-surface-border bg-white text-surface-muted dark:bg-[#132B29]'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <span className="tabular-nums">{idx + 1}</span>
                  )}
                </div>

                {/* Step Label */}
                <div className="hidden sm:block">
                  <p
                    className={`text-xs font-semibold ${
                      isCurrent
                        ? 'font-bold text-teal dark:text-teal-soft'
                        : isCompleted
                          ? 'text-surface-text dark:text-sand'
                          : 'text-surface-muted'
                    }`}
                  >
                    {step.label}
                  </p>
                  {step.description && (
                    <p className="text-[11px] text-surface-muted">{step.description}</p>
                  )}
                </div>
              </div>

              {/* Connecting Bar */}
              {idx < steps.length - 1 && (
                <div
                  className={`mx-3 hidden h-0.5 flex-1 transition-colors duration-micro sm:block ${
                    idx < currentStep ? 'bg-teal' : 'dark:bg-teal-soft/20 bg-surface-border'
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
