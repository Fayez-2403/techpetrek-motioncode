// Record the REAL files Ergo wrote (from the launch page's "Run the file Ergo wrote" carousel, served from
// assets/originals/demos on :54301) at 1080x1080 (900 CSS px, DPR 1.2).
//  - chess: three real opening moves clicked by square name; one still per real board state (selected, moved, reply)
//  - blackhole / fourier: a virtual clock replaces performance.now / Date.now / requestAnimationFrame, so every frame is
//    stepped exactly at 30 fps however slow the GPU is (the files' own code runs unchanged)
//  - inbox / ap: full-page stills for panning
//   node scripts/capture/rec_demos.mjs [--only chess,blackhole,fourier,static]
import {mkdirSync, writeFileSync, rmSync} from 'node:fs'; import path from 'node:path'; import {launch, ROOT, sleep} from './browser.mjs';
const REC = path.join(ROOT, 'assets/originals/rec'); mkdirSync(REC, {recursive: true});
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
const want = (k) => !only || only.includes(k);
const VCLOCK = `(() => { let now = 0; const q = []; const d0 = 1764547200000;
  performance.now = () => now; Date.now = () => d0 + now;
  window.requestAnimationFrame = (cb) => { q.push(cb); return q.length; }; window.cancelAnimationFrame = () => {};
  window.__step = (ms) => { now += ms; const cbs = q.splice(0); for (const cb of cbs) { try { cb(now); } catch (e) { console.error(e); } } return cbs.length; }; })();`;
const b = await launch(['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']);
async function open(f, clock) {
  const p = await b.newPage(); await p.setViewport({width: 900, height: 900, deviceScaleFactor: 1.2});
  p.on('pageerror', (e) => console.log(f, 'pageerror', e.message)); if (clock) await p.evaluateOnNewDocument(VCLOCK);
  await p.goto(`http://127.0.0.1:54301/${f}.html`, {waitUntil: 'load'}); await sleep(1200); return p;
}
const dir = (k) => { const d = path.join(REC, k); rmSync(d, {recursive: true, force: true}); mkdirSync(d, {recursive: true}); return d; };
const shot = (p, d, i) => p.screenshot({path: path.join(d, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92});

if (want('chess')) {
  const p = await open('00_chess', false), d = dir('chess'), log = []; let i = 0;
  const sq = (n) => p.$(`[aria-label^="${n},"]`);
  await shot(p, d, i++); log.push('start');
  for (const [a, z] of [['e2', 'e4'], ['g1', 'f3'], ['f1', 'c4']]) {
    await (await sq(a)).click(); await sleep(400); await shot(p, d, i++); log.push(`select ${a}`);
    await (await sq(z)).click(); await sleep(350); await shot(p, d, i++); log.push(`move ${a}-${z}`);
    const before = await p.$eval('#board', (e) => e.innerText + e.innerHTML.length);
    for (let w = 0; w < 40; w++) { await sleep(250); const now = await p.$eval('#board', (e) => e.innerText + e.innerHTML.length); if (now !== before && w > 2) break; }
    await sleep(500); await shot(p, d, i++); log.push('computer reply');
  }
  writeFileSync(path.join(d, 'states.json'), JSON.stringify(log)); console.log('chess', i, 'states'); await p.close();
}
if (want('blackhole')) {
  const p = await open('01_blackhole', true), d = dir('blackhole');
  for (let k = 0; k < 20; k++) await p.evaluate(() => window.__step(33.333));               // settle
  const setD = (v) => p.evaluate((x) => { const e = document.getElementById('distance'); e.value = x; e.dispatchEvent(new Event('input', {bubbles: true})); e.dispatchEvent(new Event('change', {bubbles: true})); }, v);
  for (let i = 0; i < 180; i++) { const u = i / 179, e = u < 0.5 ? 4 * u ** 3 : 1 - Math.pow(-2 * u + 2, 3) / 2; await setD((14 - 7.5 * e).toFixed(2));   // the observer flies in: 14 -> 6.5 r_s (the file's own slider)
    await p.evaluate(() => window.__step(33.333)); await shot(p, d, i); }
  console.log('blackhole 180 frames'); await p.close();
}
if (want('fourier')) {
  const p = await open('02_fourier', true), d = dir('fourier');
  for (let k = 0; k < 5; k++) await p.evaluate(() => window.__step(33.333));
  const star = []; for (let k = 0; k <= 10; k++) { const r = k % 2 ? 105 : 250, a = -Math.PI / 2 + k * Math.PI / 5; star.push([560 + r * Math.cos(a), 470 + r * Math.sin(a)]); }
  const path2 = []; for (let k = 0; k < star.length - 1; k++) for (let s = 0; s < 6; s++) { const u = s / 6; path2.push([star[k][0] + (star[k + 1][0] - star[k][0]) * u, star[k][1] + (star[k + 1][1] - star[k][1]) * u]); }
  let i = 0; await p.mouse.move(...path2[0]); await p.mouse.down();
  for (const [x, y] of path2) { await p.mouse.move(x, y); await p.evaluate(() => window.__step(33.333)); await shot(p, d, i++); }
  await p.mouse.move(...star.at(-1)); await p.mouse.up();
  for (let k = 0; k < 210; k++) { await p.evaluate(() => window.__step(33.333)); await shot(p, d, i++); }
  writeFileSync(path.join(d, 'info.json'), JSON.stringify({drawFrames: path2.length, total: i})); console.log('fourier', i, 'frames (draw', path2.length, ')'); await p.close();
}
if (want('static')) {
  for (const f of ['06_inbox_triage', '05_ap_invoices', '03_projectile']) { const p = await open(f, false); await sleep(800);
    await p.screenshot({path: path.join(REC, f + '_full.jpg'), type: 'jpeg', quality: 92, fullPage: true}); console.log('static', f); await p.close(); }
}
await b.close();
