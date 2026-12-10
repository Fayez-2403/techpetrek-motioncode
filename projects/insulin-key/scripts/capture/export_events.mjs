// Dump the machine model's own events (landings, stamps, keys, gates, stores, the pen) + the camera cuts for the score.
//   node scripts/capture/export_events.mjs   ->  audio/events.json
import {writeFileSync} from 'node:fs';
import path from 'node:path';
import {launch, ROOT} from './browser.mjs';
const b = await launch(); const p = await b.newPage();
await p.goto('http://127.0.0.1:54280/?w=540&h=960', {waitUntil: 'load'}); await p.waitForFunction('window.studioReady || window.studioError', {timeout: 120000});
const ev = await p.evaluate(() => ({ events: window.EVENTS, cuts: window.CUTS }));
writeFileSync(path.join(ROOT, 'audio/events.json'), JSON.stringify(ev));
const c = {}; ev.events.forEach((e) => (c[e[1]] = (c[e[1]] || 0) + 1)); console.log(JSON.stringify(c), 'cuts', ev.cuts.length);
await b.close();
