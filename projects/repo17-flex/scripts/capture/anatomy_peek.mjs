// Peek at the anatomy skill's own built examples (MIT): screenshot each page as it loads and list its controls.
import path from 'node:path';
import {launch, fileUrl, sleep, ROOT, REPO} from './browser.mjs';

const base = path.join(REPO, 'tools', 'repos17', 'anatomy', 'examples');
const out = path.join(ROOT, 'assets', 'tools', 'anatomy');
const b = await launch();
for (const name of ['raptor-engine', 'desk-computer']) {
  const p = await b.newPage();
  await p.setViewport({width: 1080, height: 1080, deviceScaleFactor: 1});
  await p.goto(fileUrl(path.join(base, name, name + '.html')), {waitUntil: 'load', timeout: 60000});
  await sleep(2500);
  await p.screenshot({path: path.join(out, `${name}_load.png`)});
  const info = await p.evaluate(() => ({title: document.title,
    buttons: [...document.querySelectorAll('button, [role=button], input[type=range]')].map((x) => (x.textContent || x.getAttribute('aria-label') || x.type || '').trim()).slice(0, 24)}));
  console.log(name, JSON.stringify(info));
  await p.close();
}
await b.close();
