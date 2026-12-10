// 22-46 s. Layers: @undefinedKi's grid splits into its three rows on "teen" and each row takes its colour.
// Knowledge / Action / Reliability (one LayerScene): the row zooms onto its first cell and pans cell to cell on the
// spoken concept names; under each cell the concept's own documentation is the receipt, its sentence marked. The
// recap pulls back to the whole row. Demo: rows 1-2 are the demo, all three are the product (his line, quoted).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT, FPS } from '../themes/tokens';
import { SCENE, at } from '../audio/cue';
import type { SceneProps } from './index';
import { Credit, Finish, Grab, Ground, Slam, UK, UKWindow, clamp, easeInCubic, easeInOutCubic, easeOutCubic, easeOutQuint, invLerp, lerp, rowBox } from './kit';

type Box = [number, number, number, number];
interface Pose { x: number; y: number; w: number; box: Box }
const lerpPose = (a: Pose, b: Pose, e: number): Pose => ({ x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), w: lerp(a.w, b.w, e),
  box: a.box.map((v, i) => lerp(v, b.box[i], e)) as Box });
const ROWCOL = [C.k, C.a, C.r];
const ROWNAME = ['Knowledge', 'Action', 'Reliability'];

// full-grid pose (Nahi's end) and the stacked rows (Layers' end)
const GRID = { x: 110, y: 250, w: 860 };
const gridRow = (r: number): Pose => { const s = GRID.w / 1080, b = rowBox(r); return { x: GRID.x + b[0] * s, y: GRID.y + b[1] * s, w: b[2] * s, box: b }; };
const STACK_Y = [290, 640, 990];
const stackRow = (r: number): Pose => ({ x: 90, y: STACK_Y[r], w: 900, box: rowBox(r) });

// his video loops every 8 s (seamless): each scene starts its own window at its first frame, phased so his animation
// runs on without a jump across our cuts and never past the 16 s file
type Sync = { at: number; from: number };
export const ukSync = (t0: number): Sync => ({ at: t0, from: (((t0 - SCENE.layers.start) % 8) + 8) % 8 });

/** a row strip of his video with an optional coloured edge */
const Strip: React.FC<{ t: number; sync: Sync; p: Pose; edge?: string; edgeK?: number; opacity?: number }> = ({ t, sync, p, edge, edgeK = 0, opacity = 1 }) => (
  <UKWindow t={t} at={sync.at} from={sync.from} box={p.box} x={p.x} y={p.y} w={p.w} radius={22} glow={edge && edgeK > 0.01 ? edge : undefined}
    style={{ opacity, boxShadow: edge && edgeK > 0.01 ? `0 0 0 ${4 * edgeK}px ${edge}, 0 0 ${50 * edgeK}px ${edge}55, 0 24px 70px rgba(0,0,0,0.55)` : undefined }} />
);
/** the pill that names a row, pinned to its strip's top-left corner */
const Tag: React.FC<{ p: Pose; r: number; k: number }> = ({ p, r, k }) => k <= 0 ? null : (
  <div style={{ position: 'absolute', left: p.x + 22, top: p.y - 26, padding: '6px 20px', borderRadius: 99, background: ROWCOL[r], color: '#0A0B0F',
    fontFamily: FONT.display, fontWeight: 800, fontSize: 34, fontStretch: '86%', transform: `scale(${lerp(1.8, 1, k)})`, transformOrigin: '0 50%', opacity: clamp(k * 2) }}>
    {ROWNAME[r]}
  </div>
);

export const Layers: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const tTeen = at('l01', /^teen/), tLay = at('l01', /^layers/);
  const split = tTeen - 0.1;
  const gridFade = 1 - easeOutCubic(invLerp(split, split + 0.25, t));
  const sync = ukSync(t0);
  return (
    <AbsoluteFill>
      <Ground t={t} tint="#262B3A" />
      {gridFade > 0 ? <UKWindow t={t} at={sync.at} from={sync.from} box={[0, 0, 1080, 1350]} x={GRID.x} y={GRID.y} w={GRID.w} radius={30} style={{ opacity: gridFade }} /> : null}
      {t >= split ? [0, 1, 2].map((r) => {
        const e = easeInOutCubic(invLerp(split + r * 0.06, split + 0.55 + r * 0.06, t));
        const p = lerpPose(gridRow(r), stackRow(r), e);
        const k = easeOutQuint(invLerp(tLay - 0.05 + r * 0.13, tLay + 0.3 + r * 0.13, t));
        return <React.Fragment key={r}><Strip t={t} sync={sync} p={p} edge={ROWCOL[r]} edgeK={k} /><Tag p={p} r={r} k={k} /></React.Fragment>;
      }) : null}
      <Finish t={t} />
    </AbsoluteFill>
  );
};

// one layer: its row, its three concepts (name, doc capture, cue word), its recap
interface Item { name: string; grab: string; cue: number; fit?: number; dy?: number }
interface LayerDef { row: number; word: string; wordAt: number; items: Item[]; recapAt: number; lights?: number[]; from: 'up' | 'right' | 'down' | 'left'; hosts: string }
const defs = (): Record<string, LayerDef> => ({
  knowledge: { row: 0, word: 'KNOWLEDGE', wordAt: at('l02', /^KNOWLEDGE/), from: 'right', recapAt: at('l02', /^jisse/),
    hosts: 'anthropic.com · platform.openai.com · arxiv.org',
    items: [{ name: 'Context engineering', grab: 'context', cue: at('l02', /^Context/), fit: 0.92 },
      { name: 'Embeddings', grab: 'embeddings', cue: at('l02', /^Embeddings/) },
      { name: 'RAG', grab: 'rag', cue: at('l02', /^RAG/), fit: 0.95 }] },
  action: { row: 1, word: 'ACTION', wordAt: at('l03', /^ACTION/), from: 'up', recapAt: at('l03', /^jisse/),
    hosts: 'platform.claude.com · modelcontextprotocol.io · anthropic.com',
    items: [{ name: 'Tool calling', grab: 'tools', cue: at('l03', /^Tool/) },
      { name: 'MCP', grab: 'mcp', cue: at('l03', /^MCP/) },
      { name: 'AI Agents', grab: 'agents', cue: at('l03', /^AI$/, 0), fit: 0.92 }] },
  reliability: { row: 2, word: 'RELIABILITY', wordAt: at('l04', /^RELIABILITY/), from: 'left', recapAt: at('l04', /^taaki/),
    hosts: 'openai.github.io · github.com/openai/evals · opentelemetry.io',
    lights: [at('l04', /^secure/), at('l04', /^errors/), at('l04', /^production/)],
    items: [{ name: 'Guardrails', grab: 'guardrails', cue: at('l04', /^Guardrails/) },
      { name: 'Evals', grab: 'evals', cue: at('l04', /^Evals/) },
      { name: 'Observability', grab: 'observability', cue: at('l04', /^Observability/) }] },
});

const S_HERO = 640 / 318, CELL_TOP = 372;
const heroBox = (r: number): Box => [30, UK.rows[r][0] - 10, 1020, UK.rows[r][1] - UK.rows[r][0] + 20];
const heroPose = (r: number, k: number): Pose => ({ x: 220 - (UK.cols[k][0] - 30) * S_HERO, y: CELL_TOP - 10 * S_HERO, w: 1020 * S_HERO, box: heroBox(r) });
const ROW_POSE = (r: number): Pose => ({ x: 40, y: 560, w: 1000, box: rowBox(r) });
const RECAP_POSE = (r: number): Pose => ({ x: 40, y: 470, w: 1000, box: rowBox(r) });
/** screen rect of cell (r, c) inside a strip pose */
const cellRect = (p: Pose, r: number, c: number) => {
  const s = p.w / p.box[2];
  return { x: p.x + (UK.cols[c][0] - p.box[0]) * s, y: p.y + (UK.rows[r][0] - p.box[1]) * s, w: (UK.cols[c][1] - UK.cols[c][0]) * s, h: (UK.rows[r][1] - UK.rows[r][0]) * s };
};

export const LayerScene: React.FC<SceneProps> = ({ f, t0, id, n }) => {
  const t = t0 + f / FPS, t1 = t0 + n / FPS;
  const L = defs()[id], r = L.row, col = ROWCOL[r];
  const sync = ukSync(t0);
  const cues = L.items.map((it) => it.cue);
  // the strip's pose: a chain of moves, each 0 before its window and 1 after
  let p = stackRow(r);
  p = lerpPose(p, ROW_POSE(r), easeInOutCubic(invLerp(t0, t0 + 0.32, t)));
  p = lerpPose(p, heroPose(r, 0), easeInOutCubic(invLerp(cues[0] - 0.32, cues[0] + 0.04, t)));
  for (let k = 1; k < 3; k++) p = lerpPose(p, heroPose(r, k), easeInOutCubic(invLerp(cues[k] - 0.16, cues[k] + 0.12, t)));   // pans land on the spoken name
  const recapGo = L.recapAt + 0.28;
  const rc = easeInOutCubic(invLerp(recapGo, recapGo + 0.55, t));
  p = lerpPose(p, RECAP_POSE(r), rc);
  const zoomed = easeInOutCubic(invLerp(cues[0] - 0.32, cues[0] + 0.04, t)) * (1 - rc);
  const active = t < cues[1] - 0.12 ? 0 : t < cues[2] - 0.12 ? 1 : 2;
  const out = easeInCubic(invLerp(t1 - 0.22, t1, t));
  return (
    <AbsoluteFill>
      <Ground t={t} tint={id === 'action' ? '#2E2620' : id === 'reliability' ? '#1D2B24' : '#25233A'} />
      {/* the other two rows leave at the start (accelerating) */}
      {[0, 1, 2].filter((q) => q !== r).map((q) => {
        const u = easeInCubic(invLerp(t0, t0 + 0.32, t));
        if (u >= 1) return null;
        const sp = stackRow(q);
        return <Strip key={q} t={t} sync={sync} p={{ ...sp, y: sp.y + (q < r ? -1 : 1) * 900 * u }} opacity={1 - u} />;
      })}
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - out, transform: `translateY(${-50 * out}px)` }}>
        <Strip t={t} sync={sync} p={p} edge={col} edgeK={1} />
        {/* dim the cells not being spoken about */}
        {[0, 1, 2].map((c) => {
          const lit = L.lights ? easeOutQuint(invLerp(L.lights[c] - 0.04, L.lights[c] + 0.3, t)) : 0;
          const cr = cellRect(p, r, c);
          const dimK = c === active ? 0 : zoomed;
          return <React.Fragment key={c}>
            {dimK > 0 ? <div style={{ position: 'absolute', left: cr.x, top: cr.y, width: cr.w, height: cr.h, background: 'rgba(10,11,15,0.62)', opacity: dimK, borderRadius: 14 }} /> : null}
            {(lit > 0 || (!L.lights && rc > 0)) ? <div style={{ position: 'absolute', left: cr.x - 6, top: cr.y - 6, width: cr.w + 12, height: cr.h + 12, borderRadius: 18,
              border: `5px solid ${col}`, boxShadow: `0 0 40px ${col}88`, opacity: L.lights ? lit : easeOutCubic(invLerp(recapGo + 0.3 + c * 0.12, recapGo + 0.6 + c * 0.12, t)) }} /> : null}
          </React.Fragment>;
        })}
        {/* the layer word, then each concept name above its cell */}
        <Slam t={t} at={L.wordAt - 0.03} text={L.word} size={L.word.length > 9 ? 136 : 160} y={330} color={col} from={3.0} outAt={cues[0] - 0.3} glow stretch={74} />
        {L.items.map((it, k) => (
          <Slam key={k} t={t} at={it.cue - 0.04} text={it.name} size={it.name.length > 14 ? 78 : 92} y={250} color={C.ink} from={2.2} dur={0.28}
            outAt={k < 2 ? cues[k + 1] - 0.16 : recapGo} stretch={80} weight={800} />
        ))}
        {L.items.map((it, k) => (
          <Grab key={it.grab} id={it.grab} t={t} x={40} y={1036} w={1000} h={262} inAt={it.cue - 0.02} zoomAt={it.cue - 0.02} zoomDur={0.45} markAt={it.cue + 0.3}
            fit={it.fit ?? 0.96} color={col} from={k === 0 ? L.from : 'none'} outAt={k < 2 ? cues[k + 1] - 0.06 : recapGo + 0.1} maxScale={1.6} />
        ))}
        {/* recap: the whole row, its name, the three sources */}
        <Slam t={t} at={recapGo + 0.2} text={ROWNAME[r]} size={120} y={900} color={col} from={1.8} glow stretch={78} weight={800} />
        <Credit t={t} at={recapGo + 0.45} y={1050} text={L.hosts} />
      </div>
      <Finish t={t} />
    </AbsoluteFill>
  );
};

export const Demo: React.FC<SceneProps> = ({ f, t0 }) => {
  const t = t0 + f / FPS;
  const tDemo = at('l05', /^demo/), tProd = at('l05', /^product/);
  const sync = ukSync(t0);
  const D = (q: number): Pose => ({ x: 100, y: [300, 600, 900][q], w: 760, box: rowBox(q) });
  const hDemo = D(1).y + 372 * (760 / 1020) - D(0).y, hProd = D(2).y + 372 * (760 / 1020) - D(0).y;
  const bd = easeOutQuint(invLerp(tDemo - 0.04, tDemo + 0.4, t)), bp = easeOutQuint(invLerp(tProd - 0.04, tProd + 0.45, t));
  const third = 1 - 0.6 * bd * (1 - bp);
  return (
    <AbsoluteFill>
      <Ground t={t} tint="#1F2433" />
      {[0, 1, 2].map((q) => {
        const e = easeOutQuint(invLerp(t0 + (q === 2 ? 0 : 0.05 + q * 0.07), t0 + 0.5 + q * 0.07, t));
        const from: Pose = q === 2 ? RECAP_POSE(2) : { ...D(q), y: D(q).y - 700 + q * 120 };
        const p = lerpPose(from, D(q), e);
        return <Strip key={q} t={t} sync={sync} p={p} edge={ROWCOL[q]} edgeK={q === 2 ? bp : 1} opacity={q === 2 ? third : 1} />;
      })}
      {/* brackets: DEMO spans the first two rows, PRODUCT spans all three */}
      {[{ k: bd, h: hDemo, x: 884, label: 'DEMO', c: C.ink2 }, { k: bp, h: hProd, x: 954, label: 'PRODUCT', c: C.accent }].map((b) => b.k <= 0 ? null : (
        <React.Fragment key={b.label}>
          <div style={{ position: 'absolute', left: b.x, top: 300, width: 18, height: b.h * b.k, borderRight: `5px solid ${b.c}`, borderTop: `5px solid ${b.c}`,
            borderBottom: b.k > 0.98 ? `5px solid ${b.c}` : undefined, borderRadius: '0 10px 10px 0' }} />
          <div style={{ position: 'absolute', left: b.x + 22, top: 300 + b.h / 2 - 160, height: 320, writingMode: 'vertical-rl', textAlign: 'center',
            fontFamily: FONT.display, fontWeight: 900, fontSize: 44, letterSpacing: 2, color: b.c, opacity: clamp(b.k * 2) }}>{b.label}</div>
        </React.Fragment>
      ))}
      <div style={{ position: 'absolute', left: 100, width: 880, top: 1206, fontFamily: FONT.ui, fontStyle: 'italic', fontWeight: 500, fontSize: 36, lineHeight: 1.3,
        color: C.ink, opacity: easeOutCubic(invLerp(at('l05', 0) + 0.1, at('l05', 0) + 0.45, t)) }}>
        “Demos stop at the first two layers. Production lives in the third.”
        <div style={{ fontStyle: 'normal', fontSize: 26, color: C.ink2, marginTop: 8 }}>@undefinedKi on X</div>
      </div>
      <Finish t={t} />
    </AbsoluteFill>
  );
};
