// A shelf of books that somebody has actually used: sets of the same height, gaps, one leaning over the gap, a few lying flat, one pulled half out.
// Drawn in the space of the shelf: x along it, y up, +z towards the reader. R() is a seeded 0..1. round: curved spines, bands and tops, for a case somebody stands in front of.
const CLOTH = [[0.46, 0.055, 0.045], [0.06, 0.22, 0.15], [0.085, 0.13, 0.32], [0.55, 0.3, 0.09], [0.24, 0.13, 0.08], [0.72, 0.6, 0.4], [0.2, 0.065, 0.14], [0.5, 0.17, 0.05], [0.16, 0.2, 0.12]], GILT = [1.35, 1.0, 0.55], PAGE = [0.78, 0.7, 0.54];

/** One book standing at the origin: w along the shelf, h tall, spine at z1, back at z0. */
function one(B, w, h, z0, z1, c, o) {
  const opt = { color: c, cell: 9 };
  if (o.round) { const r = Math.min(0.018, w * 0.3); B.surf('leather', (u, v) => [w * u, h * v, z1 - r + r * Math.sin(u * Math.PI)], 3, 1, { color: p => { const k = 0.82 + 0.3 * Math.sin(p[0] / w * Math.PI); return [c[0] * k, c[1] * k, c[2] * k]; } }); }
  else B.quad('leather', [0, 0, z1], [w, 0, 0], [0, h, 0], opt);
  if (o.l) B.quad('leather', [0, 0, z0], [0, 0, z1 - z0], [0, h, 0], opt); if (o.r) B.quad('leather', [w, 0, z1], [0, 0, z0 - z1], [0, h, 0], opt);
  if (o.top) B.quad('parchment', [0, h - (o.round ? 0.008 : 0), z1 - 0.012], [w, 0, 0], [0, 0, z0 - z1 + 0.012], { color: PAGE, cell: 9 });
  if (w < 0.036) return; const band = (y, t, col = GILT, m = 'brass') => { const e = o.round ? 0.0035 : 0.002; B.quad(m, [0.004, h * y, z1 + e], [w - 0.008, 0, 0], [0, t, 0], { color: col, cell: 9 }); };
  if (o.gilt) for (const [y, t] of o.round ? [[0.1, 0.007], [0.13, 0.016], [0.66, 0.007], [0.84, 0.007], [0.87, 0.016]] : [[0.13, 0.014], [0.8, 0.014]]) band(y, t);
  if (o.label && w > 0.05) band(0.69, h * 0.13, o.label, 'leather');
}

/** Books from x0 to x1 standing at y, no taller than h. o: round, low (tops can be seen), pull: x of the one pulled half out */
export function shelfRow(B, R, x0, x1, y, h, z0, z1, o = {}) {
  let x = x0, set = 0, c, k, gilt, label, hk, prev = 0; const pulled = o.pull;
  while (x < x1 - 0.04) {
    const roll = R();
    if (roll < 0.075 && x1 - x > 0.42) { // a gap. Something always falls into it: a leaning book, or a few laid flat
      if (R() < 0.45) { let yy = y; const W = 0.24 + R() * 0.05, n = 2 + (R() * 3 | 0); for (let i = 0; i < n; i++) { const t = 0.03 + R() * 0.028, q = CLOTH[R() * CLOTH.length | 0], e = R() * 0.03; B.box('leather', x + e, yy, z0, x + W - e, yy + t, z1 - 0.02 * R(), { color: q, cell: 9, skip: 'yz' }); B.box('parchment', x + e + 0.01, yy + 0.006, z0, x + W - e + 0.002, yy + t - 0.006, z1 - 0.018, { color: PAGE, cell: 9, skip: 'yYxz' }); yy += t; } x += W + 0.02; set = 0; prev = 0; continue; }
      const H = h * (0.72 + R() * 0.14), g = H * 0.3, w = 0.05 + R() * 0.02, a = Math.asin(g / H); c = CLOTH[R() * CLOTH.length | 0]; x += g; B.at({ x, y, rz: a * 180 / Math.PI }, () => one(B, w, H, z0, z1 - 0.02, c, { ...o, l: 1, r: 1, top: 1, gilt: 1 })); x += w / Math.cos(a) + 0.004; prev = 0; set = 0; continue;
    }
    if (set <= 0) { set = R() < 0.3 ? 3 + (R() * 4 | 0) : 1; const q = (0.75 + R() * 0.7) * (o.tone || 1); c = CLOTH[R() * CLOTH.length | 0].map(v => v * q); k = 0.58 + R() * 0.4; gilt = R() < 0.55; label = R() < 0.35 ? (c[0] > 0.4 ? [0.05, 0.04, 0.05] : [0.75, 0.62, 0.4]) : null; hk = set > 1 ? 0.06 + R() * 0.03 : 0; }
    const w = Math.min(hk || 0.036 + R() * R() * 0.085 + R() * 0.02, x1 - x), H = h * (k + (hk ? 0 : 0.03 * (R() - 0.5))), out = pulled !== undefined && x <= pulled && x + w > pulled, zz = z1 - (hk ? 0.012 : R() * 0.045) + (out ? 0.12 : 0), last = x + w > x1 - 0.05;
    B.at({ x, y, z: 0 }, () => { const col = out ? [0.85, 0.1, 0.07] : c; one(B, w - 0.004, out ? h * 0.9 : H, z0 + (out ? 0.12 : 0), zz, col, { ...o, top: o.low && 1, l: prev < H - 0.02 || out, r: last || set <= 1 || out, gilt: gilt || out, label }); }); prev = out ? 0 : H; x += w; set--;
  }
}
