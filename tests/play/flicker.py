# python3 tests/play/flicker.py <folder from frames.mjs, or a video> [fps]: pictures that do not belong. A cut changes the picture and it stays changed; a glitch comes and goes.
import sys, json, glob, os, subprocess, numpy as np
W, H = 422, 195
def load(p):
    src = ['-pattern_type', 'glob', '-i', p + '/*.jpg'] if os.path.isdir(p) else ['-i', p]
    raw = subprocess.run(['ffmpeg', '-v', 'error', *src, '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
for p in sys.argv[1:]:
    a = load(p); log = json.load(open(p + '/log.json')) if os.path.exists(p + '/log.json') else [[i, i / 30, '', 0] for i in range(len(a))]; bad = []
    for i in range(1, len(a) - 1):
        l, m, r = a[i - 1], a[i], a[i + 1]; out = np.minimum(np.abs(m - l), np.abs(m - r)); same = np.abs(r - l); odd = (out > 28) & (same < out * 0.4) & (np.sign(m - l) == np.sign(m - r))
        B = odd[:H // 13 * 13, :W // 13 * 13].reshape(H // 13, 13, W // 13, 13).mean((1, 3)); bad.append((float(odd.mean()) * 100, i, float(B.max()), np.unravel_index(B.argmax(), B.shape)))
    med = np.median([b[0] for b in bad]); d = np.abs(np.diff(a, axis=0)).mean((1, 2))
    print(f'{p}: {len(a)} pictures, normal {med:.3f}% of the picture comes and goes in one frame')
    for b in sorted([b for b in bad if b[0] > max(0.8, med * 6)], key=lambda b: -b[0])[:14]: print(f'  ODD {b[0]:.1f}% at {log[b[1]][1]:.2f} s (picture {b[1]}, shot {log[b[1]][3]})')
    for b in sorted([b for b in bad if b[2] > 0.55 and b[0] <= max(0.8, med * 6)], key=lambda b: -b[2])[:10]: print(f'  spot {b[2]:.2f} at {log[b[1]][1]:.2f} s (picture {b[1]}, shot {log[b[1]][3]}) x {b[3][1] * 13 / W:.2f} y {b[3][0] * 13 / H:.2f}')
    for i in range(3, len(d) - 3):
        near = max(np.median(d[i - 3:i]), np.median(d[i + 1:i + 4]), 0.3)
        if d[i] > 5 * near and d[i] > 2.5 and log[i][3] == log[i + 1][3] and log[i][2] == log[i + 1][2] and log[i][3] != 0 | (log[0][2] == ''): print(f'  JUMP without a cut {d[i]:.1f} (near {near:.1f}) at {log[i + 1][1]:.2f} s (picture {i + 1}, shot {log[i][3]})')
