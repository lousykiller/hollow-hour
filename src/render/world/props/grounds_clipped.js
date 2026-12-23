// The clipped work of the maze: once flat and square, grown round at the shoulders since somebody stopped coming, with snow lying only where it could hold on. Posts, arches, the head at the way in, and the shapes that tell one corner from another.
// Everything takes world metres, so the leaf picture runs on from one hedge to the next.
import { MAZE } from '../../../shared/mapdata.js';
import { TAU, clamp, mix, rng, lump, leafRects, leafCard } from './grounds_kit.js';
const S = MAZE.S, TILE = 1.25, snow = k => [1.25 * k, 1.33 * k, 1.5 * k];
export const BARK = { color: [0.5, 0.42, 0.42], mat: 'wood', seg: 4 };

/** Colour of clipped leaves: ink at the root, paler where the moon strikes. nx, nz = the way that side looks (the moon stands in the north-west). */
export const green = (x, y, z, nx = 0, nz = 0) => { const k = (0.86 + 0.5 * lump(x * 1.1, y * 1.3, z * 1.1)) * mix(0.46, 1.14, clamp(y / 1.9)) * (1 - 0.22 * nx - 0.26 * nz); const f = clamp((y - 1.75) / 0.85) ** 2 * 0.75; return [mix(2.2 * k, 3.3, f), mix(3.0 * k, 3.8, f), mix(3.1 * k, 4, f)]; }; // rime on the shoulder, under the lid

/** One flat clipped side from (x0,z0) to (x1,z1), seen with x0 on the left. o: {nu, nv, dx, dz: origin of the part being drawn, push(t,v), sides: lean inward at the top} */
export function side(b, x0, z0, x1, z1, y0, y1, o = {}) {
  const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l, nz = (x1 - x0) / l, ox = o.dx || 0, oz = o.dz || 0, y1f = typeof y1 === 'function' ? y1 : () => y1, y0f = typeof y0 === 'function' ? y0 : () => y0;
  const at = (u, v) => { const lo = y0f(u), y = lo + (y1f(u) - lo) * v, q = o.push ? o.push(u, y) : 0; return [mix(x0, x1, u) + nx * q, y, mix(z0, z1, u) + nz * q]; }, off = nx * 0.37 + nz * 0.61;
  b.surf(o.mat || 'snowleaf', (u, v) => { const p = at(u, v); return [p[0] - ox, p[1], p[2] - oz]; }, o.nu || 1, o.nv || 3, { color: o.color || (p => green(p[0] + ox, p[1], p[2] + oz, nx, nz)), uv: (u, v) => { const p = at(u, v); return [((x1 - x0) / l * p[0] + (z1 - z0) / l * p[2]) / TILE + off, p[1] / TILE + off]; } });
}
/** Lid of snow over a rectangle: straight sides with a ragged lower edge, a crisp flat top. */
export function lid(b, x0, z0, x1, z1, y, h, o = {}) {
  const ox = o.dx || 0, oz = o.dz || 0, e = o.over ?? 0.045, n = o.n || 3, c = [[x0 - e, z1 + e], [x1 + e, z1 + e], [x1 + e, z0 - e], [x0 - e, z0 - e]];
  for (let i = 0; i < 4; i++) { if (o.skip?.includes('NESW'[[2, 1, 0, 3][i]])) continue; const [ax, az] = c[i], [bx, bz] = c[(i + 1) % 4], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l, k = 1 - 0.13 * nx - 0.16 * nz;
    b.surf('snow', (u, v) => { const x = mix(ax, bx, u), z = mix(az, bz, u), s = v ? 0 : e + 0.05; return [x - nx * s - ox, v < 0.4 ? y - 0.02 - 0.12 * lump(x * 2.7, 1, z * 2.7) : v < 0.9 ? y - 0.05 - 0.13 * lump(x * 2.7, 1, z * 2.7) * (v < 0.6 ? 1 : 0) : y + h, z - nz * s - oz]; }, Math.max(1, Math.round(l * n / 1.2)), 2, { color: snow(k) }); }
  b.surf('snow', (u, v) => [mix(x0 - e, x1 + e, u) - ox, y + h, mix(z1 + e, z0 - e, v) - oz], 1, 1, { color: snow(1.05) });
}
/** Square clipped block with a lid. */
export function block(b, x0, y0, z0, x1, y1, z1, o = {}) {
  const q = { nv: 2, ...o }; side(b, x0, z1, x1, z1, y0, y1, q); side(b, x1, z1, x1, z0, y0, y1, q); side(b, x1, z0, x0, z0, y0, y1, q); side(b, x0, z0, x0, z1, y0, y1, q);
  if (o.under) b.surf('snowleaf', (u, v) => [mix(x0, x1, u) - (o.dx || 0), y0, mix(z0, z1, v) - (o.dz || 0)], 1, 1, { color: [0.35, 0.45, 0.42] }); if (o.lid !== 0) lid(b, x0, z0, x1, z1, y1, o.lid || 0.12, o);
}

// ---- corners: every end and every turn of a hedge stands in a square post
export const NODES = (() => {
  const m = new Map(), add = (x, z, d) => { const k = x + '|' + z; if (!m.has(k)) m.set(k, { x, z, d: '' }); m.get(k).d += d; };
  for (const [x0, z0, x1, z1] of MAZE.hedges) { const ax = x0 !== x1, n = Math.round((ax ? x1 - x0 : z1 - z0) / S); for (let i = 0; i < n; i++) ax ? (add(x0 + i * S, z0, 'E'), add(x0 + i * S + S, z0, 'W')) : (add(x0, z0 + i * S, 'S'), add(x0, z0 + i * S + S, 'N')); }
  for (const n of m.values()) n.turn = n.d.length === 1 || n.d.length === 2 && !(n.d.includes('E') && n.d.includes('W')) && !(n.d.includes('N') && n.d.includes('S')); return m;
})();
/** A rounded crown over a rectangle: like a bun, not a box. hx, hz = half sizes, h = how far it rises. from: 0 the rim .. 1 the top. */
function crown(b, mat, x, y, z, hx, hz, h, o = {}) {
  const e = o.out || 0, sq = q => Math.sign(q) * Math.abs(q) ** 0.62; b.surf(mat, (u, v) => { const a = u * TAU, lo = typeof o.from === 'function' ? o.from(a) : o.from || 0, t = mix(lo, 1, v) * Math.PI / 2, r = Math.cos(t) ** 0.7; return [x + sq(Math.sin(a)) * r * (hx + e), y + Math.sin(t) * h + e, z + sq(Math.cos(a)) * r * (hz + e)]; }, o.nu || 12, o.nv || 3, { color: o.color });
}
export const HALF = 0.44, POST = 2.74;
export function post(b, x, z, o = {}) {
  const s = z === -34 ? -34.07 : z + HALF, zc = (z - HALF + s) / 2, hz = (s - z + HALF) / 2, X = x - (o.dx || 0), Z = zc - (o.dz || 0), Y = 2.34, k = lump(x * 1.3, 2, z * 1.3); block(b, x - HALF, 0, z - HALF, x + HALF, Y, s, { ...o, lid: 0, nv: o.far ? 1 : 3 });
  crown(b, 'snowleaf', X, Y - 0.01, Z, HALF, hz, POST - Y, { nu: o.far ? 8 : 12, nv: o.far ? 2 : 3, color: p => green(p[0] + (o.dx || 0), p[1], p[2] + (o.dz || 0)) }); crown(b, 'snow', X + 0.02, Y, Z - 0.02, HALF, hz, POST - Y, { nu: o.far ? 8 : 12, nv: o.far ? 1 : 2, out: 0.05, from: a => 0.42 + 0.2 * Math.sin(a * 2 + k * 9) + 0.1 * Math.sin(a * 3 + k * 20), color: snow(1.08) });
}

/** A clipped arch between two posts of the same line, humped like a cat. The path under it stays 3.08 m high in the middle: Thorne in his hat is 3.01. */
export function arch(b, x0, z0, x1, z1, o = {}) {
  const ax = z0 === z1, a0 = (ax ? x0 : z0) + HALF - 0.02, a1 = (ax ? x1 : z1) - HALF + 0.02, c = ax ? z0 : x0, w = 0.3, top = o.top || 3.42, n = 10, foot = u => top - 0.34 - (1.0 - 0.34) * Math.abs(2 * u - 1) ** 2.6, back = u => top - 0.42 + 0.44 * Math.sin(clamp(u) * Math.PI) ** 0.7, H = 0.2, ox = o.dx || 0, oz = o.dz || 0;
  const P = (a, d) => ax ? [a, c + d] : [c + d, a]; for (const s of [1, -1]) { const f = ax ? s > 0 : s < 0, A = P(f ? a0 : a1, s * w), B = P(f ? a1 : a0, s * w); side(b, ...A, ...B, foot, back, { ...o, nu: n, nv: 2 }); }
  b.surf('snowleaf', (u, v) => { const [x, z] = P(mix(a0, a1, u), (ax ? 1 : -1) * mix(-w, w, v)); return [x - ox, foot(u), z - oz]; }, n, 1, { color: [0.5, 0.64, 0.6] });
  // over the top: leaves first, then two lengths of snow with a bare place between them
  const over = (mat, u0, u1, ph, out, color, nu, nv) => b.surf(mat, (p, q) => { const along = ax ? q : p, across = ax ? p : q, u = mix(u0, u1, along), taper = out ? (1 - Math.abs(2 * along - 1) ** 3) ** 0.5 : 1, g = (2 * across - 1) * ph * (out ? taper * (0.75 + 0.5 * lump(u * 9, across > 0.5 ? 1 : 4, a0)) : 1) * Math.PI / 2, [x, z] = P(mix(a0, a1, u), Math.sin(g) * (w + out)); return [x - ox, back(u) + Math.cos(g) * H + out * (out ? taper * (1 - Math.abs(2 * across - 1) ** 4) * 1.6 : 0) + (out ? 0.01 : 0), z - oz]; }, ax ? nv : nu, ax ? nu : nv, { color });
  over('snowleaf', 0, 1, 1, 0, p => green(p[0] + ox, p[1], p[2] + oz), n, 4); const g = 0.3 + 0.4 * lump(a0, 1, c); over('snow', -0.04, g, 0.85, 0.05, snow(1.05), 6, 4); over('snow', g + 0.12, 1.04, 0.75, 0.05, snow(1.08), 6, 4);
}

// ---- the head at the way in
/** A hedge clipped into a great square head with its mouth open. It looks south at the door. (cx, cz) = middle of its hedge; the mouth is a window, not a way through. */
export const MOUTH = { y: 1.62, w: 0.98, h: 0.56 };
const tooth = (b, x, y, z, l, lean, c) => b.surf('bone', (u, v) => { const a = u * TAU * (l > 0 ? 1 : -1), r = 0.046 * (1 - v) ** 0.7; return [x + Math.sin(a) * r + lean * v * v, y + l * v, z + Math.cos(a) * r + 0.05 * Math.sin(v * 2.6)]; }, 6, 4, { color: p => c.map(q => q * (0.65 + 0.35 * Math.min(1, Math.abs(p[1] - y) * 6))) });
export function head(P, b, cx, cz) {
  const o = { dx: cx, dz: cz }, R = rng(77), M = MOUTH, HW = 1.5, HT = 2.74, lip = (a, k = 1) => [Math.sin(a) * M.w * k, M.y + Math.cos(a) * M.h * k * (Math.cos(a) > 0 ? 1.08 : 0.82) + 0.3 * Math.abs(Math.sin(a)) ** 3];
  const out = a => { const s = Math.sin(a), c = Math.cos(a), k = Math.min(HW / Math.max(1e-6, Math.abs(s)), (c > 0 ? HT - M.y : M.y) / Math.max(1e-6, Math.abs(c))); return [s * k, M.y + c * k]; }, G = (x, y, a, c, w, h) => Math.exp(-(((x - a) / w) ** 2) - ((y - c) / h) ** 2);
  const N = 40, ANG = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; let a = t * TAU; for (const [x, y] of [[1, HT - M.y], [1, -M.y], [-1, -M.y], [-1, HT - M.y]]) { const q = (Math.atan2(x * HW, y) + TAU) % TAU; if (Math.abs(a - q) < TAU / N * 0.5) a = q; } return a; });
  const face = s => b.surf('leaf', (u, v) => { const a = ANG[Math.round((s > 0 ? u : 1 - u) * N)], [x0, y0] = lip(a), [x1, y1] = out(a), k = v ** 1.25, x = mix(x0, x1, k), y = mix(y0, y1, k), e = Math.min(1, (1 - v) * 3.2); let z = 0.36; if (s > 0) z += e * (0.17 * (G(x, y, -0.98, 1.5, 0.34, 0.42) + G(x, y, 0.98, 1.5, 0.34, 0.42)) + 0.13 * Math.exp(-((v / 0.2) ** 2)) - 0.16 * (G(x, y, -0.62, 2.42, 0.32, 0.17) + G(x, y, 0.62, 2.42, 0.32, 0.17)) + 0.2 * G(x, y, 0, 2.38, 0.13, 0.16)); return [x, y, s * z]; }, N, s > 0 ? 9 : 3, { color: p => { const g = green(p[0] + cx, Math.max(p[1], 0.7), p[2] + cz, 0, s), k = 1.5 * clamp(1 + (p[2] - 0.36) * 4.5, 0.35, 1.9); return s > 0 ? [g[0] * k, g[1] * k, g[2] * k] : g; } });
  face(1); face(-1);
  b.surf('leaf', (u, v) => { const a = (1 - u) * TAU, k = 1 - 0.16 * Math.sin(v * Math.PI), [x, y] = lip(a, k); return [x, y, mix(0.49, -0.36, v)]; }, 26, 3, { color: p => { const k = 0.5 + 0.8 * clamp((0.5 - p[2]) / 0.8); return [2.6 * k, 1.5 * k, 0.8 * k]; } }); // the throat, lit from behind
  // thorn teeth, crooked, and none of them the same
  for (let i = 0; i < 9; i++) { const a = mix(-1.15, 1.15, (i + R(0.25, 0.75)) / 9), [x, y] = lip(a, 0.97), l = R(0.13, 0.27) * (1 - 0.35 * Math.abs(a / 1.2)); tooth(b, x, y + 0.05, 0.42, -l - 0.05, R(-0.06, 0.06), [0.82, 0.8, 0.7]); }
  for (let i = 0; i < 7; i++) { const a = Math.PI + mix(-0.95, 0.95, (i + R(0.25, 0.75)) / 7), [x, y] = lip(a, 0.97), l = R(0.1, 0.2); tooth(b, x, y - 0.05, 0.44, l + 0.05, R(-0.06, 0.06), [0.74, 0.7, 0.6]); }
  // brow: a flat-cut block pushed forward over the eyes, then the crown, then two ears, one of which was cut wrong
  block(b, cx - 1.22, 2.62, cz - 0.42, cx + 1.22, 3.08, cz + 0.6, { ...o, under: 1, over: 0.05 }); block(b, cx - 0.82, 3.08, cz - 0.4, cx + 0.82, 3.56, cz + 0.44, { ...o });
  for (const s of [-1, 1]) { const h = s > 0 ? 1.0 : 0.62; cutLeaf(b, s > 0 ? [[0.42, 0], [1.16, 0], [1.24, h * 0.55], [1.12, h], [0.7, h * 0.7]] : [[-0.42, 0], [-0.62, h * 0.8], [-0.95, h], [-1.22, h * 0.62], [-1.16, 0]], 0.42, { at: [0, 3.12, 0], cx, cz }); }
  // eyes: holes clipped too deep
  for (const s of [-1, 1]) { b.pillow('soot', s * 0.6, 2.43, 0.36, 0.58, 0.3, 0.16, { e: 0.8, nu: 14, nv: 7, color: [0.03, 0.03, 0.045] }); for (let i = 0; i < 3; i++) leafCard(b, leafRects(P).leaf[i & 1], [s * (0.92 + 0.06 * i), 2.3 + i * 0.12, 0.45], [s * 0.5, 0, 1], [0, 0.2, 1], 0.24, { spin: R() * 6, color: [1.1, 1.1, 1.05] }); }
}

// ---- shapes on the posts
/** An outline cut out of hedge: crisp from the front, thick from the side, snow on whatever faces up. */
export function cutLeaf(b, outline, d, o = {}) {
  const [x, y, z] = o.at || [0, 0, 0], c = p => { const k = (0.8 + 0.5 * lump(p[0] * 2.3, p[1] * 2.3, p[2])) * (o.k || 1.1); return [2.6 * k, 3.4 * k, 3.4 * k]; }, area = outline.reduce((a, p, i) => { const q = outline[(i + 1) % outline.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), L = area > 0 ? outline : [...outline].reverse();
  b.at({ x, y, z, ry: o.ry || 0, s: o.s || 1 }, () => { b.cut('snowleaf', L.map(p => [...p]), -d / 2, d / 2, { color: c, holes: o.holes });
    for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), up = -(q[0] - p[0]) / l; if (up < 0.5 || l < 0.07) continue; const h = 0.055 + 0.03 * up, e = d / 2 + 0.03; b.surf('snow', (u, v) => { const k = v * 4, X = mix(p[0], q[0], u), Y = mix(p[1], q[1], u) + (k > 0.5 && k < 3.5 ? h : -0.03); return [X, Y, k < 1.5 ? e : k > 2.5 ? -e : 0]; }, 1, 4, { color: snow(1.1) }); } });
}
const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
/** Flat shapes, about a metre and a bit high, standing on y 0. */
const SHAPES = {
  hare: { o: [[-0.3, 0], [0.34, 0], [0.4, 0.34], [0.26, 0.6], [0.44, 0.7], [0.42, 0.86], [0.2, 0.98], [0.3, 1.34], [0.2, 1.62], [0.1, 1.3], [0.04, 1.0], [-0.1, 1.36], [-0.3, 1.52], [-0.24, 1.16], [-0.1, 0.92], [-0.2, 0.7], [-0.44, 0.42]] },
  key: { o: [[-0.1, 0], [0.38, 0], [0.38, 0.13], [0.24, 0.16], [0.38, 0.22], [0.38, 0.36], [0.1, 0.38], [0.1, 0.78], ...arc(0, 1.12, 0.38, 0.36, -70, 250, 12), [-0.1, 0.78]], h: [arc(0, 1.13, 0.17, 0.17, 0, 324, 9)] },
  crow: { o: [[-0.12, 0], [0.12, 0], [0.16, 0.3], [0.4, 0.56], [0.42, 0.86], [0.74, 0.98], [0.42, 1.08], [0.28, 1.24], [0.04, 1.2], [-0.1, 0.98], [-0.42, 0.62], [-0.86, 0.34], [-0.36, 0.38], [-0.16, 0.28]] },
  teapot: { o: [[-0.3, 0], [0.3, 0], [0.42, 0.22], [0.74, 0.46], [0.86, 0.78], [0.7, 0.76], [0.44, 0.56], [0.36, 0.74], [0.12, 0.84], [0.12, 0.9], [0.2, 1.02], [0, 1.12], [-0.12, 0.98], [-0.08, 0.86], [-0.34, 0.76], [-0.46, 0.68], [-0.74, 0.74], [-0.86, 0.48], [-0.66, 0.2], [-0.4, 0.2]], h: [[[-0.48, 0.32], [-0.6, 0.34], [-0.72, 0.5], [-0.66, 0.62], [-0.5, 0.56]]] },
  crown: { o: [[-0.42, 0], [0.42, 0], [0.42, 0.34], [0.62, 0.98], [0.32, 0.66], [0.22, 1.2], [0, 0.72], [-0.26, 1.06], [-0.32, 0.64], [-0.62, 0.9], [-0.42, 0.34]] },
  moon: { o: [[-0.08, 0], [0.1, 0], [0.1, 0.2], ...arc(0, 0.82, 0.6, 0.62, -70, 95, 9), [0.24, 1.14], [0.3, 0.86], [0.2, 0.56], [-0.12, 0.42], [-0.42, 0.5], [-0.3, 0.3]] },
  fish: { o: [[-0.08, 0], [0.08, 0], [0.08, 0.34], [0.4, 0.42], [0.7, 0.72], [0.5, 0.98], [0.12, 1.16], [0.02, 1.36], [-0.12, 1.12], [-0.4, 0.86], [-0.78, 1.14], [-0.68, 0.74], [-0.8, 0.38], [-0.42, 0.62], [-0.08, 0.36]] },
  boot: { o: [[-0.34, 0], [-0.06, 0], [0, 0.1], [0.62, 0], [0.72, 0.16], [0.5, 0.36], [0.14, 0.5], [0.1, 0.78], [0.18, 1.24], [-0.34, 1.3], [-0.26, 0.7], [-0.4, 0.36]] },
};
/** Round ones, turned like chair legs. */
const TURNED = { candle: [[0.46, 0], [0.5, 0.12], [0.2, 0.2], [0.17, 1.0], [0.22, 1.04], [0.06, 1.1], [0.15, 1.28], [0.12, 1.44], [0, 1.72]], balls: [[0.12, 0], [0.12, 0.1], [0.42, 0.26], [0.5, 0.5], [0.4, 0.74], [0.12, 0.88], [0.3, 0.98], [0.34, 1.14], [0.28, 1.3], [0.1, 1.38], [0.18, 1.46], [0.2, 1.56], [0.12, 1.68], [0, 1.7]], pawn: [[0.44, 0], [0.44, 0.14], [0.2, 0.3], [0.14, 0.78], [0.32, 0.86], [0.32, 0.94], [0.16, 0.98], [0.28, 1.12], [0.3, 1.3], [0.2, 1.46], [0, 1.52]] };
export function shape(b, kind, x, y, z, ry = 45, s = 1) {
  const c = p => { const k = 0.85 + 0.5 * lump(p[0] * 2.1, p[1] * 2.1, p[2] * 2.1); return [2.6 * k, 3.4 * k, 3.4 * k]; };
  if (TURNED[kind]) { b.at({ x, y, z, s, rz: 3 }, () => { b.lathe('snowleaf', 0, 0, 0, TURNED[kind], 9, { color: c }); const t = TURNED[kind].at(-1)[1]; b.lathe('snow', 0, t - 0.17, 0, [[0.21, 0], [0.15, 0.12], [0, 0.2]], 8, { color: snow(1.1) }); }); return; }
  if (kind === 'screw') { b.at({ x, y, z, s }, () => b.surf('snowleaf', (u, v) => { const a = u * TAU, r = 0.5 * (1 - v) ** 0.85 * (0.72 + 0.28 * Math.cos(a - v * 17)); return [Math.sin(a) * r, v * 1.75, Math.cos(a) * r]; }, 10, 16, { color: c })); return; }
  const q = SHAPES[kind]; cutLeaf(b, q.o, 0.34, { at: [x, y - 0.02, z], ry, s, holes: q.h });
}
/** [shape, x, z, turn, size]: a different one near every junction worth remembering, so 'the lamp by the teapot' means something. */
export const MARKS = [['hare', 6, 12, 90, 0.8], ['hare', 6, 13, -90, 0.8], ['teapot', 2, 10, 45, 1.15], ['key', 10, 10, -45, 1.25], ['moon', 3, 3, 45, 1.15], ['crow', 10, 2, -45, 1.2], ['boot', 1, 6, 45, 1.1], ['screw', 12, 6, 0, 1.1], ['balls', 4, 7, 0, 1.05], ['crown', 8, 9, -45, 1.15], ['fish', 6, 2, 45, 1.15], ['pawn', 3, 12, 0, 1.2], ['candle', 12, 12, 0, 1.15]].map(([k, i, j, r, s]) => [k, -34 + i * S, -73 + j * S, r, s]);
