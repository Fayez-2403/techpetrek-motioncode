// Capture the real source pages the reel quotes (crops of the exact element, 2x DPR) + the DOM box of the exact line
// to highlight. Writes web/evidence/<id>.png and docs/evidence_boxes.json.  node scripts/capture/evidence.mjs
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT} from './browser.mjs';

const OUT = path.join(ROOT, 'web/evidence'); mkdirSync(OUT, {recursive: true});
const JOBS = [
  {id: 'ada_table', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12690183/', find: 'Criteria for the diagnosis of diabetes in nonpregnant individuals', container: 'section.tw, .table-wrap, figure', mark: ['two abnormal results', 'FPG ≥126', '2-h PG ≥200', 'A1C ≥6.5%']},
  {id: 'icmr_table', url: 'https://nmji.in/lessons-learnt-from-the-icmrindiab-study', find: 'Prediabetes', container: 'table', mark: ['101', '136']},
  {id: 'who_vessels', url: 'https://www.who.int/news-room/fact-sheets/detail/diabetes', find: 'damage blood vessels in the heart, eyes, kidneys and nerves', container: 'p', mark: ['damage blood vessels in the heart, eyes, kidneys and nerves']},
  {id: 'medline_a1c', url: 'https://medlineplus.gov/lab-tests/hemoglobin-a1c-hba1c-test/', find: 'over the past two to three months', container: 'p', mark: ['over the past two to three months']},
];
const b = await launch();
const boxes = {};
const ONLY = process.argv[2] ? process.argv[2].split(',') : null;
let prev = {}; try { prev = JSON.parse((await import('node:fs')).readFileSync(path.join(ROOT, 'docs/evidence_boxes.json'), 'utf8')); } catch (e) { prev = {}; }
Object.assign(boxes, prev);
for (const J of JOBS) {
  if (ONLY && !ONLY.includes(J.id)) continue;
  const p = await b.newPage();
  await p.setViewport({width: 980, height: 1400, deviceScaleFactor: 2});
  await p.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
  try {
    await p.goto(J.url, {waitUntil: 'networkidle2', timeout: 90000});
    await new Promise((r) => setTimeout(r, 1500));
    await p.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const st = getComputedStyle(e); if ((st.position === 'fixed' || st.position === 'sticky') && e.getBoundingClientRect().height < innerHeight * 0.6) e.style.setProperty('display', 'none', 'important'); } });   // cookie bars, sticky headers
    const r = await p.evaluate((J) => {
      const all = [...document.querySelectorAll('body *')].filter((e) => e.children.length < 40 && (e.innerText || '').includes(J.find));
      if (!all.length) return {err: 'text not found'};
      const leaf = all.sort((a, b) => (a.innerText || '').length - (b.innerText || '').length)[0];
      const box = leaf.closest(J.container) || leaf; box.scrollIntoView({block: 'center'});
      const R = box.getBoundingClientRect();
      // the exact line(s) to mark: text ranges inside the box
      const marks = [];
      for (const m of J.mark) {
        const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let n;
        while ((n = walker.nextNode())) { const i = n.textContent.indexOf(m); if (i < 0) continue; const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + m.length); const q = rg.getBoundingClientRect(); marks.push({text: m, x: q.left - R.left, y: q.top - R.top, w: q.width, h: q.height}); break; }
      }
      return {x: R.left + scrollX, y: R.top + scrollY, w: R.width, h: Math.min(R.height, 1300), marks, title: document.title};
    }, J);
    if (r.err) { console.log(J.id, r.err); await p.close(); continue; }
    const pad = 12;
    await p.screenshot({path: path.join(OUT, `${J.id}.png`), clip: {x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad), width: r.w + pad * 2, height: r.h + pad * 2}});
    boxes[J.id] = {url: J.url, title: r.title, w: r.w + pad * 2, h: r.h + pad * 2, marks: r.marks.map((m) => ({...m, x: m.x + pad, y: m.y + pad})), captured: new Date().toISOString().slice(0, 10)};
    console.log(J.id, 'ok', Math.round(r.w), 'x', Math.round(r.h), 'marks', r.marks.map((m) => m.text).join(' | '));
  } catch (e) { console.log(J.id, 'failed:', e.message.slice(0, 120)); }
  await p.close();
}
writeFileSync(path.join(ROOT, 'docs/evidence_boxes.json'), JSON.stringify(boxes, null, 1));
await b.close();
