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
PARTS = {**{k: 5 for k in ('chase-hush', 'chase-suet', 'chase-wren', 'chase-arms', 'hunt', 'hunt-strike')}, **{k: 4 for k in ('suet', 'nettle', 'thorne', 'keeper')}}   # sections of equal length that score.js may deal out in any order
# pieces a phone speaker would lose, and how many dB it should gain (speaker.py). The loudness stays what it was
SPEAKER = {'tense-kitchen': 8, 'tense-house': 3, 'dread': 5, 'kitchen': 3, 'sig-suet': 8, 'build-3': 4, 'yard': 5, 'nursery': 3}
# The Hush's two themes are long, and the game pulls portions out of them: file: {name: (from, to, loops, sections, volume)}. All of them start and end on a bar
PORTIONS = {'title': {'theme-box': (0, 24, 1, 0, .9), 'theme-hum': (12, 44, 0, 0, 1), 'theme-cello': (24, 44, 1, 0, .7), 'theme-house': (48, 72, 0, 0, 1.3)},
 'waltz': {'waltz': (24, 60, 1, 3, 1), 'waltz-alone': (0, 24, 1, 0, .6), 'waltz-end': (48, 70, 1, 0, .5)}}
def write(k, y, lufs, lip=True, kb=72):
    if k in SPEAKER: import speaker; y = speaker.glow(y, SPEAKER[k], lip)
    os.makedirs(OUT, exist_ok=True); y = loud(filt(y, 'high', 32), lufs); L = int(LIP * SR); z = np.vstack([y[-L:], y, y[:L]]) if lip else y; ch = 1 if kb < 50 else 2; z = z.mean(1, keepdims=True) if ch == 1 else z
    save(f'{OUT}/{k}.m4a', z, '-c:a', 'aac', '-b:a', f'{kb}k', '-movflags', '+faststart'); save(f'{CACHE}/{k}.final.wav', y)
    import fcntl; lk = open(CACHE + '/lock', 'w'); fcntl.flock(lk, fcntl.LOCK_EX)
    p = OUT + '/index.json'; d = json.load(open(p)) if os.path.exists(p) else {'v': 0, 'tracks': {}}; d['tracks'][k] = [f'{k}.m4a', round(LIP, 3) if lip else 0, round((LIP if lip else 0) + len(y) / SR, 4)] + ([1, PARTS[k]] if k in PARTS else [] if lip else [0])
    for q, (a, z, loops, parts, vol) in PORTIONS.get(k, {}).items(): d['tracks'][q] = [f'{k}.m4a', round(a + LIP, 3), round(z + LIP, 3), loops, parts, vol]
    d['tracks'] = dict(sorted(d['tracks'].items())); d['v'] = int(time.time()); json.dump(d, open(p, 'w'), separators=(',', ':')); print(f'{k:12s} {len(y)/SR:5.1f}s {os.path.getsize(f"{OUT}/{k}.m4a")//1024:4d} KB', flush=True)

def dread():
    y = bed('dread'); y = y / np.sqrt((y ** 2).mean()) * .06; n = len(y)   # the five notes, far too slow to notice
    return y + part([(b, d, m - 24, .6) for b, d, m, v in call(1, 5, 0, .6, ring=1.15, last=1.5)], 'cello', 60, n, low=1400, wet=.5) * .8 + part([(b, 3, m + 12, .35) for b, d, m, v in call(n / SR - 7, 1.1, 0)][:3], 'box', 60, n, wow=30, wet=.7) * .25
def pot(m, n, v=1.): # a struck copper pan, tuned
    t = np.arange(n) / SR; f = 440 * 2 ** ((m - 69) / 12); return v * sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d) for k, a, d in ((1, 1, 3.2), (1.007, .6, 3), (2.71, .5, 7), (4.2, .3, 11), (5.43, .25, 16), (8.1, .12, 30)))
def years(): return load(raw('years'))[:int(songs.S['years']['secs'] * SR)] * swellin(int(songs.S['years']['secs'] * SR), .01, .02)[:len(load(raw('years')))]
def minute(): # his favourite record, sped up a touch, until the needle sticks
    x = load(raw('host')); b = 60 / 104; q = lambda a, z: x[int(a * b * SR):int(z * b * SR)]; y = np.vstack([q(0, 20)] + [q(18, 20)] * 6); n = len(y); r = np.ones(n) * 1.04; k = int(3.4 * SR); r[-k:] = np.linspace(1.04, .15, k)
    pos = np.cumsum(r); pos = pos[pos < n - 1]; y = np.stack([np.interp(pos, np.arange(n), y[:, c]) for c in (0, 1)], 1); return gram(y)
def sig(who): # five notes and you know whose room it is
    import shutil; w = dict(host=('muted', 0, .62), nettle=('box', 24, .55), thorne=('whistle', 12, .75), latch=('harpsi', 12, .5), odette=('oohs', 0, .95), keeper=('bells', -12, .9), gerald=('syn', 12, .3), suet=('pot', -12, .7))[who]; inst, up, gap = w; n = int((gap * 6.5 + 2.6) * SR); nt = call(.05 / gap, 1, up, .8, ring=1.05, last=2.2); o = dict(wow=dict(nettle=26, gerald=9, odette=14, host=6).get(who, 0), wet=.3)
    if who == 'suet': y = np.zeros((n, 1)); [y.__setitem__(slice(int(b * gap * SR), n), y[int(b * gap * SR):] + pot(m, n - int(b * gap * SR), .16)[:, None]) for b, d, m, v in nt]; y = hall(np.repeat(y, 2, 1), 1.6, .3, 5000) + part([(b, d, m - 12, v) for b, d, m, v in nt], 'tuba', 60 / gap, n, g=.7)
    else: y = part(nt, inst, 60 / gap, n, (2.2, .35, 5000), **o)
    if who == 'host': y = gram(y)
    if who == 'keeper': y += part([(i, .2, 76, .5) for i in range(7)], 'drums', 60 / gap, n, g=.35)
    return y * swellin(n, .004, 1.2)
WHO = 'host suet nettle thorne latch odette keeper gerald'.split()
L = loop_of
def horror(k): return load(f'{CACHE}/h-{k}.final.wav')   # the main theme: made by horror.py
def tense(k, inst, up, **o): # a dark bed with the five notes sunk in it, one every four seconds
    y = bed('tense-' + k, 3.5); y = y / np.sqrt((y ** 2).mean()) * .07; n = len(y); g = (n / SR - 1) / 6.2; z = wow(part([(b, d, m, v) for b, d, m, v in call(.4, g, up, .6, ring=1.1, last=1.4)], inst, 60, n, wet=.6, **o), 18, .5, 7); return y + z / (np.sqrt((z ** 2).mean()) + 1e-9) * .045
def build(i, end): # climbs, and is cut off before it arrives. Slowed down, which makes it darker
    x = load(raw(f'build-{i}')); a = np.flatnonzero(np.abs(x).max(1) > .003)[0]; x = x[a:int(end * SR)]; p = np.arange(0, len(x) - 1, .6); y = np.stack([np.interp(p, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1); n = len(y); y = y * (np.linspace(.12, 1, n) ** 1.4)[:, None]; y[-300:] *= np.linspace(1, 0, 300)[:, None]; return y
def clocktry(k): import clock; return getattr(clock, k)()   # the title scene: the great clock. Made by clock.py
def chase(k): import reel; return reel.reel(k, sections=5)   # one family, a member for each hunter (reel.py)
def boss(k): import fights; return fights.fight(k)   # the boss fights (fights.py)
def hers(k): import hush; return hush.theme(k) if k[0] == 't' else hush.chase(k)   # the Hush's themes and chases (hush.py)
def storm(k): import storm as s; return getattr(s, k)()   # the lightning on the balcony. Made by storm.py
def hushhum(): # the Hush, before you see her: the lullaby's five notes, over and over, and never the line that would finish it
    import horror as h; x = h.human(load(raw('h-huml')), 1, 2.6)[int(.6 * SR):int(17.6 * SR)]; r = int(.5 * SR); x[:r] *= np.linspace(0, 1, r)[:, None]; x[-r:] *= np.linspace(1, 0, r)[:, None]; return x
SONGS = {'clock': (lambda: clocktry('clock'), -17, 0, 80), 'rise': (lambda: storm('rise'), -16, 0, 80), 'frozen': (lambda: storm('frozen'), -20, 0, 64), 'tense-house': (lambda: tense('house', 'cello', -24, low=1500), -21, 1, 64), 'tense-kitchen': (lambda: tense('kitchen', 'tuba', -24), -21, 1, 64), 'tense-nursery': (lambda: tense('nursery', 'box', 12), -22, 1, 64), 'tense-maze': (lambda: tense('maze', 'violin', 0, low=2200), -21, 1, 64), 'tense-ballroom': (lambda: tense('ballroom', 'vibes', 0), -22, 1, 64), 'tense-clock': (lambda: tense('clock', 'bells', -12), -20.5, 1, 64),
 'build-1': (lambda: build(1, 6.25), -16, 0, 64), 'build-2': (lambda: build(2, 4.08), -17, 0, 64), 'build-3': (lambda: build(3, 6.5), -16, 0, 64),
 'hush-hum': (hushhum, -20, 1, 56), 'title': (lambda: hers('t1'), -19), 'waltz': (lambda: hers('t2'), -17.5), 'chase-hush': (lambda: hers('a'), -16.5), 'hunt': (lambda: hers('c'), -17.5), 'hunt-strike': (lambda: hers('b'), -17), 'dread': (dread, -25), 'yard': (lambda: bed('yard', 5), -30),
 **{f'chase-{w}': ((lambda w=w: chase(w)), -16.5, 1, 72) for w in ('suet', 'wren', 'arms')},
 'host': (lambda: gram(add('host', L('host'), 'muted', 4, 4, 1.5, 0, .7, g=.5)) , -25), 'kitchen': (lambda: L('kitchen'), -24), 'nursery': (lambda: L('nursery'), -26), 'garden': (lambda: add('garden', L('garden'), 'whistle', 0, 3, 1.5, 12, .5, g=.35), -25), 'library': (lambda: add('library', L('library'), 'celesta', 16, 3, 1.5, 24, .5, g=.6), -26), 'odette': (lambda: add('odette', L('odette'), 'oohs', 12, 3, 1.5, 0, .5, g=.7, wet=.6), -25), 'workshop': (lambda: L('workshop'), -25), 'den': (lambda: L('den'), -22),
 'suet': (lambda: boss('suet'), -17), 'nettle': (lambda: boss('nettle'), -17), 'thorne': (lambda: boss('thorne'), -16.5), 'keeper': (lambda: boss('keeper'), -16),
 'lullaby': (lambda: add('lullaby', L('lullaby'), 'bells', 0, 3, 1.5, 0, .45, g=.35), -20), 'letgo': (lambda: add('letgo', L('letgo'), 'celesta', 0, 3, 1.5, 12, .5, g=.6), -19), 'dawn': (lambda: L('dawn'), -20), 'credits': (lambda: add('credits', L('credits'), 'glock', 0, 4, 1, 24, .6, g=.4), -17),
 'safe': (lambda: lay(score_loop('safe', (0, 2, 3, 4)), part(call(9, 1, 12, .6, last=3), 'celesta', 66, int(songs.S['safe']['body'] * SR)), 8, 14.5), -26, 1, 64), 'years': (years, -16.5, 0), 'minute': (minute, -19, 0, 56), **{f'sig-{w}': ((lambda w=w: sig(w)), -24, 0, 44) for w in WHO}}
if __name__ == '__main__':
    import concurrent.futures as cf
    ks = sys.argv[1:] or list(SONGS); made = {}
    if len(ks) > 1 and not os.environ.get('ONE'):   # four at a time, each writes its file, then one index
        with cf.ThreadPoolExecutor(4) as e: list(e.map(lambda k: print(subprocess.run([sys.executable, __file__, k], env={**os.environ, 'ONE': '1', 'OMP_NUM_THREADS': '1'}, stdout=subprocess.PIPE, text=True).stdout, end='', flush=True), ks))
    else:
        for k in ks: f, l, *o = SONGS[k]; write(k, f(), l, *(o or [1]))
