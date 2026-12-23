"""Loop seam check: is the join any rougher than the rest of the piece?  python seam.py key ..."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bake import *
import json
d = json.load(open(OUT + '/index.json'))
def score(k):
    f, a, b = d['tracks'][k][:3]
    if not a: return
    x = load(f'{OUT}/{f}'); y = x[int(a * SR):int(b * SR)]; z = np.vstack([y[-SR:], y[:SR]]); S = lambda v: np.log1p(100 * np.abs(np.fft.rfft(v[:, 0][:len(v) // 1024 * 1024].reshape(-1, 1024) * np.hanning(1024), axis=1)))
    w = lambda v: np.abs(np.diff(S(v), axis=0)).mean(1); mid = SR // 1024; j = w(z)[mid - 2:mid + 2].max(); rest = w(y); step = np.abs(y[0] - y[-1]).max()
    return f'{k:12s} join {j:.2f}  typical {np.median(rest):.2f}  worst inside {np.percentile(rest,99):.2f}  step {step:.3f}  true peak {np.abs(x).max():.2f}  {"OK" if j <= np.percentile(rest, 99.5) and step < .12 else "ROUGH"}'
for k in sys.argv[1:] or d['tracks']: print(score(k) or k + ' (not a loop)')
