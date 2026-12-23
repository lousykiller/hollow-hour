"""python make.py MODEL VOICES OUTDIR LINES.json   LINES = [[id, who, text], ...]"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from cast import CAST; from fx import finish, SR
model, voices, out, lines = sys.argv[1:5]; os.makedirs(out, exist_ok=True); k = Kokoro(model, voices)
def style(b): t = sum(b.values()); return sum(k.get_voice_style(n) * (g / t) for n, g in b.items()).astype('f4')
for id, who, text in json.load(open(lines)):
    c = CAST[who]; lang = 'en-gb' if next(iter(c['voice']))[0] == 'b' else 'en-us'
    x, sr = k.create(text, voice=style(c['voice']), speed=c['speed'], lang=lang); assert sr == SR
    y = finish(c['fx'](np.asarray(x, 'f8'))); sf.write(f'{out}/{id}.wav', y, SR); print(id, who, f'{len(x)/SR:.1f}s -> {len(y)/SR:.1f}s', flush=True)
