import React, { useState, useEffect } from 'react';
import { useLenis } from '../../lib/scroll/ScrollProvider.jsx';
import { useScrollProgress } from '../../lib/scroll/useScrollProgress.js';
import { sceneRegistry as defaultRegistry } from './sceneRegistry.js';

/**
 * ProgressRail component
 *
 * Rules:
 * - Fixed rail with one button per scene.
 * - aria-label with the scene title.
 * - aria-current on the active scene.
 * - Clicking uses lenis.scrollTo (with native scroll fallback).
 * - Thin overall progress bar across the top.
 * - Touch targets at least 44px x 44px.
 * - Mobile (< md): slim vertical strip with visual width at most 12px,
 *   no backdrop blur, 44px transparent hit areas, and contrast-safe dot colors (>= 3:1).
 * - Desktop (>= md): fixed frosted pill on the right with all 10 scene dots clearly visible
 *   on both light and dark scenes (>= 3:1 contrast) and the active one highlighted.
 */
export function ProgressRail({ scenes = defaultRegistry, activeSceneId, className = '' }) {
  const { scrollTo } = useLenis();
  const progress = useScrollProgress();
  const [internalActive, setInternalActive] = useState(scenes[0]?.id || 'hero');

  const activeId = activeSceneId !== undefined ? activeSceneId : internalActive;

  // Track the active scene via IntersectionObserver if not controlled
  useEffect(() => {
    if (activeSceneId !== undefined) return;
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;

    const observers = [];
    scenes.forEach((scene) => {
      const el = document.getElementById(scene.id);
      if (!el) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setInternalActive(scene.id);
            }
          });
        },
        { threshold: 0.25 }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, [scenes, activeSceneId]);

  const handleNavClick = (sceneId) => {
    scrollTo(`#${sceneId}`, { offset: 0, duration: 1.2 });
  };

  const currentScene = scenes.find((s) => s.id === activeId);
  const isLightScene = currentScene?.theme === 'light' || currentScene?.bg === '#FAF7F2' || currentScene?.bg === '#faf7f2';

  const [domTheme, setDomTheme] = useState(null);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(activeId);
    if (!el) return;
    if (el.classList.contains('bg-sand') || Boolean(el.querySelector('.bg-sand'))) {
      setDomTheme('light');
    } else if (el.classList.contains('bg-ink') || Boolean(el.querySelector('.bg-ink'))) {
      setDomTheme('dark');
    }
  }, [activeId]);

  const effectiveIsLight = domTheme ? domTheme === 'light' : isLightScene;

  return (
    <>
      {/* Thin overall progress bar along top */}
      <div
        role="region"
        aria-label="Reading progress"
        className="fixed top-0 left-0 right-0 z-50 pointer-events-none"
      >
        <div
          role="progressbar"
          aria-valuenow={Math.round(progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Story progress"
          className="h-[3px] bg-teal/20"
        >
          <div
            className="h-full bg-teal transition-all duration-75 ease-out"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      </div>

      {/* Fixed vertical story progress rail */}
      <nav
        aria-label="Story scenes"
        data-testid="progress-rail"
        data-theme={effectiveIsLight ? 'light' : 'dark'}
        className={`fixed right-0 md:right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-0.5 md:gap-1 rounded-full border-0 md:border md:border-sand/20 bg-transparent md:bg-ink/75 p-0 md:p-1.5 backdrop-blur-none md:backdrop-blur-md shadow-none md:shadow-soft ${className}`}
      >
        <ol className="flex flex-col items-center gap-0.5 list-none p-0 m-0">
          {scenes.map((scene) => {
            const isActive = activeId === scene.id;
            return (
              <li key={scene.id} className="relative flex items-center justify-center">
                <button
                  type="button"
                  aria-label={scene.title}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => handleNavClick(scene.id)}
                  className="group relative flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                >
                  {/* Visual pill/dot (width at most 10px <= 12px, no backdrop blur on mobile) */}
                  <span
                    data-testid={`progress-dot-${scene.id}`}
                    className={`block rounded-full transition-all duration-300 ${
                      isActive
                        ? effectiveIsLight
                          ? 'h-6 w-2.5 bg-teal shadow-soft ring-2 ring-ink/30 md:bg-teal md:ring-teal-soft/60'
                          : 'h-6 w-2.5 bg-teal shadow-soft ring-2 ring-teal-soft/60 md:bg-teal md:ring-teal-soft/60'
                        : effectiveIsLight
                          ? 'h-2 w-2 bg-ink/60 group-hover:bg-ink group-hover:scale-125 md:bg-sand/75 md:ring-1 md:ring-sand/30 md:group-hover:bg-sand md:group-hover:scale-125'
                          : 'h-2 w-2 bg-sand/65 group-hover:bg-sand group-hover:scale-125 md:bg-sand/75 md:ring-1 md:ring-sand/30 md:group-hover:bg-sand md:group-hover:scale-125'
                    }`}
                  />

                  {/* Tooltip on hover/focus */}
                  <span
                    className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-card border border-sand/15 bg-ink/90 px-2.5 py-1 text-xs font-medium text-sand shadow-soft backdrop-blur-sm group-hover:block group-focus-visible:block"
                    role="tooltip"
                  >
                    {scene.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

export default ProgressRail;
