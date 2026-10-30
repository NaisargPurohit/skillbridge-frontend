import React from 'react';
import { Sparkles, Layers, ShieldCheck, Clock } from 'lucide-react';
import { BRAND_COLORS } from '../../../lib/assets/placeholders.js';

/**
 * PlaceholderScene renders an accessible, beautifully styled preview for
 * scenes that will be implemented in subsequent prompts (F7 through F15).
 *
 * Rules:
 * - Every scene contains an <h2> heading.
 * - Alternates dark (ink) and light (sand) themes.
 * - Exports { build, buildStatic } for GSAP scroll-driven orchestration.
 */
export function PlaceholderScene({ scene, isMobile, reduced }) {
  const isDark = scene?.bg === BRAND_COLORS.ink || scene?.theme === 'dark';
  const length = isMobile ? (scene.mobileLength ?? 0) : (scene.desktopLength ?? 0);

  return (
    <div
      className={`relative flex min-h-screen w-full flex-col items-center justify-center px-4 py-20 transition-colors duration-300 ${
        isDark ? 'bg-ink text-sand' : 'bg-sand text-ink'
      }`}
    >
      {/* Decorative ambient gradient backdrop */}
      <div
        className={`pointer-events-none absolute inset-0 opacity-20 ${
          isDark
            ? 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-teal/30 via-transparent to-transparent'
            : 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-teal-soft via-transparent to-transparent'
        }`}
        aria-hidden="true"
      />

      <div className="placeholder-content relative z-10 mx-auto max-w-3xl text-center">
        {/* Eyebrow badge */}
        <div
          className={`mb-4 inline-flex items-center gap-2 rounded-chip px-3.5 py-1 text-xs font-semibold ${
            isDark
              ? 'border border-teal/30 bg-teal/15 text-teal-soft'
              : 'border border-teal/20 bg-teal-soft text-teal'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Scene {scene.id.toUpperCase()}</span>
        </div>

        {/* Mandatory H2 heading */}
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          {scene.title}
        </h2>

        {scene.description && (
          <p
            className={`font-body mx-auto mt-4 max-w-xl text-base sm:text-lg leading-relaxed ${
              isDark ? 'text-sand/80' : 'text-surface-muted'
            }`}
          >
            {scene.description}
          </p>
        )}

        {/* Feature status card */}
        <div
          className={`mt-8 inline-flex flex-wrap items-center justify-center gap-4 rounded-card p-4 text-xs font-medium sm:gap-6 ${
            isDark
              ? 'border border-sand/10 bg-white/5 text-sand/80 shadow-soft'
              : 'border border-teal/15 bg-white text-surface-muted shadow-soft'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <Layers className="h-4 w-4 text-teal" aria-hidden="true" />
            <span>
              {reduced
                ? 'Static layout (Reduced motion)'
                : length > 0
                ? `Pinned: ${length}% scroll depth`
                : 'Natural scroll flow'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-amber" aria-hidden="true" />
            <span>Interactive story stage</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-leaf" aria-hidden="true" />
            <span>Verified campus work</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Builds the scrubbed master timeline for this scene.
 *
 * @param {object} ctx GSAP context object
 */
export function build(ctx) {
  const { timeline, q } = ctx;
  if (!timeline) return;

  const content = q('.placeholder-content');
  if (content && content.length > 0) {
    timeline.fromTo(
      content,
      { y: 30, opacity: 0.8 },
      { y: 0, opacity: 1, ease: 'none', duration: 1 }
    );
  }
}

/**
 * Fallback static layout under prefers-reduced-motion.
 *
 * @param {object} ctx GSAP context object
 */
export function buildStatic(ctx) {
  const { q } = ctx;
  const content = q?.('.placeholder-content');
  if (content && content.length > 0) {
    // Ensure final visible layout
    content.forEach((el) => {
      el.style.transform = 'none';
      el.style.opacity = '1';
    });
  }
}

export default PlaceholderScene;
