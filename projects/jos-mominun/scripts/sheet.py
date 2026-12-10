"""Contact sheet of stills: python -I scripts/sheet.py <dir> [cols] -> <dir>/sheet.jpg (labels = file names)."""
import glob, os, site, sys
sys.path.append(site.getusersitepackages())
from PIL import Image, ImageDraw
d = sys.argv[1]; cols = int(sys.argv[2]) if len(sys.argv) > 2 else 4
fs = sorted(f for f in glob.glob(os.path.join(d, '*.png')) if not f.endswith('sheet.png'))
ims = [Image.open(f).convert('RGB') for f in fs]
w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols
sh = Image.new('RGB', (cols * w, rows * (h + 30)), (20, 20, 20)); dr = ImageDraw.Draw(sh)
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = (i % cols) * w, (i // cols) * (h + 30); sh.paste(im, (x, y + 30)); dr.text((x + 8, y + 8), os.path.basename(f), fill=(230, 230, 230))
sh.save(os.path.join(d, 'sheet.jpg'), quality=88); print(os.path.join(d, 'sheet.jpg'), sh.size)
