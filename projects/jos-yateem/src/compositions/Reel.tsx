// Late (Journals of Sunnah): the reference reel's recitation (instagram.com/reel/DgGMB-_NZRO, the end of al-Baqarah 2:286,
// added in Instagram with "Use audio" from 0:00, never baked in) over six faceless story scenes drawn on one canvas
// (src/story/scenes.ts). Text, all DOM so Chrome shapes the Arabic:
//   bottom  the recited words (Amiri Quran) landing on their Scribe times, Sahih International under them, "Al-Baqarah 2:286"
//   top     two story lines (ours), then from 14.88 s the hadith card (Sahih al-Bukhari 5304)
// Pure function of the frame.
import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import D from '../config/yateem.json';
import { drawScene } from '../story/scenes';
import { C, FONT, FPS } from '../themes/tokens';

export const TOTAL: number = D.frames;
const Q = D.quran, H = D.hadith;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const inv = (a: number, b: number, x: number) => cl((x - a) / (b - a));
const out3 = (x: number) => 1 - (1 - cl(x)) ** 3;
const SH = '0 2px 16px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.6)';

export const Scenes: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current; if (!c) return; drawScene(c.getContext('2d')!, t, D); }, [t]);
  return <canvas ref={ref} width={1080} height={1920} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920 }} />;
};

/** the recited phrase: every word shown faint, each lights on its recited time; the English with the phrase */
export const Ayah: React.FC<{ t: number }> = ({ t }) => {
  const ph = Q.phrases;
  let i = ph.findIndex((p, k) => t < (k === ph.length - 1 ? 1e9 : ph[k + 1].t0 - 0.1));
  if (i < 0) i = ph.length - 1;
  const p = ph[i], prevEnd = i > 0 ? ph[i].t0 - 0.1 : -1;
  const ke = i === 0 ? 1 : out3(inv(prevEnd, prevEnd + 0.2, t));
  return (
    <div style={{ position: 'absolute', left: 100, width: 880, top: 1262, textAlign: 'center', opacity: ke, transform: `translateY(${(1 - ke) * 14}px)` }}>
      <div style={{ direction: 'rtl', fontFamily: FONT.quran, fontSize: 58, lineHeight: 1.9, color: C.ivory, textShadow: SH, textWrap: 'balance' } as React.CSSProperties}>
        {p.words.map((w, j) => { const k = out3(inv(w.t0 - 0.05, w.t0 + 0.16, t));
          return <span key={j} style={{ display: 'inline-block', opacity: 0.3 + 0.7 * k, transform: `translateY(${(1 - k) * 6}px)`, margin: '0 8px' }}>{w.ar}</span>; })}
      </div>
      <div style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 600, fontSize: 36, lineHeight: 1.14, color: C.ivory, textShadow: SH, marginTop: 2, padding: '0 20px', textWrap: 'balance' } as React.CSSProperties}>{p.en}</div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 700, fontSize: 26, color: C.gold, textShadow: SH, marginTop: 8 }}>Al-Baqarah 2:286</div>
    </div>
  );
};

/** our two story lines, word by word, gone before the cut */
const Story: React.FC<{ t: number }> = ({ t }) => {
  const l = D.story.find((x) => t >= x.t0 - 0.05 && t < x.t1);
  if (!l) return null;
  const gone = 1 - inv(l.t1 - 0.2, l.t1, t);
  return (
    <div style={{ position: 'absolute', left: 90, width: 900, top: 318, textAlign: 'center', opacity: gone, fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 600,
      fontSize: 58, lineHeight: 1.1, color: C.ivory, textShadow: SH, textWrap: 'balance' } as React.CSSProperties}>
      {l.en.split(' ').map((w, i) => { const k = out3(inv(l.t0 + i * 0.075, l.t0 + i * 0.075 + 0.3, t));
        return <span key={i} style={{ display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 18}px)`, margin: '0 7px' }}>{w}</span>; })}
    </div>
  );
};

/** the hadith card: the Prophet's ﷺ words only, verbatim, with the reference */
export const Hadith: React.FC<{ t: number }> = ({ t }) => {
  if (t < H.t0) return null;
  const k = out3(inv(H.t0, H.t0 + 0.35, t));
  return (
    <div style={{ position: 'absolute', left: 62, width: 956, top: 262, opacity: k, transform: `translateY(${(1 - k) * -28}px)`, boxSizing: 'border-box',
      background: 'rgba(11,41,37,0.92)', border: `1.5px solid ${C.gold}`, borderRadius: 26, padding: '16px 34px 18px', textAlign: 'center', boxShadow: '0 14px 44px rgba(0,0,0,.4)' }}>
      <div style={{ direction: 'rtl', fontFamily: FONT.arabic, fontWeight: 700, fontSize: 58, lineHeight: 1.62, color: C.gold }}>{H.ar}</div>
      <div style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 600, fontSize: 37, lineHeight: 1.16, color: C.ivory, textWrap: 'balance' } as React.CSSProperties}>{H.en}</div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 700, fontSize: 27, color: C.gold, marginTop: 10 }}>
        the Prophet <span style={{ fontFamily: FONT.arabic }}>ﷺ</span> · {H.ref}
      </div>
    </div>
  );
};

export const Brand: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 196, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
    <div style={{ width: 46, height: 46, borderRadius: 23, overflow: 'hidden', position: 'relative', background: C.emerald, border: `1.5px solid ${C.gold}` }}>
      <Img src={staticFile('logo/journals-of-sunnah_512.png')} style={{ position: 'absolute', width: 97, height: 97, left: 23 - 256 * 0.1895, top: 23 - 160 * 0.1895 }} />
    </div>
    <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 30, color: C.ivory, textShadow: SH }}>@journals_of_sunnah</div>
  </div>
);

const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 0.09, mixBlendMode: 'overlay' }}>
    <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 7} /></filter>
    <rect width="100%" height="100%" filter="url(#g)" />
  </svg>
);

export const Reel: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  return (
    <AbsoluteFill style={{ background: C.charcoal }}>
      <Scenes t={t} />
      <Grain f={Math.floor(f / 2)} />
      <Brand />
      <Story t={t} />
      <Hadith t={t} />
      <Ayah t={t} />
    </AbsoluteFill>
  );
};
