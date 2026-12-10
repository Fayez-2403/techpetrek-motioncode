// Links the captured site clips into public/clips (hard links: no extra disk) and slims each capture's tour log into
// src/reel/tours.json (per frame: cursor x, y in viewport fractions, and the click frames). Also pulls one still per
// clip (public/stills/<id>.jpg) at the time given in STILL_AT, for the hook deck and the CTA wall.
//   node scripts/sync_clips.mjs
import {existsSync, linkSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IDS = ['folio', 'relay', 'ink', 'haveli', 'barish', 'ride', 'chai',
  ...['portfolio', 'saas', 'blog', 'hotel', 'product', 'travel', 'cafe'].map((n) => `slop_niche_${n}`)];
const STILL_AT = {folio: 2.4, relay: 4.6, ink: 2.2, haveli: 2.15, barish: 4.0, ride: 2.5, chai: 2.2};
mkdirSync(path.join(ROOT, 'public/clips'), {recursive: true});
mkdirSync(path.join(ROOT, 'public/stills'), {recursive: true});
const tours = {};
for (const id of IDS) {
  const mp4 = path.join(ROOT, 'out/sites', `${id}.mp4`), log = path.join(ROOT, 'out/sites', id, 'tour_log.json');
  if (!existsSync(mp4) || !existsSync(log)) { console.log('missing', id); continue; }
  const dst = path.join(ROOT, 'public/clips', `${id}.mp4`);
  if (existsSync(dst)) rmSync(dst);
  linkSync(mp4, dst);
  const L = JSON.parse(readFileSync(log, 'utf8'));
  tours[id] = {fps: L.FPS, n: L.frames.length, dur: L.tour.duration,
    x: L.frames.map((f) => +f.x.toFixed(4)), y: L.frames.map((f) => +f.yv.toFixed(4)),
    c: L.frames.map((f, i) => (f.click ? i : -1)).filter((i) => i >= 0)};
  if (STILL_AT[id] !== undefined) {
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(STILL_AT[id]), '-i', mp4, '-frames:v', '1', '-q:v', '3',
      path.join(ROOT, 'public/stills', `${id}.jpg`)]);
  }
  console.log('ok', id, tours[id].n, 'frames');
}
writeFileSync(path.join(ROOT, 'src/reel/tours.json'), JSON.stringify(tours));
