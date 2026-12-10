// A split-flap departures board (the hook's object): each tile flips through the last few characters of its drum before
// it lands, staggered tile by tile. Pure function of t: a schedule of [time, text] targets, no state.
import React from 'react';
import { C, FONT, lift } from '../themes/tokens';
import { clamp } from '../animation/anim';

const DRUM = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ-?0123456789';
const STEP = 0.045;       // one flap fall, s
const STAGGER = 0.011;    // tile to tile, s

/** the characters a tile shows from prev to target: prev, then the drum character before the target, then the target */
const run = (prev: string, target: string): string[] => {
  if (prev === target) return [target];
  if (target === ' ' || prev === ' ') return [prev, target];   // to / from blank: one clean fall
  const i = DRUM.indexOf(target), j = DRUM.indexOf(prev);
  const back: string[] = [];
  for (let k = 1; k >= 1; k--) {
    const c = DRUM[(i - k + DRUM.length) % DRUM.length];
    const dist = (i - DRUM.indexOf(c) + DRUM.length) % DRUM.length, distPrev = (i - j + DRUM.length) % DRUM.length;
    if (c !== prev && dist < distPrev) back.push(c);   // only characters between prev and target on the drum
  }
  return [prev, ...back, target];
};

/** the state of tile i at t: from / to / progress u of the falling flap (u = 1: settled on `to`) */
const tileState = (sched: [number, string][], i: number, t: number) => {
  let k = -1;
  for (let s = 0; s < sched.length; s++) if (t >= sched[s][0] + i * STAGGER) k = s;
  if (k < 0) { const c = sched[0][1][i] ?? ' '; return { from: c, to: c, u: 1, flipping: false }; }
  const prev = k > 0 ? (sched[k - 1][1][i] ?? ' ') : (sched[0][1][i] ?? ' ');
  const target = sched[k][1][i] ?? ' ';
  const seq = run(prev, target), e = t - (sched[k][0] + i * STAGGER), j = Math.floor(e / STEP);
  if (j >= seq.length - 1) return { from: target, to: target, u: 1, flipping: false };
  return { from: seq[j], to: seq[j + 1], u: (e - j * STEP) / STEP, flipping: true };
};

const Glyph: React.FC<{ c: string; w: number; h: number; color: string; half: 'top' | 'bottom'; size: number }> = ({ c, w, h, color, half, size }) => (
  <div style={{ position: 'absolute', left: 0, top: half === 'top' ? 0 : -h / 2, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: FONT.display, fontWeight: 800, fontStretch: '84%', fontSize: size, color, lineHeight: 1 }}>{c === ' ' ? '' : c}</div>
);

/** one row of tiles. `sched` strings must be `n` characters (pad with spaces); `lit` tints the settled characters */
export const FlapRow: React.FC<{ t: number; sched: [number, string][]; n: number; x: number; y: number; w: number; h: number; gap?: number;
  color?: string; litAt?: number; litColor?: string }> = ({ t, sched, n, x, y, w, h, gap = 6, color = C.ink, litAt = 1e9, litColor = C.accent }) => {
  const size = h * 0.74;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {Array.from({ length: n }, (_, i) => {
        const s = tileState(sched, i, t), col = t >= litAt ? litColor : color;
        const half = (part: 'top' | 'bottom', c: string, extra?: React.CSSProperties) => (
          <div style={{ position: 'absolute', left: 0, top: part === 'top' ? 0 : h / 2, width: w, height: h / 2, overflow: 'hidden',
            background: part === 'top' ? '#1B1E26' : '#16181F', borderRadius: part === 'top' ? '8px 8px 0 0' : '0 0 8px 8px', ...extra }}>
            <Glyph c={c} w={w} h={h} color={col} half={part} size={size} />
          </div>
        );
        const fallTop = s.flipping && s.u < 0.5, fallBottom = s.flipping && s.u >= 0.5;
        const sc = Math.abs(Math.cos(Math.PI * s.u));
        return (
          <div key={i} style={{ position: 'relative', width: w, height: h, borderRadius: 8, boxShadow: lift(0.35) }}>
            {half('top', s.flipping ? s.to : s.to)}
            {half('bottom', s.flipping ? s.from : s.to)}
            {fallTop ? half('top', s.from, { transform: `scaleY(${sc})`, transformOrigin: '50% 100%', filter: `brightness(${1 - 0.5 * (1 - sc)})` }) : null}
            {fallBottom ? half('bottom', s.to, { transform: `scaleY(${sc})`, transformOrigin: '50% 0%', filter: `brightness(${1 - 0.4 * (1 - sc)})` }) : null}
            <div style={{ position: 'absolute', left: 0, right: 0, top: h / 2 - 1.5, height: 3, background: '#07080B' }} />
            <div style={{ position: 'absolute', inset: 0, borderRadius: 8, background: 'linear-gradient(180deg, rgba(255,255,255,0.06), rgba(0,0,0,0) 45%, rgba(0,0,0,0.25))', opacity: clamp(1) }} />
          </div>
        );
      })}
    </div>
  );
};

/** pad / centre a string to n characters, upper case */
export const pad = (s: string, n: number) => {
  const u = s.toUpperCase().slice(0, n), l = Math.floor((n - u.length) / 2);
  return ' '.repeat(l) + u + ' '.repeat(n - u.length - l);
};
