// Tuning for everything that hunts. Pure data. Metres, seconds, radians. Arrays are by party size: [1, 2, 3, 4 players].
export const HUSH = {
  patrol: 1.8, search: 3.0, chase: 3.75, hurry: 4.4, sight: 12, sightTorch: 16, cone: 1.22, spotT: 1.1, reachT: 0.5, reach: 1.0,
  lose: 9, chaseMax: 34, near: 7, eyed: 4, rest: [130, 115, 105, 95], stall: 2, stallCd: 10, hurryT: 4, searchT: 10, elsewhere: 7, lightCone: 0.26, lightR: 9,
  stay: [38, 24], loiter: 15, idle: 9, leave: 2.6, gone: 11, leaveMax: 16, cueAfter: 28, cueIn: 7, loud: 12, // she never camps: how long a visit lasts [least, plus up to], how long near one player with nothing seen or heard, and what brings her back early
};
export const SUET = { breath: 10, hatch: { x: -16.9, y: 0, z: -9.9 }, walk: 1.6, home: 3.2, wary: 0.75 /* of certain: how sure he stays of somebody he has just run at */, tell: 0.8, fury: [0, 2, 3, 2], furyTell: 0.75, furyCharge: 7, charge: 8, lane: 0.6, reach: 1.25, stun: 4, puff: 6, listen: [8, 7, 6, 6], listenT: 2, bellLag: [1.2, 1, 1, 1], still: 0.5, stir: 0.35, bellTell: 0.6, bellCharge: 9, first: 3, throwCd: 9, throwT: 1.1, cleaver: 11, seat: { x: -11.4, y: 0, z: -9.9 }, behind: { x: -12.7, y: 0, z: -10.4 }, meal: [8, 14, 14, 14] };
/** What a crash in the kitchen leaves on the floor (sim/foes/mess.js). n: pieces a crash. far: how wide they go. r: how near a foot has to come. noise: metres it carries. clear: free floor round the bells. */
export const MESS = { n: 6, max: 24, far: 2.6, r: 0.38, noise: 8, clear: 1.1 };
/** THE QUIET CELLAR (sim/foes/cellar.js): things stacked in the aisles that come down when somebody walks into them. at: [what, one place or the other], metres; which of the two is dealt with the night, and there is always a way past.
 *  They keep 1.6 m from every fuse, the box, the valve, the barrel and the wall with the fuse list. r: how near a body has to come. noise: metres it carries. same: crashes closer together than this are one.
 *  hark: seconds he listens at the top of the stairs after the first. walk, hurry, up: metres a second. pause: how long he stands and listens. stay: seconds of quiet before he goes back up. touch: he is blind, so whoever stands still has to be this near. */
export const CLUTTER = { r: 0.5, noise: 12, same: 2.5, hark: 4, walk: 1.5, hurry: 2.9, up: 2.2, pause: 2.2, stay: [30, 32, 36, 38], touch: 0.6, bang: 20,
  at: [['bottles', [-16.2, -4.45], [-16.2, -5.55]], ['pans', [-14.3, -5.55], [-14.3, -4.45]], ['jars', [-10.6, -4.45], [-10.8, -5.0]], ['bottles', [-11.4, -0.75], [-11.4, -2.2]], ['pans', [-12.9, -2.3], [-12.9, -0.7]], ['jars', [-17.6, -0.7], [-17.6, -2.2]],
    ['bottles', [-17.6, 1.5], [-17.6, 2.3]], ['bottles', [-17.4, 3.55], [-17.0, 3.7]], ['jars', [-13.95, 1.2], [-13.95, 3.85]], ['pans', [-10.7, 1.7], [-10.7, 3.3]], ['bottles', [-11.6, 5.5], [-11.6, 6.4]], ['jars', [-18.8, 5.5], [-18.8, 6.5]]],
  look: [[-10.2, -5.4], [-18.6, -5.4], [-10.1, -1.5], [-18, -1.5], [-20.4, 1.6], [-14.6, 2.9], [-10.2, 2.6], [-10.4, 6.1], [-16, 6.2]] };
/** The kitchen lamps, crash by crash: how many steps down from whole, and where they stop (render/world/lights.js, modes fail1 to fail5). */
export const LAMPS = { first: 1, last: 4 };
export const BELL_TARGET = { stove: 'ki_stove', dresser: 'ki_dresser', cold: 'ki_cold' };
export const NETTLE = { breath: 8.5, speed: [2.2, 2.8, 3.2, 3.6], view: 0.52, viewR: 16, reach: 0.9, creak: 0.4, petOn: 6, petOff: 4, pet: [-15, 5, 11], blinkMin: [11, 12, 6.5, 5], blinkT: 0.32, keyBlink: [0.32, 0.42, 0.7, 0.7], thief: { away: 2, undo: 0.24, least: 0.3, t: 4 },
  beds: [[-19.4, 11.7], [-17.6, 11.7], [-15.8, 11.7], [-14, 11.7], [-12.4, 11.7]], bedY: 5, lineZ: 10.45, look: 2.8, eyes: 3 }; // five little cots in a row; she inspects from lineZ
export const LATCH = { waltz: 2.4, lunge: 6.6, tell: 1.2, reach: 1.0, tapEvery: [5, 3.4, 2.6, 2.2], decoys: [5, 7, 9, 11], beams: [1, 2, 2, 2], pinT: [3.4, 3.6, 3.8, 4], swap: [12, 10, 9, 8], pins: 4, again: [6, 11], duel: 3, duelTap: [4.2, 3.2, 2.8, 2.6], still: 2.6, slips: [[], [0.5], [0.35, 0.7], [0.6]], cone: 0.17, beamR: 16, shy: 5 };
// Hitting back (sim/foes/hit.js): seconds, metres, and how much harder Dex does it. snow: [in the maze, in the last run]
export const HIT = { dex: 1.6, reach: 2.4, stun: 1.5, spin: 3.6, spinCd: 14, snowR: 8.5, snow: [2.6, 1.5], snowCd: [14, 20], snowMiss: 3, bowFrom: 0.2, bow: 2.4, light: 0.15, ow: 2, jam: 3, kickCd: 8, down: 8, pushR: 2.1, fist: 1.5 };
export const THORNE = { breath: 10, track: 2.7, walk: 2.0, chase: 4.3, see: 6, reach: 1.1, reachT: 0.6, mazeT: 0.7, life: 40, stepLen: 1, confuse: 2.6, confuseCd: 9, lampR: 3.4, lampSlow: 0.55, lose: 3.5, c5: [[3.05, 3.5, 4.3], [3.4, 3.8, 4.8], [3.8, 4.2, 5.2], [3.9, 4.3, 5.2]], dazzle: [11, 7.5, 9, 7], head: [3, 3, 4, 6.5], help: [14, 17, 22, 20], home: { wait: [4, 3, 4, 4], past: 9, r: 4.5, late: 8, max: 40 }, // head start, how often Wren lights one, and the last run to the sundial
  beast: 3.4, beastR: 13, trim: { still: 7, every: 34, tell: 2.2 } }; // trim: stand still this long by a hedge and his shears come through it
// At a hiding place (sim/foes/listen.js): seconds of held breath before it gives up, how near it stops to listen, how near a breath carries, one step closer at a time
// (metres a second while it lasts), how near is the door and how long that takes to open, and what each earlier use of the place, or each time it was fooled there, adds.
// Pulling the strings, the end of every boss (sim/foes/pull.js): seconds before they come down, seconds for one with friends and alone, the fewest there are, one heave, and the quiet after the last.
export const PULL = { lead: 1.6, each: 3.2, alone: 2.2, least: 3, heave: 0.9, rest: 1.1 };
// ONE MORE. first and gap: seconds before it may count beside somebody, and between two times. max: times a night. hid: how long you have been in there. safe: how long the Hush keeps away the first time.
// line: seconds from one spoken line to the next (five lines). heard: how far off you hear it. loud: how far off the Hush does. company: how near a friend draws it away. row: how near it shows in the party list.
export const MORE = { first: 45, gap: 200, max: 2, hid: 2.2, safe: 60, line: 5.6, heard: 14, loud: 24, company: 4.2, row: 7, follow: 13, walk: 1.15, wander: 34, wait: 14, gaze: 6, heel: 2.6, sit: 24 };
export const LISTEN = { hold: 2, from: 3.4, hear: 4.2, creep: 1.15, step: 0.7, stop: 0.65, fast: 3, rush: 1.5, door: 1.15, open: 0.9, known: 0.8, knownMax: 1.6, again: 1.3, deaf: 22 };
export const SHEET = { at: { x: 9.7, y: 5, z: 3.4 }, wait: 3, view: 0.85, blink: 0.3, speed: 1.7, close: 1.35, touch: 0.95, stare: 0.45, run: 1.7 }; // the twelfth figure in the East Hall
export const BRIAR = { tell: 1.0, reach: 1.05, mash: 8, auto: 3.2, every: { a4_lamps: [15, 22], a4_sundial: [18, 26], a4_chase: [6, 9] } };
export const KEEPER = { breath: 8.5,
  cx: 0, cz: -19, y: 20, r: 9.6, handSpeed: 0.6, handPace: [0.72, 1, 1, 1], handH: 0.6, handW: 0.18, handR: 9.6, inner: 2.2, tell: 1.5, twice: 1.05, slamR: 1.7, slamCd: [3.8, 3.2, 2.8, 2.5], hits: [4, 5, 6, 6],
  face: 1.8, faces: [3, 4, 6, 8], windDown: [7, 6.5, 5, 4], reg: 24, dark: [12, 10, 9, 8], darkT: 0.9, burn: 4.6, reach: [13, 10, 8, 7], reachTell: [1.9, 1.7, 1.5, 1.5], reachR: 1.15, shutEvery: 8, shutT: 3, jetTell: 1, jetR: 1.1, jetEvery: [4.8, 4, 3.4, 3], cone: 0.24,
};
// THE GRAB (sim/foes/grab.js). In every chase by these: the first time you tap free, the second time only a friend gets it off you, then you are down.
//   first: seconds you have. tap / drain: what one tap is worth and what is lost a second, so three and a half taps a second just make it and six take about 2 s with the moment you need to understand.
//   second: seconds you hold out, not tapping and tapping hard. alone: nobody can come, so it is short. stun: seconds it reels. thrown: when a light or a heavy thing hit it.
//   gone, off: after she has put somebody down she is nowhere for a while, and then she is this many metres from whoever is closest. That is the time a friend has.
//   down: seconds you lie there before she carries you off to bed. beats: heaves to get somebody up (shared/hands.js, BEAT).
export const GRAB = { afk: 15 /* a friend who has not moved for this long can help nobody */, who: ['hush', 'suet'], first: 3.3, tap: 0.135, drain: 0.12, gone: 2.4, off: 11, second: [2.6, 4.5], alone: 1.7, full: 6, land: 0.15, behind: 0.55, stun: 2, thrown: [2, 3], reach: 2, hitCd: 7, after: 8, turn: 14, down: 30, sink: 0.5, beats: 4, beatsDex: 3 };
// fumble: seconds, at each door that has to be forced, in which it only stands there and watches from `arm` metres away, by party size: alone you have nobody to look behind you while your hands are full. fumbleEnd: the same at the kitchen key, which is short enough by itself now.
// The guest room door at the end of c2: seconds after it is shut at which he throws himself at it, how long he winds up, how far it gives (1 = he is in) with enough shoulders
// against it (two of them for three or four players), with one too few and with nobody, what a held door comes back in a second and at a tap, the silence after the last, how long he is in before it is lost, and how near the door you have to be.
export const BRACE = { at: [3.2, 5.7, 8.2, 9.1], wind: 0.8, held: 0.21, half: 0.27, none: 0.5, back: 0.03, mash: 0.035, quiet: 1.4, in: 1.5, r: 1.9 };
export const CHASE = { stung: 1.12, far: 7.5, mid: 4.6, close: 4.0, farGap: 12, closeGap: 3, bend: 1.2, rush: 2.5, savour: 0.6, fumble: [4, 2.5, 1.5, 1.5], fumbleEnd: [1.5, 0, 0, 0], arm: 2.4, maxT: 100, away: [1, 1, 0.92, 0.82], awayT: 7 };

// Rooms the Hush patrols once the first hunt is over, with a flag that must be set for the room to count. She never enters `barred`.
export const PATROL = [
  { room: 'foyer', at: [[0, 0, 5], [-3.9, 0, 3.4], [3.9, 0, 10], [0, 5, 14.5]] }, { room: 'parlor', at: [[-11.5, 0, 9], [-15, 0, 12]] }, { room: 'dining', at: [[-9, 0, 0], [-17, 0, -4]] },
  { room: 'westhall', at: [[-9.4, 5, 13], [-9.6, 5, 1], [-9, 5, -6.5]] }, { room: 'nursery', at: [[-16, 5, 4.5]] }, { room: 'piproom', at: [[-14, 5, -4]] }, { room: 'easthall', at: [[9, 5, 4], [9, 5, 12]] },
  { room: 'library', at: [[14, 0, 6], [15.4, 0, 10.2]] }, { room: 'gallery', at: [[9, 0, -5], [9, 0, -16]] },
];
export const BARRED = ['yard', 'odette', 'workshop', 'tower', 'cellar', 'cellarstair', 'kitchen', 'glasshouse', 'maze', 'ballroom'];

// Authored chases with a route. Points are anchor ids; the hunter starts at `hs` after `dread` seconds and never shortcuts.
// pace = speed factor by party size. head = metres a front starts behind. bars = {door: seconds to shoulder it open, by party size}: jammed until someone holds; friends holding too make it quicker.
// pause = [route index, seconds, effect]: things that cost the hunter time. beats fire once by clock t (seconds after `run`) or progress p.
// first = the shape of a first sight: heard for `hear` seconds, there for `seen` seconds once somebody looks (or until `wait`), then the lights go, and `gone` seconds later she is coming.
// safe = the door of the room where it ends. It stands open during the run. brace = with everybody inside it is thrown shut and they have to hold it (`brace` in chase.js).
// signs = where to run, in the words at the top of the screen, by the next point of the route each player still has ahead (state.chase.nx[pid]). Only while players are learning (acts 1 and 2). Running away is the one thing the game always says plainly.
// On another try there is nothing left to show: the lights go almost at once.
export const CHASES = {
  c1: { step: 'a1_hunt', foe: 'hush', hs: { x: -8.4, y: 0, z: -7.2, ry: 90 }, dread: 8, first: { hear: 1.5, seen: 0.9, wait: 5.2, gone: 1.7 }, pace: [0.81, 1.04, 1.1, 1.13], start: 'c1_s', startR: 4,
    route: ['c1_s', 'c1_1', 'c1_2', 'c1_3', 'c1_4', 'c1_5', 'c1_6', 'c1_7', 'c1_8', 'c1_g', 'c1_5', 'c1_4', 'c1_3', 'c1_2', 'c1_1', 'c1_end'], // the dining room door stays jammed: back the long way, through the dark parlor
    signs: [[1, 'RUN. Through the parlor!'], [3, 'RUN. Out to the main hall!'], [5, 'RUN. Up the stairs!'], [7, 'RUN. Along the balcony!'], [9, 'RUN. Down the other stairs!'], [10, 'RUN. Back through the parlor!'], [14, 'RUN. To the kitchen door!'], [15, 'Force the key in the kitchen door!']],
    lock: [['d_dining', 0, 99]], vault: 'va_sofa', atEnd: 'c1_door', endFlag: 'kitchen_open', done: 'hunt1_done',
    beats: [{ d: 0, sfx: 'lullaby_groan', at: 1 }, { d: 0.1, sfx: 'door_creak', at: 1 }, { d: 0.8, sfx: 'hush_step', at: 1 }, { d: 1.3, sfx: 'hush_step', at: 1 }, { dark: 1, scene: 'lights_die', lights: 'off', sfx: 'hush_glide', at: 1 }, { t: 0, say: 'c1_voice_run', who: 'voice' }, { end: 1, scare: 'fingers_door' }] },
  c2: { step: 'a2_chase', foe: 'suet', hs: { x: -20.6, y: -5, z: 6.2, ry: 270 }, dread: 3.2, pace: [0.93, 1.18, 1.22, 1.22], start: 'c2_s', startR: 5,
    route: ['c2_s', 'c2_1', 'c2_2', 'c2_3', 'c2_4', 'c2_5', 'c2_6', 'c2_7', 'c2_8', 'c2_9', 'c2_10', 'c2_11', 'c2_12', 'c2_13', 'c2_14', 'c2_15', 'c2_16', 'c1_1', 'c1_2', 'c1_3', 'c1_4', 'gu_way', 'c2_end'], keep: 1, safe: 'd_guest', over: 1 /* the scene over_cook_run tells the rest */, brace: 1,
    signs: [[1, 'RUN. Between the wine racks!'], [7, 'RUN. The stairs up!'], [10, 'Shoulder the door open!'], [11, 'RUN. Straight through the kitchen!'], [14, 'RUN. Round the long table!'], [17, 'RUN. Through the parlor!'], [19, 'Shoulder the door open!'], [20, 'RUN. Into the guest room, to the light!']],
    pause: [[1, 1.8, 'crash'], [4, 0.8, 'crash'], [6, 0.6, 'crash'], [10, 0.8, 'wedge']], vault: 'va_crate', lock: [['d_dining', 0, 99]], bars: { d_cstair: [2.2, 2.8, 3.4, 4], d_parlor: [1.5, 2.4, 3, 3.6] }, done: 'cook_done',
    beats: [{ d: 0, scare: 'cook_there' }, { d: 0.9, say: 'c2_suet_start', who: 'suet' }, { p: 0.84, lights: 'off', rooms: ['foyer'], sfx: 'lamp_gutter' }] }, // the hall goes dark, and there is one warm door in it
  c3: { step: 'a3_carry', foe: 'hush', hs: 'c3_hs', dread: 3, pace: [1.22, 0.76, 0.93, 0.92], start: 'c3_s', startR: 6, carry: true,
    route: ['c3_s', 'c3_1', 'c3_2', 'c3_3', 'c3_4', 'c3_5', 'c3_6', 'c3_7', 'c3_8', 'c3_9', 'c3_10', 'c3_11', 'c3_12', 'c3_13', 'c3_14', 'gu_way', 'c3_end'], safe: 'd_guest', over: 1, signs: [[1, 'RUN. Through the nursery!'], [4, 'RUN. Down the west hall!'], [6, 'Shoulder the door open!'], [7, 'RUN. Down the back stairs!'], [8, 'RUN. Through the kitchen!'], [10, 'RUN. Through the dining room!'], [13, 'Shoulder the door open!'], [14, 'RUN. Into the guest room, to the light!']], shut: 'd_piproom', vault: 'va_chest', bars: { d_servtop: [2.3, 2.6, 3.2, 3.6], d_dining: [2.6, 2.6, 3.2, 3.6] }, done: 'carry_done',
    beats: [{ p: 0.22, say: 'c3_wren_left', who: 'wren' }, { p: 0.5, say: 'c3_wren_down', who: 'wren' }, { p: 0.55, say: 'c3_carrier', who: '@carrier' }, { p: 0.6, dog: 4.4 }, { p: 0.78, lights: 'off', rooms: ['foyer'] }] },
  c4: { step: 'a6_fold', foe: 'arms', hs: 'c4_hs', dread: 2.5, pace: [0.68, 0.7, 0.6, 0.6], head: 15, start: 'c4_s', startR: 6,
    route: ['c4_s', 'c4_1', 'c4_2', 'c4_3', 'c4_4', 'c4_4b', 'c4_5', 'c4_6', 'c4_7', 'c4_8', 'c4_9', 'c4_end'],
    signs: [[1, 'Shoulder the door open!'], [2, 'RUN. Up the stairs!'], [5, 'RUN. Along the balcony!'], [6, 'Shoulder the door open!'], [7, 'RUN. Down the west hall!'], [9, 'Shoulder the door open!'], [10, 'RUN. Down the back stairs!'], [11, 'Pull the gate!']], lock: [['d_dining', 0, 99]], atEnd: 'c4_gate', gate: [3, 4.5, 5, 6], bars: { d_clock: [1.6, 2.2, 3, 3.6], d_westhall: [1.8, 2.4, 3.6, 4.8], d_servtop: [1.6, 2.2, 3.2, 4.2] }, done: 'fold_done',
    gaps: [[5.75, 5, 13.2], [-9, 5, 6], [-9, 5, -1]], beats: [{ d: 0, scare: 'brass_hand' }, { t: 0, say: 'c4_voice_count', who: 'voice' }] },
};
/** Where this player should run right now, in words, or null. */
export const signOf = (chase, pid) => { if (chase?.brace) return 'HOLD THE DOOR!'; if (chase?.home !== undefined) return 'RUN. To the sundial!'; const S = CHASES[chase?.id]?.signs, n = chase?.nx?.[pid] ?? 1; return S ? S.filter(q => q[0] <= n).pop()?.[1] || null : null; };

// THE GUESTS: coats nobody came back for. Dance music plays, they get up and waltz in pairs, and one of them has nobody. Stand still until it stops.
export const GUESTS = { wind: 3.2, rise: 2.2, dance: [20, 24, 26, 26], fall: 7, couples: 3, spin: 1.9, orbit: 0.42, wander: 1.15, ask: 3.3, askTurn: 2.6, still: 0.35, warm: [0.75, 0.6, 0.55, 0.5], cool: 0.9, look: 2.4, reach: 0.85, after: 95, first: 55, max: 1,
  rooms: { foyer: { b: [-5.6, 1.6, 5.6, 11.4], y: 0 }, library: { b: [8, 0.6, 20, 11], y: 0 }, parlor: { b: [-17.6, 5.4, -8.4, 14.6], y: 0 } } };
// THE LONG HAND: somebody stayed in one hiding place long after she had gone. Fingers drum under the floor, a white glove comes up. Get out.
export const LONGHAND = { wait: [26, 24, 22, 22], drum: 4.2, near: 2.2, feel: 5.5, knock: 1.6, cd: 80, clear: 15 };
