// Real phone-width captures of sarvam.ai/careers and two Ashby postings (receipts for the reel).
// Viewport screenshots only (what a phone shows), 430x932 CSS px at DPR 3, plus the DOM boxes of the text we ring.
//   node scripts/capture/grab_careers.mjs --probe     # print the list's structure
//   node scripts/capture/grab_careers.mjs             # write web/public/img/*.jpg + web/public/img/shots.json
import {launch, ROOT, sleep} from './browser.mjs';
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const OUT = path.join(ROOT, 'web', 'public', 'img');
const W = 430, H = 932, DPR = 3;
const PROBE = process.argv.includes('--probe');
const ONLY_POSTINGS = process.argv.includes('--postings');
const DEPTS = ['Engineering', 'Marketing', 'Sales/GTM', 'Infrastructure', 'Security Engineering', 'Partnership', 'Product',
  'Business & Strategy', 'Business Development', 'HR', 'Deployment Engineering'];
const POSTINGS = [
  {id: 'motion', url: 'https://jobs.ashbyhq.com/sarvam/9f15eec1-96c9-440f-8baf-dcb8b3d55568',
    quote: '3+ years in motion design'},
  {id: 'product', url: 'https://jobs.ashbyhq.com/sarvam/79bb725b-83d4-400c-a207-e2b0a7ccec68',
    quote: '4+ years designing digital products end to end'},
];

async function dismiss(page) {
  // cookie or consent bars: click the first "accept"-like button if one exists
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button, a')].find((e) => /^(accept|accept all|got it|ok|allow all)$/i.test(e.textContent.trim()));
    if (b) b.click();
  });
  await sleep(400);
}

// boxes (viewport CSS px) of the exact substrings, via Range rects
function boxesFor(page, needles) {
  return page.evaluate((needles) => {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      const s = n.nodeValue;
      for (const nd of needles) {
        const i = s.indexOf(nd.text);
        if (i < 0) continue;
        if (nd.exact && s.trim() !== nd.text) continue;
        const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + nd.text.length);
        const b = r.getBoundingClientRect();
        if (b.width < 1 || b.bottom < 0 || b.top > innerHeight) continue;
        const cs = getComputedStyle(n.parentElement);
        if (cs.visibility === 'hidden' || cs.display === 'none') continue;
        const lines = [...r.getClientRects()].filter((q) => q.width > 1).map((q) => ({x: q.x, y: q.y, w: q.width, h: q.height}));   // one rect per wrapped line
        out.push({kind: nd.kind, text: nd.text, x: b.x, y: b.y, w: b.width, h: b.height, ...(lines.length > 1 ? {lines} : {})});
      }
    }
    // fallback for text split across tags (e.g. <strong>3+ years</strong> in ...): the smallest element containing it
    for (const nd of needles) {
      if (out.some((o) => o.text === nd.text) || nd.text.length < 20) continue;
      const els = [...document.querySelectorAll('li, p, span, div')].filter((e) => e.textContent.includes(nd.text));
      const el = els.find((e) => ![...e.children].some((c) => c.textContent.includes(nd.text)));
      if (!el) continue;
      const b = el.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight) continue;
      out.push({kind: nd.kind, text: nd.text, x: b.x, y: b.y, w: b.width, h: b.height, el: el.tagName});
    }
    return out;
  }, needles);
}

async function scrollToText(page, text, top = 150) {
  return page.evaluate((text, top) => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue.trim() === text || (text.length > 20 && n.nodeValue.includes(text))) {
        const el = n.parentElement; const r = el.getBoundingClientRect();
        if (r.height < 1) continue;
        window.scrollTo(0, Math.max(0, scrollY + r.top - top));
        return scrollY;
      }
    }
    if (text.length > 20) {
      const els = [...document.querySelectorAll('li, p, span, div')].filter((e) => e.textContent.includes(text));
      const el = els.find((e) => ![...e.children].some((c) => c.textContent.includes(text)));
      if (el) { window.scrollTo(0, Math.max(0, scrollY + el.getBoundingClientRect().top - top)); return scrollY; }
    }
    return null;
  }, text, top);
}

async function shot(page, name, needles, meta = {}) {
  await sleep(700);
  const file = `${name}.jpg`;
  await page.screenshot({path: path.join(OUT, file), type: 'jpeg', quality: 92});
  const boxes = await boxesFor(page, needles);
  const scrollY = await page.evaluate(() => scrollY);
  console.log(`  ${file}  scrollY ${scrollY}  ${boxes.length} boxes`);
  return {file, w: W * DPR, h: H * DPR, dpr: DPR, scrollY, url: page.url(), boxes, ...meta};
}

const browser = await launch();
const page = await browser.newPage();
await page.setViewport({width: W, height: H, deviceScaleFactor: DPR, isMobile: true, hasTouch: true});
await page.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36');
await page.goto('https://www.sarvam.ai/careers', {waitUntil: 'networkidle2', timeout: 90000});
await page.waitForFunction(() => document.body.innerText.includes('Motion Designer') && document.body.innerText.includes('Open Positions'), {timeout: 60000});
await dismiss(page);

if (PROBE) {
  const info = await page.evaluate(() => {
    const h2 = [...document.querySelectorAll('h1,h2,h3,h4')].map((e) => `${e.tagName} ${e.textContent.trim().slice(0, 60)} @${Math.round(e.getBoundingClientRect().top + scrollY)}`);
    const md = [...document.querySelectorAll('*')].find((e) => e.childElementCount === 0 && e.textContent.trim() === 'Motion Designer');
    let chain = []; let e = md;
    for (let i = 0; e && i < 6; i++, e = e.parentElement) chain.push(`${e.tagName}.${(e.className || '').toString().slice(0, 80)} :: ${e.textContent.trim().slice(0, 120)}`);
    return {h2, chain, height: document.documentElement.scrollHeight};
  });
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
  process.exit(0);
}

mkdirSync(OUT, {recursive: true});
let shots = [];
if (ONLY_POSTINGS) {
  const {readFileSync} = await import('node:fs');
  shots = JSON.parse(readFileSync(path.join(OUT, 'shots.json'), 'utf8')).shots.filter((s) => !s.id.startsWith('posting'));
}
const roleNeedles = (await page.evaluate(() => [...document.querySelectorAll('*')]
  .filter((e) => e.childElementCount === 0 && e.closest('a[href*="ashbyhq"], a[href*="/careers/"]'))
  .map((e) => e.textContent.trim()).filter((t) => t.length > 3))).map((t) => ({kind: 'text', text: t, exact: true}));
const common = [
  {kind: 'count', text: '47 Open Positions'},
  {kind: 'hero', text: 'Join us in building AI for India'},
  {kind: 'meta', text: 'Full Time', exact: false},
  {kind: 'meta', text: 'On-Site', exact: false},
  ...DEPTS.map((d) => ({kind: 'dept', text: d, exact: true})),
  ...roleNeedles,
];

if (!ONLY_POSTINGS) {
console.log('careers:');
await page.evaluate(() => window.scrollTo(0, 0));
shots.push(await shot(page, 'careers_hero', common, {id: 'hero'}));
await scrollToText(page, '47 Open Positions', 120);
shots.push(await shot(page, 'careers_count', common, {id: 'count'}));
for (const d of DEPTS) {
  const y = await scrollToText(page, d, 120);
  if (y === null) { console.log(`  (no heading for ${d})`); continue; }
  shots.push(await shot(page, `careers_${d.replace(/[^a-z]+/gi, '_').toLowerCase()}`, common, {id: `dept:${d}`}));
}
for (const t of ['Motion Designer', 'Technical Writer']) {
  await scrollToText(page, t, 360);
  shots.push(await shot(page, `careers_${t.replace(/\s+/g, '_').toLowerCase()}`, common, {id: `role:${t}`}));
}
}

for (const p of POSTINGS) {
  console.log(`${p.id}:`);
  await page.goto(p.url, {waitUntil: 'networkidle2', timeout: 90000});
  await page.waitForFunction((q) => document.body.innerText.includes(q), {timeout: 60000}, p.quote);
  await dismiss(page);
  const needles = [{kind: 'quote', text: p.quote}, {kind: 'title', text: p.id === 'motion' ? 'Motion Designer' : 'Product Designer'},
    {kind: 'reel', text: 'with a reel'}, {kind: 'easing', text: 'We will notice your easing curves.'}, {kind: 'meta', text: 'Full time'}, {kind: 'meta', text: 'On-site'}];
  await page.evaluate(() => window.scrollTo(0, 0));
  shots.push(await shot(page, `posting_${p.id}_top`, needles, {id: `posting:${p.id}:top`}));
  await scrollToText(page, p.quote, 380);
  shots.push(await shot(page, `posting_${p.id}_req`, needles, {id: `posting:${p.id}:req`}));
}

writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify({captured: new Date().toISOString(), viewport: {W, H, DPR}, shots}, null, 1));
console.log(`wrote ${shots.length} shots → ${OUT}`);
await browser.close();
