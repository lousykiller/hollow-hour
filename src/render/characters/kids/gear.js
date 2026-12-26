// What the four carry, at real size, for the sculpted versions (real.js). Skin, clothes and hair come from the file; these are built here so that
// headphones can go up and down, glasses can slip and a flashlight can be drawn. R = the parsed file, K = the kid's numbers.
import { lerp, smooth, blob, tube, torus, grid } from '../core.js';
import { PI, TAU, flashlight } from './bench.js';
import { gear as dex } from './dex.js';

const at = (R, n) => R.H.bones.find(b => b[0] === n), lift = (R, n) => { const b = at(R, n); return b[1].map((v, i) => v - b[2][i]); };
/** how far forward the clothes are at x, y on the chest */
function chest(R, x, y) {
  const g = R.geo.cloth, P = g.attributes.position, I = g.index.array, n = g.userData.ranges ? g.userData.ranges[0][1] : I.length, d = lift(R, 'chest'), px = x - d[0], py = y - d[1]; let z = 0;
  for (let i = 0; i < n; i += 3) {
    const a = I[i], b = I[i + 1], c = I[i + 2], ax = P.getX(a) - px, ay = P.getY(a) - py, bx = P.getX(b) - px, by = P.getY(b) - py, cx = P.getX(c) - px, cy = P.getY(c) - py, u = bx * cy - by * cx, v = cx * ay - cy * ax, w = ax * by - ay * bx, t = u + v + w;
    if (t && u * t >= 0 && v * t >= 0 && w * t >= 0) z = Math.min(z, (u * P.getZ(a) + v * P.getZ(b) + w * P.getZ(c)) / t + d[2]);
  }
  return z;
}
/** how far out the head is from C in a direction */
function skull(R, C, v) { const P = R.geo.skin.attributes.position, d = lift(R, 'head'), l = Math.hypot(...v); let r = 0; for (let i = 0; i < P.count; i++) { const x = P.getX(i) + d[0] - C[0], y = P.getY(i) + d[1] - C[1], z = P.getZ(i) + d[2] - C[2], s = Math.hypot(x, y, z), k = (x * v[0] + y * v[1] + z * v[2]) / l; if (k > s * 0.985 && s < 0.2) r = Math.max(r, k); } return r || 0.09; }

function milo(b, K, R) {
  const m = R.H.marks, metal = '#26241f', cup = '#2b2823', pad = '#8f2f28', ring = '#c8bfae', ex = Math.abs(m.ear[0]), ey = m.ear[1] + 0.004, ez = m.ear[2] + 0.004;
  { const p = [], o = { bone: 'phonesEars' }, h = m.top - ey + 0.026; for (let i = 0; i <= 10; i++) { const a = lerp(-1.5, 1.5, i / 10); p.push([Math.sin(a) * (ex + 0.008), ey + 0.012 + Math.cos(a) * h, ez]); }
    b.add(tube(p, 0.0066, { seg: 22, sides: 6, flat: 2.4, normal: [0, 0, 1] }), { ...o, color: metal, rough: 0.45 });
    for (const k of [-1, 1]) { b.add(blob(0.013, 0.038, 0.033, { e1: 2.6, e2: 2.6, w: 12, h: 7 }), { ...o, color: cup, rough: 0.4, p: [k * (ex + 0.018), ey, ez] }); b.add(torus(0.026, 0.0095, 14, 6), { ...o, color: pad, tile: 'leather', p: [k * (ex + 0.004), ey, ez], r: [0, PI / 2, 0], s: [1, 1.15, 1] }); b.add(torus(0.017, 0.0028, 14, 4), { ...o, color: ring, metal: 0.7, rough: 0.4, p: [k * (ex + 0.031), ey, ez], r: [0, PI / 2, 0] }); } }
  { const y = m.neckY, o = { bone: 'phonesNeck' }, zf = chest(R, 0.07, y - 0.055) - 0.012; b.add(tube([[-0.074, y - 0.045, zf], [-0.112, y + 0.002, zf * 0.55], [-0.114, y + 0.036, 0.0], [-0.07, y + 0.058, 0.074], [0, y + 0.062, 0.096], [0.07, y + 0.058, 0.074], [0.114, y + 0.036, 0.0], [0.112, y + 0.002, zf * 0.55], [0.074, y - 0.045, zf]], 0.0062, { seg: 26, sides: 6, flat: 1.8, normal: [0, 1, 0] }), { ...o, color: metal, rough: 0.45 });
    for (const k of [-1, 1]) { const r = [0.35, k * -0.35, k * 0.25], p = [k * 0.074, y - 0.062, zf - 0.010]; b.add(blob(0.034, 0.039, 0.0125, { e1: 2.6, e2: 2.6, w: 14, h: 7 }), { ...o, color: cup, rough: 0.4, p, r }); b.add(torus(0.018, 0.0028, 14, 4), { ...o, color: ring, metal: 0.7, rough: 0.4, p: [p[0] + k * 0.004, p[1] - 0.004, p[2] - 0.0125], r }); b.add(torus(0.027, 0.0088, 14, 6), { ...o, color: pad, tile: 'leather', p: [p[0] - k * 0.003, p[1] + 0.004, p[2] + 0.011], r }); } }
  if (!m.own) for (const [k, l] of [[-1, 0.15], [1, 0.115]]) { const y = m.neckY - 0.052, p = []; for (let i = 0; i <= 8; i++) { const q = y - l * i / 8; p.push([k * (0.03 + 0.004 * Math.sin(i)), q, chest(R, k * (0.03 + 0.004 * Math.sin(i)), q) - 0.006]); } b.add(tube(p, 0.0032, { seg: 14, sides: 5 }), { bone: 'chest', color: '#e6dcc4', tile: 'weave' }); b.add(blob(0.0042, 0.011, 0.0042, { w: 6, h: 5 }), { bone: 'chest', color: '#c8bfae', metal: 0.6, rough: 0.4, p: p[8] }); }
}
function sage(b, K, R) {
  const m = R.H.marks, [gx0, gy, ez] = m.eye, ex = Math.abs(m.ear[0]), gx = gx0 + 0.0025, gr = 0.0275, gz = ez - 0.026, W = { bone: 'specs', color: '#cdb27a', metal: 0.7, rough: 0.28, emit: 0.1 };
  for (const k of [-1, 1]) {
    b.add(torus(gr, 0.0017, 30, 6), { ...W, p: [k * gx, gy - 0.002, gz], r: [0, -k * 0.13, 0] });
    b.add(tube([[k * (gx + gr), gy + 0.004, gz + 0.004], [k * (ex - 0.004), gy + 0.006, ez + 0.035], [k * (ex + 0.001), gy + 0.002, m.ear[2] + 0.012], [k * (ex - 0.002), gy - 0.022, m.ear[2] + 0.03]], 0.0015, { seg: 12, sides: 5 }), { ...W, emit: 0 });
    for (const [a0, a1, r] of [[2.1, 2.85, 0.021], [-0.75, -0.42, 0.0215]]) { const p = []; for (let i = 0; i <= 5; i++) { const a = lerp(a0, a1, i / 5); p.push([k * gx + Math.cos(a) * r, gy - 0.002 + Math.sin(a) * r, gz - 0.001]); } b.add(tube(p, [0.0003, 0.0011, 0.0003], { seg: 6, sides: 4 }), { bone: 'specs', color: '#eef4ff', emit: 0.5 }); } // light on the glass
    b.add(torus(0.0095, 0.0013, 16, 5), { bone: 'head', color: '#d8b45c', metal: 0.8, rough: 0.25, p: [k * (ex - 0.006), m.ear[1] - 0.036, m.ear[2] - 0.006], r: [0, PI / 2 + k * 0.3, 0] });
  }
  b.add(tube([[-(gx - gr), gy + 0.004, gz - 0.001], [0, gy + 0.0085, gz - 0.005], [gx - gr, gy + 0.004, gz - 0.001]], 0.0016, { seg: 7, sides: 5 }), W);
  if (!m.own) { // a head that wears its own scarf in the file needs none of this
  // the scarf: one broad cloth wound twice. Wide over the hairline, gathered behind the ears, knotted low on her left, two ends down her back
  const C = [0, m.top - 0.098, m.ear[2]], S = { color: '#4c8a60', tile: 'weave', rough: 0.9, bone: 'head' }, sn = Math.sin(1.05), cs = Math.cos(1.05), hump = (f, a, w) => Math.exp(-(((Math.abs(f) - a) / w) ** 2)), at_ = (f, h, out) => { const q = Math.cos(h), v = [Math.sin(f) * q, Math.cos(f) * q * sn + Math.sin(h) * cs, -Math.cos(f) * q * cs + Math.sin(h) * sn]; return [v, C.map((c, j) => c + v[j] * (skull(R, C, v) + out))]; };
  const wrap = (lo, hi, twist, thick, folds, ph) => { const N = 44, M = 8, P = []; for (let i = 0; i <= N; i++) { const f = (i / N - 0.5) * TAU, back = smooth(1.2, 2.3, Math.abs(f)), a = lerp(lo, lo + 0.10, back) + twist * Math.sin(f), z = lerp(hi, hi - 0.10, back) + twist * Math.sin(f), row = []; for (let j = 0; j <= M; j++) { const w = j / M, edge = Math.sin(w * PI) ** 0.45; row.push(at_(f, lerp(a, z, w), thick * edge + 0.0022 * edge * Math.sin(w * PI * 2 * folds + f * 2.2 + ph) + 0.010 * edge * hump(f, 2.05, 0.35) - 0.001 * (1 - edge))[1]); } P.push(row); }
    b.add(grid(N, M, (u, v) => P[Math.round(u * N)][Math.round(v * M)]), { ...S, paint: (x, y, z, c) => { const f = Math.atan2(x, y - C[1]), q = (y - C[1]) * cs + (z - C[2]) * sn; c.multiplyScalar(0.86 + 0.20 * Math.sin(q * 330 + f * 2.2 + ph)); } }); };
  wrap(-0.17, 0.30, 0.05, 0.0085, 2.5, 0); wrap(-0.02, 0.24, -0.13, 0.0135, 1.5, 1.7);
  { let q = 3; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 38; i++) { const f = (i / 38 - 0.5) * 5.2, h = lerp(-0.10, 0.24, rnd()) - 0.05 * smooth(1.2, 2.3, Math.abs(f)), r = rnd() * TAU, w = 0.022 + 0.014 * rnd(), p = []; for (let j = 0; j <= 3; j++) { const a = r + j * 0.95; p.push(at_(f + Math.cos(a) * w, h + Math.sin(a) * w, 0.0165 + 0.010 * hump(f, 2.05, 0.35))[1]); } b.add(tube(p, [0.0006, 0.0013, 0.0006], { seg: 3, sides: 3 }), { bone: 'head', color: '#a9cf9f', rough: 0.9 }); } } // the pale print
  const kn = at_(-2.55, 0.02, 0.018)[1]; b.add(blob(0.021, 0.018, 0.017, { w: 12, h: 8, e2: 2.6 }), { ...S, p: kn, r: [0.3, 0.4, 0.5] });
  for (const [d, l] of [[-0.3, 0.25], [0.35, 0.19]]) { const [x, y, z] = kn; b.add(tube([[x, y, z + 0.004], [x + d * 0.05, y - 0.04, z + 0.020], [x + d * 0.09, y - l * 0.55, z + 0.026], [x + d * 0.11, y - l, z + 0.022]], [0.008, 0.016, 0.0205, 0.0145], { seg: 12, sides: 6, flat: 0.22, normal: [0.35 * d, 0, 1] }), { ...S, skin: (px, py) => ['head', 'hairB', smooth(y + 0.01, y - 0.08, py)], paint: (px, py, pz, c) => { if (py < y - l + 0.014) c.set('#dccfb2'); c.multiplyScalar(0.88 + 0.16 * Math.sin(px * 420)); } }); }
  }
  { const x = ex + 0.004, y = gy + 0.028, z = m.ear[2]; b.add(tube([[x, y - 0.006, z - 0.062], [x + 0.006, y + 0.010, z + 0.05]], 0.0034, { seg: 2, sides: 6 }), { bone: 'head', color: '#c8452e' }); b.add(tube([[x, y - 0.006, z - 0.062], [x - 0.0006, y - 0.0078, z - 0.076]], [0.0034, 0.0004], { seg: 2, sides: 6 }), { bone: 'head', color: '#d8c09a' }); }
}
function ivy(b, K, R) {
  if (!R.H.marks.own) for (const S of ['L', 'R']) { const [x, y, z] = at(R, 'ft' + S)[1], n = 14, o = { bone: 'kn' + S, color: '#2b2830', rough: 0.55 }, ring = (h, r, d) => { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; p.push([x + Math.cos(a) * r, y + h, z + 0.006 + d + Math.sin(a) * r * 1.08]); } return p; }, G = [ring(-0.020, 0.037, -0.010), ring(0.012, 0.0395, -0.006), ring(0.05, 0.042, -0.002), ring(0.088, 0.0455, 0.001), ring(0.094, 0.0455, 0.001), ring(0.092, 0.040, 0.001)]; // lace-up boots
    b.add(grid(n, 5, (u, v) => G[Math.round(v * 5)][Math.round(u * n)], { flip: true }), { ...o, skin: (px, py) => ['ft' + S, 'kn' + S, smooth(y - 0.005, y + 0.035, py)] });
    for (let i = 0; i < 4; i++) b.add(tube([[x - 0.017, y + 0.012 + i * 0.022, z - 0.036 - 0.0012 * i], [x, y + 0.017 + i * 0.022, z - 0.0435 - 0.0012 * i], [x + 0.017, y + 0.021 + i * 0.022, z - 0.036 - 0.0012 * i]], 0.0022, { seg: 3, sides: 4 }), { bone: 'kn' + S, color: '#6a6272', rough: 0.9 });
  }
  const m = R.H.marks, c = [0, m.bun, m.ear[2] + 0.047];
  if (!m.own) b.add(torus(0.026, 0.0062, 18, 6), { bone: 'hairA', color: '#b0586a', tile: 'wool', p: [0, m.bun - 0.028, c[2]], r: [PI / 2, 0, 0] });
  for (const [k, col] of [[-1, '#3f8f8a'], [1, '#c8902c']]) { const a = [k * -0.066, c[1] - 0.026, c[2] + 0.012], z = [k * 0.085, c[1] + 0.052, c[2] - 0.016], d = z.map((v, i) => v - a[i]), p = t => a.map((v, i) => v + d[i] * t); b.add(tube([p(0), p(0.72)], [0.0026, 0.0040], { seg: 3, sides: 7 }), { bone: 'hairA', color: '#a06c3a' }); b.add(tube([p(0.71), p(0.82)], 0.0046, { seg: 2, sides: 8 }), { bone: 'hairA', color: '#c0bcae', metal: 0.7, rough: 0.3 }); b.add(tube([p(0.81), p(0.91), p(1.04)], [0.0050, 0.0076, 0.0010], { seg: 6, sides: 8 }), { bone: 'hairA', color: col, tile: 'fur' }); }
}
/** a letter jacket's collar stands up round the neck: striped knit, open at the throat */
function collar(b, K, R) {
  const y0 = R.H.marks.neckY, z0 = at(R, 'neck')[1][2], N = 34, prof = [[-0.004, -0.014], [-0.005, 0.014], [-0.002, 0.034], [0.003, 0.039], [0.008, 0.036], [0.011, 0.030], [0.0135, 0.024], [0.0155, 0.018], [0.0175, 0.012], [0.024, -0.016]], red = '#5a181b', cream = '#cec1a4', P = [];
  for (let i = 0; i <= N; i++) { const a = (i / N - 0.5) * 2 * 2.50, k = Math.abs(a), f = smooth(1.3, 2.5, k), cx = Math.sin(a), cz = Math.cos(a); P.push(prof.map(([d, h]) => { const r = 0.090 + d - 0.55 * Math.max(0, h) * Math.max(0, cz + 0.2); return [cx * r * (1.30 - 0.10 * f), y0 + 0.012 + h * (1 - 0.25 * f) + 0.008 * cz - 0.050 * f, z0 + 0.004 + cz * r * (1 + 0.42 * f)]; })); }
  for (const [r0, r1, color] of [[0, 5, red], [5, 6, cream], [6, 7, red], [7, 8, cream], [8, 9, red]]) b.add(grid(N, r1 - r0, (u, v) => P[Math.round(u * N)][r0 + Math.round(v * (r1 - r0))], { closed: false }), { bone: 'chest', color, tile: 'wool', rough: 0.9, paint: (x, y, z, c) => c.multiplyScalar(0.9 + 0.12 * Math.sin(Math.atan2(x, z - z0) * 90)) });
}
const OWN = { milo, sage, ivy, wren: () => {}, dex: (b, K, R) => { if (!R.H.marks.own) collar(b, K, R); dex(b, K, R); } };
export function gear(b, K, R) { OWN[K.kind](b, K, R); if (K.kind !== 'dex') flashlight(b, K); }
