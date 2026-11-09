import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../ui/Button.jsx';
import { LoopVideo } from '../LoopVideo.jsx';
import { SceneScrim } from '../SceneScrim.jsx';
import { splitText } from '../../../lib/gsap/splitText.js';
import { useMotion } from '../../../lib/gsap/motionPrefs.js';
import { useLenis } from '../../../lib/scroll/ScrollProvider.jsx';
import { BRAND_COLORS } from '../../../lib/assets/placeholders.js';
import { Sparkles, ArrowRight, ChevronDown } from 'lucide-react';

/**
 * HeroNavbar provides accessible navigation on the dark ink hero background.
 */
export function HeroNavbar({ className = '' }) {
  return (
    <nav
      aria-label="Main Navigation"
      className={`mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 ${className}`}
    >
      {/* Brand Logo */}
      <Link
        to="/"
        className="flex items-center gap-2.5 rounded-card p-1 text-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-chip bg-teal text-sand shadow-soft">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </div>
        <span className="font-display text-xl font-bold tracking-tight text-sand">
          SkillBridge
        </span>
      </Link>

      {/* Auth Actions */}
      <div className="flex items-center gap-3">
        <Link to="/login">
          <Button
            variant="ghost-light"
            size="sm"
            className="text-sand font-medium hover:text-white hover:bg-white/10 hover:border-sand/50"
          >
            Login
          </Button>
        </Link>
        <Link to="/register">
          <Button variant="primary" size="sm">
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
 * - The ONLY <h1> on the entire page: 'Skills meet real work.'
 * - Contains an <h2> tag to satisfy the requirement that every scene has an h2.
 * - Line-by-line / word reveal with SplitText.
 * - Subtle parallax on the background.
 * - Two CTA buttons ('Get started', 'See how it works') and a scroll hint.
 * - Navbar with logo, Login and Sign up.
 */
export function HeroScene({ _scene, _isMobile, reduced, renderNavbar = true }) {
  const headlineRef = useRef(null);
  const splitRef = useRef(null);
  const { reduced: systemReduced } = useMotion();
  const isReduced = reduced ?? systemReduced;
  const { scrollTo } = useLenis();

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
      {/* Background Media with Parallax container + Shared SceneScrim */}
      <div
        className="hero-bg pointer-events-none absolute inset-0 z-0 h-[120%] w-full"
        aria-hidden="true"
      >
        <LoopVideo
          sceneId="s0"
          poster="/story/s0/poster.webp"
          alt="SkillBridge campus bridge connecting learning to verified work"
          bg={BRAND_COLORS.ink}
          className="h-full w-full object-cover"
        />
        {/* Shared dark ink scrim overlay to guarantee contrast */}
        <SceneScrim variant="hero" overlayTestId="hero-scene-overlay" />
      </div>

      {/* Navbar with logo, Login and Sign up */}
      {renderNavbar && (
        <header className="hero-navbar relative z-20 w-full border-b border-sand/10 bg-ink/75 backdrop-blur-md">
          <HeroNavbar />
        </header>
      )}

      {/* Main Hero Content */}
      <div className="hero-content relative z-10 mx-auto flex max-w-5xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
        {/* Mandatory scene H2 (eyebrow badge) */}
        <h2 className="hero-eyebrow mb-6 inline-flex items-center gap-2 rounded-chip border border-teal/40 bg-teal/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-teal-soft shadow-soft">
          <Sparkles className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
          <span className="[text-shadow:_0_1px_2px_rgba(0,0,0,0.8)]">Campus Micro-Work Platform</span>
        </h2>

        {/* The ONLY <h1> on the page */}
        <h1
          ref={headlineRef}
          className="font-display text-4xl font-extrabold tracking-tight text-sand drop-shadow-md [text-shadow:_0_2px_4px_rgba(0,0,0,0.8)] sm:text-6xl md:text-7xl"
        >
          Skills meet real work.
        </h1>

        {/* One-line sub-headline */}
        <p className="hero-sub font-body mx-auto mt-6 max-w-2xl text-base leading-relaxed text-sand/90 drop-shadow [text-shadow:_0_1px_2px_rgba(0,0,0,0.8)] sm:text-xl">
          Complete fixed-scope campus micro-tasks, earn virtual SkillCoins, and build your verified Impact Passport.
        </p>

        {/* Two CTA Buttons */}
        <div className="hero-actions mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link to="/register">
            <Button
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Get started
            </Button>
          </Link>
          <Button
            variant="outline"
            size="lg"
            className="border-teal/40 text-sand hover:bg-teal/20"
            onClick={handleSeeHowItWorks}
          >
            See how it works
          </Button>
        </div>

        {/* Scroll Hint */}
        <div
          className="hero-scroll-hint mt-12 flex flex-col items-center gap-2 text-xs font-medium text-sand/60 transition-opacity hover:text-sand"
          aria-hidden="true"
        >
          <span>Scroll to explore</span>
          <ChevronDown className="h-4 w-4 animate-bounce text-teal" />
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
