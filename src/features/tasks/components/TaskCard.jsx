import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Calendar,
  CheckCircle2,
  Leaf,
  Sparkles,
  HeartHandshake,
  DollarSign,
  ArrowRight,
} from 'lucide-react';
import { captureFlipState } from '../lib/flipTransition.js';
import { formatDueDate, getEarlyAccessCountdown, formatCompensationLabel } from '../lib/formatters.js';

/**
 * TaskCard Component
 *
 * Renders an accessible discovery card for micro-tasks.
 * Adheres to accessible card pattern (stretched link over semantic article).
 *
 * @param {Object} props
 * @param {Object} props.task - Task data
 * @param {string} [props.className] - Additional styles
 */
export function TaskCard({ task, className = '' }) {
  const cardRef = useRef(null);

  if (!task) return null;

  const isGreen = Boolean(task.isGreenTask || task.isGreen);
  const isPaid = task.compensation === 'Paid';
  const orgName = task.organization || task.requester?.organization || task.requester?.name || 'Verified Organisation';
  const isVerified = task.requester?.isVerified ?? true;
  const compensationText = formatCompensationLabel(task);
  const countdownText = task.earlyAccess ? getEarlyAccessCountdown(task.earlyAccessUntil) : null;
  const formattedDate = formatDueDate(task.dueDate);
  const titleId = `task-title-${task.id}`;

  const handleLinkClick = async () => {
    if (cardRef.current) {
      await captureFlipState(cardRef.current, task.id);
    }
  };

  return (
    <article
      ref={cardRef}
      aria-labelledby={titleId}
      data-testid={`task-card-${task.id}`}
      data-flip-id={`task-${task.id}`}
      className={`group relative flex flex-col justify-between rounded-card border border-surface-border bg-surface-card p-5 sm:p-6 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-teal/40 hover:shadow-card ${className}`}
    >
      {/* Stretched interactive Link covering card */}
      <Link
        to={`/tasks/${task.id}`}
        onClick={handleLinkClick}
        aria-label={`View task: ${task.title}`}
        className="absolute inset-0 z-10 rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
      />

      <div className="relative z-0">
        {/* Top Badges Bar */}
        <div className="mb-3 flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Green Task Badge */}
          {isGreen && (
            <span
              data-testid={`green-badge-${task.id}`}
              className="inline-flex items-center gap-1 rounded-chip border border-leaf/30 bg-leaf/10 px-2.5 py-0.5 text-xs font-semibold text-[#15803d] dark:text-green-400"
            >
              <Leaf className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Green Task</span>
            </span>
          )}

          {/* Early Access Countdown Badge */}
          {task.earlyAccess && (
            <span
              data-testid={`early-access-badge-${task.id}`}
              className="inline-flex items-center gap-1.5 rounded-chip border border-amber/40 bg-amber/20 px-2.5 py-0.5 text-xs font-bold text-amber-900"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber shrink-0" aria-hidden="true" />
              <span>Early Access • {countdownText}</span>
            </span>
          )}

          {/* SDG Chip */}
          {task.sdg && (
            <span
              data-testid={`sdg-chip-${task.id}`}
              className="inline-flex items-center gap-1 rounded-chip border border-amber/30 bg-amber/15 px-2.5 py-0.5 text-xs font-semibold text-amber-900"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-amber shrink-0" aria-hidden="true" />
              <span>SDG {task.sdg.number}: {task.sdg.name}</span>
            </span>
          )}
        </div>

        {/* Title */}
        <h2
          id={titleId}
          className="font-display text-lg font-bold tracking-tight text-surface-heading group-hover:text-teal transition-colors sm:text-xl line-clamp-2"
        >
          {task.title}
        </h2>

        {/* Organisation with Verified Badge */}
        <div className="mt-2 flex items-center gap-1.5 text-xs text-[#4B5563] dark:text-surface-muted">
          <span className="font-medium text-surface-text truncate max-w-[240px]">{orgName}</span>
          {isVerified && (
            <span
              className="inline-flex items-center text-brand-text shrink-0"
              title="Verified Campus Organisation"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Verified Campus Organisation</span>
            </span>
          )}
        </div>

        {/* Description snippet */}
        {task.description && (
          <p className="mt-3 font-body text-xs sm:text-sm text-[#4B5563] dark:text-surface-muted line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {/* Footer Meta Details */}
      <div className="relative z-0 mt-5 border-t border-surface-border pt-4">
        {/* Meta row: Effort, Due date */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563] dark:text-surface-muted mb-2.5">
          <span className="inline-flex items-center gap-1 font-medium text-surface-heading">
            <Clock className="h-3.5 w-3.5 text-brand-text shrink-0" aria-hidden="true" />
            <span>Est. {task.estimatedHours || 3}h effort</span>
          </span>

          <span className="inline-flex items-center gap-1 font-medium text-[#4B5563] dark:text-surface-muted">
            <Calendar className="h-3.5 w-3.5 text-brand-text shrink-0" aria-hidden="true" />
            <span>Due {formattedDate}</span>
          </span>
        </div>

        {/* Compensation Label & View Link */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-teal/5">
          <span
            data-testid={`comp-label-${task.id}`}
            className={`inline-flex items-center gap-1 rounded-chip px-2.5 py-1 text-xs font-semibold ${
              isPaid
                ? 'bg-amber/15 text-amber-900 border border-amber/30'
                : 'bg-surface-page text-[#4B5563] dark:text-surface-muted border border-surface-border'
            }`}
          >
            {isPaid ? (
              <DollarSign className="h-3 w-3 shrink-0 text-amber-700" aria-hidden="true" />
            ) : (
              <HeartHandshake className="h-3.5 w-3.5 shrink-0 text-brand-text" aria-hidden="true" />
            )}
            <span>{compensationText}</span>
          </span>

          <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-text group-hover:translate-x-0.5 transition-transform pointer-events-none">
            <span>View scope</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  );
}

export default TaskCard;
