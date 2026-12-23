// Small places: the gaps only the smallest friend fits into, the bed Benny has been lying in, and his space among the loaves.
import { TAU, MOSS, MID, mul, arc } from './lived_kit.js';
const IRON = [0.62, 0.64, 0.74], SOIL = [0.34, 0.25, 0.2];

/** A gap at floor height. One look for the whole house, so it only has to be learned once: a black hole and an iron grate hanging off it by one corner. o.hedge: the same thing in a hedge, o.pipe: with a broken pipe in it. */
function lv_gap(P) {
  const { B, d, o } = P, F = -d / 2, z = F + 0.045, hole = [[-0.31, 0.01], [0.3, 0.01], [0.33, 0.3], [0.24, 0.55], [0.05, 0.61], [-0.2, 0.56], [-0.34, 0.33]], j = () => P.rnd(0.85, 1.12);
  B.cut('glowA', hole.map(([x, y]) => [x * 1.06, y * 1.04]), z - 0.004, z, { color: [0.004, 0.004, 0.008] });
  if (o.hedge) for (let i = 0; i < 11; i++) { const a = -0.25 + i / 10 * (Math.PI + 0.5), r = P.rnd(0.33, 0.4), q = P.rnd(-0.5, 0.5); B.tube('wood', [[Math.cos(a) * r, 0.24 + Math.sin(a) * r, z, 0.014], [Math.cos(a + q * 0.4) * r * 0.92, 0.24 + Math.sin(a + q * 0.4) * r * 0.92, F - 0.05, 0.01], [Math.cos(a + q) * r * 0.66, 0.24 + Math.sin(a + q) * r * 0.66, F - 0.1, 0.004]], 4, { color: mul(MID, 0.7 * j()) }); }
  else { // the boards round it, broken off short
    const b = (x0, x1, y0, y1, bite) => B.cut('wood', bite, F, d / 2 + 0.02, { color: mul(MID, 0.75 * j()) });
    b(0, 0, 0, 0, [[-0.42, 0], [-0.3, 0], [-0.33, 0.2], [-0.29, 0.31], [-0.35, 0.42], [-0.3, 0.55], [-0.42, 0.62]]); b(0, 0, 0, 0, [[0.29, 0], [0.42, 0], [0.42, 0.62], [0.25, 0.6], [0.31, 0.44], [0.27, 0.33], [0.33, 0.18]]);
    b(0, 0, 0, 0, [[-0.45, 0.6], [-0.24, 0.55], [-0.12, 0.63], [0.02, 0.57], [0.12, 0.64], [0.28, 0.56], [0.45, 0.6], [0.44, 0.72], [-0.44, 0.7]]);
    B.at({ x: 0.36, y: 0.0, z: F - 0.05, rx: -14, rz: -8 }, () => B.cut('wood', [[-0.05, 0], [0.05, 0], [0.04, 0.5], [0.0, 0.57], [-0.03, 0.48]], -0.012, 0.012, { color: mul(MID, 0.9) }));
  }
  if (o.pipe) { for (const [y0, y1] of [[0.66, 2.6]]) B.lathe('iron', -0.02, y0, 0, [[0.1, 0], [0.13, 0.03], [0.1, 0.07], [0.1, y1 - y0]], 9, { color: [0.75, 0.55, 0.45] }); }
  // the grate, down to its last screw
  B.at({ x: 0.3, y: 0.56, z: F - 0.012, rz: 33 }, () => { const S = 0.52, r = 0.013; for (const q of [0, S]) { B.box('iron', -q - r, -S, -r, -q + r, 0, r, { color: IRON }); B.box('iron', -S, -q - r, -r, 0, -q + r, r, { color: IRON }); } for (let i = 1; i < 5; i++) if (i !== 3) B.box('iron', -S * i / 5 - 0.007, -S, -0.007, -S * i / 5 + 0.007, 0, 0.007, { color: mul(IRON, 0.85) }); B.pillow('brass', 0, 0, -0.016, 0.04, 0.04, 0.016, { e: 1, nu: 6, nv: 4 }); });
  // knees and elbows have been this way
  const s = P.paint('gapscuff', 72, 48, (g, W, H) => { g.lineCap = 'round'; for (let i = 0; i < 22; i++) { const x = W * (0.16 + 0.68 * ((i * 37) % 22) / 22), k = (i * 13) % 7 / 7; g.strokeStyle = `rgba(206,190,160,${0.12 + 0.22 * k})`; g.lineWidth = 0.8 + 1.4 * k; g.beginPath(); g.moveTo(x, H * (0.1 + 0.2 * k)); g.quadraticCurveTo(x + 3 * (k - 0.5), H * 0.5, x + 9 * (k - 0.5), H * (0.6 + 0.35 * k)); g.stroke(); } });
  if (!o.hedge) B.surf('decal', (u, v) => [(u - 0.5) * 0.8, 0.011, F - 0.03 - (1 - v) * 0.5], 1, 1, { uv: (u, v) => [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * v] });
}

const cap = (x, z, ax, az, bx, bz, r) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2 || 1))); return Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t) - r; };
/** How deep a corgi lying on its side presses into a bed, 0 to 1. Seen from the front its feet are nearest, its nose is on the right. */
const corgi = (x, z) => {
  let d = Math.min(cap(x, z, -0.3, 0.06, 0.14, 0.04, 0.165), cap(x, z, 0.33, 0.06, 0.36, 0.05, 0.125), cap(x, z, 0.42, 0.0, 0.52, -0.05, 0.05)); // body, head, nose
  for (const [a, b, c, e] of [[0.12, -0.08, 0.17, -0.24], [0.02, -0.08, 0.04, -0.25], [-0.27, -0.06, -0.24, -0.24], [-0.37, -0.06, -0.38, -0.23]]) d = Math.min(d, cap(x, z, a, b, c, e, 0.04)); // legs, such as they are
  d = Math.min(d, cap(x, z, 0.29, 0.14, 0.23, 0.31, 0.042), cap(x, z, 0.4, 0.14, 0.42, 0.32, 0.042), cap(x, z, -0.47, 0.1, -0.52, 0.13, 0.04)); // ears, and the smallest tail
  return Math.max(0, Math.min(1, 0.5 - d / 0.035));
};
/** A flower bed by the garden door. Everything in it died standing, except where somebody long and low lies down every night. Nothing has frozen there. */
function lv_bennybed(P) {
  const { B, w, h, d } = P, X = w / 2, D = d / 2, y = h - 0.07, W = 1.25, plank = [0.6, 0.72, 0.62];
  for (const s of [-1, 1]) { B.bevel('wood', -X, 0, s > 0 ? D - 0.05 : -D, X, h - (s < 0 ? 0.03 : 0), s > 0 ? D : -D + 0.05, 0.01, { color: mul(plank, 0.9 + 0.1 * s) }); B.bevel('wood', s > 0 ? X - 0.05 : -X, 0, -D + 0.05, s > 0 ? X : -X + 0.05, h, D - 0.05, 0.01, { color: plank }); }
  const N = 58, M = 36, at = (u, v) => [(u - 0.5) * (w - 0.09), (v - 0.5) * (d - 0.09)];
  B.surf('snow', (u, v) => { const [x, z] = at(u, 1 - v), k = corgi(x / W, z / W); return [x, y + 0.02 * Math.sin(x * 11 + z * 5) * Math.sin(z * 13) * (1 - k) + 0.035 * (1 - k) - 0.055 * k, z]; }, N, M, { color: p => { const k = corgi(p[0] / W, p[2] / W), f = 0.5 + 0.5 * Math.sin(p[0] * 23) * Math.sin(p[2] * 19); return [0, 1, 2].map(i => SOIL[i] * 0.3 * k + (1 - k) * [0.5, 0.56, 0.68][i] * (0.8 + 0.3 * f)); } });
  for (let i = 0, n = 0; i < 260 && n < 74; i++) { // stalks, standing all round the shape and nowhere in it
    const x = P.rnd(-X + 0.1, X - 0.1), z = P.rnd(-D + 0.1, D - 0.08); if (corgi(x / W, z / W) > 0 || corgi((x + 0.03) / W, (z - 0.03) / W) > 0) continue; n++;
    const l = P.rnd(0.1, 0.2) * (z > 0.18 ? 1.9 : z < -0.3 ? 0.6 : 1), a = P.rnd(0, TAU), q = P.rnd(0.02, 0.07), c = P.pick([[0.62, 0.66, 0.6], [0.5, 0.46, 0.36], mul(MOSS, 1.8)]);
    B.tube('leaf', [[x, y + 0.02, z, 0.006], [x + Math.sin(a) * q * 0.4, y + l * 0.7, z + Math.cos(a) * q * 0.4, 0.005], [x + Math.sin(a) * q, y + l, z + Math.cos(a) * q, 0.004]], 3, { color: c });
    if (n % 2) B.pillow('linen', x + Math.sin(a) * q, y + l, z + Math.cos(a) * q, 0.05, 0.04, 0.05, { e: 1, nu: 5, nv: 3, color: n % 6 === 1 ? [0.5, 0.2, 0.26] : [0.62, 0.6, 0.66] });
  }
  for (let i = 0; i < 16; i++) { const x = P.rnd(-0.42, 0.16) * W, z = P.rnd(-0.04, 0.14) * W, a = P.rnd(-0.5, 0.5); B.tube('leaf', [[x, y - 0.03, z, 0.005], [x + 0.13 * Math.cos(a), y - 0.028, z + 0.13 * Math.sin(a), 0.003]], 3, { color: [0.55, 0.66, 0.3] }); } // the ones he has flattened are still green
  B.at({ x: X - 0.2, y: y + 0.03, z: -D + 0.02 }, () => { for (let i = 0; i < 7; i++) B.pillow('soot', P.rnd(-0.12, 0.12), P.rnd(0, 0.03), P.rnd(-0.05, 0.04), 0.06, 0.035, 0.05, { nu: 5, nv: 3, color: SOIL }); }); // he digs, too
}
/** The baker's rack by the oven. One space among the loaves is Benny's, side on, and the bread is baked in his colours: toasted on top, cream underneath. It should be impossible to tell. */
function lv_breadrack(P) {
  const { B, w, h, d } = P, X = w / 2, D = d / 2, wood = mul(MID, 0.8), Y = [0.12, 0.52, 0.95];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.bevel('wood', sx * X - (sx > 0 ? 0.05 : 0), 0, sz * D - (sz > 0 ? 0.05 : 0), sx * X + (sx < 0 ? 0.05 : 0), h - (sz < 0 ? 0.05 : -0.12), sz * D + (sz < 0 ? 0.05 : 0), 0.008, { color: wood });
  B.box('wood', -X, h + 0.05, D - 0.035, X, h + 0.1, D - 0.01, { color: wood });
  for (const y of Y) for (let i = 0; i < 4; i++) B.box('wood', -X + 0.01, y - 0.022, -D + 0.015 + i * 0.105, X - 0.01, y, -D + 0.11 + i * 0.105, { color: mul(wood, P.rnd(0.85, 1.1)) });
  const loaf = (x, y, L, H, W, k = 1, cuts = 2) => B.at({ x, y: y + H * 0.46, z: P.rnd(-0.015, 0.025), ry: P.rnd(-6, 6) }, () => { // a long loaf, side on
    B.pillow('leather', 0, 0, 0, L, H, W, { e: 0.72, nu: 16, nv: 10, color: p => { const t = Math.max(0, Math.min(1, p[1] / H * 1.6 + 0.62)), q = t * t * (3 - 2 * t); return [(1.0 - 0.14 * q) * k, (0.86 - 0.5 * q) * k, (0.64 - 0.52 * q) * k]; } });
    for (let i = 0; i < cuts; i++) { const u = (i + 0.5) / cuts - 0.5; B.tube('bone', arc(6, t => [u * L * 0.6 + (t - 0.5) * 0.07, H * (0.5 - 0.2 * (2 * t - 1) ** 2) + 0.002, (t - 0.5) * W * 0.8, 0.009]), 4, { color: mul([1.0, 0.86, 0.6], k) }); }
  });
  for (const s of [-1, 1]) loaf(s * 0.535, Y[2], 0.29, 0.22, 0.27, s > 0 ? 0.95 : 1.05, 1); // and between these two, him
  loaf(-0.35, Y[1], 0.62, 0.27, 0.3, 1); loaf(0.34, Y[1], 0.6, 0.26, 0.3, 0.92); // about his size
  loaf(-0.42, Y[0], 0.46, 0.22, 0.28, 0.5); loaf(0.12, Y[0], 0.44, 0.2, 0.28, 0.35, 1); loaf(0.52, Y[0], 0.26, 0.2, 0.26, 0.45, 1); // the oldest batch
  for (let i = 0; i < 9; i++) B.pillow('bone', P.rnd(-0.32, 0.32), Y[2] + 0.004, P.rnd(-0.14, 0.12), 0.018, 0.01, 0.014, { nu: 4, nv: 3, color: [0.9, 0.68, 0.4] }); // crumbs, in his space only
}
export default { lv_gap, lv_bennybed, lv_breadrack };
