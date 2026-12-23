// Hand-made puppets for the living: carved and painted heads with glass eyes and real eyelids, thin necks and wrists, big hands and shoes,
// clothes sewn a size too large. Same bones, same animations and same interface as humans.js; moved in stop motion, twelve poses a second.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, surface, loft, blob, tube, torus, Rig, Builder, Poser, skinned, cached, bodyMaterial } from './core.js';
import { Face, facePatch } from './face.js';
import { Character } from './base.js';
import { attachHats } from './hats.js';

const PI = Math.PI, TAU = PI * 2, STEP = 1 / 12;
const HC = 1.405, RX = 0.158, RY = 0.2, RZ = 0.172, EX = 0.066, EY = 0.01, ER = 0.05; // head centre, radii; eyes
const shade = (c, k) => new THREE.Color(c).multiplyScalar(k);
const g2 = (x, y, x0, y0, sx, sy) => Math.exp(-((x - x0) ** 2) / (sx * sx) - ((y - y0) ** 2) / (sy * sy));

// ------------------------------------------------------------ the carved head
const taper = (y, h) => { const t = clamp(-y / RY, 0, 1), u = clamp(y / RY, 0, 1); return (1 - h.jaw * Math.pow(t, 1.4)) * (1 + 0.05 * u); };
// how far the knife left the front standing (positive = towards you)
function relief(x, y, h) {
  const ax = Math.abs(x); let r = 0;
  r += 0.016 * g2(ax, y, 0.05, 0.064, 0.06, 0.018) * h.brow;                         // brow
  r -= 0.05 * g2(ax, y, EX, EY - 0.004, 0.05, 0.042);                               // sockets
  r += 0.017 * g2(ax, y, 0.097, -0.045, 0.034, 0.03) * h.cheek;                      // cheekbones
  r -= 0.012 * g2(ax, y, 0.1, -0.1, 0.03, 0.045) * h.cheek;                          // and the hollow below
  r += 0.013 * g2(ax, y, 0, -0.112, 0.055, 0.03);                                    // muzzle
  r += 0.02 * g2(ax, y, 0, -0.172, 0.04, 0.026) * h.chin;                            // chin
  r -= 0.007 * g2(ax, y, 0, -0.146, 0.05, 0.012);
  return r;
}
const profile = (x, y, h) => { const k = 1 - Math.pow(Math.abs(x) / (RX * taper(y, h)), 2.25) - Math.pow(Math.abs(y / RY), 2.25); return RZ * Math.pow(Math.max(0.0004, k), 1 / 2.25); };
const frontZ = (x, y, h) => -profile(x, y, h) - relief(x, y, h) * smooth(0.0, 0.09, profile(x, y, h));
function skullPt(az, el, h, lift = 0) { // az 0 = front
  const ce = Math.cos(el), p = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), 2 / e); const y = RY * p(Math.sin(el), 2.25);
  const x = RX * taper(y, h) * p(ce, 2.25) * p(Math.sin(az), 2.25), z0 = -RZ * p(ce, 2.25) * p(Math.cos(az), 2.25);
  const z = z0 < 0 ? z0 - relief(x, y, h) * smooth(0, 0.09, -z0) : z0 * (1 + 0.1 * smooth(-0.3, 0.5, y / RY)), l = Math.hypot(x, y, z) || 1, k = 1 + lift / l;
  return [x * k, HC + y * k, z * k];
}
function head(b, h, q) {
  const n = Math.round(44 * q), m = Math.round(34 * q), col = new THREE.Color(h.skin), red = new THREE.Color(h.blush || '#b8483c'), bare = new THREE.Color(h.under || '#8a6448');
  const R = seeded(12);
  b.add(surface(n, m, (u, v) => skullPt(u * TAU - PI, (0.5 - v) * PI, h), { flip: true, uvScale: [5, 4] }), { bone: 'head', color: h.skin, tile: 'skin', rough: 0.55, paint: (x, y0, z, c) => {
    const y = y0 - HC, ax = Math.abs(x), f = z < 0 ? 1 : 0; c.copy(col);
    c.multiplyScalar(1 - 0.62 * f * g2(ax, y, EX, EY - 0.008, 0.058, 0.046));                       // sockets are darker, as if by thumb
    c.lerp(red, f * 0.62 * g2(ax, y, 0.092, -0.052, 0.036, 0.03) * (0.75 + 0.25 * Math.sin(x * 210 + y * 170))); // painted cheeks, half worn off
    c.lerp(red, f * 0.35 * g2(ax, y, 0, -0.05, 0.024, 0.02));
    if (ax > RX * 0.9 || y < -RY * 0.93) c.lerp(bare, 0.35);                             // paint rubbed away on the high edges
  } });
  // nose: carved from its own piece and glued on
  const nz = frontZ(0, 0.03, h), nl = h.nose ?? 1;
  b.add(loft([{ y: 0.042, rx: 0.009, z: nz + 0.004, rz: 0.014 }, { y: 0.0, rx: 0.0125, z: nz - 0.008, rz: 0.017 }, { y: -0.035, rx: 0.02, z: nz - 0.02 * nl, rz: 0.024 }, { y: -0.052, rx: 0.022, z: nz - 0.024 * nl, rz: 0.024 }, { y: -0.066, rx: 0.014, z: nz - 0.014 * nl, rz: 0.018 }].map(r => ({ ...r, y: r.y + HC })), { seg: 10, sub: 2 }),
    { bone: 'head', color: h.skin, tile: 'skin', paint: (x, y, z, c) => { c.copy(col); c.lerp(red, 0.5 * smooth(-0.02, -0.055, y - HC)); if (z < nz - 0.036 * nl) c.lerp(bare, 0.25); } });
  for (const k of [-1, 1]) { // big ears, set a little too low
    b.add(blob(0.013, 0.046, 0.031, { w: 10, h: 9, deform: (p) => [p[0] + (Math.hypot(p[1] / 0.046, p[2] / 0.031) < 0.6 ? k * -0.006 : 0), p[1], p[2]] }), { bone: 'head', color: h.skin, tile: 'skin', p: [k * (RX + 0.006), HC - 0.022, 0.022], r: [0.12, k * 0.45, k * -0.16], paint: (x, y, z, c) => c.copy(col).lerp(red, 0.3) });
  }
  // glass eyes
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const ex = k * EX, ey = HC + EY, ez = frontZ(EX, EY, h) + ER * 0.6, B = { bone: 'eye' + S, rough: 0.08 };
    b.add(blob(ER, ER, ER, { w: 14, h: 12 }), { ...B, color: '#e9e2d0', tile: 'glaze', p: [ex, ey, ez], paint: (x, y, z, c) => { const d = Math.hypot(x - ex, y - ey); if (d > ER * 0.72) c.lerp(new THREE.Color('#7a3a34'), smooth(ER * 0.72, ER, d) * 0.6); } });
    b.add(blob(0.027, 0.027, 0.008, { w: 16, h: 6 }), { ...B, color: h.eye, p: [ex, ey, ez - ER * 0.87], paint: (x, y, z, c) => { const d = Math.hypot(x - ex, y - ey) / 0.027; c.multiplyScalar(d > 0.8 ? 0.35 : 0.8 + 0.5 * smooth(0.02, -0.02, y - ey)); } });
    b.add(blob(0.0145, 0.0155, 0.006, { w: 10, h: 5 }), { ...B, color: '#050407', p: [ex, ey, ez - ER * 0.93] });
    b.add(blob(0.0056, 0.0066, 0.003, { w: 6, h: 4 }), { bone: 'eye' + S, color: '#ffffff', emit: 0.9, p: [ex - 0.0095, ey + 0.0095, ez - ER * 0.985] });
    // eyelids: two shells of painted leather that really close
    for (const [L, a0, a1] of [['lid', 0.02, 1.62], ['low', -1.45, -0.62]]) b.add(surface(12, 6, (u, v) => { const az = (u - 0.5) * PI * 0.9, el = lerp(a0, a1, v), r = ER * 1.115; return [ex + r * Math.cos(el) * Math.sin(az), ey + r * Math.sin(el), ez - r * Math.cos(el) * Math.cos(az)]; }, { closed: false, flip: true }),
      { bone: L === 'lid' ? 'lid' + S : 'head', color: h.skin, tile: 'skin', paint: (x, y, z, c) => { c.copy(col).multiplyScalar(0.74); if (L === 'lid' && y < ey + 0.006) c.multiplyScalar(0.28); } });
  }
  // the neck is a turned peg, and shows it
  b.add(loft([{ y: 1.12, rx: 0.052 }, { y: 1.16, rx: 0.04 }, { y: 1.19, rx: 0.036 }, { y: 1.245, rx: 0.04 }], { seg: 12, capA: false, capB: false }), { bone: 'neck', color: shade(h.skin, 0.72), tile: 'skin' });
  b.add(torus(0.04, 0.0085, 14, 6), { bone: 'neck', color: shade(h.skin, 0.55), p: [0, 1.198, 0], r: [PI / 2, 0, 0] });
}
const hairPaint = (x, y, z, c) => c.multiplyScalar(0.72 + 0.42 * smooth(HC, HC + 0.24, y) + 0.1 * Math.sin(x * 120 + z * 90 + y * 60));
// a carved clump of hair: path of [az, el, lift]
function clump(b, h, path, r, o = {}) {
  const pts = path.map(p => skullPt(p[0], p[1], h, p[2]));
  b.add(tube(pts, (o.taper || [0.7, 1.05, 0.9, 0.03]).map(k => k * r), { seg: o.seg ?? 6, sides: o.sides ?? 6, flat: o.flat ?? 1.7, normal: (p) => { const n = V(p.x, p.y - HC, p.z).normalize(), t = V(-n.z, 0, n.x); if (t.lengthSq() < 0.01) t.set(1, 0, 0); return t.normalize().toArray(); }, uvd: 4 }), { bone: o.bone || 'head', color: o.color || h.hair, tile: 'hair', rough: 0.6, paint: hairPaint });
}
function cap(b, h, { front = 0.62, side = 0.1, back = -0.5, lift = 0.02, q = 1 } = {}) {
  const line = (az) => { const c = Math.cos(az), j = 0.07 * Math.sin(az * 9 + 1) + 0.04 * Math.sin(az * 17); return j + (c > 0 ? lerp(side, front, Math.pow(c, 0.7)) : lerp(side, back, Math.pow(-c, 0.6))); };
  b.add(surface(Math.round(26 * q), 8, (u, v) => { const az = u * TAU - PI; return skullPt(az, lerp(PI / 2, line(az), v), h, lift * (1 - 0.85 * smooth(0.7, 1, v)) + 0.003); }, { flip: true, uvScale: [10, 4] }), { bone: 'head', color: h.hair, tile: 'hair', rough: 0.7, paint: (x, y, z, c) => c.multiplyScalar(0.55) });
}

// ------------------------------------------------------------ body
const DEFS = (() => {
  const d = [['root', null, 0, 0, 0], ['hips', 'root', 0, 0.74, 0, 'YXZ'], ['spine', 'hips', 0, 0.84, 0], ['chest', 'spine', 0, 0.98, 0], ['neck', 'chest', 0, 1.18, 0], ['head', 'neck', 0, 1.235, 0, 'YXZ'], ['tail', 'head', 0, HC + 0.03, 0.17], ['coat', 'hips', 0, 0.74, 0], ['cloth', 'chest', 0, 1.12, 0.06]];
  for (const [S, k] of [['L', -1], ['R', 1]]) d.push(['sh' + S, 'chest', k * 0.148, 1.125, 0, 'ZXY'], ['el' + S, 'sh' + S, k * 0.19, 0.87, 0, 'ZXY'], ['ha' + S, 'el' + S, k * 0.212, 0.63, 0, 'ZXY'],
    ['th' + S, 'hips', k * 0.074, 0.715, 0, 'ZXY'], ['kn' + S, 'th' + S, k * 0.084, 0.405, 0], ['ft' + S, 'kn' + S, k * 0.09, 0.09, 0],
    ['eye' + S, 'head', k * EX, HC + EY, -0.12, 'YXZ'], ['lid' + S, 'head', k * EX, HC + EY, -0.12]);
  d.push(['torch', 'haR', 0.214, 0.575, -0.02], ['phonesNeck', 'chest', 0, 1.13, 0], ['phonesEars', 'head', 0, HC, 0], ['cordNeck', 'hips', -0.1, 0.8, -0.1], ['cordEars', 'hips', -0.1, 0.8, -0.1]);
  return d;
})();
const defsFor = h => DEFS.map(d => (/^(eye|lid)/.test(d[0]) ? [d[0], d[1], d[2], d[3], frontZ(EX, EY, h) + ER * 0.6, d[5]] : d)); // eyes turn about their own middle
const joint = (a, b, at, w) => (x, y) => [a, b, smooth(at + w, at - w, y)];
const torsoSkin = (x, y) => (y < 0.9 ? ['hips', 'spine', smooth(0.76, 0.9, y)] : ['spine', 'chest', smooth(0.92, 1.03, y)]);
const armX = (y, k) => k * lerp(0.15, 0.213, clamp((1.12 - y) / 0.5, 0, 1));
const wrinkle = (y, c, w) => Math.exp(-((y - c) ** 2) / (w * w));

function hand(b0, k, h, q) { const W = V(k * 0.214, 0.622, 0), G = 1.2, b = { add: (g, o) => { g.scale?.(1, 1, 1); return b0.add(g, { ...o, p: (o.p || [0, 0, 0]).map((v, i) => i === 0 ? v * G + W.x * (1 - G) : i === 1 ? v * G + W.y * (1 - G) : v * G), s: [G, G, G] }); } }; // carved mitts: broad palm, four long blunt fingers, a peg for a wrist
  const S = k < 0 ? 'L' : 'R', x = k * 0.214, o = { bone: 'ha' + S, color: h.skin, tile: 'skin', rough: 0.6 }, w = (x_, y, z, c) => { c.multiplyScalar(0.92 + 0.12 * Math.sin(y * 140)); if (y < 0.495) c.lerp(new THREE.Color(h.blush || '#b8483c'), 0.25); };
  b.add(loft([{ y: 0.67, x: x - k * 0.002, rx: 0.0185 }, { y: 0.625, x, rx: 0.0175 }, { y: 0.61, x, rx: 0.02 }], { seg: 9 }), { ...o, bone: 'el' + S, color: shade(h.skin, 0.72) }); b.add(blob(0.0225, 0.0215, 0.0225, { w: 10, h: 8 }), { ...o, color: shade(h.skin, 0.6), p: [x, 0.622, 0] });
  b.add(blob(0.026, 0.05, 0.047, { e1: 2.7, e2: 2.7, w: 12, h: 9 }), { ...o, p: [x, 0.572, -0.002], paint: w });
  for (let i = 0; i < 4; i++) { const z = -0.036 + i * 0.0235, l = [0.074, 0.086, 0.08, 0.062][i]; b.add(tube([[x + k * 0.002, 0.542, z], [x + k * 0.008, 0.53 - l * 0.5, z * 1.12], [x - k * 0.01, 0.53 - l * 0.92, z * 1.16], [x - k * 0.016, 0.53 - l, z * 1.16]], [0.0125, 0.0135, 0.012, 0.006], { seg: 5, sides: 6 }), { ...o, paint: w }); }
  b.add(tube([[x - k * 0.004, 0.6, -0.028], [x - k * 0.02, 0.572, -0.062], [x - k * 0.028, 0.535, -0.073], [x - k * 0.03, 0.522, -0.074]], [0.016, 0.0165, 0.0135, 0.006], { seg: 5, sides: 6 }), { ...o, paint: w });
}
function leg(b, k, color, q, { r = 1, cuff = 0.03, tile = 'denim' } = {}) {
  const S = k < 0 ? 'L' : 'R', x = y => k * lerp(0.074, 0.09, clamp((0.72 - y) / 0.62, 0, 1));
  b.add(loft([[0.79, 0.07], [0.7, 0.078], [0.6, 0.065], [0.5, 0.055], [0.42, 0.052], [0.36, 0.05], [0.26, 0.047], [0.17, 0.047], [0.125, 0.052]].map(([y, w]) => ({ y, x: x(y), z: y > 0.4 && y < 0.5 ? -0.004 : 0, rx: w * r * (y < 0.66 ? 0.86 : 1), rz: w * r * (y < 0.66 ? 0.9 : 1.05) })), { seg: Math.round(14 * q), sub: 2, fold: (a, y) => 1 + 0.1 * Math.sin(y * 130 + a * 1.5) * (wrinkle(y, 0.17, 0.05) + 0.8 * wrinkle(y, 0.4, 0.045)) + 0.02 * Math.sin(a * 5 + y * 30) }),
    { color, tile, skin: joint('th' + S, 'kn' + S, 0.405, 0.05), paint: (px, y, z, c) => { c.multiplyScalar(0.85 + 0.3 * wrinkle(y, 0.52, 0.12) * (z < 0 ? 1 : 0.2)); } });
  b.add(loft([{ y: 0.17 + cuff * 0.3, x: x(0.17), rx: 0.058 * r }, { y: 0.15, x: x(0.15), rx: 0.061 * r }, { y: 0.122, x: x(0.12), rx: 0.058 * r }], { seg: 12, capA: false, capB: false }), { color: shade(color, 1.5), tile, bone: 'kn' + S });
  b.add(loft([{ y: 0.14, x: x(0.1), rx: 0.024 }, { y: 0.08, x: x(0.1), rx: 0.026 }], { seg: 8 }), { color: '#c9bfae', tile: 'rib', bone: 'ft' + S });
}
function boot(b, k, color, q, { sole = '#d8cfbd', lace = '#e9e2d2', toe = '#d8cfbd' } = {}) { // shoes for growing into
  const S = k < 0 ? 'L' : 'R', x = k * 0.092, bone = 'ft' + S;
  b.add(blob(0.07, 0.062, 0.15, { e1: 2.3, e2: 2.4, w: Math.round(18 * q), h: Math.round(12 * q), deform: ([a, y, z]) => { const f = smooth(0.02, -0.14, z); return [a * (1 + 0.16 * f - 0.12 * smooth(0, 0.14, z)), y * (z < 0 ? lerp(1.05, 0.86, smooth(-0.02, -0.08, z)) : 1.05) + f * 0.008, z]; } }), { bone, color, tile: 'weave', rough: 0.8, p: [x, 0.072, -0.052], paint: (a, y, z, c) => { if (z < -0.145) c.set(toe).multiplyScalar(0.9 + 0.1 * Math.sin(a * 200)); } });
  b.add(blob(0.083, 0.02, 0.165, { e1: 4, e2: 2.5, w: Math.round(18 * q), h: 5, deform: ([a, y, z]) => [a * (z < -0.05 ? 1.04 : 0.92), y + 0.012 * smooth(-0.09, -0.165, z), z] }), { bone, color: sole, tile: 'rubber', p: [x, 0.021, -0.055], paint: (a, y, z, c) => c.multiplyScalar(0.8 + 0.2 * smooth(0.0, 0.03, y)) });
  b.add(torus(0.045, 0.014, 14, 6), { bone, color: shade(color, 0.7), tile: 'rib', p: [x, 0.13, 0.004], r: [PI / 2, 0, 0] });
  b.add(blob(0.026, 0.05, 0.012, { w: 8, h: 6 }), { bone, color: shade(color, 1.15), tile: 'weave', p: [x, 0.138, -0.052], r: [0.75, 0, 0] });
  for (let i = 0; i < 4; i++) { const z = -0.06 - i * 0.024, y = 0.137 - i * 0.0105, d = i % 2 ? 1 : -1; b.add(tube([[x - 0.034, y - 0.012, z - d * 0.006], [x, y + 0.008, z], [x + 0.034, y - 0.012, z + d * 0.006]], 0.0055, { seg: 4, sides: 4 }), { bone, color: lace }); }
  for (const d of [-1, 1]) b.add(tube([[x, 0.142, -0.05], [x + d * 0.04, 0.16, -0.06], [x + d * 0.058, 0.12, -0.075], [x + d * (0.07 + 0.01 * k), 0.075, -0.07]], 0.0052, { seg: 7, sides: 4 }), { bone, color: lace });
}
// big running stitches along a path
function stitches(b, pts, n, o) { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))); for (let i = 0; i < n; i++) { const a = c.getPointAt((i + 0.2) / n), z = c.getPointAt((i + 0.75) / n); b.add(tube([a, z], [0.0035, 0.0035], { seg: 1, sides: 4 }), { rough: 0.9, ...o }); } }
function patchOn(b, at, w, hh, r, color, o) { b.add(blob(w, hh, 0.007, { e1: 6, e2: 6, w: 10, h: 8 }), { ...o, color, p: at, r }); }

function flashlight(b) {
  const x = 0.214, z = -0.026, m = { bone: 'torch' };
  b.add(loft([{ y: 0.64, x, z, rx: 0.02 }, { y: 0.5, x, z, rx: 0.022 }, { y: 0.47, x, z, rx: 0.038 }, { y: 0.43, x, z, rx: 0.041 }], { seg: 12, capB: false }), { ...m, color: '#4a4640', tile: 'brushed', metal: 0.7, rough: 0.4 });
  b.add(blob(0.036, 0.009, 0.036, { w: 10, h: 4 }), { ...m, color: '#fff0c0', emit: 2.2, p: [x, 0.432, z] });
  b.add(torus(0.022, 0.006, 10, 4), { ...m, color: '#8a2b24', p: [x, 0.585, z], r: [PI / 2, 0, 0] });
}
function headset(b, q) {
  const ring = (bone, C, rx, ry, tilt) => {
    const band = []; for (let i = 0; i <= 8; i++) { const a = lerp(-1.65, 1.65, i / 8); band.push([Math.sin(a) * rx, C[1] + Math.cos(a) * ry * Math.cos(tilt), C[2] + Math.cos(a) * ry * Math.sin(tilt)]); }
    b.add(tube(band, 0.0115, { seg: 18, sides: 6, flat: 2, normal: [0, Math.sin(-tilt), Math.cos(tilt)] }), { bone, color: '#26241f', rough: 0.45 });
    for (const k of [-1, 1]) { const p = [k * (rx + 0.004), C[1] - 0.012, C[2]]; b.add(blob(0.026, 0.05, 0.045, { e1: 2.6, e2: 2.6, w: 12, h: 9 }), { bone, color: '#2b2823', rough: 0.4, p: [p[0] + k * 0.012, p[1], p[2]] }); b.add(torus(0.034, 0.014, 14, 6), { bone, color: '#5a4636', tile: 'leather', p: [p[0] - k * 0.012, p[1], p[2]], r: [0, PI / 2, 0], s: [1, 1.15, 1] }); b.add(torus(0.021, 0.0045, 14, 4), { bone, color: '#b9b2a2', metal: 0.7, rough: 0.4, p: [p[0] + k * 0.037, p[1], p[2]], r: [0, PI / 2, 0] }); }
  };
  ring('phonesEars', [0, HC - 0.005, 0.02], RX + 0.012, RY + 0.045, 0);
  const bone = 'phonesNeck'; b.add(tube([[-0.074, 1.135, -0.115], [-0.108, 1.175, -0.05], [-0.1, 1.2, 0.04], [0, 1.212, 0.105], [0.1, 1.2, 0.04], [0.108, 1.175, -0.05], [0.074, 1.135, -0.115]], 0.0115, { seg: 20, sides: 6 }), { bone, color: '#26241f', rough: 0.45 });
  for (const k of [-1, 1]) { const r = [0.35, k * -0.55, k * 0.3]; b.add(blob(0.038, 0.044, 0.02, { e1: 2.6, e2: 2.6, w: 14, h: 9 }), { bone, color: '#2b2823', rough: 0.4, p: [k * 0.072, 1.115, -0.128], r }); b.add(torus(0.021, 0.0045, 14, 4), { bone, color: '#b9b2a2', metal: 0.7, rough: 0.4, p: [k * 0.08, 1.112, -0.148], r }); b.add(torus(0.032, 0.012, 14, 6), { bone, color: '#5a4636', tile: 'leather', p: [k * 0.066, 1.117, -0.113], r }); }
}

const LOOK = {
  milo: { height: 1.66, skin: '#b9845e', hair: '#2e1c12', eye: '#6b3d1c', blush: '#b0402f', under: '#7d5538', jaw: 0.4, brow: 1.1, cheek: 1, chin: 1, nose: 1.25, line: '#24140c', lip: '#6e2f28', top: '#c8921a', pants: '#2a3044', shoe: '#8f2f28', lids: 0.12, smirk: 1 },
};
const WARDROBE = {
  milo(b, h, q) {
    // hair: a storm of carved clumps, all blown to one side
    cap(b, h, { front: 0.66, side: 0.12, back: -0.5, lift: 0.022, q }); const R = seeded(8);
    for (let i = 0; i < 17; i++) { const a = i * 2.4 % TAU - PI, e = 0.62 + R() * 0.62, d = 0.32 + R() * 0.3; clump(b, h, [[a, e + 0.2, 0.012], [a + d * 0.5, e + 0.06, 0.062 + R() * 0.02], [a + d, e - 0.2, 0.066], [a + d * 1.15, e - 0.42, 0.04 + R() * 0.03]], 0.036 + R() * 0.012, { flat: 1.5, seg: 6 }); }
    for (const [a, l, w] of [[-0.75, 0.085, 0.04], [-0.35, 0.105, 0.046], [0.1, 0.1, 0.044], [0.5, 0.08, 0.036]]) clump(b, h, [[a - 0.35, 1.2, 0.02], [a, 1.0, l], [a + 0.32, 0.72, l * 0.95], [a + 0.55, 0.5, l * 0.45]], w, { flat: 1.6, seg: 7 });
    for (const [a, e] of [[1.35, 0.42], [1.62, 0.3], [-1.35, 0.42], [-1.62, 0.3], [2.0, 0.1], [-2.0, 0.1], [2.5, -0.1], [-2.5, -0.1], [3.05, -0.14]]) clump(b, h, [[a - 0.1, e + 0.5, 0.012], [a, e + 0.2, 0.03], [a + 0.12, e - 0.1, 0.022], [a + 0.2, e - 0.36, 0.008]], 0.034, { flat: 1.9, seg: 5 }); // round the ears and down the neck
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4; clump(b, h, [[a + 2.6, 1.35, 0.03], [a, 1.5, 0.075], [a, 1.15, 0.085], [a + 0.3, 0.85, 0.06]], 0.045, { flat: 1.5, seg: 5 }); } // the crown
    clump(b, h, [[2.6, 1.3, 0.02], [2.3, 1.45, 0.1], [1.6, 1.35, 0.15], [1.2, 1.25, 0.16]], 0.02, { flat: 1.2 }); // the one that never lies down
    // hoodie, two sizes too big, its hem hanging crooked
    const top = h.top, B = { color: top, tile: 'knit', rough: 0.92 }, dirt = (x, y, z, c) => c.multiplyScalar(0.74 + 0.32 * smooth(0.68, 1.05, y) - 0.12 * smooth(0.02, 0.0, Math.abs(y - 0.735)));
    b.add(loft([{ y: 0.655, rx: 0.15, rz: 0.118 }, { y: 0.69, rx: 0.172, rz: 0.138 }, { y: 0.76, rx: 0.18, rz: 0.15 }, { y: 0.86, rx: 0.152, rz: 0.128 }, { y: 0.98, rx: 0.138, rz: 0.112 }, { y: 1.08, rx: 0.134, rz: 0.097 }, { y: 1.135, rx: 0.108, rz: 0.08 }, { y: 1.165, rx: 0.066, rz: 0.062 }].map(r => ({ e: 2.4, ...r })), { seg: Math.round(28 * q), sub: 2, capB: false,
      fold: (a, y) => 1 + 0.045 * Math.sin(a * 6 + y * 26) * smooth(1.0, 0.72, y) + 0.05 * Math.sin(a * 2 - y * 50) * wrinkle(y, 0.75, 0.05) }), { ...B, skin: torsoSkin, paint: dirt });
    b.add(loft([{ y: 0.63, rx: 0.138, rz: 0.108 }, { y: 0.65, rx: 0.15, rz: 0.118 }, { y: 0.682, rx: 0.15, rz: 0.12 }], { seg: Math.round(26 * q), capA: false, capB: false }), { color: shade(top, 0.72), tile: 'rib', bone: 'hips' });
    for (const k of [-1, 1]) { const S = k < 0 ? 'L' : 'R'; // sleeves: narrow at the shoulder, a heap of cloth at the wrist
      b.add(loft([[1.165, 0.03], [1.14, 0.056], [1.08, 0.062], [0.98, 0.054], [0.9, 0.052], [0.86, 0.053], [0.78, 0.057], [0.71, 0.066], [0.672, 0.064], [0.65, 0.05]].map(([y, r]) => ({ y, x: armX(y, k), rx: r, rz: r * 1.06 })), { seg: Math.round(14 * q), sub: 2, fold: (a, y) => 1 + 0.13 * Math.sin(y * 170 + a * 2) * wrinkle(y, 0.7, 0.06) + 0.08 * Math.sin(y * 120 + a) * wrinkle(y, 0.87, 0.04) }), { ...B, skin: joint('sh' + S, 'el' + S, 0.87, 0.05), paint: (x, y, z, c) => { if (k > 0 && x > armX(y, k) + 0.012 && Math.abs(y - 0.83) < 0.045 && Math.abs(z) < 0.05) c.set('#4d6670'); c.multiplyScalar(0.8 + 0.2 * smooth(0.65, 1.0, y)); } });
      b.add(loft([{ y: 0.668, x: armX(0.66, k), rx: 0.046 }, { y: 0.642, x: armX(0.64, k), rx: 0.041 }], { seg: 12, capA: false, capB: false }), { color: shade(top, 0.72), tile: 'rib', bone: 'el' + S }); hand(b, k, h, q);
      }
    // hood: a heavy sack behind the head
    b.add(surface(Math.round(24 * q), 10, (u, v) => { const a = lerp(-2.5, 2.5, u), side = Math.cos(a / 2.5 * PI / 2), s = Math.sin(v * PI); return [Math.sin(a) * (0.082 + s * 0.05 + 0.03 * v), 1.2 - v * (0.05 + 0.2 * side * side) + 0.012 * Math.sin(a * 5) * v, Math.cos(a) * (0.075 + 0.03 * v) + 0.12 * s * side + 0.05 * v * side]; }, { closed: false, uvScale: [10, 4] }), { ...B, bone: 'cloth', paint: (x, y, z, c) => c.multiplyScalar(0.72 + 0.35 * smooth(0.98, 1.2, y)) });
    b.add(torus(0.086, 0.02, 22, 7, PI * 1.6), { bone: 'chest', color: shade(top, 0.8), tile: 'knit', p: [0, 1.172, 0.006], r: [-PI / 2 + 0.25, 0, -PI * 0.3] });
    for (const [k, l] of [[-1, 0.2], [1, 0.14]]) { b.add(tube([[k * 0.03, 1.15, -0.082], [k * 0.042, 1.1, -0.115], [k * 0.038, 1.15 - l * 0.7, -0.126], [k * 0.05, 1.15 - l, -0.132]], 0.0062, { seg: 7, sides: 5 }), { bone: 'chest', color: '#e2d8c2' }); b.add(blob(0.0095, 0.014, 0.0095, { w: 7, h: 6 }), { bone: 'chest', color: '#a99b80', p: [k * 0.05, 1.15 - l - 0.01, -0.132] }); }
    // pocket, sagging, with something in it
    b.add(blob(0.092, 0.055, 0.022, { e1: 3.4, e2: 3, w: 16, h: 9, deform: ([x, y, z]) => [x * (y > 0 ? 0.82 : 1), y - 0.006 * Math.cos(x * 30), z] }), { ...B, color: shade(top, 0.86), bone: 'spine', p: [0, 0.775, -0.136], r: [0.12, 0, 0] });
    stitches(b, [[-0.084, 0.735, -0.153], [0, 0.722, -0.16], [0.084, 0.735, -0.153]], 9, { bone: 'spine', color: '#5a3d10' }); stitches(b, [[-0.066, 0.825, -0.143], [-0.088, 0.75, -0.149]], 4, { bone: 'spine', color: '#5a3d10' }); stitches(b, [[0.066, 0.825, -0.143], [0.088, 0.75, -0.149]], 4, { bone: 'spine', color: '#5a3d10' });
    // a name tag sewn on by somebody who worries
    patchOn(b, [-0.07, 1.035, -0.112], 0.03, 0.014, [0.08, 0.25, 0.05], '#e6dcc6', { bone: 'chest', tile: 'weave' }); stitches(b, [[-0.094, 1.036, -0.113], [-0.046, 1.034, -0.125]], 3, { bone: 'chest', color: '#7a2a26' });
    b.add(blob(0.12, 0.085, 0.1, { e1: 2.5, e2: 2.5, w: 14, h: 9 }), { bone: 'hips', color: h.pants, tile: 'denim', p: [0, 0.735, 0] });
    for (const k of [-1, 1]) { leg(b, k, h.pants, q); boot(b, k, h.shoe, q); }
    // torn knee: the peg joint shows
    b.add(blob(0.03, 0.03, 0.016, { w: 10, h: 8 }), { bone: 'knR', color: h.skin, tile: 'skin', p: [0.084, 0.405, -0.052] }); b.add(torus(0.032, 0.007, 14, 5), { bone: 'knR', color: '#8b96ae', tile: 'wool', p: [0.084, 0.405, -0.051], s: [1, 1.1, 1] }); b.add(blob(0.007, 0.007, 0.006, { w: 6, h: 5 }), { bone: 'knR', color: '#4a3020', p: [0.084, 0.405, -0.067] });
    headset(b, q);
  },
};
export const PUPPETS = Object.keys(LOOK);

// ------------------------------------------------------------ painted parts of the face: brows, mouth, seam, freckles
const FACE_W = 0.27, FY0 = -0.185, FY1 = 0.115;
function drawFace(g, { expr, open }, st) {
  if (expr === 'scare') expr = 'scared'; const X = x => 128 - x / FACE_W * 256, Y = y => (FY1 - y) / (FY1 - FY0) * 256, h = st.h, sc = expr === 'scared';
  // the seam where the two halves of the head were glued
  g.strokeStyle = 'rgba(30,14,8,0.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(0.002), 0); g.lineTo(X(-0.001), Y(0.045)); g.moveTo(X(0), Y(-0.075)); g.lineTo(X(0.001), Y(-0.095)); g.moveTo(X(0.001), Y(-0.14)); g.lineTo(X(-0.001), 256); g.stroke();
  const jd = open * 0.012; for (const d of [-1, 1]) { g.strokeStyle = 'rgba(24,10,6,0.62)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(d * 0.05), Y(-0.108)); g.quadraticCurveTo(X(d * 0.051), Y(-0.14 - jd), X(d * 0.043), Y(-0.185)); g.stroke(); }
  g.strokeStyle = 'rgba(30,14,8,0.5)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(-0.001), Y(0.085)); g.lineTo(X(0.012), Y(0.07)); g.lineTo(X(0.01), Y(0.056)); g.stroke();
  if (st.freckles !== 0) { g.fillStyle = 'rgba(96,44,20,0.55)'; for (const d of [-1, 1]) for (const [a, b] of [[0.05, -0.05], [0.062, -0.058], [0.075, -0.05], [0.057, -0.068], [0.07, -0.07], [0.088, -0.062]]) { g.beginPath(); g.arc(X(d * a + 0.003 * d), Y(b), 2.1, 0, TAU); g.fill(); } }
  // brows: two brush strokes
  const B = { neutral: [0, 0], smile: [0.004, 0.002], scared: [0.02, -0.004], talk: [0.004, 0.002], asleep: [-0.004, -0.006], grit: [-0.014, 0.008], sad: [0.015, -0.01], tired: [0.004, -0.01], sing: [0.012, 0] }[expr] || [0, 0];
  g.fillStyle = h.line; for (const d of [-1, 1]) { const q = d < 0 && expr === 'neutral' && h.smirk ? 0.006 : 0, y0 = 0.058 + B[0] + (sc ? 0.008 : 0), y1 = 0.057 + B[1] + q, ym = 0.073 + (B[0] + B[1]) / 2 + q; g.beginPath(); g.moveTo(X(d * 0.022), Y(y0)); g.quadraticCurveTo(X(d * 0.065), Y(ym + 0.01), X(d * 0.116), Y(y1)); g.quadraticCurveTo(X(d * 0.065), Y(ym - 0.009), X(d * 0.024), Y(y0 - 0.015)); g.closePath(); g.fill(); }
  // mouth: carved, so every shape has a dark inside and a worn lip
  const my = -0.118, line = (pts, w) => { g.strokeStyle = h.line; g.lineWidth = w; g.beginPath(); g.moveTo(X(pts[0]), Y(pts[1])); g.quadraticCurveTo(X(pts[2]), Y(pts[3]), X(pts[4]), Y(pts[5])); g.stroke(); };
  const hole = (w, hh, teeth, dy = 0) => { g.fillStyle = '#1a0608'; g.strokeStyle = h.lip; g.lineWidth = 6; g.beginPath(); g.ellipse(X(0), Y(my + dy), w / FACE_W * 256, hh / (FY1 - FY0) * 256, 0, 0, TAU); g.stroke(); g.fill(); if (teeth) { g.save(); g.clip(); g.fillStyle = '#d9cfb6'; for (let i = -3; i < 3; i++) g.fillRect(X(-i * 0.011) - 8.5, Y(my + dy + hh), 8.5, hh * 0.62 / (FY1 - FY0) * 256); g.restore(); } };
  if (open > 0.05) hole(0.026 + (sc ? 0 : 0.008), 0.006 + open * 0.024, !sc); else if (expr === 'sing') hole(0.016, 0.02); else if (expr === 'scared') hole(0.018, 0.021, false, -0.004); else if (expr === 'asleep') hole(0.009, 0.007);
  else if (expr === 'grit') { g.fillStyle = '#d9cfb6'; g.strokeStyle = h.line; g.lineWidth = 4; g.beginPath(); g.roundRect(X(0.036), Y(my + 0.011), 68, 19, 5); g.fill(); g.stroke(); g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(X(i * 0.0115), Y(my + 0.011)); g.lineTo(X(i * 0.0115), Y(my - 0.011)); g.stroke(); } }
  else if (expr === 'smile') { line([0.042, my + 0.012, 0, my - 0.028, -0.042, my + 0.012], 5.5); line([0.046, my + 0.018, 0.044, my + 0.012, 0.038, my + 0.009], 4); line([-0.046, my + 0.018, -0.044, my + 0.012, -0.038, my + 0.009], 4); }
  else if (expr === 'sad' || expr === 'tired') line([0.03, my - 0.008, 0, my + 0.012, -0.03, my - 0.008], 5.5);
  else { line([0.032, my, 0, my - 0.013, -0.036, my + (h.smirk ? 0.009 : 0.001)], 5.5); if (h.smirk) line([-0.034, my + 0.014, -0.041, my + 0.009, -0.039, my + 0.003], 3.6); }
  g.strokeStyle = 'rgba(60,24,18,0.45)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(0.012), Y(my - 0.03)); g.quadraticCurveTo(X(0), Y(my - 0.034), X(-0.012), Y(my - 0.03)); g.stroke();
}
const LIDS = { neutral: -0.1, smile: 0.26, scared: -0.3, talk: 0.02, asleep: 1, grit: 0.34, sad: 0.28, tired: 0.5, sing: 0.85 };

/** pose(c, P, anim, t, at, s) and autoFace come from humans.js, so every animation there works here. */
export function createPuppet(kind, { variant = 0, quality = 2, headphones: at = 'neck' } = {}, { pose, autoFace, armPose, clearArm, sleepers }) {
  const h = { ...LOOK[kind] }; if (variant) h.top = '#' + new THREE.Color(h.top).offsetHSL([0, 0.52, 0.3, 0.74][variant % 4], 0, 0).getHexString();
  const q = [0.6, 0.78, 1][quality] ?? 1, scale = h.height / 1.66, defs = defsFor(h), rig = new Rig(defs), c = new Character(h.height); c.kind = kind; c.variant = variant; c.phase = 0;
  const mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rimAmt: 0.5, softSkin: 1 })); c.body.add(skinned(cached(`p:${kind}:${variant}:${quality}`, () => { const b = new Builder(defs); head(b, h, q); WARDROBE[kind](b, h, q); flashlight(b); return b.build(); }), rig, mat));
  const hb = rig.by.head, dy = HC - rig.rest.head.y, face = new Face({ h, lid: h.skin, drawFn: drawFace }, cached('pface' + kind, () => facePatch((x, y) => frontZ(x, y, h), FACE_W, FY0, FY1, 0.0045)), { rough: 0.7 });
  face.mesh.position.set(0, dy, 0); hb.add(face.mesh); c.faces.push(face); c.use(face.material); c.body.scale.setScalar(scale);
  c.anchor('head', hb, 0, dy, 0); c.anchor('face', hb, 0, dy, -RZ); c.anchor('ankle', rig.by.ftR, 0, 0.03, 0); c.anchor('ankleL', rig.by.ftL, 0, 0.03, 0); c.anchor('torch', rig.by.torch, 0, -0.14, 0); c.anchor('hand', rig.by.haR, 0, -0.06, -0.01); c.anchor('chest', rig.by.chest);
  const P = new Poser(rig, 16); c.poser = P; c.rig = rig; attachHats(c, hb, dy, 0.68);
  let acc = 1, was = '', lid = 0.1, sway = 0, sv = 0, lastYaw = 0, zz = null;
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); c.place(dt, s); let anim = s.emote || s.anim || 'idle'; if (s.mode === 'asleep') anim = 'asleep'; c.tick(anim, dt);
    const sp = s.speed ?? (anim === 'run' ? 4.2 : anim === 'walk' ? 2.2 : anim === 'sneak' ? 1 : 0), stride = anim === 'run' ? 2.1 : anim === 'sneak' ? 0.95 : 1.4;
    if (anim === 'walk' || anim === 'run' || anim === 'sneak' || anim === 'carry' || anim === 'carried') c.phase += dt * clamp(sp, 0.6, 6) / stride * TAU / scale;
    c.danceVariant = s.dance ?? (variant + Math.floor(c.animT / 7)) % 4; c.light(s, dt);
    zz = sleepers(c, anim === 'asleep', zz, scale);
    acc += dt; if (acc < STEP && anim === was && dt > 0) return; const d = Math.min(0.1, acc); acc = 0; was = anim; // stop motion: hold every pose for a twelfth of a second
    P.begin(); pose(c, P, anim, c.time, c.animT, s); const hi = P.i('hips'); P.t[hi + 3] *= 1.16; P.t[hi + 4] *= 1.2; P.t[hi + 5] *= 1.16; // longer legs than the first cast
    const up = s.torch && ['idle', 'walk', 'run', 'sneak', 'jump', 'fall', 'land'].includes(anim);
    if (up) { clearArm(P, 'R'); armPose(P, 'R', 0.4 + (s.pitch || 0) * 0.8 + (anim === 'run' ? Math.sin(c.phase) * 0.18 : 0) + (anim === 'sneak' ? 0.35 : 0), -0.05, 0.1, 1.15, 0); }
    P.scale('torch', s.torch && anim !== 'asleep' ? 1 : 0.001); const ears = (s.headphones ?? at) === 'ears'; for (const n of ['phones', 'cord']) { P.scale(n + 'Ears', ears ? 1 : 0.001); P.scale(n + 'Neck', ears ? 0.001 : 1); }
    if (anim === 'idle') { P.rot('head', 0.02, 0, 0.05 + 0.03 * Math.sin(Math.floor(c.time * 0.37) * 2.1)); P.rot('spine', 0.03); } // never quite straight on its peg
    let ex = 0, ey = 0; if (!['asleep', 'ragdoll', 'dragged', 'wakeGasp', 'brace'].includes(anim)) { const la = c.lookAngles(s, HC * scale); if (la) { const y = clamp(la[0], -1.2, 1.2), p = clamp(la[1], -0.6, 0.6); P.rot('neck', p * 0.3, y * 0.3, 0); P.rot('head', p * 0.5, y * 0.55, 0); ex = clamp(-la[0] * 0.8, -1, 1); ey = clamp(la[1] * 1.6, -1, 1); } else if (s.pitch) { P.rot('neck', clamp(s.pitch, -0.8, 0.8) * 0.25); P.rot('head', clamp(s.pitch, -0.8, 0.8) * 0.4); } }
    if (s.emoteHead) P.rot('head', ...s.emoteHead);
    // face: painted mouth and brows, glass eyes, leather lids
    const expr = autoFace[anim] || (s.scared ? 'scared' : 'neutral'), talk = anim === 'scream' || anim === 'dragged' ? 1 : anim === 'wakeGasp' && c.animT > 0.3 && c.animT < 2.2 ? 0.8 : s.talk || 0; face.update(d, expr, talk, ex, ey); if (face.forced === 'scare') face.forced = 'scared';
    const now = face.forced || expr, shut = face.blink > 0 ? 1 : LIDS[now] ?? 0.1; lid += (shut - lid) * (face.blink > 0 || shut < lid ? 1 : 0.6); const jit = now === 'scared' ? 0.08 * Math.sin(c.time * 47) : 0;
    for (const [S, k] of [['L', -1], ['R', 1]]) { P.rot('eye' + S, face.ly * 0.42 + jit, -face.lx * 0.5 + k * 0.03, 0); P.rot('lid' + S, -lid * 1.05 + (now === 'neutral' ? k * 0.05 : 0), 0, now === 'sad' || now === 'scared' ? k * -0.12 : now === 'grit' ? k * 0.2 : 0); }
    const turn = Math.atan2(Math.sin(c.yaw - lastYaw), Math.cos(c.yaw - lastYaw)); lastYaw = c.yaw; sv += (-sway * 60 - sv * 7) * d + turn * 2; sway = clamp(sway + sv * d, -0.4, 0.4); P.rot('cloth', -0.05 * sp * (anim === 'run' ? 1 : 0.4) + 0.12 * Math.abs(Math.sin(c.phase)) * (sp > 0.5 ? 1 : 0), 0, sway * 0.6);
    P.apply(d, (anim === 'dance' ? 'dance' + c.danceVariant : anim) + (up ? '+t' : ''));
  };
  c.update(0, {}); return c;
}
