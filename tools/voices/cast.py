"""Who sounds like what. voice: blend of base voices. fx(x) turns the clean read into the character."""
from fx import *
P = lambda **k: k
noise = lambda n, g, lo, hi, seed=1: band(np.random.default_rng(seed).standard_normal(n) * g, lo, hi, 2)

def tube(x):       # a kind old gentleman coming out of a brass pipe in the wall
    y = band(drive(x, 2.2), 330, 3100); y = mix((y, .6, 0), (ring(y, [(410, 1), (820, .7), (1240, .5), (1910, .3)], .018), .55, 0))
    return room(mix((y, 1, 0), (y, .28, .062), (noise(len(y), .004, 900, 5000), 1, 0)), .5, .16, 2400)
def keeper(x):     # the same man, twelve feet tall and made of clockwork
    lo = body(x, .80, -4.5); sub = body(x, .72, -10); y = mix((lo, 1, 0), (drive(sub, 3), .55, .012), (ring(lo, [(97, 1), (233, .8), (611, .35), (1467, .2)], .09), .35, .01))
    return room(mix((y, 1, 0), (ticks(len(y) + SR // 2, 116, .05, 1900), 1, 0)), 2.6, .34, 2600)
def keeper_soft(x): return room(body(x, .96, -1), 1.8, .2, 3000)
def suet(x):       # an enormous cook with his head stuck in a stock pot
    y = drive(body(x, .74, -5), 1.6); return room(band(mix((y, .75, 0), (ring(y, [(148, 1), (392, .9), (705, .6), (1130, .45), (2210, .25)], .055), .8, .004)), 70, 4200), .7, .2, 2200)
def nettle(x):     # a porcelain nanny who has not blinked since supper: prim, close, tiny cracks between words
    y = body(x, 1.08, 1.5); w = whisper(y); g = band(y, 900); r = np.random.default_rng(8); tk = np.zeros(len(y) + SR // 3)
    for _ in range(int(len(y) / SR * 3.2)):
        i = r.integers(0, len(y)); t = np.arange(int(.05 * SR)) / SR; tk[i:i + len(t)] += r.uniform(.03, .11) * np.sin(2 * np.pi * r.choice([2900, 3700, 5200]) * t) * np.exp(-t * 170)
    return room(mix((y, .8, 0), (w, .55, 0), (ring(g, [(2350, 1), (3480, .7), (5170, .5)], .03), .22, 0), (tk, 1, 0)), .6, .13, 7000)
def latch(x):      # a perfect butler murmuring right behind your ear, two of him a hair out of step
    a, b = body(x, .96, -.5), body(x, 1.06, .2); return room(mix((a, .9, 0), (whisper(a), .5, 0), (b, .5, .06)), .35, .07, 6000)
def thorne(x):     # frozen gardener: gravel, breath and wind
    y = body(x, .84, -3.5); w = whisper(y); am = 1 + .45 * np.sin(2 * np.pi * 31 * np.arange(len(y)) / SR)
    z = mix((drive(y * am, 2.5), .62, 0), (w, 1.1, 0)); wind = noise(len(z) + SR, .02, 250, 900) * (1 + .6 * np.sin(np.arange(len(z) + SR) / SR * 2.1))
    return room(mix((z, 1, 0), (wind, 1, 0)), 1.1, .16, 3000)
def hum(notes, base=1.0):   # the Hush: no words, ever. A lullaby through a closed mouth, ending on one sharp held note when she sees you
    f = np.concatenate([np.full(int(d * SR), h * base) for h, d in notes]); k = int(.09 * SR); f = np.convolve(np.pad(f, k, 'edge'), np.hanning(k) / np.hanning(k).sum(), 'same')[k:-k]
    n = len(f); t = np.arange(n) / SR; f = f * (1 + .011 * np.sin(2 * np.pi * 5.1 * t) * np.clip(t, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(n); i = 0; env = np.zeros(n)
    for h in range(1, 14): y += np.sin(h * ph + h) / h ** 1.35 * np.exp(-((h * f - 270) / 330) ** 2 * .5) + .05 * np.sin(h * ph) * np.exp(-((h * f - 1150) / 260) ** 2)
    for h, d in notes: m = int(d * SR); e = np.minimum(1, np.arange(m) / (.07 * SR)) * np.minimum(1, (m - np.arange(m)) / (.12 * SR)); env[i:i + m] = .35 + .65 * e; i += m
    return y * env + noise(n, .035, 150, 900, 6) * (1 + np.sin(2 * np.pi * .4 * t))
LULLABY = [(329.6, .62), (392, .62), (440, .62), (392, .62), (293.7, 1.5)]
def hush(_): return room(hum(LULLABY + [(329.6, .5), (392, .5), (466.2, 2.2)], .5), 1.2, .22, 2600)
def suet_free(x): return room(body(x, .84, -3), .6, .1, 4000)    # the pot is off: a tired, gentle man
def odette(x): return room(body(x, .98, 0), 1.7, .2, 5200)
def pip(x):        # eight years old, and a hundred
    y = body(x, 1.2, 3); return room(mix((y, 1, 0), (body(y, 1, 12), .05, .03), (whisper(y), .16, .09)), 1.7, .22, 7000)
def walkie(x):     # Wren over the walkie-talkie
    y = band(drive(body(x, 1.09, .8), 3), 420, 3000); n = len(y); h = noise(n, .012, 700, 3500)
    clk = noise(int(.07 * SR), .16, 900, 3600, 9); return mix((clk, 1, 0), (y + h, 1, .09), (clk, .8, .10 + n / SR))
def kid(size, pitch=0): return lambda x: room(body(x, size, pitch), .4, .07, 5000)
def walls(x):      # the house itself, whispering from three places at once
    w = whisper(x); lo = whisper(body(x, .8, 0)); hi = whisper(body(x, 1.15, 0))
    return swell(mix((w, 1, .12), (lo, .9, 0), (hi, .6, .31)), 1.3, .7)

CAST = {
  'voice':       P(voice={'bm_george': .7, 'bm_fable': .3}, speed=.86, fx=tube),
  'keeper':      P(voice={'bm_george': .7, 'bm_fable': .3}, speed=.80, fx=keeper),
  'keeper_soft': P(voice={'bm_george': .7, 'bm_fable': .3}, speed=.76, fx=keeper_soft),
  'suet':        P(voice={'am_santa': .6, 'bm_lewis': .4}, speed=.92, fx=suet),
  'nettle':      P(voice={'bf_isabella': .6, 'bf_emma': .4}, speed=.78, fx=nettle),
  'latch':       P(voice={'bm_daniel': .6, 'bm_fable': .4}, speed=.84, fx=latch),
  'thorne':      P(voice={'bm_lewis': .7, 'am_onyx': .3}, speed=.76, fx=thorne),
  'hush':        P(voice={'af_nicole': .6, 'bf_lily': .4}, speed=.8, fx=hush),
  'suet_free':   P(voice={'am_santa': .6, 'bm_lewis': .4}, speed=.82, fx=suet_free),
  'gerald':      P(voice={'am_eric': .6, 'am_puck': .4}, speed=1.14, fx=kid(1.1, 3.2)),
  'odette':      P(voice={'bf_lily': .7, 'af_nicole': .3}, speed=.84, fx=odette),
  'pip':         P(voice={'af_sky': .5, 'bf_lily': .5}, speed=.88, fx=pip),
  'wren':        P(voice={'af_jessica': .8, 'af_sky': .2}, speed=1.08, fx=walkie),
  'dex':         P(voice={'am_michael': .5, 'am_liam': .5}, speed=1.02, fx=kid(1.0, -.5)),
  'milo':        P(voice={'am_puck': 1}, speed=1.14, fx=kid(1.09, 2.2)),
  'sage':        P(voice={'af_kore': 1}, speed=1.0, fx=kid(1.03, 2.5)),
  'ivy':         P(voice={'af_river': .5, 'af_nicole': .2, 'af_alloy': .3}, speed=.96, fx=kid(1.05, .5)),
  'walls':       P(voice={'af_nicole': .5, 'bm_fable': .5}, speed=.72, fx=walls),
}
