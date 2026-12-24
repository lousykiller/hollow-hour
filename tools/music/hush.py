"""THE HUSH. Rama: her chase sets the theme in motion and she is there all night, so she gets a full theme with parts the game can pull out, and chases that use music "strategically to
induce fear and angst". And: "the choir in the background is a bit overwhelming and persists too long". So nobody sings here except where it is meant to stop your heart.
  python hush.py takes [who ...]    records (score_takes.py says why there is no guide)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen import *; import score_takes as st; from concurrent.futures import ThreadPoolExecutor
Q, NO = st.Q, st.NO; HUSHED = ['choir', 'choral', 'vocals', 'singing', 'oohs and aahs']
REST = [n for n in NO if n not in ('silence', 'thin', 'dry')]
# who: beats a minute, beats in a section, what is theirs, sections as (text, what happens, may anyone sing)
H = dict(
 t1=(60, 12, ['slow haunted lullaby waltz in 3/4, 60 bpm', 'E minor', 'an old music box lost inside a huge dark orchestra', 'low strings, solo cello, bowed metal, deep bass drum'], # the music box wakes the house
  [('[Quiet]', 'almost nothing: one low string note, distant bowed metal, an empty house', 0), ('[She wakes]', 'solo cello grieves over trembling low strings', 0), ('[Growing dread]', 'violins creep upward, dissonant, horns swell from far away', 0),
   ('[Terror]', 'the whole orchestra breaks open, huge tragic horns, thunderous drums, a distant choir for the first time', 1), ('[Collapse]', 'everything falls away to one shaking violin and a deep drone', 0)]),
 t2=(90, 18, ['crooked nightmare waltz in 3/4, 90 bpm', 'E minor', 'scratching solo violin, prepared piano, plucked double basses', 'elegant and deeply wrong, a dead woman dancing'], # she is waltzing with somebody
  [('[Alone]', 'a lone scratchy violin over plucked basses, off balance', 0), ('[Dance]', 'low strings and bass clarinet join the waltz, sly and sick', 0), ('[Closer]', 'the waltz spins faster and louder, brass snarls on the offbeats', 0),
   ('[Nightmare]', 'enormous monstrous orchestral waltz, trombones roaring, strings shrieking, bass drum on every bar', 0), ('[Break]', 'the waltz tears apart into sliding string clusters and one long low note', 0)]),
 a=(144, 16, ['relentless racing 4/4, 144 bpm', 'E minor', 'a music box wound far too fast', 'racing spiccato strings, low drums, scraped metal'], # the lullaby itself is hunting you
  [('[Run]', 'nervous racing cellos, quick low drums', 0), ('[Behind you]', 'violas and violins pile on, biting accents, low brass lunges', 0), ('[Closer]', 'tighter, faster figures, slashing violins', 0), ('[Attack]', 'full orchestra attack, brass roars, taikos hammer, unbearable pressure', 0), ('[Climax]', 'even more violent, shrieking string clusters, brass rips, drums everywhere', 0)]),
 b=(120, 16, ['stalking 4/4, 120 bpm', 'E minor', 'sparse, huge empty spaces between brutal orchestral stabs', 'heartbeat bass drum, scraping double basses, string screeches out of nowhere'], # silence, and what comes out of it
  [('[Stalking]', 'only a heartbeat bass drum and one scraping bass, long gaps', 0), ('[Stabs]', 'sudden savage string stabs, then nothing, then another', 0), ('[Hunting]', 'heartbeat quickens, basses growl, stabs come closer together', 0), ('[Attack]', 'the gaps close: savage full orchestra stabs on every beat, brass screams', 0), ('[Climax]', 'shrieking high strings and hammering low brass, no air left', 0)]),
 c=(138, 16, ['driving 4/4 ostinato, 138 bpm', 'E minor', 'strings that never stop rising, higher and higher, with no release', 'pulsing low brass, deep drums'], # it only ever climbs
  [('[Pulse]', 'low pulsing strings start to climb', 0), ('[Rising]', 'the climb goes on through the violas, low brass pulses', 0), ('[Higher]', 'violins sliding upward, dissonant, drums push', 0), ('[Attack]', 'everything rising at once, horns wail, taikos, unbearable pressure', 0), ('[Scream]', 'the top of the climb: one single woman screaming a long high note over the full orchestra', 1)]))
def take(k, n=0):
    bpm, beats, own, sec = H[k]; d = beats * 60 / bpm
    ch = [dict(secs=d, text=t, plus=own + [x] + Q, minus=(REST if k in 't1t2b' else NO) + ([] if sing else HUSHED)) for t, x, sing in sec]
    return make('hush-' + k, ch + [dict(secs=4, text='[Last hit]', plus=['one last hit, then the hall rings'] + Q, minus=NO + HUSHED)], seed=211, take=n)
st.S.update({k: v for k, v in H.items()})
# the five notes: (instrument, gap in beats, first beat, times, how loud), as in reel.py. The quiet is somebody alone: her music box, her voice. The third chase has none.
LINE = dict(
 a=[[('box', 1, 0, 2, 1)], [('box', 1, 0, 2, 1), ('violins', 1, 1, 2, .8)], [], [('brass', 2, 0, 1, 1), ('box', 1, 0, 2, .8), ('horns', 2, 0, 1, .8)], [('brass', 2, 0, 1, 1), ('violins', 1, 0, 2, .8), ('box', 1, 0, 2, .8)]],
 b=[[('organ', 2, 0, 1, .7)], [('violins', 2, 0, 1, 1)], [], [('brass', 2, 0, 1, 1), ('violins', 2, 0, 1, .8)], [('brass', 2, 0, 1, 1), ('horns', 2, 0, 1, 1), ('violins', 2, 0, 1, .7)]],
 c=[[('organ', 2, 0, 1, 1)], [('horns', 2, 0, 1, 1)], [('horns', 2, 0, 1, 1), ('violins', 2, 0, 1, .7)], [('brass', 2, 0, 1, 1), ('violins', 2, 0, 1, .8)], [('brass', 2, 0, 1, 1), ('horns', 2, 0, 1, 1), ('violins', 1, 0, 2, .7)]])
LEVEL = dict(a=(-5, -2, -9, 0, 1), b=(-8, -4, -11, 0, 1), c=(-7, -4.5, -2.5, 0, 1.5))
def lay(R, z, notes, tune): # the line over the orchestra, which steps back a little for it
    import numpy as np; v = sum(w / R.rms(w) * .1 * g for w, g in notes); v = v / R.rms(v) * .1 * tune; e = np.convolve(np.abs(v).max(1), np.ones(4410) / 4410, 'same'); return z * (1 - .3 * np.clip(e / (e.max() + 1e-9) * 1.5, 0, 1))[:, None] + v
def chase(k, tune=.5):
    import reel as R, bake, numpy as np; SR = R.SR; bpm, beats, *_ = H[k]; b = 60 / bpm; n = int(round(beats * b * SR)); x = R.load(R.raw('hush-' + k)); at, d = R.cuts(x, k); out = []
    for i in range(5):
        if i == 2 and k == 'a': z = R.play5('box', [((1 + j * 3) * b, 3 * b, m + 12, 1 - .12 * j) for j, m in enumerate(R.MOTIF)], n / SR); z = z / R.rms(z) * .1 + pulse(R, n, 4 * b) # it winds down, an octave lower than it should be
        elif i == 2 and k == 'b': y = voice(R, bake); z = y[int(.2 * SR):][:n].copy(); z[-int(1.2 * SR):] = 0; z[-int(1.26 * SR):-int(1.2 * SR)] *= np.linspace(1, 0, int(1.26 * SR) - int(1.2 * SR))[:, None] # her own voice, close. It stops. She has heard you
        else: z = R.resize(x[int(at[i] * SR):int((at[i] + d) * SR)], n)
        z = z / R.rms(z) * .1
        if LINE[k][i]: z = lay(R, z, [(R.play5(q, [((f + r * beats / 2 + j * gap) * b, gap * b * (1.02 if j < 4 else 2.2), m + R.UPS[q], 1 - .1 * (j % 2)) for r in range(t) for j, m in enumerate(R.MOTIF)], n / SR), g) for q, gap, f, t, g in LINE[k][i]], tune)
        z = z / R.rms(z) * .1 * 10 ** (LEVEL[k][i] / 20); z[:180] *= np.linspace(0, 1, 180)[:, None]; z[-260:] *= np.linspace(1, 0, 260)[:, None]; out.append(z)
    print(k, 'tempo %.2f' % (60 * beats / d), 'starts', [round(float(a - i * d), 3) for i, a in enumerate(at)]); return np.vstack(out)
def voice(R, bake): f = R.CACHE + '/hush-hum.final.wav'; return R.load(f) if os.path.exists(f) else bake.hushhum() # slow to make
def pulse(R, n, gap): # a heart
    import numpy as np; t = np.arange(n) / R.SR; y = np.zeros(n)
    for a in np.arange(0, n / R.SR - .3, gap):
        for q, g in ((0, 1), (.24, .7)): u = t - a - q; y += np.where(u > 0, np.sin(2 * np.pi * (46 * u + 1.1 * (1 - np.exp(-u * 30)))) * np.exp(-np.maximum(u, 0) * 13), 0) * g * .35
    return np.stack([y, y], 1)
def phase(R, x, bar): # where the bars start
    import numpy as np; o = R.onsets(x) / R.onsets(x).std() + R.onsets(x, 180) / R.onsets(x, 180).std(); t = np.arange(len(o)) * R.H / R.SR; return max(np.arange(0, bar, .01), key=lambda a: np.mean(np.interp(np.arange(a, len(x) / R.SR - 2, bar), t, o)))
# (when it starts in seconds, instrument, seconds between notes, how loud), against the orchestra at .1
def theme(k):
    import reel as R, bake, numpy as np; SR = R.SR; x = R.load(R.raw('hush-' + k)); bar = 4 if k == 't1' else 2; p = phase(R, x, bar); p -= bar * (p > bar * .8); x = np.vstack([np.zeros((int(max(0, -p) * SR), 2)), x[int(max(0, p) * SR):]]); x = x / R.rms(x) * .1; hum = voice(R, bake); hum = hum / R.rms(hum) * .1
    pre, post = (12, 13) if k == 't1' else (0, 11); N = int((pre + 60 + post) * SR); y = np.zeros((N, 2)); z = x[:int(64 * SR)]; u = np.arange(len(z)) / SR
    ride = np.interp(u, [0, 12, 24, 36, 48, 52, 60, 64], [.55, .7, .85, 1.35, 1.35, .8, .5, 0] if k == 't1' else [.6, .7, 1, 1.35, 1.35, 1, .8, 0]); z = z * ride[:, None]; a = int(pre * SR); y[a:a + len(z)] += z[:N - a]
    def put(w, t, g): i = int(t * SR); w = w[:N - i]; y[i:i + len(w)] += w * g
    def line(q, t, gap, g, up=0, n=5, late=0): w = R.play5(q, [(j * gap + (late if j == 4 else 0), gap * (1.02 if j < 4 else 2), m + R.UPS[q] + up, 1) for j, m in enumerate(R.MOTIF[:n])], gap * 6.5 + late + 1.5); w = w / R.rms(w) * .1; w[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None]; put(w, t, g)
    if k == 't1': # the dying music box they chose, alone. Her voice. Then the house
        f = R.CACHE + '/title-box.wav'; box = R.load(f) if os.path.exists(f) else bake.horror('a'); box = box / R.rms(box) * .1; w = box[:int(16 * SR)].copy(); w[-4 * SR:] *= np.linspace(1, 0, 4 * SR)[:, None]; put(w, 0, 1); put(hum, 13, .5)
        line('horns', 32, 1.5, .35); line('violins', 40, 1.5, .4); line('horns', 48, 2, .7); line('brass', 48, 2, .7); line('choir', 48, 2, .4); line('horns', 61, 1.5, .25); line('box', 72, 1.5, .5, late=2.2) # the last note comes late
    else: # her voice is the tune of a waltz that goes wrong, and she is still humming when it is over
        put(hum, 1, .45); line('box', 20, 4 / 3, .4); line('horns', 26, 4 / 3, .5); line('violins', 32, 4 / 3, .45); line('brass', 36, 2, .75); line('violins', 36, 2, .5); line('organ', 36, 2, .5); line('horns', 50, 4 / 3, .4); w = hum[:int(9.2 * SR)].copy(); w[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR))[:, None]; put(w, 61.5, .5)
    print(k, 'bars start at %.2f' % p, round(N / SR, 1), 's'); return y
if __name__ == '__main__':
    if sys.argv[1] == 'takes':
        with ThreadPoolExecutor(3) as e: print(*e.map(take, sys.argv[2:] or H), sep='\n')
    else:
        import reel as R
        for k in sys.argv[2:] or H: R.save(f'{R.CACHE}/hush-{k}.wav', R.loud(R.filt(theme(k) if k[0] == 't' else chase(k), 'high', 30), -17 if k[0] == 't' else -14.5))
