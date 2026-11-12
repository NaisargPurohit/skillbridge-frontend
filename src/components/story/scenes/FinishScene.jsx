import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, PlusCircle } from 'lucide-react';
import { Button } from '../../ui/Button.jsx';
import { SceneMedia } from '../SceneMedia.jsx';
import { SceneScrim } from '../SceneScrim.jsx';
import { StoryFooter } from '../StoryFooter.jsx';
import { BRAND_COLORS } from '../../../lib/assets/placeholders.js';
import { gsap } from '../../../lib/gsap/register.js';

/**
 * FinishScene (Scene S9) - Build your bridge.
 *
 * Closing scene linking the narrative back to Scene S1:
 * - Background: SceneMedia for 's9' (crane-up at sunrise) with a soft warm gradient overlay.
 * - The SVG bridge from Scene S1 completes with stroke-draw as the sequence progresses.
 * - Heading 'Build your bridge.' and sub-line 'Real tasks. Verified work. Skills that count.'
 * - Action buttons: 'Create your account' (primary with gentle pulse) and 'Post a task'.
 * - Timeline map: 0 to 0.8 sequence & bridge; 0.5 to 0.8 text; 0.8 to 1.0 buttons.
 * - Viewport fit at 1366x650 and 390x700 with safe mobile padding (pr-14).
 * - Full reduced-motion buildStatic support.
 */
export function FinishScene({ scene, isMobile: _isMobile = false, includeFooter = true }) {
  const rootRef = useRef(null);
  const mediaRef = useRef(null);

  // Expose mediaRef on DOM element for GSAP timeline scrub binding
  useEffect(() => {
    if (rootRef.current) {
      rootRef.current.__finishMedia = mediaRef.current;
    }
  }, []);

  return (
    <div className="finish-scene-container relative w-full">
      {/* 1. Pinned Scene Viewport */}
      <div
        ref={rootRef}
        data-testid="finish-scene"
        className="finish-scene relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-sand pl-4 pr-14 py-4 text-ink selection:bg-teal-soft selection:text-teal sm:px-6 sm:py-6 lg:px-8 lg:py-8"
      >
        {/* Background: SceneMedia for scene s9 with light warm gradient overlay */}
        <div className="absolute inset-0 z-0 h-full w-full pointer-events-none">
          <SceneMedia
            ref={mediaRef}
            sceneId={scene?.manifestId || 's9'}
            className="h-full w-full object-cover"
            altOverride="Illuminated bridge pathway extending into real-world career opportunities and verified alumni paths."
          />
          {/* Shared dark ink scrim overlay ensuring >= 4.5:1 text contrast across footage */}
          <SceneScrim variant="finish" overlayTestId="finish-scene-overlay" />
        </div>

        {/* 2. Content Container: Perfectly centered and sized for viewport fit */}
        <div className="scene-container relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
          {/* Decorative SVG Bridge (Linking back to S1 The Gap) */}
          <div className="finish-bridge-container mb-2 sm:mb-4 w-full max-w-lg sm:max-w-xl">
            <svg
              data-testid="finish-bridge-svg"
              viewBox="200 250 600 170"
              className="w-full h-20 sm:h-28 lg:h-36 drop-shadow-sm overflow-visible"
              aria-hidden="true"
            >
              <defs>
                {/* Dual dark shadow filter for crisp visibility against footage */}
                <filter id="finish-bridge-shadow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#061211" floodOpacity="0.95" />
                  <feDropShadow dx="0" dy="2.5" stdDeviation="4" floodColor="#061211" floodOpacity="0.9" />
                </filter>

                <linearGradient id="finish-bridge-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={BRAND_COLORS.teal} />
                  <stop offset="50%" stopColor={BRAND_COLORS.leaf} />
                  <stop offset="100%" stopColor={BRAND_COLORS.amber} />
                </linearGradient>
              </defs>

              <g filter="url(#finish-bridge-shadow)">
                {/* Primary Bridge Arch Span (identical coordinates to S1) */}
                <path
                  d="M 220 390 Q 500 270 780 390"
                  className="finish-bridge-arch finish-bridge-path"
                  fill="none"
                  stroke="url(#finish-bridge-grad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  pathLength="1000"
                  strokeDasharray="1000"
                  strokeDashoffset="1000"
                />

                {/* Walking Deck */}
                <path
                  d="M 220 396 Q 500 318 780 396"
                  className="finish-bridge-deck finish-bridge-path"
                  fill="none"
                  stroke={BRAND_COLORS.ink}
                  strokeWidth="5"
                  strokeLinecap="round"
                  pathLength="1000"
                  strokeDasharray="1000"
                  strokeDashoffset="1000"
                  opacity="0.9"
                />

                {/* Vertical Suspension Planks */}
                {[260, 310, 360, 410, 460, 500, 540, 590, 640, 690, 740].map((x, i) => {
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
                      className="finish-bridge-plank"
                      stroke={BRAND_COLORS.tealSoft}
                      strokeWidth="3"
                      strokeLinecap="round"
                      style={{ opacity: 0 }}
                    />
                  );
                })}
              </g>
            </svg>
          </div>

          {/* Heading & Sub-line Section (Light Text with subtle shadow on Scrim) */}
          <div className="finish-text-group max-w-2xl">
            <div
              data-testid="finish-eyebrow"
              className="finish-eyebrow mb-2 sm:mb-3 inline-flex items-center gap-1.5 rounded-chip border border-teal-soft/30 bg-ink/80 px-3 py-0.5 text-xs font-semibold text-teal-soft shadow-soft backdrop-blur-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" />
              <span className="[text-shadow:_0_1px_2px_rgba(0,0,0,0.8)]">Your Turn</span>
            </div>

            <h2
              data-testid="finish-heading"
              className="finish-heading font-display text-3xl font-bold tracking-tight text-sand drop-shadow-md [text-shadow:_0_2px_4px_rgba(0,0,0,0.8)] sm:text-5xl lg:text-6xl"
            >
              Build your bridge.
            </h2>

            <p
              data-testid="finish-subline"
              className="finish-subline font-body mt-2 mb-2 sm:mt-3 sm:mb-0 text-base sm:text-xl font-medium text-sand/90 drop-shadow [text-shadow:_0_1px_2px_rgba(0,0,0,0.8)] leading-relaxed"
            >
              Real tasks. Verified work. Skills that count.
            </p>
          </div>

          {/* Call to Action Buttons */}
          <div
            data-testid="finish-buttons-group"
            className="finish-buttons-group mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto"
          >
            <Link to="/register">
              <Button
                variant="primary"
                size="lg"
                data-testid="finish-btn-create-account"
                className="finish-btn-primary shadow-md hover:shadow-lg transition-transform focus-visible:ring-2 focus-visible:ring-teal"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Create your account
              </Button>
            </Link>

            <Link to="/register?role=requester">
              <Button
                variant="secondary"
                size="lg"
                data-testid="finish-btn-post-task"
                className="finish-btn-secondary border border-sand/40 bg-sand/15 text-sand hover:bg-sand/25 hover:text-white transition-transform focus-visible:ring-2 focus-visible:ring-teal"
                leftIcon={<PlusCircle className="h-4 w-4" aria-hidden="true" />}
              >
                Post a task
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Normal Footer After Pinned Scene */}
      {includeFooter && <StoryFooter />}
    </div>
  );
}

/**
 * Builds the GSAP timeline mapping for Scene S9:
 * - 0.00 to 0.80: Background sequence & SVG bridge stroke-draws to completion.
 * - 0.50 to 0.80: Text (heading and sub-line) reveals and settles into place.
 * - 0.80 to 1.00: Action buttons reveal with primary button gently pulsing once.
 */
export function build(ctx) {
  const { timeline, q, reduced } = ctx;
  if (!timeline || !q) return;

  const bridgePaths = q('.finish-bridge-path');
  const bridgePlanks = q('.finish-bridge-plank');
  const textGroup = q('.finish-text-group')[0];
  const buttonsGroup = q('.finish-buttons-group')[0];
  const primaryBtn = q('.finish-btn-primary')[0];

  // If reduced motion is requested, show completed state without animations
  if (reduced) {
    if (bridgePaths && bridgePaths.length) {
      gsap.set(bridgePaths, { strokeDashoffset: 0 });
    }
    if (bridgePlanks && bridgePlanks.length) {
      gsap.set(bridgePlanks, { opacity: 1 });
    }
    if (textGroup) {
      gsap.set(textGroup, { opacity: 1, y: 0, transform: 'none' });
    }
    if (buttonsGroup) {
      gsap.set(buttonsGroup, { opacity: 1, y: 0, transform: 'none' });
    }
    if (primaryBtn) {
      gsap.set(primaryBtn, { scale: 1, transform: 'none' });
    }
    return;
  }

  // Initial states
  if (bridgePaths && bridgePaths.length) {
    gsap.set(bridgePaths, { strokeDashoffset: 1000 });
  }
  if (bridgePlanks && bridgePlanks.length) {
    gsap.set(bridgePlanks, { opacity: 0 });
  }
  if (textGroup) {
    gsap.set(textGroup, { opacity: 0, y: 12 });
  }
  if (buttonsGroup) {
    gsap.set(buttonsGroup, { opacity: 0, y: 10 });
  }

  // 1. Sequence and Bridge Stroke-Draw (0.00 -> 0.80)
  if (bridgePaths && bridgePaths.length) {
    timeline.to(
      bridgePaths,
      {
        strokeDashoffset: 0,
        duration: 0.80,
        ease: 'power2.inOut',
      },
      0.00
    );
  }

  // Planks fade in as bridge connects across (0.40 -> 0.80)
  if (bridgePlanks && bridgePlanks.length) {
    timeline.to(
      bridgePlanks,
      {
        opacity: 1,
        duration: 0.40,
        stagger: 0.03,
        ease: 'power1.out',
      },
      0.40
    );
  }

  // 2. Text reveals and settles into place (0.50 -> 0.80)
  if (textGroup) {
    timeline.to(
      textGroup,
      {
        opacity: 1,
        y: 0,
        duration: 0.30,
        ease: 'power2.out',
      },
      0.50
    );
  }

  // 3. Action buttons reveal (0.80 -> 1.00)
  if (buttonsGroup) {
    timeline.to(
      buttonsGroup,
      {
        opacity: 1,
        y: 0,
        duration: 0.15,
        ease: 'power2.out',
      },
      0.80
    );
  }

  // Primary button gently pulses once (0.90 -> 1.00)
  if (primaryBtn) {
    timeline.to(
      primaryBtn,
      {
        scale: 1.05,
        duration: 0.06,
        yoyo: true,
        repeat: 1,
        ease: 'power1.inOut',
      },
      0.90
    );
  }
}

/**
 * Static layout under prefers-reduced-motion:
 * Shows completed bridge, visible text, visible buttons, and usable footer.
 */
export function buildStatic(ctx) {
  const { q } = ctx;
  if (!q) return;

  const bridgePaths = q('.finish-bridge-path');
  const bridgePlanks = q('.finish-bridge-plank');
  const textGroup = q('.finish-text-group')[0];
  const buttonsGroup = q('.finish-buttons-group')[0];
  const primaryBtn = q('.finish-btn-primary')[0];

  if (bridgePaths && bridgePaths.length) {
    bridgePaths.forEach((path) => {
      path.style.strokeDashoffset = '0';
    });
  }

  if (bridgePlanks && bridgePlanks.length) {
    bridgePlanks.forEach((plank) => {
      plank.style.opacity = '1';
    });
  }

  if (textGroup) {
    textGroup.style.opacity = '1';
    textGroup.style.transform = 'none';
  }

  if (buttonsGroup) {
    buttonsGroup.style.opacity = '1';
    buttonsGroup.style.transform = 'none';
  }

  if (primaryBtn) {
    primaryBtn.style.transform = 'none';
  }
}

FinishScene.build = build;
FinishScene.buildStatic = buildStatic;

export default FinishScene;

