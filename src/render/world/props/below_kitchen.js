// Mr. Suet's kitchen: the big pieces. He believes no child goes hungry; everything a child would use is spotless, the rest is soot and dents.
import { T, TAU, OAK, DARK, PINE, BLACK, COPPER, CREAM, RUST, FILLS, landed, struck, hiddenIn, ease, label, write, specks, pot, hungPan, hook, jar, bowl, spoon, tinyTable, plaque } from './below_kit.js';

const crack = P => P.paint('b_crack', 128, 128, (g, W) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(6,4,4,.9)'); r.addColorStop(0.4, 'rgba(10,6,5,.55)'); r.addColorStop(1, 'rgba(10,6,5,0)'); g.fillStyle = r; g.fillRect(0, 0, W, W); g.strokeStyle = 'rgba(4,3,3,.95)'; g.lineCap = 'round'; for (let i = 0; i < 11; i++) { let a = i / 11 * TAU + 0.2, x = 64 + Math.cos(a) * 10, y = 64 + Math.sin(a) * 10; g.lineWidth = 3.6; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x, y); a += Math.sin(i * 7.3 + k * 2.1) * 0.6; x += Math.cos(a) * 13; y += Math.sin(a) * 13; g.lineTo(x, y); g.stroke(); g.lineWidth *= 0.66; } } });
const frost = P => P.paint('b_frost', 224, 224, (g, W, H) => {
  let s = 77; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { const x = R() * W, y = H - R() * R() * H * 0.9, r = 8 + R() * 26, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(196,216,245,${0.3 * y / H})`); q.addColorStop(1, 'rgba(214,232,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.strokeStyle = 'rgba(226,238,255,.42)'; g.lineCap = 'round'; const fern = (x, y, a, l, d) => { if (l < 4 || d > 4) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.lineWidth = Math.max(0.7, 2.4 - d * 0.55); g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); fern(X, Y, a + (R() - 0.5) * 0.5, l * 0.78, d + 0.5); fern(X, Y, a + 0.95, l * 0.5, d + 1); fern(X, Y, a - 0.95, l * 0.5, d + 1); };
  for (let i = 0; i < 13; i++) fern(R() * W, H - 2, -Math.PI / 2 + (R() - 0.5) * 1.3, 24 + R() * 26, 0);
  g.globalCompositeOperation = 'destination-out'; for (const [x0, x1] of [[0, 34], [W, W - 34]]) { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(Math.min(x0, x1), 0, 34, H); }
});
export const puff = (S, p, o) => S.emit(p[0] + (Math.random() - 0.5) * 0.12, p[1], p[2] + (Math.random() - 0.5) * 0.12, o);

/** The great range: iron, brass and appetite. Mouth of fire in the middle, stockpot always on. Charge one tears the oven door off. */
function ki_stove(P) {
  const { B } = P, F = -0.4, iron = BLACK, dk = [0.3, 0.3, 0.33];
  B.bevel('iron', -1.18, 0.12, F + 0.04, 1.18, 0.9, -0.08, 0.02, { color: iron }); B.box('iron', -0.83, 0.07, -0.08, 0.83, 0.9, 0.38, { color: dk, skip: 'yZ' }); B.bevel('iron', -1.25, 0.9, F - 0.03, 1.25, 0.96, -0.08, 0.018, { color: [0.62, 0.62, 0.66] }); B.box('iron', -0.83, 0.9, -0.1, 0.83, 0.96, 0.4, { color: [0.6, 0.6, 0.64], skip: 'yZ' });
  B.box('soot', -1.14, 0.07, F + 0.1, 1.14, 0.13, -0.1, { color: [0.3, 0.3, 0.3] }); for (const s of [-1, 1]) { // it squats: haunches, shins, four long toes each
    B.pillow('iron', s * 1.17, 0.47, F + 0.03, 0.2, 0.62, 0.3, { e: 0.9, nu: 12, nv: 9, color: [0.5, 0.49, 0.54], f: p => [p[0] + s * 0.05 * Math.sin((p[1] - 0.2) * 4), p[1], p[2] - 0.05 * Math.max(0, p[1] - 0.4)] });
    B.tube('iron', [[s * 1.16, 0.3, F - 0.02, 0.085], [s * 1.2, 0.17, F + 0.02, 0.06], [s * 1.17, 0.07, F - 0.02, 0.07], [s * 1.17, 0.03, F - 0.05, 0.03]], 8, { color: iron });
    for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.42, sx = Math.sin(a), cz = -Math.cos(a); B.tube('iron', [[s * 1.17, 0.08, F - 0.02, 0.034], [s * 1.17 + sx * 0.09, 0.075, F - 0.02 + cz * 0.09, 0.03], [s * 1.17 + sx * 0.15, 0.03, F - 0.02 + cz * 0.15, 0.02], [s * 1.17 + sx * 0.19, 0.0, F - 0.02 + cz * 0.2, 0.002]], 6, { color: [0.6, 0.58, 0.6] }); } }
  // the fire mouth, barred like teeth
  B.cut('iron', [[-0.34, 0.2], [0.34, 0.2], [0.34, 0.62], [0.2, 0.8], [-0.2, 0.8], [-0.34, 0.62]], F - 0.005, F + 0.05, { color: [0.75, 0.72, 0.72], holes: [[[-0.25, 0.4], [0.25, 0.4], [0.25, 0.6], [0.14, 0.73], [-0.14, 0.73], [-0.25, 0.6]]] });
  B.quad('glowB', [0.25, 0.38, F + 0.035], [-0.5, 0, 0], [0, 0.35, 0], { color: p => [1.5 - (p[1] - 0.4) * 3.0, 0.32 - (p[1] - 0.4) * 0.8, 0.03] }); for (let i = -2; i <= 2; i++) { const x = i * 0.098, t = 0.745 - Math.abs(i) * 0.045, l = 0.17 + 0.05 * ((i + 4) % 2); B.cut('iron', [[x - 0.045, t], [x + 0.045, t], [x + 0.022, t - l * 0.55], [x + 0.008 - i * 0.008, t - l], [x - 0.024, t - l * 0.5]], F - 0.02, F + 0.008, { color: [0.82, 0.72, 0.62] }); if (i > -2) B.cut('iron', [[x - 0.085, 0.385], [x - 0.012, 0.385], [x - 0.036, 0.47 + 0.03 * (i & 1)], [x - 0.05, 0.5 + 0.03 * (i & 1)]], F - 0.02, F + 0.008, { color: [0.82, 0.72, 0.62] }); }
  B.bevel('iron', -0.2, 0.23, F - 0.025, 0.2, 0.35, F, 0.01, { color: iron }); B.lathe('brass', 0, 0.28, F - 0.05, [[0, 0], [0.025, 0.012], [0, 0.03]], 7); P.flame(0, 0.52, F + 0.0, 0.16); P.flame(-0.14, 0.48, F + 0.0, 0.1); P.flame(0.13, 0.48, F + 0.0, 0.11); P.halo(0, 0.56, F - 0.12, 1.0, 'base', 0.14);
  plaque(B, label(P, 'range', T.range, 160, 26, { bg: '#b8ab8a', color: '#2c1a08', edge: 0, size: 13 }), 0, 0.853, F - 0.022, 0.52, 0.062);
  const door = b => { b.bevel('iron', -0.76, 0, -0.045, 0, 0.5, 0, 0.018, { color: [0.6, 0.6, 0.64] }); b.bevel('iron', -0.66, 0.09, -0.06, -0.1, 0.41, -0.04, 0.012, { color: iron }); for (const y of [0.1, 0.4]) b.box('brass', -0.16, y - 0.02, -0.066, 0.02, y + 0.02, -0.05); b.lathe('brass', -0.7, 0.23, -0.075, [[0, 0], [0.03, 0.015], [0.02, 0.045], [0, 0.05]], 8); };
  B.at({ x: 1.12, y: 0.27, z: F + 0.035 }, () => door(B)); // left as you face it: whole for ever
  B.quad('soot', [-0.4, 0.29, F + 0.03], [-0.7, 0, 0], [0, 0.46, 0], { color: [0.12, 0.1, 0.1] });
  const good = P.part('door', [-0.38, 0.27, F + 0.03], b => door(b));
  const bad = P.part('dent', [0, 0, 0], b => {
    b.at({ x: -0.41, y: 0.1, z: F - 0.02, ry: -52, rz: 11, rx: -8 }, () => { b.surf('iron', (u, v) => { const x = -0.76 * (1 - u), y = v * 0.5, d = Math.hypot(u - 0.45, v - 0.55); return [x, y, 0.17 * Math.exp(-d * d * 9)]; }, 8, 6, { color: p => { const k = 0.7 - p[2] * 2.6; return [k, k, k * 1.05]; } }); });
    b.card('decal', crack(P), -0.95, 1.3, 0.4 - 0.53, 0.95, 0.95, { color: [0.6, 0.6, 0.6] }); for (const [x, z, r] of [[-1.3, -0.62, 20], [-0.95, -0.8, 70], [-0.6, -0.62, 130]]) b.at({ x, z, ry: r }, () => b.bevel('brick', -0.11, 0, -0.055, 0.11, 0.07, 0.055, 0.01));
  }, { hidden: true });
  P.when(S => struck(S, 'stove'), v => { good.visible = !v; bad.visible = v; });
  // brass rail, cloths, hob
  B.tube('brass', [[-1.2, 0.86, F - 0.1, 0.014], [1.2, 0.86, F - 0.1, 0.014]], 6); for (const x of [-1.15, 1.15, -0.42, 0.42]) B.tube('brass', [[x, 0.86, F - 0.1, 0.012], [x, 0.88, F, 0.012]], 4);
  B.surf('linen', (u, v) => [0.92 - u * 0.24, 0.875 - Math.abs(v - 0.42) * 0.62, F - 0.1 + (v < 0.42 ? 0.018 : -0.018) + Math.sin(u * 9) * 0.004], 4, 6, { color: p => (Math.sin(p[1] * 70) > 0.4 ? [0.8, 0.3, 0.26] : [0.95, 0.92, 0.85]) });
  for (const x of [-0.62, 0, 0.62]) B.lathe('iron', x, 0.96, -0.13, [[0.21, 0], [0.2, 0.012], [0, 0.014]], 14, { color: [0.45, 0.42, 0.42] });
  // the stockpot. It has never been empty
  B.lathe('copper', 0.62, 0.97, -0.13, [[0.12, 0], [0.24, 0.05], [0.315, 0.14], [0.31, 0.22], [0.25, 0.31], [0.19, 0.37], [0.2, 0.41], [0.245, 0.44]], 18, { color: COPPER }); B.lathe('iron', 0.62, 0.97, -0.13, [[0.196, 0.36], [0.205, 0.375], [0.196, 0.39]], 16, { color: [0.5, 0.45, 0.45] }); for (const e of [-1, 1]) B.tube('brass', [[0.62 + e * 0.27, 1.22, -0.22, 0.014], [0.62 + e * 0.38, 1.33, -0.2, 0.016], [0.62 + e * 0.38, 1.33, -0.06, 0.016], [0.62 + e * 0.27, 1.22, -0.04, 0.014]], 5);
  const lid = P.part('lid', [0.62, 1.41, -0.13], b => { b.lathe('copper', 0, 0, 0, [[0.262, -0.02], [0.23, 0.02], [0.11, 0.1], [0.05, 0.13], [0, 0.14]], 16, { color: COPPER }); b.lathe('iron', 0.01, 0.13, 0, [[0.012, 0], [0.03, 0.035], [0.012, 0.06], [0, 0.1]], 8, { color: BLACK }); });
  // a kettle, and an egg that is pleased to see you
  B.lathe('iron', -0.02, 0.975, -0.1, [[0.1, 0], [0.14, 0.03], [0.13, 0.13], [0.05, 0.19], [0, 0.2]], 11, { color: [0.5, 0.48, 0.52] }); B.tube('iron', [[-0.13, 1.05, -0.12, 0.022], [-0.21, 1.13, -0.16, 0.014]], 6, { color: BLACK }); B.tube('brass', [[-0.12, 1.12, -0.1, 0.009], [-0.08, 1.26, -0.1, 0.012], [0.06, 1.26, -0.1, 0.012], [0.1, 1.12, -0.1, 0.009]], 5);
  B.lathe('iron', -0.62, 0.975, -0.13, [[0, 0], [0.17, 0.005], [0.2, 0.045], [0.185, 0.045], [0.16, 0.016], [0, 0.014]], 14, { color: [0.4, 0.4, 0.42] }); B.tube('iron', [[-0.72, 1.0, -0.3, 0.014], [-0.84, 1.03, -0.55, 0.016]], 5, { color: BLACK });
  const egg = P.paint('b_egg', 96, 96, (g, W) => { g.fillStyle = '#f2ecdc'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 36 + 7 * Math.sin(a * 3) + 3 * Math.sin(a * 5); g.lineTo(48 + Math.cos(a) * r, 40 + Math.sin(a) * r * 0.8); } g.fill(); for (const x of [32, 62]) { g.fillStyle = '#e8961c'; g.beginPath(); g.arc(x, 36, 10, 0, 7); g.fill(); g.fillStyle = '#ffd66a'; g.beginPath(); g.arc(x - 3, 33, 3, 0, 7); g.fill(); } g.strokeStyle = '#8c2f22'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(48, 56, 22, 0.35, 2.8); g.stroke(); g.strokeStyle = '#dba48a'; g.lineWidth = 3; g.beginPath(); g.arc(48, 56, 23, 0.4, 2.7); g.stroke(); });
  B.flatCard('decal', egg, -0.62, 0.994, -0.13, 0.29, 0.29);
  // pans on the hood rail
  B.tube('brass', [[-1.25, 2.12, -0.5, 0.014], [1.25, 2.12, -0.5, 0.014]], 6); for (const x of [-1.2, 1.2]) B.tube('brass', [[x, 2.12, -0.5, 0.012], [x, 2.24, -0.44, 0.012]], 4);
  [[-1.02, 0.15, 0.2], [-0.62, 0.12, 0.17], [-0.25, 0.1, 0.16], [0.86, 0.13, 0.18], [1.12, 0.09, 0.14]].forEach(([x, r, l], i) => hungPan(B, x, 2.1, -0.5, r, l, { color: i & 1 ? [0.66, 0.86, 0.9] : COPPER, seg: 10 }));
  for (const x of [0.12, 0.34, 0.54]) { B.tube('brass', [[x, 2.11, -0.5, 0.007], [x, 1.84, -0.5, 0.008]], 4); B.pillow('brass', x, 1.8, -0.5, 0.075, 0.075, 0.04, { e: 1, nu: 7, nv: 4 }); }
  let n = 0; P.update(S => { const eaten = suetDone(S), k = eaten ? 0 : Math.max(0, Math.sin(S.t * 1.7) + Math.sin(S.t * 4.3) - 0.7); lid.rotation.z = Math.sin(S.t * 31) * 0.018 * k; lid.position.y = 1.41 + 0.012 * k; if (!eaten && S.t > n) { n = S.t + 0.42; puff(S, B2w(P, 0.62 + (Math.random() - 0.5) * 0.3, 1.46, -0.13), { vy: 0.42, life: 2.2, size: 0.16, grow: 0.22, alpha: 0.13, color: [0.75, 0.72, 0.68] }); } });
}
const suetDone = S => !!S.flags.suet_rest;
/** Local point to world, usable after building (props never move). */
export function B2w(P, x, y, z) { const a = P.ry * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [P.pos[0] + x * c + z * s, P.pos[1] + y, P.pos[2] - x * s + z * c]; }

/** Butcher-block island. Work of one night, laid out a hundred years ago. */
function island(P) {
  const { B, w, h, d } = P, X = w / 2, Z = d / 2;
  for (let i = 0; i < 8; i++) { const x0 = -X + i * w / 8, k = 0.92 + P.rnd() * 0.3; B.box('wood', x0, h - 0.09, -Z, x0 + w / 8 + 0.001, h, Z, { color: [1.5 * k, 1.12 * k, 0.82 * k], skip: (i ? 'x' : '') + (i < 7 ? 'X' : '') }); }
  B.box('brass', -X - 0.006, h - 0.075, -Z - 0.006, X + 0.006, h - 0.05, Z + 0.006, { skip: 'yY' }); B.bevel('wood', -X + 0.08, h - 0.3, -Z + 0.08, X - 0.08, h - 0.09, Z - 0.08, 0.01, { color: DARK });
  for (const s of [-1, 1]) for (const x of [-0.7, 0, 0.7]) { B.at({ z: s * (Z - 0.075), ry: s > 0 ? 180 : 0, x }, () => { B.bevel('wood', -0.29, h - 0.27, -0.02, 0.29, h - 0.12, 0.01, 0.01, { color: OAK, skip: 'Z' }); B.tube('brass', [[-0.05, h - 0.19, -0.02, 0.007], [-0.035, h - 0.205, -0.045, 0.007], [0.035, h - 0.205, -0.045, 0.007], [0.05, h - 0.19, -0.02, 0.007]], 4); }); }
  for (const x of [-X + 0.14, X - 0.14]) for (const z of [-Z + 0.14, Z - 0.14]) B.post('wood', x, 0, h - 0.09, z, 0.065, 'bulb', { color: OAK }); B.box('wood', -X + 0.12, 0.17, -Z + 0.12, X - 0.12, 0.21, Z - 0.12, { color: DARK });
  // under: crocks, a sleeping bread bin, a very large ladle
  for (const [x, r, q, c] of [[-0.75, 0.16, 0.34, [0.9, 0.72, 0.5]], [-0.35, 0.13, 0.28, CREAM], [0.75, 0.17, 0.3, [0.7, 0.42, 0.3]]]) B.lathe('lacquer', x, 0.21, 0.05, [[r * 0.8, 0], [r, q * 0.3], [r, q * 0.75], [r * 0.7, q * 0.9], [r * 0.78, q], [0, q * 0.93]], 10, { color: c }); B.pillow('wicker', 0.2, 0.33, 0, 0.48, 0.26, 0.4, { e: 0.55, nu: 10, nv: 5 });
  // on top: a board, a cleaver buried in it, one carrot cut into perfect coins
  const y = h + 0.002; B.bevel('wood', 0.05, y, 0.05, 0.6, y + 0.04, 0.42, 0.012, { color: PINE });
  B.at({ x: 0.42, y: y + 0.03, z: 0.27, ry: 24, rz: 13 }, () => { B.cut('iron', [[-0.2, 0.0], [0.13, 0], [0.13, 0.13], [-0.02, 0.17], [-0.24, 0.23]], -0.004, 0.004, { color: [1.9, 1.95, 2.1] }); B.tube('wood', [[0.12, 0.08, 0, 0.014], [0.24, 0.1, 0, 0.021], [0.36, 0.09, 0, 0.012], [0.42, 0.12, 0, 0.022]], 6, { color: DARK }); });
  B.tube('leather', [[0.13, y + 0.06, 0.16, 0.008], [0.2, y + 0.06, 0.18, 0.02], [0.3, y + 0.062, 0.21, 0.023]], 6, { color: [1.2, 0.5, 0.12] }); for (let i = 0; i < 4; i++) B.lathe('leather', 0.1 + i * 0.055, y + 0.041, 0.34 + (i & 1) * 0.018, [[0.021, 0], [0.021, 0.012], [0, 0.013]], 6, { color: [1.25, 0.55, 0.14] });
  // flour, rolling pin, a gingerbread person looking at the door
  B.flatCard('decal', P.paint('b_flour', 96, 96, (g, W) => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = i * 1.35, q = g.createRadialGradient(48 + Math.cos(a) * r, 48 + Math.sin(a) * r, 0, 48 + Math.cos(a) * r, 48 + Math.sin(a) * r, 13); q.addColorStop(0, 'rgba(240,232,214,.5)'); q.addColorStop(1, 'rgba(240,232,214,0)'); g.fillStyle = q; g.fillRect(0, 0, W, W); } g.globalCompositeOperation = 'destination-out'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(42 + i * 5, 58); g.lineTo(30 + i * 9, 38 - (i % 4 ? 10 : 0)); g.stroke(); } g.beginPath(); g.arc(50, 62, 11, 0, 7); g.fill(); }), -0.8, y, 0.14, 0.72, 0.6);
  B.at({ x: -0.93, y: y + 0.035, z: 0.3, ry: 28 }, () => { B.tube('wood', [[-0.24, 0, 0, 0.012], [-0.16, 0, 0, 0.018], [-0.159, 0, 0, 0.035], [0.159, 0, 0, 0.035], [0.16, 0, 0, 0.018], [0.24, 0, 0, 0.012]], 8, { color: PINE }); });
  const ginger = P.paint('b_ginger', 64, 80, (g, W, H) => { g.strokeStyle = g.fillStyle = '#7a4218'; g.lineCap = 'round'; g.lineWidth = 15; g.beginPath(); g.arc(32, 18, 12, 0, 7); g.fill(); g.beginPath(); g.moveTo(32, 30); g.lineTo(32, 48); g.moveTo(12, 38); g.lineTo(52, 38); g.moveTo(30, 50); g.lineTo(19, 68); g.moveTo(34, 50); g.lineTo(46, 68); g.stroke(); g.strokeStyle = '#f0e6d2'; g.lineWidth = 2.4; g.beginPath(); g.arc(28, 16, 1.4, 0, 7); g.moveTo(38, 16); g.arc(37, 16, 1.4, 0, 7); g.moveTo(27, 23); g.lineTo(37, 23); g.moveTo(30, 21); g.lineTo(30, 25); g.moveTo(34, 21); g.lineTo(34, 25); g.stroke(); });
  for (const [x, z, r] of [[-0.98, 0.0, 10], [-0.8, 0.02, -14], [-0.62, 0.04, 6]]) B.at({ x, y: y + 0.004, z, ry: 180 + r }, () => B.flatCard('decal', ginger, 0, 0, 0, 0.13, 0.16)); // lined up, faces to the dining room
  bowl(B, -0.38, y, 0.3, 0.13, [0.72, 0.86, 1.0], 10); for (const [x, z, r] of [[0.88, 0.16, 0.055], [0.98, 0.3, 0.05], [0.8, 0.34, 0.045]]) { B.pillow('lacquer', x, y + r * 0.85, z, r * 2, r * 1.8, r * 2, { e: 1, nu: 8, nv: 5, color: [0.95, 0.56, 0.26] }); B.lathe('linen', x, y + r * 1.6, z, [[0.012, 0], [0.004, 0.05]], 4, { color: [0.7, 0.55, 0.3] }); }
  P.candle(1.06, y, -0.36, { h: 0.12, lamp: 0.35, reach: 3 });
}

/** The cloud of copper over the island. It answers every bang, and one pan never quite stops. The empty hook has a tag: the big pot is IN USE. */
function hangpots(P) {
  const { B } = P, y = 0.86, rx = 1.32, rz = 0.4, ring = (a, k = 1) => [Math.sin(a) * rx * k, Math.cos(a) * rz * k];
  for (const dy of [0, 0.05]) B.tube('iron', Array.from({ length: 21 }, (_, i) => { const [x, z] = ring(i / 20 * TAU); return [x, y + dy, z, 0.013]; }), 4, { color: [0.7, 0.66, 0.66] });
  for (const x of [-0.8, 0, 0.8]) { const z = rz * Math.sqrt(1 - (x / rx) ** 2); B.tube('iron', [[x, y, -z, 0.011], [x, y, z, 0.011]], 4, { color: [0.7, 0.66, 0.66] }); }
  for (const x of [-0.95, 0.95]) { for (const e of [-1, 1]) B.tube('brass', [[x + e * 0.2, y + 0.03, e * 0.27, 0.007], [x, 1.45, 0, 0.007]], 3); B.tube('brass', [[x, 1.45, 0, 0.012], [x, 2.0, 0, 0.012]], 4); B.lathe('brass', x, 1.96, 0, [[0.03, -0.05], [0.09, 0]], 8); }
  const N = [], tone = [COPPER, [1.0, 1.42, 1.4], [0.58, 0.74, 0.76], [0.95, 1.4, 1.05]];
  const spots = [[0.2, 1, 'pan', 0.17], [0.75, 1, 'pot', 0.14], [1.3, 1, 'pan', 0.12], [1.85, 1, 'pan', 0.15], [2.45, 1, 'pot', 0.17], [3.0, 1, 'pan', 0.19], [3.5, 1, 'ladle', 0.1], [3.95, 1, 'pan', 0.14], [4.5, 1, 'sieve', 0.15], [5.05, 1, 'pan', 0.11], [5.6, 1, 'pot', 0.15], [6.05, 1, 'ladle', 0.1], [1.57, 0.55, 'pan', 0.2], [4.71, 0.6, 'pot', 0.19], [4.71, 0.12, 'pan', 0.15]];
  spots.forEach(([a, k, kind, r], i) => {
    const [x, z] = ring(a, k), c = tone[i % 4], len = 0.16 + P.rnd(0, 0.16);
    N.push(P.part('p' + i, [x, y - 0.01, z], b => { hook(b, 0, 0.03, 0.02, 0.8);
      b.at({ y: -0.07, ry: P.rnd(-40, 40) + (z > 0 ? 180 : 0) }, () => {
        if (kind === 'pan') hungPan(b, 0, 0, 0, r, len, { color: c, seg: 9 });
        else if (kind === 'ladle') { b.tube('brass', [[0, 0, 0, 0.007], [0, -0.3, 0, 0.009]], 4, { color: c }); b.lathe('brass', 0, -0.36, -0.03, [[0, 0], [0.045, 0.012], [0.055, 0.05], [0.046, 0.05], [0, 0.02]], 8, { color: c }); }
        else { b.tube('iron', [[-r, -0.2, 0, 0.007], [-r * 0.6, -0.05, 0, 0.007], [0, 0, 0, 0.008], [r * 0.6, -0.05, 0, 0.007], [r, -0.2, 0, 0.007]], 4); pot(b, 0, -0.2 - r * 1.1, 0, r, r * 1.15, { color: c, seg: 9, mat: kind === 'sieve' ? 'iron' : 'copper' }); }
      }); }, { ry: 0 }));
  });
  const [tx, tz] = ring(0); hook(B, tx, y, -tz, 1.2); B.at({ x: 0, y: y - 0.21, z: -tz - 0.03, rz: 4 }, () => { B.tube('linen', [[0, 0.1, 0.01, 0.002], [0, 0.04, 0, 0.002]], 3); B.card('paint', label(P, 'inuse', T.inuse, 72, 40), 0, 0, 0, 0.19, 0.105); B.card('paint', label(P, 'inuse', T.inuse, 72, 40), 0, 0, 0.002, 0.19, 0.105, { flip: true }); });
  let e = 0; P.when(landed, (n, i) => { if (!i) e = 1; }); P.when(S => S.puz.bells?.n || 0, (n, i) => { if (!i) e = Math.max(e, 0.35); });
  P.update(S => { const f = S.state.foes?.suet; if (f && f.x !== undefined && Math.hypot(f.x - P.pos[0], f.z - P.pos[2]) < 2.2) e = Math.max(e, 0.18); e *= Math.exp(-S.dt * 0.55); N.forEach((n, i) => { const w = 3.1 + (i * 0.37) % 1.4, odd = i === 9 && !S.near(3.2) ? 0.16 : 0.012, a = odd + e * 0.42; n.rotation.x = Math.sin(S.t * w + i * 1.7) * a; n.rotation.z = Math.cos(S.t * w * 0.9 + i) * a * 0.7; }); });
}

/** Welsh dresser. Every plate has been washed every night. The second charge brings it down. */
function dresser(P) {
  const { B, w, h, d } = P, X = w / 2, F = -d / 2, K = d / 2, c = [0.82, 0.9, 0.86]; // old green-white paint, brown where hands went
  const paint = p => { const e = 0.72 + 0.28 * Math.min(1, p[1] / 0.35); return [0.5 * e, 0.62 * e, 0.56 * e]; };
  B.bevel('bone', -X, 0.06, F + 0.02, X, 0.88, K, 0.015, { color: paint, skip: 'Z' }); B.bevel('wood', -X - 0.02, 0.88, F - 0.02, X + 0.02, 0.93, K, 0.012, { color: OAK, skip: 'Z' }); B.box('wood', -X + 0.04, 0, F + 0.07, X - 0.04, 0.07, K, { color: DARK, skip: 'yYZ' });
  for (const x of [-0.66, 0, 0.66]) { B.bevel('bone', x - 0.3, 0.7, F, x + 0.3, 0.85, F + 0.03, 0.01, { color: [0.6, 0.72, 0.65] }); B.lathe('brass', x, 0.765, F - 0.02, [[0, 0], [0.022, 0.01], [0, 0.026]], 7); }
  const leaf = (b, s) => { const x = s < 0 ? -0.6 : 0; b.bevel('bone', x, 0, -0.02, x + 0.6, 0.56, 0.01, 0.01, { color: [0.6, 0.72, 0.65] }); b.bevel('bone', x + 0.07, 0.07, -0.032, x + 0.53, 0.49, -0.015, 0.01, { color: [0.46, 0.57, 0.51] }); b.lathe('brass', 0.55 * s, 0.3, -0.045, [[0, 0], [0.02, 0.01], [0, 0.026]], 7); };
  for (const x of [-0.96, -0.3]) B.at({ x, y: 0.11, z: F + 0.015 }, () => leaf(B, 1));
  B.box('soot', 0.36, 0.12, F + 0.012, 0.96, 0.66, F + 0.014, { color: [0.12, 0.1, 0.1], skip: 'xXyYZ' });
  // back boards and cornice stay up, sulking
  const zb = K - 0.03, zf = K - 0.27; for (let i = 0; i < 8; i++) B.box('wood', -X + 0.03 + i * (w - 0.06) / 8, 0.93, zb - 0.01, -X + 0.03 + (i + 1) * (w - 0.06) / 8 - 0.006, h - 0.1, zb, { color: p => { const k = 0.26 + (i % 3) * 0.03; return [k, k * 1.2, k * 1.12]; }, skip: 'xXyYZ' });
  for (const s of [-1, 1]) B.bevel('bone', s > 0 ? X - 0.05 : -X, 0.93, zf, s > 0 ? X : -X + 0.05, h - 0.1, zb, 0.01, { color: paint });
  B.bevel('bone', -X - 0.03, h - 0.1, zf - 0.04, X + 0.03, h - 0.04, K, 0.015, { color: paint }); B.cut('bone', Array.from({ length: 21 }, (_, i) => [-X + i * w / 20, h - 0.1 - 0.05 - 0.045 * Math.cos(i * Math.PI * 0.5)]).concat([[X, h - 0.09], [-X, h - 0.09]]), zf - 0.02, zf, { color: [0.6, 0.7, 0.64], sides: false });
  const plateArt = (k, tall) => P.paint('b_plate' + k, 88, 88, (g, W) => {
    g.fillStyle = '#e6e2d6'; g.beginPath(); g.arc(44, 44, 43, 0, 7); g.fill(); g.strokeStyle = '#2f4f86'; g.lineWidth = 2.6; g.beginPath(); g.arc(44, 44, 38, 0, 7); g.stroke(); g.lineWidth = 3; g.setLineDash([3, 5]); g.beginPath(); g.arc(44, 44, 33, 0, 7); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(44, 44, 27, 0, 7); g.stroke();
    g.fillStyle = '#2f4f86'; g.fillRect(20, 58, 48, 2); if (tall) { g.beginPath(); g.moveTo(44, 22); g.lineTo(50, 58); g.lineTo(38, 58); g.fill(); g.beginPath(); g.arc(44, 23, 4, 0, 7); g.fill(); g.fillRect(55, 50, 3, 8); g.beginPath(); g.arc(56.5, 48, 2.6, 0, 7); g.fill(); } // one plate is not like the others: a tall veiled lady, holding out a hand to a child
    else { g.fillRect(30, 40, 16, 18); g.beginPath(); g.moveTo(27, 41); g.lineTo(38, 30); g.lineTo(49, 41); g.fill(); g.beginPath(); g.arc(58, 42, 8, 0, 7); g.fill(); g.fillRect(57, 46, 2.4, 12); }
  });
  const A = plateArt(1), L = plateArt(2, true), plate = (b, x, y, z, r, rect, rz = 0) => b.at({ x, y: y + r, z, rx: 9, rz }, () => { b.card('decal', rect, 0, 0, 0, r * 2, r * 2); });
  const whole = P.part('whole', [0, 0, 0], b => {
    [1.27, 1.6, 1.9].forEach(y => { b.bevel('bone', -X + 0.05, y - 0.025, zf + 0.01, X - 0.05, y, zb, 0.008, { color: [0.56, 0.66, 0.6] }); });
    for (let k = 0; k < 3; k++) for (let i = 0; i < 7 - (k === 2 ? 1 : 0); i++) { const y = [0.932, 1.272, 1.602][k], r = k === 0 ? 0.135 : k === 1 ? 0.125 : 0.115; plate(b, -0.81 + i * 0.27 + (k === 2 ? 0.13 : 0), y, zb - 0.07, r, k === 1 && i === 4 ? L : A); }
    for (let i = 0; i < 6; i++) { const x = -0.7 + i * 0.28; b.lathe('porcelain', x, 1.5, zf + 0.02, [[0.022, 0], [0.036, 0.02], [0.04, 0.06], [0.034, 0.058], [0, 0.02]], 7, { color: [0.95, 0.96, 1.0] }); b.tube('brass', [[x, 1.6, zf + 0.02, 0.003], [x, 1.555, zf + 0.02, 0.003]], 3); }
  });
  const wreck = P.part('wreck', [0, 0, 0], b => {
    b.at({ x: -X + 0.05, y: 1.6, z: 0, rz: -17 }, () => { b.bevel('bone', 0, -0.025, zf + 0.01, 1.85, 0, zb, 0.008, { color: [0.56, 0.66, 0.6] }); }); b.at({ x: 0.1, y: 0.95, z: F + 0.1, rz: 38, ry: 14 }, () => b.bevel('bone', 0, 0, -0.1, 1.1, 0.025, 0.12, 0.008, { color: [0.5, 0.6, 0.55] }));
    plate(b, -0.7, 1.66, zb - 0.07, 0.115, A, 20); plate(b, -0.81, 0.932, zb - 0.07, 0.135, A); plate(b, 0.0, 0.932, zb - 0.08, 0.125, L); // the lady, naturally, is fine
    let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const x = -1 + R() * 2, z = F - 0.1 - R() * R() * 1.1, r = 0.03 + R() * 0.06, a = R() * 6; b.at({ x, y: 0.008, z, ry: a * 60, rx: R() * 12 }, () => b.cut('porcelain', [[0, 0], [r, r * 0.2], [r * 0.7, r], [r * 0.1, r * 0.8]], 0, 0.006, { color: i % 3 ? [1, 1, 1] : [0.5, 0.62, 0.95] })); }
    b.at({ x: 0.97, y: 0.11, z: F + 0.015, ry: -62, rz: -9 }, () => leaf(b, -1)); b.card('decal', crack(P), 0.3, 1.45, zb - 0.02, 1.2, 1.1);
  }, { hidden: true });
  const last = P.part('leaf', [0.97, 0.11, F + 0.015], b => leaf(b, -1)); P.when(S => struck(S, 'dresser'), v => { whole.visible = last.visible = !v; wreck.visible = v; });
  // on top of the counter: bread, a jug, and a list of who is allergic to what (nobody, any more)
  B.pillow('leather', -0.45, 0.99, F + 0.14, 0.3, 0.14, 0.17, { e: 0.8, nu: 10, nv: 5, color: p => [0.92, 0.6, 0.32] }); B.lathe('lacquer', 0.62, 0.93, F + 0.14, [[0.05, 0], [0.075, 0.06], [0.05, 0.15], [0.055, 0.2], [0.045, 0.19], [0, 0.1]], 9, { color: [0.6, 0.76, 0.95] });
}

/** Pip's supper, sent back in 1926: soup, one bite out of the bread, and a note nobody turned over. */
export function supperTray(P, b) {
  b.bevel('wood', -0.23, 0, -0.15, 0.23, 0.018, 0.15, 0.008, { color: [1.17, 0.94, 0.81] }); for (const s of [-1, 1]) b.box('wood', s * 0.23 - 0.01, 0.01, -0.15, s * 0.23 + 0.01, 0.045, 0.15, { color: [0.99, 0.77, 0.65] }); bowl(b, 0.05, 0.018, 0, 0.09, [1.2, 1.12, 0.95], 12); b.lathe('lacquer', 0.05, 0.06, 0, [[0.072, 0], [0, 0.004]], 12, { color: [1.3, 0.66, 0.2] }); spoon(b, -0.09, 0.018, 0.03); b.pillow('leather', 0.17, 0.04, 0.07, 0.07, 0.04, 0.06, { e: 0.7, nu: 7, nv: 4, color: [1.1, 0.75, 0.4] });
  b.at({ x: -0.14, y: 0.02, z: 0.09, rx: -16, ry: -12 }, () => b.card('paint', P.paint('b_note', 128, 100, (g, W, H) => { g.fillStyle = '#e4d8b8'; g.fillRect(0, 0, W, H); specks(g, W, H, 18, 'rgba(120,80,30,.14)', 1, 12, 9); g.strokeStyle = 'rgba(110,80,40,.35)'; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); T.note.split('\n').forEach((l, i) => write(g, l, 9, 27 + i * 21, i === 2 ? 17 : 10.5, { style: 'crayon', color: i === 2 ? '#2d4f9a' : '#b03a2c', width: 1.8, seed: 31 + i, wobble: 0.9 })); g.strokeStyle = '#d49a20'; g.lineWidth = 2.5; g.beginPath(); g.arc(104, 82, 8, 0, 7); g.stroke(); }), 0, 0.075, 0, 0.19, 0.15));
}

/** Ice room. Frost creeps out from under the door. Behind it, once it breaks: Pip's supper tray, still steaming after a hundred years. */
function coldroom(P) {
  const { B, w, h, d } = P, X = w / 2, F = -d / 2, K = d / 2, dx = 0.52, dh = 2.02, rime = p => { const k = 0.85 + 0.5 * Math.max(0, 1 - p[1] / 0.9); return [0.5 * k, 0.56 * k, 0.64 * k]; };
  B.box('bone', -X, 0, F, -dx, dh, K, { color: rime, skip: 'yYZX' }); B.box('bone', dx, 0, F, X, dh, K, { color: rime, skip: 'yYZx' }); B.bevel('bone', -X, dh, F, X, h - 0.08, K, 0.015, { color: rime, skip: 'Z' }); B.bevel('bone', -X - 0.04, h - 0.1, F - 0.05, X + 0.04, h, K, 0.02, { color: [0.42, 0.48, 0.56], skip: 'Z' });
  for (const s of [-1, 1]) for (const y of [0.3, 1.1, 1.8]) B.box('iron', s > 0 ? dx + 0.03 : -X - 0.004, y, F - 0.012, s > 0 ? X + 0.004 : -dx - 0.03, y + 0.07, F + 0.01, { color: [0.8, 0.85, 0.95] });
  for (const s of [-1, 1]) B.bevel('wood', s > 0 ? dx - 0.02 : -dx - 0.05, 0, F - 0.03, s > 0 ? dx + 0.05 : -dx + 0.02, dh + 0.04, F + 0.03, 0.012, { color: [0.75, 0.72, 0.8] }); B.bevel('wood', -dx - 0.05, dh, F - 0.03, dx + 0.05, dh + 0.07, F + 0.03, 0.012, { color: [0.75, 0.72, 0.8] });
  plaque(B, label(P, 'cold', T.cold + '\n' + T.shut, 128, 52, { bg: '#b8c4cf', color: '#1d2c44' }), 0, 2.3, F - 0.02, 0.62, 0.25, { mat: 'iron' });
  // inside: white walls, two shelves, frozen things
  B.quad('snow', [dx, 0.02, K - 0.02], [-2 * dx, 0, 0], [0, dh, 0], { color: [0.8, 0.95, 1.25] }); for (const s of [-1, 1]) B.quad('snow', [s * dx, 0, s > 0 ? F : K], [0, 0, s > 0 ? d : -d], [0, dh, 0], { color: [0.6, 0.75, 1.05] }); B.quad('snow', [-dx, 0.02, K], [2 * dx, 0, 0], [0, 0, -d], { color: [0.8, 0.9, 1.2] });
  for (const y of [0.85, 1.42]) B.box('bone', -dx, y, F + 0.03, dx, y + 0.035, K - 0.02, { color: [0.55, 0.62, 0.72], skip: 'xXZ' });
  for (const [x, r] of [[-0.3, 0.13], [0.28, 0.11]]) { B.pillow('leather', x, 1.62 + r * 0.4, 0.1, r * 2, r * 2.5, r * 1.8, { e: 0.9, nu: 9, nv: 6, color: p => [0.9, 0.78, 0.86] }); } for (const x of [-0.32, 0.05, 0.36]) B.bevel('lacquer', x - 0.14, 0.02, -0.02, x + 0.13, 0.3 + Math.abs(x) * 0.3, 0.24, 0.03, { color: [0.62, 0.85, 1.1] });
  for (let i = 0; i < 9; i++) { const x = -dx + 0.06 + i * 0.115, l = 0.08 + P.rnd(0, 0.2); B.lathe('porcelain', x, dh - l, F - 0.01, [[0, 0], [0.016, l * 0.7], [0.022, l]], 5, { color: [0.8, 0.98, 1.3] }); }
  // Pip's tray
  const TX = 0.15, tray = P.part('tray', [TX, 0.885, F + 0.17], b => {
    supperTray(P, b);
  });
  const shut = P.part('shut', [dx - 0.02, 0.03, F - 0.02], b => {
    const D = 2 * dx - 0.04; for (let i = 0; i < 5; i++) b.bevel('wood', -D + i * D / 5 + 0.003, 0, -0.05, -D + (i + 1) * D / 5 - 0.003, dh - 0.05, 0.03, 0.012, { color: p => { const k = (0.85 + (i % 2) * 0.14) * (1 + 0.55 * Math.max(0, 0.6 - p[1])); return [k * 0.4, k * 0.47, k * 0.56]; } });
    for (const y of [0.32, 1.62]) { b.cut('iron', [[0, y - 0.045], [-0.75, y - 0.02], [-0.8, y], [-0.75, y + 0.02], [0, y + 0.045]], -0.07, -0.05, { color: [0.95, 1.0, 1.15] }); } b.bevel('iron', -D + 0.03, 0.92, -0.1, -D + 0.12, 1.14, -0.05, 0.015, { color: [0.8, 0.84, 0.95] }); b.tube('iron', [[-D + 0.08, 1.04, -0.1, 0.016], [-D + 0.08, 1.04, -0.15, 0.016], [-D + 0.3, 1.0, -0.16, 0.02]], 6, { color: [1.1, 1.15, 1.3] });
    b.card('decal', frost(P), -D / 2, 0.55, -0.076, D, 1.1); b.at({ x: -D / 2, y: dh - 0.28, z: -0.054, rz: 180 }, () => b.card('decal', frost(P), 0, 0, 0, D, 0.52));
  });
  const split = P.part('split', [0, 0, 0], b => {
    b.at({ x: dx - 0.02, y: 0.05, z: F - 0.02, ry: -74, rz: 5 }, () => { b.cut('bone', [[0, 0], [-0.36, 0], [-0.32, 0.5], [-0.42, 0.8], [-0.3, 1.2], [-0.4, 1.62], [-0.28, 1.97], [0, 1.97]], -0.05, 0.03, { color: [0.4, 0.47, 0.56] }); b.box('iron', -0.4, 1.59, -0.066, 0, 1.66, -0.05, { color: [0.95, 1, 1.15] }); });
    for (const [x, z, ry, l, v] of [[-0.3, -0.62, 66, 1.3, 0.2], [0.35, -0.78, -72, 1.0, 0.19], [0.1, -0.52, 84, 0.8, 0.16]]) b.at({ x, y: 0.0, z, ry, rx: 1.5 }, () => { b.at({ rx: -90 }, () => b.cut('bone', [[-v / 2, -l / 2], [v / 2, -l / 2 + 0.1], [v / 2, l / 2 - 0.16], [0, l / 2], [-v / 2, l / 2 - 0.09]], 0.005, 0.06, { color: [0.4, 0.47, 0.56] })); });
    for (const [x, z, s, r] of [[-0.75, -0.7, 0.13, 20], [0.55, -0.62, 0.1, 50], [0.05, -0.55, 0.16, 75], [-0.35, -0.92, 0.09, 10], [0.75, -0.95, 0.11, 35]]) b.at({ x, y: s * 0.4, z, ry: r, rx: r }, () => b.bevel('lacquer', -s / 2, -s / 2, -s / 2, s / 2, s / 2, s / 2, s * 0.2, { color: [0.7, 0.95, 1.25] }));
  }, { hidden: true });
  P.when(S => struck(S, 'cold'), v => { shut.visible = !v; split.visible = v; });
  // frost on the floor, reaching further each time you look
  const creep = P.part('creep', [0, 0.012, F - 0.01], b => { b.at({ ry: 0 }, () => b.flatCard('decal', frost(P), 0, 0, -0.55, 1.7, 1.1)); }); 
  let t = 0, t2 = 0; P.update(S => {
    const n = landed(S); creep.scale.z = 1 + 0.09 * Math.sin(S.t * 0.23) + n * 0.14; const gone = !!S.puz.case?.suet?.truth || suetDone(S); tray.visible = !gone;
    if (S.t > t) { t = S.t + (n >= 3 ? 0.22 : 0.5); S.emit(...B2w(P, (Math.random() - 0.5) * 0.9, n >= 3 ? 0.4 + Math.random() : 0.08, F - 0.1), { vx: Math.sin(P.ry * Math.PI / 180) * -0.3, vz: -Math.cos(P.ry * Math.PI / 180) * 0.3, vy: -0.03, life: 2.6, size: 0.25, grow: 0.3, alpha: 0.1, color: [0.65, 0.78, 1.0] }); }
    if (n >= 3 && !gone) { const p = B2w(P, TX + 0.05, 1.0, F + 0.17); S.hint(p[0], p[1] + 0.15, p[2] + 0.45, 0xffa860, 0.75, 2.4); S.glow(p[0], p[1], p[2] + 0.1, 0.8, 0.2, 0.11, 0.035); if (S.t > t2) { t2 = S.t + 0.3; puff(S, p, { vy: 0.3, life: 1.8, size: 0.07, grow: 0.12, alpha: 0.24, color: [1.0, 0.86, 0.66] }); } }
  });
}
export default { ki_stove, island, hangpots, dresser, coldroom };
