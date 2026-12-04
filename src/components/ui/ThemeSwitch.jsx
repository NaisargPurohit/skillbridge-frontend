import React, { useId } from 'react';
import { useTheme } from '../../lib/theme/ThemeContext.jsx';

// Adapted from a Uiverse.io toggle switch (lever style)

/**
 * Compact Uiverse lever-style dark mode switch for navbars and mobile menus.
 * Maintains the 192x108 (16:9) Uiverse lever drawing scaled to ~71x40px,
 * recoloured with SkillBridge surface/ink/teal/amber tokens for light and dark glass bars.
 */
export function ThemeSwitch({ className = '', disabled = false }) {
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
      data-testid="theme-switch"
      className={`relative inline-flex h-[40px] w-[71px] shrink-0 items-center justify-center rounded-xl transition-transform duration-150 active:scale-[0.97] motion-reduce:transition-none has-[:disabled]:opacity-50 has-[:disabled]:cursor-not-allowed has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[var(--color-focus)] has-[:focus-visible]:ring-offset-2 ${className}`.trim()}
      title={isDark ? 'Dark mode on — switch to light mode' : 'Dark mode off — switch to dark mode'}
    >
      <div
        className="pointer-events-none absolute left-0 top-0 origin-top-left"
        style={{ width: 192, height: 108, transform: 'scale(0.37037)' }}
      >
        <div
          className={`pointer-events-auto h-full w-48 aspect-video rounded-xl border-4 transition-colors duration-200 motion-reduce:transition-none ${
            isDark
              ? 'border-[#5EEAD4] bg-[#0F2926] hover:bg-[#143531]'
              : 'border-[#131615] bg-[#FAF7F2] hover:bg-[#F1EAE0]'
          }`}
        >
          <div className="flex h-full w-full items-center gap-x-2 px-2">
            {/* Off indicator circle */}
            <div
              className={`h-6 w-6 flex-shrink-0 rounded-full border-4 transition-colors duration-200 motion-reduce:transition-none ${
                isDark ? 'border-[#5EEAD4]/85' : 'border-[#131615]'
              }`}
              aria-hidden="true"
            />

            {/* Lever */}
            <label
              htmlFor={inputId}
              className={`h-10 w-full cursor-pointer rounded border-4 transition-transform duration-200 motion-reduce:transition-none ${
                isDark
                  ? 'border-[#5EEAD4] scale-x-[-1]'
                  : 'border-[#131615]'
              }`}
            >
              <input
                type="checkbox"
                id={inputId}
                role="switch"
                aria-label="Toggle dark mode"
                aria-checked={isDark}
                checked={isDark}
                disabled={disabled}
                onChange={toggleTheme}
                onKeyDown={handleKeyDown}
                className="sr-only"
              />
              <span className="sr-only">
                {isDark ? 'Dark mode on' : 'Dark mode off'}
              </span>
              <div
                className={`relative h-full w-full ${
                  isDark ? 'bg-[#14B8A6]' : 'bg-[#F59E0B]'
                }`}
                aria-hidden="true"
              >
                <div
                  className={`relative z-20 h-0 w-0 border-l-[24px] border-r-[24px] border-t-[20px] border-l-transparent border-r-transparent ${
                    isDark ? 'border-t-[#042F2E]' : 'border-t-[#131615]'
                  }`}
                >
                  <div
                    className={`absolute -left-[18px] -top-5 h-0 w-0 border-l-[18px] border-r-[18px] border-t-[15px] border-l-transparent border-r-transparent ${
                      isDark ? 'border-t-[#2DD4BF]' : 'border-t-[#FBBF24]'
                    }`}
                  />
                </div>
                <div
                  className={`absolute left-0 top-[9px] z-10 h-9 w-[24px] skew-y-[39deg] transform border-b-4 border-r-2 ${
                    isDark
                      ? 'border-[#042F2E] bg-[#14B8A6]'
                      : 'border-[#131615] bg-[#D97706]'
                  }`}
                />
                <div
                  className={`absolute left-[24px] top-[9px] z-10 h-9 w-[25px] skew-y-[-39deg] transform border-b-4 border-l-2 border-r-4 ${
                    isDark
                      ? 'border-[#042F2E] bg-[#0D9488]'
                      : 'border-[#131615] bg-[#B45309]'
                  }`}
                />
              </div>
            </label>

            {/* On indicator bar */}
            <div
              className={`h-1 w-6 flex-shrink-0 rounded-full transition-colors duration-200 motion-reduce:transition-none ${
                isDark ? 'bg-[#5EEAD4]' : 'bg-[#131615]/80'
              }`}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ThemeSwitch;
