import React, { useRef, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '../../ui/Button.jsx';
import { GetStartedButton } from '../../ui/GetStartedButton.jsx';
import { ElegantButton } from '../../ui/ElegantButton.jsx';
import { FlipText } from '../../ui/FlipText.jsx';
import { SkipLink } from '../../ui/SkipLink.jsx';
import { ThemeSwitch } from '../../ui/ThemeSwitch.jsx';
import { LoopVideo } from '../LoopVideo.jsx';
import { SceneScrim } from '../SceneScrim.jsx';
import { splitText } from '../../../lib/gsap/splitText.js';
import { useMotion } from '../../../lib/gsap/motionPrefs.js';
import { useLenis } from '../../../lib/scroll/ScrollProvider.jsx';
import { useSceneMedia } from '../../../lib/assets/useSceneMedia.js';
import { BRAND_COLORS } from '../../../lib/assets/placeholders.js';
import { TIMINGS } from '../Preloader.jsx';
import { Sparkles, ChevronDown, Menu, X } from 'lucide-react';

const HERO_NAV_LINKS = [
  { label: 'About us', href: '/about' },
  { label: 'FAQs', href: '/faq' },
];

/**
 * HeroNavbar provides accessible navigation on the dark ink hero background.
 */
export function HeroNavbar({ className = '' }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <nav
        aria-label="Main Navigation"
        className={`mx-auto flex h-16 max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8 ${className}`}
      >
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-card p-1.5 text-sand/85 hover:bg-white/10 hover:text-sand md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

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
        </div>

        {/* Center Info Links */}
        <div className="hidden md:flex items-center gap-6">
          {HERO_NAV_LINKS.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap text-sm font-medium transition-colors rounded-card px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                  isActive ? 'font-semibold text-teal-soft' : 'text-sand/90 hover:text-teal-soft'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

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

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-sand/15 bg-ink/95 px-4 py-3 backdrop-blur-md md:hidden"
        >
          <div className="flex flex-col space-y-1">
            {HERO_NAV_LINKS.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-card px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/10 font-semibold text-teal-soft'
                      : 'text-sand/90 hover:bg-white/10 hover:text-teal-soft'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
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
export function HeroScene({
  scene,
  _scene,
  _isMobile,
  reduced,
  renderNavbar = true,
  introRevealed = true,
  introSkipped = false,
}) {
  const headlineRef = useRef(null);
  const splitRef = useRef(null);
  const { reduced: systemReduced } = useMotion();
  const isReduced = reduced ?? systemReduced;
  const { scrollTo } = useLenis();
  const media = useSceneMedia(scene?.manifestId || 's0');
  const [flipActive, setFlipActive] = useState(() => !isReduced && Boolean(introRevealed));

  // Activate FlipText after the headline mask reveal ends (or right away if intro was skipped)
  useEffect(() => {
    if (isReduced || !introRevealed) {
      setFlipActive(false);
      return undefined;
    }
    const delayMs = introSkipped ? 250 : TIMINGS.headlineRevealSec * 1000;
    const t = setTimeout(() => {
      if (splitRef.current) {
        try {
          splitRef.current.revert();
        } catch {
          // ignore
        }
        splitRef.current = null;
      }
      setFlipActive(true);
    }, delayMs);
    return () => clearTimeout(t);
  }, [isReduced, introRevealed, introSkipped]);

  // Intro reveal with SplitText line-by-line mask when introRevealed triggers
  useEffect(() => {
    if (isReduced || introSkipped || !introRevealed || flipActive) return undefined;
    const headline = headlineRef.current;
    if (!headline) return undefined;

    try {
      const split = splitText(headline);
      splitRef.current = split;

      if (split && split.words && split.words.length > 0) {
        const count = split.words.length;
        const perWordDelay = Math.max(0.08, (TIMINGS.headlineRevealSec * 0.5) / count);
        const wordDur = Math.max(0.5, TIMINGS.headlineRevealSec * 0.55);

        split.words.forEach((w) => {
          w.style.opacity = '0';
          w.style.transform = 'translateY(28px)';
        });

        const timer = setTimeout(() => {
          split.words.forEach((w, i) => {
            w.style.transition = `opacity ${wordDur}s ease ${i * perWordDelay}s, transform ${wordDur}s cubic-bezier(0.16, 1, 0.3, 1) ${i * perWordDelay}s`;
            w.style.opacity = '1';
            w.style.transform = 'translateY(0)';
          });
        }, 40);

        return () => {
          clearTimeout(timer);
          split.revert();
          splitRef.current = null;
        };
      }
    } catch {
      // Graceful fallback to static DOM text
    }
  }, [isReduced, introRevealed, introSkipped, flipActive]);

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

      {/* Soft neutral radial vignette (<= 30% opacity) for hero text legibility without boxes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0, 0, 0, 0.30) 0%, rgba(0, 0, 0, 0.26) 62%, rgba(0, 0, 0, 0.10) 85%, rgba(0, 0, 0, 0) 100%)',
        }}
      />

      {/* Navbar with logo, Login and Sign up (or spacer when rendered by LandingPage) */}
      {renderNavbar ? (
        <header className="hero-navbar relative z-20 w-full border-b border-sand/10 bg-ink/85 backdrop-blur-md">
          <SkipLink targetId="main-content" />
          <HeroNavbar />
        </header>
      ) : (
        <div className="h-20 shrink-0" aria-hidden="true" />
      )}

      {/* Main Hero Content */}
      <div
        className={`hero-content relative z-10 mx-auto flex max-w-4xl flex-1 flex-col items-center justify-center px-4 py-6 text-center sm:px-6 sm:py-8 lg:px-8 ${
          introRevealed ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Mandatory scene H2 (eyebrow badge) */}
        <h2
          data-testid="hero-eyebrow"
          className={`hero-eyebrow mb-3 sm:mb-4 inline-flex items-center gap-2 rounded-chip border border-teal-soft/30 bg-black/40 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-teal-soft shadow-soft backdrop-blur-sm transition-opacity ${
            introRevealed ? 'opacity-100' : 'opacity-0'
          }`}
          style={
            !introSkipped && introRevealed && !isReduced
              ? {
                  transitionDuration: `${TIMINGS.supportingFadeSec}s`,
                  transitionDelay: `${TIMINGS.headlineRevealSec}s`,
                }
              : undefined
          }
        >
          <Sparkles className="h-3.5 w-3.5 text-teal-soft" aria-hidden="true" />
          <span className="[text-shadow:_0_1px_3px_rgba(0,0,0,0.9)] text-teal-soft">Campus Micro-Work Platform</span>
        </h2>

        {/* The ONLY <h1> on the page */}
        <h1
          ref={headlineRef}
          data-testid="hero-heading"
          aria-label="Skills meet real work."
          className="hero-heading font-display text-[clamp(2.25rem,4.6vw,4rem)] font-extrabold leading-[1.08] tracking-tight text-sand [text-shadow:_0_2px_14px_rgba(0,0,0,0.85),_0_1px_3px_rgba(0,0,0,0.95)]"
        >
          <FlipText active={flipActive} reduced={isReduced}>
            Skills meet real work.
          </FlipText>
        </h1>

        {/* One-line sub-headline */}
        <p
          data-testid="hero-subline"
          className={`hero-subline mx-auto mt-3 sm:mt-4 max-w-xl font-body text-[clamp(1.05rem,1.4vw,1.2rem)] font-medium leading-relaxed text-sand [text-shadow:_0_2px_12px_rgba(0,0,0,0.92),_0_1px_4px_rgba(0,0,0,0.95),_0_0_24px_rgba(0,0,0,0.65)] transition-opacity ${
            introRevealed ? 'opacity-100' : 'opacity-0'
          }`}
          style={
            !introSkipped && introRevealed && !isReduced
              ? {
                  transitionDuration: `${TIMINGS.supportingFadeSec}s`,
                  transitionDelay: `${TIMINGS.headlineRevealSec}s`,
                }
              : undefined
          }
        >
          Complete fixed-scope campus micro-tasks, earn virtual SkillCoins, and build your verified Impact Passport.
        </p>

        {/* Two CTA Buttons */}
        <div
          data-testid="hero-buttons-group"
          className={`hero-buttons-group mt-5 sm:mt-6 relative inline-flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 transition-opacity ${
            introRevealed ? 'opacity-100' : 'opacity-0'
          }`}
          style={
            !introSkipped && introRevealed && !isReduced
              ? {
                  transitionDuration: `${TIMINGS.supportingFadeSec}s`,
                  transitionDelay: `${TIMINGS.headlineRevealSec}s`,
                }
              : undefined
          }
        >
          <GetStartedButton to="/register" size="md" data-testid="hero-btn-get-started">
            Get started
          </GetStartedButton>
          <ElegantButton
            size="md"
            data-testid="hero-btn-see-how"
            onClick={handleSeeHowItWorks}
          >
            See how it works
          </ElegantButton>
        </div>

        {/* Scroll Hint */}
        <div
          data-testid="hero-scroll-hint"
          className={`hero-scroll-hint relative isolate mt-4 sm:mt-5 inline-flex flex-col items-center gap-1 transition-opacity ${
            introRevealed ? 'opacity-100' : 'opacity-0'
          }`}
          style={
            !introSkipped && introRevealed && !isReduced
              ? {
                  transitionDuration: `${TIMINGS.supportingFadeSec}s`,
                  transitionDelay: `${TIMINGS.headlineRevealSec}s`,
                }
              : undefined
          }
          aria-hidden="true"
        >
          <span className="text-xs font-medium text-sand [text-shadow:_0_1px_6px_rgba(0,0,0,0.95)]">
            Scroll to explore
          </span>
          <ChevronDown className="h-4 w-4 animate-bounce text-teal-soft drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]" aria-hidden="true" />
        </div>
      </div>

      {/* Bottom spacer for balance */}
      <div className="relative z-10 h-4" aria-hidden="true" />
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
