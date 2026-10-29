import React, {
  useRef,
  useEffect,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from 'react';
import { drawPlaceholderFrame, BRAND_COLORS } from '../../lib/assets/placeholders.js';

/**
 * Pure calculation for frame index given progress (0 to 1) and total frame count.
 * @param {number} progress - Float between 0 and 1
 * @param {number} totalFrames - Positive integer count of frames
 * @returns {number} 0-indexed frame number
 */
export function calculateFrameIndex(progress, totalFrames) {
  if (!totalFrames || totalFrames <= 1) return 0;
  const clamped = Math.max(0, Math.min(1, Number(progress) || 0));
  return Math.min(totalFrames - 1, Math.round(clamped * (totalFrames - 1)));
}

/**
 * Bounded Least-Recently-Used (LRU) cache for decoded frames (ImageBitmap / HTMLImageElement).
 */
export class FrameLRUCache {
  constructor(maxSize = 40) {
    this.maxSize = maxSize;
    this.cache = new Map();
  }

  has(key) {
    return this.cache.has(key);
  }

  get(key) {
    if (!this.cache.has(key)) return null;
    const val = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, val);
    return val;
  }

  set(key, val) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxSize) {
      const oldestKey = this.cache.keys().next().value;
      const evicted = this.cache.get(oldestKey);
      if (evicted && typeof evicted.close === 'function') {
        try {
          evicted.close();
        } catch {
          // ignore bitmap close error
        }
      }
      this.cache.delete(oldestKey);
    }
    this.cache.set(key, val);
  }

  findNearest(targetKey) {
    if (this.cache.size === 0) return null;
    let bestKey = null;
    let minDiff = Infinity;
    for (const key of this.cache.keys()) {
      const diff = Math.abs(key - targetKey);
      if (diff < minDiff) {
        minDiff = diff;
        bestKey = key;
      }
    }
    return bestKey !== null ? this.cache.get(bestKey) : null;
  }

  clear() {
    for (const val of this.cache.values()) {
      if (val && typeof val.close === 'function') {
        try {
          val.close();
        } catch {
          // ignore
        }
      }
    }
    this.cache.clear();
  }
}

/**
 * ScrollSequence renders high-performance scroll-driven canvas image sequences.
 *
 * Requirements met:
 * - Device pixel ratio capped at 2.
 * - Cover-fit using focal point coordinates.
 * - Redraws only when the frame index or dimensions change.
 * - Progressive loading (frame 0, every 4th frame, remaining frames).
 * - createImageBitmap with LRU memory bounding.
 * - Nearest-frame fallback while target frame loads.
 * - ResizeObserver support.
 * - Automatic placeholder drawing when media files are unavailable.
 */
export const ScrollSequence = forwardRef(function ScrollSequence(
  {
    sceneId = 's0',
    frameCount = 60,
    getFrameUrl,
    focal = [0.5, 0.5],
    bg = BRAND_COLORS.ink,
    alt = '',
    isPlaceholder = false,
    className = '',
  },
  ref
) {
  const canvasRef = useRef(null);
  const lruCacheRef = useRef(null);
  const lastDrawnIndexRef = useRef(-1);
  const currentFrameIndexRef = useRef(0);
  const isLoadingRef = useRef(false);
  const loadingKeysRef = useRef(new Set());
  const loadStagesStartedRef = useRef(false);

  if (!lruCacheRef.current) {
    lruCacheRef.current = new FrameLRUCache(45);
  }

  /**
   * Cover-fits image or bitmap onto canvas, adhering to focal point [fx, fy].
   */
  const drawImageCover = useCallback(
    (ctx, img, cw, ch) => {
      const iw = img.width || 1920;
      const ih = img.height || 1080;
      const scale = Math.max(cw / iw, ch / ih);
      const sw = iw * scale;
      const sh = ih * scale;
      const [fx = 0.5, fy = 0.5] = focal;

      const minX = cw - sw;
      const minY = ch - sh;
      const x = Math.min(0, Math.max(minX, (cw - sw) * fx));
      const y = Math.min(0, Math.max(minY, (ch - sh) * fy));

      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, x, y, sw, sh);
    },
    [focal]
  );

  /**
   * Draws target frame index, falling back to nearest loaded frame or placeholder.
   */
  const drawFrame = useCallback(
    (frameIndex) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const cw = canvas.width;
      const ch = canvas.height;
      if (cw === 0 || ch === 0) return;

      // 1. If explicit placeholder or no URL generator, draw procedural frame
      if (isPlaceholder || typeof getFrameUrl !== 'function') {
        drawPlaceholderFrame(ctx, {
          sceneId,
          frameIndex,
          totalFrames: frameCount,
          width: cw,
          height: ch,
          bg,
        });
        lastDrawnIndexRef.current = frameIndex;
        return;
      }

      // 2. Check LRU cache for exact frame
      const cached = lruCacheRef.current.get(frameIndex);
      if (cached) {
        drawImageCover(ctx, cached, cw, ch);
        lastDrawnIndexRef.current = frameIndex;
        return;
      }

      // 3. Fallback: draw nearest loaded frame while exact frame loads
      const nearest = lruCacheRef.current.findNearest(frameIndex);
      if (nearest) {
        drawImageCover(ctx, nearest, cw, ch);
      } else {
        // Draw procedural placeholder until any frame arrives
        drawPlaceholderFrame(ctx, {
          sceneId,
          frameIndex,
          totalFrames: frameCount,
          width: cw,
          height: ch,
          bg,
        });
      }

      // Trigger asynchronous fetch for exact frame if not already in flight
      if (!loadingKeysRef.current.has(frameIndex)) {
        loadingKeysRef.current.add(frameIndex);
        const url = getFrameUrl(frameIndex);

        fetchFrameBitmap(url)
          .then((bitmap) => {
            loadingKeysRef.current.delete(frameIndex);
            if (bitmap) {
              lruCacheRef.current.set(frameIndex, bitmap);
              // If user is still paused on this frame, draw it immediately
              if (currentFrameIndexRef.current === frameIndex) {
                const liveCanvas = canvasRef.current;
                if (liveCanvas) {
                  const liveCtx = liveCanvas.getContext('2d');
                  if (liveCtx) {
                    drawImageCover(liveCtx, bitmap, liveCanvas.width, liveCanvas.height);
                    lastDrawnIndexRef.current = frameIndex;
                  }
                }
              }
            }
          })
          .catch(() => {
            loadingKeysRef.current.delete(frameIndex);
          });
      }
    },
    [isPlaceholder, getFrameUrl, sceneId, frameCount, bg, drawImageCover]
  );

  /**
   * Progressive loader:
   * - Phase 1: Frame 0 (first visual)
   * - Phase 2: Keyframes every 4th frame (0, 4, 8, ...)
   * - Phase 3: Remaining frames
   */
  const startProgressiveLoad = useCallback(async () => {
    if (isPlaceholder || typeof getFrameUrl !== 'function') return;
    if (loadStagesStartedRef.current || isLoadingRef.current) return;

    isLoadingRef.current = true;
    loadStagesStartedRef.current = true;

    try {
      // Phase 1: First frame
      if (!lruCacheRef.current.has(0)) {
        const bmp = await fetchFrameBitmap(getFrameUrl(0));
        if (bmp) {
          lruCacheRef.current.set(0, bmp);
          if (currentFrameIndexRef.current === 0) {
            drawFrame(0);
          }
        }
      }

      // Phase 2: Every 4th frame
      const keyframes = [];
      for (let i = 4; i < frameCount; i += 4) {
        if (!lruCacheRef.current.has(i)) {
          keyframes.push(i);
        }
      }

      for (const idx of keyframes) {
        const bmp = await fetchFrameBitmap(getFrameUrl(idx));
        if (bmp) lruCacheRef.current.set(idx, bmp);
      }

      // Phase 3: Remaining intermediate frames
      const remaining = [];
      for (let i = 0; i < frameCount; i++) {
        if (i % 4 !== 0 && !lruCacheRef.current.has(i)) {
          remaining.push(i);
        }
      }

      for (const idx of remaining) {
        const bmp = await fetchFrameBitmap(getFrameUrl(idx));
        if (bmp) lruCacheRef.current.set(idx, bmp);
      }
    } finally {
      isLoadingRef.current = false;
    }
  }, [isPlaceholder, getFrameUrl, frameCount, drawFrame]);

  // Expose imperative handle for scrub and preload
  useImperativeHandle(
    ref,
    () => ({
      setProgress(progress) {
        const targetIndex = calculateFrameIndex(progress, frameCount);
        if (targetIndex !== lastDrawnIndexRef.current) {
          currentFrameIndexRef.current = targetIndex;
          drawFrame(targetIndex);
        }
      },
      preload() {
        startProgressiveLoad();
      },
      getCurrentFrame() {
        return currentFrameIndexRef.current;
      },
    }),
    [frameCount, drawFrame, startProgressiveLoad]
  );

  // ResizeObserver & Canvas DPR sizing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function handleResize() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const newWidth = Math.round(rect.width * dpr);
      const newHeight = Math.round(rect.height * dpr);

      if (canvas.width !== newWidth || canvas.height !== newHeight) {
        canvas.width = newWidth;
        canvas.height = newHeight;
        // Redraw current frame at new size
        drawFrame(currentFrameIndexRef.current);
      }
    }

    handleResize();

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => handleResize());
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', handleResize);
    }

    return () => {
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', handleResize);
    };
  }, [drawFrame]);

  // Initial draw and IntersectionObserver viewport trigger
  useEffect(() => {
    drawFrame(currentFrameIndexRef.current);

    const canvas = canvasRef.current;
    if (!canvas || typeof IntersectionObserver === 'undefined') return;

    // Trigger preload when within one screen of the viewport
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            startProgressiveLoad();
          }
        }
      },
      { rootMargin: '100% 0px 100% 0px' }
    );

    io.observe(canvas);
    return () => io.disconnect();
  }, [drawFrame, startProgressiveLoad]);

  // Cleanup LRU cache on unmount
  useEffect(() => {
    const cache = lruCacheRef.current;
    return () => {
      if (cache) cache.clear();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt || `Scene ${sceneId} sequence`}
      className={`block w-full h-full object-cover select-none pointer-events-none ${className}`}
      style={{ backgroundColor: bg }}
    />
  );
});

/**
 * Helper to fetch and decode frame image via createImageBitmap with HTMLImageElement fallback.
 * @param {string} url
 * @returns {Promise<ImageBitmap | HTMLImageElement | null>}
 */
async function fetchFrameBitmap(url) {
  if (!url || typeof fetch === 'undefined') return null;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();

    if (typeof createImageBitmap === 'function') {
      return await createImageBitmap(blob);
    }

    return new Promise((resolve) => {
      if (typeof Image === 'undefined') {
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = URL.createObjectURL(blob);
    });
  } catch {
    return null;
  }
}

export default ScrollSequence;
