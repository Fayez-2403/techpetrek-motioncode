// Captures the BBC article (the reel's only source) as real page crops: the headline block and each quoted paragraph,
// with their DOM boxes, so the reel shows the page as it is. Read-only: no clicks, no form actions.
// Output: web/public/page/*.png + boxes.json.
//   node scripts/capture/grab_bbc.mjs
import {writeFileSync, mkdirSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT, sleep} from './browser.mjs';
const URL = 'https://www.bbc.com/news/articles/cm9w9xrkqk5no';
const OUT = path.join(ROOT, 'web/public/page'); mkdirSync(OUT, {recursive: true});
const PICK = {
  headline: null,
  lede: 'has urged organisations to update',
  eight: 'are among eight major tech firms',
  princeIntro: 'Matthew Prince, the chief executive of Cloudflare',
  signers: 'Other signatories to the joint statement',
  nsa: 'could pose "a significant threat"',
  notimm: 'do not pose an "immediate and widespread threat"',
  prince: 'Yes, we were briefed on something',
  anthropic: 'On Monday, Anthropic said',
  anthropic2: 'did not pose a practical threat',
  martin: 'grotesquely irresponsible',
};
const MARK = {lede: '"as soon as possible"', princeIntro: 'chief executive of Cloudflare', eight: 'eight major tech firms', signers: 'Cloudflare, Amazon, Oracle and Apple', nsa: '"a significant threat"',
  notimm: '"immediate and widespread threat"', prince: "Yes, it's a big deal.", anthropic: 'found potential flaws',
  anthropic2: 'did not pose a practical threat', martin: '"grotesquely irresponsible"'};
const b = await launch();
const p = await b.newPage();
await p.setViewport({width: 380, height: 1400, deviceScaleFactor: 4});
await p.goto(URL, {waitUntil: 'networkidle2', timeout: 120000});
await sleep(2500);
const boxes = {};
for (const [k, needle] of Object.entries(PICK)) {
  const r = await p.evaluate((needle) => {
    if (!needle) {
      const h = document.querySelector('h1'); const a = h.getBoundingClientRect();
      return {x: a.left + scrollX - 12, y: a.top + scrollY - 12, w: a.width + 24, h: a.height + 24, text: h.textContent};
    }
    const el = [...document.querySelectorAll('p')].find((x) => x.textContent.includes(needle));
    if (!el) return null;
    const a = el.getBoundingClientRect();
    return {x: a.left + scrollX - 12, y: a.top + scrollY - 10, w: a.width + 24, h: a.height + 20, text: el.textContent};
  }, needle);
  if (r && MARK[k]) r.marks = await p.evaluate((needle, phrase, ox, oy) => {
    const el = [...document.querySelectorAll('p')].find((x) => x.textContent.includes(needle));
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, acc = [], full = '';
    while ((n = tw.nextNode())) { acc.push([n, full.length]); full += n.data; }
    const i = full.indexOf(phrase); if (i < 0) return [];
    const loc = (pos) => { for (let j = acc.length - 1; j >= 0; j--) if (pos >= acc[j][1]) return [acc[j][0], pos - acc[j][1]]; };
    const rg = document.createRange(); const [a, ao] = loc(i); const [z, zo] = loc(i + phrase.length);
    rg.setStart(a, ao); rg.setEnd(z, zo);
    return [...rg.getClientRects()].map((q) => ({x: q.left + scrollX - ox, y: q.top + scrollY - oy, w: q.width, h: q.height}));
  }, needle, MARK[k], r.x, r.y);
  if (!r) { console.log('MISSING', k); continue; }
  await p.screenshot({path: path.join(OUT, `${k}.png`), clip: {x: r.x, y: r.y, width: r.w, height: r.h}, captureBeyondViewport: true});
  boxes[k] = r; console.log(k, Math.round(r.w), 'x', Math.round(r.h), (r.text || '').slice(0, 70));
}
await p.screenshot({path: path.join(OUT, 'top.png')});
writeFileSync(path.join(OUT, 'boxes.json'), JSON.stringify({url: URL, viewport: '380 css px @4x', boxes}, null, 1));
await b.close();
