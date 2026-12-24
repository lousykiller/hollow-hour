"""HER FIRST VISIT (docs/STORY.md): the lightning over the balcony, and its thunder, which does not come until the clock moves in act 7.
Time has stopped, so the flash hangs in the glass and the sound hangs with it: the last note the clock reached, a G, held and shivering.
In act 7 the rest of the very same recording rolls in, and the note is let go at last and falls to D, the one the clock never got to.
  python storm.py takes | sounds ; python bake.py rise frozen"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bake import *; from gen import *; from gen import _curl; from concurrent.futures import ThreadPoolExecutor
from clock import NO, Q, bend, unit; from horror import norm
RISE = dict(
    a=[dict(secs=11, text='[Rising]', plus=['begins almost silent, one low cello note', 'huge dark string orchestra and wordless choir swelling very slowly', 'something enormous revealed above you', 'dissonant, terrible, majestic', 'one single crescendo from nothing to overwhelming', 'cuts off at the loudest moment'] + Q, minus=NO)],
    b=[dict(secs=11, text='[Looking up]', plus=['begins with a breath of low strings', 'tremolo strings climbing', 'deep choir rising in dissonant clusters', 'pipe organ pedal swelling underneath', 'dread growing into terror', 'one single crescendo, stops dead at the peak'] + Q, minus=NO)])
D = ' Very high quality recording. No rain, no wind, no music, no voices.'
FX = {f'strike{i}': (s, p) for i, (s, p) in enumerate(((12, 'One single lightning strike very close: a bright tearing, splitting crack, instantly loud, and then one long deep thunder that rolls away over the hills for ten seconds.'),
    (12, 'Lightning hits right overhead: a violent ripping electric crack like the sky being torn, then heavy rolling thunder fading slowly into the far distance.'), (12, 'A single terrifying close thunderclap with a sharp shredding crack at the very start, followed by long, low, rumbling, echoing thunder dying away.')))}
def fx(k):
    secs, p = FX[k]; b = json.dumps(dict(text=p + D, duration_seconds=secs, prompt_influence=.6, model_id='eleven_text_to_sound_v3'), sort_keys=True); f = f'{RAW}/storm-{k}-{hashlib.sha1(b.encode()).hexdigest()[:8]}.mp3'
    if not os.path.exists(f): open(f + '.json', 'w').write(b); _curl(['-H', 'Content-Type: application/json', '-d', '@' + f + '.json', API + 'sound-generation?output_format=mp3_44100_192'], f)
    return f
def takes():
    with ThreadPoolExecutor(3) as e: a = [e.submit(make, 'rise-' + k, c, 41) for k, c in RISE.items()]; b = [e.submit(fx, k) for k in FX]; return [x.result() for x in a + b]
UP, FREEZE, ROLL = 7., 16., 9.
def T(secs): return np.arange(int(secs * SR)) / SR
def env(t, *pts): return np.interp(t, *zip(*pts))[:, None]
def fit(x, n): return np.vstack([x[:n], np.zeros((max(0, n - len(x)), 2))])
def rise(): # the camera pulls back and climbs to a balcony where there is nothing to see
    t = T(UP); n = len(t); a, b = (norm(load(sorted(glob.glob(f'{RAW}/rise-{k}-*.mp3'))[0])) for k in 'ab'); b = fit(b[int(.27 * SR):], n); a = fit(a[int(.3 * SR):], n); w = env(t, (0, .1), (2, .3), (4, .55), (6, 1.05), (UP, 1.9))
    lean = np.interp(t, [0, 3.5, UP], [0, 0, 5]); bed = bend(b, lean) * .8 + filt(a, 'low', 900) * .6 * env(t, (0, 1), (5, 1), (UP, .4))
    at, tune = (.6, 2.2, 3.8, 5.3), 0                                                                                                      # E G A G, and it hangs there: the clock's four notes again
    for inst, up, g, late in (('cello', -12, 1, 0), ('trombone', -24, .9, 0), ('horn', -12, .9, 1), ('slow', 0, .8, 1), ('choir', 0, .8, 2), ('brass', -12, .8, 2), ('organ', -24, .5, 2)):
        tune = tune + play(inst, [(at[j], (at[j + 1] if j < 3 else UP + .5) - at[j] + .15, MOTIF[j] + up, (.5, .62, .8, 1)[j]) for j in range(late, 4)], 60, UP) * g
    fan = bend(play('trem', [(3.2, 5, m, .85) for m in (57, 58, 63, 64, 69, 70, 76)], 60, UP), np.interp(t, [0, 3.2, UP], [0, 0, 12])) * env(t, (0, 0), (3.2, 0), (5.5, .5), (UP, 1.3))
    y = bed * w * .5 + hall(tune, 3.2, .35, 4500)[:n] * env(t, (0, .5), (4, .8), (UP, 1.6)) * 1.1 + fan * .55; y = y * env(t, (0, 0), (.5, .5), (1.5, 1), (UP, 1)); y[-250:] *= np.linspace(1, 0, 250)[:, None]; return filt(unit(y), 'high', 32)
def ice(secs, semis, seed=2): # one G that cannot move, so it shivers
    t = T(secs); n = len(t); r = np.random.default_rng(seed); x = np.zeros((n, 2))
    for f, g in ((784, .5), (1568, 1), (1573.5, .7), (3136, .32), (4704, .1)):
        for c in (0, 1): j = np.interp(t, np.arange(0, secs + 1, .045), r.uniform(.35, 1, len(np.arange(0, secs + 1, .045)))); x[:, c] += g * j * np.sin(2 * np.pi * np.cumsum(f * 2 ** ((semis + .05 * np.sin(2 * np.pi * (5.6 + c * .3) * t)) / 12)) / SR + c)
    s = play('trem', [(0, secs + 1, 79, .7), (0, secs + 1, 91, .7)], 60, secs); return unit(x) * .55 + unit(bend(s, semis)) * .75
def frozen(): # it hangs as long as the light does, sinks with it, and then something starts to tighten round it
    t = T(FREEZE); n = len(t); z = np.zeros(n); note = ice(FREEZE, z + np.interp(t, [0, 4, FREEZE], [0, 0, .45])) * env(t, (0, 1), (.8, .9), (4, .42), (7, .5), (FREEZE, .7))
    near = play('slow', [(0, 18, 80, .5), (0, 18, 87, .5), (0, 18, 88, .5)], 60, FREEZE); throat = filt(play('oohs', [(0, 18, 55, .5), (0, 18, 56, .5), (0, 18, 61, .4)], 60, FREEZE), 'low', 1400)
    x = note + unit(wow(near, 24, 1.1, 3)) * env(t, (0, 0), (2.5, 0), (7, .5), (FREEZE, .8)) + unit(wow(throat, 30, .6, 5)) * env(t, (0, 0), (2, 0), (7, .6), (FREEZE, .9)); x = hall(x, 3.4, .45, 7000); x[:900] *= np.linspace(0, 1, 900)[:, None]; return x * env(t, (0, 1), (FREEZE - .5, 1), (FREEZE, 0))
def strike(): x = load(fx('strike1')); a = np.abs(filt(x, 'low', 400)).max(1); k = int(1.0 * SR); return x, k + np.flatnonzero(a[k:] > .3 * a.max())[0]   # a dry tearing first, and where the thunder begins
def bolt(): # the first half of it. The tear, the blow, and it stops: no thunder
    x, k = strike(); t = T(1.1); n = len(t); tear = norm(filt(x[k - int(.42 * SR):k], 'high', 700)); tear = fit(tear * np.linspace(1, .5, len(tear))[:, None], n); near = load(fx('strike0')); j = np.flatnonzero(np.abs(near).max(1) > .3 * np.abs(near).max())[0]
    hit = unit(fit(x[k:], n)) + unit(fit(near[j:], n)) * .9; bright = filt(hit, 'high', 1500); clus = play('trem', [(0, 1, m, 1) for m in (79, 80, 85, 86, 91, 92, 97)], 60, 1.1) + play('piano', [(0, 1, m, 1) for m in (22, 23, 28, 29)], 60, 1.1) * 1.5 + play('brass', [(0, 1, m, 1) for m in (43, 44, 49, 50, 55)], 60, 1.1)
    sub = np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t * 14)) / SR) * np.exp(-t * 5); y = hit + bright * 1.2 + unit(tear) * .9 + unit(clus) * .9 + sub[:, None] * .5; y = np.tanh(filt(y, 'high', 34) * 1.2) * env(t, (0, 1), (.35, 1), (.75, .3), (1.1, 0)); return filt(y, 'low', 11000) * .6
def thunder(): # the other half, a hundred years late and miles away; and the note comes down
    x, k = strike(); t = T(ROLL); n = len(t); far = fit(x[k:], n); far = filt(filt(far, 'low', 900, 1), 'low', 1600); e = np.convolve(np.abs(far).max(1), np.ones(SR // 2) / (SR // 2), 'same'); far = far / (e[:, None] + .12 * e.max()) * env(t, (0, .0), (.5, .35), (1.5, 1), (3, .85), (5, .6), (7, .3), (ROLL, 0)); far = hall(far, 5, .5, 1200)
    fall = np.interp(t, [0, .9, 3.2, ROLL], [0, 0, -5, -5]); note = ice(ROLL, fall, 6) * env(t, (0, 0), (.25, 1), (1, .9), (3.2, .5), (5, .22), (7, 0)); ground = play('slow', [(2.9, 5.5, 50, .5), (2.9, 5.5, 62, .45)], 60, ROLL) + play('oohs', [(2.9, 5.5, 62, .4)], 60, ROLL) * .6
    y = unit(far) * 1. + hall(note, 4, .6, 4000) * .2 + unit(ground) * .16 * env(t, (0, 1), (6, .9), (ROLL, 0)); return y * env(t, (0, 1), (ROLL - .8, 1), (ROLL, 0))
def sounds():
    p = OUT + '/index.json'; d = json.load(open(p))
    for k, y, row, kb in (('bolt', bolt(), [1.35, 1], 192), ('thunder_late', loud(thunder(), -19), [.75], 80)):
        save(f'{OUT}/s-{k}.m4a', y, '-c:a', 'aac', '-b:a', f'{kb}k', '-movflags', '+faststart'); save(f'{CACHE}/s-{k}.final.wav', y); d['sounds'][k] = [f's-{k}.m4a', round(len(y) / SR, 2), *row]
    d['v'] = int(time.time()); json.dump(d, open(p, 'w'), separators=(',', ':'))
if __name__ == '__main__':
    if sys.argv[1] == 'takes': print(*takes(), sep='\n')
    if sys.argv[1] == 'sounds': sounds()
