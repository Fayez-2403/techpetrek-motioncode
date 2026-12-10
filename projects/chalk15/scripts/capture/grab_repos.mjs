// The polaroids' evidence: a real capture of each repo's public GitHub page (logged out, 1280 wide, light theme, top 1280x800),
// taken once and kept in assets/screenshots/ (date in the manifest); a 640 px JPEG copy goes to web/public/shots/ for the scene.
//   node scripts/capture/grab_repos.mjs [--only owner/repo]
import {mkdirSync, existsSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT, sleep} from './browser.mjs';

const REPOS = ['tldraw/tldraw', 'lucasmarkes/hairline', 'processing/p5.js', '3b1b/manim', 'wrong-nebula/sculta', 'storytold/cadcraft',
  'wheresryan22/anatomy', 'kaankiziltug/logo-design-skill', 'VoltAgent/awesome-design-md', 'oil-oil/oil-ui', 'bangtutorial/bang-motion',
  'liabru/matter-js', 'storytold/filmcraft', 'heygen-com/hyperframes', 'remotion-dev/remotion'];
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
const dir = path.join(ROOT, 'assets/screenshots'), web = path.join(ROOT, 'web/public/shots');
mkdirSync(dir, {recursive: true}); mkdirSync(web, {recursive: true});
const b = await launch();
const p = await b.newPage();
await p.setViewport({width: 1280, height: 900, deviceScaleFactor: 1});
await p.emulateMediaFeatures([{name: 'prefers-color-scheme', value: 'light'}]);
const log = [];
for (const r of REPOS) {
  if (only && r !== only) continue;
  const f = path.join(dir, r.replace('/', '__') + '.png');
  await p.goto(`https://github.com/${r}`, {waitUntil: 'networkidle2', timeout: 90000});
  await sleep(1200);
  await p.evaluate(() => { for (const s of ['.js-cookie-consent-banner', '#cookie-consent-banner', '.flash-full']) document.querySelectorAll(s).forEach((e) => e.remove()); window.scrollTo(0, 0); });
  await p.screenshot({path: f, clip: {x: 0, y: 0, width: 1280, height: 800}});
  await p.screenshot({path: path.join(web, r.replace('/', '__') + '.jpg'), type: 'jpeg', quality: 88, clip: {x: 0, y: 0, width: 1280, height: 800}});
  const title = await p.title(); log.push({repo: r, url: `https://github.com/${r}`, title, file: path.relative(ROOT, f).split(path.sep).join('/'), captured: new Date().toISOString()});
  console.log('wrote', f, '|', title);
}
writeFileSync(path.join(dir, 'captures.json'), JSON.stringify(log, null, 1));
await b.close();
