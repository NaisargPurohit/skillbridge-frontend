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
  const numValue = Number(value) || 1;
  const min = 1;
  const max = 40;
  const step = 1;

  const pct = Math.max(0, Math.min(100, ((numValue - min) / (max - min)) * 100));

  const getHoursDescription = (hrs) => {
    if (hrs <= 5) return 'Light micro-tasks (~1-2 tasks per week)';
    if (hrs <= 15) return 'Moderate contributor (~2-4 tasks per week)';
    if (hrs <= 25) return 'Active student worker (~4-6 tasks per week)';
    return 'High commitment availability';
  };

  const handleKeyDown = (e) => {
    let nextValue = numValue;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextValue = Math.min(max, numValue + step);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextValue = Math.max(min, numValue - step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextValue = min;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextValue = max;
    } else {
      return;
    }
    onChange?.(nextValue);
  };

  const ticks = [
    { val: 1, label: '1 hr' },
    { val: 10, label: '10 hrs' },
    { val: 20, label: '20 hrs' },
    { val: 30, label: '30 hrs' },
    { val: 40, label: '40 hrs' },
  ];

  // 3:1 contrast track: #6B7280 (gray-500) has contrast 4.9:1 against #FAF7F2 sand and 4.6:1 against white
  const trackBackground = `linear-gradient(to right, #0F766E 0%, #0F766E ${pct}%, #6B7280 ${pct}%, #6B7280 100%)`;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label
          htmlFor={`${id}-slider`}
          className="flex items-center gap-1.5 text-sm font-semibold text-surface-heading"
        >
          <Clock className="h-4 w-4 text-brand-text" aria-hidden="true" />
          <span>Weekly Availability</span>
        </label>
        <span className="text-sm font-bold tabular-nums text-[#0B5C55] dark:text-teal-soft">
          {numValue} {numValue === 1 ? 'hour' : 'hours'} / week
        </span>
      </div>

      <div className="rounded-md border border-surface-border bg-surface-mutedBg p-4 shadow-soft">
        <input
          id={`${id}-slider`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={numValue}
          onChange={(e) => onChange?.(Number(e.target.value))}
          onKeyDown={handleKeyDown}
          aria-label="Weekly Availability"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={numValue}
          aria-valuetext={`${numValue} hours per week. ${getHoursDescription(numValue)}`}
          style={{ background: trackBackground }}
          className="h-2.5 w-full cursor-pointer appearance-none rounded-full accent-teal border border-surface-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        />

        <div className="relative mt-1 h-1.5" aria-hidden="true">
          {ticks.map((t) => {
            const tPct = ((t.val - min) / (max - min)) * 100;
            return (
              <span
                key={t.val}
                style={{
                  left: `${tPct}%`,
                  transform: 'translateX(-50%)',
                }}
                className={`absolute top-0 h-1.5 w-0.5 rounded-full ${
                  tPct <= pct ? 'bg-teal' : 'bg-gray-500'
                }`}
              />
            );
          })}
        </div>

        <div
          className="relative mt-1 h-5 text-[11px] font-semibold tabular-nums text-[#4B5563] dark:text-surface-muted"
          aria-hidden="true"
        >
          {ticks.map((t) => {
            const tPct = ((t.val - min) / (max - min)) * 100;
            return (
              <span
                key={t.val}
                style={{
                  left: `${tPct}%`,
                  transform:
                    tPct === 0
                      ? 'translateX(0%)'
                      : tPct === 100
                      ? 'translateX(-100%)'
                      : 'translateX(-50%)',
                }}
                className="absolute"
              >
                {t.label}
              </span>
            );
          })}
        </div>

        <p className="mt-2 text-xs text-[#4B5563] dark:text-surface-muted">
          {getHoursDescription(numValue)}
        </p>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-danger dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export default WeeklyHoursSlider;
