import React from 'react';

/**
 * SceneScrim
 *
 * One unified, reusable scrim layer for text over media (LoopVideo / SceneMedia).
 * Creates a soft dark ink gradient behind text areas to guarantee WCAG 2.2 AA (>= 4.5:1 / 3:1)
 * contrast across bright footage, golden-hour skies, or busy video sequences.
 *
 * Rules:
 * - Fixed in size (causes 0 layout shift).
 * - aria-hidden="true", pointer-events-none.
 * - Operates on opacity and transform only.
 * - Sits strictly behind text areas; fades out with no visible edge using multi-stop eased gradients.
 */
export function SceneScrim({
  variant = 'top',
  overlayTestId,
  className = '',
}) {
  if (variant === 'left') {
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-left pointer-events-none absolute inset-y-0 left-0 w-full sm:w-[60%] z-10 ${className}`}
      >
        {/* Soft directional gradient focused behind left-column text, fading out smoothly to the right */}
        <div
          data-testid={overlayTestId || 'work-scene-overlay'}
          style={{
            background:
              'linear-gradient(to right, rgba(11, 31, 29, 0.90) 0%, rgba(11, 31, 29, 0.75) 25%, rgba(11, 31, 29, 0.50) 50%, rgba(11, 31, 29, 0.20) 75%, rgba(11, 31, 29, 0) 100%)',
          }}
          className="work-scene-overlay absolute inset-0 pointer-events-none"
        />
      </div>
    );
  }

  if (variant === 'center' || variant === 'hero') {
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-center pointer-events-none absolute inset-x-0 top-1/4 h-[50%] z-10 ${className}`}
      >
        {/* Soft radial/eased gradient protecting headline without full-scene darkening */}
        <div
          data-testid={overlayTestId || 'hero-scene-overlay'}
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(11, 31, 29, 0.70) 0%, rgba(11, 31, 29, 0.50) 35%, rgba(11, 31, 29, 0.20) 65%, rgba(11, 31, 29, 0) 100%)',
          }}
          className="hero-scene-overlay absolute inset-0 pointer-events-none"
        />
      </div>
    );
  }

  if (variant === 'bottom' || variant === 'finish') {
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-finish pointer-events-none absolute inset-x-0 bottom-0 h-[45%] z-10 ${className}`}
      >
        {/* Soft gradient concentrated behind bottom text, fading smoothly upward */}
        <div
          data-testid={overlayTestId || 'finish-scene-overlay'}
          style={{
            background:
              'linear-gradient(to top, rgba(11, 31, 29, 0.85) 0%, rgba(11, 31, 29, 0.65) 25%, rgba(11, 31, 29, 0.40) 50%, rgba(11, 31, 29, 0.15) 75%, rgba(11, 31, 29, 0) 100%)',
          }}
          className="finish-scene-overlay absolute inset-0 pointer-events-none"
        />
      </div>
    );
  }

  // Default: 'top' (Scene S1 The Gap)
  return (
    <div
      aria-hidden="true"
      className={`scene-scrim scene-scrim-top pointer-events-none absolute inset-x-0 top-0 h-[56%] z-10 ${className}`}
    >
      {/* Multi-stop eased dark ink gradient behind narrative text block, fading to exactly 0 with no visible edge */}
      <div
        data-testid={overlayTestId || 'gap-scene-overlay'}
        style={{
          background:
            'linear-gradient(to bottom, rgba(11, 31, 29, 0.92) 0%, rgba(11, 31, 29, 0.88) 30%, rgba(11, 31, 29, 0.82) 60%, rgba(11, 31, 29, 0.72) 84%, rgba(11, 31, 29, 0.32) 94%, rgba(11, 31, 29, 0) 100%)',
        }}
        className="gap-scene-overlay absolute inset-0 pointer-events-none"
      />
    </div>
  );
}

export default SceneScrim;
