import React, { useRef, useImperativeHandle, forwardRef, useEffect } from 'react';
import { useSceneMedia } from '../../lib/assets/useSceneMedia.js';
import { ScrollSequence } from './ScrollSequence.jsx';
import { LoopVideo } from './LoopVideo.jsx';
import { getPlaceholderGradient } from '../../lib/assets/placeholders.js';

/**
 * SceneMedia is the unified media container for landing story scenes.
 * It selects dynamically between:
 * - ScrollSequence: Scrubbable canvas frame sequence.
 * - LoopVideo: Ambient continuous video loop with off-screen pause.
 * - Static Poster: Rendered under prefers-reduced-motion or Save-Data.
 *
 * Exposes imperative handle: { setProgress(p), preload() }.
 */
export const SceneMedia = forwardRef(function SceneMedia(
  {
    sceneId = 's0',
    progress = 0,
    className = '',
    style,
    altOverride,
  },
  ref
) {
  const media = useSceneMedia(sceneId);
  const sequenceRef = useRef(null);
  const containerRef = useRef(null);

  // Sync incoming progress prop to sequence if provided
  useEffect(() => {
    if (sequenceRef.current && typeof sequenceRef.current.setProgress === 'function') {
      sequenceRef.current.setProgress(progress);
    }
  }, [progress]);

  // Imperative handle
  useImperativeHandle(
    ref,
    () => ({
      setProgress(p) {
        if (sequenceRef.current && typeof sequenceRef.current.setProgress === 'function') {
          sequenceRef.current.setProgress(p);
        }
      },
      preload() {
        if (sequenceRef.current && typeof sequenceRef.current.preload === 'function') {
          sequenceRef.current.preload();
        }
      },
      getCurrentFrame() {
        if (sequenceRef.current && typeof sequenceRef.current.getCurrentFrame === 'function') {
          return sequenceRef.current.getCurrentFrame();
        }
        return 0;
      },
    }),
    []
  );

  // Preload trigger when within 1 screen of viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (sequenceRef.current && typeof sequenceRef.current.preload === 'function') {
              sequenceRef.current.preload();
            }
          }
        }
      },
      { rootMargin: '100% 0px 100% 0px' }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  const {
    type,
    frameCount,
    getFrameUrl,
    poster,
    alt,
    bg,
    focal,
    isPlaceholder,
  } = media;

  const displayAlt = altOverride || alt || `Scene ${sceneId} visual`;

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden ${className}`}
      style={{ backgroundColor: bg, ...style }}
    >
      {type === 'sequence' && (
        <ScrollSequence
          ref={sequenceRef}
          sceneId={sceneId}
          frameCount={frameCount}
          getFrameUrl={getFrameUrl}
          focal={focal}
          bg={bg}
          alt={displayAlt}
          isPlaceholder={isPlaceholder}
        />
      )}

      {type === 'loop' && (
        <LoopVideo
          sceneId={sceneId}
          webm={`/story/${sceneId}/loop.webm`}
          mp4={`/story/${sceneId}/loop.mp4`}
          poster={poster}
          focal={focal}
          alt={displayAlt}
          bg={bg}
          isPlaceholder={isPlaceholder}
        />
      )}

      {type === 'poster' && (
        <div className="w-full h-full relative overflow-hidden">
          {poster && !isPlaceholder ? (
            <img
              src={poster}
              alt={displayAlt}
              className="w-full h-full object-cover"
              style={{
                objectPosition: `${Math.round(focal[0] * 100)}% ${Math.round(focal[1] * 100)}%`,
              }}
              loading="lazy"
            />
          ) : (
            <div
              className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
              style={{ background: getPlaceholderGradient(sceneId, 'poster', bg) }}
            >
              <div className="px-4 py-2 rounded-full bg-ink/75 border border-teal-soft/20 backdrop-blur-sm shadow">
                <span className="text-xs font-mono font-medium text-teal-soft uppercase tracking-wider">
                  {sceneId.toUpperCase()} • Poster Fallback
                </span>
              </div>
              <p className="mt-2 text-xs text-sand/80 max-w-sm">{displayAlt}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default SceneMedia;
