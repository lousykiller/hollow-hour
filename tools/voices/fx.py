"""Character voice effects. Everything works on mono float arrays at 24 kHz."""
import subprocess, numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve
SR = 24000

def ff(x, chain):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', chain + f',aresample={SR}', '-f', 'f32le', '-ac', '1', '-'],
                       input=x.astype('f4').tobytes(), stdout=subprocess.PIPE, check=True)
    return np.frombuffer(p.stdout, 'f4').astype('f8').copy()

def body(x, size=1.0, pitch=0.0, tempo=1.0):
    """size: shorter throat above 1, bigger creature below 1 (moves pitch and tone together). pitch: semitones, tone kept."""
    c = []
    if size != 1: c.append(f'asetrate={int(SR * size)},aresample={SR}'); 
    c.append(f'rubberband=pitch={2 ** (pitch / 12):.5f}:tempo={tempo / size:.5f}:formant=preserved:pitchq=quality')
    return ff(x, ','.join(c))

def band(x, lo=None, hi=None, order=4):
    if lo: x = sosfilt(butter(order, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(order, hi, 'low', fs=SR, output='sos'), x)
    return x

def ring(x, modes, decay=0.05):
    """Metal or glass around the voice: each mode is (Hz, gain)."""
    n = int(SR * decay * 6); t = np.arange(n) / SR; ir = np.zeros(n)
    for f, g in modes: ir += g * np.sin(2 * np.pi * f * t) * np.exp(-t / (decay * (300 / f) ** 0.3))
    y = fftconvolve(x, ir)[:len(x) + n]; return y / (np.abs(y).max() + 1e-9) * np.abs(x).max()

def room(x, secs=1.2, wet=0.3, dark=3500, pre=0.015, seed=3):
    r = np.random.default_rng(seed); n = int(SR * secs); t = np.arange(n) / SR
    ir = band(r.standard_normal(n) * np.exp(-6.9 * t / secs), 160, dark, 2); ir /= np.sqrt((ir ** 2).sum())
    w = np.concatenate([np.zeros(int(pre * SR)), fftconvolve(x, ir)]); y = np.zeros(len(w)); y[:len(x)] = x
    return y + wet * w

def swell(x, secs=0.9, wet=0.5):
    """Reverb that arrives BEFORE the word."""
    n = int(secs * SR); lead = np.concatenate([np.zeros(n), x])
    w = room(lead[::-1], secs * 1.6, 1, 4000)[::-1]; y = np.zeros(len(w)); y[-len(lead):] = lead
    return y + wet * w

def drive(x, k=2.0): m = np.abs(x).max() + 1e-9; return np.tanh(k * x / m) / np.tanh(k) * m
def pad(x, n): return np.concatenate([x, np.zeros(max(0, n - len(x)))])
def mix(*parts):
    """parts: (signal, gain, delay seconds)"""
    n = max(len(s) + int(d * SR) for s, g, d in parts); y = np.zeros(n)
    for s, g, d in parts: i = int(d * SR); y[i:i + len(s)] += g * s
    return y

def whisper(x, breath=1.0, order=22):
    """Rebuild speech from its mouth shape with noise in place of the vocal cords: a true whisper of any voice."""
    r = np.random.default_rng(5); N, H = 720, 180; w = np.hanning(N); y = np.zeros(len(x) + N); x = np.concatenate([x, np.zeros(N)])
    pre = lfilter([1, -0.9], [1], x)
    for i in range(0, len(x) - N, H):
        f = pre[i:i + N] * w; e = np.sqrt((f ** 2).mean())
        if e < 1e-5: continue
        ac = np.correlate(f, f, 'full')[N - 1:N + order]; ac[0] *= 1.0005
        R = ac[np.abs(np.subtract.outer(np.arange(order), np.arange(order)))]
        a = np.linalg.solve(R + 1e-9 * np.eye(order), ac[1:order + 1])
        o = lfilter([1], np.concatenate([[1], -a]), r.standard_normal(N)); o *= e / (np.sqrt((o ** 2).mean()) + 1e-9)
        y[i:i + N] += o * w * breath
    return y[:len(x) - N]

def ticks(n, bpm=120, gain=0.05, f=2600):
    y = np.zeros(n); k = 0
    for i in range(0, n, int(SR * 60 / bpm)):
        t = np.arange(int(0.03 * SR)) / SR; s = np.sin(2 * np.pi * (f if k % 2 else f * 0.72) * t) * np.exp(-t * 260); m = min(len(s), n - i); y[i:i + m] += gain * s[:m]; k += 1
    return y

def finish(x, peak=0.89, rms=0.11):
    x = band(x, 45); v = x[np.abs(x) > 0.02 * np.abs(x).max()]; x = x * rms / (np.sqrt((v ** 2).mean()) + 1e-9)
    a = np.abs(x).max(); x = np.tanh(x / peak) * peak if a > peak else x
    f = int(0.012 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); return x
