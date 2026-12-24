// The Grand Clock: nine metres of it, stopped at 3:07 between the twin stairs. The camera boxes are in mansion.js grandClock().
import { write } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { TRY, strain, reach } from '../../../shared/clocktry.js';
import { TAU, GILT, mul, arc, twist, patch, ringFrame, clamp, turn, seeded, bend } from './entry_kit.js';

const DIAL_Y = 7.36, DIAL_R = 1.1;
const DK = [1.3, 0.84, 0.62], HI = [2.2, 1.45, 1.0], INLAY = [2.7, 1.85, 1.25], G2 = [1.2, 1.04, 0.74];
const moonFace = open => (g, W) => { // sleeping man in the moon, or awake
  const c = W / 2, r = g.createRadialGradient(c * 0.8, c * 0.75, 4, c, c, c); r.addColorStop(0, '#fbf6e2'); r.addColorStop(0.65, '#dcd9cb'); r.addColorStop(1, '#8d97ab'); g.fillStyle = r; g.beginPath(); g.arc(c, c, c - 1, 0, 7); g.fill();
  g.strokeStyle = '#3d4256'; g.lineCap = 'round'; g.lineWidth = W * 0.026; g.fillStyle = 'rgba(110,118,142,.35)'; for (const [x, y, q] of [[0.25, 0.3, 0.07], [0.7, 0.2, 0.05], [0.78, 0.74, 0.08], [0.3, 0.8, 0.05]]) { g.beginPath(); g.arc(x * W, y * W, q * W, 0, 7); g.fill(); }
  for (const s of [-1, 1]) { const x = c + s * W * 0.17, y = W * 0.45; if (open) { g.fillStyle = '#fffdf0'; g.beginPath(); g.ellipse(x, y, W * 0.085, W * 0.1, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#10121c'; g.beginPath(); g.arc(x, y + W * 0.03, W * 0.032, 0, 7); g.fill(); } else { g.beginPath(); g.arc(x, y - W * 0.02, W * 0.08, 0.25, 2.9); g.stroke(); for (const a of [0.6, 1.57, 2.5]) { g.beginPath(); g.moveTo(x + Math.cos(a) * W * 0.08, y - W * 0.02 + Math.sin(a) * W * 0.08); g.lineTo(x + Math.cos(a) * W * 0.115, y - W * 0.02 + Math.sin(a) * W * 0.115); g.stroke(); } } g.beginPath(); g.arc(x, W * (open ? 0.36 : 0.4), W * 0.1, 3.6, 5.8); g.stroke(); }
  g.beginPath(); g.moveTo(c, W * 0.46); g.quadraticCurveTo(c + W * 0.07, W * 0.6, c - W * 0.01, W * 0.6); g.stroke(); g.beginPath(); if (open) { g.arc(c, W * 0.75, W * 0.05, 0, 7); g.fillStyle = '#23263a'; g.fill(); } else g.arc(c, W * 0.66, W * 0.1, 0.5, 2.6); g.stroke();
};
/** Ornate spade hand pointing up, L long. */
const hand = (b, L, w, z, c) => { b.cut('iron', [[-w * 0.4, -L * 0.2], [-w, -L * 0.27], [0, -L * 0.33], [w, -L * 0.27], [w * 0.4, -L * 0.2], [w * 0.55, L * 0.4], [w * 1.7, L * 0.5], [w * 1.2, L * 0.62], [w * 0.5, L * 0.72], [0, L], [-w * 0.5, L * 0.72], [-w * 1.2, L * 0.62], [-w * 1.7, L * 0.5], [-w * 0.55, L * 0.4]], z, z + 0.022, { color: c, holes: [[[0, L * 0.44], [w * 0.75, L * 0.52], [0, L * 0.62], [-w * 0.75, L * 0.52]]] }); };
const discZ = (B, mat, x, y, z, prof, seg, o) => B.at({ x, y, z, rx: -90 }, () => B.lathe(mat, 0, 0, 0, prof, seg, o)); // lathe turned to face -Z

function owl(B, x, y, z, c, s = 1) { // a small carved owl that has been told to look away
  B.at({ x, y, z, s }, () => { B.pillow('panel', 0, 0.2, 0, 0.3, 0.42, 0.24, { e: 0.8, nu: 8, nv: 5, color: c }); B.pillow('panel', 0, 0.44, -0.01, 0.27, 0.23, 0.22, { e: 0.75, nu: 8, nv: 4, color: c });
    for (const q of [-1, 1]) { B.lathe('panel', q * 0.09, 0.52, 0, [[0.045, 0], [0, 0.1]], 5, { color: c }); discZ(B, 'brass', q * 0.062, 0.455, -0.1, [[0.055, 0], [0.05, 0.016], [0.02, 0.012], [0, 0.02]], 9, { color: G2 }); B.pillow('panel', q * 0.13, 0.2, -0.02, 0.09, 0.34, 0.2, { e: 0.9, nu: 5, nv: 3, color: mul(c, 0.7) }); } B.lathe('brass', 0, 0.37, -0.12, [[0, 0], [0.022, 0.05], [0, 0.06]], 5, { color: G2 }); B.bevel('panel', -0.17, -0.06, -0.14, 0.17, 0.02, 0.14, 0.02, { color: mul(c, 0.8) }); });
}

/** The face, painted by a tired hand: numerals that shuffle, a crack that starts at the three. */
function dialFace(g, W) {
  const c = W / 2, R = seeded(77), q = g.createRadialGradient(c * 0.85, c * 0.8, 6, c, c, c); q.addColorStop(0, '#f0e4c4'); q.addColorStop(0.7, '#d8c395'); q.addColorStop(1, '#7d5f36'); g.fillStyle = q; g.fillRect(-3, -3, W + 6, W + 6); g.translate(c, c); g.strokeStyle = g.fillStyle = '#20140f'; g.lineCap = 'round';
  const ring = (r, w, j) => { g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, k = r + Math.sin(a * 3 + r) * j; g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } g.stroke(); }; ring(c - 5, 4, 0); ring(c - 13, 1, 0.5); ring(c * 0.62, 1.6, 1.2); ring(c * 0.3, 1.2, 1);
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r = c - 13, L = i % 5 ? 5 : 9; g.lineWidth = i % 5 ? 1 : 3; g.beginPath(); g.moveTo(Math.sin(a) * r, -Math.cos(a) * r); g.lineTo(Math.sin(a) * (r - L), -Math.cos(a) * (r - L)); g.stroke(); }
  ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { g.save(); g.rotate(i / 12 * TAU + (R() - 0.5) * 0.07); g.scale(t.length > 3 ? 0.66 : t.length > 2 ? 0.82 : 1, 1.12); write(g, t, 0, -c * 0.66, 23, { align: 'center', width: 4, wobble: 0.35, seed: 3 + i, color: '#20140f' }); g.restore(); });
  for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, -c * 0.32); g.quadraticCurveTo(c * 0.11, -c * 0.47, 0, -c * 0.6); g.quadraticCurveTo(-c * 0.11, -c * 0.47, 0, -c * 0.32); g.stroke(); g.restore(); }
  g.strokeStyle = 'rgba(20,10,6,.75)'; g.lineWidth = 1.1; for (const [a, n] of [[0.1, 9], [0.5, 5], [-0.35, 4]]) { let x = c * 0.94, y = 4, d = Math.PI + a; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { d += (R() - 0.5) * 0.9; x += Math.cos(d) * 11; y += Math.sin(d) * 11; g.lineTo(x, y); } g.stroke(); }
}
function grandclock(P) {
  const { B } = P, T = WORLD_TEXT.entry, back = P.d / 2, box = (mat, x0, x1, y0, y1, d0, d1, color) => B.box(mat, Math.min(x0, x1), y0, -d1, Math.max(x0, x1), y1, -d0, { color, cell: 0.9, skip: 'Z' });
  const bar = (x0, x1, y0, y1, d, k = HI, mat = 'panel', r = 0.02) => B.bevel(mat, Math.min(x0, x1), y0, -d, Math.max(x0, x1), y1, 0, r, { color: k, skip: 'Z' });
  B.at({ z: back }, () => {
    // ---- the two pedestals either side of the workshop door
    for (const s of [-1, 1]) {
      bar(s * 1.03, s * 1.83, 0, 0.17, 0.66, DK, 'panel', 0.03); box('panel', s * 1.07, s * 1.77, 0.17, 0.72, 0, 0.56, HI); bar(s * 1.03, s * 1.82, 0.72, 0.8, 0.63, G2, 'brass');
      // carved: sun on one side, moon on the other
      if (s < 0) { discZ(B, 'brass', -1.42, 0.45, -0.56, [[0.12, 0], [0.11, 0.03], [0.05, 0.045], [0, 0.05]], 16, { color: G2 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, L = i & 1 ? 0.2 : 0.25; B.cut('brass', [[Math.cos(a - 0.14) * 0.135, Math.sin(a - 0.14) * 0.135], [Math.cos(a) * L, Math.sin(a) * L], [Math.cos(a + 0.14) * 0.135, Math.sin(a + 0.14) * 0.135]].map(([x, y]) => [x - 1.42, y + 0.45]), -0.585, -0.56, { color: GILT, back: false }); } }
      else B.cut('brass', arc(14, t => { const a = 0.95 + t * 4.4; return [1.4 + Math.cos(a) * 0.2, 0.45 + Math.sin(a) * 0.2]; }).concat(arc(10, t => { const a = 5.1 - t * 3.95; return [1.47 + Math.cos(a) * 0.155, 0.45 + Math.sin(a) * 0.155]; })), -0.6, -0.56, { color: G2, back: false });
      box('panel', s * 1.1, s * 1.74, 0.8, 3.02, 0, 0.42, DK);
      for (const x of [1.13, 1.71]) box('panel', s * (x - 0.03), s * (x + 0.03), 0.86, 2.96, 0.4, 0.47, HI);
      B.cut('panel', [[-0.2, 0], [0.2, 0], [0.2, 0.42], [0, 0.62], [-0.2, 0.42]].map(([x, y]) => [s * 1.42 + x, y + 2.24]), -0.455, -0.42, { color: INLAY, back: false }); B.cut('panel', [[-0.15, 0.05], [0.15, 0.05], [0.15, 0.39], [0, 0.54], [-0.15, 0.39]].map(([x, y]) => [s * 1.42 + x, y + 2.24]), -0.47, -0.45, { color: mul(DK, 0.5), back: false });
      // ---- waist: barley-twist columns standing free of the case
      bar(s * 1.1, s * 1.8, 3.62, 3.8, 0.6, HI); box('panel', s * 1.1, s * 1.72, 3.8, 5.86, 0, 0.2, DK); B.lathe('brass', s * 1.45, 3.8, -0.38, [[0.2, 0], [0.21, 0.04], [0.15, 0.08], [0.18, 0.12], [0.13, 0.16]], 14, { color: G2 });
      twist(B, 'panel', s * 1.45, 3.95, 5.62, -0.38, 0.155, 3.2 * s, { color: INLAY, nu: 9, nv: 14 }); B.lathe('brass', s * 1.45, 5.6, -0.38, [[0.12, 0], [0.17, 0.05], [0.13, 0.09], [0.23, 0.2], [0.24, 0.26]], 14, { color: G2 });
      box('panel', s * 0.88, s * 1.12, 3.62, 5.9, 0, 0.42, DK); box('brass', s * 0.86, s * 0.9, 3.66, 5.3, 0.36, 0.44, G2);
      // ---- hood posts and the owls
      twist(B, 'panel', s * 1.68, 6.36, 8.46, -0.5, 0.075, 5 * s, { color: INLAY, nu: 6, nv: 14 }); for (const y of [6.24, 8.44]) B.lathe('brass', s * 1.68, y, -0.5, [[0.1, 0], [0.11, 0.04], [0.075, 0.08], [0.09, 0.12]], 10, { color: G2 });
      owl(B, s * 1.5, 8.9, -0.4, HI, 1.25);
      // cornice breaks either side of the moon
      const c0 = s * 0.84, c1 = s * 1.9; bar(c0, c1, 8.56, 8.66, 0.62, HI, 'panel', 0.03); bar(c0, s * 1.95, 8.66, 8.73, 0.68, G2, 'brass'); bar(c0, c1, 8.73, 8.84, 0.6, DK, 'panel', 0.03); discZ(B, 'brass', s * 0.96, 8.94, -0.52, [[0.1, 0], [0.095, 0.03], [0.05, 0.045], [0, 0.05]], 8, { color: G2 });
    }
    // ---- lintel over the door, with its motto
    box('panel', -1.12, 1.12, 3.0, 3.12, 0, 0.44, HI); box('panel', -1.8, 1.8, 3.12, 3.5, 0, 0.52, DK); bar(-1.88, 1.88, 3.5, 3.62, 0.68, HI, 'panel', 0.03); bar(-1.86, 1.86, 3.05, 3.12, 0.58, G2, 'brass');
    const motto = P.paint('motto', 288, 44, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#d9b566'); q.addColorStop(0.5, '#f2dc98'); q.addColorStop(1, '#9a7434'); g.fillStyle = q; g.fillRect(-3, -3, w + 6, h + 6); g.strokeStyle = '#5b3d18'; g.lineWidth = 2; g.strokeRect(4, 4, w - 8, h - 8); write(g, T.motto, w / 2, 31, 19, { align: 'center', color: '#3a2410', width: 2.6, wobble: 0.12 }); });
    B.at({ y: 3.31, z: -0.52 }, () => { ringFrame(B, 'brass', 1.56, 0.24, [[0, -0.012], [0.02, -0.03], [0.05, -0.02], [0.05, 0]], { color: G2 }); B.card('paint', motto, 0, 0, -0.012, 1.56, 0.24); }); for (const x of [-1.35, 1.35]) discZ(B, 'brass', x, 3.31, -0.52, [[0.12, 0], [0.115, 0.03], [0.06, 0.02], [0.03, 0.045], [0, 0.05]], 14, { color: G2 });
    // ---- pendulum case, arched, red velvet behind glass
    B.surf('velvet', (u, v) => [0.9 - 1.8 * u, 3.62 + 2.3 * v, -0.14], 5, 6, { color: [0.42, 0.05, 0.07] });
    B.cut('panel', [[-0.9, 5.92], [-0.9, 5.05]].concat(arc(14, t => [-Math.cos(t * Math.PI) * 0.86, 5.05 + Math.sin(t * Math.PI) * 0.72]), [[0.9, 5.05], [0.9, 5.92]]), -0.42, -0.34, { color: HI });
    B.tube('brass', arc(12, t => [-Math.cos(t * Math.PI) * 0.85, 5.05 + Math.sin(t * Math.PI) * 0.71, -0.425, 0.022]), 4, { color: G2 }); B.box('brass', -0.88, 3.62, -0.44, 0.88, 3.67, -0.36, { color: G2 });
    for (const s of [-1, 1]) { B.tube('brass', [[s * 0.62, 5.6, -0.16, 0.006], [s * 0.62, 4.25 + s * 0.3, -0.16, 0.006]], 3); B.lathe('brass', s * 0.62, 3.78 + s * 0.3, -0.16, [[0, 0], [0.05, 0.01], [0.075, 0.04], [0.075, 0.4], [0.05, 0.44], [0.012, 0.5]], 10, { color: GILT }); }
    // ---- hood
    bar(-1.9, 1.9, 5.88, 6.02, 0.6, DK, 'panel', 0.03); bar(-1.94, 1.94, 6.02, 6.1, 0.7, G2, 'brass'); bar(-1.88, 1.88, 6.1, 6.24, 0.64, HI, 'panel', 0.04);
    box('panel', -1.6, 1.6, 6.24, 8.6, 0, 0.4, DK); for (const s of [-1, 1]) { box('panel', s * 1.5, s * 1.6, 6.24, 8.6, 0.4, 0.44, HI); } box('panel', -1.5, 1.5, 6.24, 6.28, 0.4, 0.44, HI);
    discZ(B, 'brass', 0, DIAL_Y, -0.4, [[1.24, 0], [1.24, 0.05], [1.19, 0.075], [1.09, 0.03]], 26, { color: G2 });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { // spandrels: four carved leaves and a star
      const X = sx * 1.27, Y = DIAL_Y + sy * 0.95; for (const [a, L] of [[0, 0.27], [0.5, 0.33], [1, 0.27], [-0.35, 0.18], [1.35, 0.18]]) { const q = a * Math.PI / 2; B.cut('brass', [[0, 0], [L * 0.45, 0.05], [L, 0], [L * 0.45, -0.05]].map(([x, y]) => [X + 0.16 * sx - sx * (x * Math.cos(q) - y * Math.sin(q)), Y + 0.12 * sy - sy * (x * Math.sin(q) + y * Math.cos(q))]), -0.43, -0.4, { color: GILT, back: false }); } discZ(B, 'brass', X + 0.13 * sx, Y + 0.1 * sy, -0.42, [[0.055, 0], [0.04, 0.025], [0, 0.035]], 8, { color: G2 }); }
    // ---- the moon dial, in an arch that breaks the cornice
    const my = 8.6, R = 0.68; B.cut('panel', arc(18, t => [Math.cos(t * Math.PI) * 0.86, my + Math.sin(t * Math.PI) * 0.84]), -0.46, 0, { color: DK, back: false, round: true });
    B.surf('glowA', (u, v) => { const a = Math.PI * (1 - u); return [-Math.cos(a) * R * v, my + Math.sin(a) * R * v, -0.468]; }, 12, 2, { color: p => [0.016, 0.04 + 0.05 * (p[1] - my), 0.14 + 0.12 * (p[1] - my)] });
    B.tube('panel', arc(12, t => [-Math.cos(t * Math.PI) * 0.86, my + Math.sin(t * Math.PI) * 0.82, -0.5, 0.075]), 6, { color: HI }); B.tube('brass', arc(12, t => [-Math.cos(t * Math.PI) * R, my + Math.sin(t * Math.PI) * R, -0.48, 0.026]), 4, { color: G2 }); B.bevel('brass', -0.84, my - 0.05, -0.52, 0.84, my + 0.02, -0.4, 0.015, { color: G2 }); const rs = [[-0.45, 0.16], [-0.34, 0.4], [0.47, 0.18], [0.38, 0.42], [0.12, 0.6], [-0.56, 0.08], [0.58, 0.08]]; for (const [x, y] of rs) B.cut('glowA', arc(9, t => { const a = t * TAU * 0.9, q = Math.round(t * 9) & 1 ? 0.012 : 0.032; return [x + Math.cos(a) * q, my + y + Math.sin(a) * q]; }), -0.475, -0.469, { color: [0.95, 0.85, 0.55], back: false, sides: false });
    // ---- phonograph cradles for the three voices (sim: puz.cylinders)
    [1.05, 1.5, 1.95].forEach((y, i) => { const x = -1.39; B.bevel('brass', x - 0.19, y - 0.17, -0.47, x + 0.19, y + 0.17, -0.4, 0.02, { color: GILT }); discZ(B, 'soot', x, y, -0.472, [[0.112, 0.004], [0, 0.004]], 14, { color: [0.35, 0.3, 0.3] }); discZ(B, 'brass', x, y, -0.47, [[0.135, 0], [0.135, 0.03], [0.112, 0.03], [0.108, 0]], 16, { color: G2 }); discZ(B, 'brass', x, y, -0.47, [[0.03, 0], [0.028, 0.1], [0, 0.11]], 8, { color: G2 });
      B.tube('brass', [[x - 0.15, y + 0.13, -0.47, 0.012], [x - 0.15, y + 0.13, -0.56, 0.012], [x - 0.06, y + 0.1, -0.58, 0.01]], 5, { color: G2 }); });
  });
  const dial = P.paint('granddial', 236, 236, dialFace); B.surf('paint', (u, v) => { const a = u * TAU, r = DIAL_R * v; return [-Math.sin(a) * r, DIAL_Y + Math.cos(a) * r, back - 0.42]; }, 28, 1, { color: [1.25, 1.2, 1.1], uv: (u, v) => { const a = u * TAU, r = v * 0.5; return [dial[0] + (dial[2] - dial[0]) * (0.5 + Math.sin(a) * r), dial[1] + (dial[3] - dial[1]) * (0.5 + Math.cos(a) * r)]; } });
  // before the lamps come back the clock has a little old gold of its own: the face, and the case behind the stopped pendulum
  const dim = P.part('dim', [0, DIAL_Y, back - 0.45], b => { b.surf('glowPaint', (u, v) => { const a = u * TAU, r = DIAL_R * v; return [-Math.sin(a) * r, Math.cos(a) * r, 0]; }, 28, 1, { color: [0.3, 0.225, 0.125], uv: (u, v) => { const a = u * TAU, r = v * 0.5; return [dial[0] + (dial[2] - dial[0]) * (0.5 + Math.sin(a) * r), dial[1] + (dial[3] - dial[1]) * (0.5 + Math.cos(a) * r)]; } }); });
  const ember = P.part('ember', [0, 4.77, back - 0.146], b => {
    const warm = P.paint('pendglow', 48, 64, (g, W, H) => { const q = g.createRadialGradient(W * 0.6, H * 0.62, 2, W * 0.55, H * 0.6, H * 0.62); q.addColorStop(0, '#ffd48a'); q.addColorStop(0.35, '#c7833c'); q.addColorStop(1, '#3a1410'); g.fillStyle = q; g.fillRect(-3, -3, W + 6, H + 6); }); b.card('glowPaint', warm, 0, 0, 0, 1.78, 2.28, { color: [0.3, 0.22, 0.15] }); });
  // ---- moving pieces (parts: pivots in the prop's own space)
  const F = back - 0.4; // front of the hood
  P.part('hour', [0, DIAL_Y, F - 0.062], b => hand(b, 0.6, 0.075, 0, [0.16, 0.14, 0.2]), { rz: (3 + 7 / 60) * 30 }); const min = P.part('minute', [0, DIAL_Y, F - 0.092], b => { hand(b, 0.98, 0.055, 0, [0.16, 0.14, 0.2]); discZ(b, 'brass', 0, 0, 0, [[0.09, 0], [0.08, 0.02], [0, 0.03]], 12, { color: G2 }); }, { rz: 42 });
  // the second hand, in three lengths, so that it can bow like a rod somebody is holding by the end. Pale, with a red disc: it has to read from the front door
  const PALE = [0.82, 0.74, 0.54], RED = [1.15, 0.06, 0.035], REST = TRY.rest * 6, L1 = 0.34, L2 = 0.3, rod = (b, y0, y1, w0, w1) => b.cut('glowA', [[-w0, y0], [w0, y0], [w1, y1], [-w1, y1]], 0, 0.012, { color: PALE });
  const sec = P.part('second', [0, DIAL_Y, F - 0.128], b => { rod(b, -0.34, L1, 0.027, 0.024); b.cut('glowA', arc(12, t => [Math.cos(t * TAU) * 0.075, -0.3 + Math.sin(t * TAU) * 0.075]), 0, 0.014, { color: PALE }); discZ(b, 'brass', 0, 0, 0, [[0.06, 0], [0.05, 0.02], [0, 0.028]], 12, { color: G2 });
    P.part('second1', [0, L1, 0], c => { rod(c, 0, L2, 0.024, 0.02); P.part('second2', [0, L2, 0], d => { rod(d, 0, 0.36, 0.02, 0.006); d.cut('glowA', arc(14, t => [Math.cos(t * TAU) * 0.082, 0.19 + Math.sin(t * TAU) * 0.082]), -0.004, 0.01, { color: RED }); }); }); }, { rz: REST });
  const moonS = P.paint('moonshut', 112, 112, moonFace(false)), moonO = P.paint('moonopen', 112, 112, moonFace(true)), moon = P.part('moon', [0, 8.94, back - 0.485], () => { P.part('shut', [0, 0, 0], b => b.card('glowPaint', moonS, 0, 0, 0, 0.54, 0.54, { color: [0.85, 0.85, 0.82] })); P.part('open', [0, 0, -0.004], b => b.card('glowPaint', moonO, 0, 0, 0, 0.54, 0.54, { color: [1.1, 0.95, 0.85] }), { hidden: true }); }); moon.children.forEach(n => n.updateMatrix());
  const pend = b => { b.box('soot', -0.05, -1.45, 0, 0.05, 0, 0.002, { color: [0.02, 0.01, 0.012], skip: 'xXyYZ' }); b.surf('soot', (u, v) => { const a = -u * TAU; return [Math.cos(a) * 0.36 * (1 - v), -1.6 + Math.sin(a) * -0.36 * (1 - v), 0]; }, 20, 1, { color: [0.02, 0.01, 0.012] }); };
  const shade = P.part('shade', [0, 5.78, back - 0.155], pend);
  const soft = P.paint('pendshade', 72, 176, (g, W, H) => { for (let i = 0; i < 12; i++) { g.strokeStyle = 'rgba(2,2,8,.12)'; g.lineWidth = 5 + i * 2; g.beginPath(); g.moveTo(W / 2, 4); g.lineTo(W / 2, H - 50); g.stroke(); } const r = g.createRadialGradient(W / 2, H - 38, 4, W / 2, H - 38, 35); r.addColorStop(0, 'rgba(2,2,8,.8)'); r.addColorStop(0.62, 'rgba(2,2,8,.72)'); r.addColorStop(1, 'rgba(2,2,8,0)'); g.fillStyle = r; g.fillRect(0, H - 76, W, 76); });
  const long = P.part('floorshade', [0, 0.03, back - 0.3], b => b.surf('decal', (u, v) => [(0.5 - u) * 3.2 * (0.55 + 0.45 * (1 - v)), 0, -0.9 - 6.2 * (1 - v)], 2, 6, { uv: (u, v) => [soft[0] + (soft[2] - soft[0]) * (1 - u), soft[1] + (soft[3] - soft[1]) * v] }));
  // the great pendulum: threads hold it where it stopped until the house is wound. Then it swings, and a bell pull on the pedestal jerks with it, low enough to hold
  const SWING = 0.27, REST_BOB = 15 * Math.PI / 180, bob = P.part('bob', [0, 5.72, back - 0.24], b => {
      for (const x of [-0.13, -0.065, 0, 0.065, 0.13]) b.box('brass', x - 0.012, -1.42, -0.008, x + 0.012, -0.12, 0.008, { color: x % 0.13 ? OLDSTEEL : G2, cell: 1 }); for (const y of [-0.12, -0.78, -1.42]) b.bevel('brass', -0.17, y - 0.03, -0.02, 0.17, y + 0.03, 0.02, 0.008, { color: G2 }); b.box('brass', -0.02, -0.12, -0.01, 0.02, 0.02, 0.01, { color: G2 });
      discZ(b, 'brass', 0, -1.55, 0.03, [[0, -0.03], [0.24, -0.02], [0.33, 0.02], [0.335, 0.045], [0.3, 0.07], [0.14, 0.095], [0, 0.105]], 16, { color: [1.7, 1.45, 0.95] }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; discZ(b, 'brass', Math.cos(a) * 0.285, -1.55 + Math.sin(a) * 0.285, -0.045, [[0.016, 0], [0, 0.014]], 5, { color: G2 }); }
  }, { rz: 15 });
  const tied = P.part('tied', [0, 0, back], b => { const dot = P.paint('thread', 8, 8, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(-3, -3, W + 6, H + 6); }), uv = () => [(dot[0] + dot[2]) / 2, (dot[1] + dot[3]) / 2];
      for (const [x, y, X] of [[0.32, 4.53, 0.62], [0.5, 4.52, 0.78], [0.7, 4.32, 0.86], [0.12, 4.36, 0.4]]) { b.tube('decal', [0, 0.33, 0.66, 1].map(t => [x + (X - x) * t, y + (5.95 - y) * t, -0.335, 0.0055]), 3, { uv, color: [0.95, 0.92, 0.85] }); b.pillow('linen', x, y, -0.335, 0.03, 0.034, 0.02, { e: 1, nu: 5, nv: 3, color: [1.2, 1.12, 1] }); } });
  const cord = P.part('cord', [1.42, 3.05, back - 0.63], b => { b.tube('velvet', [[0, 0.5, 0, 0.016], [0.004, -0.4, 0, 0.018], [-0.004, -1.1, 0, 0.018], [0, -1.36, 0, 0.02]], 6, { color: [0.75, 0.1, 0.1] });
    b.tube('brass', arc(14, t => [Math.sin(t * TAU) * 0.085, -1.46 + Math.cos(t * TAU) * 0.1, 0, 0.017]), 5, { color: G2 }); b.lathe('brass', 0, -1.4, 0, [[0.02, 0], [0.036, 0.02], [0.03, 0.05], [0.018, 0.07]], 8, { color: G2 }); });
  let swing = 0;
  const wax = [1.05, 1.5, 1.95].map((y, i) => P.part('wax' + i, [-1.39, y, back - 0.5], b => { b.at({ rx: -90 }, () => { b.lathe('lacquer', 0, 0, 0, [[0.1, 0], [0.1, 0.17], [0.085, 0.18], [0.085, 0.16], [0, 0.16]], 16, { color: [[0.5, 0.2, 0.09], [0.12, 0.28, 0.34], [0.36, 0.12, 0.26]][i] }); for (let k = 0; k < 5; k++) b.lathe('lacquer', 0, 0.02 + k * 0.03, 0, [[0.102, 0], [0.102, 0.006]], 14, { color: [0.14, 0.06, 0.04] }); b.lathe('brass', 0, 0.16, 0, [[0.06, 0], [0.05, 0.014], [0, 0.02]], 10, { color: G2 }); }); }, { hidden: true }));
  P.halo(0, DIAL_Y, back - 0.2, 5.2, 'base', 0.13); P.halo(0, 8.95, back - 0.8, 1.7, 'base', 0.12);
  P.lamp(0, 7.7, back - 2.9, [1.0, 0.74, 0.46], 2.0, 6.2, 0); P.lamp(0, 4.6, back - 1.7, [1.0, 0.58, 0.3], 1.0, 4.6, 0); P.lamp(0, 9.2, back - 1.5, [0.55, 0.7, 1.0], 1.0, 3, 0);
  // 3:07 until the children let go; then it runs, and in the morning it tells the right time
  let mins = 42; P.when(S => S.flags.morning ? 7 + 43 / 60 : S.flags.let_go ? 3 + 8 / 60 : 3 + 7 / 60, h => { P.parts.hour.rotation.z = h * Math.PI / 6; mins = Math.round(h % 1 * 360); });
  let eyes = null, tryN = null, tryT = 99, run = 0, dare = 1, shook = false; P.update(S => {
    const amp = S.reduceFlash ? 0.7 : 1, sw = Math.sin(S.t * Math.PI / 1.5); shade.rotation.z = sw * 0.3; long.rotation.y = -sw * 0.13;
    const wound = !!S.flags.house_wound, free = wound && !S.flags.cylinders_in, held = free && Object.values(S.players || {}).some(p => p.hold?.id === 'cylinders:pend'); // held still, or stopped by itself once the machine has its voices
    swing += ((free ? held ? 0.04 : 1 : 0) - swing) * (S.snap ? 1 : Math.min(1, S.dt * (held ? 5 : 0.9))); bob.rotation.z = wound ? sw * SWING * swing : REST_BOB; tied.visible = !wound; cord.position.y = 3.05 + sw * 0.1 * swing;
    const L = S.state.lights?.foyer, low = L !== 'on' && L !== 'dawn' && L !== 'flicker'; ember.visible = dim.visible = low; if (low) { const k = 0.92 + 0.08 * Math.sin(S.t * 0.9); ember.tint(k, k, k); dim.tint(k, k, k); }
min.rotation.z = mins * Math.PI / 180;
    // the second hand. A scene may hold it (state.clocktry); otherwise the sim says when a try begins (state.second)
    const go = !!(S.flags.let_go || S.flags.morning), scene = S.state.clocktry, Q = S.state.second; if (Q && Q.n !== tryN) { tryN = Q.n; tryT = S.state.t - Q.t; if (!(tryT >= 0)) tryT = 0; } else tryT += S.dt; if (!Q) tryN = null; dare = Q?.shy ? Math.max(0, dare - S.dt * 5) : 1; if (!dare) tryT = 99; // she has come in: it lets go at once, but it does not jump
    const q = scene || (Q && !go ? strain(tryT) : STILL), deg = Math.PI / 180, brave = scene ? 1 : dare, k = (q.pull || 0) * brave, bow = go ? 0 : 11 * k, wob = (q.shake || 0) * brave * (S.reduceFlash ? 0.5 : 1), T = S.t; run = go ? run + S.dt : 0;
    sec.rotation.z = (go ? run * 6 : REST + k * reach(S.flags) * 6 + bow + wob * 0.7 * Math.sin(T * 61)) * deg; P.parts.second1.rotation.z = (-bow + wob * 0.9 * Math.sin(T * 83 + 1)) * deg; P.parts.second2.rotation.z = (-bow + wob * 2.2 * Math.sin(T * 71 + 2)) * deg; // the end is held, so the middle gets ahead of it
    const sh = q === scene ? q.shiver || 0 : Q?.hard ? q.shiver * dare : 0; if (sh > 0) { if (!wound) bob.rotation.z = REST_BOB + sh * 0.02 * Math.sin(T * 57); cord.rotation.z = sh * 0.035 * Math.sin(T * 49); } else if (shook) cord.rotation.z = 0; shook = sh > 0;
    const awake = !!S.state.chase || !!S.flags.film_done && !S.flags.dawn; if (awake !== eyes) { eyes = awake; P.parts.open.visible = awake; P.parts.shut.visible = !awake; } moon.rotation.z = Math.sin(S.t * 0.4) * 0.07;
    const n = S.puz.cylinders?.in?.length || 0; wax.forEach((w, i) => { w.visible = i < n; if (i < n) { w.rotation.z += S.dt * 1.4; S.glow(P.pos[0] + 1.39, 1.05 + i * 0.45, P.pos[2] + 0.35, 0.42, 0.12, 0.07, 0.03); } });
  });
}
const STILL = { pull: 0, shake: 0, shiver: 0 };
const OLDSTEEL = [1.1, 1.1, 1.05];
const ease = (a, b, y) => { const t = Math.max(0, Math.min(1, (y - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How far the head pokes out of the wall, as a multiple. */
const HUNCH = 1.6;
/** The clock hunches: a bowed waist, a head pushed forward over the hall, and its hat on crooked. */
const stoop = ([x, y, z]) => { const w = y > 3.2 && y < 6 ? Math.sin((y - 3.2) / 2.8 * Math.PI) : 0, back = 0.33; return [x * (1 - 0.13 * w) + 0.2 * w, y + x * 0.13 * ease(8.45, 9.1, y), back - (back - z) * (1 + (HUNCH - 1) * ease(4.4, 6, y))]; };
/** The crystal drops of the hall's chandelier (fixtures.js draws the rest). They hang loose, so they shiver when the clock tries its hardest. */
function drops(P) {
  const hang = P.part('hang', [0, 6.9, 0], B => { for (const [R, y, n, off] of [[1.45, 0, 10, 0], [1.45 * 0.55, 0.42, 6, 0.5]]) for (let i = 0; i < n; i++) { const p = k => { const a = (k + off) * TAU / n; return [Math.sin(a) * R, Math.cos(a) * R]; }, [x, z] = p(i), [X, Z] = p(i + 1); for (let k = 1; k < 4; k++) { const t = k / 4; B.lathe('glowE', x + (X - x) * t, y - 0.04 - Math.sin(t * Math.PI) * 0.16, z + (Z - z) * t, [[0, -0.022], [0.018, 0], [0, 0.022]], 4, { color: [0.55, 0.52, 0.55] }); } } });
  let n = null, u = 99; P.update(S => { const c = S.state.clocktry, Q = S.state.second; if (Q && Q.n !== n) { n = Q.n; u = Math.max(0, S.state.t - Q.t || 0); } else u += S.dt; const k = c ? c.shiver || 0 : Q?.hard && !Q.shy ? strain(u).shiver : 0; hang.rotation.x = k * 0.02 * Math.sin(S.t * 53); hang.rotation.z = k * 0.02 * Math.sin(S.t * 47 + 1); });
}
export default { grandclock: P => bend(P, stoop, () => grandclock(P)), fo_drops: drops };
