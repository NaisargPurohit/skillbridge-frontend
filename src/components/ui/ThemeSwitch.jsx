import React, { useId } from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../lib/theme/ThemeContext.jsx';

/**
 * Lever-style dark mode switch scaled to 40px height to match the floating navbar controls.
 * Preserves role="switch", aria-checked, Space/Enter keyboard toggling, and sb_theme persistence.
 */
export function ThemeSwitch({ className = '' }) {
  const inputId = useId();
  const { isDark, toggleTheme } = useTheme();

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      toggleTheme();
    }
  };

  return (
    <label
      htmlFor={inputId}
      title={isDark ? 'Dark mode on — switch to light mode' : 'Dark mode off — switch to dark mode'}
      data-testid="theme-switch"
      className={`relative inline-flex h-10 w-[72px] shrink-0 cursor-pointer items-center rounded-full border p-1 transition-colors duration-200 motion-reduce:transition-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-teal has-[:focus-visible]:ring-offset-2 ${
        isDark
          ? 'border-teal-soft/30 bg-[#142d2a] text-teal-soft shadow-inner'
          : 'border-ink/20 bg-[#efe9de] text-ink shadow-inner'
      } ${className}`.trim()}
    >
      <input
        type="checkbox"
        id={inputId}
        role="switch"
        aria-label="Dark mode"
        aria-checked={isDark}
        checked={isDark}
        onChange={toggleTheme}
        onKeyDown={handleKeyDown}
        className="sr-only"
      />
      <span className="sr-only">{isDark ? 'Dark mode on' : 'Dark mode off'}</span>

      {/* Track icons */}
      <span
        aria-hidden="true"
        className="flex w-full items-center justify-between px-1.5"
      >
        <Sun
          className={`h-3.5 w-3.5 transition-opacity duration-200 ${
            isDark ? 'opacity-45 text-sand/70' : 'opacity-0'
          }`}
        />
        <Moon
          className={`h-3.5 w-3.5 transition-opacity duration-200 ${
            isDark ? 'opacity-0' : 'opacity-55 text-ink/70'
          }`}
        />
      </span>

      {/* Sliding lever knob */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-teal text-sand shadow-soft transition-transform duration-200 motion-reduce:transition-none ${
          isDark ? 'translate-x-8' : 'translate-x-0'
        }`}
      >
        {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </span>
    </label>
  );
}

export default ThemeSwitch;
