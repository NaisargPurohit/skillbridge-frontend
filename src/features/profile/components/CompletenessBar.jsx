import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Sparkles, AlertCircle } from 'lucide-react';
import { calculateProfileCompleteness } from '../lib/completeness.js';

/**
 * CompletenessBar displays profile completion progress and highlights missing items.
 *
 * @param {Object} props
 * @param {Object} props.profile - Profile data to evaluate.
 * @param {string} [props.className='']
 */
export function CompletenessBar({ profile, className = '' }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { percentage, missingItems, isComplete } = calculateProfileCompleteness(profile);

  return (
    <section
      aria-label="Profile Completeness"
      className={`rounded-card border border-surface-border bg-surface-card p-5 shadow-soft transition-all duration-micro ${className}`.trim()}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          {isComplete ? (
            <CheckCircle2 className="h-5 w-5 text-[#15803d] dark:text-green-400 shrink-0" aria-hidden="true" />
          ) : (
            <Sparkles className="h-5 w-5 text-amber shrink-0" aria-hidden="true" />
          )}
          <h2 className="font-display text-base font-bold text-surface-heading">
            Profile Completeness
          </h2>
          <span className="rounded-chip bg-teal/10 px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#0B5C55] dark:text-teal-soft">
            {percentage}%
          </span>
        </div>

        {!isComplete && (
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="flex items-center gap-1 self-start text-xs font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:self-auto"
          >
            <span>{isExpanded ? 'Hide tips' : 'What is missing?'}</span>
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Progress Track */}
      <div className="mt-3">
        <div
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Profile completeness progress"
          className="h-2.5 w-full overflow-hidden rounded-full bg-surface-page border border-surface-border"
        >
          <div
            className={`h-full rounded-full transition-all duration-base ${
              isComplete ? 'bg-leaf' : 'bg-teal'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Status message */}
      <p className="mt-2 text-xs text-[#4B5563] dark:text-surface-muted">
        {isComplete
          ? 'Your profile is 100% complete! Campus organisations can discover your verified skills.'
          : `${missingItems.length} suggestion${missingItems.length > 1 ? 's' : ''} to reach 100% completeness.`}
      </p>

      {/* Expandable missing items explanation */}
      {!isComplete && isExpanded && (
        <div className="mt-4 rounded-md border border-amber/35 bg-amber/10 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400E] dark:text-[#FCD34D]">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Complete these items to strengthen your task matches:</span>
          </div>
          <ul className="mt-2.5 space-y-2 text-xs text-[#78350F]">
            {missingItems.map((item) => (
              <li key={item.id} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-surface-heading">{item.label}: </span>
                  <span className="text-[#4B5563] dark:text-surface-muted">{item.tip}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default CompletenessBar;
