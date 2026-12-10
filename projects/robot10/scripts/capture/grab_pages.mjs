// Capture the real public pages the reel shows as cards on the robot bench (commentary on public pages).
//   node scripts/capture/grab_pages.mjs            -> assets/screenshots/<id>.png (1280 x 1600 viewport, top of page) + pages.json
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT, sleep} from './browser.mjs';

const PAGES = [   // [id, url, text to scroll to the top of the view (optional)]
  ['geminicli', 'https://github.com/google-gemini/gemini-cli', 'Read before installing'],
  ['mujoco', 'https://github.com/google-deepmind/mujoco', 'MuJoCo stands for'],
  ['menagerie', 'https://github.com/google-deepmind/mujoco_menagerie', 'Unitree H1'],
  ['pigweed', 'https://github.com/pigweed-project/pigweed', 'open source collection of embedded'],
  ['esp32', 'https://github.com/espressif/arduino-esp32', 'Arduino core for the ESP32 family'],
  ['tflm', 'https://github.com/tensorflow/tflite-micro', 'TensorFlow Lite for Microcontrollers (TFLM)'],
  ['mediapipe', 'https://github.com/google-ai-edge/mediapipe', 'On-device machine learning for everyone'],
  ['ros2', 'https://github.com/ros2/ros2', 'set of software libraries and tools'],
  ['cartographer', 'https://github.com/cartographer-project/cartographer', 'no longer actively maintained'],
  ['cookbook', 'https://github.com/google-gemini/cookbook/blob/main/quickstarts/gemini-robotics-er.ipynb?plain=1', 'This Colab has moved'],
  ['robotics', 'https://github.com/google-gemini/robotics-samples', null],
];
const out = path.join(ROOT, 'assets', 'screenshots'); mkdirSync(out, {recursive: true});
const b = await launch(['--use-angle=d3d11', '--enable-gpu']);
const meta = [];
const MOB = process.argv.includes('--mobile'), PRE = MOB ? 'm_' : '';
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
for (const [id, url, find] of PAGES) {
  if (ONLY && !ONLY.includes(id)) continue;
  const p = await b.newPage();
  await p.setViewport(MOB ? {width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true} : {width: 1280, height: 1000, deviceScaleFactor: 1.5});
  await p.setUserAgent(MOB ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
  try {
    const r = await p.goto(url, {waitUntil: 'networkidle2', timeout: 90000}); await sleep(1500);
    if (MOB) await p.screenshot({path: path.join(out, `${PRE}${id}.png`)});
    if (find) { const y = await p.evaluate(t => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.textContent.includes(t)) { const e = n.parentElement; if (e.closest('script,style,template,[hidden]')) continue; const r = e.getBoundingClientRect(); if (r.height > 0) return r.top + scrollY; } return null; }, find); if (y != null) { await p.evaluate(y => scrollTo(0, Math.max(0, y - 90)), y); await sleep(700); } else console.log(id, 'find not found:', find); }
    const f = path.join(out, MOB ? `${PRE}${id}_find.png` : `${id}.png`); if (!MOB || find) await p.screenshot({path: f});
    meta.push({id: PRE + id, url, find, status: r ? r.status() : null, title: await p.title(), captured_utc: new Date().toISOString(), file: `assets/screenshots/${id}.png`});
    console.log(id, r && r.status(), await p.title());
  } catch (e) { meta.push({id, url, error: String(e)}); console.log(id, 'ERROR', e.message); }
  await p.close();
}
const pj = path.join(out, 'pages.json'); let old = []; try { old = JSON.parse((await import('node:fs')).readFileSync(pj, 'utf8')); } catch {}
writeFileSync(pj, JSON.stringify([...old.filter(o => !meta.some(m => m.id === o.id)), ...meta], null, 1));
await b.close();
