// Clockwork: the pieces the workshop and the tower are both made of.
const TAU = Math.PI * 2;
export const circle = (r, n, cx = 0, cy = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
/** Cheap repeatable noise -1..1 for things cut by a shaking hand. */
export const wob = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
/** A gear standing in the XY plane, facing Z. Its teeth are teeth: hooked, uneven, some worn to stumps, one or two missing.
 *  o: { th, spokes, color, rim (raised rim mat), hub mat, depth: tooth length, solid, back: false to leave off the far side (+Z stays), even: 1 for a plain gear, seed } */
export function cog(B, mat, R, teeth, o = {}) {
  const th = o.th ?? 0.12, dep = o.depth ?? R * 2.9 / teeth, r0 = R - dep, out = [], c = o.color || [1, 0.85, 0.6], n = o.spokes ?? 5, ri = r0 - Math.max(R * 0.13, dep * 0.6), rh = R * 0.24, j = o.even ? 0 : 1, sd = o.seed ?? Math.round(R * 100) + teeth;
  for (let i = 0; i < teeth; i++) { const w = wob(i, sd), w2 = wob(i, sd + 5), gone = j && wob(i, sd + 9) > 0.9 && i, L = gone ? dep * 0.12 : dep * (1 - j * 0.17 * (1 + w)), lean = j * (0.1 + 0.09 * w2);
    for (const [k, r] of [[0.02, r0 - dep * 0.06 * j], [0.17 + lean * 0.5, r0 + L * 0.72], [0.31 + lean * 1.5, r0 + L], [0.45 + lean * 1.3, r0 + L * 0.9], [0.66, r0]]) { const a = (i + k) / teeth * TAU; out.push([Math.cos(a) * r, Math.sin(a) * r]); } }
  const holes = []; if (!o.solid) for (let i = 0; i < n; i++) { const m = 0.17 * 5 / n, tw = j * 0.13, a0 = i / n * TAU, w = TAU / n, h = [], k = 6, f0 = m * (1 + 0.35 * j * wob(i, sd)), f1 = m * (1 + 0.35 * j * wob(i + 1, sd)); for (let q = 0; q <= k; q++) { const a = a0 + tw + f0 + (w - f0 - f1) * q / k; h.push([Math.cos(a) * ri, Math.sin(a) * ri]); } const q = m * 1.9; for (let e = 2; e >= 0; e--) { const a = a0 + q + (w - 2 * q) * e / 2; h.push([Math.cos(a) * rh * 1.15, Math.sin(a) * rh * 1.15]); } holes.push(h); }
  const shade = p => { const r = Math.hypot(p[0], p[1]) / R, k = 0.62 + 0.45 * r; return [c[0] * k, c[1] * k, c[2] * k]; }; // oil and dust gather toward the middle
  B.cut(mat, out, -th / 2, th / 2, { holes, color: shade, back: o.back });
  const seg = o.seg ?? (R > 1 ? 32 : 14); B.cut(o.rim || mat, circle(r0 - dep * 0.1, seg), -th * 0.68, th * 0.68, { holes: [circle(ri + (r0 - ri) * 0.3, seg)], color: c.map(v => v * 1.12), round: true, back: o.back });
  B.cut(o.hub || mat, circle(rh, 14), -th * 0.8, th * 0.8, { color: c.map(v => v * 0.9), round: true, back: o.back }); B.cut(o.bolt || 'iron', circle(rh * 0.42, 6), -th * 1.05, th * 1.05, { color: [0.8, 0.8, 0.85], back: o.back });
}
/** Ornate clock hand lying along +Y from its pivot, flat in XY. tail: how far it sticks out behind. */
export function clockHand(B, mat, L, w, z0, z1, o = {}) {
  const t = o.tail ?? L * 0.2, r = w * 1.7, side = [[w * 0.5, -t * 0.55], [w * 0.55, r * 0.9], [w * 0.42, L * 0.5], [w * 0.36, L * 0.62], [w * 1.25, L * 0.67], [w * 1.7, L * 0.735], [w * 1.25, L * 0.79], [w * 0.45, L * 0.81], [w * 0.7, L * 0.84], [w * 0.3, L * 0.9]];
  const out = [...side, [0, L], ...side.slice().reverse().map(([x, y]) => [-x, y])]; // a heart near the tip, like the hands of a parlour clock
  B.cut(mat, out, z0, z1, { ...o, holes: [[[0, L * 0.7], [w * 0.75, L * 0.735], [0, L * 0.775], [-w * 0.75, L * 0.735]]] });
  B.cut(mat, circle(r, 16), z0 * 1.3, z1 * 1.3, { ...o, round: true });
  B.cut(mat, circle(w * 1.25, 12, 0, -t * 0.72), z0, z1, { ...o, round: true, holes: [circle(w * 0.6, 8, 0, -t * 0.72)] });
}
/** A bell that hangs like a head: heavy brow, hollow eyes, sunken cheeks, and a lip that is an open mouth. Mouth down, lip at y, its face toward -Z. o.face 0 leaves it blank. */
export const bell = (B, mat, x, y, z, s, color, o = {}) => {
  const pr = [[0.86, 0], [0.8, 0.07], [0.62, 0.2], [0.5, 0.42], [0.5, 0.62], [0.585, 0.82], [0.585, 0.98], [0.47, 1.16], [0.2, 1.3], [0.1, 1.42], [0.12, 1.5]], N = pr.length - 1, f = o.face ?? 1, nu = o.nu ?? 26;
  const at = (u, k) => { const i = Math.min(N - 1, Math.floor(k * N)), t = k * N - i, [r0, h0] = pr[i], [r1, h1] = pr[i + 1]; let r = r0 + (r1 - r0) * t, h = h0 + (h1 - h0) * t; const a = u * TAU, sx = Math.sin(a), fr = -Math.cos(a), d = (cx, cy, w, e) => Math.exp(-(((sx - cx) / w) ** 2) - ((h - cy) / e) ** 2);
    let g = 0, up = 0; if (f && fr > 0) { g = Math.min(1, d(-0.36, 0.8, 0.17, 0.085) + d(0.38, 0.77, 0.15, 0.1)); up = 0.24 * d(0.03, 0, 0.34, 0.2); r -= 0.13 * g * f; r += 0.055 * d(0.02, 0.62, 0.07, 0.17) - 0.05 * d(0, 0.32, 0.5, 0.16); }
    return { p: [x + sx * r * s, y + (h + up) * s, z + Math.cos(a) * r * s], g }; };
  B.surf(mat, (u, v) => at(u, v).p, nu, 17, { color: p => { const k = 0.7 + 0.35 * Math.min(1, (p[1] - y) / s); return color.map(v => v * k); } });
  const kOf = h => { let i = 0; while (i < N - 1 && pr[i + 1][1] < h) i++; return (i + (h - pr[i][1]) / (pr[i + 1][1] - pr[i][1])) / N; };
  if (f) for (const [ex, ey, w, e, tilt] of [[-0.38, 0.8, 0.27, 0.1, 0.05], [0.4, 0.77, 0.24, 0.125, -0.07]]) // two hollows, drooping outward, one with a long green tear
    B.surf('velvet', (u, v) => { const t = -u * TAU, X = ex + Math.cos(t) * w * v, Y = ey + (Math.sin(t) * e * (Math.sin(t) < 0 ? 1.25 : 0.8) + Math.cos(t) * tilt) * v, q = at((Math.PI + X) / TAU, kOf(Y)).p; return [q[0] - 0.004 * Math.sin(X), q[1], q[2] - 0.022 * v * (1.25 - v) * 4 * 0.8 - 0.004]; }, 14, 2, { color: [0.012, 0.012, 0.02] });
  if (f) B.surf('velvet', (u, v) => { const h = 0.7 - 0.6 * v, q = at((Math.PI + 0.36 + (0.5 - u) * 0.05 * (1 - v * 0.6) + 0.03 * Math.sin(v * 9)) / TAU, kOf(h)).p; return [q[0], q[1], q[2] - 0.009]; }, 1, 8, { color: [0.05, 0.16, 0.13] });
  B.surf(mat, (u, v) => { const q = at(-u, 0).p, r = 1 - 0.42 * v; return [x + (q[0] - x) * r, q[1] + (y + 0.95 * s - q[1]) * v, z + (q[2] - z) * r]; }, 20, 2, { color: color.map(c => c * 0.22) });
};
/** Rivets along a line. */
export const rivets = (B, mat, a, b, n, r = 0.012, nrm = [0, 0, -1], color) => { for (let i = 0; i < n; i++) { const t = n < 2 ? 0.5 : i / (n - 1), p = [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t); B.tube(mat, [[...p, r], [...p.map((v, k) => v + nrm[k] * r * 0.8), r * 0.45]], 5, { color }); } };
/** Two heartbeats, lub and dub, 0..1. beats per second hz. Soft edges on purpose. */
export const beat = (t, hz) => { const f = ((t * hz) % 1 + 1) % 1, g = (c, w) => Math.exp(-(((f - c) / w) ** 2)); return Math.min(1, g(0.12, 0.07) + 0.65 * g(0.36, 0.08)); };
