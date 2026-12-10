// Capture the real Amazon Ergo launch page (aboutamazon.com/amazon-ergo) at phone width (430 px, DPR 3): a full-page
// screenshot plus one PNG per article section, with each section's DOM box (docs/page_boxes.json) for highlight rings.
//   node scripts/capture/grab_page.mjs
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT, sleep} from './browser.mjs';
const OUT = path.join(ROOT, 'assets/screenshots'); mkdirSync(OUT, {recursive: true});
const b = await launch(['--use-angle=d3d11', '--enable-gpu']); const p = await b.newPage();
await p.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36');
await p.setViewport({width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true});
await p.goto('https://www.aboutamazon.com/amazon-ergo', {waitUntil: 'networkidle2', timeout: 120000});
// dismiss any cookie banner by its own button text (no clicks elsewhere)
await p.evaluate(() => { for (const b of document.querySelectorAll('button')) if (/^(accept|accept all|continue|decline)$/i.test(b.innerText.trim())) { b.click(); break; } });
for (let y = 0; y < 40; y++) { await p.evaluate(() => window.scrollBy(0, 900)); await sleep(250); }   // load lazy images
await p.evaluate(() => window.scrollTo(0, 0)); await sleep(1500);
// hide the site's fixed / sticky chrome (header, table-of-contents bar, back-to-top) so section shots are the article only
const hideChrome = () => p.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e); if (cs.position === 'fixed' || cs.position === 'sticky') e.style.setProperty('visibility', 'hidden', 'important'); } });
await hideChrome();
const sel = {
  hero: 'h1', stats: '.ergo2-stats', deepswe: '.ergo2-bars-deepswe', aiswe: '.ergo2-bars-ai-swe', cost: '.ergo2-bars-cost',
  atwork: '.ergo2-at-work-carousel', availability: '.ergo2-availability-banner', architecture: '.ergo2-architecture-panel', table: '.ergo2-benchmark-table',
};
const boxes = {};
for (const [k, s] of Object.entries(sel)) {
  const el = await p.$(s); if (!el) { console.log('missing', k, s); continue; }
  await el.evaluate((e) => e.scrollIntoView({block: 'center'})); await sleep(900); await hideChrome();
  const bb = await el.boundingBox(); boxes[k] = bb; await el.screenshot({path: path.join(OUT, `${k}.png`)}); console.log('ok', k, Math.round(bb.width), 'x', Math.round(bb.height));
}
// the licence paragraph + the "Built for speed" paragraph, found by their own words
for (const [k, needle] of [['license', 'The license is free of charge'], ['speed', 'output tokens per second on Amazon Bedrock'], ['intro', 'Today we are introducing Amazon Ergo'], ['openweights', 'fully open-weights model']]) {
  const h = await p.evaluateHandle((n) => [...document.querySelectorAll('p, li, div')].filter((e) => e.children.length < 6 && e.innerText && e.innerText.includes(n)).sort((a, b) => a.innerText.length - b.innerText.length)[0], needle);
  const el = h.asElement(); if (!el) { console.log('missing', k); continue; }
  await el.evaluate((e) => e.scrollIntoView({block: 'center'})); await sleep(600); await hideChrome(); boxes[k] = await el.boundingBox(); await el.screenshot({path: path.join(OUT, `${k}.png`)}); console.log('ok', k);
}
writeFileSync(path.join(ROOT, 'docs/page_boxes.json'), JSON.stringify(boxes, null, 1));
await p.evaluate(() => window.scrollTo(0, 0)); await sleep(800);
await p.screenshot({path: path.join(OUT, 'page_full.png'), fullPage: true}); console.log('full page');
await b.close();
