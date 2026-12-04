import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';

const ParticleText = lazy(() => import('../ParticleText.jsx'));

/**
 * Lazy-loaded interactive particle wordmark for the landing page footer.
 * - Mounts only when near the viewport (IntersectionObserver).
 * - Renders static accessible text when prefers-reduced-motion is enabled.
 * - Adapts density and pointer repel on small/touch viewports to keep CPU sane.
 */
export function FooterParticleWordmark() {
  const hostRef = useRef(null);
  const [shouldMount, setShouldMount] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
  });
  const [isSmall, setIsSmall] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [isTouch, setIsTouch] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return Boolean(window.matchMedia('(pointer: coarse)')?.matches);
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => setIsSmall(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(pointer: coarse)');
    if (!mq) return;
    const onChange = (e) => setIsTouch(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || shouldMount) return;
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldMount(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, shouldMount]);

  const staticFallback = (
    <div
      className="flex h-full w-full items-center justify-center select-none"
      aria-hidden="true"
    >
      <span
        className="font-display font-extrabold tracking-tight text-surface-heading"
        style={{ fontSize: 'clamp(3.5rem, 13vw, 9rem)', lineHeight: 1 }}
      >
        SKILLBRIDGE
      </span>
    </div>
  );

  return (
    <div
      ref={hostRef}
      data-testid="footer-particle-wordmark"
      className="mt-8 border-t border-surface-border pt-6 text-surface-heading"
      style={{ width: '100%', height: 360 }}
    >
      <span className="sr-only">SkillBridge</span>
      {reducedMotion ? (
        staticFallback
      ) : shouldMount ? (
        <Suspense fallback={staticFallback}>
          <ParticleText
            text="SKILLBRIDGE"
            particleSize={2.2}
            density={isSmall ? 6 : 4}
            color="currentColor"
            highlightColor="#ff5a36"
            highlightMode="motion"
            shape="circle"
            intro="gather"
            scatter={190}
            gatherDuration={1600}
            stagger={420}
            clickBurst
            burstStrength={1}
            pointerRepel={isTouch ? 0 : 42}
            repelRadius={120}
            idleDrift={0.8}
            trigger="mount"
            fontSize="clamp(3.5rem, 13vw, 9rem)"
            fontWeight={800}
            fontFamily="inherit"
            glow
          />
        </Suspense>
      ) : (
        staticFallback
      )}
    </div>
  );
}

export default FooterParticleWordmark;
