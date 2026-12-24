// One More gets to a hundred. Then the Years: they hold on to each other while a hundred years go by outside, and all through the house whoever was waiting stops waiting.
// It has no years to give back, so all through them it only walks, slowly, toward the one voice it knows. And when it all stops, she is found.
import { cueAt, FOUND, LEAD, ONE_MORE, RUSH, SCENES, STORM } from '../../../shared/scenes.js';
import { mix, smooth } from '../kit.js';
import { PETS } from '../../characters/pets.js';

export const Y = 20, HUG = [-2.6, -24.2]; // the middle of the huddle, in front of the great face
/** Everybody in the tower at the end, standing close. at(i): where the players are. */
export function family(c, acts) {
  const cast = {}, n = c.party.length, ger = !!c.state.flags?.gerald_found, SPOT = [[-0.72, 0.42], [0.74, 0.38], [-1.12, -0.32], [1.16, -0.3]];
  c.party.forEach((p, i) => { const [x, z] = SPOT[i]; cast['p' + i] = { kind: p.char, variant: p.variant, wear: p.wear, y: Y, path: [[0, HUG[0] + x, HUG[1] + z, 180 + x * 26]], acts: acts.player(i) }; });
  cast.wren = { y: Y, path: [[0, HUG[0], HUG[1] + 0.5, 180]], acts: acts.wren }; cast.willow = { kind: 'willow', y: Y, path: [[0, HUG[0], HUG[1] + 0.8, 180]], acts: [[0, { mode: 'sit' }]] }; cast.roadie = { kind: 'roadie', y: Y, path: [[0, HUG[0], HUG[1] + 0.8, 180]], acts: [[0, { mode: 'carried', look: 'sun' }]] };
  if (PETS.benny) cast.benny = { kind: 'benny', y: Y, path: [[0, HUG[0] + 0.12, HUG[1] + 0.92, 170]], acts: [[0, { mode: 'sit', look: 'sun' }]] }; // on her feet, so that nobody goes anywhere
  if (ger) cast.gerald = { y: Y, path: [[0, HUG[0] + (n > 3 ? 1.7 : 1.2), HUG[1] - 0.05, 160]], acts: acts.gerald };
  return cast;
}
/** Wren has one animal on each arm. */
export function carry(c) {
  const w = c.root('wren'), a = c.root('willow'), b = c.root('roadie'); if (!w || !a || !b) return; const y = w.rotation.y, s = Math.sin(y), k = Math.cos(y);
  const put = (o, x, up, z, turn) => { o.position.set(w.position.x + x * k + z * s, w.position.y + up, w.position.z - x * s + z * k); o.rotation.y = y + turn; }; put(a, 0.17, 0.92, -0.2, 0.5); put(b, -0.15, 0.98, -0.2, -0.35);
}

const WALL = [ONE_MORE.x, ONE_MORE.z], HERE = [-1.52, -22.2]; // where it stood and counted, and where she is

export default function years(c) {
  const low = (id, d) => () => { const h = c.head(id); return [h[0], h[1] - d, h[2]]; }, SLACK = FOUND - LEAD + 15.5;
  // everything about the rush itself is written in seconds since it began, and moved along by LEAD at the end
  const dur = SCENES.years.dur, END = FOUND - LEAD, NINE = cueAt('years', 'yr_pip_nine_1') - LEAD, LAND = RUSH * 0.84, IN = 12.1, STEP = 2.03, OUT = NINE - 0.15, ger = !!c.state.flags?.gerald_found, home = ger ? 16.2 : 12.1, first = Math.max(0, Math.ceil((home - IN) / STEP)); // with Gerald there, the camera stays with him for his line
  const cast = family(c, {
    player: i => [[0, { look: i % 2 ? 'wren' : 'mates', face: 'scared', anim: 'scared' }], [5.3 + i * 0.2, { look: 'sun', face: 'scared' }], [9.5 + i * 0.3, { look: i % 2 ? 'sun' : 'wren', face: 'scared', anim: 'cold' }], [home + 0.2, { look: 'mates', face: 'scared', anim: 'cold' }], [LAND - 0.4, { look: 'pip', face: 'smile' }]],
    wren: [[0, { look: 'mates', face: 'scared', anim: 'cold' }], [5.2, { look: 'sun', face: 'scared', anim: 'cold' }], [11, { look: 'sun', face: 'smile', anim: 'cold' }], [IN + 0.3, { look: 'wall', face: 'scared', anim: 'cold' }], [LAND - 0.4, { look: 'pip', face: 'smile', anim: 'cold' }]],
    gerald: [[0, { look: 'wren', face: 'scared', anim: 'scared' }], [8, { look: 'sun', face: 'scared', anim: 'scared' }], [12.2, { look: 'wren', face: 'scared', anim: 'hold' }], [LAND, { look: 'pip', face: 'neutral' }]],
  });
  cast.odette = { y: Y, path: [[0, HUG[0] + 0.15, HUG[1] - 0.75, 180], [END + 6.4, HUG[0] + 0.15, HUG[1] - 0.75, 180], [END + 9.1, HUG[0] - 0.25, HUG[1] + 1.05, 200]], acts: [[0, { look: 'wren', face: 'neutral', anim: 'hold' }], [NINE, { look: 'pip', face: 'smile' }], [END + 9.2, { look: 'pip', face: 'laugh', lit: 0.85 }], [END + 12.6, { look: 'onemore', face: 'smile' }]] };
  cast.pip = { y: Y, path: [[0, HUG[0] - 0.1, HUG[1] + 1.15, 180], [NINE - 0.1, HUG[0] - 0.1, HUG[1] + 1.15, 180], [NINE + 0.9, HUG[0] + 0.5, HUG[1] + 1.75, 200], [24.1, HUG[0] + 0.5, HUG[1] + 1.75, 200], [24.7, HUG[0] + 0.5, HUG[1] + 1.75, 20], [END + 2.9, HUG[0] + 0.5, HUG[1] + 1.75, 20], [END + 3.7, HUG[0] + 0.5, HUG[1] + 1.75, -110]], acts: [[0, { look: 'sun', face: 'neutral' }], [NINE - 0.1, { look: 'hands', face: 'scared', lit: 0.85 }], [NINE + 1.1, { look: 'lens', face: 'smile', lit: 0.85 }], [24.1, { look: 'odette', face: 'neutral' }], [END + 0.6, { look: 'odette', face: 'talk' }], [END + 3.4, { look: 'onemore', face: 'talk', lit: 0.85 }], [END + 4.0, { look: 'onemore', face: 'smile', lit: 0.85 }]] };
  cast.onemore = { y: Y, path: [[0, ...WALL, 90], [END - 2.4, ...HERE, 65]], acts: [[0, { look: 'pip', anim: 'walk', face: 'neutral', strings: 1 }], [END - 2.4, { look: 'pip', face: 'neutral', anim: 'ready', strings: 1 }], [END + 0.1, { look: 'pip', face: 'smile', anim: 'touch', strings: 1 }], [END + 12.4, { look: 'pip', face: 'smile', anim: 'ready', strings: 1 }], [SLACK, { anim: 'slack', face: 'asleep', strings: 'slack' }], [SLACK + 2, { anim: 'down', face: 'asleep', strings: 'slack' }]] };
  // and all through the house
  cast.cook = { kind: 'suet', from: IN - 0.5, to: OUT, path: [[0, -15.4, -11.4, 235]], acts: [[0, { mode: 'unmasked', cleaver: false }]] };
  cast.nanny = { kind: 'nettle', from: IN - 0.5, to: OUT, y: 5, path: [[0, -18.6, 4.9, 200]], acts: [[0, { mode: 'rest' }]] };
  cast.gardener = { kind: 'thorne', from: IN - 0.5, to: OUT, path: [[0, -16.2, -54.2, 200]], acts: [[0, { mode: 'rest' }]] };
  cast.butler = { kind: 'latch', from: IN - 0.5, to: OUT, path: [[0, 1.35, 14.2, 60]], acts: [[0, { mode: 'idle', look: 'out' }], [IN + 3 * STEP + 0.25, { mode: 'bow' }]] };
  const INSET = [
    { room: 'kitchen', pos: [[-12.0, 1.5, -9.0], [-12.2, 1.45, -9.2]], look: [[-15.4, 1.0, -11.5], [-15.4, 1.0, -11.5]], fov: 52 },
    { room: 'nursery', pos: [[-15.4, 6.2, 3.4], [-15.7, 6.15, 3.6]], look: [[-18.5, 5.7, 5.0], [-18.5, 5.7, 5.0]], fov: 50 },
    { room: 'maze', pos: [[-13.2, 1.7, -58.2], [-13.4, 1.65, -57.9]], look: [[-16.0, 1.3, -53.6], [-16.0, 1.3, -53.6]], fov: 56 },
    { room: 'foyer', pos: [[-1.4, 1.5, 9.2], [-1.3, 1.5, 9.6]], look: [[0.55, 1.6, 15], [0.5, 1.6, 15]], fov: 52 },
  ].map((s, i) => ({ ...s, t: IN + i * STEP, hand: 0.4, ease: 'line' })).slice(first);
  const shots = [
    { t: 0, pos: [[-2.0, Y + 1.75, -20.4], [-2.15, Y + 1.7, -20.8]], look: [[-2.6, Y + 1.45, -24.6], [-2.6, Y + 1.4, -24.6]], fov: [54, 50], hand: 1.4 }, // hold on to each other
    { t: 5.25, pos: [[-4.6, Y + 0.7, -20.2], [-3.7, Y + 0.8, -19.6]], look: [[-1.7, Y + 1.9, -28], [-1.4, Y + 2.1, -28]], fov: [66, 70], hand: 0.6, ease: 'line' }, // small, against all of it
    ...(ger ? [{ t: IN, pos: () => { const h = c.head('gerald'); return [h[0] + 0.3, h[1] + 0.02, h[2] + 1.55]; }, look: () => { const h = c.head('gerald'); return [h[0] - 0.25, h[1] - 0.12, h[2]]; }, fov: [46, 40], hand: 1 }] : []),
    ...INSET,
    { t: OUT, pos: [[-1.75, Y + 0.95, -20.6], [-1.85, Y + 1.0, -20.75]], look: () => { const h = c.head('pip'); return [h[0] - 0.1, h[1] + 0.05, h[2]]; }, fov: [46, 42], hand: 0.8 }, // nine
    { t: 24.15, pos: [[-3.9, Y + 1.9, -18.4], [-3.7, Y + 1.8, -18.9]], look: [[-1.9, Y + 1.0, -27], [-2.0, Y + 1.0, -27]], fov: [62, 60], hand: 0.3, ease: 'out' }, // and it stops
  ];
  shots.push(
    { t: END - 0.1, pos: [[-3.35, Y + 1.2, -20.75], [-3.2, Y + 1.2, -20.85]], look: [[-1.85, Y + 1.02, -22.35], [-1.8, Y + 1.05, -22.35]], fov: [40, 36], hand: 0.5 }, // a hand on her sleeve
    { t: END + 0.95, pos: [[-2.98, Y + 1.62, -22.05], [-2.88, Y + 1.62, -22.05]], look: low('onemore', 0.06), fov: [38, 33], hand: 0.4 }, // found you
    { t: END + 3.05, pos: [[-1.75, Y + 1.12, -20.95], [-1.8, Y + 1.1, -21.05]], look: low('pip', 0.06), fov: [46, 41], hand: 0.5 },
    { t: END + 9.35, pos: [[-2.05, Y + 1.38, -21.3], [-2.1, Y + 1.42, -21.5]], look: low('odette', 0.12), fov: [36, 32], hand: 0.4 }, // the laugh from the balcony, and nobody is afraid of it
    { t: END + 12.25, pos: [[-2.75, Y + 1.12, -20.1], [-2.6, Y + 1.08, -20.45]], look: [[-1.85, Y + 0.98, -22.3], [-1.9, Y + 0.9, -22.3]], fov: [42, 36], hand: 0.4 }, // you can stop counting now
    { t: END + 18.1, pos: [[-1.2, Y + 1.35, -19.9], [-1.35, Y + 1.3, -20.15]], look: [[-2.1, Y + 0.88, -22.7], [-2.1, Y + 0.82, -22.7]], fov: [46, 40], hand: 0.4 }); // the three of them
  // ---- before it begins: the snow has come down, and it is quiet
  const wait = l => l.map(([t, ...q]) => [t + STORM, ...q]); // the thunder goes first
  const shift = l => l.map(([t, ...q]) => [t + LEAD, ...q]); for (const a of Object.values(cast)) { const [, x, z, yaw] = a.path[0]; a.path = [[0, x, z, yaw], ...shift(a.path)]; a.acts = shift(a.acts); if (a.from) a.from += LEAD; if (a.to) a.to += LEAD; } for (const s of shots) s.t += LEAD;
  for (const [id, a] of Object.entries(cast)) if (id[0] === 'p' && id !== 'pip' || id === 'wren' || id === 'gerald') a.acts.unshift([0, { look: 'high', face: 'neutral' }], [1.6, { look: 'high', face: 'scared', anim: 'scared' }], [3.5, { look: 'high', face: 'neutral' }], [4.4, { look: 'mates', face: 'smile' }], [STORM + 2.1, { look: 'onemore', face: 'scared' }], [LEAD - 0.5, { look: 'mates', face: 'scared' }]); // what was that?
  { const [x, z] = [HUG[0] - 0.1, HUG[1] + 1.15], R = LEAD + IN + 1; // she ducks behind her mother, and has forgotten all about it by the time she is nine
    cast.pip.path = [[0, x, z, 180], ...wait([[2.5, x, z, 180], [3.1, x, z, 222], [5.05, x, z, 222], [5.6, x, z, 80], [5.9, x - 0.42, z - 0.12], [6.5, x - 1.3, z - 1.2], [7.05, x - 0.35, z - 2.45], [7.35, x - 0.2, z - 2.35, 215]]), [R, x - 0.2, z - 2.35, 215], [R, x, z, 180], ...cast.pip.path.filter(p => p[0] > R)];
    cast.pip.acts = [[0, { look: 'high', face: 'neutral', lit: 0.85 }], [2.6, { look: 'high', face: 'smile', lit: 0.85 }], ...wait([[2.5, { look: 'onemore', face: 'talk', lit: 0.85 }], [4.7, { look: 'onemore', face: 'smile', lit: 0.85 }], [7.45, { look: 'onemore', face: 'smile' }]]), [LEAD + 0.6, { look: 'sun', face: 'neutral' }], ...cast.pip.acts.filter(a => a[0] > LEAD + 0.1)];
    cast.odette.acts.unshift([0, { look: 'high', face: 'neutral' }], [3.6, { look: 'pip', face: 'smile' }], ...wait([[2.2, { look: 'onemore', face: 'neutral' }], [6.05, { look: 'pip', face: 'smile' }]]), [LEAD - 0.6, { look: 'wren', face: 'neutral' }]);
    cast.onemore.path = [[0, ...WALL, 270], ...wait([[6.8, ...WALL, 270], [8.2, ...WALL, 90]]), [LEAD, ...WALL, 90], ...cast.onemore.path.slice(2)]; cast.onemore.acts.unshift([0, { anim: 'count', face: 'neutral', strings: 1 }], ...wait([[6.6, { anim: 'ready', face: 'neutral', strings: 1 }], [7.9, { anim: 'ready', look: 'pip', face: 'smile', strings: 1 }]])); }
  shots.unshift(
    { t: 0, pos: [[-4.9, Y + 1.0, -19.2], [-4.5, Y + 1.1, -20.0]], look: [[-1.4, Y + 2.3, -26], [-1.5, Y + 1.9, -26]], fov: [64, 58], hand: 0.3, ease: 'io' }, // small under the great face. The snow comes down, and then a sound that has been on its way since the first room
    { t: 3.45, pos: [[-3.6, Y + 1.5, -20.9], [-3.35, Y + 1.48, -21.15]], look: [[-2.4, Y + 1.32, -24.2], [-2.45, Y + 1.32, -24.2]], fov: [46, 42], hand: 0.3, ease: 'io' }, // only thunder. They look at each other
    { t: STORM + 1.55, pos: [[6.9, Y + 1.35, -23.1], [7.7, Y + 1.35, -23.5]], look: [[WALL[0], Y + 1.25, WALL[1]], [WALL[0], Y + 1.3, WALL[1]]], fov: [42, 34], hand: 0.3, ease: 'line' }, // one hundred
    { t: STORM + 4.2, pos: [[-1.35, Y + 1.1, -21.6], [-1.0, Y + 1.14, -21.35]], look: [[-2.74, Y + 1.02, -23.0], [-2.85, Y + 1.06, -23.3]], fov: [34, 48], hand: 0.5 }, // she gasps, and grins, and is gone
    { t: STORM + 6.55, pos: [[7.7, Y + 1.4, -23.9], [8.0, Y + 1.4, -24.0]], look: low('onemore', 0.06), fov: [40, 32], hand: 0.3 }); // ready or not
  return {
    cast, shots, room: 'tower',
    state(T, V) { V.puz = { ...V.puz, dev_years: Math.max(0, Math.min(1, (T - LEAD) / RUSH)), dev_at: T }; for (const k of ['kitchen', 'nursery', 'maze', 'foyer', 'ballroom', 'yard']) V.lights[k] = 'dawn'; V.doors.d_front = { ...V.doors.d_front, open: 1 }; },
    tick(now) {
      const T = now - LEAD, m = (id, x, y, z) => { const q = c.marks[id] ||= [0, 0, 0]; q[0] = x; q[1] = y; q[2] = z; }; m('sun', 0, Y + 5, -32); m('high', 1.5, Y + 4, -27); m('mates', HUG[0], Y + 1.3, HUG[1] + 0.6); m('wall', -9, Y - 0.5, -20); m('lens', -1.8, Y + 1.35, -20.6); m('out', 0, 1.5, 20);
      const h = c.head('pip'); m('hands', h[0] - 0.05, h[1] - 0.6, h[2] + 0.5); carry(c); const r = c.root('pip'); if (r) r.scale.setScalar(mix(1, 1.13, smooth(NINE - 0.1, NINE + 1.4, T)));
      if (T < 0) { c.light(WALL[0] - 1.6, Y + 1.9, WALL[1] + 1.0, 0x9db8ff, 2.2, 5); }
      if (T < IN || T >= OUT) c.light(HUG[0] + 0.8, Y + 2.7, HUG[1] + 2.4, 0xffd9a8, T > OUT ? 1.0 : 1.9, 6);
    },
    fade: T => smooth(dur - 0.5, dur - 0.05, T), fear: () => 0, grade: () => '',
  };
}
