"""Creepy one-offs for each resident's rooms, recorded with ElevenLabs sound effects.  python sounds.py   -> public/music/s-*.m4a and index.json "sounds"
key: (seconds, prompt, volume)"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen import *; from bake import *
from concurrent.futures import ThreadPoolExecutor
D = ', dry close recording, realistic, no music, no voice-over'
N = {
 # the Host
 'tube_breath': (4, 'An old man breathing slowly and calmly through a long brass speaking tube, hollow and metallic, listening', .5), 'party_wall': (5, 'A lively 1920s party with laughter and clinking glasses heard through a thick wall, then it stops dead, sudden silence', .5), 'needle': (4, 'Gramophone needle stuck in a crackling groove, repeating thump and scratch', .4),
 # Suet
 'ladle': (4, 'A heavy iron ladle scraping slowly round the inside of a huge copper cooking pot', .6), 'pot_breath': (4, 'A huge man breathing wetly inside a metal pot, slow, echoing, menacing', .6), 'cleaver_steel': (4, 'A meat cleaver sharpened slowly on a long steel, three strokes, at the far end of a stone cellar', .5), 'stomach': (3, 'An enormous empty stomach groaning and gurgling, very low, in a stone kitchen', .45), 'sack_drag': (5, 'Something heavy in a sack dragged across a stone floor, pause, then dragged again', .6),
 # Nettle
 'key_wind': (4, 'A small brass clockwork key wound slowly in the back of an old doll, ratchet clicks, then a soft whirr', .55), 'neck_turn': (3, 'Porcelain grinding on porcelain, a china doll head turning slowly, squeaky and dry', .6), 'cradle': (5, 'An empty wooden cradle rocking by itself on floorboards, slow creak, creak, creak, then stops', .55), 'shushing': (4, 'An old woman softly shushing a baby to sleep, shh, shh, shh, in an empty room', .5), 'glass_eye': (4, 'A glass marble rolling slowly across wooden floorboards towards you and stopping', .55),
 # Thorne
 'shears': (3, 'Large iron garden shears opening slowly with a rasp, then one sharp snip', .6), 'roots': (4, 'Thick tree roots twisting and tightening, wood fibres creaking and straining', .55), 'hedge_breath': (5, 'A dense hedge rustling in and out as if it were breathing, dry leaves, winter', .55), 'snow_steps': (4, 'Slow heavy boots crunching through deep snow, four steps, then stopping', .6), 'lantern': (4, 'An old iron lantern swinging and squeaking on its hook in the wind', .45),
 # Latch
 'hangers': (4, 'Dozens of wooden coat hangers swaying and clicking softly on a rail in an empty cloakroom', .5), 'applause': (5, 'Polite applause from gloved hands in a huge empty ballroom, distant, ghostly, dying away', .5), 'waltz_feet': (5, 'Many pairs of dancing shoes shuffling in a circle on a wooden ballroom floor, no music, whispery', .55), 'desk_bell': (3, 'A single ring of a small silver service bell in a large silent room', .4), 'silk': (3, 'A heavy silk ball gown sweeping past very close', .5),
 # Odette
 'nib': (4, 'A fountain pen nib scratching slowly on paper, then it stops', .45), 'mattress': (3, 'Old mattress springs sinking slowly as someone sits down on the bed', .55), 'weeping': (5, 'A woman crying very quietly behind a closed door, muffled, distant', .5), 'inhale': (2, 'A woman inhales softly through her nose, very close to the microphone, trembling, then holds her breath', .5), 'veil': (4, 'A long silk veil dragging slowly along a wooden floor', .5),
 # the Keeper
 'winding': (5, 'A gigantic clock mechanism being wound, deep heavy ratchets, like slow mechanical breathing', .6), 'jar_hearts': (5, 'Several muffled heartbeats inside glass jars, each at a different speed, faint glass resonance', .55), 'brass_fingers': (3, 'Heavy brass mechanical fingers tapping on wood one after another', .6), 'pendulum': (5, 'An enormous pendulum swinging slowly past, deep rush of air, no ticking', .6),
 # Gerald, and outside
 # only you: short things one phone hears and nobody else does (audio.cue)
 'steps_after': (3, 'Three slow footsteps on old floorboards directly behind the listener, then they stop', .7), 'breath_neck': (2, 'One slow cold breath right behind the ear, very close, intimate, menacing', .7), 'dress_near': (3, 'Someone in a long dress walking past within arm\'s reach in the dark, fabric and one creaking board', .6), 'knuckle': (2, 'Two slow knocks with a knuckle from inside a wooden wardrobe', .65), 'nails': (3, 'Long fingernails dragging slowly down the other side of a wooden door', .6), 'toy_steps': (3, 'Tiny hard porcelain feet running a few steps across wooden floorboards in the dark, then silence', .6),
 # the strings that hold them
 'string_taut': (3, 'A single thin taut cord creaking as it is pulled tight, faint, close, like a puppet string under strain', .5), 'string_fall': (4, 'A taut string is released, one soft falling plucked note that sighs away into silence, gentle, sad', .6), 'strings_all': (5, 'Dozens of taut strings going slack one after another, soft falling plucked notes like rain, then silence', .6),
 'cassette': (3, 'A 1980s cassette player clunks, rewinds and stops', .45), 'wall_crunch': (3, 'Somebody eating crisps very quietly inside a wall, muffled, then freezing', .5), 'iron_gate': (4, 'A tall rusted iron gate groaning slowly in a snowstorm', .5)}
def one(k):
    secs, prompt, vol = N[k]; body = dict(text=prompt + D, duration_seconds=secs, prompt_influence=.55, model_id='eleven_text_to_sound_v3'); b = json.dumps(body, sort_keys=True); f = f'{RAW}/s-{k}-{hashlib.sha1(b.encode()).hexdigest()[:8]}.mp3'
    if not os.path.exists(f): open(f + '.json', 'w').write(b); from_ = _c(['-H', 'Content-Type: application/json', '-d', '@' + f + '.json', API + 'sound-generation?output_format=mp3_44100_128'], f)
    x = load(f, 1); a = np.abs(x[:, 0]); on = np.flatnonzero(a > .02 * a.max()); x = filt(x[max(0, on[0] - 400):on[-1] + 4000], 'high', 45); n = len(x); q = min(n // 6, int(.25 * SR)); x[-q:] *= np.linspace(1, 0, q)[:, None] ** 1.5; x[:200] *= np.linspace(0, 1, 200)[:, None]
    if k in SPEAKER: from speaker import knock; x = knock(x, SPEAKER[k])
    e = np.sort((x[:n // 2205 * 2205, 0].reshape(-1, 2205) ** 2).mean(1)); x *= .1 / np.sqrt(e[int(len(e) * .8):].mean()); x = np.where(np.abs(x) > .5, np.sign(x) * (.5 + .3 * np.tanh((np.abs(x) - .5) / .3)), x)
    save(f'{OUT}/s-{k}.m4a', x, '-c:a', 'aac', '-b:a', '56k', '-movflags', '+faststart'); return k, [f's-{k}.m4a', round(n / SR, 2), vol]
from gen import _curl as _c
SPEAKER = {'jar_hearts': 15, 'pendulum': 14, 'needle': 5} # dB a phone speaker should gain (speaker.py)
# audio.cue(key, { x, y, z, vol }) plays any of these from the game
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as e: r = dict(e.map(one, sys.argv[1:] or N))
    p = OUT + '/index.json'; d = json.load(open(p)); d.setdefault('sounds', {}).update(r); d['v'] = int(time.time()); json.dump(d, open(p, 'w'), separators=(',', ':')); print(r)
