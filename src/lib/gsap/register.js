/**
 * GSAP & Plugins Registration Module
 *
 * Registers GSAP plugins once across the entire application lifecycle.
 * Configures default ScrollTrigger settings:
 * - invalidateOnRefresh: true (recomputes start/end values on resize/refresh)
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { splitText } from './splitText.js';

// Attach dummy plugin register method so gsap.registerPlugin accepts SplitText
const SplitTextPlugin = splitText;
if (typeof SplitTextPlugin.register !== 'function') {
  SplitTextPlugin.register = () => {};
}

// Register plugins once
gsap.registerPlugin(ScrollTrigger, Flip, SplitTextPlugin);

// Set global ScrollTrigger defaults per specification
ScrollTrigger.defaults({
  invalidateOnRefresh: true,
});

export { gsap, ScrollTrigger, Flip, splitText as SplitText };
export default gsap;
