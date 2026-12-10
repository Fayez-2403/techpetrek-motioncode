// The capture contract. Every site exports a TOUR: what the camera-operator does to the page, as keyframes in seconds.
// scripts/capture_site.mjs reads window.__TOUR, drives virtual time (performance.now / Date.now / rAF / timers /
// CSS + WAAPI animations), scrolls and moves the real mouse per frame, and screenshots. So a site must:
//   - animate only from rAF, GSAP, Motion, CSS animations/transitions or the scroll position (no <video>, no wall clock);
//   - use Math.random only through the seeded shim (the harness seeds it) or its own seeded rng;
//   - use native scroll (no smooth-scroll library), so the tour's scrollY is the page's scrollY.
export type TourKey = {
  t: number;            // seconds from the start of the tour
  y?: number | string;  // scrollY in CSS px, or a CSS selector to bring to the top (offset with dy)
  dy?: number;          // offset for a selector target (px, + moves the target lower on screen)
  mx?: number; my?: number;  // mouse position as a fraction of the viewport (0..1)
  click?: boolean;      // click at this key's mouse position
  ease?: 'inOut' | 'out' | 'in' | 'linear';   // easing from the previous key to this one (default inOut)
};
export type Tour = { duration: number; keys: TourKey[]; note?: string };
declare global { interface Window { __TOUR?: Tour; __READY?: boolean; __TOUR_STARTED?: boolean } }
export const isCapture = new URLSearchParams(location.search).has('capture');
export function registerTour(t: Tour) { window.__TOUR = t; }
export function markReady() { window.__READY = true; }   // call once fonts + images + 3D assets are loaded
// Start entrance animations here, not on mount: in a capture the page loads during a pre-roll, and the tour's t=0 is
// this event (fired at frame 0, after markReady). In a normal browser it runs on the next frame.
export function onTourStart(cb: () => void): () => void {
  if (!isCapture || window.__TOUR_STARTED) { const id = requestAnimationFrame(() => cb()); return () => cancelAnimationFrame(id); }
  const h = () => cb(); window.addEventListener('tour:start', h, { once: true }); return () => window.removeEventListener('tour:start', h);
}
