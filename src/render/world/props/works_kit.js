// Clockwork: the pieces the workshop and the tower are both made of.
const TAU = Math.PI * 2;
export const circle = (r, n, cx = 0, cy = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
/** A gear standing in the XY plane, facing Z. o: { th, spokes, color, rim (raised rim mat), hub mat, depth: tooth length, solid } */
export function cog(B, mat, R, teeth, o = {}) {
  const th = o.th ?? 0.12, dep = o.depth ?? R * 2.6 / teeth, r0 = R - dep, out = [], c = o.color || [1, 0.85, 0.6], n = o.spokes ?? 5, ri = r0 - Math.max(R * 0.13, dep * 0.6), rh = R * 0.24;
  for (let i = 0; i < teeth; i++) for (const [k, r] of [[0.06, r0], [0.2, R], [0.5, R], [0.64, r0]]) { const a = (i + k) / teeth * TAU; out.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const holes = []; if (!o.solid) for (let i = 0; i < n; i++) { const m = 0.17 * 5 / n, a0 = i / n * TAU, w = TAU / n, h = [], k = 6; for (let j = 0; j <= k; j++) { const a = a0 + m + (w - 2 * m) * j / k; h.push([Math.cos(a) * ri, Math.sin(a) * ri]); } const q = m * 1.9; for (let j = 2; j >= 0; j--) { const a = a0 + q + (w - 2 * q) * j / 2; h.push([Math.cos(a) * rh * 1.15, Math.sin(a) * rh * 1.15]); } holes.push(h); }
  const shade = p => { const r = Math.hypot(p[0], p[1]) / R, k = 0.62 + 0.45 * r; return [c[0] * k, c[1] * k, c[2] * k]; }; // oil and dust gather toward the middle
  B.cut(mat, out, -th / 2, th / 2, { holes, color: shade });
  const seg = R > 1 ? 40 : 22; B.cut(o.rim || mat, circle(r0 - dep * 0.1, seg), -th * 0.68, th * 0.68, { holes: [circle(ri + (r0 - ri) * 0.3, seg)], color: c.map(v => v * 1.12), round: true });
  B.cut(o.hub || mat, circle(rh, 14), -th * 0.8, th * 0.8, { color: c.map(v => v * 0.9), round: true }); B.cut(o.bolt || 'iron', circle(rh * 0.42, 6), -th * 1.05, th * 1.05, { color: [0.8, 0.8, 0.85] });
}
/** Ornate clock hand lying along +Y from its pivot, flat in XY. tail: how far it sticks out behind. */
export function clockHand(B, mat, L, w, z0, z1, o = {}) {
  const t = o.tail ?? L * 0.2, r = w * 1.7, side = [[w * 0.5, -t * 0.55], [w * 0.55, r * 0.9], [w * 0.42, L * 0.5], [w * 0.36, L * 0.62], [w * 1.25, L * 0.67], [w * 1.7, L * 0.735], [w * 1.25, L * 0.79], [w * 0.45, L * 0.81], [w * 0.7, L * 0.84], [w * 0.3, L * 0.9]];
  const out = [...side, [0, L], ...side.slice().reverse().map(([x, y]) => [-x, y])]; // a heart near the tip, like the hands of a parlour clock
  B.cut(mat, out, z0, z1, { ...o, holes: [[[0, L * 0.7], [w * 0.75, L * 0.735], [0, L * 0.775], [-w * 0.75, L * 0.735]]] });
  B.cut(mat, circle(r, 16), z0 * 1.3, z1 * 1.3, { ...o, round: true });
  B.cut(mat, circle(w * 1.25, 12, 0, -t * 0.72), z0, z1, { ...o, round: true, holes: [circle(w * 0.6, 8, 0, -t * 0.72)] });
}
/** Bell with a lip, mouth down, lip at y. */
export const bell = (B, mat, x, y, z, s, color) => { B.lathe(mat, x, y, z, [[0.8 * s, 0], [0.84 * s, 0.05 * s], [0.64 * s, 0.2 * s], [0.5 * s, 0.5 * s], [0.43 * s, 0.92 * s], [0.31 * s, 1.12 * s], [0.09 * s, 1.2 * s], [0.08 * s, 1.34 * s]], 20, { color }); B.surf(mat, (u, v) => { const a = -u * TAU, r = s * (0.8 - 0.35 * v); return [x + Math.sin(a) * r, y + v * 0.9 * s, z + Math.cos(a) * r]; }, 20, 2, { color: color.map(c => c * 0.35) }); };
/** Rivets along a line. */
export const rivets = (B, mat, a, b, n, r = 0.012, nrm = [0, 0, -1], color) => { for (let i = 0; i < n; i++) { const t = n < 2 ? 0.5 : i / (n - 1), p = [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t); B.tube(mat, [[...p, r], [...p.map((v, k) => v + nrm[k] * r * 0.8), r * 0.45]], 5, { color }); } };
/** Two heartbeats, lub and dub, 0..1. beats per second hz. Soft edges on purpose. */
export const beat = (t, hz) => { const f = ((t * hz) % 1 + 1) % 1, g = (c, w) => Math.exp(-(((f - c) / w) ** 2)); return Math.min(1, g(0.12, 0.07) + 0.65 * g(0.36, 0.08)); };
