// Small helpers and tabletop things shared by the foyer, parlor and dining models.
export const TAU = Math.PI * 2;
export const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const WALNUT = [0.62, 0.45, 0.36], MAHOG = [0.86, 0.5, 0.38], EBONY = [0.2, 0.17, 0.18], GOLD = [0.78, 0.69, 0.54], OLD = [0.5, 0.43, 0.34], GILT = [1.15, 0.98, 0.7]; // GILT only on clocks and memories
/** Turn an angle toward another at a steady rate. */
export const turn = (a, b, max) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + clamp(d, -max, max); };
/** Is this player looking at the thing? k is the cosine of the half angle. */
export const looks = (p, x, z, k = 0.8) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1; return (-Math.sin(p.yaw || 0) * dx - Math.cos(p.yaw || 0) * dz) / d > k; };
/** Direction from a prop to a point, as an angle in the prop's own space (0 = straight ahead, down -Z). */
export const bearing = (P, x, z) => { const a = Math.atan2(-(x - P.pos[0]), -(z - P.pos[2])); return a - P.ry * Math.PI / 180; };

/** Four-cornered patch a b c d, wound to face n. */
export function patch(B, mat, a, b, c, d, n, o = {}) {
  const e = [0, 1, 2].map(i => b[i] - a[i]), f = [0, 1, 2].map(i => d[i] - a[i]), k = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2]; if (k < 0) [b, d] = [d, b];
  B.surf(mat, (u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v), o.nu || 1, o.nv || 1, o);
}
/** Mitred picture frame round a w by h opening, facing -Z. prof = [[outward, z], ...] from the inside edge out. */
export function ringFrame(B, mat, w, h, prof, o = {}) {
  for (let i = 0; i < prof.length - 1; i++) { const [o0, z0] = prof[i], [o1, z1] = prof[i + 1];
    for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const P = (s, q, z) => ex ? [ex * (w / 2 + q), s * (h / 2 + q), z] : [s * (w / 2 + q), ey * (h / 2 + q), z];
      patch(B, mat, P(-1, o0, z0), P(1, o0, z0), P(1, o1, z1), P(-1, o1, z1), [ex * (z1 - z0), ey * (z1 - z0), -(o1 - o0)], o); } }
}
/** Barley-twist column. */
export const twist = (B, mat, x, y0, y1, z, R, turns, o = {}) => B.surf(mat, (u, v) => { const a = u * TAU, r = R * (0.8 + 0.2 * Math.cos(2 * a - turns * TAU * v)) * (1 + 0.08 * Math.sin(v * Math.PI)); return [x + Math.sin(a) * r, y0 + (y1 - y0) * v, z + Math.cos(a) * r]; }, o.nu || 12, o.nv || Math.round(turns * 9), o);
/** Flat strip that follows pts [[x,y,z,halfWidth]], seen from both sides. side = which way it is wide. */
export function ribbon(B, mat, pts, side = [1, 0, 0], o = {}) {
  const n = pts.length - 1, f = s => (u, v) => { const p = pts[Math.round(v * n)], k = (u * 2 - 1) * s * p[3]; return [p[0] + side[0] * k, p[1] + side[1] * k - (o.fold || 0) * Math.abs(u * 2 - 1) * p[3], p[2] + side[2] * k]; };
  B.surf(mat, f(1), o.nu || 2, n, o); if (o.one !== true) B.surf(mat, f(-1), o.nu || 2, n, o);
}
export const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
export const book = (B, x, y, z, w, h, d, color, ry = 0) => B.at({ x, y, z, ry }, () => { B.bevel('leather', -w / 2, 0, -d / 2, w / 2, h, d / 2, 0.004, { color }); B.box('parchment', -w / 2 + 0.008, 0.006, -d / 2 - 0.0015, w / 2 + 0.0015, h - 0.006, d / 2 + 0.0015, { skip: 'xyY', color: [0.9, 0.85, 0.72] }); });
export function books(P, x, y, z, n = 3, s = 1) { let h = y; const C = [[0.3, 0.05, 0.05], [0.06, 0.17, 0.13], [0.08, 0.1, 0.26], [0.36, 0.24, 0.08], [0.2, 0.1, 0.07]]; for (let i = 0; i < n; i++) { const t = P.rnd(0.025, 0.045) * s; book(P.B, x + P.rnd(-0.01, 0.01), h, z, P.rnd(0.16, 0.2) * s, t, P.rnd(0.12, 0.14) * s, P.pick(C), P.rnd(-24, 24)); h += t; } return h; }
export function vase(B, x, y, z, h, color, o = {}) { B.lathe(o.mat || 'lacquer', x, y, z, [[0.28, 0], [0.3, 0.03], [0.2, 0.1], [0.42, 0.42], [0.4, 0.62], [0.16, 0.82], [0.15, 0.92], [0.24, 1]].map(([r, t]) => [r * h * 0.8, t * h]), 12, { color }); }
/** Dead flowers in a jar. */
export function stems(P, x, y, z, h, n = 6, color = [0.5, 0.36, 0.26]) { for (let i = 0; i < n; i++) { const a = i / n * TAU + P.rnd(0, 0.6), r = P.rnd(0.05, 0.13), t = h * P.rnd(0.7, 1); P.B.tube('leaf', [[x, y, z, 0.004], [x + Math.sin(a) * r * 0.5, y + t * 0.7, z + Math.cos(a) * r * 0.5, 0.004], [x + Math.sin(a) * r * 1.3, y + t * 0.9, z + Math.cos(a) * r * 1.3, 0.003]], 3, { color: [0.4, 0.42, 0.25] }); P.B.pillow('linen', x + Math.sin(a) * r * 1.35, y + t * 0.88, z + Math.cos(a) * r * 1.35, 0.055, 0.045, 0.055, { e: 0.9, nu: 6, nv: 3, color: mul(color, P.rnd(0.7, 1.2)) }); } }
export function cup(B, x, y, z, s = 1, color = [1, 0.98, 0.92]) { B.lathe('porcelain', x, y, z, [[0.075 * s, 0.006], [0.07 * s, 0.012], [0.03 * s, 0.006]], 12, { color }); B.lathe('porcelain', x, y, z, [[0.022 * s, 0.01], [0.024 * s, 0.02 * s], [0.042 * s, 0.04 * s], [0.045 * s, 0.068 * s]], 10, { color }); B.lathe('porcelain', x, y, z, [[0.043 * s, 0.068 * s], [0.036 * s, 0.03 * s], [0, 0.026 * s]], 10, { color: mul(color, 0.8) }); B.tube('porcelain', arc(5, t => [x + (0.043 + 0.03 * Math.sin(t * Math.PI)) * s, y + (0.06 - 0.036 * t) * s, z, 0.004 * s]), 4, { color }); }
export const plate = (B, x, y, z, r, color = [1, 0.98, 0.93], mat = 'porcelain') => B.lathe(mat, x, y, z, [[r * 0.55, 0], [r, 0.018], [r * 0.97, 0.022], [r * 0.62, 0.008], [0, 0.007]], 16, { color });
/** Candlestick with a lit or dead candle. */
export function stick(P, x, y, z, h = 0.2, o = {}) { P.B.lathe(o.mat || 'brass', x, y, z, [[0.05, 0], [0.046, 0.012], [0.014, 0.03], [0.011, h * 0.45], [0.02, h * 0.55], [0.011, h * 0.68], [0.026, h * 0.95], [0.028, h], [0, h]], 8, { color: o.color || GOLD }); if (o.dead) P.B.lathe('porcelain', x, y + h, z, [[0.011, 0], [0.011, 0.05], [0, 0.055]], 6, { color: [0.8, 0.74, 0.62] }); else if (!o.bare) P.candle(x, y + h - 0.004, z, { h: o.wax ?? 0.12, r: 0.011, lamp: o.lamp ?? 0, halo: o.halo ?? 0.55 }); }
/** Little standing photograph. draw(g, w, h) paints it. */
export function photo(P, key, x, y, z, w, h, ry, draw, px = 56) { const r = P.paint(key, px, Math.round(px * h / w), draw); P.B.at({ x, y: y + h / 2 + 0.012, z, ry, rx: 9 }, B => { ringFrame(B, 'brass', w, h, [[-0.002, -0.004], [0.002, -0.012], [0.014, -0.012], [0.018, 0]], { color: GOLD }); B.card('paint', r, 0, 0, -0.003, w, h); patch(B, 'panel', [-w / 2 - 0.018, -h / 2 - 0.018, 0.002], [w / 2 + 0.018, -h / 2 - 0.018, 0.002], [w / 2 + 0.018, h / 2 + 0.018, 0.002], [-w / 2 - 0.018, h / 2 + 0.018, 0.002], [0, 0, 1]); B.box('panel', -0.012, -h / 2, 0.002, 0.012, h * 0.2, 0.03); }); }
/** Seeded generator for paintings, so every phone paints the same. */
export const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/** Draw something, then push every point of it (and the pivots of its moving parts) through f([x,y,z]). This is how straight furniture gets crooked. */
export function bend(P, f, draw) {
  const B = P.B, M = B.m, inv = M && M.clone().invert(), start = new Map([...B.buckets].map(([k, b]) => [k, b.ri.length])), had = new Set(Object.values(P.parts)), mul3 = (m, p) => { const e = m.elements, [x, y, z] = p; return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; }; draw();
  for (const [k, b] of B.buckets) for (let i = (start.get(k) || 0) * 3; i < b.pos.length; i += 3) { let p = [b.pos.a[i], b.pos.a[i + 1], b.pos.a[i + 2]]; if (inv) p = mul3(inv, p); p = f(p); if (M) p = mul3(M, p); b.pos.a[i] = p[0]; b.pos.a[i + 1] = p[1]; b.pos.a[i + 2] = p[2]; }
  const fresh = Object.values(P.parts).filter(n => !had.has(n)); for (const n of fresh) if (!fresh.includes(n.parent)) n.position.set(...f(n.position.toArray()));
}
/** A model made crooked. from: height where it starts to stretch; tall: how much; top: how much wider the top gets; foot: how pinched the feet are; lean, wob: metres sideways. */
export const crooked = (model, o = {}) => Object.assign(P => {
  const { from = P.h * 0.45, tall = 1, top = 0.1, foot = 0.08, lean = 0.05, wob = 0.012, back = 0 } = o, L = P.rnd(-1, 1) * lean, W = P.rnd(0, 6), R = P.rnd(-1, 1) * lean * 0.6;
  bend(P, ([x, y, z]) => { const t = Math.min(1.4, y / P.h), up = Math.max(0, y - from), k = t < 0.45 ? 1 - foot * (1 - t / 0.45) ** 2 : 1 + top * (t - 0.45) / 0.55, w = wob * Math.sin(y * 11 + W) * Math.min(1, y * 8); return [x * k + L * t * t + w, y < from ? y : from + up * tall + x * R * up * 2, z * (1 + (k - 1) * 0.5) + w * 0.6 + back * up * up]; }, () => model(P));
}, model);
/** Not while you watch, for a thing that turns up somewhere else: P.shift, but it waits until this player sees none of the spots it leaves or arrives at. spots: [[x, y, z, radius], ...] in the world. */
export const shiftAt = (P, spots, fn) => { let last = null; P.update(S => { const n = S.shift; if (n === last || last !== null && !S.snap && !S.fresh && spots.some(q => S.sees(...q))) return; last = n; fn(n, S); }); };
