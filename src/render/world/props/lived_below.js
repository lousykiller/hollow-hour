// Kitchen and Cellar, lived in: a cook who cannot stop, and everything that was ever left behind.
import { T, TAU, ROSE, BONE, INK, MOSS, DARK, MID, DULL, mul, arc, tag, cup, plate, small, TOYS, shoes, heap, write } from './lived_kit.js';

const PORC = [0.95, 0.93, 0.86], bowl = (B, x, y, z, r, c = PORC) => B.lathe('porcelain', x, y, z, [[r * 0.45, 0], [r * 0.5, 0.012], [r * 0.85, r * 0.35], [r, r * 0.55], [r * 0.93, r * 0.55]], 11, { color: c });
/** Suitcase lying or standing. */
const caseBox = (B, w, h, d, c) => { B.bevel('leather', -w / 2, 0, -d / 2, w / 2, h, d / 2, 0.02, { color: c }); for (const k of [-0.3, 0.3]) B.box('leather', k * w - 0.018, -0.002, -d / 2 - 0.006, k * w + 0.018, h + 0.006, d / 2, { color: mul(c, 0.5) }); B.tube('leather', arc(5, t => [(t - 0.5) * 0.16, h + 0.045 * Math.sin(t * Math.PI), 0, 0.011]), 4, { color: mul(c, 0.5) }); };

export default {
  /** She has washed every bowl, every night, since 1926. They have reached the ceiling once already. */
  lv_bowls: P => {
    const { B, w, h } = P; for (const [x, n, r, lean, ph] of [[-0.31, 21, 0.15, 0.08, 0], [0.0, 29, 0.155, -0.06, 2], [0.3, 15, 0.145, 0.05, 4]]) for (let i = 0; i < n; i++) { const t = i / 29, y = i * (h / 30); bowl(B, x * w / 0.9 + lean * t * t + 0.012 * Math.sin(i * 1.7 + ph), y, 0.02 + 0.03 * Math.sin(i * 0.5 + ph), r, i % 9 === 4 ? [0.8, 1.0, 1.5] : mul(PORC, 1.35 + 0.35 * ((i * 7) % 5) / 4)); }
    B.at({ x: 0.1, y: 0.004, z: -0.17, ry: 24 }, () => { B.cut('porcelain', [[-0.05, -0.04], [0.06, -0.03], [0.02, 0.06]], -0.004, 0.004, { color: PORC }); });
    B.at({ x: -0.3 * w / 0.9, y: 0.78, z: -0.165 }, () => B.card('paint', tag(P, 'bowls', T.bowls, 96, 40), 0, 0, 0, 0.24, 0.1));
  },
  /** Dev, 1974. Suet found the lunchbox, washed it, and has packed it fresh every day since. */
  lv_dev: P => {
    const { B, h } = P, H = 0.5; B.lathe('oak', 0, H - 0.03, 0, [[0, 0], [0.21, 0], [0.215, 0.03], [0, 0.03]], 12, { color: MID }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.4; B.tube('oak', [[Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2, 0.02], [Math.sin(a) * 0.13, H - 0.03, Math.cos(a) * 0.13, 0.026]], 5, { color: DARK }); }
    B.at({ y: H, x: -0.02, ry: 8 }, () => { B.bevel('lacquer', -0.13, 0, -0.045, 0.13, 0.17, 0.045, 0.012, { color: [0.85, 0.36, 0.1] }); B.box('soot', -0.131, 0.128, -0.047, 0.131, 0.133, 0.047, { color: [0.5, 0.3, 0.2] }); B.tube('iron', arc(6, t => [(t - 0.5) * 0.12, 0.17 + 0.04 * Math.sin(t * Math.PI), 0, 0.007]), 4); B.card('paint', P.paint('lv_dev', 88, 56, (g, W, Q) => { g.fillStyle = '#1d3a5c'; g.fillRect(0, 0, W, Q); g.fillStyle = '#e8c24a'; g.beginPath(); g.moveTo(8, 42); g.lineTo(52, 20); g.lineTo(62, 26); g.lineTo(20, 48); g.fill(); g.fillStyle = '#d8d2c0'; g.beginPath(); g.arc(68, 18, 9, 0, 7); g.fill(); write(g, T.dev, W / 2, 50, 11, { align: 'center', color: '#efe6d0', width: 1.8 }); }), 0, 0.064, -0.047, 0.22, 0.115); });
    bowl(B, 0.13, H, -0.09, 0.055); B.lathe('leather', 0.13, H + 0.024, -0.09, [[0.05, 0], [0, 0.001]], 9, { color: [0.7, 0.3, 0.1] }); B.at({ x: -0.03, y: H + 0.002, z: -0.14, ry: -6 }, () => B.flatCard('paint', tag(P, 'devnote', T.devnote, 88, 36), 0, 0.003, 0, 0.17, 0.07));
  },
  /** The recipe, a hundred years of corrections. Always the same last line. */
  lv_recipes: P => {
    const { B, w, h } = P, pg = [0, 1, 2].map(k => P.paint('lv_recipe' + k, 80, 104, (g, W, H) => { g.fillStyle = ['#d6c79c', '#c8b78a', '#ddd0aa'][k]; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(150,70,20,.35)'; g.beginPath(); g.arc(20 + k * 20, 70 - k * 12, 12, 0, 7); g.fill(); write(g, T.recipe[0], W / 2, 15, 11, { align: 'center', width: 1.8 }); for (let i = 0; i < 4; i++) { const s = T.recipe[1 + (i + k * 2) % 8]; write(g, s, 8, 34 + i * 14, 9, {}); if (i < 3) { g.strokeStyle = '#7c1a18'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(5, 31 + i * 14); g.lineTo(W - 12, 29 + i * 14); g.stroke(); } } write(g, T.recipe[9], W / 2, H - 9, 8.5, { align: 'center', color: '#7c1a18', width: 1.5 }); }));
    for (let i = 0; i < 9; i++) { const c = i % 3, r = Math.floor(i / 3); B.at({ x: (c - 1) * w / 3 + P.rnd(-0.03, 0.03), y: 0.17 + r * (h - 0.34) / 2 + P.rnd(-0.03, 0.03), z: P.d / 2 - 0.006 - i * 0.002, rz: P.rnd(-9, 9) }, () => B.card('paint', pg[(i * 2 + r) % 3], 0, 0, 0, w / 3.1, w / 3.1 * 1.3, { color: mul([1, 1, 1], P.rnd(0.75, 1)) })); }
  },
  /** One potato, one peel, never broken. She is still going. */
  lv_potato: P => {
    const { B } = P; B.at({ s: 1.5 }, () => { B.pillow('leather', 0, 0.045, 0, 0.12, 0.085, 0.09, { e: 1, nu: 9, nv: 6, color: p => p[0] > 0 ? [1.2, 1.0, 0.6] : [0.5, 0.34, 0.2] }); const f = t => { const a = t * 17, r = 0.05 + 0.03 * Math.sin(t * 5); return t < 0.35 ? [-0.02 + 0.09 * t, 0.06, -0.05 - t * 0.35] : [0.02 + Math.sin(a) * r, Math.max(-0.58, 0.05 - (t - 0.35) * 1.0), -0.19 + Math.cos(a) * r]; };
    B.surf('leather', (u, v) => { const p = f(v), k = (u - 0.5) * 0.03; return [p[0] + k * Math.cos(v * 17), p[1] + (v > 0.35 ? k * 0.8 : 0), p[2] + (v < 0.35 ? 0 : k * 0.3)]; }, 1, 60, { color: [0.75, 0.5, 0.28] }); B.surf('leather', (u, v) => { const p = f(v), k = (0.5 - u) * 0.03; return [p[0] + k * Math.cos(v * 17), p[1] + (v > 0.35 ? k * 0.8 : 0), p[2] + (v < 0.35 ? 0 : k * 0.3)]; }, 1, 60, { color: [1.1, 0.9, 0.55] });
    B.at({ x: 0.13, y: 0.008, z: -0.02, ry: 60 }, () => { B.box('wood', -0.008, 0, 0, 0.008, 0.014, 0.08, { color: DARK }); B.box('iron', -0.006, 0.003, -0.09, 0.006, 0.007, 0, { color: [1.6, 1.6, 1.8] }); }); }); // paring knife, laid down
  },
  /** Lost property: everything every visitor ever put down. It is sorted. It is dusted. Nobody has come. */
  lv_lost: P => {
    const { B, w } = P, C = [[0.34, 0.16, 0.12], [0.16, 0.2, 0.3], [0.42, 0.3, 0.16], [0.2, 0.26, 0.16], [0.5, 0.42, 0.3], [0.3, 0.1, 0.16]], put = (x, y, z, ry, rz, a, i) => B.at({ x, y, z, ry, rz }, () => caseBox(B, ...a, C[i % 6]));
    put(-0.6, 0, 0.05, 4, 0, [0.72, 0.42, 0.5], 0); put(0.12, 0, 0.08, -3, 0, [0.62, 0.36, 0.48], 1); put(0.7, 0, 0.04, 6, 0, [0.5, 0.5, 0.42], 2); put(-0.5, 0.43, 0.08, -8, 0, [0.6, 0.3, 0.42], 3); put(0.18, 0.37, 0.1, 10, 1, [0.55, 0.26, 0.4], 4); put(-0.1, 0.72, 0.12, -4, -2, [0.62, 0.24, 0.38], 5); put(0.68, 0.51, 0.1, -12, 0, [0.42, 0.32, 0.34], 0); put(0.05, 0.97, 0.12, 14, 2, [0.4, 0.2, 0.3], 2);
    for (const [x, c, l] of [[-0.93, INK, 14], [-0.84, ROSE, -8]]) B.at({ x, y: 0, z: -0.1, rz: l }, () => { B.lathe('leather', 0, 0.06, 0, [[0.006, 0], [0.034, 0.25], [0.02, 0.6], [0.012, 0.68]], 8, { color: c }); B.tube('wood', [[0, 0.7, 0, 0.012], [0, 0.88, 0, 0.012], [0.05, 0.94, 0, 0.012], [0.09, 0.89, 0, 0.011]], 5, { color: MID }); });
    B.at({ x: -0.45, y: 0.735, z: 0.02, ry: 172 }, () => TOYS.bear(B)); B.at({ x: 0.68, y: 0.84, z: 0.06, ry: 196 }, () => TOYS.elephant?.(B)); shoes(B, 0.05, -0.27, 1.05, [0.5, 0.42, 0.34], 20); B.at({ x: -0.32, y: 0.02, z: -0.3, ry: 60 }, () => { for (const z of [-0.09, 0.09]) for (const x of [-0.035, 0.035]) B.at({ x, z, y: 0.018, rz: 90 }, () => B.lathe('iron', 0, -0.01, 0, [[0.024, 0], [0.024, 0.02]], 7)); B.box('iron', -0.04, 0.035, -0.12, 0.04, 0.05, 0.12, { color: [1.2, 1.2, 1.3] }); B.pillow('leather', 0, 0.09, 0.02, 0.09, 0.1, 0.24, { e: 0.6, nu: 8, nv: 4, color: [0.75, 0.7, 0.62] }); }); // roller skate
    B.at({ x: 0.1, y: 1.6, z: P.d / 2 - 0.3 }, () => B.card('paint', tag(P, 'lost', T.lost, 140, 44, { bg: '#2a2320', color: '#d8cba6' }), 0, 0, 0, 0.8, 0.252)); // sign on the brick pier
    for (const [x, y, z, i] of [[-0.6, 0.24, -0.206, 0], [0.2, 0.2, -0.166, 1], [0.7, 0.3, -0.176, 2], [-0.1, 0.84, -0.08, 0]]) B.at({ x, y, z, rz: i * 7 - 6 }, () => B.card('paint', tag(P, 'claim' + i, T.claims[i], 72, 32), 0, 0, 0, 0.17, 0.076));
  },
  /** Tom, 1938. Every child had to carry one. He put it down to help somebody else. */
  lv_tom: P => P.B.at({ s: 1.35 }, () => {
    const { B } = P; B.bevel('parchment', -0.1, 0, -0.09, 0.1, 0.2, 0.09, 0.006, { color: [0.72, 0.52, 0.32] }); B.at({ y: 0.2, z: 0.09, rx: 38 }, () => B.bevel('parchment', -0.1, 0, -0.18, 0.1, 0.006, 0, 0.002, { color: [0.8, 0.6, 0.38] })); B.tube('linen', [[-0.1, 0.17, 0, 0.006], [-0.17, 0.05, -0.06, 0.006], [-0.1, 0.006, -0.17, 0.006], [0.1, 0.006, -0.18, 0.006], [0.17, 0.05, -0.04, 0.006], [0.1, 0.17, 0, 0.006]], 4, { color: BONE });
    B.pillow('soot', 0, 0.22, -0.01, 0.15, 0.13, 0.13, { e: 0.9, nu: 10, nv: 6, color: [0.55, 0.52, 0.55] }); for (const s of [-1, 1]) B.at({ x: s * 0.036, y: 0.235, z: -0.07, rx: -90 }, () => B.lathe('glass', 0, 0, 0, [[0.026, 0], [0.024, 0.008], [0, 0.009]], 9, { color: [0.6, 0.7, 0.75] })); B.at({ y: 0.2, z: -0.07, rx: -70 }, () => B.lathe('iron', 0, 0, 0, [[0.034, 0], [0.034, 0.05], [0, 0.05]], 9, { color: [0.5, 0.55, 0.45] })); // it looks at you out of the box
    B.card('paint', tag(P, 'tom', T.tom, 80, 34), 0, 0.09, -0.092, 0.165, 0.07);
  }),
  /** The mangle, with a nightgown half way through. The handle has moved every time you come back. */
  lv_mangle: P => {
    const { B, w, h, d } = P, X = w / 2; for (const s of [-1, 1]) { B.cut('iron', [[s * X - 0.03, 0], [s * X + 0.03, 0], [s * X + 0.03, h - 0.1], [s * X, h], [s * X - 0.03, h - 0.1]], -0.09, 0.09, { color: [0.7, 0.62, 0.62] }); B.bevel('iron', s * X - 0.04, 0, -d / 2, s * X + 0.04, 0.06, d / 2, 0.01); B.tube('iron', [[s * X, 0.4, -d / 2 + 0.04, 0.02], [s * X, 0.75, 0, 0.02]], 5); } B.tube('iron', [[-X, h - 0.05, 0, 0.03], [X, h - 0.05, 0, 0.03]], 6); B.lathe('brass', 0, h - 0.04, 0, [[0.09, 0], [0.09, 0.02], [0.015, 0.03], [0.015, 0.1]], 8, { color: DULL }); B.bevel('wood', -X, 0.62, -d / 2, X, 0.66, d / 2 - 0.02, 0.01, { color: MID });
    for (const y of [0.78, 0.95]) B.at({ y, rz: 90 }, () => B.lathe('wood', 0, -X + 0.03, 0, [[0, 0], [0.08, 0.001], [0.082, w / 2], [0.08, w - 0.06], [0, w - 0.06]], 12, { color: [0.95, 0.78, 0.58] }));
    B.surf('linen', (u, v) => [(u - 0.5) * (0.42 + 0.24 * v), 0.865 - 0.23 * Math.min(1, v * 1.4) ** 1.6 - (v > 0.6 ? (v - 0.6) * 1.1 : 0), -0.02 - 0.32 * Math.min(1, v * 1.5) + 0.02 * Math.sin(u * 22) * v], 14, 10, { color: p => mul([0.95, 0.92, 0.85], 0.75 + 0.25 * Math.sin(p[0] * 60) ** 2) }); for (const s of [-1, 1]) B.tube('linen', [[s * 0.2, 0.82, -0.08, 0.035], [s * 0.34, 0.68, -0.26, 0.035], [s * 0.36, 0.42, -0.33, 0.04]], 6, { color: [0.9, 0.87, 0.8] }); // its arms hang over the front
    P.part('wheel', [X + 0.05, 0.95, 0], b => b.at({ ry: 90 }, () => { b.tube('iron', arc(18, t => [Math.sin(t * TAU) * 0.24, Math.cos(t * TAU) * 0.24, 0, 0.016]), 5, { color: [0.8, 0.3, 0.26] }); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; b.tube('iron', [[0, 0, 0, 0.012], [Math.sin(a) * 0.24, Math.cos(a) * 0.24, 0, 0.012]], 4, { color: [0.8, 0.3, 0.26] }); } b.tube('wood', [[0, 0.24, 0, 0.016], [0, 0.24, 0.1, 0.02]], 6, { color: MID }); }));
    B.lathe('iron', 0.0, 0, -0.1, [[0.2, 0], [0.25, 0.2], [0.24, 0.2], [0.2, 0.05]], 12, { color: [1.1, 1.1, 1.2] }); B.lathe('glass', 0, 0.13, -0.1, [[0.22, 0], [0, 0.001]], 12, { color: [0.3, 0.35, 0.42] }); const n = P.parts.wheel; P.shift(v => { n.rotation.x = v * 1.9; });
  },
  /** A plain ledge on two brackets, worn smooth in the middle by something that sits there. */
  lv_ledge(P) {
    const { B, w, h, d } = P, c = p => mul(DARK, 0.9 + 0.7 * Math.exp(-(p[0] ** 2) / 0.02)); B.bevel('wood', -w / 2, h - 0.035, -d / 2, w / 2, h, d / 2, 0.01, { color: c });
    for (const s of [-1, 1]) B.at({ x: s * (w / 2 - 0.08), y: h - 0.035, ry: -90 }, () => B.cut('wood', [[d / 2, 0], [d / 2, -0.17], [d / 2 - 0.035, -0.16], [0, -0.07], [-d / 2 + 0.05, 0]], -0.013, 0.013, { color: DARK }));
  },
};
