// Morning. A father and his daughter on the floor of the tower, in ordinary sunlight. She asks for the night to be over, and he puts it down.
import * as THREE from 'three';
import { cueAt, SCENES } from '../../../shared/scenes.js';
import { clamp, mix, smooth } from '../kit.js';
import { carry, Y } from './years.js';

export default function morning(c) {
  const at = id => cueAt('morning', id), END = SCENES.morning.dur, ASK = at('a7_keeper_long'), LONG = at('a7_pip_long'), SORRY = at('a7_keeper_sorry'), PUT = at('a7_pip_minute'), FALL = at('string_fall'), PETS = at('a7_pip_pets'), WREN = at('a7_pip_wren'), GOOD = at('a7_keeper_goodnight'), LAST = at('a7_odette_morning');
  const DOWN = PETS - 0.35, WALK = GOOD - 3.0, GONE = LAST + 1.5, n = c.party.length, LIT = 0.5, OD = c.state.flags?.gerald_found ? -2.4 : -3.2, ger = !!c.state.flags?.gerald_found, cast = {};
  const PA = [-1.72, -22.25], PIP = [-2.5, -22.1], SPOT = [[-5.0, -23.0], [-5.65, -23.3], [-4.45, -22.95], [-6.25, -22.9]], WR = [-3.85, -22.45], GER = [-3.2, -23.3], LIGHT = [0.2, -28.2], TOY = [-2.95, -22.42], face = (x, z, X, Z) => Math.atan2(-(X - x), -(Z - z)) * 180 / Math.PI;
  c.party.forEach((p, i) => { const [x, z] = SPOT[i], a = face(x, z, ...PIP), b = face(x, z, ...LIGHT); cast['p' + i] = { kind: p.char, variant: p.variant, wear: p.wear, y: Y, path: [[0, x, z, a], [WALK + 1.2 + i * 0.3, x, z, a], [WALK + 2.4 + i * 0.3, x, z, b < a - 180 ? b + 360 : b]],
    acts: [[0, { look: 'pip', face: 'neutral' }], [LONG + 1, { look: 'pip', face: 'sad' }], [PETS + 3.8 + i * 0.2, { look: i % 2 ? 'willow' : 'roadie', face: 'neutral' }], [WREN, { look: 'pip', face: 'sad' }], [GONE + 2.2, { look: 'sun', face: 'neutral' }]] }; });
  { const a = face(...WR, ...PIP), b = face(...WR, ...LIGHT); cast.wren = { y: Y, path: [[0, ...WR, a], [WALK + 1.0, ...WR, a], [WALK + 2.2, ...WR, b < a - 180 ? b + 360 : b]], acts: [[0, { look: 'pip', face: 'neutral', anim: 'cold' }], [LONG + 2, { look: 'pip', face: 'sad', anim: 'cold' }], [DOWN, { look: 'pip', face: 'sad' }], [WREN + 5.2, { look: 'pip', face: 'smile' }], [WALK + 1, { look: 'pip', face: 'sad' }], [GONE + 2.2, { look: 'sun', face: 'neutral' }]] }; }
  if (ger) cast.gerald = { y: Y, path: [[0, ...GER, face(...GER, ...PIP)], [WALK + 1.5, ...GER, face(...GER, ...PIP)], [WALK + 2.7, ...GER, face(...GER, ...LIGHT)]], acts: [[0, { look: 'pip', face: 'neutral' }], [LONG, { look: 'pip', face: 'sad' }]] };
  // he is down on one knee, so that their faces are level
  cast.pa = { kind: 'alistair', voice: 'keeper', y: Y, path: [[0, ...PA, 128], [WREN - 0.4, ...PA, 128], [WREN - 0.4, -1.35, -23.0, 120], [WALK, -1.35, -23.0, 120], [WALK + 0.8, -1.2, -23.7, 15], [GONE + 1.2, LIGHT[0] + 0.55, LIGHT[1]]], acts: [[0, { look: 'pip', face: 'neutral', anim: 'kneel' }], [LONG + 3.4, { look: 'pip', face: 'sad', anim: 'kneel' }], [SORRY, { look: 'pa_hand', face: 'sad', anim: 'kneel' }], [SORRY + 3.0, { look: 'pip', face: 'sad', anim: 'kneel' }], [FALL + 0.2, { look: 'pip', face: 'neutral', anim: 'kneel' }], [WREN - 0.4, { look: 'pip', face: 'neutral' }]] };
  cast.pip = { y: Y, path: [[0, ...PIP, 236], [DOWN, ...PIP, 236], [DOWN, -2.7, -21.75, 78], [WREN - 0.4, -2.7, -21.75, 78], [WREN - 0.4, -2.95, -21.95, 98], [WALK - 0.1, -2.95, -21.95, 98], [WALK + 2.0, -1.1, -24.3], [GONE + 1.2, LIGHT[0], LIGHT[1]]],
    acts: [[0, { look: 'pa', face: 'neutral', lit: LIT }], [LONG + 0.2, { look: 'sun_low', face: 'neutral', lit: LIT }], [LONG + 3.4, { look: 'pa', face: 'neutral', lit: LIT }], [DOWN, { look: 'willow', face: 'neutral', lit: LIT }], [PETS + 2.3, { look: 'roadie', face: 'neutral', lit: LIT }], [PETS + 3.8, { look: 'benny', face: 'smile', lit: LIT }], [PETS + 5.6, { look: 'willow', face: 'neutral', lit: LIT }], [WREN - 0.6, { look: 'wren', face: 'neutral', lit: LIT }], [WREN + 4.6, { look: 'wren', face: 'talk', lit: LIT }], [WALK, { face: 'neutral', lit: LIT }], [GOOD, { look: 'pa', lit: LIT }], [LAST - 1, { lit: LIT }]] };
  cast.odette = { y: Y, path: [[0, OD, -23.5, 180], [WALK + 0.2, OD, -23.5, 180], [WALK + 1.6, -2.1, -24.6], [GONE + 1.2, LIGHT[0] - 1.15, LIGHT[1]]], acts: [[0, { look: 'pip', face: 'neutral' }], [LONG + 3, { look: 'pa', face: 'neutral' }], [FALL, { look: 'pip', face: 'smile' }], [WALK + 0.2, { look: 'pip', face: 'neutral' }]] };
  // One More has run down against her shoulder. When it is time she takes it by the hand, and it comes along
  cast.onemore = { y: Y, path: [[0, ...TOY, 215], [WALK - 0.9, ...TOY, 215], [WALK + 0.3, ...TOY, 200], [WALK + 2.2, -1.62, -24.35], [GONE + 1.2, LIGHT[0] - 0.52, LIGHT[1]]], acts: [[0, { anim: 'slack', face: 'asleep' }], [WALK - 1.3, { anim: 'ready', look: 'pip', face: 'smile' }], [WALK + 0.4, { look: 'pip', face: 'smile' }]] };
  // Go and pick somebody. They think about it. The dog goes first
  const DP = SPOT[0], CP = SPOT[Math.min(1, n - 1)], GO = PETS + 8.1;
  cast.roadie = { kind: 'roadie', y: Y, path: [[0, WR[0], WR[1], 240], [DOWN, WR[0], WR[1], 240], [DOWN, -3.4, -21.3, 265], [GO, -3.4, -21.3, 265], [GO + 1.6, DP[0] + 0.4, DP[1] + 0.3], [GO + 1.9, DP[0] + 0.4, DP[1] + 0.3, 250]], acts: [[0, { mode: 'carried', look: 'pip' }], [DOWN, { mode: 'sit', look: 'pip' }], [GO - 0.2, { mode: 'idle' }], [GO + 1.8, { mode: 'sit', look: 'pip' }]] };
  cast.willow = { kind: 'willow', y: Y, path: [[0, WR[0], WR[1], 240], [DOWN, WR[0], WR[1], 240], [DOWN, -3.42, -21.75, 270], [GO + 1.4, -3.42, -21.75, 270], [GO + 3.4, CP[0] + (n > 1 ? 0.4 : -0.45), CP[1] - 0.15], [GO + 3.8, CP[0] + (n > 1 ? 0.4 : -0.45), CP[1] - 0.15, 250]], acts: [[0, { mode: 'sit' }], [DOWN, { mode: 'sit', look: 'pip' }], [GO + 1.3, { mode: 'idle' }], [GO + 3.6, { mode: 'sit', look: 'pip' }]] };

  { const [x, z] = SPOT[Math.min(2, n - 1)], X = x - 0.35, Z = z + 0.35; cast.benny = { kind: 'benny', y: Y, path: [[0, WR[0] + 0.1, WR[1] + 0.45, 200], [DOWN, WR[0] + 0.1, WR[1] + 0.45, 200], [DOWN, -4.0, -21.55, 262], [GO + 1.3, -4.0, -21.55, 262], [GO + 3.3, X, Z], [GO + 3.7, X, Z, 250]], acts: [[0, { mode: 'sit', look: 'pip' }], [GO + 1.1, { mode: 'idle' }], [GO + 3.5, { mode: 'sit', look: 'pip' }]] }; } // he is the last to understand

  // the threads of the promise, on both of them, until she says it
  const mat = c.keep(new THREE.MeshBasicMaterial({ color: 0xffe2ae, transparent: true, opacity: 0.5, depthWrite: false })), geo = c.keep(new THREE.CylinderGeometry(0.0035, 0.0035, 9, 4)), threads = [[PIP, -0.16, 1.0], [PIP, 0.02, 1.12], [PIP, 0.17, 1.0], [PA, -0.24, 0.95], [PA, 0.03, 1.2], [PA, 0.25, 0.95]].map(([p, x, y]) => { const m = new THREE.Mesh(geo, mat); m.position.set(p[0] + x, Y + y - 0.05 + 4.5, p[1]); m.userData.y = m.position.y; c.group.add(m); return m; });
  const low = (id, d) => () => { const h = c.head(id); return [h[0], h[1] - d, h[2]]; };
  const shots = [
    { t: 0, pos: [[-2.75, Y + 1.15, -16.8], [-2.7, Y + 1.1, -18.2]], look: [[-2.7, Y + 0.9, -24], [-2.6, Y + 0.85, -24]], fov: [58, 54], hand: 0.3, ease: 'io' }, // nobody says anything for a moment
    { t: ASK - 0.35, pos: [[-3.0, Y + 1.3, -20.75], [-2.95, Y + 1.3, -20.85]], look: low('pa', 0.12), fov: [38, 36], hand: 0.5 },
    { t: LONG - 0.3, pos: [[-1.35, Y + 1.12, -20.75], [-1.5, Y + 1.12, -20.85]], look: low('pip', 0.1), fov: [38, 32], hand: 0.5 },
    { t: SORRY - 0.5, pos: [[-2.75, Y + 1.25, -20.7], [-2.65, Y + 1.25, -20.9]], look: low('pa', 0.12), fov: [36, 31], hand: 0.5 },
    { t: PUT - 0.35, pos: [[-2.15, Y + 1.0, -19.75], [-2.15, Y + 1.1, -19.4]], look: [[-2.13, Y + 0.85, -22.2], [-2.13, Y + 1.0, -22.2]], fov: [42, 46], hand: 0.4 }, // both of them, and the threads
    { t: DOWN, pos: [[-4.75, Y + 0.72, -20.0], [-4.6, Y + 0.72, -20.15]], look: [[-3.05, Y + 0.47, -21.8], [-3.05, Y + 0.5, -21.8]], fov: [46, 41], hand: 0.5 }, // she says all three names
    { t: GO - 0.5, pos: [[-2.75, Y + 0.5, -19.3], [-3.0, Y + 0.55, -19.4]], look: [[-3.35, Y + 0.6, -22.2], [-3.6, Y + 0.66, -22.2]], fov: [48, 50], hand: 0.6 }, // down where the animals are
    { t: WREN - 0.4, pos: [[-4.45, Y + 1.3, -21.2], [-4.3, Y + 1.27, -21.3]], look: low('pip', 0.12), fov: [40, 34], hand: 0.5 },
    { t: WALK + 0.1, pos: [[-2.9, Y + 1.1, -18.9], [-2.2, Y + 1.15, -20.0]], look: [[-1.2, Y + 1.35, -28], [-0.4, Y + 1.5, -28]], fov: [58, 52], hand: 0.3, ease: 'io' }, // hand in hand
    { t: GONE + 1.4, pos: [[-3.7, Y + 1.35, -27.0], [-3.9, Y + 1.35, -26.7]], look: [[-4.75, Y + 0.95, -22.9], [-4.75, Y + 0.95, -22.9]], fov: [50, 46], hand: 0.4 }, // and the ones who stay
  ];
  return {
    cast: Object.fromEntries(Object.entries(cast).map(([k, a]) => [k, ['pa', 'pip', 'odette', 'onemore'].includes(k) ? { ...a, to: GONE + 1.4 } : a])), shots, room: 'tower',
    lips: id => id.startsWith('a7_keeper') ? 'pa' : null,
    state(T, V) { V.puz = { ...V.puz, dev_years: 1 }; V.lights.tower = 'dawn'; },
    tick(T) {
      const m = (id, x, y, z) => { const q = c.marks[id] ||= [0, 0, 0]; q[0] = x; q[1] = y; q[2] = z; }; m('sun', 0, Y + 4, -32); m('sun_low', -1.2, Y + 1.3, -19.5); m('pa_hand', PA[0] - 0.45, Y + 0.55, PA[1] + 0.4);
      if (T < DOWN) carry(c); const r = c.root('pip'); if (r) r.scale.setScalar(1.13);
      const f = T - FALL; threads.forEach((q, i) => { const t = Math.max(0, f - i * 0.09); q.position.y = q.userData.y - 1.6 * t * t - (t > 0 ? 0.1 * t : 0); q.rotation.z = Math.sin(i * 2) * 0.05 * t; q.visible = T < DOWN && t < 2.6; }); mat.opacity = 0.5 * (1 - smooth(1.2, 2.3, f));
      if (T < WALK) c.light(-2.6, Y + 2.3, -19.6, 0xffdcae, 1.05, 5.5); c.light(LIGHT[0], Y + 2, LIGHT[1] - 0.4, 0xffd9a0, mix(2.5, 9, smooth(WALK + 2, GONE, T)) * (1 - smooth(GONE + 1.4, GONE + 3, T) * 0.6), 9);
    },
    fade: T => Math.max(1 - smooth(0, 0.9, T), smooth(END - 1.4, END - 0.1, T)), fear: () => 0,
    grade: T => { const k = smooth(GOOD + 1, GONE + 1.2, T) * (T < GONE + 1.4 ? 1 : 1 - smooth(GONE + 1.4, GONE + 3.4, T)); return k > 0.01 ? `brightness(${(1 + clamp(k) * 0.55).toFixed(3)})` : ''; }, // one slow swell of light, and down again
  };
}
