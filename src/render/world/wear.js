// A hundred years of feet, steam and soot: colour laid over the kitchen's walls, and its floor set tile by tile, so that no two of them match.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), bump = (d, r) => Math.exp(-((d / r) ** 2)), hash = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const soft = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, r) => hash(p, r); return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
const seg = (x, z, [a, b], [c, d]) => { const dx = c - a, dz = d - b, t = clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - a - dx * t, z - b - dz * t); };

const STOVE = [-18.9, -13.6], SIDE = 0.3; // one tile, as the picture draws it, counted from the middle of the world
/** Where everybody walks: hall door, round the table, stove, sink, and the three doors at the back. */
const PATHS = [[[-14, -8.2], [-15.9, -11.6]], [[-15.9, -11.6], [-16.8, -13.8]], [[-16.8, -13.8], [-16.2, -17.4]], [[-16.2, -17.4], [-17, -19.9]], [[-16.2, -17.4], [-18.8, -19]], [[-14, -8.2], [-11.9, -11.4]], [[-11.9, -11.4], [-11.4, -16.4]], [[-11.4, -16.4], [-9.6, -19]], [[-11.4, -16.4], [-16.2, -17.4]]];
/** Middles of the bald patches: [x, z, how far, how likely]. */
const BALD = [[-12.9, -10.1, 0.62, 1], [-16.75, -15.5, 0.75, 0.9], [-11.9, -17.9, 0.55, 1], [-16.9, -9.7, 0.45, 0.8]];

/** Smoke over the range, steam under the ceiling, damp coming down from the leak by the back door. A multiplier per point. */
export function kitchenSoil(p) {
  const [x, y, z] = p, s = Math.hypot(z - STOVE[1], x - STOVE[0]), fan = 1.75 + Math.max(0, y - 1.6) * 0.55, soot = clamp(bump(s, fan) * (0.9 + 1.5 * soft(z * 2.2, y * 1.6)) * clamp((y - 1.2) / 0.8)) * 0.92;
  const along = x + z, run = soft(along * 3.1, 7) ** 3 * clamp((y - 2.0 - 1.9 * soft(along * 1.3, 3)) / 1.6), blot = 0.6 + 0.5 * soft(along * 0.9, y * 1.1) + 0.2 * soft(along * 3.1, y * 2.7), damp = clamp(run * 1.3), hot = clamp((y - 3.2) / 1.4) * 0.3;
  const k = blot * (1 - soot); return [k * (1 - 0.5 * damp - hot), k * (1 - 0.4 * damp - hot * 1.05), k * (1 - 0.46 * damp - hot * 1.3)];
}
/** Greasy glaze: dark behind the range, paler where it gets wiped. */
export const glazeSoil = p => { const s = Math.hypot(p[2] - STOVE[1], p[0] - STOVE[0]), k = (0.72 + 0.5 * soft((p[0] + p[2]) * 2.3, p[1] * 2.6)) * (0.62 + 0.38 * clamp(p[1] / 0.7)) * (1 - 0.55 * bump(s, 2.1)), odd = soft((p[0] + p[2]) * 1.1, p[1] * 0.9 + 5); return [k * (0.96 + 0.16 * odd), k, k * (1.06 - 0.24 * odd)]; };

const kind = (i, j) => { const x = (i + 0.5) * SIDE, z = (j + 0.5) * SIDE; let gone = 0; for (const [a, b, r, q] of BALD) gone = Math.max(gone, q * clamp(1.5 - Math.hypot(x - a, z - b) / r)); const h = hash(i * 1.7, j * 2.3); return h < gone ? 2 : h < gone * 2.4 || h > 0.972 ? 1 : 0; }; // 2 lifted, 1 broken

/** The kitchen floor, one quad for each tile: paler where people walk, brown by the range, black at the skirting, with some gone and some put back wrong. */
export function tileFloor(B, r, T) {
  const x0 = r.b[0] + T, z0 = r.b[1] + T, x1 = r.b[2] - T, z1 = r.b[3] - T, y = r.y, deep = 0.028, bed = (i, j) => { const k = 0.5 + 0.35 * hash(i, j + 9); return [0.62 * k, 0.5 * k, 0.4 * k]; };
  for (let j = Math.floor(z0 / SIDE); j * SIDE < z1; j++) for (let i = Math.floor(x0 / SIDE); i * SIDE < x1; i++) {
    const a = Math.max(x0, i * SIDE), b = Math.min(x1, (i + 1) * SIDE), c = Math.max(z0, j * SIDE), d = Math.min(z1, (j + 1) * SIDE), x = (a + b) / 2, z = (c + d) / 2, q = kind(i, j), h = hash(i, j), h2 = hash(j, i + 40);
    const walk = Math.max(...PATHS.map(([p, o]) => bump(seg(x, z, p, o), 0.62))), edge = clamp(Math.min(x - x0, x1 - x, z - z0, z1 - z) / 0.9), fat = bump(Math.hypot(x + 17.7, z - STOVE[1]), 1.15), wash = 0.78 + 0.4 * soft(x * 0.8, z * 0.8);
    const k = (0.6 + 0.4 * edge) * (0.56 + 0.8 * walk) * wash * (0.86 + 0.26 * h) * (1 - 0.5 * fat); let col = [k * (1.02 + 0.05 * walk + 0.1 * fat), k, k * (0.94 - 0.3 * fat)];
    if (h2 > 0.965) col = [k * 1.35, k * 0.62, k * 0.42]; else if (h2 < 0.02) col = [k * 0.6, k * 0.85, k * 1.25]; // whatever the builder had in the van
    if (q < 2) { if (!q) { B.quad('tile', [a, y, d], [b - a, 0, 0], [0, 0, c - d], { cell: 1, color: col }); continue; }
      // a corner gone, or cracked clean across
      const w = b - a, D = d - c, u = 0.25 + 0.4 * h2, v = 0.3 + 0.4 * h, fl = h > 0.5, X = t => fl ? b - t * w : a + t * w, face = (pts, up, tone) => { const P = pts.map(([s, t]) => [X(s), y + up, d - t * D]); if (fl) P.reverse(); B.surf('tile', (s, t) => P[t < 0.5 ? (s < 0.5 ? 0 : 1) : (s < 0.5 ? 3 : 2)], 1, 1, { color: col.map(m => m * tone) }); };
      B.quad('plaster', [a, y - 0.012, d], [w, 0, 0], [0, 0, -D], { cell: 1, color: bed(i, j).map(m => m * 0.6) });
      face([[0, 0], [1, 0], [1, 1 - v], [0, 1 - v * 0.4]], 0, 1); face([[0, 1 - v * 0.4 + 0.07], [u, 1 - v * 0.62 + 0.07], [u * 0.9, 1], [0, 1]], 0.004, 0.86); if (h2 > 0.4) face([[u + 0.1, 1 - v * 0.7 + 0.12], [1, 1 - v + 0.14], [0.96, 0.97], [u + 0.06, 1]], -0.004, 0.94);
      continue; }
    B.quad('plaster', [a, y - deep, d], [b - a, 0, 0], [0, 0, c - d], { cell: 0.16, color: p => bed(i + p[0] * 3, j + p[2] * 3) });
    const lip = [[-1, 0, [a, y - deep, d], [0, 0, c - d]], [1, 0, [b, y - deep, c], [0, 0, d - c]], [0, -1, [a, y - deep, c], [b - a, 0, 0]], [0, 1, [b, y - deep, d], [a - b, 0, 0]]]; for (const [e, f, p, s] of lip) if (kind(i + e, j + f) !== 2) B.quad('plaster', p, s, [0, deep, 0], { cell: 1, color: [0.1, 0.08, 0.07] });
    if (h > 0.0 && h2 < 0.7) { const s = 0.05 + 0.05 * h2; B.at({ x: x + 0.06 * (h2 - 0.5), y: y - 0.016 + 0.012 * h2, z: z + 0.1 * (h2 - 0.4), ry: h2 * 700, rx: 6 }, () => B.at({ rx: -90 }, () => B.cut('bone', [[-s, -s * 0.5], [s * 0.5, -s * 0.9], [s, s * 0.2], [s * 0.1, s * 0.8], [-s * 0.7, s * 0.5]], -0.006, 0.006, { color: h2 > 0.35 ? [0.62, 0.58, 0.48] : [0.36, 0.42, 0.38] }))); } // a piece left in the hole
  }
}
/** Glaze that has dropped off the wall: bare squares on the same grid, most of them low down and in company. F, sh from the shell. */
export function baldWall(B, F, sh, side, y0, y1) {
  const alongX = side === 'N' || side === 'S', o = alongX ? F.o[0] : F.o[2], dir = alongX ? F.T[0] : F.T[2]; if (!dir) return;
  for (const [a, b] of sh.gaps(y0 + 0.1, y1)) for (let k = Math.ceil(Math.min(o + dir * a, o + dir * b) / SIDE); (k + 1) * SIDE < Math.max(o + dir * a, o + dir * b); k++) for (let j = 1; (j + 1) * SIDE < y1; j++) {
    const spot = soft(k * 0.36 + side.charCodeAt(0), j * 0.5), h = hash(k + 3, j + side.charCodeAt(0)); if (h > (spot - 0.66) * 3.4) continue; const s0 = (k * SIDE - o) / dir, s1 = ((k + 1) * SIDE - o) / dir, lo = Math.min(s0, s1), hi = Math.max(s0, s1), t = 0.55 + 0.3 * h;
    F.patch(B, 'plaster', lo + 0.012, hi - 0.012, j * SIDE + 0.012, (j + 1) * SIDE - 0.012, 0.0145, { nu: 1, color: [0.78 * t, 0.68 * t, 0.56 * t] }); F.patch(B, 'soot', lo + 0.012, hi - 0.012, (j + 1) * SIDE - 0.035, (j + 1) * SIDE - 0.01, 0.0155, { nu: 1, color: [0.12, 0.1, 0.09] });
  }
}
