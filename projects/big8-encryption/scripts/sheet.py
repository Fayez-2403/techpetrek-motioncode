"""Contact sheet of stills: python -X utf8 -I scripts/sheet.py <dir> <out.jpg> [cols]"""
import sys, pathlib
from PIL import Image, ImageDraw
fs = sorted(pathlib.Path(sys.argv[1]).glob('t*.png')); cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5
ims = [Image.open(f).convert('RGB') for f in fs]; w, h = ims[0].size; tw, th = w // 2, h // 2
rows = (len(ims) + cols - 1) // cols; S = Image.new('RGB', (cols * tw, rows * (th + 24)), '#111'); d = ImageDraw.Draw(S)
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = (i % cols) * tw, (i // cols) * (th + 24); S.paste(im.resize((tw, th)), (x, y + 24)); d.text((x + 6, y + 5), f.stem, fill='#ff0')
S.save(sys.argv[2], quality=88)
