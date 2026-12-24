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
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as e: print(*e.map(take, sys.argv[2:] or H), sep='\n')
