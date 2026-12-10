// The reel's one world: a browser window lying on a ground made from its own page (blurred), seen through one camera
// that pushes into the real capture. Pieces: Clip (a capture frame chosen by the reel time), Win (window chrome + page),
// Stage (the camera), Ground, Rip (a page torn in two), Cursor (drawn from the capture's own mouse log), Tag (the tool).
import React from 'react';
import { AbsoluteFill, Freeze, Img, OffthreadVideo, staticFile } from 'remotion';
import tours from '../reel/tours.json';
import { CamKey } from '../reel/sites';
import { clamp, easeInCubic, easeInOutCubic, easeOutQuint, invLerp, lerp } from '../animation/anim';
import { noise1 } from '../animation/rng';
import { FONT } from '../themes/tokens';

export const FPS = 60;
/** the window at rest: page 960 x 600 (the 1440 x 900 capture), a 40 px bar above it */
export const WIN = { x: 60, y: 640, w: 960, h: 600, bar: 40 };
export const CY = 930;
export const K = { ink: '#121114', paper: '#F5F1E8', hot: '#FF4B26', bone: '#EDE7DA', mute: '#8F8A80' };

type Tour = { fps: number; n: number; dur: number; x: number[]; y: number[]; c: number[] };
const T = tours as unknown as Record<string, Tour>;
export const tourOf = (id: string): Tour | undefined => T[id];

/** clip second for reel second t from [reel s, clip s] anchors: held before the first, rate 1 after the last */
export function clipT(anchors: [number, number][], t: number): number {
  if (t <= anchors[0][0]) return anchors[0][1];
  for (let i = 0; i < anchors.length - 1; i++) {
    const [a0, c0] = anchors[i], [a1, c1] = anchors[i + 1];
    if (t < a1) return lerp(c0, c1, invLerp(a0, a1, t));
  }
  const [aL, cL] = anchors[anchors.length - 1];
  return cL + (t - aL);
}

/** one frame of a captured clip, picked by clip second (exact frame, any mapping) */
export const Clip: React.FC<{ id: string; s: number; style?: React.CSSProperties }> = ({ id, s, style }) => {
  const tr = T[id], last = tr ? tr.n - 1 : 0;
  const f = Math.max(0, Math.min(last, Math.round(s * FPS)));
  return (
    <Freeze frame={f}>
      <OffthreadVideo src={staticFile(`clips/${id}.mp4`)} muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', ...style }} />
    </Freeze>
  );
};

/** window chrome: traffic lights + address bar text (the small print lives here, in the world, not as a HUD) */
export const Bar: React.FC<{ url: string; dark: boolean }> = ({ url, dark }) => (
  <div style={{ height: WIN.bar, display: 'flex', alignItems: 'center', gap: 7, padding: '0 14px', background: dark ? '#1C1C1F' : '#E9E5DC', borderBottom: `1px solid ${dark ? '#2A2A2E' : '#D6D0C4'}` }}>
    {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <span key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c }} />)}
    <span style={{ marginLeft: 14, flex: 1, height: 24, borderRadius: 7, background: dark ? '#2A2A2F' : '#F7F4ED', color: dark ? '#A8A6AE' : '#6B665C',
      fontFamily: FONT.mono, fontSize: 15, display: 'flex', alignItems: 'center', paddingLeft: 12, whiteSpace: 'nowrap', overflow: 'hidden' }}>{url}</span>
  </div>
);

/** a whole window at the rest position; `children` is the page (960 x 600) */
export const Win: React.FC<{ url: string; dark: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ url, dark, children, style }) => (
  <div style={{ position: 'absolute', left: WIN.x, top: WIN.y - WIN.bar, width: WIN.w, height: WIN.h + WIN.bar, borderRadius: 14, overflow: 'hidden',
    background: dark ? '#0B0B0D' : '#FBFAF7', boxShadow: '0 50px 120px rgba(0,0,0,.55), 0 8px 24px rgba(0,0,0,.35)', ...style }}>
    <Bar url={url} dark={dark} />
    <div style={{ position: 'relative', width: WIN.w, height: WIN.h, overflow: 'hidden' }}>{children}</div>
  </div>
);

/** camera key at beat second d (zoom eased in log space, state-to-state ease) */
export function camAt(keys: CamKey[], d: number): Required<CamKey> {
  const fill = (k: CamKey) => ({ r: 0, ...k }) as Required<CamKey>;
  if (d <= keys[0].d) return fill(keys[0]);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = fill(keys[i]), b = fill(keys[i + 1]);
    if (d < b.d) {
      const e = easeInOutCubic(invLerp(a.d, b.d, d));
      return { d, u: lerp(a.u, b.u, e), v: lerp(a.v, b.v, e), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), e)), r: lerp(a.r, b.r, e) };
    }
  }
  return fill(keys[keys.length - 1]);
}

/** the camera: centres page point (u, v) at the frame centre, zoom z, roll r; a breath of handheld drift on top */
export const Stage: React.FC<{ cam: Required<CamKey>; t: number; children: React.ReactNode; drift?: number }> = ({ cam, t, children, drift = 1 }) => {
  const px = WIN.x + cam.u * WIN.w, py = WIN.y + cam.v * WIN.h;
  const dx = drift * 5 * noise1(t * 0.9, 21), dy = drift * 4 * noise1(t * 0.8, 22), dr = drift * 0.25 * noise1(t * 0.6, 23);
  return (
    <AbsoluteFill style={{ transformOrigin: `540px ${CY}px`, transform: `translate(${dx}px, ${dy}px) scale(${cam.z}) rotate(${cam.r + dr}deg) translate(${540 - px}px, ${CY - py}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

/** the ground: the same page, enlarged, blurred and dimmed, so the window always sits in its own light */
export const Ground: React.FC<{ id?: string; s?: number; img?: string; dim?: number }> = ({ id, s = 0, img, dim = 0.42 }) => (
  <AbsoluteFill style={{ background: K.ink, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: -200, top: -200, width: 1480, height: 2320, filter: `blur(80px) saturate(1.3) brightness(${dim})` }}>
      {id ? <Clip id={id} s={s} style={{ objectFit: 'fill' }} /> : img ? <Img src={staticFile(img)} style={{ width: '100%', height: '100%', objectFit: 'fill' }} /> : null}
    </div>
    <AbsoluteFill style={{ background: 'radial-gradient(70% 34% at 50% 47%, rgba(255,244,226,.10) 0%, rgba(255,244,226,0) 100%), radial-gradient(120% 70% at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,.55) 100%)' }} />
  </AbsoluteFill>
);

/** jagged tear line from top to bottom of a W x H sheet (seeded, so every frame tears the same way) */
export function tearPts(W: number, H: number, seed: number, x0 = 0.52, lean = -0.08): [number, number][] {
  const pts: [number, number][] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const y = (i / n) * H, base = W * (x0 + lean * (i / n - 0.5));
    const j = 26 * noise1(i * 0.9, seed) + 11 * noise1(i * 3.7, seed + 7) + (i % 2 ? 7 : -7);
    pts.push([base + j, y]);
  }
  return pts;
}

/** a sheet (window or paper) torn in two along the tear; p = 0 whole, 1 gone. Halves accelerate away and spin. */
export const Rip: React.FC<{ p: number; W: number; H: number; seed: number; edge?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ p, W, H, seed, edge = '#F3EEE2', children, style }) => {
  if (p >= 1) return null;
  if (p <= 0) return <div style={{ position: 'absolute', width: W, height: H, ...style }}>{children}</div>;
  const pts = tearPts(W, H, seed), path = pts.map(([x, y]) => `${x}px ${y}px`).join(', ');
  const L = `polygon(-40px -40px, ${pts[0][0]}px -40px, ${path}, ${pts[pts.length - 1][0]}px ${H + 40}px, -40px ${H + 40}px)`;
  const R = `polygon(${W + 40}px -40px, ${pts[0][0]}px -40px, ${path}, ${pts[pts.length - 1][0]}px ${H + 40}px, ${W + 40}px ${H + 40}px)`;
  const e = easeInCubic(p), sep = 14 * easeOutQuint(clamp(p * 6));   // a hair-line opens first, then they fly
  const line = pts.map(([x, y]) => `${x},${y}`).join(' ');
  const half = (clip: string, sx: number, rot: number, dy: number) => (
    <div style={{ position: 'absolute', inset: 0, clipPath: clip, transformOrigin: sx < 0 ? '0% 100%' : '100% 100%',
      transform: `translateX(${sx * (sep + 900 * e)}px) translateY(${dy * e}px) rotate(${rot * e}deg)` }}>
      {children}
      <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <polyline points={line} fill="none" stroke={edge} strokeWidth={9} strokeLinejoin="round" />
        <polyline points={line} fill="none" stroke="rgba(0,0,0,.25)" strokeWidth={2} strokeLinejoin="round" transform={`translate(${sx * 4},0)`} />
      </svg>
    </div>
  );
  return (
    <div style={{ position: 'absolute', width: W, height: H, ...style }}>
      {half(L, -1, -14, 160)}
      {half(R, 1, 11, 120)}
    </div>
  );
};

/** a sheet slamming down from oversize (lands decelerating, most travel in the first 4-8 frames) */
export function slam(t: number, at: number, dur = 0.16) {
  const p = easeOutQuint(invLerp(at, at + dur, t));
  return { s: lerp(1.28, 1, p), r: lerp(-5, 0, p), o: clamp((t - at) / 0.03), p };
}

/** the capture's own cursor (the mouse the capture moved), drawn in page space; size held near-constant on screen */
export const Cursor: React.FC<{ id: string; s: number; z: number; show?: number }> = ({ id, s, z, show = 1 }) => {
  const tr = T[id]; if (!tr || show <= 0) return null;
  const i = Math.max(0, Math.min(tr.n - 1, Math.round(s * FPS)));
  const x = WIN.x + tr.x[i] * WIN.w, y = WIN.y + tr.y[i] * WIN.h;
  const press = tr.c.some((c) => i >= c && i < c + 3), sz = (40 / Math.pow(z, 0.62)) * (press ? 0.86 : 1);
  return (
    <svg width={sz} height={sz * 1.45} viewBox="0 0 20 29" style={{ position: 'absolute', left: x - sz * 0.08, top: y - sz * 0.05, opacity: show, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,.45))' }}>
      <path d="M1.5 1.5 L1.5 22.5 L6.6 17.6 L10.2 26.4 L13.9 24.8 L10.4 16.3 L17.6 16.3 Z" fill="#fff" stroke="#0b0b0c" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
};

/** the tool's tag: name + real path + one fact. Crashes in from oversize on the tool's name, steps back after 1.6 s
 *  (emphasis is spent once), leaves by shrinking. `side` alternates per beat so it is never pinned in one place. */
export const Tag: React.FC<{ t: number; at: number; end: number; tool: string; path: string; fact?: string; top?: number; roll?: number; side?: 'l' | 'r' }> = ({ t, at, end, tool, path, fact, top = 236, roll = -2, side = 'l' }) => {
  if (t < at || t > end) return null;
  const p = easeOutQuint(invLerp(at, at + 0.22, t)), q = easeInCubic(invLerp(end - 0.16, end, t));
  const sub = easeOutQuint(invLerp(at + 0.14, at + 0.4, t)), back = easeInOutCubic(invLerp(at + 1.6, at + 2.0, t));
  const k = lerp(2.1, 1, p) * lerp(1, 0.74, back) * (1 - 0.6 * q);
  return (
    <div style={{ position: 'absolute', left: 64, right: 64, top: top - 14 * back, zIndex: 30, display: 'flex', justifyContent: side === 'l' ? 'flex-start' : 'flex-end',
      transformOrigin: side === 'l' ? '0% 0%' : '100% 0%', transform: `scale(${k}) rotate(${roll * p}deg)`, opacity: clamp(p * 3) * (1 - q) }}>
      <div style={{ background: K.paper, border: `4px solid ${K.ink}`, borderRadius: 18, padding: '16px 26px 18px', boxShadow: `8px 8px 0 ${K.ink}` }}>
        <div style={{ fontFamily: FONT.display, fontWeight: 900, fontStretch: '78%', fontSize: 88, lineHeight: 0.95, color: K.ink, letterSpacing: -1 }}>{tool}</div>
        <div style={{ marginTop: 10, fontFamily: FONT.mono, fontSize: 27, color: K.ink, opacity: sub, transform: `translateY(${(1 - sub) * 10}px)` }}>{path}</div>
        {fact ? <div style={{ marginTop: 4, fontFamily: FONT.mono, fontSize: 24, color: '#5E5950', opacity: sub }}>{fact}</div> : null}
      </div>
    </div>
  );
};

/** where the strike crosses the portfolio slop's headline, in stage space (hook and folio beat share it) */
export const STRIKE = { x: WIN.x + 250, y: WIN.y + 168, w: 460 };

/** a marker strike scribbled across a sheet (drawn by its stroke length over `dur`) */
export const Strike: React.FC<{ p: number; x: number; y: number; w: number }> = ({ p, x, y, w }) => {
  if (p <= 0) return null;
  const d = `M ${x} ${y + 30} C ${x + w * 0.25} ${y - 40}, ${x + w * 0.45} ${y + 70}, ${x + w * 0.6} ${y + 6} S ${x + w * 0.9} ${y - 50}, ${x + w} ${y - 4}`;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <path d={d} fill="none" stroke={K.hot} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(p)} style={{ filter: 'drop-shadow(0 4px 0 rgba(0,0,0,.35))' }} />
    </svg>
  );
};

/** desk ground for the paper and the deck: warm dark surface with a top light */
export const Desk: React.FC = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(90% 60% at 50% 38%, #3A332C 0%, #1D1A17 62%, #0E0C0B 100%)' }}>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 0.16, mixBlendMode: 'overlay' }}>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={4} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width={1080} height={1920} filter="url(#grain)" />
    </svg>
  </AbsoluteFill>
);
