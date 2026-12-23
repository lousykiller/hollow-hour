// THE KEEPER (Alistair Vane wearing the clock tower), his brass arms, and the gear faces.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, surface, loft, blob, tube, torus, sphere, Rig, Builder, Poser, skinned, skinnedShare, cached,
  bodyMaterial, decalMaterial, halo, makeCanvas } from './core.js';
import { Character } from './base.js';
import { createBriarWrap } from './extras.js';

const PI = Math.PI, TAU = PI * 2;
const col = (h) => new THREE.Color(h);
const qual = (o) => { const n = o.quality ?? 2; return n <= 0 ? 0.5 : n === 1 ? 0.75 : 1; };
const eo = (a, b, x) => smooth(a, b, x);

// ------------------------------------------------------------ paint
const nz = (x, y, z) => Math.sin(x * 1.7 + z * 2.3 + Math.sin(y * 1.9)) * Math.sin(y * 2.1 - x * 1.3 + Math.sin(z * 2.7));
const nz2 = (x, y, z) => nz(x * 3.1 + 5, y * 3.1 + 1, z * 3.1 + 9);
const C_VERD = col('#3f7d68'), C_SOOT = col('#140d0a'), C_HI = col('#f0c878'), C_BLOOD = col('#3c0f0b');
// scale s: how fine the patina is (1 for the giant, >1 for small things)
const patina = (s = 1, verd = 1, soot = 1) => (x, y, z, c) => {
  const a = nz(x * s * 2.2, y * s * 2.2, z * s * 2.2), b = nz2(x * s * 1.6, y * s * 1.6, z * s * 1.6);
  if (a > 0.22) c.lerp(C_VERD, smooth(0.22, 0.62, a) * 0.72 * verd);
  if (b < -0.18) c.lerp(C_SOOT, smooth(-0.18, -0.7, b) * 0.7 * soot);
  c.lerp(C_HI, Math.max(0, nz(x * s * 7, y * s * 7, z * s * 7)) * 0.16);
};
const grime = (s = 1, base = 0.75) => (x, y, z, c) => c.multiplyScalar(base + (1 - base) * (0.6 + nz(x * s * 2, y * s * 2.6, z * s * 2) * 0.8));

const BRASS = { color: '#b98a3c', tile: 'brushed', metal: 0.82, rough: 0.34 };
const DARKBRASS = { color: '#6e4f26', tile: 'brushed', metal: 0.8, rough: 0.42 };
const IRON = { color: '#3a3438', tile: 'brushed', metal: 0.7, rough: 0.5 };
const WOOD = { color: '#4a2f1c', tile: 'leather', rough: 0.85 };

// ------------------------------------------------------------ small helpers
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4();
function eulerFrom(q, order) { return _e.setFromQuaternion(q, order); }
function basis(a, b) {
  const x = a.clone().normalize(), y = b.clone().addScaledVector(x, -b.dot(x));
  if (y.lengthSq() < 1e-6) y.set(x.y, -x.x, 0.3).addScaledVector(x, -x.dot(V(x.y, -x.x, 0.3)));
  y.normalize(); return new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y));
}
// quaternion taking the pair (a1,a2) onto (b1,b2)
const frameQuat = (a1, a2, b1, b2) => new THREE.Quaternion().setFromRotationMatrix(basis(b1, b2).multiply(basis(a1, a2).transpose()));
const mat4 = (p = [0, 0, 0], r = [0, 0, 0], s = 1) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(s, s, s));
// axis of a disc / gear built in XY then rotated by r
const axisOf = (r) => V(0, 0, 1).applyEuler(new THREE.Euler(...r));

const boxy = (x, y, z, w = 8, h = 4, e = 6) => blob(x, y, z, { e1: e, e2: e, w, h, uvd: 2 });
// Toothed wheel in the XY plane, much lighter than core's extruded one: rim, teeth, inner wall, flat spokes.
function cog(r, teeth, thick, { hole = 0.55, depth = 0.12, spokes = 0 } = {}) {
  const pos = [], uv = [];
  const tri = (a, b, c) => { for (const p of [a, b, c]) { pos.push(...p); uv.push(p[0] * 1.5 + p[2], p[1] * 1.5 + p[2]); } };
  const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  const hz = thick / 2, ri = r * Math.max(hole, 0.12), n = teeth;
  const P = (a, rr, z) => [Math.cos(a) * rr, Math.sin(a) * rr, z];
  for (let i = 0; i < n; i++) {
    const s = TAU / n, a = i * s;
    const out = [[a, r * (1 - depth)], [a + s * 0.2, r], [a + s * 0.5, r], [a + s * 0.7, r * (1 - depth)], [a + s, r * (1 - depth)]];
    for (let j = 0; j < 4; j++) { const [a0, r0] = out[j], [a1, r1] = out[j + 1]; quad(P(a0, r0, -hz), P(a1, r1, -hz), P(a1, r1, hz), P(a0, r0, hz)); }
    for (const z of [hz, -hz]) {
      const i0 = P(a, ri, z), i1 = P(a + s, ri, z), o = out.map(([aa, rr]) => P(aa, rr, z * 0.999));
      const f = (x, y, w) => z > 0 ? tri(x, y, w) : tri(x, w, y);
      f(i0, o[0], o[1]); f(i0, o[1], o[2]); f(i0, o[2], i1); f(i1, o[2], o[3]); f(i1, o[3], o[4]);
    }
    quad(P(a, ri, hz), P(a + s, ri, hz), P(a + s, ri, -hz), P(a, ri, -hz));
  }
  for (let i = 0; i < spokes; i++) {
    const a = i / spokes * TAU, w = r * 0.075, c = Math.cos(a), sn = Math.sin(a);
    const Q = (u, v, z) => [c * u - sn * v, sn * u + c * v, z], z = hz * 0.7;
    quad(Q(0, -w, z), Q(ri, -w, z), Q(ri, w, z), Q(0, w, z)); quad(Q(0, w, -z), Q(ri, w, -z), Q(ri, -w, -z), Q(0, -w, -z));
    quad(Q(0, w, z), Q(ri, w, z), Q(ri, w, -z), Q(0, w, -z)); quad(Q(0, -w, -z), Q(ri, -w, -z), Q(ri, -w, z), Q(0, -w, z));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); return g;
}
const rod = (a, b, r, seg = 2, sides = 6) => tube([a, b], r, { seg, sides, uvd: 2 });

function actor(c, rig, P, fn, { modes, fall = modes[0] }) {
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); c.place(dt, s);
    const mode = modes.includes(s.mode) ? s.mode : modes.includes(s.anim) ? s.anim : fall;
    c.tick(mode, dt);
    const at = s.modeT ?? c.animT;
    const h = dt > 0 ? dt : 1e-4;
    P.begin(); const k = fn(P, mode, c.time, at, s, h); P.apply(h, k?.key ?? mode, k?.snap); c.after?.(mode, at, s, h);
    c.light(s, dt);
  };
  c.rig = rig; c.poser = P;
}

// ------------------------------------------------------------ the brass hand (shared by the Keeper and the floor arms)
// Canonical frame: wrist at 0, fingers toward -Y, palm faces -k*X, fingers in a row along Z, thumb at -Z.
export const FZ = [-0.37, -0.125, 0.125, 0.37], FLEN = [[0.46, 0.4], [0.54, 0.46], [0.52, 0.44], [0.42, 0.36]];
export function handBones(S, k, m, parent) {
  const at = (x, y, z) => V(x * k, y, z).applyMatrix4(m).toArray();
  const d = [];
  FZ.forEach((z, i) => d.push([`f${S}${i}a`, parent, ...at(0, -0.74, z)], [`f${S}${i}b`, `f${S}${i}a`, ...at(0, -0.74 - FLEN[i][0], z * 1.07)]));
  d.push([`t${S}a`, parent, ...at(-0.08, -0.26, -0.5)], [`t${S}b`, `t${S}a`, ...at(-0.2, -0.62, -0.74)]);
  return d;
}
function buildHand(b, S, k, m, bone, { q, blood = true, scale = 1 }) {
  const N = (n, lo = 4) => Math.max(q < 0.5 ? 3 : lo, Math.round(n * q));
  const put = (g, o) => { if (k < 0) { g.scale(-1, 1, 1); const a = g.index?.array; if (a) for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } } g.applyMatrix4(m); b.add(g, o); };
  const ps = 1.3 / scale;
  const pat = patina(ps, 0.8, 1), brass = { ...BRASS, paint: pat }, dark = { ...DARKBRASS, paint: pat };
  const bloody = blood ? (x, y, z, c) => { pat(x, y, z, c); const n = nz(x * 9 / scale, y * 9 / scale, z * 9 / scale); if (n > 0.05) c.lerp(C_BLOOD, smooth(0.05, 0.35, n) * 0.92); } : pat;
  // wrist collar and palm block
  put(loft([{ y: 0.14, rx: 0.3 }, { y: 0.02, rx: 0.36 }, { y: -0.12, rx: 0.27 }], { seg: N(10, 8), uvd: 2, capA: false, capB: false }), { bone, ...dark });
  put(blob(0.22, 0.38, 0.5, { e1: 4, e2: 4, w: N(12, 8), h: N(8, 6), uvd: 2 }).translate(0.02, -0.42, 0), { bone, ...brass });
  put(blob(0.07, 0.22, 0.34, { e1: 4, e2: 4, w: N(8, 6), h: N(4, 4), uvd: 2 }).translate(0.23, -0.4, 0), { bone, ...dark }); // back plate
  put(cog(0.2, N(14, 10), 0.07, { hole: 0.3 }).rotateY(PI / 2).translate(0.32, -0.38, 0), { bone, ...brass, color: '#d0a458' });
  for (const [y, z] of [[-0.14, -0.36], [-0.14, 0.36], [-0.68, -0.36], [-0.68, 0.36]]) put(sphere(0.045, 5, 3).translate(0.27, y, z), { bone, ...brass, color: '#e8c070' });
  // hammer knuckle bar
  put(rod(V(0.05, -0.74, -0.52), V(0.05, -0.74, 0.52), 0.17, 1, N(8, 6)), { bone, ...dark });
  FZ.forEach((z, i) => {
    const [l1, l2] = FLEN[i], a = `f${S}${i}a`, bb = `f${S}${i}b`, y1 = -0.74 - l1;
    put(blob(0.14, 0.13, 0.105, { e1: 3, e2: 2.5, w: N(7, 6), h: N(5, 4) }).translate(0.1, -0.77, z), { bone: a, ...brass, paint: bloody });
    put(loft([{ y: -0.8, z, rx: 0.1 }, { y: -0.8 - l1 * 0.2, z: z * 1.02, rx: 0.115 }, { y: y1 + 0.05, z: z * 1.06, rx: 0.088 }], { seg: N(7, 5), uvd: 2, capA: false, capB: false }), { bone: a, ...brass });
    put(sphere(0.098, N(6, 5), N(4, 3)).translate(0, y1, z * 1.07), { bone: bb, ...dark, paint: bloody });
    put(loft([{ y: y1 - 0.04, z: z * 1.07, rx: 0.092 }, { y: y1 - l2 * 0.65, x: -0.015, z: z * 1.1, rx: 0.098 }, { y: y1 - l2, x: -0.045, z: z * 1.12, rx: 0.052 }], { seg: N(7, 5), uvd: 2, capA: false }), { bone: bb, ...brass, paint: (x, y, zz, c) => { pat(x, y, zz, c); } });
    put(rod(V(0.11, -0.82, z), V(0.1, y1 + 0.02, z * 1.06), 0.026, 1, 3), { bone: a, ...IRON });
  });
  const t0 = V(-0.08, -0.26, -0.5), t1 = V(-0.2, -0.62, -0.74), t2 = V(-0.34, -0.96, -0.74);
  put(sphere(0.17, N(7, 5), N(5, 4)).translate(t0.x, t0.y, t0.z), { bone: `t${S}a`, ...dark });
  put(tube([t0, t0.clone().lerp(t1, 0.4), t1], [0.13, 0.15, 0.11], { seg: 2, sides: N(7, 5), uvd: 2 }), { bone: `t${S}a`, ...brass });
  put(sphere(0.125, N(6, 5), N(4, 3)).translate(t1.x, t1.y, t1.z), { bone: `t${S}b`, ...dark, paint: bloody });
  put(tube([t1, t1.clone().lerp(t2, 0.5), t2], [0.11, 0.105, 0.045], { seg: 2, sides: N(7, 5), uvd: 2 }), { bone: `t${S}b`, ...brass });
}
function curlHand(P, S, k, curl, thumb = curl, spread = 0) {
  for (let i = 0; i < 4; i++) {
    const c = curl * (1 + (i - 1.5) * 0.07);
    P.rot(`f${S}${i}a`, (i - 1.5) * spread, 0, -k * c); P.rot(`f${S}${i}b`, 0, 0, -k * c * 1.15);
  }
  P.rot(`t${S}a`, spread * -2 + thumb * 0.25, 0, -k * thumb * 0.55); P.rot(`t${S}b`, 0, 0, -k * thumb * 0.6);
}

// ============================================================ THE KEEPER
const WY = 3.1, SHX = 1.72, SHY = 6.05, ARM_A = 2.3, ARM_F = 2.35, ARM_B = ARM_F + 0.55;
const HC = V(0, 7.55, -0.42), HRX = 0.64, HRY = 0.86, HRZ = 0.66;
const DIAL_C = V(-0.415, 0.09, -0.64), DIAL_R = 0.41, DIAL_TILT = 0.36;

const GEARS = [ // name, parent, position, radius, teeth, rotation, speed
  ['g0', 'root', [-1.2, 0.95, -0.86], 0.95, 22, [0, 0.35, 0], 0.45],
  ['g1', 'root', [0.34, 0.62, -1.16], 0.64, 15, [0, -0.1, 0], -0.7],
  ['g2', 'root', [1.38, 1.3, -0.7], 0.78, 18, [0, -0.5, 0], 0.55],
  ['g3', 'root', [0.55, 2.08, -0.86], 0.52, 13, [0, -0.15, 0], -0.9],
  ['g4', 'root', [-1.6, 0.14, -0.1], 1.1, 24, [PI / 2, 0, 0], 0.22],
  ['g5', 'root', [1.75, 0.3, 0.4], 0.9, 20, [PI / 2 - 0.22, -0.2, 0], -0.3],
  ['g6', 'root', [-0.66, 2.25, -0.64], 0.44, 12, [0, 0.4, 0], 1.0],
  ['g7', 'root', [0.1, 1.4, 1.2], 1.2, 26, [0, 0.12, 0], -0.2],
  ['g8', 'waist', [0, 3.08, 0], 1.12, 30, [PI / 2, 0, 0], 0.3],
  ['g9', 'chest', [0.3, 5.15, 0.22], 0.5, 14, [0, 0, 0], -0.8],
  ['g10', 'chest', [-0.4, 4.55, 0.16], 0.38, 11, [0, 0, 0], 1.1],
  ['g11', 'chest', [1.84, 6.14, -0.02], 0.55, 15, [0, PI / 2, 0], 0.6],
  ['g12', 'chest', [-1.84, 6.14, -0.02], 0.55, 15, [0, PI / 2, 0], -0.6],
];

const KEEPER_DEFS = (() => {
  const d = [['root', null, 0, 0, 0], ['waist', 'root', 0, WY, 0, 'YXZ'], ['spine', 'waist', 0, 4.0, 0], ['chest', 'spine', 0, 4.95, 0],
    ['neck', 'chest', 0, 6.45, -0.05], ['head', 'neck', 0, 7.0, -0.3, 'YXZ'],
    ['pend', 'chest', 0, 5.95, -0.38], ['hHour', 'head', 0, 7.6, -1], ['hMin', 'head', 0, 7.6, -1],
    ['bellL', 'chest', -1.75, 6.05, 0.75], ['bellR', 'chest', 1.45, 5.75, 0.95],
    ['spk0', 'chest', 0.5, 5.6, -0.95], ['spk1', 'head', -0.55, 7.7, -1.1], ['spk2', 'chest', -1.6, 6.3, -0.6],
    ['dmg1', 'chest', 0, 5, 0], ['dmg2', 'chest', 0, 5, 0]];
  for (const [n, par, p] of GEARS) d.push([n, par, ...p]);
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const x = k * SHX;
    d.push(['sh' + S, 'chest', x, SHY, 0], ['el' + S, 'sh' + S, x, SHY - ARM_A, 0], ['ha' + S, 'el' + S, x, SHY - ARM_A - ARM_F, 0]);
    d.push(...handBones(S, k, mat4([x, SHY - ARM_A - ARM_F, 0]), 'ha' + S));
    d.push(['crk' + S, 'el' + S, x, SHY - ARM_A - 0.9, 0]);
  }
  return d;
})();
const restOf = (n) => { const d = KEEPER_DEFS.find(e => e[0] === n); return V(d[2], d[3], d[4]); };

// head surface, head-centred
const jawK = (y) => { const t = clamp(-y / HRY, 0, 1); return 1 - 0.26 * t * t; };
const g2d = (x, y, x0, y0, sx, sy) => Math.exp(-((x - x0) ** 2) / (sx * sx) - ((y - y0) ** 2) / (sy * sy));
function sculptZ(x, y) { // added to the front: negative sticks out
  const ax = Math.abs(x);
  let z = 0;
  z -= 0.24 * g2d(x, 0, 0, 0, 0.085, 1) * smooth(0.14, -0.2, y) * smooth(-0.34, -0.22, y); // nose
  z -= 0.07 * g2d(x, y, 0, -0.24, 0.13, 0.07);
  z -= 0.11 * g2d(ax, y, 0.24, 0.21, 0.2, 0.075);                 // brow
  z += 0.12 * g2d(ax, y, 0.25, 0.04, 0.13, 0.1);                  // sockets
  z -= 0.055 * g2d(ax, y, 0.37, -0.16, 0.13, 0.1);                // cheekbones
  z += 0.085 * g2d(ax, y, 0.34, -0.4, 0.13, 0.14);                // gaunt hollow
  z -= 0.06 * g2d(x, y, 0, -0.66, 0.2, 0.11);                     // chin
  return z;
}
const dialPlaneZ = (x) => DIAL_C.z - (x - DIAL_C.x) * Math.tan(DIAL_TILT);
function headZ(x, y) {
  const k = jawK(y), e = 2.3;
  const q = Math.max(0.001, 1 - Math.abs(x / (HRX * k)) ** e - Math.abs(y / HRY) ** e);
  let z = -HRZ * Math.pow(q, 1 / e) + sculptZ(x, y);
  const d = Math.hypot((x - DIAL_C.x) / Math.cos(DIAL_TILT), y - DIAL_C.y);
  if (d < DIAL_R + 0.05) z = lerp(Math.max(z, dialPlaneZ(x) + 0.07), z, smooth(DIAL_R - 0.01, DIAL_R + 0.05, d));
  return z;
}
function headGeo(q) {
  const g = surface(Math.round(40 * Math.sqrt(q)), Math.round(29 * Math.sqrt(q)), (u, v) => {
    const th = u * TAU + PI / 2, ph = (v - 0.5) * PI, e = 2 / 2.3;
    const sp = Math.sign(Math.sin(ph)) * Math.abs(Math.sin(ph)) ** e, cp = Math.abs(Math.cos(ph)) ** e;
    const y = HRY * sp, k = jawK(y), c = Math.cos(th), s = Math.sin(th);
    const x = HRX * k * cp * Math.sign(c) * Math.abs(c) ** e;
    let z = HRZ * cp * Math.sign(s) * Math.abs(s) ** e;
    if (z < 0) z = lerp(z, headZ(x, y), smooth(0, 0.2, -z));
    return [x, y, z];
  }, { uvScale: [7, 5] });
  return g.translate(HC.x, HC.y, HC.z);
}
function headFacePatch() {
  const w = 1.2, y0 = -0.72, y1 = 0.48;
  const g = surface(18, 22, (u, v) => {
    const x = (u - 0.5) * w, y = y0 + (y1 - y0) * v;
    const xm = clamp(x, -HRX * jawK(y) * 0.95, HRX * jawK(y) * 0.95);
    return [xm, y, headZ(xm, y) - 0.012];
  }, { closed: false });
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 0.5 - g.attributes.position.getX(i) / w);
  return g;
}

// torso section: [y, rx, rz, z]
const TORSO = [[3.05, 0.82, 0.62, 0], [3.55, 0.66, 0.52, 0.04], [4.1, 0.68, 0.55, 0.02], [4.8, 1.08, 0.74, 0], [5.55, 1.45, 0.82, 0.02], [6.1, 1.6, 0.72, 0.06], [6.45, 1.12, 0.55, 0.06], [6.66, 0.4, 0.36, 0]];
function torsoAt(y) {
  for (let i = 1; i < TORSO.length; i++) if (y <= TORSO[i][0]) { const a = TORSO[i - 1], b = TORSO[i], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]; }
  const l = TORSO[TORSO.length - 1]; return [l[1], l[2], l[3]];
}
const torsoSkin = (x, y) => y > 4.6 ? ['spine', 'chest', smooth(4.6, 5.2, y)] : ['waist', 'spine', smooth(3.5, 4.3, y)];
// garment shell open down the front; gap(v)= half angle of the opening
function shell(nu, nv, y0, y1, k, gap, ragged, fold = 0.03) {
  return surface(nu, nv, (u, v) => {
    let y = lerp(y0, y1, v);
    const g = gap(v) + ragged * (0.5 * Math.sin(v * 41) + 0.5 * Math.sin(v * 17 + 2)) * (v > 0.03 && v < 0.97 ? 1 : 0.3);
    const a = lerp(g, TAU - g, u), edge = u < 0.001 || u > 0.999;
    const [rx, rz, z] = torsoAt(y);
    const f = k * (1 + fold * Math.sin(a * 9 + y * 5) * (1 - Math.abs(v - 0.4)) + (edge ? 0.012 : 0));
    if (v < 0.001) y += Math.abs(Math.sin(a * 11)) * 0.22 + Math.sin(a * 5) * 0.08;
    return [Math.sin(a) * rx * f, y, -Math.cos(a) * rz * f + z];
  }, { closed: false, uvScale: [30, 14] });
}

function skirtParts(b, q) {
  const N = (n, lo = 4) => Math.max(q < 0.5 ? 3 : lo, Math.round(n * q)), R = seeded(41);
  const pat = patina(1, 1, 1);
  // central movement column: stacked plates and arbors up to the waist
  b.add(loft([{ y: 0.0, rx: 1.25, rz: 1.0, z: 0.25 }, { y: 0.35, rx: 0.78, rz: 0.66, z: 0.25 }, { y: 1.1, rx: 0.55, rz: 0.48, z: 0.2 }, { y: 2.3, rx: 0.5, rz: 0.45, z: 0.12 }, { y: 2.9, rx: 0.82, rz: 0.68 }, { y: 3.12, rx: 0.7, rz: 0.58 }], { seg: N(18, 10), uvd: 2 }), { ...IRON, paint: patina(1.4, 0.6, 1) });
  for (const y of [0.5, 1.55, 2.5]) b.add(torus(y < 1 ? 0.78 : 0.57, 0.07, N(24, 12), N(6, 4)), { ...DARKBRASS, p: [0, y, 0.18], r: [PI / 2, 0, 0], paint: pat });
  for (const [x, z] of [[-0.95, -0.35], [0.98, -0.3], [-0.85, 0.85], [0.9, 0.85]]) {
    b.add(rod(V(x * 1.12, 0.04, z), V(x * 0.72, 2.9, z * 0.75), 0.085, 2, N(8, 5)), { ...BRASS, paint: pat });
    b.add(sphere(0.15, N(8, 6), N(6, 4)), { ...DARKBRASS, p: [x * 0.72, 2.9, z * 0.75], paint: pat });
    b.add(blob(0.22, 0.1, 0.22, { e1: 4, w: N(10, 6), h: 4 }), { ...DARKBRASS, p: [x * 1.12, 0.08, z], paint: pat });
  }
  // gear trains
  GEARS.forEach(([name, , p, r, teeth, rot], i) => {
    const chunky = i < 8;
    const g = cog(r, Math.max(9, N(teeth * 0.78, 9)), chunky ? 0.17 : 0.11, { hole: 0.55, depth: r > 0.7 ? 0.1 : 0.15, spokes: r > 0.45 ? (i % 2 ? 5 : 4) : 3 });
    g.applyMatrix4(mat4(p, rot));
    const light = i % 3 === 0 ? '#c49848' : i % 3 === 1 ? '#8e6830' : '#a8783a';
    b.add(g, { bone: name, ...BRASS, color: light, paint: patina(1.2, 0.9, 0.9) });
    const hub = new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.3, N(10, 6)).rotateX(PI / 2); hub.applyMatrix4(mat4(p, rot));
    b.add(hub, { bone: name, ...DARKBRASS, paint: pat });
    const nut = sphere(r * 0.09, N(7, 5), 4); const ax = axisOf(rot).multiplyScalar(i < 8 && rot[0] === 0 && p[2] < 0 ? -0.18 : 0.18); nut.translate(p[0] + ax.x, p[1] + ax.y, p[2] + ax.z);
    b.add(nut, { bone: name, ...IRON });
  });
  // broken stair spiralling down one side
  for (let i = 0; i < 9; i++) {
    const a = -2.5 + i * 0.27, y = 0.18 + i * 0.25, r = 2.05 - i * 0.07, x = Math.sin(a) * r, z = -Math.cos(a) * r * 0.82 + 0.45;
    if (i === 6) continue;
    b.add(boxy(0.55, 0.07, 0.24, N(12, 8), 4), { ...WOOD, p: [x, y, z], r: [0, -a + PI / 2 + (i === 7 ? 0.2 : 0), (i === 5 ? 0.35 : (R() - 0.5) * 0.12)], paint: grime(3, 0.55) });
    if (i % 2 === 0) b.add(rod(V(x * 1.14, y, z), V(x * 1.16, y + 0.75 - (i % 4) * 0.1, z), 0.04, 1, 5), { ...WOOD, color: '#321d10' });
  }
  // shattered beams and posts
  const beams = [[[-2.5, 0.1, 0.7], [-0.6, 2.7, 0.55], 0.17], [[2.6, 0.08, -0.1], [1.0, 2.3, 0.6], 0.15], [[0.9, 0.05, 1.9], [0.35, 3.0, 0.65], 0.19], [[-1.5, 0.06, 1.7], [-0.4, 1.9, 0.8], 0.13], [[1.9, 0.1, -1.5], [2.45, 0.75, -0.6], 0.09], [[-2.35, 0.08, -1.1], [-1.5, 0.3, -1.6], 0.1], [[-1.9, 1.5, 0.2], [0.2, 1.75, 0.8], 0.1]];
  for (const [a, c, w] of beams) {
    const A = V(...a), C = V(...c), d = C.clone().sub(A), len = d.length();
    const g = loft([{ y: 0, rx: w, rz: w * 0.8, e: 6 }, { y: len * 0.93, rx: w * 0.95, rz: w * 0.75, e: 6 }, { y: len, rx: w * 0.25, rz: w * 0.2, x: w * 0.6, e: 3 }], { seg: N(8, 6), uvd: 2 });
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(A.x, A.y, A.z);
    b.add(g, { ...WOOD, paint: grime(2, 0.5) });
    const band = torus(w * 1.08, 0.035, N(10, 6), 4); band.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d)); const m = A.clone().addScaledVector(d, len * 0.6); band.translate(m.x, m.y, m.z);
    b.add(band, { ...IRON });
  }
  // chains
  const chain = (a, c, sag, n, bone, r = 0.1) => {
    const A = V(...a), C = V(...c), mid = A.clone().lerp(C, 0.5); mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(A, mid, C), m = N(n, 6), rr = r * (m < n ? n / m : 1);
    for (let i = 0; i <= m; i++) {
      const t = i / m, p = curve.getPoint(t), tg = curve.getTangent(t);
      const g = torus(rr, rr * 0.3, 5, 3); g.scale(1, 1.35, 1); if (i % 2) g.rotateY(PI / 2);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), tg)); g.translate(p.x, p.y, p.z);
      b.add(g, { bone, ...IRON, color: '#6a5a50' });
    }
  };
  chain([-0.95, 2.95, -0.55], [-2.3, 0.2, -1.0], -0.2, 14, 'root');
  chain([0.9, 2.95, -0.55], [1.9, 1.95, -0.55], 0.7, 9, 'root');
  chain([-0.85, 2.9, -0.62], [0.8, 2.9, -0.66], 0.95, 11, 'root', 0.085);
  chain([1.0, 2.8, 0.5], [2.45, 0.15, 0.9], 0.15, 12, 'root');
  // rubble
  for (let i = 0; i < 12; i++) {
    const a = R() * TAU, r = 1.7 + R() * 0.9, s = 0.08 + R() * 0.17;
    b.add(boxy(s * (1 + R()), s * 0.6, s, 6, 3, 4), { color: i % 3 ? '#4a4248' : '#3c2618', p: [Math.sin(a) * r, s * 0.4, -Math.cos(a) * r * 0.85], r: [R() * 0.6, R() * 3, R() * 0.6], rough: 0.95, paint: grime(3, 0.6) });
  }
}

function towerParts(b, q) {
  const N = (n, lo = 4) => Math.max(q < 0.5 ? 3 : lo, Math.round(n * q)), pat = patina(1.1, 1, 0.9);
  const cy = 7.05, cz = 0.82, R = 2.05;
  // the great dial he wears: a broken ring behind the head with its numerals
  const a0 = -0.42, a1 = PI + 0.5;
  for (const [r, t, o] of [[R, 0.13, BRASS], [R - 0.42, 0.065, DARKBRASS]]) b.add(torus(r, t, N(30, 20), 4, a1 - a0).rotateZ(a0), { bone: 'chest', ...o, p: [0, cy, cz], paint: pat });
  b.add(surface(N(34, 16), 1, (u, v) => { const a = lerp(a0 + 0.08, a1 - 0.08, u), r = lerp(R - 0.4, R - 0.05, v); return [Math.cos(a) * r, cy + Math.sin(a) * r, cz + 0.07]; }, { closed: false, uvScale: [20, 1] }), { bone: 'chest', color: '#b8a684', tile: 'glaze', rough: 0.55, paint: grime(2.5, 0.45) });
  const ROM = [1, 2, 3, 2, 1, 2, 3, 4, 2, 1, 2, 3];
  for (let h = -1; h <= 7; h++) {
    const a = h * PI / 6, n = ROM[(h + 12) % 12];
    for (let j = 0; j < n; j++) { const aa = a + (j - (n - 1) / 2) * 0.045; b.add(boxy(0.02, 0.14, 0.03, 6, 2), { bone: 'chest', color: '#1c120c', rough: 0.6, p: [Math.cos(aa) * (R - 0.22), cy + Math.sin(aa) * (R - 0.22), cz], r: [0, 0, aa - PI / 2] }); }
    b.add(new THREE.ConeGeometry(0.11, 0.38, N(6, 4)), { bone: 'chest', ...DARKBRASS, p: [Math.cos(a) * (R + 0.26), cy + Math.sin(a) * (R + 0.26), cz], r: [0, 0, a - PI / 2], paint: pat });
  }
  for (const a of [0.25, 1.05, 2.0, 2.75]) b.add(rod(V(0, 6.3, cz + 0.05), V(Math.cos(a) * (R - 0.4), cy + Math.sin(a) * (R - 0.4), cz + 0.05), 0.06, 1, N(6, 4)), { bone: 'chest', ...IRON });
  // tower frame on his back
  for (const k of [-1, 1]) {
    b.add(boxy(0.17, 1.65, 0.17, N(8, 8), 6), { bone: 'chest', ...WOOD, p: [k * 1.2, 5.7, 0.92], r: [0, 0, -k * 0.09], paint: grime(2, 0.5) });
    b.add(rod(V(k * 1.2, 4.3, 0.92), V(-k * 0.5, 6.0, 0.98), 0.09, 1, N(6, 4)), { bone: 'chest', ...WOOD });
  }
  b.add(boxy(2.2, 0.15, 0.17, N(12, 8), 4), { bone: 'chest', ...WOOD, p: [0, 6.3, 0.95], r: [0, 0, 0.04], paint: grime(2, 0.5) });
  // the spire, snapped off and lodged over his left shoulder
  const spire = mat4([-1.92, 6.75, 0.55], [0.12, 0.3, 0.48]);
  const put = (g, o) => { g.applyMatrix4(spire); b.add(g, { bone: 'chest', ...o }); };
  put(loft([{ y: -0.05, rx: 0.68, rz: 0.68, e: 5 }, { y: 0.12, rx: 0.7, rz: 0.7, e: 5 }], { seg: N(16, 8), uvd: 2 }), { color: '#5a4a44', paint: grime(2, 0.5) });
  for (let i = 0; i < 5; i++) {
    const y = 0.1 + i * 0.3, r = 0.66 - i * 0.12;
    put(loft([{ y, rx: r + 0.09, rz: r + 0.09, e: 4 }, { y: y + 0.36, rx: r - 0.11, rz: r - 0.11, e: 4 }], { seg: N(20, 10), capA: false, capB: i === 4, uvd: 2, fold: (a) => 1 + 0.045 * Math.sin(a * 16 + i) }), { color: i % 2 ? '#2f3a52' : '#3a4664', tile: 'rib', rough: 0.55, paint: grime(3, 0.55) });
  }
  put(rod(V(0, 1.55, 0), V(0.02, 2.45, 0), 0.04, 1, 5), IRON);
  put(sphere(0.11, N(8, 6), 5).translate(0, 1.95, 0), { ...BRASS, paint: pat });
  put(torus(0.2, 0.03, N(12, 8), 4, PI * 1.5).translate(0, 2.4, 0), BRASS);
  // a broken gable with its lit-less window over the right shoulder
  b.add(boxy(0.5, 0.62, 0.3, N(10, 8), 5), { bone: 'chest', color: '#54403c', p: [2.0, 6.62, 0.78], r: [0, -0.25, -0.34], rough: 0.95, paint: grime(3, 0.5) });
  b.add(torus(0.2, 0.05, N(14, 8), 4), { bone: 'chest', ...IRON, p: [1.93, 6.66, 0.45], r: [0, -0.25, 0] });
  for (const k of [-1, 1]) b.add(boxy(0.56, 0.08, 0.4, N(10, 8), 4), { bone: 'chest', color: '#2f3a52', tile: 'rib', p: [2.2 + k * 0.26, 7.28 - k * 0.2, 0.78], r: [0, -0.25, -0.34 - k * 0.7], rough: 0.6 });
  // bells
  for (const [bone, p, s] of [['bellL', restOf('bellL'), 1], ['bellR', restOf('bellR'), 0.75]]) {
    b.add(rod(p.clone(), p.clone().add(V(0, -0.45 * s, 0)), 0.04, 1, 4), { bone, ...IRON });
    b.add(loft([{ y: p.y - 0.42 * s, x: p.x, z: p.z, rx: 0.1 * s }, { y: p.y - 0.55 * s, x: p.x, z: p.z, rx: 0.27 * s }, { y: p.y - 0.98 * s, x: p.x, z: p.z, rx: 0.33 * s }, { y: p.y - 1.17 * s, x: p.x, z: p.z, rx: 0.5 * s }], { seg: N(16, 8), sub: 2, capB: false, uvd: 2 }), { bone, ...BRASS, color: '#9a7434', paint: patina(1.6, 1.2, 0.8) });
    b.add(sphere(0.11 * s, N(8, 6), 5), { bone, ...IRON, p: [p.x, p.y - 1.2 * s, p.z] });
  }
}

function keeperHeadParts(b, q) {
  const N = (n, lo = 4) => Math.max(q < 0.5 ? 3 : lo, Math.round(n * q)), R = seeded(17);
  const skin = '#a2877a', H = HC;
  const at = (x, y, z) => [H.x + x, H.y + y, H.z + z];
  b.add(headGeo(q), { bone: 'head', color: skin, tile: 'skin', rough: 0.66, paint: (x, y, z, c) => {
    const lx = x - H.x, ly = y - H.y;
    c.multiplyScalar(0.9 + 0.14 * nz(x * 6, y * 6, z * 6));
    c.lerp(col('#6a4a52'), 0.45 * g2d(Math.abs(lx), ly, 0.25, -0.01, 0.16, 0.12) + 0.35 * g2d(Math.abs(lx), ly, 0.34, -0.4, 0.14, 0.14));
    if (ly < -0.3 && z < H.z) c.lerp(col('#7a706e'), 0.38 * smooth(-0.3, -0.5, ly));
    if (lx < 0.02) { // the clock half: skin turning to scorched brass
      const d = Math.hypot(lx - DIAL_C.x, ly - DIAL_C.y);
      c.lerp(col('#5a3c22'), smooth(0.82, 0.48, d + nz2(x * 3, y * 3, z * 3) * 0.14));
    }
  } });
  // human ear and ridge of the upper lid
  b.add(blob(0.07, 0.17, 0.12, { w: N(10, 6), h: N(8, 6) }), { bone: 'head', color: skin, tile: 'skin', p: at(HRX - 0.02, -0.08, 0.1) });
  b.add(torus(0.075, 0.025, N(10, 6), 4, PI * 1.4), { bone: 'head', color: '#8a6456', p: at(HRX + 0.045, -0.08, 0.09), r: [0, PI / 2, 0.4] });
  const lid = []; for (let i = 0; i <= 8; i++) { const x = 0.11 + i * 0.035, y = 0.085 + Math.sin(i / 8 * PI) * 0.04 - (i / 8) * 0.045; lid.push(V(...at(x, y, headZ(x, y) - 0.012))); }
  b.add(tube(lid, [0.008, 0.028, 0.026, 0.008], { seg: N(10, 6), sides: N(5, 4) }), { bone: 'head', color: '#a87e6c', tile: 'skin' });
  // bushy brow, inner end raised in grief
  const brow = [[0.07, 0.3], [0.19, 0.275], [0.34, 0.24], [0.49, 0.14]].map(([x, y]) => V(...at(x, y, headZ(x, y) - 0.025)));
  b.add(tube(brow, [0.02, 0.052, 0.04, 0.002], { seg: N(10, 6), sides: N(6, 4), flat: 1.2 }), { bone: 'head', color: '#cfc8c0', tile: 'hair' });
  for (let i = 0; i < 4; i++) { const x = 0.17 + i * 0.09, y = 0.27 - i * 0.032; b.add(tube([V(...at(x, y, headZ(x, y) - 0.03)), V(...at(x + 0.08, y + 0.075 - i * 0.012, headZ(x, y) - 0.09))], [0.018, 0.001], { seg: 2, sides: 3 }), { bone: 'head', color: '#e0dad2', tile: 'hair' }); }
  // long old nose
  const bridge = [[0.06, 0.12, -0.01], [0.055, -0.01, 0.035], [0.06, -0.16, 0.085], [0.055, -0.23, 0.04]].map(([x, y, dz]) => V(...at(x, y, headZ(x, y) - dz + 0.04)));
  b.add(tube(bridge, [0.042, 0.062, 0.1, 0.045], { seg: 8, sides: 8 }), { bone: 'head', color: '#a4857a', tile: 'skin', paint: (x, y, z, c) => c.lerp(col('#8a5a56'), smooth(H.y - 0.1, H.y - 0.24, y) * 0.5) });
  // nostril
  b.add(blob(0.045, 0.028, 0.035, { w: N(8, 6), h: 5 }), { bone: 'head', color: '#a87c6a', tile: 'skin', p: at(0.13, -0.225, headZ(0.13, -0.225) - 0.02) });
  // great drooping moustache
  const white = '#bdb7b0';
  const tache = (path, r, o = {}) => b.add(tube(path.map(([x, y, dz]) => V(...at(x, y, headZ(x, y) - dz))), r, { seg: 8, sides: q < 0.5 ? 4 : 5, flat: 1.3, uvd: 3 }), { bone: 'head', color: white, tile: 'hair', rough: 0.6, paint: grime(5, 0.7), ...o });
  for (const k of [-1, 1]) {
    tache([[k * 0.015, -0.315, 0.05], [k * 0.15, -0.34, 0.075], [k * 0.3, -0.45, 0.05], [k * 0.38, -0.62, 0.05], [k * 0.47, -0.7, 0.04]], [0.04, 0.085, 0.062, 0.035, 0.002]);
    tache([[k * 0.03, -0.34, 0.075], [k * 0.14, -0.4, 0.08], [k * 0.22, -0.55, 0.05], [k * 0.23, -0.72, 0.02]], [0.03, 0.052, 0.035, 0.002]);
    tache([[k * 0.08, -0.31, 0.05], [k * 0.26, -0.37, 0.04], [k * 0.42, -0.4, 0.04], [k * 0.53, -0.34, 0.06]], [0.028, 0.034, 0.016, 0.001]);
  }
  // under-lip and jaw: the lower lip and a tuft of beard
  b.add(tube([[-0.12, -0.49], [0, -0.475], [0.12, -0.49]].map(([x, y]) => V(...at(x, y, headZ(x, y) - 0.012))), [0.012, 0.028, 0.012], { seg: N(8, 4), sides: N(6, 4) }), { bone: 'head', color: '#74473f', tile: 'skin' });
  b.add(blob(0.14, 0.09, 0.06, { w: N(12, 8), h: N(9, 6), deform: (p, u, v) => { const n = 1 + 0.14 * Math.sin(u * TAU * 9) * Math.sin(v * PI * 3); return [p[0] * n, p[1] * (p[1] < 0 ? n * 1.3 : 1), p[2]]; } }), { bone: 'head', color: '#77716c', tile: 'hair', p: at(0.02, -0.68, headZ(0.02, -0.68) + 0.01), paint: grime(6, 0.6) });
  // thinning crown, wild white sides and back
  const hp = (az, el, lift) => { const ce = Math.cos(el); return V(H.x + Math.sin(az) * ce * (HRX + lift), H.y + Math.sin(el) * (HRY + lift), H.z - Math.cos(az) * ce * (HRZ + lift)); };
  const lock = (pts, r, c = '#a9a39d') => b.add(tube(pts.map(p => hp(...p)), [r * 0.7, r, r * 0.6, 0.002], { seg: 4, sides: 4, flat: 1.4, uvd: 3 }), { bone: 'head', color: c, tile: 'hair', rough: 0.7, paint: grime(5, 0.55) });
  for (const k of [-1, 1]) for (const [az, el, rx, ry] of [[1.6, 0.2, 0.2, 0.26], [2.25, 0.05, 0.24, 0.3], [2.85, -0.05, 0.24, 0.3]]) {
    const p = hp(k * az, el, 0.05);
    b.add(blob(rx, ry, rx, { w: N(9, 7), h: N(7, 6), deform: (v, u, w) => { const f = 1 + 0.22 * Math.sin(u * TAU * 4 + w * 7) * Math.sin(w * PI * 3); return [v[0] * f, v[1] * f, v[2] * f]; } }), { bone: 'head', color: '#8f8984', tile: 'hair', p: p.toArray(), paint: grime(5, 0.55) });
  }
  const n = N(42, 26);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), az = lerp(1.22, TAU - 1.22, t), back = Math.cos(az) < -0.6;
    const k = Math.sin(az) >= 0 ? 1 : -1, el = lerp(-0.2, 0.7, R()), out = 0.22 + R() * 0.24 + (back ? 0 : 0.1);
    const lift = (R() - 0.42) * 0.3, sweep = 0.15 + R() * 0.2;
    lock([[az - k * 0.15, el + 0.2, 0.02], [az + k * sweep * 0.3, el + 0.08, 0.13 + R() * 0.06], [az + k * sweep * 0.8, el - 0.1 + lift * 0.4, out * 0.8], [az + k * sweep, el - 0.22 + lift, out]], (0.048 + R() * 0.03) * (q < 1 ? 1.25 : 1), i % 4 === 0 ? '#c4bfb8' : i % 4 === 2 ? '#7e7874' : '#a29c96');
  }
  for (let i = 0; i < 7; i++) { const a = -0.3 + i * 0.17; lock([[a, 1.25, -0.01], [a - 0.5, 1.45, 0.07], [PI - a * 0.6, 1.2, 0.1 + R() * 0.08], [PI - a, 0.95, 0.24]], 0.014, '#b8b2ac'); }
  // the dial: bezel, rivets, seam plates and a cracked brow piece
  const dm = mat4(at(DIAL_C.x, DIAL_C.y, DIAL_C.z), [0, DIAL_TILT, 0]);
  const put = (g, o) => { g.applyMatrix4(dm); b.add(g, { bone: 'head', ...o }); };
  const pat = patina(3, 0.9, 0.8);
  put(torus(DIAL_R + 0.015, 0.05, N(28, 18), 4), { ...BRASS, paint: pat });
  put(torus(DIAL_R + 0.085, 0.024, N(22, 14), 3, TAU * 0.8).rotateZ(1.3).translate(0, 0, 0.07), { ...DARKBRASS, paint: pat });
  put(loft([{ y: 0, rx: DIAL_R + 0.02 }, { y: 0.2, rx: DIAL_R * 0.7 }], { seg: N(18, 12), capA: false, capB: false, uvd: 2 }).rotateX(PI / 2).translate(0, 0, 0.012), { ...DARKBRASS, paint: pat });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; put(sphere(0.022, 5, 3).translate(Math.cos(a) * (DIAL_R + 0.02), Math.sin(a) * (DIAL_R + 0.02), -0.052), { ...BRASS, color: '#e8c070' }); }
  put(cog(0.17, N(14, 10), 0.06, { hole: 0.35 }).translate(-0.26, -0.45, 0.03), { ...BRASS, paint: pat });
  put(cog(0.11, 10, 0.05, { hole: 0.3 }).translate(-0.07, -0.55, 0.0), { ...DARKBRASS, paint: pat });
  put(cog(0.13, 11, 0.05, { hole: 0.35 }).translate(-0.34, 0.4, 0.05), { ...DARKBRASS, paint: pat });
  // jagged brass plates stitched where the flesh stops
  const seam = [[0.02, 0.66], [-0.015, 0.52], [0.065, 0.4], [0.03, 0.25], [0.04, -0.36], [-0.02, -0.5], [0.0, -0.66]];
  for (const part of [seam.slice(0, 4), seam.slice(4)]) {
    const pts = part.map(([x, y]) => V(...at(x, y, headZ(x, y) - 0.008)));
    b.add(tube(pts, 0.022, { seg: N(10, 6), sides: 4 }), { bone: 'head', ...DARKBRASS, paint: pat });
  }
  for (const [x, y] of seam) b.add(sphere(0.022, 5, 3), { bone: 'head', ...BRASS, p: at(x - 0.02, y, headZ(x - 0.02, y) - 0.025) });
  // wheels working inside the broken temple
  b.add(cog(0.2, N(16, 10), 0.08, { hole: 0.4, spokes: 4 }), { bone: 'head', ...BRASS, p: at(-HRX + 0.0, 0.16, 0.06), r: [0, PI / 2, 0], paint: pat });
  b.add(cog(0.12, 10, 0.07, { hole: 0.35 }), { bone: 'head', ...DARKBRASS, p: at(-HRX - 0.02, -0.13, -0.02), r: [0, PI / 2, 0.3], paint: pat });
  // clock hands on the dial face (their own bones turn them about the dial axis)
  const hand = (bone, len, w) => {
    const sh = new THREE.Shape(); [[-w * 0.5, -0.1], [w * 0.5, -0.1], [w * 0.35, len * 0.55], [w * 1.25, len * 0.68], [0, len], [-w * 1.25, len * 0.68], [-w * 0.35, len * 0.55]].forEach((p, i) => i ? sh.lineTo(...p) : sh.moveTo(...p));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: false }); g.translate(0, 0, bone === 'hMin' ? -0.082 : -0.062);
    put(g, { bone, color: '#1a0e08', metal: 0.6, rough: 0.35 });
  };
  hand('hHour', DIAL_R * 0.56, 0.05); hand('hMin', DIAL_R * 0.86, 0.036);
  put(sphere(0.05, N(9, 6), 5).translate(0, 0, -0.09), { bone: 'head', ...BRASS });
}

function keeperTorsoParts(b, q) {
  const N = (n, lo = 4) => Math.max(q < 0.5 ? 3 : lo, Math.round(n * q)), R = seeded(5), pat = patina(1.3, 0.9, 1);
  const skin = '#a2877a';
  // shirt and waistcoat, both torn open
  b.add(shell(N(28, 18), N(16, 12), 3.3, 6.62, 1.0, (v) => 0.1 + 0.72 * Math.sin(clamp(v * 1.1 - 0.08, 0, 1) * PI) ** 0.8, 0.09), { tile: 'stripe', color: '#6e7482', skin: torsoSkin, paint: (x, y, z, c) => {
    c.multiplyScalar(0.5 + 0.3 * smooth(3.3, 6.2, y) + 0.14 * nz(x * 2.5, y * 2.5, z * 2.5) + 0.12 * Math.sin(x * 9 + Math.sin(y * 6) * 1.5) * Math.sin(y * 2.3));
    const s = nz2(x, y, z); if (s > 0.3) c.lerp(col('#4a3020'), (s - 0.3) * 1.1);
  } });
  b.add(shell(N(22, 16), N(11, 10), 3.42, 5.92, 1.055, (v) => 0.16 + 0.9 * smooth(0.12, 0.85, v), 0.06, 0.02), { tile: 'wool', color: '#5e2f30', skin: torsoSkin, paint: (x, y, z, c) => c.multiplyScalar(0.72 + 0.4 * smooth(3.4, 5.8, y) + 0.14 * nz(x * 4, y * 4, z * 4)) });
  // gold piping along the torn waistcoat edges
  for (const k of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 8; i++) { const v = i / 8, y = lerp(3.5, 5.9, v), [rx, rz, z] = torsoAt(y), a = k * (0.16 + 0.9 * smooth(0.12, 0.85, v)); pts.push(V(Math.sin(a) * rx * 1.075, y, -Math.cos(a) * rz * 1.075 + z)); }
    b.add(tube(pts, 0.03, { seg: N(20, 10), sides: 4 }), { color: '#a07c38', metal: 0.5, rough: 0.45, skin: torsoSkin });
    if (k < 0) for (const i of [0, 1, 2]) { const p = pts[i]; b.add(sphere(0.085, N(10, 6), N(7, 4)), { ...BRASS, color: '#d8ac54', skin: torsoSkin, p: [p.x - 0.09, p.y + 0.04, p.z - 0.03] }); }
  }
  b.add(tube([[-0.36, 4.0, -0.63], [0.02, 3.55, -0.73], [0.5, 3.9, -0.62]], 0.028, { seg: N(16, 10), sides: 4 }), { ...BRASS, skin: torsoSkin });
  b.add(sphere(0.14, N(12, 8), N(8, 6)), { ...BRASS, skin: torsoSkin, p: [0.53, 3.9, -0.62], s: [1, 1, 0.5] });
  // collar flaps
  for (const k of [-1, 1]) b.add(new THREE.ConeGeometry(0.26, 0.55, 3).scale(1, 1, 0.22), { bone: 'chest', color: '#a6a5a8', tile: 'weave', p: [k * 0.5, 6.34, -0.6], r: [0.45, k * 0.45, PI + k * 0.55], paint: grime(3, 0.6) });
  // brass spine and ribcage
  for (let i = 0; i < 9; i++) {
    const y = 3.4 + i * 0.34;
    b.add(loft([{ y, z: 0.36, rx: 0.22, rz: 0.17 }, { y: y + 0.12, z: 0.36, rx: 0.25, rz: 0.2 }, { y: y + 0.22, z: 0.36, rx: 0.17, rz: 0.13 }], { seg: N(8, 6), uvd: 2, capA: false, capB: false }), { ...DARKBRASS, skin: torsoSkin, paint: pat });
  }
  for (let i = 0; i < 6; i++) for (const k of [-1, 1]) {
    const y = 4.1 + i * 0.36, [rx, rz, z] = torsoAt(y), broken = (k < 0 && i === 2) || (k > 0 && i === 1);
    const pts = [], end = broken ? 0.55 : 1;
    for (let j = 0; j <= 6; j++) { const t = j / 6 * end, a = PI - t * (PI - 0.3 - (i === 0 ? 0.25 : 0)); pts.push(V(k * Math.sin(a) * rx * 0.86, y + 0.16 - t * t * 0.34, -Math.cos(a) * rz * 0.86 + z)); }
    b.add(tube(pts, [0.085, 0.075, 0.06, broken ? 0.02 : 0.045], { seg: N(8, 6), sides: N(5, 4), uvd: 2 }), { ...BRASS, skin: torsoSkin, paint: pat });
  }
  for (const k of [-1, 1]) b.add(tube([[k * 0.42, 6.0, -0.64], [k * 0.34, 5.2, -0.66], [k * 0.3, 4.5, -0.55]], [0.075, 0.06, 0.035], { seg: N(8, 5), sides: N(7, 5) }), { ...BRASS, skin: torsoSkin, paint: pat });
  // movement plate deep in the chest
  b.add(boxy(0.75, 0.95, 0.05, N(12, 8), 6, 4), { bone: 'chest', color: '#241610', metal: 0.5, rough: 0.6, p: [0, 5.05, 0.34], paint: grime(4, 0.5) });
  for (let i = 0; i < 5; i++) b.add(rod(V(-0.55 + i * 0.27, 4.25, 0.24), V(-0.55 + i * 0.27 + (R() - 0.5) * 0.3, 5.95, 0.26), 0.022, 1, 4), { bone: 'chest', ...DARKBRASS });
  // pendulum heart: rod, heart-shaped cage, glowing core is in the glow mesh
  const P0 = restOf('pend');
  b.add(rod(P0.clone(), V(P0.x, 5.08, P0.z - 0.06), 0.035, 1, N(6, 4)), { bone: 'pend', ...BRASS });
  b.add(sphere(0.09, N(8, 6), 5), { bone: 'pend', ...DARKBRASS, p: P0.toArray() });
  const heart = (s, z) => { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24 * TAU; pts.push(V(P0.x + 16 * Math.sin(t) ** 3 * s, 4.7 + (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s, z)); } return pts; };
  b.add(tube(heart(0.027, P0.z - 0.08), 0.052, { seg: N(26, 20), sides: N(5, 4) }), { bone: 'pend', ...BRASS, color: '#d0a050', paint: pat });
  b.add(tube(heart(0.019, P0.z - 0.19), 0.022, { seg: N(20, 16), sides: 3 }), { bone: 'pend', ...DARKBRASS });
  // neck: sinew, pistons, stacked collar
  b.add(loft([{ y: 6.35, rx: 0.42, rz: 0.36 }, { y: 6.75, rx: 0.27, rz: 0.25, z: -0.14 }, { y: 7.25, rx: 0.3, rz: 0.27, z: -0.3 }], { seg: N(16, 10), sub: 2, uvd: 2, fold: (a) => 1 + 0.1 * Math.sin(a * 7) }), { color: skin, tile: 'skin', skin: (x, y) => ['neck', 'head', smooth(6.75, 7.1, y)], paint: grime(4, 0.7) });
  for (const k of [-1, 1]) {
    b.add(rod(V(k * 0.5, 6.4, -0.05), V(k * 0.3, 7.05, -0.28), 0.07, 1, N(8, 5)), { bone: 'neck', ...IRON });
    b.add(rod(V(k * 0.37, 6.8, -0.19), V(k * 0.26, 7.2, -0.36), 0.045, 1, N(8, 5)), { bone: 'neck', ...BRASS });
  }
  b.add(torus(0.42, 0.075, N(24, 14), N(6, 4)), { bone: 'chest', ...BRASS, p: [0, 6.55, -0.02], r: [PI / 2 - 0.2, 0, 0], paint: pat });
  // ribbed bellows joining the movement column to the waist, so he can lunge without coming apart
  b.add(loft([2.35, 2.55, 2.75, 2.95, 3.15, 3.3].map((y, i) => ({ y, rx: i % 2 ? 0.74 : 0.6, rz: i % 2 ? 0.6 : 0.48 })), { seg: N(16, 10), capA: false, capB: false, uvd: 2 }), { ...IRON, skin: (x, y) => ['root', 'waist', smooth(2.4, 3.1, y)], paint: pat });
  // waist drum that hides the pivot
  b.add(loft([{ y: 2.98, rx: 0.86, rz: 0.68 }, { y: 3.1, rx: 0.98, rz: 0.78 }, { y: 3.42, rx: 0.9, rz: 0.72 }, { y: 3.55, rx: 0.7, rz: 0.56 }], { seg: N(26, 12), uvd: 2 }), { bone: 'waist', ...DARKBRASS, paint: pat });
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.add(sphere(0.06, 4, 2), { bone: 'waist', ...BRASS, color: '#e0b868', p: [Math.sin(a) * 0.975, 3.2, -Math.cos(a) * 0.775] }); }
}

function keeperArmParts(b, q) {
  const N = (n, lo = 4) => Math.max(q < 0.5 ? 3 : lo, Math.round(n * q)), R = seeded(23), pat = patina(1.3, 1, 1);
  const skin = '#b08a76';
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const x = k * SHX, ey = SHY - ARM_A, wy = ey - ARM_F;
    const sk = (px, y) => ['sh' + S, 'el' + S, smooth(ey + 0.12, ey - 0.12, y)];
    // shoulder: gear housing capped by a torn sleeve
    b.add(blob(0.55, 0.52, 0.55, { w: N(12, 10), h: N(9, 8), uvd: 2 }), { bone: 'sh' + S, color: '#80848e', tile: 'weave', p: [x - k * 0.08, SHY + 0.02, 0], paint: grime(3, 0.55) });
    b.add(loft([[SHY + 0.1, 0.46], [SHY - 0.5, 0.4], [SHY - 1.25, 0.29], [ey + 0.35, 0.34]].map(([y, r]) => ({ y, x, rx: r })), { seg: N(13, 10), sub: 2, uvd: 2, capA: false, capB: false, fold: (a, y) => 1 + 0.08 * Math.sin(a * 5 + y * 7) + 0.05 * Math.sin(a * 11 - y * 13) }), { color: '#727886', tile: 'stripe', bone: 'sh' + S, paint: (px, y, z, c) => { c.multiplyScalar(0.72 + 0.28 * smooth(ey, SHY, y)); const s = nz2(px * 1.4, y * 1.4, z * 1.4); if (s > 0.25) c.lerp(col('#4a3020'), (s - 0.25) * 1.2); } });
    b.add(torus(0.34, 0.11, N(16, 12), N(5, 4)), { bone: 'sh' + S, color: '#9a9ea8', tile: 'rib', p: [x, ey + 0.36, 0], r: [PI / 2 + 0.08, 0, 0], paint: grime(3, 0.6) });
    b.add(torus(0.32, 0.07, N(14, 10), 4), { bone: 'sh' + S, color: '#80848e', tile: 'rib', p: [x, ey + 0.55, 0], r: [PI / 2 - 0.12, 0, 0] });
    b.add(loft([[ey + 0.42, 0.25], [ey + 0.05, 0.22]].map(([y, r]) => ({ y, x, rx: r })), { seg: N(12, 8), uvd: 2 }), { color: skin, tile: 'skin', bone: 'sh' + S, paint: grime(4, 0.7) });
    // elbow
    b.add(sphere(0.3, N(9, 8), N(7, 6)), { bone: 'el' + S, ...DARKBRASS, p: [x, ey, 0], paint: pat });
    for (const d of [-1, 1]) b.add(cog(0.3, N(14, 10), 0.09, { hole: 0.35 }), { bone: 'el' + S, ...BRASS, p: [x + d * 0.31, ey, 0], r: [0, PI / 2, 0], paint: pat });
    // forearm: heavy brass sleeve with bands and pistons
    b.add(loft([[ey - 0.16, 0.26], [ey - 0.5, 0.42], [ey - 1.3, 0.35], [ey - 1.95, 0.27], [wy + 0.08, 0.3]].map(([y, r]) => ({ y, x, rx: r, rz: r * 1.04, e: 2.6 })), { seg: N(12, 10), sub: 2, uvd: 2, capA: false, capB: false }), { bone: 'el' + S, ...BRASS, paint: pat });
    for (const [y, r] of [[ey - 0.4, 0.43], [ey - 1.0, 0.405], [ey - 1.95, 0.3]]) {
      b.add(torus(r, 0.055, N(14, 10), 3), { bone: 'el' + S, ...DARKBRASS, p: [x, y, 0], r: [PI / 2, 0, 0], paint: pat });
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + R(); b.add(sphere(0.04, 4, 3), { bone: 'el' + S, ...BRASS, color: '#e8c070', p: [x + Math.sin(a) * (r + 0.045), y, Math.cos(a) * (r + 0.045)] }); }
    }
    for (const [dx, dz] of [[k * 0.47, 0.1], [-k * 0.2, -0.45], [-k * 0.1, 0.46]]) {
      b.add(rod(V(x + dx * 0.72, ey - 0.12, dz * 0.72), V(x + dx, ey - 0.95, dz), 0.085, 1, N(8, 5)), { bone: 'el' + S, ...IRON, paint: pat });
      b.add(rod(V(x + dx, ey - 0.95, dz), V(x + dx * 0.8, wy + 0.2, dz * 0.8), 0.048, 1, N(7, 5)), { bone: 'el' + S, color: '#c8ccd4', metal: 0.95, rough: 0.2 });
      b.add(sphere(0.095, N(8, 5), 5), { bone: 'el' + S, ...BRASS, p: [x + dx, ey - 0.95, dz] });
    }
    buildHand(b, S, k, mat4([x, wy, 0]), 'ha' + S, { q });
  }
}

function keeperGeo(q) {
  const b = new Builder(KEEPER_DEFS);
  skirtParts(b, q); towerParts(b, q); keeperTorsoParts(b, q); keeperArmParts(b, q); keeperHeadParts(b, q);
  return b.build();
}

// emissive bits: heart core, damage cracks, sparks
function keeperGlowGeo(q) {
  const b = new Builder(KEEPER_DEFS), P0 = restOf('pend'), R = seeded(71);
  const N = (n, lo = 4) => Math.max(q < 0.5 ? 3 : lo, Math.round(n * q));
  const core = blob(0.3, 0.3, 0.14, { w: N(16, 10), h: N(12, 8), deform: (p) => { const tx = p[0] / 0.3, ty = p[1] / 0.3; return [p[0] * (1 - 0.35 * Math.max(0, -ty)), p[1] + 0.09 * Math.abs(tx) - (ty < 0 ? 0.06 * ty * ty : 0), p[2]]; } });
  b.add(core, { bone: 'pend', color: '#c8481c', emit: 1.3, p: [P0.x, 4.7, P0.z - 0.09], paint: (x, y, z, c) => c.lerp(col('#ffb45a'), smooth(0.24, 0.02, Math.hypot(x, y - 4.73))) });
  b.add(torus(0.1, 0.014, N(14, 10), 4), { bone: 'pend', color: '#ffe0a0', emit: 1.6, p: [P0.x, 4.72, P0.z - 0.235] });
  for (const a of [0, 2.1, 4.2]) b.add(rod(V(P0.x, 4.72, P0.z - 0.24), V(P0.x + Math.sin(a) * 0.085, 4.72 + Math.cos(a) * 0.085, P0.z - 0.24), 0.008, 1, 3), { bone: 'pend', color: '#ffe0a0', emit: 1.4 });
  // cracks that open as he is damaged
  const crack = (bone, pts, w) => b.add(tube(pts, [0.008, w * 1.9, w * 1.3, 0.006], { seg: N(10, 6), sides: 3, uvd: 2 }), { bone, color: '#ff8020', emit: 1.9 });
  const onShell = (a, y, k = 1.11) => { const [rx, rz, z] = torsoAt(y); return V(Math.sin(a) * rx * k, y, -Math.cos(a) * rz * k + z); };
  const jag = (a, y, da, dy, n = 6) => { const p = []; for (let i = 0; i <= n; i++) p.push(onShell(a + da * i / n + (i % 2 ? 0.07 : -0.05), y + dy * i / n + (R() - 0.5) * 0.08)); return p; };
  crack('dmg1', jag(-1.15, 5.9, -0.3, -1.3), 0.035); crack('dmg1', jag(1.3, 4.5, 0.5, 0.7), 0.03); crack('dmg1', jag(-1.3, 5.3, -0.55, 0.1, 4), 0.022);
  crack('dmg2', jag(1.05, 6.0, 0.45, -0.9), 0.045); crack('dmg2', jag(-1.0, 4.4, -0.7, -0.6), 0.04); crack('dmg2', jag(2.0, 5.8, 0.6, -1.4), 0.04); crack('dmg2', jag(-2.3, 5.5, -0.5, -1.2), 0.035);
  for (const [S, k] of [['L', -1], ['R', 1]]) { // split seams down the brass forearms
    const x = k * SHX, ey = SHY - ARM_A, pts = [0, 1, 2, 3, 4, 5].map(i => V(x + (i % 2 ? 0.09 : -0.07), ey - 0.35 - i * 0.24, -lerp(0.47, 0.33, i / 5) - 0.01));
    b.add(tube(pts, [0.008, 0.05, 0.035, 0.006], { seg: N(8, 5), sides: 3, uvd: 2 }), { bone: 'crk' + S, color: '#ff8020', emit: 1.9 });
  }
  // spark bursts
  for (let j = 0; j < 3; j++) {
    const o = restOf('spk' + j);
    for (let i = 0; i < 11; i++) {
      const d = V(R() - 0.5, R() - 0.4, -R() * 0.6).normalize(), r0 = 0.08 + R() * 0.2, r1 = r0 + 0.3 + R() * 0.7;
      b.add(tube([o.clone().addScaledVector(d, r0), o.clone().addScaledVector(d, r1)], [0.055, 0.003], { seg: 1, sides: 3 }), { bone: 'spk' + j, color: i % 3 ? '#ffc860' : '#fff0c0', emit: 2.4 });
    }
  }
  return b.build();
}

// ---------------- painted faces
const line = (g, pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); };
const disc = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
// canvas covers head x +0.6..-0.6 (left to right) and y +0.48..-0.72
const FX = (x) => 256 - (x + 0.6) / 1.2 * 256, FY = (y) => (0.48 - y) / 1.2 * 256;
function drawHumanHalf(g, expr, level, blink) {
  g.clearRect(0, 0, 256, 256); g.lineCap = 'round'; g.lineJoin = 'round';
  const ex = FX(0.245), ey = FY(0.035), rage = expr === 'rage', soft = expr === 'soft', blind = expr === 'blind', closed = expr === 'closed';
  // socket shadow and bags
  const sh = g.createRadialGradient(ex, ey, 4, ex, ey, 46); sh.addColorStop(0, 'rgba(60,25,40,0.7)'); sh.addColorStop(1, 'rgba(60,25,40,0)'); g.fillStyle = sh; g.fillRect(ex - 48, ey - 48, 96, 96);
  // eye
  const rx = 36, ry = rage ? 23 : soft ? 17 : 20;
  const shape = () => { g.beginPath(); g.moveTo(ex - rx, ey + (rage ? -2 : 7)); g.quadraticCurveTo(ex - 4, ey - ry * 1.35, ex + rx, ey + (rage ? 6 : -3)); g.quadraticCurveTo(ex + 4, ey + ry * 1.15, ex - rx, ey + (rage ? -2 : 7)); g.closePath(); };
  if (closed || blink) {
    line(g, [[ex - rx, ey + 6], [ex - 14, ey + 12], [ex + 6, ey + 12], [ex + rx, ey + 2]], 6, '#3a2226');
    for (let i = 0; i < 5; i++) line(g, [[ex - 20 + i * 10, ey + 12], [ex - 24 + i * 11, ey + 19]], 2, '#3a2226');
  } else {
    g.save(); shape(); g.clip();
    g.fillStyle = blind ? '#c4c8d0' : rage ? '#ffd8c0' : '#f0e8e2'; g.fillRect(ex - 40, ey - 30, 80, 60);
    const iy = ey + (soft ? 3 : 0), ir = rage ? 12 : 16;
    const gr = g.createRadialGradient(ex, iy, 1, ex, iy, ir); gr.addColorStop(0, blind ? '#aab4c4' : '#8fb0c4'); gr.addColorStop(0.7, blind ? '#7a8494' : '#3c5260'); gr.addColorStop(1, '#141014');
    disc(g, ex, iy, ir, ir, gr);
    if (!blind) { disc(g, ex, iy, rage ? 3 : 6, rage ? 3 : 6, '#05040a'); disc(g, ex - 4.5, iy - 4.5, 3.6, 3.6, '#fff'); disc(g, ex + 5, iy + 4, 1.8, 1.8, '#dfe8ff'); }
    if (rage) for (let i = 0; i < 5; i++) line(g, [[ex - 30 + i * 2, ey - 10 + i * 6], [ex - 14, ey - 4 + i * 3]], 1.4, '#b83028');
    g.fillStyle = 'rgba(60,30,36,0.35)'; g.fillRect(ex - 40, ey - 30, 80, 24);
    g.restore();
    g.strokeStyle = '#3a2226'; g.lineWidth = 4.5; shape(); g.stroke();
    // heavy lid
    g.strokeStyle = '#4a2c2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(ex - rx - 4, ey - (rage ? 14 : 2)); g.quadraticCurveTo(ex - 2, ey - ry * 1.9, ex + rx + 4, ey - (rage ? 4 : 14)); g.stroke();
    line(g, [[ex - rx + 4, ey + ry * 0.75], [ex, ey + ry * 0.95], [ex + rx - 6, ey + ry * 0.55]], 2.5, 'rgba(190,80,80,0.75)');
  }
  g.strokeStyle = 'rgba(70,35,45,0.6)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(ex - 28, ey + 19); g.quadraticCurveTo(ex, ey + 35, ex + 28, ey + 15); g.stroke();
  g.strokeStyle = 'rgba(90,45,45,0.4)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(ex - 22, ey + 30); g.quadraticCurveTo(ex, ey + 46, ex + 24, ey + 26); g.stroke();
  // crow's feet, forehead furrows, frown line
  for (const [a, b] of [[-10, -6], [0, 3], [6, 14]]) line(g, [[ex - rx - 7, ey + a * 0.5 + 5], [ex - rx - 20, ey + b]], 2.2, 'rgba(80,40,40,0.55)');
  for (const [y, w] of [[0.36, 2.6], [0.42, 2.2]]) line(g, [[FX(0.46), FY(y - 0.04)], [FX(0.3), FY(y - 0.005)], [FX(0.14), FY(y + 0.02)], [FX(0.03), FY(y - 0.005)]], w, 'rgba(85,45,40,0.5)');
  line(g, [[FX(0.05), FY(0.24)], [FX(0.075), FY(0.14)]], 3, 'rgba(75,35,35,0.6)');
  // fold from nose to mouth, downturned corner
  line(g, [[FX(0.1), FY(-0.22)], [FX(0.19), FY(-0.34)], [FX(0.24), FY(-0.5)]], 3.5, 'rgba(85,40,40,0.55)');
  if (rage) { g.fillStyle = '#1c0608'; g.beginPath(); g.moveTo(128, FY(-0.4)); g.quadraticCurveTo(FX(0.2), FY(-0.38), FX(0.2), FY(-0.56)); g.quadraticCurveTo(FX(0.1), FY(-0.68), 128, FY(-0.66)); g.fill(); g.fillStyle = '#d8ccb0'; for (let i = 0; i < 3; i++) g.fillRect(132 - 40 + i * 12, FY(-0.425), 9, 11); }
  else line(g, [[128, FY(-0.43)], [FX(0.11), FY(-0.435)], [FX(0.19), FY(-0.49)], [FX(0.21), FY(-0.54)]], 5, '#5a2a2a');
  // tear
  if (soft || closed) { g.strokeStyle = 'rgba(190,215,255,0.6)'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(ex + 6, ey + 14); g.bezierCurveTo(ex - 4, ey + 40, ex - 14, ey + 52, ex - 12, ey + 82); g.stroke(); disc(g, ex - 12, ey + 86, 4.5, 6, 'rgba(225,238,255,0.95)'); }
  // age spots and damage cracks
  const R = seeded(3); for (let i = 0; i < 26; i++) disc(g, R() * 120, 20 + R() * 190, 1 + R() * 2.4, 1 + R() * 2, 'rgba(110,60,45,0.22)');
  if (level > 0) line(g, [[120, 8], [104, 34], [108, 50], [86, 58], [80, 74]], 3, 'rgba(30,10,8,0.85)');
  if (level > 1) { line(g, [[108, 50], [124, 70], [112, 88]], 2.4, 'rgba(30,10,8,0.85)'); line(g, [[20, 136], [44, 150], [40, 170], [60, 190]], 3, 'rgba(30,10,8,0.85)'); line(g, [[86, 58], [64, 52], [54, 34]], 2, 'rgba(30,10,8,0.8)'); }
  if (level > 2) { line(g, [[104, 34], [70, 22], [36, 40]], 2.6, '#ffa040'); line(g, [[44, 150], [22, 160], [10, 186]], 3, '#ffa040'); line(g, [[80, 74], [58, 82], [30, 76]], 2.2, '#ffa040'); }
}
const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
function drawDial(g, level, size = 512, mood = 0) {
  const s = size / 512; g.save(); g.scale(s, s); g.lineCap = 'round';
  const gr = g.createRadialGradient(256, 256, 10, 256, 256, 256);
  gr.addColorStop(0, mood ? '#e8dcc4' : '#fff0c0'); gr.addColorStop(0.55, mood ? '#c8b896' : '#f4c870'); gr.addColorStop(1, mood ? '#7a6648' : '#8a4c1c');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#2a1408'; g.lineWidth = 7; for (const r of [240, 170]) { g.beginPath(); g.arc(256, 256, r, 0, TAU); g.stroke(); }
  g.lineWidth = 4; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; line(g, [[256 + Math.sin(a) * 240, 256 - Math.cos(a) * 240], [256 + Math.sin(a) * (i % 5 ? 228 : 218), 256 - Math.cos(a) * (i % 5 ? 228 : 218)]], i % 5 ? 3 : 8, '#2a1408'); }
  g.fillStyle = '#240e06'; g.font = 'bold 44px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ROMAN.forEach((t, i) => { const a = i / 12 * TAU; g.save(); g.translate(256 + Math.sin(a) * 195, 256 - Math.cos(a) * 195); g.rotate(a); g.fillText(t, 0, 0); g.restore(); });
  const R = seeded(19);
  for (let i = 0; i < 40; i++) { const x = R() * 512, y = R() * 512, r = 4 + R() * 30, sg = g.createRadialGradient(x, y, 0, x, y, r); sg.addColorStop(0, 'rgba(80,40,10,0.32)'); sg.addColorStop(1, 'rgba(80,40,10,0)'); g.fillStyle = sg; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const crack = (pts, w) => { line(g, pts, w * 2.2, 'rgba(255,210,120,0.8)'); line(g, pts, w, '#170802'); };
  crack([[300, 6], [282, 90], [306, 140], [270, 210], [256, 256], [214, 290], [196, 360], [140, 420], [128, 500]], 7);
  crack([[282, 90], [340, 118], [372, 96], [430, 110]], 4); crack([[214, 290], [150, 280], [110, 300], [20, 290]], 4);
  g.fillStyle = '#120500'; g.beginPath(); g.moveTo(300, 0); g.lineTo(392, 22); g.lineTo(348, 66); g.lineTo(316, 52); g.lineTo(282, 90); g.fill();
  if (level > 0) { crack([[256, 256], [330, 300], [350, 380], [420, 440]], 5); crack([[270, 210], [200, 150], [120, 130], [60, 90]], 4); }
  if (level > 1) { crack([[330, 300], [420, 290], [506, 320]], 5); crack([[196, 360], [260, 420], [250, 508]], 5); g.fillStyle = '#120500'; g.beginPath(); g.moveTo(350, 380); g.lineTo(420, 440); g.lineTo(360, 500); g.lineTo(310, 430); g.fill(); }
  if (level > 2) { crack([[200, 150], [180, 60], [190, 8]], 6); g.fillStyle = '#120500'; g.beginPath(); g.moveTo(20, 290); g.lineTo(110, 300); g.lineTo(150, 280); g.lineTo(120, 200); g.lineTo(26, 190); g.fill(); }
  g.restore();
}

// two-bone solve for one of the Keeper's arms, in character space
const _ta = new THREE.Vector3();
function boneMatrix(P, name, out) {
  const i = P.i(name), b = P.rig.by[name], t = P.t;
  _q.setFromEuler(_e.set(t[i], t[i + 1], t[i + 2], b.rotation.order));
  return out.compose(_ta.copy(b.userData.base).add(V(t[i + 3], t[i + 4], t[i + 5])), _q, V(1, 1, 1));
}
function setRot(P, name, q) { const i = P.i(name), e = eulerFrom(q, P.rig.by[name].rotation.order); P.t[i] = e.x; P.t[i + 1] = e.y; P.t[i + 2] = e.z; }
// fingersDir / palmDir: desired hand orientation in character space (optional)
function reachArm(P, S, target, { pole, fingersDir, palmDir } = {}) {
  const k = S === 'L' ? -1 : 1;
  const M = new THREE.Matrix4(); for (const n of ['root', 'waist', 'spine', 'chest']) M.multiply(boneMatrix(P, n, _m));
  const chestQ = new THREE.Quaternion().setFromRotationMatrix(M);
  const sb = P.rig.by['sh' + S].userData.base, i = P.i('sh' + S);
  const sh = V(sb.x + P.t[i + 3], sb.y + P.t[i + 4], sb.z + P.t[i + 5]);
  const d = target.clone().applyMatrix4(M.clone().invert()).sub(sh);
  const L = clamp(d.length(), Math.abs(ARM_A - ARM_B) + 0.3, ARM_A + ARM_B - 0.015);
  const phi = Math.acos(clamp((L * L - ARM_A * ARM_A - ARM_B * ARM_B) / (2 * ARM_A * ARM_B), -1, 1));
  const v = V(0, -ARM_A - ARM_B * Math.cos(phi), -ARM_B * Math.sin(phi)).normalize();
  const po = pole ? pole.clone() : V(k, 0.1, 0.7);
  const qs = frameQuat(v, V(0, 0, 1), d.normalize(), po);
  setRot(P, 'sh' + S, qs);
  const e = P.i('el' + S); P.t[e] = phi; P.t[e + 1] = 0; P.t[e + 2] = 0;
  if (fingersDir) {
    const fore = chestQ.clone().multiply(qs).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), phi));
    const want = frameQuat(V(0, -1, 0), V(-k, 0, 0), fingersDir, palmDir);
    setRot(P, 'ha' + S, fore.invert().multiply(want));
  }
}

const bez = (a, b, c, t) => a.clone().multiplyScalar((1 - t) ** 2).addScaledVector(b, 2 * t * (1 - t)).addScaledVector(c, t * t);

function createKeeper(o = {}) {
  const q = (o.quality ?? 2) <= 0 ? 0.3 : qual(o) * 0.66;
  const c = new Character(9); c.kind = 'keeper';
  const rig = new Rig(KEEPER_DEFS);
  const mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: 0x86a8ff, rimAmt: 0.75 }));
  const mesh = skinned(cached('keeper' + q, () => keeperGeo(q)), rig, mat); c.body.add(mesh);
  const glowM = c.use(bodyMaterial({ rimAmt: 0 }));
  const glow = skinnedShare(cached('keeperglow' + q, () => keeperGlowGeo(q)), mesh, glowM); glow.frustumCulled = false; c.body.add(glow);
  mesh.frustumCulled = false;
  const hb = rig.by.head, hr = rig.rest.head;
  const off = V(HC.x - hr.x, HC.y - hr.y, HC.z - hr.z);
  // the human half of the face
  const fc = makeCanvas(256, 256), fg = fc.getContext('2d');
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 4;
  const fmat = c.use(decalMaterial(ftex));
  const face = new THREE.Mesh(cached('keeperface', headFacePatch), fmat); face.renderOrder = 3; face.position.copy(off); hb.add(face);
  // the clock half
  const dc = makeCanvas(512, 512), dg = dc.getContext('2d');
  const dtex = new THREE.CanvasTexture(dc); dtex.colorSpace = THREE.SRGBColorSpace; dtex.anisotropy = 4;
  const dmat = new THREE.MeshBasicMaterial({ map: dtex });
  const dial = new THREE.Mesh(cached('keeperdial', () => new THREE.CircleGeometry(DIAL_R, 48).rotateY(PI)), dmat);
  dial.position.copy(off).add(DIAL_C); dial.position.add(V(0, 0, -0.012).applyAxisAngle(V(0, 1, 0), DIAL_TILT)); dial.rotation.y = DIAL_TILT; hb.add(dial);
  c.own.push(ftex, fmat, dtex, dmat);
  const dialHalo = halo(0xffa840, 1.9, 0.4); dialHalo.position.copy(dial.position).add(V(-0.08, 0, -0.2)); hb.add(dialHalo);
  const heartHalo = halo(0xff7028, 2.4, 0.55); heartHalo.position.set(0, 4.7 - rig.rest.pend.y, -0.45); rig.by.pend.add(heartHalo);
  c.own.push(dialHalo.material, heartHalo.material);
  // searching beam from the dial eye
  const beamGeo = cached('keeperbeam', () => {
    const g = new THREE.CylinderGeometry(0.22, 1.25, 6, 24, 6, true).translate(0, -3, 0).rotateX(PI / 2);
    const p = g.attributes.position, cols = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const k = Math.pow(1 - clamp(-p.getZ(i) / 6, 0, 1), 1.6); cols.set([k, k * 0.7, k * 0.3], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); return g;
  });
  const beamM = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(beamGeo, beamM); beam.position.copy(dial.position); beam.rotation.y = DIAL_TILT * 0.5; beam.visible = false; beam.renderOrder = 7; hb.add(beam); c.own.push(beamM);

  // pivot the dial hands about the dial centre
  const pivot = V().copy(off).add(DIAL_C);
  for (const n of ['hHour', 'hMin']) rig.by[n].position.copy(pivot);
  const inv = mesh.skeleton.boneInverses;
  const dialWorld = V().copy(HC).add(DIAL_C);
  for (const n of ['hHour', 'hMin']) { rig.by[n].userData.base = pivot.clone(); inv[rig.index[n]] = new THREE.Matrix4().makeTranslation(-dialWorld.x, -dialWorld.y, -dialWorld.z); }

  c.anchor('head', hb, off.x, off.y, off.z); c.anchor('face', hb, off.x, off.y - 0.1, off.z - 0.75);
  c.anchor('dial', hb, dial.position.x, dial.position.y, dial.position.z - 0.08);
  c.anchor('heart', rig.by.pend, 0, 4.7 - rig.rest.pend.y, -0.25);
  c.anchor('handL', rig.by.haL, 0, -0.6, 0); c.anchor('handR', rig.by.haR, 0, -0.6, 0);

  const P = new Poser(rig, 5);
  const modes = ['idle', 'slam', 'struck', 'search', 'dark', 'reach', 'letgo', 'rest'];
  let low = 0; // in a fight he stoops, so that the face is what you look at from the floor
  let gearA = 0, gearSpd = 1, pendA = 0, pendAmp = 1, dialOn = 1, heartOn = 1, shake = 0, lastFace = '', lastDial = '', tickA = 0, blinkT = 3;

  actor(c, rig, P, (P, mode, t, at, s) => {
    const br = Math.sin(t * 1.25);
    const sec = Math.floor(t), fr = t - sec;
    const tickTilt = (sec % 2 ? 1 : -1) * (-1 + 2 * smooth(0, 0.1, fr)); // head snaps over once a second
    shake = 0;
    // torso
    const torso = (bend, twist = 0, side = 0) => { P.rot('waist', -bend * 0.55, twist * 0.5, side * 0.5); P.rot('spine', -bend * 0.27, twist * 0.3, side * 0.3); P.rot('chest', -bend * 0.18, twist * 0.2, side * 0.2); };
    const headTo = (pitch, yaw = 0, roll = 0) => { P.rot('neck', pitch * 0.4, yaw * 0.4, roll * 0.3); P.rot('head', pitch * 0.6, yaw * 0.6, roll * 0.7); };
    const hang = (S, k, dy = 0) => reachArm(P, S, V(k * (3.05 + br * 0.05), 1.95 + br * 0.09 + dy, -1.15), { fingersDir: V(k * 0.05, -1, -0.28), palmDir: V(-k, 0, 0.3) });
    const bothHands = (curl, thumb = curl, spread = 0) => { curlHand(P, 'L', -1, curl, thumb, spread); curlHand(P, 'R', 1, curl, thumb, spread); };

    const L = low; P.scale('head', 1.16 + 0.12 * L);
    P.mov('chest', 0, br * 0.035, 0);
    P.mov('shL', 0, br * 0.05, 0); P.mov('shR', 0, br * 0.05, 0);
    switch (mode) {
      case 'slam': {
        const S = s.arm === 'L' ? 'L' : 'R', k = S === 'L' ? -1 : 1, O = S === 'L' ? 'R' : 'L';
        const up = eo(0, 1.2, at), coil = eo(1.15, 1.5, at), hit = clamp((at - 1.5) / 0.2, 0, 1) ** 2, back = eo(2.5, 3.5, at);
        const h = hit * (1 - back);
        const bend = lerp(0.04, -0.2, up) * (1 - hit) + lerp(0, 1.27, hit) * (1 - back);
        torso(bend + L * 0.85 * (1 - h), k * (-0.42 * up * (1 - hit) + 0.12 * h), k * 0.12 * up * (1 - hit));
        P.mov('waist', 0, -0.75 * h - 1.95 * L * (1 - h), -1.05 * h + 0.8 * L * (1 - h));
        const rest = V(k * 3.05, 1.95, -1.15), high = V(k * (4.0 + coil * 0.1), 10.3 + coil * 0.3, 1.0 + coil * 0.5), low = V(k * 1.15, 0.55, -8.1);
        let target, fd, pd;
        if (at < 1.5) { target = bez(rest, V(k * 5.0, 5.5, -1.2), high, up); fd = V(0, lerp(-1, 0.55, up), lerp(-0.3, 0.85, up)); pd = V(-k * (1 - up), -up * 0.85, -up * 0.55); }
        else {
          target = bez(high, V(k * 2.6, 9.0, -5.5), low, hit);
          if (back > 0) target = bez(low, V(k * 3.2, 3.5, -5), rest, back);
          fd = V(0, lerp(lerp(0.55, -0.25, hit), -1, back), lerp(lerp(0.85, -1, hit), -0.3, back));
          pd = V(-k * back, lerp(-1, 0, back) * hit + (1 - hit) * -0.85, (1 - hit) * -0.55 + back * 0.3);
        }
        reachArm(P, S, target, { fingersDir: fd, palmDir: pd, pole: V(k, 0.4, 0.45) });
        reachArm(P, O, V(-k * (3.3 - 0.3 * h), 2.2 + up * 0.7 - 0.5 * h, -1.0 - 2.0 * h), { fingersDir: V(-k * 0.1, -1, -0.4), palmDir: V(k, 0, 0.3) });
        curlHand(P, S, k, 0.25 + 1.0 * up - 0.55 * h * eo(1.7, 1.9, at)); curlHand(P, O, -k, 0.3 + 0.5 * up);
        headTo((lerp(0.1, 0.25, up) + 0.6 * L) * (1 - hit) + 0.85 * h - 0.05, -k * 0.2 * up * (1 - hit), k * 0.2 * up * (1 - h));
        const imp = at > 1.68 ? Math.exp(-(at - 1.68) * 3.5) : 0;
        shake = imp + (at > 0.9 && at < 1.5 ? 0.12 * coil : 0);
        P.mov('head', Math.sin(t * 61) * 0.02 * imp, 0, 0); P.rot('chest', Math.sin(t * 47) * 0.03 * imp);
        break;
      }
      case 'struck': {
        const hit = Math.exp(-at * 0.8), k = eo(0, 0.18, at), j = Math.sin(t * 38) * 0.05 * (0.3 + hit);
        torso(-0.32 * k + 0.1 + 0.5 * L, 0.2 * k, 0.14 * k); P.mov('waist', 0, -1.8 * L, 0.5 * L); P.rot('chest', j * 0.6, 0, j * 0.4);
        headTo(0.3 * k + j, -0.35 * k + j, -0.45 * k);
        reachArm(P, 'L', V(-0.8 + j, 7.25 - 2.3 * L + j, -0.95 - 1.2 * L), { fingersDir: V(0.45, 0.9, 0.15), palmDir: V(0.2, 0, 1), pole: V(-1, -0.6, -0.2) });
        reachArm(P, 'R', V(4.1 + j, 4.3 + Math.sin(t * 11) * 0.15, -1.2), { fingersDir: V(0.7, -0.2, -0.6), palmDir: V(-0.3, -1, 0) });
        curlHand(P, 'L', -1, 0.45 + j * 4, 0.3, 0.05); curlHand(P, 'R', 1, -0.15 + j * 5, -0.2, 0.14);
        shake = 0.35 + hit * 0.5;
        break;
      }
      case 'search': {
        const sw = Math.sin(t * 0.75), peek = Math.sin(t * 1.5 + 1);
        torso(0.95 + br * 0.03, sw * 0.38, 0);
        P.mov('waist', 0, -0.1 - 1.5 * L, -0.35 + 0.8 * L);
        P.rot('neck', 0.3, sw * 0.3, 0); P.rot('head', 0.52 + peek * 0.07, sw * 0.55, sw * -0.16);
        reachArm(P, 'L', V(-3.0 + sw * 0.4, 0.75, -3.6 - sw * 0.6), { fingersDir: V(-0.3, -0.35, -1), palmDir: V(0.1, -1, 0.2), pole: V(-1, 0.6, 0.2) });
        reachArm(P, 'R', V(3.0 + sw * 0.4, 0.75, -3.6 + sw * 0.6), { fingersDir: V(0.3, -0.35, -1), palmDir: V(-0.1, -1, 0.2), pole: V(1, 0.6, 0.2) });
        bothHands(0.18, 0.2, 0.09);
        break;
      }
      case 'dark': {
        const a = Math.sin(t * 0.9), b = Math.sin(t * 0.9 + PI * 0.8), j = Math.pow(Math.max(0, Math.sin(t * 2.3)), 8);
        torso(0.45 + br * 0.03, a * 0.3, a * 0.06);
        headTo(0.05 + j * 0.1, -a * 0.25, 0.45 * Math.sin(t * 0.47) + j * 0.15);
        for (const [S, k, w, x] of [['L', -1, a, -1], ['R', 1, b, 1]]) {
          reachArm(P, S, V(x * (2.2 + w * 0.7), 2.6 + w * 1.2, -4.2 - w * 0.9), { fingersDir: V(-k * 0.15 + w * 0.2, -0.3 + w * 0.3, -1), palmDir: V(0, -1, 0.3) });
          curlHand(P, S, k, 0.15 + Math.max(0, -w) * 0.8 + j * 0.3, 0.2, 0.1 + w * 0.05);
        }
        break;
      }
      case 'reach': {
        const k = eo(0, 1.0, at), tr = Math.sin(t * 7) * 0.05;
        torso(0.9 * k, -0.25 * k, 0);
        P.mov('waist', 0, -0.1 * k - 1.6 * L, -0.6 * k + 0.8 * L);
        headTo(0.45 * k, 0.15 * k, 0.12);
        reachArm(P, 'R', V(0.7 + tr, 1.9 + tr, -7.2), { fingersDir: V(-0.1, -0.15, -1), palmDir: V(-0.5, -0.85, 0), pole: V(1, 0.4, 0.2) });
        reachArm(P, 'L', V(-3.2, 1.4, -2.0), { fingersDir: V(-0.1, -1, -0.5), palmDir: V(0.6, 0, 0.5) });
        curlHand(P, 'R', 1, -0.05 + Math.max(0, Math.sin(t * 2.2)) * 0.2, 0, 0.16); curlHand(P, 'L', -1, 0.6);
        break;
      }
      case 'letgo': {
        const open = clamp(s.open ?? eo(0.3, 2.6, at), 0, 1), tr = Math.sin(t * 9) * 0.025 * (1 - open);
        torso(0.78 + br * 0.015, -0.26, -0.04);
        P.mov('waist', 0, -0.35, -0.25);
        P.mov('shR', 0, -0.1, 0); P.mov('shL', 0, -0.25, 0);
        headTo(0.3 - open * 0.04, -0.06, 0.22);
        reachArm(P, 'R', V(1.05 + tr, 1.15 + tr, -4.9), { fingersDir: V(-0.22, 0.02, -1), palmDir: V(0, 1, 0.05), pole: V(1, -0.2, 0.3) });
        reachArm(P, 'L', V(-2.7, 0.9, -0.9), { fingersDir: V(0, -1, -0.45), palmDir: V(1, 0, 0.2) });
        curlHand(P, 'R', 1, lerp(1.25, 0.08, open), lerp(0.9, -0.15, open), open * 0.1); curlHand(P, 'L', -1, 0.55);
        break;
      }
      case 'rest': {
        const k = eo(0, 2.6, at);
        torso(0.04 + 0.4 * k + br * 0.01, 0, 0.04 * k);
        P.mov('waist', 0, -0.3 * k, 0);
        P.mov('shL', 0.1 * k, -0.45 * k, 0); P.mov('shR', -0.1 * k, -0.45 * k, 0);
        headTo(-0.02 * k + br * 0.015, 0.1 * k, 0.24 * k);
        for (const [S, x] of [['L', -1], ['R', 1]]) reachArm(P, S, V(x * (3.0 - k * 0.25), lerp(1.9, 0.75, k), -1.2 - k * 0.6), { fingersDir: V(0, -1, -0.25 - 0.4 * k), palmDir: V(-x, 0, 0.4) });
        bothHands(0.3 + 0.2 * k);
        break;
      }
      default: {
        torso(0.08 + 0.72 * L + br * 0.015, Math.sin(t * 0.33) * 0.09, 0); P.mov('waist', 0, -1.95 * L, 0.8 * L);
        headTo(0.02 + 0.5 * L, Math.sin(t * 0.41) * 0.24, tickTilt * 0.13 + 0.05);
        hang('L', -1); hang('R', 1);
        curlHand(P, 'L', -1, 0.35 + br * 0.08); curlHand(P, 'R', 1, 0.35 - br * 0.08);
      }
    }
    if (s.look && (mode === 'idle' || mode === 'search' || mode === 'reach')) {
      const la = c.lookAngles(s, 6);
      if (la) P.rot('head', clamp(la[1], -0.5, 0.3) * 0.5, clamp(la[0], -0.9, 0.9) * 0.6, 0);
    }
  }, { modes });

  const _z = V(0, 0, 1), dialAxis = V(0, 0, -1).applyAxisAngle(V(0, 1, 0), DIAL_TILT);
  const gearAxes = GEARS.map(g => axisOf(g[5]));
  let wrap = null; // Thorne's briar, when he holds the left arm for you
  c.after = (mode, at, s, dt) => {
    if (s.bound && !wrap) { wrap = createBriarWrap(2.5, 0.5); rig.by.elL.add(wrap.mesh); wrap.mesh.position.set(0, 0.15, 0); c.materials.push(wrap.material); } wrap?.setGrow(s.bound ? 1 : 0, dt);
    low += ((s.low ? 1 : 0) - low) * Math.min(1, dt * 1.6);
    const t = c.time, prog = clamp(s.prog ?? 0, 0, 1), ease = (v, to, r) => v + (to - v) * Math.min(1, dt * r);
    // machinery
    gearSpd = ease(gearSpd, mode === 'rest' || mode === 'letgo' ? (mode === 'letgo' ? 0.15 : 0) : mode === 'struck' ? 0 : mode === 'search' || mode === 'dark' ? 0.6 : mode === 'slam' ? 1.9 : 1, mode === 'rest' ? 0.9 : 3);
    const slow = 1 - 0.6 * prog;
    const beat = Math.floor(t * 4) + smooth(0, 0.35, (t * 4) % 1); // ratcheting, not smooth
    gearA += dt * gearSpd * slow;
    tickA = ease(tickA, mode === 'struck' ? 1 : 0, 10);
    const jam = tickA * Math.sin(t * 29) * 0.09;
    const ratchet = gearA + (beat / 4 - t) * 0.5 * clamp(gearSpd, 0, 1) * slow;
    GEARS.forEach((g, i) => { rig.by[g[0]].quaternion.setFromAxisAngle(gearAxes[i], ratchet * g[6] + jam * (i % 2 ? 1 : -1) + (shake ? Math.sin(t * 53 + i * 2) * 0.05 * shake : 0)); });
    for (let i = 0; i < 8; i++) { const bn = rig.by['g' + i]; bn.position.copy(bn.userData.base); if (shake) bn.position.x += Math.sin(t * 71 + i * 3) * 0.035 * shake; }
    // pendulum
    pendAmp = ease(pendAmp, mode === 'rest' ? 0.25 : mode === 'struck' ? 2.2 : 1, 1.5);
    pendA += dt * (mode === 'rest' ? 1.6 : mode === 'struck' ? 9 : 3.1) * (1 - 0.25 * prog);
    rig.by.pend.quaternion.setFromAxisAngle(_z, Math.sin(pendA) * 0.2 * pendAmp);
    for (const [n, ph] of [['bellL', 0], ['bellR', 1.7]]) rig.by[n].rotation.set(Math.sin(t * 1.7 + ph) * 0.06 + (shake * Math.sin(t * 23 + ph)) * 0.3, 0, Math.sin(t * 1.3 + ph) * 0.09 + shake * Math.sin(t * 19 + ph) * 0.35);
    // clock hands: stuck at 3:07, twitching; spinning when he loses control
    const tw = Math.floor(t * 2) % 2 ? 0.05 : 0;
    const wild = mode === 'struck' ? t * 9 : mode === 'slam' && at < 1.5 ? -at * at * 4 : 0;
    const min = mode === 'letgo' ? lerp(7 / 60, 8 / 60, smooth(1.5, 2.5, at)) * TAU : 7 / 60 * TAU + (mode === 'rest' ? 0 : tw) + wild;
    rig.by.hHour.quaternion.setFromAxisAngle(dialAxis, (3.12 / 12) * TAU + wild * 0.3);
    rig.by.hMin.quaternion.setFromAxisAngle(dialAxis, min);
    // lights
    dialOn = ease(dialOn, mode === 'dark' || mode === 'rest' ? 0 : mode === 'letgo' ? 0.4 : mode === 'search' ? 1.25 : 1, mode === 'dark' ? 9 : 2);
    heartOn = ease(heartOn, mode === 'rest' ? 0.45 : mode === 'letgo' ? 0.8 : 1, 2);
    const flick = mode === 'struck' ? 0.55 + 0.5 * Math.abs(Math.sin(t * 31)) : 1 - 0.1 * prog * Math.max(0, Math.sin(t * 13) * Math.sin(t * 7.3));
    const lit = s.lit ?? 1;
    dmat.color.setScalar((0.09 * (0.3 + lit) + 0.72 * dialOn) * flick);
    dialHalo.material.opacity = beam.visible ? 0 : clamp(0.32 * dialOn * flick, 0, 0.6);
    const lub = Math.pow(Math.max(0, Math.sin(t * 5.2)), 12) + 0.6 * Math.pow(Math.max(0, Math.sin(t * 5.2 - 0.9)), 12);
    glowM.color.setScalar((0.55 + 0.45 * lub) * heartOn);
    heartHalo.material.opacity = clamp((mode === 'dark' ? 0.75 : 0.34) * heartOn * (0.8 + 0.45 * lub), 0, 1);
    heartHalo.scale.setScalar((mode === 'dark' ? 3.1 : 2.2) + lub * 0.35);
    beam.visible = mode === 'search';
    beam.rotation.set(Math.sin(t * 1.9) * 0.07 - 0.1, DIAL_TILT * 0.5 + Math.sin(t * 1.3) * 0.16, 0);
    beamM.opacity = 0.17 * smooth(0, 0.5, at) * (0.9 + 0.1 * Math.sin(t * 17));
    rig.by.dmg1.scale.setScalar(prog > 0.3 ? 1 : 0.001); rig.by.dmg2.scale.setScalar(prog > 0.65 ? 1 : 0.001);
    rig.by.crkR.scale.setScalar(prog > 0.45 ? 1 : 0.001); rig.by.crkL.scale.setScalar(prog > 0.75 ? 1 : 0.001);
    for (let j = 0; j < 3; j++) {
      const on = mode === 'struck' ? (Math.sin(t * 23 + j * 2.1) > -0.35 ? 0.7 + 0.6 * Math.abs(Math.sin(t * 41 + j)) : 0.001) : prog > 0.75 && j === 2 && Math.sin(t * 9) * Math.sin(t * 3.1) > 0.7 ? 0.6 : 0.001;
      const bn = rig.by['spk' + j]; bn.scale.setScalar(on); bn.rotation.z = on > 0.01 ? Math.floor(t * 14 + j) * 2.4 : 0;
    }
    // faces
    blinkT -= dt; if (blinkT < -0.14) blinkT = 2.5 + Math.random() * 3;
    const forced = c.forcedFace && c.forcedFace !== 'auto' ? c.forcedFace : null;
    const expr = forced || (mode === 'slam' && at < 2.6 ? 'rage' : mode === 'dark' ? 'blind' : mode === 'letgo' ? 'soft' : mode === 'rest' ? (at > 1.6 ? 'closed' : 'soft') : 'sad');
    const level = prog > 0.85 ? 3 : prog > 0.55 ? 2 : prog > 0.25 ? 1 : 0;
    const fk = `${expr}|${level}|${blinkT < 0 ? 1 : 0}`;
    if (fk !== lastFace) { lastFace = fk; drawHumanHalf(fg, expr, level, blinkT < 0); ftex.needsUpdate = true; }
    dialHalo.visible = !beam.visible;
    const dk = `${level}|${mode === 'dark' || mode === 'rest' ? 1 : 0}`;
    if (dk !== lastDial) { lastDial = dk; drawDial(dg, level, 512, +dk.split('|')[1]); dtex.needsUpdate = true; }
  };
  c.update(0, {}); c.placed = false; c.lastKey = '';
  return c;
}

// ============================================================ THE BRASS ARM
export const AL1 = 1.45, AL2 = 1.2, AS = 0.62; // upper, fore, hand scale
export const handM = (z, k = 1) => new THREE.Matrix4().makeTranslation(0, 0, z).multiply(new THREE.Matrix4().makeRotationX(PI / 2)).multiply(new THREE.Matrix4().makeRotationY(k * PI / 2)).multiply(new THREE.Matrix4().makeScale(AS, AS, AS));
export const ARM_DEFS = [['root', null, 0, 0, 0], ['boards', 'root', 0, 0, 0], ['slide', 'root', 0, 0, 0], ['sh', 'slide', 0, 0, 0.0, 'YXZ'], ['el', 'sh', 0, 0, -AL1], ['ha', 'el', 0, 0, -AL1 - AL2], ...handBones('R', 1, handM(-AL1 - AL2), 'ha')];
function armGeo(q) {
  const b = new Builder(ARM_DEFS), N = (n, lo = 4) => Math.max(lo, Math.round(n * q)), R = seeded(13);
  const pat = patina(2.4, 1, 1);
  const along = (g) => g.rotateX(-PI / 2); // loft along Y -> along -Z
  const L = (rings, o = {}) => along(loft(rings.map(([d, r]) => ({ y: d, rx: r, e: 2.6 })), { seg: N(10, 8), uvd: 3, capA: false, capB: false, ...o }));
  // upper arm: ribbed bellows over a rod, with a torn scrap of shirt
  b.add(L([[-0.5, 0.17], [0.1, 0.22], [0.5, 0.18], [AL1 - 0.1, 0.16]]), { bone: 'sh', ...DARKBRASS, paint: pat });
  for (const d of [0.12, 0.42, 0.72, 1.02]) b.add(torus(0.215 - d * 0.02, 0.04, N(11, 9), 4), { bone: 'sh', ...BRASS, p: [0, 0, -d], paint: pat });
  for (const k of [-1, 1]) {
    b.add(rod(V(k * 0.22, -0.04, -0.1), V(k * 0.24, -0.02, -0.85), 0.055, 1, N(7, 5)), { bone: 'sh', ...IRON });
    b.add(rod(V(k * 0.24, -0.02, -0.85), V(k * 0.2, 0, -AL1 + 0.05), 0.032, 1, N(6, 4)), { bone: 'sh', color: '#c8ccd4', metal: 0.95, rough: 0.2 });
  }
  b.add(surface(N(12, 10), 3, (u, v) => { const a = u * TAU, d = lerp(0.55, 0.95, v) + (v > 0.95 ? Math.abs(Math.sin(a * 4)) * 0.22 : 0), r = 0.26 - v * 0.02 + 0.02 * Math.sin(a * 7); return [Math.sin(a) * r, Math.cos(a) * r, -d]; }, { uvScale: [8, 2] }), { bone: 'sh', color: '#aaa294', tile: 'weave', paint: grime(5, 0.55) });
  // elbow
  b.add(sphere(0.2, N(8, 6), N(6, 5)), { bone: 'el', ...DARKBRASS, p: [0, 0, -AL1], paint: pat });
  for (const k of [-1, 1]) b.add(cog(0.19, N(12, 9), 0.06, { hole: 0.35 }), { bone: 'el', ...BRASS, p: [k * 0.21, 0, -AL1], r: [0, PI / 2, 0], paint: pat });
  // forearm
  const f = (d) => AL1 + d;
  b.add(L([[f(0.1), 0.16], [f(0.35), 0.26], [f(0.8), 0.21], [f(AL2 - 0.06), 0.17]]), { bone: 'el', ...BRASS, paint: pat });
  for (const [d, r] of [[0.28, 0.265], [0.72, 0.23], [1.08, 0.19]]) {
    b.add(torus(r, 0.032, N(11, 9), 3), { bone: 'el', ...DARKBRASS, p: [0, 0, -f(d)], paint: pat });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + R(); b.add(sphere(0.024, 4, 3), { bone: 'el', ...BRASS, color: '#e8c070', p: [Math.sin(a) * (r + 0.026), Math.cos(a) * (r + 0.026), -f(d)] }); }
  }
  for (const [x, y] of [[0.28, 0.1], [-0.28, 0.1], [0, -0.3]]) {
    b.add(rod(V(x * 0.7, y * 0.7, -f(0.08)), V(x, y, -f(0.55)), 0.05, 1, N(7, 5)), { bone: 'el', ...IRON });
    b.add(rod(V(x, y, -f(0.55)), V(x * 0.6, y * 0.6, -f(1.1)), 0.028, 1, N(6, 4)), { bone: 'el', color: '#c8ccd4', metal: 0.95, rough: 0.2 });
  }
  buildHand(b, 'R', 1, handM(-AL1 - AL2), 'ha', { q, scale: AS });
  // the break: a black hole, joists, and splintered boards thrown up around it
  b.add(surface(N(22, 12), 1, (u, v) => { const a = u * TAU, r = v * (0.56 + 0.1 * Math.sin(a * 5) + 0.05 * Math.sin(a * 11)); return [Math.sin(a) * r, 0.012, Math.cos(a) * r]; }, { uvScale: [1, 1] }), { bone: 'boards', color: '#030101', rough: 1 });
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + (R() - 0.5) * 0.25, front = Math.cos(a - PI) > 0.8;
    const len = 0.34 + R() * 0.5, w = 0.07 + R() * 0.045, lift = front ? 0.06 + R() * 0.12 : 0.18 + R() * 0.6;
    // board hinged on its outer end, jagged inner tip pointing back over the hole
    const sh = new THREE.Shape(); [[-w, 0], [w, 0], [w, len * 0.6], [w * 0.55, len * 0.95], [w * 0.25, len * 0.66], [-w * 0.2, len], [-w * 0.55, len * 0.62], [-w, len * 0.78]].forEach((p, j) => j ? sh.lineTo(...p) : sh.moveTo(...p));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }); g.rotateX(-PI / 2); // lies flat, tip toward -Z
    const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 3, uv.getY(j) * 3);
    g.applyMatrix4(mat4([0, 0, 0], [lift, 0, (R() - 0.5) * 0.3]));
    g.applyMatrix4(mat4([Math.sin(a) * 0.66, 0.02, Math.cos(a) * 0.66], [0, a, 0]));
    b.add(g, { bone: 'boards', ...WOOD, color: i % 3 ? '#5a3a22' : '#43291a', paint: (x, y, z, c) => { c.multiplyScalar(0.7 + 0.4 * nz(x * 11, y * 9, z * 11)); if (Math.hypot(x, z) < 0.42) c.lerp(col('#b88a5a'), 0.5); } });
    if (i % 2) { const s = tube([[Math.sin(a) * 0.55, 0.02, Math.cos(a) * 0.55], [Math.sin(a + 0.1) * 0.42, 0.12 + R() * 0.3, Math.cos(a + 0.1) * 0.42]], [0.025, 0.001], { seg: 1, sides: 3 }); b.add(s, { bone: 'boards', ...WOOD, color: '#a8784a' }); }
  }
  for (let i = 0; i < 7; i++) { const a = R() * TAU, r = 0.75 + R() * 0.35; b.add(boxy(0.04 + R() * 0.07, 0.015, 0.02, 6, 2), { bone: 'boards', ...WOOD, p: [Math.sin(a) * r, 0.02, Math.cos(a) * r], r: [0, R() * 3, 0] }); }
  return b.build();
}
function armGlowGeo(q) { // furnace light welling up from under the floor and in the wrist
  const b = new Builder(ARM_DEFS), N = (n) => Math.max(6, Math.round(n * q)), R = seeded(3);
  b.add(torus(0.3, 0.025, N(24), 4), { bone: 'boards', color: '#ff6a18', emit: 1.4, p: [0, 0.016, 0], r: [PI / 2, 0, 0] });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + R(); b.add(tube([[Math.sin(a) * 0.28, 0.018, Math.cos(a) * 0.28], [Math.sin(a + 0.15) * 0.44, 0.018, Math.cos(a + 0.15) * 0.44], [Math.sin(a) * 0.56, 0.018, Math.cos(a) * 0.56]], [0.022, 0.012, 0.001], { seg: 4, sides: 3 }), { bone: 'boards', color: '#ff8a28', emit: 1.3 }); }
  b.add(torus(0.172, 0.016, N(20), 4), { bone: 'el', color: '#ff9a38', emit: 1.5, p: [0, 0, -AL1 - AL2 + 0.02] });
  for (const k of [-1, 1]) b.add(sphere(0.045, 8, 6), { bone: 'el', color: '#ffb050', emit: 1.4, p: [k * 0.245, 0, -AL1] });
  return b.build();
}
function createArm(o = {}) {
  const q = (o.quality ?? 2) <= 0 ? 0.35 : qual(o);
  const c = new Character(3); c.kind = 'arm';
  const rig = new Rig(ARM_DEFS);
  const mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: 0x8fb0ff, rimAmt: 0.8 }));
  const mesh = skinned(cached('karm' + q, () => armGeo(q)), rig, mat); c.body.add(mesh);
  const gm = c.use(bodyMaterial({ rimAmt: 0 }));
  const glow = skinnedShare(cached('karmglow' + q, () => armGlowGeo(q)), mesh, gm); c.body.add(glow);
  mesh.frustumCulled = glow.frustumCulled = false;
  c.anchor('hand', rig.by.ha, 0, 0, -0.45); c.anchor('head', rig.by.ha, 0, 0, -0.3);
  const P = new Poser(rig, 14);
  const fingers = (curl, spread = 0) => curlArm(P, curl, spread);
  const set = (yaw, a, b, h = 0, slide = 1) => { // shoulder pitch, elbow, wrist; slide 0 = still below the floor
    P.rot('sh', a, yaw, 0); P.rot('el', b); P.rot('ha', h);
    P.mov('slide', 0, -(1 - slide) * 2.0, (1 - slide) * 1.4);
    P.scale('slide', 0.45 + 0.55 * clamp(slide, 0, 1));
  };
  const modes = ['rise', 'slam', 'sweep', 'stuck', 'retract', 'grab', 'hold'];
  actor(c, rig, P, (P, mode, t, at, s) => {
    const br = Math.sin(t * 3 + (s.x || 0)), tw = Math.pow(Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 2.1)), 4);
    switch (mode) {
      case 'slam': {
        const up = eo(0, 0.42, at), hit = clamp((at - 0.46) / 0.14, 0, 1) ** 2, bounce = at > 0.6 ? Math.exp(-(at - 0.6) * 7) * Math.abs(Math.sin((at - 0.6) * 22)) : 0;
        set(0, lerp(lerp(0.75, 1.75, up), 0.5, hit) + bounce * 0.12, lerp(lerp(-0.35, 0.35, up), -0.82, hit), lerp(lerp(0, 0.45, up), 0.22, hit));
        fingers(lerp(lerp(0.2, -0.25, up), 0.3, hit), lerp(0.14, 0.05, hit));
        break;
      }
      case 'sweep': {
        const k = eo(0.12, 0.8, at), back = eo(1.3, 2.1, at), yaw = lerp(1.25, -1.25, k) * (1 - back) + 1.25 * back;
        const w = eo(0, 0.12, at);
        set(yaw * w, 0.42, -0.6, 0.12); fingers(0.35, 0.12); P.rot('ha', 0, 0, -0.5);
        break;
      }
      case 'stuck': {
        const j = Math.sin(t * 37) * 0.025 + Math.sin(t * 23) * 0.02, strain = Math.pow(Math.max(0, Math.sin(t * 2.4)), 3);
        set(j * 2 + strain * 0.12 * Math.sin(t * 1.1), 0.62 + strain * 0.2 + j, -0.95 + strain * 0.12 - j, 0.25 + j * 3);
        fingers(0.55 + strain * 0.5 + j * 3, 0.06);
        break;
      }
      case 'retract': {
        const k = clamp(at / 0.55, 0, 1) ** 2;
        set(0, lerp(0.75, 1.45, eo(0, 0.2, at)), lerp(-0.6, -0.15, k), 0, 1 - k); fingers(0.4 + k * 0.9);
        break;
      }
      case 'grab': {
        const k = eo(0, 0.16, at), snap = clamp((at - 0.16) / 0.09, 0, 1), pull = eo(0.45, 1.2, at), j = Math.sin(t * 41) * 0.02 * snap;
        set(j, 0.66 - 0.2 * k + pull * 0.3 + j, -0.55 - 0.25 * k - pull * 0.45, 0.1 + pull * 0.15, 1 - pull * 0.12);
        fingers(lerp(-0.25, 1.3, snap), lerp(0.18, -0.02, snap));
        break;
      }
      case 'hold': { // up out of the floor behind somebody, and shut round their middle; then a slow, patient pull
        const k = eo(0, 0.2, at), snap = clamp((at - 0.12) / 0.1, 0, 1), pull = eo(0.6, 4.5, at), j = Math.sin(t * 41) * 0.012 * snap;
        set(j, lerp(1.4, 0.86 - pull * 0.12, k) + j + br * 0.02, lerp(0, -0.95 - pull * 0.05, k) - j, 0.06, k); P.rot('ha', 0, 0, (PI / 2) * k); fingers(lerp(-0.3, 0.95, snap), lerp(0.18, 0.02, snap));
        break;
      }
      default: { // rise: burst out, overshoot, then quiver
        const k = clamp(at / 0.35, 0, 1), e = 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
        const set2 = lerp(1.4, 0.92, e);
        set(br * 0.05, set2 + br * 0.035 + tw * 0.08, lerp(0.0, -0.78, e) - br * 0.05, -0.12 + tw * 0.2, e);
        fingers(lerp(1.0, -0.12, eo(0.08, 0.3, at)) + eo(0.6, 1.4, at) * (0.4 + br * 0.15) + tw * 0.3, lerp(0, 0.17, eo(0.08, 0.3, at)));
      }
    }
  }, { modes });
  c.after = (mode, at) => {
    const burst = mode === 'rise' ? eo(0, 0.14, at) : 1;
    rig.by.boards.scale.set(1, mode === 'rise' ? burst * (1 + 0.45 * Math.sin(clamp(at / 0.35, 0, 1) * PI)) : 1, 1);
    gm.color.setScalar(0.65 + 0.3 * Math.sin(c.time * 7) * Math.sin(c.time * 3.3) + (mode === 'grab' ? 0.3 : 0));
  };
  c.update(0, {}); c.time = Math.random() * 20; c.placed = false; c.lastKey = '';
  return c;
}
function curlArm(P, curl, spread) {
  for (let i = 0; i < 4; i++) {
    const v = curl * (1 + (i - 1.5) * 0.08);
    P.rot(`fR${i}a`, -v, (i - 1.5) * spread, 0); P.rot(`fR${i}b`, -v * 1.15);
  }
  P.rot('tRa', -curl * 0.4, -spread * 2, -curl * 0.3); P.rot('tRb', -curl * 0.6);
}

// ============================================================ GEAR FACES
const FY0 = 1.3, FR = 0.235; // dial head centre height and radius
const FACE_DEFS = (() => {
  const d = [['root', null, 0, 0, 0], ['hips', 'root', 0, 0.62, 0.04, 'YXZ'], ['spine', 'hips', 0, 0.76, 0.05], ['chest', 'spine', 0, 0.94, 0.04], ['neck', 'chest', 0, 1.1, 0.0], ['head', 'neck', 0, FY0, -0.04, 'YXZ'],
    ['jawT', 'head', 0, FY0, 0.06], ['jawB', 'head', 0, FY0, 0.06], ['key', 'chest', 0, 0.98, 0.2]];
  for (const [S, k] of [['L', -1], ['R', 1]]) d.push(['sh' + S, 'chest', k * 0.19, 1.04, 0.02, 'ZXY'], ['el' + S, 'sh' + S, k * 0.25, 0.76, 0.02, 'ZXY'], ['ha' + S, 'el' + S, k * 0.28, 0.47, 0.0, 'ZXY'], ['fi' + S, 'ha' + S, k * 0.285, 0.38, 0.0, 'ZXY'],
    ['th' + S, 'hips', k * 0.11, 0.6, 0.04, 'ZXY'], ['kn' + S, 'th' + S, k * 0.13, 0.35, 0.02], ['ft' + S, 'kn' + S, k * 0.14, 0.09, 0.03]);
  return d;
})();
function faceGeo(q) {
  const b = new Builder(FACE_DEFS), N = (n, lo = 4) => Math.max(lo, Math.round(n * q)), R = seeded(29);
  const pat = patina(6, 1, 1), brass = { ...BRASS, paint: pat }, dark = { ...DARKBRASS, paint: pat };
  const dress = '#b9798c', blue = '#6f8fb4', white = '#d8d0c2';
  const tsk = (x, y) => y > 0.86 ? ['spine', 'chest', smooth(0.86, 0.98, y)] : ['hips', 'spine', smooth(0.66, 0.8, y)];
  const dirty = (x, y, z, c) => { c.multiplyScalar(0.66 + 0.45 * smooth(0.35, 1.05, y) + 0.1 * nz(x * 18, y * 18, z * 18)); const s = nz2(x * 5, y * 5, z * 5); if (s > 0.28) c.lerp(col('#4a2c1c'), (s - 0.28) * 1.4); };
  // inner clockwork trunk
  b.add(loft([{ y: 0.6, rx: 0.08 }, { y: 0.8, rx: 0.065 }, { y: 1.0, rx: 0.1 }, { y: 1.1, rx: 0.055 }], { seg: N(12, 8) }), { ...dark, color: '#4a3418', skin: tsk });
  // party frock: bodice torn open on one side, gathered skirt in tatters
  b.add(surface(N(18, 14), N(6, 5), (u, v) => {
    const y = lerp(0.72, 1.1, v), gap = 0.06 + (v > 0.25 ? 0.55 * Math.sin((v - 0.25) / 0.75 * PI) : 0), a = lerp(gap * 0.3 + 0.02, TAU - gap, u);
    const r = lerp(0.14, 0.175, Math.sin(v * PI * 0.9)) * (v > 0.9 ? 1 - (v - 0.9) * 4 : 1) * (1 + 0.03 * Math.sin(a * 9));
    return [Math.sin(a) * r * 1.12, y, -Math.cos(a) * r * 0.85 + 0.035];
  }, { closed: false, uvScale: [10, 4] }), { color: dress, tile: 'weave', skin: tsk, paint: dirty });
  b.add(surface(N(26, 16), N(3, 2), (u, v) => {
    const a = u * TAU, tear = v > 0.99 ? Math.abs(Math.sin(a * 6.5)) * 0.11 + 0.05 * Math.sin(a * 3) + (a > 0.9 && a < 1.7 ? 0.14 : 0) : 0;
    const r = lerp(0.14, 0.31, Math.pow(v, 0.7)) * (1 + 0.13 * Math.sin(a * 12) * v);
    return [Math.sin(a) * r, lerp(0.76, 0.4, v) + tear, -Math.cos(a) * r * 0.82 + 0.04];
  }, { uvScale: [14, 4] }), { color: dress, tile: 'weave', bone: 'hips', paint: dirty });
  b.add(torus(0.148, 0.03, N(16, 12), 4), { color: blue, tile: 'weave', bone: 'hips', p: [0, 0.76, 0.04], r: [PI / 2, 0, 0], s: [1.1, 0.86, 1] });
  for (const k of [-1, 1]) {
    b.add(blob(0.07, 0.045, 0.025, { w: N(10, 6), h: N(7, 5), deform: (p) => [p[0], p[1] * (0.35 + Math.abs(p[0]) / 0.07), p[2]] }), { color: blue, tile: 'weave', bone: 'hips', p: [k * 0.07, 0.765, 0.19], r: [0, 0, k * 0.3] });
    b.add(tube([[k * 0.02, 0.76, 0.2], [k * 0.08, 0.6, 0.26], [k * 0.11, 0.42, 0.29]], [0.018, 0.03, 0.006], { seg: N(8, 5), sides: 4, flat: 2.2 }), { color: blue, bone: 'hips' });
  }
  // lace collar and buttons
  for (let i = 0; i < 9; i += q < 0.5 ? 2 : 1) { const a = -1.9 + i * 0.475; b.add(blob(0.045, 0.014, 0.04, { w: N(8, 6), h: 4 }), { color: white, tile: 'lace', bone: 'chest', p: [Math.sin(a) * 0.11, 1.105, -Math.cos(a) * 0.095 + 0.02], r: [0.35 * Math.cos(a), -a, 0.3 * Math.sin(a)] }); }
  for (const y of [0.83, 0.9]) b.add(sphere(0.017, 8, 6), { ...brass, skin: tsk, p: [-0.07, y, -0.11] });
  // works showing through the tear
  for (const [x, y, r] of [[0.045, 0.93, 0.062], [-0.02, 0.84, 0.045], [0.075, 0.84, 0.03]]) b.add(cog(r, N(9, 7), 0.022, { hole: 0.3 }), { bone: 'chest', ...brass, color: '#d8aa50', p: [x, y, -0.085 - (x > 0.04 && y > 0.9 ? 0.012 : 0)] });
  // wind-up key on the back
  b.add(rod(V(0, 0.98, 0.13), V(0, 0.98, 0.34), 0.022, 1, N(7, 5)), { bone: 'key', ...dark });
  for (const k of [-1, 1]) b.add(torus(0.075, 0.022, N(10, 8), 4), { bone: 'key', ...brass, p: [k * 0.085, 0.98, 0.35] });
  // neck: a coiled spring
  const coil = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * TAU * 5; coil.push(V(Math.cos(a) * 0.042, 1.07 + t * 0.14, Math.sin(a) * 0.042 + 0.02 - t * 0.02)); }
  b.add(tube(coil, 0.011, { seg: N(24, 20), sides: 3 }), { bone: 'neck', ...IRON, color: '#8a8070' });
  // head: clock case in two halves round a dark, toothed inside
  for (const [bone, sgn] of [['jawT', 1], ['jawB', -1]]) {
    const A = sgn > 0 ? 0 : PI;
    const shellG = surface(N(11, 9), 4, (u, v) => { const a = A + u * PI, r = [FR + 0.012, FR + 0.03, FR + 0.02, FR * 0.75, 0.001][Math.round(v * 4)], z = [-0.1, -0.075, 0.05, 0.11, 0.14][Math.round(v * 4)]; return [Math.cos(a) * r, FY0 + Math.sin(a) * r, z - 0.04]; }, { closed: false, flip: true, uvScale: [6, 2] });
    b.add(shellG, { bone, ...BRASS, color: '#9a7030', paint: pat });
    b.add(torus(FR + 0.006, 0.022, N(12, 8), 4, PI).rotateZ(A), { bone, ...brass, p: [0, FY0, -0.147] });
    for (let i = 0; i < 4; i++) { const a = A + (i + 0.5) / 4 * PI; b.add(sphere(0.012, 4, 3), { bone, ...brass, color: '#e8c070', p: [Math.cos(a) * (FR + 0.008), FY0 + Math.sin(a) * (FR + 0.008), -0.168] }); }
    // gear teeth along the split, hidden behind the closed dial
    const n = 9;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.049 + (sgn > 0 ? 0 : 0.012), h = 0.065 + (i % 2) * 0.035 + R() * 0.02;
      const z = -0.085 - Math.sqrt(Math.max(0, 1 - (x / FR) ** 2)) * 0.035;
      b.add(new THREE.ConeGeometry(0.025, h, 4), { bone, color: '#f0dca8', emit: 0.12, metal: 0.7, rough: 0.3, p: [x, FY0 + sgn * (h / 2 + 0.002), z], r: [0, PI / 4, sgn > 0 ? PI : 0] });
    }
    // throat: dark backing with little wheels
    b.add(surface(N(9, 8), 1, (u, v) => { const a = A + u * PI, r = v * FR; return [Math.cos(a) * r, FY0 + Math.sin(a) * r, -0.05]; }, { closed: false }), { bone, color: '#1a0604', rough: 0.9 });
    b.add(cog(0.065, N(9, 7), 0.02, { hole: 0.3 }), { bone, ...dark, p: [sgn * 0.08, FY0 + sgn * 0.11, -0.065] });
    b.add(cog(0.045, 7, 0.02, { hole: 0.3 }), { bone, color: '#a8381c', emit: 0.35, p: [-sgn * 0.075, FY0 + sgn * 0.085, -0.068] });
  }
  // bells on top like an alarm clock, one dented
  for (const k of [-1, 1]) {
    b.add(blob(0.075, 0.062, 0.062, { w: N(9, 7), h: N(6, 5), deform: (p) => [p[0], Math.max(p[1], -0.01), p[2]] }), { bone: 'jawT', ...brass, p: [k * 0.15, FY0 + FR + 0.035, -0.03], r: [0, 0, -k * 0.55] });
    b.add(sphere(0.016, 6, 4), { bone: 'jawT', ...dark, p: [k * 0.19, FY0 + FR + 0.1, -0.03] });
  }
  b.add(rod(V(0, FY0 + FR, -0.03), V(0.02, FY0 + FR + 0.09, -0.03), 0.01, 1, 4), { bone: 'jawT', ...IRON });
  b.add(sphere(0.022, 7, 5), { bone: 'jawT', ...IRON, p: [0.02, FY0 + FR + 0.1, -0.03] });
  // party hat, crumpled and askew
  b.add(loft([{ y: 0, rx: 0.085 }, { y: 0.09, rx: 0.05 }, { y: 0.15, rx: 0.028, x: 0.008 }, { y: 0.2, rx: 0.004, x: 0.05 }], { seg: N(14, 9), sub: 2, capA: false }), { bone: 'jawT', color: '#d9b24a', tile: 'stripe', p: [-0.075, FY0 + FR + 0.0, -0.01], r: [-0.1, 0, 0.42], paint: (x, y, z, c) => { if (Math.sin((y - x * 0.5) * 95) > 0.2) c.set(blue); c.multiplyScalar(0.85); } });
  b.add(sphere(0.028, 8, 6), { bone: 'jawT', color: dress, tile: 'wool', p: [-0.2, FY0 + FR + 0.16, -0.01] });
  // the two hands: ten past frowning. Hour and minute droop to four and eight.
  const clockHand = (a, len, w, z) => {
    const sh = new THREE.Shape(); [[-w, -0.015], [w, -0.015], [w * 0.6, len * 0.62], [w * 2.1, len * 0.74], [0, len], [-w * 2.1, len * 0.74], [-w * 0.6, len * 0.62]].forEach((p, i) => i ? sh.lineTo(...p) : sh.moveTo(...p));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }).rotateZ(a); g.translate(0, FY0 - 0.01, z);
    b.add(g, { bone: 'jawB', color: '#140a06', metal: 0.5, rough: 0.4 });
  };
  clockHand(PI - 0.82, FR * 0.68, 0.018, -0.172); clockHand(-PI + 0.86, FR * 0.86, 0.012, -0.182);
  b.add(sphere(0.022, 8, 6), { bone: 'jawB', ...brass, p: [0, FY0 - 0.01, -0.18] });
  // limbs: rods, wheels at the joints, sleeve puffs, doll-clock hands
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const wheel = (x, y, z, r, bone) => { b.add(cog(r, 6, 0.035, { hole: 0.3 }), { bone, ...brass, p: [k * x, y, z], r: [0, PI / 2, R()] }); b.add(sphere(r * 0.45, 4, 3), { bone, ...dark, p: [k * x, y, z] }); };
    const strut = (x0, y0, z0, x1, y1, z1, bone) => {
      for (const d of [-1, 1]) b.add(rod(V(k * x0, y0, z0 + d * 0.018), V(k * x1, y1, z1 + d * 0.012), 0.013, 1, 4), { bone, ...brass });
      b.add(rod(V(k * lerp(x0, x1, 0.25), lerp(y0, y1, 0.25), lerp(z0, z1, 0.25)), V(k * lerp(x0, x1, 0.75), lerp(y0, y1, 0.75), lerp(z0, z1, 0.75)), 0.021, 1, 4), { bone, ...IRON });
    };
    b.add(blob(0.085, 0.078, 0.078, { w: N(10, 8), h: N(7, 5), deform: (p, u) => { const f = 1 + 0.09 * Math.sin(u * TAU * 7); return [p[0] * f, p[1], p[2] * f]; } }), { color: dress, tile: 'weave', bone: 'sh' + S, p: [k * 0.2, 1.035, 0.02], paint: dirty });
    strut(0.21, 1.0, 0.02, 0.248, 0.78, 0.02, 'sh' + S); wheel(0.25, 0.76, 0.02, 0.045, 'el' + S);
    strut(0.252, 0.74, 0.02, 0.278, 0.49, 0.0, 'el' + S); wheel(0.28, 0.47, 0.0, 0.034, 'ha' + S);
    b.add(blob(0.022, 0.048, 0.04, { e1: 3, w: N(10, 6), h: N(7, 5) }), { bone: 'ha' + S, ...dark, p: [k * 0.283, 0.42, 0] });
    for (let i = 0; i < 4; i++) {
      const z = (i - 1.5) * 0.026, l = 0.14 - Math.abs(i - 1.4) * 0.015;
      b.add(tube([[k * 0.285, 0.385, z], [k * 0.3, 0.385 - l * 0.55, z * 1.35], [k * 0.268, 0.385 - l, z * 1.6]], [0.012, 0.01, 0.002], { seg: 3, sides: 3 }), { bone: 'fi' + S, ...brass, color: '#d0a454' });
    }
    strut(0.11, 0.59, 0.04, 0.13, 0.36, 0.02, 'th' + S); wheel(0.13, 0.35, 0.02, 0.048, 'kn' + S);
    strut(0.132, 0.33, 0.02, 0.14, 0.11, 0.03, 'kn' + S); wheel(0.14, 0.09, 0.03, 0.033, 'ft' + S);
    if (k < 0) { // one sock, one shoe
      b.add(loft([{ y: 0.07, x: k * 0.14, z: 0.03, rx: 0.038 }, { y: 0.2, x: k * 0.138, z: 0.027, rx: 0.042 }], { seg: N(10, 7), capB: false, fold: (a, y) => 1 + 0.12 * Math.sin(y * 150) }), { bone: 'kn' + S, color: white, tile: 'rib', paint: (x, y, z, c) => c.multiplyScalar(0.7) });
      b.add(blob(0.058, 0.038, 0.1, { e2: 2.4, w: N(10, 8), h: N(6, 5) }), { bone: 'ft' + S, color: '#8a2430', tile: 'glaze', rough: 0.25, p: [k * 0.14, 0.042, -0.015] });
      b.add(torus(0.04, 0.009, N(8, 6), 3), { bone: 'ft' + S, color: '#8a2430', rough: 0.25, p: [k * 0.14, 0.078, 0.0], r: [PI / 2 - 0.4, 0, 0] });
    } else b.add(blob(0.052, 0.028, 0.09, { e1: 3, w: N(12, 8), h: N(7, 5) }), { bone: 'ft' + S, ...dark, p: [k * 0.14, 0.03, -0.015] });
  }
  return b.build();
}
function faceDialGeo(q) {
  const b = new Builder(FACE_DEFS);
  for (const [bone, start] of [['jawT', 0], ['jawB', PI]]) {
    const g = new THREE.CircleGeometry(FR, Math.max(10, Math.round(22 * q)), start, PI).rotateY(PI).translate(0, FY0, -0.156);
    // CircleGeometry mirrors in x after turning round, so the top half stays on top
    b.add(g, { bone });
  }
  return b.build();
}
let faceTex = null;
function faceDialTexture() {
  if (faceTex) return faceTex;
  const cv = makeCanvas(256, 256), g = cv.getContext('2d');
  drawDial(g, 1, 256, 1);
  // winding holes read as eyes
  for (const d of [-1, 1]) { disc(g, 128 + d * 34, 98, 17, 19, 'rgba(120,80,40,0.9)'); disc(g, 128 + d * 34, 99, 12, 14, '#0a0302'); disc(g, 128 + d * 34 - 3, 95, 3, 3, '#ffcf90'); line(g, [[128 + d * 52, 66], [128 + d * 18, 76]], 4, '#2a1408'); }
  line(g, [[128 + 34, 114], [128 + 37, 142], [128 + 32, 168]], 3.5, 'rgba(90,20,10,0.75)');
  faceTex = new THREE.CanvasTexture(cv); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 4;
  return faceTex;
}
function createFace(o = {}) {
  const q = (o.quality ?? 2) <= 0 ? 0.35 : qual(o);
  const c = new Character(1.6); c.kind = 'face';
  const rig = new Rig(FACE_DEFS);
  const mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: 0x8fb0ff, rimAmt: 0.6 }));
  const mesh = skinned(cached('gface' + q, () => faceGeo(q)), rig, mat); c.body.add(mesh);
  const dm = c.use(decalMaterial(faceDialTexture(), { side: THREE.DoubleSide, rim: 0x8fb0ff }));
  dm.transparent = false; dm.depthWrite = true; dm.polygonOffset = false; dm.emissive.set(0xffffff); dm.emissiveMap = faceDialTexture(); dm.emissiveIntensity = 0.12;
  const dialMesh = skinnedShare(cached('gfacedial' + q, () => faceDialGeo(q)), mesh, dm); c.body.add(dialMesh);
  mesh.frustumCulled = dialMesh.frustumCulled = false;
  const dy = FY0 - rig.rest.head.y;
  c.anchor('head', rig.by.head, 0, dy, 0); c.anchor('face', rig.by.head, 0, dy, -0.14); c.anchor('handL', rig.by.haL, 0, -0.08, 0); c.anchor('handR', rig.by.haR, 0, -0.08, 0);
  const P = new Poser(rig, 16);
  const seedPose = o.variant ?? Math.floor(Math.random() * 5);
  const arm = (P, S, rx, rz, el, hand = 0, curl = 0, ry = 0) => { const k = S === 'L' ? -1 : 1; P.rot('sh' + S, rx, ry * k, rz * k); P.rot('el' + S, el); P.rot('ha' + S, hand); P.rot('fi' + S, curl); };
  const leg = (P, S, th, kn, ft = 0, out = 0) => { const k = S === 'L' ? -1 : 1; P.rot('th' + S, th, 0, out * k); P.rot('kn' + S, kn); P.rot('ft' + S, ft); };
  const cover = (P, S, target) => {
    const k = S === 'L' ? -1 : 1, M = new THREE.Matrix4(); for (const n of ['root', 'hips', 'spine', 'chest']) M.multiply(boneMatrix(P, n, _m));
    const sb = rig.by['sh' + S].userData.base, d = target.clone().applyMatrix4(M.invert()).sub(sb);
    const a = 0.286, b = 0.37, L = clamp(d.length(), b - a + 0.03, a + b - 0.005);
    const phi = Math.acos(clamp((L * L - a * a - b * b) / (2 * a * b), -1, 1));
    const v = V(0, -a - b * Math.cos(phi), -b * Math.sin(phi)).normalize();
    const qs = frameQuat(v, V(0, 0, 1), d.normalize(), V(k, -0.5, 0.2)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -k * 0.21));
    setRot(P, 'sh' + S, qs); P.t[P.i('el' + S)] = phi; P.rot('ha' + S, 0.35, 0, -k * 0.25);
  };
  const POSES = [
    (P) => { // reaching for you, head cocked
      P.rot('spine', -0.3); P.rot('chest', -0.12, -0.15, 0); P.rot('neck', 0.25); P.rot('head', 0.18, 0.1, 0.55);
      arm(P, 'R', 1.75, 0.05, 0.15, -0.2, -0.5); arm(P, 'L', -0.45, 0.35, 0.7, 0, 0.3);
      leg(P, 'L', 0.45, -0.45, 0.05); leg(P, 'R', -0.3, -0.15, 0.4);
    },
    (P) => { // hiding its face: counting
      P.rot('spine', -0.18); P.rot('neck', 0.05); P.rot('head', -0.12, 0, -0.12);
      for (const [S, k] of [['L', -1], ['R', 1]]) {
        cover(P, S, V(k * 0.12, 1.3, -0.37));
        P.rot('fi' + S, -0.25);
      }
      leg(P, 'L', 0.2, -0.35, 0.15, 0.04); leg(P, 'R', 0.2, -0.35, 0.15, 0.04);
    },
    (P) => { // on all fours, dial turned up
      P.mov('hips', 0, -0.25, 0.08); P.rot('hips', -0.75); P.rot('spine', -0.35); P.rot('chest', -0.15); P.rot('neck', 0.6); P.rot('head', 0.7, 0, -0.35);
      arm(P, 'L', 1.35, 0.3, 0.2, 0.6, -0.4); arm(P, 'R', 1.55, 0.45, 0.45, 0.4, -0.4);
      leg(P, 'L', 1.55, -2.0, 0.9, 0.28); leg(P, 'R', 1.0, -1.7, 0.75, 0.3);
    },
    (P) => { // caught mid-run
      P.rot('hips', -0.1, 0.25, 0.06); P.rot('spine', -0.22, 0.1, 0); P.rot('head', 0.05, -0.45, -0.3);
      arm(P, 'L', 1.9, 0.3, 0.9, -0.2, -0.4); arm(P, 'R', -0.9, 0.5, 0.9, 0.2, 0.4);
      leg(P, 'R', 1.0, -1.1, 0.1); leg(P, 'L', -0.6, -0.55, 0.3); P.mov('hips', 0, -0.03, 0);
    },
    (P) => { // head turned right over, arms out like a party game
      P.rot('spine', -0.14, 0, 0.14); P.rot('head', 0.0, 0.1, -1.5); P.rot('neck', 0, 0, -0.1);
      arm(P, 'L', 0.35, 1.45, 0.35, -0.2, -0.3); arm(P, 'R', 0.5, 0.75, 1.5, -0.3, -0.3);
      leg(P, 'L', 0, 0, 0, 0.12); leg(P, 'R', 0.55, -1.2, 0.5, 0.05);
    },
  ];
  const modes = ['still', 'creep', 'grab'];
  let keyA = 0, gape = 0;
  actor(c, rig, P, (P, mode, t, at, s) => {
    let key = mode, snap = false;
    switch (mode) {
      case 'creep': {
        const ph = t * 6.3;
        P.mov('hips', Math.sin(ph) * 0.04, -0.2 + Math.abs(Math.sin(ph)) * 0.035, 0.03); P.rot('hips', -0.6, Math.sin(ph) * 0.14, Math.sin(ph) * 0.1); P.rot('spine', -0.28); P.rot('chest', 0, -Math.sin(ph) * 0.18, 0);
        P.rot('neck', 0.45); P.rot('head', 0.42, 0, Math.sin(t * 5.2) * Math.sin(t * 1.9) * 0.6);
        for (const [S, d] of [['L', 1], ['R', -1]]) {
          const w = Math.sin(ph) * d, l = Math.max(0, Math.cos(ph) * d);
          arm(P, S, 1.2 + w * 0.55 + l * 0.3, 0.3 + l * 0.2, 0.3 + l * 0.8, 0.35 - l * 0.6, -0.3 + l * 0.5);
          leg(P, S, 0.95 - w * 0.55, -1.35 - l * 0.6, 0.6, 0.2);
        }
        break;
      }
      case 'grab': {
        const k = eo(0, 0.13, at), cl = eo(0.14, 0.3, at), j = Math.sin(t * 47) * 0.03;
        P.mov('hips', 0, 0.02 * k, -0.34 * k); P.rot('hips', -0.3 * k); P.rot('spine', -0.3 * k); P.rot('chest', -0.1, 0, j); P.rot('neck', 0.3 * k); P.rot('head', 0.28 * k + j, j, j * 2);
        for (const S of ['L', 'R']) arm(P, S, 1.9 + j, 0.75 - cl * 0.72, 0.3 + cl * 0.35, -0.2, -0.6 + cl * 1.4);
        leg(P, 'L', 0.85, -0.9, 0.2, 0.1); leg(P, 'R', -0.45, -0.3, 0.55, 0.1);
        break;
      }
      default: {
        const i = ((Math.round(s.pose ?? seedPose) % 5) + 5) % 5;
        POSES[i](P); key = 'p' + i; snap = true;
      }
    }
    return { key, snap };
  }, { modes });
  c.after = (mode, at, s, dt) => {
    if (mode !== 'still') keyA += dt * (mode === 'grab' ? 14 : 3);
    const step = Math.floor(keyA * 2) * 0.5;
    rig.by.key.quaternion.setFromAxisAngle(V(0, 0, 1), step * 2);
    gape = mode === 'grab' ? eo(0.04, 0.2, at) * (1 + 0.08 * Math.sin(c.time * 40)) : 0;
    rig.by.jawT.rotation.set(gape * 0.68, 0, 0); rig.by.jawB.rotation.set(-gape * 0.55, 0, 0);
  };
  c.update(0, {}); c.placed = false; c.lastKey = '';
  return c;
}

export const KEEPER_KINDS = { keeper: createKeeper, arm: createArm, face: createFace };
