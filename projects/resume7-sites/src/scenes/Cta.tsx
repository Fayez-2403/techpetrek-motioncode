// CTA: "Saare tools ke links chahiye? Comment karo SITES, main DM mein bhej dunga. Aur follow karo Tech pe Trek."
//   the seven demos as one tilted wall, each with its tool → the wall sinks back and a comment box rises; SITES is typed
//   into it (the product's own input, so letter by letter) and sent → it comes back as a DM carrying the tools' real
//   public links → the channel's own avatar and a Follow tap. Ends on a small, resolved hold.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import type { SceneProps } from './index';
import { SITES, ws } from '../reel/sites';
import { span } from '../reel/timeline';
import { Desk, K } from '../components/World';
import { clamp, easeInCubic, easeInOutCubic, easeOutCubic, easeOutQuint, invLerp, lerp } from '../animation/anim';
import { noise1 } from '../animation/rng';
import { FONT } from '../themes/tokens';

const LINKS = ['github.com/MengTo/Skills', 'magicui.design', 'ui.aceternity.com'];

export const Cta: React.FC<SceneProps> = ({ f }) => {
  const { t0: S } = span('cta');
  const t = S + f / 60;
  const tCom = ws('c01', 'Comment'), tSites = ws('c01', 'SITES'), tMain = ws('c01', 'main'), tDM = ws('c01', 'DM');
  const tAur = ws('c01', 'Aur'), tKaro = ws('c01', 'karo', 1), tTech = ws('c01', 'Tech'), tTrek = ws('c01', 'Trek');

  // the wall: 2 columns, the right one half a card lower, on a tilted plane that drifts up
  const wallIn = easeOutQuint(invLerp(S, S + 0.5, t)), sink = easeInOutCubic(invLerp(tCom - 0.1, tCom + 0.35, t));
  const pan = lerp(120, -260, easeInOutCubic(invLerp(S, tCom + 0.6, t)));
  const box = easeOutQuint(invLerp(tCom, tCom + 0.32, t)), boxUp = easeInCubic(invLerp(tMain - 0.12, tMain + 0.12, t));
  const typed = Math.max(0, Math.min(5, [0, 0.07, 0.15, 0.2, 0.29].filter((d) => t >= tSites - 0.12 + d).length));
  const send = t >= tSites + 0.5 && t < tSites + 0.56;
  const dm = easeOutQuint(invLerp(tMain + 0.02, tDM + 0.2, t)), dmOut = easeInCubic(invLerp(tAur - 0.22, tAur - 0.02, t));
  const prof = easeOutQuint(invLerp(tAur, tAur + 0.3, t)), tap = t >= tKaro + 0.05, press = t >= tKaro + 0.05 && t < tKaro + 0.1;
  const brand = ['Tech', 'pe', 'Trek'].map((w, i) => easeOutQuint(invLerp(ws('c01', w) - 0.02, ws('c01', w) + 0.16, t)));
  const drift = (s: number) => `translate(${4 * noise1(t * 0.9, s)}px, ${4 * noise1(t * 0.8, s + 1)}px)`;

  return (
    <AbsoluteFill>
      <Desk />
      {/* the wall of seven */}
      <AbsoluteFill style={{ perspective: 1800, opacity: 1 - 0.55 * sink * (1 - dmOut * 0), filter: sink > 0.02 ? `blur(${10 * sink}px)` : undefined }}>
        <div style={{ position: 'absolute', left: 540, top: 960, width: 0, height: 0, transformStyle: 'preserve-3d',
          transform: `scale(${lerp(1.3, 1, wallIn) * (1 - 0.12 * sink)}) rotateX(26deg) rotateZ(-13deg) translateY(${pan}px)` }}>
          {SITES.map((s, i) => {
            const col = i % 2, row = Math.floor(i / 2), x = col ? 40 : -560, y = -1050 + row * 520 + (col ? 260 : 0);
            const p = easeOutQuint(invLerp(S + 0.03 * i, S + 0.03 * i + 0.4, t));
            return (
              <div key={s.id} style={{ position: 'absolute', left: x, top: y + 300 * (1 - p), width: 520, opacity: clamp(p * 2) }}>
                <div style={{ width: 520, height: 346, borderRadius: 12, overflow: 'hidden', boxShadow: '0 40px 70px rgba(0,0,0,.6)', background: '#111' }}>
                  <div style={{ height: 21, background: s.dark ? '#1C1C1F' : '#E9E5DC' }} />
                  <Img src={staticFile(`stills/${s.id}.jpg`)} style={{ width: 520, height: 325, objectFit: 'cover', display: 'block' }} />
                </div>
                <div style={{ marginTop: 14, fontFamily: FONT.mono, fontSize: 30, color: K.bone }}>{s.tool}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* the comment box: rises, SITES typed, sent */}
      {box > 0 && boxUp < 1 ? (
        <div style={{ position: 'absolute', left: 70, right: 70, top: lerp(1250, 820, box) - 520 * boxUp, opacity: 1 - boxUp, transform: drift(31) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '26px 30px', borderRadius: 30, background: K.paper, border: `4px solid ${K.ink}`, boxShadow: `10px 10px 0 ${K.ink}` }}>
            <div style={{ width: 74, height: 74, borderRadius: 37, background: '#CFC8BA' }} />
            <div style={{ flex: 1, fontFamily: FONT.display, fontWeight: 900, fontStretch: '82%', fontSize: 100, lineHeight: 1, color: typed ? K.ink : '#A39C8F', letterSpacing: 2 }}>
              {typed ? 'SITES'.slice(0, typed) : <span style={{ fontSize: 46, fontWeight: 500, letterSpacing: 0 }}>Add a comment…</span>}
              {typed > 0 && typed < 5 ? <span style={{ display: 'inline-block', width: 6, height: 84, marginLeft: 6, background: K.hot, verticalAlign: -6 }} /> : null}
            </div>
            <div style={{ width: 92, height: 92, borderRadius: 46, background: typed >= 5 ? K.hot : '#D8D1C4', display: 'flex', alignItems: 'center', justifyContent: 'center',
              transform: `scale(${press || send ? 0.86 : 1})` }}>
              <svg width={44} height={44} viewBox="0 0 24 24"><path d="M3 11.5 L21 3 L13.5 21 L11 13 Z" fill="#fff" stroke={K.ink} strokeWidth={1.6} strokeLinejoin="round" /></svg>
            </div>
          </div>
        </div>
      ) : null}

      {/* the DM that comes back with the real links */}
      {dm > 0 && dmOut < 1 ? (
        <div style={{ position: 'absolute', left: 70, right: 110, top: lerp(1100, 700, dm) - 300 * dmOut, opacity: clamp(dm * 2) * (1 - dmOut),
          transformOrigin: '0% 100%', transform: `scale(${lerp(0.7, 1, dm)}) ${drift(41)}` }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20 }}>
            <Img src={staticFile('brand/techpe-trek.jpg')} style={{ width: 96, height: 96, borderRadius: 48, border: `4px solid ${K.ink}` }} />
            <div style={{ padding: '26px 34px', borderRadius: '34px 34px 34px 8px', background: K.paper, border: `4px solid ${K.ink}`, boxShadow: `10px 10px 0 ${K.ink}` }}>
              {LINKS.map((l, i) => {
                const p = easeOutCubic(invLerp(tDM + 0.08 * i, tDM + 0.08 * i + 0.2, t));
                return <div key={l} style={{ fontFamily: FONT.mono, fontSize: 46, lineHeight: 1.5, color: K.ink, opacity: p, transform: `translateX(${(1 - p) * 30}px)` }}>{l}</div>;
              })}
            </div>
          </div>
        </div>
      ) : null}

      {/* follow: the channel's own avatar, Follow → Following on "karo", the name lands word by word */}
      {prof > 0 ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: lerp(860, 690, prof), display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: clamp(prof * 2),
          transform: `${drift(51)} scale(${1 + 0.035 * easeInOutCubic(invLerp(tAur + 0.3, tTrek + 0.2, t))})` }}>   {/* a slow push through Liam's pause, landing on "Trek" */}
          <Img src={staticFile('brand/techpe-trek.jpg')} style={{ width: 300, height: 300, borderRadius: 150, border: `6px solid ${K.paper}`, boxShadow: '0 30px 70px rgba(0,0,0,.6)',
            transform: `scale(${lerp(1.5, 1, prof)})` }} />
          <div style={{ marginTop: 36, display: 'flex', gap: 22, fontFamily: FONT.display, fontWeight: 900, fontStretch: '80%', fontSize: 104, color: K.paper }}>
            {['Tech', 'pe', 'Trek'].map((w, i) => <span key={w} style={{ display: 'inline-block', opacity: brand[i], transform: `translateY(${(1 - brand[i]) * 40}px) scale(${lerp(1.4, 1, brand[i])})`, color: i === 2 ? K.hot : K.paper }}>{w}</span>)}
          </div>
          <div style={{ marginTop: 30, padding: '18px 64px', borderRadius: 18, fontFamily: FONT.display, fontWeight: 800, fontSize: 50,
            background: tap ? 'transparent' : K.hot, color: tap ? K.paper : '#fff', border: `4px solid ${tap ? K.bone : K.hot}`, transform: `scale(${press ? 0.9 : 1})` }}>
            {tap ? 'Following' : 'Follow'}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
