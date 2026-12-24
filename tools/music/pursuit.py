"""THE CHASES. One family, a member for each hunter: the same five notes, the same crooked bass figure, and everything else their own.
A piece is not a loop. It is four sections of the same length that may follow each other in any order, and score.js deals them out as the chase goes:
  0 run    the feet, and the tune once, low
  1 near   the tune high, twice, one voice chasing the other
  2 gone   almost everything drops away: a heartbeat and their own sound, alone
  3 upon   it climbs and it does not come down
  python pursuit.py guides | takes [who] | clips"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bake import *; from gen import *; from concurrent.futures import ThreadPoolExecutor
ROOT = 40; FIG = [0, 0, 1, 0, 0, 3, 1, -1]                      # the crooked figure under all of them: E E F E, E G F D#
# who: beats a minute, beats in a bar, bars in a section, the pulse (in beats), where the weight falls in a bar, gap between the tune's notes
W = dict(hush=dict(bpm=198, bar=3, n=8, p=.5, hit=(0, 1.5), gap=3), suet=dict(bpm=130, bar=4, n=4, p=.5, hit=(0, 1.5, 2.75), gap=2), wren=dict(bpm=168, bar=4, n=5, p=.5, hit=(0, .75, 2, 3), gap=2), arms=dict(bpm=165, bar=5, n=4, p=.5, hit=(0, 1.5, 3, 4), gap=2.5))
for w in W.values(): w['unit'] = w['bar'] * w['n']; w['secs'] = w['unit'] * 60 / w['bpm']
VOICE = dict(hush=('oohs', 12, 'trem', 'viola'), suet=('tuba', -24, 'trombone', 'bassoon'), wren=('box', 24, 'glock', 'pizz'), arms=('organ', -12, 'horn', 'cello'))
def guide(k):
    w = W[k]; B, n, U, p, gap = w['bar'], w['n'], w['unit'], w['p'], w['gap']; own, up, second, inner = VOICE[k]; P = {}
    def add(i, notes, **o): P.setdefault((i, tuple(sorted(o.items()))), []).extend(notes)
    steps = int(B / p); climb = lambda s, b: [0, 0, 1, 0, 3, 1, 0, -1][b % 8] if s != 3 else [0, 1, 3, 4, 6, 7, 8, 9][b * 8 // n]
    for s in range(4):
        a = s * U
        for b in range(n):
            r = ROOT + climb(s, b); t = a + b * B
            if s != 2:
                fig = [(t + j * p, p * .7, r + FIG[(j + b) % 8] + (12 if (j * (s + 1)) % 5 == 3 else 0), .95 if j * p in w['hit'] else .7) for j in range(steps)]
                add('strings', [(x, d, m + 12, v) for x, d, m, v in fig], g=.9); add('bass', fig, g=.8); add(inner, [(x, d, m + 24, v * .8) for x, d, m, v in fig if s != 0 or b % 2], g=.55, pan=.3)
            for h in w['hit'] if s != 2 else w['hit'][:1]: add('timp', [(t + h, .5, r if r < 48 else r - 12, .95 if s != 2 else .6)], g=.9); add('drums', [(t + h, .3, 41 if h else 36, .95 if s != 2 else .5)], g=1)
            if s in (1, 3): add('drums', [(t + j * p, .2, 45 if (j + b) % 3 else 43, .55) for j in range(steps)], g=1)
            if s == 2 and b % 2: add('timp', [(t + .5, .4, ROOT, .45)], g=.9)
        if s == 0: add(own, call(a, gap, up, .95, ring=1, last=2), g=.9); add('brass', call(a, gap, -12, .8, ring=.9, last=2), g=.6)
        if s == 1: add('violin', call(a, gap / 2, 12, .95, ring=1, last=2) + call(a + U / 2, gap / 2, 12, 1, ring=1, last=2), g=.8, pan=-.3); add(second, call(a + gap / 2, gap / 2, 0, .8, ring=1, last=2), g=.7, pan=.3); add('trem', [(a, U, 88, .5), (a, U, 89, .5)], g=.4)
        if s == 2: add(own, call(a, gap, up, .85, ring=1.3, last=2), g=1.1); add('trem', [(a, U, 64, .45), (a, U, 65, .45), (a, U, 76, .4)], g=.5)
        if s == 3: add('brass', [(a + b * B + h, .4, ROOT + 12 + climb(3, b) + c, 1) for b in range(n) for h in w['hit'] for c in (0, 6, 7)], g=.7); add('trem', [(a + b * B, B, 76 + climb(3, b) + c, .8) for b in range(n) for c in (0, 1)], g=.7); add(own, call(a, gap, up, 1, ring=1, last=2), g=.8)
    return mix([(i, sorted(v), dict(o)) for (i, o), v in P.items()], w['bpm'], w['secs'] * 4, (1.6, .2, 5000))[0]
NO = ['pop', 'rap', 'lyrics', 'heroic', 'epic trailer cliche', 'cheerful', 'dance beat', 'electric guitar', 'fade out', 'slow intro']
Q = ['terrifying horror film chase', 'E minor', 'live orchestra, close and violent', 'great production quality', 'instrumental']
ST = dict(
    hush=(['galloping 6/8 at 132', 'wordless women voices, a lullaby turned into a scream', 'col legno strings like running feet', 'gasps and rushing breath as rhythm', 'beautiful and insane'], ['running, breathless', 'two women voices chasing each other, violins clawing', 'almost silent, one woman humming very close, heartbeat', 'voices climbing to a scream, everything']),
    suet=(['heavy lurching 4/4 at 130', 'tuba and contrabass trombone', 'anvils, iron pans and huge copper pots as drums', 'a limping giant running', 'grotesque, greasy, furious'], ['stamping', 'trombones snarl, pans crash', 'nearly empty, one dripping pot and a low tuba, heartbeat', 'everything crashing down, brass roars upward']),
    wren=(['frantic 168 bpm', 'broken music box and toy piano racing', 'scuttling pizzicato and plucked piano strings', 'small frantic drums', 'a nursery gone mad, carrying a child and running'], ['scampering', 'glockenspiel and violins shriek in canon', 'just a detuned music box and a heartbeat, breath held', 'spinning upward out of control']),
    arms=(['limping 5/4 at 165', 'pipe organ stabs', 'brass gears, huge machinery and iron hammers as drums', 'low horns', 'mechanical, unstoppable, crushing'], ['the machine starts to run', 'organ and horns in canon, hammers faster', 'the machine holds its breath, one low organ pipe, heartbeat', 'gears tearing loose, organ climbing to a shriek']))
def takes(ks):
    def one(k):
        up = upload(f'{CACHE}/p-{k}.mp3'); s = W[k]['secs']; own, sec = ST[k]
        return make('p-' + k, [dict(secs=s, plus=own + [x] + Q, minus=NO, ref=(up, i * s, (i + 1) * s), hold='high') for i, x in enumerate(sec)], seed=61)
    with ThreadPoolExecutor(2) as e: return list(e.map(one, ks))
def beats(x, g, s): # where each section of the take really starts: the player rushes a little
    import librosa; f = lambda y: np.maximum(0, np.diff(np.log1p(20 * np.abs(librosa.stft(y.mean(1).astype('f4'), n_fft=1024, hop_length=128))), axis=1)).sum(0); a, b = f(x), f(g); at = []; prev = 0
    for i in range(4): # follow it from section to section: it cannot jump further than 70 ms from where it was
        m = int(s * SR / 128); q = int(i * m); v = b[q:q + m] - b[q:q + m].mean(); best = max((((np.dot(a[q + l:q + l + len(v)][:len(v)] - a[q + l:q + l + len(v)].mean(), v[:len(a[q + l:q + l + len(v)])])) - abs(l - prev) * .0, l) for l in range(prev - 24, prev + 25) if q + l >= 0)); prev = best[1]; at.append(i * s + prev * 128 / SR)
    return at
def tune(k): # the hunter's own voice, written out, to stand in front of the take
    w = W[k]; gap, U = w['gap'], w['unit']; own, up, second, _ = VOICE[k]; n = w['secs'] * 4 + 1; o = dict(hush=28, wren=16).get(k, 0); y = 0
    for i, nt, g in ((own, call(0, gap, up, .95, ring=1.05, last=2), 1), (own, call(2 * U, gap, up, .9, ring=1.3, last=2), 1.1), (own, call(3 * U, gap, up, 1, ring=1.05, last=2), 1), ('violin' if k != 'wren' else 'glock', call(U, gap / 2, 12, .95, ring=1, last=2) + call(U * 1.5, gap / 2, 12, 1, ring=1, last=2), .8), (second, call(U + gap / 2, gap / 2, 0 if k != 'wren' else 12, .85, ring=1, last=2), .7)):
        z = play(i, nt, w['bpm'], n) * g; y = y + (wow(z, o, 2.2 if k == 'hush' else .7) if o else z)
    return hall(y, 1.8, .35, 5500)
def extra(k): # the small ugly sounds that say who it is
    w = W[k]; s = w['secs']; b = 60 / w['bpm']; n = int(round(s * SR)) * 4 + SR; y = np.zeros((n, 2))
    def at(f, t, g): x = load(f'{OUT}/s-{f}.m4a'); i = int(t * SR); m = min(len(x), n - i); y[i:i + m] += x[:m] * g
    if k == 'hush': [at('inhale', t, .8) for t in (s * 2 - .9, s * 2 + 12 * b, s * 3 - .7)]
    if k == 'suet':
        for sec in (0, 1, 3):
            for bar in range(4):
                for h, m, v in ((1, 24, .5), (2.5, 31, .45), (3, 24, .6), (3.5, 27, .35)): x = pot(ROOT + m, SR, v); i = int((sec * s + (bar * 4 + h) * b) * SR); y[i:i + SR] += np.asarray(x).reshape(-1, 1)[:max(0, min(SR, n - i))] * .16
        at('cleaver_steel', s - .5, .8); at('stomach', s * 2 + 1.2, .9); at('ladle', s * 2 + 4, .7)
    if k == 'wren': at('toy_steps', s * 2 + .4, .9); at('key_wind', s * 2 + 3.5, .6)
    if k == 'arms': [at('brass_fingers', t, .9) for t in (s * 2 + .5, s * 2 + 4)]; at('winding', s * 2 + 2, .5)
    return y
LEVEL = (0, .5, -7, 1.5)
def pursuit(k):
    """four sections end to end, each exactly as long as the others, each cut on the beat"""
    s = W[k]['secs']; n = int(round(s * SR)); x = load(raw('p-' + k)); g = load(f'{CACHE}/p-{k}.mp3'); at = beats(x, g, s); at.append(at[3] + s + (at[3] - at[0] - 3 * s) / 3); t, e = tune(k), extra(k); out = []
    for i in range(4):
        a, b = at[i] * SR, min(at[i + 1] * SR, len(x) - 2); p = np.linspace(a, b, n); z = np.stack([np.interp(p, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1); z = z / np.sqrt((z ** 2).mean()) * .1
        v = t[i * n:(i + 1) * n]; v = v / (np.sqrt((v ** 2).mean()) + 1e-9) * (.055, .05, .07, .055)[i]; z = z * (.55 if i == 2 else 1) + v; z = (z / np.sqrt((z ** 2).mean()) * .1 + e[i * n:(i + 1) * n]) * 10 ** (LEVEL[i] / 20); z[:220] *= np.linspace(0, 1, 220)[:, None]; z[-220:] *= np.linspace(1, 0, 220)[:, None]; out.append(z)
    print(k, 'starts', [round((q - i * s) * 1000) for i, q in enumerate(at)]); return np.vstack(out)
if __name__ == '__main__':
    c, ks = sys.argv[1], sys.argv[2:] or list(W)
    if c == 'guides':
        with ThreadPoolExecutor(2) as e: list(e.map(lambda k: save(f'{CACHE}/p-{k}.mp3', loud(guide(k), -16), '-b:a', '192k'), ks))
        print({k: round(W[k]['secs'] * 4, 2) for k in ks})
    if c == 'takes': print(*takes(ks), sep='\n')
    if c == 'clips':
        for j, k in enumerate(ks): y = loud(filt(pursuit(k), 'high', 34), -15); y = np.vstack([y, np.zeros((SR, 2))]); save(f'{CACHE}/clip-{k}.wav', y)
