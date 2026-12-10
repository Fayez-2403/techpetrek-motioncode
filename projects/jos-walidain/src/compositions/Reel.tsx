// Qadar (Journals of Sunnah): the reference reel's own voice and music (instagram.com/reel/DJiko5ESwHC, added in
// Instagram, never baked in) over five new stick-figure story scenes:
//   0.00-3.00  Abba carries a beam home; his little son runs to hug him        "baap ki qadar karoge…"
//   3.00-6.43  years later the son kisses old Abba's hand                      "baap ki qadar karoge…" (repeat)
//   6.43-8.08  night: Ammi rocks the baby by a lantern                          "aur agar maa ki qadar kar li…"
//   8.08-9.37  rain: the son holds the umbrella over old Ammi                    (same line)
//   9.37-11.47 both parents on the charpai, the son behind them, at sunrise     (music)
// The speaker's words are a saying (shayari), subtitled as such. The hadith (Sahih al-Bukhari 5971) has its own card from
// 6.43 s: its four answers light up on the beats 7.01 / 7.55 / 8.08 and on "waah" at 9.36. Pure function of the frame.
import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import D from '../config/walidain.json';
import { drawScene } from '../stick/scenes';
import { C, FONT, FPS } from '../themes/tokens';

export const TOTAL: number = D.frames;
const H = D.hadith, L = D.lines;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const inv = (a: number, b: number, x: number) => cl((x - a) / (b - a));
const out3 = (x: number) => 1 - (1 - cl(x)) ** 3;
const sceneAt = (t: number) => { const f = Math.round(t * FPS); return (D.scenes.find((s) => f >= s.f0 && f < s.f1) ?? D.scenes[D.scenes.length - 1]).id; };
const DARK = new Set(['ammi_night']);

export const Scenes: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current; if (!c) return; const ctx = c.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); drawScene(ctx, t, D); }, [t]);
  return <canvas ref={ref} width={1080} height={1920} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920 }} />;
};

/** the speaker's line: Urdu lands word by word on its Scribe time; the English with the first word */
const Speech: React.FC<{ t: number; dark: boolean }> = ({ t, dark }) => {
  const l = L.find((x) => t >= x.t0 - 0.06 && t < x.until);
  if (!l) return null;
  const ink = dark ? C.ivory : C.ink, sh = dark ? '0 2px 14px rgba(0,0,0,.7)' : '0 2px 12px rgba(244,235,219,.9)';
  const ke = out3(inv(l.t0 - 0.06, l.t0 + 0.14, t));
  return (
    <div style={{ position: 'absolute', left: 60, width: 960, top: 256, textAlign: 'center' }}>
      <div style={{ direction: 'rtl', fontFamily: FONT.urdu, fontWeight: 600, fontSize: 50, lineHeight: 2.0, color: ink, textShadow: sh, textWrap: 'balance' } as React.CSSProperties}>
        {l.words.map((w, i) => { const k = out3(inv(w.t - 0.04, w.t + 0.12, t));
          return <span key={i} style={{ display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 14}px)`, margin: '0 9px' }}>{w.w}</span>; })}
      </div>
      <div style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 600, fontSize: 38, lineHeight: 1.12, color: ink, opacity: ke, marginTop: 10,
        textShadow: sh, padding: '0 40px', textWrap: 'balance' } as React.CSSProperties}>{l.en}</div>
    </div>
  );
};

/** the hadith card: the question, then its four answers lighting up in gold */
export const Hadith: React.FC<{ t: number }> = ({ t }) => {
  if (t < H.t0) return null;
  const k = out3(inv(H.t0, H.t0 + 0.3, t)), lift = out3(inv(H.reveal[3] - 0.02, H.reveal[3] + 0.3, t));
  const on = (i: number) => out3(inv(H.reveal[i] - 0.02, H.reveal[i] + 0.16, t));
  return (
    <div style={{ position: 'absolute', left: 54, width: 972, top: 1182 - 36 * lift, opacity: k, transform: `translateY(${(1 - k) * 40}px)`,
      background: 'rgba(11,41,37,0.88)', border: `1.5px solid ${C.gold}`, borderRadius: 26, padding: '22px 30px 18px', textAlign: 'center',
      boxShadow: '0 12px 40px rgba(0,0,0,.28)' }}>
      <div style={{ fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 600, fontSize: 31, lineHeight: 1.18, color: C.ivory, textWrap: 'balance' } as React.CSSProperties}>{H.q}</div>
      <div style={{ direction: 'rtl', display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26, marginTop: 20, fontFamily: FONT.arabic, fontWeight: 700, fontSize: 64, lineHeight: 1.55 }}>
        {H.ar.map((a, i) => { const v = on(i);
          return <span key={i} style={{ display: 'inline-block', color: v > 0.05 ? C.gold : 'rgba(244,235,221,0.22)', transform: `scale(${1 + 0.28 * (1 - v) * (v > 0 ? 1 : 0)})`,
            textShadow: v > 0.05 ? '0 0 22px rgba(213,183,125,.45)' : 'none' }}>{a}</span>; })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 18, fontFamily: FONT.serif, fontWeight: 600, fontSize: 32, color: C.ivory, marginTop: -4 }}>
        {H.en.map((e, i) => { const v = on(i); return <span key={i} style={{ opacity: 0.22 + 0.78 * v }}>{e}</span>; })}
      </div>
      <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 27, color: C.gold, marginTop: 8 }}>{H.ref}</div>
    </div>
  );
};

export const Brand: React.FC<{ dark: boolean }> = ({ dark }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 196, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
    <div style={{ width: 46, height: 46, borderRadius: 23, overflow: 'hidden', position: 'relative', background: C.emerald, border: `1.5px solid ${C.gold}` }}>
      <Img src={staticFile('logo/journals-of-sunnah_512.png')} style={{ position: 'absolute', width: 97, height: 97, left: 23 - 256 * 0.1895, top: 23 - 160 * 0.1895 }} />
    </div>
    <div style={{ fontFamily: FONT.serif, fontWeight: 600, fontSize: 30, color: dark ? C.ivory : C.ink }}>@journals_of_sunnah</div>
  </div>
);

const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: 0.1, mixBlendMode: 'multiply' }}>
    <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 7} /></filter>
    <rect width="100%" height="100%" filter="url(#g)" />
  </svg>
);

export const Reel: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, dark = DARK.has(sceneAt(t));
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <Scenes t={t} />
      <Grain f={Math.floor(f / 2)} />
      <Brand dark={dark} />
      <Speech t={t} dark={dark} />
      <Hadith t={t} />
    </AbsoluteFill>
  );
};
