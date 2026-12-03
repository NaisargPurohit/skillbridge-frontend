import React, { useId } from 'react';
import { Flame, Check, Sparkles } from 'lucide-react';

/**
 * StreakCalendar renders a reusable activity streak heatmap.
 * Designed for use on the Landing Scene S5 (Work) and the Student Dashboard (F20).
 *
 * WCAG 2.2 AA compliant:
 * - Hidden list of active dates for screen readers.
 * - Active days indicated by both color AND an icon/pattern (never color alone).
 * - Fully labeled day cells with accessible status attributes.
 * - High-contrast text (> 4.5:1) across all labels.
 *
 * @param {Object} props
 * @param {number} [props.days=14] - Total number of days in the window (default 14).
 * @param {number} [props.activeCount=14] - Number of completed active days.
 * @param {number} [props.streakCount=7] - Current streak length in days.
 * @param {string} [props.streakLabel='Day 7'] - Text displayed beside flame icon.
 * @param {Array<{ label: string, date?: string, active?: boolean }>} [props.customDays] - Optional explicit day data.
 * @param {boolean} [props.reduced=false] - Whether reduced motion / static state is active.
 * @param {string} [props.className=''] - Additional CSS classes.
 * @param {string} [props.ariaLabel='Activity streak calendar'] - Accessible label.
 */
export function StreakCalendar({
  days = 14,
  activeCount,
  streakCount = 14,
  streakLabel = 'Day 14',
  nextMilestone,
  customDays,
  reduced = false,
  variant = 'dark',
  showWeekdays = false,
  className = '',
  ariaLabel = 'Activity streak calendar',
}) {
  const generatedId = useId();
  const calendarId = `streak-cal-${generatedId.replace(/:/g, '')}`;
  const isLight = variant === 'light';

  // In reduced-motion / static layout, default active count to all days (14)
  const defaultActive = reduced ? days : 14;
  const effectiveActiveCount = activeCount !== undefined ? activeCount : defaultActive;

  // Build day array
  const dayItems = customDays || Array.from({ length: days }, (_, i) => {
    const dayNumber = i + 1;
    const isActive = i < effectiveActiveCount;
    return {
      id: `${calendarId}-day-${dayNumber}`,
      dayIndex: i,
      dayNumber,
      label: `Day ${dayNumber}`,
      active: isActive,
    };
  });

  const totalActiveDays = dayItems.filter((d) => d.active).length;
  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div
      id={calendarId}
      data-testid="streak-calendar"
      aria-label={ariaLabel}
      className={`streak-calendar w-full ${className}`.trim()}
    >
      {/* Header: Flame Icon + Streak Count ('Day 7') + Active Days Summary */}
      <div className="streak-header mb-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2.5">
          <div className="streak-flame-wrapper flex items-center justify-center rounded-full bg-amber/15 p-1.5 ring-1 ring-amber/30">
            <Flame
              data-testid="streak-flame-icon"
              className="streak-flame-icon h-5 w-5 text-amber drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]"
              aria-hidden="true"
            />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span
              data-testid="streak-count"
              className={`streak-count font-display text-xl font-bold tracking-tight ${
                isLight ? 'text-[#92400E] dark:text-[#FCD34D]' : 'text-amber'
              }`}
            >
              {streakLabel}
            </span>
            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                isLight ? 'text-[#4B5563] dark:text-surface-muted' : 'text-sand/85'
              }`}
            >
              Active Streak
            </span>
            {nextMilestone && (
              <span
                data-testid="streak-next-milestone"
                className="ml-2 inline-flex items-center gap-1 rounded-chip border border-teal/30 bg-teal/10 px-2 py-0.5 text-[11px] font-semibold text-brand-text"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Next: Day {nextMilestone}
              </span>
            )}
          </div>
        </div>

        <div
          className={`flex items-center gap-1.5 rounded-chip border px-2.5 py-0.5 text-xs font-semibold shadow-soft ${
            isLight
              ? 'border-surface-border bg-brand-soft text-[#0B5C55] dark:text-teal-soft'
              : 'border-teal-soft/30 bg-brand-soft text-teal-soft'
          }`}
        >
          <Sparkles className={`h-3 w-3 ${isLight ? 'text-brand-text' : 'text-teal-soft'}`} aria-hidden="true" />
          <span className="streak-summary-chip font-display tabular-nums">
            {totalActiveDays} Active Days
          </span>
        </div>
      </div>

      {/* Optional Weekday Headers for full month view */}
      {showWeekdays && (
        <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-[#4B5563] dark:text-surface-muted sm:gap-2">
          {weekdays.map((wd) => (
            <span key={wd} className="uppercase tracking-wider">
              {wd}
            </span>
          ))}
        </div>
      )}

      {/* Heatmap Grid: 7 columns */}
      <div
        aria-label="Activity heatmap grid"
        className="streak-grid grid grid-cols-7 gap-1.5 sm:gap-2"
      >
        {dayItems.map((day, idx) => {
          const isActive = Boolean(day.active);
          const cellClasses = isLight
            ? isActive
              ? 'border-teal bg-brand-soft text-surface-heading shadow-sm'
              : 'border-surface-border bg-surface-mutedBg text-[#4B5563] dark:text-surface-muted'
            : isActive
            ? 'border-teal bg-teal/20 text-sand shadow-[0_0_10px_rgba(15,118,110,0.3)]'
            : 'border-white/15 bg-white/10 text-sand/80';

          const textClasses = isLight
            ? isActive
              ? 'text-surface-heading font-bold'
              : 'text-[#4B5563] dark:text-surface-muted'
            : 'text-sand/90';

          return (
            <div
              key={day.id || day.date || `${calendarId}-day-${idx}`}
              data-testid="streak-day-cell"
              data-day-index={day.dayIndex}
              data-active={isActive ? 'true' : 'false'}
              aria-label={`${day.label}: ${isActive ? 'Active (task completed)' : 'No activity recorded'}`}
              className={`streak-day-cell relative flex flex-col items-center justify-center rounded-lg border p-1.5 transition-colors duration-micro min-h-[48px] sm:min-h-[52px] ${cellClasses}`}
            >
              {/* Day label / number */}
              <span className={`text-[11px] font-medium tabular-nums ${textClasses}`}>
                {day.dayNumber}
              </span>

              {/* Active Indicator: Distinct Checkmark Icon (Color is not the only signal) */}
              <div
                className={`streak-day-active mt-1 flex h-4 w-4 items-center justify-center rounded-full transition-all duration-micro ${
                  isActive
                    ? isLight
                      ? 'scale-100 bg-teal text-white opacity-100 shadow-sm'
                      : 'scale-100 bg-teal text-sand opacity-100 shadow-sm'
                    : isLight
                    ? 'scale-50 bg-teal/10 opacity-0'
                    : 'scale-50 bg-white/10 opacity-0'
                }`}
              >
                <Check
                  className={`streak-day-icon h-2.5 w-2.5 stroke-[3] ${
                    isLight ? 'text-white' : 'text-sand'
                  }`}
                  aria-hidden="true"
                />
              </div>

              {/* Visual radial micro-pattern overlay when active */}
              <div
                className={`streak-day-pattern pointer-events-none absolute inset-0 rounded-lg bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] ${
                  isLight ? 'from-teal/15' : 'from-teal/25'
                } via-transparent to-transparent transition-opacity ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden="true"
              />
            </div>
          );
        })}
      </div>

      {/* Screen reader text alternative: hidden list of active dates */}
      <div className="sr-only">
        <p id={`${calendarId}-summary`}>
          {totalActiveDays} active days recorded in the window. Current streak count is {streakCount} days.
        </p>
        <ul aria-labelledby={`${calendarId}-summary`} data-testid="streak-active-dates-list">
          {dayItems.map((day, idx) => (
            <li key={day.id || day.date || `${calendarId}-sr-${idx}`}>
              {day.label}: {day.active ? 'Active (task completed, streak maintained)' : 'No activity'}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default StreakCalendar;
