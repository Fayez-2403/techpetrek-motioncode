// folio helpers: seeded noise (radar), tour start, scroll-position reveals. Pure functions of time / scroll, no Math.random.
import { useEffect, useRef, useState } from 'react';
import { onTourStart } from '@/lib/tour';

export function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hash2(x: number, y: number) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296;
}
const sm = (t: number) => t * t * (3 - 2 * t);
export function vnoise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = sm(xf), v = sm(yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x: number, y: number) { return vnoise(x, y) * 0.62 + vnoise(x * 2.03 + 17.1, y * 2.03 - 9.4) * 0.28 + vnoise(x * 4.1 - 3.3, y * 4.1 + 5.7) * 0.1; }

/** seconds since tour:start (virtual clock in a capture), -1 before it. Shared by every rAF loop on the page. */
let tourT0 = -1;
export const tourTime = () => (tourT0 < 0 ? -1 : (performance.now() - tourT0) / 1000);
export function useTourStarted() {
  const [started, setStarted] = useState(false);
  useEffect(() => onTourStart(() => { if (tourT0 < 0) tourT0 = performance.now(); setStarted(true); }), []);
  return started;
}

/** true once the element's top has crossed `at` (fraction of the viewport height) after the tour started; read from scroll in rAF. */
export function useScrollReveal<T extends HTMLElement>(started: boolean, at = 0.86) {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!started || shown) return;
    let id = 0;
    const tick = () => {
      const el = ref.current;
      if (el && el.getBoundingClientRect().top < innerHeight * at) { setShown(true); return; }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [started, shown, at]);
  return [ref, shown] as const;
}

export const EASE = [0.22, 1, 0.36, 1] as const;   // expo-ish out, used by every entrance on the page
export const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
