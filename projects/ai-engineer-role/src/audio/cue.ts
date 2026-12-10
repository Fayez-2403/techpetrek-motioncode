// Word cues from the REAL voice: every caption word with its measured start/end on the film timeline (tighten.py takes
// them from the take's character timestamps). Scenes time their actions to words, never to guessed seconds.
import { TIMINGS } from '../config/version';

interface Wd { line: string; w: string; t0: number; t1: number; i: number }
interface Cap { line: string; words: { w: string; t0: number; t1: number }[] }
interface Sc { id: string; start: number; end: number }
const R = (TIMINGS as unknown as { variants: { reel: { captions: Cap[]; scenes: Sc[]; vo: { id: string; start: number; end: number }[] } } }).variants.reel;

export const WORDS: Wd[] = [];
const n: Record<string, number> = {};
for (const c of R.captions) for (const w of c.words) { const i = n[c.line] ?? 0; n[c.line] = i + 1; WORDS.push({ line: c.line, w: w.w, t0: w.t0, t1: w.t1, i }); }

const pick = (line: string, q: RegExp | number, nth = 0): Wd => {
  const ws = WORDS.filter((w) => w.line === line);
  const hit = typeof q === 'number' ? ws[q] : ws.filter((w) => q.test(w.w))[nth];
  if (!hit) throw new Error(`cue: no word ${q} in ${line}`);
  return hit;
};
/** start time (s) of a word in a VO line: by index or by regex (nth match) */
export const at = (line: string, q: RegExp | number, nth = 0) => pick(line, q, nth).t0;
/** end time (s) of that word */
export const end = (line: string, q: RegExp | number, nth = 0) => pick(line, q, nth).t1;
export const LINE = Object.fromEntries(R.vo.map((v) => [v.id, v])) as Record<string, { start: number; end: number }>;
export const SCENE = Object.fromEntries(R.scenes.map((s) => [s.id, s])) as Record<string, Sc>;
