"""How far apart are the characters? Prints median pitch, brightness and rasp per clip."""
import sys, numpy as np, soundfile as sf
for f in sys.argv[1:]:
    x, sr = sf.read(f); N = 1200; F = []; C = []; V = []
    for i in range(0, len(x) - N, N // 2):
        s = x[i:i + N] * np.hanning(N)
        if np.sqrt((s ** 2).mean()) < .012: continue
        a = np.correlate(s, s, 'full')[N - 1:]; lo, hi = sr // 500, sr // 50; k = lo + a[lo:hi].argmax(); v = a[k] / a[0]; V.append(v)
        if v > .45: F.append(sr / k)
        S = np.abs(np.fft.rfft(s)) ** 2; C.append((S * np.fft.rfftfreq(N, 1 / sr)).sum() / S.sum())
    print(f.split('/')[-1], f'pitch {np.median(F) if F else 0:.0f} Hz  bright {np.median(C):.0f} Hz  voiced {np.mean(V):.2f}  peak {np.abs(x).max():.2f} len {len(x)/sr:.1f}')
