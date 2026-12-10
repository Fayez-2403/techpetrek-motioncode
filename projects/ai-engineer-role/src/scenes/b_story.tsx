// 10-22 s. Company: one case, told on the voice's words. Real Mixkit footage cuts on "documents" / "customers" / "aur",
// and the assistant's system draws itself node by node (hub on "AI", documents, the customer question and its answer,
// actions). Who: the same diagram lifts off a real programmer at work and the question lands on "kaun". Aieng: the
// answer slams in over him, and LinkedIn's own definition of the role is the receipt.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT, FPS, lift } from '../themes/tokens';
import { SCENE, at } from '../audio/cue';
import type { SceneProps } from './index';
import { Clip, Finish, Grab, Ground, Slam, clamp, easeInCubic, easeInOutCubic, easeOutCubic, easeOutQuint, invLerp, lerp } from './kit';
import { noise1 } from '../animation/rng';

const HUB = { x: 540, y: 720 };
const NODES = [
  { id: 'docs', x: 250, y: 430, label: 'Documents' },
  { id: 'ask', x: 820, y: 470, label: 'Customer question' },
  { id: 'act', x: 540, y: 1110, label: 'Actions' },
];

const DocIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={110 * s} height={110 * s} viewBox="0 0 110 110">
    {[0, 1, 2].map((i) => <rect key={i} x={22 + i * 9} y={14 + i * 7} width="58" height="74" rx="7" fill={i === 2 ? '#F4F2EC' : '#9AA0AE'} opacity={0.5 + i * 0.25} />)}
    {[0, 1, 2, 3].map((i) => <rect key={i} x="49" y={42 + i * 11} width={i === 3 ? 22 : 34} height="5" rx="2.5" fill="#0A0B0F" opacity="0.55" />)}
  </svg>
);
const AskIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={110 * s} height={110 * s} viewBox="0 0 110 110">
    <path d="M18 22h74a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10H50l-18 16V78H18A10 10 0 0 1 8 68V32a10 10 0 0 1 10-10z" fill="#F4F2EC" />
    <text x="55" y="64" textAnchor="middle" fontFamily="Archivo, sans-serif" fontWeight="900" fontSize="40" fill="#0A0B0F">?</text>
  </svg>
);
const ActIcon: React.FC<{ s: number; spin: number }> = ({ s, spin }) => (
  <svg width={110 * s} height={110 * s} viewBox="0 0 110 110">
    <g transform={`rotate(${spin} 55 55)`}>
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x="49" y="10" width="12" height="20" rx="3" fill="#F4F2EC" transform={`rotate(${i * 45} 55 55)`} />)}
      <circle cx="55" cy="55" r="30" fill="#F4F2EC" /><circle cx="55" cy="55" r="12" fill="#0A0B0F" />
    </g>
  </svg>
);

/** the assistant's system, drawn on the voice's words; `k` scales and lifts the whole thing (Who) */
const System: React.FC<{ t: number; k?: number; y?: number; glow?: number }> = ({ t, k = 1, y = 0, glow = 0 }) => {
  const tHub = at('w01', /^AI$/), tDoc = at('w01', /^documents/), tAsk = at('w01', /^customers/), tAns = at('w01', /^answer/),
    tAct = at('w01', /^actions/), tPerf = at('w01', /^perform/);
  const cue = [tDoc, tAsk, tAct];
  const hub = easeOutQuint(invLerp(tHub - 0.04, tHub + 0.36, t));
  if (hub <= 0) return null;
  const pulse = 0.5 + 0.5 * Math.sin(t * 5.2);
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${y}px) scale(${k})`, transformOrigin: `${HUB.x}px ${HUB.y}px` }}>
      <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        {NODES.map((n, i) => {
          const d = easeOutCubic(invLerp(cue[i] - 0.05, cue[i] + 0.3, t));
          if (d <= 0) return null;
          const x2 = lerp(HUB.x, n.x, d), y2 = lerp(HUB.y, n.y, d);
          return <g key={n.id}>
            <line x1={HUB.x} y1={HUB.y} x2={x2} y2={y2} stroke={C.accent} strokeOpacity={0.35 + 0.4 * glow} strokeWidth={4} />
            <line x1={HUB.x} y1={HUB.y} x2={x2} y2={y2} stroke={C.accent} strokeWidth={4} strokeDasharray="10 34" strokeDashoffset={-t * 120 * (i === 1 ? -1 : 1)} />
          </g>;
        })}
        {/* the answer travels back along the question's line on "answer" */}
        {(() => {
          const u = invLerp(tAns - 0.05, tAns + 0.55, t);
          if (u <= 0 || u >= 1) return null;
          const e = easeInOutCubic(u), n = NODES[1];
          return <circle cx={lerp(HUB.x, n.x, e)} cy={lerp(HUB.y, n.y, e)} r={14} fill={C.accent} />;
        })()}
      </svg>
      {/* hub: the AI assistant */}
      <div style={{ position: 'absolute', left: HUB.x - 120, top: HUB.y - 120, width: 240, height: 240, borderRadius: 999,
        background: `radial-gradient(circle at 38% 32%, #F1FFB8 0%, ${C.accent} 42%, #6E8C12 100%)`,
        boxShadow: `0 0 ${60 + 30 * pulse}px ${C.accent}${glow ? 'AA' : '66'}, ${lift(1)}`, transform: `scale(${lerp(2.2, 1, hub)})`, opacity: clamp(hub * 2) }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.display, fontWeight: 900,
          fontSize: 76, color: '#0A0B0F', fontStretch: '80%' }}>AI</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: HUB.y + 140, textAlign: 'center', fontFamily: FONT.ui, fontWeight: 600, fontSize: 36,
        color: C.ink, opacity: easeOutCubic(invLerp(tHub + 0.1, tHub + 0.4, t)) }}>AI assistant</div>
      {NODES.map((n, i) => {
        const a = easeOutQuint(invLerp(cue[i] + 0.05, cue[i] + 0.42, t));
        if (a <= 0) return null;
        const answered = i === 1 ? easeOutQuint(invLerp(tAns + 0.45, tAns + 0.75, t)) : 0;
        const done = i === 2 ? easeOutQuint(invLerp(tPerf, tPerf + 0.3, t)) : 0;
        return (
          <div key={n.id} style={{ position: 'absolute', left: n.x - 150, top: n.y - 95, width: 300, height: 190, borderRadius: 26,
            background: 'rgba(20,23,34,0.86)', border: `2px solid ${answered || done ? C.accent : C.line}`, boxShadow: lift(0.8),
            transform: `scale(${lerp(1.9, 1, a)})`, opacity: clamp(a * 2), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {i === 0 ? <DocIcon s={0.9} /> : i === 1 ? <AskIcon s={0.9} /> : <ActIcon s={0.9} spin={t * 60} />}
            <div style={{ fontFamily: FONT.ui, fontWeight: 600, fontSize: 30, color: C.ink }}>{answered ? 'Answer' : n.label}</div>
            {done ? <div style={{ position: 'absolute', right: -18, top: -18, width: 56, height: 56, borderRadius: 99, background: C.accent,
              transform: `scale(${lerp(2, 1, done)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="30" height="30" viewBox="0 0 30 30"><path d="M6 16l6 6 12-14" stroke="#0A0B0F" strokeWidth="4.5" fill="none" strokeLinecap="round" /></svg></div> : null}
          </div>
        );
      })}
    </div>
  );
};

export const Company: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const c1 = at('w01', /^documents/) - 0.04, c2 = at('w01', /^customers/) - 0.04, c3 = at('w01', /^aur$/) - 0.04;
  const shot = t < c1 ? 0 : t < c2 ? 1 : t < c3 ? 2 : 3;
  const sys = invLerp(at('w01', /^AI$/) - 0.1, at('w01', /^AI$/) + 0.4, t);
  const dim = 0.25 + 0.35 * sys;
  return (
    <AbsoluteFill>
      {shot === 0 ? <Clip src="m41541" t={t} at={t0} from={1.0} dur={c1 - t0} push={[1.02, 1.16]} dim={dim} /> : null}
      {shot === 1 ? <Clip src="m39856" t={t} at={c1} from={1.2} dur={c2 - c1} push={[1.08, 1.14]} dim={dim} /> : null}
      {shot === 2 ? <Clip src="m39774" t={t} at={c2} from={1.0} dur={c3 - c2} push={[1.06, 1.14]} dim={dim} /> : null}
      {shot === 3 ? <Clip src="m4827" t={t} at={c3} from={1.0} dur={2.4} push={[1.05, 1.13]} dim={dim} /> : null}
      <AbsoluteFill style={{ background: `radial-gradient(700px 800px at ${HUB.x}px ${HUB.y}px, rgba(10,11,15,${0.55 * sys}) 0%, rgba(10,11,15,0) 100%)` }} />
      <System t={t} />
      <Finish t={t} />
    </AbsoluteFill>
  );
};

export const Who: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const tSys = at('w02', /^system/), tKaun = at('w02', /^kaun/);
  const lift_ = easeInOutCubic(invLerp(t0, tSys + 0.3, t));
  return (
    <AbsoluteFill>
      <Clip src="m41643" t={t} at={t0} from={0.4} dur={3.8} push={[1.08, 1.2]} dim={0.5} />
      <AbsoluteFill style={{ background: `rgba(10,11,15,${0.25 * (1 - lift_)})` }} />
      <System t={t} k={lerp(1, 0.56, lift_)} y={lerp(0, -330, lift_)} glow={easeOutCubic(invLerp(tSys, tSys + 0.3, t))} />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 860, textAlign: 'center', fontFamily: FONT.display, fontWeight: 900, fontSize: 300,
        color: C.accent, opacity: clamp(easeOutQuint(invLerp(tKaun, tKaun + 0.3, t)) * 2), lineHeight: 1,
        transform: `scale(${lerp(3.2, 1, easeOutQuint(invLerp(tKaun, tKaun + 0.36, t)))}) rotate(${4 * noise1(t * 2, 5)}deg)`, textShadow: `0 0 60px ${C.accent}77` }}>?</div>
      <Finish t={t} />
    </AbsoluteFill>
  );
};

export const Aieng: React.FC<SceneProps> = ({ f, t0, n }) => {
  const t = t0 + f / FPS, t1 = t0 + n / FPS;
  const tA = at('w03', /^AI$/), tE = at('w03', /^ENGINEER/);
  const out = easeInCubic(invLerp(t1 - 0.25, t1, t));
  return (
    <AbsoluteFill>
      <Clip src="m41643" t={t} at={SCENE.who.start} from={0.4} dur={3.8} push={[1.08, 1.2]} dim={0.5} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-60 * out}px)`, opacity: 1 - out }}>
        <Slam t={t} at={tA - 0.03} text="AI" size={250} y={300} color={C.accent} from={3.5} glow />
        <Slam t={t} at={tE - 0.03} text="ENGINEER" size={190} y={540} color={C.ink} from={3.2} stretch={72} />
      </div>
      <Grab id="linkedin_ai" t={t} x={70} y={850} w={940} h={330} inAt={tE + 0.22} zoomAt={tE + 0.22} zoomDur={0.4} markAt={tE + 0.5} which={[0, 1]}
        fit={0.94} focusDy={-40} label="2. AI Engineer" from="up" />
      <Finish t={t} />
    </AbsoluteFill>
  );
};
