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
      className={`rounded-card border border-teal/20 bg-white p-5 shadow-soft transition-all duration-micro dark:border-teal-soft/20 dark:bg-[#132B29] ${className}`.trim()}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          {isComplete ? (
            <CheckCircle2 className="h-5 w-5 text-leaf" aria-hidden="true" />
          ) : (
            <Sparkles className="h-5 w-5 text-amber" aria-hidden="true" />
          )}
          <h2 className="font-display text-base font-bold text-ink dark:text-sand">
            Profile Completeness
          </h2>
          <span className="rounded-chip bg-teal/10 px-2.5 py-0.5 text-xs font-bold tabular-nums text-teal dark:bg-teal-soft/10 dark:text-teal-soft">
            {percentage}%
          </span>
        </div>

        {!isComplete && (
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="flex items-center gap-1 self-start text-xs font-semibold text-teal hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:self-auto dark:text-teal-soft"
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
          className="h-2.5 w-full overflow-hidden rounded-full bg-sand dark:bg-[#0B1F1D]"
        >
          <div
            className={`h-full rounded-full transition-all duration-base ${
              isComplete ? 'bg-leaf' : 'bg-teal dark:bg-teal-soft'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Status message */}
      <p className="mt-2 text-xs text-surface-muted dark:text-sand/70">
        {isComplete
          ? 'Your profile is 100% complete! Campus organisations can discover your verified skills.'
          : `${missingItems.length} suggestion${missingItems.length > 1 ? 's' : ''} to reach 100% completeness.`}
      </p>

      {/* Expandable missing items explanation */}
      {!isComplete && isExpanded && (
        <div className="mt-4 rounded-md border border-amber/30 bg-amber/5 p-3.5 dark:border-amber/40 dark:bg-amber/10">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#B45309] dark:text-amber">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <span>Complete these items to strengthen your task matches:</span>
          </div>
          <ul className="mt-2.5 space-y-2 text-xs text-ink/80 dark:text-sand/90">
            {missingItems.map((item) => (
              <li key={item.id} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" aria-hidden="true" />
                <div>
                  <span className="font-semibold text-ink dark:text-sand">{item.label}: </span>
                  <span className="text-surface-muted dark:text-sand/70">{item.tip}</span>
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

