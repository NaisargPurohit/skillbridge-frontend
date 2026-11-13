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
  reduced = false,
}) {
  if (variant === 'left') {
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-left pointer-events-none absolute inset-0 z-10 flex items-start justify-start ${className}`}
      >
        {/* Soft, feathered radial gradient centered on left text block, fading to 0 at edge */}
        <div
          data-testid={overlayTestId || 'work-scene-overlay'}
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(11, 31, 29, 0.45) 0%, rgba(11, 31, 29, 0.28) 45%, rgba(11, 31, 29, 0.10) 70%, rgba(11, 31, 29, 0) 100%)',
          }}
          className="work-scene-overlay pointer-events-none absolute top-16 left-4 sm:left-12 h-[340px] w-[90%] max-w-[560px]"
        />
      </div>
    );
  }

  if (variant === 'center' || variant === 'hero') {
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-center pointer-events-none absolute inset-0 z-10 flex items-center justify-center ${className}`}
      >
        {/* Soft, feathered radial gradient centered on hero headline and actions, fading to 0 at edge */}
        <div
          data-testid={overlayTestId || 'hero-scene-overlay'}
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(11, 31, 29, 0.45) 0%, rgba(11, 31, 29, 0.28) 45%, rgba(11, 31, 29, 0.08) 70%, rgba(11, 31, 29, 0) 100%)',
          }}
          className="hero-scene-overlay pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[380px] w-[92%] max-w-[880px]"
        />
      </div>
    );
  }

  if (variant === 'bottom' || variant === 'finish') {
    return (
      <div
        aria-hidden="true"
        className={`scene-scrim scene-scrim-finish pointer-events-none absolute inset-0 z-10 flex items-end justify-center ${className}`}
      >
        {/* Soft, feathered radial gradient centered on bottom text block, fading to 0 at edge */}
        <div
          data-testid={overlayTestId || 'finish-scene-overlay'}
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(11, 31, 29, 0.45) 0%, rgba(11, 31, 29, 0.28) 45%, rgba(11, 31, 29, 0.08) 70%, rgba(11, 31, 29, 0) 100%)',
          }}
          className="finish-scene-overlay pointer-events-none absolute bottom-8 sm:bottom-12 left-1/2 -translate-x-1/2 h-[260px] w-[92%] max-w-[820px]"
        />
      </div>
    );
  }

  // Default: 'top' (Scene S1 The Gap)
  return (
    <div
      aria-hidden="true"
      className={`scene-scrim scene-scrim-top pointer-events-none absolute inset-0 z-5 flex items-start justify-center ${className}`}
    >
      {/* Soft, feathered radial or elliptical gradient centred on text block, only slightly larger than the text (~15-25%), fading to fully transparent at its edge */}
      <div
        data-testid={overlayTestId || 'gap-scene-overlay'}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(11, 31, 29, 0.65) 0%, rgba(11, 31, 29, 0.62) 60%, rgba(11, 31, 29, 0.45) 80%, rgba(11, 31, 29, 0.18) 92%, rgba(11, 31, 29, 0) 100%)',
        }}
        className={`gap-scene-overlay pointer-events-none absolute ${
          reduced
            ? 'top-[95px] h-[255px] sm:top-[95px] sm:h-[245px]'
            : 'top-[105px] h-[170px] sm:top-[100px] sm:h-[190px]'
        } w-[96%] max-w-[940px]`}
      />
    </div>
  );
}

export default SceneScrim;
