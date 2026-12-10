// Clean receipts: the scenario.com pages again after "Reject All" on the cookie banner (phone first screen + desktop),
// and the Motion Loops grid recorded live (their Canvas loops running) as a screencast.
//   node scripts/capture/clean_pages.mjs
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT, sleep} from './browser.mjs';

const SHOT = path.join(ROOT, 'assets', 'screenshots'), VID = path.join(ROOT, 'assets', 'originals', '07-motion-loops');
mkdirSync(SHOT, {recursive: true}); mkdirSync(VID, {recursive: true});
const PAGES = [['01-content-engine', 'https://www.scenario.com/explorations/content-engine/'], ['03-alter', 'https://www.scenario.com/explorations/alter/'],
  ['04-kinetic-film', 'https://www.scenario.com/explorations/kinetic-film/'], ['05-reshoot', 'https://www.scenario.com/explorations/one-take-many-angles/'],
  ['07-motion-loops', 'https://www.scenario.com/explorations/motion-loops/'], ['10-academy', 'https://learn.scenario.com/']];
const reject = async (p) => {
  const ok = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /reject all/i.test(x.innerText)); if (b) { b.click(); return true; } return false; });
  if (ok) await sleep(800);
  return ok;
};
const b = await launch(['--use-angle=d3d11', '--enable-gpu', '--autoplay-policy=no-user-gesture-required']);
for (const [id, url] of PAGES) {
  const p = await b.newPage();
  await p.setViewport({width: 390, height: 844, deviceScaleFactor: 2});
  await p.goto(url, {waitUntil: 'networkidle2', timeout: 90000}); await sleep(2500);
  const r = await reject(p); await sleep(1500);
  await p.screenshot({path: path.join(SHOT, `${id}_phone_clean.png`)});
  await p.setViewport({width: 1440, height: 900, deviceScaleFactor: 1}); await sleep(1500); await reject(p);
  await p.screenshot({path: path.join(SHOT, `${id}_desktop_clean.png`)});
  if (id === '07-motion-loops') {
    await p.setViewport({width: 1280, height: 1600, deviceScaleFactor: 1}); await sleep(1000);
    await p.evaluate(() => { const h = [...document.querySelectorAll('h1,h2,h3,p,span')].find((x) => /Perspective Floor/.test(x.innerText)); (h?.closest('section') || h)?.scrollIntoView({block: 'start'}); window.scrollBy(0, -140); });
    await sleep(2500);
    const rec = await p.screencast({path: path.join(VID, 'loops_grid.webm')}); await sleep(6000); await rec.stop();
    await p.evaluate(() => window.scrollBy(0, 2600)); await sleep(2000);
    const rec2 = await p.screencast({path: path.join(VID, 'loops_grid2.webm')}); await sleep(6000); await rec2.stop();
    await p.screenshot({path: path.join(SHOT, `${id}_grid.png`)});
  }
  console.log('ok', id, 'cookie banner rejected:', r);
  await p.close();
}
await b.close();
