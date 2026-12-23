# python3 tools/sheet.py out.png cols a.png b.png ...  -> contact sheet with file names
import sys, os
from PIL import Image, ImageDraw
out, cols, fs = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
W = int(os.environ.get('W', 640)); ims = [Image.open(f).convert('RGB') for f in fs]
h = int(W * ims[0].height / ims[0].width); rows = -(-len(ims) // cols); s = Image.new('RGB', (cols * W, rows * h))
d = ImageDraw.Draw(s)
for i, im in enumerate(ims):
    x, y = i % cols * W, i // cols * h; s.paste(im.resize((W, h)), (x, y)); d.text((x + 6, y + 4), os.path.basename(fs[i])[:-4], fill=(255, 255, 0))
s.save(out)
