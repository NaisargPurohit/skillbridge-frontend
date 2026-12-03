import React, { useId } from 'react';
import { useTheme } from '../../lib/theme/ThemeContext.jsx';

// Adapted from a Uiverse.io toggle switch (lever style)

/**
 * Compact lever-style dark mode switch for navbars and mobile menus.
 * Maintains the exact 192x108 (16:9) Uiverse lever drawing scaled to ~68x38px.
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
    <div
      className={`relative inline-flex h-[38px] w-[68px] shrink-0 items-center justify-center rounded-lg has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--color-focus)] has-[:focus-visible]:ring-offset-2 ${className}`.trim()}
      title={isDark ? 'Dark mode on — switch to light mode' : 'Dark mode off — switch to dark mode'}
    >
      <div
        className="pointer-events-none absolute left-0 top-0 origin-top-left"
        style={{ width: 192, height: 108, transform: 'scale(0.354167)' }}
      >
        <div className="pointer-events-auto h-full w-48 aspect-video rounded-xl border-4 border-[#121331] bg-[#ebe6ef] has-[:checked]:bg-[#3a3347] transition-colors duration-200">
          <div className="flex h-full w-full items-center gap-x-2 px-2">
            {/* Off indicator circle */}
            <div className="h-6 w-6 flex-shrink-0 rounded-full border-4 border-[#121331]" aria-hidden="true" />

            {/* Lever */}
            <label
              htmlFor={inputId}
              className="h-10 w-full cursor-pointer rounded border-4 border-[#121331] has-[:checked]:scale-x-[-1] transition-transform duration-200"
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
              <span className="sr-only">
                {isDark ? 'Dark mode on' : 'Dark mode off'}
              </span>
              <div className="relative h-full w-full bg-[#f24c00]" aria-hidden="true">
                <div className="relative z-20 h-0 w-0 border-l-[24px] border-r-[24px] border-t-[20px] border-l-transparent border-r-transparent border-t-[#121331]">
                  <div className="absolute -left-[18px] -top-5 h-0 w-0 border-l-[18px] border-r-[18px] border-t-[15px] border-l-transparent border-r-transparent border-t-[#e44901]" />
                </div>
                <div className="absolute left-0 top-[9px] z-10 h-9 w-[24px] skew-y-[39deg] transform border-b-4 border-r-2 border-[#121331] bg-[#f24c00]" />
                <div className="absolute left-[24px] top-[9px] z-10 h-9 w-[25px] skew-y-[-39deg] transform border-b-4 border-l-2 border-r-4 border-[#121331] bg-[#c44002]" />
              </div>
            </label>

            {/* On indicator bar */}
            <div className="h-1 w-6 flex-shrink-0 rounded-full bg-[#121331]" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ThemeSwitch;
