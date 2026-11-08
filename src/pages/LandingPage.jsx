import React from 'react';
import { SkipLink } from '../components/ui/SkipLink.jsx';
import { Preloader } from '../components/story/Preloader.jsx';
import { ProgressRail } from '../components/story/ProgressRail.jsx';
import { Scene } from '../components/story/Scene.jsx';
import { StoryFooter } from '../components/story/StoryFooter.jsx';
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
