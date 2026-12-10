"""One timeline for the whole reel: verses, word times, English, tafsir, scenes and cuts.
    python -I scripts/data.py        -> web/public/timeline.json, SCENE_TIMINGS.json, out/*.events.json helper
Every on-screen text is read from the saved sources and asserted verbatim:
  - Arabic (Uthmani) + Sahih International: api.alquran.cloud, saved in projects/_dl_quran_23_84_89/alq_<ayah>.json
  - Tafsir Ibn Kathir (English, quran.com / QUL id 35) via spa5k/tafsir_api: projects/_dl_quran_23_84_89/ik_84.json
Word times are ElevenLabs Scribe's on the reference reel's own recitation (projects/_dl_C6Je6YtvE2Z/scribe.json).
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
Q = os.path.join(ROOT, '..', '_dl_quran_23_84_89')
REF = os.path.join(ROOT, '..', '_dl_C6Je6YtvE2Z')
FPS = 60
FRAMES = 1524                      # the reference: 762 frames at 30 fps = 25.40 s
AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'


def ar_num(n):
    return ''.join(AR_DIGITS[int(c)] for c in str(n))


def ayah(n):
    d = json.load(open(os.path.join(Q, f'alq_{n}.json'), encoding='utf-8'))['data']
    assert d[0]['edition']['identifier'] == 'quran-uthmani' and d[1]['edition']['identifier'] == 'en.sahih'
    return d[0]['text'], d[1]['text']


def tokens(ar):
    out = []
    for t in ar.split(' '):
        if t in ('ۚ', 'ۖ', 'ۗ', 'ۘ', 'ۙ', 'ۛ', 'ۜ'):     # a pause mark belongs to the word before it
            out[-1] += ' ' + t
        else:
            out.append(t)
    return out


# Scribe's word starts, in recitation order (23:89, then 23:84-87).
sc = [w for w in json.load(open(os.path.join(REF, 'scribe.json'), encoding='utf-8'))['words'] if w.get('type') == 'word']
starts = [round(w['start'], 2) for w in sc]
ends = [round(w['end'], 2) for w in sc]

TAFSIR = json.load(open(os.path.join(Q, 'ik_84.json'), encoding='utf-8'))['text']

# English: the Sahih International line split into pieces, each lit by the Arabic word it translates.
# Tafsir: a verbatim excerpt; "…" marks where we stop or start inside a sentence.
PLAN = [
    (89, [(0, 'They will say, "[All belongs] to Allah." '), (2, 'Say, "Then how are you deluded?"')],
     ('how can your minds accept the idea of worshipping others besides Him', '…', '…')),
    (84, [(0, 'Say, [O Muhammad], '), (1, '"To whom belongs '), (2, 'the earth '), (3, 'and whoever is in it, '), (5, 'if you should know?"')],
     ('Who is the Owner Who has created it and whatever is in it of animals, plants, fruits and all other kinds of creation?', '“', '”')),
    (85, [(0, 'They will say, "To Allah." '), (2, 'Say, "Then will you not remember?"')],
     ('that none should be worshipped except the Creator and Provider.', '…', '')),
    (86, [(0, 'Say, "Who is '), (2, 'Lord of '), (3, 'the seven heavens '), (5, 'and Lord of '), (6, 'the Great Throne?"')],
     ('Who is the Lord of the Great Throne, which is the highest of all created things?', '“', '”')),
    (87, [(0, 'They will say, "[They belong] to Allah." '), (2, 'Say, "Then will you not fear Him?"')],
     ('will you not fear His punishment for worshipping others besides Him and associating others with Him?', '…', '')),
]

ayahs, k = [], 0
for n, en_parts, (taf, pre, post) in PLAN:
    ar, en = ayah(n)
    toks = tokens(ar)
    assert ''.join(p for _, p in en_parts) == en, (n, en)             # English verbatim, nothing added or dropped
    assert taf in TAFSIR, n                                             # tafsir excerpt verbatim
    words = [{'ar': t, 't': starts[k + i], 'end': ends[k + i]} for i, t in enumerate(toks)]
    k += len(toks)
    ayahs.append({'n': n, 'ref': f"Al-Muʾminūn 23:{n}", 'num': ar_num(n), 'ar': ar, 'words': words,
                  'en': [{'w': w, 'text': p} for w, p in en_parts], 'en_full': en,
                  'tafsir': pre + taf + post, 'tafsir_raw': taf})
assert k == len(starts), (k, len(starts))                               # every recited word is on screen, in order

# Ayah blocks: each verse holds the screen from its first word until the next verse begins.
for i, a in enumerate(ayahs):
    a['f0'] = 0 if i == 0 else round(a['words'][0]['t'] * FPS)
    a['f1'] = FRAMES if i == len(ayahs) - 1 else round(ayahs[i + 1]['words'][0]['t'] * FPS)

# Scenes (frames). Cuts sit on a word onset; the orbit->earth seam is the sunrise flare, not a cut.
W = {a['n']: a['words'] for a in ayahs}
T = lambda t: round(t * FPS)
SCENES = [
    ('orbit', 0, T(W[84][0]['t']), '3D: night side of the Earth from orbit, the Milky Way core, the sun rises over the limb'),
    ('earth', T(W[84][0]['t']), T(W[85][0]['t']), '3D: pull back through the flare to the whole Earth, day half and night half'),
    ('earthrise', T(W[85][0]['t']), T(W[85][2]['t']), 'NASA Apollo 8 Earthrise AS08-14-2383 (match dissolve from the 3D Earth)'),
    ('saturn', T(W[85][2]['t']), T(W[86][0]['t']), 'NASA Cassini PIA17474 Jewel of the Solar System'),
    ('pillars', T(W[86][0]['t']), T(W[86][5]['t']), 'ESA/Webb weic2216b Pillars of Creation, tilt up'),
    ('m51', T(W[86][5]['t']), T(W[87][0]['t']), 'ESA/Hubble heic0506a Whirlpool Galaxy M51, push in'),
    ('deepfield', T(W[87][0]['t']), T(W[87][2]['t']), "ESA/Webb weic2209a Webb's First Deep Field, push in"),
    ('return', T(W[87][2]['t']), FRAMES, '3D: back to the Earth, arriving at the opening orbit (seamless loop)'),
]
scenes = [{'id': s, 'f0': a, 'f1': b, 'what': w} for s, a, b, w in SCENES]
cuts = [s['f0'] for s in scenes[2:]]            # hard cuts (the earthrise one is a 12-frame match dissolve)

TL = {'fps': FPS, 'frames': FRAMES, 'duration': FRAMES / FPS, 'ayahs': ayahs, 'scenes': scenes, 'cuts': cuts,
      'sunrise': 3.22, 'flash': [3.6, 4.32, 5.06],
      'credit': 'Tafsir Ibn Kathir'}
os.makedirs(os.path.join(ROOT, 'web', 'public'), exist_ok=True)
json.dump(TL, open(os.path.join(ROOT, 'web', 'public', 'timeline.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# SCENE_TIMINGS.json in the shared reel format (variants.reel.scenes).
json.dump({'fps': FPS, 'variants': {'reel': {'durationInFrames': FRAMES, 'scenes': [
    {'id': s['id'], 'start': round(s['f0'] / FPS, 3), 'end': round(s['f1'] / FPS, 3), 'from': s['f0'],
     'durationInFrames': s['f1'] - s['f0']} for s in scenes]}}},
    open(os.path.join(ROOT, 'SCENE_TIMINGS.json'), 'w'), indent=1)

# Exact cut events for look.py (its detector can miss soft space-to-space cuts).
ev = {'events': [{'type': 'cut', 'frame': c, 'label': s['id']} for c, s in zip(cuts, scenes[2:])]}
json.dump(ev, open(os.path.join(ROOT, 'out', 'cut_events.json'), 'w'), indent=1)

sys.stdout.reconfigure(encoding='utf-8')
for a in ayahs:
    print(a['n'], a['f0'], a['f1'], ' '.join(f"{w['ar']}@{w['t']}" for w in a['words']))
for s in scenes:
    print(f"{s['id']:10s} {s['f0']:5d} {s['f1']:5d}  {(s['f1'] - s['f0']) / FPS:5.2f} s")
