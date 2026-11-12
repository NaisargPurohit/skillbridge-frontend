import React, { useRef, useId } from 'react';
import { SceneMedia } from '../SceneMedia.jsx';
import { SceneScrim } from '../SceneScrim.jsx';
import { useSceneMedia } from '../../../lib/assets/useSceneMedia.js';
import { BRAND_COLORS } from '../../../lib/assets/placeholders.js';
import { User, Users } from 'lucide-react';

/**
 * GapScene (Scene S1: The Gap)
 *
 * Layers (bottom to top):
 * 1. SceneMedia for 'gap' (ScrollSequence or procedural placeholder).
 * 2. Code-drawn SVG overlay with:
 *    - Two bank anchor points positioned with CSS variables (--bank-left-x, --bank-left-y, etc.)
 *    - Markers that pop in with labels 'Asha' and 'Campus club'
 *    - An arch bridge path animated via stroke-dasharray and stroke-dashoffset plus plank marks
 *    - Simple SVG cliffs and water fallback when media is in placeholder mode
 * 3. Text layer (real h2 and paragraphs):
 *    - Line 1: 'Asha has skills.'
 *    - Line 2: 'A campus club has tasks.'
 *    - Line 3: 'Between them, a gap.'
 *    - Final Line: 'SkillBridge builds the bridge.'
 */
export function GapScene({ scene, isMobile, reduced }) {
  const mediaRef = useRef(null);
  const rootRef = useRef(null);
  const media = useSceneMedia(scene?.manifestId || 's1');
  const clipId = useId();

  const isPlaceholder = media?.isPlaceholder ?? true;

  // Expose mediaRef on DOM element for GSAP timeline scrub binding
  React.useEffect(() => {
    if (rootRef.current) {
      rootRef.current.__gapMedia = mediaRef.current;
    }
  }, []);

  // Responsive CSS variables for bank anchor points
  const bankStyles = {
    '--bank-left-x': isMobile ? '16%' : '22%',
    '--bank-left-y': isMobile ? '60%' : '65%',
    '--bank-right-x': isMobile ? '84%' : '78%',
    '--bank-right-y': isMobile ? '60%' : '65%',
  };

  return (
    <div
      ref={rootRef}
      style={bankStyles}
      className="gap-scene relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden bg-sand text-ink selection:bg-teal-soft selection:text-teal"
    >
      {/* 1. Bottom Layer: SceneMedia (ScrollSequence / fallback canvas) */}
      <div className="absolute inset-0 z-0 h-full w-full pointer-events-none">
        <SceneMedia
          ref={mediaRef}
          sceneId={scene?.manifestId || 's1'}
          className="h-full w-full object-cover"
        />
      </div>

      {/* 2. Middle Layer: Code-drawn SVG Overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-15 h-full w-full"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1000 600"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <defs>
            {/* Dual dark outline/shadow filter for bridge stroke on both light water and dark trees */}
            <filter id={`${clipId}-bridge-shadow`} x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#061211" floodOpacity="0.95" />
              <feDropShadow dx="0" dy="2.5" stdDeviation="4" floodColor="#061211" floodOpacity="0.9" />
            </filter>

            <linearGradient id={`${clipId}-bridge-grad`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={BRAND_COLORS.teal} />
              <stop offset="50%" stopColor={BRAND_COLORS.tealSoft} />
              <stop offset="100%" stopColor={BRAND_COLORS.amber} />
            </linearGradient>

            <linearGradient id={`${clipId}-cliff-left`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E2DDD5" />
              <stop offset="100%" stopColor="#C8C0B2" />
            </linearGradient>

            <linearGradient id={`${clipId}-cliff-right`} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2DDD5" />
              <stop offset="100%" stopColor="#C8C0B2" />
            </linearGradient>

            <linearGradient id={`${clipId}-water-grad`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CCFBF1" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0F766E" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* Placeholder cliffs and water: Drawn when media is a placeholder so scene reads clearly */}
          {isPlaceholder && (
            <g className="gap-placeholder-landscape">
              {/* Water chasm below */}
              <path
                d="M 160 480 Q 500 520 840 480 L 840 600 L 160 600 Z"
                fill={`url(#${clipId}-water-grad)`}
              />
              <path
                d="M 220 515 Q 360 500 500 515 T 780 515"
                stroke={BRAND_COLORS.teal}
                strokeWidth="2"
                fill="none"
                opacity="0.35"
              />

              {/* Left cliff (Asha's bank) */}
              <path
                d="M 0 350 L 220 390 L 190 600 L 0 600 Z"
                fill={`url(#${clipId}-cliff-left)`}
                stroke="#B5AC9E"
                strokeWidth="1.5"
              />
              <path
                d="M 0 350 L 220 390"
                stroke={BRAND_COLORS.leaf}
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Right cliff (Campus Club's bank) */}
              <path
                d="M 780 390 L 1000 350 L 1000 600 L 810 600 Z"
                fill={`url(#${clipId}-cliff-right)`}
                stroke="#B5AC9E"
                strokeWidth="1.5"
              />
              <path
                d="M 780 390 L 1000 350"
                stroke={BRAND_COLORS.leaf}
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Bridge Arch Paths (Connecting 220,390 to 780,390) with dark outline/shadow */}
          <g className="gap-bridge-group" filter={`url(#${clipId}-bridge-shadow)`}>
            {/* Primary Arch Span */}
            <path
              d="M 220 390 Q 500 270 780 390"
              className="gap-bridge-arch gap-bridge-path"
              fill="none"
              stroke={`url(#${clipId}-bridge-grad)`}
              strokeWidth="7"
              strokeLinecap="round"
              pathLength="1000"
              strokeDasharray="1000"
              strokeDashoffset={reduced ? '0' : '1000'}
            />

            {/* Bridge Walking Deck */}
            <path
              d="M 220 396 Q 500 318 780 396"
              className="gap-bridge-deck gap-bridge-path"
              fill="none"
              stroke={BRAND_COLORS.ink}
              strokeWidth="5"
              strokeLinecap="round"
              pathLength="1000"
              strokeDasharray="1000"
              strokeDashoffset={reduced ? '0' : '1000'}
              opacity={reduced ? '0.9' : '0.9'}
            />

            {/* Vertical Planks / Suspension Cables */}
            {[260, 310, 360, 410, 460, 500, 540, 590, 640, 690, 740].map((x, i) => {
              // Quadratic curve calculation for arch and deck
              const t = (x - 220) / (780 - 220);
              const archY = (1 - t) * (1 - t) * 390 + 2 * (1 - t) * t * 270 + t * t * 390;
              const deckY = (1 - t) * (1 - t) * 396 + 2 * (1 - t) * t * 318 + t * t * 396;
              return (
                <line
                  key={i}
                  x1={x}
                  y1={archY}
                  x2={x}
                  y2={deckY + 4}
                  className="gap-bridge-plank"
                  stroke={BRAND_COLORS.tealSoft}
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity={reduced ? 1 : 0}
                />
              );
            })}
          </g>
        </svg>
      </div>

      {/* Shared dark ink scrim layer behind text area ensuring >= 4.5:1 text contrast across footage */}
      <SceneScrim variant="top" overlayTestId="gap-scene-overlay" className="z-10" />

      {/* Bank Markers with High-Contrast Labels on Dark Ink Badge - positioned above scrim */}
      <div
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        aria-hidden="true"
      >
        {/* Left Marker: Asha */}
        <div
          style={{ left: 'var(--bank-left-x)', top: 'var(--bank-left-y)' }}
          className="gap-marker gap-marker-asha absolute -translate-x-1/2 -translate-y-full pb-3 text-center"
        >
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1.5 rounded-chip border border-teal/40 bg-ink/95 px-3 py-1 text-xs font-bold text-sand shadow-soft backdrop-blur-sm">
              <User className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" />
              <span className="[text-shadow:_0_1px_2px_rgba(0,0,0,0.8)]">Asha</span>
            </div>
            <div className="relative mt-1 flex h-4 w-4 items-center justify-center">
              <span className="absolute h-3 w-3 rounded-full bg-teal ring-2 ring-ink/80 shadow-md" />
              <span className="absolute h-full w-full animate-ping rounded-full bg-teal opacity-60" />
            </div>
          </div>
        </div>

        {/* Right Marker: Campus Club */}
        <div
          style={{ left: 'var(--bank-right-x)', top: 'var(--bank-right-y)' }}
          className="gap-marker gap-marker-club absolute -translate-x-1/2 -translate-y-full pb-3 text-center"
        >
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1.5 rounded-chip border border-amber/40 bg-ink/95 px-3 py-1 text-xs font-bold text-sand shadow-soft backdrop-blur-sm">
              <Users className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
              <span className="[text-shadow:_0_1px_2px_rgba(0,0,0,0.8)]">Campus club</span>
            </div>
            <div className="relative mt-1 flex h-4 w-4 items-center justify-center">
              <span className="absolute h-3 w-3 rounded-full bg-amber ring-2 ring-ink/80 shadow-md" />
              <span className="absolute h-full w-full animate-ping rounded-full bg-amber opacity-60" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Top Layer: Text Layer (Real H2 and Paragraphs, Light Text on Scrim) */}
      <div className="gap-text-layer relative z-20 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-start pl-4 pr-14 pt-14 text-center sm:px-6 sm:pt-16 lg:px-8">
        {/* Eyebrow badge */}
        <div className="mb-3 inline-flex items-center gap-2 rounded-chip border border-teal-soft/30 bg-ink/90 px-3.5 py-1 text-xs font-semibold text-teal-soft shadow-soft backdrop-blur-sm sm:mb-4">
          <span className="[text-shadow:_0_1px_2px_rgba(0,0,0,0.8)]">The Real-World Disconnect</span>
        </div>

        {reduced ? (
          /* Reduced Motion: All four lines stacked and fully readable with light text and subtle shadow */
          <div className="gap-lines-stacked flex flex-col items-center gap-2 sm:gap-2.5">
            <h2 className="gap-line gap-line-1 font-display text-2xl font-bold tracking-tight text-sand drop-shadow-md [text-shadow:_0_2px_4px_rgba(0,0,0,0.9),_0_1px_2px_rgba(0,0,0,0.8)] sm:text-3xl">
              Asha has skills.
            </h2>
            <p className="gap-line gap-line-2 font-body text-lg font-medium text-sand/90 drop-shadow-md [text-shadow:_0_2px_4px_rgba(0,0,0,0.9),_0_1px_2px_rgba(0,0,0,0.8)] sm:text-2xl">
              A campus club has tasks.
            </p>
            <p className="gap-line gap-line-3 font-body text-lg font-semibold text-sand drop-shadow-md [text-shadow:_0_2px_4px_rgba(0,0,0,0.9),_0_1px_2px_rgba(0,0,0,0.8)] sm:text-2xl">
              Between them, a gap.
            </p>
            <p className="gap-line gap-line-4 font-display text-2xl font-bold tracking-tight text-sand drop-shadow-md [text-shadow:_0_2px_4px_rgba(0,0,0,0.9),_0_1px_2px_rgba(0,0,0,0.8)] sm:text-3xl">
              SkillBridge builds the bridge.
            </p>
          </div>
        ) : (
          /* Scrubbed Story Stage: Lines fade and rise in sequence into stage with light text and subtle shadow */
          <div className="gap-stage relative flex h-32 w-full max-w-3xl items-center justify-center sm:h-36">
            <h2 className="gap-line gap-line-1 absolute font-display text-3xl font-bold tracking-tight text-sand drop-shadow-md [text-shadow:_0_2px_4px_rgba(0,0,0,0.9),_0_1px_2px_rgba(0,0,0,0.8)] sm:text-5xl md:text-6xl">
              Asha has skills.
            </h2>
            <p className="gap-line gap-line-2 absolute font-body text-2xl font-medium text-sand/90 drop-shadow-md [text-shadow:_0_2px_4px_rgba(0,0,0,0.9),_0_1px_2px_rgba(0,0,0,0.8)] sm:text-4xl md:text-5xl">
              A campus club has tasks.
            </p>
            <p className="gap-line gap-line-3 absolute font-body text-2xl font-semibold text-sand drop-shadow-md [text-shadow:_0_2px_4px_rgba(0,0,0,0.9),_0_1px_2px_rgba(0,0,0,0.8)] sm:text-4xl md:text-5xl">
              Between them, a gap.
            </p>
            <p className="gap-line gap-line-4 absolute font-display text-3xl font-bold tracking-tight text-sand drop-shadow-md [text-shadow:_0_2px_4px_rgba(0,0,0,0.9),_0_1px_2px_rgba(0,0,0,0.8)] sm:text-5xl md:text-6xl">
              SkillBridge builds the bridge.
            </p>
          </div>
        )}
      </div>

      {/* Subtle bottom indicator spacer */}
      <div className="relative z-10 h-8" aria-hidden="true" />
    </div>
  );
}

/**
 * Builds the GSAP timeline mapping for Scene S1:
 * - 0 to 1 drives sequence frame index.
 * - 0.08 to 0.28: Line 1 ('Asha has skills.')
 * - 0.28 to 0.50: Line 2 ('A campus club has tasks.') + markers ('Asha' & 'Campus club') pop in + bridge arch spans across.
 * - 0.50 to 0.68: Line 3 ('Between them, a gap.') + bridge deck traces across.
 * - 0.68 to 0.95: Planks illuminate across the bridge, and final line ('SkillBridge builds the bridge.') appears.
 * - 0.95 to 1.00: Hold final state.
 *
 * @param {object} ctx GSAP context object
 */
export function build(ctx) {
  const { timeline, q, root } = ctx;
  if (!timeline) return;

  const line1 = q('.gap-line-1');
  const line2 = q('.gap-line-2');
  const line3 = q('.gap-line-3');
  const line4 = q('.gap-line-4');
  const markers = q('.gap-marker');
  const bridgeArch = q('.gap-bridge-arch');
  const bridgeDeck = q('.gap-bridge-deck');
  const bridgePaths = q('.gap-bridge-path');
  const bridgePlanks = q('.gap-bridge-plank');

  // Set initial states
  ctx.gsap.set([line1, line2, line3, line4], { opacity: 0, y: 24 });
  ctx.gsap.set(markers, { opacity: 0, scale: 0 });
  ctx.gsap.set(bridgePaths, { strokeDashoffset: 1000 });
  ctx.gsap.set(bridgePlanks, { opacity: 0 });

  // 0 to 1: Drives sequence frame index
  const seqProxy = { p: 0 };
  const gapEl = q('.gap-scene')[0] || root;
  timeline.to(
    seqProxy,
    {
      p: 1,
      ease: 'none',
      duration: 1,
      onUpdate: () => {
        const media = gapEl?.__gapMedia;
        if (media && typeof media.setProgress === 'function') {
          media.setProgress(seqProxy.p);
        }
      },
    },
    0
  );

  // 1. Line 1: 0.08 to 0.28
  timeline.fromTo(
    line1,
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, ease: 'power2.out', duration: 0.08 },
    0.08
  );
  timeline.to(
    line1,
    { opacity: 0, y: -16, ease: 'power2.in', duration: 0.06 },
    0.22
  );

  // 2. Line 2 and Markers: 0.28 to 0.50
  timeline.fromTo(
    line2,
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, ease: 'power2.out', duration: 0.08 },
    0.28
  );
  timeline.fromTo(
    markers,
    { opacity: 0, scale: 0 },
    { opacity: 1, scale: 1, stagger: 0.04, ease: 'back.out(1.5)', duration: 0.1 },
    0.28
  );
  timeline.to(
    line2,
    { opacity: 0, y: -16, ease: 'power2.in', duration: 0.06 },
    0.44
  );

  // Bridge Arch begins spanning at 0.28 so it is clearly visible at 0.40 and 0.60
  timeline.to(
    bridgeArch,
    { strokeDashoffset: 0, ease: 'power1.inOut', duration: 0.22 },
    0.28
  );

  // 3. Line 3: 0.50 to 0.68
  timeline.fromTo(
    line3,
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, ease: 'power2.out', duration: 0.08 },
    0.50
  );
  timeline.to(
    line3,
    { opacity: 0, y: -16, ease: 'power2.in', duration: 0.06 },
    0.62
  );

  // 4. Bridge walking deck completes, vertical suspension planks fade in, and Final line appears
  timeline.to(
    bridgeDeck,
    { strokeDashoffset: 0, ease: 'power1.inOut', duration: 0.24 },
    0.48
  );
  timeline.to(
    bridgePlanks,
    { opacity: 1, stagger: 0.015, ease: 'power1.out', duration: 0.18 },
    0.68
  );
  timeline.fromTo(
    line4,
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, ease: 'power2.out', duration: 0.12 },
    0.72
  );

  // 0.95 to 1.00: Natural hold
}

/**
 * Static layout under prefers-reduced-motion.
 *
 * @param {object} ctx GSAP context object
 */
export function buildStatic(ctx) {
  const { q } = ctx;
  if (!q) return;

  const lines = q('.gap-line');
  const markers = q('.gap-marker');
  const bridgePaths = q('.gap-bridge-path');
  const bridgePlanks = q('.gap-bridge-plank');

  if (lines) {
    lines.forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }
  if (markers) {
    markers.forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }
  if (bridgePaths) {
    bridgePaths.forEach((el) => {
      el.style.strokeDashoffset = '0';
    });
  }
  if (bridgePlanks) {
    bridgePlanks.forEach((el) => {
      el.style.opacity = '1';
    });
  }
}

GapScene.build = build;
GapScene.buildStatic = buildStatic;

export default GapScene;
