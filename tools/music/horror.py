"""The main theme, three ways. Rama: "too happy, we need creepy vibes, a horror theme song". So: no waltz, no warm chords, no major anything.
The five notes stay exactly as written, but every one of them now stands on its tritone, the ugliest neighbour it has.
  python horror.py guides | takes | mix"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bake import *; from gen import *; from concurrent.futures import ThreadPoolExecutor
UNDER = [46, 49, 51, 49, 44]                  # Bb under E, C# under G, Eb under A, C# under G, G# under D
Q = ['horror film main title', 'great production quality', 'instrumental']; NO = ['pop', 'waltz', 'major key', 'warm', 'romantic', 'uplifting', 'pretty', 'hopeful', 'epic trailer', 'drum kit', 'guitar', 'lyrics']
def five(start, gap, up=0, vel=.7, ring=1.6, last=2.6): return call(start, gap, up, vel, ring=ring, last=last)
def tri(start, gap, up=0, vel=.6): return [(start + i * gap, gap * (2 if i == 4 else 1.02), m + up, vel) for i, m in enumerate(UNDER)]
def flat(x, cents, late=0): # the same thing, out of tune and a moment behind
    n = len(x); p = np.clip((np.arange(n) - late * SR) * 2 ** (cents / 1200), 0, n - 1); y = np.stack([np.interp(p, np.arange(n), x[:, c]) for c in (0, 1)], 1); y[:int(late * SR)] = 0; return y
def winddown(x, a, b, to=.45): # the spring gives out between a and b seconds
    n = len(x); t = np.arange(n) / SR; r = np.where(t < a, 1, np.where(t < b, 1 - (1 - to) * ((t - a) / (b - a)) ** 1.6, to)); p = np.cumsum(r); return np.stack([np.interp(p, np.arange(n), x[:, c]) for c in (0, 1)], 1) * np.where(t < b, 1, np.exp(-(t - b) * 3))[:, None]
SEC = dict(hum=40, house=46)
def g_hum(): return mix([('oohs', [e for s in (0, 20) for e in five(1 + s, 2.6, 0, .8, 1.0, 1.8)], dict(g=1, wet=.15))], 60, SEC['hum'], (1.2, .15, 5000))[0]
def g_house():
    n = SEC['house']; ost = [(i * .5, .4, 28 + (0 if i % 7 in (0, 3) else 1 if i % 7 == 5 else 12), .55 + .3 * min(1, i / 60) + (.15 if i % 7 in (0, 3) else 0)) for i in range(16, 82)]
    return mix([('piano', ost, dict(g=.9, low=1800)), ('bass', [(i * 5, 5, 28, .7) for i in range(9)] + [(i * 5, 5, 29, .6) for i in range(9)], dict(g=.8)), ('horn', five(8, 1.75, -12, .85, 1.05) + five(24, 1.75, -12, .95, 1.05), dict(g=.9)), ('trombone', tri(8, 1.75, -12, .8) + tri(24, 1.75, -12, .95), dict(g=.9)),
        ('trem', [(24 + i * 1.75, 1.8, m + 36 + k, .6 + .05 * i) for i, m in enumerate(UNDER) for k in (0, 1, 6)] + [(34, 6.5, m, .95) for m in (76, 77, 82, 83, 88, 89)], dict(g=.7)), ('organ', tri(24, 1.75, 0, .8) + [(34, 6.5, m, .9) for m in (28, 29, 40, 46, 52, 53)], dict(g=.6)), ('choir', [(34, 6.5, m, .95) for m in (64, 65, 70, 76, 77)], dict(g=.8)),
        ('box', five(1, 1.4, 12, .7), dict(g=.8, wow=30)), ('timp', [(8 + i * 1.75, 1, 40, .8) for i in range(5)] + [(24 + i * .875, 1, 40, .7 + .02 * i) for i in range(18)] + [(41, 1, 40, 1)], dict(g=.9))], 60, n, (2.8, .32, 4200))[0]
def takes():
    up = {}
    for k in ('hum', 'house'): up[k] = upload(f'{CACHE}/h-{k}.mp3')
    J = [('bedA', [dict(secs=24, text='[Dark]', plus=['deep sub bass drone', 'bowed rusty metal', 'scraped double bass strings', 'wooden box creaking', 'atonal', 'very slow', 'suffocating silence', 'something breathing in the room'] + Q, minus=NO + ['melody', 'crash']), dict(secs=24, text='[Closer]', plus=['detuned string clusters sliding slowly downward', 'scraped piano strings', 'whispering voices with no words', 'sub bass drone', 'atonal, dread rising'] + Q, minus=NO + ['melody'])]),
         ('bedB', [dict(secs=22, text='[Dark]', plus=['low drone like a held breath', 'slow heartbeat', 'whispering women, no words', 'glass harmonica out of tune', 'atonal', 'empty nursery at night', 'very sparse'] + Q, minus=NO + ['melody', 'crash']), dict(secs=22, text='[Behind you]', plus=['violins sliding slowly upward into a screaming cluster', 'whispers from every side', 'heartbeat faster', 'atonal, terror'] + Q, minus=NO + ['melody'])]),
         ('huml', [dict(secs=20, text='[Humming]', plus=['one woman humming alone', 'very close to the microphone', 'dry, breathy, trembling, slightly flat', 'unnerving lullaby, a ghost mother', 'a cappella, no instruments'], minus=NO + ['choir', 'instruments'], ref=(up['hum'], 0, 20), hold='medium'), dict(secs=20, text='[Humming]', plus=['one woman humming alone', 'close, breathy, almost crying', 'a cappella, no instruments'], minus=NO + ['choir', 'instruments'], ref=(up['hum'], 20, 40), hold='medium')]),
         ('house', [dict(secs=23, text='[It wakes]', plus=['pounding detuned low piano ostinato in seven', 'growling low brass', 'bowed metal', 'E pedal with clashing F', 'dissonant tritones', 'menacing, brutal, slow'] + Q, minus=NO, ref=(up['house'], 0, 23), hold='high'), dict(secs=23, text='[It has seen you]', plus=['shrieking string clusters', 'pipe organ dissonance', 'screaming atonal choir', 'hammering timpani', 'builds to a sudden total stop', 'terror'] + Q, minus=NO, ref=(up['house'], 23, 46), hold='high')])]
    with ThreadPoolExecutor(2) as e: return list(e.map(lambda j: make('h-' + j[0], j[1], seed=21), J))
def human(x, start, gap): # slides into each note, trembles, and sags at the end of the breath, as a real throat does
    n = len(x); t = np.arange(n) / SR; dev = np.zeros(n); amp = np.ones(n); r = np.random.default_rng(12); prev = MOTIF[0] - 3
    for j, m in enumerate(MOTIF):
        a = start + j * gap; d = gap * (1.8 if j == 4 else 1); u = t - a; w = (u >= 0) & (u < d + .3); v = u[w]; hz, late = r.uniform(4.7, 5.5), r.uniform(.45, .9)
        dev[w] = (prev - m) * np.exp(-v / .075) * .9 - .18 * np.exp(-v / .4) + .24 * np.clip((v - late) / .8, 0, 1) * np.sin(2 * np.pi * hz * v + .7 * np.sin(v * 3)) - .55 * np.clip((v - d * .72) / (d * .35), 0, 1) ** 2; amp[w] = (1 - .55 * np.exp(-v / .16)) * (1 + .1 * np.sin(2 * np.pi * hz * v)) * (1 - .45 * np.clip((v - d * .6) / (d * .45), 0, 1)); prev = m
    p = np.arange(n) + np.cumsum(2 ** (dev / 12) - 1); drift = np.convolve(np.pad(p - np.arange(n), SR // 2, 'edge'), np.ones(SR) / SR, 'same')[SR // 2:-(SR // 2)] * .0; p = np.clip(p - drift, 0, n - 1)
    y = np.stack([np.interp(p, np.arange(n), x[:, c]) for c in (0, 1)], 1) * amp[:, None]; e = np.convolve(np.abs(y).mean(1), np.ones(3000) / 3000, 'same')[:, None]; return y + filt(r.standard_normal((n, 2)), 'band', [900, 5200]) * e * .16
def norm(x, r=.08): return x / (np.sqrt((x ** 2).mean()) + 1e-9) * r
def sound(f, n, at, g):
    y = np.zeros((n, 2)); x = load(f'{OUT}/s-{f}.m4a'); i = int(at * SR); m = min(len(x), n - i); y[i:i + m] = x[:m] * g; return y
def mixA(): # the dying music box
    n = 48 * SR; b = norm(load(raw('h-bedA')), .05)[:n]; b = np.vstack([b, np.zeros((n - len(b), 2))]); s = 48
    box = play('box', five(4, 1.5, 12, .85) + five(15, 1.62, 12, .8) + five(27, 1.8, 12, .8) + five(39, 1.5, 12, .7)[:3], 60, s); box = wow(box, 34, .8, 4); box = winddown(box, 28, 47, .62) if 0 else box
    ghost = flat(play('box', five(15, 1.62, 0, .7) + five(27, 1.8, 0, .85), 60, s), -48, .31); low = play('piano', [(a, 5, m, v) for a, m, v in ((13, 28, .8), (13, 29, .7), (25, 27, .9), (25, 28, .8), (37, 22, 1), (37, 23, .9))], 60, s)
    under = play('cello', tri(15, 1.62, 0, .5) + tri(27, 1.8, 0, .75), 60, s) + .7 * play('slow', [(27 + i * 1.8, 1.9, m + 12 + k, .6) for i, m in enumerate(UNDER) for k in (0, 1)], 60, s); q = lambda x, w=.35: hall(x, 3.4, w, 4200)
    y = b * np.linspace(.7, 1.15, n)[:, None] + q(box, .3) * np.interp(np.arange(n) / SR, [0, 26, 28, 48], [1.1, 1.1, 4.2, 4.2])[:, None] + q(filt(ghost, 'low', 2600), .5) * .75 + q(low) * .8 + q(wow(under, 22, .5, 9)) * .7 + sound('key_wind', n, .2, .4) + sound('neck_turn', n, 23.2, .5) + sound('tube_breath', n, 36, .6); y[int(46.8 * SR):] *= np.linspace(1, 0, n - int(46.8 * SR))[:, None]; return y
def mixB(): # somebody is humming, and it is not one of you
    n = 44 * SR; b = norm(load(raw('h-bedB')), .055)[:n]; one = human(load(raw('h-huml')), 1, 2.6); h = np.vstack([np.zeros((2 * SR, 2)), one[:19 * SR], np.zeros((SR, 2)), one[:19 * SR]])[:n]; h = norm(h, .11); h = np.vstack([h, np.zeros((n - len(h), 2))]); e = np.clip((np.arange(n) / SR - 19) / 6, 0, 1)[:, None]
    behind = pan(filt(flat(h, -100, .9), 'low', 1700), -.8) * e; other = pan(flat(h, 38, .45), .8) * e; under = play('cello', tri(23, 2.6, 0, .7) + [(3, 12, 28, .5), (3, 12, 29, .5)], 60, 44); hb = play('timp', [(a + d, .4, 33, v) for a in np.arange(1, 43, 1.7) for d, v in ((0, .55), (.28, .35))], 60, 44)
    return b * np.linspace(.6, 1.5, n)[:, None] + hall(h, 1.6, .18, 5000) + hall(behind, 2.5, .5, 3000) * .8 + hall(other, 2, .4, 4000) * .5 + hall(wow(under, 20, .4, 3), 3, .3, 2500) * .6 + filt(hb, 'low', 160) * .9 + sound('inhale', n, 1.5, .9) + sound('inhale', n, 21.4, 1.3) + sound('mattress', n, 19.2, .5)
def mixC(): # the house wakes
    x = load(raw('h-house')); n = 46 * SR; x = np.vstack([x, np.zeros((max(0, n - len(x)), 2))])[:n]; x = norm(x, .1); cut = int(41.15 * SR); e = np.ones(n); e[cut:] = 0; e = np.convolve(e, np.ones(2000) / 2000, 'same')[:, None]
    end = wow(play('box', [(42.6, 2, 79, .7), (44.2, 1.8, 74, .55)], 60, 46), 40, .9, 2); return x * e + hall(end, 3, .35, 5000) * 1.2 + sound('winding', n, .1, .35)
MIX = dict(a=('music-box', mixA), b=('humming', mixB), c=('house-wakes', mixC))
if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'guides': save(f'{CACHE}/h-hum.mp3', loud(g_hum(), -17), '-b:a', '192k'); save(f'{CACHE}/h-house.mp3', loud(g_house(), -16), '-b:a', '192k')
    if c == 'takes': print(*takes(), sep='\n')
    if c == 'mix':
        for k in sys.argv[2:] or MIX: name, f = MIX[k]; y = loud(filt(f(), 'high', 28), -17.5); save(f'{CACHE}/h-{k}.final.wav', y); print(k, len(y) / SR)
