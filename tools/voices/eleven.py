"""Record the game's voices with ElevenLabs. Nothing here holds or reads a key: the network proxy adds it.
  python eleven.py check                      does the service answer, and how many credits are left
  python eleven.py design [who ...]           make the cast (once; skips anyone who already exists)
  python eleven.py say LINES.json OUTDIR      LINES = [[id, who, text], ...] -> OUTDIR/id.wav, character effects applied
  python eleven.py game OUTDIR                every spoken line in src/shared/script.js -> public/vo, only what changed
  python eleven.py sfx LIST.json OUTDIR       LIST = [[id, seconds, prompt, loop], ...]
  python eleven.py music LIST.json OUTDIR     LIST = [[id, seconds, prompt], ...] instrumental, stereo mp3, raw. Never name a real artist or work.
Raw takes are kept in $VO_RAW (default ~/eleven-raw) so effects can be changed without paying twice."""
import sys, os, re, json, difflib, base64, hashlib, subprocess, urllib.request, urllib.error, time
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, HERE)
import numpy as np
from fx import *
import cast as K
API = 'https://api.elevenlabs.io/v1/'; RAW = os.environ.get('VO_RAW', os.path.expanduser('~/eleven-raw')); PRE = 'Hollow Hour '
light = lambda secs=.4, wet=.06, dark=5500: (lambda x: room(x, secs, wet, dark))

# who: (voice description, a line to audition with, delivery tag for eleven_v3, stability, effects)
# ElevenLabs does not design children's voices, so the teenagers are played by young adults, as in most animation. Pip is played by a
# grown woman who does children's roles (Rama's call).
KID = 'An adult voice actor in their early twenties, natural and unpolished, chatting with friends, not an announcer. Close microphone, clean studio recording. '
# Lighter than cast.py: these voices act, so the effects only place them in the house. Every word must be easy to follow.
def e_tube(x): y = band(drive(x, 1.4), 220, 5200); return room(mix((x, .35, 0), (y, .7, 0), (ring(y, [(410, 1), (820, .7), (1240, .5)], .016), .16, 0)), .5, .1, 3000)
def e_keeper(x): lo = body(x, .93, -1.5); return room(mix((x, .45, 0), (lo, .75, 0), (body(x, .75, -8), .28, .01), (ticks(len(x) + SR // 2, 116, .035, 1900), 1, 0)), 2.2, .16, 2600)
def e_suet(x): y = body(x, .94, -1); return room(mix((y, .9, 0), (ring(y, [(148, 1), (392, .9), (705, .6), (1130, .45)], .045), .28, .004)), .7, .12, 2600)
def e_nettle(x):
    tk = np.zeros(len(x) + SR // 3); r = np.random.default_rng(8); t = np.arange(int(.05 * SR)) / SR
    for _ in range(int(len(x) / SR * 2)): i = r.integers(0, len(x)); tk[i:i + len(t)] += r.uniform(.02, .06) * np.sin(2 * np.pi * r.choice([2900, 3700, 5200]) * t) * np.exp(-t * 170)
    return room(mix((x, 1, 0), (whisper(x), .16, 0), (tk, 1, 0)), .6, .1, 7000)
def e_latch(x): return room(mix((x, 1, 0), (whisper(x), .14, 0), (body(x, 1.04), .2, .045)), .35, .05, 6000)
def e_thorne(x): n = len(x) + SR // 2; wind = band(np.random.default_rng(1).standard_normal(n) * .012, 250, 900, 2); return room(mix((x, 1, 0), (body(x, .92), .25, 0), (whisper(x), .15, 0), (wind, 1, 0)), 1.1, .1, 4000)
def e_ghost(x): # Pip, as Rama chose her: weak, wispy, higher, an echo that arrives just before she speaks
    y = body(x, 1.08, 3.2); d = band(mix((y, .72, 0), (whisper(y), .32, 0), (band(body(y, 1, 12), 2500), .05, .02)), 190); return swell(room(d, 2.4, .2, 8000), .5, .12)
def e_walkie(x): y = band(drive(x, 3), 620, 3600); return e_ghost(mix((x, .7, 0), (y / (np.abs(y).max() + 1e-9) * np.abs(x).max(), .85, 0))) # Pip over Wren's walkie. The game's radio cuts everything under 480 Hz, and that is most of her
def e_wax(x, wear=1.0): # One More: Pip's voice as an old recording on an old radio. Thin, boxy, pushed too hard and wavering. Rama: an old radio feel, and no crackle, so nothing plays behind it
    x = body(x, 1.07, 2.8); n = len(x); t = np.arange(n) / SR; at = np.arange(n) + SR * .0026 * wear * np.sin(2 * np.pi * .8 * t) + SR * .00024 * wear * np.sin(2 * np.pi * 6.3 * t) # the turning is not quite even
    x = np.interp(at, np.arange(n), x); lo, hi = 180 + 300 * wear, 7000 - 4300 * min(wear, 1) # a small speaker: no chest, no air
    y = band(x, lo, hi); env = np.sqrt(band(y * y, None, 9, 2).clip(1e-9)); y = y / (env + .25 * env.max()) ** (.55 * wear) # the loud and the quiet come out nearly the same, as on the wireless
    y = drive(y, 1.2 + 2.2 * wear); y = y / (np.abs(y).max() + 1e-9); horn = band(y, 850, 1250, 2) * .7 + band(y, 1750, 2300, 2) * .45 # the honk of the horn
    return room(band(mix((y, 1, 0), (horn, wear, 0)), lo, hi, 4), .35 + .4 * (1 - wear if wear < 1 else 0), .07, 3200)
def e_shush(x, secs=2.7): # "Shhhhh": the take is only a short breath, so it is drawn out from grains of itself, then swells and dies away. Breath, with no voice in it
    lo, n, g, r = trim(x), int(secs * SR), int(.09 * SR), np.random.default_rng(4); lo = lo[:int(.5 * SR)]; e = np.sqrt(band(lo * lo, None, 20, 2).clip(1e-9)); lo = lo / (e + .1 * e.max()); y = np.zeros(n + g); w = np.hanning(g)
    for i in range(0, n, g // 4): j = r.integers(0, len(lo) - g); y[i:i + g] += lo[j:j + g] * w
    t = np.arange(len(y)) / SR; y *= np.interp(t, [0, .12, .7, 1.7, secs], [0, .75, 1, .7, 0]) ** 1.2 * (1 + .07 * np.sin(2 * np.pi * 4.7 * t)); return room(band(y / np.abs(y).max(), 900, 9000), 2.6, .2, 7000)
def e_laugh(x): # on the balcony. A giggle, then the same giggle winding down, slower and lower than a person should. All its weight is where a phone speaker can play it: the first one was a hum, and nobody heard it (Rama: louder, clearer, creepy)
    def turn(y, a, b): at = np.cumsum(np.linspace(a, b, int(2 * len(y) / (a + b)))); return np.interp(at[at < len(y) - 1], np.arange(len(y)), y)
    def near(y): # every breath as loud as the first, and teeth in it
        e = np.sqrt(band(y * y, None, 16, 2).clip(1e-9)); f = y / (e + .1 * e.max()) ** .65; f = f / np.abs(f).max(); g = np.sqrt(band(f * f, None, 24, 2).clip(1e-9)); hiss = band(np.random.default_rng(6).standard_normal(len(f)), 1100, 4200, 2) * g
        f = band(drive(mix((f, 1, 0), (band(f, 700, 3600, 2), 1.4, 0)), 2.6), 260, 7000); return mix((f / np.abs(f).max(), 1, 0), (hiss / np.abs(hiss).max(), .42, 0))
    one = near(turn(x, .96, .88)); two = near(turn(x[:int(len(x) * .72)], .82, .56)); return room(mix((one, .85, 0), (two, 1, len(one) / SR + .3)), 1.8, .12, 7000)
wire = lambda x: room(band(drive(x, 2), 330, 3300), .2, .04)
tin = lambda x: room(mix((x, .7, 0), (ring(x, [(523, 1), (1180, .8), (2260, .6), (3150, .4)], .05), .3, .003)), .7, .12, 5000)
def e_far(x): return room(x, 1.5, .11, 6500)
C = {
 'voice':  ('A warm, refined English gentleman in his late sixties. Rich, amused, velvety low tenor, 1920s manners, the host of the best party in town who is delighted you came. Close to the microphone, unhurried, kind. Perfect audio quality.', '[warmly]', .5, e_tube),
 'keeper': ('A colossal, ancient English man. Very deep chest voice, slow, grinding, heavy with grief and rage held down, like a cathedral clock that learned to speak. Every word weighs a ton. Perfect audio quality.', '[coldly]', .5, e_keeper),
 'suet':   ('A gigantic cook from the north of England, fifties. Huge wet booming baritone, thick throat, heavy breathing through the mouth, hurt feelings under the shouting. Perfect audio quality.', '[booming, breathing heavily]', 0, e_suet),
 'nettle': ('A prim Edwardian English nanny, thin and high, porcelain-perfect diction, whispering sweetly with no warmth at all. Tight, bright, unblinking, never seems to breathe in. Very creepy. Perfect audio quality.', '[whispers sweetly]', .5, e_nettle),
 'latch':  ('An immaculate English butler, fifties. Soft, close, nasal murmur right behind your ear, clipped consonants, faintly offended, too calm. Perfect audio quality.', '[murmurs]', .5, e_latch),
 'thorne': ('A very old Yorkshire gardener left out in the frost for a century. Slow, dry, cracked, rasping whisper of a voice, like roots and dead leaves, but a kind man underneath. Perfect audio quality.', '[hoarse, slowly]', .5, e_thorne),
 'odette': ('A gentle English mother in her thirties. Low, husky, exhausted, tender voice, barely above a whisper, as if using it for the first time in a hundred years. Perfect audio quality.', '[softly, tired]', .5, e_far),
 'pip':    ('An adult woman, a professional English animation voice actress in her thirties, performing the role of a little girl in a cartoon film. Small, clear, high, light voice. Plain, serious and matter-of-fact, never cute, never spooky. Perfect audio quality.', '[weak, breathy, barely there]', .5, e_ghost),
 'wren':   (KID + 'American woman, 21. Light, quick, dry, bright, slightly raspy, sarcastic, talks fast when nervous.', '[quick, whispering a little]', 0, light(.35, .05)),
 'milo':   (KID + 'American man, 21. Light tenor, cheerful, rambling, nervous jokes, talks to fill silence.', '[nervous, joking]', 0, light()),
 'sage':   (KID + 'American woman, 22. Precise, smart, cool alto, deadpan, crisp consonants even when alarmed.', '[deadpan]', .5, light()),
 'dex':    (KID + 'American man, 22. Loud, confident, athletic, low easygoing voice, big energy.', '[loud, confident]', 0, light()),
 'ivy':    (KID + 'American woman, 21. Soft, dreamy, airy, slow, says strange true things without any weight.', '[quietly]', .5, light()),
 'gerald': ('American man, 21, Californian. Fast, friendly, nasal light tenor, laid-back 1980s movie enthusiasm, says whoa a lot. Perfect audio quality.', '[excited]', 0, light(.7, .1)),
 'donna':  ('American woman, 50, Midwestern. Warm, steady, worn voice on the phone late at night, trying very hard not to cry. Perfect audio quality.', '[voice breaking slightly]', .5, light(.3, .04)),
 'portrait': ('An extremely old aristocratic Englishwoman in an oil painting. Cracked, haughty, theatrical, withering, thoroughly bored of everyone. Perfect audio quality.', '[haughty]', .5, light(.8, .1)),
 'armour':  ('A cowardly middle-aged Englishman hiding inside a suit of armour. Trembling, breathless, well spoken, trying to sound brave. Perfect audio quality.', '[nervous]', 0, tin),
 'phone':   ('An American telephone switchboard operator woman from the 1930s. Bright, nasal, brisk, professional, chewing gum manners. Perfect audio quality.', '[brisk]', .5, wire),
 'tony':    ('A tired New York pizza shop owner, fifties, thick Brooklyn accent, gruff, kind underneath. Perfect audio quality.', '[gruff]', .5, wire),
}
hedge = lambda x: swell(mix((x, .7, 0), (whisper(x), .6, 0), (whisper(body(x, .85)), .25, .12), (whisper(body(x, 1.15)), .2, .22)), 1, .35)
# a role that borrows somebody else's voice: (whose, tag, stability, effects)
ALIAS = {'pip_walkie': ('pip', C['pip'][1], .5, e_walkie), 'onemore': ('pip', '[whispers, a child counting, patient]', .5, e_wax), 'onemore_free': ('pip', '[softly]', .5, lambda x: e_wax(x, .55)), 'onemore_found': ('pip', '[softly]', .5, lambda x: e_wax(x, .05)), 'hush': ('odette', '[whispers]', .5, e_shush), 'odette_laugh': ('nettle', '[creepy giggle]', .5, lambda x: room(np.interp(np.arange(0, len(x) - 1, .84), np.arange(len(x)), x), .5, .07, 6000)), 'hush_laugh': ('nettle', '[creepy giggle]', .5, e_laugh), 'song': ('odette', '[singing softly, unaccompanied lullaby]', .5, e_far), 'hedge': ('nettle', '[whispers]', .5, hedge), 'walls': ('odette', '[whispers]', .5, lambda x: swell(mix((x, .8, 0), (whisper(x), .5, .02), (whisper(body(x, .85)), .25, .16)), 1, .35)),
 'stranger': ('gerald', '[whispers, unsure]', .5, light()), 'keeper_soft': ('voice', '[broken, very quiet]', .5, e_far), 'suet_free': ('suet', '[tired, gentle]', .5, light(.6, .1))}
AUDITION = "Do come in. It has been such a very long night, and I had almost given up on company. Stand where I can see you. No, a little closer. There. Now tell me, are you quite awake?"
KIDSAY = "Okay, so, nobody panic, but the door we came in through? It's not there anymore. I'm serious. Look at it. That's a wall. That is just a wall now. Why is nobody else freaking out about this?"
AUD = {'pip': "Papa said the clock would fix it. I had my supper, and then I had it again, and then I had it again. Nanny does not blink now. You can sit down if you like.", 'suet': "Who is in my cellar? WASH YOUR HANDS! Nobody leaves my table hungry. Nobody! I made this for you. I stood here all night and I made this, and you have not touched one bite."}

def call(path, body=None, tries=4):
    for i in range(tries):
        try:
            r = urllib.request.Request(API + path, data=json.dumps(body).encode() if body is not None else None, headers={'Content-Type': 'application/json'})
            with urllib.request.urlopen(r, timeout=300) as f: return f.read()
        except urllib.error.HTTPError as e:
            msg = e.read()[:300].decode('utf8', 'replace')
            if e.code in (429, 500, 502, 503) and i < tries - 1: time.sleep(4 * 2 ** i); continue
            sys.exit(f'{path.split("?")[0]}: HTTP {e.code} {msg}')
voices = lambda: {v['name'][len(PRE):]: v['voice_id'] for v in json.loads(call('voices'))['voices'] if v['name'].startswith(PRE)}
def decode(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], stdout=subprocess.PIPE, check=True).stdout, 'f4').astype('f8')
def trim(x): i = np.flatnonzero(np.abs(x) > .012 * np.abs(x).max()); return x[max(0, i[0] - 600):i[-1] + 1800] if len(i) else x
def role(who): return ALIAS[who] if who in ALIAS else (who, *C[who][1:])
ACT = {**json.load(open(f'{HERE}/acting.json')), **json.load(open(f'{HERE}/acting_gags.json'))}
BORROW = {**{k: 'pip_walkie' for k in ('a1_pip_yes', 'a1_pip_night', 'a1_pip_promise', 'a1_pip_home', 'a1_pip_song')}, 'c4_odette_shh': 'hush', 'a7_odette_laugh': 'odette_laugh', 'hush_laugh': 'hush_laugh', 'om_hundred': 'onemore_free', 'om_ready': 'onemore_free', 'om_found': 'onemore_found', 'ph_1926': 'latch', 'ph_843': 'tony', 'ph_843b': 'tony', 'a4_hedge_mimic': 'wren', 'a4_wren_mimic': 'wren'} # lines spoken in somebody else's voice
SNAP = {'a2_still': .16, 'a2_back_key': .4, 'host_ears': .45, 'host_ears_done': .5, 'a1_wren_girl': .5, 'a1_wren_name': .5, 'a1_wren_hush': .5, 'a1_pip_yes': .6, 'a1_pip_night': .6, 'a1_pip_promise': .6, 'a1_pip_song': .7} # lines that have to land at once: no pause in them longer than this many seconds
def snap(x, most):
    e = np.sqrt(band(x * x, None, 30, 2).clip(1e-12)); quiet = e < .05 * np.percentile(e, 99); n = int(most * SR); run = np.zeros(len(x), int); c = 0
    for i, q in enumerate(quiet): c = c + 1 if q else 0; run[i] = c
    return x[run <= n]
def take(ids, who, text, seed=7, act=None, fx=None):
    whose, tag, stab, f0 = role(who); said = f'{tag} {text}'.strip()
    if act: said, stab = act if isinstance(act, list) else (act, .5)
    if act and who in ('pip', 'pip_walkie'): said, stab = f'{tag} {said}', .5
    body = {'text': said, 'model_id': 'eleven_v3', 'seed': seed, 'voice_settings': {'stability': stab, 'similarity_boost': .8, 'use_speaker_boost': True}}
    f = f'{RAW}/{hashlib.sha1(json.dumps([ids[whose], body], sort_keys=True).encode()).hexdigest()[:16]}.mp3'
    if not os.path.exists(f): d = call(f'text-to-speech/{ids[whose]}?output_format=mp3_44100_128', body); open(f, 'wb').write(d)
    return finish((fx or f0)(trim(decode(f)))), f
NUM = {'three': '3', 'oh': '0', 'seven': '7'}
def words(t): return re.sub(r"[^a-z0-9 ]", '', re.sub(r"\[[^\]]*\]", ' ', t.lower()).replace("-", ' ').replace('\u2019', "'")).split()
def heard(f):
    """What a stranger hears in this take, by speech to text. Cached beside the file, per recording: a line with new words is a new recording."""
    c = f"{f}.{hashlib.sha1(open(f, 'rb').read()).hexdigest()[:10]}.txt"
    if not os.path.exists(c):
        r = subprocess.run(['curl', '-sS', '--retry', '4', 'https://api.elevenlabs.io/v1/speech-to-text', '-F', 'model_id=scribe_v1', '-F', 'language_code=en', '-F', 'tag_audio_events=false', '-F', f'file=@{f}'], capture_output=True, text=True).stdout
        try: open(c, 'w').write(json.loads(r)['text'])
        except Exception: return None
    return open(c).read()
def match(want, got):
    a, b = ' '.join(words(want)), ' '.join(words(got or '')); return difflib.SequenceMatcher(None, a, b).ratio()
PHONE = -25 # dB: how loud the spoken part of a line has to be above 300 Hz. The middle of all lines is -20.6
def above(x): on = x[np.abs(x) > .02 * np.abs(x).max()]; y = band(x, 300, None, 4); return 20 * np.log10(np.sqrt((y[np.abs(x) > .02 * np.abs(x).max()] ** 2).mean()) + 1e-9) if len(on) else 0
def phone(x): # a phone speaker plays next to nothing under 300 Hz, and a low husky voice is mostly that. Too quiet lines get their weight moved up to where the words are; all the others are left alone
    if above(x) >= PHONE: return x
    lo, mid, air = band(x, None, 300, 2), band(x, 300, 3600, 2), band(x, 3600, None, 2)
    for g in np.linspace(1.1, 5, 40):
        y = mix((lo, .6, 0), (mid, g, 0), (air, g ** .25, 0)); e = np.sqrt(band(y * y, None, 12, 2).clip(1e-9)); y = y / (e + .3 * e.max()) ** .2; k = .9 / np.percentile(np.abs(y), 99.9); y = np.tanh(y * k * .9) / .9 * .92
        if above(y) >= PHONE + 2.2: break
    return y * min(1, 10 ** ((PHONE + 3 - above(y)) / 20))
def write(x, out):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '48k', '-movflags', '+faststart', out], input=x.astype('f4').tobytes(), check=True)

def main():
    os.makedirs(RAW, exist_ok=True); cmd, a = (sys.argv[1:2] or ['help'])[0], sys.argv[2:]
    if cmd == 'check':
        s = json.loads(call('user/subscription')); print(s.get('tier'), f"{s.get('character_count')} of {s.get('character_limit')} used"); print('cast:', ', '.join(sorted(voices())) or 'not made yet')
    elif cmd == 'design':
        have = voices(); os.makedirs(f'{RAW}/auditions', exist_ok=True)
        for who in a or C:
            if who in have: print('have', who); continue
            text = AUD.get(who, KIDSAY if C[who][0].startswith(KID) or who == 'gerald' else AUDITION)
            r = json.loads(call('text-to-voice/design', {'voice_description': C[who][0], 'model_id': 'eleven_ttv_v3', 'text': text, 'seed': 11}))
            for i, p in enumerate(r['previews']): open(f'{RAW}/auditions/{who}-{i}.mp3', 'wb').write(base64.b64decode(p['audio_base_64']))
            json.dump([p['generated_voice_id'] for p in r['previews']], open(f'{RAW}/auditions/{who}.json', 'w'))
            pick = int(os.environ.get('PICK', 0)); call('text-to-voice', {'voice_name': PRE + who, 'voice_description': C[who][0], 'generated_voice_id': r['previews'][pick]['generated_voice_id']}); print('made', who, len(r['previews']), 'auditions')
    elif cmd == 'say':
        import soundfile as sf
        ids = voices(); os.makedirs(a[1], exist_ok=True)
        def one(l): x, _ = take(ids, l[1], l[2]); sf.write(f'{a[1]}/{l[0]}.wav', x, SR); print(*l[:2], f'{len(x)/SR:.1f}s', flush=True)
        with ThreadPoolExecutor(3) as p: list(p.map(one, json.load(open(a[0]))))
    elif cmd == 'game': # python eleven.py game OUTDIR [id ...]   (ids limit it to those lines, for retakes and tests)
        out = a[0] if a else f'{ROOT}/public/vo'; only = set(a[1:]); os.makedirs(out, exist_ok=True); ids = voices(); idx = f'{out}/index.json'; old = json.load(open(idx)) if os.path.exists(idx) else {}
        S = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {SCRIPT} from './src/shared/script.js';import {LINES} from './src/shared/text/puzzles.js';console.log(JSON.stringify({...Object.fromEntries(Object.entries(LINES).filter(([, l]) => l.who)), ...SCRIPT}))"], cwd=ROOT, stdout=subprocess.PIPE, check=True).stdout)
        jobs = [(id, v, w if l['who'] == 'party' else '', BORROW.get(id, w), t, l.get('tag')) for id, l in S.items() if l.get('tag') not in ('card', 'chalk', 'note') and l['who'] != 'house' and (not only or id in only)
                for v, t in enumerate(l['text'] if isinstance(l['text'], list) else [l['text']]) for w in (('milo', 'sage', 'dex', 'ivy') if l['who'] == 'party' else (l['who'],))]
        def one(j):
            id, v, w, who, t, tag = j; k = f'{id}.{v}' + (f'.{w}' if w else ''); act = ACT.get(k) or ACT.get(f'{id}.{v}'); song = 'sing' in str(act); best = None
            for seed in (7, 21, 99): # a take that a stranger cannot follow is done again, at most twice
                x, f = take(ids, who, t, seed, act, light(.6, .1) if tag == 'memory' else (lambda y: role(who)[3](snap(y, SNAP[id]))) if id in SNAP else None); tmp = f'{RAW}/{k}.{seed}.m4a'; write(x, tmp); r = match(t, heard(tmp)); 
                if not best or r > best[0]: best = (r, x, seed, heard(tmp))
                if r > .84 or song: break
            r, x, seed, h = best; x = phone(x); name = k.replace('.', '-') + '.m4a'; write(x, f'{out}/{name}')
            if r <= .84: print(f'CHECK {k} {who} {r:.2f} want: {t} | heard: {h}', flush=True)
            loud = np.flatnonzero(np.abs(x) > .06 * np.abs(x).max()); return k, [name, round(min(len(x), loud[-1] + .12 * SR) / SR, 2)] # when the words end, not the echo
        with ThreadPoolExecutor(4) as p: lines = dict(p.map(one, jobs))
        if only: lines = {**old.get('lines', {}), **lines}
        json.dump({'v': int(time.time()), 'lines': lines, 'fx': old.get('fx', {})}, open(idx, 'w'), separators=(',', ':'))
        print(len(jobs), 'takes;', len(lines), 'lines', sum(os.path.getsize(f'{out}/{l[0]}') for l in lines.values()) // 1024, 'KB', sum(l[1] for l in lines.values()) // 60, 'min')
    elif cmd == 'sfx': # python eleven.py sfx [LIST.json] [OUTDIR] [id ...]; adds them to index.json under fx
        src, out, only = (a + [f'{HERE}/effects.json', f'{ROOT}/public/vo'][len(a):])[0], (a + [0, f'{ROOT}/public/vo'][len(a):])[1], set(a[2:]); os.makedirs(out, exist_ok=True)
        def one(e):
            id, secs, prompt, *lp = e; f = f'{RAW}/{hashlib.sha1(json.dumps([secs, prompt, lp]).encode()).hexdigest()[:16]}.mp3'
            if not os.path.exists(f): d = call('sound-generation?output_format=mp3_44100_128', {'text': prompt, 'duration_seconds': secs, 'prompt_influence': .5, 'loop': bool(lp and lp[0]), 'model_id': 'eleven_text_to_sound_v3'}); open(f, 'wb').write(d)
            x = decode(f); pk = np.abs(x).max() + 1e-9; on = np.flatnonzero(np.abs(x) > .05 * pk); x = x[max(0, on[0] - 60):]; end = np.flatnonzero(np.abs(x) > .006 * pk)[-1]; x = x[:end + 1200] / pk * .92 # the hit must land at once
            n = min(len(x) // 4, int(.08 * SR)); x[-n:] *= 1 if lp and lp[0] else np.linspace(1, 0, n); loud = float(np.sqrt((x[:SR] ** 2).mean())); write(x, f'{out}/fx-{id}.m4a'); return id, [f'fx-{id}.m4a', round(len(x) / SR, 2), round(min(1, .22 / loud), 2)]
        with ThreadPoolExecutor(3) as p: fx = dict(p.map(one, [e for e in json.load(open(src)) if not only or e[0] in only]))
        if not only or 'giggle' in only: # Pip laughs in her own voice, not in a sound library's
            ids = voices()
            x, _ = take(ids, 'pip', '[giggles softly] Hee hee hee.', act=['[weak, breathy, barely there] [giggles softly] Hee hee hee.', .5])
            write(x, f'{out}/fx-giggle.m4a')
            for k in ('giggle', 'scare_pip_giggle'): fx[k] = ['fx-giggle.m4a', round(len(x) / SR, 2), .8]
        idx = f'{out}/index.json'; old = json.load(open(idx)) if os.path.exists(idx) else {'lines': {}}
        json.dump({'v': int(time.time()), 'lines': old['lines'], 'fx': {**old.get('fx', {}), **fx}}, open(idx, 'w'), separators=(',', ':')); print(len(fx), 'effects', sum(os.path.getsize(f'{out}/{e[0]}') for e in fx.values()) // 1024, 'KB')
    elif cmd == 'phone': # python eleven.py phone [OUTDIR] : lines already recorded that a phone speaker loses, put right in place. Costs nothing
        out = a[0] if a else f'{ROOT}/public/vo'; I = json.load(open(f'{out}/index.json')); n = 0
        for k, (f, s) in I['lines'].items():
            x = decode(f'{out}/{f}'); b = above(x)
            if b < PHONE: y = phone(x)[:len(x)]; write(y, f'{out}/{f}'); n += 1; print(f'{k:28} {b:6.1f} -> {above(y):6.1f} dB', flush=True)
        I['v'] = int(time.time()); json.dump(I, open(f'{out}/index.json', 'w'), separators=(',', ':')); print(n, 'lines')
    elif cmd == 'music':
        os.makedirs(a[1], exist_ok=True)
        for id, secs, prompt in json.load(open(a[0])):
            f = f'{RAW}/{hashlib.sha1(json.dumps([secs, prompt, "music"]).encode()).hexdigest()[:16]}.mp3'
            if not os.path.exists(f): d = call('music', {'prompt': prompt, 'music_length_ms': int(secs * 1000), 'model_id': 'music_v2_5', 'force_instrumental': True}); open(f, 'wb').write(d)
            open(f'{a[1]}/{id}.mp3', 'wb').write(open(f, 'rb').read()); print(id, secs)
    else: print(__doc__)
if __name__ == '__main__': main()
