import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useMotion } from '../../lib/gsap/motionPrefs.js';
import { getPlaceholderGradient, BRAND_COLORS } from '../../lib/assets/placeholders.js';

/**
 * LoopVideo plays continuous background video loops with performance safeguards:
 * - Automatically pauses when scrolled off-screen via IntersectionObserver.
 * - Shows high-contrast poster until frames can play.
 * - Serves webm first, then mp4.
 * - Under reduced motion or Save-Data, downgrades to static poster only.
 * - Never throws on missing video sources.
 */
export function LoopVideo({
  sceneId = 's2',
  webm = '',
  mp4 = '',
  poster = '',
  alt = '',
  bg = BRAND_COLORS.ink,
  focal = [0.5, 0.5],
  isPlaceholder = false,
  className = '',
}) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const [canPlay, setCanPlay] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const { reduced } = useMotion();

  const saveData = useMemo(() => {
    if (typeof navigator !== 'undefined' && navigator.connection) {
      return Boolean(navigator.connection.saveData);
    }
    return false;
  }, []);

  const hasSources = Boolean(
    (webm && typeof webm === 'string' && webm.trim().length > 0) ||
    (mp4 && typeof mp4 === 'string' && mp4.trim().length > 0)
  );

  const shouldRenderPosterOnly = Boolean(
    reduced || saveData || isPlaceholder || hasError || !hasSources
  );

  useEffect(() => {
    if (!hasSources) {
      setCanPlay(false);
    }
  }, [hasSources]);

  // Pause playback when video is off screen
  useEffect(() => {
    if (shouldRenderPosterOnly) return;
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        const video = videoRef.current;
        if (!video) return;

        for (const entry of entries) {
          if (entry.isIntersecting) {
            video.play().catch(() => {
              // Browser autoplay policy or missing media caught safely
            });
          } else {
            video.pause();
          }
        }
      },
      { threshold: 0.1 }
    );

    io.observe(container);
    return () => io.disconnect();
  }, [shouldRenderPosterOnly]);

  const placeholderGradient = useMemo(() => {
    return getPlaceholderGradient(sceneId, 'loop', bg);
  }, [sceneId, bg]);

  const [fx = 0.5, fy = 0.5] = focal;
  const objectPosition = `${Math.round(fx * 100)}% ${Math.round(fy * 100)}%`;

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{ backgroundColor: bg }}
      role="region"
      aria-label={alt || `Scene ${sceneId} loop`}
    >
      {/* 1. Poster / Static fallback layer */}
      {poster && !isPlaceholder && !posterError ? (
        <img
          src={poster}
          alt={alt || `Scene ${sceneId} preview`}
          onError={() => setPosterError(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            canPlay && !shouldRenderPosterOnly ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          style={{ objectPosition }}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div
          className={`absolute inset-0 w-full h-full flex flex-col items-center justify-center p-6 text-center transition-opacity duration-500 ${
            canPlay && !shouldRenderPosterOnly ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          style={{ background: placeholderGradient }}
        >
          <div className="max-w-md px-4 py-2.5 rounded-full bg-ink/70 border border-teal-soft/20 backdrop-blur-sm shadow-md">
            <span className="text-xs font-mono font-medium text-teal-soft tracking-wider uppercase">
              {sceneId.toUpperCase()} • Loop Media
            </span>
          </div>
          {alt && <p className="mt-3 text-xs text-sand/70 max-w-xs">{alt}</p>}
        </div>
      )}

      {/* 2. Video element (rendered only when full motion & data allowed and sources exist) */}
      {!shouldRenderPosterOnly && hasSources && (
        <video
          ref={videoRef}
          muted
          playsInline
          loop
          autoPlay
          preload="metadata"
          poster={poster}
          onCanPlay={() => setCanPlay(true)}
          onPlaying={() => setCanPlay(true)}
          onError={() => setHasError(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            canPlay ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ objectPosition }}
        >
          {webm && <source src={webm} type="video/webm" onError={() => setHasError(true)} />}
          {mp4 && <source src={mp4} type="video/mp4" onError={() => setHasError(true)} />}
        </video>
      )}
    </div>
  );
}

export default LoopVideo;
