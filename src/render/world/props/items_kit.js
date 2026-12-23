// Small shapes and pictures shared by the items_*.js files.
import { write, specks } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
export { write, specks };
export const T = WORLD_TEXT.items, TAU = Math.PI * 2, /* gold is kept for time and memories; other metal is dull, keys are bone */ GOLD = [1.25, 1.05, 0.7], DULL = [0.62, 0.6, 0.56], BONE = [1.32, 1.22, 1.0], INK = '#2a1c14';
export const arc = (n, a0, a1, f) => Array.from({ length: n + 1 }, (_, i) => f(a0 + (a1 - a0) * i / n, i / n));
/** Closed or open ring of tube. plane 'xy' stands up, 'xz' lies flat. */
export function ring(B, mat, cx, cy, cz, r, t, o = {}) { const a0 = o.a0 ?? 0, a1 = o.a1 ?? TAU, k = o.k || 1; B.tube(mat, arc(o.n || 14, a0, a1, a => o.plane === 'xz' ? [cx + Math.sin(a) * r, cy, cz + Math.cos(a) * r * k, t] : o.plane === 'yz' ? [cx, cy + Math.cos(a) * r * k, cz + Math.sin(a) * r, t] : [cx + Math.sin(a) * r, cy + Math.cos(a) * r * k, cz, t]), o.seg || 5, { color: o.color }); }
/** Straight or bent rod through points [[x,y,z],...] of one thickness. */
export const rod = (B, mat, pts, r, o = {}) => B.tube(mat, pts.map((p, i) => [p[0], p[1], p[2], p[3] ?? r]), o.seg || 6, o);
export const ball = (B, mat, x, y, z, r, color, o = {}) => B.pillow(mat, x, y, z, r * 2, (o.ry ?? r) * 2, (o.rz ?? r) * 2, { e: 1, nu: o.nu || 10, nv: o.nv || 6, color, f: o.f });
/** Lay a painted picture on the front (-Z) of an egg shape: faces, labels on jars. */
export const wrap = (B, mat, rect, cx, cy, cz, rx, ry, rz, az, el, o = {}) => B.surf(mat, (u, v) => { const a = (u - 0.5) * az, e = (v - 0.5) * el, c = o.tube ? 1 : Math.cos(e); return [cx - Math.sin(a) * rx * c, cy + (o.tube ? (v - 0.5) * ry : Math.sin(e) * ry), cz - Math.cos(a) * rz * c]; }, o.nu || 6, o.tube ? 1 : 4, { color: o.color, uv: (u, v) => [rect[0] + (rect[2] - rect[0]) * u, rect[1] + (rect[3] - rect[1]) * v] });
/** Old paper: cream, foxed, darker at the edges. */
export function paper(g, w, h, base = '#e6d9b8', edge = 'rgba(96,58,20,.45)', seed = 5) { g.fillStyle = base; g.fillRect(-3, -3, w + 6, h + 6); const r = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) * 0.56); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, edge); g.fillStyle = r; g.fillRect(-3, -3, w + 6, h + 6); specks(g, w, h, 14, 'rgba(120,76,30,.18)', 0.6, 3.5, seed); }
/** Little emblems: the song notes and the family marks. s = radius. */
export function mark(g, k, x, y, s, color = INK, fill = true) {
  g.save(); g.translate(x, y); g.fillStyle = g.strokeStyle = color; g.lineWidth = s * 0.16; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (k === 'moon') { g.arc(0, 0, s, 0.9, 5.4); g.arc(s * 0.42, -s * 0.12, s * 0.72, 5.1, 1.25, true); }
  if (k === 'star') for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.45 : s * 1.05, a = i * Math.PI / 5; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); }
  if (k === 'bird') { g.moveTo(-s, -s * 0.1); g.quadraticCurveTo(-s * 0.5, -s * 0.9, s * 0.1, -s * 0.2); g.quadraticCurveTo(s * 0.4, -s * 0.8, s * 1.1, -s * 0.45); g.quadraticCurveTo(s * 0.7, s * 0.1, s * 0.35, s * 0.4); g.quadraticCurveTo(-s * 0.2, s * 0.7, -s * 0.9, s * 0.65); g.quadraticCurveTo(-s * 0.4, s * 0.2, -s, -s * 0.1); }
  if (k === 'door') { g.moveTo(-s * 0.6, s); g.lineTo(-s * 0.6, -s * 0.4); g.arc(0, -s * 0.4, s * 0.6, Math.PI, 0); g.lineTo(s * 0.6, s); }
  if (k === 'clock') { g.arc(0, 0, s, 0, 7); }
  if (k === 'eye') { g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 1.1, s, 0); g.quadraticCurveTo(0, s * 1.1, -s, 0); }
  if (k === 'heart') { g.moveTo(0, s); g.bezierCurveTo(-s * 1.7, -s * 0.2, -s * 0.7, -s * 1.3, 0, -s * 0.45); g.bezierCurveTo(s * 0.7, -s * 1.3, s * 1.7, -s * 0.2, 0, s); }
  if (k === 'note') { g.ellipse(-s * 0.35, s * 0.65, s * 0.42, s * 0.3, -0.4, 0, 7); g.moveTo(s * 0.02, s * 0.6); g.lineTo(s * 0.02, -s); g.quadraticCurveTo(s * 0.3, -s * 0.4, s * 0.75, -s * 0.35); }
  if (k === 'paw') { g.ellipse(0, s * 0.4, s * 0.55, s * 0.45, 0, 0, 7); for (const [a, b] of [[-0.75, -0.1], [-0.28, -0.6], [0.28, -0.6], [0.75, -0.1]]) { g.moveTo(a * s, b * s); g.arc(a * s, b * s, s * 0.24, 0, 7); } }
  if (k === 'fish') { g.ellipse(-s * 0.15, 0, s * 0.75, s * 0.42, 0, 0, 7); g.moveTo(s * 0.5, 0); g.lineTo(s * 1.1, -s * 0.5); g.lineTo(s * 1.1, s * 0.5); g.closePath(); }
  const line = ['eye', 'clock'].includes(k) || !fill; if (line || k === 'note') g.stroke(); if (!line) g.fill();
  if (k === 'eye') { g.beginPath(); g.arc(0, 0, s * 0.36, 0, 7); g.fill(); } if (k === 'clock') { g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 0.55, s * 0.02); g.moveTo(0, 0); g.lineTo(s * 0.5, s * 0.55); g.stroke(); } if (k === 'door') { g.fillStyle = '#e6d9b8'; g.beginPath(); g.arc(s * 0.3, s * 0.3, s * 0.12, 0, 7); g.fill(); }
  g.restore();
}
/** A tent card or any stiff paper standing in an A. face = rect for the front, or null for plain. */
export function tent(P, face, w, h, lean = 16) { const { B } = P; B.at({ y: h, rx: lean }, () => { B.card('paint', face, 0, -h / 2, -0.004, w, h); B.box('parchment', -w / 2, -h, -0.003, w / 2, 0, 0.001, { color: [1.15, 1.08, 0.9] }); }); B.at({ y: h, rx: -lean }, () => B.box('parchment', -w / 2, -h, -0.001, w / 2, 0, 0.003, { color: [0.95, 0.86, 0.68] })); }
/** The rubber duck: hollow-eyed, slack-beaked, trying its best. s = scale. Returns nothing; the head top is at (0, 0.205, -0.052) times s. */
export function duck(B, { s = 1, color = [1.3, 0.86, 0.1], nu = 14, eyes = true, beak = [1.45, 0.42, 0.07] } = {}) {
  B.at({ s }, () => {
    const c = p => { const k = 0.62 + 0.44 * Math.min(1, p[1] / 0.09); return color.map(q => q * k); };
    B.pillow('lacquer', 0, 0.058, 0.012, 0.158, 0.116, 0.2, { e: 0.86, nu, nv: Math.round(nu * 0.6), color: c, f: p => { const t = Math.max(0, (p[2] - 0.035) / 0.077), w = 1 - 0.72 * t * t, sag = 1 + 0.12 * Math.max(0, 1 - p[1] / 0.05); return [p[0] * w * sag + 0.012 * t * t, Math.max(0, p[1]) + t * t * 0.085, p[2] + 0.012 * t]; } });
    B.pillow('lacquer', 0, 0.15, -0.052, 0.118, 0.112, 0.112, { e: 1, nu, nv: Math.round(nu * 0.7), color, f: p => { let k = 0; for (const q of [-1, 1]) { const d = Math.hypot(p[0] - q * 0.027, p[1] - 0.163); k = Math.max(k, p[2] < -0.06 ? Math.exp(-d * d * 3800) : 0); } const j = Math.max(0, 0.15 - p[1]) / 0.056; return [p[0] * (1 - 0.1 * j), p[1], p[2] + (eyes ? k * 0.009 : 0)]; } });
    for (const k of [-1, 1]) {
      B.pillow('lacquer', k * 0.072, 0.07, 0.03, 0.03, 0.066, 0.125, { e: 0.9, nu: Math.max(8, nu - 4), nv: 6, color: color.map(q => q * 0.84), f: p => { const t = Math.max(0, (p[2] - 0.03) / 0.06); return [p[0] * (1 + 0.16 * t), p[1] + t * t * 0.036, p[2]]; } });
      if (eyes) { const r = k > 0 ? 0.0205 : 0.018; // sockets, one bigger than the other, with a pinprick of somebody inside
        B.pillow('soot', k * 0.0265, 0.163, -0.0925, r * 2, r * 2.25, 0.021, { e: 1, nu: 10, nv: 7, color: [0.12, 0.1, 0.14] }); B.at({ x: k * 0.0265, y: 0.163, z: -0.0935 }, () => ring(B, 'lacquer', 0, 0, 0, r * 1.02, 0.0032, { k: 1.12, n: 12, seg: 4, color: color.map(q => q * 0.6) }));
        ball(B, 'glowA', k * 0.0265 - 0.003, 0.1615 + k * 0.0015, -0.1037, 0.0043, [0.95, 0.95, 0.85], { nu: 6, nv: 4 }); }
    }
    B.pillow('lacquer', 0, 0.137, -0.117, 0.064, 0.017, 0.062, { e: 0.8, nu: 10, nv: 5, color: beak, f: p => [p[0], p[1] + Math.max(0, -0.12 - p[2]) * 0.45 - 0.006 * (p[0] / 0.03) ** 2, p[2]] }); B.pillow('lacquer', 0.002, 0.122, -0.108, 0.046, 0.011, 0.042, { e: 0.8, nu: 8, nv: 4, color: beak.map(q => q * 0.6), f: p => [p[0], p[1] - Math.max(0, -0.108 - p[2]) * 0.35, p[2]] });
  });
}
/** Run draw() while every point it makes in B goes through f(p) -> p. */
export function warped(B, f, draw) { const vert = B.vert; B.vert = function (b, ...a) { const i = vert.call(this, b, ...a), j = i * 3, q = f([b.pos.a[j], b.pos.a[j + 1], b.pos.a[j + 2]]); b.pos.a[j] = q[0]; b.pos.a[j + 1] = q[1]; b.pos.a[j + 2] = q[2]; return i; }; const own = Object.hasOwn(B, 'vert') && vert !== Object.getPrototypeOf(B).vert; try { return draw(); } finally { if (own) B.vert = vert; else delete B.vert; } }
/** Nothing in this house was made straight. Leans, twists and pinches a whole model by hand, a little differently for each thing (the same in every room). k = how much. */
export const crooked = (model, k = 1) => P => {
  let n = 7; for (const ch of P.type + JSON.stringify({ ...P.o, home: 0 })) n = (n * 31 + ch.charCodeAt(0)) % 99991; const r = i => { const q = Math.sin(n * 0.37 + i * 91.7) * 43758.5; const v = (q - Math.floor(q)) * 2 - 1; return Math.sign(v) * (0.45 + 0.55 * Math.abs(v)) * k; };
  const H = Math.max(P.h, 0.12), W = Math.max(P.w, P.d, 0.1), lx = r(1) * 0.075 * H, lz = r(2) * 0.04 * H, tw = r(3) * 0.13, ta = r(4) * 0.09, sl = r(5) * 0.055, m = 0.006 * W * k, f1 = 9 / W, f2 = 7 / H;
  const o = [0, 0, 0], f = p => { const y = p[1] - o[1], t = Math.max(0, Math.min(1.3, y / H)), a = tw * t, w = 1 + ta * (t - 0.4), x0 = (p[0] - o[0]) * w, z0 = (p[2] - o[2]) * w, x = x0 * Math.cos(a) + z0 * Math.sin(a), z = z0 * Math.cos(a) - x0 * Math.sin(a), g = Math.min(1, t * 6); return [o[0] + x + lx * t * t + g * m * Math.sin(y * f2 + z * f1 + n), o[1] + y + sl * x * t, o[2] + z + lz * t * t + g * m * Math.sin(y * f2 * 1.3 + x * f1 + n * 2)]; };
  const part = P.part; P.part = (name, at, fn, opt) => part.call(P, name, at, (b, node) => warped(b, p => { const q = f([p[0] + at[0], p[1] + at[1], p[2] + at[2]]); return [q[0] - at[0], q[1] - at[1], q[2] - at[2]]; }, () => fn(b, node)), opt);
  try { warped(P.B, f, () => model(P)); } finally { P.part = part; }
};
/** Cone or flared cup with an inside, open at the top: [[r,y],...] outside bottom to top, wall t thick. */
export function cup(B, mat, x, y, z, prof, t, seg, o = {}) { B.lathe(mat, x, y, z, prof, seg, o); const n = prof.length - 1; B.lathe(mat, x, y, z, [prof[n], [prof[n][0] - t, prof[n][1]]], seg, { color: o.rim || o.color }); B.lathe(mat, x, y, z, [...prof].reverse().map(([r, h]) => [Math.max(0, r - t), h + (h === prof[0][1] ? t : 0)]).concat([[0, prof[0][1] + t]]), seg, { color: o.inside || o.color }); }
