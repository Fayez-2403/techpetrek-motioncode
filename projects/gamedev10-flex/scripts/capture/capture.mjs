// Real captures: (1) ozz-animation's own WebAssembly samples running in Chrome, recorded as screencasts;
// (2) each repo's GitHub page (desktop, first screen + README top) as receipts; (3) Unreal MCP's capabilities table.
//   node scripts/capture/capture.mjs
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT, sleep} from './browser.mjs';

const OZZ = path.join(ROOT, 'assets', 'originals', 'ozz-live'), SHOT = path.join(ROOT, 'assets', 'screenshots');
mkdirSync(OZZ, {recursive: true}); mkdirSync(SHOT, {recursive: true});
const b = await launch(['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist']);
for (const s of ['skinning', 'blend', 'foot_ik', 'millipede', 'two_bone_ik', 'multithread']) {
  const p = await b.newPage();
  try {
    await p.setViewport({width: 1280, height: 720, deviceScaleFactor: 1});
    await p.goto(`https://guillaumeblanc.github.io/ozz-animation/samples/${s}/`, {waitUntil: 'networkidle2', timeout: 90000});
    await sleep(7000);
    await p.screenshot({path: path.join(OZZ, `${s}.png`)});
    const rec = await p.screencast({path: path.join(OZZ, `${s}.webm`)}); await sleep(6000); await rec.stop();
    console.log('ok ozz', s);
  } catch (e) { console.log('FAIL ozz', s, e.message.slice(0, 100)); }
  await p.close();
}
const REPOS = ['OpenDCAI/GameFactory-3A', 'IvanMurzak/Unity-MCP', 'scenario-labs/skills', 'hi-godot/godot-ai', 'chongdashu/unreal-mcp', 'TokisanGames/Terrain3D',
  'jrouwe/JoltPhysics', 'guillaumeblanc/ozz-animation', 'recastnavigation/recastnavigation', 'zeux/meshoptimizer'];
for (const r of REPOS) {
  const p = await b.newPage(), id = r.replace('/', '__');
  try {
    await p.setViewport({width: 1280, height: 1100, deviceScaleFactor: 1});
    await p.goto(`https://github.com/${r}`, {waitUntil: 'networkidle2', timeout: 90000}); await sleep(2500);
    await p.screenshot({path: path.join(SHOT, `${id}_repo.png`)});
    await p.evaluate(() => document.querySelector('article.markdown-body, #readme')?.scrollIntoView({block: 'start'}));
    await sleep(1500);
    await p.screenshot({path: path.join(SHOT, `${id}_readme.png`)});
    if (r === 'chongdashu/unreal-mcp') {
      const t = await p.$('article.markdown-body table');
      if (t) { await t.scrollIntoView(); await sleep(800); await t.screenshot({path: path.join(SHOT, `${id}_capabilities.png`)}); }
    }
    console.log('ok repo', r);
  } catch (e) { console.log('FAIL repo', r, e.message.slice(0, 100)); }
  await p.close();
}
await b.close();
