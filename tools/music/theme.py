"""The song everything else is made from. The five puzzle notes (moon E, star G, bird A, star G, door D) open it as a call, and are also
hidden inside it: the third word of each line IS the symbol, and it always lands, long, on that symbol's note."""
MOTIF = [64, 67, 69, 67, 62]                      # never change: players must play these
# (length in beats of 3/4, midi) for each sung syllable. Six lines, four bars each.
LINES = [
 [(2, 67), (1, 66), (3, 64), (1, 59), (1, 64), (1, 66), (3, 67)],          # Hush now MOON, you've had your say.
 [(2, 69), (1, 71), (3, 67), (1, 64), (1, 66), (1, 67), (3, 66)],          # Hush now STAR, be on your way.
 [(2, 72), (1, 71), (3, 69), (1, 72), (1, 71), (1, 69), (3, 71)],          # Little BIRD, tuck in your head.
 [(2, 64), (1, 66), (3, 67), (1, 71), (1, 69), (1, 67), (3, 64)],          # One more STAR, then off to bed.
 [(2, 67), (1, 64), (3, 62), (1, 62), (1, 64), (1, 67), (3, 69)],          # Close the DOOR and let me go.
 [(2, 71), (1, 69), (2, 67), (1, 62), (1, 64), (1, 69), (1, 66), (3, 67)], # Morning's coming. I love you so.   (major: the line he cut)
]
WORDS = ["Hush now, moon, you've had your say.", 'Hush now, star, be on your way.', 'Little bird, tuck in your head.', 'One more star, then off to bed.', 'Close the door and let me go.', "Morning's coming. I love you so."]
Em, C, Am, B7, D, G, F, Bm = [40, 52, 55, 59], [36, 52, 55, 60], [45, 52, 57, 60], [47, 54, 57, 63], [38, 54, 57, 62], [43, 50, 55, 59], [41, 53, 57, 60], [47, 54, 59, 62]
Csus = [36, 55, 60, 62]
# one chord a bar
CHORDS = [[Em, Em, C, Em], [Am, Em, C, B7], [Am, Am, F, B7], [C, Em, Am, Em], [C, D, G, D], [G, Em, Am, G]]
def sing(line, start=0, up=0, vel=.7, legato=1.0, stretch=1):
    out, b = [], start
    for d, m in LINES[line]: out.append((b, d * stretch * legato, m + up, vel)); b += d * stretch
    return out
def call(start=0, gap=1.5, up=0, vel=.7, n=5, last=2.5, ring=1.8):
    return [(start + i * gap, gap * (last if i == 4 else ring), MOTIF[i] + up, vel * (.9 if i == 4 else 1)) for i in range(n)]

def quad(line, start=0, up=0, vel=.7, legato=1.0, half=1):
    """The same line in four-four. half=.5 plays it twice as fast."""
    out, b, bar = [], start, []
    def flush():
        nonlocal b, bar
        ds = {1: [4], 2: [3, 1], 3: [1.5, 1.5, 1]}[len(bar)]
        for d, (_, m) in zip(ds, bar): out.append((b, d * half * legato, m + up, vel)); b += d * half
        bar = []
    t = 0
    for d, m in LINES[line]:
        bar.append((d, m)); t += d
        if t >= 3: flush(); t = 0
    return out
def chords(lines, beats=3, start=0):
    """[(start beat, chord), ...] under the given lines."""
    out, b = [], start
    for l in lines:
        for c in CHORDS[l]: out.append((b, c)); b += beats
    return out
