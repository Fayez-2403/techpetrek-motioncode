// The roadmap, redrawn by us (no screen grab of the post): @_avichawla's 10 stages and their items, word for word from his
// graphic, in his serpentine order (Beginner developer -> ... -> Full-stack AI engineer). One world for the whole middle
// of the reel: a camera hops card to card on the spoken stage name, the traveller badge (the graduate from the
// footage) walks the path, every spoken item lights on its own word. Pure function of t.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, FONT, lift } from '../themes/tokens';
import { at, end, SCENE } from '../audio/cue';
import { Logo, clamp, easeInCubic, easeInOutCubic, easeOutCubic, easeOutQuint, invLerp, lerp } from './kit';
import { noise1 } from '../animation/rng';

type Cue = [string, RegExp, number?];
const cue = (c: Cue) => at(c[0], c[1], c[2] ?? 0);
type IconKind = 'code' | 'api' | 'augment' | 'db' | 'rag' | 'agent' | 'infra' | 'obs' | 'shield' | 'wave';
interface Item { t: string; logo?: string; cue?: Cue }
interface Stage { id: string; title: string; land: Cue; row: number; col: number; entry: 'left' | 'right'; icon: IconKind; items: Item[] }

// the 10 stages, items exactly as on his graphic (spoken ones carry the word that lights them)
export const STAGES: Stage[] = [
  { id: 's1', title: 'Coding Fundamentals', land: ['r01', /^coding/], row: 0, col: 1, entry: 'left', icon: 'code', items: [
    { t: 'Python', logo: 'python', cue: ['r01', /^Python/] }, { t: 'Bash', logo: 'gnubash', cue: ['r01', /^Bash/] }, { t: 'Typescript', logo: 'typescript' },
    { t: 'Basic DS & Algos' }, { t: 'Git & version control', logo: 'git', cue: ['r01', /^Git/] }, { t: 'Testing frameworks (PyTest)', logo: 'pytest', cue: ['r01', /^testing/] }] },
  { id: 's2', title: 'LLM APIs', land: ['r02', /^LLM/], row: 0, col: 2, entry: 'left', icon: 'api', items: [
    { t: 'KV caching', cue: ['r02', /^caching/] }, { t: 'System prompts', cue: ['r02', /^system/] }, { t: 'Types of LLMs' }, { t: 'Prompt Caching', cue: ['r02', /^caching/] },
    { t: 'Structured Outputs', cue: ['r02', /^structured/] }, { t: 'Multi-modal models' }, { t: 'Rate limits, batching, retries' }, { t: 'Cost/performance trade-offs' }] },
  { id: 's3', title: 'LLM Augmentation', land: ['r03', /^LLM/], row: 1, col: 2, entry: 'right', icon: 'augment', items: [
    { t: 'Tool Use' }, { t: 'Fine-tuning', cue: ['r03', /^fine/] }, { t: 'Basics of RAG', cue: ['r03', /^RAG/] }, { t: 'Prompt Engineering', cue: ['r03', /^prompt/] },
    { t: 'Context engineering', cue: ['r03', /^context/] }] },
  { id: 's4', title: 'Retrieval Techniques', land: ['r04', /^Retrieval/], row: 1, col: 1, entry: 'right', icon: 'db', items: [
    { t: 'Vector Databases', cue: ['r04', /^vector/] }, { t: 'Graph Databases' }, { t: 'Hybrid retrieval', cue: ['r04', /^hybrid/] }, { t: 'Reranking pipelines' },
    { t: 'Indexing strategies (HNSW, IVF)', cue: ['r04', /^indexing/] }, { t: 'Chunking and embedding strategies' }] },
  { id: 's5', title: 'RAG', land: ['r05', /^RAG/], row: 1, col: 0, entry: 'right', icon: 'rag', items: [
    { t: 'MCP', logo: 'modelcontextprotocol' }, { t: 'Reranking', cue: ['r05', /^reranking/] }, { t: 'Data preparation' }, { t: 'Multi-step retrieval', cue: ['r05', /^multi-step/] },
    { t: 'Data retrieval and generation', cue: ['r05', /^retrieval/] }, { t: 'LLM Orchestration Frameworks' }] },
  { id: 's6', title: 'AI Agents', land: ['r06', /^AI$/], row: 2, col: 0, entry: 'left', icon: 'agent', items: [
    { t: 'Memory', cue: ['r06', /^memory/] }, { t: 'A2A, ACP etc' }, { t: 'Human-in-the-loop', cue: ['r06', /^human/] }, { t: 'Multi-Agent systems', cue: ['r06', /^multi-agent/] },
    { t: 'AI Agent Design Patterns' }, { t: 'Agent Orchestration Frameworks' }] },
  { id: 's7', title: 'Infrastructure', land: ['r07', /^Infrastructure/], row: 2, col: 1, entry: 'left', icon: 'infra', items: [
    { t: 'CI/CD', cue: ['r07', /^CI/] }, { t: 'Kubernetes', logo: 'kubernetes', cue: ['r07', /^Kubernetes/] }, { t: 'Cloud Services' }, { t: 'Model Routing' },
    { t: 'Containerization', cue: ['r07', /^containers/] }, { t: 'LLM deployment', cue: ['r07', /^deployment/] }] },
  { id: 's8', title: 'Observability & Evaluation', land: ['r08', /^Observability/], row: 2, col: 2, entry: 'left', icon: 'obs', items: [
    { t: 'LLM-as-a-judge', cue: ['r08', /^LLM-as/] }, { t: 'Multi-turn evals', cue: ['r08', /^multi-turn/] }, { t: 'AI Agent Evaluation' }, { t: 'Component-level evals' },
    { t: 'Observability platforms' }, { t: 'AI Agent instrumentation' }] },
  { id: 's9', title: 'Security', land: ['r09', /^Security/], row: 3, col: 2, entry: 'right', icon: 'shield', items: [
    { t: 'Guardrails', cue: ['r09', /^guardrails/] }, { t: 'Sandboxing', cue: ['r09', /^sandboxing/] }, { t: 'Ethical guidelines' }, { t: 'Prompt injection defenses', cue: ['r09', /^prompt/] }] },
  { id: 's10', title: 'Advanced Steps', land: ['r10', /^advanced/], row: 3, col: 1, entry: 'right', icon: 'wave', items: [
    { t: 'CLI Agents', cue: ['r10', /^CLI/] }, { t: 'Slack agents' }, { t: 'Computer use' }, { t: 'Agent swarms', cue: ['r10', /^agent$/] }, { t: 'Self-refinement' },
    { t: 'Robotic Agents' }, { t: 'Voice and Vision Agents', cue: ['r10', /^voice/] }, { t: 'Automated Prompt Engineering' }] },
];

// ---------------------------------------------------------------- layout (world px; the card is read at camera scale 1)
export const CW = 900, IH = 64, HEAD = 182, PADB = 46, ROWGAP = 200, EY = 110, LANE = 90, NODE_R = 150, DOCK_R = 58, DOCK_IN = 72;
// the route is a rail along the TOP EDGE of each card (corner to corner), so the traveller never crosses a title;
// it docks on the top edge just inside the entry corner (DOCK_IN)
const COLX = [0, 1060, 2120];
const cardH = (n: number) => HEAD + n * IH + PADB;
const ROWH = [0, 1, 2, 3].map((r) => Math.max(...STAGES.filter((s) => s.row === r).map((s) => cardH(s.items.length))));
const ROWY = ROWH.reduce<number[]>((a, h, i) => [...a, i ? a[i - 1] + ROWH[i - 1] + ROWGAP : 0], []);
export const RECT = STAGES.map((s) => ({ x: COLX[s.col], y: ROWY[s.row], w: CW, h: cardH(s.items.length) }));
export const NODE_B = { x: 450, y: ROWY[0] }, NODE_E = { x: 450, y: ROWY[3] };
const entryPt = (k: number) => ({ x: RECT[k].x + (STAGES[k].entry === 'left' ? 0 : CW), y: RECT[k].y });
const exitPt = (k: number) => ({ x: RECT[k].x + (STAGES[k].entry === 'left' ? CW : 0), y: RECT[k].y });
type P = { x: number; y: number };
const PTS: P[] = [NODE_B];
const DOCK: number[] = [];   // index into PTS of each stage's entry
STAGES.forEach((_, k) => {
  if (k > 0 && STAGES[k].row !== STAGES[k - 1].row) {
    const ex = exitPt(k - 1), lx = ex.x + (STAGES[k - 1].entry === 'left' ? LANE : -LANE);
    PTS.push({ x: lx, y: ex.y }, { x: lx, y: entryPt(k).y });
  }
  DOCK.push(PTS.length); PTS.push(entryPt(k), exitPt(k));
});
PTS.push(NODE_E);
const CUM = PTS.reduce<number[]>((a, p, i) => [...a, i ? a[i - 1] + Math.hypot(p.x - PTS[i - 1].x, p.y - PTS[i - 1].y) : 0], []);
export const PATH_L = CUM[CUM.length - 1];
const D_DOCK = DOCK.map((i) => CUM[i] + DOCK_IN);
const pointAt = (d: number): P => {
  d = clamp(d, 0, PATH_L);
  for (let i = 1; i < PTS.length; i++) if (d <= CUM[i]) {
    const u = (d - CUM[i - 1]) / (CUM[i] - CUM[i - 1] || 1);
    return { x: lerp(PTS[i - 1].x, PTS[i].x, u), y: lerp(PTS[i - 1].y, PTS[i].y, u) };
  }
  return PTS[PTS.length - 1];
};
const BB = { x0: -LANE, x1: COLX[2] + CW + LANE, y0: NODE_B.y - NODE_R, y1: ROWY[3] + ROWH[3] };

// ---------------------------------------------------------------- camera
export interface Pose { cx: number; cy: number; s: number; ay: number }
export const OV: Pose = { cx: (BB.x0 + BB.x1) / 2, cy: (BB.y0 + BB.y1) / 2, s: 980 / (BB.x1 - BB.x0), ay: 862 };
export const SMALL: Pose = { ...OV, s: OV.s * 0.66, ay: 600 };         // the comment beat: the board waits at the top
const station = (k: number): Pose => ({ cx: RECT[k].x + CW / 2, cy: RECT[k].y + RECT[k].h / 2, s: 1, ay: 820 });
const hold = (p: Pose, since: number, amt = 0.02): Pose => ({ ...p, s: p.s * (1 + amt * easeOutCubic(clamp(since / 3.2))) });
/** zoom-to-point: the target's screen position travels in a straight line while the scale eases in log space */
const mix = (a: Pose, b: Pose, e: number, dip = 0): Pose => {
  const s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), e)) * (1 - dip * Math.sin(Math.PI * e));
  const ay = lerp(a.ay, b.ay, e);
  const T0 = { x: (b.cx - a.cx) * a.s + 540, y: (b.cy - a.cy) * a.s + a.ay };
  const T = { x: lerp(T0.x, 540, e), y: lerp(T0.y, b.ay, e) };
  return { cx: b.cx - (T.x - 540) / s, cy: b.cy - (T.y - ay) / s, s, ay };
};

export const T_SKILLS = at('h02', /^skills/);
export const T_IRIS = [T_SKILLS, T_SKILLS + 0.75];
const LAND = STAGES.map((s) => cue(s.land));
const T_J0 = SCENE.journey.start - 0.02, T_J1 = at('r11', /^full-stack/) + 0.2;
const T_C0 = SCENE.comment.start, T_C1 = SCENE.comment.start + 0.55;
interface Move { t0: number; t1: number; to: Pose; dip: number; d0?: number; d1?: number }
const MOVES: Move[] = [
  { t0: LAND[0] - 0.78, t1: LAND[0] + 0.04, to: station(0), dip: 0, d1: D_DOCK[0] },
  ...STAGES.slice(1).map((s, i): Move => {
    const k = i + 1, rowChange = s.row !== STAGES[k - 1].row;
    return { t0: LAND[k] - (rowChange ? 0.62 : 0.52), t1: LAND[k] + 0.05, to: station(k), dip: rowChange ? 0.34 : 0.22, d1: D_DOCK[k] };
  }),
  { t0: T_J0, t1: T_J1, to: OV, dip: 0, d1: PATH_L },
  { t0: T_C0, t1: T_C1, to: SMALL, dip: 0 },
];
/** the camera at time t (holds push gently, moves ease in-out, every pose is continuous) */
export const cam = (t: number): Pose => {
  // `rest(tm)` = the held pose at time tm since the previous move landed; each move starts from rest(its t0)
  let rest = (tm: number) => hold(OV, tm - T_IRIS[0], 0.03);
  for (const m of MOVES) {
    if (t < m.t0) return rest(t);
    if (t < m.t1) return mix(rest(m.t0), m.to, easeInOutCubic((t - m.t0) / (m.t1 - m.t0)), m.dip);
    const amt = m.to === SMALL ? 0.012 : m.to === OV ? 0.025 : 0.02, t1 = m.t1, to = m.to;
    rest = (tm: number) => hold(to, tm - t1, amt);
  }
  return rest(t);
};
/** the traveller: distance along the path (leads the camera by a hair) and its radius */
export const travel = (t: number) => {
  let d = 0;
  for (const m of MOVES) {
    if (m.d1 == null) continue;
    if (t < m.t0 - 0.06) break;
    const d0 = d; d = m.d1;
    if (t < m.t1 - 0.06) { d = lerp(d0, m.d1, easeInOutCubic((t - (m.t0 - 0.06)) / (m.t1 - m.t0))); break; }
  }
  const r = t < MOVES[0].t1 ? lerp(NODE_R, DOCK_R, easeInOutCubic(invLerp(MOVES[0].t0, MOVES[0].t1, t)))
    : lerp(DOCK_R, NODE_R, easeInOutCubic(invLerp(T_J0 + 0.3, T_J1, t)));
  return { d, r, p: pointAt(d) };
};
/** screen position of a world point under a pose */
export const toScreen = (q: P, p: Pose) => ({ x: 540 + (q.x - p.cx) * p.s, y: p.ay + (q.y - p.cy) * p.s });

// ---------------------------------------------------------------- per-card time states
const T_BOARD = T_SKILLS + 0.42;   // cards rise behind the iris
const LEAVE = STAGES.map((_, k) => (k < STAGES.length - 1 ? MOVES[k + 1].t0 : T_J0));
const active = (k: number, t: number) => easeOutCubic(invLerp(LAND[k] - 0.14, LAND[k] + 0.14, t)) * (1 - easeInCubic(invLerp(LEAVE[k], LEAVE[k] + 0.3, t)));
const done = (k: number, t: number) => easeOutQuint(invLerp(LEAVE[k] + 0.05, LEAVE[k] + 0.35, t));

// ---------------------------------------------------------------- icons (our own line drawings, 110 px)
const Icon: React.FC<{ kind: IconKind; t: number; a: number }> = ({ kind, t, a }) => {
  const col = a > 0.5 ? C.accent : C.ink2, sw = 7;
  const line = { stroke: col, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const c = (q: Cue) => cue(q);
  if (kind === 'code') return <svg width="110" height="110" viewBox="0 0 96 96"><polyline points="30,28 10,48 30,68" {...line} /><polyline points="66,28 86,48 66,68" {...line} /><line x1="56" y1="20" x2="40" y2="76" {...line} /></svg>;
  if (kind === 'api') {   // { } with a structured line appearing on "structured"
    const e = easeOutCubic(invLerp(c(['r02', /^structured/]) - 0.05, c(['r02', /^structured/]) + 0.3, t));
    return <svg width="110" height="110" viewBox="0 0 96 96"><path d="M30 16c-10 0-12 6-12 14v8c0 6-4 10-10 10 6 0 10 4 10 10v8c0 8 2 14 12 14" {...line} />
      <path d="M66 16c10 0 12 6 12 14v8c0 6 4 10 10 10-6 0-10 4-10 10v8c0 8-2 14-12 14" {...line} />
      <line x1="36" y1="40" x2={36 + 24 * e} y2="40" {...line} stroke={C.accent} opacity={e} /><line x1="36" y1="56" x2={36 + 18 * e} y2="56" {...line} stroke={C.accent} opacity={e} /></svg>;
  }
  if (kind === 'augment') return <svg width="110" height="110" viewBox="0 0 96 96"><rect x="14" y="14" width="68" height="68" rx="16" {...line} />
    <line x1="48" y1="32" x2="48" y2="64" {...line} /><line x1="32" y1="48" x2="64" y2="48" {...line} /></svg>;
  if (kind === 'db') {    // three discs light up one by one on "indexing"
    const ti = c(['r04', /^indexing/]);
    return <svg width="110" height="110" viewBox="0 0 96 96">{[0, 1, 2].map((i) => {
      const lit = easeOutCubic(invLerp(ti + i * 0.1, ti + i * 0.1 + 0.15, t));
      return <g key={i}><ellipse cx="48" cy={22 + i * 24} rx="32" ry="11" {...line} stroke={lit > 0.5 ? C.accent : col} fill={lit > 0.5 ? `${C.accent}33` : 'none'} /></g>;
    })}<line x1="16" y1="22" x2="16" y2="70" {...line} /><line x1="80" y1="22" x2="80" y2="70" {...line} /></svg>;
  }
  if (kind === 'rag') {   // a lens sweeps the document on "retrieval"
    const tr = c(['r05', /^retrieval/]), e = easeInOutCubic(invLerp(tr - 0.1, tr + 0.7, t));
    return <svg width="110" height="110" viewBox="0 0 96 96"><rect x="12" y="8" width="52" height="70" rx="8" {...line} />
      {[24, 38, 52].map((y) => <line key={y} x1="22" y1={y} x2="52" y2={y} {...line} strokeWidth={5} />)}
      <g transform={`translate(${lerp(0, -18, e)} ${lerp(0, -22, Math.sin(Math.PI * e))})`}><circle cx="64" cy="62" r="15" {...line} /><line x1="75" y1="73" x2="88" y2="86" {...line} /></g></svg>;
  }
  if (kind === 'agent') { // answering -> acting: the cursor parks, presses, the button answers a frame later
    const ta = c(['r06', /^acting/]);
    const mv = easeOutQuint(invLerp(ta - 0.35, ta - 0.05, t)), press = invLerp(ta - 0.04, ta + 0.02, t) * (1 - invLerp(ta + 0.05, ta + 0.12, t));
    const on = t >= ta + 0.02;
    return <svg width="110" height="110" viewBox="0 0 96 96">
      <rect x="10" y="22" width="60" height="38" rx="10" {...line} stroke={on ? C.accent : col} fill={on ? C.accent : 'none'} transform={`translate(40 41) scale(${1 - 0.08 * press}) translate(-40 -41)`} />
      {on ? <polyline points="28,42 37,50 53,33" {...line} stroke="#0A0B0F" strokeWidth={7} /> : <><circle cx="28" cy="41" r="3.5" fill={col} /><circle cx="40" cy="41" r="3.5" fill={col} /><circle cx="52" cy="41" r="3.5" fill={col} /></>}
      <path d="M0 0 L0 30 L8 23 L14 36 L20 33 L14 20 L25 20 Z" fill={C.ink} stroke="#0A0B0F" strokeWidth="2.5" transform={`translate(${lerp(84, 50, mv)} ${lerp(88, 44, mv)}) scale(${1 - 0.1 * press})`} />
    </svg>;
  }
  if (kind === 'infra') { // containers drop in on "containers"
    const tc = c(['r07', /^containers/]);
    return <svg width="110" height="110" viewBox="0 0 96 96">{[[14, 54], [50, 54], [32, 18]].map(([x, y], i) => {
      const e = easeOutQuint(invLerp(tc + i * 0.08 - 0.3, tc + i * 0.08, t));
      return <rect key={i} x={x} y={y - (1 - e) * 40} width="32" height="30" rx="5" {...line} opacity={0.35 + 0.65 * e} stroke={e > 0.9 && a > 0.5 ? C.accent : col} />;
    })}</svg>;
  }
  if (kind === 'obs') {   // a trace draws across the monitor while the card is live
    const u = ((t * 0.9) % 1);
    const pts = Array.from({ length: 13 }, (_, i) => `${14 + i * 5.6},${44 - (i === 6 ? 18 : i === 7 ? -14 : 3 * noise1(i, 4))}`).join(' ');
    return <svg width="110" height="110" viewBox="0 0 96 96"><rect x="8" y="14" width="80" height="58" rx="8" {...line} /><line x1="36" y1="84" x2="60" y2="84" {...line} />
      <polyline points={pts} {...line} strokeWidth={5} strokeDasharray="120" strokeDashoffset={120 - 120 * (a > 0 ? u : 1)} /></svg>;
  }
  if (kind === 'shield') return <svg width="110" height="110" viewBox="0 0 96 96"><path d="M48 8 L80 20 V44 C80 64 66 80 48 88 C30 80 16 64 16 44 V20 Z" {...line} fill={a > 0.5 ? `${C.accent}22` : 'none'} />
    <polyline points="34,48 44,58 62,38" {...line} /></svg>;
  // wave: voice + vision agents
  const tv = c(['r10', /^voice/]), live = invLerp(tv - 0.1, tv + 0.1, t);
  return <svg width="110" height="110" viewBox="0 0 96 96">{Array.from({ length: 7 }, (_, i) => {
    const h = 10 + (live > 0 ? 30 * Math.abs(noise1(t * 4 + i * 0.7, 9 + i)) * live : 0) + (i === 3 ? 10 : 0);
    return <line key={i} x1={12 + i * 12} y1={48 - h} x2={12 + i * 12} y2={48 + h} {...line} />;
  })}</svg>;
};

// ---------------------------------------------------------------- the card
const Card: React.FC<{ k: number; t: number; poster: boolean; zoom: number }> = ({ k, t, poster, zoom }) => {
  const s = STAGES[k], r = RECT[k];
  const rise = poster ? 1 : easeOutQuint(invLerp(T_BOARD + k * 0.055, T_BOARD + k * 0.055 + 0.5, t));
  if (rise <= 0) return null;
  const a = poster ? 0 : active(k, t), dn = poster ? 1 : done(k, t);
  const dim = 1 - 0.68 * zoom * (1 - a);   // close up, only the live card is lit
  const left = s.entry === 'left';
  const fs = Math.min(58, 580 / (0.48 * s.title.length));   // the pill fits beside the icon
  return (
    <div style={{ position: 'absolute', left: r.x, top: r.y + (1 - rise) * 140, width: r.w, height: r.h, opacity: clamp(rise * 1.6) * dim, borderRadius: 34,
      background: 'linear-gradient(180deg, rgba(27,31,44,0.97), rgba(17,20,30,0.97))', border: `3px solid ${a > 0.02 ? `rgba(197,240,58,${0.25 + 0.75 * a})` : dn > 0.5 ? 'rgba(197,240,58,0.28)' : 'rgba(255,255,255,0.13)'}`,
      boxShadow: `${lift(1)}${a > 0.02 ? `, 0 0 ${70 * a}px rgba(197,240,58,${0.28 * a})` : ''}` }}>
      {/* header: the title pill on the entry side, the icon on the far side */}
      <div style={{ position: 'absolute', top: EY - 52, height: 104, ...(left ? { left: 56 } : { right: 56 }), display: 'flex', alignItems: 'center' }}>
        <div style={{ position: 'relative', height: 104, padding: '0 40px', borderRadius: 99, display: 'flex', alignItems: 'center', background: '#262B3A',
          fontFamily: FONT.display, fontWeight: 800, fontStretch: '84%', fontSize: fs, color: C.ink, whiteSpace: 'nowrap' }}>
          {s.title}
          <div style={{ position: 'absolute', inset: 0, borderRadius: 99, background: C.accent, opacity: a, display: 'flex', alignItems: 'center', padding: '0 40px', color: '#0A0B0F' }}>{s.title}</div>
        </div>
      </div>
      {/* the icon slot on the far side; once the traveller moves on it becomes the done check */}
      <div style={{ position: 'absolute', top: EY - 55, width: 110, height: 110, ...(left ? { right: 36 } : { left: 36 }) }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - dn, transform: `scale(${1 - 0.3 * dn})` }}><Icon kind={s.icon} t={t} a={poster ? 0 : a} /></div>
        {dn > 0 ? <div style={{ position: 'absolute', left: 13, top: 13, width: 84, height: 84, borderRadius: 99, background: C.accent, display: 'flex', alignItems: 'center',
          justifyContent: 'center', transform: `scale(${lerp(2.2, 1, dn)})`, opacity: clamp(dn * 2), boxShadow: `0 0 30px ${C.accent}55` }}>
          <svg width="48" height="48" viewBox="0 0 38 38"><polyline points="8,20 16,28 31,11" stroke="#0A0B0F" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div> : null}
      </div>
      {/* the items, exactly as on his graphic */}
      {s.items.map((it, i) => {
        const tc = it.cue ? cue(it.cue) : null;
        const h = poster ? (tc != null ? 1 : 0) : tc != null ? easeOutCubic(invLerp(tc - 0.06, tc + 0.22, t)) : 0;
        const pop = tc != null && !poster ? 1 + 0.06 * Math.max(0, 1 - Math.abs(t - tc - 0.08) / 0.18) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: 56, right: 40, top: HEAD + i * IH, height: IH, display: 'flex', alignItems: 'center', gap: 22 }}>
            {it.logo ? <Logo name={it.logo} size={44} color={h > 0.5 ? C.accent : '#C9CDD6'} style={{ transform: `scale(${pop})` }} />
              : <div style={{ width: 44, display: 'flex', justifyContent: 'center' }}><div style={{ width: 14, height: 14, borderRadius: 99, background: h > 0.5 ? C.accent : '#59606F' }} /></div>}
            <div style={{ position: 'relative', fontFamily: FONT.ui, fontWeight: h > 0.5 ? 650 : 500, fontSize: 42, color: h > 0.5 ? C.ink : C.ink2, whiteSpace: 'nowrap',
              transform: `scale(${pop})`, transformOrigin: '0% 50%' }}>
              <div style={{ position: 'absolute', left: -10, top: 6, bottom: 4, width: `calc(${100 * h}% + 20px)`, borderRadius: 8, background: C.accent, opacity: 0.2 * (1 - 0.4 * dn) }} />
              <span style={{ position: 'relative' }}>{it.t}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Node: React.FC<{ q: P; label: string; t: number; lit: number; dashed?: boolean; show: number; zoom: number }> = ({ q, label, lit, dashed, show, zoom }) => (
  <>
    <svg style={{ position: 'absolute', left: q.x - NODE_R - 20, top: q.y - NODE_R - 20, overflow: 'visible', opacity: show }} width={2 * NODE_R + 40} height={2 * NODE_R + 40}>
      <circle cx={NODE_R + 20} cy={NODE_R + 20} r={NODE_R} fill="rgba(20,23,34,0.9)" stroke={lit > 0.5 ? C.accent : 'rgba(255,255,255,0.35)'} strokeWidth="8" strokeDasharray={dashed && lit < 0.5 ? '22 16' : undefined} />
      {lit > 0 ? <circle cx={NODE_R + 20} cy={NODE_R + 20} r={NODE_R + 18 + 30 * (1 - lit)} fill="none" stroke={C.accent} strokeWidth="5" opacity={0.6 * lit} /> : null}
    </svg>
    <div style={{ position: 'absolute', left: q.x - 450, width: 900, top: q.y + NODE_R + 30, textAlign: 'center', fontFamily: FONT.display, fontWeight: 800, fontStretch: '86%',
      fontSize: 66, color: lit > 0.5 ? C.accent : C.ink, opacity: show * (1 - 0.88 * zoom * (1 - lit)) }}>{label}</div>
  </>
);

/** the whole board, seen through the camera (pose from cam(t) unless given; poster = every stage done, nothing moving) */
export const Board: React.FC<{ t: number; pose?: Pose; poster?: boolean; badge?: boolean }> = ({ t, pose, poster = false, badge = true }) => {
  const p = pose ?? cam(t);
  const tr = poster ? { d: PATH_L, r: NODE_R, p: NODE_E } : travel(t);
  // the dim route draws on the intro's words; the lime trail is the traveller's
  const rev = poster ? 1 : easeInOutCubic(invLerp(at('r00', /^beginner/) - 0.1, end('r00', /^engineer/), t));
  const show = poster ? 1 : easeOutQuint(invLerp(T_BOARD - 0.1, T_BOARD + 0.4, t));
  const endLit = poster ? 1 : easeOutQuint(invLerp(T_J1 - 0.12, T_J1 + 0.25, t));
  const beginLit = poster ? 0 : easeOutCubic(invLerp(at('r00', /^beginner/), at('r00', /^beginner/) + 0.25, t)) * (1 - invLerp(MOVES[0].t0, MOVES[0].t0 + 0.3, t));
  const pts = PTS.map((q) => `${q.x},${q.y}`).join(' ');
  const badgeOn = badge && (poster || t >= T_IRIS[1]);
  const zoom = poster ? 0 : clamp(invLerp(0.45, 0.9, p.s));   // close up: only the live card (and a lit node) keeps full light
  return (
    <div style={{ position: 'absolute', left: 540 - p.cx * p.s, top: p.ay - p.cy * p.s, width: 0, height: 0, transform: `scale(${p.s})`, transformOrigin: '0 0' }}>
      <svg style={{ position: 'absolute', left: BB.x0 - 40, top: BB.y0 - 40, overflow: 'visible' }} width={BB.x1 - BB.x0 + 80} height={BB.y1 - BB.y0 + 80}
        viewBox={`${BB.x0 - 40} ${BB.y0 - 40} ${BB.x1 - BB.x0 + 80} ${BB.y1 - BB.y0 + 80}`}>
        <defs><mask id="rev" maskUnits="userSpaceOnUse" x={BB.x0 - 60} y={BB.y0 - 60} width={BB.x1 - BB.x0 + 120} height={BB.y1 - BB.y0 + 120}>
          <polyline points={pts} fill="none" stroke="#fff" strokeWidth="40" strokeDasharray={`${rev * PATH_L} ${PATH_L + 10}`} /></mask></defs>
        <polyline points={pts} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="10" strokeDasharray="26 20" strokeLinejoin="round" mask="url(#rev)" opacity={show} />
        <polyline points={pts} fill="none" stroke={C.accent} strokeWidth="34" strokeDasharray={`${tr.d} ${PATH_L + 10}`} strokeLinejoin="round" strokeLinecap="round" opacity="0.16" />
        <polyline points={pts} fill="none" stroke={C.accent} strokeWidth="12" strokeDasharray={`${tr.d} ${PATH_L + 10}`} strokeLinejoin="round" strokeLinecap="round" />
        {STAGES.map((s, k) => {   // arrowheads at each entry
          const e = entryPt(k), dir = s.entry === 'left' ? 1 : -1, lit = tr.d >= D_DOCK[k] - DOCK_IN - 1;
          return <polygon key={k} points={`${e.x - dir * 4},${e.y} ${e.x - dir * 34},${e.y - 18} ${e.x - dir * 34},${e.y + 18}`} fill={lit ? C.accent : 'rgba(255,255,255,0.45)'}
            opacity={rev >= ((D_DOCK[k] - DOCK_IN) / PATH_L) - 0.001 ? show : 0} />;
        })}
      </svg>
      <Node q={NODE_B} label="Beginner developer" t={t} lit={beginLit} show={show} zoom={zoom} />
      <Node q={NODE_E} label="Full-stack AI Engineer" t={t} lit={endLit} dashed show={show} zoom={zoom} />
      {STAGES.map((_, k) => <Card key={k} k={k} t={t} poster={poster} zoom={zoom} />)}
      {badgeOn ? <div style={{ position: 'absolute', left: tr.p.x - tr.r, top: tr.p.y - tr.r, width: 2 * tr.r, height: 2 * tr.r, borderRadius: 999, overflow: 'hidden',
        boxShadow: `0 0 0 ${Math.max(6, tr.r * 0.07)}px ${C.accent}, 0 12px 40px rgba(0,0,0,0.6)` }}>
        <Img src={staticFile('brand/avatar.jpg')} style={{ width: '100%', height: '100%', display: 'block' }} />
      </div> : null}
    </div>
  );
};

/** the board's title + the credit, held above the board while the camera is wide */
export const BoardTitle: React.FC<{ t: number; p: Pose; poster?: boolean }> = ({ t, p, poster }) => {
  const wide = clamp(invLerp(OV.s * 1.9, OV.s * 1.05, p.s)) * (1 - clamp(invLerp(OV.s * 0.97, SMALL.s * 1.05, p.s)));
  const top = toScreen({ x: 0, y: BB.y0 }, p).y;
  const tR = at('r00', /^roadmap/);
  const words = ['AI', 'Engineering', 'Learning', 'Roadmap'];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: top - 132, display: 'flex', justifyContent: 'center', gap: 18, opacity: wide,
        fontFamily: FONT.display, fontWeight: 900, fontStretch: '80%', fontSize: 62, lineHeight: 1, whiteSpace: 'nowrap' }}>
        {words.map((w, i) => {
          const e = poster ? 1 : easeOutQuint(invLerp(tR - 0.2 + i * 0.07, tR + 0.18 + i * 0.07, t));
          return <span key={w} style={{ display: 'inline-block', color: i < 2 ? C.accent : C.ink, opacity: clamp(e * 2), transform: `translateY(${(1 - e) * 26}px)` }}>{w}</span>;
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: top - 58, textAlign: 'center', fontFamily: FONT.ui, fontSize: 26, color: C.ink2,
        opacity: wide * (poster ? 1 : easeOutCubic(invLerp(tR, tR + 0.4, t))) }}>
        Roadmap by @_avichawla on X (15 Jun 2026) · redrawn by Tech पे Trek
      </div>
    </>
  );
};
