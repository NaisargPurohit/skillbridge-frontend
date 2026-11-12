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
        {/* Centered dark gradient overlay protecting headline without crushing video brightness */}
        <div
          data-testid={overlayTestId || 'hero-scene-overlay'}
          className="hero-scene-overlay absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/40 via-45% to-ink/70 pointer-events-none"
        />
      </div>
    );
  }

  if (variant === 'bottom' || variant === 'finish') {
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-finish pointer-events-none absolute inset-x-0 bottom-0 h-[52%] z-10 ${className}`}
      >
        {/* Warm sunrise dark gradient concentrated behind bottom text, leaving upper bridge and sky bright */}
        <div
          data-testid={overlayTestId || 'finish-scene-overlay'}
          className="finish-scene-overlay absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/50 via-40% to-transparent pointer-events-none"
        />
      </div>
    );
  }

  // Default: 'top' (e.g. S1 The Gap)
  return (
    <div
      aria-hidden="true"
      className={`scene-scrim scene-scrim-top pointer-events-none absolute inset-x-0 top-0 h-[49%] z-10 ${className}`}
    >
      {/* Dark ink gradient concentrated behind narrative text block, fading to fully transparent before the lower half */}
      <div
        data-testid={overlayTestId || 'gap-scene-overlay'}
        style={{
          background:
            'linear-gradient(to bottom, rgba(11, 31, 29, 0.96) 0%, rgba(11, 31, 29, 0.92) 82%, rgba(11, 31, 29, 0) 100%)',
        }}
        className="gap-scene-overlay absolute inset-0 pointer-events-none"
      />
    </div>
  );
}

export default SceneScrim;

