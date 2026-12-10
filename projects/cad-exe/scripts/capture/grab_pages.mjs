// Capture the real public pages the reel shows as printed sheets on the drafting table (commentary on public pages).
//   node scripts/capture/grab_pages.mjs            -> assets/screenshots/<id>.png (1280 x 1600 viewport, top of page) + pages.json
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT, sleep} from './browser.mjs';

const PAGES = [
  ['freecad', 'https://github.com/FreeCAD/FreeCAD'],
  ['build123d', 'https://github.com/gumyr/build123d'],
  ['openscad', 'https://github.com/openscad/openscad'],
  ['ifcopenshell', 'https://github.com/IfcOpenShell/IfcOpenShell'],
  ['bonsai', 'https://extensions.blender.org/add-ons/bonsai/'],
  ['cadquery', 'https://github.com/CadQuery/cadquery'],
  ['ezdxf', 'https://github.com/mozman/ezdxf'],
  ['manifold', 'https://github.com/elalish/manifold'],
  ['arxiv', 'https://arxiv.org/abs/2612.06015'],
];
const out = path.join(ROOT, 'assets', 'screenshots'); mkdirSync(out, {recursive: true});
const b = await launch(['--use-angle=d3d11', '--enable-gpu']);
const meta = [];
for (const [id, url] of PAGES) {
  const p = await b.newPage();
  await p.setViewport({width: 1280, height: 1600, deviceScaleFactor: 1});
  await p.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
  try {
    const r = await p.goto(url, {waitUntil: 'networkidle2', timeout: 90000}); await sleep(1500);
    const f = path.join(out, `${id}.png`); await p.screenshot({path: f});
    meta.push({id, url, status: r ? r.status() : null, title: await p.title(), captured_utc: new Date().toISOString(), file: `assets/screenshots/${id}.png`});
    console.log(id, r && r.status(), await p.title());
  } catch (e) { meta.push({id, url, error: String(e)}); console.log(id, 'ERROR', e.message); }
  await p.close();
}
writeFileSync(path.join(out, 'pages.json'), JSON.stringify(meta, null, 1));
await b.close();
