// One still of each real demo file Ergo wrote (served from assets/originals/demos on :54301), 900x900 at DPR 1.2.
import {mkdirSync} from 'node:fs'; import path from 'node:path'; import {launch, ROOT, sleep} from './browser.mjs';
const OUT = path.join(ROOT, 'out/wip/peek'); mkdirSync(OUT, {recursive: true});
const b = await launch(['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']);
for (const f of ['00_chess', '01_blackhole', '02_fourier', '03_projectile', '04_ratekeeper', '05_ap_invoices', '06_inbox_triage']) {
  const p = await b.newPage(); await p.setViewport({width: 900, height: 900, deviceScaleFactor: 1.2});
  p.on('pageerror', (e) => console.log(f, 'pageerror', e.message));
  await p.goto(`http://127.0.0.1:54301/${f}.html`, {waitUntil: 'load'}); await sleep(2500);
  await p.screenshot({path: path.join(OUT, f + '.jpg'), type: 'jpeg', quality: 85}); console.log('ok', f); await p.close();
}
await b.close();
