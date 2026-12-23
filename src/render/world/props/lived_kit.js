// Shared by the lived-in layer: knitting, peeling paper, name tags, clothes on the floor.
import { write, specks } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
export { write, specks };
export { coat, pile, openBook } from './grand_kit.js';
export { cup, plate, stick, stems, vase, photo, crooked, ringFrame } from './entry_kit.js';
export { TOYS, STILL, small, eyes, dot } from './childhood_toys.js';
export const T = WORLD_TEXT.lived, TAU = Math.PI * 2;
export const ROSE = [0.4, 0.13, 0.13], BONE = [0.82, 0.74, 0.58], INK = [0.12, 0.18, 0.3], MOSS = [0.24, 0.27, 0.13], DARK = [0.5, 0.36, 0.28], MID = [0.85, 0.62, 0.46], DULL = [0.55, 0.5, 0.42], BLACK = [0.2, 0.2, 0.24];
export const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** Darker toward the floor. */
export const grime = (c, h = 0.5, k = 0.55) => p => mul(c, k + (1 - k) * Math.min(1, Math.max(0, p[1] / h)));

/** A small paper or cloth tag with a name. */
export const tag = (P, key, text, w = 72, h = 36, o = {}) => P.paint('lv_' + key, w, h, (g, W, H) => {
  g.fillStyle = o.bg || '#d9c9a0'; g.fillRect(0, 0, W, H); specks(g, W, H, 12, 'rgba(90,60,20,.18)', 1, H * 0.14, key.length * 5 + 3);
  const L = String(text).split('\n'), z = o.size || Math.min(H * 0.6 / L.length, W * 1.05 / Math.max(...L.map(l => l.length)));
  L.forEach((l, i) => write(g, l, W / 2, H / 2 + z * 0.42 + (i - (L.length - 1) / 2) * z * 1.4, z, { align: 'center', style: o.style, color: o.color, width: o.width || Math.max(1.3, z * 0.13), seed: key.length + 5, wobble: o.wobble ?? 0.5 }));
});
/** Smooth line through points, evenly stepped. pts [[x, z], ...] -> [[x, z, metres from the start], ...] */
export function trail(pts, step = 0.16) {
  const out = []; let d = 0;
  for (let i = 0; i < pts.length - 1; i++) { const [a, b, c, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]], n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) { const t = k / n, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t ** 3), p = [f(0), f(1)]; if (out.length) d += Math.hypot(p[0] - out.at(-1)[0], p[1] - out.at(-1)[1]); out.push([...p, d]); } }
  const l = pts.at(-1); d += Math.hypot(l[0] - out.at(-1)[0], l[1] - out.at(-1)[1]); out.push([...l, d]); return out;
}
/** Wool she had, then wool she could find: the colours of a hundred winters. */
const WOOL = [[0.16, 0.24, 0.5], [0.8, 0.72, 0.56], [0.42, 0.1, 0.1], [0.16, 0.24, 0.5], [0.26, 0.3, 0.14], [0.8, 0.72, 0.56], [0.34, 0.2, 0.34], [0.5, 0.32, 0.12]];
/** The scarf. A knitted strip lying along a trail; y(d) lifts it, from = metres already knitted before this piece starts. */
export function scarf(B, line, o = {}) {
  const w = o.w ?? 0.15, n = line.length, y = o.y || (() => 0), from = o.from || 0, side = i => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const rib = 0.32; let i0 = 0;
  while (i0 < n - 1) { const band = Math.floor((line[i0][2] + from) / rib); let i1 = i0 + 1; while (i1 < n - 1 && Math.floor((line[i1][2] + from) / rib) === band) i1++;
    const c = WOOL[((band % 8) + 8) % 8], seg = i1 - i0;
    B.surf('linen', (u, v) => { const i = i0 + Math.round(v * seg), [sx, sz] = side(i), p = line[i], k = (0.5 - u) * 2 * w * (1 + 0.08 * Math.sin(p[2] * 5)); return [p[0] - sx * k, 0.012 + y(p[2]) + 0.012 * (1 - Math.abs(u * 2 - 1)) + 0.006 * Math.sin(p[2] * 9), p[1] - sz * k]; }, 4, seg, { color: p => mul(c, 1.15 + 0.35 * Math.sin((p[0] + p[2]) * 60)) });
    i0 = i1; }
}
/** Tassels at the end of a scarf. */
export const fringe = (B, x, z, a, w, c = [0.8, 0.72, 0.56]) => { for (let i = 0; i < 6; i++) { const k = (i / 5 - 0.5) * 2 * w; B.tube('linen', [[x + Math.cos(a) * k, 0.014, z - Math.sin(a) * k, 0.008], [x + Math.cos(a) * k * 1.1 + Math.sin(a) * 0.1, 0.01, z - Math.sin(a) * k * 1.1 + Math.cos(a) * 0.1, 0.005]], 3, { color: c }); } };
/** Clothes dropped in a heap. */
export const heap = (B, x, z, w, d, h, c, ph = 0) => B.surf('velvet', (u, v) => { const a = u * TAU, r = 1 - v, f = 1 + 0.18 * Math.sin(a * 5 + ph) + 0.1 * Math.sin(a * 9 - ph * 2); return [x + Math.sin(a) * w / 2 * r * f, 0.004 + h * (1 - r * r) * (0.75 + 0.25 * Math.sin(a * 3 + ph + v * 7)), z + Math.cos(a) * d / 2 * r * f]; }, 18, 5, { color: p => mul(c, 0.65 + 0.55 * Math.min(1, p[1] / h)) });
/** A pair of small shoes side by side, toes toward -Z. s 1 = 0.2 long. */
export const shoes = (B, x, z, s, c, ry = 0, o = {}) => B.at({ x, z, ry, s, y: o.y || 0 }, () => { for (const k of [-1, 1]) { B.pillow('leather', k * 0.05, 0.032, -0.03, 0.075, 0.062, 0.15, { e: 0.75, nu: 8, nv: 4, color: c }); B.lathe('leather', k * 0.05, 0.02, 0.05, [[0.034, 0], [0.036, 0.05 + (o.high || 0)], [0.028, 0.052 + (o.high || 0)], [0.024, 0.02]], 8, { color: c }); B.box('soot', k * 0.05 - 0.034, 0, -0.1, k * 0.05 + 0.034, 0.012, 0.085, { skip: 'y', color: [0.6, 0.5, 0.45] }); } });
