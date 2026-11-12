/**
 * GSAP & Plugins Registration Module
 *
 * Registers GSAP plugins once across the entire application lifecycle.
 * Configures default ScrollTrigger settings:
 * - invalidateOnRefresh: true (recomputes start/end values on resize/refresh)
 *
 * Performance optimization:
 * - Flip plugin deferred since it is not needed above the fold.
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitText } from './splitText.js';

// Attach dummy plugin register method so gsap.registerPlugin accepts SplitText
const SplitTextPlugin = splitText;
if (typeof SplitTextPlugin.register !== 'function') {
  SplitTextPlugin.register = () => {};
}

// Register above-the-fold critical plugins
gsap.registerPlugin(ScrollTrigger, SplitTextPlugin);

// Expose GSAP and ScrollTrigger only during dev or when automated test flag is active
if (
  (import.meta.env.DEV ||
    import.meta.env.MODE === 'test' ||
    Boolean(typeof window !== 'undefined' && window.__SB_TEST__)) &&
  typeof window !== 'undefined'
) {
  window.gsap = gsap;
  window.ScrollTrigger = ScrollTrigger;
}

// Set global ScrollTrigger defaults per specification
ScrollTrigger.defaults({
  invalidateOnRefresh: true,
});

// Deferred Flip loader
let _Flip = null;
export async function getFlip() {
  if (!_Flip) {
    const mod = await import('gsap/Flip');
    _Flip = mod.Flip;
    gsap.registerPlugin(_Flip);
  }
  return _Flip;
}

export { gsap, ScrollTrigger, _Flip as Flip, splitText as SplitText };
export default gsap;
