/**
 * Page Scroll Progress Hook
 *
 * Tracks the overall page scroll progress (from 0 to 1).
 * Driven by Lenis when active, falling back to window scroll events.
 */

import { useState, useEffect } from 'react';
import { useLenis } from './ScrollProvider.jsx';

/**
 * Hook to retrieve overall page scroll progress (0.0 to 1.0).
 *
 * @returns {number} Normalized progress between 0 and 1.
 */
export function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  const { lenis } = useLenis();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (lenis) {
      const handleLenisScroll = (e) => {
        const val = typeof e.progress === 'number' ? e.progress : 0;
        setProgress(Math.min(1, Math.max(0, val)));
      };

      lenis.on('scroll', handleLenisScroll);

      return () => {
        lenis.off('scroll', handleLenisScroll);
      };
    }

    // Native scroll fallback (e.g. reduced motion or when Lenis is not instantiated)
    const handleNativeScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const current = window.scrollY || doc.scrollTop || 0;
      const val = total > 0 ? current / total : 0;
      setProgress(Math.min(1, Math.max(0, val)));
    };

    handleNativeScroll();
    window.addEventListener('scroll', handleNativeScroll, { passive: true });
    window.addEventListener('resize', handleNativeScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleNativeScroll);
      window.removeEventListener('resize', handleNativeScroll);
    };
  }, [lenis]);

  return progress;
}

export default useScrollProgress;
