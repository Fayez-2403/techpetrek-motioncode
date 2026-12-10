// Wa tawakkal (Journals of Sunnah): the reference reel's structure and cut rhythm (instagram.com/reel/DZcGIcVitG_; its
// music is added in Instagram, never baked in), with new pictures.
//   0.00-4.50  one continuous stick-figure shot: four generations, four worries (src/stick/opener.ts)
//   4.50-10.03 the answer: real Pexels photos of success, peace, wisdom and happiness, cut on the reference's own 35 cuts,
//              under the one Quran mention, at-Talaq 65:3, on a card.
// Pure function of the frame.
import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import D from '../config/tawakkul.json';
import { drawOpener } from '../stick/opener';
import { C, FONT, FPS } from '../themes/tokens';

export const TOTAL: number = D.frames;
type Slot = { f0: number; f1: number; t0: number; t1: number; group: string; img: string };
const SLOTS = D.slots as Slot[], GROUPS = D.groups as { id: string; word: string; f0: number; f1: number; t0: number; t1: number }[];
const O = D.opener, V = D.verse;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const inv = (a: number, b: number, x: number) => cl((x - a) / (b - a));
const out3 = (x: number) => 1 - (1 - cl(x)) ** 3;

const Opener: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current; if (!c) return; const ctx = c.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); drawOpener(ctx, t, O); }, [t]);
  return <canvas ref={ref} width={1080} height={1920} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920 }} />;
};

/** the shared question, once all four are in frame: words land 3 frames apart */
const Question: React.FC<{ t: number }> = ({ t }) => {
  const words = ['Yaa', 'Rabb,', 'will', 'I', 'even', 'make', 'it?'];
  return (
    <div style={{ position: 'absolute', left: 90, width: 900, top: 470, textAlign: 'center', fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 600,
      fontSize: 76, lineHeight: 1.12, color: C.ink, textWrap: 'balance' } as React.CSSProperties}>
      {words.map((w, i) => { const k = out3(inv(O.question + i * 0.05, O.question + i * 0.05 + 0.16, t));
        return <span key={i} style={{ display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 18}px)`, marginRight: 18 }}>{w}</span>; })}
    </div>
  );
};

/** one photo per slot: arrives a touch big and settles (most travel in the first frames), then the next cut */
const Montage: React.FC<{ t: number }> = ({ t }) => {
  const f = Math.round(t * FPS), i = SLOTS.findIndex((s) => f >= s.f0 && f < s.f1);   // by frame: the cut lands on the reference's exact frame
  const s = SLOTS[i < 0 ? SLOTS.length - 1 : i];
  const u = out3(inv(s.t0, s.t0 + 0.12, t)) * 0.7 + 0.3 * inv(s.t0, s.t1, t);
  const z = 1.1 - 0.06 * u, dx = ((i % 2) ? -1 : 1) * 14 * u;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: C.charcoal }}>
      <Img src={staticFile(s.img)} style={{ position: 'absolute', width: 1188, height: 2112, left: -54, top: -96,
        transform: `translateX(${dx}px) scale(${z})`, filter: 'saturate(0.9) contrast(1.05) brightness(0.9) sepia(0.1)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,12,11,0.7) 0%, rgba(8,12,11,0.38) 22%, rgba(8,12,11,0) 34%, rgba(8,12,11,0) 52%, rgba(8,12,11,0.5) 64%, rgba(8,12,11,0.8) 100%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(120% 85% at 50% 45%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.45) 100%)' }} />
    </AbsoluteFill>
  );
};

/** "with tawakkul comes" + the theme word, which cuts with the pictures on the beat-nearest cut */
const Theme: React.FC<{ t: number }> = ({ t }) => {
  const f = Math.round(t * FPS), g = GROUPS.find((x) => f >= x.f0 && f < x.f1) ?? GROUPS[GROUPS.length - 1];
  const k0 = out3(inv(GROUPS[0].t0, GROUPS[0].t0 + 0.25, t)), k = out3(inv(g.t0, g.t0 + 0.16, t));
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, textAlign: 'center' }}>
      <div style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 600, fontSize: 46, color: C.ivory, opacity: k0, transform: `translateY(${(1 - k0) * 12}px)`,
        textShadow: '0 2px 16px rgba(0,0,0,0.7)' }}>with tawakkul comes</div>
      <div style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 132, lineHeight: 1.05, color: C.gold, marginTop: 2,
        opacity: k, transform: `scale(${1.22 - 0.22 * k})`, textShadow: '0 4px 28px rgba(0,0,0,0.7)' }}>{g.word}</div>
    </div>
  );
};

/** the one Quran mention: at-Talaq 65:3, on a card */
const Verse: React.FC<{ t: number }> = ({ t }) => {
  const k = out3(inv(V.t0, V.t0 + 0.35, t)), k2 = out3(inv(V.t0 + 0.22, V.t0 + 0.55, t));
  return (
    <div style={{ position: 'absolute', left: 70, width: 940, top: 1150, padding: '26px 40px 24px', boxSizing: 'border-box', borderRadius: 30, textAlign: 'center',
      background: 'rgba(11,41,37,0.8)', border: `1.5px solid ${C.gold}66`, boxShadow: '0 20px 60px rgba(0,0,0,0.45)', opacity: k, transform: `translateY(${(1 - k) * 26}px)` }}>
      <div style={{ fontFamily: FONT.quran, fontSize: 62, lineHeight: 1.9, color: C.ivory, direction: 'rtl' }}>{V.ar}</div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 40, lineHeight: 1.2, color: C.gold, marginTop: 2, opacity: k2, textWrap: 'balance' } as React.CSSProperties}>{V.en}</div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 28, color: C.ivory, opacity: 0.75 * k2, marginTop: 10 }}>{V.ref}</div>
    </div>
  );
};

const Brand: React.FC<{ dark: boolean }> = ({ dark }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 206, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14 }}>
    <div style={{ width: 46, height: 46, borderRadius: 99, overflow: 'hidden', position: 'relative', boxShadow: `0 0 0 1.5px ${C.gold}99` }}>
      <Img src={staticFile('logo/journals-of-sunnah_512.png')} style={{ position: 'absolute', width: 97, height: 97, left: 23 - 256 * 0.1895, top: 23 - 160 * 0.1895 }} />
    </div>
    <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 30, color: dark ? C.ink : C.ivory, opacity: 0.9,
      textShadow: dark ? 'none' : '0 2px 12px rgba(0,0,0,0.8)' }}>@journals_of_sunnah</div>
  </div>
);

const Grain: React.FC<{ f: number; a: number }> = ({ f, a }) => (
  <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: a, mixBlendMode: 'multiply', pointerEvents: 'none' }}>
    <filter id={`g${f % 47}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 47} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width="1080" height="1920" filter={`url(#g${f % 47})`} />
  </svg>
);

export const Reel: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const opener = t < O.end;
  return (
    <AbsoluteFill style={{ background: C.charcoal }}>
      {opener ? <Opener t={t} /> : <Montage t={t} />}
      <Grain f={f} a={opener ? 0.16 : 0.08} />
      {opener ? <Question t={t} /> : <><Theme t={t} /><Verse t={t} /></>}
      <Brand dark={opener} />
    </AbsoluteFill>
  );
};
