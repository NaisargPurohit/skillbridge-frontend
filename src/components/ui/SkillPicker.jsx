import { useState, useId, useRef, useEffect } from 'react';
import { Check } from 'lucide-react';

const LEVEL_LABELS = {
  1: 'Beginner (Basic understanding)',
  2: 'Elementary (Guided tasks)',
  3: 'Intermediate (Independent work)',
  4: 'Advanced (Complex problem solving)',
  5: 'Expert (Mastery & mentoring)',
};

/**
 * SkillPicker provides an autocomplete skill selector combined with a 1-5 proficiency slider.
 *
 * @param {Object} props
 * @param {string[]} props.list - List of available skills for autocomplete.
 * @param {{ skill: string, level: number }} [props.value] - Current selected skill and proficiency.
 * @param {Function} props.onChange - Callback with updated { skill, level }.
 * @param {string} [props.label='Select Skill & Proficiency'] - Accessible label for the picker.
 * @param {'light'|'dark'} [props.variant='light'] - Theme variant (defaults to light).
 * @param {string} [props.error] - Validation error message.
 * @param {string} [props.className=''] - Additional CSS classes.
 * @param {boolean} [props.disabled=false] - Disabled flag.
 */
export function SkillPicker({
  list = [],
  value = { skill: '', level: 3 },
  onChange,
  label = 'Select Skill & Proficiency',
  variant = 'light',
  error,
  className = '',
  disabled = false,
}) {
  const id = useId();
  const [query, setQuery] = useState(value?.skill || '');
  const [selectedSkill, setSelectedSkill] = useState(value?.skill || '');
  const [level, setLevel] = useState(value?.level || 3);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  const isLight = variant === 'light';

  useEffect(() => {
    if (value?.skill !== undefined) {
      setSelectedSkill(value.skill);
      setQuery(value.skill);
    }
    if (value?.level !== undefined) {
      setLevel(value.level);
    }
  }, [value]);

  const normalizedList = (Array.isArray(list) ? list : [])
    .map((item) => (typeof item === 'string' ? item : (item?.label || item?.slug || item?.name || '')))
    .filter(Boolean);
  const filtered = normalizedList.filter((item) =>
    item.toLowerCase().includes(String(query || '').toLowerCase())
  );

  const handleSelectSkill = (skill) => {
    setSelectedSkill(skill);
    setQuery(skill);
    setIsOpen(false);
    setHighlightedIndex(-1);
    onChange?.({ skill, level });
  };

  const handleLevelChange = (newLevel) => {
    const num = Number(newLevel);
    setLevel(num);
    onChange?.({ skill: selectedSkill, level: num });
  };

  const handleKeyDown = (e) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < filtered.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : filtered.length - 1));
    } else if (e.key === 'Enter') {
      if (isOpen && highlightedIndex >= 0 && filtered[highlightedIndex]) {
        e.preventDefault();
        handleSelectSkill(filtered[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const containerClasses = isLight
    ? 'space-y-4 rounded-card border border-surface-border bg-surface-card p-5 shadow-soft'
    : 'space-y-4 rounded-card border border-teal-soft/20 bg-[#132B29] p-5 shadow-soft';

  const labelClasses = isLight ? 'text-sm font-semibold text-surface-heading' : 'text-sm font-semibold text-sand';

  const inputClasses = isLight
    ? 'min-h-[44px] w-full rounded-md border border-surface-border bg-surface-card px-3.5 py-2 text-sm text-surface-heading transition-colors duration-micro placeholder:text-[#52525B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-1 focus-visible:border-teal [color-scheme:light]'
    : 'min-h-[44px] w-full rounded-md border border-teal-soft/20 bg-[#0B1F1D] px-3.5 py-2 text-sm text-sand transition-colors duration-micro placeholder:text-sand/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-soft focus-visible:ring-offset-1 focus-visible:border-teal-soft/40 [color-scheme:dark]';

  const listboxClasses = isLight
    ? 'absolute z-30 mt-1 max-h-56 w-full overflow-auto rounded-md border border-surface-border bg-surface-card py-1 shadow-soft-lg text-surface-heading'
    : 'absolute z-30 mt-1 max-h-56 w-full overflow-auto rounded-md border border-teal-soft/20 bg-[#0B1F1D] py-1 shadow-soft-lg text-sand';

  const sliderBoxClasses = isLight
    ? 'space-y-2 rounded-md border border-surface-border bg-surface-mutedBg p-3.5'
    : 'space-y-2 rounded-md border border-teal-soft/20 bg-[#0B1F1D]/60 p-3.5';

  return (
    <div className={`${containerClasses} ${className}`.trim()}>
      <div ref={dropdownRef} className="relative">
        <label
          htmlFor={`${id}-skill-input`}
          className={`mb-1.5 flex items-center justify-between ${labelClasses}`}
        >
          <span>{label}</span>
          {selectedSkill && (
            <span className="text-xs font-semibold text-[#0B5C55] dark:text-teal-soft">
              Selected: {selectedSkill}
            </span>
          )}
        </label>

        <div className="relative">
          <input
            ref={inputRef}
            id={`${id}-skill-input`}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isOpen}
            aria-controls={`${id}-listbox`}
            aria-activedescendant={
              highlightedIndex >= 0 ? `${id}-opt-${highlightedIndex}` : undefined
            }
            value={query}
            disabled={disabled}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              setSelectedSkill(val);
              setIsOpen(true);
              setHighlightedIndex(-1);
              onChange?.({ skill: val, level });
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Type skill name (e.g. React, UX Writing)..."
            className={inputClasses}
          />

          {isOpen && filtered.length > 0 && (
            <ul
              id={`${id}-listbox`}
              role="listbox"
              className={listboxClasses}
            >
              {filtered.map((skill, idx) => {
                const isSelected = skill === selectedSkill;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <li
                    key={skill}
                    id={`${id}-opt-${idx}`}
                    role="option"
                    tabIndex={-1}
                    aria-selected={isSelected}
                    onClick={() => handleSelectSkill(skill)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectSkill(skill);
                      }
                    }}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={`flex cursor-pointer items-center justify-between px-3.5 py-2 text-sm ${
                      isHighlighted
                        ? 'bg-brand-soft text-brand-text font-semibold'
                        : isLight
                        ? 'text-surface-heading hover:bg-surface-mutedBg'
                        : 'text-sand hover:bg-teal-soft/10'
                    }`}
                  >
                    <span>{skill}</span>
                    {isSelected && <Check className="h-4 w-4 text-brand-text" aria-hidden="true" />}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Proficiency Level Slider (1 to 5) */}
      <div className={sliderBoxClasses}>
        <div className="flex items-center justify-between">
          <label
            htmlFor={`${id}-level-slider`}
            className={`text-xs font-semibold ${isLight ? 'text-surface-heading' : 'text-sand'}`}
          >
            Proficiency Level:{' '}
            <span className="font-bold tabular-nums text-brand-text">Level {level}</span>
          </label>
          <span className={`text-xs font-medium ${isLight ? 'text-[#4B5563] dark:text-surface-muted' : 'text-sand/70'}`}>
            {LEVEL_LABELS[level]}
          </span>
        </div>

        {(() => {
          const minLevel = 1;
          const maxLevel = 5;
          const stepLevel = 1;
          const levelPct = Math.max(0, Math.min(100, ((level - minLevel) / (maxLevel - minLevel)) * 100));
          const filledColor = isLight ? '#0F766E' : '#14B8A6';
          const unfilledColor = isLight ? '#6B7280' : '#4B5563';
          const levelTrackBackground = `linear-gradient(to right, ${filledColor} 0%, ${filledColor} ${levelPct}%, ${unfilledColor} ${levelPct}%, ${unfilledColor} 100%)`;

          const handleSliderKeyDown = (e) => {
            let nextLevel = level;
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
              e.preventDefault();
              nextLevel = Math.min(maxLevel, level + stepLevel);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
              e.preventDefault();
              nextLevel = Math.max(minLevel, level - stepLevel);
            } else if (e.key === 'Home') {
              e.preventDefault();
              nextLevel = minLevel;
            } else if (e.key === 'End') {
              e.preventDefault();
              nextLevel = maxLevel;
            } else {
              return;
            }
            handleLevelChange(nextLevel);
          };

          const levelTicks = [
            { val: 1, label: '1 (Beginner)' },
            { val: 2, label: '2' },
            { val: 3, label: '3' },
            { val: 4, label: '4' },
            { val: 5, label: '5 (Expert)' },
          ];

          return (
            <>
              <input
                id={`${id}-level-slider`}
                type="range"
                min={minLevel}
                max={maxLevel}
                step={stepLevel}
                value={level}
                disabled={disabled}
                onChange={(e) => handleLevelChange(Number(e.target.value))}
                onKeyDown={handleSliderKeyDown}
                aria-label="Proficiency Level"
                aria-valuemin={minLevel}
                aria-valuemax={maxLevel}
                aria-valuenow={level}
                aria-valuetext={`Level ${level}: ${LEVEL_LABELS[level]}`}
                style={{ background: levelTrackBackground }}
                className="h-2.5 w-full cursor-pointer appearance-none rounded-full accent-teal border border-surface-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              />

              <div className="relative mt-1 h-1.5" aria-hidden="true">
                {levelTicks.map((t) => {
                  const tPct = ((t.val - minLevel) / (maxLevel - minLevel)) * 100;
                  return (
                    <span
                      key={t.val}
                      style={{
                        left: `${tPct}%`,
                        transform: 'translateX(-50%)',
                      }}
                      className={`absolute top-0 h-1.5 w-0.5 rounded-full ${
                        tPct <= levelPct ? (isLight ? 'bg-teal' : 'bg-brand-soft') : (isLight ? 'bg-gray-500' : 'bg-gray-400')
                      }`}
                    />
                  );
                })}
              </div>

              <div
                className={`relative mt-1 h-5 text-[11px] font-semibold tabular-nums ${
                  isLight ? 'text-[#4B5563] dark:text-surface-muted' : 'text-sand/70'
                }`}
                aria-hidden="true"
              >
                {levelTicks.map((t) => {
                  const tPct = ((t.val - minLevel) / (maxLevel - minLevel)) * 100;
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
            </>
          );
        })()}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-danger dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export default SkillPicker;
