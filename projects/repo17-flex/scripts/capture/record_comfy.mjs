// ComfyUI's real UI (installed in tools/ComfyUI, running on :8188 with --cpu): the default text-to-image node graph, then a
// closer view of the sampler. Writes assets/tools/comfy/graph.png + graph2.png.
//   node scripts/capture/record_comfy.mjs
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT, sleep} from './browser.mjs';

const OUT = path.join(ROOT, 'assets', 'tools', 'comfy');
mkdirSync(OUT, {recursive: true});
const b = await launch();
const p = await b.newPage();
await p.setViewport({width: 1600, height: 1000, deviceScaleFactor: 1});
await p.goto('http://127.0.0.1:8188/', {waitUntil: 'networkidle2', timeout: 120000});
await sleep(8000);
for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await sleep(400); }
const info = await p.evaluate(() => {
  const a = window.app || window.comfyAPI?.app?.app;
  if (!a?.graph) return {ok: false};
  const nodes = a.graph._nodes.map((n) => ({id: n.id, type: n.type, pos: n.pos, size: n.size}));
  return {ok: true, nodes};
});
console.log(JSON.stringify(info).slice(0, 900));
await p.screenshot({path: path.join(OUT, 'graph_raw.png')});
await p.evaluate(() => {                                    // fit the whole graph, a little zoomed in
  const a = window.app || window.comfyAPI?.app?.app;
  const c = a.canvas;
  const ns = a.graph._nodes;
  const x0 = Math.min(...ns.map((n) => n.pos[0])), y0 = Math.min(...ns.map((n) => n.pos[1]));
  const x1 = Math.max(...ns.map((n) => n.pos[0] + n.size[0])), y1 = Math.max(...ns.map((n) => n.pos[1] + n.size[1]));
  const W = c.canvas.width, H = c.canvas.height, s = Math.min(W / (x1 - x0 + 120), H / (y1 - y0 + 160));
  c.ds.scale = s; c.ds.offset = [-(x0 - 60) + (W / s - (x1 - x0 + 120)) / 2, -(y0 - 100) + (H / s - (y1 - y0 + 160)) / 2];
  c.setDirty(true, true); c.draw(true, true);
});
await sleep(1200);
await p.screenshot({path: path.join(OUT, 'graph.png')});
await p.evaluate(() => {                                    // the KSampler, close
  const a = window.app || window.comfyAPI?.app?.app;
  const c = a.canvas;
  const k = a.graph._nodes.find((n) => /KSampler/.test(n.type)) || a.graph._nodes[0];
  const W = c.canvas.width, H = c.canvas.height, s = 1.35;
  c.ds.scale = s; c.ds.offset = [-(k.pos[0] + k.size[0] / 2) + W / s / 2, -(k.pos[1] + k.size[1] / 2) + H / s / 2];
  c.setDirty(true, true); c.draw(true, true);
});
await sleep(1200);
await p.screenshot({path: path.join(OUT, 'graph2.png')});
await b.close();
console.log('wrote', OUT);
