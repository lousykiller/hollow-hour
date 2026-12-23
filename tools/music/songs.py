"""Every piece in the game, written out as notes. Each is a guide for the recorded take (see take.py) and a loop by itself.
LOOP = beats in one pass; a guide plays one pass and then the start again, so the end can be folded onto the beginning."""
from theme import *
S = {}
def song(k, bpm, loop, beats, parts, room=(2.8, .32, 4200)):
    """loop beats, bar length in beats; everything that starts in the first two bars is played again after the loop"""
    tail = 2 * beats; out = []
    for inst, notes, o in parts: out.append((inst, sorted(notes + [(b + loop, d, n, v) for b, d, n, v in notes if b < tail]), o))
    S[k] = dict(bpm=bpm, loop=loop, tail=tail, secs=(loop + tail) * 60 / bpm, body=loop * 60 / bpm, parts=out, room=room)
P = lambda i, n, **o: (i, n, o)
def hold(cs, beats, up=0, vel=.4, skip=1): return [(b, beats, n + up, vel) for b, c in cs for n in c[skip:]]
def roots(cs, beats, up=0, vel=.6): return [(b, beats, c[0] + up, vel) for b, c in cs]
def oom(cs, vel=.4, up=0): # waltz: bass, chord, chord
    return [(b, .9, c[0], vel * 1.4) for b, c in cs], [(b + k, .5, n + up, vel) for b, c in cs for k in (1, 2) for n in c[1:]]
def hits(pat, bars, beats=4, vel=.7, start=0): # pat = [(beat, drum, vel), ...]
    return [(start + b * beats + at, .3, d, v * vel) for b in range(bars) for at, d, v in pat]

# --- the main theme: music box, then cello, then everyone, and the last line left out ---
def _title():
    cs = [(b, Em) for b in (0, 3, 6, 9)] + chords([0, 1, 2, 3, 4], 3, 12); cs[-1] = (cs[-1][0], B7); up2 = [c for c in cs if c[0] >= 36]
    box = call(0, 1.5, 12, .8) + sing(0, 12, 12, .72, 1.3) + sing(1, 24, 12, .66, 1.3) + sing(4, 60, 12, .5, 1.3)
    song('title', 88, 72, 3, [P('box', box, g=.9, pan=.15, wow=10, wet=.38), P('cello', sing(1, 24, -12, .5) + sing(2, 36, -12, .75) + sing(3, 48, -12, .85) + sing(4, 60, -12, .8), g=.8, pan=.25),
        P('violin', sing(2, 36, 0, .5) + sing(3, 48, 12, .75) + sing(4, 60, 12, .8), g=.5, pan=-.3), P('slow', hold(cs[4:], 3, 0, .4) + hold(up2, 3, 12, .45), g=.55), P('harp', [(b + k, 2.5, n + 12, .4) for b, c in cs[4:] for k, n in enumerate(c[1:])], g=.55, pan=-.4),
        P('bass', roots(cs, 3, 0, .6), g=.85), P('choir', hold(up2, 3, 12, .45, 2), g=.6, wet=.5), P('bells', [(0, 9, 40, .6), (36, 9, 45, .8), (60, 9, 43, .8)], g=.45, wet=.55), P('timp', [(b, 1, 40, v) for b, v in [(34, .3), (34.5, .4), (35, .5), (35.5, .65), (36, .85), (47, .6), (48, .85), (60, .9)]], g=.7)])
_title()

# --- the Host: his favourite dance record, a little too pleased with itself ---
def _host():
    bars = [Em, Em, C, B7, Am, Em, C, B7, Am, Am, F, B7, C, D, G, B7]; cs = [(i * 4, c) for i, c in enumerate(bars)]
    mel = quad(0, 0, 12, .7, .92) + quad(1, 16, 12, .7, .92) + quad(2, 32, 0, .72, .92) + quad(4, 48, 12, .7, .92)
    song('host', 104, 64, 4, [P('clarinet', mel, g=.8, pan=.1), P('muted', [(b + 2.5, .4, c[-1] + 12, .5) for b, c in cs] + [(b + 3.5, .4, c[-2] + 12, .45) for b, c in cs], g=.5, pan=-.3), P('piano', [(b + k, .35, n + 12, .45) for b, c in cs for k in (1, 3) for n in c[1:]], g=.7),
        P('tuba', [(b, .8, c[0], .6) for b, c in cs] + [(b + 2, .8, c[0] + 7, .5) for b, c in cs], g=.6), P('violin', [(b, 3.6, c[-1] + 12, .35) for b, c in cs], g=.4, pan=.35), P('drums', hits([(0, 35, .4), (1, 38, .25), (2, 35, .35), (3, 38, .3), (3.5, 38, .15)], 16), g=.35)], (1.2, .2, 3500))
_host()

# --- Suet: something very heavy is carrying something very hot ---
def _suet(k, bpm, boss):
    bars = [Em, Em, C, B7, Em, Em, Am, B7]; cs = [(i * 4, c) for i, c in enumerate(bars)]; low = [(b, d, m - 24, v) for b, d, m, v in call(0, 1.5, 0, .85, ring=.8, last=1.2) + call(16, 1.5, 0, .85, ring=.8, last=1.2)]
    pots = hits([(1, 80, .5), (2.66, 56, .4), (3, 81, .5)], 8) + hits([(0, 35, 1), (2, 41, .8)], 8)
    ps = [P('tuba', low + [(b + x, .45, c[0] - (12 if c[0] > 40 else 0), .75) for b, c in cs if b % 16 >= 8 for x in (0, 1.5, 2, 3)], g=1), P('bassoon', [(b + x, .4, n, .6) for b, c in cs for x, n in ((1, c[2]), (1.66, c[1]), (3, c[2]), (3.66, c[1] - 1))], g=.8, pan=.25),
        P('bass', [(b + x, .7, c[0], .7) for b, c in cs for x in (0, 2)], g=.7), P('pizz', [(b + x, .3, n + 12, .55) for b, c in cs for x in (1, 3) for n in c[1:]], g=.6, pan=-.3), P('drums', pots, g=.6), P('timp', [(b, 1, c[0], .7) for b, c in cs], g=.7)]
    if boss: ps += [P('brass', [(b, .5, n, .9) for b, c in cs for n in c[1:]] + [(b + 2.66, .3, n, .8) for b, c in cs for n in c[1:]], g=.6), P('trombone', [(b, d, m + 12, v) for b, d, m, v in low], g=.8, pan=-.2), P('strings', [(b + i * .5, .4, c[0] + 24 + (i & 1), .6) for b, c in cs for i in range(8)], g=.5), P('snare' if 0 else 'drums', hits([(i * .5, 38, .35 + .3 * (i % 4 == 2)) for i in range(8)], 8), g=.5)]
    else: ps += [P('clarinet', [(b + 8, d, m - 12, .5) for b, d, m, v in quad(0, 0, 0, .5, .8, .5)], g=.5, pan=.3)]
    song(k, bpm, 32, 4, ps, (1.6, .25, 3600))
_suet('kitchen', 80, False); _suet('suet', 112, True)

# --- Nettle: a nursery music box with a tooth missing ---
def _nettle(k, bpm, boss):
    m = []; [m.extend([(b, d, n, v) for i, (b, d, n, v) in enumerate(call(s, 1, 12, .8, last=1.6)) if not (s == 18 and i == 3)]) for s in (0, 9, 18, 27)]
    ls = sing(0, 6, 24, .4, 1.2)[3:] + sing(1, 24, 24, .4, 1.2)[3:]
    cs = [(i * 3, c) for i, c in enumerate([Em, Em, Em, F, Em, Em, Am, B7, Em, F, Em, B7])]
    ps = [P('box', m, g=1, wow=26, wowhz=.9, pan=.1), P('celesta', ls, g=.6, pan=-.35, wow=15), P('drums', hits([(0, 76, .35), (1, 77, .2), (2, 77, .2)], 12, 3), g=.4), P('slow', [(b, 6, n, .3) for b in (0, 12, 24) for n in (76, 77)], g=.4), P('bass', roots(cs, 3, 0, .45), g=.7),
        P('oohs', [(9, 6, 71, .4), (15, 3, 70, .4), (27, 6, 71, .45), (33, 3, 66, .4)], g=.5, wet=.6)]
    if boss: ps += [P('strings', [(b + i * .5, .3, 64 + (12 if i % 2 else 0) + (1 if b % 12 == 9 else 0), .7) for b, c in cs for i in range(6)], g=.7), P('trem', [(b, 3, n + 24, .65) for b, c in cs for n in c[1:3]], g=.6), P('timp', [(b, 1, c[0], .8) for b, c in cs], g=.8), P('pizz', [(b + x, .3, n + 12, .7) for b, c in cs for x in (1, 2) for n in c[1:]], g=.6), P('piano', [(b, .4, n - 12, .8) for b, c in cs for n in (c[0], c[0] + 1)], g=.6)]
    song(k, bpm, 36, 3, ps, (2.2, .34, 6000))
_nettle('nursery', 84, False); _nettle('nettle', 152, True)

# --- Thorne: an old English tune, out in the snow too long ---
def _thorne(k, bpm, boss):
    cs = [(i * 3, c) for i, c in enumerate([Em, Em, C, Em, Am, Em, C, B7, Am, Am, F, B7, C, Em, D, Em])]; mel = sing(0, 0, 0, .7) + sing(1, 12, 0, .7) + sing(2, 24, 0, .75) + sing(3, 36, 0, .7)
    ps = [P('whistle' if not boss else 'violin', [(b, d, m + 12, v) for b, d, m, v in mel], g=.6, pan=.15), P('violin', mel, g=.6, pan=-.25), P('reed', [(b, 6.2, n, .4) for b in range(0, 48, 6) for n in (40, 47, 52)], g=.5), P('cello', roots(cs, 3, 0, .55), g=.7), P('harp', [(b + x, 2, c[1 + x] + 12, .4) for b, c in cs for x in (0, 1, 2)], g=.5, pan=.35)]
    if boss: ps += [P('drums', hits([(0, 41, 1), (1, 43, .5), (1.5, 43, .6), (2, 41, .8), (2.5, 43, .5)], 16, 3), g=.9), P('strings', [(b + i * .5, .35, c[1 + i % 3] + 12, .65) for b, c in cs for i in range(6)], g=.6), P('horn', [(b, d, m, .85) for b, d, m, v in mel], g=.7), P('drums', hits([(0, 81, .5), (2.75, 80, .4)], 16, 3), g=.5)]
    song(k, bpm, 48, 3, ps, (3.2, .36, 4500))
_thorne('garden', 80, False); _thorne('thorne', 176, True)

# --- Latch: two hundred guests who never got their coats ---
def _latch(k, bpm, boss):
    cs = [(i * 3, c) for i, c in enumerate([Em, Em, C, Em, Am, Em, C, B7, Am, Am, F, B7, C, D, G, B7])]; lo, up = oom(cs, .45, 12); mel = sing(0, 0, 12, .75) + sing(1, 12, 12, .75) + sing(2, 24, 12, .8) + sing(4, 36, 12, .8)
    if not boss: ps = [P('harpsi', mel + [(b + x, .8, c[1 + x], .45) for b, c in cs for x in (0, 1, 2)], g=.8, pan=.1), P('pizz', lo + up, g=.7, pan=-.2), P('clarinet', [(b, 3, c[-1], .35) for b, c in cs], g=.4, pan=.4)]
    else: ps = [P('violin', mel, g=.8, pan=-.2), P('strings', [(b, d, m - 12, v) for b, d, m, v in mel] + up, g=.7), P('bass', lo, g=.9), P('flute', [(b + 1.5, .4, m + 13, .5) for b, d, m, v in mel if d >= 3] + [(b, d, m + 12, .5) for b, d, m, v in mel], g=.45, pan=.4), P('piano', up, g=.5), P('horn', [(b, 3, n, .45) for b, c in cs for n in c[1:]], g=.45), P('drums', hits([(0, 35, .7), (1, 38, .25), (2, 38, .25)], 16, 3), g=.45), P('timp', [(b, 1, c[0], .6) for b, c in cs], g=.6)]
    song(k, bpm, 48, 3, ps, (2.6, .32, 4500))
_latch('library', 112, False); _latch('waltz', 168, True)

# --- Odette: the same song, from the one who wrote it ---
def _odette():
    cs = chords([0, 1, 4], 3, 0); cs[-1] = (cs[-1][0], B7); mel = sing(0, 0, 0, .55, 1.1) + sing(1, 12, 0, .55, 1.1) + sing(4, 24, 0, .5, 1.1)
    song('odette', 72, 36, 3, [P('piano', [(b, d, m, v) for b, d, m, v in mel] + [(b + x, 2.4, n, .3) for b, c in cs for x, n in ((0, c[0]), (1, c[2]), (2, c[3]))], g=.9, low=2600), P('cello', [(b, d, m - 12, .5) for b, d, m, v in mel if b >= 12], g=.6, pan=.3), P('oohs', [(b, d, m, .5) for b, d, m, v in mel if b >= 24], g=.6, wet=.6), P('slow', hold(cs, 3, 0, .28), g=.4)], (3.6, .4, 3800))
_odette()

# --- the Keeper: the clock itself ---
def _keeper(k, bpm, boss):
    bars = [Em, Em, C, B7, Em, Em, F, B7]; cs = [(i * 4, c) for i, c in enumerate(bars)]; mot = call(0, 1.5, -12, .9, ring=1, last=1.3) + call(16, 1.5, -12, .9, ring=1, last=1.3)
    tick = [(i, .2, 76 if i % 2 == 0 else 77, .5) for i in range(32)]
    ps = [P('drums', tick, g=.6, pan=.3), P('bass', roots(cs, 4, 0, .7), g=.9), P('bells', [(0, 8, 52, .8), (16, 8, 52, .8), (12, 4, 47, .6)], g=.6, wet=.5), P('horn', mot, g=.7)]
    if boss: ps += [P('brass', [(b, d, m, v) for b, d, m, v in mot] + [(b, d, m + 12, v) for b, d, m, v in mot], g=.9), P('organ', hold(cs, 4, 0, .6) + roots(cs, 4, 0, .7), g=.5), P('choir', hold(cs, 4, 12, .85), g=.8), P('timp', [(b + x, .5, c[0], v) for b, c in cs for x, v in ((0, 1), (1.5, .7), (2, .85), (3, .7), (3.5, .8))], g=.9), P('strings', [(b + i * .5, .35, c[1 + (i * 2) % 3] + 12 + (12 if i % 4 == 3 else 0), .75) for b, c in cs for i in range(8)], g=.7), P('drums', hits([(1, 38, .7), (3, 38, .8), (3.5, 38, .5), (0, 35, 1), (2, 35, .9), (.5, 81, .4), (2.5, 80, .4)], 8), g=.6)]
    else: ps += [P('slow', hold(cs, 4, 0, .35), g=.5), P('pizz', [(b + i * .5, .3, c[0] + 12 + (12 if i % 4 == 1 else 7 if i % 4 == 2 else 1 if i % 4 == 3 else 0), .45) for b, c in cs for i in range(8)], g=.5)]
    song(k, bpm, 32, 4, ps, (3.0, .32, 3800))
_keeper('workshop', 72, False); _keeper('keeper', 132, True)

# --- running for your life ---
def _chase():
    r = [40, 40, 41, 40, 40, 43, 41, 39, 40, 40, 41, 40, 45, 43, 41, 39]; mot = [(b, d, m, v) for s in (0, 16, 32, 48) for b, d, m, v in call(s, 1, 0, .95, ring=.9, last=2)]
    song('chase', 160, 64, 4, [P('strings', [(i * 4 + j * .5, .3, x + 12 + [0, 0, 12, 0, 1, 0, 7, 6][j], .85) for i, x in enumerate(r) for j in range(8)], g=.9), P('bass', [(i * 4 + j * .5, .3, x, .85) for i, x in enumerate(r) for j in range(8)], g=.9), P('trombone', [(b, d, m - 12, v) for b, d, m, v in mot], g=.8, pan=-.2), P('brass', mot, g=.8, pan=.2),
        P('drums', hits([(0, 41, 1), (.75, 41, .7), (1.5, 43, .8), (2, 41, 1), (2.75, 41, .7), (3, 45, .7), (3.5, 45, .8)], 16) + hits([(1, 38, .7), (3, 38, .9)], 16), g=1), P('trem', [(i * 4, 4, n, .7) for i in range(16) for n in ((76, 77) if i % 4 < 2 else (79, 80))], g=.6), P('timp', [(i * 4 + x, .5, r[i], .9) for i in range(16) for x in (0, 1.5, 3)], g=.8)], (1.8, .22, 5000))
_chase()

# --- 1986, in the walls, on a cassette ---
def _den():
    bars = [Em, C, G, D, Em, C, Am, B7]; cs = [(i * 4, c) for i, c in enumerate(bars)]
    song('den', 100, 32, 4, [P('syn', call(0, 1, 12, .7, last=2) + quad(1, 8, 12, .6, .9, .5) + call(16, 1, 12, .7, last=2) + quad(4, 24, 12, .6, .9, .5), g=.45, wow=8), P('synbass', [(b + i * .5, .35, c[0] - (12 if c[0] > 43 else 0) + (12 if i % 2 else 0), .7) for b, c in cs for i in range(8)], g=.7), P('pad', hold(cs, 4, 12, .5), g=.6, wow=8),
        P('epiano', [(b + i * .5, .5, c[1 + (i % 3)] + 24, .4) for b, c in cs for i in range(8)], g=.4, pan=.3), P('drums', hits([(0, 36, .9), (1, 40, .8), (2, 36, .8), (2.5, 36, .6), (3, 40, .8)] + [(i * .5, 42, .35) for i in range(8)], 8), g=.6)], (1.0, .2, 6000))
_den()

# --- the endings ---
def _dawn():
    maj = [G, G, C, G, C, G, Am, D, Am, G, C, D, C, D, G, G]; cs = [(i * 3, c) for i, c in enumerate(maj)]; mel = call(0, 1.5, 12, .55) + sing(4, 12, 12, .6) + sing(5, 24, 0, .7) + sing(5, 36, 12, .7)
    song('dawn', 76, 48, 3, [P('piano', mel + [(b + x, 2, c[1 + x], .35) for b, c in cs for x in (0, 1, 2)], g=.9), P('slow', hold(cs[4:], 3, 0, .4), g=.6), P('cello', sing(5, 36, -12, .6), g=.6, pan=.3), P('bass', roots(cs[4:], 3, 0, .5), g=.7), P('harp', [(b + x * .5, 1, c[1 + x % 3] + 12 * (1 + x // 3), .35) for b, c in cs[8:] for x in range(6)], g=.45, pan=-.35), P('flute', sing(5, 36, 12, .45), g=.4, pan=.2), P('box', call(36, 1.5, 24, .3), g=.4)], (2.6, .3, 6000))
_dawn()
def _credits():
    bars = [Em, Em, C, B7, Am, Em, C, B7, G, D, C, G, C, D, G, G]; cs = [(i * 4, c) for i, c in enumerate(bars)]; mel = quad(0, 0, 0, .85, .85) + quad(1, 16, 0, .85, .85) + quad(5, 32, 0, .9, .85) + quad(5, 48, 0, .95, .85)
    song('credits', 176, 64, 4, [P('trumpet', mel, g=.7, pan=.15), P('clarinet', [(b, d, m + 12, v) for b, d, m, v in mel], g=.5, pan=-.3), P('trombone', [(b + x, .4, n, .7) for b, c in cs for x in (1.66, 3.66) for n in c[1:]], g=.5), P('bass', [(b + x, .8, c[0] + n, .8) for b, c in cs for x, n in ((0, 0), (1, 4 if c in (G, C, D) else 3), (2, 7), (3, 9))], g=1), P('piano', [(b + x, .3, n + 12, .6) for b, c in cs for x in (1, 3) for n in c[1:]], g=.7),
        P('drums', hits([(0, 51, .7), (1, 51, .6), (1.66, 51, .5), (2, 51, .7), (3, 51, .6), (3.66, 51, .5), (0, 36, .7), (1, 38, .6), (2, 36, .6), (3, 38, .65)], 16), g=.6), P('organ', hold(cs, 4, 12, .4), g=.25)], (1.2, .18, 6000))
_credits()
def _lullaby():
    cs = chords([0, 1, 2, 4], 3, 0); mel = sing(0, 0, 0, .7, 1.1) + sing(1, 12, 0, .7, 1.1) + sing(2, 24, 0, .75, 1.1) + sing(4, 36, 0, .7, 1.1)
    song('lullaby', 69, 48, 3, [P('oohs', mel, g=1, wet=.5), P('choir', hold(cs, 3, 0, .35), g=.5, wet=.6), P('bass', roots(cs, 3, 0, .6), g=.8), P('bells', [(b, 8, n, .6) for b, n in ((0, 52), (12, 45), (24, 53), (36, 48))], g=.5, wet=.6), P('timp', [(b, 1, 40, .4) for b in range(0, 48, 3)], g=.5), P('slow', hold(cs, 3, 12, .25, 2), g=.35)], (4.0, .42, 4000))
_lullaby()
def _letgo():
    cs = [(i * 3, c) for i, c in enumerate([C, G, Am, D, C, D, G, G, C, G, Am, D, C, D, G, G])]; mel = sing(4, 0, 0, .5, 1.1) + sing(5, 12, 0, .6, 1.1) + sing(4, 24, 0, .7, 1.1) + sing(5, 36, 12, .75, 1.1)
    song('letgo', 63, 48, 3, [P('slow', hold(cs, 3, 0, .4) + hold(cs[8:], 3, 12, .45), g=.8), P('cello', [(b, d, m - 12, v) for b, d, m, v in mel if b < 24], g=.8, pan=.25), P('violin', [(b, d, m + (12 if b < 36 else 0), v) for b, d, m, v in mel if b >= 24], g=.7, pan=-.2), P('oohs', sing(5, 12, 0, .5) + sing(5, 36, 0, .7), g=.7, wet=.5), P('bass', roots(cs, 3, 0, .5), g=.8), P('harp', [(b + x, 2, c[1 + x] + 12, .35) for b, c in cs for x in (0, 1, 2)], g=.5, pan=.35), P('horn', hold(cs[8:], 3, 0, .4), g=.4)], (3.6, .38, 5000))
_letgo()

# --- The Years: the five notes, over and over, faster than anyone can count, and then nothing ---
def _years():
    rounds, tempo, sec, beat = [], [], 0, 0; bpm = 62.0
    while sec < 24.2: rounds.append((beat, sec)); tempo.append((beat, bpm)); sec += 6 * 60 / bpm; beat += 6; bpm *= 1.27 if len(rounds) > 1 else 1.1
    cs = [Em, C, Am, B7]; n = len(rounds); w = lambda i: i / n; parts = {k: [] for k in 'box piano harp strings slow bells brass choir timp bass'.split()}
    for i, (b, _) in enumerate(rounds):
        c = cs[i % 4]; m = call(b, 1, 0, .8, ring=1, last=2)
        parts['box'] += [(x, d, p + 12, v) for x, d, p, v in m]; parts['bass'].append((b, 6, c[0], .6)); parts['slow'] += [(b, 6, q + 12, .25 + .6 * w(i)) for q in c[1:]]
        if i > 0: parts['piano'] += [(x, d, p, .4 + .5 * w(i)) for x, d, p, v in m]
        if i > 1: parts['harp'] += [(b + j * .5, .5, c[1 + j % 3] + 12 * (1 + j // 6), .4 + .4 * w(i)) for j in range(12)]
        if i > 2: parts['strings'] += [(b + j * .5, .4, c[1 + (j * 2) % 3] + 24, .4 + .6 * w(i)) for j in range(12)]; parts['timp'] += [(b, 1, c[0], .5 + .5 * w(i)), (b + 3, 1, c[0], .4 + .5 * w(i))]
        if i > 3: parts['bells'].append((b, 4, c[0] + 12, .6))
        if i > 4: parts['brass'] += [(x, d, p, .5 + .5 * w(i)) for x, d, p, v in m]; parts['choir'] += [(b, 6, q + 12, .5 + .45 * w(i)) for q in c[1:]]
    parts['timp'].append((beat, .2, 40, 1))
    S['years'] = dict(bpm=tempo, loop=0, tail=0, secs=sec + .3, body=sec + .3, room=(1.6, .25, 5000), once=1, parts=[P(k, v, g=dict(box=.9, brass=.8, choir=.7, slow=.6, harp=.5, bells=.5).get(k, .7), pan=dict(harp=-.4, box=.2, piano=-.15).get(k, 0)) for k, v in parts.items()])
_years()
# --- a breath, once it is over: no answer, only the next line of the song ---
def _safe():
    cs = chords([1], 3, 0) + [(12, C), (15, Em)]; song('safe', 66, 18, 3, [P('harp', [(b + x, 2.5, c[1 + x] + 12, .4) for b, c in cs for x in (0, 1, 2)], g=.8), P('celesta', call(9, 1, 12, .4, last=3), g=.6), P('cello', sing(1, 0, -12, .6, 1.05) + [(12, 6, 52, .5)], g=.8, pan=.2), P('slow', hold(cs, 3, 0, .3), g=.6), P('bass', roots(cs, 3, 0, .4), g=.6)], (3.4, .4, 4500))
_safe()
