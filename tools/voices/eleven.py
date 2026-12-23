"""Record the game's voices with ElevenLabs. Nothing here holds or reads a key: the network proxy adds it.
  python eleven.py check                      does the service answer, and how many credits are left
  python eleven.py design [who ...]           make the cast (once; skips anyone who already exists)
  python eleven.py say LINES.json OUTDIR      LINES = [[id, who, text], ...] -> OUTDIR/id.wav, character effects applied
  python eleven.py game OUTDIR                every spoken line in src/shared/script.js -> public/vo, only what changed
  python eleven.py sfx LIST.json OUTDIR       LIST = [[id, seconds, prompt, loop], ...]
Raw takes are kept in $VO_RAW (default ~/eleven-raw) so effects can be changed without paying twice."""
import sys, os, json, base64, hashlib, subprocess, urllib.request, urllib.error, time
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, HERE)
import numpy as np
from fx import *
import cast as K
API = 'https://api.elevenlabs.io/v1/'; RAW = os.environ.get('VO_RAW', os.path.expanduser('~/eleven-raw')); PRE = 'Hollow Hour '
light = lambda secs=.4, wet=.06, dark=5500: (lambda x: room(x, secs, wet, dark))

# who: (voice description, a line to audition with, delivery tag for eleven_v3, stability, effects)
KID = 'Natural, unpolished, real teenager talking to friends, not an announcer. Close microphone, clean studio recording. '
C = {
 'voice':  ('A warm, refined English gentleman in his late sixties. Rich, amused, velvety low tenor, 1920s manners, the host of the best party in town who is delighted you came. Close to the microphone, unhurried, kind. Perfect audio quality.', '[warmly]', .5, K.tube),
 'keeper': ('A colossal, ancient English man. Very deep chest voice, slow, grinding, heavy with grief and rage held down, like a cathedral clock that learned to speak. Every word weighs a ton. Perfect audio quality.', '[coldly]', .5, K.keeper),
 'suet':   ('A gigantic cook from the north of England, fifties. Huge wet booming baritone, thick throat, heavy breathing through the mouth, hurt feelings under the shouting. Perfect audio quality.', '[booming, breathing heavily]', 0, K.suet),
 'nettle': ('A prim Edwardian English nanny, thin and high, porcelain-perfect diction, whispering sweetly with no warmth at all. Tight, bright, unblinking, never seems to breathe in. Very creepy. Perfect audio quality.', '[whispers sweetly]', .5, K.nettle),
 'latch':  ('An immaculate English butler, fifties. Soft, close, nasal murmur right behind your ear, clipped consonants, faintly offended, too calm. Perfect audio quality.', '[murmurs]', .5, K.latch),
 'thorne': ('A very old Yorkshire gardener left out in the frost for a century. Slow, dry, cracked, rasping whisper of a voice, like roots and dead leaves, but a kind man underneath. Perfect audio quality.', '[hoarse, slowly]', .5, K.thorne),
 'odette': ('A gentle English mother in her thirties. Low, husky, exhausted, tender voice, barely above a whisper, as if using it for the first time in a hundred years. Perfect audio quality.', '[softly, tired]', .5, K.odette),
 'pip':    ('A small eight-year-old English girl, 1920s. Plain, serious, matter-of-fact, clear light voice. Not cute, not spooky, just honest. Perfect audio quality.', '', .5, lambda x: room(mix((x, 1, 0), (whisper(x), .12, .09)), 1.5, .2, 7000)),
 'wren':   (KID + 'American girl, 13. Quick, dry, bright, slightly raspy, sarcastic, talks fast when she is scared.', '[quick, whispering a little]', 0, lambda x: walk(x)),
 'milo':   (KID + 'American boy, 15. Voice still cracking, cheerful, rambling, nervous jokes, talks to fill silence.', '[nervous, joking]', 0, light()),
 'sage':   (KID + 'American girl, 16. Precise, smart, cool alto, deadpan, crisp consonants even when panicking.', '[deadpan]', .5, light()),
 'dex':    (KID + 'American boy, 16. Loud, confident, athletic, low young voice, big energy, gets quiet when it matters.', '[loud, confident]', 0, light()),
 'ivy':    (KID + 'American girl, 15. Soft, dreamy, breathy, slow, says strange true things without any weight.', '[quietly]', .5, light()),
 'gerald': ('American boy, 14, from 1986. Fast, friendly, nasal, mall-arcade enthusiasm, voice cracks, says whoa a lot. Perfect audio quality.', '[excited]', 0, light(.7, .1)),
 'donna':  ('American woman, 50, Midwestern. Warm, steady, worn voice on the phone late at night, trying very hard not to cry. Perfect audio quality.', '[voice breaking slightly]', .5, lambda x: band(drive(x, 1.6), 330, 3300)),
}
def walk(x): # Wren on the walkie, without the pitch shift the free voice needed
    y = band(drive(x, 2.6), 420, 3200); n = len(y); clk = band(np.random.default_rng(9).standard_normal(int(.07 * SR)) * .16, 900, 3600, 2)
    return mix((clk, 1, 0), (y + band(np.random.default_rng(1).standard_normal(n) * .012, 700, 3500, 2), 1, .09), (clk, .8, .10 + n / SR))
hedge = lambda x: swell(mix((whisper(x), 1, .1), (whisper(body(x, .85)), .8, 0), (whisper(body(x, 1.15)), .6, .27)), 1.1, .6)
# a role that borrows somebody else's voice: (whose, tag, stability, effects)
ALIAS = {'song': ('odette', '[singing softly, unaccompanied lullaby]', .5, K.odette), 'hedge': ('nettle', '[whispers]', .5, hedge), 'walls': ('odette', '[whispers]', .5, K.walls),
 'stranger': ('gerald', '[whispers, unsure]', .5, light()), 'keeper_soft': ('voice', '[broken, very quiet]', .5, K.keeper_soft), 'suet_free': ('suet', '[tired, gentle]', .5, light(.6, .1))}
AUDITION = "Do come in. It has been such a very long night, and I had almost given up on company. Stand where I can see you. No, a little closer. There. Now tell me, are you quite awake?"
KIDSAY = "Okay, so, nobody panic, but the door we came in through? It's not there anymore. I'm serious. Look at it. That's a wall. That is just a wall now. Why is nobody else freaking out about this?"
AUD = {'suet': "Who is in my cellar? WASH YOUR HANDS! Nobody leaves my table hungry. Nobody! I made this for you. I stood here all night and I made this, and you have not touched one bite.", 'pip': "Papa said the clock would fix it. I had my supper, and then I had it again, and then I had it again. Nanny doesn't blink now. You can sit down if you like. I'm not tired. I'm only a little tired."}

def call(path, body=None, tries=4):
    for i in range(tries):
        try:
            r = urllib.request.Request(API + path, data=json.dumps(body).encode() if body is not None else None, headers={'Content-Type': 'application/json'})
            with urllib.request.urlopen(r, timeout=120) as f: return f.read()
        except urllib.error.HTTPError as e:
            msg = e.read()[:300].decode('utf8', 'replace')
            if e.code in (429, 500, 502, 503) and i < tries - 1: time.sleep(4 * 2 ** i); continue
            sys.exit(f'{path.split("?")[0]}: HTTP {e.code} {msg}')
voices = lambda: {v['name'][len(PRE):]: v['voice_id'] for v in json.loads(call('voices'))['voices'] if v['name'].startswith(PRE)}
def decode(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], stdout=subprocess.PIPE, check=True).stdout, 'f4').astype('f8')
def trim(x): i = np.flatnonzero(np.abs(x) > .012 * np.abs(x).max()); return x[max(0, i[0] - 600):i[-1] + 1800] if len(i) else x
def role(who): return ALIAS[who] if who in ALIAS else (who, *C[who][1:])
def take(ids, who, text, seed=7):
    whose, tag, stab, fx = role(who); said = f'{tag} {text}'.strip()
    body = {'text': said, 'model_id': 'eleven_v3', 'seed': seed, 'voice_settings': {'stability': stab, 'similarity_boost': .8, 'use_speaker_boost': True}}
    f = f'{RAW}/{hashlib.sha1(json.dumps([ids[whose], body], sort_keys=True).encode()).hexdigest()[:16]}.mp3'
    if not os.path.exists(f): d = call(f'text-to-speech/{ids[whose]}?output_format=mp3_44100_128', body); open(f, 'wb').write(d)
    return finish(fx(trim(decode(f))))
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
        def one(l): x = take(ids, l[1], l[2]); sf.write(f'{a[1]}/{l[0]}.wav', x, SR); print(*l[:2], f'{len(x)/SR:.1f}s', flush=True)
        with ThreadPoolExecutor(3) as p: list(p.map(one, json.load(open(a[0]))))
    elif cmd == 'game':
        out = a[0] if a else f'{ROOT}/public/vo'; os.makedirs(out, exist_ok=True); ids = voices()
        S = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {SCRIPT as S} from './src/shared/script.js';console.log(JSON.stringify(S))"], cwd=ROOT, stdout=subprocess.PIPE, check=True).stdout)
        jobs = [(f'{id}.{v}' + (f'.{w}' if l['who'] == 'party' else ''), w, t) for id, l in S.items() if l.get('tag') not in ('card', 'chalk', 'note') and l['who'] != 'house'
                for v, t in enumerate(l['text'] if isinstance(l['text'], list) else [l['text']]) for w in (('milo', 'sage', 'dex', 'ivy') if l['who'] == 'party' else (l['who'],))]
        def one(j):
            x = take(ids, j[1], j[2]); f = j[0].replace('.', '-') + '.m4a'; write(x, f'{out}/{f}'); return j[0], [f, round(len(x) / SR, 2)]
        with ThreadPoolExecutor(3) as p: lines = dict(p.map(one, jobs))
        old = json.load(open(f'{out}/index.json')) if os.path.exists(f'{out}/index.json') else {}
        json.dump({'v': int(time.time()), 'lines': lines, 'fx': old.get('fx', {})}, open(f'{out}/index.json', 'w'), separators=(',', ':'))
        print(len(lines), 'lines', sum(os.path.getsize(f'{out}/{l[0]}') for l in lines.values()) // 1024, 'KB')
    elif cmd == 'sfx':
        os.makedirs(a[1], exist_ok=True)
        for id, secs, prompt, *lp in json.load(open(a[0])):
            f = f'{RAW}/{hashlib.sha1(json.dumps([secs, prompt, lp]).encode()).hexdigest()[:16]}.mp3'
            if not os.path.exists(f): d = call('sound-generation?output_format=mp3_44100_128', {'text': prompt, 'duration_seconds': secs, 'prompt_influence': .5, 'loop': bool(lp and lp[0]), 'model_id': 'eleven_text_to_sound_v3'}); open(f, 'wb').write(d)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ac', '1', '-c:a', 'aac', '-b:a', '64k', f'{a[1]}/{id}.m4a'], check=True); print(id, secs)
    else: print(__doc__)
if __name__ == '__main__': main()
