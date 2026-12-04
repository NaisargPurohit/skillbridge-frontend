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
          <h3 className="text-sm font-semibold text-surface-heading">
            SDG Focus Areas
          </h3>
          <p className="text-xs text-[#4B5563] dark:text-surface-muted">
            Select the UN Sustainable Development Goals you are interested in contributing towards.
          </p>
        </div>
        <span className="text-xs font-semibold tabular-nums text-[#0B5C55] dark:text-teal-soft">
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
                  ? 'bg-teal text-white shadow-soft font-semibold'
                  : 'border border-surface-border bg-surface-card text-surface-heading hover:border-teal/40'
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  isSelected
                    ? 'bg-surface-card text-[#0B5C55] dark:text-teal-soft'
                    : 'bg-surface-page text-[#0B5C55] dark:text-teal-soft'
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
        <p role="alert" className="text-xs font-medium text-danger dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export default SdgSelector;
