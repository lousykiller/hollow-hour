// The carving bench: heads, hair, hands, shoes and stitches for the puppets in wardrobe.js.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, surface, loft, blob, tube, torus } from './core.js';

export const PI = Math.PI, TAU = PI * 2;
export const HC = 1.405, RX = 0.158, RY = 0.2, RZ = 0.172, EX = 0.066, EY = 0.01, ER = 0.05; // head centre, radii; eyes
export const shade = (c, k) => new THREE.Color(c).multiplyScalar(k);
export const g2 = (x, y, x0, y0, sx, sy) => Math.exp(-((x - x0) ** 2) / (sx * sx) - ((y - y0) ** 2) / (sy * sy));

// ------------------------------------------------------------ the carved head
export const rx = h => RX * (h.wide ?? 1), ry = h => RY * (h.tall ?? 1);
const taper = (y0, h) => { const y = y0 / (h.tall ?? 1); const t = clamp(-y / RY, 0, 1), u = clamp(y / RY, 0, 1); return (1 - h.jaw * Math.pow(t, 1.4)) * (1 + 0.05 * u); };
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
const profile = (x, y, h) => { const k = 1 - Math.pow(Math.abs(x) / (rx(h) * taper(y, h)), 2.25) - Math.pow(Math.abs(y / ry(h)), 2.25); return RZ * Math.pow(Math.max(0.0004, k), 1 / 2.25); };
export const frontZ = (x, y, h) => -profile(x, y, h) - relief(x, y, h) * smooth(0.0, 0.09, profile(x, y, h));
export function skullPt(az, el, h, lift = 0) { // az 0 = front
  const ce = Math.cos(el), p = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), 2 / e); const y = ry(h) * p(Math.sin(el), 2.25);
  const x = rx(h) * taper(y, h) * p(ce, 2.25) * p(Math.sin(az), 2.25), z0 = -RZ * p(ce, 2.25) * p(Math.cos(az), 2.25);
  const z = z0 < 0 ? z0 - relief(x, y, h) * smooth(0, 0.09, -z0) : z0 * (1 + 0.1 * smooth(-0.3, 0.5, y / RY)), l = Math.hypot(x, y, z) || 1, k = 1 + lift / l;
  return [x * k, HC + y * k, z * k];
}
export function head(b, h, q) {
  const n = Math.round(44 * q), m = Math.round(34 * q), col = new THREE.Color(h.skin), red = new THREE.Color(h.blush || '#b8483c'), bare = new THREE.Color(h.under || '#8a6448');
  const bare0 = new THREE.Color();
  b.add(surface(n, m, (u, v) => skullPt(u * TAU - PI, (0.5 - v) * PI, h), { flip: true, uvScale: [5, 4] }), { bone: 'head', color: h.skin, tile: h.china ? 'glaze' : 'skin', rough: h.china ? 0.2 : 0.55, paint: (x, y0, z, c) => {
    const y = y0 - HC, ax = Math.abs(x), f = z < 0 ? 1 : 0; c.copy(col);
    c.multiplyScalar(1 - 0.62 * f * g2(ax, y, EX, EY - 0.008, 0.058, 0.046));                       // sockets are darker, as if by thumb
    c.lerp(red, f * 0.62 * g2(ax, y, 0.092, -0.052, 0.036, 0.03) * (0.75 + 0.25 * Math.sin(x * 210 + y * 170))); // painted cheeks, half worn off
    c.lerp(red, f * 0.35 * g2(ax, y, 0, -0.05, 0.024, 0.02));
    if (ax > rx(h) * 0.9 || y < -ry(h) * 0.93) c.lerp(bare, 0.35);                             // paint rubbed away on the high edges
    h.wear?.(x, y, z, c, bare0);
  } });
  // nose: carved from its own piece and glued on
  const nz = frontZ(0, 0.03, h), nl = h.nose ?? 1;
  const nw = h.noseW ?? 1, nh = h.noseH ?? 1, nb = h.bend ?? 0; // width, length, and a break in it
  b.add(loft([{ y: 0.042, rx: 0.009, z: nz + 0.004, rz: 0.014 }, { y: 0.0, rx: 0.0125, z: nz - 0.008, rz: 0.017 }, { y: -0.035, rx: 0.02, z: nz - 0.02 * nl, rz: 0.024 }, { y: -0.052, rx: 0.022, z: nz - 0.024 * nl, rz: 0.024 }, { y: -0.066, rx: 0.014, z: nz - 0.014 * nl, rz: 0.018 }].map(r => ({ ...r, x: nb * Math.sin(clamp((0.04 - r.y) / 0.1, 0, 1) * PI) , rx: r.rx * lerp(1, nw, clamp((0.03 - r.y) / 0.06, 0, 1)), y: 0.03 + (r.y - 0.03) * nh + HC })), { seg: 10, sub: 2 }),
    { bone: 'head', color: h.skin, tile: 'skin', paint: (x, y, z, c) => { c.copy(col); c.lerp(red, 0.5 * smooth(-0.02, -0.055, (y - HC - 0.03) / nh + 0.03)); if (z < nz - 0.036 * nl) c.lerp(bare, 0.25); } });
  for (const k of [-1, 1]) { // big ears, set a little too low
    b.add(blob(0.013, 0.046, 0.031, { w: 10, h: 9, deform: (p) => [p[0] + (Math.hypot(p[1] / 0.046, p[2] / 0.031) < 0.6 ? k * -0.006 : 0), p[1], p[2]] }), { bone: 'head', color: h.skin, tile: 'skin', p: [k * (rx(h) + 0.006), HC - 0.022, 0.022], r: [0.12, k * 0.45, k * -0.16], paint: (x, y, z, c) => c.copy(col).lerp(red, 0.3) });
  }
  // glass eyes
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const ex = k * EX, ey = HC + EY, ez = frontZ(EX, EY, h) + ER * 0.6, B = { bone: 'eye' + S, rough: 0.08 };
    b.add(blob(ER, ER, ER, { w: 14, h: 12 }), { ...B, color: '#e9e2d0', tile: 'glaze', p: [ex, ey, ez], paint: (x, y, z, c) => { const d = Math.hypot(x - ex, y - ey); if (d > ER * 0.72) c.lerp(new THREE.Color('#7a3a34'), smooth(ER * 0.72, ER, d) * 0.6); } });
    b.add(blob(0.027, 0.027, 0.008, { w: 16, h: 6 }), { ...B, color: h.eye, p: [ex, ey, ez - ER * 0.87], paint: (x, y, z, c) => { const d = Math.hypot(x - ex, y - ey) / 0.027; c.multiplyScalar(d > 0.8 ? 0.35 : 0.8 + 0.5 * smooth(0.02, -0.02, y - ey)); } });
    b.add(blob(0.0145, 0.0155, 0.006, { w: 16, h: 5 }), { ...B, color: '#050407', p: [ex, ey, ez - ER * 0.93] });
    b.add(blob(0.0056, 0.0066, 0.003, { w: 6, h: 4 }), { bone: 'eye' + S, color: '#ffffff', emit: 0.9, p: [ex - 0.0095, ey + 0.0095, ez - ER * 0.985] });
    // eyelids: two shells of painted leather that really close
    for (const [L, a0, a1] of [['lid', 0.02, 1.62], ['low', -1.45, -0.62]]) b.add(surface(12, 6, (u, v) => { const az = (u - 0.5) * PI * 0.9, el = lerp(a0, a1, v), r = ER * 1.115; return [ex + r * Math.cos(el) * Math.sin(az), ey + r * Math.sin(el), ez - r * Math.cos(el) * Math.cos(az)]; }, { closed: false, flip: true }),
      { bone: L === 'lid' ? 'lid' + S : 'head', color: h.skin, tile: 'skin', paint: (x, y, z, c) => { c.copy(col).multiplyScalar(0.74); h.wear?.(x, y - HC, -1, c, bare0); if (L === 'lid' && y < ey + 0.006) c.multiplyScalar(0.28); } });
  }
  // the neck is a turned peg, and shows it
  b.add(loft([{ y: 1.12, rx: 0.052 }, { y: 1.16, rx: 0.04 }, { y: 1.19, rx: 0.036 }, { y: 1.245, rx: 0.04 }], { seg: 12, capA: false, capB: false }), { bone: 'neck', color: shade(h.skin, 0.72), tile: 'skin' });
  b.add(torus(0.04, 0.0085, 14, 6), { bone: 'neck', color: shade(h.skin, 0.55), p: [0, 1.198, 0], r: [PI / 2, 0, 0] });
}
export const hairPaint = (x, y, z, c) => c.multiplyScalar(0.72 + 0.42 * smooth(HC, HC + 0.24, y) + 0.1 * Math.sin(x * 120 + z * 90 + y * 60));
// a carved clump of hair: path of [az, el, lift]
export function clump(b, h, path, r, o = {}) {
  const pts = path.map(p => skullPt(p[0], p[1], h, p[2]));
  b.add(tube(pts, (o.taper || [0.7, 1.05, 0.9, 0.03]).map(k => k * r), { seg: o.seg ?? 6, sides: o.sides ?? 6, flat: o.flat ?? 1.7, normal: (p) => { const n = V(p.x, p.y - HC, p.z).normalize(), t = V(-n.z, 0, n.x); if (t.lengthSq() < 0.01) t.set(1, 0, 0); return t.normalize().toArray(); }, uvd: 4 }), { bone: o.bone || 'head', color: o.color || h.hair, tile: 'hair', rough: 0.6, paint: hairPaint });
}
export function cap(b, h, { front = 0.62, side = 0.1, back = -0.5, lift = 0.02, q = 1 } = {}) {
  const line = (az) => { const c = Math.cos(az), j = 0.07 * Math.sin(az * 9 + 1) + 0.04 * Math.sin(az * 17); return j + (c > 0 ? lerp(side, front, Math.pow(c, 0.7)) : lerp(side, back, Math.pow(-c, 0.6))); };
  b.add(surface(Math.round(26 * q), 8, (u, v) => { const az = u * TAU - PI; return skullPt(az, lerp(PI / 2, line(az), v), h, lift * (1 - 0.85 * smooth(0.7, 1, v)) + 0.003); }, { flip: true, uvScale: [10, 4] }), { bone: 'head', color: h.hair, tile: 'hair', rough: 0.7, paint: (x, y, z, c) => c.multiplyScalar(0.55) });
}

// ------------------------------------------------------------ body
export const joint = (a, b, at, w) => (x, y) => [a, b, smooth(at + w, at - w, y)];
export const torsoSkin = (x, y) => (y < 0.9 ? ['hips', 'spine', smooth(0.76, 0.9, y)] : ['spine', 'chest', smooth(0.92, 1.03, y)]);
export const armX = (y, k) => k * lerp(0.15, 0.213, clamp((1.12 - y) / 0.5, 0, 1));
export const wrinkle = (y, c, w) => Math.exp(-((y - c) ** 2) / (w * w));

export function hand(b0, k, h, q) { const W = V(k * 0.214, 0.622, 0), G = 1.2, b = { add: (g, o) => { g.scale?.(1, 1, 1); return b0.add(g, { ...o, p: (o.p || [0, 0, 0]).map((v, i) => i === 0 ? v * G + W.x * (1 - G) : i === 1 ? v * G + W.y * (1 - G) : v * G), s: [G, G, G] }); } }; // carved mitts: broad palm, four long blunt fingers, a peg for a wrist
  const S = k < 0 ? 'L' : 'R', x = k * 0.214, o = { bone: 'ha' + S, color: h.skin, tile: 'skin', rough: 0.6 }, w = (x_, y, z, c) => { c.multiplyScalar(0.92 + 0.12 * Math.sin(y * 140)); if (y < 0.495) c.lerp(new THREE.Color(h.blush || '#b8483c'), 0.25); };
  b.add(loft([{ y: 0.67, x: x - k * 0.002, rx: 0.0185 }, { y: 0.625, x, rx: 0.0175 }, { y: 0.61, x, rx: 0.02 }], { seg: 9 }), { ...o, bone: 'el' + S, color: shade(h.skin, 0.72) }); b.add(blob(0.0225, 0.0215, 0.0225, { w: 10, h: 8 }), { ...o, color: shade(h.skin, 0.6), p: [x, 0.622, 0] });
  b.add(blob(0.026, 0.05, 0.047, { e1: 2.7, e2: 2.7, w: 12, h: 9 }), { ...o, p: [x, 0.572, -0.002], paint: w });
  for (let i = 0; i < 4; i++) { const z = -0.036 + i * 0.0235, l = [0.074, 0.086, 0.08, 0.062][i]; b.add(tube([[x + k * 0.002, 0.542, z], [x + k * 0.008, 0.53 - l * 0.5, z * 1.12], [x - k * 0.01, 0.53 - l * 0.92, z * 1.16], [x - k * 0.016, 0.53 - l, z * 1.16]], [0.0125, 0.0135, 0.012, 0.006], { seg: 5, sides: 6 }), { ...o, paint: w }); }
  b.add(tube([[x - k * 0.004, 0.6, -0.028], [x - k * 0.02, 0.572, -0.062], [x - k * 0.028, 0.535, -0.073], [x - k * 0.03, 0.522, -0.074]], [0.016, 0.0165, 0.0135, 0.006], { seg: 5, sides: 6 }), { ...o, paint: w });
}
export function leg(b, k, color, q, { r = 1, cuff = 0.03, tile = 'denim' } = {}) {
  const S = k < 0 ? 'L' : 'R', x = y => k * lerp(0.074, 0.09, clamp((0.72 - y) / 0.62, 0, 1));
  b.add(loft([[0.79, 0.07], [0.7, 0.078], [0.6, 0.065], [0.5, 0.055], [0.42, 0.052], [0.36, 0.05], [0.26, 0.047], [0.17, 0.047], [0.125, 0.052]].map(([y, w]) => ({ y, x: x(y), z: y > 0.4 && y < 0.5 ? -0.004 : 0, rx: w * r * (y < 0.66 ? 0.86 : 1), rz: w * r * (y < 0.66 ? 0.9 : 1.05) })), { seg: Math.round(14 * q), sub: 2, fold: (a, y) => 1 + 0.1 * Math.sin(y * 130 + a * 1.5) * (wrinkle(y, 0.17, 0.05) + 0.8 * wrinkle(y, 0.4, 0.045)) + 0.02 * Math.sin(a * 5 + y * 30) }),
    { color, tile, skin: joint('th' + S, 'kn' + S, 0.405, 0.05), paint: (px, y, z, c) => { c.multiplyScalar(0.85 + 0.3 * wrinkle(y, 0.52, 0.12) * (z < 0 ? 1 : 0.2)); } });
  b.add(loft([{ y: 0.17 + cuff * 0.3, x: x(0.17), rx: 0.058 * r }, { y: 0.15, x: x(0.15), rx: 0.061 * r }, { y: 0.122, x: x(0.12), rx: 0.058 * r }], { seg: 12, capA: false, capB: false }), { color: shade(color, 1.5), tile, bone: 'kn' + S });
  b.add(loft([{ y: 0.14, x: x(0.1), rx: 0.024 }, { y: 0.08, x: x(0.1), rx: 0.026 }], { seg: 8 }), { color: '#c9bfae', tile: 'rib', bone: 'ft' + S });
}
export function boot(b, k, color, q, { sole = '#d8cfbd', lace = '#e9e2d2', toe = '#d8cfbd' } = {}) { // shoes for growing into
  const S = k < 0 ? 'L' : 'R', x = k * 0.092, bone = 'ft' + S;
  b.add(blob(0.07, 0.062, 0.15, { e1: 2.3, e2: 2.4, w: Math.round(18 * q), h: Math.round(12 * q), deform: ([a, y, z]) => { const f = smooth(0.02, -0.14, z); return [a * (1 + 0.16 * f - 0.12 * smooth(0, 0.14, z)), y * (z < 0 ? lerp(1.05, 0.86, smooth(-0.02, -0.08, z)) : 1.05) + f * 0.008, z]; } }), { bone, color, tile: 'weave', rough: 0.8, p: [x, 0.072, -0.052], paint: (a, y, z, c) => { if (z < -0.145) c.set(toe).multiplyScalar(0.9 + 0.1 * Math.sin(a * 200)); } });
  b.add(blob(0.083, 0.02, 0.165, { e1: 4, e2: 2.5, w: Math.round(18 * q), h: 5, deform: ([a, y, z]) => [a * (z < -0.05 ? 1.04 : 0.92), y + 0.012 * smooth(-0.09, -0.165, z), z] }), { bone, color: sole, tile: 'rubber', p: [x, 0.021, -0.055], paint: (a, y, z, c) => c.multiplyScalar(0.8 + 0.2 * smooth(0.0, 0.03, y)) });
  b.add(torus(0.045, 0.014, 14, 6), { bone, color: shade(color, 0.7), tile: 'rib', p: [x, 0.13, 0.004], r: [PI / 2, 0, 0] });
  b.add(blob(0.026, 0.05, 0.012, { w: 8, h: 6 }), { bone, color: shade(color, 1.15), tile: 'weave', p: [x, 0.138, -0.052], r: [0.75, 0, 0] });
  for (let i = 0; i < 4; i++) { const z = -0.06 - i * 0.024, y = 0.137 - i * 0.0105, d = i % 2 ? 1 : -1; b.add(tube([[x - 0.034, y - 0.012, z - d * 0.006], [x, y + 0.008, z], [x + 0.034, y - 0.012, z + d * 0.006]], 0.0055, { seg: 4, sides: 4 }), { bone, color: lace }); }
  for (const d of [-1, 1]) b.add(tube([[x, 0.142, -0.05], [x + d * 0.04, 0.16, -0.06], [x + d * 0.058, 0.12, -0.075], [x + d * (0.07 + 0.01 * k), 0.075, -0.07]], 0.0052, { seg: 7, sides: 4 }), { bone, color: lace });
}
// big running stitches along a path
export function stitches(b, pts, n, o) { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))); for (let i = 0; i < n; i++) { const a = c.getPointAt((i + 0.2) / n), z = c.getPointAt((i + 0.75) / n); b.add(tube([a, z], [0.0035, 0.0035], { seg: 1, sides: 4 }), { rough: 0.9, ...o }); } }
export function patchOn(b, at, w, hh, r, color, o) { b.add(blob(w, hh, 0.007, { e1: 6, e2: 6, w: 10, h: 8 }), { ...o, color, p: at, r }); }

export function flashlight(b) {
  const x = 0.214, z = -0.026, m = { bone: 'torch' };
  b.add(loft([{ y: 0.64, x, z, rx: 0.02 }, { y: 0.5, x, z, rx: 0.022 }, { y: 0.47, x, z, rx: 0.038 }, { y: 0.43, x, z, rx: 0.041 }], { seg: 12, capB: false }), { ...m, color: '#4a4640', tile: 'brushed', metal: 0.7, rough: 0.4 });
  b.add(blob(0.036, 0.009, 0.036, { w: 10, h: 4 }), { ...m, color: '#fff0c0', emit: 2.2, p: [x, 0.432, z] });
  b.add(torus(0.022, 0.006, 10, 4), { ...m, color: '#8a2b24', p: [x, 0.585, z], r: [PI / 2, 0, 0] });
}
export function headset(b, q, { band: metal = '#26241f', cup = '#2b2823', pad = '#5a4636', ring = '#b9b2a2', padTile = 'leather' } = {}) {
  const loop = (bone, C, rx, ry, tilt) => {
    const band = []; for (let i = 0; i <= 8; i++) { const a = lerp(-1.65, 1.65, i / 8); band.push([Math.sin(a) * rx, C[1] + Math.cos(a) * ry * Math.cos(tilt), C[2] + Math.cos(a) * ry * Math.sin(tilt)]); }
    b.add(tube(band, 0.0115, { seg: 18, sides: 6, flat: 2, normal: [0, Math.sin(-tilt), Math.cos(tilt)] }), { bone, color: metal, rough: 0.45 });
    for (const k of [-1, 1]) { const p = [k * (rx + 0.004), C[1] - 0.012, C[2]]; b.add(blob(0.026, 0.05, 0.045, { e1: 2.6, e2: 2.6, w: 12, h: 9 }), { bone, color: cup, rough: 0.4, p: [p[0] + k * 0.012, p[1], p[2]] }); b.add(torus(0.034, 0.014, 14, 6), { bone, color: pad, tile: padTile, p: [p[0] - k * 0.012, p[1], p[2]], r: [0, PI / 2, 0], s: [1, 1.15, 1] }); b.add(torus(0.021, 0.0045, 14, 4), { bone, color: ring, metal: 0.7, rough: 0.4, p: [p[0] + k * 0.037, p[1], p[2]], r: [0, PI / 2, 0] }); }
  };
  loop('phonesEars', [0, HC - 0.005, 0.02], RX + 0.012, RY + 0.045, 0);
  const bone = 'phonesNeck'; b.add(tube([[-0.074, 1.135, -0.115], [-0.108, 1.175, -0.05], [-0.1, 1.2, 0.04], [0, 1.212, 0.105], [0.1, 1.2, 0.04], [0.108, 1.175, -0.05], [0.074, 1.135, -0.115]], 0.0115, { seg: 20, sides: 6 }), { bone, color: metal, rough: 0.45 });
  for (const k of [-1, 1]) { const r = [0.35, k * -0.55, k * 0.3]; b.add(blob(0.038, 0.044, 0.02, { e1: 2.6, e2: 2.6, w: 14, h: 9 }), { bone, color: cup, rough: 0.4, p: [k * 0.072, 1.115, -0.128], r }); b.add(torus(0.021, 0.0045, 14, 4), { bone, color: ring, metal: 0.7, rough: 0.4, p: [k * 0.08, 1.112, -0.148], r }); b.add(torus(0.032, 0.012, 14, 6), { bone, color: pad, tile: padTile, p: [k * 0.066, 1.117, -0.113], r }); }
}

