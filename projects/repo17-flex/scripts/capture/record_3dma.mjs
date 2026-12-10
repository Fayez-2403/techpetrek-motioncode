// 3d-model-anything (wesbos): record Wes Bos's own room viewer (localhost:5188, the example office scan the repo ships for
// display): the wireframe source first, then the finished model, the camera dragged in a slow orbit.
import path from 'node:path';
import {mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {launch, sleep, ROOT} from './browser.mjs';

const out = path.join(ROOT, 'assets', 'tools', '3dma');
mkdirSync(out, {recursive: true});
const b = await launch();
const p = await b.newPage();
await p.setViewport({width: 1080, height: 1080, deviceScaleFactor: 1});
await p.goto('http://127.0.0.1:5188/?room=office-v4&view=orbit', {waitUntil: 'networkidle2', timeout: 120000});
await sleep(9000);
await p.screenshot({path: path.join(out, 'model_still.png')});
const click = async (src) => {
  const btn = await p.$(`[data-source=${src}]`);
  if (btn) { await btn.click(); await sleep(1500); return true; }
  return false;
};
const hasWire = await click('wireframe');
await p.screenshot({path: path.join(out, 'wire_still.png')});
const webm = path.join(out, 'orbit.webm');
const rec = await p.screencast({path: webm});
const drag = async (dx, steps) => {
  await p.mouse.move(540, 600); await p.mouse.down();
  for (let i = 1; i <= steps; i++) { await p.mouse.move(540 + dx * i / steps, 600); await sleep(30); }
  await p.mouse.up();
};
await drag(160, 40);
await sleep(300);
if (hasWire) await click('model');
await drag(160, 40);
await sleep(800);
await rec.stop();
await b.close();
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', webm, '-vf', 'fps=30,scale=720:720', path.join(out, 'orbit_%04d.png')]);
console.log('3dma frames written; wireframe button found:', hasWire);
