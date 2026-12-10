// Seek-capture the page (web/, served by web/serve.py on :54350): every frame is window.seek(t), then a JPEG screenshot
// (the text is DOM over the WebGL canvas, so it is a page screenshot). Resumable: frames already on disk are skipped.
//   python -X utf8 -I web/serve.py 54350            (in another shell)
//   node scripts/capture/frames.mjs --stills 0.5,3.3,6 --out out/wip/r1 [--w 540 --h 960] [--query cover=1]
//   node scripts/capture/frames.mjs --out out/frames_540 --from 0 --to 25.4 --w 540 --h 960 --fps 60 [--gpu]
import {mkdirSync, existsSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT} from './browser.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const W = +arg('w', 540), H = +arg('h', 960), FPS = +arg('fps', 60), JQ = +arg('q', 94);
const out = path.resolve(ROOT, arg('out', 'out/wip'));
mkdirSync(out, {recursive: true});
const gpu = process.argv.includes('--gpu');
const b = await launch(gpu ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : []);
const p = await b.newPage();
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') console.log('[page]', m.text()); });
p.on('pageerror', (e) => console.log('[pageerror]', e.message));
await p.setViewport({width: W, height: H, deviceScaleFactor: 1});
await p.goto(`http://127.0.0.1:54350/?w=${W}&h=${H}&${arg('query', '')}`, {waitUntil: 'load', timeout: 300000});
await p.waitForFunction('window.studioReady || window.studioError', {timeout: 600000, polling: 250});
const err = await p.evaluate('window.studioError');
if (err) { console.error(err); await b.close(); process.exit(1); }
console.log('renderer:', await p.evaluate('window.GL_RENDERER'));
const stills = arg('stills');
if (stills) {
  for (const t of stills.split(',').map(Number)) {
    const t0 = Date.now();
    await p.evaluate((tt) => window.seek(tt), t);
    const f = path.join(out, `t${t.toFixed(2).padStart(5, '0')}.png`);
    await p.screenshot({path: f, clip: {x: 0, y: 0, width: W, height: H}});
    console.log('wrote', path.relative(ROOT, f), `${Date.now() - t0} ms`);
  }
} else {
  const from = +arg('from', 0), to = +arg('to', 25.4);
  const f0 = Math.round(from * FPS), f1 = Math.round(to * FPS);
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    const file = path.join(out, `${String(f).padStart(5, '0')}.jpg`);
    if (existsSync(file)) continue;
    await p.evaluate((tt) => window.seek(tt), f / FPS);
    await p.screenshot({path: file, type: 'jpeg', quality: JQ, clip: {x: 0, y: 0, width: W, height: H}, optimizeForSpeed: true});
    if (f % 60 === 0) console.log(`frame ${f} / ${f1}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  writeFileSync(path.join(out, 'DONE.txt'), `${f0}-${f1} ${W}x${H} ${FPS}fps\n`);
}
await b.close();
