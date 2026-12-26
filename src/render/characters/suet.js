// MR. SUET, the cook. "No child goes hungry in my house." One supper came back untouched, and he has cooked it again every night for a hundred years.
// A puppet made of a great flour sack on legs much too thin for it, with a stockpot riveted over his head. He hunts by sound and smell.
// His stomach is a stove. Behind the little iron door a table is laid for one, and nobody has touched the plate.
// He moves on every frame; what hangs from him swings a little behind.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, surface, loft, blob, tube, Rig, Builder, Poser, skinned, skinnedShare, cached,
  bodyMaterial, hookMaterial, makeCanvas, kept, halo } from './core.js';
import { Character, ease, wob, twitch } from './base.js';
import { suetPics, suetMaterial, chart, stuff, flat } from './suet_cloth.js';
import { createCleaver } from './enemies.js'; // the one he throws is the one he holds

const PI = Math.PI, TAU = PI * 2;
const col = (h) => new THREE.Color(h);
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j), h = smooth(0, 1, z - k);
  const n = (a, b, c) => hash(i + a, j + b, k + c);
  return lerp(lerp(lerp(n(0, 0, 0), n(1, 0, 0), f), lerp(n(0, 1, 0), n(1, 1, 0), f), g), lerp(lerp(n(0, 0, 1), n(1, 0, 1), f), lerp(n(0, 1, 1), n(1, 1, 1), f), g), h);
}
const gs = (x, w) => Math.exp(-(x / w) * (x / w));

// ------------------------------------------------------------ the sack. a = angle (0 is his front, -Z), t = ring from the seat (0) to the tied neck (10)
const SACK = [ // height, set back, half width, front, back, how much lower the front hangs
  [0.90, -0.12, 0.02, 0.02, 0.02, 0], [0.87, -0.15, 0.31, 0.32, 0.22, 0.04], [0.91, -0.16, 0.52, 0.54, 0.32, 0.12], [1.01, -0.16, 0.65, 0.66, 0.40, 0.17], [1.15, -0.13, 0.70, 0.69, 0.47, 0.14], [1.32, -0.07, 0.675, 0.60, 0.53, 0.07],
  [1.50, -0.01, 0.63, 0.45, 0.57, 0.02], [1.68, 0.02, 0.60, 0.37, 0.57, 0.03], [1.83, -0.01, 0.53, 0.31, 0.51, 0.07], [1.93, -0.10, 0.37, 0.24, 0.38, 0.09], [1.985, -0.20, 0.215, 0.18, 0.20, 0.06], [2.035, -0.24, 0.25, 0.22, 0.22, 0.04], [2.12, -0.27, 0.28, 0.25, 0.25, 0.02]];
const LUMPS = [[-0.75, 3.2, 0.10, 0.5, 1.1], [0.95, 4.6, 0.07, 0.45, 1.0], [2.4, 6.6, 0.09, 0.6, 1.2], [-2.3, 4.4, 0.08, 0.5, 1.0], [-1.7, 6.2, -0.05, 0.35, 0.8], [1.8, 3.0, -0.05, 0.4, 0.7], [3.0, 4.9, -0.05, 0.5, 0.7]];
const _rg = new Float64Array(6);
function ring(t) {
  t = clamp(t, 0, SACK.length - 1); const i = Math.min(SACK.length - 2, t | 0), f = t - i, a = SACK[Math.max(0, i - 1)], b = SACK[i], c = SACK[i + 1], d = SACK[Math.min(SACK.length - 1, i + 2)];
  for (let k = 0; k < 6; k++) _rg[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f); return _rg;
}
const BELT = 3.15;
function sackPt(a, t, out = 0) {
  const g = ring(t), yc = g[0], zc = g[1], rx = g[2], rf = g[3], rb = g[4], drop = g[5], s = Math.sin(a), c = Math.cos(a), side = Math.abs(s);
  let f = 1 + 0.065 * Math.sin(a * 12 + Math.sin(a * 3)) * smooth(8.0, 9.8, t) + 0.016 * Math.sin(t * 8.5 + a * 1.5) * side * smooth(7.5, 5, t) + 0.026 * Math.sin(a * 5 + t * 2.7) * smooth(1.5, 3, t) * smooth(9, 7.5, t) + 0.010 * Math.sin(a * 11 - t * 1.8);
  for (const [la, lt, h, wa, wt] of LUMPS) { const d = Math.atan2(Math.sin(a - la), Math.cos(a - la)); f += h * gs(d, wa) * gs(t - lt, wt); }
  f -= 0.045 * gs(t - BELT, 0.22);
  return [s * (rx * f + out) + 0.025 * Math.sin(t * 0.8), yc - drop * c - 0.028 * s * smooth(5, 8, t) * smooth(10, 8.5, t), zc - c * ((c > 0 ? rf : rb) * f + out)];
}
const _x = V(), _y = V(), _z = V(), _p = V();
function frameAt(fn, a, t, out = 0, roll = 0) { // a flat thing modelled in x, y facing -Z, laid on a curved one
  const p = fn(a, t, out), u = fn(a, t + 0.05, out), r = fn(a + 0.02, t, out); _y.set(u[0] - p[0], u[1] - p[1], u[2] - p[2]).normalize(); _x.set(r[0] - p[0], r[1] - p[1], r[2] - p[2]).normalize(); _z.crossVectors(_x, _y).normalize(); _x.crossVectors(_y, _z);
  return new THREE.Matrix4().makeBasis(_x, _y, _z).setPosition(p[0], p[1], p[2]).multiply(new THREE.Matrix4().makeRotationZ(roll));
}
const OVEN_M = frameAt(sackPt, 0.02, 4.72, 0.012, 0.045), OVEN = V().setFromMatrixPosition(OVEN_M), ovenAt = (x, y, z) => V(x, y, z).applyMatrix4(OVEN_M);

// ------------------------------------------------------------ rig. He faces -Z; R (+X) is his right hand, the one with the cleaver
const SH = [0.565, 1.80], EL = [0.79, 1.34], WR = [0.865, 0.83]; // shoulder, elbow, wrist
const HP = [0.23, 0.98], KN = [0.30, 0.53], FT = [0.27, 0.105];  // hip, knee, ankle
const HX = 0.875, HC = [0, 2.305, -0.315];                       // hand x; centre of the head inside the pot
const len2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const PZ = -0.305, PY = 2.085, PH = 0.63;                        // the pot: axis, rim, height
const LAD = [-1.22, BELT], TAIL = [1.02, BELT];
const DROPS = [[0.62, 0.055], [-0.95, 0.075], [2.2, 0.05], [-2.6, 0.06], [0.05, 0.035]];
function suetRig() {
  const hinge = ovenAt(-0.172, 0, -0.035), lad = sackPt(...LAD, 0.06), tail = sackPt(...TAIL, 0.075);
  const d = [['root', null, 0, 0, 0], ['hips', 'root', 0, 1.0, 0.02, 'YXZ'], ['spine', 'hips', 0, 1.25, 0.02, 'YXZ'], ['chest', 'spine', 0, 1.56, 0.02, 'YXZ'], ['neck', 'chest', 0, 1.94, -0.15, 'YXZ'], ['head', 'neck', 0, 2.07, -0.25, 'YXZ'],
    ['jaw', 'head', 0, HC[1] - 0.05, HC[2] + 0.06], ['pot', 'head', 0, PY, PZ, 'YXZ'], ['eye', 'pot', -0.115, PY + 0.325, PZ - 0.33, 'YXZ'], ['hdl', 'pot', -0.365, PY + 0.40, PZ - 0.10], ['stars', 'pot', 0, PY + PH + 0.1, PZ],
    ['belly', 'spine', 0, 1.42, -0.12, 'YXZ'], ['door', 'belly', hinge.x, hinge.y, hinge.z], ['ap1', 'belly', 0, 0.90, -0.76], ['ap2', 'ap1', 0, 0.70, -0.76],
    ['lad', 'belly', ...lad], ['sp1', 'belly', -0.2, 0.86, -0.80], ['sp2', 'belly', 0.14, 0.86, -0.80], ['tl1', 'belly', ...tail], ['tl2', 'tl1', tail[0], tail[1] - 0.2, tail[2]], ['drip', 'root', 0, 1.9, -0.6]];
  for (const [S, k] of [['L', -1], ['R', 1]]) d.push(['ld' + S, 'head', k * 0.066, HC[1] + 0.022, HC[2] - 0.128],
    ['sh' + S, 'chest', k * SH[0], SH[1], 0], ['el' + S, 'sh' + S, k * EL[0], EL[1], 0], ['ha' + S, 'el' + S, k * WR[0], WR[1], 0], ['fi' + S, 'ha' + S, k * HX, 0.625, 0], ['fm' + S, 'fi' + S, k * HX, 0.515, 0], ['tb' + S, 'ha' + S, k * (HX - 0.03), 0.76, -0.085],
    ['th' + S, 'hips', k * HP[0], HP[1], 0], ['kn' + S, 'th' + S, k * KN[0], KN[1], 0], ['ft' + S, 'kn' + S, k * FT[0], FT[1], 0]);
  return d;
}
const SUET_RIG = suetRig();
const sackSkin = (x, y, z) => y > 1.93 ? ['chest', 'neck', smooth(1.93, 2.05, y)] : y > 1.52 ? ['spine', 'chest', smooth(1.52, 1.8, y)]
  : z < -0.15 ? ['spine', 'belly', 0.95 * smooth(-0.15, -0.5, z) * smooth(1.52, 1.25, y)] : ['hips', 'spine', Math.max(smooth(1.0, 1.3, y), smooth(0.08, -0.15, z))];

// ------------------------------------------------------------ building kit
function pipe(pts, radius, { ts = null, seg = 4, sides = 5, flat = 1, normal = null } = {}) { // a tube without hidden end caps
  const q0 = pts.map(p => p.isVector3 ? p : V(...p)), curve = q0.length === 2 ? new THREE.LineCurve3(q0[0], q0[1]) : new THREE.CatmullRomCurve3(q0), rf = typeof radius === 'function' ? radius : Array.isArray(radius) ? t => { const k = t * (radius.length - 1), i = Math.min(radius.length - 2, k | 0); return lerp(radius[i], radius[i + 1], k - i); } : () => radius;
  curve.arcLengthDivisions = q0.length === 2 ? 1 : q0.length * 5; const T = ts || Array.from({ length: seg + 1 }, (_, i) => i / seg), F = []; let prev = null;
  for (const t of T) { const tg = curve.getTangentAt(t), n = normal ? V(...normal) : prev ? prev.clone() : Math.abs(tg.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0); n.addScaledVector(tg, -n.dot(tg)).normalize(); prev = n; F.push([curve.getPointAt(t), n, V().crossVectors(tg, n), rf(t)]); }
  const g = surface(sides, T.length - 1, (u, v) => { const [p, n, q, w] = F[Math.round(v * (T.length - 1))], c = Math.cos(u * TAU) * w * flat, d = Math.sin(u * TAU) * w; return [p.x + n.x * c + q.x * d, p.y + n.y * c + q.y * d, p.z + n.z * c + q.z * d]; }, { flip: true });
  const uv = g.attributes.uv, len = curve.getLength(); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * len * 9); return g;
}
function sheet(b, nu, nv, fn, keep, o, flip = true) { // keep(u, v) decides for every triangle, so pieces can be torn or burnt out
  const uvs = o.uvs || [14, 8], g = surface(nu, nv, fn, { closed: false, flip, uvScale: uvs });
  if (keep) { const I = g.index.array, U = g.attributes.uv, out = []; for (let i = 0; i < I.length; i += 3) { const u = (U.getX(I[i]) + U.getX(I[i + 1]) + U.getX(I[i + 2])) / 3 / uvs[0], v = (U.getY(I[i]) + U.getY(I[i + 1]) + U.getY(I[i + 2])) / 3 / uvs[1]; if (keep(u, v)) out.push(I[i], I[i + 1], I[i + 2]); } g.setIndex(out); }
  return b.add(g, { tile: 'weave', rough: 0.95, ...o });
}
const SACKING = '#8f8369', OXB = '#6b2a27', OXD = '#4b1f1e', LEATHER = '#5a3329', IRON = '#2c2b30', COPPER = '#a4582f', BONE = '#a99c84', WOOD = '#7d6549', SOOT = '#110e10', THREAD = '#3a1a18', PEWTER = '#8d8c88', GRAVY = '#2b1710';
const _soot = col(SOOT), _ox = col(OXB), _bone = col(BONE), _verd = col('#4a6b5c'), _rust = col('#6a3a24'), _hot = col('#ff7a22');
const FIRE = (k) => 3 + k; // emit above 3 is fire: it follows the stove, see flames() below
const potPt = (a, h, out = 0) => { // the stockpot, upside down: h from the rim up. It has been hit with things and has hit things
  const q = clamp(h / PH, 0, 1), dent = (a0, h0, d, wa, wh) => d * gs(Math.atan2(Math.sin(a - a0), Math.cos(a - a0)), wa) * gs(h - h0, wh);
  const r = lerp(0.372, 0.35, q) * (h > 0.55 ? Math.sqrt(Math.max(0, 1 - ((h - 0.55) / 0.085) ** 2)) * 0.12 + 0.88 : 1) - dent(0.95, 0.47, 0.075, 0.42, 0.10) - dent(2.5, 0.25, 0.06, 0.4, 0.09) - dent(-1.9, 0.42, 0.045, 0.35, 0.12) + dent(-0.32, 0.325, 0.012, 0.3, 0.09) + 0.004 * Math.sin(a * 9) + out;
  return [Math.sin(a) * r * 1.02 + 0.05 * q * q, PY + h + 0.022 * Math.sin(a + 0.6) * q + 0.008 * Math.sin(a * 3) * (1 - q), PZ - Math.cos(a) * r];
};
function lean(g) { // poles and caps leave triangles with no area; nobody pays for those
  const P = g.attributes.position.array, I = g.index.array, out = [], same = (a, b) => Math.abs(P[a * 3] - P[b * 3]) + Math.abs(P[a * 3 + 1] - P[b * 3 + 1]) + Math.abs(P[a * 3 + 2] - P[b * 3 + 2]) < 6e-4;
  for (let i = 0; i < I.length; i += 3) if (!same(I[i], I[i + 1]) && !same(I[i + 1], I[i + 2]) && !same(I[i], I[i + 2])) out.push(I[i], I[i + 1], I[i + 2]); g.setIndex(new THREE.BufferAttribute(new Uint32Array(out), 1)); return g;
}
function limbXY(k, A, B, y) { return k * lerp(B[0], A[0], (y - B[1]) / (A[1] - B[1])); }

function suetGeo(D, pics) { // pics: his cloth, leather, copper and wood come from the painted sheet (suet_cloth.js), in a builder of their own
  const b = new Builder(SUET_RIG), q = pics ? new Builder(SUET_RIG) : null, R = seeded(611), N = (n, m = 3) => Math.max(m, Math.round(n * D)), fine = D > 0.6;
  const grime = (k = 0.35) => (x, y, z, c) => c.multiplyScalar(1 - k + 2 * k * noise(x * 34, y * 22, z * 34) * 0.9);
  const on = (M) => (g, o) => b.add(g.applyMatrix4(M), o);
  const say = (g, o) => q.add(g, { rough: 0.9, ...o, color: o.color && o.tint ? o.color : '#ffffff', tile: 'plain' }), once = k => !(globalThis.BAKE && k < 0); // while the pictures are laid on, only one arm and one leg stand model
  const wood = (g, o) => q ? say(stuff(g, 'wood', 0.5, 0.5, R() * 0.5), { rough: 0.6, ...o, paint: null, tint: 1, color: o.tone || '#ffffff' }) : b.add(g, o), hide = (g, o, n = 2) => q ? say(stuff(g, 'leather', 0.5, n), { ...o, paint: null, rough: 0.6 }) : b.add(g, o), copper = (g, o, m = 1) => q ? say(stuff(g, 'copper', m, 1), { ...o, paint: null, metal: 0.7, rough: 0.4 }) : b.add(g, o);
  const rivet = (M, x, y, r, o) => b.add(blob(r, r, r * 0.7, { w: 5, h: 2 }).translate(x, y, 0).applyMatrix4(M), { color: '#b98a55', metal: 0.6, rough: 0.4, ...o });

  // ---- the sack
  const sackPaint = (x, y, z, c) => {
    c.multiplyScalar(0.62 + 0.62 * noise(x * 7, y * 3.5, z * 7)); c.lerp(_ox, 0.6 * smooth(1.12, 0.80, y + 0.12 * noise(x * 9, 1, z * 9)) + 0.32 * smooth(0.55, 0.8, noise(x * 4 + 3, y * 2.5, z * 4))); c.lerp(_soot, 0.42 * smooth(0.52, 0.8, noise(x * 11, y * 2.2, z * 11 + 5)));
    const d = Math.hypot(x - OVEN.x, (y - OVEN.y - 0.05) * 0.9); if (z < -0.3) c.lerp(_soot, 0.95 * smooth(0.50, 0.30, d));
    if (z > 0.1) c.lerp(_soot, 0.9 * smooth(0.36, 0.08, Math.hypot(x + 0.31, (y - 1.72) * 0.7))); if (y > 1.98) c.multiplyScalar(0.62);
  };
  const mouth = (u, v) => { const p = sackPt((u - 0.5) * TAU, v * 12); if (p[2] > -0.4) return [p, 9]; const q = V(...p).applyMatrix4(OVEN_I), d = Math.hypot(q.x, q.y - 0.018) / 0.214; if (d < 1 && d > 0.05) { q.x /= d; q.y = 0.018 + (q.y - 0.018) / d; q.applyMatrix4(OVEN_M); return [[q.x, q.y, q.z], d]; } return [p, d]; }; // the cut edge is gathered in under the iron
  const sack = B => sheet(B, N(q ? 40 : 33), N(q ? 28 : 24), (u, v) => mouth(u, v)[0], (u, v) => mouth(u, v)[1] > 0.84 && !(Math.abs(u - 0.5) * TAU < 0.42 && v > 5.9 / 12 && v < 7.0 / 12), { color: q ? '#ffffff' : SACKING, skin: sackSkin, paint: q ? (x, y, z, c) => { const d = Math.hypot(x - OVEN.x, (y - OVEN.y - 0.05) * 0.9); if (z < -0.3) c.lerp(_soot, 0.9 * smooth(0.36, 0.2, d)); if (y > 1.98) c.multiplyScalar(0.62); } : sackPaint, uvs: [30, 20], ...(q ? { tile: 'plain' } : {}) }, false);
  if (q) chart(sack(q), 'sack'); else sack(b);
  // rope that ties it shut under the pot
  for (const [t, r] of [[9.9, 0.017], [10.2, 0.015]]) b.add(pipe(Array.from({ length: 15 }, (_, i) => sackPt(i / 14 * TAU, t + 0.12 * Math.sin(i), 0.008)), r, { seg: N(14), sides: 3 }), { color: WOOD, tile: 'rib', skin: sackSkin, paint: grime(0.4) });
  for (const [dx, l] of [[-0.05, 0.16], [0.03, 0.24]]) { const p = sackPt(0.7, 9.9, 0.02); b.add(pipe([p, [p[0] + dx * 0.5, p[1] - l * 0.4, p[2] - 0.05], [p[0] + dx, p[1] - l, p[2] - 0.045]], [0.013, 0.011, 0.017], { seg: 3, sides: 4 }), { color: WOOD, skin: sackSkin }); }
  const sacking = (g, o, n, k) => { if (!q) b.add(g, o); else if (once(k)) say(chart(g, n, k < 0), { ...o, paint: null }); };
  // two corners of the sack, tied off like ears. One has given up
  for (const k of [-1, 1]) { const up = k > 0 ? 1 : 0.35; sacking(pipe([[k * 0.33, 1.86, 0.06], [k * 0.45, 1.94, 0.07], [k * 0.52, 1.99 - (1 - up) * 0.02, 0.07], [k * 0.60, 2.02 + 0.07 * (up - 0.35), 0.075], [k * (0.66 + 0.04 * (1 - up)), 1.9 + 0.24 * up, 0.06]], [0.10, 0.075, 0.036, 0.078, 0.012], { seg: N(8, 6), sides: N(7, 5), flat: 0.7 }), { color: SACKING, tile: 'weave', bone: 'chest', paint: sackPaint }, 'ear', k);
    b.add(pipe(Array.from({ length: 7 }, (_, i) => { const a = i / 6 * TAU; return [k * (0.515 + 0.012 * Math.sin(a)), 1.985 + 0.045 * Math.cos(a) * (0.8 + 0.2 * up), 0.07 + 0.04 * Math.sin(a)]; }), 0.010, { seg: 7, sides: 3 }), { color: THREAD, bone: 'chest' }); }

  // ---- patches and bad sewing
  const thread = (pts, n, w, o = {}) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...sackPt(p[0], p[1], 0.012)))); c.arcLengthDivisions = 40; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = c.getPointAt(t), g = c.getTangentAt(t), q = pts[Math.min(pts.length - 1, Math.round(t * (pts.length - 1)))], o1 = sackPt(q[0], q[1], 0.1), o0 = sackPt(q[0], q[1], 0), nn = V(o1[0] - o0[0], o1[1] - o0[1], o1[2] - o0[2]).normalize(), s = V().crossVectors(g, nn).multiplyScalar(w * (0.7 + 0.6 * R())).addScaledVector(g, (R() - 0.5) * w * 0.9);
    b.add(pipe([p.clone().sub(s), p.clone().add(s).addScaledVector(nn, 0.004)], 0.0068, { seg: 1, sides: 3 }), { color: THREAD, skin: sackSkin, ...o }); } };
  const patch = (a0, t0, wa, wt, color, tile, seed, st = 1) => {
    const e = (u, v) => 1 + 0.14 * (hash(Math.round(u * 6), Math.round(v * 5), seed) - 0.5), P = (u, v, o) => sackPt(a0 + (u - 0.5) * wa * e(v, 1) + (v - 0.5) * 0.12 * wa, t0 + (v - 0.5) * wt * e(u, 2), o);
    sheet(b, N(6), N(5), (u, v) => P(u, v, 0.014), null, { color, tile, skin: sackSkin, uvs: [5, 5], paint: (x, y, z, c) => { c.multiplyScalar(0.7 + 0.6 * noise(x * 14, y * 14, z * 14)); if (z < -0.3) c.lerp(_soot, 0.9 * smooth(0.36, 0.2, Math.hypot(x - OVEN.x, y - OVEN.y))); } }, false);
    if (st) for (let i = 0; i < N(13); i++) { const q = i / N(13) * 4, s = q | 0, f = q - s, [u, v] = s === 0 ? [f, 0] : s === 1 ? [1, f] : s === 2 ? [1 - f, 1] : [0, 1 - f], cu = 0.5 + (u - 0.5) * 0.86, cv = 0.5 + (v - 0.5) * 0.84, ou = 0.5 + (u - 0.5) * 1.16, ov = 0.5 + (v - 0.5) * 1.18; b.add(pipe([P(cu, cv, 0.018), P(ou, ov, 0.014)], 0.0062, { seg: 1, sides: 3 }), { color: THREAD, skin: sackSkin }); }
  };
  if (!q) { // the painted cloth has its patches, its stitches and its tally in the picture
  patch(1.12, 5.2, 0.55, 1.9, OXB, 'weave', 3); patch(-1.12, 4.9, 0.5, 1.6, '#77705f', 'stripe', 5); patch(-0.82, 7.5, 0.5, 1.3, '#85643f', 'denim', 7); patch(2.35, 3.9, 0.75, 1.7, '#5d5b58', 'weave', 9); patch(-2.5, 6.2, 0.6, 1.5, OXD, 'weave', 11, fine);
  thread([[1.55, 8.4], [1.5, 7], [1.62, 5.4], [1.5, 3.7]], N(15), 0.030); thread([[-1.6, 8.2], [-1.5, 6.6], [-1.66, 5], [-1.55, 3.6]], N(14), 0.030); thread([[0.5, 8.6], [0.72, 7.7], [0.62, 6.9]], N(7), 0.026);
  // on his back: every supper he has served, five at a time, in ox-blood thread
  for (let j = 0; j < (fine ? 3 : 2); j++) for (let i = 0; i < 4 - (j === 2 ? 1 : 0); i++) { const a = PI + (i - 1.5) * 0.30 + 0.1 * (j % 2) + 0.12, t = 7.35 - j * 0.86, w = 0.030 + 0; for (let q = 0; q < 5; q++) { const A = q < 4 ? [a + (q - 1.5) * w * 1.35, t - 0.27 + 0.05 * R()] : [a - 0.085, t - 0.17], B = q < 4 ? [a + (q - 1.5) * w * 1.35 + 0.012 * (R() - 0.5), t + 0.24 + 0.05 * R()] : [a + 0.085, t + 0.16]; b.add(pipe([sackPt(...A, 0.012), sackPt(...B, 0.012)], 0.0075, { seg: 1, sides: 3 }), { color: OXB, skin: sackSkin }); } }
  }

  // ---- the stovepipe: somewhere in the dark of him there is a fire, and it needs a chimney
  { const pc = { bone: 'chest', color: IRON, tile: 'brushed', metal: 0.4, rough: 0.55, paint: (x, y, z, c) => { c.multiplyScalar(0.8 + 0.7 * noise(x * 20, y * 14, z * 20)); c.lerp(_rust, 0.55 * smooth(0.5, 0.75, noise(x * 11, y * 9, z * 11))); } }, fe = (g, o, m = 1) => q ? say(stuff(g, 'iron', m, 1), { ...o, paint: null, metal: 0.3, tint: 1, color: '#ffffff' }) : b.add(g, o), P = [[-0.30, 1.58, 0.36], [-0.35, 1.73, 0.51], [-0.46, 1.87, 0.57], [-0.585, 2.05, 0.545], [-0.63, 2.28, 0.52], [-0.575, 2.53, 0.50]];
    { const g = pipe(P, 0.072, { seg: N(q ? 14 : 10, 6), sides: N(q ? 10 : 8, 6) }); if (q) say(chart(g, 'flue'), { bone: 'chest', rough: 0.55, metal: 0.25 }); else b.add(g, pc); } const c = new THREE.CatmullRomCurve3(P.map(p => V(...p)));
    for (const t of [0.2, 0.46, 0.74, 0.985]) { const p = c.getPointAt(t), g = c.getTangentAt(t).multiplyScalar(0.018); fe(pipe([p.clone().sub(g), p.clone().add(g)], t > 0.9 ? 0.086 : 0.083, { seg: 1, sides: N(10, 6) }), { ...pc, color: '#3d3a3c' }, 1); }
    b.add(blob(0.066, 0.004, 0.066, { w: 8, h: 3 }), { bone: 'chest', color: '#ff8a30', emit: FIRE(1.6), p: [-0.580, 2.51, 0.503] });
    fe(loft([{ y: 2.605, rx: 0.135 }, { y: 2.625, rx: 0.125 }, { y: 2.70, rx: 0.012 }], { seg: N(11, 6), capB: false, capA: false, fold: (a) => 1 + 0.05 * Math.sin(a * 3) }), { ...pc, p: [-0.225, 0.045, 0.505], r: [0, 0, 0.13] });
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.4; b.add(pipe([[-0.577 + Math.sin(a) * 0.07, 2.51, 0.503 + Math.cos(a) * 0.07], [-0.565 + Math.sin(a) * 0.09, 2.63, 0.505 + Math.cos(a) * 0.09]], 0.007, { seg: 1, sides: 3 }), pc); }
    const M = frameAt(sackPt, PI + 0.62, 6.45, 0.012); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; rivet(M, Math.cos(a) * 0.125, Math.sin(a) * 0.125, 0.013, { bone: 'chest', color: IRON }); } }

  // ---- the apron: scorched leather, burnt through where the oven is
  const AT = 7.55, AB = 2.95, hangY = sackPt(0, AB, 0.03)[1], cut = 0.70;
  const apronW = v => lerp(0.40, 0.92, smooth(0.0, 0.5, v)) * (1 - 0.06 * smooth(0.6, 0.7, v));
  const apron = (u, v, out = 0.028) => { const s = (u - 0.5) * 2;
    if (v <= cut) { const t = lerp(AT, AB, v / cut), p = sackPt(s * apronW(v), t, out + 0.010 * Math.sin(s * 8 + t) * v); return p; }
    const p = sackPt(s * apronW(cut), AB, out), q = (v - cut) / (1 - cut), hem = 0.27 - 0.13 * smooth(-0.1, -1, s) + 0.045 * Math.sin(s * 9) * q; return [p[0] * (1 - 0.30 * q), p[1] - q * hem, lerp(p[2], Math.min(p[2], -0.62) - 0.02, smooth(0, 0.5, q)) + 0.025 * Math.sin(s * 7 + 1) * q]; };
  const burn = (x, y) => { // how far past the burnt edge
    const X = x - OVEN.x, Y = y - OVEN.y - 0.02, a = Math.atan2(Y, X); return Math.hypot(X * 1.04, Y) / (0.262 + 0.020 * Math.sin(a * 5 + 1) + 0.014 * Math.sin(a * 11)); };
  const apSkin = (x, y, z) => y < hangY + 0.06 && z < -0.5 ? (y > 0.72 ? ['belly', 'ap1', smooth(hangY + 0.06, hangY - 0.05, y)] : ['ap1', 'ap2', smooth(0.72, 0.62, y)]) : sackSkin(x, y, z);
  const apPaint = (x, y, z, c) => { c.multiplyScalar(0.72 + 0.5 * noise(x * 5, y * 4, z * 5)); const d = burn(x, y); if (z < -0.3) { c.lerp(_soot, 0.95 * smooth(1.75 + 0.5 * noise(Math.atan2(y - OVEN.y, x) * 4, 1, 1), 1.0, d)); }
    for (const [sx, sy, r] of [[-0.3, 1.02, 0.09], [0.36, 0.86, 0.07], [0.12, 0.70, 0.10], [-0.16, 1.58, 0.06], [0.30, 1.42, 0.05]]) { const e = Math.hypot(x - sx, y - sy) / r; c.lerp(_soot, 0.85 * gs(e - 0.85, 0.28) + 0.35 * smooth(1, 0.4, e)); } // rings left by hot pans
    c.lerp(_bone, 0.16 * smooth(0.5, 0.8, noise(x * 7, y * 3, 3))); };
  const singed = (u, v) => { const p = apron(u, v), d = v < cut ? burn(p[0], p[1]) : 9; if (d >= 1 || d < 0.05) return p; const k = 1 / d, q = apron(0.5 + (u - 0.5) * k, v * 1); const X = OVEN.x + (p[0] - OVEN.x) * k, Y = OVEN.y + 0.02 + (p[1] - OVEN.y - 0.02) * k; return [X, Y, p[2] + (q[2] - p[2]) * 0.5 - 0.004]; }; // the mesh is drawn out to the edge, so it burns in a curve
  { const g = sheet(q || b, N(22), N(20), singed, (u, v) => { const p = apron(u, v); if (v < cut && burn(p[0], p[1]) < 0.86) return false; return !(u < 0.36 && v < 0.21 && u / 0.36 + v / 0.21 < 1); }, { color: q ? '#ffffff' : LEATHER, tile: q ? 'plain' : 'leather', rough: 0.62, skin: apSkin, paint: q ? null : apPaint, flow: (x, y) => 0.25 * smooth(0.75, 0.5, y), uvs: [12, 12] }, false); if (q) chart(g, 'apron'); }
  // the broken strap has let one corner fall, and there is something pinned to the inside
  { const A = V(...apron(0.36, 0, 0.034)), B = V(...apron(0, 0.21, 0.034)), C0 = V(...apron(0, 0, 0.034)), ax = B.clone().sub(A), l = ax.length(); ax.normalize(); const foot = A.clone().addScaledVector(ax, C0.clone().sub(A).dot(ax)), T = foot.clone().multiplyScalar(2).sub(C0), n = V(...sackPt(-0.2, 7, 0.1)).sub(V(...sackPt(-0.2, 7, 0))).normalize(); T.addScaledVector(n, 0.05); T.y -= 0.03;
    const at = (u, v) => { const e = A.clone().lerp(B, u), p = e.lerp(T, v); return p.addScaledVector(n, 0.03 * Math.sin(PI * Math.min(1, v * 1.2)) + 0.006).toArray(); };
    sheet(b, 4, 4, at, null, { color: '#9a7252', tile: 'leather', bone: 'chest', paint: grime(0.25), uvs: [3, 3] });
    // the crayon drawing: a big round man with a pot on his head, a small boy, and a table with two plates
    const M = new THREE.Matrix4(), up = V(0.10, 1, 0).normalize(), z = n.clone().negate(), x = V().crossVectors(up, z).normalize(); up.crossVectors(z, x); const o = A.clone().lerp(B, 0.5).lerp(T, 0.42).addScaledVector(n, 0.062); M.makeBasis(x, up, z).setPosition(o); const put = on(M), pw = 0.088, ph = 0.068;
    put(surface(4, 3, (u, v) => [(u - 0.5) * 2 * pw, (v - 0.5) * 2 * ph, -0.006 * ((u - 0.5) * 2) ** 2 - (u > 0.9 && v < 0.1 ? 0.02 : 0)], { closed: false }), { bone: 'chest', color: '#b0a489', emit: 0.04, rough: 0.9, paint: grime(0.12) });
    const cray = (pts, w, color) => put(surface(pts.length - 1, 1, (u, v) => { const i = Math.round(u * (pts.length - 1)), p = pts[i], a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l2 = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, s = (v - 0.5) * w * (0.8 + 0.4 * hash(i, p[0] * 90, 2)); return [p[0] - (c[1] - a[1]) / l2 * s, p[1] + (c[0] - a[0]) / l2 * s, -0.004 - 0.006 * (p[0] / pw) ** 2]; }, { closed: false }), { bone: 'chest', color, emit: 0.12, rough: 1 });
    const circ = (cx, cy, r, n2, k = 1) => Array.from({ length: n2 + 1 }, (_, i) => [cx + Math.sin(i / n2 * 6.6) * r, cy + Math.cos(i / n2 * 6.6) * r * k]);
    const m = -1; // drawn for someone facing him, so x runs the other way
    cray(circ(m * -0.028, -0.008, 0.029, 10), 0.007, '#7c2a24'); cray([[m * -0.044, 0.021], [m * -0.044, 0.050], [m * -0.012, 0.050], [m * -0.012, 0.021]], 0.008, '#b0602c'); cray([[m * -0.038, -0.036], [m * -0.038, -0.058]], 0.005, '#2a2522'); cray([[m * -0.018, -0.036], [m * -0.018, -0.058]], 0.005, '#2a2522');
    cray(circ(m * 0.042, 0.006, 0.010, 7), 0.005, '#2f4a7a'); cray([[m * 0.042, -0.005], [m * 0.042, -0.034], [m * 0.034, -0.057]], 0.006, '#2f4a7a'); cray([[m * 0.042, -0.034], [m * 0.050, -0.057]], 0.005, '#2f4a7a'); cray([[m * 0.002, -0.006], [m * 0.020, -0.020], [m * 0.041, -0.014]], 0.005, '#7c2a24'); cray(circ(m * 0.066, 0.046, 0.010, 7), 0.007, '#b98a2c');
    put(blob(0.008, 0.008, 0.007, { w: 5, h: 3 }).translate(0, ph - 0.008, -0.008), { bone: 'chest', color: '#a03028', rough: 0.3 }); }
  // straps: one holds, the other does not
  hide(pipe([apron(0.93, 0.015, 0.035), sackPt(0.62, 8.5, 0.03), sackPt(1.35, 9.1, 0.035), sackPt(2.35, 8.55, 0.03), sackPt(2.85, 7.3, 0.03), sackPt(PI + 0.15, 5.6, 0.03), sackPt(PI + 0.55, BELT, 0.03)], 0.026, { seg: N(10), sides: 4, flat: 0.35, normal: [0, 0.6, -0.8] }), { color: LEATHER, tile: 'leather', skin: sackSkin, paint: grime(0.35) });
  hide(pipe([sackPt(PI - 0.55, BELT, 0.03), sackPt(PI - 0.15, 5.6, 0.036), sackPt(-2.85, 7.3, 0.036), sackPt(-2.35, 8.55, 0.03), sackPt(-1.35, 9.1, 0.035), sackPt(-0.75, 8.5, 0.035), sackPt(-0.72, 7.7, 0.04), sackPt(-0.62, 7.3, 0.06)], [0.026, 0.026, 0.026, 0.026, 0.024, 0.02], { seg: N(10), sides: 4, flat: 0.35, normal: [0, 0.6, -0.8] }), { color: LEATHER, tile: 'leather', skin: sackSkin, paint: grime(0.35) });
  // belt
  hide(pipe(Array.from({ length: 25 }, (_, i) => sackPt(i / 24 * TAU, BELT + 0.05 * Math.sin(i * 1.3), 0.036)), 0.030, { seg: N(28), sides: 4, flat: 0.45, normal: [0, 0, 1] }), { color: '#3a2420', tile: 'leather', rough: 0.5, skin: sackSkin, paint: grime(0.35) });

  // ---- the oven
  const OUT = (n) => { const p = [], add = (x, y) => p.push([x + 0.010 * Math.sin(y * 14), y]); for (let i = 0; i < 3; i++) add(lerp(0, 0.150, i / 2), -0.150 + 0.006 * i); add(0.166, -0.05); for (let i = 0; i <= n; i++) { const a = i / n * PI; add(Math.cos(a) * 0.166, 0.035 + Math.sin(a) * 0.158); } add(-0.166, -0.05); add(-0.152, -0.142); add(-0.08, -0.152); add(0, -0.150); return p; };
  const arch = OUT(N(9, 6)), nA = arch.length - 1, ov = on(OVEN_M), iron = { bone: 'belly', color: IRON, tile: 'brushed', metal: 0.45, rough: 0.5, paint: (x, y, z, c) => { c.multiplyScalar(0.8 + 0.8 * noise(x * 40, y * 40, z * 40)); } };
  const loop = (k, z, dx = 0) => arch.map(p => [p[0] * k + dx, p[1] * k + 0.01 * (1 - k), z]);
  ov(pipe(loop(1.09, -0.012), 0.030, { ts: Array.from({ length: nA + 1 }, (_, i) => i / nA), sides: 4, flat: 0.75, normal: [0, 0, 1] }), iron);
  for (let i = 0; i < 9; i++) { const a = -0.45 + i / 8 * (PI + 0.9); rivet(OVEN_M, Math.cos(a) * 0.186, 0.02 + Math.sin(a) * 0.178, 0.0115, { bone: 'belly', color: '#5a5558' }); }
  for (let i = 0; i < N(15); i++) { const a = i / N(15) * TAU + 0.1, r0 = 0.185, r1 = 0.245 + 0.03 * R(), j = (R() - 0.5) * 0.18; ov(pipe([[Math.cos(a) * r0, 0.02 + Math.sin(a) * r0, -0.035], [Math.cos(a + j * 0.5) * (r0 + r1) / 2, 0.02 + Math.sin(a + j * 0.5) * (r0 + r1) / 2, -0.028], [Math.cos(a + j) * r1, 0.02 + Math.sin(a + j) * r1, 0.02]], 0.0085, { seg: 2, sides: 3 }), { bone: 'belly', color: '#8a7a5c' }); } // sewn in by hand, by somebody who cooks
  ov(surface(nA, 1, (u, v) => { const p = arch[Math.round(u * nA)], k = 1.0 + 0.34 * v; return [p[0] * k, p[1] * k, 0.012 + 0.035 * v]; }), { bone: 'belly', color: '#1d1512', tile: 'weave', rough: 1 }); // charred cloth
  const back = 0.34, fireC = [col('#ff8a26'), col('#e04c0e'), col('#6a1808')];
  ov(surface(nA, 5, (u, v) => { const p = arch[Math.round(u * nA)], k = 1 - 0.16 * v * v; return [p[0] * k, p[1] * k, 0.005 + v * back]; }, { flip: true }), { bone: 'belly', color: '#ffffff', emit: FIRE(0.55), rough: 1, paint: (x, y, z, c) => { const q = clamp((z - OVEN.z) / back, 0, 1); c.copy(fireC[2]).multiplyScalar(0.55 + 0.5 * noise(x * 30, y * 30, z * 20)).lerp(fireC[1], 0.8 * smooth(-0.05, -0.14, y - OVEN.y) * (0.4 + 0.6 * q)); } });
  ov(surface(nA, 3, (u, v) => { const p = arch[Math.round(u * nA)]; return [p[0] * 0.85 * v, p[1] * 0.85 * v, back + 0.004]; }), { bone: 'belly', color: '#ffffff', emit: FIRE(0.9), rough: 1, paint: (x, y, z, c) => { const d = y - OVEN.y + 0.13 - 0.09 * noise(x * 26, 1, 1); c.copy(fireC[0]).lerp(fireC[1], smooth(-0.05, 0.02, d)).lerp(fireC[2], 0.96 * smooth(-0.01, 0.10, d)); } });
  ov(pipe(loop(1.0, -0.036), [0.0085, 0.013, 0.008, 0.012, 0.009, 0.013, 0.0085], { ts: Array.from({ length: nA + 1 }, (_, i) => i / nA), sides: 3 }), { bone: 'belly', color: '#ff8428', emit: FIRE(1.4) }); // light round the edges of the door
  // the table, laid for one
  { const T = -0.040, wood = { bone: 'belly', color: '#6a4c34', tile: 'leather', rough: 0.7 }, z0 = 0.105;
    ov(blob(0.108, 0.007, 0.082, { e1: 4, e2: 2.4, w: N(12, 7), h: 3 }).translate(0.0, T, z0), { ...wood, color: '#c9bda2', emit: 0.22 }); ov(surface(N(16, 8), 1, (u, v) => { const a = u * TAU; return [Math.sin(a) * (0.109 + 0.007 * v * Math.sin(a * 6)), T - v * (0.026 + 0.012 * Math.sin(a * 5)), z0 - Math.cos(a) * 0.083]; }), { ...wood, color: '#b8ab90', emit: 0.08 }); // a cloth, ironed
    for (const [x, z] of [[-0.075, 0.06], [0.075, 0.06], [-0.07, 0.15], [0.07, 0.15]]) ov(pipe([[x, T, z], [x * 1.15, -0.145, z]], [0.009, 0.006], { seg: 1, sides: 4 }), wood);
    ov(blob(0.060, 0.006, 0.050, { w: N(12, 7), h: 3 }).translate(0, T + 0.013, z0 - 0.018), { bone: 'belly', color: '#fff6e2', emit: 0.55, rough: 0.3 }); ov(blob(0.038, 0.026, 0.032, { w: N(9, 6), h: 4 }).translate(0, T + 0.025, z0 - 0.018), { bone: 'belly', color: '#a56a3a', emit: 0.18, paint: grime(0.3) }); // the pie. Nobody has touched it
    ov(pipe([[0.083, T + 0.01, z0 - 0.045], [0.081, T + 0.012, z0 + 0.025]], [0.007, 0.0035], { seg: 2, sides: 3 }), { bone: 'belly', color: PEWTER, emit: 0.15 });
    for (const x of [-0.028, 0.028]) ov(pipe([[x, -0.145, 0.245], [x, 0.045, 0.262]], 0.006, { seg: 1, sides: 3 }), wood); for (const y of [0.03, 0.0]) ov(pipe([[-0.03, y, 0.258], [0.03, y, 0.258]], 0.008, { seg: 1, sides: 3 }), wood); } // and an empty chair
  // the door, hinged on his left
  { const dz = -0.048, slot = (p) => { ov(p, { bone: 'door', color: '#ff7a22', emit: FIRE(1.3) }); }, dome = (x, y) => -0.026 * (1 - clamp(Math.hypot(x / 0.17, (y - 0.02) / 0.17), 0, 1) ** 2);
    for (const s of [0, 1]) ov(surface(nA, 3, (u, v) => { const p = arch[Math.round(u * nA)], x = p[0] * 0.955 * v, y = p[1] * 0.955 * v; return [x, y, dz + (s ? 0.012 : dome(x, y))]; }, { flip: !s }), { ...iron, bone: 'door', color: s ? '#1c1a1d' : IRON });
    ov(pipe(loop(0.93, dz - 0.004), 0.012, { ts: Array.from({ length: nA + 1 }, (_, i) => i / nA), sides: 4 }), { ...iron, bone: 'door', color: '#46434a' });
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.040, h = 0.024 + 0.010 * (2 - Math.abs(i - 2)) * 0.5, y = -0.075 + 0.014 * Math.abs(i - 2) * -0.6, z = dz + dome(x, y) - 0.003; slot(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(x - 0.010, y - h); s.lineTo(x + 0.010, y - h + 0.004); s.lineTo(x + 0.011, y + h); s.lineTo(x - 0.009, y + h - 0.003); return s; })()).rotateY(0).translate(0, 0, z)); } // the grate
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.26; ov(pipe([[Math.cos(a) * 0.018, 0.068 + Math.sin(a) * 0.018, dz - 0.027], [Math.cos(a) * 0.052, 0.068 + Math.sin(a) * 0.052, dz - 0.022]], [0.011, 0.004], { seg: 1, sides: 4 }), { ...iron, bone: 'door', color: '#56525a' }); } ov(blob(0.017, 0.017, 0.010, { w: 7, h: 4 }).translate(0, 0.068, dz - 0.03), { ...iron, bone: 'door', color: '#56525a' }); // a cast-iron flower
    for (const y of [-0.075, 0.075]) { ov(blob(0.017, 0.026, 0.017, { w: 6, h: 4 }).translate(-0.176, y, dz + 0.006), { ...iron, bone: 'door' }); ov(pipe([[-0.17, y, dz - 0.012], [-0.09, y + 0.004, dz - 0.026]], [0.013, 0.006], { seg: 2, sides: 4 }), { ...iron, bone: 'door' }); }
    ov(pipe([[0.118, 0.012, dz - 0.018], [0.128, 0.006, dz - 0.055], [0.126, -0.030, dz - 0.066], [0.120, -0.062, dz - 0.056]], [0.010, 0.011, 0.012, 0.015], { seg: 5, sides: 5 }), { ...iron, bone: 'door', color: '#8a7a5c' }); }

  // ---- what hangs from the belt: a chain of children's spoons, ladles, a skimmer, a hook
  const spoon = (bone, x, y, z, l, r, yaw, color) => { const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, yaw, 0)).setPosition(x, y, z), p = on(M); p(pipe([[0, 0.005, 0], [0, -l * 0.5, 0.003], [0, -l * 0.78, 0]], [0.0075, 0.0045, 0.0055], { seg: 2, sides: 3, flat: 0.6 }), { bone, color, metal: 0.55, rough: 0.35 }); p(blob(r, r * 1.35, r * 0.42, { w: 6, h: 3 }).translate(0, -l * 0.78 - r * 0.9, 0), { bone, color, metal: 0.55, rough: 0.35, paint: (px, py, pz, c) => c.multiplyScalar(0.75 + 0.5 * noise(px * 90, py * 60, pz * 90)) }); };
  const swag = (s) => { const a = s * 0.62, p = sackPt(a, BELT, 0.062); return [p[0], p[1] - 0.075 * (1 - s * s), Math.min(p[2], -0.55) - 0.012]; }, TIN = [PEWTER, '#a39d8e', '#76726e', '#9a7a58'];
  b.add(pipe(Array.from({ length: 11 }, (_, i) => swag(-1 + i / 5)), t => 0.0065 + 0.0045 * Math.abs(Math.sin(t * PI * 11)), { seg: N(33, 12), sides: 3 }), { color: '#6d6864', metal: 0.5, rough: 0.4, bone: 'belly' });
  for (let i = 0; i < 9; i++) { const s = -0.86 + i * 0.215, p = swag(s); spoon(s < 0 ? 'sp1' : 'sp2', p[0], p[1] - 0.004, p[2] - 0.004, 0.105 + 0.035 * hash(i, 1, 1), 0.0165 + 0.004 * hash(i, 2, 1), (hash(i, 3, 1) - 0.5) * 1.6, TIN[i % 4]); }
  { const p = sackPt(...TAIL, 0.075); b.add(pipe([[p[0], p[1] + 0.02, p[2]], [p[0], p[1] - 0.2, p[2]], [p[0], p[1] - 0.42, p[2]]], t => 0.0065 + 0.0045 * Math.abs(Math.sin(t * PI * 6)), { seg: N(18, 8), sides: 3 }), { color: '#6d6864', metal: 0.5, rough: 0.4, skin: (x, y) => ['tl1', 'tl2', smooth(p[1] - 0.15, p[1] - 0.25, y)] });
    for (let i = 0; i < 6; i++) spoon(i < 2 ? 'tl1' : 'tl2', p[0] + (i % 2 ? 0.02 : -0.02), p[1] - 0.07 - i * 0.068, p[2] - 0.01, 0.10 + 0.03 * hash(i, 4, 1), 0.017, i * 1.1, TIN[(i + 1) % 4]); }
  { const p = sackPt(...LAD, 0.06), at = { bone: 'lad', color: '#8c847c', metal: 0.5, rough: 0.4, paint: (x, y, z, c) => { c.multiplyScalar(0.7 + 0.6 * noise(x * 40, y * 30, z * 40)); } }; b.add(pipe([[p[0], p[1] + 0.02, p[2]], [p[0] - 0.05, p[1] + 0.01, p[2]]], 0.012, { seg: 1, sides: 4 }), { ...at, bone: 'belly', color: IRON });
    b.add(pipe([[p[0] - 0.045, p[1] - 0.015, p[2] - 0.05], [p[0] - 0.05, p[1] + 0.02, p[2] - 0.05], [p[0] - 0.035, p[1] - 0.05, p[2] - 0.05], [p[0] - 0.04, p[1] - 0.47, p[2] - 0.034]], [0.008, 0.012, 0.012, 0.011], { seg: N(8, 5), sides: 4 }), at); b.add(surface(N(10, 6), 3, (u, v) => { const a = u * TAU, r = 0.058 * Math.sin((v * 0.5 + 0.02) * PI); return [p[0] - 0.04 + Math.sin(a) * r, p[1] - 0.485 + (v > 0.99 ? 0.03 : -0.045 * Math.cos(v * PI / 2) + 0.02), p[2] - 0.09 + Math.cos(a) * r]; }), { ...at, color: COPPER }); // ladle
    b.add(pipe([[p[0] - 0.05, p[1], p[2] + 0.05], [p[0] - 0.05, p[1] - 0.30, p[2] + 0.055]], [0.009, 0.007], { seg: 2, sides: 4 }), at); b.add(blob(0.010, 0.062, 0.062, { w: N(10, 6), h: 5 }), { ...at, p: [p[0] - 0.05, p[1] - 0.355, p[2] + 0.055], paint: (x, y, z, c) => { if (Math.sin((y) * 170) * Math.sin(z * 170) > 0.45) c.multiplyScalar(0.25); } });
    b.add(pipe([[p[0] - 0.05, p[1], p[2] + 0.14], [p[0] - 0.05, p[1] - 0.15, p[2] + 0.14], [p[0] - 0.05, p[1] - 0.22, p[2] + 0.12], [p[0] - 0.05, p[1] - 0.225, p[2] + 0.07], [p[0] - 0.05, p[1] - 0.16, p[2] + 0.065]], [0.009, 0.010, 0.010, 0.009, 0.001], { seg: N(9, 5), sides: 4 }), { ...at, color: IRON }); }

  // ---- the pot
  const cop = { bone: 'pot', color: COPPER, tile: 'brushed', metal: 0.72, rough: 0.36 }, H = [0, 0.05, 0.12, 0.2, 0.27, 0.33, 0.39, 0.45, 0.51, 0.55, 0.59, 0.615, 0.63], nP = N(28);
  const potPaint = (x, y, z, c) => { const h = y - PY, a = Math.atan2(x, -(z - PZ)), n = noise(x * 8, y * 7, z * 8), n2 = noise(x * 26, y * 20, z * 26); c.multiplyScalar(0.72 + 0.5 * n2); c.lerp(_verd, 0.75 * smooth(0.56, 0.78, n) * smooth(0.55, 0.3, h) + 0.35 * smooth(0.09, 0.02, h)); // it was on the fire for years before it was on him
    c.lerp(_soot, 0.96 * smooth(0.37 + 0.11 * Math.sin(a * 5 + 1) + 0.06 * Math.sin(a * 11), 0.60, h)); for (const [a0, h1, w] of [[0.62, 0.42, 0.035], [-0.95, 0.5, 0.05], [2.2, 0.4, 0.05], [0.05, 0.12, 0.03]]) c.lerp(col(GRAVY), 0.85 * gs(a - a0 - 0.05 * Math.sin(h * 20), w) * smooth(h1, h1 - 0.05, h)); };
  const shell = surface(nP, H.length, (u, v) => { const i = Math.round(v * H.length); if (i === H.length) return [0.05, PY + PH + 0.004, PZ]; const p = potPt((u - 0.5) * TAU, H[i]); if (i >= 11) { const k = i === 11 ? 0.86 : 0.62; return [0.05 + (p[0] - 0.05) * k, p[1], PZ + (p[2] - PZ) * k]; } return p; }, { uvScale: [8, 4] }); if (q) say(chart(shell, 'pot'), { bone: 'pot', metal: 0.55, rough: 0.38 }); else b.add(shell, { ...cop, paint: potPaint });
  copper(pipe(Array.from({ length: 25 }, (_, i) => potPt(i / 24 * TAU, 0, 0.006)), 0.021, { seg: N(28), sides: q ? 6 : 4 }), { ...cop, color: '#b96a3a', paint: grime(0.35) });
  { const g = surface(nP, 1, (u, v) => potPt((u - 0.5) * TAU, 0.032 + v * 0.052, 0.012)); if (q) say(chart(g, 'band'), { bone: 'pot', metal: 0.3, rough: 0.5 }); else b.add(g, { ...cop, color: '#3a3638', metal: 0.45 }); } // an iron band to keep it on
  for (let i = 0; i < N(15, 8); i++) rivet(frameAt(potPt, i / N(15, 8) * TAU, 0.058, 0.014), 0, 0, 0.0145, { bone: 'pot' });
  // where a mouth would be, somebody riveted a plate
  { const pl = (u, v, o = 0.016) => { const s = (u - 0.5) * 2; return potPt(0.10 + s * 0.40, 0.178 - 0.062 * s * s + (v - 0.5) * 0.088 * (1 - 0.15 * Math.abs(s)) + 0.012 * s, o); }; { const g = surface(N(9, 5), 2, (u, v) => pl(u, v), { closed: false }); if (q) say(chart(g, 'plate'), { bone: 'pot', metal: 0.3, rough: 0.5 }); else b.add(g, { ...cop, color: '#4d4a4c', metal: 0.5, paint: grime(0.4) }); } b.add(pipe([...[0, 0.2, 0.4, 0.6, 0.8, 1].map(u => pl(u, 0, 0.014)), ...[1, 0.8, 0.6, 0.4, 0.2, 0].map(u => pl(u, 1, 0.014)), pl(0, 0, 0.014)], 0.006, { seg: N(16, 10), sides: 3 }), { ...cop, color: '#242224' });
    for (const [u, v] of [[0.06, 0.5], [0.27, 0.8], [0.27, 0.2], [0.5, 0.82], [0.5, 0.18], [0.73, 0.8], [0.73, 0.2], [0.94, 0.5]]) { const p = pl(u, v, 0.018); b.add(blob(0.0125, 0.0125, 0.010, { w: 5, h: 2 }), { bone: 'pot', color: '#b98a55', metal: 0.6, rough: 0.4, p }); } }
  // the hole, cut from the inside with something blunt
  const hole = (a, k, o = 0.005) => { const r = k * (1 + 0.16 * Math.sin(a * 3 + 1) + 0.12 * Math.sin(a * 7)), x = Math.cos(a) * 0.078 * r, y = Math.sin(a) * 0.055 * r; return potPt(-0.33 + (x * 0.97 - y * 0.18) / 0.36, 0.325 + y + x * 0.18, o); };
  b.add(surface(14, 2, (u, v) => hole(u * TAU, v)), { bone: 'pot', color: '#050304', rough: 1 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, w = 0.30; copper(surface(2, 2, (u, v) => { const q = hole(a + (u - 0.5) * 2 * w * (1 - v), 1 + v * 0.62, 0.003 + v * (0.034 + 0.020 * hash(i, 1, 7))); return q; }, { closed: false }), { ...cop, color: '#c98250', metal: 0.8, paint: (x, y, z, c) => c.multiplyScalar(0.7 + 0.6 * hash(i, 5, 2)) }); }
  { const M = frameAt(potPt, -0.33, 0.325, 0.0), EI = M.clone().invert(), e = on(M), eb = { bone: 'eye', rough: 0.15 }; // the one eye that ever finds it
    e(blob(0.060, 0.050, 0.030, { w: 12, h: 7 }), { ...eb, color: '#c9b488', emit: 0.30, paint: (x, y, z, c) => { const p = V(x, y, z).applyMatrix4(EI), d = Math.hypot(p.x, p.y), a = Math.atan2(p.y, p.x); c.lerp(col('#8c1410'), clamp(smooth(0.016, 0.050, d) * (0.55 + 0.7 * Math.sin(a * 8 + 1)), 0, 1)); } });
    e(blob(0.0205, 0.0205, 0.007, { w: 12, h: 4 }).translate(0.002, -0.002, -0.0262), { ...eb, color: '#a88a3e', emit: 0.5, paint: (x, y, z, c) => { const p = V(x, y, z).applyMatrix4(EI); if (Math.hypot(p.x - 0.002, p.y + 0.002) > 0.017) c.set('#3a1a10'); } }); e(blob(0.0062, 0.0085, 0.004, { w: 7, h: 3 }).translate(0.002, -0.002, -0.0325), { ...eb, color: '#040203' }); e(blob(0.0030, 0.0036, 0.002, { w: 5, h: 3 }).translate(-0.007, 0.008, -0.033), { ...eb, color: '#fff4e0', emit: 0.9 });
    for (const [a0, a1] of [[1.5, 0.30], [-1.5, -0.62]]) e(surface(9, 3, (u, v) => { const q = lerp(-1.5, 1.5, u), w = lerp(a0, a1 + (a0 > 0 ? 0.16 * Math.sin(q) : 0), v); return [Math.sin(q) * Math.cos(w) * 0.065, Math.sin(w) * 0.055, -Math.cos(q) * Math.cos(w) * 0.038]; }, { closed: false }), { ...eb, rough: 0.35, color: '#5a2620', paint: (x, y, z, c) => c.multiplyScalar(0.6 + 0.6 * noise(x * 80, y * 80, 1)) }); } // it never shuts properly
  for (const k of [-1, 1]) { const Q = d => potPt(k * PI / 2 + d * 0.32, 0.40, 0.01), o = { ...cop, color: '#7c4226', bone: k < 0 ? 'hdl' : 'pot', paint: grime(0.4) }, A = Q(-1), B = Q(1), s = k < 0 ? -0.02 : 0; copper(pipe([A, [A[0] + k * 0.055, A[1] + s, A[2] * 0.9 + B[2] * 0.1], [k * 0.475 + 0.02, 2.505 + s, PZ], [B[0] + k * 0.055, B[1] + s, B[2] * 0.9 + A[2] * 0.1], B], 0.019, { seg: N(10, 7), sides: 5 }), o); for (const P of k < 0 ? [A] : [A, B]) b.add(blob(0.026, 0.026, 0.026, { w: 6, h: 4 }), { bone: 'pot', color: '#b98a55', metal: 0.6, rough: 0.4, p: P }); }
  // it drips
  for (const [a, l] of DROPS) { const p = potPt(a, 0, 0.004); b.add(pipe([[p[0], p[1] + 0.02, p[2]], [p[0], p[1] - 0.02, p[2]], [p[0], p[1] - l * 0.65, p[2]], [p[0], p[1] - l, p[2]]], [0.021, 0.009, 0.0125, 0.002], { seg: 4, sides: 4 }), { bone: 'pot', color: GRAVY, rough: 0.12, metal: 0.25 }); }
  b.add(pipe([[0, 1.935, -0.6], [0, 1.905, -0.6], [0, 1.89, -0.6], [0, 1.878, -0.6]], [0.001, 0.009, 0.0125, 0.002], { seg: 4, sides: 5 }), { bone: 'drip', color: GRAVY, rough: 0.1, metal: 0.25 });
  // tin stars on bent wires, for when he has hit his head. Stage property
  { const c0 = [0, PY + PH + 0.1, PZ], sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + PI / 2, r = i % 2 ? 0.032 : 0.078; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, x = Math.sin(a) * 0.46, z = Math.cos(a) * 0.46, y = 0.10 + 0.05 * Math.sin(i * 2.3); b.add(new THREE.ShapeGeometry(sh), { bone: 'stars', color: '#b9b4a4', emit: 0.25, metal: 0.4, rough: 0.35, p: [c0[0] + x, c0[1] + y, c0[2] + z], r: [0, a + PI / 2 + 0.7, 0.3 * i] }); b.add(pipe([[c0[0], c0[1] - 0.09, c0[2]], [c0[0] + x * 0.45, c0[1] + 0.13, c0[2] + z * 0.45], [c0[0] + x, c0[1] + y, c0[2] + z]], 0.0045, { seg: 5, sides: 3 }), { bone: 'stars', color: '#77726a', emit: 0.05 }); } }

  // ---- arms: patched sleeves, forearms like legs of mutton turned on a lathe, hands boiled red
  const bare = (x, y, z, c) => { c.multiplyScalar(0.70 + 0.5 * noise(x * 22, y * 8, z * 22)); c.lerp(_ox, 0.62 * smooth(0.93, 0.72, y + 0.05 * noise(x * 30, y * 30, z * 30))); c.lerp(_soot, 0.85 * smooth(0.53, 0.42, y)); if (Math.abs(y - 1.235) < 0.012 || Math.abs(y - 0.905) < 0.012) c.multiplyScalar(0.35); };
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const A = y => limbXY(k, SH, EL, y), F = y => limbXY(k, EL, WR, y);
    const limb = (g, o, n) => { if (!q) b.add(g, o); else if (once(k)) say(chart(g, n, k < 0), { ...o, paint: null }); };
    limb(loft([[1.88, 0.10, 0.40], [1.84, 0.155], [1.78, 0.168], [1.70, 0.152], [1.61, 0.124], [1.52, 0.108], [1.44, 0.120]].map(([y, r, x]) => ({ y, x: x ? k * x : A(y), rx: r, rz: r * 1.08 })), { seg: N(12, 7), capA: false, capB: false, fold: (a, y) => 1 + 0.05 * Math.sin(a * 5 + y * 25) }), { bone: 'sh' + S, color: SACKING, tile: 'weave', rough: 0.95, paint: (x, y, z, c) => { c.multiplyScalar(0.62 + 0.45 * noise(x * 11, y * 8, z * 11)); } }, 'sleeve');
    (q ? (g, o) => say(stuff(g, 'linen', 2, 1), { ...o, paint: null }) : (g, o) => b.add(g, o))(pipe(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU; return [A(1.435) + Math.sin(a) * 0.122, 1.435 + 0.018 * Math.sin(a * 2 + k) - k * 0.045 * Math.sin(a) * -1, Math.cos(a) * 0.128]; }), 0.034, { seg: N(11, 8), sides: 4, flat: 1.2 }), { bone: 'sh' + S, color: '#8d8169', tile: 'weave', paint: grime(0.35) }); // sleeve, rolled up to work
    wood(blob(0.088, 0.088, 0.092, { w: N(9, 6), h: N(5, 4) }), { bone: 'el' + S, color: WOOD, tile: 'leather', rough: 0.5, p: [k * EL[0], EL[1], 0], paint: grime(0.3) }); b.add(pipe([[k * EL[0] - 0.108, EL[1] + 0.02, 0], [k * EL[0] + 0.108, EL[1] - 0.02, 0]], 0.022, { seg: 1, sides: 6 }), { bone: 'el' + S, color: '#3f3632', rough: 0.4 });
    limb(loft([[1.325, 0.075], [1.27, 0.135], [1.245, 0.160], [1.225, 0.152], [1.14, 0.196], [1.04, 0.180], [0.95, 0.122], [0.915, 0.098], [0.895, 0.102], [0.85, 0.083], [0.82, 0.075]].map(([y, r]) => ({ y, x: F(y) + k * 0.02 * gs(y - 1.12, 0.12), z: 0.018 * gs(y - 1.1, 0.12), rx: r * 0.95, rz: r * 1.08 })), { seg: N(12, 7), fold: (a, y) => 1 + 0.018 * Math.sin(a * 6 + y * 9) }), { bone: 'el' + S, color: BONE, rough: 0.55, tile: 'leather', paint: (x, y, z, c) => { bare(x, y, z, c); const e = Math.hypot(z + 0.13, (y - 1.06) * 0.8) / 0.045; c.lerp(_ox, 0.8 * gs(e - 0.8, 0.35)); } }, 'fore');
    // hand: a paddle, three fingers, a thumb
    const h = { bone: 'ha' + S, color: BONE, tile: 'leather', rough: 0.55, paint: bare, tone: '#ffd9c4' }; wood(blob(0.068, 0.06, 0.068, { w: N(8, 5), h: 5 }), { ...h, color: WOOD, p: [k * WR[0], WR[1], 0], paint: grime(0.3) });
    (q ? (g, o) => say(flat(g, 'hand', (x, y, z) => [0.5 - z / 0.25, (0.815 - y) / 0.215]), { ...o, paint: null }) : (g, o) => b.add(g, o))(loft([{ y: 0.815, rx: 0.045, rz: 0.055 }, { y: 0.76, rx: 0.062, rz: 0.098 }, { y: 0.69, rx: 0.064, rz: 0.122 }, { y: 0.63, rx: 0.052, rz: 0.124 }, { y: 0.60, rx: 0.036, rz: 0.108 }].map(r => ({ ...r, x: k * HX })), { seg: N(12, 7) }), h);
    [[-0.082, -0.014, 0.0], [0.0, 0.0, 0.022], [0.080, 0.016, -0.018]].forEach(([z, sp, dl]) => { const x = k * HX; wood(blob(0.039, 0.036, 0.039, { w: 6, h: 3 }), { ...h, bone: 'fi' + S, p: [x, 0.622, z] }); wood(pipe([[x, 0.625, z], [x, 0.57, z + sp * 0.5], [x, 0.515, z + sp]], [0.036, 0.0385, 0.034], { seg: 2, sides: N(6, 4) }), { ...h, bone: 'fi' + S });
      wood(blob(0.0345, 0.032, 0.0345, { w: 6, h: 3 }), { ...h, bone: 'fm' + S, p: [x, 0.512, z + sp] }); wood(pipe([[x, 0.515, z + sp], [x - k * 0.004, 0.46, z + sp * 1.4], [x - k * 0.012, 0.415 - dl, z + sp * 1.6], [x - k * 0.016, 0.392 - dl, z + sp * 1.6]], [0.032, 0.036, 0.031, 0.006], { seg: fine ? 4 : 3, sides: N(6, 4) }), { ...h, bone: 'fm' + S }); });
    wood(pipe([[k * (HX - 0.01), 0.775, -0.055], [k * (HX - 0.03), 0.73, -0.115], [k * (HX - 0.042), 0.67, -0.142], [k * (HX - 0.048), 0.615, -0.146], [k * (HX - 0.050), 0.59, -0.145]], [0.040, 0.043, 0.036, 0.034, 0.006], { seg: 5, sides: N(6, 5) }), { ...h, bone: 'tb' + S });

    // ---- legs: a child could have drawn them
    const T = y => limbXY(k, HP, KN, y), L = y => limbXY(k, KN, FT, y), hose = (i, x, y, z, c) => c.multiplyScalar(0.7 + 0.55 * noise(x * 26, y * 14, z * 26));
    limb(loft([[1.05, 0.080], [0.93, 0.078], [0.80, 0.058], [0.68, 0.050], [0.59, 0.060]].map(([y, r]) => ({ y, x: T(y), rx: r })), { seg: N(8, 6), capB: false, fold: (a, y) => 1 + 0.08 * Math.sin(a * 3 + y * 40) }), { bone: 'th' + S, color: '#3b3133', tile: 'weave', paint: grime(0.35) }, 'breech'); // breeches, let out and let out again
    wood(blob(0.050, 0.050, 0.052, { w: N(8, 5), h: N(5, 4) }), { bone: 'kn' + S, color: WOOD, tile: 'leather', p: [k * KN[0], KN[1], 0], paint: grime(0.3) }); b.add(pipe([[k * KN[0] - 0.066, KN[1], 0], [k * KN[0] + 0.066, KN[1], 0]], 0.014, { seg: 1, sides: 5 }), { bone: 'kn' + S, color: '#3f3632' });
    if (q) limb(loft(Array.from({ length: 9 }, (_, i) => { const y = 0.485 - i * 0.045; return { y, x: L(y), rx: lerp(0.036, 0.030, i / 8) + 0.012 * gs(i - 2.2, 2) }; }), { seg: N(11, 7), capA: false, capB: false }), { bone: 'kn' + S }, 'sock');
    else for (let i = 0; i < 6; i++) { const y0 = 0.485 - i * 0.053, r = q => lerp(0.033, 0.026, q / 6) + 0.011 * gs(q - 1.6, 1.4); b.add(loft([{ y: y0, x: L(y0), rx: r(i) }, { y: y0 - 0.053, x: L(y0 - 0.053), rx: r(i + 1) }], { seg: N(8, 5), capA: false, capB: false }), { bone: 'kn' + S, color: i % 2 ? '#8f836c' : OXD, tile: 'rib', paint: (x, y, z, c) => hose(i, x, y, z, c) }); }
    if (!q) b.add(loft([[0.185, 0.034], [0.170, 0.056], [0.150, 0.045], [0.135, 0.060], [0.11, 0.046]].map(([y, r]) => ({ y, x: L(y), rx: r })), { seg: N(9, 6), capB: false, fold: a => 1 + 0.08 * Math.sin(a * 3 + k) }), { bone: 'ft' + S, color: '#8f836c', tile: 'rib', paint: grime(0.35) }); // stockings that will not stay up
    const fx = k * FT[0], out = 0.16 * k, C = new THREE.Matrix4().makeRotationY(-out).setPosition(fx, 0, 0), cl = on(C), clog = { bone: 'ft' + S, color: '#8a6a45', tile: 'hair', rough: 0.6, paint: (x, y, z, c) => { c.multiplyScalar(0.68 + 0.5 * noise(x * 40, y * 40, z * 9)); c.lerp(_soot, 0.55 * smooth(0.045, 0.0, y)); } };
    if (q) { // boots, resoled more often than he can count: the foot, the shaft, the sole and its heel
      const side = (g, o) => { if (once(k)) say(flat(g, 'boot', (x, y, z) => [(0.115 - z) / 0.32, 1 - y / 0.215]).applyMatrix4(C), { bone: 'ft' + S, rough: 0.55, ...o }); };
      side(blob(0.066, 0.058, 0.135, { e1: 2.3, e2: 2.4, w: N(14, 8), h: N(8, 5), deform: ([x, y, z]) => { const f = smooth(0.0, -0.135, z); return [x * (1 + 0.10 * f), y * (z < 0 ? 1.12 - 0.25 * f : 0.95), z]; } }).translate(0, 0.066, -0.052));
      side(loft([[0.045, 0.054, 0.072, 0.036], [0.09, 0.052, 0.074, 0.026], [0.13, 0.049, 0.064, 0.030], [0.17, 0.053, 0.062, 0.034], [0.205, 0.060, 0.066, 0.036]].map(([y, rx, rz, z]) => ({ y, rx, rz, z })), { seg: N(14, 8), capA: false, capB: false }));
      side(loft([[0.0, 0.070, 0.136], [0.020, 0.072, 0.140], [0.026, 0.068, 0.136]].map(([y, rx, rz]) => ({ y, rx, rz, z: -0.052, e: 2.4 })), { seg: N(16, 9), capB: false })); side(loft([[0.0, 0.056, 0.040], [0.034, 0.056, 0.042]].map(([y, rx, rz]) => ({ y, rx, rz, z: 0.062, e: 2.8 })), { seg: N(10, 7), capB: false }));
      for (const [y, z, w] of [[0.112, -0.062, 0.028], [0.132, -0.047, 0.029], [0.152, -0.036, 0.030], [0.174, -0.033, 0.031]]) cl(pipe([[-w, y - 0.006, z + 0.022], [0, y + 0.004, z], [w, y - 0.006, z + 0.022]], 0.0048, { seg: N(4, 2), sides: 3 }), { bone: 'ft' + S, color: '#6b533c' });
      for (const d of [-1, 1]) cl(pipe([[0, 0.150, -0.045], [d * 0.038, 0.166, -0.062], [d * 0.050, 0.128, -0.080]], [0.005, 0.005, 0.003], { seg: N(4, 3), sides: 3 }), { bone: 'ft' + S, color: '#6b533c' });
    } else {
    cl(blob(0.076, 0.058, 0.142, { e1: 2.4, e2: 2.3, w: N(11, 7), h: N(7, 5), deform: ([x, y, z]) => { const f = smooth(-0.02, -0.142, z); return [x * (1 - 0.35 * f * f) + 0.006 * Math.sin(z * 30), y * (z < 0 ? 1.05 - 0.35 * f : 0.72) + 0.052 * f * f * f, z - 0.028 * f]; } }).translate(0, 0.062, -0.042), clog); cl(blob(0.056, 0.022, 0.040, { e1: 4, e2: 3, w: 8, h: 3 }).translate(0, 0.016, 0.055), clog); cl(blob(0.060, 0.020, 0.040, { e1: 4, e2: 3, w: 8, h: 3 }).translate(0, 0.014, -0.075), clog);
    cl(blob(0.047, 0.010, 0.050, { w: N(9, 6), h: 3 }).translate(0, 0.106, 0.012), { bone: 'ft' + S, color: SOOT });
    for (const [z0, y1] of [[-0.075, 0.13], [-0.025, 0.155]]) cl(pipe([[0.072, 0.05, z0], [0.055, 0.115, z0 + 0.01], [0, y1 - 0.012, z0 + 0.03], [-0.055, 0.115, z0 + 0.01], [-0.072, 0.05, z0]], 0.0075, { seg: N(6, 4), sides: 3 }), { bone: 'ft' + S, color: '#b9a985' }); for (const d of [-1, 1]) cl(pipe([[0, 0.143, -0.05], [d * 0.045, 0.165, -0.075], [d * 0.060, 0.125, -0.085], [d * 0.072, 0.075, -0.10]], [0.007, 0.007, 0.006, 0.003], { seg: N(5, 3), sides: 3 }), { bone: 'ft' + S, color: '#b9a985' }); // tied on with parcel string
    }
  }
  return [wholeFace(lean(b.build())), q ? wholeFace(lean(q.build())) : null];
}
// The far versions weld together any points that share a small cell and a bone. The torn hole, the plate and the grate are his face at a distance, so
// their points each carry a different bone in a slot with no weight (the real one moves along), and nothing of them is ever welded.
function wholeFace(g) {
  const P = g.attributes.position.array, B = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, S = g.attributes.aSurf, pot = SUET_RIG.findIndex(d => d[0] === 'pot'), door = SUET_RIG.findIndex(d => d[0] === 'door'), n = SUET_RIG.length, seen = {}, cell = (i) => Math.round(P[i] / 0.0834);
  for (let i = 0; i < P.length / 3; i++) {
    const b = B[i * 4], y = P[i * 3 + 1] - PY, z = P[i * 3 + 2] - PZ, a = Math.atan2(P[i * 3], -z);
    if (W[i * 4] < 0.99 || !(b === pot && z < 0 && y > 0.06 && y < 0.45 && a > -0.75 && a < 0.6 || b === door && S && S.getX(i) > 3)) continue;
    B[i * 4 + 2] = b; W[i * 4 + 2] = 1; W[i * 4] = W[i * 4 + 1] = 0; const q = cell(i * 3) + ',' + cell(i * 3 + 1) + ',' + cell(i * 3 + 2); B[i * 4] = (seen[q] = (seen[q] ?? -1) + 1) % n;
  } return g;
}
const OVEN_I = OVEN_M.clone().invert();

// ------------------------------------------------------------ under the pot: an old man, carved, who has been crying in the dark. x, y in metres from the head centre
const RX = 0.176, RY = 0.235, RZ = 0.19, EY = [0.066, 0.022, -0.128];
const eyeD = (x, y) => Math.hypot((Math.abs(x) - EY[0]) / 0.050, (y - EY[1] + (Math.abs(x) - EY[0]) * 0.32) / 0.036); // sockets that slope down and out: he was always going to look sorry
function relief(x, y) {
  const ax = Math.abs(x), e = eyeD(x, y); let d = 0;
  d -= 0.030 * (1 - smooth(0.55, 1.15, e)); d += 0.010 * gs(ax - 0.066, 0.036) * gs(y + 0.024 + (ax - 0.066) * 0.35, 0.009) - 0.005 * gs(ax - 0.066, 0.04) * gs(y + 0.040 + (ax - 0.066) * 0.35, 0.008); // bags under the eyes
  d += 0.020 * gs(ax - 0.066, 0.042) * gs(y - (0.080 - 0.42 * (ax - 0.055)), 0.017);                                              // brows, raised in the middle
  d += (0.018 * smooth(0.08, 0.03, y) + 0.040 * smooth(0.04, -0.035, y)) * (1 - smooth(-0.050, -0.085, y)) * gs(x, lerp(0.016, 0.034, smooth(0.035, -0.04, y))) + 0.013 * gs(ax - 0.031, 0.013) * gs(y + 0.050, 0.016); // a big soft nose
  d += 0.020 * gs(ax - 0.108, 0.036) * gs(y + 0.045, 0.030) + 0.018 * gs(ax - 0.115, 0.034) * gs(y + 0.142, 0.036) - 0.014 * gs(ax - 0.085 - (y + 0.08) * -0.4, 0.012) * gs(y + 0.095, 0.05);        // cheeks that have slid
  d += 0.020 * gs(x, 0.042) * gs(y + 0.205, 0.022) - 0.011 * gs(ax - 0.15, 0.03) * gs(y - 0.075, 0.05);
  for (const h of [0.122, 0.148, 0.172]) d -= 0.0045 * gs(y - h - 0.010 * Math.cos(x * 38), 0.0045) * smooth(0.12, 0.05, ax);
  return d;
}
function headPt(a, y, cut = 1) {
  const yn = clamp(y / RY, -0.999, 0.999), c = Math.pow(1 - yn * yn, y > 0 ? 0.40 : 0.44), low = clamp(-y / RY, 0, 1);
  const x = RX * c * Math.sin(a) * (1 + 0.10 * gs(y + 0.12, 0.08) - 0.02 * smooth(0.02, 0.2, y) - 0.16 * low ** 4), z = -RZ * c * Math.cos(a) * (Math.cos(a) < 0 ? 1.05 : 1);
  return [x, y, z - (cut ? relief(x, y) * smooth(-0.1, 0.5, Math.cos(a)) * smooth(0, 0.25, c) : 0)];
}
const faceZ = (x, y) => { let a = 0; for (let i = 0; i < 9; i++) { const p = headPt(a, y); a += clamp((x - p[0]) / 0.15, -0.4, 0.4); } return headPt(a, y)[2]; };
const cdf = (n, lo, hi, f) => { const M = 300, s = [0]; for (let i = 1; i <= M; i++) s.push(s[i - 1] + f(lerp(lo, hi, (i - 0.5) / M))); return Array.from({ length: n + 1 }, (_, j) => { const w = j / n * s[M]; let i = 1; while (i < M && s[i] < w) i++; return lerp(lo, hi, (i - 1 + (w - s[i - 1]) / (s[i] - s[i - 1])) / M); }); };
const FACE_V = 0.25; // the bottom quarter of the picture holds swatches: glass eye, white hair, skin, dark
function swatch(g, i, sx = 1, sy = 1) { const U = g.attributes.uv; let mu = 0, mv = 0; for (let k = 0; k < U.count; k++) { mu = Math.max(mu, U.getX(k)); mv = Math.max(mv, U.getY(k)); } for (let k = 0; k < U.count; k++) U.setXY(k, (i + 0.08 + 0.84 * U.getX(k) / mu * sx) / 4, 0.02 + 0.20 * U.getY(k) / mv * sy); return g; }
function faceGeo(D) {
  const b = new Builder(SUET_RIG), N = (n, m = 3) => Math.max(m, Math.round(n * D)), O = [HC[0], HC[1], HC[2]], jawSkin = (x, y, z) => ['head', 'jaw', z < HC[2] + 0.05 ? smooth(-0.105, -0.145, y - HC[1]) : 0];
  const nu = N(32, 18), nv = N(34, 18), A = cdf(nu, -PI, PI, a => 1 + 3.2 * gs(a, 0.75)), Y = cdf(nv, -0.2345, 0.2345, y => 1 + 1.3 * gs(y - 0.01, 0.07) + 0.5 * gs(y - 0.145, 0.04));
  const g = surface(nu, nv, (u, v) => headPt(A[Math.round(u * nu)], Y[Math.round(v * nv)])), P = g.attributes.position, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), back = P.getZ(i) > 0.02; U.setXY(i, clamp((back ? Math.sign(x || 1) * (0.5 - Math.abs(x) * 0.6) : x / 0.42) * 0.98 + 0.5, 0.01, 0.99), FACE_V + (1 - FACE_V) * clamp(y / 0.5 + 0.5, 0.01, 0.99)); }
  b.add(g, { p: O, skin: jawSkin, color: '#ffffff' });
  for (const k of [-1, 1]) {
    b.add(swatch(blob(0.022, 0.066, 0.042, { w: N(10, 6), h: N(9, 6), deform: ([x, y, z]) => [x + k * 0.012 * smooth(0.0, 0.045, z) - (Math.hypot(y / 0.066, z / 0.042) < 0.6 ? k * 0.012 : 0), y, z * (1 - 0.25 * smooth(0, -0.066, y))] }), 2), { bone: 'head', color: '#d8c0ae', p: [k * 0.178, HC[1] - 0.012, HC[2] + 0.018], r: [0.1, k * 0.5, k * -0.14] }); // ears, for listening
    const E = [k * EY[0], HC[1] + EY[1], HC[2] + faceZ(EY[0], EY[1]) + 0.029], eg = blob(0.037, 0.037, 0.037, { w: N(12, 8), h: N(9, 6) }), ep = eg.attributes.position, eu = eg.attributes.uv; for (let i = 0; i < ep.count; i++) eu.setXY(i, (0.5 + ep.getX(i) / 0.037 * 0.46) / 4, 0.02 + 0.20 * (0.5 + ep.getY(i) / 0.037 * 0.48)); b.add(eg, { bone: 'head', color: '#ffffff', p: E });
    b.add(swatch(surface(N(12, 8), 4, (u, v) => { const a = lerp(-1.6, 1.6, u), e = lerp(1.5, 0.02, v), r = 0.0415; return [E[0] + Math.sin(a) * Math.cos(e) * r * 1.1, E[1] + Math.sin(e) * r - k * Math.sin(a) * 0.012 * v, E[2] - Math.cos(a) * Math.cos(e) * r]; }, { closed: false }), 2), { bone: 'ld' + (k < 0 ? 'L' : 'R'), color: '#e6d6cb', paint: (x, y, z, c) => c.multiplyScalar(y < E[1] + 0.007 ? 0.40 : 0.92) });
    for (let i = 0; i < 4; i++) { const s = i / 3, x0 = 0.026 + s * 0.055, y0 = 0.092 - s * 0.030, x1 = x0 + 0.040, y1 = y0 - 0.020 - 0.010 * i; b.add(swatch(tube([[k * x0, HC[1] + y0, HC[2] + faceZ(x0, y0) + 0.004], [k * lerp(x0, x1, 0.5), HC[1] + lerp(y0, y1, 0.4) + 0.010, HC[2] + faceZ(lerp(x0, x1, 0.5), y0 - 0.01) - 0.012], [k * x1, HC[1] + y1, HC[2] + faceZ(x1, y1) - 0.010]], [0.009, 0.0125, 0.002], { seg: 4, sides: 5 }), 1), { bone: 'head', color: '#cfc8ba' }); } // eyebrows
    for (let i = 0; i < 5; i++) { const x0 = 0.006 + 0.010 * i, dn = 0.085 - 0.010 * i, wx = 0.085 + 0.012 * i, yb = -0.072 - 0.004 * i; b.add(swatch(tube([[k * x0, HC[1] + yb, HC[2] + faceZ(0.01, -0.085) - 0.016 + 0.006 * i], [k * (x0 + 0.030), HC[1] + yb - 0.014, HC[2] + faceZ(0.05, -0.09) - 0.030 + 0.004 * i], [k * wx * 0.92, HC[1] + yb - dn * 0.55, HC[2] + faceZ(0.09, -0.11) - 0.022], [k * (wx + 0.006), HC[1] + yb - dn - 0.022, HC[2] + faceZ(0.105, -0.17) - 0.012]], [0.013, 0.021, 0.016, 0.002], { seg: N(6, 4), sides: 5 }), 1), { skin: () => ['head', 'jaw', 0.25], color: i % 2 ? '#c6beb0' : '#d5cebf' }); } // a moustache that has given up
    for (let i = 0; i < 4; i++) { const z = 0.02 + i * 0.042, y0 = 0.075 - i * 0.012; b.add(swatch(tube([[k * (0.155 - i * 0.012), HC[1] + y0 + 0.02, HC[2] + z], [k * (0.186 - i * 0.012), HC[1] + y0 - 0.02, HC[2] + z + 0.014], [k * (0.196 - i * 0.010), HC[1] + y0 - 0.085, HC[2] + z + 0.034], [k * (0.176 - i * 0.004), HC[1] + y0 - 0.15 - 0.01 * i, HC[2] + z + 0.036]], [0.014, 0.022, 0.018, 0.003], { seg: 5, sides: 5 }), 1), { bone: 'head', color: i % 2 ? '#a39b8e' : '#c9c2b3' }); } // hair pressed flat by a hundred years of pot
  }
  for (let i = 0; i < 3; i++) { const a = -0.5 + i * 0.32, q = s => { const p = headPt(lerp(-0.9, 0.75, s) + a * 0.4, lerp(0.17, 0.205, Math.sin(s * PI)) + 0.012 * i, 0); return [p[0] * 1.02, HC[1] + p[1] * 1.03, HC[2] + p[2] * 1.03]; }; b.add(swatch(tube([q(0), q(0.35), q(0.7), q(1)], [0.002, 0.0038, 0.0032, 0.0006], { seg: 7, sides: 3 }), 1), { bone: 'head', color: '#bdb5a6' }); } // three hairs, combed over
  b.add(swatch(blob(0.040, 0.010, 0.012, { w: 10, h: 4 }), 3), { bone: 'jaw', color: '#ffffff', p: [0, HC[1] - 0.128, HC[2] + faceZ(0, -0.128) + 0.007] }); b.add(swatch(blob(0.029, 0.009, 0.013, { w: 9, h: 5, deform: ([x, y, z]) => [x, y + 6 * x * x * 0.8, z] }), 2), { bone: 'jaw', color: '#b5988a', p: [0, HC[1] - 0.146, HC[2] + faceZ(0, -0.146) + 0.004] }); // a lip that trembles
  b.add(swatch(loft([{ y: 1.96, rx: 0.10, z: -0.21 }, { y: 2.05, rx: 0.082, z: -0.25 }, { y: 2.15, rx: 0.088, z: -0.28 }], { seg: N(11, 7), capA: false, capB: false }), 2), { bone: 'neck', color: '#a98f7e' });
  return lean(b.build());
}
let faceTex = null;
function faceMap() {
  if (faceTex) return faceTex;
  const W = 512, H = 768, F = H * (1 - FACE_V), c = makeCanvas(W, H), g = c.getContext('2d'), R = seeded(1926), X = x => (x / 0.42 * 0.98 + 0.5) * W, Y = y => (0.5 - y / 0.5) * F, sx = W / 0.42, sy = F / 0.5; g.lineCap = g.lineJoin = 'round';
  g.fillStyle = '#b99a84'; g.fillRect(0, 0, W, H);
  g.save(); g.beginPath(); g.rect(0, 0, W, F); g.clip();
  for (let i = 0; i < 380; i++) { const x = (R() - 0.5) * 0.42, y = (R() - 0.5) * 0.5, v = R(); g.strokeStyle = v < 0.45 ? `rgba(222,200,178,${0.05 + R() * 0.14})` : v < 0.8 ? `rgba(150,112,94,${0.04 + R() * 0.09})` : `rgba(104,72,62,${0.03 + R() * 0.08})`; g.lineWidth = 4 + R() * 14; g.beginPath(); g.moveTo(X(x), Y(y)); g.quadraticCurveTo(X(x + x * 0.10), Y(y - 0.02), X(x * 1.06), Y(y - 0.03 - R() * 0.04)); g.stroke(); }
  const wash = (x, y, rx, ry, rgb, a, hard = 0) => { g.save(); g.translate(X(x), Y(y)); g.scale(rx * sx, ry * sy); const q = g.createRadialGradient(0, 0, hard, 0, 0, 1); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  const line = (pts, w, style) => { g.strokeStyle = style; for (let i = 1; i < pts.length; i++) { g.lineWidth = w * (pts[i][2] ?? 1); g.beginPath(); g.moveTo(X(pts[i - 1][0]), Y(pts[i - 1][1])); g.lineTo(X(pts[i][0]), Y(pts[i][1])); g.stroke(); } };
  // soot off the pot: everything above the line where the rim sat, and a green ring where copper has been weeping on him
  for (let i = 0; i < 90; i++) wash((R() - 0.5) * 0.44, 0.15 + R() * 0.12, 0.03 + R() * 0.05, 0.02 + R() * 0.04, '46,36,36', 0.15 + R() * 0.18); for (let i = 0; i < 70; i++) { const x = (i / 69 - 0.5) * 0.42; wash(x, 0.128 + 0.012 * Math.cos(x * 9) + (R() - 0.5) * 0.006, 0.014, 0.006 + R() * 0.008, '78,112,98', 0.35 + R() * 0.3); }
  for (let i = 0; i < 60; i++) { const x = (R() - 0.5) * 0.4; wash(x, (R() - 0.5) * 0.44, 0.02 + R() * 0.03, 0.02 + R() * 0.04, '58,42,40', (0.08 + R() * 0.16) * (0.5 + Math.min(1, Math.abs(x) * 9) * 0.8)); }
  wash(0, -0.040, 0.050, 0.036, '158,66,56', 0.75); wash(0, -0.05, 0.02, 0.014, '196,104,86', 0.6);
  for (const d of [-1, 1]) {
    wash(d * 0.110, -0.048, 0.055, 0.040, '160,72,60', 0.7); wash(d * 0.066, 0.016, 0.068, 0.052, '70,42,46', 0.78); wash(d * 0.066, -0.026, 0.042, 0.012, '122,62,62', 0.6); wash(d * 0.17, 0.02, 0.05, 0.2, '66,48,46', 0.42); wash(d * 0.10, -0.115, 0.022, 0.06, '84,56,50', 0.45);
    for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.26; line([[d * (0.108 + 0.004 * i), 0.018 + 0.03 * Math.sin(a)], [d * 0.128, 0.014 + 0.05 * Math.sin(a)], [d * (0.148 + 0.004 * (i % 2)), 0.006 + 0.085 * Math.sin(a), 0.5]], 2.2, 'rgba(70,42,38,0.6)'); } // laugh lines. He used to
    for (const [s, w, l] of [[0.052, 0.011, 0.15], [0.080, 0.008, 0.11]]) for (let i = 0; i < 16; i++) wash(d * (s + 0.010 * (i / 16) + 0.003 * Math.sin(i * 0.8)), -0.018 - l * i / 16, w * (1 - 0.5 * i / 16), 0.010, '226,204,184', 0.42); // clean tracks, where the soot has been washed off
    line([[d * 0.030, -0.052], [d * 0.055, -0.075], [d * 0.082, -0.112], [d * 0.088, -0.150, 0.4]], 3.2, 'rgba(74,44,40,0.65)');
  }
  for (const h of [0.122, 0.148, 0.172]) line(Array.from({ length: 19 }, (_, i) => { const x = (i / 18 - 0.5) * 0.2; return [x, h + 0.010 * Math.cos(x * 38) + (R() - 0.5) * 0.002, 0.4 + 0.6 * Math.sin(i / 18 * PI)]; }), 3, 'rgba(64,38,36,0.62)');
  for (let i = 0; i < 260; i++) { const x = (R() - 0.5) * 0.26, y = -0.13 - R() * 0.11; g.strokeStyle = `rgba(${R() < 0.6 ? '216,208,192' : '70,58,54'},${0.25 + R() * 0.4})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + (R() - 0.5) * 0.003), Y(y - 0.005)); g.stroke(); } // stubble
  const crack = (x, y, a, n, w) => { const p = [[x, y, 1]]; for (let k = 0; k < n; k++) { a += (R() - 0.5) * 0.7; const l = 0.007 + R() * 0.007; x += Math.cos(a) * l; y += Math.sin(a) * l; p.push([x, y, 1 - k / n * 0.8]); } g.save(); g.translate(1.6, 1.4); line(p, w, 'rgba(232,212,190,0.5)'); g.restore(); line(p, w, 'rgba(30,18,18,0.9)'); };
  crack(0.075, 0.235, -1.75, 11, 3.2); crack(0.066, 0.17, -2.6, 5, 2); crack(-0.15, -0.03, -1.2, 7, 2.6); // the wood has split with the heat
  g.restore();
  // swatches
  const S = W / 4, y0 = F, hh = H - F; g.save(); g.translate(0, y0);
  g.fillStyle = '#cfc4ae'; g.fillRect(0, 0, S, hh); { const cx = S / 2, cy = hh * (1 - (0.02 + 0.10) / 0.25), rr = S * 0.46; const q = g.createRadialGradient(cx, cy, rr * 0.3, cx, cy, rr); q.addColorStop(0, 'rgba(206,196,176,0)'); q.addColorStop(1, 'rgba(150,70,60,0.85)'); g.fillStyle = q; g.fillRect(0, 0, S, hh); g.lineWidth = 1.2; for (let i = 0; i < 16; i++) { const a = R() * TAU; g.strokeStyle = 'rgba(150,50,44,0.55)'; g.beginPath(); g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); g.lineTo(cx + Math.cos(a + 0.2) * rr * 0.6, cy + Math.sin(a + 0.2) * rr * 0.6); g.stroke(); }
    g.fillStyle = '#5d6f7a'; g.beginPath(); g.arc(cx, cy, rr * 0.50, 0, TAU); g.fill(); g.fillStyle = '#97a6aa'; g.beginPath(); g.arc(cx, cy, rr * 0.43, 0, TAU); g.fill(); g.fillStyle = 'rgba(70,84,92,0.75)'; g.beginPath(); g.arc(cx, cy, rr * 0.17, 0, TAU); g.fill(); g.fillStyle = 'rgba(222,228,222,0.45)'; g.beginPath(); g.arc(cx, cy, rr * 0.36, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx - rr * 0.18, cy - rr * 0.22, rr * 0.10, 0, TAU); g.fill(); } // clouded. He has not seen a thing since 1926
  g.fillStyle = '#c9c2b4'; g.fillRect(S, 0, S, hh); for (let i = 0; i < 120; i++) { const y = R() * hh; g.strokeStyle = R() < 0.5 ? `rgba(90,82,76,${0.2 + R() * 0.4})` : `rgba(240,234,222,${0.2 + R() * 0.4})`; g.lineWidth = 1 + R() * 2; const x = S + R() * S; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (R() - 0.5) * 12, hh); g.stroke(); }
  g.fillStyle = '#b99a84'; g.fillRect(S * 2, 0, S, hh); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '150,96,80' : '214,190,168'},${0.1 + R() * 0.15})`; g.beginPath(); g.arc(S * 2 + R() * S, R() * hh, 4 + R() * 12, 0, TAU); g.fill(); }
  g.fillStyle = '#1a0a0a'; g.fillRect(S * 3, 0, S, hh); g.restore();
  faceTex = new THREE.CanvasTexture(c); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 4; return kept(faceTex);
}

// ------------------------------------------------------------ fire. Parts marked FIRE burn as hard as uHeat.x says, and light the sacking and leather round the oven; uHeat.y is how far the door stands open
function flames(mat, heat = { value: new THREE.Vector2(0.4, 0) }) {
  const hook = mat.onBeforeCompile, key = mat.customProgramCacheKey; mat.customProgramCacheKey = () => key() + 'stove';
  mat.onBeforeCompile = (sh, r) => { hook(sh, r); sh.uniforms.uHeat = heat;
    sh.fragmentShader = sh.fragmentShader.replace('uniform float uLit,', 'uniform vec2 uHeat; uniform float uLit,').replace('diffuseColor.rgb * vSurf.x;', 'diffuseColor.rgb * (vSurf.x > 2.9 ? (vSurf.x - 3.0) * uHeat.x : vSurf.x);')
      .replace('float roughnessFactor = vSurf.y;', `if (abs(vSurf.w - 2.0) < 0.4 || abs(vSurf.w - 5.0) < 0.4) { vec3 q = vObj; float sx = q.x + q.z; // a hundred years of suppers: blotches, and runs that dried where they stopped
          float bl = sin(sx * 19.0 + sin(q.y * 13.0) * 2.1) * sin(q.y * 11.0 + sin(sx * 27.0) * 1.7), rn = smoothstep(0.80, 0.97, sin(sx * 37.0 + sin(q.y * 4.0) * 1.3 + sin(sx * 5.0) * 4.0)) * smoothstep(-0.2, 0.7, sin(q.y * 3.7 + sin(sx * 9.0) * 3.0));
          diffuseColor.rgb *= 0.90 + 0.17 * bl; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.030, 0.014, 0.010), 0.55 * rn + 0.22 * smoothstep(0.45, 0.9, -bl)); }
        float roughnessFactor = vSurf.y;`)
      .replace('if (uBurn > 0.001)', `{ vec3 hd = vObj - vec3(${OVEN.x.toFixed(3)}, ${OVEN.y.toFixed(3)}, ${(OVEN.z - 0.12).toFixed(3)}); float h2 = dot(hd, hd); outgoingLight += diffuseColor.rgb * vec3(1.0, 0.36, 0.09) * uHeat.x * (exp(-h2 * 16.0) * 0.55 + exp(-h2 * 3.2) * uHeat.y * 0.9); }
        if (uBurn > 0.001)`); }; return heat;
}

// ------------------------------------------------------------ scratch space: nothing is allocated while he moves
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
const _a = V(), _b = V(), _c = V(), _d = V(), _u = V(), _f = V(), _n = V(), _s = V(), _DOWN = V(0, -1, 0);
const basis = (m, f, n) => { _n.copy(n).addScaledVector(f, -n.dot(f)); if (_n.lengthSq() < 1e-6) _n.set(f.z, 0, -f.x); _n.normalize(); _c.crossVectors(f, _n); return m.makeBasis(f, _n, _c); };

const MODES = ['idle', 'listen', 'walk', 'chase', 'charge', 'stunned', 'sit', 'unmasked', 'throw', 'shrug', 'lunge', 'grab', 'hold', 'reel'];
const POSE = 1 / 8, SETTLE = 1 / 12, isScare = (m) => m === 'lunge' || m === 'grab';

export function createSuet({ quality = 2 } = {}) {
  const c = new Character(2.78), D = [0.5, 0.74, 0.92][clamp(quality | 0, 0, 2)]; c.kind = 'suet'; c.releaseTime = 0.55;
  const rig = new Rig(SUET_RIG), B = rig.by, bones = rig.bones, ix = rig.index, P = new Poser(rig, 13);
  const mat = c.use(bodyMaterial({ side: THREE.DoubleSide, flow: true, wave: 0.02, rim: 0x9fb4e6, rimAmt: 0.28 })), heat = flames(mat);
  const pics = suetPics(), [plain, cloth] = cached((pics ? 'suetpic:' : 'suet:') + D, () => suetGeo(D, pics)), mesh = skinned(plain, rig, mat); c.body.add(mesh);
  const cm = pics && c.use(suetMaterial({ rim: 0x9fb4e6, rimAmt: 0.2 })); if (pics) { flames(cm, heat); const m = skinnedShare(cloth, mesh, cm); m.castShadow = true; c.body.add(m); }
  const fm = c.use(hookMaterial(new THREE.MeshStandardMaterial({ map: faceMap(), vertexColors: true, emissive: 0xfff0e0, emissiveMap: faceMap(), emissiveIntensity: 0.10, roughness: 0.75, metalness: 0, side: THREE.DoubleSide }), { softSkin: 0.8, softAll: 1, rim: 0x9fb4e6, rimAmt: 0.05 }));
  const face = skinnedShare(cached('suetface:' + D, () => faceGeo(D)), mesh, fm); face.castShadow = true; face.visible = false; c.body.add(face);
  const cleaver = createCleaver(); c.use(cleaver.material); cleaver.position.set(-0.075, -0.225, -0.05); cleaver.rotation.set(-PI / 2 - 0.12, 0, 0); cleaver.rotateY(PI / 2); B.haR.add(cleaver);
  const glow = halo(0xff7a26, 1.5, 0); glow.visible = false; B.belly.add(glow); glow.position.set(OVEN.x, OVEN.y - rig.rest.belly.y, OVEN.z - 0.16 - rig.rest.belly.z); c.own.push(glow.material);
  const hb = B.head, dy = HC[1] - rig.rest.head.y, dz = HC[2] - rig.rest.head.z;
  c.anchor('head', hb, 0, dy, dz); c.anchor('face', hb, 0, dy - 0.03, dz - 0.36); c.anchor('cleaver', B.haR, 0, -0.24, -0.25); c.anchor('pot', B.pot, 0, 0.3, 0); c.anchor('oven', B.belly, OVEN.x, OVEN.y - rig.rest.belly.y, OVEN.z - rig.rest.belly.z); c.anchor('handL', B.fiL, 0, -0.1, 0); c.anchor('handR', B.fiR, 0, -0.1, 0);

  // ---------------------------------------------------------- bookkeeping
  const M = bones.map(() => new THREE.Matrix4()), par = SUET_RIG.map(d => d[1] === null ? -1 : ix[d[1]]);
  const fk = (i) => { bones[i].updateMatrix(); return par[i] < 0 ? M[i].copy(bones[i].matrix) : M[i].multiplyMatrices(M[par[i]], bones[i].matrix); };
  const BODY = ['root', 'hips', 'spine', 'chest', 'neck'].map(n => ix[n]), rest = (x, y, n) => new THREE.Matrix4().copy(basis(_m, V(x, y, 0).normalize(), n)).transpose();
  const limb = (k, a, b, d, A, E, W, hx, foot) => ({ k, a: ix[a], b: ix[b], d: ix[d], L1: len2(A, E), L2: len2(E, W), pos: V(), q: new THREE.Quaternion(), pole: V(0, 0, 1), tp: V(), tq: new THREE.Quaternion(), tn: V(), r1: rest(k * (E[0] - A[0]), E[1] - A[1], V(hx, 0, 0)), r2: rest(k * (W[0] - E[0]), W[1] - E[1], V(hx, 0, 0)), r3: rest(0, -1, V(-k, 0, 0)), foot });
  const AR = limb(1, 'shR', 'elR', 'haR', SH, EL, WR, 1), AL = limb(-1, 'shL', 'elL', 'haL', SH, EL, WR, 1), LR = limb(1, 'thR', 'knR', 'ftR', HP, KN, FT, -1), LL = limb(-1, 'thL', 'knL', 'ftL', HP, KN, FT, -1);
  // where a hand should go: wrist, finger direction, palm direction, elbow direction. fr: 0 model, 1 chest, 2 pot, 3 belly. Written for the right hand, mirrored for the left
  function hand(A, fr, x, y, z, fx, fy, fz, nx, ny, nz, qx, qy, qz) {
    const k = A.k; A.tp.set(x * k, y, z); _f.set(fx * k, fy, fz).normalize(); _u.set(nx * k, ny, nz).normalize(); A.tn.set(qx * k, qy, qz).normalize();
    if (fr) { const m = M[fr === 1 ? ix.chest : fr === 2 ? ix.pot : ix.belly]; A.tp.applyMatrix4(m); _f.transformDirection(m); _u.transformDirection(m); }
    A.tq.setFromRotationMatrix(_m.multiplyMatrices(basis(_m, _f, _u), A.r3));
  }
  const foot = (A, x, y, z, pitch = 0, yaw = 0, out = 0.5) => { A.tp.set(x * A.k, y + FT[1], z); A.tq.setFromEuler(_e.set(pitch, yaw * -A.k, 0, 'YXZ')); A.tn.set(out * A.k, 0.15, -1).normalize(); };
  function solve(A, k) { // two bones to a point, the joint toward the pole
    A.pos.lerp(A.tp, k); A.q.slerp(A.tq, k); A.pole.lerp(A.tn, k).normalize(); const { L1, L2 } = A, a = bones[A.a], b = bones[A.b], d3 = bones[A.d], pm = M[par[A.a]];
    _a.copy(a.position).applyMatrix4(pm); _d.copy(A.pos).sub(_a); const d = clamp(_d.length(), 0.14, (L1 + L2) * 0.9985); _d.normalize(); const c1 = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), s1 = Math.sqrt(1 - c1 * c1);
    _u.copy(A.pole).addScaledVector(_d, -A.pole.dot(_d)); if (_u.lengthSq() < 1e-5) _u.set(0, 0, 1); _u.normalize(); _f.copy(_d).multiplyScalar(c1).addScaledVector(_u, s1).normalize(); _b.copy(_a).addScaledVector(_f, L1); _d.multiplyScalar(d).add(_a).sub(_b).normalize();
    const nx = _u.y * _d.z - _u.z * _d.y, ny = _u.z * _d.x - _u.x * _d.z, nz = _u.x * _d.y - _u.y * _d.x; _u.set(nx, ny, nz).normalize();
    _q.setFromRotationMatrix(_m.multiplyMatrices(basis(_m, _f, _u), A.r1)); _q2.setFromRotationMatrix(pm).invert(); a.quaternion.copy(_q2).multiply(_q); fk(A.a);
    _q3.setFromRotationMatrix(_m.multiplyMatrices(basis(_m, _d, _u), A.r2)); b.quaternion.copy(_q).invert().multiply(_q3); fk(A.b); d3.quaternion.copy(_q3).invert().multiply(A.q); fk(A.d);
  }
  const grip = (S, a, b, th = 0, open = 0) => { const k = S === 'L' ? 1 : -1; P.rot('fi' + S, open * -0.15, 0, k * a); P.rot('fm' + S, 0, 0, k * b); P.rot('tb' + S, open * 0.5, 0, k * th); };
  // things on hooks: they hang from the room, not from him
  const hang = (bone, wx, wz, lim) => ({ i: ix[bone], d: V(0, -1, 0), v: V(), wx, wz, lim, w: 60 + 40 * hash(ix[bone], 1, 1) });
  const HANG = [hang('ap1', 0, -0.05, 1), hang('ap2', 0, 0.02, 1), hang('lad', -0.05, 0, 1), hang('sp1', 0, -0.04, 1), hang('sp2', 0, -0.04, 1), hang('tl1', 0.04, -0.05, 1), hang('tl2', 0, 0, 1), hang('hdl', 0, 0, 0)];

  // ---------------------------------------------------------- acting
  let first = true, lastMode = '', headP = 0, headY = 0, headR = 0, phase = 0, off = false, door = 0, fire = 0.4, fireT = 0.4, belly = 0, bellyV = 0, sag = 0, sagV = 0, lastHip = 1, hipV = 0, seat = 0, dripT = 0, dripOn = false, clock = 0, pull = 0, px = 0, py = 0, pz = 0, vWx = 0, vWz = 0, aWx = 0, aWz = 0, wind = 0; const dp = V();
  c.speed = 0;
  function act(mode, t, at, s, h) {
    const snap = first, scare = isScare(mode), br = Math.sin(t * 1.5), rnd = wob(t * 5, 3, 1), talk = clamp(s.talk || 0, 0, 1), tell = clamp(s.tell || 0, 0, 1);
    let hp = -0.17, hy = 0, hr = 0, look = 0.7, k = 0.86, turn = 5, doorT = 0, w = 0, legs = 0, hipY = -0.04; fireT = 0.42 + 0.08 * br; seat = 0; wind = 0;
    P.begin();
    const stand = (sp = 0.27, z = 0) => { foot(LR, sp, 0, -0.02 + z, 0, 0.12); foot(LL, sp, 0, -0.02 - z, 0, 0.12); };
    const step = (A, H, wide, lo, hi) => { // a thin leg goes out, and all of him arrives on it
      const om = clamp(c.speed * PI / (2 * A), lo, hi); phase += om * h; const p = phase, sn = Math.sin(p), cs = Math.cos(p);
      for (const [L, d] of [[LL, 1], [LR, -1]]) { const up = Math.max(0, cs * d); foot(L, wide - 0.05 * up, up * H, -sn * d * A - 0.04, up > 0.05 ? -0.5 * up + 0.25 * sn * d : 0.22 * Math.max(0, -sn * d), 0.1, 0.4); }
      hipY += -0.03 + 0.055 * Math.abs(cs); P.mov('hips', cs * -0.07, 0, 0); P.rot('hips', 0, sn * -0.10, cs * -0.075); P.rot('spine', 0, sn * 0.12, cs * 0.05); return [sn, cs]; };
    switch (mode) {
      case 'listen': // a hand behind the handle, as if it were an ear. When he has heard you the pot stops moving, and the fire does not
        stand(0.25, 0.03); w = at < 0.12 ? 0.35 : at < 0.3 ? 0.8 : 1; { const b = br * (1 - tell), sw = Math.sin(t * 0.7) * (1 - tell); hipY = -0.09 - 0.05 * tell + 0.008 * b; P.mov('hips', 0.02 * sw, 0, 0); P.rot('hips', -0.04, 0.10 * w, 0.05 + 0.015 * sw); P.rot('spine', -0.10 + 0.015 * b, 0.10 * w + 0.04 * sw, 0.06 * w + 0.02 * sw); P.rot('chest', -0.16 * w + 0.025 * b, 0.12, 0.06 * w); } hr = -0.42 * w + (tell > 0.05 ? 0.30 * tell : 0.05 * Math.sin(t * 0.9)); hy = 0.25 * w * (1 - tell); hp = -0.10 - 0.18 * tell; look = 0.35 + 0.6 * tell; turn = 9;
        if (tell > 0.05) { hr += (rnd - 0.5) * 0.10 * tell; fireT = 0.5 + 0.9 * tell; } hand(AL, 2, 0.52, 0.22, -0.02, -0.15, 1, -0.15, -0.35, 0.1, -1, 1, -0.7, 0.35); hand(AR, 0, 0.92, 1.02 + 0.10 * w + 0.02 * br * (1 - tell), -0.28, 0.25, -0.75, -0.6, -1, -0.1, 0.1, 1, 0.3, 0.6); grip('R', 1.0, 1.35, -0.5); grip('L', 0.18, 0.25, -0.3, 0.6); break;
      case 'walk': { // a waddle, because of everything he is carrying
        const [sn, cs] = step(0.27, 0.11, 0.25, 4.2, 9.5); P.rot('spine', -0.05); P.rot('chest', -0.10, sn * 0.05, 0); hr = cs * 0.13; hy = 0.18 * Math.sin(t * 0.7); hp = -0.05 + 0.05 * Math.abs(sn);
        hand(AR, 0, 0.93 + 0.03 * cs, 0.93 + 0.03 * Math.abs(cs), -0.12 + 0.22 * sn, 0.12, -1, -0.12 + 0.2 * sn, -1, 0, 0, 1, 0.2, 0.7); hand(AL, 0, 0.93 - 0.03 * cs, 0.93 + 0.03 * Math.abs(cs), -0.12 - 0.22 * sn, 0.16, -1, -0.12 - 0.2 * sn, -1, 0, 0.1, 1, 0.2, 0.7); grip('R', 1.0, 1.35, -0.5); grip('L', 0.4, 0.55, 0.1); break; }
      case 'chase': { // supper is getting away
        const [sn, cs] = step(0.42, 0.20, 0.24, 7, 12.6); hipY -= 0.06; P.rot('hips', -0.10); P.rot('spine', -0.14); P.rot('chest', -0.20, sn * 0.10, 0); hr = cs * 0.10 + 0.08; hp = -0.14; fireT = 0.95; wind = 0.6; turn = 8;
        hand(AR, 0, 0.84, 2.18 + 0.10 * cs, -0.10 + 0.08 * sn, -0.15, 0.95, -0.28, -0.35, -0.25, -0.9, 1, -0.2, 0.5); hand(AL, 0, 0.42 - 0.05 * sn, 1.52 + 0.07 * sn, -1.02, 0.05, 0.12, -1, -0.25, -1, -0.1, 1, -0.3, 0.2); grip('R', 1.0, 1.35, -0.5); grip('L', 0.1 + 0.2 * rnd, 0.35, -0.4, 1); doorT = 0.10 * rnd; break; }
      case 'charge': { // pot first, arms wide, and the grate roaring
        const [sn, cs] = step(0.52, 0.22, 0.27, 9, 12.6), j = (rnd - 0.5) * 0.08; hipY -= 0.12; P.mov('hips', 0, 0, 0.05); P.rot('hips', -0.18); P.rot('spine', -0.22, 0, 0); P.rot('chest', -0.24, sn * 0.12, j); P.mov('head', 0, -0.03, -0.05); hp = -0.62; hr = cs * 0.10 + j; look = 0.25; fireT = 1.35; wind = 1.6; turn = 14; doorT = 0.12 + 0.16 * rnd; k = 0.95;
        hand(AR, 0, 0.98 + 0.04 * sn, 1.18 + 0.08 * cs, -0.62, -0.10, 0.10, -1, -1, 0.1, 0, 1, 0.35, 0.4); hand(AL, 0, 0.98 - 0.04 * sn, 1.18 - 0.08 * cs, -0.62, -0.10, 0.05, -1, -1, 0.1, 0.1, 1, 0.35, 0.4); grip('R', 1.0, 1.35, -0.5); grip('L', 0.15, 0.55, -0.5, 1); break; }
      case 'stunned': { // sat down, by a wall
        const e = at < 0.13 ? 0.6 : 1, r = t * 2.4; seat = e; hipY = -0.58 * e + (at < 0.3 && at > 0.12 ? 0.05 : 0); P.mov('hips', 0, 0, 0.10); P.rot('hips', 0.10, 0, 0.03 * Math.sin(r)); P.rot('spine', 0.02, 0, 0.07 * Math.sin(r)); P.rot('chest', -0.06, 0, 0.05 * Math.sin(r)); hp = -0.10 + 0.14 * Math.cos(r); hr = 0.30 * Math.sin(r); hy = 0.12 * Math.sin(r * 0.5); look = 0; legs = 1; fireT = 0.16 + 0.1 * rnd;
        hand(AR, 0, 0.98, 0.36, -0.12, 0.75, -0.62, -0.35, -0.2, 0.8, -0.6, 1, 0.5, 0.6); hand(AL, 0, 0.96, 0.40, -0.18, 0.7, -0.66, -0.4, -0.2, 0.8, -0.6, 1, 0.5, 0.6); grip('R', 0.35, 0.4, 0, 0.6); grip('L', 0.3, 0.45, 0, 0.6); doorT = at < 0.5 ? 0.5 : 0.18; break; }
      case 'sit': { // tastes it. Shakes his head. Tastes it again
        const cyc = (t * 0.42) % 1, up = smooth(0.05, 0.2, cyc) * smooth(0.55, 0.42, cyc), no = cyc > 0.6 && cyc < 0.92 ? Math.sin((cyc - 0.6) / 0.32 * TAU * 1.5) : 0; seat = 1; hipY = -0.58; legs = 1; P.mov('hips', 0, 0, 0.10); P.rot('hips', 0.03); P.rot('spine', -0.03); P.rot('chest', -0.08 + 0.015 * br); hp = -0.12 + 0.12 * up; hy = no * 0.35; hr = 0.06; look = 0.4; fireT = 0.35;
        hand(AR, 0, lerp(0.60, 0.30, up), lerp(0.80, 1.60, up), lerp(-0.72, -0.64, up), lerp(-0.4, -0.75, up), lerp(-0.1, 0.55, up), lerp(-0.9, 0.1, up), -0.5, lerp(-0.7, 0.1, up), 0.6, 1, -0.3, 0.3); hand(AL, 0, 0.62, 0.66, -0.66, -0.35, -0.35, -0.9, -0.3, -0.9, 0.3, 1, 0, 0.4); grip('R', 0.9, 1.1, 0.1); grip('L', 0.35, 0.5); break; }
      case 'unmasked': // nobody has seen his face since 1926. Hands open in his lap, by the only warm thing there is
        seat = 1; hipY = -0.58; legs = 1; P.mov('hips', 0, 0.006 * br, 0.10); P.rot('hips', 0.02); P.rot('spine', -0.05); P.rot('chest', -0.12 + 0.02 * br, 0, 0.02); P.mov('head', 0, 0.02, 0.02); hp = -0.10 + 0.05 * Math.sin(t * 0.5); hr = 0.13 + 0.03 * Math.sin(t * 0.37); hy = 0.10 * Math.sin(t * 0.31); look = 0; doorT = 0.62 + 0.04 * br; fireT = 0.62 + 0.05 * br; turn = 2; k = 0.6;
        hand(AR, 0, 0.60, 0.60, -0.70, -0.55, 0.05, -0.85, 0.15, 1, 0.1, 1, -0.2, 0.3); hand(AL, 0, 0.60, 0.60, -0.68, -0.55, 0.05, -0.85, 0.15, 1, 0.1, 1, -0.2, 0.3); grip('R', 0.25, 0.45, 0.1, 0.3); grip('L', 0.3, 0.5, 0.1, 0.3); break;
      case 'throw': { // up on his toes, one finger out to find you, and then
        const p = at < 0.1 ? 0.4 : at < 0.5 ? 1 : 0, f = at >= 0.5 && at < 1.0 ? 1 : at >= 1.0 ? 0.4 : 0; hipY = p ? 0.0 : -0.12; P.rot('hips', 0.05 * p - 0.10 * f, -0.38 * p + 0.36 * f, 0); P.rot('spine', 0.10 * p - 0.22 * f, -0.22 * p + 0.28 * f, 0); P.rot('chest', 0.05 * p - 0.25 * f, -0.2 * p + 0.3 * f, 0.08 * p); hp = -0.05 - 0.10 * f; hr = 0.16 * p - 0.10 * f; turn = 20; k = 0.96; fireT = 0.6 + 0.6 * f; doorT = 0.2 * f; P.mov('hips', 0, 0, 0.05 * p - 0.16 * f);
        foot(LL, 0.27, p > 0.9 ? 0.06 : 0, -0.18 - 0.16 * f, p > 0.9 ? 0.3 : 0, 0.05); foot(LR, 0.27, 0, 0.12 + 0.08 * f, f ? -0.45 : 0, 0.2);
        if (f) hand(AR, 0, 0.30, f === 1 ? 1.30 : 1.0, f === 1 ? -0.98 : -0.7, -0.35, -0.35, -0.9, -0.2, -1, 0.2, 1, 0.2, 0.2); else hand(AR, 0, 0.88, 2.28, 0.28, 0.0, 0.85, 0.5, -0.4, 0.3, -0.8, 1, 0.1, -0.2); if (p) hand(AL, 0, 0.36, 1.66, -0.98, -0.05, 0.05, -1, -0.2, -1, 0, 1, -0.3, 0.2); else hand(AL, 0, 0.98, 1.05, 0.10, 0.5, -0.8, 0.2, -1, 0, 0, 1, 0, 0.7); grip('R', f ? 0.1 : 1.0, f ? 0.2 : 1.35, -0.5, f); grip('L', p ? 0.05 : 0.3, p ? 0.1 : 0.4, 0, p); break; }
      case 'shrug': { const e = at < 0.12 ? 0.6 : at < 1.45 ? 1 : at < 1.7 ? 0.4 : 0; stand(0.25); hipY = -0.03 + 0.02 * e; P.rot('chest', 0.05 * e); P.mov('shL', 0, 0.12 * e, 0); P.mov('shR', 0, 0.12 * e, 0); P.mov('head', 0, -0.06 * e, 0); hr = 0.34 * e; hp = 0.04; hy = 0.10; look = 0.3;
        hand(AR, 0, lerp(0.92, 1.02, e), lerp(0.93, 1.60, e), lerp(-0.1, -0.44, e), 0.75, lerp(-1, 0.10, e), -0.55, lerp(-1, 0.1, e), e, 0.1, 0.5, -1, 0.5); hand(AL, 0, lerp(0.92, 1.02, e), lerp(0.93, 1.60, e), lerp(-0.1, -0.44, e), 0.75, lerp(-1, 0.10, e), -0.55, lerp(-1, 0.1, e), e, 0.1, 0.5, -1, 0.5); grip('R', 0.05, 0.25, -0.2, 0.8); grip('L', 0.05, 0.25, -0.2, 0.8); break; }
      case 'lunge': { // the door bangs open. It is very warm in there, and there is a place laid
        const e = at < 0.02 ? 0.55 : 1, j = (rnd - 0.5) * 0.10, chop = at < 0.24 ? 0 : 1; hipY = -0.13 * e; P.mov('hips', 0, 0, -0.10 * e); P.rot('hips', 0.10 * e); P.rot('spine', 0.04 * e, 0, j * 0.5); P.rot('chest', -0.34 * e, 0, j); P.mov('head', 0, 0.03, -0.09 * e); hp = -0.30; hr = 0.16 + j * 2; look = 0.6; turn = 40; k = 0.97; doorT = 2.15 * e; fireT = 1.7; wind = 1.6;
        foot(LL, 0.32, 0, -0.34 * e, 0, 0.1); foot(LR, 0.32, 0, 0.22 * e, -0.4 * e, 0.2); if (chop) hand(AR, 0, 0.98, 1.70 + j, -0.76, 0.12, 0.55, -0.80, -0.7, -0.5, -0.6, 1, 0.1, 0.3); else hand(AR, 0, 0.92, 2.34, -0.22, -0.05, 0.98, 0.1, -0.35, -0.1, -0.95, 1, -0.1, 0.2); hand(AL, 0, 0.86, 1.94 - j, -0.70, -0.05, 0.75, -0.65, -0.55, -0.35, -0.8, 1, 0, 0.3); grip('R', 1.0, 1.35, -0.5); grip('L', -0.1, 0.55, -0.5, 1.3); break; }
      case 'grab': { // both hands come round from the sides, to sit you down
        const e = at < 0.02 ? 0.8 : 1, j = (rnd - 0.5) * 0.06; w = smooth(0.12, 0.5, at); hipY = -0.20 * e; P.mov('hips', 0, 0, -0.06 * e); P.rot('hips', 0.08); P.rot('spine', 0.02, 0, j * 0.5); P.rot('chest', -0.46 * e, 0, j); P.mov('head', 0, -0.02, -0.12 * e); hp = -0.42; hr = 0.12 + j * 2 - 0.24 * smooth(0.5, 0.5 + 0.15, at) * smooth(0.42, 0.6, wob(t * 3, 1, 1)); look = 0.5; turn = 40; k = 0.97; doorT = 2.3 * e; fireT = 1.7; wind = 0.9;
        foot(LL, 0.33, 0, -0.26, 0, 0.1); foot(LR, 0.33, 0, 0.10, -0.2, 0.2); for (const A of [AR, AL]) hand(A, 0, lerp(0.88, 0.50, w), 1.42 + j * A.k, lerp(-0.72, -0.98, w), lerp(-0.10, -0.55, w), 0.22, lerp(-0.95, -0.8, w), -0.95, 0.05, lerp(-0.1, 0.5, w), 1, 0.1, 0.1); grip('R', 0.15 + 0.35 * w, 0.4 + 0.4 * w, -0.4 + 0.4 * w, 1.2); grip('L', 0.15 + 0.35 * w, 0.4 + 0.4 * w, -0.4 + 0.4 * w, 1.2); break; }
      case 'hold': { // THE GRAB. One hand on your shoulder, all his weight behind it, and the cleaver going up where you can see it
        const H = s.held || {}, e = H.e || 0, o = H.slip || 0, last = H.n > 1 ? 1 - (H.left ?? 1) : 0, a = Math.sin(pull += h * (8 + 6 * e)) * (0.2 + 0.8 * e), j = (rnd - 0.5) * (0.04 + 0.08 * e), jolt = smooth(0, 0.07, at) * smooth(0.34, 0.12, at), up = smooth(0.15, 0.6, at); hipY = -0.16 - 0.05 * e; P.mov('hips', 0.04 * a, 0, 0.40 - 0.08 * o); P.rot('hips', -0.14 + 0.1 * jolt, 0.10 + 0.05 * a, 0.03 * a); P.rot('spine', -0.16 - 0.05 * o, 0.10 + 0.08 * a, j); P.rot('chest', -0.26, 0.14 + 0.08 * a, 0.05 * a + j); hp = -0.36 + 0.1 * e; hr = 0.16 * a + j * 2; look = 0; turn = 14; doorT = 0.35 + 0.35 * up + 0.2 * rnd; fireT = 1.2 + 0.4 * up; k = 0.96;
        foot(LL, 0.36, 0, 0.10, 0, 0.1); foot(LR, 0.38, 0, 0.56, -0.3, 0.3); hand(AR, 0, lerp(0.84, 0.92, up), lerp(1.7, 2.34 - 0.35 * last, up) + 0.05 * a, lerp(-0.4, -0.16 - 0.3 * last, up), -0.05, 0.98, 0.1 - 0.5 * last, -0.35, -0.1, -0.95, 1, -0.1, 0.2);
        if (H.L) { const R = c.root.position, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), dx = H.L.x - R.x, dz = H.L.z - R.z; hand(AL, 0, -(dx * cy - dz * sy) + 0.03, H.L.y - R.y + 0.11 + 0.03 * o, dx * sy + dz * cy + 0.13 + 0.14 * o, 0.1, -0.35, -0.92, 0.05, -0.92, 0.36, 1, 0.3, 0.5); } else hand(AL, 0, 0.42, 1.52, -1.02, 0.05, 0.12, -1, -0.25, -1, -0.1, 1, -0.3, 0.2); grip('R', 1.0, 1.35, -0.5); grip('L', 0.45, 0.75, 0.3, 0.8); break; }
      case 'reel': { // his hand is empty. He pats the air for you, twice, and then he listens
        const T1 = Math.max(0.7, s.rl || 2), f = smooth(0, 0.1, at) * smooth(0.55, 0.24, at), up = smooth(T1 - 0.45, T1 - 0.05, at), b = smooth(0.25, 0.6, at) * (1 - up), pat = Math.sin(at * 9) * b; stand(0.3, 0.05); hipY = -0.06 - 0.10 * b; P.mov('hips', 0.05 * Math.sin(at * 9) * f, 0, 0.20 * f); P.rot('hips', 0.16 * f, 0.12 * b, 0.05 * f); P.rot('spine', 0.20 * f - 0.10 * b, 0.16 * b, 0.04 * pat); P.rot('chest', 0.16 * f - 0.22 * b - 0.15 * up, 0.12 * b, 0); hp = 0.25 * f - 0.4 * b - 0.1 * up; hr = 0.3 * f + 0.12 * pat; hy = 0.4 * Math.sin(at * 4.5) * b; look = up * 0.7; turn = 12; doorT = 0.7 * f + 0.1; fireT = 0.5 + 0.8 * f + 0.6 * up;
        hand(AR, 0, lerp(0.95, 1.06, f), lerp(1.05, 1.9, f), lerp(-0.2, -0.05, f), lerp(0.2, 0.6, f), lerp(-0.8, 0.7, f), -0.4, -1, 0, 0, 1, 0.2, 0.5); hand(AL, 0, lerp(0.45, 1.1, f) + 0.12 * pat, lerp(1.12, 1.85, f) + 0.09 * Math.abs(pat), lerp(-0.95, -0.35, f), lerp(0, 0.6, f), lerp(-0.15, 0.6, f), -0.9, -0.2, -1, 0.1, 1, -0.2, 0.3); grip('R', 1.0, 1.35, -0.5); grip('L', 0.05, 0.3, -0.4, 1.2); break; }
      default: { // idle: smells something. Pats the door, to see that it is keeping warm
        const cy = t % 5.2, sn = cy > 3.0 && cy < 4.0 ? [0.20, 0.02, 0.24, 0.04, 0.26, 0.26, 0.08, 0][Math.round((cy - 3) * 7)] : 0, pat = cy > 0.6 && cy < 1.9 ? [0, 1, 0, 1, 0, 0][Math.floor((cy - 0.6) * 4.6) % 6] : 0; stand(0.25, 0.015); hipY = -0.045 + 0.012 * br; P.mov('hips', 0.02 * Math.sin(t * 0.7), 0, 0); P.rot('hips', 0, 0, 0.02 * Math.sin(t * 0.7)); P.rot('spine', -0.03 + 0.012 * br - sn * 0.2); P.rot('chest', -0.12 + 0.02 * br - sn * 0.3); P.mov('head', 0, sn * 0.12, -sn * 0.25); hp = -0.19 + sn * 1.2; hr = 0.08 * Math.sin(t * 0.55) - 0.05; hy = 0.24 * Math.sin(t * 0.42);
        hand(AR, 0, 0.93, 0.90 + 0.012 * br, -0.10, 0.10, -1, -0.10, -1, 0, 0, 1, 0.2, 0.7); hand(AL, 3, 0.60, -0.24, -0.44 - 0.07 * (1 - pat), -0.85, -0.10, -0.42 + 0.2 * pat, 0.1, 0.0, 1, 1, 0.1, 0.1); grip('R', 1.0, 1.35, -0.5); grip('L', 0.15, 0.3, -0.2, 0.3); }
    }
    if (legs) { foot(LR, 0.52, 0.01, -0.56, 0.95, 0.45, 1.2); foot(LL, 0.54, 0.01, -0.53, 0.95, 0.5, 1.2); if (mode === 'stunned') { LR.tp.y += 0.03 * Math.max(0, Math.sin(t * 2.4)); } }
    if (talk > 0.02) { hr += (wob(t * 5, 5, 5) - 0.5) * 0.10 * talk; hp += 0.05 * talk * rnd; P.rot('jaw', -0.30 * talk * (0.4 + 0.6 * rnd), 0, 0); }
    P.mov('hips', 0, hipY, 0); hipV = (hipY - lastHip) / h; lastHip = hipY;
    // where he turns the pot. He cannot see you; this is his ears
    const la = look > 0 ? c.lookAngles(s, 2.3) : null; if (la) { hy = hy * 0.3 + clamp(la[0], -1.0, 1.0) * look; hp = hp + clamp(la[1], -0.6, 0.35) * look * 0.5; }
    const kk = snap || scare ? 1 : 1 - Math.exp(-h * turn * 1.6); headY += (clamp(hy, -1.1, 1.1) - headY) * kk; headP += (hp - headP) * (snap || scare ? 1 : 0.8); headR += (hr - headR) * (snap || scare ? 1 : 0.8);
    P.rot('neck', 0, headY * 0.25, 0); P.mov('head', headR * -0.10, 0, 0);
    off = mode === 'unmasked'; const eye = !off && (scare || c.forcedFace === 'scare'); P.scale('eye', eye ? 1 : 0.001); if (eye) { P.rot('pot', 0.06, 0, (rnd - 0.5) * 0.05); P.rot('eye', clamp(la ? la[1] : 0, -0.3, 0.3) + (wob(t * 5, 8, 1) - 0.5) * 0.12, clamp(la ? la[0] - headY : 0, -0.4, 0.4) + (wob(t * 5, 9, 1) - 0.5) * 0.12, 0); }
    P.scale('stars', mode === 'stunned' ? 1 : 0.001); P.rot('stars', 0.08 * Math.sin(t * 5), t * 3.2, 0.1);
    door = snap || scare ? doorT : lerp(door, doorT, doorT > door ? 0.75 : 0.5); P.rot('door', 0, door + (fireT > 0.9 && door < 0.3 ? 0.05 * rnd : 0), 0);
    const bl = off && !snap ? (hash(Math.floor(t * 0.7), 7, 7) > 0.55 && (t * 0.7) % 1 < 0.12 ? 0.05 : 0.43) : 0.43; P.rot('ldL', lerp(-0.6, 0.55, bl), 0, 0.14); P.rot('ldR', lerp(-0.6, 0.55, bl), 0, -0.14);
    P.rot('belly', sag, 0, belly); P.apply(h, mode, snap || scare && at < 0.02);
    for (const i of BODY) fk(i); _q.setFromRotationMatrix(M[ix.neck]).invert(); hb.quaternion.copy(_q).multiply(_q2.setFromEuler(_e.set(headP, headY, headR, 'YXZ'))); fk(ix.head);
    face.visible = off; if (off) { _m.copy(M[ix.head]).invert().multiply(_m2.makeRotationFromEuler(_e.set(0.0, 0.55, 0.02, 'YXZ')).setPosition(1.12, 0.022, -0.52)); _m.decompose(B.pot.position, B.pot.quaternion, _s); }
    fk(ix.pot); fk(ix.belly); fk(ix.door);
    // hands were aimed with last pose's body; aim again now that it has moved
    for (const A of [AR, AL, LR, LL]) solve(A, snap || (scare && at < 0.02) ? 1 : A === LR || A === LL ? 1 : ease(k, h));
    cleaver.visible = held(mode, at, s);
  }
  const held = (mode, at, s) => s.cleaver !== false && !['unmasked', 'sit', 'stunned', 'grab', 'shrug'].includes(mode) && !(mode === 'throw' && at >= c.releaseTime && at < 1.4);

  // ---------------------------------------------------------- everything that swings, at its own pace
  function settle(h, t) {
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), ax = clamp(aWx * cy - aWz * sy, -14, 14), az = clamp(aWx * sy + aWz * cy, -14, 14); // acceleration in his own frame
    if (h > 0) { const m = lastMode, go = m === 'walk' || m === 'chase' || m === 'charge' ? 1 : 0; bellyV += (-belly * 70 - bellyV * 5 + Math.cos(phase) * go * 5.5 - ax * 0.5) * h; belly = clamp(belly + bellyV * h, -0.12, 0.12); sagV += (-sag * 90 - sagV * 6 + clamp(hipV, -3, 3) * 5 + az * 0.4) * h; sag = clamp(sag + sagV * h, -0.10, 0.12); hipV *= 0.5 ** (h * 12);
      B.belly.rotation.x = sag; B.belly.rotation.z = belly; fk(ix.belly); }
    for (const H of HANG) { const p = par[H.i]; fk(ix.door); const pm = M[p];
      _d.set(H.wx - ax * 0.05, -1, H.wz - az * 0.05 + wind * 0.12); if (go01()) { _d.x += Math.cos(phase + H.i) * 0.10; _d.z += Math.sin(phase * 2 + H.i) * 0.08; } if (seat > 0.3 && H.lim) _d.set(_d.x * 0.5 + H.wx * 3, -0.42, -1); _d.normalize();
      if (first) H.d.copy(_d); else if (h > 0) { H.v.addScaledVector(_c.copy(_d).sub(H.d), H.w * h).multiplyScalar(Math.exp(-3.2 * h)); H.d.addScaledVector(H.v, h).normalize(); if (H.lim && H.d.z > 0.12 && H.i <= ix.ap2) H.d.z = 0.12; }
      _q.setFromRotationMatrix(pm).invert(); _u.copy(H.d).applyQuaternion(_q).normalize(); bones[H.i].quaternion.setFromUnitVectors(_DOWN, _u); fk(H.i); }
    // one drop at a time
    dripT += h; if (!dripOn && dripT > 1.7 && !off) { dripOn = true; dripT = 0; const i = Math.floor(t * 7) % DROPS.length, p = potPt(DROPS[i][0], 0, 0.004); dp.set(p[0], p[1] - DROPS[i][1], p[2]).sub(rig.rest.pot).applyMatrix4(M[ix.pot]); }
    const y = dp.y - 4.9 * dripT * dripT; if (dripOn && y < 0.02) { dripOn = false; dripT = -hash(Math.floor(t * 9), 2, 2) * 1.5; } B.drip.scale.setScalar(dripOn ? 1 : 0.001); B.drip.position.set(dp.x, Math.max(0.02, y) + 0.01, dp.z); clock = t;
  }
  const go01 = () => lastMode === 'walk' || lastMode === 'chase' || lastMode === 'charge';

  const face0 = c.setFace.bind(c); c.setFace = (n) => { face0(n); if (n === 'auto') c.forcedFace = null; };
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); if (!c.placed) first = true;
    c.place(dt, s); const mode = s.mode && MODES.includes(s.mode) ? s.mode : s.anim && MODES.includes(s.anim) ? s.anim : 'idle'; c.tick(mode, dt);
    const R = c.root.position; if (first) { px = R.x; py = R.y; pz = R.z; vWx = vWz = aWx = aWz = 0; }
    let mx = R.x - px, mz = R.z - pz; if (Math.hypot(mx, mz) > 1.2 || Math.abs(R.y - py) > 1.2) mx = mz = 0; px = R.x; py = R.y; pz = R.z;
    if (dt > 0) { const e = Math.min(1, dt * 8), ox = vWx, oz = vWz; vWx += (mx / dt - vWx) * e; vWz += (mz / dt - vWz) * e; const f = Math.min(1, dt * 10); aWx += ((vWx - ox) / dt - aWx) * f; aWz += ((vWz - oz) / dt - aWz) * f; }
    const sp = Math.min(8, s.speed ?? Math.hypot(vWx, vWz)); c.speed = first ? sp : lerp(c.speed, sp, Math.min(1, dt * 6));
    lastMode = mode; act(mode, c.time, c.animT, s, first ? POSE : dt);
    if (first) { settle(0, c.time); first = false; fire = fireT; for (let i = 0; i < 8; i++) settle(SETTLE, c.time); } else settle(dt, c.time);
    fire += (fireT - fire) * Math.min(1, dt * (isScare(mode) ? 24 : 5)); const f = fire * (0.92 + 0.10 * Math.sin(c.time * 7.3) * Math.sin(c.time * 3.1 + 1)); heat.value.set(f, clamp(door / 1.2, 0, 1)); // embers breathe, they do not flash
    const g = clamp(f - 0.62, 0, 1) * 0.28 + heat.value.y * 0.16; glow.visible = g > 0.02; glow.material.opacity = g;
    c.light(s, dt); mat.userData.u.uTime.value = fm.userData.u.uTime.value = clock; if (cm) cm.userData.u.uTime.value = clock;
  };
  c.rig = rig; c.poser = P; return c;
}
