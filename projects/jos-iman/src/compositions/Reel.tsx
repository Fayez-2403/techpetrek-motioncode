// Iman (Journals of Sunnah): the reference reel's talk (added in Instagram, never baked in) over real Pexels footage of Makkah,
// Madinah and Uhud. Urdu (Nastaliq) words land on their spoken times, the English line under them; the hadith the speaker
// quotes (Jami` at-Tirmidhi 2516) shows in its own Arabic. Pure function of the frame: no clocks, no unseeded randomness.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import D from '../config/iman.json';
import { C, FONT, FPS } from '../themes/tokens';

type Word = { w: string; t0: number; t1: number };
type Line = { ur: string; en: string; t0: number; t1: number; until: number; words: Word[] };
type Shot = { id: string; start: number; end: number };
const LINES = D.lines as Line[], SHOTS = D.shots as Shot[], HADITH = D.hadith as { t0: number; t1: number; ar: string }[];
export const TOTAL: number = D.frames;

const cl = (x: number) => Math.max(0, Math.min(1, x));
const inv = (a: number, b: number, x: number) => cl((x - a) / (b - a));
const out3 = (x: number) => 1 - (1 - cl(x)) ** 3;
const io = (x: number) => { const y = cl(x); return y < 0.5 ? 4 * y ** 3 : 1 - (-2 * y + 2) ** 3 / 2; };

/** one shot: its clip from its first frame, a slow push (and the 'dekho' punch-in in madinah_dusk) */
const ShotView: React.FC<{ s: Shot; t: number }> = ({ s, t }) => {
  const u = (t - s.start) / (s.end - s.start);
  let z = 1.0 + 0.06 * io(u);
  if (s.id === 'madinah_dusk') z = (t < D.punch ? 1.0 + 0.035 * io(inv(s.start, D.punch, t)) : 1.2 + 0.035 * io(inv(D.punch, s.end, t)))
    * (t >= D.punch ? 1 - 0.04 * (1 - out3(inv(D.punch, D.punch + 0.18, t))) : 1);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Sequence from={Math.round(s.start * FPS)} layout="none">
        <OffthreadVideo src={staticFile(`clips/${s.id}.mp4`)} muted
          style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${z})`, transformOrigin: '50% 46%',
            filter: 'saturate(0.88) contrast(1.06) brightness(0.86) sepia(0.12)' }} />
      </Sequence>
    </AbsoluteFill>
  );
};

/** the frame: vignette, the two reading gradients, and a seeded grain */
const Finish: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,12,11,0.72) 0%, rgba(8,12,11,0.35) 16%, rgba(8,12,11,0) 30%, rgba(8,12,11,0) 56%, rgba(8,12,11,0.55) 72%, rgba(8,12,11,0.82) 100%)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(40% 11% at 50% 14%, rgba(8,12,11,0.42) 0%, rgba(8,12,11,0) 100%)' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(120% 85% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)' }} />
    <svg width="1080" height="1920" style={{ position: 'absolute', opacity: 0.06, mixBlendMode: 'overlay' }}>
      <filter id={`g${f % 89}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 89} /></filter>
      <rect width="1080" height="1920" filter={`url(#g${f % 89})`} />
    </svg>
  </AbsoluteFill>
);

/** the title (the reference's own ایمان) and the brand line */
const Title: React.FC<{ t: number }> = ({ t }) => {
  const k = out3(inv(0.0, 0.5, t));
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 196, textAlign: 'center', opacity: 0.35 + 0.65 * k }}>
      <div style={{ fontFamily: FONT.urdu, fontWeight: 700, fontSize: 104, lineHeight: 1.6, color: C.gold, direction: 'rtl',
        textShadow: '0 4px 26px rgba(0,0,0,0.65)' }}>ایمان</div>
      <div style={{ marginTop: 6, fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 500, fontSize: 40, color: C.ivory, letterSpacing: 1,
        textShadow: '0 2px 14px rgba(0,0,0,0.7)' }}>Iman</div>
      <div style={{ marginTop: 18, display: 'inline-flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 46, height: 46, borderRadius: 99, overflow: 'hidden', position: 'relative', boxShadow: `0 0 0 1.5px ${C.gold}88, 0 4px 14px rgba(0,0,0,0.5)` }}>
          <Img src={staticFile('logo/journals-of-sunnah_512.png')} style={{ position: 'absolute', width: 97, height: 97, left: 23 - 256 * 0.1895, top: 23 - 160 * 0.1895 }} />
        </div>
        <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 30, color: C.ivory, opacity: 0.9, textShadow: '0 2px 12px rgba(0,0,0,0.8)' }}>@journals_of_sunnah</div>
      </div>
    </div>
  );
};

/** ﷺ in Nastaliq draws as a tall ornament: set it in Amiri, smaller, on the line */
const honor = (w: string) => w.includes('ﷺ') ? <>{w.replace('ﷺ', '').trim()}<span style={{ fontFamily: FONT.arabic, fontSize: '0.8em', marginRight: 8 }}>ﷺ</span></> : w;

/** the spoken line: Urdu words land on their times (right to left), the English line under them */
const Subtitle: React.FC<{ t: number }> = ({ t }) => {
  const L = LINES.find((l) => t >= l.t0 - 0.08 && t < l.until);
  if (!L) return null;
  const lineIn = out3(inv(L.t0 - 0.08, L.t0 + 0.2, t)), lineOut = 1 - inv(L.until - 0.12, L.until, t);
  return (
    <div style={{ position: 'absolute', left: 80, width: 920, bottom: 1920 - 1490, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: lineOut }}>
      <div style={{ width: 920, textAlign: 'center', direction: 'rtl', textWrap: 'balance', wordSpacing: 6,
        fontFamily: FONT.urdu, fontWeight: 600, fontSize: L.ur.length > 34 ? 54 : 60, lineHeight: 1.8, color: C.ivory } as React.CSSProperties}>
        {L.words.map((w, i) => {
          const k = out3(inv(w.t0 - 0.04, w.t0 + 0.2, t));
          return <React.Fragment key={i}>{i > 0 ? ' ' : ''}<span style={{ opacity: k, transform: `translateY(${(1 - k) * 14}px)`, display: 'inline-block',
            textShadow: '0 3px 18px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.6)' }}>{honor(w.w)}</span></React.Fragment>;
        })}
      </div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 44, lineHeight: 1.18, color: C.gold, textAlign: 'center', opacity: lineIn,
        transform: `translateY(${(1 - lineIn) * 10}px)`, textShadow: '0 2px 14px rgba(0,0,0,0.9)', maxWidth: 900, textWrap: 'balance' } as React.CSSProperties}>{L.en}</div>
    </div>
  );
};

/** the hadith the speaker quotes, in its own words */
const Hadith: React.FC<{ t: number }> = ({ t }) => {
  if (t < HADITH[0].t0 - 0.05) return null;
  const k = out3(inv(HADITH[0].t0, HADITH[0].t0 + 0.45, t));
  return (
    <div style={{ position: 'absolute', left: 70, width: 940, top: 560, padding: '30px 40px 26px', borderRadius: 30, boxSizing: 'border-box',
      background: 'rgba(11,41,37,0.62)', border: `1.5px solid ${C.gold}55`, backdropFilter: 'blur(6px)', boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
      opacity: k, transform: `translateY(${(1 - k) * 24}px)`, textAlign: 'center' }}>
      <div style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 600, fontSize: 32, color: C.gold }}>The Prophet ﷺ said</div>
      <div style={{ position: 'relative', height: 250, marginTop: 6 }}>
        {HADITH.map((h, i) => {
          const a = out3(inv(h.t0, h.t0 + 0.4, t)) * (1 - inv(h.t1 - 0.2, h.t1, t));
          return a > 0 ? <div key={i} style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', direction: 'rtl',
            fontFamily: FONT.arabic, fontWeight: 700, fontSize: 52, lineHeight: 1.75, color: C.ivory, opacity: a }}>{h.ar}</div> : null;
        })}
      </div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 28, color: C.ivory, opacity: 0.78 }}>Jāmiʿ at-Tirmidhī 2516 · ṣaḥīḥ (al-Albānī)</div>
    </div>
  );
};

export const Reel: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const s = SHOTS.find((x) => t >= x.start && t < x.end) ?? SHOTS[SHOTS.length - 1];
  return (
    <AbsoluteFill style={{ background: C.charcoal }}>
      <ShotView s={s} t={t} />
      <Finish f={f} />
      <Title t={t} />
      <Hadith t={t} />
      <Subtitle t={t} />
    </AbsoluteFill>
  );
};
