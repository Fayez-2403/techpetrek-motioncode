// tldraw: the real SDK page (web/tldraw.html, served by Vite on :54250). One screenshot per storyboard step, so the
// station's screen shows the board being planned piece by piece.
import path from 'node:path';
import {mkdirSync} from 'node:fs';
import {launch, sleep, ROOT} from './browser.mjs';

const out = path.join(ROOT, 'assets', 'tools', 'tldraw');
mkdirSync(out, {recursive: true});
const b = await launch();
const p = await b.newPage();
await p.setViewport({width: 1280, height: 820, deviceScaleFactor: 1});
await p.goto('http://127.0.0.1:54250/tldraw.html', {waitUntil: 'networkidle2', timeout: 120000});
await p.waitForFunction('window.boardReady === true', {timeout: 60000});
await sleep(1200);
const n = await p.evaluate(() => window.board(0));
for (let k = 0; k <= n; k++) {
  await p.evaluate((k) => window.board(k), k);
  await sleep(500);
  await p.screenshot({path: path.join(out, `board_${String(k).padStart(2, '0')}.png`)});
}
await b.close();
console.log('tldraw states:', n + 1);
