"""FOR PHONE SPEAKERS. A phone plays almost nothing under 300 Hz, and most of the dread lives there. `glow` lifts a copy of the recording two octaves, blurs it in a hall and lays it
very low over the original: the same line, at the same moment, where a speaker can say it. On headphones it is a shimmer; the bass is still the bass.
  python speaker.py file ...     share under 300 Hz, level, level of what a phone can play"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import *; from scipy.signal import butter, sosfiltfilt
_H = butter(6, 300, 'high', fs=SR, output='sos')
def heard(x): return np.sqrt((sosfiltfilt(_H, x.mean(1)) ** 2).mean()) + 1e-9
def lift(x, semis): # up, without getting faster
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', f'rubberband=pitch={2 ** (semis / 12):.6f}:transients=smooth:window=long', '-f', 'f32le', '-'], input=x.astype('f4').tobytes(), stdout=subprocess.PIPE, check=True).stdout
    y = np.frombuffer(p, 'f4').astype('f8').reshape(-1, 2)[:len(x)]; return np.vstack([y, np.zeros((len(x) - len(y), 2))])
def glow(y, more, loop=True, semis=(24, 12)): # more: how many dB a phone should gain
    n = len(y); pad = min(n, 4 * SR); x = np.vstack([y[-pad:], y, y[:pad]]) if loop else np.vstack([np.zeros((pad, 2)), y, np.zeros((pad, 2))])
    e = 0
    for s in semis: z = filt(filt(lift(filt(x, 'low', 1400), s), 'high', 320), 'low', 3200); e = e + z / (np.sqrt((z ** 2).mean()) + 1e-9)
    e = hall(e, 2.2, .45, 4500)[pad:pad + n]; h = heard(y); e = e / heard(e) * h * np.sqrt(10 ** (more / 10) - 1); return y + e
def knock(y, more): # for one sound: the overtones of the thump itself
    e = filt(filt(np.tanh(y / (np.abs(y).max() + 1e-9) * 9), 'high', 320), 'low', 1800); return y + e / heard(e) * heard(y) * np.sqrt(10 ** (more / 10) - 1)
if __name__ == '__main__':
    for f in sys.argv[1:]: x = load(f); a, b = (x.mean(1) ** 2).mean(), heard(x) ** 2; print(f"{f.split('/')[-1]:26s} under 300 Hz {100 * (1 - b / a):3.0f}%   level {10 * np.log10(a):6.1f}   on a phone {10 * np.log10(b):6.1f}")
