// Every real-world number on the page lives here, with its source (see ASSETS.md for the full log).
// Km are cumulative sums of the stage distances in the route table of Wikipedia's "Leh–Manali Highway" (current route,
// via the Atal Tunnel); altitudes are from that table, or from the pass's own article infobox where one exists.
export const SRC = {
  highway: 'https://en.wikipedia.org/wiki/Leh%E2%80%93Manali_Highway',
  lachulung: 'https://en.wikipedia.org/wiki/Lachulung_La',
  taglang: 'https://en.wikipedia.org/wiki/Taglang_La',
  baralacha: 'https://en.wikipedia.org/wiki/Bara-lacha_la',
  rohtang: 'https://en.wikipedia.org/wiki/Rohtang_Pass',
  atal: 'https://en.wikipedia.org/wiki/Atal_Tunnel',
  more: 'https://en.wikipedia.org/wiki/More_plains',
};

export type Stop = { name: string; km: number; alt: number; pass?: boolean; label?: 'up' | 'down' | 'none' };
export const STOPS: Stop[] = [
  { name: 'Manali', km: 0, alt: 1950, label: 'down' },
  { name: 'Sissu', km: 41, alt: 3130, label: 'none' },
  { name: 'Tandi', km: 63, alt: 2570, label: 'none' },
  { name: 'Keylong', km: 71, alt: 3080, label: 'none' },
  { name: 'Jispa', km: 93, alt: 3310, label: 'down' },
  { name: 'Darcha', km: 99, alt: 3360, label: 'none' },
  { name: 'Zingzingbar', km: 124, alt: 4270, label: 'none' },
  { name: 'Baralacha La', km: 146, alt: 4850, pass: true, label: 'up' },
  { name: 'Sarchu', km: 179, alt: 4200, label: 'down' },
  { name: 'Lachulung La', km: 233, alt: 5059, pass: true, label: 'up' },   // 54 km north of Sarchu (its article)
  { name: 'Pang', km: 255, alt: 4650, label: 'down' },
  { name: 'More Plains', km: 259, alt: 4700, label: 'none' },               // highway article: "a plateau at 4,700 m", "a flat stretch of 40 km"
  { name: 'More Plains', km: 294, alt: 4700, label: 'none' },
  { name: 'Tanglang La', km: 321, alt: 5328, pass: true, label: 'up' },
  { name: 'Leh', km: 430, alt: 3500, label: 'down' },
];
export const ROUTE_KM = 430;      // the table's stage distances add up to 430 km (the article gives the highway as 428 km)

export type Day = { n: number; title: string; line: string; km: [number, number] };
export const DAYS: Day[] = [
  { n: 1, title: 'Manali', line: 'Arrive at 1,950 m. Fit the bikes, ride the valley.', km: [0, 0] },
  { n: 2, title: 'Rohtang Pass', line: 'Up to 3,978 m and back. Climb high, sleep low.', km: [0, 0] },
  { n: 3, title: 'Manali to Jispa', line: 'Through the 9.02 km Atal Tunnel. 93 km.', km: [0, 93] },
  { n: 4, title: 'Jispa', line: 'A rest day at 3,310 m by the Bhaga.', km: [93, 93] },
  { n: 5, title: 'Jispa to Sarchu', line: 'Over Baralacha La, 4,850 m. 86 km.', km: [93, 179] },
  { n: 6, title: 'Sarchu to Leh', line: 'Gata Loops, Lachulung La, More Plains, Tanglang La. 251 km.', km: [179, 430] },
  { n: 7, title: 'Leh', line: 'Rest at 3,500 m. The bikes get serviced.', km: [430, 430] },
  { n: 8, title: 'Leh to Upshi', line: 'Down the Indus valley and back.', km: [430, 430] },
  { n: 9, title: 'Leh', line: 'Hand back the keys. Fly out.', km: [430, 430] },
];

// Scroll progress (0..1 through the pinned itinerary) -> km ridden, with holds on the days spent in one place.
const SEGS: [number, number, number, number][] = [   // [p0, p1, km0, km1]
  [0.0, 0.1, 0, 0], [0.1, 0.3, 0, 93], [0.3, 0.37, 93, 93], [0.37, 0.53, 93, 179], [0.53, 0.93, 179, 430], [0.93, 1.0, 430, 430],
];
export function kmAt(p: number) {
  for (const [a, b, k0, k1] of SEGS) if (p <= b) return k0 + (k1 - k0) * Math.min(1, Math.max(0, (p - a) / (b - a)));
  return ROUTE_KM;
}
export function dayAt(p: number) {
  if (p < 0.05) return 1; if (p < 0.1) return 2; if (p < 0.3) return 3; if (p < 0.37) return 4; if (p < 0.53) return 5;
  if (p < 0.93) return 6; if (p < 0.955) return 7; if (p < 0.98) return 8; return 9;
}
export function altAt(km: number) {
  for (let i = 1; i < STOPS.length; i++) {
    const a = STOPS[i - 1], b = STOPS[i];
    if (km <= b.km) return a.alt + (b.alt - a.alt) * ((km - a.km) / Math.max(1e-6, b.km - a.km));
  }
  return STOPS[STOPS.length - 1].alt;
}

export const DEPARTURES = [
  ['12 Jun', '20 Jun 2027'], ['26 Jun', '4 Jul 2027'], ['10 Jul', '18 Jul 2027'],
  ['7 Aug', '15 Aug 2027'], ['21 Aug', '29 Aug 2027'], ['4 Sep', '12 Sep 2027'],
];
