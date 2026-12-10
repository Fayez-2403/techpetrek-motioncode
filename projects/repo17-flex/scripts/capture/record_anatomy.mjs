// anatomy (wheresryan22/anatomy, MIT): record the skill's own Raptor 2 figure: assembled -> hover (it comes apart into 11
// assemblies) -> IGNITE. Puppeteer's screencast writes a webm; ffmpeg turns it into the PNG frames the scene plays.
import path from 'node:path';
import {mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {launch, fileUrl, sleep, ROOT, REPO} from './browser.mjs';

const page_ = path.join(REPO, 'tools', 'repos17', 'anatomy', 'examples', 'raptor-engine', 'raptor-engine.html');
const out = path.join(ROOT, 'assets', 'tools', 'anatomy');
mkdirSync(out, {recursive: true});
const b = await launch();
const p = await b.newPage();
await p.setViewport({width: 1080, height: 1080, deviceScaleFactor: 1});
await p.goto(fileUrl(page_), {waitUntil: 'load', timeout: 60000});
await sleep(2000);
const webm = path.join(out, 'raptor.webm');
const rec = await p.screencast({path: webm});
await p.mouse.move(980, 980);
await sleep(900);
for (let i = 0; i <= 12; i++) {                 // glide onto the engine: it comes apart
  await p.mouse.move(980 - i * 35, 980 - i * 45);
  await sleep(40);
}
await p.mouse.move(540, 420);
await sleep(2200);
await p.mouse.move(980, 1000);                   // off it again: it reassembles
await sleep(1500);
const ign = await p.$$('button');
for (const btn of ign) {
  const t = await btn.evaluate((x) => x.textContent.trim());
  if (t.startsWith('Ignite')) { await btn.click(); break; }
}
await sleep(2800);
await rec.stop();
await b.close();
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', webm, '-vf', 'fps=30,scale=720:720', path.join(out, 'raptor_%04d.png')]);
console.log('raptor frames written to', out);
