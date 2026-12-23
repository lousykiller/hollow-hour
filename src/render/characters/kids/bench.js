// The bench the four kids are made on: skeleton, carved head with a jaw that drops, jointed hands, shoes, cloth and the flashlight.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, surface, loft, blob, tube, torus, fine } from '../core.js';

export const PI = Math.PI, TAU = PI * 2;
export const shade = (c, k) => new THREE.Color(c).multiplyScalar(k);
export const mix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);
export const wrinkle = (y, c, w) => Math.exp(-((y - c) ** 2) / (w * w));
const bump = (x, y, x0, y0, sx, sy) => Math.exp(-((x - x0) ** 2) / (sx * sx) - ((y - y0) ** 2) / (sy * sy));
const line = (pts, t) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, u] = pts[i - 1], [b, v] = pts[i], k = (t - a) / (b - a), s = k * k * (3 - 2 * k); return lerp(u, v, lerp(k, s, 0.6)); } return pts[pts.length - 1][1]; };
export const at = line;

// ------------------------------------------------------------ skeleton
// The torch lies across the palm; AX is its direction in the hand at rest (fingers down, thumb forward).
export const TA = 0.7, AX = [0, -Math.sin(TA), -Math.cos(TA)];
export function defs(K, S) {
  const { M, H } = K, g = M.hand;
  const d = [['root', null, 0, 0, 0], ['hips', 'root', 0, M.hip, 0, 'YXZ'], ['spine', 'hips', 0, M.spine, 0], ['chest', 'spine', 0, M.chest, 0], ['neck', 'chest', 0, M.neck, 0], ['head', 'neck', 0, M.head, 0, 'YXZ'],
    ['hairA', 'head', 0, M.hc + H.ry * 0.7, 0.02], ['hairB', 'head', 0, M.hc + 0.01, H.rz * (K.kind === 'sage' ? 1.1 : 0.6)], ['specs', 'head', 0, M.hc + H.ey, S.front(H.ex, H.ey) - 0.03], ['coat', 'hips', 0, M.hip, 0], ['cloth', 'chest', 0, M.neck - 0.02, 0.05], ['collar', 'chest', 0, M.neck, 0]];
  for (const [s, k] of [['L', -1], ['R', 1]]) d.push(
    ['sh' + s, 'chest', k * M.shX, M.shY, 0, 'ZXY'], ['el' + s, 'sh' + s, k * M.elX, M.elY, 0, 'ZXY'], ['ha' + s, 'el' + s, k * M.haX, M.haY, 0, 'ZXY'],
    ['fi' + s, 'ha' + s, k * M.haX, M.haY - 0.092 * g, 0], ['fj' + s, 'fi' + s, k * (M.haX + 0.003), M.haY - 0.137 * g, 0], ['tm' + s, 'ha' + s, k * M.haX, M.haY - 0.034 * g, -0.03 * g],
    ['th' + s, 'hips', k * M.hipX, M.hip - 0.025, 0, 'ZXY'], ['kn' + s, 'th' + s, k * (M.hipX + 0.01), M.knee, 0], ['ft' + s, 'kn' + s, k * (M.hipX + 0.015), M.ank, 0],
    ['eye' + s, 'head', k * H.ex, M.hc + H.ey, S.eyeZ, 'YXZ'], ['iris' + s, 'eye' + s, k * H.ex, M.hc + H.ey, S.eyeZ - H.er * 1.03], ['lid' + s, 'head', k * H.ex, M.hc + H.ey, S.eyeZ], ['low' + s, 'head', k * H.ex, M.hc + H.ey, S.eyeZ],
    ['brow' + s, 'head', k * H.ex, M.hc + H.browY, S.front(H.ex, H.browY)]);
  d.push(['torch', 'haR', M.haX - 0.036 * g, M.haY - 0.078 * g, -0.004]);
  return d;
}
export const armX = (M, y, k) => k * (y > M.elY ? lerp(M.elX, M.shX, (y - M.elY) / (M.shY - M.elY)) : lerp(M.haX, M.elX, (y - M.haY) / (M.elY - M.haY)));
export const legX = (M, y, k) => k * lerp(M.hipX + 0.015, M.hipX, clamp((y - M.ank) / (M.hip - M.ank), 0, 1));
export const joint = (a, b, y0, w) => (x, y) => [a, b, smooth(y0 + w, y0 - w, y)];
export const torsoSkin = M => (x, y) => (y < M.spine + 0.05 ? ['hips', 'spine', smooth(M.hip + 0.02, M.spine + 0.05, y)] : ['spine', 'chest', smooth(M.spine + 0.06, M.chest + 0.05, y)]);
// long hems follow the thighs a little, so a coat opens with the stride instead of being kicked through
export const hemSkin = (M, y1, thigh = 0.55) => (x, y) => { if (y > M.hip) return torsoSkin(M)(x, y); const d = smooth(M.hip, y1, y), t = thigh * d * smooth(0.0, 0.09, Math.abs(x)); return [d > 0.25 ? 'coat' : 'hips', x < 0 ? 'thL' : 'thR', t]; };

// ------------------------------------------------------------ the carved head
export function sculpt(K) {
  const { H } = K, p = H.p ?? 2.25, { rx, ry, rz } = H, W = y => line(H.W, y / ry);
  const relief = (x, y) => {
    const a = Math.abs(x), my = H.mouthY; let r = 0;
    r += 0.016 * bump(a, y, H.ex * 0.85, H.browY - 0.005, 0.058, 0.018) * H.brow;
    r -= 0.05 * bump(a, y, H.ex, H.ey - 0.004, H.er, H.er * 0.86) * H.socket;
    r += 0.018 * bump(a, y, H.ex + 0.03, H.ey - 0.057, 0.034, 0.028) * H.cheek;
    r -= 0.013 * bump(a, y, H.ex + 0.035, my + 0.008, 0.03, 0.045) * H.cheek;
    r += 0.013 * bump(a, y, 0, my, 0.055, 0.032) * H.muzzle;
    r += 0.02 * bump(a, y, 0, -ry * 0.86, 0.042, 0.027) * H.chin;
    r -= 0.007 * bump(a, y, 0, (my - ry * 0.86) / 2, 0.05, 0.012);
    return r;
  };
  const prof = (x, y) => { const k = 1 - Math.pow(Math.abs(x) / (rx * W(y)), p) - Math.pow(Math.abs(y / ry), p); return rz * Math.pow(Math.max(0.0004, k), 1 / p); };
  const front = (x, y) => { const z = prof(x, y); return -z - relief(x, y) * smooth(0, 0.09, z); };
  const pw = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), 2 / e);
  const skull = (az, el, lift = 0) => { // az 0 = front
    const ce = Math.cos(el), y = ry * pw(Math.sin(el), p), x = rx * W(y) * pw(ce, p) * pw(Math.sin(az), p), z0 = -rz * pw(ce, p) * pw(Math.cos(az), p);
    const z = z0 < 0 ? z0 - relief(x, y) * smooth(0, 0.09, -z0) : z0 * (1 + 0.1 * smooth(-0.3, 0.5, y / 0.2)), l = Math.hypot(x, y, z) || 1, k = 1 + lift / l;
    return [x * k, K.M.hc + y * k, z * k];
  };
  // the jaw: everything under the mouth drops together
  const jaw = (x, y, z) => { const d = smooth(H.mouthY + 0.004, H.mouthY - 0.026, y) * smooth(0.075, -0.06, z); return [-x * 0.16 * d, -H.drop * d, 0.01 * d]; };
  return { front, skull, jaw, W, eyeZ: front(H.ex, H.ey) + H.er * 0.6 };
}
export const head = (...a) => fine(() => carveHead(...a)); // eyes sit in sockets, so the face may not get coarser than they are
function carveHead(b, K, S, q, { extraPaint = null, ears = true } = {}) {
  const { M, H } = K, C = M.hc, n = Math.round(36 * Math.max(q, 0.85)), m = Math.round(27 * Math.max(q, 0.85)), col = new THREE.Color(K.skin), red = new THREE.Color(K.blush), bare = new THREE.Color(K.under);
  const jaw = (x, y, z) => S.jaw(x, y - C, z), skin = { bone: 'head', color: K.skin, tile: 'skin', rough: 0.55 };
  // more points at the front, where the face is
  b.add(surface(n, m, (u, v) => { const s = u * TAU - PI; return S.skull(s - 0.34 * Math.sin(s), (0.5 - v) * PI); }, { flip: true, uvScale: [5, 4] }), { ...skin, morph: jaw, paint: (x, y0, z, c) => {
    const y = y0 - C, a = Math.abs(x), f = z < 0 ? 1 : 0; c.copy(col);
    c.multiplyScalar(1 - 0.62 * f * H.socket * bump(a, y, H.ex, H.ey - 0.008, H.er * 1.16, H.er * 0.94));
    c.lerp(red, f * 0.6 * bump(a, y, H.ex + 0.026, H.ey - 0.064, 0.036, 0.028) * (0.75 + 0.25 * Math.sin(x * 210 + y * 170)));
    c.multiplyScalar(1 - 0.22 * f * bump(a, y, H.ex + 0.036, H.mouthY + 0.01, 0.026, 0.04) * H.cheek);
    if (a > H.rx * 0.9 || y < -H.ry * 0.93) c.lerp(bare, 0.35);
    extraPaint?.(x, y, z, c, f);
  } });
  // nose: its own piece of wood, glued on
  const N = H.nose, y0 = H.ey + 0.018, nz = S.front(0, y0);
  b.add(loft([[0.018, 0.0045, 0.012, 0.012], [-0.03, 0.0125, -0.008, 0.017], [-0.065, 0.02, -0.02 * N.len, 0.024], [-0.082, 0.022, -0.025 * N.len, 0.024], [-0.096, 0.013, -0.013 * N.len, 0.017]].map(([y, r, z, rz], i) => ({ y: y0 + y * N.h + C, x: N.bend * Math.sin((i / 4) * PI) * 2, rx: r * lerp(1, N.w, i / 3 > 1 ? 1 : i / 3), z: nz + z, rz })), { seg: 11, sub: 2 }),
    { ...skin, paint: (x, y, z, c) => { c.copy(col); const t = (y0 + C - y) / (0.096 * N.h); c.lerp(red, 0.5 * smooth(0.4, 0.95, t)); if (z < nz - 0.034 * N.len) c.lerp(bare, 0.25); } });
  if (ears) for (const k of [-1, 1]) { const e = H.ear, w = H.rx * S.W(-0.02);
    b.add(blob(0.014, 0.046 * e, 0.032 * e, { w: 11, h: 9, deform: ([x, y, z]) => [x + (Math.hypot(y / (0.046 * e), z / (0.032 * e)) < 0.62 ? k * -0.008 : 0), y, z] }), { ...skin, p: [k * (w + 0.008 * e), C - 0.018, 0.018], r: [0.12, k * H.earOut, k * -0.16], paint: (x, y, z, c) => c.copy(col).lerp(red, 0.32) }); }
  // glass eyes, with an iris that can shrink to a pinprick, and leather lids
  for (const [s, k] of [['L', -1], ['R', 1]]) {
    const ex = k * H.ex, ey = C + H.ey, ez = S.eyeZ, r = H.er, E = { rough: 0.08 };
    b.add(blob(r, r, r, { w: 14, h: 10 }), { ...E, bone: 'eye' + s, color: '#d9d0bb', tile: 'glaze', emit: 0.03, p: [ex, ey, ez], paint: (x, y, z, c) => { const d = Math.hypot(x - ex, y - ey); if (d > r * 0.72) c.lerp(red, smooth(r * 0.72, r, d) * 0.5); c.multiplyScalar(1 - 0.42 * smooth(r * 0.05, r * 0.75, y - ey)); } }); // the lid's own shadow, so bright light does not bleach them
    const ir = r * (H.iris ?? 0.55), I = { ...E, bone: 'iris' + s };
    b.add(blob(ir, ir, 0.0085, { w: 8, h: 14 }), { ...I, color: K.eye, p: [ex, ey, ez - r * 0.865], paint: (x, y, z, c) => { const d = Math.hypot(x - ex, y - ey) / ir; c.multiplyScalar(d > 0.76 ? 0.16 : 0.62 + 0.55 * smooth(ir * 0.7, -ir * 0.7, y - ey)); } });
    b.add(blob(ir * 0.53, ir * 0.57, 0.0065, { w: 6, h: 12 }), { ...I, color: '#050407', p: [ex, ey, ez - r * 0.94] });
    b.add(blob(ir * 0.2, ir * 0.23, 0.003, { w: 5, h: 6 }), { ...I, color: '#ffffff', emit: 1, p: [ex - ir * 0.35, ey + ir * 0.35, ez - r * 0.99] });
    for (const [bone, a0, a1] of [['lid' + s, 0.02, 1.62], ['low' + s, -1.45, -0.62]]) b.add(surface(12, 4, (u, v) => { const az = (u - 0.5) * PI * 0.92, el = lerp(a0, a1, v), R = r * 1.12; return [ex + R * Math.cos(el) * Math.sin(az), ey + R * Math.sin(el), ez - R * Math.cos(el) * Math.cos(az)]; }, { closed: false, flip: true }),
      { ...skin, bone, paint: (x, y, z, c) => { c.copy(col).multiplyScalar(0.76); if (bone[1] === 'i' && y < ey + r * 0.13) c.set(K.line).multiplyScalar(0.8); } });
    // the brow is a strip of felt, moved by hand between pictures
    const Y = H.browY, w = 0.05 * (H.browLen ?? 1), px = t => H.ex + t * w - 0.002;
    b.add(tube([-1, -0.35, 0.35, 1].map(t => { const x = px(t), y = Y + 0.009 * H.browW * (1 - t * t) - 0.003 * t; return [k * x, C + y, S.front(x, y) - 0.006]; }), t => H.browR * (0.75 + 0.55 * Math.sin(PI * Math.min(1, t * 0.8 + 0.18))) * (t > 0.94 ? 0.5 : 1), { seg: 8, sides: 6, flat: 1.3, normal: [0, 1, 0] }), { bone: 'brow' + s, color: K.brow || K.hair, tile: 'fur', rough: 0.95 });
  }
  // the neck is a turned peg
  const y1 = M.neck - 0.05, r = H.neck ?? 0.036;
  b.add(loft([{ y: y1, rx: r * 1.45 }, { y: lerp(y1, M.head, 0.4), rx: r * 1.1 }, { y: lerp(y1, M.head, 0.7), rx: r }, { y: M.head + 0.02, rx: r * 1.1 }], { seg: 12, capA: false, capB: false }), { ...skin, bone: 'neck', color: shade(K.skin, 0.72) });
  b.add(torus(r * 1.12, r * 0.23, 14, 6), { bone: 'neck', color: shade(K.skin, 0.52), p: [0, lerp(y1, M.head, 0.66), 0], r: [PI / 2, 0, 0] });
}
// the patch the mouth is painted on; it stretches with the jaw
export function mouthPatch(K, S) {
  const { H } = K, w = H.patchW ?? 0.2, y0 = -H.ry * 0.97, y1 = H.ey - H.er * 0.8, g = surface(18, 22, (u, v) => { const x = (u - 0.5) * w, y = lerp(y0, y1, v); return [x, y, S.front(x, y) - 0.0042]; }, { closed: false });
  const uv = g.attributes.uv, P = g.attributes.position, s = new Float32Array(P.count * 3); for (let i = 0; i < uv.count; i++) { uv.setX(i, 1 - uv.getX(i)); s.set(S.jaw(P.getX(i), P.getY(i), P.getZ(i)), i * 3); }
  g.setAttribute('aSuck', new THREE.BufferAttribute(s, 3)); g.userData.box = { w, y0, y1 }; return g;
}

// ------------------------------------------------------------ hair
export const hairPaint = K => (x, y, z, c) => c.multiplyScalar(0.7 + 0.45 * smooth(K.M.hc, K.M.hc + 0.24, y) + 0.12 * Math.sin(x * 120 + z * 90 + y * 60));
/** a carved lock: path of [azimuth, elevation, lift] over the skull */
export function clump(b, K, S, path, r, o = {}) {
  b.add(tube(path.map(p => S.skull(p[0], p[1], p[2])), (o.taper || [0.7, 1.05, 0.9, 0.03]).map(k => k * r), { seg: o.seg ?? 6, sides: o.sides ?? 5, flat: o.flat ?? 1.7, normal: p => { const n = V(p.x, p.y - K.M.hc, p.z).normalize(), t = V(-n.z, 0, n.x); if (t.lengthSq() < 0.01) t.set(1, 0, 0); return t.normalize().toArray(); }, uvd: 4 }), { bone: o.bone || 'head', skin: o.skin, color: o.color || K.hair, tile: o.tile || 'hair', rough: 0.6, paint: o.paint || hairPaint(K) });
}
export function scalp(b, K, S, { front = 0.62, side = 0.1, back = -0.5, lift = 0.02, q = 1, dark = 0.55 } = {}) {
  const edge = a => { const c = Math.cos(a), j = 0.07 * Math.sin(a * 9 + 1) + 0.04 * Math.sin(a * 17); return j + (c > 0 ? lerp(side, front, Math.pow(c, 0.7)) : lerp(side, back, Math.pow(-c, 0.6))); };
  b.add(surface(Math.round(26 * q), 8, (u, v) => { const a = u * TAU - PI; return S.skull(a, lerp(PI / 2, edge(a), v), lift * (1 - 0.85 * smooth(0.7, 1, v)) + 0.003); }, { flip: true, uvScale: [10, 4] }), { bone: 'head', color: K.hair, tile: 'hair', rough: 0.7, paint: (x, y, z, c) => c.multiplyScalar(dark) });
}

// ------------------------------------------------------------ hands: broad palms, pegged knuckles, fingers that close
/** o: tint(i, t, c) paints finger i (0 = index) from knuckle t=0 to tip 1; nail = colour; glove = colour of a fingerless glove */
export function hand(b, k, K, q, o = {}) {
  const { M } = K, g = M.hand, s = k < 0 ? 'L' : 'R', X = k * M.haX, Y = M.haY, skin = { color: K.skin, tile: 'skin', rough: 0.6 }, dark = shade(K.skin, 0.6), red = new THREE.Color(K.blush);
  const at = (x, y, z) => [X + k * x * g, Y + y * g, z * g], base = (c, y) => c.multiplyScalar(0.92 + 0.1 * Math.sin(y * 140));
  b.add(loft([{ y: Y + 0.05 * g, x: X - k * 0.002, rx: 0.0185 * g }, { y: Y + 0.004, x: X, rx: 0.0175 * g }, { y: Y - 0.012 * g, x: X, rx: 0.02 * g }], { seg: 9 }), { ...skin, bone: 'el' + s, color: shade(K.skin, 0.74) });
  b.add(blob(0.0228 * g, 0.0215 * g, 0.0228 * g, { w: 9, h: 6 }), { ...skin, bone: 'ha' + s, color: dark, p: at(0, 0, 0) });
  // palm: thicker at the heel of the thumb
  b.add(blob(0.0245 * g, 0.05 * g, 0.046 * g, { e1: 2.8, e2: 2.8, w: 12, h: 9, deform: ([x, y, z]) => [x * (1 + 0.22 * smooth(0.02, -0.03, z / g) * smooth(-0.03, 0.03, y / g)), y, z * (1 + 0.07 * smooth(0.02, -0.04, y / g))] }), { ...skin, bone: 'ha' + s, color: o.glove || K.skin, tile: o.glove ? 'knit' : 'skin', p: at(0, -0.05, -0.001), paint: (x, y, z, c) => { base(c, y); if (!o.glove && (x - X) * k < -0.01 * g) c.lerp(red, 0.16); } });
  const LEN = [0.92, 1.06, 1, 0.8];
  for (let i = 0; i < 4; i++) {
    const z = -0.0355 + i * 0.0236, l = LEN[i], r = [0.0126, 0.0134, 0.0128, 0.0112][i], f = 1 + 0.12 * (i - 1.4) * 0.6, pn = (t0, t1) => (x, y, zz, c) => { base(c, y); const t = lerp(t0, t1, clamp((Y - 0.092 * g - y) / (0.09 * l * g) * 1 - t0, 0, 1)); if (t > 0.75) c.lerp(red, 0.22); o.tint?.(i, clamp((Y - 0.092 * g - y) / (0.092 * l * g), 0, 1), c, x, y, zz); };
    b.add(blob(r * 1.12 * g, r * 1.1 * g, r * 1.05 * g, { w: 6, h: 4 }), { ...skin, bone: 'ha' + s, color: o.glove || dark, tile: o.glove ? 'knit' : 'skin', p: at(0.002, -0.093, z) });
    b.add(tube([at(0.002, -0.094, z), at(0.006, -0.094 - 0.024 * l, z * f), at(0.003, -0.137, z * f)], [r * g, r * 1.04 * g, r * 0.9 * g], { seg: 2, sides: 6 }), { ...skin, bone: 'fi' + s, color: o.glove && !o.bareFrom ? o.glove : K.skin, tile: o.glove ? 'knit' : 'skin', paint: o.glove ? undefined : pn(0, 0.5) });
    b.add(blob(r * 0.96 * g, r * 0.95 * g, r * 0.95 * g, { w: 6, h: 4 }), { ...skin, bone: 'fi' + s, color: dark, p: at(0.003, -0.137, z * f) });
    const tip = -0.137 - 0.046 * l; b.add(tube([at(0.003, -0.138, z * f), at(0.001, lerp(-0.137, tip, 0.55), z * f), at(-0.005, tip, z * f)], [r * 0.95 * g, r * 0.98 * g, r * 0.5 * g], { seg: 3, sides: 6 }), { ...skin, bone: 'fj' + s, paint: pn(0.5, 1) });
    b.add(blob(0.0035 * g, 0.0115 * l * g, r * 0.66 * g, { w: 6, h: 3 }), { bone: 'fj' + s, color: o.nail || mix(K.skin, '#f0d8c0', 0.5), rough: 0.35, p: at(r * 0.72, tip + 0.017, z * f), r: [0, 0, k * 0.16] });
  }
  b.add(tube([at(-0.004, -0.024, -0.026), at(-0.012, -0.05, -0.052), at(-0.018, -0.078, -0.066), at(-0.021, -0.101, -0.068)], [0.0165 * g, 0.0168 * g, 0.0142 * g, 0.007 * g], { seg: 6, sides: 7 }), { ...skin, bone: 'tm' + s, paint: (x, y, z, c) => { base(c, y); o.tint?.(4, clamp((Y - 0.03 * g - y) / (0.07 * g), 0, 1), c, x, y, z); } });
  b.add(blob(0.0085 * g, 0.0115 * g, 0.0045 * g, { w: 6, h: 3 }), { bone: 'tm' + s, color: o.nail || mix(K.skin, '#f0d8c0', 0.5), rough: 0.35, p: at(-0.0185, -0.088, -0.0795), r: [-0.12, 0, 0] });
}
/** cloth down an arm. rings = [height, radius]; everything sags towards the hand */
export function sleeve(b, k, K, q, { rings, color, tile = 'knit', rough = 0.92, cuff = null, cuffTile = 'rib', heap = 1, paint = null, seg = 13, flat = 1.05, drop = 0 }) {
  const { M } = K, s = k < 0 ? 'L' : 'R', low = rings[rings.length - 1], X = y => armX(M, y, k) - k * Math.max(0, y - M.shY + 0.03) * 0.75;
  b.add(loft(rings.map(([y, r, z = 0]) => ({ y, x: X(y), z, rx: r, rz: r * flat })), { seg: Math.round(seg * q), sub: 2, capB: false, fold: (a, y) => 1 + 0.11 * heap * Math.sin(y * 160 + a * 2) * wrinkle(y, low[0] + 0.05, 0.055) + 0.08 * Math.sin(y * 115 + a) * wrinkle(y, M.elY, 0.045) }),
    { color, tile, rough, skin: (x, y) => (y > M.haY + 0.03 || !drop ? ['sh' + s, 'el' + s, smooth(M.elY + 0.05, M.elY - 0.05, y)] : ['el' + s, 'ha' + s, drop * smooth(M.haY + 0.03, M.haY - 0.04, y)]), paint: paint || ((x, y, z, c) => c.multiplyScalar(0.78 + 0.24 * smooth(low[0], M.shY, y))) });
  if (cuff) b.add(loft([{ y: low[0] + 0.022, x: X(low[0]), rx: low[1] * 1.0 }, { y: low[0] + 0.002, x: X(low[0]), rx: low[1] * 0.97 }, { y: low[0] - 0.018, x: X(low[0]), rx: low[1] * 0.84 }, { y: low[0] - 0.012, x: X(low[0]), rx: low[1] * 0.68 }], { seg: 13, capA: false, capB: false }), { color: cuff, tile: cuffTile, bone: (drop > 0.5 ? 'ha' : 'el') + s });
}
/** body cloth. rings = [height, rx, rz, z]; follows hips, spine and chest */
export function trunk(b, K, rings, { color, tile = 'knit', q = 1, fold = 0.03, folds = 6, paint = null, rough = 0.9, seg = 28, skin = null, e = 2.4, capA = true, uvd = 9 }) {
  const lo = rings[0][0], hi = rings[rings.length - 1][0];
  b.add(loft(rings.map(([y, rx, rz, z = 0]) => ({ y, rx, rz, z, e })), { seg: Math.round(seg * q), sub: 2, capA, capB: false, uvd, fold: (a, y) => 1 + fold * Math.sin(a * folds + y * 26) * smooth(lerp(lo, hi, 0.75), lerp(lo, hi, 0.15), y) }), { color, tile, rough, skin: skin || torsoSkin(K.M), paint: paint || ((x, y, z, c) => c.multiplyScalar(0.74 + 0.3 * smooth(lo, lerp(lo, hi, 0.8), y))) });
}
export const leg = (...a) => (a[4]?.stripe ? fine(() => makeLeg(...a)) : makeLeg(...a));
function makeLeg(b, k, K, q, { r = [0.075, 0.056, 0.048, 0.046], color = K.pants, tile = 'denim', cuff = 0.03, stripe = null, seg = 12 } = {}) {
  const { M } = K, s = k < 0 ? 'L' : 'R', X = y => legX(M, y, k), top = M.hip + 0.03, mid = (M.hip + M.knee) / 2, low = M.ank + 0.035, calf = lerp(M.knee, low, 0.45);
  b.add(loft([[top, r[0] * 0.9], [M.hip - 0.05, r[0]], [mid, lerp(r[0], r[1], 0.6)], [M.knee + 0.03, r[1]], [M.knee - 0.03, r[1] * 0.95], [calf, r[2]], [low + 0.03, r[3]], [low, r[3] * 1.08]].map(([y, w]) => ({ y, x: X(y), rx: w * 0.92, rz: w })), { seg: Math.round(seg * q), sub: stripe ? 3 : 2, fold: (a, y) => 1 + 0.09 * Math.sin(y * 130 + a * 1.5) * (wrinkle(y, low + 0.04, 0.045) + 0.8 * wrinkle(y, M.knee, 0.045)) * (stripe ? 0.3 : 1) }),
    { color, tile, skin: joint('th' + s, 'kn' + s, M.knee, 0.045), paint: (x, y, z, c) => { if (stripe) { if (Math.sin(y * TAU / 0.052) > 0) c.set(stripe); c.multiplyScalar(0.85); } else c.multiplyScalar(0.84 + 0.3 * wrinkle(y, mid, 0.1) * (z < 0 ? 1 : 0.2)); } });
  if (cuff) b.add(loft([{ y: low + cuff, x: X(low), rx: r[3] * 1.16 }, { y: low + cuff * 0.4, x: X(low), rx: r[3] * 1.24 }, { y: low - 0.006, x: X(low), rx: r[3] * 1.18 }], { seg: 13, capA: false, capB: false }), { color: shade(color, 1.45), tile, bone: 'kn' + s });
}
/** shoes for growing into. o.shaft = how far the upper climbs the ankle, o.sole = thickness, o.toe = cap colour */
export function shoe(b, k, K, q, { color = K.shoe, sole = '#d8cfbd', soleH = 0.02, toe = null, lace = '#e9e2d2', laces = 4, bow = true, shaft = 0, wide = 1, len = 1, tile = 'weave', rough = 0.8 } = {}) {
  const { M } = K, g = M.foot, s = k < 0 ? 'L' : 'R', x0 = legX(M, M.ank, k) + k * 0.004, bone = 'ft' + s, w = 0.064 * g * wide, L = 0.145 * g * len, up = soleH * 2, h = 0.056 * g;
  b.add(blob(w, h, L, { e1: 2.35, e2: 2.4, w: Math.round(15 * q), h: Math.round(9 * q), deform: ([a, y, z]) => { const f = smooth(0.02, -0.14, z / g); if (y < 0) { const n = Math.min(0.999, -y / h), w_ = Math.min(2.2, Math.pow(1 - Math.pow(n, 5), 0.2) / Math.pow(1 - Math.pow(n, 2.35), 1 / 2.35)); a *= w_; z *= w_; } return [a * (1 + 0.2 * f - 0.14 * smooth(0, 0.14, z / g)), y * (z < 0 ? lerp(1.08, 0.88, smooth(-0.02, -0.08, z / g)) : 1.08) + f * 0.01, z]; } }), { bone, color, tile, rough, p: [x0, up + h * 0.84, -0.05 * g], paint: (a, y, z, c) => { if (toe && z < -0.05 * g - L * 0.62) c.set(toe).multiplyScalar(0.9 + 0.1 * Math.sin(a * 200)); } });
  const sg = loft([[0, 1.05], [soleH * 0.5, 1.12], [soleH * 1.7, 1.12], [soleH * 2.1, 1.02]].map(([y, k_]) => ({ y, rx: w * k_, rz: L * 1.07 * (0.3 + k_ * 0.64), e: 2.6 })), { seg: Math.round(18 * q) }), sp = sg.attributes.position;
  for (let i = 0; i < sp.count; i++) { const z = sp.getZ(i); sp.setX(i, sp.getX(i) * lerp(0.92, 1.1, smooth(0.05, -0.08, z))); sp.setY(i, sp.getY(i) + 0.014 * smooth(-0.07, -0.16, z / g)); } sg.computeVertexNormals();
  b.add(sg, { bone, color: sole, tile: 'rubber', p: [x0, 0, -0.053 * g], paint: (a, y, z, c) => c.multiplyScalar(0.78 + 0.22 * smooth(0, soleH * 1.6, y)) });
  const ty = up + h * 1.72; if (shaft) b.add(loft([{ y: up + h, x: x0, z: -0.004, rx: w * 0.8, rz: w * 0.95 }, { y: ty + shaft * 0.4, x: x0, rx: 0.052, rz: 0.057 }, { y: ty + shaft, x: x0, z: 0.004, rx: 0.055, rz: 0.06 }], { seg: 14, sub: 2, capA: false, capB: false }), { bone, color, tile, rough });
  b.add(torus(0.045 * (shaft ? 1.18 : g), 0.013, 14, 6), { bone, color: shade(color, 0.7), tile: 'rib', p: [x0, ty + shaft, 0.003], r: [PI / 2, 0, 0] });
  for (let i = 0; i < laces; i++) { const t = i / Math.max(1, laces - 1), z = lerp(shaft ? -0.052 : -0.056, -0.128, t) * g, y = lerp(ty + shaft * 0.55, up + h * 1.45, shaft ? Math.sqrt(t) : t), d = i % 2 ? 1 : -1; b.add(tube([[x0 - 0.034 * g, y - 0.006, z - d * 0.006 + (shaft && t < 0.4 ? 0.02 : 0)], [x0, y + 0.013, z - 0.006], [x0 + 0.034 * g, y - 0.006, z + d * 0.006 + (shaft && t < 0.4 ? 0.02 : 0)]], 0.0055, { seg: 2, sides: 4 }), { bone, color: lace }); }
  if (bow) for (const d of [-1, 1]) b.add(tube([[x0, ty + shaft * 0.6, -0.055 * g], [x0 + d * 0.04, ty + shaft * 0.5 + 0.012, -0.066 * g], [x0 + d * 0.06, ty - 0.02, -0.08 * g], [x0 + d * (0.074 + 0.012 * k), up + h * 0.7, -0.075 * g]], 0.0052, { seg: 5, sides: 4 }), { bone, color: lace });
  return { x: x0, y: up + h, bone };
}
/** big running stitches along a path */
export function stitches(b, pts, n, o) { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))); for (let i = 0; i < n; i++) b.add(tube([c.getPointAt((i + 0.2) / n), c.getPointAt((i + 0.75) / n)], [0.0036, 0.0036], { seg: 1, sides: 3 }), { rough: 0.9, ...o }); }
export const knob = (b, color, p, r = 0.012, o = {}) => b.add(blob(r, r, r * 0.45, { w: 9, h: 5 }), { color, rough: 0.35, p, ...o });
/** height on a loft's front, so that badges and stitches lie on the cloth: rings as in trunk() */
export const cloth = (rings, e = 2.4) => (x, y, out = 0.004) => { let i = 0; while (i < rings.length - 2 && rings[i + 1][0] < y) i++; const a = rings[i], c = rings[i + 1], t = clamp((y - a[0]) / (c[0] - a[0]), 0, 1), rx = lerp(a[1], c[1], t), rz = lerp(a[2], c[2], t), z = lerp(a[3] || 0, c[3] || 0, t); return [x, y, z - rz * Math.pow(Math.max(0.02, 1 - Math.pow(Math.abs(x) / rx, e)), 1 / e) - out]; };

/** a proper flashlight, wrapped in tape of its owner's colour. It lies across the palm, so fingers can close on it. */
export function flashlight(b, K) {
  const { M } = K, C = V(M.haX - 0.036 * M.hand, M.haY - 0.078 * M.hand, -0.004), d = V(...AX), qn = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), d), e = new THREE.Euler().setFromQuaternion(qn), o = { bone: 'torch', p: C.toArray(), r: [e.x, e.y, e.z] };
  b.add(loft([[0.095, 0.017], [0.088, 0.0215], [0.02, 0.0205], [-0.055, 0.021], [-0.07, 0.024], [-0.088, 0.036], [-0.13, 0.04], [-0.138, 0.0375]].map(([y, r]) => ({ y: y, rx: r })), { seg: 14, capB: false }), { ...o, color: '#4a4640', tile: 'brushed', metal: 0.7, rough: 0.4, paint: (x, y, z, c) => c.multiplyScalar(0.85) });
  for (const y of [-0.1, -0.112, -0.124]) b.add(torus(0.0395, 0.0035, 16, 4).rotateX(PI / 2).translate(0, y, 0), { ...o, color: '#2c2a27', metal: 0.5 });
  b.add(loft([{ y: 0.072, rx: 0.0232 }, { y: 0.03, rx: 0.0236 }, { y: 0.024, rx: 0.0228 }], { seg: 12, capA: false, capB: false }), { ...o, color: K.top, tile: 'weave' });
  b.add(blob(0.0345, 0.006, 0.0345, { w: 14, h: 4 }).translate(0, -0.134, 0), { ...o, color: '#fff0c0', emit: 2.4 });
  b.add(blob(0.007, 0.012, 0.006, { w: 7, h: 6 }).translate(0, -0.045, -0.023), { ...o, color: '#a8332a', rough: 0.4 });
}
