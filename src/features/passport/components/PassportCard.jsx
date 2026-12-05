import React from 'react';
import {
  Award,
  ShieldCheck,
  Leaf,
  Star,
  Flame,
  CheckCircle2,
  Download,
  Info,
  Clock,
  Check,
  Building2,
  Sparkles,
} from 'lucide-react';

/**
 * Default verified tasks featured on Pragati's Impact Passport.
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
    description: 'Completed first micro-work',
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
 *
 * @param {Object} props
 * @param {string} [props.name='Pragati Patel'] - Student holder name.
 * @param {string} [props.passportId='pass_pragati_01'] - Passport unique reference ID.
 * @param {string} [props.university='State University'] - Institution name.
 * @param {string} [props.avatarUrl] - Optional avatar photo URL.
 * @param {string} [props.joinedDate] - Human-formatted membership date (e.g. 'Sep 2026').
 * @param {Array} [props.tasks=DEFAULT_PASSPORT_TASKS] - List of completed verified tasks.
 * @param {Object} [props.totals={ tasks: 3, hours: 14, greenTasks: 2 }] - Summary statistics.
 * @param {Array} [props.badges=DEFAULT_PASSPORT_BADGES] - Earned skill and milestone badges.
 * @param {Array} [props.topSkills] - Optional array of top verified skills with endorsements.
 * @param {Array} [props.sdgBadges] - Optional array of UN SDG contributions with counts.
 * @param {Array} [props.organisationStamps] - Optional verified organisation stamps.
 * @param {string} [props.disclaimer='Hours are estimates from task cards.'] - Non-measured disclaimer.
 * @param {boolean} [props.showDownload=true] - Render visual 'Download PDF' action button.
 * @param {Function} [props.onDownload] - Handler for PDF download action.
 * @param {boolean} [props.compact=false] - Tightened layout for landing scene viewport constraints.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function PassportCard({
  name = 'Pragati Patel',
  passportId = 'pass_pragati_01',
  university = 'State University',
  avatarUrl,
  joinedDate,
  tasks = DEFAULT_PASSPORT_TASKS,
  totals = { tasks: 3, hours: 14, greenTasks: 2 },
  badges = DEFAULT_PASSPORT_BADGES,
  topSkills = [],
  sdgBadges = [],
  organisationStamps = [],
  disclaimer = 'Hours are estimates from task cards.',
  showDownload = true,
  onDownload,
  compact = false,
  className = '',
  holderHeadingLevel,
  sectionHeadingLevel,
}) {
  const HolderHeading = holderHeadingLevel || (compact ? 'h3' : 'h2');
  const SectionHeading = sectionHeadingLevel || (compact ? 'h4' : 'h3');
  return (
    <div
      data-testid="passport-card"
      className={`passport-card relative w-full overflow-hidden rounded-card border border-sand/20 bg-[#0B1F1D] text-sand shadow-2xl backdrop-blur-md ${
        compact ? 'p-3.5 sm:p-5' : 'p-5 sm:p-7'
      } ${className}`.trim()}
      style={{ backgroundColor: '#0B1F1D' }}
    >
      {/* Subtle decorative background watermark */}
      <div className="absolute -right-8 -bottom-8 pointer-events-none opacity-5" aria-hidden="true">
        <Award className="h-64 w-64 text-teal-soft" />
      </div>

      {/* 1. Header: Student identity & verification badge */}
      <div
        className={`border-b border-sand/15 flex flex-wrap items-center justify-between gap-2.5 ${
          compact ? 'pb-3' : 'pb-5'
        }`}
      >
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div
            className={`flex shrink-0 items-center justify-center overflow-hidden rounded-chip bg-teal text-sand shadow-soft ${
              compact ? 'h-9 w-9 sm:h-10 sm:w-10' : 'h-11 w-11 sm:h-12 sm:w-12'
            }`}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={name}
                className="h-full w-full object-cover"
              />
            ) : (
              <Award className={compact ? 'h-5 w-5 text-sand' : 'h-6 w-6 text-sand'} aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-teal-soft">
                Verified Record
              </span>
              <span className="inline-flex items-center rounded-full bg-teal-soft/15 px-1.5 py-0.25 text-[9px] font-semibold text-teal-soft border border-teal-soft/20">
                Official
              </span>
            </div>
            <HolderHeading
              data-testid="passport-holder-name"
              className={`font-display font-bold text-sand truncate ${
                compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
              }`}
            >
              {name}
            </HolderHeading>
            <p className="text-[10px] sm:text-xs text-sand/70 truncate">
              {university} · <span className="font-mono text-teal-soft/90">{passportId}</span>
              {joinedDate && <span className="text-sand/50"> · Member since {joinedDate}</span>}
            </p>
          </div>
        </div>

        <div className="flex items-center shrink-0">
          <span className="inline-flex items-center gap-1 rounded-chip border border-leaf/40 bg-leaf/20 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-bold text-emerald-300 shadow-soft">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Verified</span>
          </span>
        </div>
      </div>

      {/* 2. Totals Bar: 3 Summary Counters (Tasks, Estimated Hours, Green Tasks) */}
      <div
        data-testid="passport-totals"
        className={`grid grid-cols-3 gap-1.5 sm:gap-3 rounded-lg border border-sand/10 bg-sand/5 text-center ${
          compact ? 'mt-2.5 p-2 sm:p-2.5' : 'mt-4 p-3.5'
        }`}
      >
        {/* Completed Tasks */}
        <div className="flex flex-col items-center justify-center border-r border-sand/10 pr-1 sm:pr-2">
          <span
            data-testid="passport-total-tasks"
            className={`passport-total-tasks font-display font-extrabold text-sand tabular-nums ${
              compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            {totals.tasks}
          </span>
          <span className="text-[9px] sm:text-[11px] font-medium text-sand/80 text-center leading-tight break-words">
            Completed Tasks
          </span>
        </div>

        {/* Estimated Hours (plain, non-measured wording) */}
        <div className="flex flex-col items-center justify-center border-r border-sand/10 px-1 sm:px-2">
          <div className="flex items-baseline justify-center">
            <span
              data-testid="passport-total-hours"
              className={`passport-total-hours font-display font-extrabold text-teal-soft tabular-nums ${
                compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {totals.hours}
            </span>
            <span className="font-display text-xs sm:text-sm font-bold text-teal-soft ml-0.5">
              h
            </span>
          </div>
          <span className="text-[9px] sm:text-[11px] font-medium text-sand/80 text-center leading-tight break-words">
            Estimated Hours
          </span>
        </div>

        {/* Green Tasks */}
        <div className="flex flex-col items-center justify-center pl-1 sm:pl-2">
          <div className="flex items-center justify-center gap-1">
            <Leaf className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
            <span
              data-testid="passport-total-green"
              className={`passport-total-green font-display font-extrabold text-emerald-300 tabular-nums ${
                compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {totals.greenTasks}
            </span>
          </div>
          <span className="text-[9px] sm:text-[11px] font-medium text-sand/80 text-center leading-tight break-words">
            Green Tasks
          </span>
        </div>
      </div>

      {/* 3. Completed Tasks List */}
      <div className={compact ? 'mt-2.5' : 'mt-5'}>
        <div className="flex items-center justify-between mb-1.5">
          <SectionHeading className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-sand/70">
            Completed Tasks ({tasks.length})
          </SectionHeading>
          <span className="text-[10px] text-teal-soft/80 hidden sm:inline">Verified by Campus Orgs</span>
        </div>

        <div data-testid="passport-tasks-list" className="space-y-1.5 sm:space-y-2">
          {tasks.map((task) => (
            <div
              key={task.id}
              data-testid={`passport-task-item-${task.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 rounded-md border border-sand/15 bg-sand/[0.04] px-2.5 py-2 sm:px-3 sm:py-2 transition-colors hover:border-sand/30"
            >
              {/* Left: Task title, Green indicator, and Organisation */}
              <div className="min-w-0 flex items-center gap-1.5 flex-wrap">
                <span className="font-display text-xs sm:text-sm font-semibold text-sand">
                  {task.title}
                </span>
                {task.isGreen && (
                  <span
                    className="inline-flex items-center gap-0.5 shrink-0 rounded-full bg-leaf/20 border border-leaf/30 px-1.5 py-0.25 text-[9px] font-semibold text-emerald-300"
                    title="Green Task"
                  >
                    <Leaf className="h-2 w-2" aria-hidden="true" />
                    <span className="hidden sm:inline">Green</span>
                  </span>
                )}
                <span className="text-sand/40 mr-1" aria-hidden="true">·</span>
                <span className="text-[10px] sm:text-[11px] text-sand/65">
                  {task.organisation}
                </span>
              </div>

              {/* Right: SDG Chip and Hours badge */}
              <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-auto">
                <span className="inline-flex items-center rounded-chip border border-amber/30 bg-amber/15 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-semibold text-amber shadow-soft">
                  {task.sdg}
                </span>
                <span className="inline-flex items-center gap-0.5 rounded-chip border border-teal-soft/20 bg-teal-soft/15 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-semibold text-teal-soft">
                  <Clock className="h-2.5 w-2.5 text-teal-soft" aria-hidden="true" />
                  <span>{task.estimatedHours}h est.</span>
                </span>
                <Check className="h-3 w-3 text-emerald-400 shrink-0 hidden sm:block" aria-label="Verified" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Top Skills with Endorsement Counts (Prompt F24) */}
      {topSkills.length > 0 && (
        <div className={`border-t border-sand/15 ${compact ? 'mt-2.5 pt-2' : 'mt-5 pt-4'}`}>
          <div className="flex items-center justify-between mb-2">
            <SectionHeading className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-sand/70">
              Verified Skills &amp; Endorsements
            </SectionHeading>
            <span className="text-[10px] text-teal-soft/80 flex items-center gap-1">
              <Sparkles className="h-2.5 w-2.5 text-teal-soft" aria-hidden="true" />
              Peer &amp; Coordinator Endorsed
            </span>
          </div>

          <div
            data-testid="passport-skills-rack"
            className="flex flex-wrap items-center gap-2"
          >
            {topSkills.map((skill) => (
              <div
                key={skill.name}
                data-testid={`passport-skill-${String(skill?.name || 'skill').toLowerCase().replace(/\s+/g, '-')}`}
                className="inline-flex items-center gap-2 rounded-chip border border-sand/20 bg-sand/10 px-3 py-1 text-xs text-sand"
              >
                <span className="font-semibold">{skill.name}</span>
                {skill.level && (
                  <span className="rounded bg-teal/40 px-1.5 py-0.25 text-[10px] font-mono text-teal-soft">
                    {skill.level}
                  </span>
                )}
                {skill.endorsements !== undefined && (
                  <span
                    className="inline-flex items-center gap-0.5 rounded-full bg-amber/20 px-1.5 py-0.25 text-[10px] font-bold text-amber"
                    title={`${skill.endorsements} verified endorsements`}
                  >
                    <Star className="h-2.5 w-2.5 fill-amber text-amber" aria-hidden="true" />
                    <span>{skill.endorsements}</span>
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. UN SDG Badges with Counts (Prompt F24) */}
      {sdgBadges.length > 0 && (
        <div className={`border-t border-sand/15 ${compact ? 'mt-2.5 pt-2' : 'mt-5 pt-4'}`}>
          <SectionHeading className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-sand/70 mb-2">
            UN SDG Impact Contributions
          </SectionHeading>

          <div
            data-testid="passport-sdg-rack"
            className="flex flex-wrap items-center gap-2"
          >
            {sdgBadges.map((badge) => (
              <div
                key={badge.sdg}
                data-testid={`passport-sdg-${badge.sdg}`}
                className="inline-flex items-center gap-1.5 rounded-chip border border-amber/30 bg-amber/10 px-2.5 py-1 text-xs text-amber"
              >
                <span className="font-bold">SDG {badge.sdg}</span>
                <span className="text-[10px] text-sand/70 hidden sm:inline">
                  {badge.label.replace(/^SDG\s*\d+:\s*/i, '')}
                </span>
                <span className="rounded-full bg-amber/25 px-1.5 py-0.25 text-[10px] font-extrabold text-[#FDE68A]">
                  ×{badge.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Verified Organisation Stamps (Prompt F24) */}
      {organisationStamps.length > 0 && (
        <div className={`border-t border-sand/15 ${compact ? 'mt-2.5 pt-2' : 'mt-5 pt-4'}`}>
          <SectionHeading className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-sand/70 mb-2">
            Endorsing Campus Organisations ({organisationStamps.length})
          </SectionHeading>

          <div
            data-testid="passport-stamps-rack"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2"
          >
            {organisationStamps.map((stamp) => (
              <div
                key={stamp.id || stamp.name}
                data-testid={`passport-stamp-${stamp.id || String(stamp?.name || 'stamp').toLowerCase().replace(/\s+/g, '-')}`}
                className="flex items-center gap-2 rounded-md border border-sand/15 bg-sand/[0.04] p-2 text-xs text-sand"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-teal/20 text-teal-soft">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold truncate">{stamp.name}</p>
                  <p className="text-[10px] text-emerald-400 flex items-center gap-0.5">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    <span>Verified Partner</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. Badges Rack (First task, Five-star, Green task, 7-day streak) with shine sweep */}
      <div className={`border-t border-sand/15 ${compact ? 'mt-2.5 pt-2' : 'mt-5 pt-4'}`}>
        <SectionHeading className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-sand/70 mb-1.5">
          Earned Badges ({badges.length})
        </SectionHeading>

        <div
          data-testid="passport-badges-rack"
          className="passport-badges-rack relative overflow-hidden rounded-lg border border-sand/15 bg-sand/[0.03] p-1.5 sm:p-2.5"
        >
          {/* Shine sweep overlay layer (translated via GSAP in timeline) */}
          <div
            data-testid="badge-shine-sweep"
            className="badge-shine-sweep absolute inset-y-0 left-0 w-1/2 pointer-events-none bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
            style={{ transform: 'translateX(-150%)' }}
            aria-hidden="true"
          />

          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {badges.map((badge) => {
              const IconComp = typeof badge.icon === 'function' ? badge.icon : CheckCircle2;
              return (
                <div
                  key={badge.id}
                  data-testid={`passport-badge-${badge.id}`}
                  className="passport-badge relative flex flex-col items-center justify-center rounded-md border border-sand/15 bg-sand/[0.05] p-1 sm:p-1.5 text-center transition-transform"
                >
                  <div className="mb-0.5 flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-sand/10 border border-sand/20">
                    <IconComp
                      className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${
                        badge.variant === 'leaf'
                          ? 'text-emerald-400'
                          : badge.variant === 'flame'
                          ? 'text-orange-400'
                          : 'text-amber'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-[9px] sm:text-xs font-bold text-sand text-center leading-tight break-words w-full">
                    {badge.label}
                  </span>
                  {!compact && badge.description && (
                    <span className="text-[9px] text-sand/65 line-clamp-1">{badge.description}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 8. Footer: Disclaimer and Visual 'Download PDF' Action Button */}
      <div
        className={`border-t border-sand/15 flex items-center justify-between gap-2 flex-wrap ${
          compact ? 'mt-2.5 pt-2' : 'mt-4 pt-3'
        }`}
      >
        {/* Mandatory Disclaimer (always visible at all scroll positions) */}
        <div
          data-testid="passport-disclaimer"
          className="passport-disclaimer flex items-center gap-1.5 text-[10px] sm:text-xs text-sand/75"
        >
          <Info className="h-3 w-3 text-teal-soft shrink-0" aria-hidden="true" />
          <span>{disclaimer}</span>
        </div>

        {/* Download PDF button (calls onDownload if provided) */}
        {showDownload && (
          <div className="shrink-0 no-print">
            <button
              type="button"
              data-testid="passport-download-btn"
              aria-label="Download PDF - verified Impact Passport"
              className="passport-download-btn inline-flex items-center gap-1.5 rounded-chip border border-teal-soft/40 bg-teal px-3 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-bold text-sand shadow-soft hover:bg-teal/90 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-soft cursor-pointer"
              onClick={(e) => {
                if (onDownload) {
                  onDownload(e);
                } else {
                  e.preventDefault();
                }
              }}
            >
              <Download className="h-3 w-3 text-sand" aria-hidden="true" />
              <span>Download PDF</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default PassportCard;
