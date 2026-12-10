// 46-60 s. Fresher: three real people (Mixkit), cut on "fresher" / "college" / "ya", each pinned with who they are.
// Where: a stuck student, the question marks land on "Question" and "kahan". Stack: the things everyone says you must
// learn pile up around him on their spoken names (real logos, @undefinedKi's own RAG and Agents cells).
// Six: the pile sorts itself into a six-step path on "six", and the path lights on "foundation".
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT, FPS, lift } from '../themes/tokens';
import { SCENE, at } from '../audio/cue';
import type { SceneProps } from './index';
import { Clip, Finish, Logo, UKWindow, cellBox, clamp, easeInOutCubic, easeOutCubic, easeOutQuint, invLerp, lerp } from './kit';
import { ukSync } from './c_layers';
import { noise1 } from '../animation/rng';

/** piecewise-linear track of a face in a clip: [[clip s, x, y], ...] (read off 1 fps contact sheets) */
export const track = (pts: [number, number, number][], s: number) => {
  if (s <= pts[0][0]) return { x: pts[0][1], y: pts[0][2] };
  for (let i = 1; i < pts.length; i++) if (s <= pts[i][0]) {
    const u = (s - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
    return { x: lerp(pts[i - 1][1], pts[i][1], u), y: lerp(pts[i - 1][2], pts[i][2], u) };
  }
  const l = pts[pts.length - 1]; return { x: l[1], y: l[2] };
};

/** a lime pin on a person: ring + tag, arriving from oversize on its word */
export const Pin: React.FC<{ t: number; at: number; x: number; y: number; text: string; side?: 'left' | 'right'; outAt?: number }> = ({ t, at: a, x, y, text, side = 'right', outAt = 1e9 }) => {
  const k = easeOutQuint(invLerp(a - 0.03, a + 0.32, t)) * (1 - easeOutCubic(invLerp(outAt, outAt + 0.25, t)));
  if (k <= 0) return null;
  const ring = 0.5 + 0.5 * Math.sin((t - a) * 6);
  return (
    <>
      <div style={{ position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 99, border: `5px solid ${C.accent}`,
        boxShadow: `0 0 ${18 + 16 * ring}px ${C.accent}`, transform: `scale(${lerp(2.6, 1, k)})`, opacity: clamp(k * 2) }} />
      <div style={{ position: 'absolute', top: y - 36, ...(side === 'right' ? { left: x + 50 } : { right: 1080 - x + 50 }), padding: '10px 26px', borderRadius: 99,
        background: C.accent, color: '#0A0B0F', fontFamily: FONT.display, fontWeight: 800, fontStretch: '84%', fontSize: 46, whiteSpace: 'nowrap',
        transform: `translateX(${(1 - k) * (side === 'right' ? 60 : -60)}px)`, opacity: clamp(k * 2), boxShadow: lift(0.6) }}>{text}</div>
    </>
  );
};

export const Fresher: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const c1 = at('f01', /^college/) - 0.04, c2 = at('f01', /^ya$/) - 0.04;
  return (
    <AbsoluteFill>
      {t < c1 ? <Clip src="m4761" t={t} at={t0} from={0.6} dur={c1 - t0} push={[1.04, 1.12]} dim={0.12} /> : null}
      {t >= c1 && t < c2 ? <Clip src="m4503" t={t} at={c1} from={1.0} dur={c2 - c1} push={[1.06, 1.13]} dim={0.12} /> : null}
      {t >= c2 ? <Clip src="m41645" t={t} at={c2} from={0} dur={2.2} push={[1.04, 1.1]} dim={0.1} /> : null}
      {t < c1 ? <Pin t={t} at={at('f01', /^fresher/)} x={560} y={330} text="Fresher" /> : null}
      {t >= c1 && t < c2 ? <Pin t={t} at={at('f01', /^graduate/)} x={380} y={500} text="College graduate" /> : null}
      {t >= c2 ? (() => { const p = track([[0, 500, 750], [1, 570, 850], [1.5, 600, 870]], t - c2); return <Pin t={t} at={at('f01', /^software/)} x={p.x} y={p.y} text="Software developer" side="left" outAt={c2 + 1.45} />; })() : null}
      <Finish t={t} />
    </AbsoluteFill>
  );
};

const HEAD = { x: 430, y: 330 };   // the student's head in m28321 (portrait crop), checked on stills
const QMARKS = [{ dx: -250, dy: -40, r: -14, s: 1 }, { dx: 230, dy: -120, r: 12, s: 1.25 }, { dx: 120, dy: 150, r: 6, s: 0.8 }];

export const Where: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const cue = [at('f02', /^Question/), at('f02', /^kahan/), at('f02', /^karein/)];
  return (
    <AbsoluteFill>
      <Clip src="m28321" t={t} at={t0} from={1.0} dur={6.5} push={[1.04, 1.16]} dim={0.15} />
      {QMARKS.map((q, i) => {
        const k = easeOutQuint(invLerp(cue[i] - 0.03, cue[i] + 0.3, t));
        if (k <= 0) return null;
        return <div key={i} style={{ position: 'absolute', left: HEAD.x + q.dx - 60, top: HEAD.y + q.dy - 90, width: 120, textAlign: 'center',
          fontFamily: FONT.display, fontWeight: 900, fontSize: 170 * q.s, color: i === 1 ? C.accent : C.ink, lineHeight: 1,
          transform: `scale(${lerp(2.6, 1, k)}) rotate(${q.r + 5 * noise1(t * 1.5, 20 + i)}deg) translateY(${6 * noise1(t * 2, 30 + i)}px)`, opacity: clamp(k * 2),
          textShadow: '0 8px 30px rgba(0,0,0,0.6)' }}>?</div>;
      })}
      <Finish t={t} />
    </AbsoluteFill>
  );
};

// the five things, then the sixth: each tile's face and its spot in the pile and on the path
interface Tile { name: string; cue: () => number; pile: [number, number, number]; face: (t: number, w: number, sync: { at: number; from: number }) => React.ReactNode }
const logos = (names: string[], size: number) => (
  <div style={{ display: 'flex', gap: size * 0.35, alignItems: 'center', justifyContent: 'center' }}>{names.map((n) => <Logo key={n} name={n} size={size} />)}</div>
);
const cellFace = (r: number, c: number) => (t: number, w: number, sync: { at: number; from: number }) => (
  <UKWindow t={t} at={sync.at} from={sync.from} box={cellBox(r, c)} x={0} y={0} w={w} radius={14} style={{ position: 'relative', boxShadow: 'none' }} />
);
const TILES: Tile[] = [
  { name: 'Python', cue: () => at('f03', /^Python/), pile: [250, 400, -8], face: (_t, w) => logos(['python'], w * 0.42) },
  { name: 'LLM APIs', cue: () => at('f03', /^LLM/), pile: [810, 360, 7], face: (_t, w) => logos(['openai', 'anthropic'], w * 0.3) },
  { name: 'RAG', cue: () => at('f03', /^RAG/), pile: [240, 880, 5], face: cellFace(0, 2) },
  { name: 'AI Agents', cue: () => at('f03', /^AI$/), pile: [830, 840, -6], face: cellFace(1, 2) },
  { name: 'Deployment', cue: () => at('f03', /^Deployment/), pile: [540, 1170, 3], face: (_t, w) => logos(['docker', 'kubernetes'], w * 0.3) },
];
const PATH = [[300, 330], [760, 495], [300, 660], [760, 825], [300, 990], [760, 1155]];
const NODE_NAMES = ['Python', 'LLM APIs', 'RAG', 'AI Agents', 'Deployment', 'Evals'];
const TW = 300, TH = 240, NW = 300, NH = 196;

const TileCard: React.FC<{ t: number; x: number; y: number; w: number; h: number; rot: number; name: string; k: number; children?: React.ReactNode;
  month?: number; monthK?: number }> = ({ x, y, w, h, rot, name, k, children, month, monthK = 0 }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 24, background: 'rgba(20,23,34,0.92)',
    border: `2px solid ${monthK > 0.5 ? C.accent : C.line}`, boxShadow: lift(0.9), transform: `rotate(${rot}deg) scale(${lerp(2.2, 1, k)})`, opacity: clamp(k * 2),
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 14, overflow: 'hidden' }}>
    <div style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 14 }}>{children}</div>
    <div style={{ fontFamily: FONT.display, fontWeight: 800, fontStretch: '84%', fontSize: 38, color: C.ink, whiteSpace: 'nowrap' }}>{name}</div>
    {month ? <div style={{ position: 'absolute', left: -2, top: -2, padding: '6px 16px', borderRadius: '24px 0 18px 0', background: C.accent, color: '#0A0B0F',
      fontFamily: FONT.display, fontWeight: 800, fontSize: 28, opacity: monthK }}>Month {month}</div> : null}
  </div>
);

export const Stack: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const sync = ukSync(t0);
  return (
    <AbsoluteFill>
      <Clip src="m28321" t={t} at={SCENE.where.start} from={1.0} dur={6.5} push={[1.04, 1.16]} dim={0.15 + 0.35 * easeOutCubic(invLerp(t0, t0 + 1.5, t))}
        blur={6 * easeOutCubic(invLerp(t0, t0 + 1.5, t))} />
      {TILES.map((tl, i) => {
        const c = tl.cue(), k = easeOutQuint(invLerp(c - 0.03, c + 0.34, t));
        if (k <= 0) return null;
        const jx = 10 * noise1(t * 1.3, 40 + i), jy = 10 * noise1(t * 1.1, 50 + i);
        return <TileCard key={i} t={t} x={tl.pile[0] + jx} y={tl.pile[1] + jy} w={TW} h={TH} rot={tl.pile[2] + 3 * noise1(t, 60 + i)} name={tl.name} k={k}>
          {tl.face(t, TW - 40, sync)}
        </TileCard>;
      })}
      <Finish t={t} />
    </AbsoluteFill>
  );
};

export const Six: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const sync = ukSync(t0);
  const tSix = at('f04', /^six/), tMon = at('f04', /^months/), tF = at('f04', /^foundation/), tB = at('f04', /^build/);
  const line = easeInOutCubic(invLerp(tF - 0.1, tB + 0.25, t));
  const pts = PATH.map(([x, y]) => `${x},${y}`).join(' ');
  return (
    <AbsoluteFill>
      <Clip src="m28321" t={t} at={SCENE.where.start} from={1.0} dur={6.5} push={[1.04, 1.16]} dim={0.5 + 0.2 * easeOutCubic(invLerp(tSix, tSix + 0.5, t))} blur={6 + 6 * easeOutCubic(invLerp(tSix, tSix + 0.5, t))} />
      <svg width="1080" height="1920" style={{ position: 'absolute', left: 0, top: 0 }}>
        <polyline points={pts} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round"
          opacity={easeOutCubic(invLerp(tSix + 0.2, tSix + 0.6, t))} />
        <polyline points={pts} fill="none" stroke={C.accent} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1}
          strokeDasharray="1 1" strokeDashoffset={1 - line} style={{ filter: `drop-shadow(0 0 12px ${C.accent})` }} />
      </svg>
      {NODE_NAMES.map((name, i) => {
        const tl = TILES[i];
        const e = tl ? easeInOutCubic(invLerp(tSix - 0.25 + i * 0.05, tSix + 0.4 + i * 0.05, t)) : 1;
        const k = tl ? 1 : easeOutQuint(invLerp(tMon - 0.03, tMon + 0.34, t));
        if (k <= 0) return null;
        const from = tl ? tl.pile : [PATH[i][0], PATH[i][1], 0];
        const x = lerp(from[0], PATH[i][0], e), y = lerp(from[1], PATH[i][1], e), rot = lerp(from[2], 0, e);
        const w = lerp(TW, NW, e), h = lerp(TH, NH, e);
        const lit = easeOutCubic(invLerp(tF - 0.1 + i * 0.1, tF + 0.1 + i * 0.1, t));
        return <TileCard key={i} t={t} x={x} y={y} w={w} h={h} rot={rot} name={name} k={k} month={i + 1} monthK={easeOutCubic(invLerp(tSix + 0.2 + i * 0.05, tSix + 0.5 + i * 0.05, t)) * (0.6 + 0.4 * lit)}>
          {tl ? tl.face(t, w - 40, sync) : (
            <svg width="70" height="70" viewBox="0 0 70 70"><path d="M35 6l24 9v18c0 15-10 25-24 31C21 58 11 48 11 33V15z" fill="#F4F2EC" />
              <path d="M24 35l8 8 15-17" stroke="#0A0B0F" strokeWidth="5" fill="none" strokeLinecap="round" /></svg>
          )}
        </TileCard>;
      })}
      <Finish t={t} />
    </AbsoluteFill>
  );
};
