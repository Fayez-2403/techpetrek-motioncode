// Feed ka Muqabla: focused real screen grabs: the page scrolled so the key sentence sits at 42% height; its box saved for the highlight.
import {createRequire} from 'node:module'; import os from 'node:os'; import path from 'node:path'; import fs from 'node:fs';
const {chromium} = createRequire(path.join(os.homedir(), '.claude/skills/teardown/x.js'))('playwright');
const S = [
  ['hs_gaga', 'https://highscalability.com/the-architecture-twitter-uses-to-deal-with-150m-active-users/', 'up to 5 minutes for a tweet to flow', 0.42],
  ['hs_qps', 'https://highscalability.com/the-architecture-twitter-uses-to-deal-with-150m-active-users/', '300K QPS are spent reading', 0.42],
  ['hs_swift', 'https://highscalability.com/the-architecture-twitter-uses-to-deal-with-150m-active-users/', "bother with fanout anymore", 0.42],
  ['sdp_avoid', 'https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/twitter/README.md', 'avoid fanning out tweets from highly-followed users', 0.42],
];
const b = await chromium.launch(); const out = {};
for (const [id, url, phrase, at] of S) {
  const p = await b.newPage({viewport: {width: 412, height: 880}, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'});
  try {
    await p.goto(url, {waitUntil: 'domcontentloaded', timeout: 60000}); await p.waitForTimeout(6500);
    await p.evaluate(() => { for (const e of document.querySelectorAll('[class*="download" i], [class*="sticky" i], [class*="banner" i]')) { if (getComputedStyle(e).position === 'fixed') e.style.display = 'none'; } });
    const loc = p.getByText(phrase, {exact: false}).first();
    await loc.scrollIntoViewIfNeeded({timeout: 5000});
    let bx = await loc.boundingBox();
    await p.evaluate(([y, at]) => window.scrollBy(0, y - 880 * at), [bx.y, at]); await p.waitForTimeout(700);
    bx = await loc.boundingBox();
    await p.screenshot({path: `public/receipts/${id}.png`});
    out[id] = {url, phrase, box: bx, viewport: [412, 880], scale: 2.5, captured: new Date().toISOString()};
    console.log(id, JSON.stringify(bx));
  } catch (e) { out[id] = {url, error: e.message.slice(0, 120)}; console.log(id, 'FAILED', e.message.slice(0, 120)); }
  await p.close();
}
await b.close(); fs.writeFileSync('docs/grab_boxes.json', JSON.stringify(out, null, 1));
