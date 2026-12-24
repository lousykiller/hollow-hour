"""THE CLOCK THAT TRIES (docs/STORY.md): the music for the great clock in the title scene, one piece that starts with the first try.
The hand reaches three times. The tune reaches with it, one note further each time, and is always dragged back before the last note.
Then something enormous locks shut (its own sound, past the compressor), and there is nothing at all. Nothing here ticks and nothing rings: the first tick of the night is saved for act 5.
  python clock.py takes | lock ; python bake.py clock above"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bake import *; from gen import *; from gen import _curl; from concurrent.futures import ThreadPoolExecutor
from horror import norm
NO = ['bell', 'bells', 'chime', 'clock ticking', 'percussion loop', 'beat', 'melody', 'drum kit', 'guitar', 'synth pop', 'major key', 'heroic', 'uplifting', 'lyrics', 'gentle ending', 'fade out']
Q = ['horror film score', 'orchestral, recorded in a huge stone hall', 'atonal', 'great production quality', 'instrumental']
RISE = dict(
    a=[dict(secs=9, text='[Climb]', plus=['a huge string section sliding slowly upward from a low growl to a screaming cluster', 'bowed iron groaning under enormous strain', 'low brass swelling', 'one single unbroken crescendo from nothing to unbearable', 'cuts off at the loudest moment'] + Q, minus=NO)],
    b=[dict(secs=9, text='[Strain]', plus=['double basses and trombones grinding upward a little at a time', 'tremolo violins climbing higher and higher', 'metal bending, about to snap', 'a wordless choir rising to a scream', 'one single crescendo, faster and faster', 'stops dead at the peak'] + Q, minus=NO)])
D = ' Horror film sound design, very high quality, no music, no voice, no bell, no ringing, no ticking.'
FX = dict(
    lock1=(4, 'One single gigantic impact: a colossal iron gear slams back and locks shut inside a stone tower, enormous sub bass weight, dull and dead, like a bank vault door the size of a house closing once.'),
    lock2=(4, 'One huge cannon-deep boom with a heavy iron bolt slamming home at the same instant, dry and brutal, dust falling after it.'),
    wrench=(2, 'Huge rusted iron gears are wrenched violently backwards for half a second and stop, tearing metal, brutal, close.'),
    groan1=(4, 'Enormous iron beam groaning louder and louder under unbearable strain, rising in pitch, about to snap, continuous.'),
    groan2=(4, 'Massive ship hull metal moaning and screeching as it bends slowly, getting louder and higher the whole time, continuous.'))
def fx(k):
    secs, p = FX[k]; b = json.dumps(dict(text=p + D, duration_seconds=secs, prompt_influence=.6, model_id='eleven_text_to_sound_v3'), sort_keys=True); f = f'{RAW}/clk-{k}-{hashlib.sha1(b.encode()).hexdigest()[:8]}.mp3'
    if not os.path.exists(f): open(f + '.json', 'w').write(b); _curl(['-H', 'Content-Type: application/json', '-d', '@' + f + '.json', API + 'sound-generation?output_format=mp3_44100_192'], f)
    return f
def takes():
    with ThreadPoolExecutor(3) as e: a = [e.submit(make, 'clock-' + k, c, 33) for k, c in RISE.items()]; b = [e.submit(fx, k) for k in FX]; return [x.result() for x in a + b]

# seconds from the first try. The same times are in the title scene (src/shared/scenes.js): move them together.
TRY, PULL, HOLD, HIT, END, LAST = (0, 2.25, 4.9), .9, .6, 6.5, 7.25, 7.6
N = int(LAST * SR); t = np.arange(N) / SR; DRAG = [a + PULL + HOLD for a in TRY]
def bend(x, semis): # play x with its pitch moved by a curve in semitones, x staying where it is in time as nearly as it can: tiny crossfaded grains
    n = len(x); G, H = 4096, 1024; w = np.hanning(G)[:, None]; y = np.zeros((n + G, 2)); r = np.random.default_rng(4); at = np.arange(n)
    for i in range(0, n - 1, H):
        k = 2 ** (semis[i] / 12); p = i + r.integers(-300, 300) + np.arange(G) * k; y[i:i + G] += w * np.stack([np.interp(p, at, x[:, c], left=0, right=0) for c in (0, 1)], 1)
    return y[:n] * .5
def put(x, at, g=1.): y = np.zeros((N, 2)); i = int(at * SR); a = max(0, -i); m = min(len(x) - a, N - max(i, 0)); y[max(i, 0):max(i, 0) + m] = x[a:a + m] * g; return y
def curve(*pts): return np.interp(t, *zip(*pts))
def unit(x): return x / (np.abs(x).max() + 1e-9)
def one(k): return load(fx(k))
def reach(i): # how far the hand has got on try i, 0 to 1, and gone the moment it is dragged back
    u = t - TRY[i]; p = np.where(u < 0, 0, np.minimum(1, u / (PULL + HOLD))); return np.where(u < 0, 0, np.where(u < PULL + HOLD, p ** 1.5, np.exp(-(u - PULL - HOLD) * 9)))
def tune(i): # its two notes, then three, then four: never the fifth
    n, gap = ((2, .55), (3, .42), (4, .33))[i]; a = TRY[i] + .08; end = DRAG[i] - a; x = 0
    for inst, up, g in (('cello', -12, 1), ('trombone', -24, .8), ('slow', 0, .35)) if i < 2 else (('horn', -12, 1), ('trombone', -24, 1), ('cello', -12, .8), ('trem', 0, .8), ('trem', 12, .55), ('brass', -12, .5)):
        nt = [(a + j * gap, (gap * 1.15 if j < n - 1 else end - j * gap + .3), MOTIF[j] + up, (.55, .65, .95)[i] * (.85 + .15 * j / n)) for j in range(n)]; x = x + play(inst, nt, 60, LAST) * g
    u = t - DRAG[i]; last = a + (n - 1) * gap; tremble = .16 * np.sin(2 * np.pi * 6.3 * t) * np.clip((t - last - .2) / .4, 0, 1) + (.75 if i == 2 else .3) * np.clip((t - last) / (DRAG[i] - last), 0, 1) ** 2 * (t < DRAG[i]) - 7 * np.clip(u / .3, 0, 1) # it strains sharp, shaking, then slides away
    return bend(x, tremble) * np.where(u < 0, 1, np.exp(-u * 11))[:, None]
def parts():
    third = reach(2); calm = [reach(0), reach(1)]; cut = np.where(t < DRAG[2], 1, np.exp(-(t - DRAG[2]) * 90))[:, None]
    A, B = (norm(load(sorted(glob.glob(f'{RAW}/clock-{k}-*.mp3'))[0])) for k in 'ab'); lead = DRAG[2] - 6.42                             # both takes climb without a break and peak at 6.42 s
    A, B = put(A, lead), put(B, lead); up = curve((0, 0), (TRY[2], 0), (DRAG[2], 7)); wide = np.hstack([A[:, :1] * .8 + B[:, :1] * .5, B[:, 1:] * .8 + A[:, 1:] * .5])
    under = filt(wide, 'low', 260) * (.35 + .9 * (calm[0] + calm[1]) + .8 * third)[:, None]                                              # under his voice: felt more than heard
    rise = filt(bend(wide, up), 'high', 120) * (curve((0, 0), (TRY[2] - .2, .05), (TRY[2] + PULL * .55, .28), (TRY[2] + PULL, .75), (DRAG[2], 1.7)))[:, None]
    fan = play('trem', [(TRY[2] - .1, 1.9, m, .9) for m in (57, 58, 63, 64, 69, 70)], 60, LAST); fan = bend(fan, curve((0, 0), (TRY[2], 0), (DRAG[2], 14))) * (third ** 1.3)[:, None]
    iron = norm(one('groan2')[int(.6 * SR):int(2.55 * SR)]); m = len(iron); iron = put(bend(iron, np.linspace(-5, 4, m)), DRAG[2] - m / SR) * (third ** .8)[:, None]
    low = sum(put(bend(norm(one('groan1')[int(.1 * SR):int(1.7 * SR)]), np.full(int(1.7 * SR) - int(.1 * SR), -17.)), TRY[i] - .1) * calm[i][:, None] * (.7, 1)[i] for i in (0, 1))
    w = one('wrench'); w = put(w, DRAG[2] - 1.02) * (curve((0, 0), (DRAG[2] - .12, 0), (DRAG[2], 1), (HIT - .02, 1), (HIT, 0)))[:, None]
    climb = (under * .5 + rise * .62 + tune(2) * .9 + fan * .55 + iron * .33) * cut + unit(w) * .5 + tune(0) * .42 + tune(1) * .56 + low * .12
    # the lock: one blow, iron on stone, dead at once
    u = np.maximum(0, t - HIT); on = t >= HIT; ph = 2 * np.pi * np.cumsum(34 + 60 * np.exp(-u * 16)) / SR * on; sub = np.sin(ph) * np.exp(-u * 4.5) * on; body = np.sin(np.cumsum(2 * np.pi * (92 + 110 * np.exp(-u * 30)) / SR * on)) * np.exp(-u * 8) * on
    def peak(k): x = one(k); a = np.abs(x).max(1); return np.flatnonzero(a > .35 * a.max())[0] / SR
    blow = put(unit(one('lock1')), HIT - peak('lock1')) * 1.0 + put(unit(one('lock2')), HIT - peak('lock2')) * 1.0
    clus = play('piano', [(HIT, 1.5, m, 1) for m in (21, 22, 23, 28, 29, 33, 34)], 60, LAST) + play('timp', [(HIT, 1, 36, 1), (HIT, 1, 41, 1)], 60, LAST); hit = blow + (sub * .42 + body * .7)[:, None] + unit(clus) * .8 + filt(blow, 'high', 220) * 2.6
    hit = np.tanh(hit * 1.5) * (t >= HIT - .004)[:, None] * curve((0, 1), (HIT + .22, 1), (END - .1, .16), (END, 0))[:, None]
    return climb, hit
def clock(): # up to the moment before the lock
    y = filt(unit(parts()[0]), 'high', 30) * curve((0, 1.7), (4.5, 1.7), (4.9, 1.1), (5.35, 1.2), (DRAG[2], 2.4), (LAST, 2.4))[:, None]; y = y[:int(HIT * SR)]; y[-200:] *= np.linspace(1, 0, 200)[:, None]; return y
def lock(): # audio.cue('clock_lock'): it skips the compressor, like a scare
    y = parts()[1][int(HIT * SR):int(END * SR)]; y = filt(np.tanh(filt(y, 'high', 34) * 1.25), 'low', 9000) * .6; y[:60] *= np.linspace(0, 1, 60)[:, None]; y[-400:] *= np.linspace(1, 0, 400)[:, None]; save(f'{OUT}/s-clock_lock.m4a', y, '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart')
    p = OUT + '/index.json'; d = json.load(open(p)); d['sounds']['clock_lock'] = ['s-clock_lock.m4a', round(len(y) / SR, 2), 1.15, 1]; d['v'] = int(time.time()); json.dump(d, open(p, 'w'), separators=(',', ':'))
def above(): # the Hush on the balcony, and nobody has seen her: one thin cold thread of sound that keeps tightening and never arrives. The scene cuts it
    n = int(14 * SR); T = np.arange(n) / SR - 2; g = lambda x, k: x / (np.sqrt((x[4 * SR:] ** 2).mean()) + 1e-9) * np.interp(T, *zip(*k))[:, None]                  # two seconds of run-up, so the bows are already moving when it begins
    hi = play('slow', [(0, 14, 87, .55), (0, 14, 88, .55)], 60, 14); glass = bend(play('violin', [(1, 13, 94, .4), (2, 12, 95, .45)], 60, 14), np.interp(T, [0, 4, 12], [0, .5, 1])); throat = filt(play('oohs', [(0, 14, 63, .4), (0, 14, 64, .4)], 60, 14), 'low', 1500)
    x = g(wow(hi, 24, 1.1, 3), [(0, .25), (1, .55), (4.4, 1), (12, 1)]) + g(filt(glass, 'high', 900), [(.5, 0), (4.4, .9), (12, 1)]) * .6 + g(wow(throat, 30, .6, 5), [(.8, 0), (4.4, .7), (12, 1)]) * .6
    return hall(x, 3, .5, 6500)[2 * SR:] * np.interp(T[2 * SR:], [0, .5, 12], [0, 1, 1.15])[:, None]
if __name__ == '__main__':
    if sys.argv[1] == 'takes': print(*takes(), sep='\n')
    if sys.argv[1] == 'lock': lock()
