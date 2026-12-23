// The Years: they hold on to each other while a hundred years go by outside, and all through the house whoever was waiting stops waiting.
import { cueAt, SCENES } from '../../../shared/scenes.js';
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

export default function years(c) {
  const dur = SCENES.years.dur, NINE = cueAt('years', 'yr_pip_nine_1'), LAND = dur * 0.84, IN = 12.1, STEP = 2.03, OUT = NINE - 0.15, ger = !!c.state.flags?.gerald_found, home = ger ? 16.2 : 12.1, first = Math.max(0, Math.ceil((home - IN) / STEP)); // with Gerald there, the camera stays with him for his line
  const cast = family(c, {
    player: i => [[0, { look: i % 2 ? 'wren' : 'mates', face: 'scared', anim: 'scared' }], [5.3 + i * 0.2, { look: 'sun', face: 'scared' }], [9.5 + i * 0.3, { look: i % 2 ? 'sun' : 'wren', face: 'scared', anim: 'cold' }], [home + 0.2, { look: 'mates', face: 'scared', anim: 'cold' }], [LAND - 0.4, { look: 'pip', face: 'smile' }]],
    wren: [[0, { look: 'mates', face: 'scared', anim: 'cold' }], [5.2, { look: 'sun', face: 'scared', anim: 'cold' }], [11, { look: 'sun', face: 'smile', anim: 'cold' }], [IN + 0.3, { look: 'wall', face: 'scared', anim: 'cold' }], [LAND - 0.4, { look: 'pip', face: 'smile', anim: 'cold' }]],
    gerald: [[0, { look: 'wren', face: 'scared', anim: 'scared' }], [8, { look: 'sun', face: 'scared', anim: 'scared' }], [12.2, { look: 'wren', face: 'scared', anim: 'hold' }], [LAND, { look: 'pip', face: 'neutral' }]],
  });
  cast.odette = { y: Y, path: [[0, HUG[0] + 0.15, HUG[1] - 0.75, 180]], acts: [[0, { look: 'wren', face: 'neutral', anim: 'hold' }], [NINE, { look: 'pip', face: 'smile' }]] };
  cast.pip = { y: Y, path: [[0, HUG[0] - 0.1, HUG[1] + 1.15, 180], [NINE - 0.1, HUG[0] - 0.1, HUG[1] + 1.15, 180], [NINE + 0.9, HUG[0] + 0.5, HUG[1] + 1.75, 200], [24.1, HUG[0] + 0.5, HUG[1] + 1.75, 200], [24.7, HUG[0] + 0.5, HUG[1] + 1.75, 20]], acts: [[0, { look: 'sun', face: 'neutral' }], [NINE - 0.1, { look: 'hands', face: 'scared', lit: 0.85 }], [NINE + 1.1, { look: 'lens', face: 'smile', lit: 0.85 }], [24.1, { look: 'odette', face: 'neutral' }]] };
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
  return {
    cast, shots, room: 'tower',
    state(T, V) { V.puz = { ...V.puz, dev_years: Math.min(1, T / dur) }; for (const k of ['kitchen', 'nursery', 'maze', 'foyer', 'ballroom', 'yard']) V.lights[k] = 'dawn'; V.doors.d_front = { ...V.doors.d_front, open: 1 }; },
    tick(T) {
      const m = (id, x, y, z) => { const q = c.marks[id] ||= [0, 0, 0]; q[0] = x; q[1] = y; q[2] = z; }; m('sun', 0, Y + 5, -32); m('mates', HUG[0], Y + 1.3, HUG[1] + 0.6); m('wall', -9, Y - 0.5, -20); m('lens', -1.8, Y + 1.35, -20.6); m('out', 0, 1.5, 20);
      const h = c.head('pip'); m('hands', h[0] - 0.05, h[1] - 0.6, h[2] + 0.5); carry(c); const r = c.root('pip'); if (r) r.scale.setScalar(mix(1, 1.13, smooth(NINE - 0.1, NINE + 1.4, T)));
      if (T < IN || T >= OUT) c.light(HUG[0] + 0.8, Y + 2.7, HUG[1] + 2.4, 0xffd9a8, T > OUT ? 1.0 : 1.9, 6);
    },
    fade: T => smooth(dur - 0.5, dur - 0.05, T), fear: () => 0, grade: () => '',
  };
}
