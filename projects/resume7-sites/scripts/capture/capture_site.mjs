// Frame-exact capture of one landing page's tour (virtual time, real scroll + real mouse, 60 fps).
//   node scripts/capture/capture_site.mjs --site ledger --stills 0,1.5,4 [--out out/wip/ledger]     # check stills (PNG)
//   node scripts/capture/capture_site.mjs --site ledger [--from 0 --to 8]                            # all frames → out/sites/<id>/frames, then mp4
// Options: --w 1440 --h 900 --dpr 1.5 --fps 60 --port 54370 --gpu --keep (keep the jpg frames) --q 90
import {launch, ROOT, sleep} from './browser.mjs';
import {mkdirSync, readFileSync, writeFileSync, existsSync, rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; }, has = (k) => A.includes('--' + k);
const site = arg('site'); if (!site) { console.error('--site <id> required'); process.exit(2); }
const name = arg('name', site.replace(/[&=]/g, '_'));   // file-safe id for outputs
const W = +arg('w', 1440), H = +arg('h', 900), DPR = +arg('dpr', 1.5), FPS = +arg('fps', 60), PORT = arg('port', '54370');
const stills = arg('stills') ? arg('stills').split(',').map(Number).sort((a, b) => a - b) : null;
const out = path.resolve(ROOT, arg('out', stills ? `out/wip/${name}` : `out/sites/${name}/frames`));
mkdirSync(out, {recursive: true});
const shim = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'vtime.js'), 'utf8');

const b = await launch(has('gpu') ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : []);
const page = await b.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
page.on('pageerror', (e) => errors.push('pageerror: ' + String(e).slice(0, 300)));
await page.setViewport({width: W, height: H, deviceScaleFactor: DPR});
await page.evaluateOnNewDocument(shim);
await page.goto(`http://127.0.0.1:${PORT}/?site=${site}&capture=1`, {waitUntil: 'domcontentloaded', timeout: 90000});
// wait for the site's markReady(), pre-rolling virtual time; the tour's t=0 is the 'tour:start' event fired at frame 0
const t0 = Date.now();
for (;;) {
  const ok = await page.evaluate(() => { window.__vt.advance(1000 / 60); return !!(window.__READY && window.__TOUR); });   // pre-roll: React/Suspense timers need time to pass
  if (ok) break;
  if (Date.now() - t0 > 90000) { console.error('timeout: site never called markReady() / registerTour()'); console.error(errors.join('\n')); await b.close(); process.exit(1); }
  await sleep(50);
}
await page.evaluate(() => document.fonts.ready);
const tour = await page.evaluate(() => window.__TOUR);
// resolve selector targets to scrollY once, at the start
const keys = await page.evaluate((keys) => keys.map((k) => {
  if (typeof k.y !== 'string') return k; const el = document.querySelector(k.y);
  return {...k, y: el ? Math.max(0, el.getBoundingClientRect().top + scrollY - (k.dy || 0)) : 0};
}), tour.keys);
const ease = {linear: (u) => u, in: (u) => u * u * u, out: (u) => 1 - (1 - u) ** 3, inOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2)};
function at(t) {   // scroll + mouse at time t, each channel interpolated between the keys that set it
  const val = (ch) => {
    const ks = keys.filter((k) => k[ch] !== undefined); if (!ks.length) return undefined;
    if (t <= ks[0].t) return ks[0][ch]; const j = ks.findIndex((k) => k.t >= t); if (j < 0) return ks[ks.length - 1][ch];
    const a = ks[j - 1], c = ks[j], u = (t - a.t) / Math.max(1e-6, c.t - a.t); return a[ch] + (c[ch] - a[ch]) * (ease[c.ease || 'inOut'] || ease.inOut)(u);
  };
  return {y: val('y') ?? 0, mx: val('mx') ?? 0.5, my: val('my') ?? 0.5};
}
const dur = +arg('to', stills ? Math.max(...stills) + 1e-6 : tour.duration), from = +arg('from', 0);
const N = Math.round(dur * FPS), clicks = keys.filter((k) => k.click).map((k) => Math.round(k.t * FPS));
const log = [];
let si = 0;
const started = Date.now();
for (let i = 0; i <= N; i++) {
  const t = i / FPS, p = at(t);
  await page.evaluate((y) => window.scrollTo(0, y), p.y);
  await page.mouse.move(p.mx * W, p.my * H);
  if (clicks.includes(i)) { await page.mouse.down(); await page.mouse.up(); }
  if (i === 0) await page.evaluate(() => { window.__TOUR_STARTED = true; window.dispatchEvent(new Event('tour:start')); });
  await page.evaluate((dt) => window.__vt.advance(dt), i === 0 ? 0 : 1000 / FPS);
  log.push({t: +t.toFixed(4), y: Math.round(p.y), x: +(p.mx).toFixed(4), yv: +(p.my).toFixed(4), click: clicks.includes(i) || undefined});
  if (stills) {
    while (si < stills.length && Math.abs(stills[si] - t) < 0.5 / FPS) { await page.screenshot({path: path.join(out, `t${stills[si].toFixed(2).padStart(6, '0')}.png`)}); console.log('wrote', `t${stills[si].toFixed(2)}`); si++; }
  } else if (t >= from - 1e-9) {
    const f = path.join(out, String(i).padStart(5, '0') + '.jpg');
    if (!existsSync(f)) await page.screenshot({path: f, type: 'jpeg', quality: +arg('q', 90)});
    if (i % 60 === 0) console.log(`frame ${i} / ${N}  ${((Date.now() - started) / 1000).toFixed(0)} s`);
  }
}
writeFileSync(path.join(path.dirname(out), `${stills ? 'stills' : 'tour'}_log.json`), JSON.stringify({site, W, H, DPR, FPS, tour, keys, frames: log}));
if (errors.length) console.log('console errors:\n  ' + [...new Set(errors)].slice(0, 12).join('\n  '));
await b.close();
if (!stills) {   // encode the clip the reel uses
  const mp4 = path.resolve(ROOT, `out/sites/${name}.mp4`);
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(out, '%05d.jpg'), '-c:v', 'libx264', '-crf', '14', '-preset', 'slow',
    '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-g', '30', '-bf', '0', '-movflags', '+faststart', mp4]);
  console.log('wrote', mp4);
  if (!has('keep')) rmSync(out, {recursive: true, force: true});
}
