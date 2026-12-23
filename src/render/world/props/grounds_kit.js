// Shared by the yard, the glasshouse and the maze: leaves, bushes, briars, lanterns, people cut out of hedge.
import { norm, cross } from '../geo.js';
export const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
export const rng = (s = 7) => (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * s / 2147483647; };
/** Lumps for leaves, stone and snow, 0..1, the same everywhere for the same point. */
export const lump = (x, y, z) => 0.5 + 0.22 * Math.sin(x * 3.1 + Math.sin(z * 2.3 + y * 1.7) * 1.3) + 0.16 * Math.sin(y * 4.3 + x * 1.9 + z * 3.7) + 0.12 * Math.sin(x * 7.7 - z * 6.1 + y * 5.3);
/** Height of the snow in the yard: flat along the drive, drifts beyond 5 m. */
export const snowHeight = (x, z) => { const d = Math.max(0, Math.abs(x) - 5) / 5; return -0.02 + Math.min(1, d) * (0.18 + 0.22 * Math.sin(x * 0.55 + z * 0.3) * Math.sin(z * 0.41 - x * 0.2) + 0.1 * Math.sin(x * 1.7) * Math.sin(z * 1.3)) + Math.max(0, d - 1.6) * 0.5; };
/** Draw in world metres instead of the prop's own space. */
export const inWorld = (P, fn) => { const B = P.B, m = B.m; B.m = null; try { fn(B); } finally { B.m = m; } };
/** How squarely the person holding this phone looks at a point: 1 = dead centre. */
export function gaze(S, x, y, z) {
  const m = S.me, dx = x - m.x, dy = y - (m.y + 1.5), dz = z - m.z, d = Math.hypot(dx, dy, dz) || 1, c = Math.cos(m.pitch || 0), a = m.yaw || 0;
  return (-Math.sin(a) * c * dx + Math.sin(m.pitch || 0) * dy - Math.cos(a) * c * dz) / d;
}
/** Nearest player to a point, and how far. */
export function closest(S, x, z) { let b = null, d = 1e9; for (const p of Object.values(S.players)) { const q = Math.hypot(p.x - x, p.z - z); if (q < d && p.st !== 'away') { d = q; b = p; } } return [b, d]; }
/** Turn an angle toward another by at most step, the short way. */
export const turn = (a, b, step) => { const d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + clamp(d, -step, step); };

// ---- leaf pictures: sprays with ragged edges on the picture sheet
const spray = (seed, snow) => (g, W) => {
  const R = rng(seed), leaf = (x, y, l, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(-l / 2, 0); g.quadraticCurveTo(-l * 0.05, -l * 0.34, l / 2, 0); g.quadraticCurveTo(-l * 0.05, l * 0.34, -l / 2, 0); g.fill(); g.strokeStyle = 'rgba(8,16,14,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-l / 2, 0); g.lineTo(l / 2, 0); g.stroke(); g.restore(); };
  g.strokeStyle = '#2a2019'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + R(); g.beginPath(); g.moveTo(W / 2, W / 2); g.lineTo(W / 2 + Math.cos(a) * W * 0.4, W / 2 + Math.sin(a) * W * 0.4); g.stroke(); }
  const dark = ['#16261d', '#1c3226', '#21392b'], lit = ['#3c6146', '#4d7850', '#5e8a5a', '#6f9a66'];
  for (let i = 0; i < 150; i++) { const k = i / 150, a = R() * TAU, r = Math.sqrt(R()) * W * (0.44 - k * 0.1); leaf(W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r, W * R(0.1, 0.16), a + R(-0.8, 0.8), k < 0.4 ? dark[i % 3] : lit[Math.floor(R() * 4) % 4]); }
  if (snow) for (let i = 0; i < 46; i++) { const a = R() * TAU, r = Math.sqrt(R()) * W * 0.38; leaf(W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r * 0.8 - 8, W * R(0.08, 0.15), a, ['#c9d6ee', '#e6eefb', '#aebfde'][i % 3]); }
};
export const leafRects = P => ({ leaf: [P.paint('gr_leaf0', 176, 176, spray(11)), P.paint('gr_leaf1', 176, 176, spray(29))], snow: P.paint('gr_leaf2', 176, 176, spray(47, true)) });
/** A drooping blade with a mid rib: kind 'palm' | 'fern' | 'pine'. Tip at the top of the picture. */
export const frondRect = (P, kind) => P.paint('gr_' + kind, 96, 224, (g, W, H) => {
  const R = rng(kind.length * 31), pine = kind === 'pine', n = pine ? 60 : kind === 'fern' ? 30 : 24; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const t = i / (n - 1), y = H * (0.97 - t * 0.93), l = (kind === 'palm' ? Math.sin(Math.min(1, t * 1.25 + 0.12) * 2.6) * 0.5 : (1 - t) * 0.46 + 0.05) * W; for (const s of [-1, 1]) { g.strokeStyle = pine ? ['#1d2f2b', '#2c463f', '#3e5b4e'][Math.floor(R() * 3) % 3] : ['#1b3430', '#27483c', '#365c48', '#527555'][Math.floor(R() * 4) % 4]; g.lineWidth = pine ? 2.6 : kind === 'fern' ? 5 : 4.6; g.beginPath(); g.moveTo(W / 2, y); g.quadraticCurveTo(W / 2 + s * l * 0.6, y - H * 0.02, W / 2 + s * l, y + (pine ? -H * 0.05 : H * R(0.01, 0.05))); g.stroke(); } }
  g.strokeStyle = pine ? '#4a3626' : '#7f8a62'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, H); g.lineTo(W / 2, H * 0.04); g.stroke();
  if (pine) for (let i = 0; i < 26; i++) { g.fillStyle = '#d5e0f3'; g.beginPath(); g.ellipse(W * R(0.25, 0.75), H * R(0.25, 0.95), R(3, 7), R(2, 4), 0, 0, 7); g.fill(); }
});
/** One picture card at p, facing nf, lit as if facing ns. o: {spin, both, color, w, h} */
export function leafCard(B, rect, p, nf, ns, size, o = {}) {
  const n = norm(nf) || [0, 1, 0], a = norm(cross(Math.abs(n[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], n)), b = cross(n, a), c = Math.cos(o.spin || 0), s = Math.sin(o.spin || 0), w = (o.w || size) / 2, h = (o.h || size) / 2, L = norm(ns) || n, k = B.bucket('paint'), col = o.color || [1, 1, 1];
  const U = [0, 1, 2].map(i => a[i] * c + b[i] * s), V = [0, 1, 2].map(i => b[i] * c - a[i] * s), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const f of o.both ? [1, -1] : [1]) { const st = q.map(([x, y]) => B.vert(k, [0, 1, 2].map(i => p[i] + U[i] * w * x + V[i] * h * y), L, x < 0 ? rect[0] : rect[2], y < 0 ? rect[1] : rect[3], col)); f > 0 ? k.idx.push(st[0], st[1], st[2], st[0], st[2], st[3]) : k.idx.push(st[0], st[2], st[1], st[0], st[3], st[2]); }
}
/** A frond bending under its own weight from p toward yaw a (radians); len long, droop 0..1. */
export function frond(B, rect, p, a, len, w, droop = 0.6, lift = 0.6, o = {}) {
  const k = B.bucket('paint'), nv = o.nv || 4, sx = Math.sin(a), cz = Math.cos(a), col = o.color || [1, 1, 1], rows = [];
  for (let j = 0; j <= nv; j++) { const t = j / nv, r = len * t * (1 - droop * 0.35 * t), y = len * (lift * t - droop * t * t), row = [], tilt = lift - 2 * droop * t, nn = norm([-sx * tilt, 1, -cz * tilt]);
    for (const e of [-1, 0, 1]) row.push([[p[0] + sx * r + cz * e * w / 2, p[1] + y - Math.abs(e) * w * 0.16, p[2] + cz * r - sx * e * w / 2], nn, rect[0] + (rect[2] - rect[0]) * (e + 1) / 2, rect[1] + (rect[3] - rect[1]) * t]); rows.push(row); }
  for (const f of [1, -1]) { const id = rows.map(r => r.map(([q, n, u, v]) => B.vert(k, q, f > 0 ? n : n.map(x => x * 0.6 + 0.2), u, v, f > 0 ? col : col.map(c => c * 0.75)))); for (let j = 0; j < nv; j++) for (let i = 0; i < 2; i++) { const [q, r, s, t] = [id[j][i], id[j][i + 1], id[j + 1][i + 1], id[j + 1][i]]; f > 0 ? k.idx.push(q, r, s, q, s, t) : k.idx.push(q, s, r, q, t, s); } }
}
export const YEW = [0.5, 0.85, 0.62];
/** Clipped bush: a lumpy body with leaf sprays standing off it. o: {e, n, size, color, snow 0..1, mat, seed} */
export function bush(P, cx, cy, cz, w, h, d, o = {}) {
  const B = P.B, R = rng(o.seed || Math.floor(P.rnd(1, 9e5))), rects = leafRects(P), col = o.color || YEW, amp = o.amp ?? 0.07, big = Math.max(w, h, d);
  B.pillow(o.mat || 'snowleaf', cx, cy, cz, w, h, d, { e: o.e ?? 0.8, nu: o.nu || 10, nv: o.nv || 7, color: p => { const k = 0.8 + 0.9 * lump(p[0] * 2, p[1] * 2, p[2] * 2); return col.map(c => c * k); }, f: p => { const k = 1 + (lump(p[0] * 2.2 + cx, p[1] * 2.2, p[2] * 2.2 + cz) - 0.5) * 2 * amp / big * 2; return [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k, cz + (p[2] - cz) * k]; } });
  const n = Math.round((o.n ?? 14) * 1.7), sz = (o.size ?? big * 0.5) * 1.15;
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.399 + R(), r = Math.sqrt(1 - y * y), e = 1 - (o.e ?? 0.8) * 0.5 + 0.5, dir = [Math.sin(a) * r, y, Math.cos(a) * r], p = [cx + dir[0] * w / 2 * e * 1.03, cy + dir[1] * h / 2 * 1.03, cz + dir[2] * d / 2 * e * 1.03]; const f = [dir[0] + R(-0.35, 0.35), dir[1] + R(-0.2, 0.35), dir[2] + R(-0.35, 0.35)], k = R(0.95, 1.5);
    leafCard(B, dir[1] > 0.35 && R() < (o.snow ?? 0.8) ? rects.snow : rects.leaf[i & 1], p, f, dir, sz * R(0.75, 1.15), { spin: R() * TAU, both: o.both, color: [k, k, k] }); }
}
/** Thorny stem along pts [[x,y,z,r]]. */
export function briar(B, pts, seed = 5, o = {}) {
  const R = rng(seed), c = o.color || [0.42, 0.3, 0.26]; B.tube(o.mat || 'bark', pts, o.seg || 5, { color: c });
  for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L / (o.gap || 0.11))); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, g = R() * TAU, r = mix(a[3], b[3], t), l = r * 1.6 + 0.02, u = norm([Math.sin(g), Math.cos(g) * 0.8, Math.sin(g * 2.1)]); const p = [0, 1, 2].map(q => mix(a[q], b[q], t)); B.tube('bone', [[...p.map((v, q) => v + u[q] * r * 0.7), r * 0.5 + 0.004], [...p.map((v, q) => v + u[q] * (r + l)), 0.0005]], 3, { color: [0.5, 0.2, 0.18] }); } }
}
/** Brass storm lantern hanging from (x,y,z), about 0.34 tall at s=1. o: {lit, ch, lamp, reach, col} */
export function lantern(P, x, y, z, s = 1, o = {}) {
  const B = P.B, L = o.lit !== false, g = o.glow || [2.3, 1.25, 0.42];
  B.tube('brass', Array.from({ length: 7 }, (_, i) => { const a = i / 6 * TAU; return [x + Math.sin(a) * 0.035 * s, y - 0.035 * s + Math.cos(a) * 0.035 * s, z, 0.006 * s]; }), 4);
  B.lathe('brass', x, y - 0.4 * s, z, [[0.075 * s, 0], [0.085 * s, 0.02 * s], [0.06 * s, 0.05 * s]], 8, { color: [0.85, 0.75, 0.6] }); B.lathe('brass', x, y - 0.18 * s, z, [[0.1 * s, 0], [0.085 * s, 0.03 * s], [0.035 * s, 0.09 * s], [0.02 * s, 0.11 * s]], 8, { color: [0.85, 0.75, 0.6] });
  B.lathe(L ? (o.mat || 'glowB') : 'glass', x, y - 0.35 * s, z, [[0.052 * s, 0], [0.066 * s, 0.08 * s], [0.05 * s, 0.17 * s]], 8, { color: L ? p => { const k = 0.5 + 0.9 * Math.exp(-(((p[1] - y + 0.28 * s) / (0.06 * s)) ** 2)); return g.map(v => v * k * 0.6); } : [0.7, 0.8, 0.9] });
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.78, u = Math.sin(a) * 0.072 * s, v = Math.cos(a) * 0.072 * s; B.tube('brass', [[x + u, y - 0.36 * s, z + v, 0.006 * s], [x + u, y - 0.17 * s, z + v, 0.006 * s]], 3); }
  if (L) { P.flame(x, y - 0.27 * s, z, 0.1 * s); P.halo(x, y - 0.27 * s, z, 1.3 * s, 'base', o.halo ?? 0.55); if (o.lamp) P.lamp(x, y - 0.3 * s, z, [1, 0.58, 0.25], o.lamp, o.reach || 6, 0, { flick: true }); }
}
/** Real hats for people who are not there. (x,y,z) = crown of the head. */
export function hat(B, kind, x, y, z, o = {}) {
  B.at({ x, y, z, rx: o.rx || 0, rz: o.rz || 6, ry: o.ry || 0 }, () => {
    if (kind === 'bowler') { B.lathe('velvet', 0, 0, 0, [[0, -0.005], [0.21, 0], [0.225, 0.025], [0.15, 0.03], [0.15, 0.1], [0.1, 0.16], [0, 0.175]], 14, { color: [0.12, 0.1, 0.11] }); B.lathe('velvet', 0, 0.03, 0, [[0.153, 0], [0.153, 0.035]], 14, { color: [0.3, 0.1, 0.1] }); }
    if (kind === 'top') { B.lathe('velvet', 0, 0, 0, [[0, -0.005], [0.22, 0], [0.235, 0.03], [0.14, 0.02], [0.135, 0.2], [0.15, 0.32], [0, 0.325]], 14, { color: [0.1, 0.1, 0.13] }); B.lathe('velvet', 0, 0.02, 0, [[0.145, 0], [0.142, 0.05]], 14, { color: [0.5, 0.42, 0.3] }); }
    if (kind === 'boater') { B.lathe('wicker', 0, 0, 0, [[0, -0.005], [0.22, 0], [0.225, 0.015], [0.135, 0.018], [0.135, 0.1], [0, 0.105]], 14, { color: [1.5, 1.25, 0.8] }); B.lathe('velvet', 0, 0.022, 0, [[0.139, 0], [0.139, 0.045]], 14, { color: [0.6, 0.12, 0.12] }); }
    if (kind === 'bonnet') { B.lathe('linen', 0, 0, 0.02, [[0.19, -0.03], [0.2, 0.03], [0.15, 0.13], [0, 0.17]], 12, { color: [0.95, 0.9, 0.85] }); B.surf('linen', (u, v) => { const a = (u - 0.5) * 3.3; return [Math.sin(a) * (0.19 + v * 0.08), 0.06 + Math.cos(a) * 0.06 * (1 + v), -0.03 - Math.cos(a) * (0.13 + v * 0.1)]; }, 10, 2, { color: [1, 0.95, 0.9] }); B.surf('linen', (u, v) => { const a = (0.5 - u) * 3.3; return [Math.sin(a) * (0.19 + v * 0.08), 0.06 + Math.cos(a) * 0.06 * (1 + v), -0.03 - Math.cos(a) * (0.13 + v * 0.1)]; }, 10, 2, { color: [0.6, 0.55, 0.6] }); }
    if (kind === 'cap') { B.pillow('linen', 0, 0.045, 0.01, 0.34, 0.12, 0.36, { e: 0.8, color: [0.45, 0.38, 0.3] }); B.pillow('linen', 0, 0.01, -0.18, 0.24, 0.025, 0.16, { e: 0.8, color: [0.38, 0.32, 0.26] }); }
    if (kind !== 'cap') B.pillow('snow', 0, kind === 'top' ? 0.33 : kind === 'boater' ? 0.11 : 0.165, 0, 0.17, 0.05, 0.17, { e: 0.9, nu: 8, nv: 4 });
  });
}
/** Leather glove at the end of an arm, pointing along local -Z, one finger out. */
export function glove(B, c = [0.5, 0.32, 0.2]) {
  B.at({ rx: -90 }, () => { B.lathe('leather', 0, -0.07, 0, [[0.052, 0], [0.056, 0.035], [0.04, 0.06]], 8, { color: c }); });
  B.pillow('leather', 0, 0, -0.045, 0.085, 0.05, 0.1, { e: 0.7, nu: 8, nv: 5, color: c }); B.tube('leather', [[0.028, 0.004, -0.08, 0.015], [0.03, 0.01, -0.13, 0.014], [0.03, 0.012, -0.18, 0.011]], 5, { color: c });
  for (const [i, x] of [0.008, -0.014, -0.034].entries()) B.tube('leather', [[x, 0, -0.085, 0.014], [x, -0.016, -0.115 + i * 0.004, 0.014], [x, -0.04, -0.09, 0.012]], 5, { color: c }); B.tube('leather', [[-0.04, 0, -0.03, 0.015], [-0.058, 0.02, -0.07, 0.012]], 5, { color: c });
}
/** A person clipped out of yew, about 2 m tall, looking along -Z, one arm out toward `point` degrees.
 *  detail 0 = two bumps and a stalk ... 4 = eyes, collar, fingers. o: {hat, holds:'lantern'|'glove'|'shears'|null, point, detail, h} */
export function bushPerson(P, o = {}) {
  const B = P.B, D = o.detail ?? 4, k = (o.h || 1.95) / 1.95, R = P.rnd, col = o.color || [1.0, 1.4, 1.15], S = Math.floor(R(1, 9e5)), b = (x, y, z, w, h, d, q = {}) => bush(P, x, y, z, w, h, d, { color: col, seed: S + Math.floor(y * 97 + x * 31), both: false, ...q });
  B.at({ s: k }, () => {
    b(0, 0.42, 0, 0.62, 0.95, 0.56, { e: 0.55, n: 12, size: 0.34, snow: 0 }); // hem
    if (D < 1) { b(0, 1.05, 0, 0.5, 1.0, 0.46, { n: 14, size: 0.36 }); return; }
    b(0, 1.12, 0, 0.5, 0.72, 0.36, { e: 0.7, n: 14, size: 0.28 }); b(0, 1.4, 0, 0.62, 0.22, 0.32, { e: 0.8, n: 8, size: 0.22 });
    b(0, 1.72, 0, D < 2 ? 0.36 : 0.3, 0.36, D < 2 ? 0.36 : 0.32, { e: 0.95, n: D < 2 ? 12 : 9, size: 0.17, amp: 0.03, nu: 12, nv: 9 });
    if (D >= 2) { for (const s of [-1, 1]) B.pillow('soot', s * 0.062, 1.745, -0.148, 0.062, 0.05, 0.03, { e: 1, nu: 7, nv: 4, color: [0.12, 0.1, 0.1] }); if (D >= 3) { B.pillow('leaf', 0, 1.7, -0.165, 0.045, 0.09, 0.06, { e: 0.9, nu: 7, nv: 5, color: [0.5, 0.75, 0.55] }); B.pillow('soot', 0, 1.635, -0.142, 0.11, 0.014, 0.03, { e: 0.8, nu: 7, nv: 4, color: [0.1, 0.09, 0.09] }); } }
    const arm = (x, y, z, ry, rx, len, fn) => B.at({ x, y, z, ry, rx }, () => { b(0, 0, -len * 0.45, 0.17, 0.17, len, { e: 0.8, n: 7, size: 0.18, amp: 0.03, nu: 8 }); B.at({ z: -len * 0.95 }, () => fn?.()); });
    if (D >= 2) { const pt = o.point ?? 0, s = Math.sin(pt * Math.PI / 180) > 0 ? -1 : 1; // the arm on that side does the pointing
      arm(s * 0.24, 1.4, 0, pt, 6, 0.62, () => { if (o.holds === 'glove' || o.holds === 'lantern') glove(B, R() < 0.5 ? [0.5, 0.3, 0.18] : [0.85, 0.8, 0.72]); });
      arm(-s * 0.27, 1.36, 0, s * 14, o.holds === 'lantern' ? -48 : -72, 0.52, () => { if (o.holds !== 'lantern') return; B.tube('leather', [[0, 0, 0.02, 0.05], [0, 0, -0.06, 0.03]], 6, { color: [0.4, 0.28, 0.2] }); });
      if (o.holds === 'lantern') { const a = s * 14 * Math.PI / 180, L = 0.52, y = 1.36 - Math.sin(0.838) * L, r = Math.cos(0.838) * L; lantern(P, -s * 0.27 - Math.sin(a) * r, y + 0.0, -Math.cos(a) * r - 0.05, 1, { lamp: o.lamp ?? 1.5, reach: 6.5 }); } }
    if (o.hat && D >= 3) hat(B, o.hat, 0, 1.87, 0, { rz: R(-9, 9), rx: R(-6, 4) });
  });
}
/** Drift of snow lying on something: soft heap w by d, h high. */
export const drift = (B, x, y, z, w, d, h, o = {}) => B.surf('snow', (u, v) => { const a = u * TAU, r = Math.sin((1 - v) * Math.PI / 2), l = 0.6 + 0.75 * lump(x + Math.sin(a) * 1.7, z, Math.cos(a) * 1.7); return [x + Math.sin(a) * w / 2 * r * l, y + h * Math.cos((1 - v) * Math.PI / 2), z + Math.cos(a) * d / 2 * r * l]; }, o.nu || 12, o.nv || 4, o);
/** Icicles along a line, seen from below. */
export function icicles(B, a, b, n, len, seed = 3) { const R = rng(seed); for (let i = 0; i < n; i++) { const t = (i + R(0.1, 0.9)) / n, l = len * R(0.25, 1) * (0.5 + 0.5 * Math.abs(Math.sin(t * 9 + seed))), r = 0.014 + l * 0.045; const p = [0, 1, 2].map(k => mix(a[k], b[k], t)); B.tube('porcelain', [[p[0], p[1] - l, p[2], 0.001], [p[0], p[1], p[2], r]], 4, { color: q => { const k = 0.7 + 0.6 * (p[1] - q[1]) / l; return [0.62 * k, 0.8 * k, 1.05 * k]; } }); } }
/** Envelopes and cards addressed by many hands. */
export const letterRect = (P, i) => P.paint('gr_letter' + i % 3, 96, 64, (g, W, H) => { const R = rng(i * 77 + 5); g.fillStyle = ['#d8c9a4', '#e8e0cc', '#b9a27c'][i % 3]; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(80,55,30,.45)'; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2); g.fillStyle = ['#8c2f2a', '#33507a', '#3c6a48'][i % 3]; g.fillRect(W - 23, 7, 16, 19); g.fillStyle = 'rgba(255,240,210,.6)'; g.fillRect(W - 19, 11, 8, 11); g.strokeStyle = 'rgba(40,28,20,.8)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(18 + k * 4, 26 + k * 8); for (let x = 0; x < 9; x++) g.lineTo(22 + k * 4 + x * 4.4, 26 + k * 8 + R(-3, 3)); g.stroke(); } g.strokeStyle = 'rgba(30,20,20,.5)'; g.beginPath(); g.arc(W - 30, 17, 9, 0, 7); g.stroke(); });
/** Last frame's S, for shell effects drawn through C.animate, which only get the time. */
export const live = { S: null };

/** Ragged old pine with hooked boughs and a bent back. Drawn in world metres, for the dark beyond the garden. */
export function crookPine(B, x, y, z, h, seed = 1, k = 1, nv = 2) {
  const R = rng(seed * 131 + 7), la = R(0, TAU), ln = R(0.06, 0.2) * h, tw = R(0, TAU), at = t => [x + Math.sin(la) * ln * t * t + Math.sin(tw + t * 5) * 0.03 * h * t, y + h * t, z + Math.cos(la) * ln * t * t]; B.tube('bark', [0, 0.25, 0.5, 0.75, 1].map(t => [...at(t), h * 0.022 * (1.05 - t)]), 5, { color: [0.3 * k, 0.3 * k, 0.36 * k] });
  for (let i = 0; i < 6; i++) { const t0 = 0.17 + i * 0.135, c = at(t0), r = h * (0.27 - i * 0.036) * R(0.85, 1.15), n = 7 - (i >> 1), ph = R(0, TAU), J = Array.from({ length: n }, () => R(0.62, 1.15)), H = h * 0.2; B.surf('snowleaf', (u, v) => { const g = u * n, j = Math.floor(g + 1e-4) % n, f = g - Math.floor(g + 1e-4), tip = Math.max(0, 1 - Math.abs(f - 0.5) * 2), q = (1 - v) * r * (0.32 + 0.68 * tip * J[j]), a = ph + u * TAU; return [c[0] + Math.sin(a) * q, c[1] + H * v - (1 - v) * tip * r * 0.5 + (1 - v) ** 3 * tip * r * 0.22, c[2] + Math.cos(a) * q]; }, n * 2, nv, { color: p => { const q = 0.35 + 0.55 * (p[1] - y) / h + 0.25 * lump(p[0], p[1], p[2]); return [0.4 * q * k, 0.56 * q * k, 0.62 * q * k]; } }); }
}
/** Crooked climbing root or bramble along the ground from a to b. */
export function root(B, a, b, r, seed, c = [0.6, 0.55, 0.5]) { const R = rng(seed), n = 17, dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, w = l * 0.09, p1 = R(0, 6), p2 = R(0, 6); const pts = Array.from({ length: n }, (_, i) => { const t = i / (n - 1), s = Math.sin(t * 9 + p1) * w * Math.sin(t * Math.PI) + Math.sin(t * 23 + p2) * w * 0.4; return [mix(a[0], b[0], t) - dz / l * s, mix(a[1], b[1], t) + Math.max(-0.02, 0.035 * Math.sin(t * 13 + p1)), mix(a[2], b[2], t) + dx / l * s, r * (1 - t * 0.75) * (0.85 + 0.35 * Math.sin(i * 2.3 + p2))]; }); B.tube('wood', pts, 6, { color: c }); return pts; }
