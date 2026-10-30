import React from 'react';
import { Link } from 'react-router-dom';
import { SkipLink } from '../components/ui/SkipLink.jsx';
import { Preloader } from '../components/story/Preloader.jsx';
import { ProgressRail } from '../components/story/ProgressRail.jsx';
import { Scene } from '../components/story/Scene.jsx';
import { sceneRegistry } from '../components/story/sceneRegistry.js';
import { useRefreshOnReady } from '../lib/scroll/useRefreshOnReady.js';
import { Sparkles, ShieldCheck } from 'lucide-react';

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
 * - Fully accessible and compliant with prefers-reduced-motion.
 */
export function LandingPage() {
  // Re-calculate ScrollTrigger triggers once fonts and resources are ready
  useRefreshOnReady();

  return (
    <div className="landing-story relative min-h-screen bg-ink text-sand selection:bg-teal-soft selection:text-teal">
      <SkipLink targetId="main-content" />

      {/* Preloader overlay (skipped under prefers-reduced-motion) */}
      <Preloader />

      {/* Story Progress Rail */}
      <ProgressRail scenes={sceneRegistry} />

      {/* Main Story Container */}
      <main id="main-content" tabIndex="-1" className="relative outline-none">
        {sceneRegistry.map((scene) => (
          <Scene key={scene.id} scene={scene} />
        ))}
      </main>

      {/* Landing Footer Landmark */}
      <footer className="relative z-10 border-t border-sand/10 bg-ink py-12 text-sand/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-chip bg-teal text-sand shadow-soft">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="font-display text-lg font-bold tracking-tight text-sand">
                SkillBridge
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-sand/60">
              <ShieldCheck className="h-4 w-4 text-teal" aria-hidden="true" />
              <span>Verified micro-work for campus and community organisations.</span>
            </div>

            <div className="flex items-center gap-5 text-xs">
              <Link to="/about" className="transition-colors hover:text-teal">
                About
              </Link>
              <Link to="/faq" className="transition-colors hover:text-teal">
                FAQ
              </Link>
              <Link to="/terms" className="transition-colors hover:text-teal">
                Terms
              </Link>
              <Link to="/privacy" className="transition-colors hover:text-teal">
                Privacy
              </Link>
              <Link to="/accessibility" className="transition-colors hover:text-teal">
                Accessibility
              </Link>
            </div>
          </div>

          <div className="mt-8 border-t border-sand/10 pt-6 text-center text-xs text-sand/50">
            &copy; {new Date().getFullYear()} SkillBridge. All rights reserved. SkillCoins have no cash value.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
