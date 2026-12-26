// The five friends, Pip and her parents: one rig, many wardrobes.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, surface, loft, blob, tube, torus, Rig, Builder, Poser, skinned, skinnedShare, cached,
  bodyMaterial, depthOnlyMaterial, halo, jointY, makeCanvas } from './core.js';
import { Face, facePatch } from './face.js';
import { Character } from './base.js';
import { createKid, realKid, KID_KINDS } from './kids/index.js';
import { createPuppet, PUPPETS } from './puppet.js';
import { attachHats } from './hats.js';

const PI = Math.PI, TAU = PI * 2;
const HY = 1.335, HRX = 0.268, HRY = 0.256, HRZ = 0.248, HE = 2.35, HC = 1.07; // head centre and radii
const jawScale = (y) => { const t = clamp(-y / HRY, 0, 1); return 1 - 0.16 * t * t; };
const frontZ = (x, y) => -HRZ * Math.pow(Math.max(0.02, 1 - Math.pow(Math.abs(x / jawScale(y) / HRX), HE) - Math.pow(Math.abs(y / HRY), HE)), 1 / HE);
// point on (or lifted off) the head. az 0 = face, +PI/2 = character's right; el = elevation
export function headPt(az, el, lift = 0) {
  const sp = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2 / HE);
  const y = HRY * sp(Math.sin(el)), c = sp(Math.cos(el)), k = 1 + lift;
  return [HRX * c * sp(Math.sin(az)) * jawScale(y) * k, HY + y * k, -HRZ * c * sp(Math.cos(az)) * k];
}

export const SKIN = { milo: '#c98f68', sage: '#8a5a3c', dex: '#e3ac84', ivy: '#f0c6a4', wren: '#eab48f', pip: '#ffdfc8', alistair: '#d6ab90', odette: '#ecc3a8', gerald: '#efbd97', donna: '#efbd97' };
// Gerald and his little sister: the same hair, the same sea-green eyes, the same freckles.
const KIN_HAIR = '#9c5524', KIN_FACE = { eye: '#1f6b6e', eyeLight: '#79d0c0', brow: '#70391a', freckles: true };
export const LOOKS = {
  milo: { height: 1.66, hair: '#3a2417', top: '#d9a21f', pants: '#34405c', shoe: '#e8e2d6', accent: '#23262e',
    face: { eye: '#5a3418', brow: '#2c1a10', freckles: true, smirk: true } },
  sage: { height: 1.7, hair: '#1c1210', top: '#3f7050', pants: '#6a5848', shoe: '#7a3f2a', accent: '#e9dcc0',
    face: { eye: '#3b2012', brow: '#1a0f0a', lip: '#6e2f33', lashes: true, blush: 0.2 } },
  dex: { height: 1.68, hair: '#8a5a28', top: '#a8252c', pants: '#2b3550', shoe: '#f1ede4', accent: '#efe6d2',
    face: { eye: '#3d6a8a', eyeLight: '#7fb6d0', brow: '#5c3a1a', browW: 11, smirk: true, size: 0.96 } },
  ivy: { height: 1.62, hair: '#15121c', top: '#6d46a8', pants: '#2e2d38', shoe: '#2a2630', accent: '#e86a9a',
    face: { eye: '#2e2030', brow: '#14101a', lashes: true, lidded: 0.12, lip: '#a4475a' } },
  wren: { height: 1.56, hair: '#b0582a', top: '#f2c21c', pants: '#3b5a74', shoe: '#c4282c', accent: '#3f8a86',
    face: { eye: '#3e7048', eyeLight: '#8cc07a', brow: '#8a4420', freckles: true, lashes: true, size: 1.08 } },
  pip: { height: 1.1, hair: '#ffd9a8', top: '#fff2dc', pants: '#ffe6d0', shoe: '#ffe6d0', accent: '#ffc070', ghost: true,
    face: { eye: '#3a5480', eyeLight: '#8fb4e8', brow: '#7088b8', lip: '#7a6a98', blush: 0.22, size: 1.12, lashes: true, tiredBags: false } },
  alistair: { height: 1.72, hair: '#b9b4ae', top: '#d8d2c4', pants: '#3a332e', shoe: '#2a1c14', accent: '#5a3a2c',
    face: { eye: '#4a5a68', brow: '#8a847e', browW: 12, old: true, tiredBags: true, blush: 0.12, size: 0.88 } },
  odette: { height: 1.74, hair: '#3a2218', top: '#7ea0c4', pants: '#7ea0c4', shoe: '#4a3a40', accent: '#f1e6d8',
    face: { eye: '#4a3a5a', brow: '#3a2218', lashes: true, lip: '#a8484e', size: 0.94, blush: 0.24 } },
  gerald: { height: 1.6, hair: KIN_HAIR, top: '#44689a', pants: '#8eadcc', shoe: '#c8352e', accent: '#f08a24', ghost: true,
    glow: 0x1d2b3c, rim: 0xa8d4ff, rimAmt: 0.7, fade: 1.2, solid: true, float: 0.06, faceGlow: 0x162230,
    face: { ...KIN_FACE, blush: 0.2, size: 1.04 } },
  donna: { height: 1.68, hair: KIN_HAIR, top: '#4f6b4a', pants: '#38435c', shoe: '#7a5434', accent: '#b8404a',
    face: { ...KIN_FACE, lashes: true, lip: '#a85252', size: 0.95, blush: 0.22, old: true } },
};
const HUES = [0, 0.52, 0.3, 0.74]; // duplicate picks: rotate the signature garment

const RIG = (() => {
  const d = [['root', null, 0, 0, 0], ['hips', 'root', 0, 0.62, 0, 'YXZ'], ['spine', 'hips', 0, 0.72, 0], ['chest', 'spine', 0, 0.88, 0], ['neck', 'chest', 0, 1.055, 0], ['head', 'neck', 0, 1.1, 0, 'YXZ'],
    ['tail', 'head', 0, 1.36, 0.22], ['coat', 'hips', 0, 0.62, 0]];
  for (const [S, k] of [['L', -1], ['R', 1]]) d.push(
    ['sh' + S, 'chest', k * 0.2, 0.99, 0, 'ZXY'], ['el' + S, 'sh' + S, k * 0.262, 0.805, 0, 'ZXY'], ['ha' + S, 'el' + S, k * 0.296, 0.625, 0, 'ZXY'],
    ['th' + S, 'hips', k * 0.108, 0.59, 0, 'ZXY'], ['kn' + S, 'th' + S, k * 0.112, 0.34, 0], ['ft' + S, 'kn' + S, k * 0.115, 0.1, 0]);
  d.push(['torch', 'haR', 0.296, 0.57, -0.01]);
  d.push(['phonesNeck', 'chest', 0, 1.05, 0], ['phonesEars', 'head', 0, HY, 0], ['cordNeck', 'hips', -0.16, 0.69, -0.12], ['cordEars', 'hips', -0.16, 0.69, -0.12]); // Gerald's headphones: one set or the other is shown
  return d;
})();

function torsoSkin(x, y) {
  if (y < 0.8) return ['hips', 'spine', smooth(0.66, 0.8, y)];
  return ['spine', 'chest', smooth(0.8, 0.94, y)];
}

// ------------------------------------------------------------ parts
function head(b, look, skin, q) {
  const S = (n) => Math.max(6, Math.round(n * q));
  b.add(blob(HRX, HRY, HRZ, { e1: HE, e2: HE, w: S(32), h: S(22), deform: (p) => [p[0] * jawScale(p[1]), p[1], p[2]] }), { bone: 'head', color: skin, tile: 'skin', rough: 0.7, p: [0, HY, 0] });
  b.add(blob(0.024, 0.027, 0.03, { w: S(10), h: S(8) }), { bone: 'head', color: _shade(skin, 0.97), tile: 'skin', p: [0, HY - 0.052, frontZ(0, -0.052) - 0.004] });
  for (const k of [-1, 1]) {
    b.add(blob(0.034, 0.058, 0.045, { w: S(10), h: S(8) }), { bone: 'head', color: skin, tile: 'skin', p: [k * (HRX - 0.004), HY - 0.035, 0.015] });
    b.add(torus(0.022, 0.008, S(10), 4, PI * 1.4), { bone: 'head', color: _shade(skin, 0.78), r: [0, k * PI / 2, k * 0.4], p: [k * (HRX + 0.024), HY - 0.035, 0.015] });
  }
  b.add(loft([{ y: 1.02, rx: 0.075, rz: 0.07 }, { y: 1.12, rx: 0.068, rz: 0.066 }], { seg: S(10), capA: false, capB: false }), { bone: 'neck', color: _shade(skin, 0.9), tile: 'skin' });
}
function _shade(c, k) { return new THREE.Color(c).multiplyScalar(k); }

// scalp cap with its own hairline; thickness and curl bumps
function scalp(b, color, { front = 0.55, side = 0.02, back = -0.55, lift = 0.07, bump = 0, bf = 9, part = 0, q = 1, tile = 'hair', seg = 30 }) {
  const n = Math.round(seg * q), m = Math.round(12 * q);
  const hl = (az) => { const c = Math.cos(az); return c > 0 ? lerp(side, front, Math.pow(c, 0.8)) : lerp(side, back, Math.pow(-c, 0.6)); };
  const g = surface(n, m, (u, v) => {
    const az = u * TAU - PI, lo = hl(az), el = lerp(PI / 2, lo, v);
    const edge = smooth(0.82, 1, v);
    const l = lift * (1 - edge * 0.92) + bump * Math.abs(Math.sin(az * bf) * Math.sin(el * bf * 1.3)) * (1 - edge) + (part ? 0.02 * Math.sin(az * 3 + el * 4) : 0);
    return headPt(az, el, l + 0.004);
  }, { flip: true, uvScale: [14, 4] });
  b.add(g, { bone: 'head', color, tile, rough: 0.62, paint: hairPaint });
}
const hairPaint = (x, y, z, c) => c.multiplyScalar(0.82 + 0.34 * smooth(HY - 0.1, HY + 0.3, y) + 0.06 * Math.sin(x * 90 + z * 70));
function lock(b, color, path, r, { bone = 'head', flat = 1.7, seg = 6, sides = 6, taper = [1, 1.05, 0.75, 0.04] } = {}) {
  const pts = path.map(p => p.length === 3 && p.abs ? p : headPt(p[0], p[1], p[2]));
  b.add(tube(pts, taper.map(k => k * r), { seg, sides, flat, normal: (p) => { const n = V(p.x, p.y - HY, p.z).normalize(); const t = V(-n.z, 0, n.x); if (t.lengthSq() < 0.01) t.set(1, 0, 0); return t.normalize().toArray(); }, uvd: 3 }), { bone, color, tile: 'hair', rough: 0.55, paint: hairPaint });
}

const HAIR = {
  milo(b, col, q) { // tousled curls
    scalp(b, col, { front: 0.62, side: 0.0, back: -0.6, lift: 0.07, bump: 0.04, q });
    const R = seeded(3);
    for (let i = 0; i < 24; i++) {
      const az = (i * 2.4) % TAU - PI, el = 0.6 + R() * 0.85, fr = Math.cos(az) > 0.5;
      const e = fr ? Math.max(el, 0.85) : el, dir = R() > 0.5 ? 1 : -1;
      lock(b, col, [[az, e + 0.12, 0.05], [az + 0.22 * dir, e + 0.02, 0.19], [az + 0.3 * dir, e - 0.2, 0.15], [az + 0.12 * dir, e - 0.24, 0.1]], 0.036, { flat: 1.15, seg: 6, sides: 5 });
    }
    for (const [a, d] of [[-0.5, 0.1], [-0.12, 0.16], [0.28, 0.12]]) lock(b, col, [[a - 0.3, 1.05, 0.05], [a, 0.88, 0.18], [a + d + 0.12, 0.62, 0.15], [a + d + 0.3, 0.55, 0.1]], 0.044, { flat: 1.4 });
  },
  sage(b, col, q) { // close curls with two puffs
    scalp(b, col, { front: 0.6, side: 0.05, back: -0.45, lift: 0.05, bump: 0.028, bf: 13, q, tile: 'wool', seg: 36 });
    for (const k of [-1, 1]) {
      const c = headPt(k * 1.75, 0.98, 0.32);
      b.add(blob(0.118, 0.112, 0.112, { w: Math.round(18 * q), h: Math.round(14 * q), deform: (p, u, v) => { const n = 1 + 0.13 * Math.sin(u * TAU * 7) * Math.sin(v * PI * 8) + 0.07 * Math.sin(u * TAU * 13 + v * 20) * Math.sin(v * PI); return [p[0] * n, p[1] * n, p[2] * n]; } }),
        { bone: 'head', color: col, tile: 'wool', rough: 0.75, p: c, paint: hairPaint });
      const t = headPt(k * 1.72, 0.95, 0.12);
      b.add(torus(0.07, 0.018, 14, 5), { bone: 'head', color: '#e0a83a', p: t, r: [PI / 2 - 0.35, 0, -k * 0.6] });
    }
    for (const a of [-0.55, 0.62]) lock(b, col, [[a, 0.72, 0.05], [a + Math.sign(a) * 0.14, 0.52, 0.12], [a + Math.sign(a) * 0.2, 0.3, 0.07], [a + Math.sign(a) * 0.1, 0.22, 0.09]], 0.016, { flat: 1, seg: 7, sides: 5 });
  },
  dex(b, col, q) { // short sides, big swept quiff
    scalp(b, col, { front: 0.68, side: 0.1, back: -0.4, lift: 0.04, q });
    b.add(blob(0.17, 0.082, 0.14, { w: 18, h: 10, deform: (p, u, v) => { const n = 1 + 0.06 * Math.sin(p[0] * 75 + p[2] * 25); return [p[0], p[1] * n * (1 + p[0] * 1.6), p[2] * n]; } }), { bone: 'head', color: col, tile: 'hair', rough: 0.55, p: [0.015, HY + 0.262, -0.075], r: [0.25, 0.18, 0.1], paint: hairPaint });
    for (let i = 0; i < 6; i++) {
      const a = -0.78 + i * 0.24;
      lock(b, col, [[a * 0.9, 0.7, 0.04], [a - 0.02, 0.9, 0.27 - Math.abs(a) * 0.06], [a + 0.55, 1.05, 0.27], [a * 0.4 + 1.55, 1.02, 0.12], [a * 0.3 + 2.0, 0.85, 0.02]], 0.038, { flat: 1.25, seg: 8, taper: [0.7, 1.1, 0.95, 0.55, 0.04] });
    }
    for (let i = 0; i < 6; i++) { const k = i < 3 ? -1 : 1, a = k * (1.5 + (i % 3) * 0.55); lock(b, col, [[a, 1.15, 0.04], [a + k * 0.2, 0.7, 0.07], [a + k * 0.35, 0.3, 0.04]], 0.042, { flat: 2.2, seg: 5 }); }
  },
  ivy(b, col, q) { // glossy bob with fringe
    scalp(b, col, { front: 0.6, side: -0.2, back: -0.65, lift: 0.085, part: 1, q });
    for (let i = 0; i < 17; i++) {
      const a = 0.98 + i * ((TAU - 1.96) / 16), k = Math.sin(a) >= 0 ? 1 : -1;
      lock(b, col, [[a, 1.15, 0.09], [a, 0.5, 0.17], [a - k * 0.02, -0.2, 0.17], [a - k * 0.13, -0.66, 0.12], [a - k * 0.2, -0.74, 0.04]], 0.048, { flat: 1.9, seg: 8, sides: 6, taper: [0.8, 1.1, 1, 0.6, 0.05] });
    }
    for (let i = 0; i < 8; i++) {
      const a = -0.78 + i * 0.22;
      lock(b, col, [[a - 0.12, 1.2, 0.08], [a, 0.86, 0.15], [a + 0.04, 0.55 - (i % 2) * 0.05, 0.11], [a + 0.05, 0.45 - (i % 2) * 0.05, 0.085]], 0.036, { flat: 1.7 });
    }
    for (const [dy, c] of [[0, '#e86a9a'], [-0.04, '#58c0b8']]) { const p = headPt(1.0, 0.45, 0.23); b.add(blob(0.042, 0.011, 0.012, { e2: 3, w: 8, h: 6 }), { bone: 'head', color: c, rough: 0.35, p: [p[0], p[1] + dy, p[2]], r: [0, -1.0, 0.25] }); }
  },
  wren(b, col, q) { // fringe and two plaits, peeking out of the hood
    scalp(b, col, { front: 0.6, side: 0.0, back: -0.55, lift: 0.05, q });
    for (let i = 0; i < 7; i++) {
      const a = -0.68 + i * 0.23;
      lock(b, col, [[a + 0.15, 1.15, 0.05], [a, 0.82, 0.12], [a - 0.12, 0.56 - (i % 2) * 0.06, 0.08], [a - 0.2, 0.5 - (i % 2) * 0.06, 0.07]], 0.033, { flat: 1.6 });
    }
    for (const k of [-1, 1]) {
      let p = headPt(k * 1.25, -0.25, 0.07);
      for (let i = 0; i < 5; i++) {
        const c = [p[0] + k * i * 0.006, p[1] - i * 0.056, p[2] - i * 0.026];
        b.add(blob(0.042 - i * 0.004, 0.04, 0.038 - i * 0.003, { w: 9, h: 7 }), { bone: 'head', color: col, tile: 'hair', p: c, r: [0, 0, (i % 2 ? 0.4 : -0.4)], paint: hairPaint });
        if (i === 4) { b.add(torus(0.022, 0.011, 10, 5), { bone: 'head', color: '#3f8a86', p: [c[0], c[1] - 0.036, c[2]], r: [PI / 2, 0, 0] }); b.add(tube([[c[0], c[1] - 0.04, c[2]], [c[0] + k * 0.01, c[1] - 0.1, c[2] - 0.01]], [0.024, 0.022, 0.002], { seg: 4, sides: 6 }), { bone: 'head', color: col, tile: 'hair' }); }
      }
    }
  },
  pip(b, col, q) { // long soft hair with a ribbon
    scalp(b, col, { front: 0.58, side: -0.1, back: -0.6, lift: 0.07, q });
    for (let i = 0; i < 11; i++) {
      const a = 1.25 + i * ((TAU - 2.5) / 10), k = Math.sin(a) >= 0 ? 1 : -1, x = Math.sin(a) * 0.3, z = -Math.cos(a) * 0.29;
      const pts = [headPt(a, 1.0, 0.07), headPt(a, 0.1, 0.16), [x * 0.98 + k * 0.02, HY - 0.2, z], [x * 0.9, HY - 0.36 - (i % 2) * 0.04, z * 1.08 + 0.02]];
      b.add(tube(pts, [0.04, 0.062, 0.05, 0.004], { seg: 9, sides: 6, flat: 1.7, normal: [Math.cos(a), 0, Math.sin(a)], uvd: 3 }), { bone: 'head', color: col, tile: 'hair', paint: hairPaint });
    }
    for (let i = 0; i < 6; i++) { const a = -0.62 + i * 0.25; lock(b, col, [[a - 0.1, 1.2, 0.07], [a, 0.8, 0.13], [a + 0.08, 0.52, 0.09]], 0.038); }
    const p = headPt(-0.9, 0.95, 0.17);
    for (const k of [-1, 1]) b.add(blob(0.062, 0.034, 0.02, { w: 10, h: 8, deform: (v) => [v[0], v[1] * (0.35 + Math.abs(v[0]) / 0.06), v[2]] }), { bone: 'head', color: '#ffd089', emit: 0.25, p: [p[0] + k * 0.048, p[1], p[2]], r: [0, 0.7, k * 0.35] });
    b.add(blob(0.02, 0.02, 0.022, { w: 8, h: 6 }), { bone: 'head', color: '#ffc070', emit: 0.25, p });
  },
  alistair(b, col, q) { // thin on top, wild at the sides, moustache
    scalp(b, col, { front: -0.1 + 1.25, side: 0.0, back: -0.5, lift: 0.012, q });
    for (const k of [-1, 1]) for (const [az, el, lift, rx, ry] of [[1.35, 0.3, 0.07, 0.07, 0.085], [1.95, 0.22, 0.1, 0.085, 0.095], [2.55, 0.02, 0.04, 0.09, 0.08]]) {
      b.add(blob(rx, ry, rx, { w: 12, h: 9, deform: (p, u, v) => { const n = 1 + 0.16 * Math.sin(u * TAU * 5 + v * 9) * Math.sin(v * PI * 4); return [p[0] * n, p[1] * n, p[2] * n]; } }), { bone: 'head', color: col, tile: 'hair', p: headPt(k * az, el, lift), r: [0.3, 0, k * 0.5], paint: hairPaint });
      lock(b, col, [[k * az, el + 0.1, 0.12], [k * (az + 0.2), el + 0.12, 0.34], [k * (az + 0.35), el + 0.3, 0.38]], 0.022, { flat: 1.3, seg: 5, sides: 4 });
    }
    for (const [a, e] of [[-0.25, 1.25], [0.1, 1.35], [0.4, 1.2]]) lock(b, col, [[a, e, 0.0], [a + 0.15, e + 0.05, 0.16], [a + 0.55, e, 0.17]], 0.011, { seg: 5, sides: 4 });
    for (const k of [-1, 1]) b.add(tube([[k * 0.002, HY - 0.083, frontZ(0, -0.083) - 0.02], [k * 0.04, HY - 0.086, frontZ(0.04, -0.086) - 0.024], [k * 0.082, HY - 0.108, frontZ(0.082, -0.108) - 0.016], [k * 0.108, HY - 0.098, frontZ(0.108, -0.1) - 0.008]], [0.012, 0.022, 0.013, 0.001], { seg: 8, sides: 6 }), { bone: 'head', color: col, tile: 'hair' });
  },
  gerald(b, col, q) { // 1986: centre parting, feathered wings, a bit long at the back
    scalp(b, col, { front: 0.66, side: -0.05, back: -0.6, lift: 0.075, part: 1, q: q * 0.92 });
    for (const k of [-1, 1]) {
      for (let i = 0; i < 3; i++) { // the wings: up off the parting and swept back over the ears
        const e = 1.28 - i * 0.27;
        lock(b, col, [[k * 0.04, e, 0.07], [k * (0.42 + i * 0.1), e - 0.16 + (i ? 0 : 0.02), 0.25 - i * 0.02], [k * (1.05 + i * 0.1), e - 0.42, 0.22], [k * (1.75 + i * 0.08), e - 0.62, 0.11], [k * (2.2 + i * 0.05), e - 0.66, 0.05]], 0.044, { flat: 1.7, seg: 7, sides: 5 });
      }
      for (let i = 0; i < 3; i++) { const a = k * (1.95 + i * 0.45); lock(b, col, [[a, 0.55, 0.07], [a + k * 0.1, -0.1, 0.13], [a + k * 0.14, -0.6, 0.09], [a + k * 0.28, -0.82, 0.14]], 0.043, { flat: 1.9, seg: 6, sides: 5 }); }
    }
    lock(b, col, [[PI, 0.6, 0.07], [PI, -0.1, 0.12], [PI + 0.05, -0.75, 0.1]], 0.05, { flat: 1.9, seg: 6 });
  },
  donna(b, col, q) { // the same colour, going grey, in a practical bob
    const grey = new THREE.Color('#bcb6b2'), base = new THREE.Color(col);
    const salt = '#' + base.clone().lerp(grey, 0.5).getHexString(), half = '#' + base.clone().lerp(grey, 0.2).getHexString();
    scalp(b, col, { front: 0.62, side: -0.15, back: -0.6, lift: 0.07, part: 1, q });
    for (let i = 0; i < 13; i++) {
      const a = 1.02 + i * ((TAU - 2.04) / 12), k = Math.sin(a) >= 0 ? 1 : -1;
      lock(b, i % 4 === 1 ? salt : i % 2 ? half : col, [[a, 1.15, 0.08], [a, 0.45, 0.16], [a - k * 0.03, -0.25, 0.16], [a - k * 0.12, -0.62, 0.12], [a - k * 0.16, -0.66, 0.05]], 0.049, { flat: 1.9, seg: 7, sides: 5 });
    }
    for (const [a, e, c, w] of [[-0.1, 1.3, salt, 0.03], [0.05, 1.28, col, 0.045], [0.3, 1.25, half, 0.04]]) lock(b, c, [[a, e, 0.06], [a + 0.45, 0.9, 0.17], [a + 1.0, 0.55, 0.14], [a + 1.4, 0.2, 0.09]], w, { flat: 1.8, seg: 8 });
    lock(b, salt, [[-0.15, 1.3, 0.06], [-0.6, 0.92, 0.15], [-1.1, 0.5, 0.14], [-1.3, 0.0, 0.1]], 0.036, { flat: 1.8, seg: 8 });
  },
  odette(b, col, q) { // swept up into a low bun, loose tendrils
    scalp(b, col, { front: 0.62, side: -0.05, back: -0.6, lift: 0.07, q });
    for (let i = 0; i < 10; i++) {
      const k = i < 5 ? -1 : 1, a = k * (0.15 + (i % 5) * 0.42);
      lock(b, col, [[a, 0.9 - (i % 5) * 0.1, 0.06], [a + k * 0.55, 0.75, 0.14], [a + k * 1.2, 0.35, 0.13], [k * 2.75, -0.1, 0.1]], 0.04, { flat: 1.8, seg: 9 });
    }
    b.add(blob(0.135, 0.11, 0.095, { w: 18, h: 12, deform: (p, u, v) => { const n = 1 + 0.08 * Math.sin(u * TAU * 3 + v * 14); return [p[0] * n, p[1] * n, p[2] * n]; } }), { bone: 'head', color: col, tile: 'hair', p: headPt(PI, -0.25, 0.28), paint: hairPaint });
    for (const k of [-1, 1]) lock(b, col, [[k * 0.8, 0.55, 0.09], [k * 1.15, 0.0, 0.14], [k * 1.05, -0.5, 0.13], [k * 1.2, -0.85, 0.16]], 0.018, { flat: 1.2, seg: 9 });
    b.add(torus(0.08, 0.009, 16, 5, PI), { bone: 'head', color: '#e9d9a8', metal: 0.8, rough: 0.3, p: headPt(PI, 0.25, 0.3), r: [-0.5, 0, 0] });
  },
};

// torso: rings from hem to collar
function torso(b, color, { tile = 'knit', hem = 0.6, waist = 0.178, chest = 0.215, bulk = 1, seg = 26, folds = 0.035, q = 1, paint, rimHem = null, hemColor, hemTile = 'rib' } = {}) {
  const fold = (a, y) => 1 + folds * Math.sin(a * 7 + y * 23) * smooth(0.86, 0.66, y) + folds * 0.6 * Math.sin(a * 3 - y * 41) * smooth(0.95, 0.75, y) * smooth(0.64, 0.7, y);
  const B = bulk;
  b.add(loft([
    { y: hem, rx: 0.182 * B, rz: 0.14 * B, e: 2.6 }, { y: hem + 0.07, rx: 0.197 * B, rz: 0.152 * B, e: 2.6 }, { y: 0.77, rx: waist * B, rz: 0.134 * B, e: 2.6 },
    { y: 0.9, rx: chest * B, rz: 0.148 * B, e: 2.8 }, { y: 0.995, rx: chest * 0.99 * B, rz: 0.13 * B, e: 2.8 }, { y: 1.045, rx: 0.15, rz: 0.105, e: 2.4 }, { y: 1.075, rx: 0.085, rz: 0.08 },
  ], { seg: Math.round(seg * q), sub: 2, fold, capA: true, capB: false }), { color, tile, skin: torsoSkin, paint: paint || ((x, y, z, c) => c.multiplyScalar(0.86 + 0.18 * smooth(0.6, 1.02, y))) });
  if (hemColor) b.add(loft([{ y: hem - 0.012, rx: 0.184 * B, rz: 0.143 * B, e: 2.6 }, { y: hem + 0.014, rx: 0.195 * B, rz: 0.153 * B, e: 2.6 }, { y: hem + 0.04, rx: 0.193 * B, rz: 0.15 * B, e: 2.6 }], { seg: Math.round(22 * q), capA: false, capB: false, uvd: 14 }), { color: hemColor, tile: hemTile, skin: torsoSkin });
}

function arm(b, k, color, o) {
  const S = k < 0 ? 'L' : 'R', q = o.q, { tile = 'knit', fat = 1, cuff = null, end = 0.615, skin, bare = null, endFat = 1 } = o;
  const X = (y) => k * lerp(0.205, 0.297, clamp((0.99 - y) / 0.365, 0, 1));
  const R = [[1.035, 0.052], [1.005, 0.082], [0.94, 0.083], [0.865, 0.07], [0.805, 0.067], [0.75, 0.069], [0.68, 0.07 * endFat], [end, 0.064 * endFat]];
  const elbow = jointY('sh' + S, 'el' + S, 0.805, 0.055);
  const limb = (from, to, col, tl, grow = 1) => loft(R.filter(r => r[0] <= from + 0.001 && r[0] >= to - 0.001).map(([y, r]) => ({ y, x: X(y) - (y > 1.02 ? k * 0.02 : 0), rx: r * fat * grow, rz: r * fat * grow })), { seg: Math.round(12 * q), capA: true, capB: to === end,
    fold: (a, y) => 1 + 0.07 * Math.sin(y * 120 + a * 2) * Math.exp(-((y - 0.8) ** 2) / 0.0024) });
  if (bare) {
    b.add(limb(1.035, 0.805, color), { color, tile, skin: elbow });
    b.add(loft([0.83, 0.75, 0.66, end].map((y, i) => ({ y, x: X(y), rx: [0.055, 0.052, 0.042, 0.034][i] })), { seg: Math.round(10 * q) }), { color: bare, tile: 'skin', skin: elbow });
    b.add(torus(0.063, 0.02, Math.round(12 * q), 5), { color, tile, bone: 'el' + S, p: [X(0.79), 0.79, 0], r: [PI / 2, 0, 0] });
  } else b.add(limb(1.035, end, color), { color, tile, skin: elbow, paint: o.paint });
  if (cuff) b.add(loft([{ y: end + 0.042, x: X(end + 0.042), rx: 0.062 * fat * endFat }, { y: end + 0.02, x: X(end + 0.02), rx: 0.063 * fat * endFat }, { y: end - 0.008, x: X(end), rx: 0.05 * endFat }], { seg: Math.round(12 * q), capA: false, capB: false, uvd: 16 }), { color: cuff, tile: 'rib', bone: 'el' + S });
  hand(b, k, skin, q, o.handPaint);
}
function hand(b, k, skin, q, paint) {
  const S = k < 0 ? 'L' : 'R', x = k * 0.3, bone = 'ha' + S, o = { bone, color: skin, tile: 'skin', rough: 0.7, paint };
  b.add(blob(0.034, 0.052, 0.046, { e1: 2.6, e2: 2.6, w: Math.round(10 * q), h: Math.round(8 * q) }), { ...o, p: [x, 0.575, 0] });
  for (let i = 0; i < 4; i++) {
    const z = -0.031 + i * 0.021, l = [0.052, 0.062, 0.058, 0.045][i];
    b.add(tube([[x + k * 0.004, 0.545, z], [x + k * 0.006, 0.54 - l * 0.55, z * 1.04], [x - k * 0.016, 0.54 - l, z * 1.04]], [0.0135, 0.0128, 0.0115, 0.0015], { seg: 3, sides: 4 }), { ...o });
  }
  b.add(tube([[x - k * 0.005, 0.595, -0.028], [x - k * 0.024, 0.565, -0.056], [x - k * 0.033, 0.53, -0.062]], [0.019, 0.016, 0.013, 0.002], { seg: 3, sides: 4 }), { ...o });
}

function leg(b, k, o) {
  const S = k < 0 ? 'L' : 'R', q = o.q, { color, tile = 'denim', fat = 1, bare = null, shorts = false } = o;
  const knee = jointY('th' + S, 'kn' + S, 0.34, 0.055), x = (y) => k * lerp(0.108, 0.115, clamp((0.59 - y) / 0.49, 0, 1));
  const R = [[0.66, 0.09], [0.57, 0.108], [0.46, 0.094], [0.36, 0.083], [0.31, 0.082], [0.22, 0.082], [0.135, 0.079], [0.105, 0.084]];
  b.add(loft(R.map(([y, r]) => ({ y, x: x(y), rx: r * fat, rz: r * fat * 1.03 })), { seg: Math.round(12 * q), fold: (a, y) => 1 + 0.08 * Math.sin(y * 105 + a) * (Math.exp(-((y - 0.15) ** 2) / 0.0015) + 0.7 * Math.exp(-((y - 0.33) ** 2) / 0.001)) }),
    { color, tile, skin: knee, paint: (px, y, z, c) => c.multiplyScalar(0.9 + 0.14 * Math.exp(-((y - 0.45) ** 2) / 0.012) * (z < 0 ? 1 : 0)) });
}
function shoe(b, k, color, { sole = '#e9e4da', lace = '#f4f1ea', q = 1, welly = false, bare = false } = {}) {
  const S = k < 0 ? 'L' : 'R', x = k * 0.115, bone = 'ft' + S;
  if (bare) {
    b.add(blob(0.056, 0.042, 0.095, { e2: 2.3, w: 12, h: 9 }), { bone, color, tile: 'skin', p: [x, 0.06, -0.035] });
    for (let i = 0; i < 4; i++) b.add(blob(0.015, 0.016, 0.018, { w: 7, h: 5 }), { bone, color, p: [x + (i - 1.5) * 0.025 * -k, 0.043, -0.128 + Math.abs(i - 0.5) * 0.007] });
    b.add(loft([{ y: 0.16, x, rx: 0.038 }, { y: 0.07, x, rx: 0.042 }], { seg: 10 }), { bone, color, tile: 'skin' });
    return;
  }
  if (welly) {
    b.add(loft([{ y: 0.29, x, rx: 0.092, rz: 0.095 }, { y: 0.2, x, rx: 0.085, rz: 0.088 }, { y: 0.11, x, rx: 0.083, rz: 0.09 }], { seg: 16, capA: false }), { color, tile: 'rubber', rough: 0.22, skin: (px, y) => ['kn' + S, 'ft' + S, smooth(0.17, 0.1, y)] });
    b.add(torus(0.091, 0.012, 16, 5), { bone: 'kn' + S, color: _shade(color, 0.7), rough: 0.3, p: [x, 0.29, 0], r: [PI / 2, 0, 0] });
  }
  b.add(blob(0.088, 0.064, 0.14, { e1: 2.4, e2: 2.5, w: Math.round(16 * q), h: Math.round(10 * q), deform: (p) => [p[0] * (1 - 0.12 * Math.max(0, p[2] / 0.14)), p[1] * (p[2] < -0.04 ? 0.82 : 1) - (p[2] < -0.04 ? 0.01 : 0), p[2]] }), { bone, color, tile: welly ? 'rubber' : 'leather', rough: welly ? 0.22 : 0.65, p: [x, 0.08, -0.033] });
  b.add(blob(0.096, 0.022, 0.15, { e1: 4, e2: 2.6, w: Math.round(18 * q), h: 4 }), { bone, color: sole, tile: 'rubber', p: [x, 0.022, -0.033] });
  if (welly) return;
  b.add(torus(0.062, 0.02, Math.round(14 * q), 5), { bone, color: _shade(color, 0.8), tile: 'rib', p: [x, 0.125, 0], r: [PI / 2, 0, 0] });
  for (let i = 0; i < 3; i++) {
    const z = -0.07 - i * 0.027, y = 0.135 - i * 0.012;
    b.add(tube([[x - 0.036, y - 0.012, z], [x, y + 0.008, z - 0.008], [x + 0.036, y - 0.012, z - 0.016]], 0.007, { seg: 4, sides: 4 }), { bone, color: lace });
  }
  for (const d of [-1, 1]) b.add(tube([[x, 0.14, -0.06], [x + d * 0.04, 0.15, -0.07], [x + d * 0.055, 0.12, -0.085]], 0.0065, { seg: 6, sides: 4 }), { bone, color: lace });
}
function hips(b, color, tile = 'denim') {
  b.add(blob(0.176, 0.1, 0.128, { e1: 2.6, e2: 2.6, w: 16, h: 10 }), { bone: 'hips', color, tile, p: [0, 0.625, 0] });
}
function belt(b, color) {
  b.add(loft([{ y: 0.645, rx: 0.182, rz: 0.136, e: 2.6 }, { y: 0.685, rx: 0.183, rz: 0.138, e: 2.6 }], { seg: 20, capA: false, capB: false }), { bone: 'hips', color, tile: 'leather' });
  b.add(blob(0.03, 0.022, 0.012, { e1: 4, e2: 4, w: 8, h: 6 }), { bone: 'hips', color: '#d8b460', metal: 0.9, rough: 0.3, p: [0, 0.665, -0.14] });
}
function hoodDown(b, color, lining, q) {
  // soft folded hood lying on the upper back and wrapping the neck
  const g = surface(Math.round(22 * q), 10, (u, v) => {
    const a = lerp(-2.55, 2.55, u), side = Math.cos(a / 2.55 * PI / 2), r = 0.1 + Math.sin(v * PI) * 0.035;
    const x = Math.sin(a) * (r + 0.035 * v), y = 1.085 - v * (0.04 + 0.2 * side * side) + 0.012 * Math.sin(a * 4) * v;
    const z = Math.cos(a) * (0.085 + 0.02 * v) + 0.085 * Math.sin(v * PI) * side + 0.07 * v * side;
    return [x, y, z];
  }, { closed: false });
  b.add(g, { bone: 'chest', color, tile: 'knit' });
  b.add(torus(0.103, 0.022, Math.round(20 * q), 6, PI * 1.55), { bone: 'chest', color: lining, tile: 'knit', p: [0, 1.072, 0.008], r: [-PI / 2 + 0.2, 0, -PI * 0.275] });
}
function pocket(b, color, x, y, w, h, z, tile = 'knit', bone = 'spine') {
  b.add(blob(w, h, 0.018, { e1: 5, e2: 5, w: 14, h: 8 }), { bone, color, tile, p: [x, y, z] });
}
function button(b, color, x, y, z, r = 0.014, bone = 'chest') { b.add(blob(r, r, r * 0.5, { w: 8, h: 6 }), { bone, color, rough: 0.3, p: [x, y, z] }); }

function headphones(b, q) {
  const band = [];
  for (let i = 0; i <= 8; i++) { const a = lerp(-1.62, 1.62, i / 8); band.push([Math.sin(a) * 0.322, HY - 0.02 + Math.cos(a) * 0.342, 0.035]); }
  b.add(tube(band, 0.017, { seg: Math.round(18 * q), sides: 6, flat: 1.6, normal: [0, 0, 1] }), { bone: 'head', color: '#23262e', rough: 0.35 });
  b.add(tube(band.slice(2, 7).map(p => [p[0] * 0.93, p[1] - 0.02, p[2]]), 0.016, { seg: 10, sides: 6, flat: 2, normal: [0, 0, 1] }), { bone: 'head', color: '#3a3f4c', tile: 'leather' });
  for (const k of [-1, 1]) {
    const x = k * 0.296;
    b.add(blob(0.045, 0.086, 0.074, { e1: 2.8, e2: 2.6, w: 14, h: 10 }), { bone: 'head', color: '#23262e', rough: 0.3, p: [x + k * 0.008, HY - 0.035, 0.025] });
    b.add(torus(0.058, 0.022, 16, 6), { bone: 'head', color: '#4a4f5c', tile: 'leather', p: [x - k * 0.022, HY - 0.035, 0.025], r: [0, PI / 2, 0], s: [1, 1.2, 1] });
    b.add(torus(0.038, 0.006, 16, 4), { bone: 'head', color: '#e0a82c', metal: 0.8, rough: 0.3, p: [x + k * 0.052, HY - 0.035, 0.025], r: [0, PI / 2, 0] });
  }
}
function glasses(b, { r = 0.068, color = '#caa24a', y = HY - 0.012, sq = 1 } = {}) {
  const z = frontZ(0.085, y - HY) - 0.034;
  for (const k of [-1, 1]) {
    b.add(torus(r, 0.0075, 22, 5), { bone: 'head', color, metal: 0.8, rough: 0.3, p: [k * 0.084, y, z], r: [0, -k * 0.2, 0], s: [1, sq, 1] });
    b.add(tube([[k * (0.084 + r), y + 0.012, z + 0.014], [k * 0.258, y + 0.02, z + 0.1], [k * 0.282, y + 0.005, 0.0], [k * 0.272, y - 0.04, 0.035]], 0.0065, { seg: 8, sides: 4 }), { bone: 'head', color, metal: 0.8, rough: 0.3 });
  }
  b.add(tube([[-0.084 + r, y + 0.012, z - 0.012], [0, y + 0.028, z - 0.02], [0.084 - r, y + 0.012, z - 0.012]], 0.0065, { seg: 6, sides: 4 }), { bone: 'head', color, metal: 0.8, rough: 0.3 });
}
function flashlight(b) {
  const x = 0.296, z = -0.008;
  b.add(loft([{ y: 0.63, x, z, rx: 0.02 }, { y: 0.52, x, z, rx: 0.022 }, { y: 0.49, x, z, rx: 0.036 }, { y: 0.455, x, z, rx: 0.038 }], { seg: 10, capB: false }), { bone: 'torch', color: '#3b414c', tile: 'brushed', metal: 0.7, rough: 0.35 });
  b.add(blob(0.033, 0.008, 0.033, { w: 10, h: 4 }), { bone: 'torch', color: '#fff2c0', emit: 2.2, p: [x, 0.457, z] });
  b.add(torus(0.023, 0.005, 10, 4), { bone: 'torch', color: '#d94f30', p: [x, 0.585, z], r: [PI / 2, 0, 0] });
}

// ------------------------------------------------------------ wardrobes
function dress(kind, b, pal, q) {
  const skin = SKIN[kind], { hair, top, pants, shoe: sh, accent } = pal;
  head(b, pal, skin, q);
  HAIR[kind](b, hair, q);
  const o = { q, skin };
  const both = (f) => { f(-1); f(1); };
  if (kind === 'milo') {
    torso(b, top, { q, bulk: 1.05, hemColor: _shade(top, 0.82) });
    hips(b, pants);
    both(k => { arm(b, k, top, { ...o, fat: 1.08, cuff: _shade(top, 0.82) }); leg(b, k, { q, color: pants }); shoe(b, k, sh, { q, sole: '#f4f0e6', lace: '#d9a21f' }); });
    hoodDown(b, top, _shade(top, 0.72), q);
    // kangaroo pocket with slanted openings
    b.add(loft([{ y: 0.655, z: -0.082, rx: 0.14, rz: 0.084, e: 3 }, { y: 0.71, z: -0.082, rx: 0.142, rz: 0.086, e: 3 }, { y: 0.775, z: -0.074, rx: 0.098, rz: 0.075, e: 3 }], { seg: 22 }), { bone: 'spine', color: _shade(top, 0.93), tile: 'knit' });
    both(k => b.add(tube([[k * 0.142, 0.67, -0.12], [k * 0.125, 0.725, -0.152], [k * 0.092, 0.775, -0.142]], 0.009, { seg: 6, sides: 5 }), { bone: 'spine', color: _shade(top, 0.7) }));
    both(k => { b.add(tube([[k * 0.045, 1.05, -0.09], [k * 0.058, 0.97, -0.155], [k * 0.05, 0.875, -0.163]], 0.0085, { seg: 8, sides: 5 }), { bone: 'chest', color: '#f1ead8', tile: 'weave' }); b.add(loft([{ y: 0.88, x: k * 0.05, z: -0.163, rx: 0.012 }, { y: 0.845, x: k * 0.05, z: -0.163, rx: 0.013 }], { seg: 6 }), { bone: 'chest', color: '#8a8f9a', metal: 0.8, rough: 0.3 }); });
    headphones(b, q);
  } else if (kind === 'sage') {
    torso(b, accent, { q, bulk: 0.95, tile: 'weave', folds: 0.015 }); // shirt
    // open cardigan: two front panels and back, leaving a V of shirt
    const card = (u, v) => {
      const y = lerp(0.53, 1.05, v), gap = lerp(0.3, 0.2, v) + smooth(0.55, 1, v) * 0.42;
      const a = lerp(gap, TAU - gap, u), r = y < 0.75 ? lerp(0.212, 0.19, smooth(0.6, 0.77, y)) : y < 1 ? lerp(0.19, 0.222, smooth(0.77, 0.92, y)) : lerp(0.222, 0.1, smooth(0.97, 1.05, y));
      const f = 1 + 0.022 * Math.sin(a * 9) * smooth(0.8, 0.55, y);
      return [Math.sin(a) * r * f * 1.02, y, -Math.cos(a) * r * 0.76 * f * (1 + 0.06 * smooth(0.9, 1.02, y))];
    };
    b.add(surface(Math.round(30 * q), 14, card, { closed: false }), { color: top, tile: 'knit', skin: torsoSkin });
    for (const u of [0, 1]) { const pts = []; for (let i = 0; i <= 8; i++) { const p = card(u, i / 8); pts.push([p[0] * 1.02, p[1], p[2] * 1.02]); } b.add(tube(pts, 0.017, { seg: 14, sides: 5, uvd: 14 }), { color: _shade(top, 0.8), tile: 'rib', skin: torsoSkin }); }
    { const pts = []; for (let i = 0; i <= 14; i++) pts.push(card(i / 14, 0.012)); b.add(tube(pts, 0.017, { seg: 26, sides: 5, uvd: 14 }), { color: _shade(top, 0.8), tile: 'rib', bone: 'hips' }); }
    hips(b, pants, 'weave');
    both(k => { arm(b, k, top, { ...o, fat: 1.06, cuff: _shade(top, 0.8) }); leg(b, k, { q, color: pants, tile: 'weave' }); shoe(b, k, sh, { q, sole: '#3a2418', lace: '#e9dcc0' }); });
    for (const y of [0.64, 0.73, 0.815]) button(b, '#c98a40', -0.06, y, -0.163, 0.015, y < 0.75 ? 'hips' : 'spine');
    pocket(b, _shade(top, 0.9), -0.125, 0.67, 0.058, 0.052, -0.142, 'knit', 'hips'); pocket(b, _shade(top, 0.9), 0.125, 0.67, 0.058, 0.052, -0.142, 'knit', 'hips');
    b.add(blob(0.042, 0.056, 0.012, { e1: 6, e2: 6, w: 10, h: 8 }), { bone: 'hips', color: '#a8402c', tile: 'leather', p: [0.125, 0.715, -0.152], r: [0, 0, -0.15] }); // notebook
    b.add(tube([[0.145, 0.73, -0.166], [0.16, 0.8, -0.168]], 0.007, { seg: 3, sides: 6 }), { bone: 'hips', color: '#e8b830' });
    both(k => b.add(blob(0.052, 0.012, 0.05, { e2: 2.6, w: 10, h: 6 }), { bone: 'chest', color: '#f4ecd8', tile: 'weave', p: [k * 0.052, 1.06, -0.084], r: [-0.55, k * 0.5, -k * 0.35] }));
    glasses(b, { r: 0.066 });
  } else if (kind === 'dex') {
    const rib = (x, y, z, c) => { if (Math.abs(y - 0.617) < 0.006 || Math.abs(y - 0.632) < 0.004) c.set(accent); };
    torso(b, top, { q, bulk: 1.07, chest: 0.228, tile: 'wool', folds: 0.022, hemColor: accent });
    hips(b, pants);
    both(k => { arm(b, k, accent, { ...o, tile: 'leather', fat: 1.1, cuff: top }); leg(b, k, { q, color: pants }); shoe(b, k, sh, { q, sole: '#c4302c', lace: '#20242e' }); });
    both(k => b.add(blob(0.096, 0.062, 0.096, { w: 14, h: 10 }), { bone: 'sh' + (k < 0 ? 'L' : 'R'), color: top, tile: 'wool', p: [k * 0.207, 0.99, 0], r: [0, 0, -k * 0.45] }));
    // stand collar, placket, snaps and letter
    for (const [y, c] of [[1.055, accent], [1.075, top], [1.092, accent]]) b.add(torus(0.096, 0.014, Math.round(22 * q), 6, PI * 1.7), { bone: 'chest', color: c, tile: 'rib', p: [0, y, 0.004], r: [-PI / 2 + 0.12, 0, -PI * 0.35] });
    b.add(tube([[0, 0.62, -0.158], [0, 0.69, -0.166], [0, 0.77, -0.142], [0, 0.9, -0.158], [0, 1.0, -0.14], [0, 1.045, -0.11]], 0.012, { seg: 12, sides: 5 }), { color: accent, tile: 'weave', skin: torsoSkin });
    for (const [y, z] of [[0.66, -0.175], [0.76, -0.156], [0.855, -0.163], [0.95, -0.165]]) button(b, '#f4f1ea', 0, y, z, 0.014, y < 0.8 ? 'spine' : 'chest');
    b.add(tube([[-0.14, 0.87, -0.146], [-0.128, 0.965, -0.148], [-0.103, 0.915, -0.16], [-0.078, 0.965, -0.156], [-0.064, 0.87, -0.166]].map(p => V(...p)), 0.0115, { seg: 24, sides: 5 }), { bone: 'chest', color: accent, tile: 'wool' });
    both(k => b.add(tube([[k * 0.155, 0.67, -0.104], [k * 0.115, 0.76, -0.128]], 0.011, { seg: 4, sides: 5 }), { bone: 'spine', color: accent, tile: 'leather' }));
  } else if (kind === 'ivy') {
    const splats = [['#f2c84a', 0.09, 0.78, 0.03], ['#4fc3c8', -0.12, 0.9, 0.028], ['#e8648c', -0.05, 0.69, 0.035], ['#f4f0e8', 0.14, 0.66, 0.022]];
    const paint = (x, y, z, c) => { c.multiplyScalar(0.86 + 0.18 * smooth(0.6, 1.02, y)); if (z < 0) for (const [col, px, py, r] of splats) if (Math.hypot(x - px, y - py) < r * (1 + 0.5 * Math.sin((x - px) * 300) * Math.sin((y - py) * 260))) c.set(col); };
    torso(b, top, { q, bulk: 1.16, hem: 0.545, waist: 0.19, seg: 40, folds: 0.055, paint, hemColor: _shade(top, 0.8) });
    hips(b, pants);
    const hp = (x, y, z, c) => { const n = Math.sin(x * 210 + 1) * Math.sin(y * 170) * Math.sin(z * 190 + 2); if (y < 0.56 && n > 0.28) c.set(x < 0 ? '#4fc3c8' : '#f2c84a'); else if (y < 0.56 && n < -0.35) c.set('#e8648c'); };
    both(k => { arm(b, k, top, { ...o, fat: 1.17, endFat: 1.14, end: 0.585, cuff: _shade(top, 0.8), handPaint: hp }); leg(b, k, { q, color: pants, fat: 0.92 }); shoe(b, k, sh, { q, sole: '#e8e4ee', lace: '#e86a9a' }); });
    b.add(torus(0.108, 0.033, Math.round(24 * q), 7), { bone: 'chest', color: _shade(top, 0.82), tile: 'rib', p: [0, 1.064, 0.0], r: [PI / 2 - 0.1, 0, 0] });
    for (const [col, x, y] of [['#f2c84a', -0.19, 0.86], ['#4fc3c8', 0.17, 0.72]]) b.add(blob(0.022, 0.016, 0.006, { w: 8, h: 5 }), { bone: 'spine', color: col, p: [x * 0.9, y, -0.17], r: [0, -x * 2, 0.5] });
    b.add(tube([[0.172, 0.66, -0.12], [0.192, 0.74, -0.13]], 0.009, { seg: 3, sides: 6 }), { bone: 'spine', color: '#b98a50' }); b.add(blob(0.013, 0.026, 0.01, { w: 8, h: 6 }), { bone: 'spine', color: '#4fc3c8', p: [0.196, 0.76, -0.133], r: [0, 0, -0.25] }); // paint brush
  } else if (kind === 'wren') {
    torso(b, top, { q, tile: 'rubber', bulk: 0.98, folds: 0.012 });
    // flared raincoat skirt
    b.add(surface(Math.round(32 * q), 6, (u, v) => {
      const a = lerp(0.09, TAU - 0.09, u), y = lerp(0.72, 0.41, v), f = 1 + 0.06 * Math.sin(a * 8) * v;
      const r = lerp(0.183, 0.255, Math.pow(v, 0.8));
      return [Math.sin(a) * r * f, y, -Math.cos(a) * r * 0.79 * f];
    }, { closed: false, flip: true }), { color: top, tile: 'rubber', rough: 0.28, bone: 'coat' });
    { const pts = []; for (let i = 0; i <= 16; i++) { const a = lerp(0.09, TAU - 0.09, i / 16), f = 1 + 0.06 * Math.sin(a * 8); pts.push([Math.sin(a) * 0.256 * f, 0.41, -Math.cos(a) * 0.202 * f]); } b.add(tube(pts, 0.011, { seg: 40, sides: 4 }), { bone: 'coat', color: _shade(top, 0.78), rough: 0.3 }); }
    hips(b, pants);
    both(k => { arm(b, k, top, { ...o, tile: 'rubber', fat: 1.07, endFat: 1.1, cuff: _shade(top, 0.75) }); leg(b, k, { q, color: pants, fat: 0.94 }); });
    shoe(b, -1, sh, { q, welly: true, sole: '#7a1a1c' });
    shoe(b, 1, '#e8e4da', { q, sole: '#8a8f9a', lace: '#3f8a86' });
    b.add(loft([{ y: 0.175, x: 0.115, rx: 0.086 }, { y: 0.11, x: 0.115, rx: 0.084 }], { seg: 12, capA: false, capB: false }), { bone: 'ftR', color: '#e86a9a', tile: 'stripe' });
    // toggles
    for (const y of [0.64, 0.76, 0.88]) { button(b, '#5a3418', 0.035, y, y < 0.7 ? -0.166 : y < 0.8 ? -0.138 : -0.152, 0.019, y < 0.8 ? 'spine' : 'chest'); b.add(tube([[-0.05, y, -0.155], [0.035, y, y < 0.8 && y > 0.7 ? -0.148 : -0.172]], 0.006, { seg: 3, sides: 4 }), { bone: y < 0.8 ? 'spine' : 'chest', color: '#e8dcc0' }); }
    both(k => pocket(b, _shade(top, 0.92), k * 0.14, 0.555, 0.06, 0.05, -0.17, 'rubber', 'coat'));
    // hood up: a shell around the head with a round opening for the face, softly peaked at the back
    const hp = (th, ph, k = 1) => { // th measured from the face axis, ph around it (0 = top)
      const st = Math.sin(th), peak = 1 + 0.16 * Math.exp(-((th - 2.2) ** 2) / 0.16 - ph * ph / 0.5);
      let x = 0.325 * st * Math.sin(ph) * k * peak, y = HY + 0.318 * st * Math.cos(ph) * k * peak, z = -0.305 * Math.cos(th) * k * peak + 0.012;
      if (y < HY - 0.235) { const d = HY - 0.235 - y; y = HY - 0.235 - d * 0.12; x *= 1 - d * 0.9; z *= 1 - d * 0.7; }
      return [x, y, z];
    };
    b.add(surface(Math.round(32 * q), 9, (u, v) => hp(lerp(0.95, 3.05, v), u * TAU - PI), { flip: true }), { bone: 'head', color: top, tile: 'rubber', rough: 0.28 });
    const brim = []; for (let i = 0; i <= 20; i++) brim.push(hp(0.95, i / 20 * TAU - PI, 1.0));
    b.add(tube(brim, 0.021, { seg: 30, sides: 5 }), { bone: 'head', color: _shade(top, 0.84), tile: 'rubber', rough: 0.3 });
    // little backpack with a charm
    b.add(blob(0.135, 0.15, 0.085, { e1: 3, e2: 3, w: 18, h: 12 }), { bone: 'chest', color: accent, tile: 'weave', p: [0, 0.86, 0.215] });
    pocket(b, _shade(accent, 0.82), 0, 0.81, 0.088, 0.065, 0.3, 'weave', 'chest');
    b.add(tube([[-0.07, 0.85, 0.317], [0, 0.87, 0.322], [0.07, 0.85, 0.317]], 0.007, { seg: 8, sides: 4 }), { bone: 'chest', color: '#e8dcc0' });
    both(k => b.add(tube([[k * 0.08, 0.99, 0.15], [k * 0.125, 1.065, 0.02], [k * 0.14, 0.97, -0.15], [k * 0.165, 0.86, -0.135], [k * 0.11, 0.76, 0.13]], 0.017, { seg: 14, sides: 5, flat: 0.5, normal: [1, 0, 0] }), { bone: 'chest', color: _shade(accent, 0.7), tile: 'weave' }));
    b.add(blob(0.028, 0.028, 0.016, { w: 8, h: 6 }), { bone: 'chest', color: '#f4f0e8', p: [0.12, 0.76, 0.3] });
  } else if (kind === 'alistair') {
    torso(b, top, { q, bulk: 0.96, tile: 'weave' });
    hips(b, pants, 'weave'); belt(b, '#241a14');
    const vest = (u, v) => {
      const y = lerp(0.66, 1.035, v), gap = smooth(0.5, 1, v) * 0.75 + 0.035, a = lerp(gap, TAU - gap, u);
      const r = y < 0.77 ? lerp(0.2, 0.188, smooth(0.66, 0.77, y)) : y < 1 ? lerp(0.188, 0.221, smooth(0.77, 0.91, y)) : lerp(0.221, 0.13, smooth(0.97, 1.04, y));
      return [Math.sin(a) * r * 1.02, y, -Math.cos(a) * r * 0.755];
    };
    b.add(surface(Math.round(30 * q), 12, vest, { closed: false }), { color: accent, tile: 'wool', skin: torsoSkin });
    for (const y of [0.7, 0.77, 0.84]) button(b, '#d8b460', 0, y, y < 0.72 ? -0.162 : y < 0.8 ? -0.148 : -0.162, 0.015, y < 0.8 ? 'spine' : 'chest');
    b.add(tube([[0.0, 0.77, -0.156], [0.06, 0.73, -0.16], [0.12, 0.76, -0.135]], 0.006, { seg: 10, sides: 4 }), { bone: 'spine', color: '#e0bc60', metal: 0.9, rough: 0.3 });
    both(k => { arm(b, k, top, { ...o, tile: 'weave', bare: skin }); leg(b, k, { q, color: pants, tile: 'weave' }); shoe(b, k, sh, { q, sole: '#1a120c', lace: '#2a1c14' }); b.add(blob(0.052, 0.012, 0.04, { w: 10, h: 6 }), { bone: 'chest', color: '#f1ede2', p: [k * 0.052, 1.062, -0.078], r: [-0.55, k * 0.5, -k * 0.35] }); });
    glasses(b, { r: 0.056, color: '#9aa0a8', y: HY - 0.03, sq: 0.8 });
  } else if (kind === 'odette') {
    torso(b, top, { q, bulk: 0.93, waist: 0.155, chest: 0.205, tile: 'weave', folds: 0.012 });
    skirt(b, top, { q, waist: 0.17, hem: 0.34, y0: 0.73, tile: 'weave' });
    both(k => { arm(b, k, top, { ...o, tile: 'weave', fat: 0.88, cuff: null }); b.add(blob(0.095, 0.078, 0.09, { w: 14, h: 10, deform: (p, u) => { const f = 1 + 0.06 * Math.sin(u * TAU * 7); return [p[0] * f, p[1], p[2] * f]; } }), { bone: 'sh' + (k < 0 ? 'L' : 'R'), color: top, tile: 'weave', p: [k * 0.212, 0.975, 0] }); shoe(b, k, sh, { q, sole: '#2a2028', lace: sh }); });
    b.add(torus(0.108, 0.02, 26, 6), { bone: 'chest', color: accent, tile: 'lace', p: [0, 1.05, 0.0], r: [PI / 2 - 0.12, 0, 0] });
    b.add(loft([{ y: 0.715, rx: 0.165, rz: 0.124, e: 2.6 }, { y: 0.76, rx: 0.163, rz: 0.123, e: 2.6 }], { seg: 22, capA: false, capB: false }), { bone: 'spine', color: accent, tile: 'lace' });
    for (const d of [-1, 1]) b.add(tube([[0, 0.73, -0.13], [d * 0.075, 0.7, -0.165], [d * 0.06, 0.52, -0.235]], [0.013, 0.02, 0.01, 0.004], { seg: 7, sides: 4, flat: 1.8 }), { bone: 'coat', color: accent });
    b.add(blob(0.022, 0.028, 0.012, { w: 10, h: 8 }), { bone: 'chest', color: '#f0d890', metal: 0.8, rough: 0.25, p: [0, 0.975, -0.145] });
  } else if (kind === 'gerald') {
    // striped T-shirt: crisp bands, each its own ring
    const prof = [[0.6, 0.176, 0.136], [0.67, 0.186, 0.142], [0.77, 0.17, 0.128], [0.9, 0.204, 0.14], [0.995, 0.2, 0.123], [1.045, 0.142, 0.1], [1.074, 0.084, 0.08]];
    const at = (y) => { let i = 0; while (i < prof.length - 2 && y > prof[i + 1][0]) i++; const [y0, a, c] = prof[i], [y1, d, e] = prof[i + 1], t = clamp((y - y0) / (y1 - y0), 0, 1); return { y, rx: lerp(a, d, t), rz: lerp(c, e, t), e: 2.6 }; };
    const cuts = [0.63, 0.67, 0.715, 0.77, 0.815, 0.86, 0.9, 0.945, 0.995, 1.04, 1.074];
    for (let i = 0; i < cuts.length - 1; i++) b.add(loft([at(cuts[i]), at(cuts[i + 1])], { seg: Math.round(18 * q), capA: false, capB: false }), { color: i % 2 ? '#c8463a' : '#f3ead6', tile: 'knit', skin: torsoSkin });
    // open denim jacket
    const jk = (u, v) => {
      const y = lerp(0.66, 1.052, v), gap = lerp(0.34, 0.3, v) + smooth(0.6, 1, v) * 0.36, a = lerp(gap, TAU - gap, u);
      const p = at(y), f = 1.11 + 0.015 * Math.sin(a * 9 + y * 30);
      return [Math.sin(a) * p.rx * f, y, -Math.cos(a) * p.rz * f * 1.03];
    };
    b.add(surface(Math.round(24 * q), 10, jk, { closed: false }), { color: top, tile: 'denim', skin: torsoSkin, paint: (x, y, z, c) => c.multiplyScalar(0.86 + 0.2 * smooth(0.66, 1.02, y)) });
    for (const u of [0, 1]) { const pts = []; for (let i = 0; i <= 8; i++) { const p = jk(u, i / 8); pts.push([p[0] * 1.02, p[1], p[2] * 1.02]); } b.add(tube(pts, 0.011, { seg: 9, sides: 4 }), { color: _shade(top, 0.75), tile: 'denim', skin: torsoSkin }); }
    { const pts = []; for (let i = 0; i <= 14; i++) pts.push(jk(i / 14, 0.02)); b.add(tube(pts, 0.015, { seg: 18, sides: 4 }), { color: _shade(top, 0.78), tile: 'denim', skin: torsoSkin }); }
    both(k => {
      b.add(blob(0.066, 0.014, 0.052, { e2: 3, w: 10, h: 6 }), { bone: 'chest', color: _shade(top, 1.12), tile: 'denim', p: [k * 0.084, 1.052, -0.092], r: [-0.62, k * 0.55, -k * 0.5] }); // collar
      b.add(blob(0.05, 0.013, 0.011, { e1: 4, e2: 4, w: 10, h: 6 }), { bone: 'chest', color: _shade(top, 0.72), tile: 'denim', p: [k * 0.135, 0.935, -0.143], r: [0, -k * 0.45, 0] });
    });
    // two pin badges
    b.add(blob(0.028, 0.028, 0.008, { w: 14, h: 8 }), { bone: 'chest', color: '#ffd23a', metal: 0.3, rough: 0.25, emit: 0.15, p: [0.136, 0.894, -0.166], r: [0, -0.45, 0] });
    for (const [dx, dy] of [[-0.008, 0.007], [0.008, 0.007], [-0.009, -0.007], [0, -0.011], [0.009, -0.007]]) b.add(blob(0.0038, 0.0042, 0.003, { w: 6, h: 4 }), { bone: 'chest', color: '#2a1c14', p: [0.139 + dx, 0.894 + dy, -0.1745 + dx * 0.45] });
    b.add(blob(0.022, 0.022, 0.007, { w: 12, h: 7 }), { bone: 'chest', color: '#d8333a', metal: 0.3, rough: 0.25, emit: 0.15, p: [0.102, 0.852, -0.17], r: [0, -0.35, 0] });
    b.add(torus(0.011, 0.0035, 10, 4), { bone: 'chest', color: '#f6f2ea', p: [0.103, 0.852, -0.178], r: [0, -0.35, 0] });
    hips(b, pants); belt(b, '#5a3a22');
    both(k => {
      arm(b, k, top, { ...o, tile: 'denim', fat: 1.07, cuff: _shade(top, 0.82) }); leg(b, k, { q, color: pants });
      shoe(b, k, sh, { q, sole: '#f4f0e6', lace: '#f4f1ea' });
      const x = k * 0.115, bone = 'ft' + (k < 0 ? 'L' : 'R');
      b.add(loft([{ y: 0.205, x, rx: 0.084, rz: 0.09 }, { y: 0.14, x, rx: 0.085, rz: 0.091 }, { y: 0.09, x, rx: 0.082, rz: 0.095 }], { seg: Math.round(16 * q), capA: false, capB: false }), { bone, color: sh, tile: 'weave' });
      b.add(torus(0.082, 0.012, Math.round(18 * q), 5), { bone, color: '#f4f0e6', tile: 'rubber', p: [x, 0.205, 0], r: [PI / 2, 0, 0], s: [1, 1.07, 1] });
      b.add(blob(0.033, 0.055, 0.018, { e1: 3, w: 10, h: 8 }), { bone, color: '#f4f0e6', tile: 'weave', p: [x, 0.19, -0.088], r: [-0.35, 0, 0] }); // tongue flopping out
      // laces trailing on the floor
      b.add(tube([[x + k * 0.02, 0.14, -0.1], [x + k * 0.085, 0.1, -0.13], [x + k * 0.1, 0.012, -0.15], [x + k * 0.15, 0.008, -0.12]], 0.0075, { seg: 8, sides: 4 }), { bone, color: '#f4f1ea' });
      b.add(tube([[x - k * 0.02, 0.14, -0.1], [x - k * 0.03, 0.09, -0.17], [x + k * 0.01, 0.01, -0.215], [x + k * 0.07, 0.008, -0.22]], 0.0075, { seg: 8, sides: 4 }), { bone, color: '#f4f1ea' });
    });
    // Walkman on the belt
    const wx = -0.166, wz = -0.108, wr = [0, 0.75, 0];
    b.add(blob(0.05, 0.07, 0.022, { e1: 6, e2: 6, w: 14, h: 10 }), { bone: 'hips', color: '#b9c0cc', tile: 'brushed', metal: 0.8, rough: 0.3, p: [wx, 0.625, wz], r: wr });
    b.add(blob(0.033, 0.024, 0.006, { e1: 5, e2: 5, w: 10, h: 6 }), { bone: 'hips', color: '#1c2028', rough: 0.15, p: [wx - 0.015, 0.633, wz - 0.016], r: wr });
    for (const d of [-1, 1]) b.add(torus(0.008, 0.0028, 10, 4), { bone: 'hips', color: '#e8e4da', p: [wx - 0.0195 + d * 0.0105, 0.633, wz - 0.021 - d * 0.0098], r: wr });
    b.add(blob(0.036, 0.009, 0.007, { e1: 5, e2: 5, w: 8, h: 4 }), { bone: 'hips', color: accent, emit: 0.15, p: [wx - 0.016, 0.584, wz - 0.017], r: wr });
    // orange foam headphones, round the neck or on the ears, each with its cable
    const foam = { color: accent, tile: 'wool', rough: 0.95, emit: 0.08 }, chrome = { color: '#c4cad4', metal: 0.85, rough: 0.3 };
    // each cord hangs between the Walkman and its headphones, so hiding both bones folds it to nothing
    const cord = (set, top) => (x, y) => ['cord' + set, 'phones' + set, smooth(0.7, top, y)];
    { const band = []; for (let i = 0; i <= 8; i++) { const a = lerp(-2.45, 2.45, i / 8); band.push([Math.sin(a) * 0.118, 1.062 - 0.008 * Math.cos(a), 0.01 + Math.cos(a) * 0.105]); }
      b.add(tube(band, 0.009, { seg: Math.round(20 * q), sides: 5 }), { bone: 'phonesNeck', ...chrome });
      for (const k of [-1, 1]) { const p = [k * 0.092, 1.035, -0.103]; b.add(torus(0.028, 0.019, Math.round(14 * q), 5), { bone: 'phonesNeck', ...foam, p, r: [-0.55, -k * 0.5, 0] }); b.add(blob(0.03, 0.03, 0.01, { w: 10, h: 6 }), { bone: 'phonesNeck', ...chrome, p, r: [-0.55, -k * 0.5, 0] }); }
      b.add(tube([[-0.096, 1.02, -0.12], [-0.13, 0.93, -0.17], [-0.085, 0.82, -0.168], [-0.135, 0.72, -0.165], [wx, 0.69, wz - 0.012]], 0.0055, { seg: 20, sides: 4 }), { bone: 'phonesNeck', color: '#20222a', skin: cord('Neck', 1.02) }); }
    { const band = []; for (let i = 0; i <= 8; i++) { const a = lerp(-1.55, 1.55, i / 8); band.push([Math.sin(a) * 0.345, HY - 0.02 + Math.cos(a) * 0.388, 0.02]); }
      b.add(tube(band, 0.01, { seg: Math.round(18 * q), sides: 5, normal: [0, 0, 1] }), { bone: 'phonesEars', ...chrome });
      for (const k of [-1, 1]) { b.add(torus(0.042, 0.03, Math.round(14 * q), 5), { bone: 'phonesEars', ...foam, p: [k * 0.318, HY - 0.035, 0.018], r: [0, PI / 2, 0] }); b.add(blob(0.012, 0.044, 0.044, { w: 8, h: 10 }), { bone: 'phonesEars', ...chrome, p: [k * 0.338, HY - 0.035, 0.018] }); }
      b.add(tube([[-0.33, HY - 0.085, 0.01], [-0.29, 1.13, -0.08], [-0.17, 1.0, -0.175], [-0.085, 0.85, -0.17], [-0.135, 0.72, -0.165], [wx, 0.69, wz - 0.012]], 0.0055, { seg: 22, sides: 4 }), { bone: 'phonesEars', color: '#20222a', skin: cord('Ears', 1.25) }); }
  } else if (kind === 'donna') {
    torso(b, top, { q, bulk: 1.13, hem: 0.52, waist: 0.185, chest: 0.224, tile: 'quilt', folds: 0.02, seg: 28, hemColor: _shade(top, 0.78) });
    hips(b, pants);
    both(k => { arm(b, k, top, { ...o, tile: 'quilt', fat: 1.17, endFat: 1.1, cuff: _shade(top, 0.75) }); leg(b, k, { q, color: pants }); shoe(b, k, sh, { q, sole: '#2c2018', lace: '#e8dcc0' }); });
    both(k => b.add(loft([{ y: 0.17, x: k * 0.115, rx: 0.087, rz: 0.094 }, { y: 0.09, x: k * 0.115, rx: 0.086, rz: 0.098 }], { seg: 14, capA: false, capB: false }), { bone: 'ft' + (k < 0 ? 'L' : 'R'), color: sh, tile: 'leather' }));
    hoodDown(b, top, _shade(top, 0.7), q);
    b.add(torus(0.16, 0.036, Math.round(26 * q), 6, PI * 1.25), { bone: 'chest', color: '#c9b79a', tile: 'fur', p: [0, 1.03, 0.045], r: [PI / 2 - 0.3, 0, -PI * 0.125] }); // fur trim
    // zip and flap pockets
    b.add(tube([[0, 0.53, -0.17], [0, 0.6, -0.184], [0, 0.77, -0.16], [0, 0.9, -0.176], [0, 1.0, -0.152]], 0.0075, { seg: 14, sides: 4 }), { color: '#d8c9a0', metal: 0.7, rough: 0.35, skin: torsoSkin });
    both(k => pocket(b, _shade(top, 0.85), k * 0.112, 0.655, 0.064, 0.048, -0.161, 'quilt', 'hips'));
    // scarf, wound once with two ends
    b.add(torus(0.096, 0.037, Math.round(26 * q), 8), { bone: 'chest', color: accent, tile: 'knit', p: [0, 1.068, -0.004], r: [PI / 2 - 0.12, 0, 0], s: [1.06, 1, 1] });
    for (const [x, len, c] of [[0.045, 0.34, accent], [0.095, 0.24, '#' + _shade(accent, 0.82).getHexString()]]) {
      b.add(tube([[x * 0.6, 1.06, -0.12], [x, 0.97, -0.188], [x * 1.1, 1.05 - len, -0.19]], [0.026, 0.032, 0.033, 0.004], { seg: 8, sides: 6, flat: 0.34, normal: [0, 0, 1] }), { color: c, tile: 'knit', skin: torsoSkin });
      for (const d of [-1, 0, 1]) b.add(tube([[x * 1.1 + d * 0.018, 1.055 - len, -0.19], [x * 1.1 + d * 0.022, 1.02 - len, -0.192]], 0.004, { seg: 2, sides: 3 }), { color: '#f0e4d0', skin: torsoSkin });
    }
    // thermos in her left hand
    const tx = -0.335, tz = -0.035;
    b.add(loft([{ y: 0.46, x: tx, z: tz, rx: 0.043 }, { y: 0.475, x: tx, z: tz, rx: 0.047 }, { y: 0.64, x: tx, z: tz, rx: 0.047 }, { y: 0.665, x: tx, z: tz, rx: 0.036 }], { seg: 14 }), { bone: 'haL', color: '#c03a32', metal: 0.6, rough: 0.28 });
    b.add(loft([{ y: 0.662, x: tx, z: tz, rx: 0.04 }, { y: 0.715, x: tx, z: tz, rx: 0.038 }], { seg: 14 }), { bone: 'haL', color: '#d4d8de', metal: 0.9, rough: 0.25 });
    for (const y of [0.49, 0.62]) b.add(torus(0.048, 0.005, 16, 4), { bone: 'haL', color: '#d4d8de', metal: 0.9, rough: 0.25, p: [tx, y, tz], r: [PI / 2, 0, 0] });
  } else if (kind === 'pip') {
    torso(b, top, { q, tile: 'lace', bulk: 0.9, folds: 0.02, waist: 0.17, chest: 0.19 });
    skirt(b, top, { q, waist: 0.165, hem: 0.27, y0: 0.76, y1: 0.24, tile: 'weave', scallop: true });
    both(k => { arm(b, k, top, { ...o, tile: 'weave', fat: 0.85, endFat: 0.9, cuff: null }); b.add(blob(0.088, 0.078, 0.085, { w: 12, h: 9 }), { bone: 'sh' + (k < 0 ? 'L' : 'R'), color: top, tile: 'lace', p: [k * 0.208, 0.975, 0] }); leg(b, k, { q, color: skin, tile: 'skin', fat: 0.55 }); shoe(b, k, skin, { bare: true }); });
    b.add(torus(0.1, 0.022, 24, 6), { bone: 'chest', color: '#ffffff', tile: 'lace', p: [0, 1.055, 0], r: [PI / 2 - 0.1, 0, 0] });
    for (const d of [-1, 1]) b.add(tube([[0, 1.02, -0.13], [d * 0.05, 1.0, -0.16], [d * 0.03, 0.9, -0.168]], 0.01, { seg: 6, sides: 4, flat: 1.6 }), { bone: 'chest', color: accent, emit: 0.2 });
    b.add(loft([{ y: 0.6, x: 0.305, z: -0.035, rx: 0.014 }, { y: 0.49, x: 0.29, z: -0.05, rx: 0.014 }], { seg: 8 }), { bone: 'haR', color: '#fff6c8', emit: 0.7 }); // chalk
  }
}

function skirt(b, color, { q, waist, hem, y0, y1 = 0.04, tile, scallop }) {
  const g = surface(Math.round(36 * q), 12, (u, v) => {
    const a = u * TAU, y = lerp(y0, y1, v) + (scallop ? 0.022 * Math.abs(Math.sin(a * 8)) * v ** 6 : 0);
    const r = lerp(waist, hem, Math.pow(v, 0.75)), f = 1 + 0.085 * Math.sin(a * 11) * v + 0.04 * Math.sin(a * 5 + 1) * v;
    return [Math.sin(a) * r * f, y, -Math.cos(a) * r * 0.8 * f];
  }, { flip: true, uvScale: [14, 8] });
  b.add(g, { color, tile, skin: (x, y) => ['hips', 'coat', smooth(0.66, 0.4, y)], paint: (x, y, z, c) => c.multiplyScalar(0.8 + 0.25 * smooth(y1, y0, y)) });
}

// ------------------------------------------------------------ animation
const env = (t, a, b, edge = 0.35) => smooth(a, a + edge, t) * smooth(b, b - edge, t);

function armPose(P, S, rx, ry, rz, el, hand = 0) { // rz positive = outward on either side
  const k = S === 'L' ? -1 : 1;
  P.rot('sh' + S, rx, ry * k, rz * k); P.rot('el' + S, el, 0, 0); P.rot('ha' + S, hand, 0, 0);
}
function legPose(P, S, th, kn, ft = 0, out = 0) { const k = S === 'L' ? -1 : 1; P.rot('th' + S, th, 0, out * k); P.rot('kn' + S, kn); P.rot('ft' + S, ft); }
function clearArm(P, S) { for (const n of ['sh', 'el', 'ha']) { const i = P.i(n + S); P.t[i] = P.t[i + 1] = P.t[i + 2] = 0; } }

export function poseHuman(c, P, anim, t, at, s) {
  const br = Math.sin(t * 2.1);
  const base = (arms = true) => {
    P.rot('chest', br * 0.018); P.mov('chest', 0, br * 0.003, 0); P.rot('head', -br * 0.008);
    if (arms) { armPose(P, 'L', 0.04, 0, 0.09 + br * 0.012, 0.18); armPose(P, 'R', 0.04, 0, 0.09 + br * 0.012, 0.18); }
  };
  const phase = c.phase;
  const speed = s.speed || 0;
  switch (anim) {
    case 'walk': case 'run': case 'sneak': {
      const run = anim === 'run', sn = anim === 'sneak';
      const A = run ? 0.95 : sn ? 0.42 : 0.55, sw = Math.sin(phase), co = Math.cos(phase);
      for (const [S, d] of [['L', 1], ['R', -1]]) {
        const w = sw * d, lift = Math.max(0, co * d);
        const th = w * A + (run ? 0.2 : 0) + (sn ? 0.62 : 0);
        const kn = -(lift * (run ? 1.7 : sn ? 0.75 : 0.95)) - (sn ? 1.05 : 0.08);
        legPose(P, S, th, kn, -(th + kn) * (sn ? 0.95 : 0.55));
        if (sn) armPose(P, S, 0.55 - w * 0.2, 0, 0.28, 1.15);
        else armPose(P, S, -w * A * (run ? 1 : 0.8), 0, run ? 0.14 : 0.1, run ? 1.35 + Math.max(0, -w) * 0.3 : 0.25 + Math.max(0, -w) * 0.35);
      }
      P.mov('hips', 0, run ? co * co * 0.07 - 0.04 : sn ? -0.11 + co * co * 0.015 : co * co * 0.028 - 0.018, 0);
      P.rot('hips', 0, sw * (run ? 0.14 : 0.08), 0); P.rot('chest', 0, -sw * (run ? 0.24 : 0.14), 0);
      P.rot('spine', run ? -0.26 : sn ? -0.45 : -0.05); P.rot('head', run ? 0.18 : sn ? 0.36 : 0.03, sn ? Math.sin(t * 1.3) * 0.3 : 0, 0);
      P.rot('coat', -Math.abs(sw) * 0.06 - (run ? 0.18 : 0)); P.rot('tail', (run ? 0.3 : 0.1) + Math.abs(co) * 0.2);
      break;
    }
    case 'jump': case 'fall': {
      const f = anim === 'fall', k = f ? Math.sin(t * 13) : 0;
      legPose(P, 'L', f ? 0.45 + k * 0.25 : 1.05, f ? -0.7 : -1.6, 0.2, 0.08); legPose(P, 'R', f ? 0.1 - k * 0.25 : 0.25, f ? -0.5 : -0.9, 0.5, 0.08);
      armPose(P, 'L', 0.4, 0, f ? 2.1 + k * 0.35 : 1.5, f ? 0.4 : 0.7); armPose(P, 'R', 0.4, 0, f ? 2.1 - k * 0.35 : 2.4, 0.5);
      P.rot('spine', f ? 0.1 : -0.08); P.rot('head', f ? -0.2 : 0.15); P.rot('coat', 0.0); P.scale('coat', f ? 1.12 : 1); P.rot('tail', f ? 1.0 : -0.3);
      break;
    }
    case 'land': {
      const q = Math.exp(-at * 7);
      P.mov('hips', 0, -0.17 * q, 0); for (const S of ['L', 'R']) { legPose(P, S, 1.0 * q, -1.9 * q, 0.9 * q, 0.06 * q); armPose(P, S, 0.5 * q, 0, 0.09 + 0.8 * q, 0.2 + 0.5 * q); }
      P.rot('spine', -0.4 * q); P.rot('head', 0.2 * q);
      break;
    }
    case 'interact': {
      base(false); const w = Math.sin(t * 7) * 0.08;
      armPose(P, 'R', 1.25 + w, 0, 0.06, 0.45 - w, -0.2); armPose(P, 'L', 0.25, 0, 0.12, 0.5);
      P.rot('spine', -0.2); P.rot('head', -0.12); legPose(P, 'L', 0.2, -0.25, 0.05); legPose(P, 'R', -0.15, -0.05, 0.2); P.mov('hips', 0, -0.02, -0.04);
      break;
    }
    case 'hold': {
      base(false); const w = Math.sin(t * 4) * 0.06;
      armPose(P, 'R', 0.95 + w, 0.25, 0.02, 0.85); armPose(P, 'L', 0.95 - w, 0.25, 0.02, 0.85);
      P.rot('spine', -0.18); P.rot('head', -0.1); P.mov('hips', 0, -0.08, 0); legPose(P, 'L', 0.55, -0.9, 0.35, 0.05); legPose(P, 'R', 0.35, -0.75, 0.4, 0.05);
      break;
    }
    case 'asleep': {
      const b2 = Math.sin(t * 1.5);
      P.mov('hips', 0.4, -0.415, 0); P.rot('hips', 0, 0, 1.52); P.rot('spine', -0.28, 0, 0.03); P.rot('chest', -0.25 + b2 * 0.035, 0, 0.03); P.mov('chest', 0, b2 * 0.006, 0);
      P.rot('neck', -0.12, 0, 0.05); P.rot('head', -0.18, 0, -0.1);
      legPose(P, 'L', 1.45, -1.9, 0.25); legPose(P, 'R', 1.2, -1.65, 0.25);
      armPose(P, 'R', 1.15, 0, 0.0, 1.5); armPose(P, 'L', 0.9, -0.5, -0.1, 1.9);
      break;
    }
    case 'hidden': {
      P.mov('hips', 0, -0.4, 0.04); legPose(P, 'L', 1.95, -2.35, 0.4, 0.04); legPose(P, 'R', 1.95, -2.35, 0.4, 0.04);
      P.rot('spine', -0.3); P.rot('chest', -0.22 + br * 0.02); P.rot('head', 0.22 + Math.sin(t * 0.9) * 0.05, Math.sin(t * 0.7) * 0.55, 0);
      armPose(P, 'R', 0.95, 0.75, 0.1, 1.3); armPose(P, 'L', 0.95, 0.75, 0.1, 1.3);
      break;
    }
    case 'radio': { // the walkie by the mouth, listening with the whole head
      base(false); const w = Math.sin(t * 1.7) * 0.03;
      armPose(P, 'R', 0.62 + w, 0.32, 0.04, 1.95, 0.05); armPose(P, 'L', 0.12, 0.2, 0.1, 0.35);
      P.rot('neck', -0.08); P.rot('head', -0.12, -0.14 + w, -0.08); P.rot('chest', -0.04); P.mov('hips', 0.01, -0.006, 0);
      break;
    }
    case 'phone': { // reading a phone at chest height
      base(false); const w = Math.sin(t * 6) * 0.015 * (Math.sin(t * 0.8) > 0 ? 1 : 0);
      armPose(P, 'R', 0.55, 0.45, 0.02, 1.7 + w, 0.15); armPose(P, 'L', 0.2, 0.3, 0.06, 0.6);
      P.rot('neck', -0.22); P.rot('head', -0.3, -0.12, 0.03); P.rot('chest', -0.08);
      break;
    }
    case 'cold': { // arms hugged round the chest, shoulders up, shivering
      const q = Math.sin(t * 38) * 0.012 * (0.6 + 0.4 * Math.sin(t * 1.3));
      armPose(P, 'R', 0.62, 1.15, 0.02 + q, 1.95); armPose(P, 'L', 0.5, 1.15, 0.02 - q, 1.95); P.mov('shR', 0, 0.03, 0); P.mov('shL', 0, 0.03, 0);
      P.rot('spine', -0.1); P.rot('chest', -0.12 + q, 0, q); P.rot('head', -0.06 - q, Math.sin(t * 0.6) * 0.25, q * 2); legPose(P, 'L', 0.06, -0.12, 0.06, -0.03); legPose(P, 'R', 0.02, -0.1, 0.08, -0.03); P.mov('hips', 0, -0.012, 0);
      break;
    }
    case 'held': {
      const k = Math.sin(t * 2.4);
      P.mov('hips', 0, 0.32, 0); P.rot('hips', 0.25, 0, k * 0.07); P.rot('spine', 0.18); P.rot('head', -0.35, 0, 0.25);
      legPose(P, 'L', 0.25 + k * 0.12, -0.55, -0.5, 0.06); legPose(P, 'R', -0.1 - k * 0.12, -0.35, -0.5, 0.06);
      armPose(P, 'L', -0.15, 0, 0.35 + k * 0.05, 0.25); armPose(P, 'R', -0.15, 0, 0.35 - k * 0.05, 0.25);
      break;
    }
    case 'scared': {
      const j = Math.sin(t * 34) * 0.018 + Math.sin(t * 23) * 0.012;
      armPose(P, 'R', 1.0 + j, -0.35, -0.02, 2.0); armPose(P, 'L', 0.9 - j, -0.35, 0.0, 2.1);
      P.rot('spine', 0.1 + j); P.rot('chest', 0, j, 0); P.rot('head', -0.1, j * 2 + Math.sin(t * 1.9) * 0.22, j);
      P.mov('hips', j * 0.3, -0.05, 0.03); legPose(P, 'L', 0.35, -0.6, 0.25, -0.02); legPose(P, 'R', 0.1, -0.4, 0.3, -0.02);
      break;
    }
    case 'laugh': { // the kind you cannot stop because you are frightened. mirth: 1 helpless, 0 over
      const m = s.mirth ?? 1, b = Math.sin(t * 25 + c.phase) * 0.5 + 0.5, sway = Math.sin(t * 2.6); base(false);
      armPose(P, 'L', 0.55 * m, 0.95 * m, 0.09, lerp(0.2, 1.75, m)); armPose(P, 'R', lerp(0.04, 0.3, m), 0.1, 0.1, lerp(0.18, 0.85, m));
      P.rot('spine', -0.16 * m - b * 0.03 * m); P.rot('chest', -0.05 * m - b * 0.05 * m, 0, sway * 0.03 * m); P.rot('head', (0.16 + 0.1 * sway) * m - b * 0.05 * m, 0, sway * 0.07 * m); P.mov('chest', 0, b * 0.012 * m, 0); P.mov('hips', 0, -0.015 * m, 0);
      break;
    }
    case 'tug': { // a hand goes out sideways, finds somebody's sleeve and holds on. tug: 0 to 1, how far it has got
      const g = s.tug ?? 1, j = Math.sin(t * 7) * 0.03 * g; base(false);
      armPose(P, 'L', 0.3 * g, 0, lerp(0.09, 0.72, g) + j, lerp(0.18, 0.3, g)); armPose(P, 'R', 0.42, -0.05, 0.1, 1.15); P.rot('chest', 0, 0, 0.05 * g); P.mov('hips', -0.02 * g, 0, 0);
      break;
    }
    case 'wave': {
      base(false); const w = Math.sin(t * 9);
      armPose(P, 'R', 0.25, 0, 2.35 + w * 0.12, 0.35 + w * 0.0); P.rot('elR', 0, 0, w * 0.45 + 0.35); armPose(P, 'L', 0.04, 0, 0.14, 0.2);
      P.rot('head', 0, 0, -0.12 + w * 0.03); P.rot('chest', 0, 0, -0.06); P.mov('hips', 0.02, 0, 0);
      break;
    }
    case 'dance': {
      const v = c.danceVariant, b = t * 8.2, s1 = Math.sin(b), bounce = Math.abs(Math.sin(b));
      if (v === 0) { // floss
        const side = Math.tanh(Math.sin(b * 0.9) * 4), front = Math.tanh(Math.sin(b * 0.45) * 5);
        armPose(P, 'R', front * 0.55, 0, 0.15 + side * 0.75, 0.05); armPose(P, 'L', front * 0.55, 0, 0.15 - side * 0.75, 0.05);
        P.mov('hips', -side * 0.09, -0.03, 0); P.rot('hips', 0, 0, side * 0.14); P.rot('spine', 0, 0, -side * 0.12); P.rot('head', 0, 0, side * 0.1);
        legPose(P, 'L', 0.12, -0.25, 0.13, 0.08 - side * 0.14); legPose(P, 'R', 0.12, -0.25, 0.13, 0.08 + side * 0.14);
      } else if (v === 1) { // disco
        const up = Math.sin(b * 0.5) > 0;
        armPose(P, 'R', up ? 0.3 : 0.9, 0, up ? 2.55 : -0.45, up ? 0.0 : 0.25); armPose(P, 'L', 0.1, -0.3, 0.75, 1.9);
        P.mov('hips', up ? 0.07 : -0.07, -bounce * 0.06, 0); P.rot('hips', 0, s1 * 0.12, up ? -0.13 : 0.13); P.rot('chest', 0, up ? -0.2 : 0.3, up ? 0.12 : -0.1); P.rot('head', up ? 0.25 : -0.1, up ? 0.2 : -0.35, 0);
        legPose(P, 'L', 0.1, -0.2 - bounce * 0.4, 0.15, 0.13); legPose(P, 'R', up ? 0.0 : 0.3, -0.2 - bounce * 0.3, 0.1, 0.16);
      } else if (v === 2) { // spin and star jumps
        const cyc = (t * 0.75) % 2, spin = smooth(0, 1, clamp(cyc, 0, 1)) * TAU, hop = Math.abs(Math.sin(t * 6)), star = cyc > 1 ? Math.abs(Math.sin((cyc - 1) * PI * 2)) : 0;
        P.rot('hips', 0, cyc < 1 ? spin : 0, 0); P.mov('hips', 0, hop * 0.09 - 0.04, 0);
        armPose(P, 'L', 0.1, 0, 1.4 + star * 1.1, 0.25); armPose(P, 'R', 0.1, 0, 1.4 + star * 1.1, 0.25);
        legPose(P, 'L', 0.05, -0.5 * (1 - hop), 0.2, 0.08 + star * 0.45); legPose(P, 'R', 0.05, -0.5 * (1 - hop), 0.2, 0.08 + star * 0.45); P.rot('head', 0.12);
      } else { // funky chicken
        const f = Math.sin(t * 13), g = Math.sin(t * 6.5);
        for (const S of ['L', 'R']) { armPose(P, S, -0.1, 0, 0.75 + f * 0.45, 2.35); legPose(P, S, 0.5 + (S === 'L' ? g : -g) * 0.15, -0.95 - g * 0.15 * (S === 'L' ? 1 : -1), 0.45, 0.18 + Math.max(0, f) * 0.08); }
        P.mov('hips', 0, -0.1 + Math.abs(g) * 0.05, 0); P.rot('spine', -0.3); P.rot('hips', 0, g * 0.45, 0); P.mov('head', 0, 0, -Math.max(0, Math.sin(t * 13)) * 0.05); P.rot('head', 0.25, -g * 0.3, 0);
      }
      break;
    }
    case 'scream': {
      const j = Math.sin(t * 40) * 0.02;
      armPose(P, 'R', 1.35, -0.2, 0.35, 2.05 + j); armPose(P, 'L', 1.35, -0.2, 0.35, 2.05 - j);
      P.rot('spine', 0.18); P.rot('head', 0.22, j * 2, j); P.mov('hips', j * 0.4, -0.06, 0.04); legPose(P, 'L', 0.3, -0.55, 0.25, 0.1); legPose(P, 'R', 0.15, -0.35, 0.2, 0.1);
      break;
    }
    case 'point': {
      base(false);
      armPose(P, 'R', 1.55 + (s.pitch || 0), 0, 0.02, 0.0); armPose(P, 'L', 0.0, -0.3, 0.55, 1.4);
      P.rot('chest', 0, 0.22, 0); P.rot('head', 0, -0.18, 0); P.rot('spine', -0.08); legPose(P, 'L', 0.22, -0.2, 0, 0.05); legPose(P, 'R', -0.14, -0.05, 0.18, 0.05);
      break;
    }
    case 'sit': {
      P.mov('hips', 0, -0.45, 0.02); legPose(P, 'L', 1.55, -0.18, -0.1, 0.12); legPose(P, 'R', 1.62, -0.45, 0.05, 0.14);
      P.rot('spine', 0.14); P.rot('head', -0.1 + br * 0.02, Math.sin(t * 0.5) * 0.35, Math.sin(t * 0.33) * 0.07);
      armPose(P, 'L', -0.55, 0, 0.42, 0.1, 0.9); armPose(P, 'R', -0.55, 0, 0.42, 0.1, 0.9); P.rot('chest', br * 0.02);
      break;
    }
    case 'come': {
      base(false); const w = Math.max(0, Math.sin(t * 6.5)), w2 = Math.sin(t * 6.5);
      armPose(P, 'R', 1.2, 0, 0.25, 0.45 + w * 1.6, w2 * 0.5); armPose(P, 'L', 0.04, 0, 0.15, 0.3);
      P.rot('head', -0.08 * w, -0.1, 0.1); P.rot('spine', -0.08 - w * 0.05);
      break;
    }
    case 'pet': {
      const w = Math.sin(t * 8);
      P.mov('hips', 0, -0.29, 0.06); legPose(P, 'L', 1.5, -1.6, 0.1, 0.08); legPose(P, 'R', 0.15, -1.85, 0.9, 0.05);
      P.rot('spine', -0.38); P.rot('chest', -0.18); P.rot('head', 0.05, -0.08, 0.22 + w * 0.03);
      armPose(P, 'R', 1.25 + w * 0.14, 0, 0.0, 0.25 - w * 0.2, 0.35); armPose(P, 'L', 0.75, -0.3, 0.1, 0.9);
      break;
    }
    case 'kneel': { // down on one knee to somebody small, both hands held out to theirs
      P.mov('hips', 0, -0.29, 0.06); legPose(P, 'L', 1.5, -1.6, 0.1, 0.08); legPose(P, 'R', 0.15, -1.85, 0.9, 0.05);
      P.rot('spine', -0.12); P.rot('chest', -0.06 + br * 0.02); P.rot('head', 0.04, 0, 0.05); armPose(P, 'R', 0.62, 0.2, 0.0, 0.75, 0.2); armPose(P, 'L', 0.72, 0.1, 0.04, 0.6, 0.15);
      break;
    }
    case 'hug': { // both arms round somebody, and the head down beside theirs
      const w = Math.sin(t * 1.3) * 0.02; P.rot('spine', -0.05 + w); P.rot('chest', -0.05 + br * 0.02); P.rot('neck', -0.08); P.rot('head', -0.16, 0, 0.2 + w);
      armPose(P, 'R', 0.95, -0.75, 0.14, 1.05, 0.1); armPose(P, 'L', 0.7, -0.75, 0.16, 1.15, 0.1);
      break;
    }
    case 'dragged': { // face down, hauled backward by the right ankle, clawing at the floor
      const c1 = Math.sin(t * 9), c2 = Math.sin(t * 9 + PI), j = Math.sin(t * 31) * 0.04;
      P.mov('hips', 0, -0.43, 0.12); P.rot('hips', -1.5, 0, j); P.rot('spine', 0.16 + j, j, c1 * 0.08); P.rot('chest', 0.2, c1 * 0.14, 0);
      P.rot('neck', 0.45); P.rot('head', 0.65 + j, c2 * 0.3, j);
      armPose(P, 'R', 2.75 + c1 * 0.3, 0, 0.2, 0.35 + Math.max(0, c1) * 0.9, 0.6); armPose(P, 'L', 2.75 + c2 * 0.3, 0, 0.2, 0.35 + Math.max(0, c2) * 0.9, 0.6);
      legPose(P, 'R', -0.28, -0.05, -0.4, 0.04); legPose(P, 'L', 0.2 + c1 * 0.3, -0.7 - c2 * 0.5, 0.3, 0.2);
      break;
    }
    case 'thrown': {
      const k = Math.sin(t * 14);
      P.mov('hips', 0, 0.22, 0.05); P.rot('hips', 0.95 + Math.sin(t * 3) * 0.12, 0, k * 0.07); P.rot('spine', 0.25); P.rot('head', -0.45, k * 0.1, 0);
      armPose(P, 'L', 1.5 + k * 0.3, 0, 0.9, 0.45); armPose(P, 'R', 1.9 - k * 0.3, 0, 0.7, 0.3);
      legPose(P, 'L', 1.35 + k * 0.2, -0.5, 0, 0.18); legPose(P, 'R', 0.85 - k * 0.2, -1.1, 0, 0.14);
      break;
    }
    case 'ragdoll': {
      const a = at * 8.5, f = (n) => Math.sin(t * n);
      P.mov('hips', 0, -0.2 + Math.abs(Math.sin(a * 0.5)) * 0.22, 0); P.rot('hips', a % TAU, f(3) * 0.4, f(5) * 0.35); P.rot('spine', f(11) * 0.35); P.rot('head', f(13) * 0.4, 0, f(9) * 0.35);
      armPose(P, 'L', f(8) * 1.3, 0, 1.3 + f(12) * 0.7, 0.8 + f(10) * 0.7); armPose(P, 'R', f(9.5) * 1.3, 0, 1.3 + f(7) * 0.7, 0.8 + f(11) * 0.7);
      legPose(P, 'L', 0.8 + f(10) * 0.8, -1.0 + f(8) * 0.6, 0, 0.3); legPose(P, 'R', 0.5 + f(12) * 0.8, -1.0 + f(9) * 0.6, 0, 0.3);
      break;
    }
    case 'wakeGasp': { // origin = mattress top; lies back, then jack-knifes upright
      const k = smooth(0.25, 0.55, at), heave = Math.sin(t * 11) * Math.exp(-Math.max(0, at - 0.5) * 0.55), look = smooth(1.3, 1.8, at);
      P.mov('hips', 0, -0.47, 0); P.rot('hips', lerp(1.48, -0.05, k));
      legPose(P, 'L', lerp(0.05, 1.63, k), -0.05 - 0.35 * k, 0, 0.08); legPose(P, 'R', lerp(0.05, 1.63, k), -0.05 - 0.2 * k, 0, 0.08);
      P.rot('spine', heave * 0.09 * k); P.rot('chest', (-0.08 + heave * 0.12) * k); P.mov('chest', 0, Math.max(0, heave) * 0.02, 0);
      armPose(P, 'L', lerp(0.1, -0.25, k), 0, 0.35, 0.3 * k, 0.5 * k);
      armPose(P, 'R', lerp(0.1, 0.85 - 0.9 * look, k), -0.6 * (1 - look) * k, 0.1 + 0.25 * look, lerp(0.1, 2.0 - 1.6 * look, k));
      P.rot('head', 0.25 * k * (1 - look) + heave * 0.06, Math.sin(t * 2.3) * 0.7 * look, 0);
      break;
    }
    case 'carry': { // someone on your back
      const moving = speed > 0.15, sw = Math.sin(phase), co = Math.cos(phase);
      for (const [S, d] of [['L', 1], ['R', -1]]) {
        const w = moving ? sw * d * 0.5 : 0, lift = moving ? Math.max(0, co * d) : 0;
        legPose(P, S, 0.35 + w, -0.6 - lift * 0.7, 0.25 - w * 0.5, 0.08); armPose(P, S, -0.62, 0, 0.28, 1.25, 0.3);
      }
      P.mov('hips', 0, -0.09 + (moving ? Math.abs(co) * 0.035 : br * 0.004), 0); P.rot('spine', -0.42); P.rot('chest', -0.12 + br * 0.02); P.rot('head', 0.45, 0, moving ? sw * 0.04 : 0); P.rot('hips', 0, moving ? sw * 0.08 : 0, moving ? sw * 0.05 : 0);
      break;
    }
    case 'carried': { // riding on a back: place at the carrier's x,z and yaw
      const bob = speed > 0.15 ? Math.abs(Math.cos(phase)) * 0.035 : 0;
      P.mov('hips', 0, 0.13 + bob, 0.27); P.rot('hips', -0.3); P.rot('spine', -0.12); P.rot('head', 0.2, Math.sin(t * 2.6) * 0.75, 0.08);
      legPose(P, 'L', 1.3, -1.25, 0.2, 0.42); legPose(P, 'R', 1.3, -1.25, 0.2, 0.42); armPose(P, 'L', 1.45, -0.5, 0.25, 0.75); armPose(P, 'R', 1.45, -0.5, 0.25, 0.75);
      break;
    }
    case 'brace': { // shoulder into a door in front, taking hits
      const hit = Math.pow(Math.max(0, Math.sin(t * 4.3)), 14), j = Math.sin(t * 37) * 0.012 * (1 + hit * 5);
      P.mov('hips', 0, -0.11, 0.02 + hit * 0.11); P.rot('hips', 0, -1.0, 0); P.rot('spine', -0.1 + j, 0, -0.3 + hit * 0.14); P.rot('chest', 0, j, -0.14); P.rot('head', 0.05, 0.75, 0.22 + j);
      legPose(P, 'L', 0.2, -0.5, 0.25, 0.02); legPose(P, 'R', 0.1, -0.35, 0.1, 0.55);
      armPose(P, 'R', 0.35, 0, -0.02, 1.9); armPose(P, 'L', 1.0, -0.4, 0.55, 0.9);
      break;
    }
    case 'vault': { // one shot, about 0.7 s
      const u = clamp(at / 0.7, 0, 1), h = Math.sin(u * PI);
      P.mov('hips', 0, h * 0.34, 0); P.rot('hips', -0.35 * h, 0.55 * h, 0.55 * h); P.rot('spine', -0.3 * h); P.rot('head', 0.25 * h, -0.45 * h, -0.35 * h);
      armPose(P, 'L', 0.7 * h, 0, 0.09 + 0.15 * h, 0.2, -0.5 * h); armPose(P, 'R', -0.2, 0, 0.09 + 1.7 * h, 0.4);
      legPose(P, 'L', 1.55 * h, -1.5 * h, 0.2, 0.5 * h); legPose(P, 'R', 1.2 * h, -0.8 * h, 0.2, 0.75 * h);
      break;
    }
    case 'stumble': {
      const q = smooth(0, 0.12, at) * Math.exp(-Math.max(0, at - 0.3) * 3), w = t * 17;
      P.mov('hips', 0, -0.13 * q, -0.08 * q); P.rot('spine', -0.55 * q); P.rot('chest', -0.2 * q, 0, Math.sin(w * 0.5) * 0.18 * q); P.rot('head', 0.45 * q);
      armPose(P, 'L', 0.9 * q + Math.sin(w) * 0.9 * q, 0, 0.09 + 0.9 * q, 0.3); armPose(P, 'R', 0.9 * q - Math.sin(w) * 0.9 * q, 0, 0.09 + 0.9 * q, 0.3);
      legPose(P, 'L', 1.0 * q, -0.9 * q, 0.1); legPose(P, 'R', -0.6 * q, -1.1 * q, 0.3 * q);
      break;
    }
    default: { // idle
      base(); const w = Math.sin(t * 0.55), k = c.kind;
      P.mov('hips', w * 0.022, -Math.abs(w) * 0.006, 0); P.rot('hips', 0, 0, -w * 0.03); P.rot('spine', 0, 0, w * 0.035); P.rot('head', 0, Math.sin(t * 0.37) * 0.14, -w * 0.02);
      legPose(P, 'L', 0, 0, 0, 0.03 + w * 0.02); legPose(P, 'R', 0, 0, 0, 0.03 - w * 0.02);
      const cyc = t % 9, f = env(cyc, 5.5, 8.6, 0.6);
      if (!s.torch && f > 0) {
        const mix = (S, rx, ry, rz, el, h = 0) => {
          const kk = S === 'L' ? -1 : 1, i = P.i('sh' + S), j = P.i('el' + S), m = P.i('ha' + S);
          P.t[i] = lerp(P.t[i], rx, f); P.t[i + 1] = lerp(P.t[i + 1], ry * kk, f); P.t[i + 2] = lerp(P.t[i + 2], rz * kk, f); P.t[j] = lerp(P.t[j], el, f); P.t[m] = lerp(P.t[m], h, f);
        };
        if (k === 'milo') { mix('R', 0.85, -0.2, 0.85, 2.15); P.rot('head', Math.sin(t * 8.5) * 0.09 * f, 0, Math.sin(t * 4.25) * 0.1 * f); P.mov('hips', 0, -Math.abs(Math.sin(t * 8.5)) * 0.018 * f, 0); }
        else if (k === 'sage') { mix('R', 1.05, -0.75, 0.0, 2.15); P.rot('head', -0.1 * f, 0, 0); }
        else if (k === 'gerald') { const n = Math.sin(t * 7); mix('L', 0.5, -0.5, -0.05, 1.5 + n * 0.1); P.rot('head', Math.abs(n) * 0.11 * f, 0, Math.sin(t * 3.5) * 0.09 * f); P.rot('ftR', Math.max(0, n) * 0.28 * f); P.rot('hips', 0, Math.sin(t * 3.5) * 0.09 * f, 0); } // lost in the tape
        else if (k === 'donna') { mix('L', 0.55, -0.35, 0.08, 1.55, 0.1); mix('R', 0.5, -0.8, 0.0, 1.4); P.rot('head', -0.12 * f, 0.1 * f, 0.08 * f); } // warming her hands on the thermos
        else if (k === 'dex') { mix('L', 0.62, -1.15, 0.12, 1.55); mix('R', 0.72, -1.15, 0.12, 1.5); P.rot('chest', 0.07 * f); P.rot('head', 0.1 * f, Math.sin(t * 1.4) * 0.3 * f, 0); }
        else if (k === 'ivy') { mix('L', 0.15, -0.6, -0.02, 0.9); mix('R', -0.45, 0, -0.12, 0.35); P.rot('head', -0.18 * f, 0, 0.14 * f); legPose(P, 'R', 0.18 * f, -0.3 * f, 0.55 * f, -0.08 * f); }
        else if (k === 'wren') { mix('L', -0.35, 0, -0.08, 0.3); mix('R', -0.35, 0, -0.08, 0.3); const r = Math.sin(t * 4.2) * f; P.mov('hips', 0, Math.max(0, r) * 0.028, 0); P.rot('ftL', -r * 0.18); P.rot('ftR', -r * 0.18); P.rot('head', 0, 0, r * 0.08); }
        else { mix('L', 0.5, -0.7, 0.05, 1.2); mix('R', 0.5, -0.7, 0.05, 1.2); P.rot('head', -0.12 * f, 0, Math.sin(t * 1.6) * 0.1 * f); }
      }
    }
  }
}

// drifting z's above sleepers
let zGeo = null, zMat = null;
function zShape() {
  if (!zGeo) {
    const s = new THREE.Shape(); [[-1, 1], [1, 1], [1, 0.62], [-0.25, -0.62], [1, -0.62], [1, -1], [-1, -1], [-1, -0.62], [0.25, 0.62], [-1, 0.62]].forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p));
    zGeo = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 1 }); zGeo.translate(0, 0, -0.15);
    zMat = new THREE.MeshBasicMaterial({ color: 0xbfd4ff, transparent: true, opacity: 0.85, depthWrite: false });
  }
  return [zGeo, zMat];
}

const AUTO_FACE = { asleep: 'asleep', cold: 'sad', scared: 'scared', held: 'scared', hidden: 'scared', scream: 'scared', fall: 'scared', dance: 'smile', laugh: 'smile', wave: 'smile', dragged: 'scared', thrown: 'scared', ragdoll: 'scared', wakeGasp: 'scared', carried: 'scared', carry: 'grit', brace: 'grit', vault: 'grit', stumble: 'scared', pet: 'smile', come: 'smile', hold: 'grit' };

/** what a puppet needs to be moved like a person: puppet.js, onemore.js */
export const TOOLS = { get autoFace() { return AUTO_FACE; }, pose: poseHuman, armPose, clearArm, sleepers };
// the Zs over a sleeper
function sleepers(c, on, zs, scale) {
  if (!on) { zs?.forEach(z => { z.visible = false; }); return zs; } if (!zs) { const [g, m] = zShape(); zs = [0, 1, 2].map(() => { const z = new THREE.Mesh(g, m); z.renderOrder = 5; c.root.add(z); return z; }); }
  zs.forEach((z, i) => { const k = (c.time * 0.34 + i / 3) % 1; z.visible = true; z.position.set(-0.55 * scale - k * 0.25 + Math.sin(k * 7) * 0.08, 0.55 + k * 0.85, 0); z.scale.setScalar((0.035 + k * 0.05) * Math.min(1, (1 - k) * 4) * Math.min(1, k * 6)); z.rotation.z = Math.sin(k * 6) * 0.3; }); return zs;
}
export function createHuman(kind, o = {}) { if ((KID_KINDS.includes(kind) || (kind === 'wren' && realKid(kind))) && !o.old) return createKid(kind, o, { pose: poseHuman, autoFace: AUTO_FACE, clearArm, sleepers }); return PUPPETS.includes(kind) && (!o.old || o.old === 'puppet') ? createPuppet(kind, o, { pose: poseHuman, autoFace: AUTO_FACE, armPose, clearArm, sleepers }) : createFirst(kind, o); }
function createFirst(kind, { variant = 0, quality = 2, headphones: headphonesAt = 'neck' } = {}) {
  const pal = { ...LOOKS[kind] };
  if (variant && !pal.ghost) {
    const sig = ['top']; if (kind === 'odette') sig.push('pants');
    for (const k of sig) { const c = new THREE.Color(pal[k]); c.offsetHSL(HUES[variant % 4], 0, 0); pal[k] = '#' + c.getHexString(); }
    if (kind === 'sage') { const c = new THREE.Color(pal.pants).offsetHSL(HUES[variant % 4], 0.1, 0); pal.pants = '#' + c.getHexString(); }
  }
  const q = [0.55, 0.64, 0.76][quality] ?? 0.76;
  const c = new Character(pal.height); c.kind = kind; c.variant = variant; c.phase = 0;
  const rig = new Rig(RIG);
  const geo = cached(`h:${kind}:${variant}:${quality}`, () => { const b = new Builder(RIG); dress(kind, b, pal, q); flashlight(b); return b.build(); });
  const ghost = !!pal.ghost;
  const mat = c.use(bodyMaterial(ghost ? { ghost: true, glow: pal.glow ?? 0xa06a38, rim: pal.rim ?? 0xffdcae, rimAmt: pal.rimAmt ?? 0.9 } : { side: THREE.DoubleSide }));
  if (pal.fade) mat.userData.u.uFade.value = pal.fade; // above 1 makes a ghost more solid
  const mesh = skinned(geo, rig, mat); c.body.add(mesh);
  if (pal.solid) { mat.depthWrite = true; mesh.renderOrder = 2; mesh.castShadow = false; } // a faint ghost: one pass is enough
  else if (ghost) {
    const d = skinnedShare(geo, mesh, c.use(depthOnlyMaterial())); d.renderOrder = 1; mesh.renderOrder = 2; c.body.add(d); mesh.castShadow = false;
  }
  const hb = rig.by.head, rest = rig.rest.head;
  const patch = cached('face:human', () => facePatch(frontZ, 0.43, -0.215, 0.148, 0.0035));
  const face = new Face({ lid: '#' + new THREE.Color(SKIN[kind]).getHexString(), spacing: 51, size: 1.06, mouthY: 194, ...pal.face }, patch,
    ghost ? { glow: pal.faceGlow ?? 0x3a2814 } : {});
  face.mesh.position.set(0, HY - rest.y, 0); hb.add(face.mesh); c.faces.push(face); c.use(face.material);
  c.anchor('head', hb, 0, HY - rest.y, 0); c.anchor('ankle', rig.by.ftR, 0, 0.03, 0); c.anchor('ankleL', rig.by.ftL, 0, 0.03, 0); c.anchor('torch', rig.by.torch, 0, -0.12, 0); c.anchor('hand', rig.by.haR, 0, -0.06, 0); c.anchor('chest', rig.by.chest);
  const height0 = kind === 'wren' ? 1.62 : 1.64;
  const scale = kind === 'pip' ? 0.66 : pal.height / 1.66;
  c.body.scale.setScalar(scale);
  if (kind === 'pip') {
    const h = c.own; const glow = halo(0xffb867, 2.3, 0.3); glow.position.y = 0.8; c.body.add(glow); h.push(glow.material);
    const g2 = halo(0xffe0b0, 0.8, 0.3); g2.position.set(0, 0.85, -0.18); c.body.add(g2); h.push(g2.material);
  }
  if (kind === 'gerald') { const glow = halo(0x7fb4ff, 2.0, 0.16); glow.position.y = 0.8; c.body.add(glow); c.own.push(glow.material); }
  const P = new Poser(rig, 12); c.poser = P; c.rig = rig;
  attachHats(c, hb, HY - rest.y, kind === 'wren' ? 1.14 : kind === 'sage' ? 1.08 : 1);

  let zs = null;
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); c.place(dt, s);
    let anim = s.emote || s.anim || 'idle';
    if (s.mode === 'asleep') anim = 'asleep';
    c.tick(anim, dt);
    const sp = s.speed ?? (anim === 'run' ? 4.2 : anim === 'walk' ? 2.2 : anim === 'sneak' ? 1 : 0);
    const stride = anim === 'run' ? 1.9 : anim === 'sneak' ? 0.85 : 1.25;
    if (anim === 'walk' || anim === 'run' || anim === 'sneak' || anim === 'carry' || anim === 'carried') c.phase += dt * clamp(sp, 0.6, 6) / stride * TAU / scale;
    c.danceVariant = s.dance ?? (variant + Math.floor(c.animT / 7)) % 4;
    P.begin();
    poseHuman(c, P, anim, c.time, c.animT, s);
    // flashlight arm
    const torchUp = s.torch && ['idle', 'walk', 'run', 'sneak', 'jump', 'fall', 'land'].includes(anim);
    if (torchUp) {
      clearArm(P, 'R'); const run = anim === 'run', sw = run ? Math.sin(c.phase) * 0.18 : 0;
      armPose(P, 'R', 0.42 + (s.pitch || 0) * 0.8 + sw, -0.05, 0.1, 1.15, 0);
      if (anim === 'sneak') P.rot('shR', 0.35);
    }
    P.scale('torch', s.torch && anim !== 'asleep' ? 1 : 0.001);
    const onEars = (s.headphones ?? headphonesAt) === 'ears';
    for (const n of ['phones', 'cord']) { P.scale(n + 'Ears', onEars ? 1 : 0.001); P.scale(n + 'Neck', onEars ? 0.001 : 1); }
    // head and eyes follow
    let ex = 0, ey = 0;
    const awake = !['asleep', 'ragdoll', 'dragged', 'wakeGasp', 'brace'].includes(anim);
    if (awake) {
      const la = c.lookAngles(s, 1.33 * scale);
      if (la) { const y = clamp(la[0], -1.2, 1.2), p = clamp(la[1], -0.6, 0.6); P.rot('neck', p * 0.3, y * 0.3, 0); P.rot('head', p * 0.5, y * 0.55, 0); ex = clamp(-la[0] * 0.8, -1, 1); ey = clamp(la[1] * 1.6, -1, 1); }
      else if (s.pitch) { P.rot('neck', clamp(s.pitch, -0.8, 0.8) * 0.25); P.rot('head', clamp(s.pitch, -0.8, 0.8) * 0.4); }
    }
    if (s.emoteHead) P.rot('head', ...s.emoteHead);
    const stateKey = anim === 'dance' ? 'dance' + c.danceVariant : anim + (torchUp ? '+t' : '');
    P.apply(dt, stateKey);
    if (ghost) c.body.position.y = (pal.float ?? 0.13) + Math.sin(c.time * 1.7) * 0.045 * Math.min(1, (pal.float ?? 0.13) * 10);
    face.update(dt, AUTO_FACE[anim] || (s.scared ? 'scared' : 'neutral'), anim === 'scream' || anim === 'dragged' ? 1 : anim === 'wakeGasp' && c.animT > 0.3 && c.animT < 2.2 ? 0.8 : (s.talk || 0), ex, ey);
    if (face.forced === 'scare') face.forced = 'scared';
    c.light(s, dt);
    zs = sleepers(c, anim === 'asleep', zs, scale);
  };
  c.update(0, {});
  return c;
}
