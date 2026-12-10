// Export the REAL Jolt impacts (from the simulation the scene runs at load) for the score: every frame where a body's
// vertical velocity snaps from falling to stopped/bouncing. Writes audio/jolt_hits.json [{t, mag, type, x}] (t in reel time).
//   node scripts/capture/export_hits.mjs        (Vite on :54270)
import {writeFileSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT} from './browser.mjs';

const TL = JSON.parse(readFileSync(path.join(ROOT, 'web/public/timeline.json'), 'utf8'));
const b = await launch(['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']); const p = await b.newPage();
await p.setViewport({width: 540, height: 960}); await p.goto('http://127.0.0.1:54270/?w=540&h=960', {waitUntil: 'load', timeout: 180000});
await p.waitForFunction('window.studioReady || window.studioError', {timeout: 300000, polling: 200});
const hits = await p.evaluate((J) => {
  const {sim, bodies} = window.__dbg, out = [], n = sim.n;
  for (let i = 0; i < n; i++) {
    let last = -99;
    for (let f = 2; f <= sim.steps; f++) {
      const y = (k) => sim.frames[(k * n + i) * 7 + 1], v0 = (y(f - 1) - y(f - 2)) * 60, v1 = (y(f) - y(f - 1)) * 60, dv = v1 - v0;
      if (v0 < -1.5 && dv > 1.8 && f - last > 6) { out.push({t: +(J + f / 60).toFixed(4), mag: +dv.toFixed(2), type: bodies[i].type, x: +sim.frames[(f * n + i) * 7].toFixed(2)}); last = f; }
    }
  }
  return out.sort((a, b) => a.t - b.t);
}, TL.beats.jolt);
writeFileSync(path.join(ROOT, 'audio/jolt_hits.json'), JSON.stringify(hits, null, 0));
console.log(hits.length, 'impacts', hits[0]?.t, '→', hits.at(-1)?.t, ' max dv', Math.max(...hits.map((h) => h.mag)).toFixed(1));
await b.close();
