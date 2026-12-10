// Shared pieces for every scene. All of them are pure functions of the absolute time t (seconds): no clocks, no
// unseeded randomness. Real material only: Mixkit Free footage (public/clips), real page captures (public/grabs, the
// sentence boxes measured from the DOM in docs/grab_boxes.json), @undefinedKi's own grid video, Simple Icons logos.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { C, FONT, FPS, lift } from '../themes/tokens';
import { clamp, easeInCubic, easeInOutCubic, easeOutCubic, easeOutQuint, invLerp, lerp } from '../animation/anim';
import { noise1 } from '../animation/rng';
import BOXES from '../../docs/grab_boxes.json';

type Box = { url: string; title: string; rects: number[][]; viewport: number[]; dsf: number };
export const GRAB = BOXES as unknown as Record<string, Box>;
const IMG_W = (id: string) => (GRAB[id]?.viewport[0] ?? 1000) * (GRAB[id]?.dsf ?? 2);
const IMG_H = (id: string) => (GRAB[id]?.viewport[1] ?? 1250) * (GRAB[id]?.dsf ?? 2);

/** the studio floor: lit graphite with a slow light drift and a faint dot grid (a surface, not a swatch) */
export const Ground: React.FC<{ t: number; tint?: string; light?: number }> = ({ t, tint = '#1A1F2D', light = 1 }) => (
  <AbsoluteFill style={{ background: C.base }}>
    <AbsoluteFill style={{ background: `radial-gradient(1100px 1000px at ${50 + 8 * noise1(t / 6, 3)}% ${30 + 5 * noise1(t / 7, 4)}%, ${tint} 0%, rgba(10,11,15,0) 70%)`, opacity: light }} />
    <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1.3px, transparent 1.6px)', backgroundSize: '38px 38px',
      backgroundPosition: `${(t * 6) % 38}px ${(t * 10) % 38}px`, maskImage: 'radial-gradient(900px 1200px at 50% 45%, black 20%, transparent 75%)' }} />
  </AbsoluteFill>
);

/** film grain + vignette over everything (seeded per frame) */
export const Finish: React.FC<{ t: number }> = ({ t }) => {
  const seed = Math.floor(t * FPS) % 97;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 60 }}>
      <svg width="1080" height="1920" style={{ position: 'absolute', opacity: 0.07, mixBlendMode: 'overlay' }}>
        <filter id={`g${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} /></filter>
        <rect width="1080" height="1920" filter={`url(#g${seed})`} />
      </svg>
      <AbsoluteFill style={{ background: 'radial-gradient(130% 95% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)' }} />
    </AbsoluteFill>
  );
};

/** full-bleed footage, frame-exact: the clip's source second `from` plays at film time `at` (portrait clips in public/clips) */
export const Clip: React.FC<{ src: string; at: number; t: number; from?: number; dur?: number; push?: [number, number]; ox?: number; oy?: number;
  dim?: number; blur?: number; style?: React.CSSProperties }> = ({ src, at: a, t, from = 0, dur = 4, push = [1.04, 1.12], ox = 0, oy = 0, dim = 0, blur = 0, style }) => {
  const u = clamp((t - a) / dur), s = lerp(push[0], push[1], easeInOutCubic(u));
  return (
    <AbsoluteFill style={{ overflow: 'hidden', ...style }}>
      <Sequence from={Math.round(a * FPS)} layout="none">
        <OffthreadVideo src={staticFile(`clips/${src}.mp4`)} muted startFrom={Math.round(from * FPS)}
          style={{ position: 'absolute', width: 1080, height: 1920, objectFit: 'cover', transform: `translate(${ox}px, ${oy}px) scale(${s})`,
            filter: `saturate(0.9) contrast(1.06) brightness(${1 - dim})${blur ? ` blur(${blur}px)` : ''}` }} />
      </Sequence>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,11,15,0.45) 0%, rgba(10,11,15,0) 22%, rgba(10,11,15,0) 62%, rgba(10,11,15,0.7) 100%)' }} />
    </AbsoluteFill>
  );
};

/** union of a capture's measured sentence rects (image px) */
export const focusOf = (id: string, which?: number[]) => {
  const rs = (GRAB[id]?.rects ?? []).filter((_, i) => !which || which.includes(i));
  if (!rs.length) return { x: IMG_W(id) / 2, y: IMG_H(id) / 2, w: IMG_W(id) * 0.6, h: 60 };
  const x0 = Math.min(...rs.map((r) => r[0])), y0 = Math.min(...rs.map((r) => r[1]));
  const x1 = Math.max(...rs.map((r) => r[0] + r[2])), y1 = Math.max(...rs.map((r) => r[1] + r[3]));
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
};

/** a real page capture in a lit panel. The camera pushes from the page onto the measured sentence (zoomAt .. +zoomDur),
 *  and a marker sweeps the sentence on the spoken word (markAt). `fit` = sentence width as a share of the panel. */
export const Grab: React.FC<{ id: string; t: number; x: number; y: number; w: number; h: number; inAt: number;
  zoomAt?: number; zoomDur?: number; markAt?: number; fit?: number; color?: string; which?: number[]; from?: 'up' | 'right' | 'down' | 'left' | 'none';
  outAt?: number; label?: string; tilt?: number; maxScale?: number; focusDy?: number; focus?: { x: number; y: number; w: number; h: number }; children?: React.ReactNode }> = (p) => {
  const { id, t, x, y, w, h, inAt, zoomAt = inAt + 0.15, zoomDur = 0.9, markAt = zoomAt + 0.35, fit = 0.86, color = C.accent,
    which, from = 'up', outAt = 1e9, label, tilt = 0, maxScale = 1.25, focusDy = 0 } = p;
  if (t < inAt - 0.02 || t > outAt + 0.4) return null;
  const iw = IMG_W(id), ih = IMG_H(id), f = p.focus ?? focusOf(id, which);
  const s0 = w / iw, s1 = Math.min(maxScale, (w * fit) / Math.max(f.w, 1));
  const e = easeInOutCubic(invLerp(zoomAt, zoomAt + zoomDur, t)), s = lerp(s0, s1, e);
  const c0 = { x: iw / 2, y: clamp(f.y, (h / 2) / s0, ih - (h / 2) / s0) };
  const cx = lerp(c0.x, f.x, e), cy = lerp(c0.y, f.y + focusDy, e);
  const pin = easeOutQuint(invLerp(inAt, inAt + 0.38, t)), out = easeInCubic(invLerp(outAt, outAt + 0.28, t));
  const d = (1 - pin) * 160 + out * 60;
  const off = from === 'up' ? [0, d] : from === 'down' ? [0, -d] : from === 'right' ? [d * 1.6, 0] : from === 'left' ? [-d * 1.6, 0] : [0, 0];
  const host = (GRAB[id]?.url ?? '').replace(/^https?:\/\/(www\.)?/, '').split('/')[0].replace('platform.twitter.com', 'x.com');
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h + 58, opacity: clamp(pin * 1.4) * (1 - out),
      transform: `translate(${off[0]}px, ${off[1]}px) scale(${lerp(0.94, 1, pin) * (1 - 0.06 * out)}) perspective(1600px) rotateX(${(1 - pin) * 10 + tilt}deg)`,
      transformOrigin: '50% 0%', borderRadius: 26, overflow: 'hidden', background: '#fff', boxShadow: lift(1.1), border: `1px solid ${C.line}` }}>
      <div style={{ height: 58, background: '#1B1F29', display: 'flex', alignItems: 'center', gap: 14, padding: '0 24px', fontFamily: FONT.ui, fontSize: 25, color: '#C9CDD6' }}>
        <svg width="18" height="20" viewBox="0 0 18 20"><rect x="2" y="9" width="14" height="10" rx="2" fill="#8E95A3" /><path d="M5 9V6a4 4 0 0 1 8 0v3" stroke="#8E95A3" strokeWidth="2.2" fill="none" /></svg>
        <span style={{ fontWeight: 600 }}>{host}</span>
        {label ? <span style={{ color: '#7F8695', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>· {label}</span> : null}
      </div>
      <div style={{ position: 'relative', width: w, height: h, overflow: 'hidden', background: '#fff' }}>
        <div style={{ position: 'absolute', left: w / 2 - cx * s, top: h / 2 - cy * s, width: iw, height: ih, transform: `scale(${s})`, transformOrigin: '0 0' }}>
          <Img src={staticFile(`grabs/${id}.jpg`)} style={{ width: iw, height: ih, display: 'block' }} />
          {(GRAB[id]?.rects ?? []).filter((_, i) => !which || which.includes(i)).map((r, i) => {
            const m = easeOutCubic(invLerp(markAt + i * 0.16, markAt + i * 0.16 + 0.32, t));
            return <div key={i} style={{ position: 'absolute', left: r[0] - 6, top: r[1] - 2, width: (r[2] + 12) * m, height: r[3] + 4, background: color,
              opacity: 0.55, mixBlendMode: 'multiply', borderRadius: 6 }} />;
          })}
          {p.children}
        </div>
      </div>
    </div>
  );
};

/** type that arrives from oversize and decelerates (never grows from zero) */
export const Slam: React.FC<{ t: number; at: number; text: string; size: number; y: number; color?: string; weight?: number; stretch?: number;
  from?: number; dur?: number; outAt?: number; x?: number; align?: 'center' | 'left'; glow?: boolean; track?: number }> = (p) => {
  const { t, at: a, text, size, y, color = C.ink, weight = 900, stretch = 78, from = 2.6, dur = 0.34, outAt = 1e9, x = 540, align = 'center', glow, track = 0 } = p;
  if (t < a - 0.01) return null;
  const k = easeOutQuint(invLerp(a, a + dur, t)), o = easeInCubic(invLerp(outAt, outAt + 0.22, t));
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? 0 : x, width: align === 'center' ? 1080 : undefined, top: y, textAlign: align,
      fontFamily: FONT.display, fontWeight: weight, fontStretch: `${stretch}%`, fontSize: size, lineHeight: 0.92, color, letterSpacing: track,
      opacity: clamp(k * 2.2) * (1 - o), transform: `scale(${lerp(from, 1, k) * (1 - 0.15 * o)}) translateY(${-o * 30}px)`, transformOrigin: align === 'center' ? '50% 50%' : '0% 50%',
      textShadow: glow ? `0 0 ${40 * k}px ${color}66, 0 6px 30px rgba(0,0,0,0.6)` : '0 6px 30px rgba(0,0,0,0.6)', whiteSpace: 'pre' }}>{text}</div>
  );
};

/** a quiet source credit (sentence case, small): channel rule, never a HUD */
export const Credit: React.FC<{ t: number; at: number; text: string; y: number; x?: number; outAt?: number }> = ({ t, at: a, text, y, x, outAt = 1e9 }) => {
  const k = easeOutCubic(invLerp(a, a + 0.3, t)) * (1 - invLerp(outAt, outAt + 0.2, t));
  return <div style={{ position: 'absolute', top: y, left: x ?? 0, width: x == null ? 1080 : undefined, textAlign: x == null ? 'center' : 'left',
    fontFamily: FONT.ui, fontSize: 26, color: C.ink2, opacity: k, letterSpacing: 0.2 }}>{text}</div>;
};

/** a Simple Icons logo tinted by mask */
export const Logo: React.FC<{ name: string; size: number; color?: string; style?: React.CSSProperties }> = ({ name, size, color = C.ink, style }) => (
  <div style={{ width: size, height: size, background: color, WebkitMaskImage: `url(${staticFile(`logos/${name}.svg`)})`, WebkitMaskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'center', ...style }} />
);

// @undefinedKi's grid video (1080x1350): its cells and rows, measured on frame 9 s
export const UK = { cols: [[45, 363], [382, 699], [717, 1035]], rows: [[183, 500], [555, 873], [927, 1245]], labels: [150, 522, 894] };

/** one window of @undefinedKi's own video (source px box), shown at (x,y,w); plays in sync with film time from `at` */
export const UKWindow: React.FC<{ t: number; at: number; box: [number, number, number, number]; x: number; y: number; w: number; from?: number;
  radius?: number; style?: React.CSSProperties; glow?: string }> = ({ t, at: a, box, x, y, w, from = 0, radius = 22, style, glow }) => {
  const s = w / box[2], h = box[3] * s;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', borderRadius: radius, background: '#F3F2EE',
      boxShadow: glow ? `${lift(0.9)}, 0 0 0 3px ${glow}` : lift(0.9), ...style }}>
      <Sequence from={Math.round(a * FPS)} layout="none">
        <OffthreadVideo src={staticFile('clips/undefinedki.mp4')} muted startFrom={Math.round(from * FPS)}
          style={{ position: 'absolute', left: -box[0] * s, top: -box[1] * s, width: 1080 * s, height: 1350 * s }} />
      </Sequence>
    </div>
  );
};
export const cellBox = (row: number, col: number): [number, number, number, number] =>
  [UK.cols[col][0], UK.rows[row][0], UK.cols[col][1] - UK.cols[col][0], UK.rows[row][1] - UK.rows[row][0]];
export const rowBox = (row: number): [number, number, number, number] => [30, UK.labels[row] - 6, 1020, UK.rows[row][1] - UK.labels[row] + 22];

export { clamp, invLerp, lerp, easeOutQuint, easeOutCubic, easeInCubic, easeInOutCubic };
