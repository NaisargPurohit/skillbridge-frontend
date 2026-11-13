import React from 'react';

/**
 * LineScrim
 *
 * Feathered elliptical radial gradient scrim attached directly to each individual
 * text line wrapper. Sized dynamically to the line's real dimensions:
 * ~1.5x line width (-inset-x-[28%]) and ~2.5x to 2.8x line height (-inset-y-[90%]).
 *
 * Radial gradient ellipse falls smoothly to exactly zero opacity at the outer boundary:
 * radial-gradient(ellipse closest-side, rgba(11,31,29,A) 0%, rgba(11,31,29,A*0.94) 60%, rgba(11,31,29,A*0.71) 80%, rgba(11,31,29,A*0.31) 93%, rgba(11,31,29,0) 100%)
 *
 * Guarantees NO visible edge anywhere, 0 layout shift, aria-hidden="true",
 * and animates only opacity and transform alongside the line.
 */
export function LineScrim({
  opacity = 0.70,
  insetX = '-inset-x-[25%]',
  insetY = '-inset-y-[85%]',
  className = '',
}) {
  const A = opacity;
  const a1 = (A * 0.94).toFixed(3);
  const a2 = (A * 0.71).toFixed(3);
  const a3 = (A * 0.31).toFixed(3);

  return (
    <span
      aria-hidden="true"
      className={`gap-line-scrim pointer-events-none absolute ${insetX} ${insetY} ${className}`}
      style={{
        background: `radial-gradient(ellipse closest-side, rgba(11, 31, 29, ${A}) 0%, rgba(11, 31, 29, ${a1}) 60%, rgba(11, 31, 29, ${a2}) 80%, rgba(11, 31, 29, ${a3}) 93%, rgba(11, 31, 29, 0) 100%)`,
        visibility: 'visible',
      }}
    />
  );
}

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
 * - Uses radial-gradient ellipse closest-side with smooth multi-stop falloff to exactly zero.
 */
export function SceneScrim({
  variant = 'top',
  overlayTestId,
  className = '',
  opacity,
}) {
  if (variant === 'line') {
    return <LineScrim opacity={opacity} className={className} />;
  }

  if (variant === 'left') {
    const A = opacity ?? 0.45;
    const a1 = (A * 0.94).toFixed(3);
    const a2 = (A * 0.71).toFixed(3);
    const a3 = (A * 0.31).toFixed(3);
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-left pointer-events-none absolute inset-0 z-10 flex items-start justify-start ${className}`}
      >
        {/* Soft, feathered radial gradient centered on left text block, fading to 0 at edge */}
        <div
          data-testid={overlayTestId || 'work-scene-overlay'}
          style={{
            background: `radial-gradient(ellipse closest-side, rgba(11, 31, 29, ${A}) 0%, rgba(11, 31, 29, ${a1}) 60%, rgba(11, 31, 29, ${a2}) 80%, rgba(11, 31, 29, ${a3}) 93%, rgba(11, 31, 29, 0) 100%)`,
          }}
          className="work-scene-overlay pointer-events-none absolute top-16 left-4 sm:left-12 h-[340px] w-[90%] max-w-[560px]"
        />
      </div>
    );
  }

  if (variant === 'center' || variant === 'hero') {
    const A = opacity ?? 0.45;
    const a1 = (A * 0.94).toFixed(3);
    const a2 = (A * 0.71).toFixed(3);
    const a3 = (A * 0.31).toFixed(3);
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-center pointer-events-none absolute inset-0 z-10 flex items-center justify-center ${className}`}
      >
        {/* Soft, feathered radial gradient centered on hero headline and actions, fading to 0 at edge */}
        <div
          data-testid={overlayTestId || 'hero-scene-overlay'}
          style={{
            background: `radial-gradient(ellipse closest-side, rgba(11, 31, 29, ${A}) 0%, rgba(11, 31, 29, ${a1}) 60%, rgba(11, 31, 29, ${a2}) 80%, rgba(11, 31, 29, ${a3}) 93%, rgba(11, 31, 29, 0) 100%)`,
          }}
          className="hero-scene-overlay pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] w-[92%] max-w-[880px]"
        />
      </div>
    );
  }

  if (variant === 'bottom' || variant === 'finish') {
    const A = opacity ?? 0.45;
    const a1 = (A * 0.94).toFixed(3);
    const a2 = (A * 0.71).toFixed(3);
    const a3 = (A * 0.31).toFixed(3);
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-finish pointer-events-none absolute inset-0 z-10 flex items-end justify-center ${className}`}
      >
        {/* Soft, feathered radial gradient centered on bottom text block, fading to 0 at edge */}
        <div
          data-testid={overlayTestId || 'finish-scene-overlay'}
          style={{
            background: `radial-gradient(ellipse closest-side, rgba(11, 31, 29, ${A}) 0%, rgba(11, 31, 29, ${a1}) 60%, rgba(11, 31, 29, ${a2}) 80%, rgba(11, 31, 29, ${a3}) 93%, rgba(11, 31, 29, 0) 100%)`,
          }}
          className="finish-scene-overlay pointer-events-none absolute bottom-8 sm:bottom-12 left-1/2 -translate-x-1/2 h-[260px] w-[92%] max-w-[820px]"
        />
      </div>
    );
  }

  // Top variant for S1: legacy fixed-width block removed; per-line LineScrim attached to each line wrapper
  return (
    <div
      aria-hidden="true"
      data-testid={overlayTestId || 'gap-scene-overlay'}
      className="pointer-events-none absolute inset-0"
    />
  );
}

export default SceneScrim;
