"""Cards for the bench, cut from the real page captures (assets/screenshots, 9 Dec 2026). A repo card = the page's own name row
+ its About text (phone layout), with a footer of URL, stars and licence from api.github.com. Receipt cards are plain crops.
    python -P scripts/prep_web.py"""
import json, pathlib
from PIL import Image, ImageDraw, ImageFont, ImageOps
ROOT = pathlib.Path(__file__).resolve().parents[1]; S = ROOT / 'assets/screenshots'; O = ROOT / 'web/public/shots'; O.mkdir(parents=True, exist_ok=True)
F = ImageFont.truetype(str(ROOT / 'web/public/fonts/Archivo-VF.ttf'), 36); F.set_variation_by_axes([650, 100])
REPOS = {   # id: (repo, stars, licence) from api.github.com, 9 Dec 2026
 'geminicli': ('google-gemini/gemini-cli', '109,814', 'Apache-2.0'), 'mujoco': ('google-deepmind/mujoco', '18,847', 'Apache-2.0'),
 'menagerie': ('google-deepmind/mujoco_menagerie', '4,539', 'per-model licences'), 'pigweed': ('pigweed-project/pigweed', '570', 'Apache-2.0'),
 'esp32': ('espressif/arduino-esp32', '17,922', 'LGPL-2.1'), 'tflm': ('tensorflow/tflite-micro', '3,184', 'Apache-2.0'),
 'mediapipe': ('google-ai-edge/mediapipe', '38,083', 'Apache-2.0'), 'ros2': ('ros2/ros2', '6,434', 'see repo'),
 'cartographer': ('cartographer-project/cartographer', '8,034', 'Apache-2.0'), 'robotics': ('google-gemini/robotics-samples', '126', 'Apache-2.0')}
def foot(im, text):
    c = Image.new('RGB', (im.width, im.height + 70), 'white'); c.paste(im, (0, 0)); d = ImageDraw.Draw(c)
    d.line([(30, im.height + 4), (im.width - 30, im.height + 4)], fill='#d0d7de', width=2); d.text((30, im.height + 16), text, font=F, fill='#57606a'); return c
def about_end(im, y0):
    """last row of the About description: dark text rows after y0, until the first row holding link blue or tag-pill blue"""
    px = im.convert('RGB').load(); last = y0
    for y in range(y0, min(im.height, y0 + 700)):
        dark = blue = 0
        for x in range(40, im.width - 40, 3):
            r, g, b = px[x, y]
            if r < 90 and g < 90 and b < 110: dark += 1
            if b > 180 and r < 120 and g < 170: blue += 1
            if (r, g, b) != (255, 255, 255) and 215 <= r <= 228 and g >= 240 and b >= 250: blue += 1
        if blue > 6: break
        if dark > 2: last = y
    return last
NL = {'cartographer': 4, 'esp32': 1, 'geminicli': 2, 'mediapipe': 2, 'menagerie': 2, 'mujoco': 2, 'pigweed': 1, 'robotics': 0, 'ros2': 2, 'tflm': 4}   # About lines, read off the captures
for k, (repo, st, lic) in REPOS.items():
    im = Image.open(S / f'm_{k}.png').convert('RGB')          # 1290 x 2796 (430 css x 3)
    name = im.crop((0, 478, 1290, 598)); about = im.crop((0, 800, 1290, 912 + 72 * NL[k] + 14)) if NL[k] else Image.new('RGB', (1290, 10), 'white')
    c = Image.new('RGB', (1290, name.height + about.height), 'white'); c.paste(name, (0, 0)); c.paste(about, (0, name.height))
    foot(c, f'github.com/{repo}  ·  {st} stars  ·  {lic}').save(O / f'{k}.jpg', quality=92); print(k, c.size)
R = {'geminicli_note': ('geminicli.png', (40, 40, 1380, 880), 'github.com/google-gemini/gemini-cli · README · 9 Dec 2026'),
     'cartographer_note': ('m_cartographer_find.png', (0, 230, 1290, 1000), 'github.com/cartographer-project/cartographer · README'),
     'cookbook_moved': ('cookbook.png', (590, 520, 1460, 1180), 'github.com/google-gemini/cookbook · 9 Dec 2026')}
for k, (f, box, t) in R.items(): foot(Image.open(S / f).convert('RGB').crop(box), t).save(O / f'{k}.jpg', quality=92); print(k)
for i, f in enumerate(sorted((ROOT.parent / '_dl_menagerie').glob('*.png'))):
    im = Image.open(f).convert('RGBA'); bg = Image.new('RGBA', im.size, 'white'); bg.alpha_composite(im); bg.convert('RGB').save(O / f'menagerie_{i}.jpg', quality=90)
json.dump(sorted(p.stem for p in (ROOT.parent / '_dl_menagerie').glob('*.png')), open(O / 'menagerie.json', 'w'))
