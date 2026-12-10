// Debug helper: load the page, print errors, DOM state and a pixel probe of the canvas.
import {launch} from './browser.mjs';
const b = await launch(); const p = await b.newPage();
p.on('console', (m) => console.log('[page ' + m.type() + ']', m.text().slice(0, 400)));
p.on('pageerror', (e) => console.log('[pageerror]', e.message));
p.on('requestfailed', (r) => console.log('[reqfail]', r.url()));
p.on('response', (r) => { if (r.status() >= 400) console.log('[http ' + r.status() + ']', r.url()); });
await p.setViewport({width: 540, height: 960});
await p.goto('http://127.0.0.1:54350/?w=540&h=960', {waitUntil: 'load', timeout: 300000});
await p.waitForFunction('window.studioReady || window.studioError', {timeout: 600000, polling: 250});
console.log(await p.evaluate(() => JSON.stringify({err: window.studioError || null, ov: document.getElementById('ov').children.length,
  ovStyle: getComputedStyle(document.getElementById('ov')).transform, bodyBg: getComputedStyle(document.body).backgroundColor,
  canvas: [document.getElementById('gl').width, document.getElementById('gl').height],
  blk0: document.querySelector('.blk') && [document.querySelector('.blk').style.opacity, document.querySelector('.blk').style.visibility]})));
await p.evaluate(() => window.seek(2.6));
const px = await p.evaluate(() => { const c = document.getElementById('gl'); const g = c.getContext('webgl2'); const a = new Uint8Array(4 * 9); const out = [];
  for (const [x, y] of [[270, 100], [270, 480], [270, 800]]) { g.readPixels(x, y, 1, 1, g.RGBA, g.UNSIGNED_BYTE, a); out.push(Array.from(a.slice(0, 4))); } return out; });
console.log('pixels', JSON.stringify(px));
await p.screenshot({path: 'out/wip/debug.png'});
await b.close();
