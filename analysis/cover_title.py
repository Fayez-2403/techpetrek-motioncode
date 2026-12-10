"""Cover title over a clean 1080x1920 still: up to 3 centred pills (dark, accent, paper), each line fitted to the width.
    python analysis/cover_title.py <still.png> <out.png> "LINE 1" "LINE 2" "sub line" [--accent d97757] [--y 200]
(--y: top of the first pill; 262+ keeps the title inside the 3:4 profile-grid crop, y 240-1680; an empty "sub line" draws two pills)
"""
import sys
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
FONTS = Path(__file__).resolve().parents[1] / "projects/ai-factory-line/web/public/fonts"
args = [a for a in sys.argv[1:] if not a.startswith("--") and (sys.argv[sys.argv.index(a) - 1] not in ("--accent", "--y"))]; acc = sys.argv[sys.argv.index("--accent") + 1] if "--accent" in sys.argv else "d97757"
src, out, l1, l2, sub = args[:5]
im = Image.open(src).convert("RGB"); W, H = im.size; d = ImageDraw.Draw(im, "RGBA")
def arch(sz):
    f = ImageFont.truetype(str(FONTS / "Archivo-VF.ttf"), sz); f.set_variation_by_axes([900, 88]); return f
def fit(text, mk, sz, maxw):
    while True:
        f = mk(sz); b = d.textbbox((0, 0), text, font=f)
        if b[2] - b[0] <= maxw or sz < 20: return f
        sz -= 4
def pill(y, text, font, bg, fg, padx=40, pady=20):
    b = d.textbbox((0, 0), text, font=font); tw, th = b[2] - b[0], b[3] - b[1]; x = (W - tw) // 2
    d.rounded_rectangle((x - padx, y - pady, x + tw + padx, y + th + pady + 8), radius=34, fill=bg); d.text((x - b[0], y - b[1]), text, font=font, fill=fg)
    return y + th + pady * 2 + 8
a = tuple(int(acc[i:i + 2], 16) for i in (0, 2, 4))
y = int(sys.argv[sys.argv.index("--y") + 1]) if "--y" in sys.argv else 200
y = pill(y, l1, fit(l1, arch, 160, W - 150), (43, 42, 40, 238), (255, 255, 255)) + 16
y = pill(y, l2, fit(l2, arch, 160, W - 150), a + (246,), (255, 255, 255)) + 24
if sub: pill(y, sub, fit(sub, lambda s: ImageFont.truetype(str(FONTS / "Kalam-Bold.ttf"), s), 70, W - 140), (246, 240, 228, 238), (43, 42, 40), padx=30, pady=12)
im.save(out); print(out, im.size)
