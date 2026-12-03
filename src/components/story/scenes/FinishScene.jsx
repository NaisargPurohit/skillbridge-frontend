import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, PlusCircle } from 'lucide-react';
import { Button } from '../../ui/Button.jsx';
import { SceneMedia } from '../SceneMedia.jsx';
import { StoryFooter } from '../StoryFooter.jsx';
import { SceneScrim, CaptionPlate } from '../SceneScrim.jsx';
import { useSceneMedia } from '../../../lib/assets/useSceneMedia.js';
import { BRAND_COLORS } from '../../../lib/assets/placeholders.js';
import { gsap } from '../../../lib/gsap/register.js';

/**
 * FinishScene (Scene S9) - Build your bridge.
 *
 * Closing scene linking the narrative back to Scene S1:
 * - Background: SceneMedia for 's9' (real footage crane-up at sunrise ending on finished bridge)
 *   shown at full strength without heavy full-frame wash.
 * - CaptionPlate behind each text line (eyebrow, heading, sub-line) and button group plate.
 * - Large code-drawn SVG arc is omitted when real footage is present; rendered only in placeholder mode.
 * - Text block positioned in the upper third, leaving the lower two-thirds for the real finished bridge.
 * - Action buttons: 'Create your account' (primary with gentle pulse) and 'Post a task'.
 * - Timeline map: 0 to 1 sequence scrub; 0.5 to 0.8 text; 0.8 to 1.0 buttons.
 * - Viewport fit at 1366x650 and 390x700 with safe mobile padding (pr-14).
 * - Full reduced-motion buildStatic support.
 */
export function FinishScene({ scene, isMobile: _isMobile = false, reduced = false, includeFooter = true }) {
  const rootRef = useRef(null);
  const mediaRef = useRef(null);
  const media = useSceneMedia(scene?.manifestId || 's9');

  const isPlaceholder = Boolean(media?.isPlaceholder);
  const isPlaceholderPoster = media?.type === 'poster' && (!media?.poster || isPlaceholder);
  const showSvgBridge = isPlaceholder || isPlaceholderPoster;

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
        className="finish-scene relative flex min-h-screen w-full flex-col justify-start overflow-hidden bg-sand dark:bg-surface-page pl-4 pr-14 pt-10 sm:pt-14 lg:pt-18 text-ink dark:text-surface-heading selection:bg-teal-soft selection:text-teal sm:px-6 lg:px-8"
      >
        {/* Background: SceneMedia for scene s9 at full strength */}
        <div className="absolute inset-0 z-0 h-full w-full pointer-events-none">
          <SceneMedia
            ref={mediaRef}
            sceneId={scene?.manifestId || 's9'}
            className="h-full w-full object-cover"
            altOverride="Illuminated bridge pathway extending into real-world career opportunities and verified alumni paths."
          />
        </div>

        {/* SceneScrim hook: transparent overlay preserving test hooks without darkening footage */}
        <SceneScrim
          variant="finish"
          overlayTestId="finish-scene-overlay"
          reduced={reduced}
        />

        {/* 2. Content Container: Positioned in upper third of viewport */}
        <div className="scene-container relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center">
          {/* Decorative SVG Bridge (Linking back to S1 The Gap): Shown ONLY in placeholder mode */}
          {showSvgBridge && (
            <div className="finish-bridge-container mb-2 sm:mb-4 w-full max-w-lg sm:max-w-xl">
              <svg
                data-testid="finish-bridge-svg"
                viewBox="200 250 600 170"
                className="w-full h-20 sm:h-28 lg:h-36 drop-shadow-sm overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="finish-bridge-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={BRAND_COLORS.amber} />
                    <stop offset="50%" stopColor={BRAND_COLORS.leaf} />
                    <stop offset="100%" stopColor={BRAND_COLORS.teal} />
                  </linearGradient>
                </defs>

                {/* Primary Bridge Arch Span */}
                <path
                  d="M 220 390 Q 500 270 780 390"
                  className="finish-bridge-arch finish-bridge-path"
                  fill="none"
                  stroke="url(#finish-bridge-grad)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  pathLength="1000"
                  strokeDasharray="1000"
                  strokeDashoffset={reduced ? 0 : 1000}
                />

                {/* Walking Deck */}
                <path
                  d="M 220 396 Q 500 318 780 396"
                  className="finish-bridge-deck finish-bridge-path"
                  fill="none"
                  stroke={BRAND_COLORS.ink}
                  strokeWidth="4"
                  strokeLinecap="round"
                  pathLength="1000"
                  strokeDasharray="1000"
                  strokeDashoffset={reduced ? 0 : 1000}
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
                      stroke={BRAND_COLORS.teal}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      style={{ opacity: reduced ? 1 : 0 }}
                    />
                  );
                })}
              </svg>
            </div>
          )}

          {/* Heading & Sub-line Section with CaptionPlates */}
          <div className="finish-text-group max-w-2xl flex flex-col items-center">
            {/* Eyebrow chip */}
            <div
              data-testid="finish-eyebrow"
              className="finish-eyebrow mb-3 sm:mb-4 inline-flex items-center gap-2 rounded-chip border border-teal-soft/30 bg-ink/90 px-3.5 py-1 text-xs font-semibold text-teal-soft shadow-soft backdrop-blur-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" />
              <span className="[text-shadow:_0_1px_2px_rgba(0,0,0,0.8)] text-teal-soft">Your Turn</span>
            </div>

            {/* Heading: Build your bridge. */}
            <h2
              data-testid="finish-heading"
              className="finish-heading relative inline-block w-fit isolate font-display text-3xl font-bold tracking-tight text-sand story-text-legible sm:text-5xl lg:text-6xl"
            >
              <CaptionPlate className="finish-caption-plate" />
              Build your bridge.
            </h2>

            {/* Sub-line */}
            <p
              data-testid="finish-subline"
              className="finish-subline relative inline-block w-fit isolate font-body mt-3 sm:mt-4 text-base sm:text-xl font-medium text-sand story-text-legible leading-relaxed"
            >
              <CaptionPlate className="finish-caption-plate" insetX="-inset-x-4 sm:-inset-x-5" insetY="-inset-y-1.5 sm:-inset-y-2" />
              Real tasks. Verified work. Skills that count.
            </p>
          </div>

          {/* Call to Action Buttons on Frosted Plate */}
          <div
            data-testid="finish-buttons-group"
            className="finish-buttons-group mt-5 sm:mt-7 relative inline-flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 p-2 sm:p-2.5 rounded-[22px] bg-ink/80 border border-white/10 shadow-lg backdrop-blur-md"
            aria-hidden={reduced ? 'false' : 'true'}
          >
            <Link
              to="/register"
              tabIndex={reduced ? 0 : -1}
              aria-hidden={reduced ? 'false' : 'true'}
              className="finish-btn-link focus:outline-none"
            >
              <Button
                variant="primary"
                size="lg"
                data-testid="finish-btn-create-account"
                tabIndex={reduced ? 0 : -1}
                aria-hidden={reduced ? 'false' : 'true'}
                className="finish-btn-primary shadow-md hover:shadow-lg transition-transform focus-visible:ring-2 focus-visible:ring-teal border border-teal-soft/30"
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
              >
                Create your account
              </Button>
            </Link>

            <Link
              to="/register?role=requester"
              tabIndex={reduced ? 0 : -1}
              aria-hidden={reduced ? 'false' : 'true'}
              className="finish-btn-link focus:outline-none"
            >
              <Button
                variant="secondary"
                size="lg"
                data-testid="finish-btn-post-task"
                tabIndex={reduced ? 0 : -1}
                aria-hidden={reduced ? 'false' : 'true'}
                className="finish-btn-secondary hover:bg-teal-soft/80 transition-transform focus-visible:ring-2 focus-visible:ring-teal border border-teal/30"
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
 * - 0.00 to 1.00: Background sequence scrubs to completion.
 * - 0.00 to 0.80: SVG bridge stroke-draws if in placeholder mode.
 * - 0.50 to 0.80: Text (heading and sub-line) reveals and settles into place.
 * - 0.80 to 1.00: Action buttons reveal and become accessible; primary button pulses gently at 0.90-1.00.
 */
export function build(ctx) {
  const { timeline, q, root, reduced } = ctx;
  if (!timeline || !q) return;

  const bridgePaths = q('.finish-bridge-path');
  const bridgePlanks = q('.finish-bridge-plank');
  const eyebrowEl = q('.finish-eyebrow')[0];
  const textGroup = q('.finish-text-group')[0];
  const buttonsGroup = q('.finish-buttons-group')[0];
  const primaryBtn = q('.finish-btn-primary')[0];
  const buttonsFocusables = q('.finish-buttons-group a, .finish-buttons-group button');
  const finishEl = q('.finish-scene')[0] || root;

  const updateButtonsAccessibility = (isRevealed) => {
    if (buttonsGroup) {
      buttonsGroup.setAttribute('aria-hidden', isRevealed ? 'false' : 'true');
    }
    if (buttonsFocusables && buttonsFocusables.length) {
      buttonsFocusables.forEach((el) => {
        el.setAttribute('tabindex', isRevealed ? '0' : '-1');
        el.setAttribute('aria-hidden', isRevealed ? 'false' : 'true');
      });
    }
  };

  // If reduced motion is requested, show completed state without animations
  if (reduced) {
    if (bridgePaths && bridgePaths.length) {
      gsap.set(bridgePaths, { strokeDashoffset: 0 });
    }
    if (bridgePlanks && bridgePlanks.length) {
      gsap.set(bridgePlanks, { opacity: 1 });
    }
    if (eyebrowEl) {
      gsap.set(eyebrowEl, { opacity: 1, y: 0, transform: 'none' });
    }
    if (textGroup) {
      gsap.set(textGroup, { opacity: 1, y: 0, transform: 'none' });
    }
    if (buttonsGroup) {
      gsap.set(buttonsGroup, { opacity: 1, y: 0, visibility: 'visible', transform: 'none' });
    }
    if (primaryBtn) {
      gsap.set(primaryBtn, { scale: 1, transform: 'none' });
    }
    updateButtonsAccessibility(true);
    return;
  }

  // Initial states
  if (bridgePaths && bridgePaths.length) {
    gsap.set(bridgePaths, { strokeDashoffset: 1000 });
  }
  if (bridgePlanks && bridgePlanks.length) {
    gsap.set(bridgePlanks, { opacity: 0 });
  }
  if (eyebrowEl) {
    gsap.set(eyebrowEl, { opacity: 0, y: 10 });
  }
  if (textGroup) {
    gsap.set(textGroup, { opacity: 0, y: 12 });
  }
  if (buttonsGroup) {
    gsap.set(buttonsGroup, { opacity: 0, y: 10, visibility: 'hidden' });
  }
  updateButtonsAccessibility(false);

  // 0. Drives sequence frame index (0.00 -> 1.00)
  const seqProxy = { p: 0 };
  timeline.to(
    seqProxy,
    {
      p: 1,
      ease: 'none',
      duration: 1,
      onUpdate: () => {
        const p = seqProxy.p;
        const media = finishEl?.__finishMedia || ctx.media;
        if (media && typeof media.setProgress === 'function') {
          media.setProgress(p);
        }
        const isRevealed = p >= 0.80;
        updateButtonsAccessibility(isRevealed);
        if (buttonsGroup) {
          buttonsGroup.style.visibility = isRevealed ? 'visible' : (p > 0.65 ? 'visible' : 'hidden');
        }
      },
    },
    0
  );

  // 1. Sequence and Bridge Stroke-Draw (0.00 -> 0.80) for placeholder bridge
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

  // 2. Eyebrow badge reveals early (0.10 -> 0.30)
  if (eyebrowEl) {
    timeline.to(
      eyebrowEl,
      {
        opacity: 1,
        y: 0,
        duration: 0.20,
        ease: 'power2.out',
      },
      0.10
    );
  }

  // 3. Text reveals and settles into place by 0.50 (0.25 -> 0.50)
  if (textGroup) {
    timeline.to(
      textGroup,
      {
        opacity: 1,
        y: 0,
        duration: 0.25,
        ease: 'power2.out',
      },
      0.25
    );
  }

  // 4. Action buttons reveal by 0.80 (0.65 -> 0.80)
  if (buttonsGroup) {
    timeline.to(
      buttonsGroup,
      {
        opacity: 1,
        y: 0,
        visibility: 'visible',
        duration: 0.15,
        ease: 'power2.out',
        onStart: () => updateButtonsAccessibility(true),
        onReverseComplete: () => updateButtonsAccessibility(false),
      },
      0.65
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
 * Shows completed bridge (if in placeholder mode), visible text, visible buttons, and usable footer.
 */
export function buildStatic(ctx) {
  const { q } = ctx;
  if (!q) return;

  const bridgePaths = q('.finish-bridge-path');
  const bridgePlanks = q('.finish-bridge-plank');
  const eyebrowEl = q('.finish-eyebrow')[0];
  const textGroup = q('.finish-text-group')[0];
  const buttonsGroup = q('.finish-buttons-group')[0];
  const primaryBtn = q('.finish-btn-primary')[0];
  const buttonsFocusables = q('.finish-buttons-group a, .finish-buttons-group button');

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

  if (eyebrowEl) {
    eyebrowEl.style.opacity = '1';
    eyebrowEl.style.transform = 'none';
  }

  if (textGroup) {
    textGroup.style.opacity = '1';
    textGroup.style.transform = 'none';
  }

  if (buttonsGroup) {
    buttonsGroup.style.opacity = '1';
    buttonsGroup.style.visibility = 'visible';
    buttonsGroup.style.transform = 'none';
    buttonsGroup.setAttribute('aria-hidden', 'false');
  }

  if (buttonsFocusables && buttonsFocusables.length) {
    buttonsFocusables.forEach((el) => {
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-hidden', 'false');
    });
  }

  if (primaryBtn) {
    primaryBtn.style.transform = 'none';
  }
}

FinishScene.build = build;
FinishScene.buildStatic = buildStatic;

export default FinishScene;

