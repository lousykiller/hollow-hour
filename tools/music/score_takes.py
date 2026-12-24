"""FILM SCORE TAKES. Rama: "the instrumentation is VERY midi sounding... like movie score quality". They were right, and measurably so: a take conditioned on our sampled guide
comes back as a copy of the samples (mel spectra .95 alike at any strength). So these have no guide. Tempo, key and shape are asked for in words, the orchestra is free to be one, and
reel.py finds the beat, cuts the sections on it and lays the five notes in, played on single notes recorded the same way.
  python score_takes.py who ... | notes"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen import *; from gen import _curl; from concurrent.futures import ThreadPoolExecutor
Q = ['Hollywood horror film score', '90-piece live symphony orchestra on a large scoring stage', 'real players, violent natural dynamics', 'wide cinematic stereo, deep low end, polished film mix', 'instrumental']
NO = ['midi', 'sampled instruments', 'synthesizer', 'keyboard', 'video game music', 'thin', 'dry', 'lo-fi', 'pop', 'dance beat', 'drum kit', 'electric guitar', 'heroic', 'uplifting', 'major key', 'lyrics', 'fade out', 'silence']
# who: beats a minute, beats in a section, what is theirs, the five sections: run, near, gone, upon, upon harder
S = dict(
 hush=(132, 16, ['galloping 6/8, 132 bpm', 'E minor', 'wordless women choir, a lullaby turned into a scream', 'col legno strings like running feet', 'gasping breath in rhythm'],
  ['low strings gallop, she has seen you', 'choir and violins chase each other, closer, stabbing brass', 'everything drops away: one woman humming very close, a heartbeat drum, a held low tremolo', 'sudden full attack, choir screams upward, taikos hammer, unbearable pressure', 'even more violent, shrieking string clusters, brass rips, choir at the top of its lungs']),
 suet=(130, 16, ['heavy lurching 4/4, 130 bpm', 'E minor', 'snarling tubas and contrabass trombones', 'struck iron, anvils and huge copper pots as percussion', 'a limping giant running through a cellar'],
  ['stamping low brass and taikos, he is coming', 'trombones snarl over racing cellos, iron crashes', 'everything drops away: a heartbeat drum, one low tuba breathing, a dripping pot', 'sudden full attack, brass roaring upward, anvils on every beat, unbearable pressure', 'even more violent, brass clusters rip and scream, taikos and iron everywhere']),
 wren=(168, 20, ['frantic 4/4, 168 bpm', 'E minor', 'racing pizzicato and scratching violins', 'a broken antique music box somewhere inside the orchestra', 'small frantic drums, scraped piano strings', 'carrying a child and running'],
  ['scampering strings, breathless', 'violins shriek in canon, celesta runs, low brass lunges', 'everything drops away: only the broken music box, slightly out of tune, and a heartbeat drum', 'sudden full attack, strings spinning upward out of control, taikos, unbearable pressure', 'even more violent, screaming string clusters, brass stabs, music box hammering']),
 arms=(150, 16, ['limping mechanical march, 150 bpm', 'E minor', 'colossal cathedral pipe organ', 'huge iron machinery, gears and hammers as percussion', 'low horns and contrabasses', 'crushing, unstoppable'],
  ['the machine starts to run, low strings and hammers', 'organ and horns answer each other, hammers closer', 'everything drops away: one deep organ pipe, a heartbeat drum, metal creaking', 'sudden full attack, full organ climbing with screaming brass, hammers on every beat, unbearable pressure', 'even more violent, organ clusters, gears tearing loose, choir and brass at the limit']))
def take(k, n=0):
    bpm, beats, own, sec = S[k]; d = beats * 60 / bpm; ch = [dict(secs=d, text=t, plus=own + [x] + Q, minus=NO) for x, t in zip(sec, ('[Running]', '[Closer]', '[Sudden quiet]', '[Attack]', '[Climax]'))]
    return make('s-' + k, ch + [dict(secs=4, text='[Last hit]', plus=['one last huge hit, then the hall rings'] + Q, minus=NO)], seed=101, take=n)
# the sudden quiet, recorded on its own: asked for in the middle of a chase, an orchestra does not stop
GONE = dict(
 hush=['one woman humming alone, very close to the microphone, breath trembling', 'slow soft heartbeat drum', 'one held whispering violin harmonic far behind', 'E minor', 'nearly silent, unbearable suspense'],
 suet=['slow soft heartbeat drum', 'one contrabass tuba breathing a single low E', 'a dripping copper pot in a stone cellar', 'low double bass tremolo, barely there', 'nearly silent, unbearable suspense'],
 wren=['a broken antique music box alone, slowing down, slightly out of tune', 'slow soft heartbeat drum', 'one held whispering violin harmonic', 'E minor', 'nearly silent, unbearable suspense'],
 arms=['one deep cathedral organ pipe holding a low E', 'slow soft heartbeat drum', 'huge iron creaking somewhere above', 'low double bass tremolo, barely there', 'nearly silent, unbearable suspense'])
def gone(k): bpm, beats, *_ = S[k]; return make('g-' + k, [dict(secs=beats * 60 / bpm + 2.5, text='[Hiding]', plus=GONE[k] + ['horror film score, live players in a large hall', 'instrumental'], minus=NO[:9] + ['drum kit', 'brass hits', 'crescendo', 'loud', 'lyrics'])], seed=5)
# one note at a time, by real players, for the five that must be exact
N = dict(choir='A women choir of forty singing one single long steady note, open vowel ah, fortissimo, in a huge concert hall. One pitch only, no melody, no movement.',
 brass='Six trombones and two tubas playing one single long steady low note together, fortissimo, brassy and snarling, in a huge scoring stage. One pitch only, no melody.',
 horns='Eight french horns in unison playing one single long steady note, fortissimo, bells up, in a huge scoring stage. One pitch only, no melody.',
 organ='A cathedral pipe organ holding one single key, full reeds, one steady long note, huge reverberant church. One pitch only, no chord, no melody.',
 violins='Thirty violins in unison bowing one single long high note, fortissimo tremolo, frantic, in a huge scoring stage. One pitch only, no melody.',
 box='One single note plucked on an antique metal music box, close, ringing out slowly. Only one note, once.')
def note(k, n=0):
    b = json.dumps(dict(text=N[k], duration_seconds=4, prompt_influence=[.7, .5, .85][n], model_id='eleven_text_to_sound_v3'), sort_keys=True); f = f'{RAW}/note-{k}-{hashlib.sha1(b.encode()).hexdigest()[:8]}.mp3'
    if not os.path.exists(f): open(f + '.json', 'w').write(b); _curl(['-H', 'Content-Type: application/json', '-d', '@' + f + '.json', API + 'sound-generation?output_format=mp3_44100_192'], f)
    return f
if __name__ == '__main__':
    a = sys.argv[1:]; jobs = [(note, k, n) for k in N for n in (0, 1)] if a == ['notes'] else [(gone, k) for k in a[1:] or S] if a[:1] == ['gone'] else [(take, k) for k in a or S]
    with ThreadPoolExecutor(3) as e: print(*e.map(lambda j: j[0](*j[1:]), jobs), sep='\n')
