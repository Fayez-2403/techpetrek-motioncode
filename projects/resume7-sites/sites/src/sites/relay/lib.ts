// relay helpers: seeded rng, tour time, scroll-position triggers. Pure functions of time / scroll, no Math.random.
import { useEffect, useRef, useState } from 'react';
import { onTourStart } from '@/lib/tour';

export function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** seconds since tour:start (virtual clock in a capture), -1 before it */
let tourT0 = -1;
export const tourTime = () => (tourT0 < 0 ? -1 : (performance.now() - tourT0) / 1000);
export function useTourStarted() {
  const [started, setStarted] = useState(false);
  useEffect(() => onTourStart(() => { if (tourT0 < 0) tourT0 = performance.now(); setStarted(true); }), []);
  return started;
}

/** tour time at which the element's top first crossed `at` × viewport height (after the tour started), or -1; read in rAF */
export function useScrollTrigger<T extends HTMLElement>(started: boolean, at = 0.86) {
  const ref = useRef<T>(null);
  const [firedAt, setFiredAt] = useState(-1);
  useEffect(() => {
    if (!started || firedAt >= 0) return;
    let id = 0;
    const tick = () => {
      const el = ref.current;
      if (el && el.getBoundingClientRect().top < innerHeight * at) { setFiredAt(Math.max(0, tourTime())); return; }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [started, firedAt, at]);
  return [ref, firedAt] as const;
}

/** false until the tour clock reaches `at` seconds (after the tour started), then true; read in rAF */
export function useTourAt(started: boolean, at: number) {
  const [hit, setHit] = useState(false);
  useEffect(() => {
    if (!started || hit) return;
    let id = 0;
    const tick = () => { if (tourTime() >= at) { setHit(true); return; } id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [started, hit, at]);
  return hit;
}

/** re-render every frame while `active`, returning the current tour time */
export function useTourClock(active = true) {
  const [t, setT] = useState(-1);
  useEffect(() => {
    if (!active) return;
    let id = 0;
    const tick = () => { setT(tourTime()); id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [active]);
  return t;
}

export const EASE = [0.22, 1, 0.36, 1] as const;
export const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
