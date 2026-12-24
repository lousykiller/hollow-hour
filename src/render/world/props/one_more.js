// What One More leaves behind (docs/STORY.md, "One More"): the wall in the cellar where it counts, and the faces its maker still had on the go.
import { TAU, clamp, mix, write, specks, whenAway, facing } from './grand_kit.js';
import { wob } from './works_kit.js';
import { eyes } from './childhood_toys.js';

const CHALK = '#e4dfcf', run = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** A block of counting. rows: what each line holds. rubbed: how much of it a sleeve has been over. */
const block = (P, id, rows, rubbed) => P.paint(id, 150, 150, (g, W, H) => {
  const z = H / (rows.length + 0.5); rows.forEach((r, i) => write(g, r.join(' '), 4 + 5 * Math.abs(wob(i, 2)), z * (i + 0.95), z * 0.74, { style: 'chalk', color: CHALK, width: 2.1, wobble: 0.55, seed: i * 7 + rows.length }));
  g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; for (let i = 0; i < rubbed; i++) { const y = H * (0.2 + 0.7 * Math.abs(wob(i, 9))); g.strokeStyle = 'rgba(0,0,0,.3)'; for (let k = 0; k < 4; k++) { g.lineWidth = 26 - k * 5; g.beginPath(); g.moveTo(10 + 30 * Math.abs(wob(i, 4)), y); g.quadraticCurveTo(W / 2, y - 22 * wob(i, 6), W - 12, y + 9 * wob(i, 8)); g.stroke(); } }
  specks(g, W, H, 90, 'rgba(0,0,0,.6)', 0.4, 1.8, 5); g.globalCompositeOperation = 'source-over';
  if (rubbed) { g.lineWidth = 22; g.strokeStyle = 'rgba(214,208,192,.13)'; g.beginPath(); g.moveTo(16, H * 0.62); g.quadraticCurveTo(W * 0.5, H * 0.48, W - 18, H * 0.6); g.stroke(); }
});

/**
 * Where it counts. Every number from one to ninety-nine, rubbed out and begun again since 1926, and never a hundred.
 * They start at the floor and are thickest at a child's height. They also go on up to the ceiling, where no child could reach: it is hung from strings.
 */
export function countwall(P) {
  const { B, w, h, d } = P, K = d / 2 - 0.012, face = 1.18, at = [0.3, face]; // at: where its forehead rests
  const lo = block(P, 'om_lo', [run(1, 7), run(8, 12), run(13, 17), run(18, 22), run(23, 26), run(27, 31), run(32, 35)], 0), hi = block(P, 'om_hi', [run(80, 84), run(85, 88), run(89, 93), run(94, 97), [98, 99], run(1, 6), [7, 8, 9]], 2);
  const big = P.paint('om_99', 84, 60, (g) => { write(g, '99', 9, 49, 42, { style: 'chalk', color: CHALK, width: 5.4, wobble: 0.6, seed: 5 }); g.strokeStyle = CHALK; g.globalAlpha = 0.75; g.lineWidth = 2.6; g.beginPath(); g.moveTo(4, 36); g.lineTo(78, 24); g.moveTo(8, 27); g.lineTo(80, 35); g.stroke(); });
  let n = 0; const put = (r, x, y, s, a, k) => B.at({ x, y, z: K - 0.0012 * (n++ % 9), rz: a }, () => B.card('decal', r, 0, 0, 0, s, s * (r === big ? 0.71 : 1), { color: [k, k * 0.98, k * 0.93] }));
  for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) { // the lower the thicker
    const y = 0.3 + j * 0.43 + 0.08 * wob(i, j), x = (i - 2.5) * w / 6 + 0.1 * wob(j, i), far = Math.hypot((x - at[0]) / 1.5, (y - face) / 1.15); if (y > h - 0.3 || far > 1.1 + 0.5 * wob(i * 3, j + 4) + (Math.abs(x - at[0] - 0.1 * j + 0.3) < 0.34 ? 9 : 0)) continue;
    const s = clamp(0.62 - 0.05 * Math.max(0, j - 3), 0.34, 0.62) * (0.9 + 0.16 * wob(i, j + 7)); put((i * 5 + j * 3) % 4 < 2 ? lo : hi, clamp(x, -w / 2 + s / 2, w / 2 - s / 2), y, s, 6 * wob(i + 2, j), 1.1 - 0.42 * clamp(far));
  }
  for (const [x, y, s, a] of [[0.98, 1.5, 0.4, -9], [-0.62, 0.92, 0.34, 12], [-0.34, 1.98, 0.46, 6], [1.2, 0.62, 0.26, -14], [-1.25, 1.42, 0.3, 4], [0.62, 2.7, 0.34, -7], [0.42, 3.42, 0.44, 11]]) put(big, x, y, s, a, 1.25);
  // where it stands: brick worn smooth by a forehead and the backs of two hands, and two clean soles in a hundred years of dust
  const worn = P.paint('om_worn', 72, 56, (g, W, H) => { const spot = (x, y, rx, ry, a) => { for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(222,208,186,${a})`; g.beginPath(); g.ellipse(x, y, rx * (1 - k * 0.17), ry * (1 - k * 0.17), 0, 0, 7); g.fill(); } }; spot(36, 20, 15, 13, 0.17); spot(17, 30, 9, 13, 0.13); spot(55, 30, 9, 13, 0.13); });
  B.card('decal', worn, at[0], face, K - 0.016, 0.42, 0.33);
  const soles = P.paint('om_soles', 64, 56, (g, W, H) => { g.fillStyle = 'rgba(196,186,166,.3)'; g.beginPath(); g.ellipse(32, 28, 31, 26, 0, 0, 7); g.fill(); specks(g, W, H, 50, 'rgba(196,186,166,.3)', 0.6, 2.4, 9); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(32 + s * 9, 20, 5.6, 9, s * 0.08, 0, 7); g.ellipse(32 + s * 8, 37, 4.6, 6, 0, 0, 7); g.fill(); } });
  B.flatCard('decal', soles, at[0], 0.014, -0.42, 0.62, 0.54);
  for (let i = 0; i < 9; i++) { const x = at[0] + 0.75 * wob(i, 3), z = K - 0.05 - 0.2 * Math.abs(wob(i, 5)); B.at({ x, y: 0.012, z, ry: 180 * wob(i), rx: 90 }, () => B.lathe('plaster', 0, 0, 0, [[0.009, 0], [0.008, 0.03 + 0.03 * Math.abs(wob(i, 7))], [0, 0.034 + 0.03 * Math.abs(wob(i, 7))]], 5, { color: [1.0, 0.98, 0.92] })); } // stubs of chalk
}

const CHINA = [1.02, 0.98, 0.9], INK = [0.05, 0.03, 0.03];
// left to right, the order he has got to them. done: how far down the paint has come. The last one is finished: she has been here longest.
const FACES = [
  { id: 'sage', done: 0.3, skin: [0.25, 0.1, 0.055], hair: [0.06, 0.035, 0.03], W: 0.1, jaw: 0.42, lips: [0.32, 0.1, 0.08], smile: -0.004, iris: [0.1, 0.05, 0.02] },
  { id: 'ivy', done: 0.45, skin: [0.72, 0.45, 0.3], hair: [0.05, 0.035, 0.07], W: 0.098, jaw: 0.5, lips: [0.5, 0.16, 0.15], smile: -0.007, iris: [0.05, 0.03, 0.04] },
  { id: 'dex', done: 0.62, skin: [0.64, 0.32, 0.18], hair: [0.36, 0.09, 0.03], W: 0.108, jaw: 0.2, lips: [0.45, 0.15, 0.11], smile: 0.012, iris: [0.06, 0.2, 0.26] },
  { id: 'milo', done: 0.8, skin: [0.5, 0.25, 0.13], hair: [0.13, 0.06, 0.03], W: 0.1, jaw: 0.44, lips: [0.42, 0.14, 0.1], smile: 0.014, iris: [0.13, 0.06, 0.02] },
  { id: 'wren', done: 1.2, skin: [0.7, 0.38, 0.23], hair: [0.36, 0.1, 0.03], W: 0.1, jaw: 0.46, lips: [0.52, 0.16, 0.13], smile: 0.01, iris: [0.08, 0.2, 0.08] },
];
/** One china face, front to -Z, the size of a real one. Hollow behind. */
function mask(b, F) {
  const { W, id } = F, H = 0.138, D = 0.082, g = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
  const skin = (x, y) => { const e = Math.sqrt(Math.max(0, 1 - (y / H) ** 2)), wide = W * (y < 0 ? 1 - F.jaw * (y / H) ** 2 * 0.6 : 1), q = clamp(1 - (x / (wide * Math.max(0.05, e))) ** 2); return -D * Math.sqrt(q) * Math.max(0.12, e ** 0.7) - 0.034 * g(x, y, 0, -0.026, 0.013, 0.026) - 0.012 * g(x, y, 0, 0.004, 0.01, 0.03) + 0.017 * (g(x, y, 0.041, 0.018, 0.022, 0.015) + g(x, y, -0.041, 0.018, 0.022, 0.015)) - 0.008 * g(x, y, 0, -0.072, 0.026, 0.012) - 0.007 * g(x, y, 0, -0.108, 0.022, 0.014); };
  const line = x => H * (1 - 2 * F.done) + (F.done > 1 ? 0 : 1.7 * x) + 0.006 * Math.sin(x * 60); // across the face, so that what is left bare is never a beard
  b.surf('porcelain', (u, v) => { const e = (v * 2 - 1) * 1.45, y = H * Math.sin(e), a = (0.5 - u) * 2, wide = W * (y < 0 ? 1 - F.jaw * (y / H) ** 2 * 0.6 : 1) * Math.max(0.05, Math.cos(e)), x = wide * Math.sin(a * 1.5); return [x, y, skin(x, y)]; }, 18, 22, { color: p => { const [x, y] = p, on = clamp((y - line(x)) / 0.012 + 0.5), red = on * 0.5 * (g(x, y, 0.05, -0.028, 0.022, 0.018) + g(x, y, -0.05, -0.028, 0.022, 0.018) + 0.7 * g(x, y, 0, -0.032, 0.014, 0.014)), k = 1 - 0.35 * clamp(Math.abs(x) / W - 0.55, 0, 0.45); return CHINA.map((c, i) => mix(mix(c, F.skin[i], on), [0.6, 0.13, 0.1][i], red) * k); } });
  const hug = (pts, r, mat, color, off = 0.002) => b.tube(mat, pts.map(([x, y, k = 1]) => [x, y, skin(x, y) - off, r * k]), 5, { color });
  for (const s of [-1, 1]) { b.pillow('soot', s * 0.041, 0.018, skin(0.041, 0.018) - 0.001, 0.043, 0.032, 0.012, { nu: 10, nv: 6, e: 1, color: [0.03, 0.02, 0.025] }); // empty, until he has chosen
    if (F.done > 0.35) hug([[s * 0.018, 0.046, 0.7], [s * 0.04, 0.056 + (id === 'dex' && s > 0 ? 0.008 : 0), 1.2], [s * 0.064, 0.047, 0.4]], id === 'dex' || id === 'milo' ? 0.0052 : 0.0036, 'velvet', F.hair); else hug([[s * 0.02, 0.048], [s * 0.042, 0.056], [s * 0.062, 0.049]], 0.0012, 'velvet', INK); }
  const lip = (y, k) => [[-0.024, y + F.smile, 0.5], [-0.01, y + k, 1], [0, y + k * 0.6, 0.9], [0.01, y + k, 1], [0.024, y + F.smile * (id === 'dex' ? 1.8 : 1), 0.5]]; if (F.done > 0.75) { hug(lip(-0.07, 0.003), 0.0042, 'lacquer', F.lips); hug(lip(-0.078, -0.002), 0.005, 'lacquer', F.lips.map(c => c * 1.2)); } else hug(lip(-0.074, 0), 0.0013, 'velvet', INK); // a mouth, or the pencil line where it goes
  const curl = (x, y, z, r, k = 1) => b.pillow('velvet', x, y, z, r * 2, r * 1.9 * k, r * 1.8, { nu: 8, nv: 6, e: 1, color: F.hair.map(c => c * (0.8 + 0.5 * Math.abs(wob(x * 90, y * 70)))) });
  if (id === 'milo') for (let i = 0; i < 17; i++) { const a = -1.45 + i * 2.9 / 16, r = i % 2 ? 1.13 : 0.98; curl(Math.sin(a) * W * 1.12 * r, 0.03 + Math.cos(a) * 0.115 * r, -0.03 - 0.02 * (i % 3), 0.026 + 0.007 * Math.abs(wob(i))); }
  if (id === 'dex') for (let i = 0; i < 6; i++) b.tube('velvet', [[-0.075 + i * 0.028, 0.092 - 0.01 * Math.abs(i - 2.5), -0.045, 0.014], [-0.06 + i * 0.03, 0.142, -0.075, 0.021], [-0.022 + i * 0.032, 0.172 + 0.008 * wob(i), -0.052, 0.013], [0.012 + i * 0.03, 0.176, -0.03, 0.002]], 6, { color: F.hair.map(c => c * (0.85 + 0.1 * i)) });
  if (id === 'ivy') { for (let i = 0; i < 9; i++) { const x = 0.088 - i * 0.022, L = i > 5 ? 0.02 : 0.05; b.tube('velvet', [[x * 0.45, 0.143, -0.02, 0.016], [x * 0.9, 0.108, skin(x * 0.8, 0.095) - 0.01, 0.017], [x * 1.05, L, skin(x * 0.8, 0.05) - 0.007, 0.004]], 5, { color: F.hair.map(c => c * (0.8 + 0.09 * i)) }); } for (const s of [-1, 1]) b.tube('velvet', [[s * 0.07, 0.12, -0.01, 0.02], [s * 0.108, 0.03, -0.012, 0.024], [s * 0.1, -0.08, -0.018, 0.017], [s * 0.094, -0.115, -0.022, 0.004]], 6, { color: F.hair }); b.tube('wood', [[-0.05, 0.13, 0, 0.004], [0.075, 0.185, -0.01, 0.003]], 5, { color: [0.7, 0.5, 0.2] }); }
  if (id === 'sage') { for (let i = 0; i < 9; i++) { const a = -0.95 + i * 1.9 / 8; curl(Math.sin(a) * W * 1.05, 0.075 + Math.cos(a) * 0.1 + 0.02 * (i % 2), 0.0, 0.03); } for (const s of [-1, 1]) b.tube('brass', Array.from({ length: 17 }, (_, i) => [s * 0.041 + Math.cos(i / 16 * TAU) * 0.031, 0.018 + Math.sin(i / 16 * TAU) * 0.031, -0.092, 0.0024]), 4, { color: [1.3, 1.1, 0.7] }); b.tube('brass', [[-0.011, 0.022, -0.092, 0.0022], [0, 0.028, -0.097, 0.0022], [0.011, 0.022, -0.092, 0.0022]], 4, { color: [1.3, 1.1, 0.7] }); b.tube('velvet', Array.from({ length: 13 }, (_, i) => { const a = -1.35 + i * 2.7 / 12; return [Math.sin(a) * W * 1.04, 0.062 + Math.cos(a) * 0.058, -0.035 - 0.03 * Math.cos(a), 0.014]; }), 7, { color: [0.04, 0.24, 0.12] }); } // the glasses first: he saw those straight away
  if (id === 'wren') { b.surf('lacquer', (u, v) => { const a = (0.5 - u) * 4.1, r = 1.12 + 0.2 * v; return [Math.sin(a) * W * r, 0.012 + Math.cos(a) * H * r * 0.98, -0.05 + 0.06 * v]; }, 20, 2, { color: [1.0, 0.72, 0.08] }); for (let i = 0; i < 7; i++) { const x = -0.06 + i * 0.02; b.tube('velvet', [[x * 0.5, 0.135, -0.025, 0.013], [x, 0.102, skin(x, 0.1) - 0.006, 0.013], [x * 1.5, 0.07, skin(clamp(x * 1.4, -0.08, 0.08), 0.06) - 0.004, 0.003]], 5, { color: F.hair.map(c => c * (0.85 + 0.08 * i)) }); }
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) curl(s * (0.1 + i * 0.013), -0.055 - i * 0.027 + 0.004 * i * i, -0.05 - 0.004 * i, 0.017 - i * 0.0012); b.tube('velvet', [[s * 0.156, -0.128, -0.066, 0.011], [s * 0.178, -0.15, -0.07, 0.002]], 5, { color: F.hair }); } for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.012, y = -0.018 + 0.009 * wob(i, 3); b.pillow('velvet', x, y, skin(x, y) - 0.0005, 0.004, 0.004, 0.002, { nu: 5, nv: 3, e: 1, color: [0.34, 0.13, 0.06] }); } }
}

/**
 * New faces, over the bench where he made the first one. Five china ones on pegs, each a little further on than the last, and you know them all.
 * Look away and he has found one of them a pair of eyes. They look at you.
 */
export function chinafaces(P) {
  const { B, w, h, d } = P, K = d / 2, gap = w / 5; let seen = 1;
  B.cut('oak', [[-w / 2 - 0.06, -0.06], [w / 2 + 0.05, -0.03], [w / 2 + 0.09, h + 0.02], [0.1, h + 0.06], [-w / 2 - 0.04, h]], K - 0.05, K - 0.01, { color: [0.36, 0.28, 0.25] });
  const list = FACES.map((F, i) => { const at = [(2 - i) * gap, h * 0.5 + 0.012 * wob(i), K - 0.085]; B.tube('brass', [[at[0], at[1] + 0.15, K - 0.05, 0.006], [at[0], at[1] + 0.155, K - 0.1, 0.006], [at[0], at[1] + 0.18, K - 0.108, 0.004]], 5, { color: [0.8, 0.6, 0.35] });
    return { f: P.part('f' + i, at, b => b.at({ rz: 3 * wob(i, 6) }, () => b.at({ s: 1.28 }, () => mask(b, F)))), e: P.part('e' + i, at, b => b.at({ rz: 3 * wob(i, 6) }, () => b.at({ s: 1.28 }, () => eyes(b, 0, 0.018, -0.07, 0.041, 0.0165, F.iris)))), yaw: 0 }; });
  whenAway(P, 1.6, () => { seen = Math.min(5, seen + 1); });
  P.update(S => { const m = S.near(5); list.forEach((q, i) => { const on = i >= 5 - seen, to = on && m ? clamp(facing(P, m), -0.6, 0.6) : 0; q.e.visible = on; q.yaw += (to - q.yaw) * (S.snap ? 1 : Math.min(1, S.dt * 1.8)); q.f.rotation.y = q.e.rotation.y = q.yaw; }); });
}
