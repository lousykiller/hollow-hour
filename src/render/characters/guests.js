// THE GUESTS. Coats nobody came back for. Mr. Latch hung them up in the storm of 1926, and they are still waiting to be asked.
// Empty: no head, no hands, no feet. The sleeves have remembered how to hold a partner. When dance music plays they get up off the floor.
// kind 'coat', look 0..4. Modes: heap, rise, waltz, notice, ask, take, bow, fall, hang (the lullaby is playing: they stop and listen).
// Forward is -Z. They move on every frame. Grown-ups' coats only.
import * as THREE from 'three';
import { clamp, lerp, smooth, seeded, surface, loft, blob, tube, torus, Rig, Builder, Poser, skinned, cached, bodyMaterial } from './core.js';
import { Character } from './base.js';

const PI = Math.PI, TAU = PI * 2;
export const GUESTS = 5;
// how long, how full below, how broad, how round the hem, colours: cloth, trim, lining
const LOOK = [
  { hem: 0.2, full: 0.3, wide: 0.235, cloth: '#1d2230', trim: '#0c0d14', lining: '#4a1d2a', fur: '#3b3330', hat: 'top', tile: 'wool' },        // an evening overcoat, fur at the neck, and a silk hat
  { hem: 0.3, full: 0.37, wide: 0.195, cloth: '#4e1c27', trim: '#2a0f18', lining: '#8a6a52', fur: '#c9bda6', hat: 'cloche', tile: 'wool' },     // a lady's, wine red, cream fur down the front
  { hem: 0.42, full: 0.31, wide: 0.24, cloth: '#5c4d34', trim: '#33291a', lining: '#20180f', hat: 'bowler', tile: 'weave', scarf: '#8d8672' },  // tweed, and the scarf he left in the sleeve
  { hem: 0.24, full: 0.4, wide: 0.2, cloth: '#24413f', trim: '#c2a253', lining: '#111d1d', hat: 'plume', tile: 'wool', cape: 1 },                // a travelling cape for somebody very grand
  { hem: 0.16, full: 0.34, wide: 0.25, cloth: '#6d6a5c', trim: '#3d3a30', lining: '#26241c', hat: 'none', tile: 'weave', belt: 1 },              // a motoring coat with the belt undone
];
const TOP = 1.47, SX = 0.2, EL = 1.13, CU = 0.84;
const DEFS = [['root', null, 0, 0, 0], ['sway', 'root', 0, TOP, 0, 'YXZ'], ['waist', 'sway', 0, 0.98, 0, 'YXZ'], ['hem', 'waist', 0, 0.62, 0, 'YXZ'], ['hat', 'sway', 0, 1.74, 0, 'YXZ'], ['tail', 'sway', 0.08, 1.4, -0.14, 'YXZ'],
  ...[-1, 1].flatMap(k => { const S = k < 0 ? 'L' : 'R'; return [['sh' + S, 'sway', k * SX, 1.4, 0, 'YXZ'], ['el' + S, 'sh' + S, k * (SX + 0.05), EL, 0, 'YXZ']]; })];
const fold = (a, y, n, s) => { const d = smooth(1.15, 0.3, y); return 0.5 + 0.5 * Math.sin(a * n + s + Math.sin(y * 5 + a * 2) * 0.5) * d; };

function coatGeo(i) {
  const L = LOOK[i], b = new Builder(DEFS), R = seeded(70 + i * 13), dust = new THREE.Color('#8b8577'), dark = new THREE.Color('#05060a');
  const skin = (x, y) => y > 0.98 ? ['sway', 'waist', smooth(1.2, 0.98, y)] : ['waist', 'hem', smooth(0.92, 0.5, y)];
  const N = 9, ring = (a, v) => { // v 0 = neck, 1 = hem
    const y = lerp(TOP + 0.02, L.hem, v), sh = smooth(0, 0.075, v), w = lerp(0.085, lerp(L.wide, L.wide * 0.8, smooth(0.1, 0.38, v)), sh) + (L.full - L.wide * 0.8) * smooth(0.36, 1, v) ** 1.15, d = lerp(0.08, lerp(0.15, 0.135, smooth(0.1, 0.38, v)), sh) + (L.full * 0.86 - 0.135) * smooth(0.36, 1, v) ** 1.1;
    const f = 1 + 0.2 * smooth(0.34, 1, v) * (fold(a, y, N, i) - 0.5), open = 0.055 * smooth(0.45, 1, v) * Math.exp(-((Math.atan2(Math.sin(a - PI), Math.cos(a - PI)) / 0.22) ** 2)); // it falls open a little in front, where nobody is
    return [Math.sin(a) * w * f, y + 0.012 * Math.sin(a * 3 + i) * v - 0.05 * Math.abs(Math.sin(a)) ** 3 * sh * (1 - smooth(0.05, 0.2, v)), Math.cos(a) * d * f + open]; };
  const shade = (a, v, c) => { const y = lerp(TOP, L.hem, v); c.multiplyScalar(0.4 + 0.75 * lerp(0.7, fold(a, y, N, i), smooth(0.3, 0.7, v))); c.lerp(dust, 0.3 * smooth(0.13, 0.02, v) + 0.22 * smooth(0.86, 1, v)); };
  const uvPaint = (nu, nv, fn) => { let n = 0; return (x, y, z, c) => { const a = Math.atan2(x, z), v = clamp((TOP + 0.02 - y) / (TOP + 0.02 - L.hem), 0, 1); fn(a, v, c, n++); }; };
  b.add(surface(72, 34, (u, v) => ring(u * TAU, v)), { color: L.cloth, tile: L.tile, rough: 1, skin, paint: uvPaint(72, 34, shade) });
  b.add(surface(48, 12, (u, v) => { const p = ring(u * TAU, lerp(0.72, 0.995, v)); return [p[0] * 0.95, p[1], p[2] * 0.95]; }, { flip: true }), { color: L.lining, tile: 'plain', rough: 1, skin, paint: (x, y, z, c) => c.lerp(dark, smooth(L.hem + 0.06, L.hem + 0.34, y)) });
  b.add(new THREE.CircleGeometry(L.full * 0.55, 24).rotateX(PI / 2), { color: '#030408', rough: 1, p: [0, lerp(TOP, L.hem, 0.72), 0], skin }); // looking up under it: dark
  b.add(surface(24, 5, (u, v) => { const a = u * TAU, r = lerp(0.088, 0, v); return [Math.sin(a) * r, TOP + 0.02 - v * 0.07, Math.cos(a) * r]; }, { flip: true }), { bone: 'sway', color: '#020308', rough: 1 }); // and down the neck: dark
  // the collar, standing up as if there were a neck
  if (L.fur) { const pts = Array.from({ length: 21 }, (_, k) => { const a = lerp(PI + 0.42, 3 * PI - 0.42, k / 20); return [Math.sin(a) * 0.118, TOP + 0.045 - 0.035 * Math.cos(a), Math.cos(a) * 0.105]; }); const down = i === 1 ? 0.62 : 0.34;
    const furry = (x, y, z, c) => c.multiplyScalar(0.62 + 0.5 * R()); b.add(tube(pts, [0.045, 0.062, 0.062, 0.045], { seg: 40, sides: 9 }), { bone: 'sway', color: L.fur, tile: 'fur', rough: 1, paint: furry });
    for (const k of [-1, 1]) b.add(tube([[k * 0.05, TOP + 0.05, -0.1], [k * 0.045, TOP - 0.12, -0.165], [k * 0.032, TOP - down, -0.158]], [0.045, 0.05, 0.036], { seg: 20, sides: 8 }), { color: L.fur, tile: 'fur', rough: 1, paint: furry, skin }); }
  else { b.add(surface(36, 6, (u, v) => { const a = lerp(PI + 0.25, 3 * PI - 0.25, u), h = Math.sin(v * PI * 0.62), r = 0.1 + 0.052 * v; return [Math.sin(a) * r, TOP + 0.005 + 0.095 * h * (0.8 + 0.2 * Math.cos(a)), Math.cos(a) * r * 0.92]; }, { closed: false }), { bone: 'sway', color: L.trim, tile: L.tile, rough: 1 });
    for (const k of [-1, 1]) b.add(surface(6, 14, (u, v) => { const x = k * lerp(0.012, 0.012 + 0.1 * Math.sin(Math.min(1, v * 1.5 + 0.25) * PI) ** 0.8 + 0.015, u), y = TOP - 0.02 - v * 0.36; return [x, y, -0.135 - 0.028 * smooth(0, 0.2, v) - 0.006 * u + 0.06 * (x / 0.13) ** 2]; }, { closed: false, flip: k > 0 }), { color: L.trim, tile: L.tile, rough: 1, skin }); }
  // the edge it buttons on, the buttons (one is always missing) and the pocket flaps
  const front = v => { const p = ring(PI, v); return [0.02, p[1], p[2] - 0.012]; };
  b.add(tube(Array.from({ length: 14 }, (_, k) => front(lerp(0.12, 0.99, k / 13))), [0.006, 0.007, 0.006], { seg: 26, sides: 5 }), { color: L.trim, rough: 1, skin });
  for (let k = 0; k < 5; k++) if (k !== 1 + (i * 2) % 4) { const p = front(0.3 + k * 0.085); b.add(blob(0.017, 0.017, 0.007, { w: 12, h: 6 }), { color: i === 3 ? '#d0ab55' : '#17120e', metal: i === 3 ? 0.8 : 0.1, rough: 0.35, p: [-0.035, p[1], p[2] - 0.005], skin }); }
  for (const k of [-1, 1]) b.add(blob(0.062, 0.022, 0.008, { e1: 5, e2: 5, w: 10, h: 6 }), { color: L.trim, tile: L.tile, rough: 1, p: [k * 0.145, 0.86, -0.125], r: [0, -k * 0.65, k * 0.08], skin });
  if (L.belt) for (const k of [-1, 1]) b.add(tube([[k * 0.2, 1.0, 0.02], [k * 0.23, 0.92, -0.12], [k * 0.2, 0.72, -0.2], [k * 0.21, 0.55, -0.22]], [0.02, 0.022, 0.02], { seg: 14, sides: 6, flat: 0.25 }), { color: L.trim, rough: 0.9, skin });
  if (L.cape) b.add(surface(60, 14, (u, v) => { const a = lerp(PI + 0.3, 3 * PI - 0.3, u), p = ring(a, lerp(0.02, 0.36, v)), f = 1 + 0.05 + 0.34 * v + 0.05 * v * Math.sin(a * 11); return [p[0] * f, p[1] + 0.012, p[2] * f]; }, { closed: false }), { color: L.cloth, tile: 'wool', rough: 1, skin, paint: (x, y, z, c) => { const a = Math.atan2(x, z); c.multiplyScalar(0.55 + 0.5 * (0.5 + 0.5 * Math.sin(a * 11))); if (y < 1.0) c.lerp(new THREE.Color(L.trim), 0.8); } });
  if (L.scarf) { const P = (x, y, z, c) => { if (Math.sin(y * 70) > 0.55) c.multiplyScalar(0.45); }; b.add(tube([[0.1, TOP + 0.02, 0.06], [-0.02, TOP + 0.05, 0.12], [-0.12, TOP + 0.03, 0.02], [-0.06, TOP - 0.01, -0.13], [0.07, TOP - 0.05, -0.15]], [0.036, 0.04, 0.04, 0.036], { seg: 24, sides: 8 }), { bone: 'sway', color: L.scarf, tile: 'knit', rough: 1 }); b.add(tube([[0.07, 1.42, -0.15], [0.085, 1.2, -0.19], [0.075, 0.96, -0.19]], [0.034, 0.042, 0.05], { seg: 16, sides: 7, flat: 0.4 }), { bone: 'tail', color: L.scarf, tile: 'knit', rough: 1, paint: P }); }
  // sleeves, the cuffs held open by nothing
  for (const k of [-1, 1]) { const S = k < 0 ? 'L' : 'R', x = y => k * (SX + 0.05 * clamp((1.4 - y) / (1.4 - EL), 0, 1.4)), sk = (X, y) => ['sh' + S, 'el' + S, smooth(EL + 0.08, EL - 0.08, y)];
    b.add(surface(26, 26, (u, v) => { const a = u * TAU, y = lerp(1.425, CU, v), r = lerp(0.078, 0.062, smooth(0, 0.6, v)) * Math.sqrt(Math.min(1, v * 7 + 0.02)) + 0.014 * smooth(0.8, 1, v), f = 1 + 0.06 * Math.sin(v * 30 + a * 2) * smooth(0.12, 0.35, v); return [x(y) + Math.sin(a) * r * f, y, Math.cos(a) * r * f]; }), { color: L.cloth, tile: L.tile, rough: 1, skin: sk, paint: (X, y, z, c) => { const v = (1.425 - y) / (1.425 - CU); c.multiplyScalar(0.62 + 0.4 * (0.5 + 0.5 * Math.sin(v * 30 + Math.atan2(X - x(y), z) * 2))); if (v < 0.12) c.lerp(dust, 0.3); } });
    b.add(surface(26, 4, (u, v) => { const a = u * TAU, y = lerp(CU + 0.085, CU - 0.004, v), r = 0.082 + 0.004 * v; return [x(y) + Math.sin(a) * r, y, Math.cos(a) * r]; }), { bone: 'el' + S, color: L.fur && i === 1 ? L.fur : L.trim, tile: L.fur && i === 1 ? 'fur' : L.tile, rough: 1 });
    b.add(surface(26, 5, (u, v) => { const a = u * TAU, r = 0.08 * (1 - v); return [x(CU) + Math.sin(a) * r, CU - 0.002 + 0.12 * v, Math.cos(a) * r]; }, { flip: true }), { bone: 'el' + S, color: '#020308', rough: 1 }); }
  // the ticket he pinned on each of them
  b.add(blob(0.028, 0.04, 0.0025, { e1: 8, e2: 8, w: 8, h: 6 }), { color: '#cfc4a4', rough: 1, p: [0.1, 1.24, -0.158], r: [0.1, -0.35, 0.22], skin }); b.add(blob(0.016, 0.003, 0.001, { w: 6, h: 4 }), { color: '#6b1b1b', p: [0.1, 1.245, -0.162], r: [0.1, -0.35, 0.22], skin });
  // the hat keeps its place above where the head would be
  const H = { bone: 'hat', rough: 0.55 }, y0 = 1.74;
  if (L.hat === 'top') { b.add(loft([{ y: 0, rx: 0.118, rz: 0.13 }, { y: 0.1, rx: 0.112, rz: 0.125 }, { y: 0.205, rx: 0.122, rz: 0.135 }, { y: 0.215, rx: 0.115, rz: 0.128 }], { seg: 28 }), { ...H, color: '#15161d', p: [0, y0, 0] }); b.add(loft([{ y: 0.012, rx: 0.118, rz: 0.13 }, { y: 0.05, rx: 0.1155, rz: 0.1285 }], { seg: 28, capA: false, capB: false }), { ...H, color: '#4a1d2a', s: [1.02, 1, 1.02], p: [0, y0, 0] }); b.add(loft([{ y: 0.012, rx: 0.195, rz: 0.2 }, { y: 0, rx: 0.175, rz: 0.185 }, { y: -0.003, rx: 0.11, rz: 0.12 }], { seg: 32 }), { ...H, color: '#15161d', p: [0, y0, 0] }); }
  if (L.hat === 'bowler') { b.add(blob(0.115, 0.105, 0.13, { w: 22, h: 14 }), { ...H, color: '#2b221a', p: [0, y0 + 0.025, 0] }); b.add(torus(0.15, 0.016, 32, 6), { ...H, color: '#2b221a', p: [0, y0, 0], r: [PI / 2, 0, 0], s: [1, 1.1, 1] }); b.add(loft([{ y: 0, rx: 0.165, rz: 0.18 }, { y: -0.004, rx: 0.1, rz: 0.11 }], { seg: 30 }), { ...H, color: '#2b221a', p: [0, y0, 0] }); b.add(torus(0.117, 0.012, 28, 5), { ...H, color: '#120d09', p: [0, y0 + 0.022, 0], r: [PI / 2, 0, 0], s: [1, 1.12, 1] }); }
  if (L.hat === 'cloche') { b.add(loft([{ y: -0.07, rx: 0.15, rz: 0.165 }, { y: -0.03, rx: 0.126, rz: 0.14 }, { y: 0.06, rx: 0.122, rz: 0.135 }, { y: 0.115, rx: 0.08, rz: 0.09 }, { y: 0.125, rx: 0.02 }], { seg: 28, sub: 2, capA: false }), { ...H, color: '#6b2836', tile: 'wool', rough: 0.95, p: [0, y0, 0] }); b.add(blob(0.12, 0.07, 0.13, { w: 14, h: 8 }), { ...H, color: '#030408', p: [0, y0 - 0.02, 0], s: [1, 0.5, 1] }); b.add(torus(0.128, 0.013, 28, 5), { ...H, color: '#c9bda6', p: [0, y0 - 0.015, 0], r: [PI / 2, 0, 0], s: [1, 1.1, 1] }); for (let k = 0; k < 6; k++) b.add(blob(0.024, 0.016, 0.01, { w: 8, h: 5 }), { ...H, color: '#c9bda6', rough: 1, p: [0.128, y0 + 0.012 + 0.02 * Math.sin(k), -0.04 + 0.02 * Math.cos(k)], r: [0, 0, k] }); }
  if (L.hat === 'plume') { b.add(loft([{ y: 0, rx: 0.1 }, { y: 0.06, rx: 0.105 }, { y: 0.085, rx: 0.07 }], { seg: 24 }), { ...H, color: '#142826', rough: 0.95, p: [0, y0, 0] }); b.add(loft([{ y: 0.012, rx: 0.25, rz: 0.22 }, { y: 0, rx: 0.23, rz: 0.2 }, { y: -0.004, rx: 0.1 }], { seg: 34, fold: a => 1 + 0.05 * Math.sin(a * 2 + 0.6) }), { ...H, color: '#142826', tile: 'wool', rough: 0.95, p: [0, y0, 0] }); for (let k = 0; k < 7; k++) { const a = k * 0.13, p = [[0.09, y0 + 0.05, 0.02], [0.13 + a * 0.1, y0 + 0.2 - a * 0.05, 0.08 + a * 0.1], [0.1 + a * 0.2, y0 + 0.24 - a * 0.12, 0.2 + a * 0.12]]; b.add(tube(p, [0.004, 0.024, 0.004], { seg: 12, sides: 5, flat: 0.3 }), { ...H, color: k % 2 ? '#c2a253' : '#e4dcc4', rough: 1 }); } }
  return b.build();
}

export function createGuest({ variant, look = variant, quality } = {}) {
  const v = ((look | 0) % GUESTS + GUESTS) % GUESTS, c = new Character(1.9); c.kind = 'coat'; const rig = new Rig(DEFS), P = new Poser(rig, 9), mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: 0x86a8e8, rimAmt: 0.42 }));
  const m = skinned(cached('guest' + v, () => coatGeo(v)), rig, mat); m.frustumCulled = false; c.body.add(m); c.anchor('head', rig.by.sway, 0, 0.12, 0); c.anchor('hand', rig.by.elR, 0, -0.3, 0); c.rig = rig;
  let vx = 0, vz = 0, lx = 0, lz = 0, px = null, pz = 0, spin = 0, wasYaw = 0, up = 0, dip = 0; const ph = v * 1.3;
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); const snap = !c.placed; c.place(dt, s); const mode = s.mode || 'heap'; c.tick(mode, dt); const t = s.modeT ?? c.animT, T = c.time, X = s.x || 0, Z = s.z || 0; if (px === null || Math.hypot(X - px, Z - pz) > 1.5) { px = X; pz = Z; wasYaw = c.yaw; }
    if (dt > 0) { // cloth trails behind whatever it does: leans off the way it goes, flares when it turns
      const wx = (X - px) / dt, wz = (Z - pz) / dt, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), fx = wx * cy - wz * sy, fz = wx * sy + wz * cy, dy = Math.atan2(Math.sin(c.yaw - wasYaw), Math.cos(c.yaw - wasYaw)) / dt; px = X; pz = Z; wasYaw = c.yaw;
      vx += ((clamp(fz, -4, 4) * 0.13 - lx) * 40 - vx * 7) * dt; vz += ((-clamp(fx, -4, 4) * 0.13 - lz) * 40 - vz * 7) * dt; lx += vx * dt; lz += vz * dt; spin += (clamp(Math.abs(dy) * 0.1, 0, 0.4) - spin) * Math.min(1, dt * 4); }
    const want = mode === 'heap' ? 0 : mode === 'rise' ? smooth(0, 1.5, t) : mode === 'fall' ? 1 - smooth(0.05, 0.5, t) ** 1.4 : 1; up += (want - up) * (snap ? 1 : Math.min(1, dt * 14));
    P.begin(); const b3 = T * 3.6 + ph, sw = Math.sin(b3 / 2), beat = Math.sin(b3), a = 0.05 * Math.sin(T * 1.3 + ph); P.rot('waist', lx * 0.8, 0, lz * 0.8); P.rot('hem', lx * 1.1 + 0.03 * sw, 0, lz * 1.1); P.rot('tail', lx + 0.1 * Math.sin(T * 2 + ph), 0, lz);
    const arms = (r, l) => { P.rot('shR', r[0], r[1], r[2]); P.rot('elR', r[3], r[4] || 0, 0); P.rot('shL', l[0], l[1], l[2]); P.rot('elL', l[3], l[4] || 0, 0); };
    switch (mode) {
      case 'waltz': P.mov('sway', 0, 0.035 * Math.abs(beat), 0); P.rot('sway', 0.02, 0.12 * sw, 0.09 * sw); P.rot('hat', 0.05 * beat, -0.1 * sw, 0.09 * sw); P.mov('hat', 0, 0.012 * beat, 0); arms([1.15, -0.55, 0.75, 0.55 + 0.06 * beat], [1.0, 0.75, -0.45, 1.25 + 0.05 * beat]); break; // one arm out, one round a waist that is not there
      case 'notice': P.rot('sway', -0.12 + 0.03 * Math.sin(T * 1.9 + ph), 0, 0.16 + 0.03 * Math.sin(T * 1.1)); P.rot('hat', 0.1, 0.05 * Math.sin(T * 1.5), 0.32); arms([0.25, 0, 0.3, 0.35], [0.25, 0, -0.3, 0.35]); break; // head on one side. Did somebody move?
      case 'ask': P.rot('sway', -0.14 - 0.05 * beat, 0, 0.05 * sw); P.rot('hat', -0.12, 0, 0); arms([1.45 + 0.08 * beat, 0.05, 0.12, 0.25], [1.45 - 0.08 * beat, -0.05, -0.12, 0.25]); break; // both arms out. May I
      case 'take': P.mov('sway', 0, 0.06, 0); P.rot('sway', -0.2, 0, 0.1 * Math.sin(T * 12)); P.rot('hat', 0.2, 0, 0.2 * Math.sin(T * 9)); arms([1.5, 0.45, 0, 0.9], [1.5, -0.45, 0, 0.9]); break;
      case 'bow': { const k = smooth(0, 0.7, t) * smooth(2.2, 1.6, t); P.rot('sway', -0.75 * k, 0, 0); P.rot('waist', 0.55 * k); P.rot('hat', 0.2 * k); P.mov('hat', 0, 0.05 * k, -0.16 * k); arms([0.75 * k, -0.9 * k, 0.1, 1.2 * k], [-0.5 * k, 0, -0.35, 0.2]); break; }
      case 'hang': P.rot('sway', 0.03 * Math.sin(T * 0.7 + ph), 0, 0.02 * Math.sin(T * 0.6)); P.rot('hat', -0.28, 0, 0); arms([0.05, 0, 0.1, 0.05], [0.05, 0, -0.1, 0.05]); break;
      default: { const k = mode === 'rise' ? smooth(0.7, 1.9, t) : 0; P.rot('sway', 0, 0, 0.1 * Math.sin(t * 9) * (1 - k) * (mode === 'rise' ? 1 : 0)); P.rot('hat', 0, 0, mode === 'fall' ? 0.6 : (1 - k) * 0.5); arms([0.2 + 0.4 * Math.sin(k * PI), 0, 0.35 + 1.1 * Math.sin(k * PI), 0.2], [0.2 + 0.4 * Math.sin(k * PI), 0, -0.35 - 1.1 * Math.sin(k * PI), 0.2]); }
    }
    P.rot('sway', 0.4 * lx + a * 0.4, 0, 0.4 * lz); P.apply(dt, mode, snap);
    // a heap on the floor with the hat on top; it is pulled up by the shoulders, and the hat hops on last
    const q = clamp(up, 0, 1), pop = mode === 'rise' ? 0.1 * Math.sin(smooth(0.8, 1.7, t) * PI) : 0; c.body.scale.set(1 + (1 - q) * 0.45 + spin * 0.25, 0.1 + 0.9 * q + pop, 1 + (1 - q) * 0.7 + spin * 0.25); dip = 1 - q;
    rig.by.hat.position.y += mode === 'rise' ? 0.22 * Math.sin(smooth(1.1, 1.9, t) * PI) : 0; rig.by.hat.scale.set(1 / c.body.scale.x, 1 / Math.max(0.25, c.body.scale.y), 1 / c.body.scale.z); rig.by.hat.position.x = 0.1 * dip; if (snap || s.sink) c.body.position.y = -(s.sink || 0) * 0.35; c.light(s, dt);
  };
  c.update(0, {}); c.placed = false; return c;
}
export const GUEST_KINDS = { coat: createGuest };
