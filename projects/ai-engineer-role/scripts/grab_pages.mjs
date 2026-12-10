// Real page captures for the reel: each source page, scrolled so its key sentence sits ~38 % down the viewport, captured at
// 2x, plus that sentence's DOM box (Range rects, never guessed) -> assets/screenshots/<id>.png + docs/grab_boxes.json.
//   node scripts/grab_pages.mjs [id ...] [--headed]
// Resumable: an id whose png exists is skipped unless named. Third-party pages are read only (no logins, no form input).
import { createRequire } from 'module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
const require = createRequire('C:/Users/ce/motion-as-code/tools/motion-studio/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'assets/screenshots'); mkdirSync(OUT, { recursive: true });
const BOXF = resolve(ROOT, 'docs/grab_boxes.json');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const VW = 1000, VH = 1250, DSF = 2;

export const PAGES = [
  { id: 'linkedin_list', url: 'https://www.linkedin.com/pulse/linkedin-jobs-rise-2026-25-fastest-growing-india-jrtnc', find: 'Check out the 25 fastest-growing jobs in India' },
  { id: 'linkedin_ai', url: 'https://www.linkedin.com/pulse/linkedin-jobs-rise-2026-25-fastest-growing-india-jrtnc', find: 'Artificial intelligence engineers design, build, and deploy AI systems' },
  { id: 'chatgpt', url: 'https://chatgpt.com/', find: 'Where should we begin?' },
  { id: 'context', url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents', find: 'Context engineering refers to the set of strategies for curating and maintaining the optimal set of tokens' },
  { id: 'embeddings', url: 'https://platform.openai.com/docs/guides/embeddings', find: 'An embedding is a vector (list) of floating point numbers' },
  { id: 'rag', url: 'https://arxiv.org/abs/2005.11401', find: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks' },
  { id: 'tools', url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview', find: 'Connect Claude to external tools and APIs' },
  { id: 'mcp', url: 'https://modelcontextprotocol.io/docs/getting-started/intro', find: 'open-source standard for connecting AI applications to external systems' },
  { id: 'agents', url: 'https://www.anthropic.com/engineering/building-effective-agents', find: 'Agents, on the other hand, are systems where LLMs dynamically direct their own processes and tool usage' },
  { id: 'guardrails', url: 'https://openai.github.io/openai-agents-python/guardrails/', find: 'Guardrails enable you to do checks and validations of user input and agent output' },
  { id: 'evals', url: 'https://github.com/openai/evals/blob/main/README.md', find: 'creating high quality evals is one of the most impactful things you can do' },
  { id: 'observability', url: 'https://opentelemetry.io/docs/concepts/observability-primer/', find: 'Observability lets you understand a system from the outside' },
  { id: 'x_undefinedki', url: 'https://platform.twitter.com/embed/Tweet.html?id=2128505981051048441&theme=light&dnt=true', find: 'AI Engineering in 9 concepts', embed: true },
  { id: 'x_avichawla', url: 'https://platform.twitter.com/embed/Tweet.html?id=2066427746134483112&theme=light&dnt=true', find: 'The ultimate Full-stack AI Engineering roadmap', embed: true },
];

const args = process.argv.slice(2), headed = args.includes('--headed'), only = args.filter((a) => !a.startsWith('--'));
const boxes = existsSync(BOXF) ? JSON.parse(readFileSync(BOXF, 'utf8')) : {};
const browser = await puppeteer.launch({ executablePath: CHROME, headless: !headed, defaultViewport: null, protocolTimeout: 90000,
  args: ['--force-color-profile=srgb', '--hide-scrollbars', '--lang=en-US', `--window-size=${VW + 16},${VH + 140}`] });
for (const p of PAGES) {
  const png = `${OUT}/${p.id}.png`;
  if (only.length ? !only.includes(p.id) : (existsSync(png) && boxes[p.id])) continue;
  const page = await browser.newPage();
  try {
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36');
  await page.setViewport({ width: p.embed ? 560 : VW, height: VH, deviceScaleFactor: DSF });
  try {
    await page.goto(p.url, { waitUntil: 'networkidle2', timeout: 60000 });
  } catch (e) { console.log(p.id, 'goto:', e.message.slice(0, 80)); }
  await new Promise((r) => setTimeout(r, 2500));
  // clear consent / sign-in overlays without accepting anything personal: click obvious dismiss buttons, then hide fixed overlays
  await page.evaluate(() => {
    const words = /^(accept all|accept|got it|dismiss|close|no thanks|reject all|reject all cookies|only necessary|necessary only|stay logged out)$/i;
    for (const b of document.querySelectorAll('button, [role=button], a')) if (words.test((b.innerText || b.getAttribute('aria-label') || '').trim())) { try { b.click(); } catch {} }
  });
  await new Promise((r) => setTimeout(r, 800));
  await page.evaluate(() => {
    for (const el of [...document.querySelectorAll('body *')].slice(0, 4000)) {
      const s = getComputedStyle(el);
      if ((s.position === 'fixed' || s.position === 'sticky') && el.getBoundingClientRect().height > window.innerHeight * 0.25) el.style.display = 'none';
      if (/modal|consent|cookie|onetrust|signin-modal|contextual-sign-in/i.test(el.id + ' ' + el.className) && s.position === 'fixed') el.style.display = 'none';
    }
    document.documentElement.style.overflow = 'auto'; document.body.style.overflow = 'auto';
  });
  // every occurrence of the sentence, first one with a visible box wins (GitHub keeps a hidden raw-markdown copy earlier in the DOM)
  const locate = (needle, frac) => {
    const norm = (s) => s.replace(/\s+/g, ' ');
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; const nodes = []; let text = '';
    while ((n = w.nextNode())) { nodes.push([n, text.length]); text += n.nodeValue; }
    const map = []; let k = 0;
    for (let i = 0; i < text.length; i++) { if (/\s/.test(text[i]) && i > 0 && /\s/.test(text[i - 1])) continue; map[k++] = i; }
    const flat = norm(text);
    const loc = (off) => { for (let i = nodes.length - 1; i >= 0; i--) if (nodes[i][1] <= off) return [nodes[i][0], off - nodes[i][1]]; };
    for (let at = flat.indexOf(needle); at >= 0; at = flat.indexOf(needle, at + 1)) {
      const r0 = map[at], r1 = map[at + needle.length - 1] + 1;
      const [a, ao] = loc(r0), [b, bo] = loc(r1 - 1);
      const range = document.createRange(); range.setStart(a, ao); range.setEnd(b, bo + 1);
      const rs = [...range.getClientRects()].filter((q) => q.width > 2 && q.height > 2);
      if (!rs.length) continue;
      if (frac != null) { window.scrollBy(0, rs[0].top - window.innerHeight * frac); return true; }
      return rs.map((q) => [q.left, q.top, q.width, q.height]);
    }
    return null;
  };
  if (p.find) await page.evaluate(locate, p.find, p.embed ? 0.15 : 0.38);
  await new Promise((r) => setTimeout(r, 1500));
  const rect = p.find ? await page.evaluate(locate, p.find, null) : null;
  await page.screenshot({ path: png });
  const title = await page.title();
  boxes[p.id] = { url: p.url, title, find: p.find, found: !!(rect && rect.length), dsf: DSF, viewport: [p.embed ? 560 : VW, VH],
    rects: rect ? rect.map((q) => q.map((v) => Math.round(v * DSF))) : [], captured: new Date().toISOString().slice(0, 10) };
  console.log(p.id.padEnd(14), (rect && rect.length ? 'found' : 'NOT FOUND').padEnd(10), title.slice(0, 70));
  writeFileSync(BOXF, JSON.stringify(boxes, null, 1));
  } catch (e) { console.log(p.id.padEnd(14), 'FAILED', e.message.slice(0, 90)); }
  await page.close().catch(() => {});
}
writeFileSync(BOXF, JSON.stringify(boxes, null, 1));
await browser.close();
