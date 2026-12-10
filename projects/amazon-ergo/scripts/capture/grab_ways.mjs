// The four "ways to use Ergo" blocks of the launch page's availability banner, each as its own PNG (phone width, DPR 3),
// found by their own words: Bedrock (prices + speed), open weights (Hugging Face), coding tools, SageMaker.
import path from 'node:path'; import {launch, ROOT, sleep} from './browser.mjs';
const OUT = path.join(ROOT, 'assets/screenshots');
const b = await launch(['--use-angle=d3d11', '--enable-gpu']); const p = await b.newPage();
await p.setViewport({width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true});
await p.goto('https://www.aboutamazon.com/amazon-ergo', {waitUntil: 'networkidle2', timeout: 120000});
for (let y = 0; y < 40; y++) { await p.evaluate(() => window.scrollBy(0, 900)); await sleep(200); }
const hide = () => p.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e); if (cs.position === 'fixed' || cs.position === 'sticky') e.style.setProperty('visibility', 'hidden', 'important'); } });
for (const [k, a, z] of [['way_bedrock', 'On Amazon Bedrock', 'Zero data retention'], ['way_hf', 'As open weights', 'supported from day one'], ['way_tools', 'In your coding tools', 'Kiro'], ['way_sagemaker', 'On Amazon SageMaker AI', 'Fine-tune and host']]) {
  const h = await p.evaluateHandle((a, z) => { const root = document.querySelector('.ergo2-availability-banner');
    return [...root.querySelectorAll('*')].filter((e) => e.innerText && e.innerText.includes(a) && e.innerText.includes(z)).sort((x, y) => x.innerText.length - y.innerText.length)[0]; }, a, z);
  const el = h.asElement(); if (!el) { console.log('missing', k); continue; }
  await el.evaluate((e) => e.scrollIntoView({block: 'center'})); await sleep(600); await hide();
  await el.screenshot({path: path.join(OUT, k + '.png')}); const bb = await el.boundingBox(); console.log('ok', k, Math.round(bb.width), 'x', Math.round(bb.height));
}
await b.close();
