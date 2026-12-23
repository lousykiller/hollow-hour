"""Plays a written score on sampled orchestral instruments (MuseScore General, MIT/CC0) and mixes it. No network, no credits.
A part is (instrument, notes, mix): notes = [(beat, length, midi, velocity 0..1), ...]."""
import os, subprocess, tempfile, hashlib
import numpy as np, mido
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100
FONT = '/usr/share/sounds/sf2/MuseScore_General_Full.sf2'
PROG = dict(piano=0, honky=3, celesta=8, glock=9, box=10, vibes=11, bells=14, reed=20, organ=19, accordion=21, violin=40, viola=41, cello=42, bass=43, trem=44, pizz=45, harp=46, timp=47,
            strings=48, slow=49, choir=52, oohs=53, trumpet=56, trombone=57, tuba=58, muted=59, horn=60, brass=61, oboe=68, bassoon=70, clarinet=71, flute=73, whistle=78, pad=88, halo=94, harpsi=6, drums=-1, synbass=38, epiano=5, syn=81, polysyn=90)
CACHE = os.environ.get('MUSIC_CACHE', '/tmp/hh-music'); os.makedirs(CACHE, exist_ok=True)

def play(inst, notes, bpm, secs, bend=None):
    """One dry stereo part. bpm is a number or [(beat, bpm), ...]."""
    tempo = [(0, bpm)] if not isinstance(bpm, list) else bpm
    key = hashlib.sha1(repr((inst, notes, tempo, secs, FONT)).encode()).hexdigest()[:16]; f = f'{CACHE}/{key}.npy'
    if os.path.exists(f): return np.load(f)
    T = 960; m = mido.MidiFile(ticks_per_beat=T); tr = mido.MidiTrack(); m.tracks.append(tr); ch = 9 if inst == 'drums' else 0
    ev = [(int(b * T), 0, mido.MetaMessage('set_tempo', tempo=int(mido.bpm2tempo(v)))) for b, v in tempo]
    if ch == 0: ev.append((0, 1, mido.Message('program_change', program=PROG[inst], channel=0)))
    for b, d, n, v in notes:
        ev += [(int(b * T), 3, mido.Message('note_on', note=int(n), velocity=max(1, min(127, int(v * 127))), channel=ch)), (int((b + d) * T) - 1, 2, mido.Message('note_off', note=int(n), channel=ch))]
    ev.sort(key=lambda e: (e[0], e[1])); t = 0
    for a, _, msg in ev: msg.time = max(0, a - t); t = max(t, a); tr.append(msg)
    with tempfile.TemporaryDirectory() as d:
        m.save(d + '/a.mid')
        subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.6', '-r', str(SR), '-o', 'synth.dynamic-sample-loading=1', '-o', 'synth.polyphony=512', '-F', d + '/a.wav', '-T', 'wav', '-O', 's16', FONT, d + '/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        x = load(d + '/a.wav')
    n = int(secs * SR); x = np.pad(x, ((0, max(0, n - len(x))), (0, 0)))[:n]; np.save(f, x); return x

def load(f, ch=2): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], stdout=subprocess.PIPE, check=True).stdout, 'f4').astype('f8').reshape(-1, ch)
def save(f, x, *enc): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', *enc, f], input=x.astype('f4').tobytes(), check=True)
def filt(x, kind, hz, order=2): return sosfilt(butter(order, hz, kind, fs=SR, output='sos'), x, axis=0)
_ir = {}
def hall(x, secs=2.6, wet=.3, dark=4000, pre=.02):
    k = (secs, dark, pre)
    if k not in _ir:
        n = int(secs * 1.6 * SR); r = np.random.default_rng(5); ir = r.standard_normal((n, 2)) * np.exp(-6.9 * np.arange(n) / (secs * SR))[:, None]
        ir[:int(.004 * SR)] = 0; ir = filt(filt(ir, 'low', dark, 1), 'high', 140); ir = np.vstack([np.zeros((int(pre * SR), 2)), ir]); _ir[k] = ir / np.sqrt((ir ** 2).sum(0))
    w = np.stack([fftconvolve(x[:, c], _ir[k][:, c])[:len(x)] for c in (0, 1)], 1); return x * (1 - wet * .5) + w * wet
def wow(x, cents=12, hz=.7, seed=1):
    """A tired mechanism: pitch drifts slowly and never quite repeats."""
    n = len(x); t = np.arange(n) / SR; r = np.random.default_rng(seed); p = r.uniform(0, 6.28, 3)
    dev = (np.sin(2 * np.pi * hz * t + p[0]) + .6 * np.sin(2 * np.pi * hz * 2.37 * t + p[1]) + .8 * np.sin(2 * np.pi * hz * .31 * t + p[2])) * cents / 2.4
    pos = np.cumsum(2 ** (dev / 1200)); pos = np.clip(pos - pos[0], 0, n - 1); return np.stack([np.interp(pos, np.arange(n), x[:, c]) for c in (0, 1)], 1)
def pan(x, p): l, r = np.cos((p + 1) * np.pi / 4) * 1.414, np.sin((p + 1) * np.pi / 4) * 1.414; m = x.mean(1); return np.stack([(x[:, 0] * .5 + m * .5) * l, (x[:, 1] * .5 + m * .5) * r], 1)
def gram(x, seed=3):
    """A shellac record: narrow, crackling, slightly off speed."""
    y = filt(filt(wow(x, 9, .55, seed), 'high', 260), 'low', 3400); y = np.tanh(y / (np.abs(y).max() + 1e-9) * 1.8) * .5; n = len(y); r = np.random.default_rng(seed)
    c = np.zeros(n); i = r.integers(0, n, n // 5200); c[i] = r.normal(0, .35, len(i)); c = filt(c[:, None], 'high', 1200) + filt(r.normal(0, .012, (n, 1)), 'band', [500, 5000]); return y + c * .35
def swellin(n, a, b): e = np.ones(n); a, b = int(a * SR), int(b * SR); e[:a] = np.linspace(0, 1, a) ** 2 if a else 1; e[n - b:] *= np.linspace(1, 0, b) ** 1.5 if b else 1; return e[:, None]
def loud(x, lufs=-18.):
    """Set integrated loudness, then catch peaks softly."""
    k = filt(filt(x, 'high', 60), 'high', 1500, 1) * .8 + filt(x, 'high', 60) * .75; b = int(.4 * SR); p = (k ** 2).sum(1); n = len(p) // b; e = p[:n * b].reshape(n, b).mean(1); g = e[e > e.max() * 1e-2]
    y = x * 10 ** ((lufs + .7 - 10 * np.log10(g.mean() + 1e-12)) / 20); a = np.abs(y); return np.where(a > .7, np.sign(y) * (.7 + .25 * np.tanh((a - .7) / .25)), y)
def mix(parts, bpm, secs, room=(2.6, .3, 4000)):
    """parts = [(inst, notes, dict(g, pan, wet, low, high, wow, gram)), ...] -> (full mix, {name: stem})"""
    from concurrent.futures import ThreadPoolExecutor
    def one(p):
        inst, notes, o = p; x = play(inst, notes, bpm, secs) * o.get('g', 1)
        if o.get('wow'): x = wow(x, o['wow'], o.get('wowhz', .7), len(notes))
        if o.get('low'): x = filt(x, 'low', o['low'])
        if o.get('high'): x = filt(x, 'high', o['high'])
        return hall(pan(x, o.get('pan', 0)), room[0], o.get('wet', room[1]), room[2])
    with ThreadPoolExecutor(4) as e: st = list(e.map(one, parts))
    return sum(st), st
