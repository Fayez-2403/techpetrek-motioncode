// Capture every page the post links (UTM tags stripped): full visible text, title/meta, any <video>/<source> URLs, a phone
// screenshot (390x844 @2x, first screen + full page) and a desktop one. Output: assets/screenshots/<id>_*.png and
// docs/pages/<id>.json. These are the receipts for docs/factcheck.md.
//   node scripts/capture/pages.mjs [id ...]
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT, sleep} from './browser.mjs';

const PAGES = [
  ['01-content-engine', 'https://www.scenario.com/explorations/content-engine/'],
  ['02-blender-plugin', 'https://github.com/scenario-labs/blender-plugin'],
  ['03-alter', 'https://www.scenario.com/explorations/alter/'],
  ['04-kinetic-film', 'https://www.scenario.com/explorations/kinetic-film/'],
  ['05-reshoot', 'https://www.scenario.com/explorations/one-take-many-angles/'],
  ['06-gamedev-os', 'https://github.com/scenario-labs/skills'],
  ['07-motion-loops', 'https://www.scenario.com/explorations/motion-loops/'],
  ['08-photoshop-plugin', 'https://github.com/scenario-labs/photoshop-plugin'],
  ['09-3d-collection', 'https://huggingface.co/datasets/scenario-labs/3d-collection'],
  ['10-academy', 'https://learn.scenario.com/'],
];
const only = process.argv.slice(2);
const SHOT = path.join(ROOT, 'assets', 'screenshots'), DOC = path.join(ROOT, 'docs', 'pages');
mkdirSync(SHOT, {recursive: true}); mkdirSync(DOC, {recursive: true});
const b = await launch(['--use-angle=d3d11', '--enable-gpu', '--autoplay-policy=no-user-gesture-required']);
for (const [id, url] of PAGES) {
  if (only.length && !only.includes(id)) continue;
  const p = await b.newPage();
  try {
    await p.setViewport({width: 1440, height: 900, deviceScaleFactor: 1});
    await p.goto(url, {waitUntil: 'networkidle2', timeout: 90000});
    await sleep(3500);
    for (const sel of ['button[aria-label*="ccept"]', 'button:has-text("Accept")']) { try { const e = await p.$(sel); if (e) { await e.click(); await sleep(500); } } catch {} }
    const info = await p.evaluate(() => {
      const meta = (n) => document.querySelector(`meta[property="${n}"], meta[name="${n}"]`)?.content || null;
      const vids = [...document.querySelectorAll('video, video source')].map((v) => v.currentSrc || v.src).filter(Boolean);
      const imgs = [...document.querySelectorAll('img')].map((i) => ({src: i.currentSrc || i.src, w: i.naturalWidth, h: i.naturalHeight, alt: i.alt})).filter((i) => i.w >= 300);
      const links = [...document.querySelectorAll('a[href]')].map((a) => ({t: a.innerText.trim().slice(0, 60), h: a.href})).filter((a) => a.t);
      return {title: document.title, description: meta('description') || meta('og:description'), ogImage: meta('og:image'), ogVideo: meta('og:video'),
        text: document.body.innerText, videos: [...new Set(vids)], images: imgs.slice(0, 40), links: links.slice(0, 150)};
    });
    await p.screenshot({path: path.join(SHOT, `${id}_desktop.png`)});
    await p.setViewport({width: 390, height: 844, deviceScaleFactor: 2});
    await sleep(2500);
    await p.screenshot({path: path.join(SHOT, `${id}_phone.png`)});
    await p.screenshot({path: path.join(SHOT, `${id}_phone_full.png`), fullPage: true});
    writeFileSync(path.join(DOC, `${id}.json`), JSON.stringify({id, url, fetched: new Date().toISOString(), ...info}, null, 1));
    console.log('ok', id, '|', info.title, '| text', info.text.length, 'chars | videos', info.videos.length);
  } catch (e) { console.log('FAIL', id, e.message.slice(0, 160)); }
  await p.close();
}
await b.close();
