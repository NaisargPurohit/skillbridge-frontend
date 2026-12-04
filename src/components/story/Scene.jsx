import React, { useRef, useEffect } from 'react';
import { gsap } from '../../lib/gsap/register.js';
import { useMotion } from '../../lib/gsap/motionPrefs.js';
import { useSceneMedia } from '../../lib/assets/useSceneMedia.js';

/**
 * Scene component wrapper.
 *
 * Rules:
 * - Renders a section element with the scene id.
 * - Pins the section with ScrollTrigger for the configured length (if length > 0).
 * - Creates ONE master timeline scrubbed by scroll (scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true).
 * - Passes ctx = { gsap, q, root, timeline, media, isMobile } to scene build(ctx).
 * - Under prefers-reduced-motion: calls buildStatic(ctx) (or leaves final layout) and does NOT pin.
 * - Does not trap focus.
 */
export function Scene({ scene, children, ...componentProps }) {
  const rootRef = useRef(null);
  const { reduced, isMobile } = useMotion();
  const media = useSceneMedia(scene.manifestId || scene.id);

  const Component = scene.component;
  const buildFn = scene.build || Component?.build;
  const buildStaticFn = scene.buildStatic || Component?.buildStatic;

  useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl || typeof window === 'undefined') return;

    const q = gsap.utils.selector(rootEl);
    const length = isMobile ? (scene.mobileLength ?? 0) : (scene.desktopLength ?? 0);

    // Reduced motion branch: strictly no pins, call buildStatic or leave final layout
    if (reduced) {
      if (typeof buildStaticFn === 'function') {
        buildStaticFn({
          gsap,
          q,
          root: rootEl,
          timeline: null,
          media,
          isMobile,
        });
      }
      return;
    }

    // Normal motion: construct scrubbed master timeline with ScrollTrigger
    const shouldPin = length > 0;

    const scrollTriggerConfig = shouldPin
      ? {
          trigger: rootEl,
          pin: true,
          start: 'top top',
          end: () => `+=${window.innerHeight * (length / 100)}`,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        }
      : {
          trigger: rootEl,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
          invalidateOnRefresh: true,
        };

    const tl = gsap.timeline({
      scrollTrigger: scrollTriggerConfig,
    });

    const ctx = {
      gsap,
      q,
      root: rootEl,
      timeline: tl,
      media,
      isMobile,
    };

    if (typeof buildFn === 'function') {
      buildFn(ctx);
    }

    return () => {
      if (tl.scrollTrigger) {
        tl.scrollTrigger.kill();
      }
      tl.kill();
    };
  }, [scene, reduced, isMobile, media, buildFn, buildStaticFn]);

  return (
    <section
      id={scene.id}
      ref={rootRef}
      data-scene-id={scene.id}
      className="scene-wrapper relative w-full"
    >
      {Component ? (
        <Component scene={scene} isMobile={isMobile} reduced={reduced} {...componentProps} />
      ) : (
        children
      )}
    </section>
  );
}

export default Scene;
