// What is over your head in the big rooms, one drawn thing each: the nursery's painted sky, Pip's mended crack, the hand in the library, the ballroom's evening.
import { rose } from './mansion.js';
const T = 0.15, TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const mix3 = (a, b, t) => [0, 1, 2].map(i => mix(a[i], b[i], t)), mul = (c, k) => c.map(v => v * k), wob = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
const damp = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.9 + z * 0.55) + 0.17 * Math.sin(x * 2.3 - z * 1.7) + 0.08 * Math.sin(x * 4.7 + z * 5.3); // 0 to 1, slow blotches

/** The ceiling as one surface with its colours in the corners. fine: [x0, z0, x1, z1, step], where a drawing needs smaller squares. */
function sheet(C, r, y, color, step, fine) {
  const line = (a, b, p, q) => { const l = []; for (let v = a; v < b - 1e-4;) { l.push(v); const inside = fine && v >= p - 1e-4 && v < q - 1e-4, s = inside ? fine[4] : step; let n = v + s; if (fine && v < p - 1e-4 && n > p) n = p; if (n > b - 0.03) n = b; v = n; } l.push(b); return l; };
  const X = line(r.b[0] + T, r.b[2] - T, fine?.[0], fine?.[2]), Z = line(r.b[1] + T, r.b[3] - T, fine?.[1], fine?.[3]);
  C.B.surf('plaster', (u, v) => [X[Math.round(u * (X.length - 1))], y, Z[Math.round(v * (Z.length - 1))]], X.length - 1, Z.length - 1, { color: p => color(p[0], p[2]) });
}
/** A flat painted disc that looks down. col may be a function of the point. */
const disc = (B, x, y, z, r, color, n = 12, q = 1) => B.surf('plaster', (u, v) => { const a = -u * TAU; return [x + Math.cos(a) * r * v, y, z + Math.sin(a) * r * v * q]; }, n, 1, { color });
/** A flat stroke along pts [x, z, half width], looking down. */
function stroke(B, y, pts, color) {
  const at = i => { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [p[0], p[1], -dz / l * p[2], dx / l * p[2]]; };
  B.surf('plaster', (u, v) => { const [x, z, nx, nz] = at(Math.round(u * (pts.length - 1))), s = v * 2 - 1; return [x + nx * s, y, z + nz * s]; }, pts.length - 1, 1, { color });
}
/** A cloud of round puffs [x, z, r]: an ink edge, a shadowed body, a lit top. up = the way its top points. */
function cloud(B, y, puffs, up, { ink = [0.12, 0.14, 0.2], low = [0.45, 0.42, 0.46], high = [1.0, 0.92, 0.78], n = 12 } = {}) {
  for (const [x, z, r] of puffs) disc(B, x, y - 0.004, z, r + 0.045, ink, n);
  for (const [x, z, r] of puffs) disc(B, x, y - 0.008, z, r, p => mix3(low, mix3(low, high, 0.45), smooth(((p[0] - x) * up[0] + (p[2] - z) * up[1]) / r * 0.5 + 0.5)), n);
  for (const [x, z, r] of puffs) disc(B, x + up[0] * r * 0.24, y - 0.012, z + up[1] * r * 0.24, r * 0.68, p => mix3(mix3(low, high, 0.55), high, smooth(((p[0] - x) * up[0] + (p[2] - z) * up[1]) / r * 0.7 + 0.4)), n);
}
/** A crack that wanders from (x, z) along angle a and splits as it goes: pale where the paint has flaked, black where the plaster has parted. */
function crack(B, y, x, z, a, L, w, seed, depth = 2, flake = [0.9, 0.84, 0.74]) {
  const n = Math.max(3, Math.round(L / 0.3)), P = [[x, z]]; let q = a;
  for (let i = 1; i <= n; i++) { q += 0.55 * wob(seed, i) - (q - a) * 0.4; const s = L / n; P.push([P[i - 1][0] + Math.cos(q) * s, P[i - 1][1] + Math.sin(q) * s]); }
  const wide = i => w * (1 - i / n) ** 0.7 + 0.004;
  stroke(B, y - 0.004, P.map((p, i) => [p[0] + 0.02 * wob(i, seed), p[1], wide(i) * (2.1 + 0.9 * wob(i, seed + 3)) + 0.008]), p => mul(flake, 0.85 + 0.2 * Math.sin(p[0] * 9 + p[2] * 7)));
  stroke(B, y - 0.008, P.map((p, i) => [p[0], p[1], wide(i)]), [0.05, 0.04, 0.045]);
  if (depth) for (let i = 1; i < n; i += 2) { const s = i % 4 === 1 ? 1 : -1; crack(B, y, P[i][0], P[i][1], a + s * (0.65 + 0.3 * Math.abs(wob(i, seed + 7))), L * (0.5 - 0.22 * i / n), w * 0.6 * (1 - i / n) + 0.004, seed + i * 5, depth - 1, flake); }
}
/** A place where the plaster has come down: a ragged pale edge, the dark loft, and the laths across it. */
function bare(B, y, x, z, R, seed, turn = 0, q = 0.75) {
  const rag = (k, d) => { const f = (u, v) => { const a = -u * TAU, i = Math.round(u * 18) % 18, r = R * k * (1 + 0.2 * wob(i, seed)) * v; return [x + Math.cos(a) * r, y - d, z + Math.sin(a) * r * q]; }; return f; };
  B.surf('plaster', rag(1.14, 0.012), 18, 1, { color: [0.95, 0.88, 0.76] }); B.surf('plaster', rag(1, 0.016), 18, 1, { color: [0.07, 0.055, 0.05] });
  const n = Math.round(R * 2 * q / 0.13), c = Math.cos(turn), s = Math.sin(turn);
  for (let i = 1; i < n; i++) { const v = (i / n * 2 - 1) * R * q, h = Math.sqrt(Math.max(0, 1 - (v / R / q) ** 2)) * R * 0.95, broke = Math.abs(wob(i, seed + 2)) > 0.62, e = broke ? mix(-h, h, 0.35 + 0.3 * Math.abs(wob(i, seed))) : h; stroke(B, y - 0.022, [[x + -h * c - v * s, z + -h * s + v * c, 0.032], [x + e * c - v * s, z + e * s + v * c, 0.032]], mul([0.62, 0.44, 0.3], 0.8 + 0.3 * wob(i, 4))); }
}

/** The nursery: a summer sky somebody painted for the children, and a balloon with three of them in it. Its ladder has come off the paint (prop skyladder). */
function nursery(C, r, y) {
  const B = C.B, [x0, z0, x1, z1] = r.b;
  sheet(C, r, y, (x, z) => { const e = Math.min(x - x0, x1 - x, z - z0, z1 - z), d = damp(x, z), k = smooth(e / 2.6); return mul(mix3([0.85, 0.8, 0.6], [0.42, 0.86, 1.5], k), 0.85 + 0.3 * d - 0.35 * (1 - smooth(e / 0.7))); }, 0.55);
  const up = [1, 0]; // tops toward the hall door, so it stands the right way up as you come in
  const fair = { low: [0.62, 0.62, 0.72], high: [1.5, 1.42, 1.25], n: 11 };
  cloud(B, y, [[-20.4, 4.1, 0.62], [-20.0, 4.85, 0.88], [-20.3, 5.7, 0.66], [-20.7, 3.5, 0.42], [-20.6, 6.3, 0.4]], up, fair);
  cloud(B, y, [[-13.4, 4.2, 0.6], [-13.1, 4.95, 0.8], [-13.4, 5.8, 0.55], [-13.6, 3.6, 0.36]], up, fair);
  cloud(B, y, [[-13.0, 13.6, 0.5], [-12.7, 14.3, 0.66], [-13.0, 15.0, 0.45]], up, fair);
  cloud(B, y, [[-21.5, 9.0, 0.45], [-21.2, 9.65, 0.62], [-21.4, 10.3, 0.42]], up, fair);
  // the balloon. a = along it, from the basket up; b = across
  const O = [-20.6, 12.7], k = 1.4, at = (a, b, d) => [O[0] + a * k, y - d, O[1] + b * k], half = t => 1.42 * Math.sin(Math.PI * clamp(t) ** 0.78) ** 0.62 * (0.35 + 0.65 * smooth(t * 1.7)) + 0.2 * (1 - t) ** 3;
  const H = 3.2, base = 1.0, skin = (g0, g1, d, col) => B.surf('plaster', (u, v) => { const t = v, s = mix(g0, g1, u); return at(base + t * H, Math.sin(s) * half(t), d); }, 2, 14, { color: col });
  const Q = Math.PI / 2;
  const gores = 7; for (let g = 0; g < gores; g++) { const a = Q - (g + 1) * Math.PI / gores, b = Q - g * Math.PI / gores, red = g % 2 === 0; skin(b, a, 0.02, p => { const t = (p[0] - O[0]) / k - base, band = t > 1.25 && t < 1.95, c = band ? (red ? [1.2, 0.78, 0.18] : [0.3, 0.55, 1.1]) : red ? [1.0, 0.15, 0.1] : [1.35, 1.2, 0.95]; return mul(c, (0.98 - 0.5 * (Math.sin((a + b) / 2) * 0.5 + 0.5)) * (0.85 + 0.25 * damp(p[0] * 3, p[2] * 3))); }); }
  const ink = [0.1, 0.07, 0.06], ln = (pts, w, d = 0.024, c = ink) => stroke(B, y - d, pts.map(([a, b]) => { const p = at(a, b, 0); return [p[0], p[2], w]; }), c);
  ln(Array.from({ length: 29 }, (_, i) => { const t = i < 15 ? i / 14 : (28 - i) / 14; return [base + t * H, (i < 15 ? 1 : -1) * half(t)]; }), 0.045, 0.03);
  for (const b of [-1, -0.33, 0.33, 1]) ln([[base + 0.04, b * 0.2], [0.42, b * 0.36]], 0.016, 0.014);
  // three heads over the edge of the basket. All of them are looking at the beds
  [[-0.24, 0.13, [0.32, 0.17, 0.08]], [0.03, 0.15, [0.62, 0.4, 0.14]], [0.27, 0.115, [0.1, 0.07, 0.07]]].forEach(([b, q, hair], i) => { const h = at(0.5 + 0.03 * i, b, 0), R = q * k; disc(B, h[0] + R * 0.2, y - 0.028, h[2], R * 1.22, ink, 12); disc(B, h[0] + R * 0.2, y - 0.031, h[2], R * 1.06, hair, 12); disc(B, h[0] - R * 0.1, y - 0.034, h[2], R * 0.86, [1.35, 1.1, 0.86], 12); for (const e of [-1, 1]) disc(B, h[0] - R * 0.14, y - 0.037, h[2] + e * R * 0.34, R * 0.15, [0.03, 0.02, 0.03], 7); });
  const bask = (g, d, col) => B.surf('plaster', (u, v) => at(mix(-0.12 - g, 0.44 + g, v), (1 - 2 * u) * (mix(0.36, 0.46, v) + g), d), 6, 4, { color: col });
  bask(0.04, 0.040, ink); bask(0, 0.044, p => mul([0.66, 0.38, 0.14], 0.8 + 0.35 * (Math.round((p[0] * 9)) % 2 ? 1 : 0))); for (const a of [0.03, 0.17, 0.31]) ln([[a, -0.4], [a, 0.4]], 0.012, 0.048); ln([[0.44, -0.5], [0.44, 0.5]], 0.035, 0.048, [0.85, 0.5, 0.18]);
  ln([[base + H + 0.02, 0], [base + H + 0.3, 0]], 0.014); ln([[base + H + 0.3, 0], [base + H + 0.22, 0.2], [base + H + 0.17, 0.42]].map(p => p), 0.06, 0.024, [0.78, 0.12, 0.08]);
  crack(B, y - 0.014, -17, 8.3, -1.9, 2.6, 0.022, 4, 1); rose(C, -17, y, 9, 0.7);
}

/** Pip's room: the crack starts at the rose and goes for the window. He has done what you do with a cut. */
function piproom(C, r, y) {
  const B = C.B, [x0, z0, x1, z1] = r.b, X = -17, Z = -3.5;
  sheet(C, r, y, (x, z) => { const e = Math.min(x - x0, x1 - x, z - z0, z1 - z), d = damp(x + 3, z), glow = Math.exp(-(((x - X) ** 2 + (z - Z) ** 2) / 14)); return mul(mix3([0.13, 0.17, 0.42], [0.3, 0.36, 0.62], 0.25 + 0.6 * glow + 0.3 * (d - 0.5)), 0.65 + 0.45 * smooth(e / 1.4)); }, 0.6);
  const F = [0.95, 0.86, 0.72];
  crack(B, y, X + 0.3, Z - 0.5, -0.85, 5.6, 0.075, 11, 2, F); crack(B, y, X + 0.5, Z + 0.2, 0.5, 4.2, 0.05, 23, 2, F); crack(B, y, X - 0.4, Z + 0.4, 2.4, 3.6, 0.04, 37, 1, F); crack(B, y, X - 0.3, Z - 0.5, -2.2, 2.6, 0.035, 51, 1, F);
  bare(B, y, -13.35, -6.75, 0.85, 5, 0.3);
  const plaster = (x, z, a, L, W) => { const c = Math.cos(a), s = Math.sin(a), f = (g, d, l, w, col, bow = 0) => B.surf('linen', (u, v) => { const p = (u * 2 - 1), q = (v * 2 - 1), round = Math.sqrt(Math.max(0, 1 - clamp((Math.abs(p) - 0.72) / 0.28) ** 2)) * 0.72 + 0.28, h = p * (l + g), k = q * (w + g) * round; return [x + h * c - k * s, y - d - bow * (1 - p * p), z + h * s + k * c]; }, 10, 2, { color: col });
    f(0.035, 0.02, L, W, [0.12, 0.05, 0.05]); f(0, 0.024, L, W, p => mul([1.25, 0.66, 0.44], 0.85 + 0.2 * Math.sin(p[0] * 5 + p[2] * 7)), 0.03); f(0, 0.05, L * 0.3, W * 0.78, [1.35, 1.0, 0.78], 0.012);
    for (const e of [-1, 1]) for (const q of [-0.4, 0, 0.4]) for (const h of [0.5, 0.68]) { const u = e * h * L, k = q * W; disc(B, x + u * c - k * s, y - 0.056, z + u * s + k * c, 0.022, [0.35, 0.14, 0.1], 6); } };
  plaster(-15.75, -5.2, 0.55, 0.95, 0.24); plaster(-15.75, -5.2, -0.95 + 3.0, 0.95, 0.24); plaster(-14.6, -2.55, 1.95, 0.6, 0.17);
  rose(C, X, y, Z, 0.7);
}

const cap = (x, z, a, b, ra, rb) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) - mix(ra, rb, t); };
/** The library: water comes in at the chimney, and this is the shape it has dried in. It has nearly got the light. */
function library(C, r, y) {
  const [x0, z0, x1, z1] = r.b, hx = 14, hz = 8; // the rose
  const bones = [[[21, 8.5], [17.6, 8.1], 0.62, 0.5], [[17.5, 8.0], [16.6, 8.0], 0.95, 0.98]];
  for (const [p, q, s, R] of [[[16.6, 9.0], [15.3, 10.3], [13.7, 10.2], 0.27], [[16.0, 8.5], [14.7, 9.35], [12.9, 9.05], 0.25], [[15.9, 7.95], [14.4, 8.25], [12.5, 7.7], 0.25], [[16.0, 7.4], [14.6, 6.9], [12.9, 6.55], 0.24], [[17.5, 7.2], [16.5, 6.0], [15.0, 5.35], 0.27]]) { bones.push([p, q, R + 0.05, R - 0.02]); bones.push([q, s, R - 0.02, 0.1]); }
  const sd = (x, z) => { let m = 0; for (const [a, b, p, q] of bones) m += Math.exp(-cap(x, z, a, b, p, q) * 7); return -Math.log(m + 1e-9) / 7 + 0.05 * Math.sin(x * 5.1 + z * 2.3) + 0.035 * Math.sin(x * 2.2 - z * 7.3); };
  sheet(C, r, y, (x, z) => { const e = Math.min(x - x0, x1 - x, z - z0, z1 - z), d = damp(x, z), base = mul([0.78, 0.74, 0.66], (0.72 + 0.32 * d) * (0.6 + 0.4 * smooth(e / 1.6)));
    if (x < 11.6 || z < 4.4 || z > 11.6) return base; const s = sd(x, z), line = Math.exp(-(((s + 0.02) / 0.075) ** 2)), halo = Math.exp(-(((s - 0.28) / 0.1) ** 2)) * 0.28, wet = smooth(-s / 0.1 + 0.4);
    return mix3(mix3(mul(base, 1 - halo), mul([0.36, 0.25, 0.13], 0.8 + 0.4 * d), wet * 0.92), [0.1, 0.055, 0.03], line * 0.85); }, 0.7, [12.1, 5.0, 20.85, 10.9, 0.16]);
}

/** The ballroom: the last of a painted evening, clouds all the way round it, inside a gilt frame. It is cracked from the hook the great light tore out of. */
function ballroom(C, r, y) {
  const B = C.B, cx = 20, cz = -10, RX = 8.1, RZ = 9.1, el = (x, z) => Math.hypot((x - cx) / RX, (z - cz) / RZ);
  sheet(C, r, y, (x, z) => { const e = el(x, z), d = damp(x * 0.7, z * 0.7); if (e > 1.0) return mul([0.6, 0.54, 0.46], 0.55 + 0.4 * d);
    const c = e > 0.72 ? mix3([1.5, 0.62, 0.36], [1.9, 1.15, 0.45], (e - 0.72) / 0.28) : e > 0.42 ? mix3([0.5, 0.45, 1.15], [1.5, 0.62, 0.36], smooth((e - 0.42) / 0.3)) : mix3([0.13, 0.28, 1.05], [0.5, 0.45, 1.15], smooth(e / 0.42)); return mul(c, 0.75 + 0.4 * d); }, 0.55);
  const N = 48, ring = (R, k, w, col) => B.tube('brass', Array.from({ length: N + 1 }, (_, i) => { const a = i / N * TAU; return [cx + Math.cos(a) * (RX + R), y - k, cz + Math.sin(a) * (RZ + R), w]; }), 5, { color: col });
  ring(0.06, 0.03, 0.13, [1.1, 0.95, 0.7]); ring(0.42, 0.02, 0.05, [0.9, 0.78, 0.58]);
  const near = (a, b) => Math.abs(((a - b) % TAU + TAU * 1.5) % TAU - TAU / 2);
  for (let i = 0; i < 8; i++) { const a = (i + 0.3 * wob(i, 2)) / 8 * TAU + 0.2, big = i % 3 === 0 ? 1.25 : 0.95, up = [-Math.cos(a), -Math.sin(a)], tx = -Math.sin(a), tz = Math.cos(a), q = 0.83, px = cx + Math.cos(a) * RX * q, pz = cz + Math.sin(a) * RZ * q, puff = (s, h, R) => [px + tx * s * big + up[0] * h * big, pz + tz * s * big + up[1] * h * big, R * big];
    if (near(a, 0) < 0.25) continue; cloud(B, y, [puff(-1.35, -0.12, 0.5), puff(-0.7, 0.1, 0.72), puff(0.15, 0.3, 0.92), puff(0.95, 0.02, 0.66), puff(1.5, -0.16, 0.42)], up, { ink: [0.2, 0.09, 0.14], low: [0.75, 0.36, 0.5], high: [1.9, 1.45, 1.05], n: 10 }); }
  // gilt stars, bigger toward the middle, and an old moon that has seen every dance
  for (let i = 0; i < 26; i++) { const a = i * 2.399, q = 0.12 + 0.5 * Math.sqrt((i + 0.5) / 26), x = cx + Math.cos(a) * RX * q, z = cz + Math.sin(a) * RZ * q, R = 0.1 + 0.09 * Math.abs(wob(i, 6)); if (Math.hypot(x - 17.2, z + 14) < 1.7 || Math.hypot(x - 24.5, z + 10) < 1.7) continue;
    B.surf('brass', (u, v) => { const k = Math.round(u * 8), b = -u * TAU + i, s = k % 2 ? 0.32 : 1; return [x + Math.cos(b) * R * s * v, y - 0.006 - 0.012 * (1 - v), z + Math.sin(b) * R * s * v]; }, 8, 1, { color: [1.6, 1.25, 0.6] }); }
  const mx = 17.2, mz = -14, R = 1.25; disc(B, mx, y - 0.006, mz, R + 0.07, [0.12, 0.08, 0.14], 28); disc(B, mx, y - 0.01, mz, R, p => mul([1.7, 1.45, 0.95], 1.02 - 0.32 * smooth((mx - p[0]) / R * 0.5 + 0.5)), 28);
  const M = (a, b) => [mx + a * R, mz + b * R], ink = [0.2, 0.11, 0.1], pen = (l, w) => stroke(B, y - 0.016, l.map(([a, b], i) => [...M(a, b), w * R * (0.45 + 0.55 * Math.sin(Math.PI * i / (l.length - 1)))]), ink); // its face: a across the length of the room's near wall, tops to the west doors
  for (const s of [-1, 1]) { pen(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [-0.2 - 0.1 * Math.sin(t * Math.PI), s * (0.18 + 0.36 * t)]; }), 0.05); pen(Array.from({ length: 5 }, (_, i) => { const t = i / 4; return [-0.42 - 0.07 * Math.sin(t * Math.PI), s * (0.16 + 0.38 * t)]; }), 0.028); disc(B, ...[M(0.26, s * 0.58)].flatMap(([a, b]) => [a, y - 0.014, b]), 0.17 * R, [1.1, 0.5, 0.3], 10); }
  pen([[-0.18, 0.02], [0.05, 0.1], [0.2, 0.12], [0.24, 0.0], [0.2, -0.05]], 0.035); pen(Array.from({ length: 9 }, (_, i) => { const t = i / 8 * 2 - 1; return [0.62 - 0.2 * t * t, t * 0.42]; }), 0.05);
  bare(B, y, 24.5, -10, 1.35, 9, 1.2, 0.85); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.3; crack(B, y - 0.012, 24.5 + Math.cos(a) * 1.25, -10 + Math.sin(a) * 1.05, a, 2.0 + 1.3 * Math.abs(wob(i, 8)), 0.045, i * 9 + 2, 1, [1.0, 0.9, 0.76]); }
}
export const OVERHEAD = { nursery, piproom, library, ballroom };
