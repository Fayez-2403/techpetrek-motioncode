// The middle (intro, the 10 stages, the journey) is ONE world: the board under a moving camera (board.tsx).
// Comment: the finished board waits at the top; ROADMAP is typed into the field and sent, and the roadmap comes back in
// the DM (the roadmap only: the user gives no free resources). Share: the friend who is still deciding is the hook's
// student; the board flies to him by paper plane. Follow: the Tech पे Trek mark arrives on "Follow".
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, FONT, FPS, lift } from '../themes/tokens';
import { at } from '../audio/cue';
import type { SceneProps } from './index';
import { Clip, Finish, Ground, Pin, Slam, clamp, easeInOutCubic, easeOutQuint, invLerp, lerp } from './kit';
import { noise1 } from '../animation/rng';
import { Board, BoardTitle, OV, cam } from './board';

export const RoadmapScene: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS, p = cam(t);
  return (
    <AbsoluteFill>
      <Ground t={t} tint="#1D2433" />
      <Board t={t} pose={p} />
      <BoardTitle t={t} p={p} />
      <Finish t={t} />
    </AbsoluteFill>
  );
};

/** the finished board as a small framed poster centred at (x, y), w wide */
export const Poster: React.FC<{ t: number; x: number; y: number; w: number; glow?: number }> = ({ t, x, y, w, glow = 0 }) => {
  const s = (w - 36) / 3200, h = 3316 * s + 36;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 22, background: 'rgba(14,16,23,0.96)', overflow: 'hidden',
      border: `2px solid ${glow > 0 ? `rgba(197,240,58,${0.3 + 0.6 * glow})` : 'rgba(255,255,255,0.14)'}`, boxShadow: `${lift(0.9)}${glow > 0 ? `, 0 0 ${50 * glow}px rgba(197,240,58,${0.35 * glow})` : ''}` }}>
      <div style={{ position: 'absolute', left: w / 2 - 540, top: h / 2 }}>
        <Board t={t} pose={{ cx: OV.cx, cy: OV.cy, s, ay: 0 }} poster />
      </div>
    </div>
  );
};

export const Comment: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS, p = cam(t);
  const tC = at('c01', /^Comment/), tR = at('c01', /^ROADMAP/), tSend = at('c01', /^main/), tDM = at('c01', /^DM/);
  const word = 'ROADMAP', gaps = [0, 0.05, 0.12, 0.16, 0.24, 0.29, 0.36];   // an authored, irregular typing rhythm
  const typed = gaps.filter((g) => t >= tR - 0.02 + g).length;
  const caret = typed < word.length ? Math.floor(t * 3) % 2 === 0 : false;
  const bar = easeOutQuint(invLerp(tC - 0.28, tC + 0.12, t));
  const press = invLerp(tSend - 0.06, tSend, t) * (1 - invLerp(tSend + 0.03, tSend + 0.1, t));
  const sent = easeOutQuint(invLerp(tSend + 0.02, tSend + 0.4, t));
  const reply = easeOutQuint(invLerp(tDM - 0.05, tDM + 0.35, t));
  return (
    <AbsoluteFill>
      <Ground t={t} tint="#1D2433" />
      <div style={{ position: 'absolute', inset: 0, filter: reply > 0 ? `drop-shadow(0 0 ${26 * reply}px ${C.accent}66)` : undefined }}>
        <Board t={t} pose={p} />
      </div>
      <BoardTitle t={t} p={p} />
      {sent > 0 ? <div style={{ position: 'absolute', left: 100, top: lerp(1170, 962, sent), width: 880, display: 'flex', gap: 22, alignItems: 'center', opacity: clamp(sent * 2) }}>
        <div style={{ width: 80, height: 80, borderRadius: 99, overflow: 'hidden', boxShadow: `0 0 0 4px ${C.accent}` }}><Img src={staticFile('brand/avatar.jpg')} style={{ width: 80, height: 80 }} /></div>
        <div><div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 28, color: C.ink2 }}>you</div>
          <div style={{ fontFamily: FONT.display, fontWeight: 900, fontSize: 62, color: C.ink, letterSpacing: 1, lineHeight: 1 }}>ROADMAP</div></div>
      </div> : null}
      {reply > 0 ? <div style={{ position: 'absolute', left: 202, top: 1072, display: 'flex', alignItems: 'center', gap: 14, padding: '12px 26px', borderRadius: 99, background: C.accent,
        color: '#0A0B0F', fontFamily: FONT.display, fontWeight: 800, fontSize: 38, transform: `scale(${lerp(1.8, 1, reply)})`, transformOrigin: '0% 50%', opacity: clamp(reply * 2), boxShadow: lift(0.7) }}>
        Roadmap sent to your DM</div> : null}
      <div style={{ position: 'absolute', left: 90, top: 1176, width: 900, height: 124, borderRadius: 99, background: '#141824', border: `2px solid ${typed ? C.accent : C.line}`,
        boxShadow: lift(0.9), display: 'flex', alignItems: 'center', padding: '0 18px 0 40px', gap: 20, transform: `translateY(${(1 - bar) * 260}px)`, opacity: clamp(bar * 2) }}>
        <div style={{ flex: 1, fontFamily: FONT.display, fontWeight: 900, fontSize: 60, color: C.ink, letterSpacing: 1, whiteSpace: 'pre' }}>
          {sent > 0.2 || !typed ? <span style={{ fontFamily: FONT.ui, fontWeight: 400, fontSize: 40, color: C.ink2 }}>Add a comment…</span>
            : <>{word.slice(0, typed)}{caret ? <span style={{ display: 'inline-block', width: 5, height: 58, background: C.accent, verticalAlign: -8, marginLeft: 4 }} /> : null}</>}
        </div>
        <div style={{ width: 90, height: 90, borderRadius: 99, background: typed ? C.accent : '#2A3040', display: 'flex', alignItems: 'center', justifyContent: 'center',
          transform: `scale(${1 - 0.14 * press})` }}>
          <svg width="44" height="44" viewBox="0 0 44 44"><path d="M6 22L38 8 28 38l-6-12z" fill="#0A0B0F" /></svg>
        </div>
      </div>
      <Finish t={t} />
    </AbsoluteFill>
  );
};

export const Share: React.FC<SceneProps> = ({ f, t0, n }) => {
  const t = t0 + f / FPS;
  const tDost = at('c02', /^dost/), tSend = at('c02', /^bhejo/), tDec = at('c02', /^decide/);
  const fly = invLerp(tSend - 0.04, tDec - 0.05, t), fe = easeInOutCubic(fly);
  const land = easeOutQuint(invLerp(tDec - 0.12, tDec + 0.3, t));
  const px = lerp(150, 150, fe), py = lerp(1360, 300, fe) - Math.sin(Math.PI * fe) * 220;
  return (
    <AbsoluteFill>
      <Clip src="m28321" t={t} at={t0} from={1.2} dur={n / FPS} push={[1.05, 1.12]} dim={0.18} />
      <Pin t={t} at={tDost - 0.02} x={500} y={300} text="Dost" side="left" outAt={tDec - 0.16} r={40} />
      {fly > 0 && land < 0.98 ? (
        <div style={{ position: 'absolute', left: px - 60, top: py - 60, transform: `rotate(${lerp(-28, 18, fe)}deg) scale(${lerp(1.5, 0.9, fe)})` }}>
          <svg width="120" height="120" viewBox="0 0 44 44"><path d="M4 22L40 6 29 40l-7-13z" fill={C.accent} /><path d="M22 27l18-21" stroke="#0A0B0F" strokeWidth="2" /></svg>
        </div>) : null}
      {land > 0 ? <div style={{ position: 'absolute', inset: 0, transform: `translate(0px, ${6 * noise1(t, 80)}px) rotate(-5deg) scale(${lerp(0.35, 1, land)})`, transformOrigin: '150px 300px', opacity: clamp(land * 2) }}>
        <Poster t={t} x={150} y={300} w={240} glow={1 - 0.6 * land} />
      </div> : null}
      <Finish t={t} />
    </AbsoluteFill>
  );
};

export const Follow: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const tF = at('c03', /^Follow/), tT = at('c03', /^Tech$/, 0);
  const k = easeOutQuint(invLerp(tF - 0.04, tF + 0.42, t));
  const sweep = ((t - tF) * 0.35) % 1.6;
  const line1: [string, number][] = [['Complex', at('c03', /^Complex/)], ['Tech,', at('c03', /^Tech/, 1)]];
  const line2: [string, number][] = [['Simple', at('c03', /^Simple/)], ['&', at('c03', /^&/)], ['Interesting!', at('c03', /^Interesting/)]];
  const word = ([w, c]: [string, number], i: number, lime: boolean) => {
    const e = easeOutQuint(invLerp(c - 0.04, c + 0.3, t));
    return <span key={i} style={{ display: 'inline-block', margin: '0 12px', color: lime ? C.accent : C.ink, opacity: clamp(e * 2), transform: `scale(${lerp(2, 1, e)})` }}>{w}</span>;
  };
  return (
    <AbsoluteFill>
      <Ground t={t} tint="#2A2140" light={1.2} />
      <div style={{ position: 'absolute', left: 540 - 220, top: 330, width: 440, height: 440, borderRadius: 48, overflow: 'hidden', boxShadow: `${lift(1.2)}, 0 0 80px ${C.accent2}44`,
        transform: `scale(${lerp(3.5, 1, k)}) rotate(${(1 - k) * -8 + 0.6 * noise1(t * 0.5, 70)}deg)`, opacity: clamp(k * 2) }}>
        <Img src={staticFile('brand/techpe-trek.jpg')} style={{ width: 440, height: 440 }} />
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${(sweep - 0.3) * 100}%, rgba(255,255,255,0.16) ${sweep * 100}%, transparent ${(sweep + 0.3) * 100}%)` }} />
      </div>
      <Slam t={t} at={tT - 0.04} text="@techpetrek" size={64} y={830} color={C.ink} from={1.8} weight={800} stretch={88} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 990, textAlign: 'center', fontFamily: FONT.display, fontWeight: 900, fontStretch: '78%', fontSize: 92, lineHeight: 1.1 }}>
        <div>{line1.map((w, i) => word(w, i, false))}</div>
        <div>{line2.map((w, i) => word(w, i, i !== 1))}</div>
      </div>
      <Finish t={t} />
    </AbsoluteFill>
  );
};

