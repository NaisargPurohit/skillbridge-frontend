import React, { useState, useEffect } from 'react';
import { Preloader, TIMINGS } from '../components/story/Preloader.jsx';
import { ProgressRail } from '../components/story/ProgressRail.jsx';
import { Scene } from '../components/story/Scene.jsx';
import { StoryFooter } from '../components/story/StoryFooter.jsx';
import { FloatingNavbar } from '../components/nav/FloatingNavbar.jsx';
import { FaqButton } from '../components/nav/FaqButton.jsx';
import { sceneRegistry } from '../components/story/sceneRegistry.js';
import { useRefreshOnReady } from '../lib/scroll/useRefreshOnReady.js';
import { ScrollProvider } from '../lib/scroll/ScrollProvider.jsx';

/**
 * LandingPage
 *
 * Assembles the 10 story scenes into an end-to-end scroll experience:
 * - A skip link that jumps directly to main content.
 * - Semantic landmarks: header (navbar inside hero), main, footer.
 * - Preloader that waits for fonts and poster before revealing hero.
 * - Fixed progress rail with one button per scene and overall progress bar.
 * - Exactly one <h1> on the entire page ('Skills meet real work.').
 * - Every scene contains an <h2> heading.
 * - Alternating dark (ink) and light (sand) background transitions.
 * - Normal story footer following the final pinned scene.
 * - Fully accessible and compliant with prefers-reduced-motion.
 */
function LandingContent() {
  // Re-calculate ScrollTrigger triggers once fonts and resources are ready
  useRefreshOnReady();
  const [scrolled, setScrolled] = useState(false);
  const [heroRevealed, setHeroRevealed] = useState(false);
  const [introSkipped, setIntroSkipped] = useState(false);

  const handleIntroRevealStart = React.useCallback(() => {
    setHeroRevealed(true);
  }, []);

  const handleIntroComplete = React.useCallback((info) => {
    if (info?.skipped) {
      setIntroSkipped(true);
    }
    setHeroRevealed(true);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="landing-story relative min-h-screen overflow-x-clip bg-ink text-sand selection:bg-teal-soft selection:text-teal">
      {/* Preloader overlay (skipped under prefers-reduced-motion) */}
      <Preloader onRevealStart={handleIntroRevealStart} onComplete={handleIntroComplete} />

      {/* Floating Glass-Dock Navbar across all story scenes */}
      <FloatingNavbar
        variant="hero"
        testId="landing-navbar"
        navLinks={[{ label: 'About us', href: '/about' }]}
        faqSlot={<FaqButton />}
        scrolled={scrolled}
        visible={heroRevealed}
        revealStyle={
          !introSkipped && heroRevealed
            ? {
                transitionDuration: `${TIMINGS.supportingFadeSec}s`,
                transitionDelay: `${TIMINGS.headlineRevealSec}s`,
              }
            : undefined
        }
      />

      {/* Story Progress Rail */}
      <ProgressRail scenes={sceneRegistry} />

      {/* Main Story Container */}
      <main id="main-content" tabIndex="-1" className="relative outline-none">
        {sceneRegistry.map((scene) => (
          <Scene
            key={scene.id}
            scene={scene}
            {...(scene.id === 'hero'
              ? { renderNavbar: false, introRevealed: heroRevealed, introSkipped }
              : {})}
          />
        ))}
      </main>

      {/* Normal Landing Footer Landmark After Pinned Scenes */}
      <StoryFooter />
    </div>
  );
}

export function LandingPage() {
  return (
    <ScrollProvider>
      <LandingContent />
    </ScrollProvider>
  );
}

export default LandingPage;
