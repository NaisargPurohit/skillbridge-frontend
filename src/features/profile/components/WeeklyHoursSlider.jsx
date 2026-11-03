import React, { useId } from 'react';
import { Clock } from 'lucide-react';

/**
 * WeeklyHoursSlider provides an accessible slider for weekly available hours (1 to 40).
 *
 * @param {Object} props
 * @param {number} props.value - Current hours per week.
 * @param {Function} props.onChange - Callback with new number value.
 * @param {string} [props.error]
 */
export function WeeklyHoursSlider({ value = 8, onChange, error }) {
  const id = useId();
  const numValue = Number(value) || 0;

  const getHoursDescription = (hrs) => {
    if (hrs === 0) return 'Not currently available for new tasks';
    if (hrs <= 5) return 'Light micro-tasks (~1-2 tasks per week)';
    if (hrs <= 15) return 'Moderate contributor (~2-4 tasks per week)';
    if (hrs <= 25) return 'Active student worker (~4-6 tasks per week)';
    return 'High commitment availability';
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label
          htmlFor={`${id}-slider`}
          className="flex items-center gap-1.5 text-sm font-semibold text-ink dark:text-sand"
        >
          <Clock className="h-4 w-4 text-teal dark:text-teal-soft" aria-hidden="true" />
          <span>Weekly Availability</span>
        </label>
        <span className="text-sm font-bold tabular-nums text-teal dark:text-teal-soft">
          {numValue} {numValue === 1 ? 'hour' : 'hours'} / week
        </span>
      </div>

      <div className="rounded-md border border-surface-border bg-white p-4 shadow-soft dark:border-teal-soft/20 dark:bg-[#132B29]">
        <input
          id={`${id}-slider`}
          type="range"
          min="1"
          max="40"
          step="1"
          value={numValue || 1}
          onChange={(e) => onChange?.(Number(e.target.value))}
          aria-valuemin={1}
          aria-valuemax={40}
          aria-valuenow={numValue}
          aria-valuetext={`${numValue} hours per week. ${getHoursDescription(numValue)}`}
          className="h-2 w-full cursor-pointer appearance-none rounded-chip bg-teal/20 accent-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        />

        <div className="mt-2 flex justify-between text-[11px] font-semibold tabular-nums text-surface-muted dark:text-sand/60">
          <span>1 hr</span>
          <span>10 hrs</span>
          <span>20 hrs</span>
          <span>30 hrs</span>
          <span>40 hrs</span>
        </div>

        <p className="mt-2 text-xs text-surface-muted dark:text-sand/70">
          {getHoursDescription(numValue)}
        </p>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default WeeklyHoursSlider;

