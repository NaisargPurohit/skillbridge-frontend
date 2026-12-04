import React from 'react';
import { Leaf, Clock, Calendar, HeartHandshake, RotateCcw, CheckCircle2 } from 'lucide-react';

export const DEFAULT_SCOPE_TASK = {
  title: 'Redesign the eco-club poster',
  category: 'Campus Initiative',
  organization: 'Eco-Club & Sustainability Office',
  isGreen: true,
  sdg: {
    number: 12,
    name: 'Responsible Consumption',
    label: 'SDG 12: Responsible Consumption',
  },
  deliverable:
    'Print-ready vector PDF poster (A2) + source Figma file with reusable illustration assets.',
  criteria: [
    {
      id: 'crit-1',
      text: 'High-contrast typography readable from 2 meters away',
    },
    {
      id: 'crit-2',
      text: 'Includes updated Eco-Club QR code linking to semester sign-up',
    },
    {
      id: 'crit-3',
      text: 'Exported in CMYK color space at 300 DPI with 3mm bleed margin',
    },
  ],
  skills: [
    { name: 'Figma', level: 'Level 2' },
    { name: 'Graphic Design', level: 'Level 3' },
    { name: 'Typography', level: 'Level 2' },
  ],
  effort: '6 hours',
  dueDate: 'Nov 14, 2026',
  compensation: 'Volunteer',
  revisionLimit: '2',
};

/**
 * ScopeCardPreview component
 *
 * A reusable preview card representing a verified Task Scope Clarity Card.
 * Adheres to strict semantic guidelines: field labels are real label/value pairs (<dl>, <dt>, <dd>).
 * Spaces are strictly reserved to prevent layout shifts.
 *
 * @param {Object} props
 * @param {Object} [props.task] - Task object with scope fields
 * @param {boolean} [props.reduced] - Static state under reduced motion
 * @param {boolean} [props.showStamp] - Whether to render 'Ready to publish' stamp
 * @param {string} [props.className] - Additional container classes
 */
export function ScopeCardPreview({
  task = DEFAULT_SCOPE_TASK,
  reduced = false,
  showStamp = true,
  className = '',
  headingLevel = 'h3',
  compact = false,
}) {
  const {
    title = DEFAULT_SCOPE_TASK.title,
    sdg = DEFAULT_SCOPE_TASK.sdg,
    deliverable = DEFAULT_SCOPE_TASK.deliverable,
    criteria = DEFAULT_SCOPE_TASK.criteria,
    skills = DEFAULT_SCOPE_TASK.skills,
    effort = DEFAULT_SCOPE_TASK.effort,
    dueDate = DEFAULT_SCOPE_TASK.dueDate,
    compensation = DEFAULT_SCOPE_TASK.compensation,
    revisionLimit = DEFAULT_SCOPE_TASK.revisionLimit,
  } = task;

  return (
    <article
      data-testid="scope-card-preview"
      className={`scope-card relative w-full rounded-card border border-ink/10 bg-surface-card ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7 md:p-8'
      } shadow-card ${className}`}
      style={reduced ? { opacity: 1, transform: 'none' } : undefined}
    >
      {/* Top Header: Chips Bar with reserved right space so stamp never overlaps text */}
      <div
        className={`scope-field-header mb-4 flex flex-wrap items-center justify-between gap-2.5 ${
          showStamp ? 'pr-44 sm:pr-52' : 'pr-0'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          {/* Green Task Leaf Badge */}
          <span
            data-testid="green-task-badge"
            className="scope-badge-green inline-flex items-center gap-1.5 rounded-chip border border-leaf/40 bg-leaf/10 px-2.5 py-1 text-xs font-semibold text-[#166534] dark:text-[#15803d] dark:text-green-400"
          >
            <Leaf className="h-3.5 w-3.5 shrink-0 text-[#166534] dark:text-[#15803d] dark:text-green-400" aria-hidden="true" />
            <span>Green Task</span>
          </span>

          {/* SDG 12 Chip */}
          <span
            data-testid="sdg-chip"
            className="scope-badge-sdg inline-flex items-center gap-1.5 rounded-chip border border-amber/35 bg-amber/15 px-2.5 py-1 text-xs font-semibold text-[#92400E] dark:text-[#FCD34D]"
          >
            <span className="h-2 w-2 rounded-full bg-amber shrink-0" aria-hidden="true" />
            <span>{sdg.label || `SDG ${sdg.number}: ${sdg.name}`}</span>
          </span>
        </div>

        <span className="hidden sm:inline-block text-[11px] font-semibold uppercase tracking-wider text-surface-muted">
          Verified Scope #SC-402
        </span>
      </div>

      {/* Task Title */}
      <div className={`scope-field-title ${compact ? 'mb-4' : 'mb-6'}`}>
        {headingLevel === 'h1' ? (
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
            {title}
          </h1>
        ) : (
          <h3 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
            {title}
          </h3>
        )}
      </div>

      {/* Semantic Description List for Label / Value pairs */}
      <dl
        className={`scope-details-list grid gap-y-4 gap-x-4 ${
          compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4 gap-y-5'
        }`}
      >
        {/* Field 1: Deliverable */}
        <div className="scope-field scope-field-deliverable col-span-2 sm:col-span-4">
          <dt className="scope-label text-[11px] sm:text-xs font-bold uppercase tracking-wider text-surface-muted">
            Deliverable
          </dt>
          <dd className="scope-value scope-value-deliverable mt-1 text-sm sm:text-base font-medium text-surface-heading leading-relaxed">
            {deliverable}
          </dd>
        </div>

        {/* Field 2: Acceptance Criteria with Checkboxes */}
        <div className="scope-field scope-field-criteria col-span-2 sm:col-span-4">
          <dt className="scope-label text-[11px] sm:text-xs font-bold uppercase tracking-wider text-surface-muted">
            Acceptance Criteria
          </dt>
          <dd className="scope-value scope-value-criteria mt-2">
            <ul className="space-y-2.5">
              {criteria.map((crit, idx) => (
                <li
                  key={crit.id || idx}
                  className="scope-criterion-item flex items-start gap-3"
                >
                  <div
                    role="checkbox"
                    aria-checked={reduced ? 'true' : 'false'}
                    tabIndex={0}
                    aria-label={`Criterion ${idx + 1}: ${crit.text}`}
                    data-criterion-index={idx}
                    className={`scope-checkbox mt-0.5 relative flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors ${
                      reduced
                        ? 'border-teal dark:border-teal-soft bg-brand-soft'
                        : 'border-ink/35 dark:border-teal-soft/50 bg-surface-card dark:bg-surface-mutedBg'
                    }`}
                  >
                    <svg
                      viewBox="0 0 20 20"
                      className="h-3.5 w-3.5 stroke-teal fill-none pointer-events-none"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 10.5l4 4 8-9"
                        className="scope-check-path"
                        style={{
                          strokeDasharray: 24,
                          strokeDashoffset: reduced ? 0 : 24,
                        }}
                      />
                    </svg>
                  </div>
                  <span className="scope-criterion-text text-xs sm:text-sm text-surface-heading leading-snug font-normal">
                    {crit.text}
                  </span>
                </li>
              ))}
            </ul>
          </dd>
        </div>

        {/* Field 3: Skills with levels */}
        <div className="scope-field scope-field-skills col-span-2 sm:col-span-4">
          <dt className="scope-label text-[11px] sm:text-xs font-bold uppercase tracking-wider text-surface-muted">
            Skills with Levels
          </dt>
          <dd className="scope-value scope-value-skills mt-2 flex flex-wrap gap-2">
            {skills.map((skill, idx) => (
              <span
                key={idx}
                className="scope-skill-chip inline-flex items-center gap-1.5 rounded-chip border border-teal/30 bg-teal/10 px-3 py-1 text-xs font-semibold text-[#115e59] dark:text-teal-soft"
              >
                <span>{skill.name}</span>
                <span className="rounded-full bg-teal/20 px-1.5 py-0.5 text-[10px] font-bold text-[#115e59] dark:text-teal-soft">
                  {skill.level}
                </span>
              </span>
            ))}
          </dd>
        </div>

        {/* Field 4: Effort */}
        <div className="scope-field scope-meta-item col-span-1 border-t border-sand-dark/25 pt-3">
          <dt className="scope-label text-[11px] sm:text-xs font-bold uppercase tracking-wider text-surface-muted">
            Effort
          </dt>
          <dd className="scope-value scope-value-effort mt-1 flex items-center gap-1.5 text-xs sm:text-sm font-bold text-surface-heading">
            <Clock className="h-4 w-4 text-brand-text shrink-0" aria-hidden="true" />
            <span className="truncate">{effort}</span>
          </dd>
        </div>

        {/* Field 5: Due Date */}
        <div className="scope-field scope-meta-item col-span-1 border-t border-sand-dark/25 pt-3">
          <dt className="scope-label text-[11px] sm:text-xs font-bold uppercase tracking-wider text-surface-muted">
            Due Date
          </dt>
          <dd className="scope-value scope-value-due mt-1 flex items-center gap-1.5 text-xs sm:text-sm font-bold text-surface-heading">
            <Calendar className="h-4 w-4 text-brand-text shrink-0" aria-hidden="true" />
            <span className="truncate">{dueDate}</span>
          </dd>
        </div>

        {/* Field 6: Compensation */}
        <div className="scope-field scope-meta-item col-span-1 border-t border-sand-dark/25 pt-3">
          <dt className="scope-label text-[11px] sm:text-xs font-bold uppercase tracking-wider text-surface-muted">
            Compensation
          </dt>
          <dd className="scope-value scope-value-compensation mt-1 flex items-center gap-1.5 text-xs sm:text-sm font-bold text-surface-heading">
            <HeartHandshake className="h-4 w-4 text-brand-text shrink-0" aria-hidden="true" />
            <span className="truncate">{compensation}</span>
          </dd>
        </div>

        {/* Field 7: Revision Limit */}
        <div className="scope-field scope-meta-item col-span-1 border-t border-sand-dark/25 pt-3">
          <dt className="scope-label text-[11px] sm:text-xs font-bold uppercase tracking-wider text-surface-muted">
            Revision Limit
          </dt>
          <dd className="scope-value scope-value-revisions mt-1 flex items-center gap-1.5 text-xs sm:text-sm font-bold text-surface-heading">
            <RotateCcw className="h-4 w-4 text-brand-text shrink-0" aria-hidden="true" />
            <span className="truncate">{revisionLimit} revisions</span>
          </dd>
        </div>
      </dl>

      {/* 'Ready to publish' stamp positioned at top-right edge so it never covers any field */}
      {showStamp && (
        <div
          data-testid="ready-to-publish-stamp"
          className="scope-stamp pointer-events-none absolute -top-3.5 right-2 sm:-top-5 sm:right-5 z-20 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-teal dark:border-teal-soft bg-surface-card/95 px-3 py-1.5 text-brand-text shadow-card backdrop-blur-sm sm:px-4 sm:py-2"
          style={
            reduced
              ? { opacity: 1, transform: 'rotate(-8deg) scale(1)' }
              : { opacity: 0, transform: 'rotate(-25deg) scale(2.2)' }
          }
        >
          <div className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-brand-text sm:text-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-text stroke-[2.5]" aria-hidden="true" />
            <span>Ready to publish</span>
          </div>
          <span className="text-[9px] font-semibold uppercase tracking-widest text-brand-text/90 sm:text-[10px]">
            Verified Scope Standard
          </span>
        </div>
      )}
    </article>
  );
}

export default ScopeCardPreview;
