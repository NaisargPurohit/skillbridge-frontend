import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const THEME_STORAGE_KEY = 'sb_theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const ThemeContext = createContext({
  theme: 'light',
  isDark: false,
  toggleTheme: () => {},
  setTheme: () => {},
});

function readStoredTheme() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(theme) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage may be blocked in private browsing or restricted environments
  }
}

function getSystemTheme() {
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return Boolean(window.matchMedia(DARK_QUERY)?.matches) ? 'dark' : 'light';
    }
  } catch {
    // Ignore matchMedia errors
  }
  return 'light';
}

function applyThemeClass(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function ThemeProvider({ children }) {
  const [hasExplicitChoice, setHasExplicitChoice] = useState(() => readStoredTheme() !== null);
  const [theme, setThemeState] = useState(() => readStoredTheme() || getSystemTheme());
  const transitionTimerRef = useRef(null);

  // Apply class on mount and whenever theme changes
  useEffect(() => {
    applyThemeClass(theme);
  }, [theme]);

  // Listen to system preference changes only while the user has not explicitly chosen
  useEffect(() => {
    if (hasExplicitChoice) return;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const mq = window.matchMedia(DARK_QUERY);
    if (!mq) return;
    const handleChange = (e) => {
      setThemeState(e.matches ? 'dark' : 'light');
    };

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handleChange);
      return () => mq.removeEventListener('change', handleChange);
    }
    if (typeof mq.addListener === 'function') {
      mq.addListener(handleChange);
      return () => mq.removeListener(handleChange);
    }
  }, [hasExplicitChoice]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const triggerTransition = useCallback(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    let reduced = false;
    try {
      reduced =
        typeof window.matchMedia === 'function' &&
        Boolean(window.matchMedia(REDUCED_MOTION_QUERY)?.matches);
    } catch {
      reduced = false;
    }
    if (reduced) return;

    const root = document.documentElement;
    root.classList.add('theme-transitioning');
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = setTimeout(() => {
      root.classList.remove('theme-transitioning');
    }, 320);
  }, []);

  const setTheme = useCallback(
    (nextTheme) => {
      if (nextTheme !== 'light' && nextTheme !== 'dark') return;
      triggerTransition();
      setHasExplicitChoice(true);
      setThemeState(nextTheme);
      writeStoredTheme(nextTheme);
    },
    [triggerTransition]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export default ThemeContext;
