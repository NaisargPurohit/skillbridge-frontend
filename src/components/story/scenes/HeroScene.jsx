import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../ui/Button.jsx';
import { GetStartedButton } from '../../ui/GetStartedButton.jsx';
import { ElegantButton } from '../../ui/ElegantButton.jsx';
import { SkipLink } from '../../ui/SkipLink.jsx';
import { ThemeSwitch } from '../../ui/ThemeSwitch.jsx';
import { LoopVideo } from '../LoopVideo.jsx';
import { SceneScrim, CaptionPlate } from '../SceneScrim.jsx';
import { splitText } from '../../../lib/gsap/splitText.js';
import { useMotion } from '../../../lib/gsap/motionPrefs.js';
import { useLenis } from '../../../lib/scroll/ScrollProvider.jsx';
import { useSceneMedia } from '../../../lib/assets/useSceneMedia.js';
import { BRAND_COLORS } from '../../../lib/assets/placeholders.js';
import { Sparkles, ChevronDown } from 'lucide-react';

/**
 * HeroNavbar provides accessible navigation on the dark ink hero background.
 */
export function HeroNavbar({ className = '' }) {
  return (
    <nav
      aria-label="Main Navigation"
      className={`mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8 ${className}`}
    >
      {/* Brand Logo */}
      <Link
        to="/"
        className="flex items-center gap-2 rounded-card p-1 text-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-chip bg-teal text-sand shadow-soft">
          <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
        </div>
        <span className="font-display text-sm sm:text-xl font-bold tracking-tight text-sand">
          SkillBridge
        </span>
      </Link>

      {/* Auth Actions & Theme Switch */}
      <div className="flex items-center gap-1 sm:gap-3">
        <div className="w-[56px] sm:w-[68px] flex justify-end">
          <ThemeSwitch className="scale-[0.82] sm:scale-100 origin-right" />
        </div>
        <Link to="/login">
          <Button
            variant="ghost-light"
            size="sm"
            className="px-2 sm:px-3 text-sand font-medium hover:text-white hover:bg-white/10 hover:border-sand/50"
          >
            Login
          </Button>
        </Link>
        <Link to="/register">
          <Button variant="primary" size="sm" className="px-2 sm:px-3">
            Sign up
          </Button>
        </Link>
      </div>
    </nav>
  );
}

/**
 * HeroScene (S0)
 *
 * Rules:
 * - Dark ink background (#0B1F1D).
 * - Hero LoopVideo background with gradient placeholder fallback.
 * - Real hero loop (s0) with sunlight corridor footage shown at full strength.
 * - No full-frame dark wash overlay (footage preserved at 100%).
 * - CaptionPlate behind eyebrow, headline, sub-line and frosted plate behind buttons.
 * - SceneScrim variant="hero" preserving DOM overlay marker.
 * - The ONLY <h1> on the entire page: 'Skills meet real work.'
 * - Contains an <h2> tag to satisfy the requirement that every scene has an h2.
 * - Line-by-line / word reveal with SplitText.
 * - Subtle parallax on the background.
 * - Two CTA buttons ('Get started', 'See how it works') and a scroll hint.
 * - Navbar with logo, Login and Sign up.
 */
export function HeroScene({ scene, _scene, _isMobile, reduced, renderNavbar = true }) {
  const headlineRef = useRef(null);
  const splitRef = useRef(null);
  const { reduced: systemReduced } = useMotion();
  const isReduced = reduced ?? systemReduced;
  const { scrollTo } = useLenis();
  const media = useSceneMedia(scene?.manifestId || 's0');

  // Intro reveal with SplitText when not under reduced motion
  useEffect(() => {
    if (isReduced) return;
    const headline = headlineRef.current;
    if (!headline) return;

    try {
      const split = splitText(headline);
      splitRef.current = split;

      // Animate line/word reveal
      if (split && split.words && split.words.length > 0) {
        // Hide initial state before animating
        split.words.forEach((w) => {
          w.style.opacity = '0';
          w.style.transform = 'translateY(30px)';
        });

        const timer = setTimeout(() => {
          split.words.forEach((w, i) => {
            w.style.transition = `opacity 0.6s ease ${i * 0.08}s, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${i * 0.08}s`;
            w.style.opacity = '1';
            w.style.transform = 'translateY(0)';
          });
        }, 100);

        return () => {
          clearTimeout(timer);
          split.revert();
          splitRef.current = null;
        };
      }
    } catch {
      // Graceful fallback to static DOM text
    }
  }, [isReduced]);

  const handleSeeHowItWorks = () => {
    scrollTo('#gap', { offset: 0, duration: 1.2 });
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-ink text-sand">
      {/* Background Media with Parallax container */}
      <div
        className="hero-bg pointer-events-none absolute inset-0 z-0 h-[120%] w-full"
        aria-hidden="true"
      >
        <LoopVideo
          sceneId="s0"
          mp4={media.mp4 || '/story/s0/loop.mp4'}
          webm={media.webm || '/story/s0/loop.webm'}
          poster={media.poster || '/story/s0/poster.webp'}
          alt={media.alt || 'Sunlight drifting through a campus corridor'}
          bg={media.bg || BRAND_COLORS.ink}
          focal={media.focal || [0.5, 0.5]}
          isPlaceholder={media.isPlaceholder}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Shared SceneScrim container */}
      <SceneScrim variant="hero" overlayTestId="hero-scene-overlay" reduced={isReduced} />

      {/* Navbar with logo, Login and Sign up (or spacer when rendered by LandingPage) */}
      {renderNavbar ? (
        <header className="hero-navbar relative z-20 w-full border-b border-sand/10 bg-ink/85 backdrop-blur-md">
          <SkipLink targetId="main-content" />
          <HeroNavbar />
        </header>
      ) : (
        <div className="h-16 shrink-0" aria-hidden="true" />
      )}

      {/* Main Hero Content */}
      <div className="hero-content relative z-10 mx-auto flex max-w-5xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
        {/* Mandatory scene H2 (eyebrow badge) */}
        <h2
          data-testid="hero-eyebrow"
          className="hero-eyebrow mb-6 inline-flex items-center gap-2 rounded-chip border border-teal-soft/30 bg-ink/85 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-teal-soft shadow-soft backdrop-blur-sm"
        >
          <Sparkles className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" />
          <span className="[text-shadow:_0_1px_2px_rgba(0,0,0,0.8)] text-teal-soft">Campus Micro-Work Platform</span>
        </h2>

        {/* The ONLY <h1> on the page */}
        <div className="relative inline-block w-fit isolate">
          <CaptionPlate className="hero-caption-plate" />
          <h1
            ref={headlineRef}
            data-testid="hero-heading"
            className="hero-heading font-display text-4xl font-extrabold tracking-tight text-sand story-text-legible sm:text-6xl md:text-7xl"
          >
            Skills meet real work.
          </h1>
        </div>

        {/* One-line sub-headline */}
        <div className="relative inline-block w-fit isolate mx-auto mt-6 max-w-2xl">
          <CaptionPlate
            className="hero-caption-plate"
            insetX="-inset-x-4 sm:-inset-x-5"
            insetY="-inset-y-1.5 sm:-inset-y-2"
          />
          <p
            data-testid="hero-subline"
            className="hero-subline font-body text-base font-medium leading-relaxed text-sand story-text-legible sm:text-xl"
          >
            Complete fixed-scope campus micro-tasks, earn virtual SkillCoins, and build your verified Impact Passport.
          </p>
        </div>

        {/* Two CTA Buttons */}
        <div
          data-testid="hero-buttons-group"
          className="hero-buttons-group mt-8 relative inline-flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 p-2 sm:p-2.5 rounded-[22px] bg-ink/85 border border-white/10 shadow-lg backdrop-blur-md"
        >
          <GetStartedButton to="/register" data-testid="hero-btn-get-started">
            Get started
          </GetStartedButton>
          <ElegantButton
            data-testid="hero-btn-see-how"
            onClick={handleSeeHowItWorks}
          >
            See how it works
          </ElegantButton>
        </div>

        {/* Scroll Hint */}
        <div
          data-testid="hero-scroll-hint"
          className="hero-scroll-hint relative isolate mt-6 inline-flex flex-col items-center gap-1.5"
          aria-hidden="true"
        >
          <CaptionPlate
            className="hero-caption-plate"
            insetX="-inset-x-4"
            insetY="-inset-y-1.5"
          />
          <span className="text-xs font-medium text-sand story-text-legible">
            Scroll to explore
          </span>
          <ChevronDown className="h-4 w-4 animate-bounce text-teal-soft" aria-hidden="true" />
        </div>
      </div>

      {/* Bottom spacer for balance */}
      <div className="relative z-10 h-8" aria-hidden="true" />
    </div>
  );
}

/**
 * Builds the GSAP timeline for the Hero scene.
 * Applies subtle parallax on the background.
 *
 * @param {object} ctx GSAP context object
 */
export function build(ctx) {
  const { timeline, q } = ctx;
  if (!timeline) return;

  const heroBg = q('.hero-bg');
  if (heroBg && heroBg.length > 0) {
    timeline.to(heroBg, {
      y: '20%',
      ease: 'none',
      duration: 1,
    });
  }
}

/**
 * Fallback static layout under prefers-reduced-motion.
 *
 * @param {object} ctx GSAP context object
 */
export function buildStatic(ctx) {
  const { q } = ctx;
  const heroBg = q?.('.hero-bg');
  if (heroBg && heroBg.length > 0) {
    heroBg.forEach((el) => {
      el.style.transform = 'none';
    });
  }
}

HeroScene.build = build;
HeroScene.buildStatic = buildStatic;

export default HeroScene;
