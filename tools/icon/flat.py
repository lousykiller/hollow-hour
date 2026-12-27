# Takes the see-through layer out of the app icons (iOS wants none) and makes icon-180 small enough to sit inside the page (tools/build.mjs puts it there).
from PIL import Image
for n in ('180', '192', '512', 'round', 'tab'):
    f = f'public/icon-{n}.png'; im = Image.open(f).convert('RGB')
    if n == '180': im = im.quantize(256, method=Image.Quantize.MEDIANCUT, kmeans=8, dither=Image.Dither.FLOYDSTEINBERG)
    im.save(f, optimize=True)
