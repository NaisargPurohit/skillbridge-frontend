import React from 'react';
import { Award, ShieldCheck, Leaf, Star, Flame, CheckCircle2, Download, Info, Clock, Check } from 'lucide-react';

/**
 * Default verified tasks featured on Asha's Impact Passport.
 */
export const DEFAULT_PASSPORT_TASKS = [
  {
    id: 'task-1',
    title: 'Redesign the eco-club poster',
    organisation: 'Campus Eco-Club',
    sdg: 'SDG 12',
    sdgName: 'Responsible Consumption',
    estimatedHours: 6,
    isGreen: true,
    completedDate: 'Oct 2026',
  },
  {
    id: 'task-2',
    title: 'Audit campus food waste data',
    organisation: 'Campus Sustainability Office',
    sdg: 'SDG 13',
    sdgName: 'Climate Action',
    estimatedHours: 5,
    isGreen: true,
    completedDate: 'Oct 2026',
  },
  {
    id: 'task-3',
    title: 'Student wellbeing circle flyer',
    organisation: 'Student Wellbeing Center',
    sdg: 'SDG 3',
    sdgName: 'Good Health & Well-being',
    estimatedHours: 3,
    isGreen: false,
    completedDate: 'Oct 2026',
  },
];

/**
 * Default badge achievements for the passport.
 */
export const DEFAULT_PASSPORT_BADGES = [
  {
    id: 'first-task',
    label: 'First task',
    description: 'Completed first campus micro-work',
    icon: CheckCircle2,
    variant: 'amber',
  },
  {
    id: 'five-star',
    label: 'Five-star',
    description: 'Received 5.0 top rating',
    icon: Star,
    variant: 'amber',
  },
  {
    id: 'green-task',
    label: 'Green task',
    description: 'Verified environmental action',
    icon: Leaf,
    variant: 'leaf',
  },
  {
    id: 'streak',
    label: '7-day streak',
    description: 'Active 7 consecutive days',
    icon: Flame,
    variant: 'flame',
  },
];

/**
 * Reusable PassportCard component representing a verified student Impact Passport.
 * Reusable on the landing story (Scene S7) and the dedicated passport route (/passport/:id).
 *
 * @param {Object} props
 * @param {string} [props.name='Asha Patel'] - Student holder name.
 * @param {string} [props.passportId='pass_asha_01'] - Passport unique reference ID.
 * @param {string} [props.university='State University'] - Institution name.
 * @param {Array} [props.tasks=DEFAULT_PASSPORT_TASKS] - List of 3 completed verified tasks.
 * @param {Object} [props.totals={ tasks: 3, hours: 14, greenTasks: 2 }] - Summary statistics.
 * @param {Array} [props.badges=DEFAULT_PASSPORT_BADGES] - Earned skill and milestone badges.
 * @param {string} [props.disclaimer='Hours are estimates from task cards.'] - Non-measured disclaimer.
 * @param {boolean} [props.showDownload=true] - Render visual 'Download PDF' action button.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function PassportCard({
  name = 'Asha Patel',
  passportId = 'pass_asha_01',
  university = 'State University',
  tasks = DEFAULT_PASSPORT_TASKS,
  totals = { tasks: 3, hours: 14, greenTasks: 2 },
  badges = DEFAULT_PASSPORT_BADGES,
  disclaimer = 'Hours are estimates from task cards.',
  showDownload = true,
  className = '',
}) {
  return (
    <div
      data-testid="passport-card"
      className={`passport-card relative w-full overflow-hidden rounded-card border border-sand/20 bg-ink/90 p-5 sm:p-7 text-sand shadow-2xl backdrop-blur-md ${className}`.trim()}
    >
      {/* Subtle decorative background watermark */}
      <div className="absolute -right-8 -bottom-8 pointer-events-none opacity-5" aria-hidden="true">
        <Award className="h-64 w-64 text-teal-soft" />
      </div>

      {/* 1. Header: Student identity & verification badge */}
      <div className="border-b border-sand/15 pb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-chip bg-teal text-sand shadow-soft">
            <Award className="h-6 w-6 text-sand" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-soft">
                Verified Impact Passport
              </span>
              <span className="inline-flex items-center rounded-full bg-teal-soft/10 px-2 py-0.5 text-[10px] font-semibold text-teal-soft border border-teal-soft/20">
                Official
              </span>
            </div>
            <h3
              data-testid="passport-holder-name"
              className="font-display text-xl sm:text-2xl font-bold text-sand"
            >
              {name}
            </h3>
            <p className="text-xs text-sand/70">
              {university} · <span className="font-mono text-teal-soft/90">{passportId}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="inline-flex items-center gap-1.5 rounded-chip border border-leaf/40 bg-leaf/20 px-3 py-1 text-xs font-bold text-emerald-300 shadow-soft">
            <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Organisation Verified</span>
          </span>
        </div>
      </div>

      {/* 2. Totals Bar: 3 Summary Counters (Tasks, Estimated Hours, Green Tasks) */}
      <div
        data-testid="passport-totals"
        className="mt-5 grid grid-cols-3 gap-2 sm:gap-4 rounded-xl border border-sand/10 bg-sand/5 p-3.5 text-center"
      >
        {/* Completed Tasks */}
        <div className="flex flex-col items-center justify-center border-r border-sand/10 pr-2">
          <div className="flex items-baseline gap-1">
            <span
              data-testid="passport-total-tasks"
              className="passport-total-tasks font-display text-2xl sm:text-3xl font-extrabold text-sand tabular-nums"
            >
              {totals.tasks}
            </span>
          </div>
          <span className="mt-0.5 text-[11px] sm:text-xs font-medium text-sand/80">
            Completed Tasks
          </span>
        </div>

        {/* Estimated Hours (plain, non-measured wording) */}
        <div className="flex flex-col items-center justify-center border-r border-sand/10 px-2">
          <div className="flex items-baseline">
            <span
              data-testid="passport-total-hours"
              className="passport-total-hours font-display text-2xl sm:text-3xl font-extrabold text-teal-soft tabular-nums"
            >
              {totals.hours}
            </span>
            <span className="font-display text-sm sm:text-base font-bold text-teal-soft ml-0.5">
              h
            </span>
          </div>
          <span className="mt-0.5 text-[11px] sm:text-xs font-medium text-sand/80">
            Estimated Hours
          </span>
        </div>

        {/* Green Tasks */}
        <div className="flex flex-col items-center justify-center pl-2">
          <div className="flex items-center gap-1">
            <Leaf className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span
              data-testid="passport-total-green"
              className="passport-total-green font-display text-2xl sm:text-3xl font-extrabold text-emerald-300 tabular-nums"
            >
              {totals.greenTasks}
            </span>
          </div>
          <span className="mt-0.5 text-[11px] sm:text-xs font-medium text-sand/80">
            Green Tasks
          </span>
        </div>
      </div>

      {/* 3. Three Completed Tasks List with organisation and SDG chips */}
      <div className="mt-6">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-sand/70 mb-3">
          Completed &amp; Endorsed Micro-Tasks ({tasks.length})
        </h4>

        <div data-testid="passport-tasks-list" className="space-y-2.5">
          {tasks.map((task) => (
            <div
              key={task.id}
              data-testid={`passport-task-item-${task.id}`}
              className="rounded-lg border border-sand/15 bg-sand/[0.04] p-3 sm:p-3.5 transition-colors hover:border-sand/30"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display text-sm font-bold text-sand truncate">
                      {task.title}
                    </span>
                    {task.isGreen && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-leaf/20 border border-leaf/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        <Leaf className="h-2.5 w-2.5" aria-hidden="true" />
                        <span>Green Task</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-sand/75">
                    Endorsed by <span className="font-medium text-sand/90">{task.organisation}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:shrink-0">
                  {/* SDG Chip */}
                  <span className="inline-flex items-center rounded-chip border border-amber/30 bg-amber/15 px-2 py-0.5 text-[11px] font-semibold text-amber shadow-soft">
                    {task.sdg}
                  </span>

                  {/* Estimated effort badge */}
                  <span className="inline-flex items-center gap-1 rounded-chip border border-teal-soft/20 bg-teal-soft/10 px-2 py-0.5 text-[11px] font-semibold text-teal-soft">
                    <Clock className="h-3 w-3 text-teal-soft" aria-hidden="true" />
                    <span>{task.estimatedHours}h est.</span>
                  </span>

                  {/* Verified check */}
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Verified</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Badges Rack (First task, Five-star, Green task, 7-day streak) with shine sweep */}
      <div className="mt-6 border-t border-sand/15 pt-5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-sand/70 mb-3">
          Earned Badges &amp; Credentials ({badges.length})
        </h4>

        <div
          data-testid="passport-badges-rack"
          className="passport-badges-rack relative overflow-hidden rounded-xl border border-sand/15 bg-sand/[0.03] p-3 sm:p-4"
        >
          {/* Shine sweep overlay layer (translated via GSAP in timeline) */}
          <div
            data-testid="badge-shine-sweep"
            className="badge-shine-sweep absolute inset-y-0 left-0 w-1/2 pointer-events-none bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
            style={{ transform: 'translateX(-150%)' }}
            aria-hidden="true"
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {badges.map((badge) => {
              const IconComp = badge.icon;
              return (
                <div
                  key={badge.id}
                  data-testid={`passport-badge-${badge.id}`}
                  className="passport-badge relative flex flex-col items-center justify-center rounded-lg border border-sand/15 bg-sand/[0.05] p-2.5 text-center transition-transform"
                >
                  <div className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-sand/10 border border-sand/20">
                    <IconComp
                      className={`h-4 w-4 ${
                        badge.variant === 'leaf'
                          ? 'text-emerald-400'
                          : badge.variant === 'flame'
                          ? 'text-orange-400'
                          : 'text-amber'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-xs font-bold text-sand">{badge.label}</span>
                  <span className="text-[10px] text-sand/65 line-clamp-1">{badge.description}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5. Footer: Disclaimer and Visual 'Download PDF' Action Button */}
      <div className="mt-6 border-t border-sand/15 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Mandatory Disclaimer (always visible) */}
        <div
          data-testid="passport-disclaimer"
          className="passport-disclaimer flex items-center gap-1.5 text-xs text-sand/75"
        >
          <Info className="h-3.5 w-3.5 text-teal-soft shrink-0" aria-hidden="true" />
          <span>{disclaimer}</span>
        </div>

        {/* Download PDF button (visual button only for landing demo) */}
        {showDownload && (
          <div className="shrink-0 self-end sm:self-auto">
            <button
              type="button"
              data-testid="passport-download-btn"
              aria-label="Download verified Impact Passport PDF (Demo)"
              className="passport-download-btn inline-flex items-center gap-2 rounded-chip border border-teal-soft/40 bg-teal px-4 py-2 text-xs font-bold text-sand shadow-soft hover:bg-teal/90 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-soft"
              onClick={(e) => {
                e.preventDefault();
              }}
            >
              <Download className="h-3.5 w-3.5 text-sand" aria-hidden="true" />
              <span>Download PDF</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default PassportCard;
