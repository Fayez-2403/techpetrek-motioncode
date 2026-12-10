// Capture the public GitHub page of the factory repo for the CTA wall (a page screenshot; nothing from the repo runs).
//   node scripts/capture/grab_repo.mjs
import path from 'node:path';
import {launch, ROOT} from './browser.mjs';
const b = await launch(['--lang=en-US']);
const p = await b.newPage();
await p.setViewport({width: 1100, height: 1500, deviceScaleFactor: 2});
await p.goto('https://github.com/patchy631/ai-software-factory', {waitUntil: 'networkidle2', timeout: 90000});
await p.evaluate(() => { for (const s of ['header.AppHeader', '.js-header-wrapper', '#repository-container-header ~ .flash', '.cookie-consent-banner']) document.querySelectorAll(s).forEach((e) => e.remove()); window.scrollTo(0, 0); });
await new Promise((r) => setTimeout(r, 1500));
const out = path.join(ROOT, 'web/public/img/repo_page.png');
await p.screenshot({path: out, clip: {x: 0, y: 0, width: 1100, height: 1500}});
console.log('wrote', out, new Date().toISOString());
await b.close();
