"""Does a take really carry the tune? Compares it with the written notes: python check.py file.mp3 key
match: how closely its harmony follows the guide (1 = same, ~.3 = unrelated). call: how many of the five puzzle notes are heard, in each place the piece plays them."""
import sys, os, warnings; warnings.filterwarnings('ignore'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, librosa, songs, take
from synth import load, SR
from theme import MOTIF
H = 1024
def cq(x): return np.abs(librosa.cqt(x.astype('f4'), sr=SR, hop_length=H, fmin=librosa.note_to_hz('C2'), n_bins=72))
def chroma(C): c = np.stack([C[i::12].sum(0) for i in range(12)]); k = 9; c = np.stack([np.convolve(r, np.ones(k) / k, 'same') for r in c]); return c / (np.linalg.norm(c, axis=0) + 1e-9)
def calls(k):
    """beats at which the bare five notes are written in the melody parts: [(times of the five notes in beats)]"""
    out = set()
    for inst, notes, o in songs.S[k]['parts']:
        pc = {}
        for b, d, m, v in notes: pc.setdefault(round(b, 3), []).append((m, d))
        bs = sorted(pc)
        for i in range(len(bs) - 4):
            for gap in (1, 1.5):
                t = [round(bs[i] + j * gap, 3) for j in range(5)]
                if all(x in pc and any(m % 12 == MOTIF[j] % 12 for m, _ in pc[x]) for j, x in enumerate(t)) and len({[m for m, _ in pc[x] if m % 12 == MOTIF[j] % 12][0] // 12 for j, x in enumerate(t)}) == 1: out.add(tuple(t))
    return sorted(out)
def heard(C, times, spb, pcs):
    n = 0; r = SR / H
    for (t, p) in zip(times, pcs):
        a, b = int((t * spb + .04) * r), int((t * spb + min(.75, spb)) * r); v = C[:, a:max(a + 2, b)].mean(1); before = C[:, max(0, a - 6):max(1, a - 1)].mean(1)
        best = False
        for i in range(24, 71):
            if i % 12 == p % 12 and v[i] > 1.25 * max(v[i - 1], v[min(71, i + 1)]) and v[i] > .12 * v[24:].max(): best = True
        n += best
    return n
def report(f, k):
    s = songs.S[k]; spb = 60 / s['bpm']; g = load(f'{os.environ.get("MUSIC_CACHE", "/tmp/hh-music")}/{k}.guide.mp3', 1)[:, 0]; x = load(f, 1)[:, 0]; seg = take.plan(k)
    tiled = np.concatenate([g[int(a * SR):int((a + d) * SR)] for a, d in seg]); n = min(len(tiled), len(x)); C, G = cq(x[:n]), cq(tiled[:n]); a, b = chroma(C), chroma(G)
    m = (a * b).sum(0).mean(); off = (a * np.roll(b, 6, 0)).sum(0).mean(); res = []; t0 = 0
    for a0, d in seg[:-1]:
        for c in calls(k):
            if a0 - .01 <= c[0] * spb and c[-1] * spb < a0 + d: res.append(heard(C, [(q * spb - a0 + t0) / spb for q in c], spb, MOTIF))
        t0 += d
    e = [round(20 * np.log10(np.sqrt((x[i * 6 * SR:(i + 1) * 6 * SR] ** 2).mean()) + 1e-9)) for i in range(int(len(x) / 6 / SR))]
    return f'{k:9s} match {m:.2f} (wrong key {off:.2f})  call {res}  loudness {e}  {len(x)/SR:.1f}s'
if __name__ == '__main__': print(report(sys.argv[1], sys.argv[2]))
