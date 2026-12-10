// ozz-animation's own WebAssembly samples, recorded live: the sample canvas only (scrolled into view, cropped to its box).
//   node scripts/capture/ozz_canvas.mjs
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT, sleep} from './browser.mjs';
const OUT = path.join(ROOT, 'assets', 'originals', 'ozz-live'); mkdirSync(OUT, {recursive: true});
const b = await launch(['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']);
for (const s of ['skinning', 'blend', 'foot_ik', 'millipede', 'two_bone_ik', 'multithread']) {
  const p = await b.newPage();
  try {
    await p.setViewport({width: 1280, height: 1000, deviceScaleFactor: 1});
    await p.goto(`https://guillaumeblanc.github.io/ozz-animation/samples/${s}/`, {waitUntil: 'networkidle2', timeout: 90000});
    await sleep(6000);
    const box = await p.evaluate(() => { const c = document.querySelector('#sample_canvas'); c.scrollIntoView({block: 'center'}); const r = c.getBoundingClientRect(); return {x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height)}; });
    await sleep(1500);
    const el = await p.$('#sample_canvas'); await el.screenshot({path: path.join(OUT, `${s}_canvas.png`)});
    const rec = await p.screencast({path: path.join(OUT, `${s}_canvas.webm`), crop: box}); await sleep(6500); await rec.stop();
    console.log('ok', s, JSON.stringify(box));
  } catch (e) { console.log('FAIL', s, e.message.slice(0, 120)); }
  await p.close();
}
await b.close();
