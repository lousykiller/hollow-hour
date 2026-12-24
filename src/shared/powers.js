// What only one of the four can do. Data and the small pure rules that the game, the screen and the picture all read. docs/STORY.md, "What each friend can do".
//   Ivy   fits into gaps nobody else fits: hiding places with small: true in anchors.js, some with a second end (to: '<other gap>')
//   Dex   lifts heavy things and throws them, and is worth two people on a door
//   Milo  sees small bare footprints that lead to the next room (drawn in render/powers.js)
//   Sage  sees clues glint from further off, and writes one pencil line in the margin of each
// And what anybody can do: pick up something small and throw it at the Hush, above all while she has hold of a friend.
// None of it is ever needed: any party, with any of the four missing, can finish everything.
import { ANCHORS } from './anchors.js';
import { ROOMS, DOORS } from './mapdata.js';
import { CHASES } from './foes.js';

export const POWER = {
  gapR: 1.7, mouth: 0.9,                                        // how close Ivy must be to crawl in, and how far in front of the gap she comes out
  peer: 3.5, count: 7, stand: 1.5,                              // the Hush at a gap: she looks in, she counts, and how far out she kneels: any closer and she is inside the picture
  lift: 0.7, shove: 1.4, throw: 8.5, up: 3.2, g: 14, loud: 20, stagger: 1.3, stop: 2, stopR: 4, back: 75, take: 1.3, smallBack: 40, sting: 8, // Dex: seconds to lift, metres a second, how far the crash carries, how long it stops a hunter in a chase, when the house has put it back
  wake: 1.2, wakeAll: 3, brace: 2, solo: 8, shoulder: 1.7,      // Dex wakes a friend, holds a door like two, holds it longer alone, and shoulders a jammed one open this much faster
  glint: 9,                                                     // Sage: metres
};
export const isChar = (s, pid, c) => s.players[pid]?.char === c;
export const inParty = (s, c) => Object.entries(s.players).filter(([, p]) => p.char === c && p.st !== 'away').map(([pid]) => pid);
/** A chase with a fixed route, c1 to c4. */
export const authored = s => !!CHASES[s.chase?.id];

// ---- Ivy
export const GAPS = Object.values(ANCHORS).filter(a => a.type === 'hide' && a.small);
export const inGap = p => p?.st === 'hidden' && !!ANCHORS[p.hide]?.small;
/** Just in front of a gap, on the floor. d = metres out. */
export const mouthOf = (a, d = POWER.mouth) => { const r = a.ry * Math.PI / 180; return { x: a.x - Math.sin(r) * d, y: a.y, z: a.z - Math.cos(r) * d }; };
/** The other end of a gap, or null. It opens once somebody has set foot in both rooms, so a gap never skips a lock, and never while a set chase is on, because that has its own way out. */
export function through(s, a) {
  const b = a?.to && ANCHORS[a.to], been = s.puz.plan?.rooms ?? {}; if (!b || authored(s) || !been[a.room] || !been[b.room]) return null;
  if ((a.id === 'gap_kitchen' || a.id === 'gap_cellar') && !s.flags.cook_done || Object.values(s.players).some(p => p.hide === b.id)) return null; return b;
}

// ---- Dex. y comes from the room. Each is about 40 cm across and stands where nothing else needs the floor.
export const HEAVY = Object.fromEntries([
  ['hv_foyer', 'bust', 'foyer', 3.8, 7.4], ['hv_parlor', 'bust', 'parlor', -10.2, 15.2], ['hv_dining', 'urn', 'dining', -16.6, 3], ['hv_kitchen', 'pot', 'kitchen', -11.2, -19],
  ['hv_cellar_1', 'weight', 'cellar', -12.2, -4.2], ['hv_cellar_2', 'weight', 'cellar', -17.2, 5.2], ['hv_west', 'bust', 'westhall', -7.8, 1.2], ['hv_east', 'bust', 'easthall', 9.9, 6.9],
  ['hv_library', 'bust', 'library', 11.0, 9.95], ['hv_gallery', 'urn', 'gallery', 9.6, -14.4], ['hv_maze_1', 'urn', 'maze', 2.6, -54.4], ['hv_maze_2', 'urn', 'maze', -19.6, -70.6], ['hv_maze_3', 'urn', 'maze', -31.6, -36.4],
].map(([id, kind, room, x, z]) => [id, { id, kind, room, x, y: ROOMS[room].y, z }]));
/** Which heavy thing this player has in their arms, or null. */
export const heavyOf = p => typeof p?.carry === 'string' && p.carry.startsWith('heavy:') ? p.carry.slice(6) : null;
/** Where a thrown thing is, t seconds in. f = { a: [x, y, z], v: [x, y, z], T, g? } */
export const flight = (f, t) => { const k = Math.max(0, Math.min(f.T, t)); return [f.a[0] + f.v[0] * k, f.a[1] + f.v[1] * k - (f.g || POWER.g) * k * k / 2, f.a[2] + f.v[2] * k]; };

// ---- Aiming. Everything that can be thrown goes through aimed(), on the host when it is thrown and on the phone while the arc is drawn, so it lands where the ring was.
//   heavy   Dex's: slow and steep. Looking up throws it further
//   light   anybody's: faster and flatter
//   snow    fast and nearly straight: it goes where you look
export const AIM = {
  heavy: { v: (yaw, pitch) => { const k = POWER.throw * Math.cos(pitch * 0.7); return [-Math.sin(yaw) * k, POWER.up + Math.sin(pitch) * 5, -Math.cos(yaw) * k]; }, y: 1.3, T: 2.5, r: 0.7, low: -0.2, top: 2.4 },
  light: { v: (yaw, pitch) => { const k = 13 * Math.cos(pitch); return [-Math.sin(yaw) * k, 1.5 + 13 * Math.sin(pitch), -Math.cos(yaw) * k]; }, g: 9, y: 1.35, T: 1.6, r: 0.8, low: -0.2, top: 2.6 },
  snow: { v: (yaw, pitch) => { const k = 16 * Math.cos(pitch); return [-Math.sin(yaw) * k, 1.6 + 16 * Math.sin(pitch), -Math.cos(yaw) * k]; }, g: 9, y: 1.35, T: 1.2, r: 1.2, low: -0.2, top: 3 },
};
/** aim as it comes over the network: [yaw, pitch, x, z], or null when it is not one. */
export const readAim = a => Array.isArray(a) && a.length === 4 && a.every(Number.isFinite) && Math.abs(a[1]) < 1.6 ? a : null;
/** The whole flight, worked out at once. foes: what it stops at. -> { a, v, T, g?, hit: the id of the foe it meets, or null, wall: 1 when it stops at one } */
export function aimed(world, state, k, from, yaw, pitch, foes = {}) {
  const K = AIM[k], f = { a: [from.x, from.y + K.y, from.z], v: K.v(yaw, pitch), T: K.T, ...(K.g ? { g: K.g } : {}), hit: null }; let last = f.a;
  for (let t = 0.04; t < K.T; t += 0.04) {
    const q = flight(f, t), floor = world.groundAt(q[0], last[1], q[2]); if (world.ray(...last, ...q, state, { low: false }) < 1 || !Number.isFinite(floor)) { f.T = t - 0.04; f.wall = 1; break; }
    f.hit = meets(k, q, foes); if (f.hit || q[1] <= floor + 0.15) { f.T = t; break; } last = q;
  }
  f.T = Math.max(0.04, f.T); return f;
}
/** How far up or down to look so that it passes h metres above your feet, d metres away: the flattest way that gets there. */
export function pitchTo(k, d, h) { const K = AIM[k]; let best = 0, off = Infinity; for (let p = -1.2; p <= 0.8; p += 0.02) { const v = K.v(0, p), t = d / Math.max(0.1, -v[2]), e = Math.abs(K.y + v[1] * t - (K.g || POWER.g) * t * t / 2 - h); if (e < off - 0.02) { off = e; best = p; } } return best; }
/** the foe a thing in the air at q touches, or null. She is easier to hit while her hands are full of somebody */
export const meets = (k, q, foes) => { const K = AIM[k]; for (const id in foes) { const f = foes[id]; if (f.vis !== 0 && f.x !== undefined && Math.hypot(f.x - q[0], f.z - q[2]) < (f.mode === 'hold' ? Math.max(K.r, 1.2) : K.r) && q[1] - f.y > K.low && q[1] - f.y < K.top) return id; } return null; };

// ---- Anybody. Small things that lie about where the Hush walks. One in your hand at a time, and it does not slow you down. The house puts them back.
export const SMALL = Object.fromEntries([
  ['sm_foyer_1', 'candlestick', 'foyer', 3.35, 0.3], ['sm_foyer_2', 'ball', 'foyer', -6.7, 0.35], ['sm_parlor_1', 'book', 'parlor', -16, 15.55], ['sm_parlor_2', 'tin', 'parlor', -15.4, 4.45], ['sm_dining_1', 'cup', 'dining', -18.65, -0.8], ['sm_dining_2', 'candlestick', 'dining', -14.65, 3.45],
  ['sm_west_1', 'boot', 'westhall', -10.7, -2.4], ['sm_west_2', 'book', 'westhall', -10.4, 7.8], ['sm_nursery', 'ball', 'nursery', -20.15, 15.35], ['sm_pip', 'boot', 'piproom', -22.65, -6.75], ['sm_east_1', 'tin', 'easthall', 7.35, 9.9], ['sm_east_2', 'candlestick', 'easthall', 10.7, 3.6],
  ['sm_library_1', 'book', 'library', 9.7, 4.35], ['sm_library_2', 'book', 'library', 15.7, 12.75], ['sm_gallery_1', 'tin', 'gallery', 7.35, -17], ['sm_gallery_2', 'cup', 'gallery', 7.75, -0.5], ['sm_stair', 'boot', 'servstair', -7.4, -9.25],
].map(([id, kind, room, x, z]) => [id, { id, kind, room, x, y: ROOMS[room].y, z }]));
export const SMALL_HOW = 'Somebody in trouble? Throw it at her.';

/** Things too heavy to carry that Dex can shove out of the way for good, for everybody. id is also the flag. A shortcut or a hiding place, never the only way on. */
export const SHOVE = { pw_block_1: { room: 'odette', x: 12.5, y: ROOMS.odette.y, z: 12.45 } };

// ---- Milo
/** Rooms with no footprints. She is not allowed in the garden, and in the tower she is beside him. */
export const NO_PRINTS = new Set(['yard', 'glasshouse', 'maze', 'tower']);
/** Where the footprints are going: { x, y, z, room, door? } or null. A room and never more than that, unless the goal is itself a door. In a set chase, the next corner of the way out. */
export function lead(s, p) {
  if (!p?.room || NO_PRINTS.has(p.room) || s.scene || s.boss) return null; const C = CHASES[s.chase?.id];
  if (C && s.chase.ph !== 'armed') { const R = C.route.map(id => ANCHORS[id]), d = a => Math.hypot(a.x - p.x, a.z - p.z) + Math.abs(a.y - p.y) * 3; let i = 0; R.forEach((a, k) => { if (d(a) < d(R[i])) i = k; }); while (i < R.length - 1 && d(R[i]) < 3) i++; return { ...R[i], run: 1 }; }
  const o = s.objective; if (!o || o.x === undefined) return null; const at = DOORS.find(q => q.kind !== 'arch' && Math.abs(q.y - o.y) < 1.5 && Math.hypot(q.x - o.x, q.z - o.z) < 1.2), rooms = at ? [at.a, at.b] : [o.room];
  if (rooms.includes(p.room) && !at) return null; return { x: o.x, y: o.y, z: o.z, room: o.room, ...(at ? { door: at.id, rooms } : {}) };
}

// ---- Sage. One pencil line per clue, on her phone only. She says what is odd about it, never what to do, and never the answer.
export const MARGIN = {
  note_portrait: 'Everybody is placed next to somebody else. Only one of them is placed next to a thing.',
  note_sheet: 'Five notes, but only four different ones.',
  note_fusebox: 'Three metals, three places. The last bit isn\'t about fuses at all.',
  note_board: 'That\'s not three jobs. That\'s one plate, going round the kitchen.',
  note_cert: 'They failed the pot. Nobody mentions the food.',
  note_post: 'You don\'t measure somebody forty times unless you\'re hoping.',
  note_diary: '"In her own bed at last." So she knew where everybody was, right then.',
  note_order: 'Honey for the throat. Was she ill, or had she been singing?',
  note_watch: 'A watch has a face. It isn\'t the only thing in this house that does.',
  note_photo: 'Same tiny gears as the watch. Same hands, I bet.',
  note_stars: 'Someone stuck these up in an order. You\'d only see it lying down.',
  note_garden: 'Everyone in it is looking at somebody. It goes in a line, not a circle.',
  note_riddle: '"Right after" and "just before" mean touching. "Last" doesn\'t.',
  note_gallery: 'She says when things happened. She never says the clocks agree.',
  note_mirror: 'It doesn\'t sound angry. It sounds like advice.',
  note_flyer: 'That\'s a very short phone number.',
  note_grave_pip: 'There\'s room left for the rest. They just stopped.',
  note_book: 'The second column isn\'t short. It\'s empty.',
  note_case_suet: 'Still steaming. So he checked on the food, and never on the note.',
  note_case_nettle: 'Six past three. The clocks stopped at seven past. That\'s one minute.',
  note_case_thorne: 'Ten to three. That\'s before everything went wrong.',
  note_case_latch: 'Everything is ticked but one. He\'d have noticed that all night.',
};
