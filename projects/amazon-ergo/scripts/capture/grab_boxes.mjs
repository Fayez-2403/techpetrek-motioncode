// DOM boxes for the highlight rings, measured on the live page at the same phone viewport as grab_page.mjs (430 px, DPR 3):
// each target is found by its own text inside its section; boxes are in the section PNG's pixels (CSS px x 3, relative to
// the section's top-left). Writes docs/highlight_boxes.json.  node scripts/capture/grab_boxes.mjs
import {writeFileSync} from 'node:fs'; import path from 'node:path'; import {launch, ROOT, sleep} from './browser.mjs';
const b = await launch(['--use-angle=d3d11', '--enable-gpu']); const p = await b.newPage();
await p.setViewport({width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true});
await p.goto('https://www.aboutamazon.com/amazon-ergo', {waitUntil: 'networkidle2', timeout: 120000});
for (let y = 0; y < 40; y++) { await p.evaluate(() => window.scrollBy(0, 900)); await sleep(200); }
const T = {
  architecture: {sel: '.ergo2-architecture-panel', find: ['1.1T', '55B', '1M', '128K']},
  availability: {sel: '.ergo2-availability-banner', find: ['$1', '$3', '400+', 'Zero data retention.']},
  stats: {sel: '.ergo2-stats', find: ['#1 U.S. open-weights', '74.2%']},
  license: {para: 'The license is free of charge', find: ['free of charge', 'build it into commercial products']},
};
const out = {};
for (const [k, t] of Object.entries(T)) {
  out[k] = await p.evaluate(({sel, para, find}) => {
    const root = sel ? document.querySelector(sel) : [...document.querySelectorAll('p, li, div')].filter((e) => e.children.length < 6 && e.innerText && e.innerText.includes(para)).sort((a, b) => a.innerText.length - b.innerText.length)[0];
    root.scrollIntoView({block: 'center'}); const R = root.getBoundingClientRect(), res = {};
    for (const f of find) {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n, rects = [];
      while ((n = w.nextNode())) { const i = n.textContent.indexOf(f); if (i < 0) continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + f.length); rects = [...r.getClientRects()]; if (rects.length) break; }
      if (!rects.length) { res[f] = null; continue; }
      const x0 = Math.min(...rects.map((r) => r.left)), y0 = Math.min(...rects.map((r) => r.top)), x1 = Math.max(...rects.map((r) => r.right)), y1 = Math.max(...rects.map((r) => r.bottom));
      res[f] = [(x0 - R.left) * 3, (y0 - R.top) * 3, (x1 - x0) * 3, (y1 - y0) * 3].map((v) => Math.round(v));
    }
    return {size: [Math.round(R.width * 3), Math.round(R.height * 3)], boxes: res};
  }, t);
  console.log(k, JSON.stringify(out[k]));
}
writeFileSync(path.join(ROOT, 'docs/highlight_boxes.json'), JSON.stringify(out, null, 1)); await b.close();
