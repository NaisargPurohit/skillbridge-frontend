import React from 'react';

export const SDG_METADATA = [
  { number: 1, name: 'No Poverty' },
  { number: 2, name: 'Zero Hunger' },
  { number: 3, name: 'Good Health & Well-being' },
  { number: 4, name: 'Quality Education' },
  { number: 5, name: 'Gender Equality' },
  { number: 6, name: 'Clean Water & Sanitation' },
  { number: 7, name: 'Affordable & Clean Energy' },
  { number: 8, name: 'Decent Work & Economic Growth' },
  { number: 9, name: 'Industry, Innovation & Infrastructure' },
  { number: 10, name: 'Reduced Inequalities' },
  { number: 11, name: 'Sustainable Cities & Communities' },
  { number: 12, name: 'Responsible Consumption' },
  { number: 13, name: 'Climate Action' },
  { number: 14, name: 'Life Below Water' },
  { number: 15, name: 'Life on Land' },
  { number: 16, name: 'Peace, Justice & Strong Institutions' },
  { number: 17, name: 'Partnerships for the Goals' },
];

/**
 * SdgSelector displays the 17 UN Sustainable Development Goals as selectable chips.
 *
 * @param {Object} props
 * @param {number[]} props.value - Selected SDG numbers (1-17).
 * @param {Function} props.onChange - Callback with updated array of SDG numbers.
 * @param {string} [props.error]
 */
export function SdgSelector({ value = [], onChange, error }) {
  const selectedSet = new Set(value.map(Number));

  const toggleSdg = (num) => {
    const next = new Set(selectedSet);
    if (next.has(num)) {
      next.delete(num);
    } else {
      next.add(num);
    }
    onChange?.(Array.from(next).sort((a, b) => a - b));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-ink dark:text-sand">
            SDG Focus Areas
          </h3>
          <p className="text-xs text-surface-muted dark:text-sand/70">
            Select the UN Sustainable Development Goals you are interested in contributing towards.
          </p>
        </div>
        <span className="text-xs font-semibold tabular-nums text-teal dark:text-teal-soft">
          {selectedSet.size} selected
        </span>
      </div>

      <div
        role="group"
        aria-label="Sustainable Development Goals selection"
        className="flex flex-wrap gap-2"
      >
        {SDG_METADATA.map((sdg) => {
          const isSelected = selectedSet.has(sdg.number);
          return (
            <button
              key={sdg.number}
              type="button"
              onClick={() => toggleSdg(sdg.number)}
              aria-pressed={isSelected}
              className={`inline-flex items-center gap-1.5 rounded-chip px-3 py-1.5 text-xs font-medium transition-all duration-micro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                isSelected
                  ? 'bg-teal text-white shadow-soft dark:bg-teal-soft dark:text-ink'
                  : 'border border-surface-border bg-white text-ink hover:border-teal/40 dark:border-teal-soft/20 dark:bg-[#132B29] dark:text-sand dark:hover:border-teal-soft/40'
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  isSelected
                    ? 'bg-white/20 text-white dark:bg-ink/20 dark:text-ink'
                    : 'bg-sand text-teal dark:bg-[#0B1F1D] dark:text-teal-soft'
                }`}
              >
                {sdg.number}
              </span>
              <span>{sdg.name}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default SdgSelector;

