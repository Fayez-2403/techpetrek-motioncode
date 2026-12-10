// The seven sites, one beat each. Every time is found by a spoken word (ws), never typed as a number, so a re-voice moves
// the picture with it. Camera keys: beat seconds after the rip (d), the content point the camera centres (u, v in 0..1 of
// the site viewport), zoom z (1 = the whole window, 3.2 = the site's full height fills the frame) and roll r in degrees.
// Clip anchors: [reel second, clip second] pairs, linear between (rate 1), held before the first and after the last.
import { CAPS } from '../audio/words';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9-]/g, '');
/** reel second at which the nth `word` of narration line `line` starts */
export function ws(line: string, word: string, nth = 0): number {
  const hits = CAPS.filter((c) => c.line === line).flatMap((c) => c.words).filter((w) => norm(w.w) === norm(word));
  if (hits.length <= nth) throw new Error(`word "${word}" #${nth} not in ${line}`);
  return hits[nth].t0;
}

export interface CamKey { d: number; u: number; v: number; z: number; r?: number }
export interface Site {
  id: string; scene: string; line: string;
  slop: string;              // the niche's AI-slop twin clip id
  slopUrl: string;           // what the slop window's address bar says
  url: string;               // the real demo's address bar (carries the "demo site, fictional brand" small print)
  dark: boolean;             // the demo's own chrome colour
  rip: number;               // reel second of the rip (the tool's name)
  tool: string;              // tool tag: the name
  path: string;              // tool tag: the real repo path / registry components (mono)
  fact?: string;             // tool tag: one sourced fact (factcheck row in the comment)
  tagAt: number;             // reel second the tag lands
  clip: [number, number][];  // [reel s, clip s] anchors
  cam: CamKey[];
  roll: number;              // the window's own resting roll this beat (never pinned: each beat sits differently)
}

export const SITES: Site[] = [
  { id: 'folio', scene: 'folio', line: 's01', slop: 'slop_niche_portfolio', slopUrl: 'kabir-dev.ai-slop · our example',
    url: 'kabirrao.dev · demo site, fictional person', dark: true, rip: ws('s01', 'Aceternity'),
    tool: 'Aceternity UI', path: 'container-scroll-animation · 3d-card · lens', fact: 'free components · ui.aceternity.com', // F6
    tagAt: ws('s01', 'Aceternity'), clip: [[ws('s01', 'Aceternity'), 0]],
    // name fills (c 0-2.5) → scroll starts on "scroll karo" (c 2.5) → the Monsoon tablet straightens on "seedhi" (c 4-5.4)
    cam: [{ d: 0, u: 0.5, v: 0.5, z: 1.0 }, { d: 0.7, u: 0.33, v: 0.6, z: 1.75 }, { d: 2.0, u: 0.36, v: 0.62, z: 1.9 },
      { d: 3.0, u: 0.5, v: 0.62, z: 1.45 }, { d: 3.9, u: 0.5, v: 0.8, z: 1.5 }, { d: 4.7, u: 0.42, v: 0.55, z: 1.75 }],
    roll: -1.2 },
  { id: 'relay', scene: 'relay', line: 's02', slop: 'slop_niche_saas', slopUrl: 'aiflow.ai-slop · our example',
    url: 'relay.run · demo site, fictional startup', dark: true, rip: ws('s02', 'Magic'),
    tool: 'Magic UI', path: 'terminal · animated-beam · number-ticker', fact: '150+ open-source components · magicui.design', // F4
    tagAt: ws('s02', 'Magic'), clip: [[ws('s02', 'Magic'), 0]],
    // headline inks (c 0-1.1) → terminal types c 2.35-4.6 ("terminal" c 3.2) → scroll c 4.6-5.1 → beams fire c 5.18-7.15 ("beams" c 4.8)
    cam: [{ d: 0, u: 0.5, v: 0.5, z: 1.0 }, { d: 0.7, u: 0.38, v: 0.3, z: 1.8 }, { d: 2.4, u: 0.42, v: 0.33, z: 1.9 },
      { d: 3.1, u: 0.56, v: 0.7, z: 2.5 }, { d: 4.4, u: 0.6, v: 0.72, z: 2.6 }, { d: 5.1, u: 0.3, v: 0.62, z: 1.7 }, { d: 6.2, u: 0.34, v: 0.6, z: 2.0 }],
    roll: 1.0 },
  { id: 'ink', scene: 'ink', line: 's03', slop: 'slop_niche_blog', slopUrl: 'myblog.ai-slop · our example',
    url: 'ghatnotes.in · demo site, fictional blog', dark: false, rip: ws('s03', 'Meng'),
    tool: 'MengTo/Skills', path: 'web-design/animate-ink-landscapes', fact: '274 skills · MIT · github.com/MengTo/Skills', // F1 F2
    tagAt: ws('s03', 'Meng'), clip: [[ws('s03', 'Meng'), 0]],
    // the hero drawing inks itself (c 0-2.5) under "Meng To ki Skills repo, 274 skills" → scroll c 2.5-5 while the boats
    // drawing paints in, on "ink drawing scroll pe khud banti hai"
    cam: [{ d: 0, u: 0.5, v: 0.5, z: 1.0 }, { d: 0.7, u: 0.5, v: 0.68, z: 1.6 }, { d: 1.9, u: 0.42, v: 0.74, z: 2.2 },
      { d: 3.6, u: 0.78, v: 0.42, z: 2.1 }, { d: 4.8, u: 0.84, v: 0.3, z: 2.5 }],
    roll: -0.8 },
  { id: 'haveli', scene: 'haveli', line: 's04', slop: 'slop_niche_hotel', slopUrl: 'luxestay.ai-slop · our example',
    url: 'havelisarang.com · demo site, fictional hotel', dark: false, rip: ws('s04', 'usi'),
    tool: 'MengTo/Skills', path: 'web-design/design-neoclassical-pages', fact: 'neoclassical-ledger-ui · same repo',
    // clip starts 0.5 s after the rip: "Nine rooms," lands word by word into "badi heading" → ledger scroll under "kitaab jaise
    // fonts" → Summer click (c 3.3) and one more night (c 4.45) roll the sum on "ledger jaisi booking"
    tagAt: ws('s04', 'neoclassical'), clip: [[ws('s04', 'usi') + 0.5, 0]],
    cam: [{ d: 0, u: 0.5, v: 0.5, z: 1.0 }, { d: 0.7, u: 0.2, v: 0.42, z: 1.9 }, { d: 1.8, u: 0.36, v: 0.42, z: 1.55 },
      { d: 3.0, u: 0.58, v: 0.36, z: 2.3 }, { d: 4.3, u: 0.8, v: 0.62, z: 2.3 }],
    roll: 1.4 },
  { id: 'barish', scene: 'barish', line: 's05', slop: 'slop_niche_product', slopUrl: 'keypro.ai-slop · our example',
    url: 'barish.co · demo site, fictional product', dark: true, rip: ws('s05', 'Ye'),
    tool: 'MengTo/Skills', path: 'web-design/rain-on-controls', fact: 'refract-rain-glass · Three.js, no photo',
    tagAt: ws('s05', 'Ye'), clip: [[ws('s05', 'Ye'), 0]],
    // rain beads on the glass caps (c 0-2.5, "photo nahi, poora 3D") → B-A-R-I-S-H presses c 2.72-4.46 light the headline
    // letters while beads hold ("tikti hain") → the jolts drip them off ("phir gir jaati hain", c 4.64)
    cam: [{ d: 0, u: 0.5, v: 0.5, z: 1.0 }, { d: 0.6, u: 0.45, v: 0.56, z: 1.5 }, { d: 1.7, u: 0.4, v: 0.56, z: 2.4 },
      { d: 2.8, u: 0.4, v: 0.36, z: 1.6 }, { d: 4.3, u: 0.5, v: 0.62, z: 2.6 }],
    roll: -1.0 },
  { id: 'ride', scene: 'ride', line: 's06', slop: 'slop_niche_travel', slopUrl: 'wanderlust.ai-slop · our example',
    url: 'highpass.travel · demo site, fictional tours', dark: true, rip: ws('s06', 'endless'),
    tool: 'MengTo/Skills', path: '3d/endless-riding-parallax', fact: 'scroll-fisheye-dolly-zoom · Three.js',
    // clip from 0.6 s: the endless ride under "road kabhi khatam nahi hoti" → the scroll (c 3.0) lands on "scroll karo" and
    // the rider-locked fisheye widens 38 → 22 mm on "lens fisheye ban jaata hai" (wide framing so the bow reads)
    tagAt: ws('s06', 'endless'), clip: [[ws('s06', 'endless'), 0.6]],
    cam: [{ d: 0, u: 0.5, v: 0.5, z: 1.0 }, { d: 0.6, u: 0.42, v: 0.42, z: 1.5 }, { d: 1.6, u: 0.58, v: 0.62, z: 2.2 },
      { d: 2.6, u: 0.5, v: 0.5, z: 1.3 }, { d: 4.0, u: 0.45, v: 0.4, z: 1.55 }],
    roll: 0.8 },
  { id: 'chai', scene: 'chai', line: 's07', slop: 'slop_niche_cafe', slopUrl: 'brewbliss.ai-slop · our example',
    url: 'cafemehr.in · demo site, fictional café', dark: true, rip: ws('s07', 'particles'),
    tool: 'MengTo/Skills', path: '3d/hover-particle-dissolve', fact: 'Three.js particles, no video',
    // clip from 1.5 s: the pour finishes after the rip → the cursor sweep (c 2.45) lands on "cursor ghumao" → grains lift
    // into steam (c 2.45-4.5) on "chai bhaap ban ke udd jaati hai"
    tagAt: ws('s07', 'particles'), clip: [[ws('s07', 'particles'), 1.5]],
    cam: [{ d: 0, u: 0.5, v: 0.5, z: 1.0 }, { d: 0.6, u: 0.55, v: 0.5, z: 1.5 }, { d: 1.6, u: 0.75, v: 0.52, z: 2.3 }, { d: 3.0, u: 0.76, v: 0.42, z: 2.6 }],
    roll: -0.9 },
];
export const siteOf = (scene: string) => SITES.find((s) => s.scene === scene);
