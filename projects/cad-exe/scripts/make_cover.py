"""Cover: a clean (nocap) 1080x1920 still of the real house over the real plan + the brief's title, a yellow FREE TOOLS tag
and the Techpe Trek logo bottom-right. python -P scripts/make_cover.py <still.png> post/cover.png"""
import sys, pathlib
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[1]; F = ROOT / 'web/public/fonts'
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1080, 1920), Image.LANCZOS)
W, H = im.size; d = ImageDraw.Draw(im, 'RGBA')
def font(sz, wght=800):
    f = ImageFont.truetype(str(F / 'Archivo-VF.ttf'), sz)
    try: f.set_variation_by_axes([wght, 80])   # Weight, Width (condensed)
    except Exception: pass
    return f
# a paper band behind the title (solid backing, channel rule for light looks)
d.rounded_rectangle((60, 230, W - 60, 640), 28, fill=(244, 241, 232, 242))
def centred(y, text, f, fill):
    w = d.textlength(text, font=f); d.text(((W - w) / 2, y), text, font=f, fill=fill)
ink = (30, 36, 48)
centred(270, 'AI FOR MECHANICAL', font(86), ink)
centred(368, '& CIVIL ENGINEERS', font(86), ink)
# SKETCH → CAD MODEL with a yellow highlighter stroke under it
f2 = font(70, 700); t2 = 'SKETCH → CAD MODEL'; w2 = d.textlength(t2, font=f2); x2 = (W - w2) / 2
d.rectangle((x2 - 14, 498, x2 + w2 + 14, 578), fill=(255, 212, 59, 255)); d.text((x2, 494), t2, font=f2, fill=ink)
# yellow FREE TOOLS tag, tilted like a sticker
tag = Image.new('RGBA', (420, 130), (0, 0, 0, 0)); td = ImageDraw.Draw(tag)
td.rounded_rectangle((6, 6, 414, 124), 18, fill=(255, 212, 59, 255), outline=ink, width=5)
ft = font(66, 900); tw = td.textlength('FREE TOOLS', font=ft); td.text(((420 - tw) / 2, 22), 'FREE TOOLS', font=ft, fill=ink)
tag = tag.rotate(-6, expand=True, resample=Image.BICUBIC)
sh = Image.new('RGBA', tag.size, (0, 0, 0, 0)); sh.putalpha(tag.split()[3].point(lambda a: a * 0.35)); sh = sh.filter(ImageFilter.GaussianBlur(8))
im.paste((0, 0, 0), (W - tag.width - 50 + 8, 670 + 10), sh); im.paste(tag, (W - tag.width - 50, 670), tag)
# logo bottom-right (above the IG UI strip)
logo = Image.open(ROOT / 'web/public/brand/techpe-trek.jpg').convert('RGB'); s = 170 / logo.height
logo = logo.resize((int(logo.width * s), 170), Image.LANCZOS)
m = Image.new('L', logo.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, logo.width - 1, logo.height - 1), 26, fill=255)
im.paste(logo, (W - logo.width - 60, H - logo.height - 330), m)
im.save(out); print(out, im.size)
