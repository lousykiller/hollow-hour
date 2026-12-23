"""Record the pieces: our own notes go in as the guide, a performance comes back.   python take.py key [key ...] [--take N] [--hold high]
The first pass keeps every written note ('high'); later passes may wander ('xhigh' is the freest in practice). Pieces with no guide (dread, hunt, ...) are described in words only. Raw takes land in $MUSIC_RAW; bake.py turns them into game files."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen import *; import songs
from concurrent.futures import ThreadPoolExecutor
Q = ['dark cinematic score', 'great production quality', 'instrumental']; NO = ['pop', 'rap', 'lyrics', 'epic trailer cliche', 'cheerful stock music']
# key: (styles, [extra styles for each pass], strength)
T = {
 'title': (['gothic horror lullaby', '3/4', 'E minor', 'antique detuned music box carries the melody', 'solo cello', 'tremolo strings', 'wordless women choir', 'deep contrabass drone', 'tubular bells', 'vast cold mansion reverb'], ['sparse, music box alone, menacing', 'full gothic orchestra swells, tragic, terrifying'], 'xhigh'),
 'host': (['1926 ballroom dance band', 'slow foxtrot', 'E minor', 'muted trumpet', 'clarinet', 'upright piano stride', 'banjo', 'charming on the surface, sinister underneath', 'slightly too slow'], ['polite and charming', 'a little wrong, notes bend and sag'], 'xhigh'),
 'kitchen': (['lumbering dark comedy horror', 'solo tuba and bassoon', 'E minor', 'pots, pans and ladles as percussion', 'pizzicato bass', 'heavy slow footsteps', 'greasy cellar kitchen', 'creeping'], ['quiet, sneaking', 'closer, heavier, a copper pot booming'], 'xhigh'),
 'suet': (['monster boss fight', 'pounding low brass and tuba', 'E minor', 'anvils, iron pans, copper pots as percussion', 'grotesque lurching march', 'taiko drums', 'furious strings'], ['lurching and huge', 'more furious, brass snarls', 'relentless, everything crashing'], 'xhigh'),
 'nursery': (['creepy broken music box', '3/4', 'E minor', 'toy piano', 'celesta', 'ticking wooden metronome', 'porcelain clicks', 'very quiet tense strings held high', 'abandoned nursery at night'], ['almost silent', 'strings creep up, more detuned'], 'xhigh'),
 'nettle': (['frantic horror boss fight', 'broken music box melody', 'E minor', 'screeching violins, sul ponticello', 'prepared piano hits', 'ticking clock percussion', 'scuttling pizzicato'], ['skittering', 'shrieking strings', 'panic, stabbing violins'], 'xhigh'),
 'garden': (['haunted English folk tune', '3/4', 'E minor', 'lone fiddle', 'wooden whistle', 'hurdy-gurdy drone', 'snowbound hedge maze', 'folk horror', 'lonely'], ['fiddle alone over a drone', 'whistle joins, dry branches as percussion'], 'xhigh'),
 'thorne': (['folk horror chase', 'pounding ritual frame drums', 'E minor', 'wild fiddle', 'hurdy-gurdy', 'war horns', 'garden shears as percussion', 'pagan, relentless'], ['driving', 'faster feel, horns blare', 'savage, all drums'], 'xhigh'),
 'library': (['mysterious 3/4 waltz', 'solo harpsichord', 'E minor', 'pizzicato strings', 'bass clarinet', 'elegant, watchful, gothic detective mystery'], ['harpsichord alone', 'strings tiptoe in'], 'xhigh'),
 'waltz': (['ghostly grand ballroom waltz', 'fast 3/4', 'E minor', 'full 1920s waltz orchestra', 'swirling violins', 'elegant and dangerous', 'danse macabre feeling', 'dizzying'], ['elegant', 'swirling faster, brass creeps in', 'spinning out of control'], 'xhigh'),
 'odette': (['heartbroken solo piano lullaby', '3/4', 'E minor', 'felt upright piano', 'a woman humming softly', 'solo cello', 'intimate, tender, ghostly', 'dusty bedroom'], ['piano alone', 'humming and cello join'], 'xhigh'),
 'workshop': (['clockwork suspense', 'ticking clocks as rhythm', 'E minor', 'deep bells', 'low horns', 'winding gears and springs', 'something enormous breathing', 'slow dread'], ['ticking and bells', 'machine wakes, horns louder'], 'xhigh'),
 'keeper': (['final boss battle', 'colossal orchestra', 'E minor', 'pipe organ', 'huge latin-style wordless choir', 'low brass', 'clockwork percussion, giant gears, great bells', 'tragic and terrifying'], ['towering', 'organ and choir roar', 'cataclysmic, everything at once'], 'xhigh'),
 'chase': (['terrifying chase music', '160 bpm', 'E minor', 'driving low string ostinato', 'pounding taikos', 'shrieking violins', 'snarling brass', 'breathless, panic, horror film chase'], ['relentless', 'closing in, screaming strings and brass'], 'xhigh'),
 'den': (['1986 analog synth', 'lo-fi cassette tape', 'E minor', 'gated reverb drum machine', 'warm wobbly pads', 'arpeggiated bass', 'nostalgic, cosy, slightly lonely', 'teen adventure movie'], ['cosy', 'melody sings out'], 'xhigh'),
 'dawn': (['sunrise after a long night', '3/4', 'G major', 'gentle felt piano', 'warm strings', 'harp', 'solo cello', 'bittersweet, goodbye, peaceful, tearful'], ['piano alone, fragile', 'warm strings bloom'], 'xhigh'),
 'credits': (['spooky swing jazz big band', 'fast swing', 'E minor turning to G major', 'growling trumpet', 'clarinet', 'walking double bass', 'brushed drums', 'fun haunted house party', 'finger snaps'], ['cool and sneaky', 'full big band shouts, joyful'], 'xhigh'),
 'lullaby': (['a lone woman sings wordlessly', '3/4', 'E minor', 'low tender alto voice', 'great tower bells tolling', 'deep heartbeat drum', 'dark strings', 'sacred, enormous empty clock tower'], ['voice almost alone', 'distant choir joins her'], 'xhigh'),
 'years': (['time racing faster and faster', 'accelerating the whole way', 'E minor', 'music box, then piano, then racing strings, then huge orchestra, bells and choir', 'whirling, overwhelming, awe', 'cuts off dead at the peak'], [''], 'high'),
 'letgo': (['emotional farewell', '3/4', 'from E minor to G major', 'solo cello and violin', 'warm string orchestra', 'a woman humming', 'harp', 'cathartic, heartbreaking, hopeful'], ['fragile', 'full strings, soaring release'], 'xhigh')}
# words only: beds and scares with no tune of their own. bake.py lays the five notes into them. [(secs, extra), ...]
_dark = ['horror film tension underscore', 'atonal', 'E drone', 'very dark', 'no melody', 'no rhythm section']
_t = lambda *own: ([*own, *_dark], [(12, 'barely there, one thin sound in the dark'), (14, 'slowly climbing, tighter and closer, dissonant, unbearable, no impact, no ending')])
_b = lambda *own: ([*own, 'horror film riser', 'atonal', 'very dark', 'no melody'], [(13, 'starts from silence, climbs and climbs without stopping, screaming at the top, stops dead')])
W = {
 # something is near: one for each part of the house
 'tense-house': _t('bowed piano strings', 'creaking timber', 'deep brass pipes breathing', 'sub bass'), 'tense-kitchen': _t('bowed copper pots and iron pans', 'growling contrabassoon', 'wet low rumble', 'scraping knives'),
 'tense-nursery': _t('porcelain and glass scraped slowly', 'high violin harmonics', 'toy piano strings plucked inside', 'tiny clicks'), 'tense-maze': _t('dry branches and roots creaking as strings', 'low hurdy-gurdy growl', 'icy wind harmonics', 'bowed cymbal'),
 'tense-ballroom': _t('detuned string quartet sliding slowly out of tune', 'glass harmonica', 'whispering crowd, no words', 'bowed vibraphone'), 'tense-clock': _t('enormous gears groaning', 'low church organ cluster', 'bowed bells', 'metal under strain'),
 # builds that end in nothing
 'build-1': _b('violins sliding upward', 'whispers'), 'build-2': _b('bowed metal shrieking', 'heartbeat speeding up'), 'build-3': _b('women voices sliding upward', 'reversed piano'),
 'dread': (['horror film underscore', 'sub bass drone', 'bowed metal and bowed cymbals', 'E drone', 'very sparse', 'creaking wooden instrument bodies', 'long silences', 'unbearable tension', 'no melody', 'something is standing in the dark'], [(18, 'almost nothing, one low breath, no crash, no hit, no impact'), (18, 'a held high violin harmonic, a second low bowed note bending slowly out of tune, no crash, no impact, no crescendo')]),
 'hunt': (['horror film pursuit', 'wordless women voices in dissonant clusters', 'E minor', '132 bpm', 'heartbeat drum', 'rushing whispers', 'scraping strings', 'a mourning ghost gliding fast', 'beautiful and terrifying'], [(20, 'she has seen you, voices rise'), (20, 'closer, voices scream softly, strings claw')]),
 'yard': (['snowbound night ambience', 'glassy high string harmonics', 'E drone', 'frozen, empty', 'distant low horn like wind over a chimney', 'very sparse', 'no melody', 'cold dread'], [(20, 'wind and glass'), (16, 'a far off low horn')]),
}
PASS = {'suet': 3, 'nettle': 3, 'thorne': 3, 'waltz': 3, 'keeper': 3, 'chase': 2, 'den': 2, 'credits': 3, 'kitchen': 2, 'nursery': 2, 'library': 2, 'odette': 2, 'workshop': 2}  # others are long enough: one pass in two halves
def plan(k):
    """[(start in guide, length), ...] ending with the tail"""
    s = songs.S[k]; b = s['body']; n = PASS.get(k)
    cut = b if n else round((s['loop'] / 2) / (12 if s['tail'] == 6 else 4)) * (12 if s['tail'] == 6 else 4) * 60 / s['bpm']
    return ([(0, b)] * n if n else [(0, cut), (cut, b - cut)]) + [(b, s['secs'] - b)]
def take(k, n=0, hold=None):
    if k == 'years': d = songs.S[k]['secs']; ref = upload(f'{os.environ.get("MUSIC_CACHE", "/tmp/hh-music")}/{k}.guide.mp3'); return make(k, [dict(secs=d, text='[Build]', plus=T[k][0] + Q, minus=NO, ref=(ref, 0, d), hold='high')], take=n)
    if k in W: plus, parts = W[k]; return make(k, [dict(secs=d, text='[Part %d]' % (i + 1), plus=plus + [x] + Q, minus=NO + ['drum kit', 'guitar']) for i, (d, x) in enumerate(parts)], take=n)
    s = songs.S[k]; plus, extra, h = T[k]; ref = upload(f'{os.environ.get("MUSIC_CACHE", "/tmp/hh-music")}/{k}.guide.mp3'); cs, seg = [], plan(k); last = seg.pop()
    for i, (a, d) in enumerate(seg): cs.append(dict(secs=d, text='[Part %d]' % (i + 1), plus=plus + [extra[min(i, len(extra) - 1)]] + Q, minus=NO, ref=(ref, a, a + d), hold=hold or ('high' if i == 0 else h)))
    d = max(3.0, last[1]); cs.append(dict(secs=d, text='[Part 1 again]', plus=plus + [extra[0]] + Q, minus=NO, ref=(ref, last[0] + last[1] - d if d > last[1] else last[0], last[0] + last[1]), hold=hold or 'high'))
    return make(k, cs, take=n)
if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda f, d: (a.pop(a.index(f) + 1), a.remove(f))[0] if f in a else d
    n, h = int(opt('--take', 0)), opt('--hold', None)
    def go(k):
        try: return take(k, n, h)
        except Exception as e: return f'{k}: {e}'
    with ThreadPoolExecutor(2) as e:
        for r in e.map(go, a or list(T)): print(r, flush=True)
