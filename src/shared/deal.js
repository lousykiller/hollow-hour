// What is different this time. Dealt once, on the host's phone, when the night begins (sim/features/deal.js), and carried in state.puz.deal, so everybody in
// the party has the same house. Every clue that shows an answer is written or painted from here, so a clue can never disagree with its answer.
// Odette's song is dealt too: its five lines are each about one sign (moon, star, bird, star again, door), and the first four may come in any order. Every order
// rhymes, and the door is always last, because it is the line the father cut. So the notes, the page, the stars over the bed, the bells and the words she sings agree.
// What never changes, on purpose: Pip in her bed and Papa behind the clock, what each resident needs, the maze. Those are the story.
export const PEOPLE = { alistair: ['Father', 'him'], odette: ['Mother', 'her'], pip: ['Pip', 'her'], nettle: ['Nanny', 'her'] };
const SLOT = { K: 'Kitchen', G: 'Great Hall', U: 'Upstairs' }, METAL = { copper: 'Copper', glass: 'Glass', iron: 'Iron' }, DAY = { 8: 'breakfast', 12: 'lessons', 4: 'tea', 7: 'bed' };
const BOOK = { escapements: ['Who winds', 'him', 'Papa'], songs: ['Who sings', 'her', 'Mama'], nurse: ['Who watches', 'her', 'Nanny'], mornings: ['Who sleeps', 'her', 'Pip'] };
const WORD = { 8: 'eight', 12: 'twelve', 4: 'four', 7: 'seven' }, list = a => a.join(', ').replace(/^./, c => c.toUpperCase()) + '.';
/** The house as it stands before anybody has come in: the title screen, the room viewer, and nights that began before nights were dealt. */
export const FIRST = { places: { n: 'alistair', s: 'odette', w: 'nettle', e: 'pip' }, fuses: { K: 'copper', G: 'glass', U: 'iron' }, books: ['escapements', 'songs', 'nurse', 'mornings'], hours: [8, 12, 4, 7], song: ['moon', 'star', 'bird', 'star', 'door'], glass: [0, 1, 2], dolls: { pip: 'piproom', nettle: 'nursery', odette: 'odette', alistair: 'clock' }, clocks: ['wh_wind', 'di_wind', 'li_wind'], plates: ['stove', 'dresser'] };
export const dealt = s => s?.puz?.deal ?? FIRST;
const of = (s, k) => dealt(s)[k] ?? FIRST[k]; // a night that began before this was dealt keeps the old answer
// Where the grown-ups were at 3:07, and the paper that says so without naming the room (Story's words). Pip is always in her own bed and Papa behind the clock.
const HONEY = ' Honey for the throat.', MOTHER = { odette: 'Tray for the Mistress, her own room.' + HONEY, library: 'Tray for the Mistress. She is reading every book we have on sleep.' + HONEY, parlor: 'Tray for the Mistress. She sits at the piano and does not play.' + HONEY };
const NANNY = { nursery: 'I sit in the nursery doorway and I will not blink.', westhall: 'I have put my chair in the long hall, outside her door, and I will not blink.' };
// The three clocks that wake the great one: one upstairs on her side of the house, one near the cook, one on the other side. Each has its picture on the great clock.
const CLOCKS = [{ wh_wind: ['a row of children\'s faces', 'hangs in the west hall upstairs'], nu_wind: ['five little beds', 'hangs in the nursery'] }, { di_wind: ['a long table', 'is over the fire in the dining room'], ki_wind: ['a pot on a stove', 'hangs in the kitchen'] }, { li_wind: ['an open book', 'is over the fire in the library'], od_wind: ['a mirror with three sides', 'is over the fire in Mother\'s room'] }];
const GLASS = ['red', 'gold', 'blue'], cap = t => t.replace(/^./, c => c.toUpperCase());
/** mix(list) is a seeded shuffle that gives a new list. */
export const deal = mix => {
  const over = (o, m) => Object.fromEntries(Object.keys(o).map((k, i) => [k, m[i]]));
  return { places: over(FIRST.places, mix(Object.values(FIRST.places))), fuses: over(FIRST.fuses, mix(Object.values(FIRST.fuses))), books: mix(FIRST.books), hours: mix(FIRST.hours), song: [...mix(FIRST.song.slice(0, 4)), 'door'],
    glass: mix(FIRST.glass), dolls: { ...FIRST.dolls, nettle: mix(Object.keys(NANNY))[0], odette: mix(Object.keys(MOTHER))[0] }, clocks: CLOCKS.map(l => mix(Object.keys(l))[0]), plates: mix(FIRST.plates) };
};
/** Her song tonight: five signs, the door last. */
export const songOf = s => dealt(s).song ?? FIRST.song;
/** The recorded line that goes with note i of the song, 0 to 3. The fifth is hers to sing. */
export const verse = (s, i) => { const S = songOf(s), k = S[i]; return k === 'moon' ? 'a1_piano_done' : k === 'bird' ? 'a3_cylinder' : S.indexOf('star') === i ? 'a2_cylinder' : 'a5_cylinder'; };
/** The glasses in the order the moon goes through them (0 red, 1 gold, 2 blue), where each doll belongs, and tonight's three clocks. */
export const glassOf = s => of(s, 'glass'), dollsOf = s => of(s, 'dolls'), clocksOf = s => of(s, 'clocks');
/** The two pages of Thorne's notebook, Nanny's two, and the slip on Mother's tray. */
export const garden = s => { const [a, b, c] = glassOf(s).map(i => GLASS[i]); return ['She only opens for the moon.', `The moon looks at ${a}. ${cap(a)} looks at ${b}. ${cap(b)} looks at ${c}. ${cap(c)} looks at her.`]; };
export const diary = s => ['Seven past. Pip is in her own bed at last.', NANNY[dollsOf(s).nettle]], slip = s => MOTHER[dollsOf(s).odette];
const clock = (s, i) => CLOCKS[i][clocksOf(s)[i]];
/** The three pictures over the keyholes of the great clock. */
export const pictures = s => ({ a: clock(s, 1)[0], b: clock(s, 0)[0], c: clock(s, 2)[0] });
/** What the cook has to run into, in this order. The cold room is always last, and he breaks out of it once. The board says which way round the plate goes. */
export const ordersOf = s => [...of(s, 'plates'), 'cold', 'cold'];
export const board = s => ordersOf(s)[0] === 'stove' ? ['EVERY PLATE:', 'HOT, THEN PLATED,', 'THEN PUT AWAY.'] : ['EVERY PLATE:', 'OFF THE SHELF, HOT,', 'THEN PUT AWAY.'];
/** Which seat is whose: n is under the clock, s faces it, w has its back to the wall, e to the foyer. */
export const seatFor = (s, who) => { const P = dealt(s).places; return Object.keys(P).find(k => P[k] === who); };

export const lid = s => Object.entries(dealt(s).fuses).map(([k, m]) => `${METAL[m]} for ${SLOT[k]}.`);
export const riddle = s => { const [a, b, c, d] = dealt(s).books.map(k => BOOK[k]); return [`${a[0]} goes first.`, `${b[0]} stands right after ${a[1]}.`, `${d[0]} stands last.`, `${c[0]} stands just before ${d[1]}.`]; };
const table = s => { const { n, s: f, e, w } = dealt(s).places, [N, him] = PEOPLE[n], F = PEOPLE[f][0]; return { N, F, him, E: PEOPLE[e][0], W: PEOPLE[w][0] }; };

/** With friends the words are on the cellar wall and not on the lid (sim/features/act2.js). */
const onWall = s => !!s.puz?.fuses?.wall;
// Clues that change, by line id. `back` is true when somebody on the host's phone has seen a whole night: the house remembers that.
const TOLD = {
  note_portrait: (s, back) => { const t = table(s); return `Brass plaque: "Supper. ${t.N} at the head, beneath the mantel clock. ${t.F} facing ${t.him}. ${t.E} at ${t.F}'s right hand. ${t.W} across from ${t.E}."${back ? ' The paint is still wet.' : ''}`; },
  note_fusebox: (s, back) => `"${lid(s).join(' ')} Steam before spark."${back ? ' Somebody has crossed out the old one.' : ''}`,
  note_riddle: s => `"${riddle(s).join(' ')}"`,
  note_garden: s => `"${garden(s).join(' ')} Mind your feet on the bulbs."`, note_diary: s => `"${diary(s).join(' ')}"`, note_order: s => `"${slip(s)}"`, note_board: s => ordersOf(s)[0] === 'stove' ? '"Every plate: hot, then plated, then put away."' : '"Every plate: off the shelf, then hot, then put away."',
  note_stars: s => `Glow stars in five little shapes, seen from the pillow: ${songOf(s).join(', ')}.`,
};
export const told = (id, s) => TOLD[id]?.(s, (s.settings?.again | 0) > 0);
// Hints whose words depend on the answer: [step]: { which of the three, 0 to 2: words }
const tune = (b, a = '') => s => ({ 2: b + songOf(s).join(', ') + '.' + a });
const HINT = {
  a1_piano: tune('The pages are in the parlor and the dining room. Tune the piano, then play '), a3_nettle: tune('Someone stares at Nanny. Everyone else winds. Then '), case_nettle_again: tune('Wind the stopped key, then play '),
  a1_cards: (s, back) => { const t = table(s); return { ...(back ? { 0: 'This family had their picture painted. It has changed.', 1: 'The parlor painting shows who sits next to whom tonight.' } : {}), 2: `${t.N} sits under the clock. ${t.F} faces ${t.him}. ${t.E} is on ${t.F}'s right, the side nearest the foyer. ${t.W} is across from ${t.E}.` }; },
  a2_fuses: (s, back) => { const f = dealt(s).fuses; return { ...(onWall(s) ? { 1: 'The notice hangs on another wall of the cellar. One of you reads it out, one of you fits the fuses.' } : back ? { 1: 'Read the lid again. It has changed.' } : {}), 2: `${METAL[f.K]} in K, ${f.G} in G, ${f.U} in U.` }; },
  a2_boss: s => { const [a, b] = ordersOf(s); return { 2: `Ring the ${a}, the ${b}, then the cold room, and get clear each time. If he breaks out, put him back.` }; },
  a5_books: s => ({ 2: `One book is at Mama's bedside, upstairs. The order is ${dealt(s).books.map(k => BOOK[k][2]).join(', ')}.` }),
  a3_dolls: s => { const d = dollsOf(s), R = { nursery: 'in the Nursery', westhall: 'in the West Hall', odette: 'in her own room upstairs', library: 'in the Library', parlor: 'in the Parlor' }; return { 2: `Pip in Pip's Room, Nanny ${R[d.nettle]}, Mother ${R[d.odette]}. The little clock face opens. Papa goes inside. Candle in a window? One of you looks, one of you goes there alone.` }; },
  a4_panes: s => { const [a, b, c] = glassOf(s).map(i => GLASS[i]); return { 0: `The moon comes in through the ${a} glass.`, 2: `${cap(a)} looks at ${b}, ${b} looks at ${c}, ${c} looks at the flower.` }; },
  a5_wind: s => ({ 2: `One clock ${clock(s, 1)[1]}, one ${clock(s, 2)[1]}, one ${clock(s, 0)[1]}. Take one each.` }),
  a5_clocks: s => ({ 2: `The pictures show ${dealt(s).hours.map(h => DAY[h]).join(', ')}. ${list(dealt(s).hours.map(h => WORD[h]))}` }),
};
export const hintsFor = (k, s, base) => { const h = HINT[k]?.(s, (s.settings?.again | 0) > 0); return h && base ? base.map((t, i) => h[i] ?? t) : base; };
