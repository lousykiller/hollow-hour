// Small shapes and pictures shared by the items_*.js files.
import { write, specks } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
export { write, specks };
export const T = WORLD_TEXT.items, TAU = Math.PI * 2, GOLD = [1.25, 1.05, 0.7], INK = '#2a1c14';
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
/** The rubber duck. s = scale. Returns nothing; the head top is at (0, 0.205, -0.052) times s. */
export function duck(B, { s = 1, color = [1.35, 0.95, 0.12], nu = 14, eyes = true, beak = [1.5, 0.5, 0.08] } = {}) {
  B.at({ s }, () => {
    const c = p => { const k = 0.72 + 0.34 * Math.min(1, p[1] / 0.09); return color.map(q => q * k); };
    B.pillow('lacquer', 0, 0.058, 0.012, 0.15, 0.116, 0.2, { e: 0.86, nu, nv: Math.round(nu * 0.6), color: c, f: p => { const t = Math.max(0, (p[2] - 0.045) / 0.067); return [p[0] * (1 - 0.55 * t * t), Math.max(0, p[1]) + t * t * 0.05, p[2] + 0.012 * t]; } });
    ball(B, 'lacquer', 0, 0.15, -0.052, 0.056, color, { nu, nv: Math.round(nu * 0.6) });
    for (const k of [-1, 1]) { B.pillow('lacquer', k * 0.07, 0.072, 0.026, 0.03, 0.062, 0.115, { e: 0.9, nu: Math.max(8, nu - 4), nv: 6, color: color.map(q => q * 0.92), f: p => { const t = Math.max(0, (p[2] - 0.03) / 0.055); return [p[0], p[1] + t * t * 0.022, p[2]]; } }); if (eyes) { ball(B, 'lacquer', k * 0.027, 0.166, -0.098, 0.0115, [0.04, 0.03, 0.05], { nu: 8, nv: 5, rz: 0.008 }); ball(B, 'glowA', k * 0.03, 0.17, -0.1052, 0.003, [0.9, 0.9, 0.95], { nu: 5, nv: 3 }); } }
    B.pillow('lacquer', 0, 0.144, -0.112, 0.056, 0.015, 0.046, { e: 0.8, nu: 10, nv: 5, color: beak, f: p => [p[0], p[1] + Math.max(0, -0.115 - p[2]) * 0.35, p[2]] }); B.pillow('lacquer', 0, 0.134, -0.107, 0.044, 0.01, 0.034, { e: 0.8, nu: 8, nv: 4, color: beak.map(q => q * 0.75) });
  });
}
/** Cone or flared cup with an inside, open at the top: [[r,y],...] outside bottom to top, wall t thick. */
export function cup(B, mat, x, y, z, prof, t, seg, o = {}) { B.lathe(mat, x, y, z, prof, seg, o); const n = prof.length - 1; B.lathe(mat, x, y, z, [prof[n], [prof[n][0] - t, prof[n][1]]], seg, { color: o.rim || o.color }); B.lathe(mat, x, y, z, [...prof].reverse().map(([r, h]) => [Math.max(0, r - t), h + (h === prof[0][1] ? t : 0)]).concat([[0, prof[0][1] + t]]), seg, { color: o.inside || o.color }); }
