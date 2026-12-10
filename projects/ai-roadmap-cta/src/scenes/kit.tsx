// Shared pieces for every scene. All of them are pure functions of the absolute time t (seconds): no clocks, no
// unseeded randomness. Real material only: Mixkit Free footage (public/clips), Simple Icons logos (public/logos), and
// our own redrawing of @_avichawla's roadmap (no screen grabs of his post: the user's brief).
import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { C, FONT, FPS, lift } from '../themes/tokens';
import { clamp, easeInCubic, easeInOutCubic, easeOutCubic, easeOutQuint, invLerp, lerp } from '../animation/anim';
import { noise1 } from '../animation/rng';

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

/** full-bleed footage, frame-exact: the clip's source second `from` plays at film time `at` (portrait clips in public/clips).
 *  The push scales about (ox0, oy0) so a tracked face can be followed through the zoom. */
export const Clip: React.FC<{ src: string; at: number; t: number; from?: number; dur?: number; push?: [number, number]; dim?: number; blur?: number;
  origin?: [number, number]; style?: React.CSSProperties; grad?: boolean }> = ({ src, at: a, t, from = 0, dur = 4, push = [1.04, 1.12], dim = 0, blur = 0, origin = [540, 960], style, grad = true }) => {
  const s = clipScale(t, a, dur, push);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', ...style }}>
      <Sequence from={Math.round(a * FPS)} layout="none">
        <OffthreadVideo src={staticFile(`clips/${src}.mp4`)} muted startFrom={Math.round(from * FPS)}
          style={{ position: 'absolute', width: 1080, height: 1920, objectFit: 'cover', transform: `scale(${s})`, transformOrigin: `${origin[0]}px ${origin[1]}px`,
            filter: `saturate(0.9) contrast(1.06) brightness(${1 - dim})${blur ? ` blur(${blur}px)` : ''}` }} />
      </Sequence>
      {grad ? <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,11,15,0.45) 0%, rgba(10,11,15,0) 22%, rgba(10,11,15,0) 62%, rgba(10,11,15,0.7) 100%)' }} /> : null}
    </AbsoluteFill>
  );
};
export const clipScale = (t: number, a: number, dur: number, push: [number, number]) => lerp(push[0], push[1], easeInOutCubic(clamp((t - a) / dur)));
/** where a source pixel lands on screen under the Clip push (scale s about origin o) */
export const onScreen = (p: { x: number; y: number }, s: number, o: [number, number] = [540, 960]) => ({ x: o[0] + (p.x - o[0]) * s, y: o[1] + (p.y - o[1]) * s });

/** piecewise-linear face track read off 0.5 s / 1 s contact sheets: [[clip second, x, y], ...] in source px */
export const track = (pts: [number, number, number][], s: number) => {
  if (s <= pts[0][0]) return { x: pts[0][1], y: pts[0][2] };
  for (let i = 1; i < pts.length; i++) if (s <= pts[i][0]) {
    const u = (s - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
    return { x: lerp(pts[i - 1][1], pts[i][1], u), y: lerp(pts[i - 1][2], pts[i][2], u) };
  }
  const l = pts[pts.length - 1]; return { x: l[1], y: l[2] };
};

/** a lime pin on a person: ring + tag, arriving from oversize on its word */
export const Pin: React.FC<{ t: number; at: number; x: number; y: number; text: string; side?: 'left' | 'right'; outAt?: number; r?: number }> = ({ t, at: a, x, y, text, side = 'right', outAt = 1e9, r = 34 }) => {
  const k = easeOutQuint(invLerp(a - 0.03, a + 0.32, t)) * (1 - easeOutCubic(invLerp(outAt, outAt + 0.25, t)));
  if (k <= 0) return null;
  const ring = 0.5 + 0.5 * Math.sin((t - a) * 6);
  return (
    <>
      <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: 999, border: `5px solid ${C.accent}`,
        boxShadow: `0 0 ${18 + 16 * ring}px ${C.accent}`, transform: `scale(${lerp(2.6, 1, k)})`, opacity: clamp(k * 2) }} />
      <div style={{ position: 'absolute', top: y - r - 2, ...(side === 'right' ? { left: x + r + 16 } : { right: 1080 - x + r + 16 }), padding: '10px 26px', borderRadius: 99,
        background: C.accent, color: '#0A0B0F', fontFamily: FONT.display, fontWeight: 800, fontStretch: '84%', fontSize: 46, whiteSpace: 'nowrap',
        transform: `translateX(${(1 - k) * (side === 'right' ? 60 : -60)}px)`, opacity: clamp(k * 2), boxShadow: lift(0.6) }}>{text}</div>
    </>
  );
};

/** type that arrives from oversize and decelerates (never grows from zero) */
export const Slam: React.FC<{ t: number; at: number; text: string; size: number; y: number; color?: string; weight?: number; stretch?: number;
  from?: number; dur?: number; outAt?: number; x?: number; align?: 'center' | 'left'; glow?: boolean; track?: number }> = (p) => {
  const { t, at: a, text, size, y, color = C.ink, weight = 900, stretch = 78, from = 2.6, dur = 0.34, outAt = 1e9, x = 540, align = 'center', glow, track: tr = 0 } = p;
  if (t < a - 0.01) return null;
  const k = easeOutQuint(invLerp(a, a + dur, t)), o = easeInCubic(invLerp(outAt, outAt + 0.22, t));
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? 0 : x, width: align === 'center' ? 1080 : undefined, top: y, textAlign: align,
      fontFamily: FONT.display, fontWeight: weight, fontStretch: `${stretch}%`, fontSize: size, lineHeight: 0.92, color, letterSpacing: tr,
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
    WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'center', flexShrink: 0, ...style }} />
);

export { clamp, invLerp, lerp, easeOutQuint, easeOutCubic, easeInCubic, easeInOutCubic };
