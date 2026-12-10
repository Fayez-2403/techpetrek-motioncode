// 60-81.6 s. Roadmap: @_avichawla's real post, then his roadmap itself; our title lands word by word on the voice.
// Steps: our six-month grouping of his stages (labelled as ours), the three promises on their words. Pdf: the plan
// shrinks onto the cover of the guide. Comment: ENGINEER is typed and sent, and the roadmap comes back as the reply.
// Share: the guide flies to a real developer friend. Follow: the Tech पे Trek mark arrives on "Follow".
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { C, FONT, FPS, lift } from '../themes/tokens';
import { at } from '../audio/cue';
import type { SceneProps } from './index';
import { Clip, Credit, Finish, Grab, Ground, Slam, clamp, easeInCubic, easeInOutCubic, easeOutCubic, easeOutQuint, invLerp, lerp } from './kit';
import { noise1 } from '../animation/rng';
import { track } from './d_path';

export const Roadmap: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const tC = at('c01', /^complete/);
  const words: [string, number, number, number][] = [   // word, cue, x-line, line
    ['6-month', at('c01', /^SIX-MONTH/), 0, 0], ['AI', at('c01', /^AI$/), 1, 0], ['Engineering', at('c01', /^ENGINEERING/), 0, 1], ['Roadmap', at('c01', /^ROADMAP/), 1, 1]];
  const pIn = easeOutQuint(invLerp(tC - 0.3, tC + 0.25, t));
  const vAt = tC - 0.3;
  return (
    <AbsoluteFill>
      <Ground t={t} tint="#1E2A1C" />
      <Grab id="x_avichawla" t={t} x={90} y={290} w={900} h={760} inAt={t0 - 0.02} zoomAt={t0 + 0.05} zoomDur={0.9} markAt={t0 + 0.55} fit={0.92}
        focusDy={250} outAt={tC - 0.35} label="Avi Chawla" maxScale={1.7} />
      {t >= vAt - 0.02 ? (
        <div style={{ position: 'absolute', left: 60, top: 270, width: 960, height: 805, borderRadius: 26, overflow: 'hidden', background: '#fff', boxShadow: lift(1.1),
          transform: `translateY(${(1 - pIn) * 520}px) scale(${lerp(0.9, 1, pIn)}) perspective(1600px) rotateX(${(1 - pIn) * 12}deg)`, opacity: clamp(pIn * 1.6) }}>
          <Sequence from={Math.round(vAt * FPS)} layout="none">
            <OffthreadVideo src={staticFile('clips/avichawla.mp4')} muted style={{ width: 960, height: 805,
              transform: `scale(${1 + 0.05 * easeInOutCubic(invLerp(vAt, vAt + 2.6, t))})`, transformOrigin: '50% 30%' }} />
          </Sequence>
        </div>
      ) : null}
      <Credit t={t} at={tC + 0.1} y={1090} text="Roadmap: @_avichawla on X (15 Jun 2026) · mcp.DailyDoseofDS.com" />
      {[0, 1].map((li) => (
        <div key={li} style={{ position: 'absolute', left: 0, width: 1080, top: 1146 + li * 112, display: 'flex', justifyContent: 'center', gap: 30,
          fontFamily: FONT.display, fontWeight: 900, fontStretch: '76%', fontSize: 104, lineHeight: 1, whiteSpace: 'nowrap' }}>
          {words.filter((w) => w[3] === li).map(([w, c, xi]) => {
            const k = easeOutQuint(invLerp(c - 0.04, c + 0.3, t));
            return <span key={w} style={{ display: 'inline-block', color: w === '6-month' ? C.accent : C.ink, transform: `scale(${lerp(1.8, 1, k)})`, opacity: clamp(k * 2),
              transformOrigin: xi === 0 ? '100% 60%' : '0% 60%',
              textShadow: w === '6-month' ? `0 0 34px ${C.accent}66` : '0 6px 30px rgba(0,0,0,0.6)' }}>{w}</span>;
          })}
        </div>
      ))}
      <Finish t={t} />
    </AbsoluteFill>
  );
};

// OUR six-month grouping of Avi's stages (docs/factcheck.md: the months are ours, the stage names and items are his)
export const PLAN: [string, string][] = [
  ['Coding fundamentals', 'Python · Bash · Git · PyTest'],
  ['LLM APIs + augmentation', 'Structured outputs · prompt caching · context engineering'],
  ['Retrieval + RAG', 'Vector databases · hybrid retrieval · multi-step retrieval'],
  ['AI agents', 'Memory · multi-agent systems · human-in-the-loop'],
  ['Infrastructure', 'CI/CD · Kubernetes · LLM deployment'],
  ['Evals, observability + security', 'LLM-as-a-judge · guardrails · prompt injection defenses'],
];
const ROW_H = 142;
/** the plan as a list (900 wide, 6 rows from y 0), each row arriving at its own time */
const Plan: React.FC<{ t: number; at: number; k?: number }> = ({ t, at: a }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 900 }}>
    {PLAN.map(([title, items], i) => {
      const e = easeOutQuint(invLerp(a + i * 0.1, a + i * 0.1 + 0.4, t));
      return (
        <div key={i} style={{ position: 'absolute', left: 0, top: i * ROW_H, width: 900, height: ROW_H - 16, borderRadius: 22, background: 'rgba(20,23,34,0.9)',
          border: `1px solid ${C.line}`, boxShadow: lift(0.6), display: 'flex', alignItems: 'center', gap: 26, padding: '0 28px',
          transform: `translateX(${(1 - e) * 340}px)`, opacity: clamp(e * 2) }}>
          <div style={{ width: 82, height: 82, borderRadius: 20, background: C.accent, color: '#0A0B0F', display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', fontFamily: FONT.display, fontWeight: 900, lineHeight: 1 }}>
            <div style={{ fontSize: 20, fontWeight: 700 }}>Month</div><div style={{ fontSize: 42 }}>{i + 1}</div>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: FONT.display, fontWeight: 800, fontStretch: '86%', fontSize: 44, color: C.ink, whiteSpace: 'nowrap' }}>{title}</div>
            <div style={{ fontFamily: FONT.ui, fontSize: 26, color: C.ink2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{items}</div>
          </div>
        </div>
      );
    })}
  </div>
);

export const Steps: React.FC<SceneProps> = ({ f, t0, n }) => {
  const t = t0 + f / FPS, t1 = t0 + n / FPS;
  const chips: [string, number][] = [['Step-by-step learning', at('c02', /^Step/)], ['Real-world projects', at('c02', /^real-world/)], ['Free resources', at('c02', /^free/)]];
  return (
    <AbsoluteFill>
      <Ground t={t} tint="#1E2A1C" />
      <div style={{ position: 'absolute', left: 90, top: 236 }}><Plan t={t} at={t0 - 0.05} /></div>
      <Credit t={t} at={t0 + 0.6} y={1100} text="Our 6-month grouping · stages from @_avichawla's roadmap" outAt={t1 - 0.3} />
      <div style={{ position: 'absolute', left: 90, width: 900, top: 1170, display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center' }}>
        {chips.map(([c, cue]) => {
          const k = easeOutQuint(invLerp(cue - 0.04, cue + 0.3, t));
          return <div key={c} style={{ padding: '12px 26px', borderRadius: 99, border: `3px solid ${C.accent}`, color: C.accent, fontFamily: FONT.display, fontWeight: 800,
            fontStretch: '86%', fontSize: 40, transform: `scale(${lerp(1.9, 1, k)})`, opacity: clamp(k * 2), background: 'rgba(197,240,58,0.08)' }}>{c}</div>;
        })}
      </div>
      <Finish t={t} />
    </AbsoluteFill>
  );
};

// the guide's cover: the plan shrinks onto it
const PAGE = { x: 250, y: 300, w: 580, h: 820 };
const Cover: React.FC<{ t: number; t0: number; k: number; fan: number; badge: number; planAt: number }> = ({ t, k, fan, badge, planAt }) => (
  <>
    {[2, 1].map((i) => (
      <div key={i} style={{ position: 'absolute', left: PAGE.x, top: PAGE.y, width: PAGE.w, height: PAGE.h, borderRadius: 18, background: i === 2 ? '#1A1E2A' : '#222838',
        border: `1px solid ${C.line}`, boxShadow: lift(0.8), transform: `translate(${fan * i * 34}px, ${fan * i * -18}px) rotate(${fan * i * 4}deg)`, opacity: k }} />
    ))}
    <div style={{ position: 'absolute', left: PAGE.x, top: PAGE.y, width: PAGE.w, height: PAGE.h, borderRadius: 18, overflow: 'hidden', opacity: k,
      background: 'linear-gradient(160deg, #161A24 0%, #0E1017 100%)', border: `1px solid ${C.line}`, boxShadow: lift(1.2) }}>
      <div style={{ position: 'absolute', left: 44, top: 54, right: 44, fontFamily: FONT.display, fontWeight: 900, fontStretch: '78%', fontSize: 66, lineHeight: 0.98, color: C.accent }}>
        AI Engineering Roadmap</div>
      <div style={{ position: 'absolute', left: 44, top: 196, fontFamily: FONT.ui, fontSize: 26, color: C.ink2 }}>6 months · step by step · free resources</div>
      <div style={{ position: 'absolute', left: 44, top: 262, transform: 'scale(0.546)', transformOrigin: '0 0' }}><Plan t={t} at={planAt} /></div>
      <Img src={staticFile('brand/techpe-trek.jpg')} style={{ position: 'absolute', left: 44, bottom: 34, width: 96, height: 96, borderRadius: 14 }} />
      <div style={{ position: 'absolute', left: 158, bottom: 62, fontFamily: FONT.display, fontWeight: 800, fontSize: 30, color: C.ink }}>@techpetrek</div>
    </div>
    {badge > 0 ? <div style={{ position: 'absolute', left: PAGE.x + PAGE.w - 120, top: PAGE.y - 40, padding: '10px 22px', borderRadius: 14, background: '#E5484D',
      fontFamily: FONT.display, fontWeight: 900, fontSize: 48, color: '#fff', transform: `scale(${lerp(2.6, 1, badge)}) rotate(6deg)`, opacity: clamp(badge * 2), boxShadow: lift(0.7) }}>PDF</div> : null}
  </>
);

export const Pdf: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const tPdf = at('c03', /^PDF/), tDet = at('c03', /^detailed/);
  // the list (900 wide at 90,236) flies onto the cover slot (scale 0.546 at PAGE.x+44, PAGE.y+262)
  const e = easeInOutCubic(invLerp(t0, t0 + 0.55, t));
  const page = easeOutCubic(invLerp(t0 + 0.3, t0 + 0.6, t));
  return (
    <AbsoluteFill>
      <Ground t={t} tint="#1E2A1C" />
      {page < 1 ? <div style={{ position: 'absolute', left: lerp(90, PAGE.x + 44, e), top: lerp(236, PAGE.y + 262, e), transform: `scale(${lerp(1, 0.546, e)})`, transformOrigin: '0 0' }}>
        <Plan t={t} at={-10} /></div> : null}
      <Cover t={t} t0={t0} k={page} fan={easeOutQuint(invLerp(tDet - 0.05, tDet + 0.4, t))} badge={easeOutQuint(invLerp(tPdf - 0.04, tPdf + 0.3, t))} planAt={-10} />
      <Finish t={t} />
    </AbsoluteFill>
  );
};

/** a plain, unbranded comment field (our drawing, no app's UI) */
export const Comment: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const tE = at('c04', /^ENGINEER/), tSend = at('c04', /^agar/), tR = at('c04', /^roadmap/);
  const word = 'ENGINEER', gaps = [0, 0.06, 0.13, 0.18, 0.27, 0.32, 0.4, 0.46];
  const typed = gaps.filter((g) => t >= tE - 0.02 + g).length;
  const caret = typed < word.length ? Math.floor(t * 3) % 2 === 0 : false;
  const shrink = easeInOutCubic(invLerp(t0, t0 + 0.5, t));
  const bar = easeOutQuint(invLerp(t0 + 0.15, t0 + 0.5, t));
  const press = invLerp(tSend - 0.06, tSend, t) * (1 - invLerp(tSend + 0.03, tSend + 0.1, t));
  const sent = easeOutQuint(invLerp(tSend + 0.02, tSend + 0.4, t));
  const reply = easeOutQuint(invLerp(tR - 0.05, tR + 0.4, t));
  return (
    <AbsoluteFill>
      <Ground t={t} tint="#1E2A1C" />
      {/* the guide shrinks to the top, where the reply will come from */}
      <div style={{ position: 'absolute', inset: 0, transform: `translate(0px, ${lerp(0, -175, shrink)}px) scale(${lerp(1, 0.5, shrink)})`, transformOrigin: '540px 710px',
        opacity: 1 - 0.5 * shrink * (1 - reply), filter: reply > 0 ? `drop-shadow(0 0 ${30 * reply}px ${C.accent}88)` : undefined }}>
        <Cover t={t} t0={t0} k={1} fan={1} badge={1} planAt={-10} />
      </div>
      {/* the posted comment */}
      {sent > 0 ? <div style={{ position: 'absolute', left: 90, top: lerp(1080, 830, sent), width: 900, display: 'flex', gap: 22, alignItems: 'center', opacity: clamp(sent * 2) }}>
        <div style={{ width: 84, height: 84, borderRadius: 99, background: 'linear-gradient(135deg, #8B5CF6, #C5F03A)' }} />
        <div><div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 28, color: C.ink2 }}>you</div>
          <div style={{ fontFamily: FONT.display, fontWeight: 900, fontSize: 64, color: C.ink, letterSpacing: 1 }}>ENGINEER</div></div>
      </div> : null}
      {/* the reply: the roadmap comes back */}
      {reply > 0 ? <div style={{ position: 'absolute', left: 196, top: 958, display: 'flex', alignItems: 'center', gap: 14, padding: '14px 26px', borderRadius: 99, background: C.accent,
        color: '#0A0B0F', fontFamily: FONT.display, fontWeight: 800, fontSize: 38, transform: `scale(${lerp(1.8, 1, reply)})`, opacity: clamp(reply * 2), boxShadow: lift(0.7) }}>
        Roadmap + PDF, sent</div> : null}
      {/* the field */}
      <div style={{ position: 'absolute', left: 90, top: 1130, width: 900, height: 128, borderRadius: 99, background: '#141824', border: `2px solid ${typed ? C.accent : C.line}`,
        boxShadow: lift(0.9), display: 'flex', alignItems: 'center', padding: '0 20px 0 40px', gap: 20, transform: `translateY(${(1 - bar) * 240}px)`, opacity: clamp(bar * 2) }}>
        <div style={{ flex: 1, fontFamily: FONT.display, fontWeight: 900, fontSize: 60, color: typed && sent < 0.2 ? C.ink : C.ink2, letterSpacing: 1, whiteSpace: 'pre' }}>
          {sent > 0.2 ? <span style={{ fontFamily: FONT.ui, fontWeight: 400, fontSize: 40 }}>Add a comment…</span>
            : typed ? <>{word.slice(0, typed)}{caret ? <span style={{ display: 'inline-block', width: 5, height: 60, background: C.accent, verticalAlign: -8, marginLeft: 4 }} /> : null}</>
              : <span style={{ fontFamily: FONT.ui, fontWeight: 400, fontSize: 40 }}>Add a comment…</span>}
        </div>
        <div style={{ width: 92, height: 92, borderRadius: 99, background: typed ? C.accent : '#2A3040', display: 'flex', alignItems: 'center', justifyContent: 'center',
          transform: `scale(${1 - 0.14 * press})` }}>
          <svg width="44" height="44" viewBox="0 0 44 44"><path d="M6 22L38 8 28 38l-6-12z" fill="#0A0B0F" /></svg>
        </div>
      </div>
      <Finish t={t} />
    </AbsoluteFill>
  );
};

export const Share: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const tDost = at('c05', /^developer/), tShare = at('c05', /^share/);
  // m41651 from 0: he looks into the camera (0-1.5 s), then leans down to type; the face, read off 1 fps sheets
  const face = track([[0, 760, 690], [1, 815, 560], [2, 790, 320], [2.6, 790, 210]], t - t0);
  const fly = invLerp(tShare - 0.05, tShare + 0.5, t), fe = easeInOutCubic(fly);
  const px = lerp(130, face.x - 40, fe), py = lerp(1330, face.y + 40, fe) - Math.sin(Math.PI * fe) * 240;
  const land = easeOutQuint(invLerp(tShare + 0.42, tShare + 0.8, t));
  const pin = easeOutQuint(invLerp(tDost - 0.03, tDost + 0.3, t)) * (1 - easeOutCubic(invLerp(t0 + 2.1, t0 + 2.5, t)));
  return (
    <AbsoluteFill>
      <Clip src="m41651" t={t} at={t0} from={0} dur={4.4} push={[1.03, 1.12]} dim={0.12} />
      {pin > 0 ? <div style={{ position: 'absolute', left: face.x - 150, top: face.y - 180, width: 300, height: 360, borderRadius: 44, border: `5px solid ${C.accent}`,
        boxShadow: `0 0 30px ${C.accent}`, transform: `scale(${lerp(1.8, 1, pin)})`, opacity: clamp(pin * 2) }} /> : null}
      {fly > 0 && land < 1 ? (
        <div style={{ position: 'absolute', left: px - 50, top: py - 50, transform: `rotate(${lerp(-30, 20, fe)}deg) scale(${lerp(1.4, 0.9, fe)})` }}>
          <svg width="100" height="100" viewBox="0 0 44 44"><path d="M4 22L40 6 29 40l-7-13z" fill={C.accent} /><path d="M22 27l18-21" stroke="#0A0B0F" strokeWidth="2" /></svg>
        </div>) : null}
      {/* the guide lands beside him and stays while he works */}
      {land > 0 ? <div style={{ position: 'absolute', left: 110, top: 520 + 8 * noise1(t, 80), width: 240, height: 340, transform: `scale(${lerp(0.3, 1, land)}) rotate(-6deg)`,
        transformOrigin: '100% 0%', opacity: clamp(land * 2), filter: `drop-shadow(0 0 24px ${C.accent}55)` }}>
        <div style={{ position: 'absolute', transform: 'scale(0.414)', transformOrigin: '0 0', width: 580, height: 820, left: -PAGE.x * 0.414, top: -PAGE.y * 0.414 }}>
          <Cover t={t} t0={t0} k={1} fan={0} badge={1} planAt={-10} />
        </div>
      </div> : null}
      <Finish t={t} />
    </AbsoluteFill>
  );
};

export const Follow: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const tF = at('c06', /^Follow/), tT = at('c06', /^Tech$/, 0);
  const k = easeOutQuint(invLerp(tF - 0.04, tF + 0.42, t));
  const sweep = ((t - tF) * 0.35) % 1.6;
  const line1: [string, number][] = [['Complex', at('c06', /^Complex/)], ['Tech,', at('c06', /^Tech/, 1)]];
  const line2: [string, number][] = [['Simple', at('c06', /^Simple/)], ['&', at('c06', /^&/)], ['Interesting!', at('c06', /^Interesting/)]];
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

export { PAGE };
