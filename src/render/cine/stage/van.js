// The epilogue, at the van. Two tellings: 'home', when Gerald is walking out with them, and 'van', when nobody ever found him.
// They promised to keep the lights on. The pets have picked somebody. And then either a sister who has waited since 1986, or one window.
import * as THREE from 'three';
import { cueAt, SCENES, VAN_SPOT as SPOT } from '../../../shared/scenes.js';
import { smooth } from '../kit.js';
import { walkie } from './shapes.js';

const face = (x, z, X, Z) => Math.atan2(-(X - x), -(Z - z)) * 180 / Math.PI, NOSE = [1.9, 41.4];
const WREN = [-1.25, 39.85], GER = [-1.2, 42.3], DONNA = [-0.75, 45.1];

export default function van(c) {
  const k = c.k, home = k === 'home', at = id => cueAt(k, id), END = SCENES[k].dur, LIT = at('ep_lights_1'), CAT = at('ep_van_pets_1'), DOG = CAT + 2.45, LOAF = CAT + 5.5, EARS = CAT + 8.65, US = at('ep_van_pets_2'), RAD = at('ep_walkie'), cast = {}, shut = c.out.length > 0;
  const ATTIC = home ? 1e9 : at('ep_window'), OUT = home ? 1e9 : at('lights_pop'), D = [0, 1, 2, 3, 4, 5, 6].map(i => home && i ? at('ep_donna_' + i) : 1e9), HUG = D[5] + 3.0;
  // ---- the ones who went in, walking out
  const walk = (id, lane, [x, z], i, more = [], acts = []) => { const yaw = face(x, z, ...NOSE); return { path: [[0, lane, 32.0], [2.6 + i * 0.12, lane * 0.7, 36.2], [5.6 + i * 0.2, x, z], [6.1 + i * 0.2, x, z, yaw], ...more], acts: [[0, { look: 'van', face: 'neutral' }], ...acts] }; };
  const all = (i, soft = 'smile') => [[LIT - 0.2, { look: shut ? 'o0' : 'lamp', face: soft }], [CAT + 0.7, { look: 'willow', face: 'neutral' }], [DOG + 0.3, { look: 'roadie', face: 'neutral' }], [LOAF + 0.4, { look: 'benny', face: 'smile' }], [US + 1.0 + i * 0.1, { look: 'wren', face: 'smile' }], [RAD - 0.4, { look: 'walkie', face: 'neutral' }], [RAD + 1.6, { look: 'walkie', face: 'smile' }]];
  c.party.forEach((p, i) => { const s = SPOT[i], turn = home ? face(...s, -0.9, 43.8) : face(...s, 0, 16), t = home ? D[1] + 1.3 : ATTIC + 1.6;
    const a = walk('p' + i, [0.75, -0.75, 1.6, -1.6][i], s, i, [[t + i * 0.2, ...s, face(...s, ...NOSE)], [t + 1.1 + i * 0.2, ...s, near(face(...s, ...NOSE), turn)]], [...all(i), [t, { look: home ? 'donna' : 'attic', face: 'neutral' }], ...(home ? [[D[5] + 0.8, { look: 'gerald', face: 'smile' }], [D[6] + 0.6, { look: 'car', face: 'smile' }]] : [[OUT + 0.4, { look: 'attic', face: 'scared' }]])]);
    cast['p' + i] = { kind: p.char, variant: p.variant, wear: p.wear, ...a }; });
  { const y = face(...WREN, ...NOSE), turn = home ? face(...WREN, -0.9, 43.8) : 8, t = home ? D[1] + 1.0 : RAD + 3.2;
    cast.wren = walk('wren', 0, WREN, 0, [[t, ...WREN, y], [t + 1.1, ...WREN, near(y, turn)]], [[LIT - 0.2, { look: shut ? 'o0' : 'lamp', face: 'smile' }], [CAT - 0.6, { look: 'willow', face: 'neutral' }], [DOG, { look: 'roadie', face: 'neutral' }], [LOAF, { look: 'benny', face: 'neutral' }], [US - 0.1, { look: 'p0', face: 'scared' }], [US + 1.6, { look: 'roadie', face: 'smile' }], [RAD - 1.1, { look: 'walkie', face: 'neutral', anim: 'radio' }], [RAD + 1.2, { look: 'walkie', face: 'smile', anim: 'radio' }], [t, { look: home ? 'donna' : 'attic', face: 'neutral' }], ...(home ? [[D[5], { look: 'gerald', face: 'smile' }]] : [[OUT + 0.5, { look: 'attic', face: 'scared' }]])]); }
  // ---- the ones who kept the lights on
  c.out.forEach((o, i) => { const s = [[0.55, 39.75], [1.6, 39.95], [2.6, 39.85], [3.5, 39.9]][i], a = face(...s, 0, 33), b = face(...s, -1.4, 40.4);
    cast['o' + i] = { kind: o, path: [[0, ...s, a], [4.4, ...s, a], [5.8, ...s, near(a, b)]], acts: [[0, { look: 'wren', face: 'smile', anim: i === 0 ? 'wave' : undefined }], [3.0 + i * 0.3, { look: 'wren', face: 'smile' }], [CAT + 0.9, { look: 'willow', face: 'neutral' }], [DOG + 0.5, { look: 'roadie', face: 'neutral' }], [US + 1.0, { look: 'wren', face: 'smile' }], [RAD - 0.3, { look: 'walkie', face: 'neutral' }], [home ? D[1] + 1.4 : ATTIC + 1.8, { look: home ? 'donna' : 'attic', face: 'neutral' }]] }; });
  // ---- and the ones who have picked
  cast.willow = { kind: 'willow', y: 2.84, path: [[0, 3.45, 41.45, 78]], acts: [[0, { mode: 'sit', look: 'wren' }]] };
  cast.roadie = { kind: 'roadie', from: DOG - 0.2, y: 1.36, path: [[0, 1.98, 41.05, 92]], acts: [[0, { mode: 'sit', look: 'wren' }], [DOG, { mode: 'growl', look: 'wren' }], [LOAF, { mode: 'sit', look: 'wren' }]] };
  cast.benny = { kind: 'benny', from: LOAF - 0.2, y: 1.36, path: [[0, 2.0, 41.9, 88]], acts: [[0, { mode: 'loaf' }], [EARS, { mode: 'sit', look: 'wren' }]] }; // bread, until it hears its name. Neither dog is in the picture before Wren gets to them
  if (home) {
    const a = face(...GER, ...NOSE), b = face(...GER, ...DONNA), MEET = [-0.95, 43.55], IN = 0.19, ga = [MEET[0], MEET[1] - IN], da = [MEET[0] + 0.05, MEET[1] + IN];
    cast.gerald = walk('gerald', 2.3, GER, 2, [[D[1] + 0.8, ...GER, a], [D[1] + 1.9, ...GER, near(a, b)], [HUG, ...GER, near(a, b)], [HUG + 1.1, ...ga, near(a, 180)], [D[6] - 0.9, ...ga, near(a, 180)], [D[6] - 0.1, ...ga, near(a, 150)]], [[LIT, { look: 'lamp', face: 'neutral' }], [CAT + 0.8, { look: 'willow', face: 'smile' }], [RAD - 0.4, { look: 'walkie', face: 'neutral' }], [D[1] + 0.6, { look: 'donna', face: 'neutral' }], [D[2] + 2.6, { look: 'donna', face: 'smile' }], [D[3] + 1, { look: 'donna', face: 'neutral' }], [HUG + 0.75, { look: 'donna', face: 'sad', anim: 'hug' }], [D[6] - 1.0, { look: 'car', face: 'smile' }]]);
    cast.donna = { from: D[1] - 2, path: [[0, ...DONNA, 8], [HUG, ...DONNA, 8], [HUG + 1.3, ...da, 0]], acts: [[0, { look: 'gerald', face: 'neutral' }], [D[3] - 0.3, { look: 'gerald', face: 'sad' }], [D[5], { look: 'gerald', face: 'smile' }], [HUG + 0.7, { look: 'gerald', face: 'smile', anim: 'hug' }], [D[6] - 1.0, { look: 'gerald', face: 'smile' }]] };
  }
  const radio = walkie(c); c.group.add(radio);
  const H = (id, d) => () => { const h = c.head(id); return [h[0] + d[0], h[1] + d[1], h[2] + d[2]]; };
  const shots = [
    { t: 0, pos: [[-3.1, 2.5, 44.5], [-3.0, 1.9, 44.2]], look: [[0.1, 5.2, 16], [0, 2.6, 26]], fov: [56, 52], hand: 0.4, ease: 'io' }, // the house, in ordinary daylight, and everybody walking away from it
    ...(shut ? [
      { t: LIT - 0.4, pos: [[1.35, 1.4, 38.0], [1.15, 1.38, 38.25]], look: [[-1.4, 1.12, 40.0], [-1.35, 1.16, 40.0]], fov: [44, 38], hand: 0.5 },
      { t: at('ep_lights_2') - 0.2, pos: [[-1.75, 1.35, 37.5], [-1.55, 1.35, 37.7]], look: [[1.15, 1.15, 40.8], [1.1, 1.15, 40.8]], fov: [40, 37], hand: 0.5 }, // the promise, kept
    ] : [{ t: LIT + 1.4, pos: [[-1.9, 1.25, 37.2], [-1.7, 1.25, 37.4]], look: [[1.5, 1.2, 41.0], [1.6, 1.25, 41.0]], fov: [46, 42], hand: 0.5 }]),
    { t: CAT - 0.1, pos: [[-0.7, 2.0, 40.85], [-0.45, 2.15, 40.9]], look: [[2.9, 2.5, 41.4], [3.2, 2.85, 41.45]], fov: [40, 28], hand: 0.5 },
    { t: DOG - 0.12, pos: [[0.35, 1.45, 40.6], [0.6, 1.48, 40.65]], look: H('roadie', [0, -0.02, 0]), fov: [30, 25], hand: 0.5 },
    { t: LOAF - 0.12, pos: [[0.0, 1.5, 41.3], [-0.25, 1.52, 41.3]], look: [[1.98, 1.62, 41.5], [1.98, 1.62, 41.5]], fov: [34, 38], hand: 0.5 },
    { t: US - 0.15, pos: [[1.25, 1.75, 41.25], [1.2, 1.7, 41.2]], look: [[-1.9, 1.15, 40.3], [-1.9, 1.2, 40.3]], fov: [50, 46], hand: 0.5 }, // what they see: us
    { t: RAD - 0.9, pos: H('wren', [0.62, -0.05, 1.05]), look: H('wren', [-0.05, -0.12, 0]), fov: [40, 33], hand: 0.5 },
    ...(home ? [
      { t: D[1] - 0.9, pos: [[-0.35, 1.45, 41.0], [-0.4, 1.45, 41.3]], look: [[-0.85, 1.35, 45.1], [-0.8, 1.4, 45.1]], fov: [46, 40], hand: 0.5 },
      { t: D[2] - 0.7, pos: [[-0.55, 1.4, 44.0], [-0.6, 1.4, 43.8]], look: H('gerald', [0, -0.08, 0]), fov: [38, 34], hand: 0.5 },
      { t: D[2] + 1.0, pos: H('donna', [0.3, -0.04, -1.5]), look: H('donna', [0, -0.08, 0]), fov: [36, 34], hand: 0.4 },
      { t: D[2] + 2.4, pos: [[-0.6, 1.4, 43.75], [-0.62, 1.4, 43.7]], look: H('gerald', [0, -0.08, 0]), fov: [34, 32], hand: 0.5 },
      { t: D[3] - 0.3, pos: H('donna', [0.25, -0.02, -1.45]), look: H('donna', [0, -0.08, 0]), fov: [36, 29], hand: 0.5 },
      { t: D[4] - 0.4, pos: [[-0.62, 1.38, 43.7], [-0.66, 1.38, 43.55]], look: H('gerald', [0, -0.08, 0]), fov: [33, 29], hand: 0.5 },
      { t: D[5] - 0.1, pos: H('donna', [0.2, -0.02, -1.35]), look: H('donna', [0, -0.07, 0]), fov: [31, 27], hand: 0.5 },
      { t: HUG - 0.1, pos: [[2.0, 1.5, 44.6], [1.5, 1.45, 44.4]], look: [[-0.9, 1.15, 43.6], [-0.92, 1.2, 43.55]], fov: [46, 38], hand: 0.4 },
      { t: D[6] - 0.9, pos: [[1.3, 1.6, 40.6], [1.6, 2.4, 39.4]], look: [[-1.2, 1.1, 44.4], [-1.3, 1.0, 44.6]], fov: [48, 56], hand: 0.4 },
    ] : [
      { t: ATTIC - 0.5, pos: [[-0.95, 1.2, 37.3], [-1.05, 1.22, 37.7]], look: [[-1.5, 1.3, 40.1], [-1.4, 1.32, 40.1]], fov: [48, 40], hand: 0.5 },
      { t: ATTIC + 5.3, pos: [[0.5, 2.4, 33.5], [0.4, 2.6, 32.6]], look: [[0, 11.7, 16], [0, 12.2, 16]], fov: [30, 17], hand: 0.3, ease: 'line' }, // did we do the attic?
    ]),
  ];
  return {
    cast, shots, room: 'yard', handover: 1.0,
    speaker: id => id === 'ep_lights_2' ? c.out[0] : null, lips: id => id === 'ep_lights_2' ? 'o0' : null,
    state(T, V) { V.lights.yard = 'dawn'; V.flags = { ...V.flags, morning: 1, power_on: 1, gate_shut: 0, attic_out: T > OUT ? 1 : 0 }; V.doors.d_front = { ...V.doors.d_front, open: 1, locked: 0 }; },
    tick(T) {
      on('van', NOSE[0], 1.3, NOSE[1]); on('lamp', 1.2, 0.9, 42.1); on('attic', 0, 12.4, 16); on('car', -2.2, 1.0, 45.6);
      const hand = T > RAD - 1.1 && T < Math.min(D[1], ATTIC) - 0.6 ? c.anchor('wren', 'hand') : null; radio.visible = !!hand; if (hand) { hand.updateWorldMatrix(true, false); hand.matrixWorld.decompose(radio.position, radio.quaternion, _s); radio.translateY(-0.02); radio.translateZ(-0.03); on('walkie', radio.position.x, radio.position.y + 0.1, radio.position.z); } else on('walkie', WREN[0] + 0.3, 1.2, WREN[1]);
      c.light(0.9, 0.95, 42.1, 0xffd9a0, 3, 5);
    },
    fade: T => Math.max(1 - smooth(0, 0.8, T), smooth(END - 1.3, END - 0.1, T)), fear: () => 0,
    windows: () => [0, 0, 0, 0, undefined],
  };
  function on(id, x, y, z) { const h = c.marks[id] ||= [0, 0, 0]; h[0] = x; h[1] = y; h[2] = z; }
}
const near = (a, b) => { while (b - a > 180) b -= 360; while (b - a < -180) b += 360; return b; }, _s = new THREE.Vector3();
