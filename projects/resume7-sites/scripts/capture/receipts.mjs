// Real screen grabs of the tools the reel credits (their own public pages), as receipts for the hook and the CTA.
//   node scripts/capture/receipts.mjs            → public/receipts/<id>.png (1440 x 900 CSS at DPR 1.5, top of page)
//                                                   + <id>_full.png (first 2,700 CSS px, for a slow scroll by camera)
// Pages are read as they are on the day of capture; nothing on them is edited. Logged in public/receipts/receipts.json.
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT, sleep} from './browser.mjs';

const PAGES = [
  {id: 'mengto_skills', url: 'https://github.com/MengTo/Skills'},
  {id: 'magicui', url: 'https://magicui.design/'},
  {id: 'aceternity', url: 'https://ui.aceternity.com/'},
  {id: 'aceternity_container', url: 'https://ui.aceternity.com/components/container-scroll-animation'},
  {id: 'magicui_terminal', url: 'https://magicui.design/docs/components/terminal'},
];
const OUT = path.resolve(ROOT, 'public/receipts');
mkdirSync(OUT, {recursive: true});
const b = await launch(['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']);
const log = [];
for (const p of PAGES) {
  const page = await b.newPage();
  await page.setViewport({width: 1440, height: 900, deviceScaleFactor: 1.5});
  await page.emulateMediaFeatures([{name: 'prefers-color-scheme', value: 'dark'}]);
  try {
    await page.goto(p.url, {waitUntil: 'networkidle2', timeout: 60000});
  } catch (e) { console.log('slow load', p.id, String(e).slice(0, 80)); }
  await sleep(2500);
  await page.screenshot({path: path.join(OUT, `${p.id}.png`)});
  const h = Math.min(2700, await page.evaluate(() => document.documentElement.scrollHeight));
  await page.setViewport({width: 1440, height: h, deviceScaleFactor: 1.5});
  await sleep(1200);
  await page.screenshot({path: path.join(OUT, `${p.id}_full.png`)});
  log.push({id: p.id, url: p.url, captured: new Date().toISOString(), cssHeight: h});
  console.log('ok', p.id, h);
  await page.close();
}
writeFileSync(path.join(OUT, 'receipts.json'), JSON.stringify(log, null, 1));
await b.close();
