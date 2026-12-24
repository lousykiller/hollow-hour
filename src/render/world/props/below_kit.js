// Small things used all over the kitchen and cellar: pans, jars, plates, bibs, signs, and the state of Suet's fight.
import { write, specks } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
export { write, specks };
export const T = WORLD_TEXT.below, TAU = Math.PI * 2;
export const OAK = [0.88, 0.84, 0.76], DARK = [0.48, 0.42, 0.38], PINE = [1.2, 1.2, 1.02], BLACK = [0.42, 0.42, 0.46], COPPER = [0.84, 1.14, 1.14], CREAM = [0.98, 0.94, 0.84], RUST = [0.95, 0.6, 0.42];
import { ordersOf } from '../../../shared/deal.js';
/** How many of Suet's charges have landed. Which piece of the kitchen each one broke: struck(S, 'stove' | 'dresser' | 'cold'). */
export const landed = S => S.flags.suet_calm || S.flags.suet_rest || S.flags.soup_eaten || S.puz.case?.suet?.wrong || S.puz.case?.suet?.truth ? 3 : S.flags.suet_hits || Math.max(0, ordersOf(S.state).indexOf(S.state.boss?.need));
export const struck = (S, what) => landed(S) > ordersOf(S.state).indexOf(what);
export const suetFreed = S => !!(S.flags.suet_rest || S.puz.case?.suet?.done);
export const hiddenIn = (S, id) => { for (const p of Object.values(S.players)) if (p.hide === id) return true; return false; };
export const mix = (a, b, t) => a + (b - a) * t;
/** Eases P[key] toward a goal; returns the value. */
export const ease = (P, key, goal, S, rate = 4) => { const v = P[key] ?? goal; return P[key] = S.snap ? goal : v + (goal - v) * Math.min(1, S.dt * rate); };

/** Aged paper label with a line or two of handwriting. */
export const label = (P, key, text, w = 64, h = 40, o = {}) => P.paint('b_' + key, w, h, (g, W, H) => {
  g.fillStyle = o.bg || '#cdbb92'; g.fillRect(0, 0, W, H); specks(g, W, H, 14, 'rgba(90,60,20,.16)', 1, H * 0.16, key.length * 7 + 5); g.strokeStyle = o.edge || 'rgba(70,40,20,.75)'; g.lineWidth = Math.max(1.5, H * 0.045); if (o.edge !== 0) g.strokeRect(2.5, 2.5, W - 5, H - 5);
  const L = String(text).split('\n'), z = o.size || Math.min(H * 0.62 / L.length, W * 1.02 / Math.max(...L.map(l => l.length)) * 1.05);
  L.forEach((l, i) => write(g, l, W / 2, H * 0.5 + z * 0.42 + (i - (L.length - 1) / 2) * z * 1.35, z, { align: 'center', style: o.style, color: o.color, width: o.width || Math.max(1.6, z * 0.13), seed: key.length + 11, wobble: o.wobble ?? 0.4 }));
});
/** See-through writing in chalk. */
export const chalk = (P, key, w, h, fn) => P.paint('b_' + key, w, h, fn);

/** Saucepan or stockpot standing on (x,y,z). */
export function pot(B, x, y, z, r, h, o = {}) {
  const c = o.color || COPPER, m = o.mat || 'copper', s = o.seg || 10; B.lathe(m, x, y, z, [[0, 0], [r * 0.5, 0], [r * 0.96, h * 0.16], [r * 1.12, h * 0.38], [r * 1.0, h * 0.64], [r * 0.74, h * 0.85], [r * 0.78, h * 0.93], [r * 0.95, h], [r * 0.84, h]], s, { color: c }); B.lathe(m, x, y, z, [[r * 0.84, h], [r * 0.68, h * 0.84], [r * 0.9, h * 0.5], [0, h * 0.45]], s, { color: [0.35, 0.28, 0.26] });
  if (o.ears) for (const e of [-1, 1]) B.tube('brass', [[x + e * r, y + h * 0.7, z - r * 0.3, 0.012], [x + e * r * 1.22, y + h * 0.74, z - r * 0.18, 0.012], [x + e * r * 1.22, y + h * 0.74, z + r * 0.18, 0.012], [x + e * r, y + h * 0.7, z + r * 0.3, 0.012]], 4);
  if (o.handle) B.tube('iron', [[x + Math.sin(o.dir || 0) * r, y + h * 0.75, z + Math.cos(o.dir || 0) * r, 0.013], [x + Math.sin(o.dir || 0) * (r + o.handle), y + h * 0.95, z + Math.cos(o.dir || 0) * (r + o.handle), 0.016]], 5);
}
/** Pan hanging by its handle from (x,y,z), round copper bottom toward -Z. */
export function hungPan(B, x, y, z, r, len, o = {}) {
  const c = o.color || COPPER, d = o.deep || r * 0.35;
  B.tube(o.hm || 'iron', [[x, y, z, 0.008], [x, y - 0.05, z, 0.014], [x, y - len, z, 0.013]], 4);
  B.at({ x, y: y - len - r * 0.96, z: z - d * 0.3, rx: 90 }, () => { B.lathe(o.mat || 'copper', 0, 0, 0, [[0, -d * 0.75], [r * 0.4, -d * 0.62], [r * 0.76, -d * 0.2], [r * 0.97, d * 0.4], [r * 0.93, d * 0.8], [r * 1.06, d]], o.seg || 12, { color: c }); B.lathe(o.mat || 'copper', 0, 0, 0, [[r * 1.06, d], [r * 0.9, d * 0.9], [r * 0.85, d * 0.12], [0, d * 0.1]], o.seg || 12, { color: [c[0] * 0.55, c[1] * 0.5, c[2] * 0.5] }); });
}
/** Meat hook hanging from (x,y,z). */
export const hook = (B, x, y, z, s = 1, c = [1.3, 1.3, 1.35]) => B.tube('iron', [[x, y, z, 0.007 * s], [x, y - 0.08 * s, z + 0.004, 0.011 * s], [x, y - 0.15 * s, z - 0.02 * s, 0.013 * s], [x, y - 0.165 * s, z - 0.06 * s, 0.01 * s], [x, y - 0.12 * s, z - 0.09 * s, 0.006 * s], [x, y - 0.05 * s, z - 0.1 * s, 0.001]], 5, { color: c });

/** Jar of something. fill = colour of what is inside. rect = a label. */
export function jar(B, x, y, z, r, h, fill, rect, o = {}) {
  const f = p => { const t = (p[1] - y) / h, k = 0.55 + 0.55 * t + 0.12 * Math.sin(p[0] * 70 + p[1] * 90); return [fill[0] * k, fill[1] * k, fill[2] * k]; };
  B.lathe('lacquer', x, y, z, [[r * 0.8, 0], [r, h * 0.08], [r, h * 0.62], [r * 0.72, h * 0.8]], o.seg || 7, { color: f }); B.lathe('linen', x, y, z, [[r * 0.98, h * 0.76], [r * 0.86, h * 0.86], [r * 0.84, h * 0.97], [0, h]], o.seg || 7, { color: o.lid || [0.85, 0.35, 0.28] });
  if (rect) B.card('paint', rect, x, y + h * 0.36, z - r - 0.004, r * 1.72, r * 1.08);
}
export const FILLS = [[1.1, 0.62, 0.2], [0.42, 0.5, 0.2], [0.55, 0.12, 0.1], [0.72, 0.68, 0.5], [0.3, 0.16, 0.24], [0.9, 0.78, 0.32], [0.22, 0.3, 0.32]];

/** Bowl with an inside, on (x,y,z). */
export const bowl = (B, x, y, z, r = 0.075, c = [1, 1, 1], s = 9) => B.lathe('porcelain', x, y, z, [[r * 0.45, 0], [r * 0.85, r * 0.3], [r, r * 0.62], [r * 0.9, r * 0.6], [r * 0.62, r * 0.22], [0, r * 0.16]], s, { color: c });
export function spoon(B, x, y, z, ry = 0, s = 1) { B.at({ x, y, z, ry, s }, () => { B.pillow('iron', 0, 0.006, -0.055, 0.034, 0.012, 0.05, { e: 1, nu: 6, nv: 3, color: [2.1, 2.1, 2.2] }); B.box('iron', -0.004, 0.002, -0.035, 0.004, 0.008, 0.07, { color: [2.1, 2.1, 2.2], skip: 'y' }); }); }
export const bibArt = P => P.paint('b_bib', 80, 96, (g, W, H) => {
  g.fillStyle = '#ded6c4'; g.beginPath(); g.moveTo(W * 0.1, 2); g.quadraticCurveTo(W * 0.5, H * 0.42, W * 0.9, 2); g.lineTo(W * 0.98, H * 0.6); g.quadraticCurveTo(W * 0.9, H * 0.98, W * 0.5, H * 0.98); g.quadraticCurveTo(W * 0.1, H * 0.98, W * 0.02, H * 0.6); g.fill(); g.strokeStyle = '#8c3a34'; g.lineWidth = 3; g.setLineDash([5, 3]); g.stroke(); g.setLineDash([]);
  write(g, T.bib, W / 2, H * 0.68, 22, { align: 'center', color: '#8c2c28', width: 4 }); g.fillStyle = 'rgba(140,70,20,.35)'; g.beginPath(); g.arc(W * 0.66, H * 0.84, 7, 0, 7); g.fill();
});
/** One of Suet's signs: a child's table laid for supper, wherever there is room. The place setting is spotless. Fills about 0.5 x 0.5 x 0.6. */
export function tinyTable(P, B, o = {}) {
  const c = o.color || [1.0, 0.44, 0.38], h = 0.3;
  B.lathe('wood', 0, h, -0.05, [[0.2, 0], [0.225, 0.008], [0.225, 0.022], [0, 0.026]], 12, { color: c }); for (const [x, z] of [[-0.13, -0.18], [0.13, -0.18], [-0.13, 0.08], [0.13, 0.08]]) B.tube('wood', [[x * 1.35, 0, -0.05 + (z + 0.05) * 1.35, 0.007], [x * 1.12, h * 0.42, -0.05 + (z + 0.05) * 1.1, 0.017], [x * 0.8, h * 0.74, -0.05 + (z + 0.05) * 0.8, 0.012], [x * 1.05, h, -0.05 + (z + 0.05) * 1.05, 0.026]], 5, { color: c });
  const lace = P.paint('b_doily', 64, 64, (g, W) => { g.fillStyle = '#e6dfcd'; g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = W * (0.45 + 0.04 * Math.cos(a * 12)); g.lineTo(W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r); } g.fill(); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.arc(W / 2 + Math.cos(a) * W * 0.36, W / 2 + Math.sin(a) * W * 0.36, 2.6, 0, 7); g.fill(); } });
  B.flatCard('decal', lace, 0, h + 0.03, -0.05, 0.32, 0.32, { color: o.dim ? [0.42, 0.4, 0.36] : undefined }); bowl(B, 0, h + 0.028, -0.05, 0.08, o.dim ? [0.62, 0.6, 0.55] : [1.15, 1.12, 1.05]); spoon(B, -0.125, h + 0.028, -0.05);
  if (o.chair !== false) B.at({ z: o.stair ? o.stair[1] - 0.03 : 0.24, y: o.stair ? o.stair[0] : 0, ry: o.turn || 0 }, () => { const k = [c[0] * 0.8, c[1] * 0.8, c[2] * 0.8]; B.bevel('wood', -0.12, 0.17, -0.11, 0.12, 0.195, 0.11, 0.008, { color: k }); for (const x of [-0.1, 0.1]) { B.box('wood', x - 0.013, 0, -0.1, x + 0.013, 0.17, -0.074, { color: k, skip: 'yY' }); B.tube('wood', [[x * 1.1, 0, 0.1, 0.01], [x, 0.18, 0.087, 0.015], [x * 1.15, 0.44, 0.1, 0.013], [x * 1.5, 0.6, 0.12, 0.002]], 5, { color: k }); } B.box('wood', -0.1, 0.4, 0.082, 0.1, 0.46, 0.097, { color: k }); B.tube('wood', [[-0.11, 0.5, 0.1, 0.007], [0.0, 0.53, 0.1, 0.012], [0.11, 0.5, 0.1, 0.007]], 4, { color: k }); B.card('decal', bibArt(P), 0, 0.34, 0.066, 0.19, 0.22, { color: o.dim ? [0.42, 0.4, 0.36] : undefined }); });
}
/** Little wooden sign board. */
export function plaque(B, rect, x, y, z, w, h, o = {}) { B.bevel(o.mat || 'brass', x - w / 2 - 0.012, y - h / 2 - 0.012, z, x + w / 2 + 0.012, y + h / 2 + 0.012, z + 0.018, 0.005, { color: o.color, skip: 'Z' }); B.card('paint', rect, x, y, z - 0.002, w, h); }
