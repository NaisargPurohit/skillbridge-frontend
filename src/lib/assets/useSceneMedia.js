import { useState, useEffect, useMemo, useCallback } from 'react';
import { fetchManifest, getScene, getFrameUrl as formatFrameUrl } from './manifest.js';
import { useMotion } from '../gsap/motionPrefs.js';

/**
 * Hook providing media metadata, progressive frame URLs, and responsive assets
 * for a specific landing story scene.
 *
 * @param {string} sceneId - Scene identifier (e.g., 's0', 's1', ...)
 * @returns {{
 *   type: 'sequence' | 'loop' | 'poster',
 *   frameCount: number,
 *   getFrameUrl: (i: number, size?: 'desktop' | 'mobile') => string,
 *   poster: string,
 *   alt: string,
 *   bg: string,
 *   focal: [number, number],
 *   isPlaceholder: boolean,
 *   progress: number,
 *   ready: boolean
 * }}
 */
export function useSceneMedia(sceneId = 's0') {
  const { reduced, isMobile } = useMotion();
  const [manifestMap, setManifestMap] = useState(null);
  const [ready, setReady] = useState(false);

  // Check Save-Data client hint
  const saveData = useMemo(() => {
    if (typeof navigator !== 'undefined' && navigator.connection) {
      return Boolean(navigator.connection.saveData);
    }
    return false;
  }, []);

  useEffect(() => {
    let active = true;

    fetchManifest()
      .then((map) => {
        if (active) {
          setManifestMap(map);
          setReady(true);
        }
      })
      .catch(() => {
        if (active) {
          setManifestMap({});
          setReady(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const scene = useMemo(() => {
    return getScene(sceneId, manifestMap);
  }, [sceneId, manifestMap]);

  // Determine media presentation type:
  // Forced to 'poster' under reduced motion or save-data constraint
  const effectiveType = useMemo(() => {
    if (reduced || saveData) {
      return 'poster';
    }
    return scene?.type || 'poster';
  }, [reduced, saveData, scene?.type]);

  const frameCount = useMemo(() => {
    if (effectiveType !== 'sequence') return 0;
    return scene?.frames || 0;
  }, [effectiveType, scene?.frames]);

  const getFrameUrl = useCallback(
    (i = 0, sizeOverride) => {
      const targetSize = sizeOverride || (isMobile ? 'mobile' : 'desktop');
      return formatFrameUrl(scene, i, targetSize);
    },
    [scene, isMobile]
  );

  return {
    type: effectiveType,
    frameCount,
    getFrameUrl,
    mp4: scene?.mp4 || '',
    webm: scene?.webm || '',
    poster: scene?.poster || '',
    alt: scene?.alt || '',
    bg: scene?.bg || '#0B1F1D',
    focal: scene?.focal || [0.5, 0.5],
    isPlaceholder: Boolean(scene?.isPlaceholder),
    progress: ready ? 1 : 0,
    ready,
  };
}

export default useSceneMedia;
