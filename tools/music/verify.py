"""Every finished piece must contain the five puzzle notes, in order and in tune. python verify.py"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check import *; import json
from bake import OUT, CACHE
# where the bare call sits: key: (first beat, gap in beats, bpm, start second)
AT = dict(**{'hush-hum': (.4, 2.6, 60)}, title=(4, 1.5, 60), **{'chase-hush': (0, 1, 144), 'hunt-strike': (0, 2, 120), 'waltz-alone': (1.4, 2.6, 60), 'chase-suet': (0, 2, 130), 'chase-wren': (0, 2, 168), 'chase-arms': (0, 2, 150)}, host=(16, 1.5, 104), kitchen=(0, 1.5, 80), nursery=(0, 1, 84), garden=(0, 1.5, 80), library=(48, 1.5, 112), odette=(36, 1.5, 72), workshop=(0, 1.5, 72), den=(0, 1, 100), suet=(0, 1.5, 112), nettle=(0, 1, 152), thorne=(48, 1.5, 176), waltz=(12, 2, 60), keeper=(0, 1.5, 132),
          lullaby=(0, 1.5, 69), letgo=(0, 1.5, 63), dawn=(0, 1.5, 76), credits=(0, 1, 176), safe=(9, 1, 66), hunt=(0, 2, 138), dread=(1, 5, 60), years=(0, 1, 62), **{'sig-' + w: (.05 / g, 1, 60 / g) for w, g in dict(host=.62, nettle=.55, thorne=.75, latch=.5, odette=.95, keeper=.9, gerald=.3, suet=.7).items()})
d = json.load(open(OUT + '/index.json'))['tracks']; bad = 0
for k, (b, g, bpm) in AT.items():
    f, a, z = d[k][:3]; x = load(f'{OUT}/{f}', 1)[:, 0][int(a * SR):int(z * SR)]; lo = 'C1' if k == 'dread' else 'C2'
    C = np.abs(librosa.cqt(x[:int((b + g * 8) * 60 / bpm * SR) + SR].astype('f4'), sr=SR, hop_length=H, fmin=librosa.note_to_hz(lo), n_bins=72)); C = np.vstack([np.zeros_like(C[:0]), C])
    base = 0 if k in ('kitchen', 'suet', 'chase-suet', 'keeper', 'workshop') else 24 if lo == 'C2' else 12; n = 0
    for j, m in enumerate(MOTIF):
        t = (b + j * g) * 60 / bpm; r = SR / H; w = g * 60 / bpm * .8; v = C[:, int((t + .05) * r):max(int((t + .05) * r) + 2, int((t + w) * r))].mean(1); n += any(i % 12 == m % 12 and v[i] > 1.2 * max(v[i - 1], v[min(71, i + 1)]) and v[i] > .1 * v[base:].max() for i in range(base, 71))
    bad += n < 5; print(f'{k:12s} {n}/5', '' if n == 5 else '<<<')
print('missing', bad)
