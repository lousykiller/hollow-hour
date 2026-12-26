"""THE BOSS FIGHTS, by the same orchestra as the chases (score_takes.py says why there is no guide). A fight is four sections, which score.js shuffles: a stalk, two rounds, and the worst of it.
A choir only where it is the end of the world.   python fights.py takes | clips [who ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen import *; import score_takes as st; from concurrent.futures import ThreadPoolExecutor
SOLO = ['choir', 'choral', 'vocals', 'singing', 'ticking clock', 'bells']
F = dict(
 suet=(116, 16, ['heavy stalking 4/4, 116 bpm', 'E minor', 'contrabass tuba, bass trombones, contrabassoon', 'cast iron pots, meat cleavers and chains as percussion', 'an enormous blind cook hunting by ear'],
  [('[Listening]', 'he is standing still and listening: low tuba growls, scraped iron, held breath', 0), ('[Charge]', 'sudden stampede of low brass and taikos, iron crashes', 0), ('[Smash]', 'snarling trombones and racing basses, pots thrown everywhere', 0), ('[Fury]', 'savage full orchestra, brass roaring, anvils on every beat, unbearable pressure', 0)]),
 nettle=(152, 20, ['frantic skittering 4/4, 152 bpm', 'E minor', 'screeching violins, col legno, prepared piano', 'porcelain cracking, wooden toys rattling', 'a broken antique music box inside the orchestra', 'a porcelain nanny who moves only when you blink'],
  [('[Do not blink]', 'frozen high string harmonics, tiny sudden scuttling pizzicato', 0), ('[She moved]', 'stabbing violins, prepared piano hits, scuttling strings', 0), ('[Closer]', 'violins shriek in canon, low strings lunge', 0), ('[Panic]', 'full orchestra panic, screaming string clusters, brass stabs, unbearable pressure', 0)]),
 thorne=(138, 18, ['lurching 6/8 orchestral music', '138 bpm', 'E minor', 'massed cellos and double basses digging in', 'deep wooden drums', 'four french horns, muted then open', 'bitter winter wind in the low strings'],
  [('[Verse]', 'cellos alone over a soft wooden drum, uneasy', 0), ('[Build]', 'violas and basses join in rhythm, drums grow', 0), ('[Chorus]', 'open french horns over heavy drums and full strings', 0), ('[Finale]', 'whole orchestra at full force, dissonant, unbearable pressure', 0)]),
 keeper=(132, 20, ['colossal tragic final battle, 4/4, 132 bpm', 'E minor', 'cathedral pipe organ, massive low brass', 'giant clock gears, great tower bells and iron hammers as percussion', 'a grieving father turned into a clock'],
  [('[The hand falls]', 'organ and low brass tower over grinding gears', 0), ('[The machine]', 'racing strings and hammers, horns cry out', 0), ('[Midnight]', 'great bells toll through full brass and organ', 0), ('[Cataclysm]', 'the whole orchestra and a huge wordless choir at once, tragic and terrifying, the end of the world', 1)]))
def take(k, n=0):
    bpm, beats, own, sec = F[k]; d = beats * 60 / bpm; no = lambda sing: st.NO + ([] if sing else SOLO[:4]) + ([] if k == 'keeper' else SOLO[4:])
    return make('f-' + k, [dict(secs=d, text=t, plus=own + [x] + st.Q, minus=no(sing)) for t, x, sing in sec] + [dict(secs=4, text='[Last hit]', plus=['one last huge hit, then the hall rings'] + st.Q, minus=no(0))], seed=307, take=n)
LINE = dict( # as in reel.py
 suet=[[('brass', 2, 0, 1, 1)], [('horns', 1, 0, 2, .9), ('brass', 1, 0, 2, .7)], [('brass', 2, 0, 1, 1), ('horns', 2, 1, 1, .6)], [('brass', 2, 0, 1, 1), ('horns', 2, 0, 1, .9), ('violins', 2, 0, 1, .5)]],
 nettle=[[('box', 2, 0, 1, 1)], [('violins', 2, 0, 1, 1), ('box', 1, 0, 2, .7)], [('violins', 1, 0, 2, .8), ('horns', 2, 0, 1, .9)], [('violins', 2, 0, 1, 1), ('box', 2, 0, 1, .8), ('brass', 2, 0, 1, .8)]],
 thorne=[[('horns', 2, 0, 1, 1)], [('violins', 2, 0, 1, 1)], [('horns', 2, 0, 1, 1), ('brass', 2, 0, 1, .7)], [('horns', 2, 0, 1, 1), ('brass', 2, 0, 1, .8), ('violins', 2, 0, 1, .7)]],
 keeper=[[('organ', 3, 0, 1, 1)], [('horns', 2, 0, 1, 1), ('organ', 2, 0, 1, .7)], [('organ', 2, 0, 1, 1), ('brass', 2, 0, 1, .9)], [('organ', 2, 0, 1, 1), ('brass', 2, 0, 1, .8), ('choir', 2, 0, 1, .7), ('horns', 2, 0, 1, .8)]])
LEVEL = (-4.5, -1.5, -.5, 1)
def fight(k, tune=.5):
    import reel as R, hush, numpy as np; SR = R.SR; bpm, beats, *_ = F[k]; st.S['f-' + k] = F[k]; b = 60 / bpm; n = int(round(beats * b * SR)); x = R.load(R.raw('f-' + k)); at, d = R.cuts(x, 'f-' + k); out = []
    for i, a in enumerate(at):
        z = R.resize(x[int(a * SR):int((a + d) * SR)], n); z = z / R.rms(z) * .1
        z = hush.lay(R, z, [(R.play5(q, [((f + r * beats / 2 + j * gap) * b, gap * b * (1.02 if j < 4 else 2.2), m + R.UPS[q], 1 - .1 * (j % 2)) for r in range(t) for j, m in enumerate(R.MOTIF)], n / SR), g) for q, gap, f, t, g in LINE[k][i]], tune)
        z = z / R.rms(z) * .1 * 10 ** (LEVEL[i] / 20); z[:180] *= np.linspace(0, 1, 180)[:, None]; z[-260:] *= np.linspace(1, 0, 260)[:, None]; out.append(z)
    print(k, 'tempo %.2f' % (60 * beats / d), 'starts', [round(float(a - i * d), 3) for i, a in enumerate(at)]); return np.vstack(out)
if __name__ == '__main__':
    ks = sys.argv[2:] or list(F)
    if sys.argv[1] == 'takes':
        with ThreadPoolExecutor(2) as e: print(*e.map(take, ks), sep='\n')
    else:
        import reel as R
        for k in ks: R.save(f'{R.CACHE}/fight-{k}.wav', R.loud(R.filt(fight(k), 'high', 32), -14.5))
