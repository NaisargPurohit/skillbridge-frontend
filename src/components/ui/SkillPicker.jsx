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
 * @param {string} [props.label='Select Skill & Level'] - Accessible label for the picker.
 * @param {string} [props.error] - Validation error message.
 * @param {string} [props.className=''] - Additional CSS classes.
 */
export function SkillPicker({
  list = [],
  value = { skill: '', level: 3 },
  onChange,
  label = 'Select Skill & Proficiency',
  error,
  className = '',
}) {
  const id = useId();
  const [query, setQuery] = useState(value?.skill || '');
  const [selectedSkill, setSelectedSkill] = useState(value?.skill || '');
  const [level, setLevel] = useState(value?.level || 3);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (value?.skill !== undefined) {
      setSelectedSkill(value.skill);
      setQuery(value.skill);
    }
    if (value?.level !== undefined) {
      setLevel(value.level);
    }
  }, [value]);

  const filtered = list.filter((item) => item.toLowerCase().includes(query.toLowerCase()));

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

  return (
    <div
      className={`dark:border-teal-soft/20 space-y-4 rounded-card border border-surface-border bg-white p-5 shadow-soft dark:bg-[#132B29] ${className}`.trim()}
    >
      <div ref={dropdownRef} className="relative">
        <label
          htmlFor={`${id}-skill-input`}
          className="mb-1.5 flex items-center justify-between text-sm font-medium text-surface-text dark:text-sand"
        >
          <span>{label}</span>
          {selectedSkill && (
            <span className="text-xs font-semibold text-teal dark:text-teal-soft">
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
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
              setHighlightedIndex(-1);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Type skill name (e.g. React, UX Writing)..."
            className="dark:border-teal-soft/20 min-h-[44px] w-full rounded-md border border-surface-border bg-white px-3.5 py-2 text-sm text-surface-text transition-colors duration-micro placeholder:text-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal dark:bg-[#0B1F1D] dark:text-sand"
          />

          {isOpen && filtered.length > 0 && (
            <ul
              id={`${id}-listbox`}
              role="listbox"
              className="dark:border-teal-soft/20 absolute z-30 mt-1 max-h-56 w-full overflow-auto rounded-md border border-surface-border bg-white py-1 shadow-soft-lg dark:bg-[#0B1F1D]"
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
                        ? 'dark:bg-teal/20 bg-teal-soft text-teal dark:text-teal-soft'
                        : 'text-surface-text dark:text-sand'
                    }`}
                  >
                    <span>{skill}</span>
                    {isSelected && <Check className="h-4 w-4 text-teal" aria-hidden="true" />}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Proficiency Level Slider (1 to 5) */}
      <div className="bg-sand/60 space-y-2 rounded-md p-3.5 dark:bg-[#0B1F1D]/60">
        <div className="flex items-center justify-between">
          <label
            htmlFor={`${id}-level-slider`}
            className="text-xs font-semibold text-surface-text dark:text-sand"
          >
            Proficiency Level:{' '}
            <span className="font-bold tabular-nums text-teal">Level {level}</span>
          </label>
          <span className="dark:text-teal-soft/80 text-xs font-medium text-surface-muted">
            {LEVEL_LABELS[level]}
          </span>
        </div>

        <input
          id={`${id}-level-slider`}
          type="range"
          min="1"
          max="5"
          step="1"
          value={level}
          onChange={(e) => handleLevelChange(e.target.value)}
          aria-valuemin={1}
          aria-valuemax={5}
          aria-valuenow={level}
          aria-valuetext={`Level ${level}: ${LEVEL_LABELS[level]}`}
          className="bg-teal/20 h-2 w-full cursor-pointer appearance-none rounded-chip accent-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        />

        <div className="dark:text-sand/60 flex justify-between px-1 text-[11px] font-semibold tabular-nums text-surface-muted">
          <span>1 (Beginner)</span>
          <span>2</span>
          <span>3</span>
          <span>4</span>
          <span>5 (Expert)</span>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default SkillPicker;
