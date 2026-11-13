import React from 'react';

/**
 * CaptionPlate (formerly LineScrim)
 *
 * A small caption plate per text line:
 * - A rounded rectangle (16px radius) hugging that line's real width
 *   with comfortable padding (20px horizontal and 8px vertical).
 * - Background: brand ink (#0B1F1D) at about 50 to 60 percent opacity (55%),
 *   with a no-blur fallback of about 62% ink opacity if backdrop-filter is unsupported.
 * - Border: thin light border (1px solid rgba(255, 255, 255, 0.10)).
 * - Backdrop filter: blur(6px) for a subtle frosted glass effect.
 * - Matches the look of the "The Real-World Disconnect" chip so they feel like one family.
 * - aria-hidden="true", pointer-events-none, -z-10 (strictly behind text in stacking context).
 * - Zero layout shift, animates opacity and transform together with the line.
 */
export function CaptionPlate({
  className = '',
  insetX = '-inset-x-5',
  insetY = '-inset-y-2',
  style = {},
}) {
  return (
    <span
      aria-hidden="true"
      className={`caption-plate gap-line-plate pointer-events-none absolute ${insetX} ${insetY} rounded-[16px] -z-10 ${className}`}
      style={{
        visibility: 'visible',
        ...style,
      }}
    />
  );
}

// Backward compatibility alias for LineScrim
export const LineScrim = CaptionPlate;

/**
 * SceneScrim
 *
 * Shared scene overlay container for story scenes.
 * Maintains DOM data-testid markers (e.g. gap-scene-overlay, work-scene-overlay)
 * without drawing any full-screen darkening, bands, vignettes, or smudges.
 *
 * Rules:
 * - Fixed in size (causes 0 layout shift).
 * - aria-hidden="true", pointer-events-none.
 * - Operates on opacity and transform only.
 * - No dark blobs, bands, or tints outside the per-line caption plates.
 */
export function SceneScrim({
  variant = 'top',
  overlayTestId,
  className = '',
}) {
  if (variant === 'line') {
    return <CaptionPlate className={className} />;
  }

  if (variant === 'left') {
    return (
      <div
        aria-hidden="true"
        data-testid={overlayTestId || 'work-scene-overlay'}
        className={`scene-scrim scene-scrim-left pointer-events-none absolute inset-0 z-10 ${className}`}
      />
    );
  }

  if (variant === 'center' || variant === 'hero') {
    return (
      <div
        aria-hidden="true"
        data-testid={overlayTestId || 'hero-scene-overlay'}
        className={`scene-scrim scene-scrim-center pointer-events-none absolute inset-0 z-10 ${className}`}
      />
    );
  }

  if (variant === 'bottom' || variant === 'finish') {
    return (
      <div
        aria-hidden="true"
        data-testid={overlayTestId || 'finish-scene-overlay'}
        className={`scene-scrim scene-scrim-finish pointer-events-none absolute inset-0 z-10 ${className}`}
      />
    );
  }

  // Top variant for S1
  return (
    <div
      aria-hidden="true"
      data-testid={overlayTestId || 'gap-scene-overlay'}
      className={`scene-scrim scene-scrim-top pointer-events-none absolute inset-0 ${className}`}
    />
  );
}

export default SceneScrim;
