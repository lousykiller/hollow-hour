// Toys, eyes and the way they look at you. Shared by the childhood rooms.
import { write } from '../paint.js';
export const TAU = Math.PI * 2, ROSE = [0.4, 0.13, 0.13], CREAM = [0.8, 0.74, 0.62], DUSK = [0.09, 0.13, 0.24], GOLD = [0.95, 0.8, 0.52], MOSS = [0.24, 0.27, 0.13], INK = [0.12, 0.18, 0.3], THREAD = [0.62, 0.04, 0.03];
export const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
/** Same drawing on a smaller patch of the picture sheet: P.paint(key, ...fit(k, w, h, draw)). */
export const fit = (k, w, h, draw) => [Math.round(w * k), Math.round(h * k), g => { g.save(); g.scale(k, k); draw(g, w, h); g.restore(); }];
/** Darker toward the bottom, as if hands and years had been at it. */
export const grime = (c, y0 = 0, h = 0.5, k = 0.55) => p => mul(c, k + (1 - k) * Math.min(1, Math.max(0, (p[1] - y0) / h)));

/** Small flat disc facing -Z. bulge pushes the middle forward. */
export function dot(b, mat, x, y, z, r, color, seg = 8, bulge = 0) { if (!bulge) { fan(b, mat, x, y, z, r, color, seg); return; } b.surf(mat, (u, v) => { const a = u * TAU, k = r * (1 - v); return [x + Math.sin(a) * k, y + Math.cos(a) * k, z - bulge * v]; }, seg, 1, { color }); }
/** Flat regular polygon facing -Z, as few triangles as it can be. */
export function fan(b, m, x, y, z, r, color, n) { const k = b.bucket(m), st = k.ri.length; for (let i = 0; i < n; i++) { const a = i / n * TAU; b.vert(k, [x + Math.sin(a) * r, y + Math.cos(a) * r, z], [0, 0, -1], Math.sin(a) * r, Math.cos(a) * r, color); if (i > 1) k.idx.push(st, st + i - 1, st + i); } }
/** A pair of glass eyes sunk in dark sockets, facing -Z, with a glint you can find in the dark. */
export function eyes(b, x, y, z, gap, r, iris = [0.16, 0.07, 0.03], one = false) {
  for (const s of one ? [1] : [-1, 1]) { const X = x + s * gap, R = r * (s > 0 ? 1 : 0.86), Y = y + (s > 0 ? 0 : r * 0.18); fan(b, 'soot', X, Y - r * 0.12, z, R * 1.75, [0.35, 0.25, 0.25], LOW ? 6 : 8); fan(b, 'porcelain', X, Y, z - r * 0.3, R * 0.95, [1.15, 1.08, 0.92], LOW ? 5 : 7); fan(b, 'porcelain', X, Y, z - r * 0.46, R * 0.42, iris, 5); fan(b, 'glowA', X - r * 0.14, Y + r * 0.18, z - r * 0.62, R * 0.24, [0.85, 0.75, 0.55], 3); }
}
/** A seam sewn by somebody in a hurry: n crooked cross stitches from one point to another, facing -Z. */
export function seam(b, [x0, y0, z0], [x1, y1, z1], n, len = 0.02, color = THREAD) { if (LOW) return; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, X = -dy / L, Y = dx / L, w = len * 0.13; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, k = (i % 2 ? 0.42 : 0.58) * len, q = i % 3 ? 0.25 : -0.3, ux = X + q * dx / L, uy = Y + q * dy / L, cx = x0 + dx * t, cy = y0 + dy * t, z = z0 + (z1 - z0) * t; b.quad('velvet', [cx + ux * k + uy * w, cy + uy * k - ux * w, z], [-2 * ux * k, -2 * uy * k, 0], [-2 * uy * w, 2 * ux * w, 0], { color }); } }
/** Long thin limb through several points, thinnest in the middle of each bone. */
const limb = (b, m, pts, color, seg = 4) => b.tube(m, pts, LOW ? 3 : seg, { color });
const P0 = { e: 0.85, nu: 9, nv: 5 }, P1 = { e: 1, nu: 6, nv: 3 }; let LOW = false;
/** Draw toys that are only ever seen from across a room, on a shelf among thirty others: same shape, a third of the triangles. */
export function small(fn) { LOW = true; P0.nu = 6; P0.nv = 4; P1.nu = 4; P1.nv = 2; try { fn(); } finally { LOW = false; P0.nu = 9; P0.nv = 5; P1.nu = 6; P1.nv = 3; } }
/** Old cloth: darker and greener where it has been held, paler where it is worn. */
const worn = c => p => { const k = 0.72 + 0.5 * Math.min(1, Math.max(0, p[1] * 2.2)) + 0.16 * Math.sin(p[0] * 61 + p[1] * 43) * Math.sin(p[2] * 53 - p[1] * 29); return [c[0] * k, c[1] * k, c[2] * k * 0.95]; };
/** Pear shape: narrow shoulders, everything sagged to the bottom, leaning. */
const sag = (y0, y1, top, lean) => p => { const t = Math.min(1, Math.max(0, (p[1] - y0) / (y1 - y0))), k = 1.12 - (1.12 - top) * t; return [p[0] * k + lean * t * t, p[1], p[2] * k]; };

/** Every toy stands on y 0, faces -Z and is about 0.4 tall at s 1. Made by hand, by somebody who had only heard of animals. (b, tint, rnd) */
export const TOYS = {
  bear(b, c = [0.36, 0.25, 0.14]) { // a sack of a bear with arms down to the floor and its mouth sewn shut
    const w = worn(c); b.pillow('velvet', 0, 0.125, 0, 0.19, 0.25, 0.15, { ...P0, color: w, f: sag(0, 0.25, 0.5, 0.012) }); seam(b, [0.004, 0.045, -0.083], [0.012, 0.2, -0.052], 6, 0.03);
    for (const s of [-1, 1]) { limb(b, 'velvet', [[s * 0.045, 0.215, 0, 0.017], [s * 0.108, 0.135, 0.01, 0.013], [s * 0.128, 0.035, -0.05, 0.021], [s * 0.126, 0.014, -0.085, 0.012]], w); limb(b, 'velvet', [[s * 0.05, 0.04, -0.03, 0.03], [s * 0.072, 0.028, -0.15, 0.024]], w); b.pillow('velvet', s * 0.074, 0.04, -0.165, 0.055, 0.08, 0.035, { ...P1, color: mul(c, 1.35) }); }
    b.at({ x: 0.012, y: 0.235, rz: -8, rx: 6 }, () => { b.pillow('velvet', 0, 0.075, 0, 0.18, 0.13, 0.13, { ...P0, color: w, f: p => [p[0] * (0.82 + p[1] * 2), p[1], p[2]] }); b.pillow('velvet', 0, 0.045, -0.062, 0.085, 0.058, 0.06, { ...P1, color: mul(c, 1.7) }); b.cut('soot', [[-0.017, 0.066], [0.017, 0.066], [0, 0.048]], -0.099, -0.09, { color: [0.35, 0.3, 0.3] }); seam(b, [-0.038, 0.032, -0.09], [0.038, 0.029, -0.09], 6, 0.022);
      b.pillow('velvet', 0.078, 0.145, 0.005, 0.05, 0.06, 0.022, { ...P1, color: mul(c, 0.8) }); b.at({ x: -0.086, y: 0.118, rz: 62 }, () => b.pillow('velvet', 0, 0, 0.005, 0.05, 0.06, 0.022, { ...P1, color: mul(c, 0.7) })); seam(b, [-0.09, 0.09, -0.02], [-0.066, 0.13, -0.03], 3, 0.02); eyes(b, 0.002, 0.086, -0.064, 0.041, 0.0165); });
  },
  rabbit(b, c = [0.62, 0.56, 0.45]) { // too thin, too tall, and all of its teeth
    const w = worn(c); b.pillow('velvet', 0, 0.11, 0, 0.13, 0.22, 0.11, { ...P0, color: w, f: sag(0, 0.22, 0.45, -0.012) }); seam(b, [0.02, 0.05, -0.062], [-0.02, 0.17, -0.043], 5, 0.024);
    for (const s of [-1, 1]) { limb(b, 'velvet', [[s * 0.03, 0.2, 0, 0.012], [s * 0.088, 0.15, 0.012, 0.009], [s * 0.1, 0.058, -0.066, 0.012], [s * 0.094, 0.03, -0.085, 0.017]], w); limb(b, 'velvet', [[s * 0.035, 0.035, -0.01, 0.026], [s * 0.05, 0.075, -0.075, 0.016], [s * 0.052, 0.012, -0.1, 0.012], [s * 0.055, 0.012, -0.19, 0.016]], w); }
    b.at({ x: -0.012, y: 0.21, rz: 7 }, () => { b.pillow('velvet', 0, 0.075, 0, 0.115, 0.165, 0.11, { ...P0, color: w, f: p => [p[0] * (0.75 + p[1] * 3), p[1], p[2]] }); limb(b, 'velvet', [[0.03, 0.14, 0.01, 0.014], [0.05, 0.24, 0.02, 0.023], [0.038, 0.335, 0.045, 0.006]], w); limb(b, 'velvet', [[-0.03, 0.14, 0.01, 0.014], [-0.062, 0.225, 0.015, 0.021], [-0.125, 0.205, 0, 0.016], [-0.146, 0.13, -0.01, 0.005]], mul(c, 0.8)); seam(b, [-0.05, 0.235, -0.006], [-0.075, 0.225, -0.006], 3, 0.022);
      dot(b, 'velvet', 0, 0.064, -0.058, 0.011, [0.5, 0.12, 0.12], 5, 0.006); for (const s of [-1, 1]) b.bevel('bone', s * 0.0075 - 0.0065, 0.008, -0.058, s * 0.0075 + 0.0065, 0.044, -0.048, 0.002, { color: [1.15, 1.02, 0.75] }); seam(b, [-0.034, 0.05, -0.05], [0.034, 0.05, -0.05], 6, 0.013, [0.15, 0.08, 0.07]); eyes(b, 0, 0.1, -0.053, 0.031, 0.0165, [0.4, 0.03, 0.03]); });
  },
  doll(b, c = ROSE, r) { // porcelain head too big for its neck, hair that has gone on growing
    const hair = r ? r.pick([[0.16, 0.08, 0.04], [0.06, 0.045, 0.05], [0.38, 0.27, 0.13]]) : [0.1, 0.055, 0.04]; b.surf('velvet', (u, v) => { const a = u * TAU, k = [0.112, 0.085, 0.045, 0.026, 0.034, 0.012][Math.round(v * 5)] * (1 + 0.09 * Math.sin(a * 7) * (1 - v)); return [Math.sin(a) * k, [0, 0.03, 0.1, 0.15, 0.185, 0.21][Math.round(v * 5)], Math.cos(a) * k]; }, LOW ? 8 : 16, 5, { color: worn(c) }); if (!LOW) b.lathe('linen', 0, 0, 0, [[0.116, 0.004], [0.1, 0.022]], 12, { color: [1.0, 0.92, 0.75] }); b.lathe('linen', 0, 0.186, 0, [[0.045, 0], [0.02, 0.012]], 9, { color: [1.0, 0.92, 0.75] });
    for (const s of [-1, 1]) { limb(b, 'velvet', [[s * 0.03, 0.186, 0, 0.012], [s * 0.09, 0.135, 0, 0.012]], c); limb(b, 'porcelain', [[s * 0.09, 0.135, 0, 0.008], [s * 0.108, 0.05, -0.045, 0.0065], [s * 0.106, 0.015, -0.068, 0.003]], [0.95, 0.86, 0.74]); } b.lathe('porcelain', 0, 0.195, 0, [[0.012, 0], [0.01, 0.04]], 6, { color: [0.95, 0.86, 0.74] });
    b.at({ y: 0.225, rz: 9, rx: 4 }, () => { b.pillow('porcelain', 0, 0.07, 0, 0.118, 0.15, 0.108, { ...P0, color: [1.02, 0.93, 0.8], f: p => [p[0] * (0.72 + p[1] * 3), p[1], p[2]] }); b.surf('velvet', (u, v) => { const a = (u - 0.5) * 4.6, k = 0.064 + 0.016 * v + 0.004 * Math.sin(a * 9), y = 0.13 - v * (0.2 + 0.05 * Math.sin(a * 5)); return [-Math.sin(a) * k, y, Math.cos(a) * k * 0.9 + 0.006]; }, LOW ? 6 : 14, LOW ? 2 : 3, { color: hair }); b.pillow('velvet', 0, 0.118, 0.006, 0.142, 0.075, 0.122, { ...P1, color: hair });
      dot(b, 'porcelain', 0, 0.026, -0.0475, 0.0085, [0.45, 0.05, 0.05], 6, 0.003); seam(b, [-0.02, 0.026, -0.0525], [0.02, 0.026, -0.0525], 5, 0.013, [0.1, 0.06, 0.06]); eyes(b, 0, 0.068, -0.0525, 0.0285, 0.0155, [0.08, 0.14, 0.26]); });
  },
  soldier(b, c = ROSE) { // all jaw
    const red = worn(c), leg = [0.06, 0.06, 0.08]; b.bevel('lacquer', -0.06, 0, -0.05, 0.06, 0.02, 0.05, 0.005, { color: MOSS }); for (const s of [-1, 1]) { limb(b, 'lacquer', [[s * 0.03, 0.02, 0, 0.019], [s * 0.022, 0.13, 0, 0.012]], leg, 6); b.pillow('lacquer', s * 0.031, 0.027, -0.017, 0.035, 0.022, 0.06, { ...P1, color: leg }); limb(b, 'lacquer', [[s * 0.056, 0.232, 0, 0.018], [s * 0.074, 0.15, 0.008, 0.01], [s * 0.07, 0.06, -0.012, 0.012]], red, 6); b.pillow('bone', s * 0.07, 0.05, -0.014, 0.02, 0.032, 0.022, P1); }
    b.lathe('lacquer', 0, 0.12, 0, [[0.034, 0], [0.03, 0.03], [0.062, 0.105], [0.026, 0.128]], LOW ? 5 : 8, { color: red }); for (let i = 0; i < 3; i++) dot(b, 'brass', 0, 0.165 + i * 0.022, -0.043 - i * 0.008, 0.006, GOLD, 5); b.bevel('brass', -0.034, 0.135, -0.036, 0.034, 0.146, 0.03, 0.003);
    b.at({ y: 0.243, rz: -4 }, () => { b.bevel('lacquer', -0.036, 0.038, -0.036, 0.036, 0.095, 0.036, 0.009, { color: [0.85, 0.7, 0.5] }); b.bevel('lacquer', -0.033, 0.0, -0.05, 0.033, 0.03, 0.02, 0.006, { color: [0.7, 0.55, 0.38] }); b.box('soot', -0.03, 0.02, -0.04, 0.03, 0.042, 0.02); if (LOW) { b.box('bone', -0.03, 0.026, -0.051, 0.03, 0.04, -0.045, { color: [1.0, 0.9, 0.65] }); b.box('bone', -0.03, 0.038, -0.041, 0.03, 0.052, -0.035, { color: [1.15, 1.05, 0.8] }); } else for (let i = 0; i < 6; i++) { const x = -0.026 + i * 0.0104; b.box('bone', x - 0.0042, 0.034, -0.041, x + 0.0042, 0.052, -0.035, { color: [1.15, 1.05, 0.8] }); b.box('bone', x - 0.0042, 0.026, -0.051, x + 0.0042, 0.04, -0.045, { color: [1.0, 0.9, 0.65] }); } b.cut('lacquer', [[-0.012, 0.055], [0.012, 0.055], [0.004, 0.082], [-0.004, 0.082]], -0.056, -0.034, { color: [0.75, 0.45, 0.35] }); eyes(b, 0, 0.076, -0.037, 0.02, 0.0105, [0.05, 0.05, 0.05]);
      b.lathe('velvet', 0, 0.092, 0, [[0.044, 0], [0.038, 0.012], [0.056, 0.115], [0.034, 0.124], [0, 0.126]], LOW ? 6 : 9, { color: [0.05, 0.05, 0.08] }); dot(b, 'brass', 0, 0.14, -0.049, 0.014, GOLD, 6); });
  },
  elephant(b, c = [0.2, 0.25, 0.34]) { // on legs like a spider's
    const w = worn(c); b.pillow('velvet', 0, 0.255, 0.035, 0.14, 0.13, 0.2, { ...P0, color: w }); for (const s of [-1, 1]) for (const z of [-0.04, 0.11]) { limb(b, 'velvet', [[s * 0.045, 0.23, z, 0.022], [s * 0.062, 0.12, z * 1.15 + 0.008, 0.0085], [s * 0.056, 0.02, z * 1.2, 0.011]], w); b.lathe('velvet', s * 0.056, 0, z * 1.2, [[0.02, 0], [0.014, 0.024]], 6, { color: mul(c, 0.7) }); }
    b.at({ y: 0.315, z: -0.085, rz: 8 }, () => { b.pillow('velvet', 0, 0, 0, 0.115, 0.13, 0.11, { ...P0, color: w }); limb(b, 'velvet', [[0, -0.02, -0.045, 0.026], [0.006, -0.12, -0.075, 0.017], [-0.006, -0.22, -0.07, 0.012], [0.01, -0.29, -0.1, 0.008], [0.03, -0.285, -0.12, 0.006]], w, 6); for (const s of [-1, 1]) { b.surf('velvet', (u, v) => { const a = u * 2.9 + 0.2, r = 0.105 * v; return [s * (0.045 + Math.sin(a) * r), 0.03 + Math.cos(a) * r * 1.05 - 0.02 * v, 0.02 + 0.03 * v * Math.sin(a * 2)]; }, LOW ? 5 : 8, LOW ? 1 : 2, { color: mul(c, 1.25) }); limb(b, 'bone', [[s * 0.026, -0.035, -0.045, 0.007], [s * 0.034, -0.07, -0.075, 0.002]], [1.1, 1, 0.75], 4); } eyes(b, 0, 0.018, -0.053, 0.032, 0.0125); });
    b.pillow('velvet', 0, 0.318, 0.045, 0.115, 0.03, 0.12, { ...P1, color: ROSE }); seam(b, [-0.05, 0.27, -0.066], [0.05, 0.268, -0.066], 5, 0.016);
  },
  owl(b, c = MOSS) { // a hunched cloth owl, all eyes, wings folded like hands
    const w = worn(c); b.pillow('velvet', 0, 0.16, 0.01, 0.17, 0.32, 0.14, { ...P0, color: w, f: p => { const t = p[1] / 0.32; return [p[0] * (0.62 + 0.55 * t), p[1], p[2] * (0.8 + 0.3 * t) - 0.05 * t * t]; } }); b.pillow('linen', 0, 0.12, -0.03, 0.09, 0.16, 0.08, { ...P1, color: [0.8, 0.7, 0.5] }); for (let i = 0; i < 3; i++) seam(b, [-0.026, 0.09 + i * 0.03, -0.072], [0.026, 0.09 + i * 0.03, -0.072], 4, 0.013);
    for (const s of [-1, 1]) { limb(b, 'velvet', [[s * 0.085, 0.24, -0.02, 0.02], [s * 0.105, 0.13, -0.01, 0.026], [s * 0.05, 0.05, -0.075, 0.008]], mul(c, 0.7)); b.lathe('velvet', s * 0.068, 0.3, -0.045, [[0.024, 0], [0.008, 0.045], [0, 0.085]], 5, { color: c }); for (let i = -1; i <= 1; i++) limb(b, 'brass', [[s * 0.035 + i * 0.012, 0.012, -0.02, 0.006], [s * 0.035 + i * 0.018, 0.004, -0.075, 0.003]], [0.7, 0.6, 0.4], 3); }
    b.at({ y: 0.215, z: -0.118, rx: 24 }, () => b.lathe('brass', 0, -0.05, 0, [[0, 0], [0.012, 0.03], [0, 0.055]], 5, { color: [0.7, 0.6, 0.4] })); eyes(b, 0, 0.252, -0.113, 0.041, 0.027, [0.5, 0.24, 0.03]);
  },
};
/** Things without eyes, for between the others. */
export const STILL = {
  ball(b, c = ROSE) { for (let i = 0; i < 4; i++) b.at({ y: 0.075, rx: 20, rz: 15 }, () => b.surf('lacquer', (u, v) => { const a = (i * 2 + u) / 8 * TAU, e = (v - 0.5) * Math.PI; return [Math.sin(a) * Math.cos(e) * 0.075, Math.sin(e) * 0.075, Math.cos(a) * Math.cos(e) * 0.075]; }, 2, 6, { color: c })); for (let i = 0; i < 4; i++) b.at({ y: 0.075, rx: 20, rz: 15 }, () => b.surf('lacquer', (u, v) => { const a = (i * 2 + 1 + u) / 8 * TAU, e = (v - 0.5) * Math.PI; return [Math.sin(a) * Math.cos(e) * 0.075, Math.sin(e) * 0.075, Math.cos(a) * Math.cos(e) * 0.075]; }, 2, 6, { color: CREAM })); },
  drum(b, c = INK) { b.lathe('lacquer', 0, 0, 0, [[0.09, 0], [0.09, 0.11]], 12, { color: c }); for (const y of [0, 0.1]) b.lathe('brass', 0, y, 0, [[0.092, 0], [0.095, 0.007], [0.092, 0.015]], 12); b.lathe('parchment', 0, 0.112, 0, [[0.09, 0], [0, 0]], 12, { color: [1.5, 1.4, 1.2] }); for (const s of [-1, 1]) b.tube('wood', [[s * 0.07, 0.118, 0.05, 0.005], [s * -0.02, 0.124, -0.05, 0.008]], 4, { color: [1.6, 1.3, 1] }); },
  top(b, c = ROSE) { b.at({ y: 0.005, rz: 24 }, () => { b.lathe('lacquer', 0, 0, 0, [[0, 0], [0.02, 0.02], [0.075, 0.06], [0.07, 0.08]], 10, { color: c }); b.lathe('lacquer', 0, 0.08, 0, [[0.07, 0], [0.03, 0.03], [0.008, 0.04], [0.008, 0.09], [0.016, 0.1], [0, 0.105]], 10, { color: CREAM }); }); },
  books(b, c, r) { let x = -0.09; for (let i = 0; i < 5; i++) { const w = r.rnd(0.024, 0.042), h = r.rnd(0.16, 0.24); b.bevel('leather', x, 0, -0.07, x + w - 0.002, h, 0.07, 0.003, { color: r.pick([ROSE, [0.1, 0.2, 0.3], [0.3, 0.32, 0.12], CREAM, [0.35, 0.12, 0.06]]) }); b.box('brass', x + 0.003, h * 0.75, -0.0715, x + w - 0.005, h * 0.79, -0.07, { skip: 'xXyYZ' }); x += w; } },
  ark(b) { b.surf('wood', (u, v) => { const a = u * TAU, k = 0.55 + 0.45 * v; return [Math.sin(a) * 0.15 * k, 0.09 * v + 0.02 * v * Math.sin(a) ** 2, Math.cos(a) * 0.06 * k]; }, 14, 2, { color: [1.5, 1, 0.7] }); b.lathe('wood', 0, 0, 0, [[0.055, 0.085], [0, 0.085]], 4, { color: [1.3, 0.9, 0.6] }); b.bevel('lacquer', -0.07, 0.08, -0.035, 0.07, 0.14, 0.035, 0.004, { color: CREAM }); b.at({ x: 0, y: 0.14 }, () => b.cut('lacquer', [[-0.085, 0], [0.085, 0], [0.06, 0.045], [-0.06, 0.045]], -0.045, 0.045, { color: ROSE })); },
  train(b) { b.bevel('lacquer', -0.13, 0.03, -0.035, 0.1, 0.055, 0.035, 0.004, { color: [0.06, 0.06, 0.08] }); b.at({ x: -0.03, y: 0.09, rz: 90 }, () => b.lathe('lacquer', 0, -0.09, 0, [[0, 0], [0.034, 0], [0.034, 0.15], [0, 0.15]], 9, { color: [0.1, 0.28, 0.14] })); b.bevel('lacquer', -0.12, 0.055, -0.035, -0.055, 0.15, 0.035, 0.004, { color: ROSE }); b.lathe('brass', 0.065, 0.12, 0, [[0.012, 0], [0.012, 0.03], [0.02, 0.05]], 7); for (const x of [-0.09, -0.02, 0.05]) for (const s of [-1, 1]) dotZ(b, x, 0.028, s * 0.038, 0.026, s); },
  mask(b) { STILL.top(b, MOSS); },
};
const dotZ = (b, x, y, z, r, s) => b.at({ x, y, z, ry: s > 0 ? 180 : 0 }, () => { dot(b, 'iron', 0, 0, 0, r, [1.4, 1, 0.8], 9); dot(b, 'brass', 0, 0, -0.002, r * 0.35, GOLD, 6); });

/** Alphabet blocks. word: string, one block per letter; space = gap. layout(i) -> {x,y,z,ry}. */
const LETTERS = 'ABCDEILNOSTUY8';
export function block(P, b, ch, x, y, z, s = 0.1, ry = 0) {
  const sheet = P.paint('blocks', LETTERS.length * 32, 32, g => [...LETTERS].forEach((c, i) => { g.fillStyle = '#d8c7a0'; g.fillRect(i * 32, 0, 32, 32); g.strokeStyle = ['#9c3b35', '#35607a', '#4f7040', '#8a5a24'][i % 4]; g.lineWidth = 3; g.strokeRect(i * 32 + 3, 3, 26, 26); write(g, c, i * 32 + 9.5, 24.5, 17, { color: ['#7c2a26', '#24506a', '#3d5e30', '#6f4517'][i % 4], width: 3.4, wobble: 0.15 }); }));
  const i = LETTERS.indexOf(ch), n = LETTERS.length, r = i < 0 ? null : [sheet[0] + (sheet[2] - sheet[0]) * i / n, sheet[1], sheet[0] + (sheet[2] - sheet[0]) * (i + 1) / n, sheet[3]];
  b.at({ x, y, z, ry }, () => { b.bevel('wood', -s / 2, 0, -s / 2, s / 2, s, s / 2, s * 0.09, { color: [1.9, 1.5, 1.1] }); if (r) { b.card('paint', r, 0, s / 2, -s / 2 - 0.001, s * 0.8, s * 0.8); b.flatCard('paint', r, 0, s + 0.001, 0, s * 0.8, s * 0.8); } });
}

/** True when the local player could be seeing world point (x,z). */
export const looking = (S, x, z, cone = 0.3) => { const m = S.me, dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz) || 1; return (-Math.sin(m.yaw || 0) * dx - Math.cos(m.yaw || 0) * dz) / d > cone; };
/** Counts how often this prop's room has been left and entered again. call(S) each frame -> {n, back}. */
export function visits() { let last = null, n = 0; return S => { const back = last !== null && S.t - last > 0.7; if (back) n++; last = S.t; return { n, back }; }; }
/** Toys that face Pip's door until somebody leaves the room and comes back. After that they face YOU, and only ever turn when you are not looking. */
export function watchers(P, { door = [-17, 1.6], rest = 'nettle_rest' } = {}) {
  const list = [], trip = visits(), base = P.ry * Math.PI / 180; let quiet = false;
  P.update(S => {
    const v = trip(S), calm = !!S.flags[rest]; if (S.snap && v.n === 0) quiet = false;
    for (const q of list) {
      if (calm) { if (!q.calm) { q.calm = true; q.node.rotation.y = q.idle; } continue; } q.calm = false;
      const [tx, tz] = v.n ? [S.me.x, S.me.z] : door, yaw = Math.atan2(q.x - tx, q.z - tz) - base;
      if (q.yaw === undefined || v.back || (v.n && !looking(S, q.x, q.z, 0.2))) { q.yaw = yaw; q.node.rotation.y = yaw; }
    }
  });
  return { add(name, x, y, z, fn, s = 1) { const [X, , Z] = P.B.world(x, y, z), node = P.part(name, [x, y, z], fn, { rigid: true }); node.scale.setScalar(s); list.push({ node, x: X, z: Z, idle: P.rnd(-0.6, 0.6) }); return node; }, list };
}
