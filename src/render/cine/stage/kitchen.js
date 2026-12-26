// Back into the cook's kitchen, on tiptoe. Somebody treads on a pan. It goes round, and round, and stops, and nothing happens. And then somebody's stomach.
import { KITCHEN_AT, MEET_AT } from '../../../shared/scenes.js';
import { PAN, panAt, parts } from '../../../shared/panspin.js';
import { Builder, loft, bodyMaterial, cached } from '../../characters/core.js';
import { mix, smooth } from '../kit.js';

const LAST = KITCHEN_AT[3], REST = [LAST[0] + 0.32, LAST[1] - 0.42], CALM = { torch: 1, beam: 0 };
const TIN = { color: '#b8683a', tile: 'brushed', metal: 0.75, rough: 0.42 };
const panGeo = () => cached('cine:pan', () => { const r = PAN.r, b = new Builder([['pan', null, 0, 0, 0]]);
  b.add(loft([{ y: 0, rx: 0.002 }, { y: 0, rx: r * 0.9 }, { y: 0.012, rx: r }, { y: 0.055, rx: r * 1.12 }, { y: 0.062, rx: r * 1.17 }, { y: 0.06, rx: r * 1.1 }, { y: 0.014, rx: r * 0.93 }, { y: 0.008, rx: 0.002 }], { seg: 28 }), TIN); return b.build(); });

export function cookAgain(c) {
  const { THREE } = c;
  const at = c.at, END = c.dur, S = c.party.slice(0, 4), n = S.length, cast = {}, { hungry, clumsy } = parts(S.map(p => p.char)), [cx, cz] = MEET_AT.suet, tall = c.render.camera.aspect < 1.2;
  const mark = (id, p) => { const h = c.marks[id] ||= [0, 0, 0]; h[0] = p[0]; h[1] = p[1]; h[2] = p[2]; };
  const row = S.map((_, i) => i).filter(i => i !== clumsy).concat(clumsy); // in single file, and whoever finds the pan comes last
  row.forEach((i, k) => {
    const p = S[i], end = i === clumsy, [x, z] = end ? LAST : k === 2 ? [-16.0, -10.35] : k || n < 4 ? KITCHEN_AT[k] : [KITCHEN_AT[0][0], KITCHEN_AT[0][1] - 0.22], v = 1.25, z0 = -8.5 + (end ? 0.9 : 0), yaw = Math.atan2(x - REST[0], z - REST[1]) * 180 / Math.PI;
    const there = end ? at.tread : k === 2 ? at.tread - 0.1 : at.tread - 0.5 - (n - 2 - k) * 0.55, wide = x < -15.4, round = wide ? 3.1 : Math.hypot(x + 14, z + 9), d = round + Math.abs(-9 - z0), t0 = there - d / v;
    const path = [ // wide: round the end of the open door, not through it
      [Math.min(0, t0), -14, z0 + 1.2], [Math.min(0.01, t0 + 0.01), -14, z0 + 1.2], [there - round / v, -14, -9], ...(wide ? [[there - (round - 1.25) / v, -14.45, -10.15], [there - 0.8 / v, -15.3, -10.12]] : []), [there, x, z], [there + 0.6, x, z, end ? 0 : x < -14 ? -12 : 12]];
    const other = 'at' + (i === hungry ? clumsy : hungry), late = i * 0.12;
    cast['p' + i] = { kind: p.char, variant: p.variant, wear: p.wear, path, acts: [
      [-9, { ...CALM, anim: 'sneak', scared: 1, face: 'scared', look: 'cook' }], [there + 0.1, { ...CALM, anim: 'scared', face: 'scared', look: end ? 'pan' : 'cook' }],
      [at.tread + 0.25 + late, { ...CALM, anim: 'scared', face: 'scared', look: 'pan' }], [at.still + 0.35 + late, { ...CALM, anim: 'scared', face: 'brave', look: i % 2 ? 'cook' : 'pan' }],
      ...(i === hungry ? [[at.growl + 0.55, { ...CALM, anim: 'scared', face: 'scared', look: 'belly' }], [at.growl + 1.7, { ...CALM, anim: 'scared', face: 'scared', look: 'cook' }]] : [[at.growl + 0.45 + late, { ...CALM, anim: 'scared', face: 'scared', look: other }]]),
    ] };
  });
  cast.cook = { kind: 'suet', path: [[0, cx, cz, 10], [at.round, cx, cz, 10], [at.round + 1.1, cx, cz, 172]], acts: [[0, { mode: 'idle', lit: 0.6 }], [at.growl + 0.5, { mode: 'listen', lit: 0.75 }], [at.round + 0.4, { mode: 'listen', tell: 0.6, look: 'door', lit: 0.85 }]] };
  const pan = new THREE.Group(), tilt = new THREE.Mesh(panGeo(), c.keep(bodyMaterial({ side: THREE.DoubleSide }))); tilt.frustumCulled = false; pan.add(tilt); c.group.add(pan); const axis = new THREE.Vector3(), bottom = PAN.r * 0.9;
  const see = (u, T) => { const k = smooth(at.cook - 0.1, at.say + 1.5, T); return [mix(-13.7, -13.85, k), mix(1.6, 1.85, k), mix(-11.3, -13.3, k)]; };
  const [, hx, hz] = cast['p' + hungry].path.at(-1), side = hx < -14 ? 1 : -1, xs = S.map((_, i) => cast['p' + i].path.at(-1)[1]).concat(REST[0]), MID = (Math.min(...xs) + Math.max(...xs)) / 2; // the picture holds everybody, and the pan
  const shots = [
    { t: 0, pos: [[-14.2, 0.62, -12.75], [-14.1, 0.45, -12.1]], look: [[-14.0, 1.1, -8.6], [-13.9, 0.62, -9.2]], fov: [52, 44], hand: 0.5, key: () => [[-13.0, 2.3, -11.6], [-14, 0.9, -8.9]] },
    { t: at.near, pos: [[REST[0] + 0.55, 0.3, REST[1] + 1.05], [REST[0] + 0.45, 0.26, REST[1] + 0.85]], look: tall ? [[-14.4, 0.6, -12.5], [-14.4, 0.55, -12.5]] : [[-13.95, 0.42, -12.5], [-13.95, 0.36, -12.5]], fov: [50, 46], hand: 0.2, key: () => [[REST[0] + 0.9, 1.5, REST[1] + 1.0], [REST[0], 0.05, REST[1]]] },
    { t: at.faces, pos: tall && n > 1 ? [[MID, 1.95, -14.3], [MID, 1.92, -14.15]] : [[MID, 0.95, -12.7], [MID, 1.1, -12.45]], look: [[MID, 0.85, -9.8], [MID, 0.95, -9.8]], fov: n < 2 ? [48, 45] : tall ? [56, 55] : [60, 56], hand: 0.3, key: () => [[-13.0, 2.3, -12.2], [-14.2, 1.1, -9.8]] },
    { t: at.whose, pos: () => [hx - side * 0.8, 1.25, hz - 1.95], look: () => [hx + side * 0.12, 1.2, hz], fov: u => mix(44, 40, u), hand: 0.3, key: () => [[hx + side * 0.8, 2.1, hz - 1.8], [hx, 1.1, hz]] },
    { t: at.cook, pos: see, look: (u, T) => [-14, mix(1.5, 1.85, smooth(at.round, at.say + 1, T)), cz], fov: (u, T) => mix(46, 37, smooth(at.round, at.say + 1.6, T)), hand: 0.6, key: () => [[-12.6, 2.6, -13.2], [-14, 1.5, cz]] },
  ];
  return {
    cast, shots, room: 'kitchen',
    state(T, V) { V.doors.d_kitchen = { ...V.doors.d_kitchen, at: 1, open: 1 }; V.lights.dining = 'off'; V.lights.kitchen = T < at.lamps ? 'dim' : 'fail1'; /* the fight begins with every lamp burning (sim/foes/suet.js) */ },
    tick(T) {
      const { lean, dir } = panAt(T - at.tread); axis.set(Math.cos(dir), 0, -Math.sin(dir)); tilt.quaternion.setFromAxisAngle(axis, lean); tilt.position.y = bottom * Math.sin(lean); pan.position.set(REST[0], 0.004, REST[1]);
      mark('pan', [REST[0], 0.05, REST[1]]); mark('cook', [cx, 2, cz]); mark('door', [-14.2, 1.1, -9.6]); S.forEach((p, i) => mark('at' + i, c.head('p' + i))); const h = c.head('p' + hungry); mark('belly', [h[0], 0.7, h[2] - 0.35]);
      c.light(-13.4, 1.0, -14.6, 0xff7a30, 2.4 * (0.85 + 0.15 * Math.sin(T * 7) * Math.sin(T * 4.3)), 9);
    },
    fade: T => T < 0.3 ? 1 - T / 0.3 : T > END - 0.35 ? smooth(END - 0.35, END - 0.05, T) : 0, fear: T => 0.35 + 0.35 * smooth(at.growl, at.say, T),
  };
}
