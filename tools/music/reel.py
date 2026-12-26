"""Cuts a film score take into sections that score.js may deal out in any order: finds the tempo and the downbeats, makes every section exactly as long as the next, puts the
recorded quiet in, and lays the five notes over it on real recorded single notes (score_takes.py). Used by bake.py.  python reel.py who ... writes clips to the cache."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import *; from theme import MOTIF; from gen import RAW; import score_takes as st, glob, json, librosa
PICK = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/picks.json'))
def raw(k): return f'{RAW}/{PICK[k]}' if k in PICK else sorted(glob.glob(f'{RAW}/{k}-*.mp3'), key=os.path.getmtime)[-1]
H = 128
def onsets(x, lo=None): m = x.mean(1).astype('f4'); return librosa.onset.onset_strength(y=(filt(m[:, None], 'low', lo)[:, 0].astype('f4') if lo else m), sr=SR, hop_length=H)
def tempo(o, bpm): # by how well the onsets line up with themselves many beats later
    o = o - o.mean(); n = len(o); f = np.fft.rfft(o, 2 * n); ac = np.fft.irfft(f * np.conj(f))[:n]; ac /= np.arange(n, 0, -1); best = max((sum(np.interp(b * 60 / T * SR / H, np.arange(n), ac) for b in (4, 8, 16, 24, 32)), T) for T in np.arange(bpm * .96, bpm * 1.04, .02)); return best[1]
def cuts(x, k): # where the sections start: one tempo and one downbeat for the whole take, then a small nudge for each section
    bpm, beats, _, sec, *_ = st.S[k]; many = len(sec); o = onsets(x) / (onsets(x).std() + 1e-9) + onsets(x, 180) / (onsets(x, 180).std() + 1e-9); T = tempo(o[int(6 * SR / H):int(36 * SR / H)], bpm); per = 60 / T; tt = np.arange(len(o)) * H / SR
    comb = lambda a, step=1, n=beats: np.mean([np.interp(a + b * per + np.array([-.012, 0, .012]), tt, o).max() for b in range(0, n, step)]); N = many * beats
    ph = max(np.arange(0, per, .004), key=lambda a: comb(a, 1, N)); bar = 3 if beats % 4 else 4; ph = max([ph + j * per for j in range(bar)], key=lambda a: comb(a, bar, N)); ph -= bar * per * (ph > 2.5 * per); at = []
    for i in range(many):
        a = ph + i * beats * per; a += bar * per * (a < 0); at.append(max(a + np.arange(-.04, .041, .004), key=lambda q: comb(max(0, q)) if q >= 0 else -9))
    return at, per * beats
def resize(x, n): p = np.linspace(0, len(x) - 1, n); return np.stack([np.interp(p, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
_n = {}
def single(inst): # the two recordings of one note, trimmed to where it has bloomed, with their true pitch
    if inst not in _n:
        r = []
        for f in sorted(glob.glob(f'{RAW}/note-{inst}-*.mp3')):
            x = load(f); m = x.mean(1).astype('f4'); c = f'{CACHE}/{os.path.basename(f)}.pitch.npy'
            if not os.path.exists(c): np.save(c[:-4] + f'.{os.getpid()}.npy', librosa.pyin(m, fmin=40, fmax=2500, sr=SR, frame_length=4096)[0]); os.replace(c[:-4] + f'.{os.getpid()}.npy', c) # slow, so once
            f0 = np.load(c); q = f0[~np.isnan(f0)]; c = np.median(q); q = q[np.abs(np.log2(q / c)) < .1]; e = np.sqrt(np.convolve(m ** 2, np.ones(2205) / 2205, 'same')); a = int(np.flatnonzero(e > .5 * np.percentile(e, 90))[0]); mid = 69 + 12 * np.log2(np.median(q) / 440)
            if inst == 'box' and len(q) < .3 * len(f0) or inst == 'box' and mid < 70: continue
            r.append((x[max(0, a - 400):] / (e.max() + 1e-9) * .2, mid))
        _n[inst] = r
    return _n[inst]
def play5(inst, notes, secs): # notes: (seconds, length, midi, loudness)
    n = int(secs * SR); y = np.zeros((n + 4 * SR, 2)); r = np.random.default_rng(4)
    for t, d, m, v in notes:
        for j, (x, mid) in enumerate(single(inst)):
            k = 2 ** ((m - mid + r.normal(0, .05)) / 12); L = int((d + .35) * SR); p = np.arange(L) * k; p = np.where(p < len(x) - 1, p, len(x) - 1); z = np.stack([np.interp(p, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1); u = np.arange(L) / SR
            z = z * np.minimum(1, u / .012)[:, None] * np.where((u < d) | (inst == 'box'), 1, np.exp(-(u - d) * 11))[:, None] * v; i = max(0, int((t + j * .011 + r.uniform(0, .008)) * SR)); y[i:i + L] += z
    y = hall(y, 2.4, .4, 5500); return y[:n]
UPS = dict(choir=0, horns=0, brass=-24, organ=-24, violins=12, box=24)
# who carries the tune in each section: (instrument, gap in beats, first beat, times, how loud). Order: run, near, gone, upon, harder, near again
LINE = dict(
 hush=[[('horns', 2, 0, 1, .8)], [('choir', 1, 0, 2, .9), ('violins', 1, 1, 2, .6)], [], [('choir', 2, 0, 1, 1), ('brass', 2, 0, 1, .9)], [('choir', 2, 0, 1, 1), ('horns', 2, 0, 1, .9), ('brass', 2, 0, 1, .8)], [('choir', 2, 0, 1, .9), ('horns', 2, 1, 1, .6)]],
 suet=[[('brass', 2, 0, 1, 1)], [('horns', 1, 0, 2, .9), ('brass', 1, 1, 2, .8)], [], [('brass', 2, 0, 1, 1), ('horns', 2, 0, 1, .8)], [('brass', 2, 0, 1, 1), ('horns', 2, 0, 1, .9), ('violins', 2, 0, 1, .5)], [('horns', 2, 0, 1, 1)]],
 wren=[[('box', 2, 0, 1, 1)], [('box', 1, 0, 2, 1), ('violins', 1, 1, 2, .7)], [('box', 3, 1, 1, .9)], [('box', 2, 0, 1, 1), ('violins', 2, 0, 1, .9), ('horns', 2, 0, 1, .7)], [('box', 2, 0, 1, 1), ('horns', 2, 0, 1, 1), ('brass', 2, 0, 1, .7)], [('violins', 2, 0, 1, 1)]],
 arms=[[('organ', 2, 0, 1, 1)], [('organ', 1, 0, 2, 1), ('horns', 1, 1, 2, .8)], [], [('organ', 2, 0, 1, 1), ('horns', 2, 0, 1, 1)], [('organ', 2, 0, 1, 1), ('horns', 2, 0, 1, .9), ('choir', 2, 0, 1, .9), ('brass', 2, 0, 1, .7)], [('horns', 2, 0, 1, 1), ('organ', 2, 0, 1, .8)]])
LEVEL = (-3, -1.5, -10, 0, .8, -1); TAKE = (0, 1, None, 3, 4, 2)
def rms(x): return np.sqrt((x ** 2).mean()) + 1e-9
def reel(k, tune=.5, sections=6): # the game gets the first five; the sixth, near again, is for listening
    bpm, beats, *_ = st.S[k]; b = 60 / bpm; n = int(round(beats * b * SR)); x = load(raw('s-' + k)); at, d = cuts(x, k); out = []
    for i in range(sections):
        if TAKE[i] is None:
            z = load(raw('g-' + k)); z = z[int(.25 * SR):][:n]; z = np.vstack([z, np.zeros((max(0, n - len(z)), 2))]); f = LINE[k][i]
        else: a = at[TAKE[i]]; z = resize(x[int(a * SR):int((a + d) * SR)], n); f = LINE[k][i]
        z = z / rms(z) * .1; e = np.ones(n)
        if f:
            v = 0
            for inst, gap, first, times, g in f:
                nt = [((first + r * beats / 2 + j * gap) * b, gap * b * (1.02 if j < 4 else 2.2), m + UPS[inst], 1 - .1 * (j % 2)) for r in range(times) for j, m in enumerate(MOTIF)]; w = play5(inst, nt, n / SR); v = v + w / rms(w) * .1 * g
            v = v / rms(v) * .1 * (tune if i != 2 else .8); loudest = np.convolve(np.abs(v).max(1), np.ones(4410) / 4410, 'same'); z = z * (1 - .3 * np.clip(loudest / (loudest.max() + 1e-9) * 1.5, 0, 1))[:, None] + v
        z = z / rms(z) * .1 * 10 ** (LEVEL[i] / 20); z[:180] *= np.linspace(0, 1, 180)[:, None]; z[-260:] *= np.linspace(1, 0, 260)[:, None]; out.append(z)
    print(k, 'tempo %.2f' % (60 * beats / d), 'starts', [round(float(a - i * d), 3) for i, a in enumerate(at)]); return np.vstack(out)
if __name__ == '__main__':
    for k in sys.argv[1:] or st.S: save(f'{CACHE}/reel-{k}.wav', loud(filt(reel(k), 'high', 32), -14.5))
