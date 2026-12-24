"""Turn raw takes into the game's loops: line the take up with the written notes, fold the end onto the start, set loudness, lay the five notes
in where a take has none, and write public/music/<key>.m4a + index.json {v, tracks: {key: [file, loopStart, loopEnd, gain]}}.
  python bake.py [key ...]      Every file carries .1 s of the loop at both ends, because phones add a gap when they decode AAC."""
import sys, os, json, glob, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import *; from theme import *; import songs, take
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); OUT = ROOT + '/public/music'; RAW = os.path.expanduser(os.environ.get('MUSIC_RAW', '~/music-raw')); LIP = .1
PICK = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/picks.json')) if os.path.exists(os.path.dirname(os.path.abspath(__file__)) + '/picks.json') else {}
def raw(k): return f'{RAW}/{PICK[k]}' if k in PICK else sorted(glob.glob(f'{RAW}/{k}-*.mp3'), key=os.path.getmtime)[-1]
def flux(x): # onset strength every 256 samples
    m = np.abs(x.mean(1)); n = len(m) // 256; e = np.log1p(200 * m[:n * 256].reshape(n, 256).mean(1)); return np.maximum(0, np.diff(e, prepend=e[0]))
def lag(x, g, most=.045):
    a, b = flux(filt(x, 'high', 900)), flux(filt(g, 'high', 900)); n = min(len(a), len(b)); w = int(most * SR / 256); a, b = a[:n] - a[:n].mean(), b[:n] - b[:n].mean()
    return max(range(-w, w + 1), key=lambda s: float((a[max(0, s):n + min(0, s)] * b[max(0, -s):n - max(0, s)]).sum())) * 256
def shift(x, s): return np.vstack([x[s:], np.zeros((max(0, s), 2))]) if s > 0 else np.vstack([np.zeros((-s, 2)), x[:len(x) + s]]) if s < 0 else x
def fold(x, B, again, fade=1.2):
    """x plays B samples and the piece starts over at sample `again`: make x[:B] a seamless loop"""
    F = min(int(fade * SR), len(x) - again - 1); y = x[:B].copy(); r = np.linspace(0, 1, F)[:, None]; y[:F] = x[:F] * np.sqrt(r) + x[again:again + F] * np.sqrt(1 - r)
    q = int(.02 * SR)
    if again != B: r = np.linspace(0, 1, q)[:, None]; y[-q:] = y[-q:] * (1 - r) + x[again - q:again] * r
    return y
def tiled(k): # the written notes, laid out like the take
    g = load(f'{CACHE}/{k}.guide.mp3'); return np.vstack([g[int(a * SR):int((a + d) * SR)] for a, d in take.plan(k)])
def loop_of(k):
    s, x = songs.S[k], load(raw(k)); seg = take.plan(k); B = sum(int(d * SR) for _, d in seg[:-1]); x = shift(x, lag(x, tiled(k))); extra = max(0, 3.0 - seg[-1][1]); return fold(np.vstack([x, np.zeros((SR // 4, 2))]), B, B + int(extra * SR))
def score_loop(k, names, seed=0): # chosen written parts, as a loop with no take
    s = songs.S[k]; ps = [p for i, p in enumerate(s['parts']) if i in names]; x, _ = mix(ps, s['bpm'], s['secs'], s['room']); B = int(s['body'] * SR); return fold(x, B, B, s['tail'] * 60 / s['bpm'] * .8)
def part(notes, inst, bpm, n, room=(2.6, .4, 4500), **o): # an extra line the length of the loop, its tail wrapped round
    x, _ = mix([(inst, notes, o)], bpm, n / SR + 4, room); y = x[:n].copy(); t = x[n:]; y[:len(t)] += t; return y
def lay(y, z, a, b, lead=1.):
    """put line z over y between seconds a and b, leaning the rest back so the five notes are heard"""
    i, j = max(0, int(a * SR)), min(len(y), int(b * SR)); r = lambda v: np.sqrt((v[i:j] ** 2).mean()) + 1e-9; e = np.ones(len(y)); e[i:j] = .55; w = int(.3 * SR); e = np.convolve(np.pad(e, w, 'edge'), np.ones(2 * w + 1) / (2 * w + 1), 'same')[w:-w][:, None]
    return y * e + z * lead * .8 * r(y) / r(z)
def add(k, y, inst, start_bar, bar, gap, up, vel, lead=1., **o):
    bpm = songs.S[k]['bpm']; b = start_bar * bar; return lay(y, part(call(b, gap, up, vel), inst, bpm, len(y), **o), b * 60 / bpm, (b + gap * 6.5) * 60 / bpm, lead)
def bed(k, xf=4.0, start=0): # words-only takes: long crossfade into itself
    x = load(raw(k)); a = np.abs(x).max(1); on = np.flatnonzero(a > .004); x = x[on[0] + int(start * SR):on[-1]]; F = int(xf * SR); B = len(x) - F; r = np.linspace(0, 1, F)[:, None]; y = x[:B].copy(); y[:F] = y[:F] * np.sqrt(r) + x[B:] * np.sqrt(1 - r); return y
def write(k, y, lufs, lip=True, kb=72):
    os.makedirs(OUT, exist_ok=True); y = loud(filt(y, 'high', 32), lufs); L = int(LIP * SR); z = np.vstack([y[-L:], y, y[:L]]) if lip else y; ch = 1 if kb < 50 else 2; z = z.mean(1, keepdims=True) if ch == 1 else z
    save(f'{OUT}/{k}.m4a', z, '-c:a', 'aac', '-b:a', f'{kb}k', '-movflags', '+faststart'); save(f'{CACHE}/{k}.final.wav', y)
    import fcntl; lk = open(CACHE + '/lock', 'w'); fcntl.flock(lk, fcntl.LOCK_EX)
    p = OUT + '/index.json'; d = json.load(open(p)) if os.path.exists(p) else {'v': 0, 'tracks': {}}; d['tracks'][k] = [f'{k}.m4a', round(LIP, 3) if lip else 0, round((LIP if lip else 0) + len(y) / SR, 4)] + ([] if lip else [0])
    d['tracks'] = dict(sorted(d['tracks'].items())); d['v'] = int(time.time()); json.dump(d, open(p, 'w'), separators=(',', ':')); print(f'{k:12s} {len(y)/SR:5.1f}s {os.path.getsize(f"{OUT}/{k}.m4a")//1024:4d} KB', flush=True)

def dread():
    y = bed('dread'); y = y / np.sqrt((y ** 2).mean()) * .06; n = len(y)   # the five notes, far too slow to notice
    return y + part([(b, d, m - 24, .6) for b, d, m, v in call(1, 5, 0, .6, ring=1.15, last=1.5)], 'cello', 60, n, low=1400, wet=.5) * .8 + part([(b, 3, m + 12, .35) for b, d, m, v in call(n / SR - 7, 1.1, 0)][:3], 'box', 60, n, wow=30, wet=.7) * .25
def hunt(): y = bed('hunt', 1.5, 13); y = y / np.sqrt((y ** 2).mean()) * .1; return y + part(call(0, 1.5, 0, .8) + call(18, 1.5, 0, .8), 'oohs', 100, len(y), wow=20, wowhz=2, wet=.65) * 1.2
def pot(m, n, v=1.): # a struck copper pan, tuned
    t = np.arange(n) / SR; f = 440 * 2 ** ((m - 69) / 12); return v * sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d) for k, a, d in ((1, 1, 3.2), (1.007, .6, 3), (2.71, .5, 7), (4.2, .3, 11), (5.43, .25, 16), (8.1, .12, 30)))
def years(): return load(raw('years'))[:int(songs.S['years']['secs'] * SR)] * swellin(int(songs.S['years']['secs'] * SR), .01, .02)[:len(load(raw('years')))]
def minute(): # his favourite record, sped up a touch, until the needle sticks
    x = load(raw('host')); b = 60 / 104; q = lambda a, z: x[int(a * b * SR):int(z * b * SR)]; y = np.vstack([q(0, 20)] + [q(18, 20)] * 6); n = len(y); r = np.ones(n) * 1.04; k = int(3.4 * SR); r[-k:] = np.linspace(1.04, .15, k)
    pos = np.cumsum(r); pos = pos[pos < n - 1]; y = np.stack([np.interp(pos, np.arange(n), y[:, c]) for c in (0, 1)], 1); return gram(y)
def top(which): # the hunter's own voice on top of the chase, on the same 24-second grid
    n = int(songs.S['chase']['body'] * SR); r = [40, 40, 41, 40, 40, 43, 41, 39, 40, 40, 41, 40, 45, 43, 41, 39]; c4 = [e for s in (0, 16, 32, 48) for e in call(s, 1, 0, .9, ring=1, last=3)]
    if which == 'hush': return part([(b, d * 1.1, m + 12, v) for b, d, m, v in c4], 'oohs', 160, n, wow=30, wowhz=2.2, wet=.6) + part([(i * 4, 4, k, .8) for i in range(16) for k in (83 + i % 3, 84 + i % 3)], 'trem', 160, n, g=.6) + part([(i * 4 + 2, 2, k, .7) for i in range(16) for k in (76, 77, 82)], 'choir', 160, n, g=.5)
    if which == 'suet':
        y = np.zeros((n + 3 * SR, 1)); [y.__setitem__(slice(int(b * .375 * SR), int(b * .375 * SR) + SR * 2), y[int(b * .375 * SR):int(b * .375 * SR) + SR * 2] + pot(m, SR * 2, v)[:, None]) for i, m0 in enumerate(r) for b, m, v in ((i * 4 + 1, m0 + 24, .5), (i * 4 + 2.5, m0 + 31, .4), (i * 4 + 3, m0 + 24, .6))]
        z = y[:n].copy(); z[:3 * SR] += y[n:n + 3 * SR]; z = hall(np.repeat(z, 2, 1), 1.4, .25, 5000) * .12; return z + part([(b, d, m - 24, v) for b, d, m, v in c4], 'tuba', 160, n) + part([(b, d, m - 12, v) for b, d, m, v in c4], 'trombone', 160, n, g=.6)
    if which == 'wren': return part([(b * .5 + s, d * .5, m + 24, v) for s in range(0, 64, 8) for b, d, m, v in call(0, 1, 0, .8, ring=1.5)], 'box', 160, n, wow=14) * 1.3 + part([(i * 2 + x, .3, 33, v) for i in range(32) for x, v in ((0, 1), (.4, .6))], 'timp', 160, n)
    return part([(i * 8, 8, 40 + 12, .95) for i in range(8)], 'bells', 160, n, wet=.5) * 1.2 + part([(i * 4, 4, x + 12 + k, .7) for i, x in enumerate(r) for k in (0, 7, 12)], 'organ', 160, n, g=.7) + part([(i + .5, .3, 80 + i % 2, .8) for i in range(64)], 'drums', 160, n, g=.9) + part([(b, d, m - 12, v) for b, d, m, v in c4], 'horn', 160, n)
def sig(who): # five notes and you know whose room it is
    import shutil; w = dict(host=('muted', 0, .62), nettle=('box', 24, .55), thorne=('whistle', 12, .75), latch=('harpsi', 12, .5), odette=('oohs', 0, .95), keeper=('bells', -12, .9), gerald=('syn', 12, .3), suet=('pot', -12, .7))[who]; inst, up, gap = w; n = int((gap * 6.5 + 2.6) * SR); nt = call(.05 / gap, 1, up, .8, ring=1.05, last=2.2); o = dict(wow=dict(nettle=26, gerald=9, odette=14, host=6).get(who, 0), wet=.3)
    if who == 'suet': y = np.zeros((n, 1)); [y.__setitem__(slice(int(b * gap * SR), n), y[int(b * gap * SR):] + pot(m, n - int(b * gap * SR), .16)[:, None]) for b, d, m, v in nt]; y = hall(np.repeat(y, 2, 1), 1.6, .3, 5000) + part([(b, d, m - 12, v) for b, d, m, v in nt], 'tuba', 60 / gap, n, g=.7)
    else: y = part(nt, inst, 60 / gap, n, (2.2, .35, 5000), **o)
    if who == 'host': y = gram(y)
    if who == 'keeper': y += part([(i, .2, 76, .5) for i in range(7)], 'drums', 60 / gap, n, g=.35)
    return y * swellin(n, .004, 1.2)
def quiet_chase(): return filt(score_loop('chase', (0, 1, 6)), 'low', 1700)
WHO = 'host suet nettle thorne latch odette keeper gerald'.split()
L = loop_of
def horror(k): return load(f'{CACHE}/h-{k}.final.wav')   # the main theme: made by horror.py
def tense(k, inst, up, **o): # a dark bed with the five notes sunk in it, one every four seconds
    y = bed('tense-' + k, 3.5); y = y / np.sqrt((y ** 2).mean()) * .07; n = len(y); g = (n / SR - 1) / 6.2; z = wow(part([(b, d, m, v) for b, d, m, v in call(.4, g, up, .6, ring=1.1, last=1.4)], inst, 60, n, wet=.6, **o), 18, .5, 7); return y + z / (np.sqrt((z ** 2).mean()) + 1e-9) * .045
def build(i, end): # climbs, and is cut off before it arrives. Slowed down, which makes it darker
    x = load(raw(f'build-{i}')); a = np.flatnonzero(np.abs(x).max(1) > .003)[0]; x = x[a:int(end * SR)]; p = np.arange(0, len(x) - 1, .6); y = np.stack([np.interp(p, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1); n = len(y); y = y * (np.linspace(.12, 1, n) ** 1.4)[:, None]; y[-300:] *= np.linspace(1, 0, 300)[:, None]; return y
def clocktry(k): import clock; return getattr(clock, k)()   # the title scene: the great clock, then the Hush above. Made by clock.py
def storm(k): import storm as s; return getattr(s, k)()   # the lightning on the balcony. Made by storm.py
def hushhum(): # the Hush, before you see her: the lullaby's five notes, over and over, and never the line that would finish it
    import horror as h; x = h.human(load(raw('h-huml')), 1, 2.6)[int(.6 * SR):int(17.6 * SR)]; r = int(.5 * SR); x[:r] *= np.linspace(0, 1, r)[:, None]; x[-r:] *= np.linspace(1, 0, r)[:, None]; return x
SONGS = {'clock': (lambda: clocktry('clock'), -17, 0, 80), 'above': (lambda: clocktry('above'), -19, 0, 48), 'rise': (lambda: storm('rise'), -16, 0, 80), 'frozen': (lambda: storm('frozen'), -20, 0, 64), 'tense-house': (lambda: tense('house', 'cello', -24, low=1500), -21, 1, 64), 'tense-kitchen': (lambda: tense('kitchen', 'tuba', -24), -21, 1, 64), 'tense-nursery': (lambda: tense('nursery', 'box', 12), -22, 1, 64), 'tense-maze': (lambda: tense('maze', 'violin', 0, low=2200), -21, 1, 64), 'tense-ballroom': (lambda: tense('ballroom', 'vibes', 0), -22, 1, 64), 'tense-clock': (lambda: tense('clock', 'bells', -12), -20.5, 1, 64),
 'build-1': (lambda: build(1, 6.25), -16, 0, 64), 'build-2': (lambda: build(2, 4.08), -17, 0, 64), 'build-3': (lambda: build(3, 6.5), -16, 0, 64),
 'hush-hum': (hushhum, -20, 1, 56), 'title': (lambda: horror('a'), -19), 'theme-hum': (lambda: horror('b'), -19, 0), 'theme-house': (lambda: horror('c'), -17, 0), 'dread': (dread, -25), 'hunt': (hunt, -18.5), 'yard': (lambda: bed('yard', 5), -30),
 'chase': (lambda: L('chase'), -16.5), 'chase-low': (quiet_chase, -20.5, 1, 56), **{f'chase-{w}': ((lambda w=w: top(w)), -20, 1, 48) for w in ('hush', 'suet', 'wren', 'arms')},
 'host': (lambda: gram(add('host', L('host'), 'muted', 4, 4, 1.5, 0, .7, g=.5)) , -25), 'kitchen': (lambda: L('kitchen'), -24), 'nursery': (lambda: L('nursery'), -26), 'garden': (lambda: add('garden', L('garden'), 'whistle', 0, 3, 1.5, 12, .5, g=.35), -25), 'library': (lambda: add('library', L('library'), 'celesta', 16, 3, 1.5, 24, .5, g=.6), -26), 'odette': (lambda: add('odette', L('odette'), 'oohs', 12, 3, 1.5, 0, .5, g=.7, wet=.6), -25), 'workshop': (lambda: L('workshop'), -25), 'den': (lambda: L('den'), -22),
 'suet': (lambda: L('suet'), -17), 'nettle': (lambda: L('nettle'), -18), 'thorne': (lambda: add('thorne', L('thorne'), 'horn', 16, 3, 1.5, 0, .9, g=.7), -16.5), 'waltz': (lambda: add('waltz', L('waltz'), 'glock', 0, 3, 1.5, 24, .7, 1.4), -17.5), 'keeper': (lambda: L('keeper'), -16),
 'lullaby': (lambda: add('lullaby', L('lullaby'), 'bells', 0, 3, 1.5, 0, .45, g=.35), -20), 'letgo': (lambda: add('letgo', L('letgo'), 'celesta', 0, 3, 1.5, 12, .5, g=.6), -19), 'dawn': (lambda: L('dawn'), -20), 'credits': (lambda: add('credits', L('credits'), 'glock', 0, 4, 1, 24, .6, g=.4), -17),
 'safe': (lambda: lay(score_loop('safe', (0, 2, 3, 4)), part(call(9, 1, 12, .6, last=3), 'celesta', 66, int(songs.S['safe']['body'] * SR)), 8, 14.5), -26, 1, 64), 'years': (years, -16.5, 0), 'minute': (minute, -19, 0, 56), **{f'sig-{w}': ((lambda w=w: sig(w)), -24, 0, 44) for w in WHO}}
if __name__ == '__main__':
    import concurrent.futures as cf
    ks = sys.argv[1:] or list(SONGS); made = {}
    if len(ks) > 1 and not os.environ.get('ONE'):   # four at a time, each writes its file, then one index
        with cf.ThreadPoolExecutor(4) as e: list(e.map(lambda k: print(subprocess.run([sys.executable, __file__, k], env={**os.environ, 'ONE': '1', 'OMP_NUM_THREADS': '1'}, stdout=subprocess.PIPE, text=True).stdout, end='', flush=True), ks))
    else:
        for k in ks: f, l, *o = SONGS[k]; write(k, f(), l, *(o or [1]))
