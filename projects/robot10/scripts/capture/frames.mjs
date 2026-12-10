// Seek-capture the studio (web/, served by Vite on :54300): every frame is window.seek(t) then a JPEG screenshot (the CSS3D
// Tweakpane panel is DOM, so it is a page screenshot, not a canvas read). Resumable: frames already on disk are skipped.
//   node scripts/capture/frames.mjs --stills 1,5.2,9 --out out/wip            (stills, PNG)
//   node scripts/capture/frames.mjs --out out/frames_preview --from 0 --to 48.6 [--w 540 --h 960 --fps 60] [--gpu]
import {mkdirSync, existsSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT} from './browser.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const W = +arg('w', 540), H = +arg('h', 960), FPS = +arg('fps', 60), JQ = +arg('q', 93);
const out = path.resolve(ROOT, arg('out', 'out/wip'));
mkdirSync(out, {recursive: true});
const gpu = process.argv.includes('--gpu');
const b = await launch(gpu ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : []);
const p = await b.newPage();
p.on('console', (m) => { if (m.type() === 'error') console.log('[page]', m.text()); });
p.on('pageerror', (e) => console.log('[pageerror]', e.message));
await p.setViewport({width: W, height: H, deviceScaleFactor: 1});
// --query "nocap=1": extra URL params (nocap=1 hides the burned-in captions, for the clean cover still)
const XQ = arg('query', ''); await p.goto(`http://127.0.0.1:54300/?w=${W}&h=${H}${XQ ? '&' + XQ : ''}`, {waitUntil: 'load', timeout: 180000});
await p.waitForFunction('window.studioReady || window.studioError', {timeout: 300000, polling: 200});
const err = await p.evaluate('window.studioError');
if (err) { console.error(err); await b.close(); process.exit(1); }
const gl = await p.evaluate(() => { const c = (document.querySelector('canvas[data-engine]') || document.querySelector('canvas')).getContext('webgl2'); const d = c.getExtension('WEBGL_debug_renderer_info'); return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?'; });
console.log('renderer:', gl);
const evOut = arg('events');
if (evOut) { const {writeFileSync} = await import('node:fs'); writeFileSync(path.resolve(ROOT, evOut), JSON.stringify(await p.evaluate('window.EVENTS'), null, 1)); console.log('events ->', evOut); await b.close(); process.exit(0); }
const stills = arg('stills');
if (stills) {
  for (const t of stills.split(',').map(Number)) {
    await p.evaluate((tt) => window.seek(tt), t);
    const f = path.join(out, `t${t.toFixed(2).padStart(6, '0')}.png`);
    await p.screenshot({path: f, clip: {x: 0, y: 0, width: W, height: H}});
    console.log('wrote', f);
  }
} else {
  const from = +arg('from', 0), to = +arg('to', 48.6);
  const f0 = Math.round(from * FPS), f1 = Math.round(to * FPS);
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    const file = path.join(out, `${String(f).padStart(5, '0')}.jpg`);
    if (existsSync(file)) continue;
    await p.evaluate((tt) => window.seek(tt), f / FPS);
    await p.screenshot({path: file, type: 'jpeg', quality: JQ, clip: {x: 0, y: 0, width: W, height: H}, optimizeForSpeed: true});
    if (f % 60 === 0) console.log(`frame ${f} / ${f1}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
}
await b.close();
