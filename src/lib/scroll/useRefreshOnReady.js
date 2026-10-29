/**
 * ScrollTrigger Refresh Orchestrator
 *
 * Refreshes ScrollTrigger after:
 * 1. document.fonts.ready resolves
 * 2. An optional array of media-ready promises resolve
 * 3. Window resize (debounced)
 * 4. Window orientation change (debounced)
 */

import { useEffect, useRef } from 'react';
import { ScrollTrigger } from '../gsap/register.js';

/**
 * Creates a debounced function that delays execution until delay ms have elapsed
 * since the last invocation. Includes a .cancel() method.
 *
 * @param {Function} fn - Function to debounce.
 * @param {number} delay - Milliseconds to delay.
 * @returns {Function & { cancel: () => void }}
 */
export function debounce(fn, delay = 250) {
  let timer = null;

  const debounced = function (...args) {
    if (timer !== null) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, delay);
  };

  debounced.cancel = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  return debounced;
}

/**
 * Hook to trigger ScrollTrigger.refresh() when assets and fonts are ready,
 * and on viewport resize/orientationchange events.
 *
 * @param {Array<Promise<any>>} [mediaPromises=[]] - List of promises indicating images/videos ready.
 * @param {number} [debounceMs=250] - Viewport resize debounce interval.
 */
export function useRefreshOnReady(mediaPromises = [], debounceMs = 250) {
  const promisesRef = useRef(mediaPromises);
  promisesRef.current = mediaPromises;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let isMounted = true;

    const refresh = () => {
      if (isMounted) {
        ScrollTrigger.refresh();
      }
    };

    // 1. Wait for document fonts
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (isMounted) refresh();
        })
        .catch(() => {});
    }

    // 2. Wait for any provided media promises
    const promises = promisesRef.current || [];
    if (promises.length > 0) {
      Promise.all(promises)
        .then(() => {
          if (isMounted) refresh();
        })
        .catch(() => {});
    }

    // 3. Debounced resize & orientationchange listeners
    const debouncedRefresh = debounce(refresh, debounceMs);

    window.addEventListener('resize', debouncedRefresh);
    window.addEventListener('orientationchange', debouncedRefresh);

    return () => {
      isMounted = false;
      debouncedRefresh.cancel();
      window.removeEventListener('resize', debouncedRefresh);
      window.removeEventListener('orientationchange', debouncedRefresh);
    };
  }, [debounceMs]);
}

export default useRefreshOnReady;
