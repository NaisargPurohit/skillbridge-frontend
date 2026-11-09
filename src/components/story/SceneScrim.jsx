import React from 'react';

/**
 * SceneScrim
 *
 * One unified, reusable scrim layer for text over media (LoopVideo / SceneMedia).
 * Creates a dark ink gradient behind text areas to guarantee WCAG 2.2 AA (>= 4.5:1)
 * contrast across bright footage, golden-hour skies, or busy video sequences.
 *
 * Rules:
 * - Fixed in size (causes 0 layout shift).
 * - aria-hidden="true", pointer-events-none.
 * - Operates on opacity and transform only.
 * - Shared across S0 (Hero), S1 (Gap), S5 (Work), and S9 (Finish).
 */
export function SceneScrim({
  variant = 'top',
  overlayTestId,
  className = '',
  baseClassName = '',
}) {
  if (variant === 'left') {
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-left pointer-events-none absolute inset-0 z-10 ${className}`}
      >
        {/* Base dark tint layer ensuring high contrast over all footage */}
        <div
          className={`work-scene-base-dark absolute inset-0 bg-ink/75 pointer-events-none ${baseClassName}`}
        />
        {/* Directional gradient focused behind left-column text */}
        <div
          data-testid={overlayTestId || 'work-scene-overlay'}
          className="work-scene-overlay absolute inset-0 bg-gradient-to-b from-ink/95 via-ink/90 to-ink/95 sm:bg-gradient-to-r sm:from-ink/95 sm:via-ink/90 sm:to-ink/85 pointer-events-none"
        />
        {/* Ambient subtle teal glow */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-teal/15 via-transparent to-transparent opacity-60 pointer-events-none"
        />
      </div>
    );
  }

  if (variant === 'center' || variant === 'hero') {
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-center pointer-events-none absolute inset-0 z-10 ${className}`}
      >
        {/* Base dark tint layer */}
        <div
          className={`absolute inset-0 bg-ink/70 pointer-events-none ${baseClassName}`}
        />
        {/* Centered dark gradient overlay */}
        <div
          data-testid={overlayTestId || 'hero-scene-overlay'}
          className="hero-scene-overlay absolute inset-0 bg-gradient-to-b from-ink/90 via-ink/75 to-ink/90 pointer-events-none"
        />
      </div>
    );
  }

  if (variant === 'bottom' || variant === 'finish') {
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-finish pointer-events-none absolute inset-0 z-10 ${className}`}
      >
        {/* Base dark tint layer replacing previous light sand tint */}
        <div
          className={`finish-scene-base-tint absolute inset-0 bg-ink/75 pointer-events-none ${baseClassName}`}
        />
        {/* Warm sunrise dark gradient overlay */}
        <div
          data-testid={overlayTestId || 'finish-scene-overlay'}
          className="finish-scene-overlay absolute inset-0 bg-gradient-to-b from-ink/65 via-ink/85 to-ink/95 pointer-events-none"
        />
        {/* Subtle sunrise ambient glow */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent opacity-40 pointer-events-none"
        />
      </div>
    );
  }

  // Default: 'top' (e.g. S1 The Gap)
  return (
    <div
      aria-hidden="true"
      className={`scene-scrim scene-scrim-top pointer-events-none absolute inset-0 z-10 ${className}`}
    >
      {/* Base dark tint layer ensuring no bright river/sky pixels leak through without sufficient darkening */}
      <div
        className={`gap-scene-base-dark absolute inset-0 bg-ink/70 pointer-events-none ${baseClassName}`}
      />
      {/* Dark ink gradient concentrated from the top behind the narrative text area */}
      <div
        data-testid={overlayTestId || 'gap-scene-overlay'}
        className="gap-scene-overlay absolute inset-0 bg-gradient-to-b from-ink/95 via-ink/90 via-45% to-ink/40 pointer-events-none"
      />
    </div>
  );
}

export default SceneScrim;

