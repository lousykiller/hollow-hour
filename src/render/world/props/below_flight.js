// The two back stairs, dressed to be read at eye height by torchlight. Everything on a flight follows the slope of the steps.
// A piece on a flight stands with its middle at y = 0 on the line of the steps; P.o.slope is how much that line climbs per metre of local X.
import { T, TAU, OAK, DARK, PINE, BLACK, label, chalk, write, specks, bibArt, plaque, jar, FILLS, ease } from './below_kit.js';
import { tinyTable } from './below_kit.js';

const F = T.flight, wob = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
const PAPER = '#a8966c', shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const drop = [0.62, 0.62, 0.62]; // paper hung on a wall: dull enough that a torch can read it
/** A moulding that runs up the slope. prof = [[d, y], ...] bottom to top, d = how far it stands off the wall. */
function run(B, mat, x0, x1, base, K, prof, color, nu = 8) {
  for (let i = 0; i < prof.length - 1; i++) { const [d0, y0] = prof[i], [d1, y1] = prof[i + 1]; B.surf(mat, (u, v) => { const x = x1 + (x0 - x1) * u; return [x, base(x) + y0 + (y1 - y0) * v, K - d0 - (d1 - d0) * v]; }, nu, 1, { color }); }
}

/** Two-colour service paint, a chair rail and a skirting that climb with the steps. Kicked, scrubbed and never done again. */
function flightwall(P) {
  const { B, w, d } = P, s = P.o.slope || 0, K = d / 2, X = w / 2, H = P.o.rail || 1.2, c = P.o.paint || [0.36, 0.43, 0.32], base = x => s * x, nu = Math.max(2, Math.ceil(w / 0.45));
  B.surf('plaster', (u, v) => { const x = X - w * u; return [x, base(x) - 0.3 + (H + 0.3) * v, K - 0.012]; }, nu, 4, { color: p => { const t = (p[1] - base(p[0])) / H, k = 0.55 + 0.5 * Math.min(1, Math.max(0, t) * 1.8) + 0.06 * Math.sin(p[0] * 5 + p[1] * 3); return shade(c, k); } });
  run(B, 'wood', -X, X, base, K, [[0.012, -0.3], [0.04, -0.3], [0.04, 0.2], [0.02, 0.27], [0.012, 0.29]], [0.5, 0.42, 0.36], nu);
  run(B, 'wood', -X, X, x => base(x) + 0.008 * Math.sin(x * 3.1), K, [[0.012, H - 0.03], [0.05, H], [0.055, H + 0.045], [0.03, H + 0.085], [0.0, H + 0.09]], [0.62, 0.5, 0.42], nu);
}

/** A crooked tie beam across the well, with things hung from it. o.hang: 'spoons' | 'shoes' | 'hooks' | 'keys' */
function stairtie(P) {
  const { B, w } = P, X = w / 2, k = wob(P.pos[2] * 10);
  B.tube('wood', [[-X, 0.03 * k, 0, 0.12], [-X * 0.4, -0.03, 0.02 * k, 0.095], [X * 0.3, 0.02 * k, -0.02, 0.105], [X, -0.02, 0, 0.13]], 6, { color: [0.52, 0.42, 0.36] });
  for (const q of [-1, 1]) B.tube('wood', [[q * X, -0.55, 0, 0.07], [q * (X - 0.45), -0.06, 0, 0.055]], 5, { color: [0.45, 0.36, 0.31] });
  const n = P.o.n ?? 5, N = [];
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.3 + 0.05 * wob(i, 3), L = 0.2 + 0.14 * Math.abs(wob(i, 5));
    N.push(P.part('h' + i, [x, -0.09, -0.03], b => { b.tube('linen', [[0, 0, 0, 0.004], [0, -L, 0, 0.004]], 3, { color: [0.4, 0.34, 0.26] });
      if (P.o.hang === 'spoons') { b.tube('iron', [[0, -L, 0, 0.008], [0, -L - 0.3, 0, 0.007]], 4, { color: [1.1, 1.1, 1.2] }); b.pillow('iron', 0, -L - 0.34, -0.01, 0.085, 0.11, 0.04, { e: 1, nu: 7, nv: 4, color: [1.2, 1.2, 1.3] }); }
      else if (P.o.hang === 'shoes') for (const q of [-1, 1]) b.at({ x: q * 0.035, y: -L - (q > 0 ? 0.05 : 0), rx: -62, ry: q * 14, s: 0.8 }, () => { b.lathe('leather', 0, 0, 0.03, [[0.026, 0], [0.034, 0.05], [0.038, 0.08], [0.028, 0.075]], 7, { color: [0.34, 0.22, 0.17] }); b.pillow('leather', 0, 0.012, -0.03, 0.062, 0.05, 0.13, { e: 0.8, nu: 7, nv: 4, color: [0.34, 0.22, 0.17] }); });
      else if (P.o.hang === 'keys') { b.tube('iron', [[0, -L, 0, 0.007], [0, -L - 0.14, 0, 0.007]], 4, { color: [1, 0.9, 0.8] }); b.box('iron', 0, -L - 0.14, -0.004, 0.045, -L - 0.1, 0.004, { color: [1, 0.9, 0.8] }); b.tube('iron', Array.from({ length: 8 }, (_, j) => { const a = j / 7 * TAU; return [Math.sin(a) * 0.028, -L + 0.02 + Math.cos(a) * 0.028, 0, 0.006]; }), 4, { color: [1, 0.9, 0.8] }); }
      else { b.tube('iron', [[0, -L, 0, 0.012], [0, -L - 0.1, 0.0, 0.014], [0, -L - 0.17, -0.04, 0.013], [0, -L - 0.15, -0.09, 0.009], [0, -L - 0.09, -0.1, 0.002]], 5, { color: [1.0, 0.95, 0.95] }); } })); }
  P.update(S => N.forEach((m, i) => { m.rotation.z = 0.035 * Math.sin(S.t * (0.9 + 0.13 * i) + i * 2) * (S.reduceFlash ? 0.4 : 1); }));
}

/** One hung coat, its peg at the origin, falling to -len. Shoulders, lapels, buttons, sleeves with nobody's hands in them. */
function coat(b, len, wid, c, o = {}) {
  const dk = shade(c, 0.45), prof = t => t < 0.07 ? 0.3 : t < 0.2 ? 0.3 + (t - 0.07) * 5.4 : 1 - 0.14 * Math.sin((t - 0.2) * 5) + 0.22 * Math.max(0, t - 0.5);
  b.surf('velvet', (u, v) => { const a = u * TAU, t = 1 - v, r = prof(t) * wid / 2, f = 1 + 0.09 * t * Math.sin(a * 7 + len * 9); return [Math.sin(a) * r * f, -0.04 - t * (len - 0.04) - 0.025 * Math.sin(a * 3 + 1) * t, 0.05 + Math.cos(a) * (0.035 + 0.05 * t) * f - 0.055]; }, 22, 9, { color: p => shade(c, 0.62 + 0.3 * Math.sin(p[0] * 46 + p[1] * 3) + 0.18 * (p[1] / len + 1)) });
  b.surf('velvet', (u, v) => { const t = 1 - v; return [0.014 - 0.028 * u, -0.1 - t * (len - 0.16), -0.045 - 0.05 * t - 0.008]; }, 1, 5, { color: dk }); // the opening
  for (const s of [-1, 1]) { b.cut('velvet', [[s * 0.012, -0.36 * len], [s * 0.085, -0.17], [s * 0.11, -0.12], [s * 0.05, -0.05], [s * 0.012, -0.09]], -0.078, -0.07, { color: shade(c, 0.72) });
    const a = o.arm ?? 0.78, x = wid * 0.5; b.tube('velvet', [[s * x * 0.72, -0.13, -0.01, 0.05], [s * x * 1.02, -0.26, -0.015, 0.05], [s * x * 1.1, -len * a * 0.6 - 0.1, -0.04, 0.043], [s * x * 1.02, -len * a - 0.06, -0.06, 0.05]], 7, { color: shade(c, 0.9) }); b.tube('velvet', [[s * x * 1.02, -len * a - 0.05, -0.06, 0.054], [s * x * 1.01, -len * a - 0.12, -0.062, 0.056]], 7, { color: dk }); }
  for (let i = 0; i < (o.buttons ?? 4); i++) b.pillow('brass', 0.03, -0.4 * len - i * len * 0.12, -0.085 - 0.02 * i / 4, 0.024, 0.024, 0.014, { e: 1, nu: 6, nv: 3 });
  b.tube('iron', [[0, 0.02, 0.06, 0.012], [0, 0.0, -0.02, 0.011], [0, 0.03, -0.05, 0.014]], 5, { color: BLACK });
  if (o.apron) b.surf('velvet', (u, v) => { const t = 1 - v, x = (0.5 - u) * wid * (0.62 + 0.3 * t); return [x, -0.36 * len - t * 0.56 * len, -0.088 - 0.03 * t - 0.01 * Math.sin(u * 19)]; }, 8, 4, { color: p => shade([0.34, 0.32, 0.29], 0.8 + 0.25 * Math.sin(p[0] * 50)) });
}
/** The servants' coats, each on its own peg, climbing with the stair. Nanny Nettle's needs a peg nobody else can reach. The last is new, small, and has a card already. */
function coatrow(P) {
  const { B, w, d } = P, s = P.o.slope || 0, K = d / 2, n = 5, M = [];
  const C = [{ c: [0.27, 0.25, 0.21], len: 0.78, wid: 0.5, up: 2.02 }, { c: [0.085, 0.1, 0.17], len: 0.8, wid: 0.4, up: 2.0, buttons: 6 }, { c: [0.14, 0.18, 0.12], len: 0.8, wid: 0.44, up: 2.02 }, { c: [0.075, 0.07, 0.09], len: 1.42, wid: 0.36, up: 2.62, arm: 0.96, buttons: 8, apron: 1 }, { c: [0.3, 0.05, 0.05], len: 0.46, wid: 0.29, up: 1.66, buttons: 3 }];
  for (let i = 0; i < n; i++) { const o = C[i], x = (P.o.flip ? -1 : 1) * (i - (n - 1) / 2) * (w / n), y = s * x + o.up;
    B.at({ x, y, rz: 2 * wob(i) }, () => { B.bevel('wood', -0.17, -0.05, K - 0.035, 0.17, 0.1, K - 0.004, 0.01, { color: DARK, skip: 'Z' }); B.card('paint', label(P, 'coat' + i, F.coats[i], 80, 24, { bg: i === 4 ? '#c8b98e' : '#9a8a62', size: 14, width: 2 }), 0, 0.062, K - 0.04, 0.25, 0.075); });
    M.push(P.part('coat' + i, [x, y, K - 0.1], b => coat(b, o.len, o.wid, o.c, o))); }
  // under the tall coat, a pair of narrow shoes on the tread, toes to the wall
  P.update(S => { const near = S.near(2.2); const k = ease(P, 'k', near ? 0 : 1, S, near ? 9 : 0.7); M.forEach((m, i) => { m.rotation.z = k * 0.018 * Math.sin(S.t * 0.8 + i * 1.7); }); const b = 1 + k * 0.035 * Math.sin(S.t * 1.15); M[3].scale.set(b, 1, 1 + (b - 1) * 2.2); }); // somebody in there breathes, and holds it when you come close
}

/** Heights of the children, each with a year. Next to them somebody kept measuring Nanny. */
function heightchart(P) {
  const { B, w, h, d } = P, K = d / 2 - 0.045, W0 = 112, H0 = 336, art = P.paint('b_chart', W0, H0, (g, W, H) => { g.fillStyle = '#8f7f5a'; g.fillRect(0, 0, W, H); specks(g, W, H, 26, 'rgba(60,36,14,.2)', 2, 16, 5); g.strokeStyle = 'rgba(40,24,12,.9)'; g.lineWidth = 2;
    const Y = m => H - (m - 1.0) / 1.75 * H; for (let i = 0; i <= 35; i++) { const y = H - i / 35 * H; g.beginPath(); g.moveTo(0, y); g.lineTo(i % 5 ? 6 : 13, y); g.stroke(); }
    F.kids.forEach(([n, m], i) => { g.strokeStyle = '#3a1410'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(17, Y(m)); g.lineTo(56, Y(m) - 1); g.stroke(); write(g, n, 18, Y(m) - 3, 11, { color: '#2a1410', width: 1.8, seed: i + 4 }); });
    g.strokeStyle = '#10162a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(60, 0); g.lineTo(60, H); g.stroke(); write(g, F.tall, 64, Y(1.12), 10, { color: '#10162a', width: 1.8 });
    F.nanny.forEach(([n, m], i) => { g.strokeStyle = '#10162a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(63, Y(m)); g.lineTo(109, Y(m)); g.stroke(); write(g, n, 70, Y(m) - 3, 12, { color: '#10162a', width: 2, seed: i + 9 }); }); });
  B.bevel('wood', -w / 2 - 0.035, 0, K - 0.03, w / 2 + 0.035, h, K, 0.01, { color: DARK, skip: 'Z' }); B.card('paint', art, 0, h / 2, K - 0.034, w, h - 0.05, { color: [0.8, 0.8, 0.8] });
  B.tube('iron', [[0.12, h + 0.02, K, 0.008], [0.12, h + 0.3, K - 0.004, 0.006]], 4, { color: BLACK }); B.card('decal', P.paint('b_chartup', 64, 48, g => { g.strokeStyle = '#141a2c'; g.lineWidth = 4; g.beginPath(); g.moveTo(6, 30); g.lineTo(58, 28); g.stroke(); write(g, F.over, 32, 22, 15, { align: 'center', color: '#141a2c', width: 2.6 }); }), 0.12, h + 0.34, K - 0.012, 0.26, 0.195); // she went off the top
  B.at({ x: -0.2, y: h - 0.02, z: K - 0.05, rz: 70 }, () => B.tube('wood', [[0, 0, 0, 0.007], [0.13, 0, 0, 0.007], [0.15, 0, 0, 0.001]], 5, { color: PINE })); // the pencil, on a string
}

/** A big picture has been taken down. The one that replaced it is hung for people half your height, and lit for them too. */
function lowportrait(P) {
  const { B, d } = P, K = d / 2, art = P.paint('b_founder', 128, 160, (g, W, H) => { const E = (x, y, a, b, c, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fill(); };
    const bg = g.createRadialGradient(W * 0.6, H * 0.4, 8, W / 2, H / 2, W * 0.95); bg.addColorStop(0, '#5a5236'); bg.addColorStop(1, '#171712'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    E(64, 158, 50, 52, '#1c2230'); g.fillStyle = '#8c8468'; g.beginPath(); g.moveTo(46, 112); g.lineTo(64, 150); g.lineTo(82, 112); g.fill(); g.fillStyle = '#5a1a1a'; g.beginPath(); g.moveTo(50, 112); g.lineTo(78, 124); g.lineTo(78, 110); g.lineTo(50, 124); g.fill();
    for (const s of [-1, 1]) { E(64 + s * 29, 44, 20, 23, '#4d4238', s * 0.3); E(64 + s * 29, 46, 13, 16, '#8a5f52', s * 0.3); } E(64, 78, 30, 32, '#6a5c4c'); E(66, 96, 17, 15, '#85755f'); E(67, 91, 5.5, 4, '#2a1512');
    for (const s of [-1, 1]) { E(64 + s * 13, 74, 5.2, 6.4, '#0c0a0a'); E(65.5 + s * 13, 72, 1.7, 1.9, '#d8cfae'); g.strokeStyle = 'rgba(190,175,140,.7)'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(66 + s * 12, 95 + i * 3); g.lineTo(66 + s * 38, 88 + i * 8); g.stroke(); } }
    g.strokeStyle = '#a8883e'; g.lineWidth = 2; g.beginPath(); g.arc(77, 74, 9.5, 0, 7); g.moveTo(86, 78); g.quadraticCurveTo(96, 110, 88, 132); g.stroke(); specks(g, W, H, 30, 'rgba(0,0,0,.25)', 0.5, 3, 8); }); // a gentleman with an eyeglass
  // the pale patch, four nails, and the cobweb of cracks a heavy frame leaves
  B.quad('plaster', [0.45, 1.36, K - 0.006], [-0.9, 0, 0], [0, 1.12, 0], { color: [0.95, 0.9, 0.78], cell: 0.4 }); for (const [x, y] of [[-0.4, 2.42], [0.4, 2.4]]) B.tube('iron', [[x, y, K, 0.009], [x, y + 0.012, K - 0.05, 0.007]], 5, { color: BLACK }); B.at({ rz: -3 }, () => B.card('paint', label(P, 'moved', F.moved, 176, 44, { bg: '#8f7f58', size: 11, width: 1.8 }), 0.02, 1.86, K - 0.012, 0.56, 0.14));
  const y = 0.62, w = 0.32, h = 0.4; B.cut('wood', [[-w * 0.66, y - h * 0.62], [w * 0.64, y - h * 0.66], [w * 0.68, y + h * 0.6], [w * 0.2, y + h * 0.66], [0, y + h * 0.78], [-w * 0.2, y + h * 0.66], [-w * 0.67, y + h * 0.63]], K - 0.075, K - 0.03, { color: [0.95, 0.62, 0.36], holes: [[[-w * 0.47, y - h * 0.48], [w * 0.47, y - h * 0.48], [w * 0.47, y + h * 0.48], [-w * 0.47, y + h * 0.48]]] }); B.card('paint', art, 0, y, K - 0.045, w * 0.98, h);
  for (const [x, yy] of [[-0.21, 0.36], [0.21, 0.35], [-0.21, 0.87], [0.21, 0.86]]) B.pillow('brass', x, yy, K - 0.075, 0.05, 0.05, 0.03, { e: 1, nu: 7, nv: 4 });
  plaque(B, label(P, 'mfound', F.mouse, 96, 20, { bg: '#9c8244', edge: 0, size: 9, width: 1.5 }), 0, 0.3, K - 0.05, 0.25, 0.052);
  B.tube('brass', [[0, 0.98, K - 0.03, 0.007], [0, 1.03, K - 0.1, 0.007], [0, 1.0, K - 0.16, 0.007]], 5); B.at({ y: 0.99, z: K - 0.16, rz: 90 }, () => B.lathe('brass', 0, -0.07, 0, [[0.018, 0], [0.024, 0.02], [0.024, 0.12], [0.018, 0.14]], 8)); B.box('glowA', -0.06, 0.966, K - 0.168, 0.06, 0.969, K - 0.152, { color: [1.5, 0.95, 0.4] });
  P.lamp(0, 0.9, K - 0.34, [1, 0.62, 0.3], 0.5, 1.9, 0); P.halo(0, 0.95, K - 0.16, 0.3, 'base', 0.35);
}

/** Three little shelves that climb with the steps, and what the staff put by. */
function stairjars(P) {
  const { B, w, d } = P, s = P.o.slope || 0, K = d / 2, set = F[P.o.set || 'upJars'], grim = P.o.set === 'downJars', n = 3, N = [];
  for (let i = 0; i < n; i++) { const x = (P.o.flip ? -1 : 1) * (i - 1) * (w / n), y = s * x + 1.42; B.at({ x, y, rz: 2.4 * wob(i, 2) }, () => {
    B.bevel('wood', -w / n * 0.43, -0.03, -K, w / n * 0.43, 0, K, 0.008, { color: OAK, skip: 'Z' }); for (const q of [-1, 1]) B.cut('wood', [[-K, -0.03], [K, -0.03], [K, -0.2], [K - 0.03, -0.17], [-0.0, -0.07]].map(([a, b]) => [a, b]), 0, 0.02, { color: DARK }), void q; for (const q of [-1, 1]) B.tube('wood', [[q * 0.17, -0.2, K - 0.01, 0.014], [q * 0.17, -0.03, -K + 0.05, 0.014]], 5, { color: DARK });
    for (let j = 0; j < 2; j++) { const k = i * 2 + j, t = set[k], r = 0.078 + 0.012 * wob(k), h = 0.23 + 0.04 * wob(k, 7), X = (j - 0.5) * 0.23, rect = label(P, 'sj' + (P.o.set || '') + k, t, 72, 44, { bg: PAPER, size: t.length > 9 ? 9 : 12, width: 1.9 });
      if (grim && k === 5) { // the last one has been opened from inside
        B.lathe('glass', X, 0, 0, [[r * 0.8, 0.004], [r, h * 0.1], [r * 0.95, h * 0.34]], 8, { color: [0.1, 0.13, 0.14] }); for (let q = 0; q < 5; q++) B.at({ x: X + 0.05 * wob(q, 3) - 0.02, y: 0.004, z: -0.05 + 0.03 * wob(q, 4), ry: q * 70 }, () => B.cut('glass', [[0, 0], [0.045, 0.01], [0.02, 0.05]], 0, 0.003, { color: [0.12, 0.16, 0.17] })); B.card('paint', rect, X, h * 0.2, -r - 0.004, r * 1.72, r * 1.08);
        for (let q = 0; q < 6; q++) B.pillow('leather', X - 0.05 - q * 0.004, -0.06 - q * 0.075, -K - 0.006, 0.022, 0.05 - q * 0.004, 0.008, { e: 1, nu: 6, nv: 3, color: [0.16, 0.2, 0.12] }); continue; }
      jar(B, X, 0, 0, r, h, shade(grim ? [[0.5, 0.26, 0.08], [0.3, 0.34, 0.12], [0.38, 0.06, 0.05], [0.4, 0.38, 0.26], [0.1, 0.12, 0.13]][k] : FILLS[(k * 3 + 1) % 7], grim ? 0.7 : 0.3), rect, { lid: grim ? [0.3, 0.25, 0.18] : [0.25, 0.1, 0.085], seg: 9 });
      if (grim && k >= 2) { const e = P.part('eye' + k, [X + 0.03, h * 0.68, -r * 0.97], b => { b.pillow('porcelain', 0, 0, 0, 0.044, 0.044, 0.02, { e: 1, nu: 8, nv: 5, color: [0.5, 0.47, 0.36] }); b.pillow('velvet', 0, 0, -0.009, 0.019, 0.021, 0.008, { e: 1, nu: 7, nv: 4, color: [0.02, 0.02, 0.02] }); }); N.push(e); } } }); }
  if (N.length) P.update(S => { const a = P.ry * Math.PI / 180, dx = S.me.x - P.pos[0], dz = S.me.z - P.pos[2], lx = dx * Math.cos(a) - dz * Math.sin(a); const g = Math.max(-0.7, Math.min(0.7, lx * 0.4)), v = ease(P, 'g', g, S, 2.5); N.forEach((e, i) => { e.rotation.y = -v; e.position.x = (e.x0 ??= e.position.x) + v * 0.02; e.scale.y = (S.t * 0.31 + i * 0.37) % 1 > 0.965 ? 0.15 : 1; }); }); // potato eyes. Probably
}

/** The bell wire: cranks, a bell for every name, and one that keeps shivering. o.cut: the run ends torn off, its bell gagged. */
function bellwire(P) {
  const { B, w, d } = P, s = P.o.slope || 0, K = d / 2, up = P.o.up || 2.3, dir = P.o.flip ? -1 : 1, n = Math.max(2, Math.round(w / 1.35)), at = i => dir * (i / n - 0.5) * w, y = x => s * x + up, last = P.o.cut ? n - 1 : n, names = P.o.names || F.bells;
  for (const q of [0, 0.045]) for (let i = 0; i < last; i++) { const a = at(i), b = at(i + 1), sag = 0.05 + q; B.tube('iron', [0, 0.25, 0.5, 0.75, 1].map(t => [a + (b - a) * t, y(a) + (y(b) - y(a)) * t - q - sag * 4 * t * (1 - t), K - 0.05, 0.0045]), 3, { color: [1.1, 0.85, 0.7] }); }
  if (P.o.cut) { const a = at(last); B.tube('iron', [[a, y(a), K - 0.05, 0.0045], [a + dir * 0.18, y(a) - 0.16, K - 0.06, 0.0045], [a + dir * 0.2, y(a) - 0.5, K - 0.09, 0.004], [a + dir * 0.12, y(a) - 0.72, K - 0.05, 0.004], [a + dir * 0.17, y(a) - 0.78, K - 0.03, 0.002]], 3, { color: [1.1, 0.85, 0.7] }); }
  const M = []; for (let i = 0; i <= last; i++) { const x = at(i); B.bevel('wood', x - 0.05, y(x) - 0.07, K - 0.03, x + 0.05, y(x) + 0.06, K, 0.008, { color: DARK, skip: 'Z' }); B.cut('iron', [[x - 0.035, y(x) - 0.02], [x + 0.035, y(x) - 0.045], [x + 0.01, y(x) + 0.035]], K - 0.052, K - 0.044, { color: [1.0, 0.9, 0.8] });
    if (i === last || i >= names.length) continue; const m = x + dir * w / n * 0.5, my = y(m) + 0.02, gag = P.o.cut && i >= last - 1; B.bevel('wood', m - 0.12, my - 0.03, K - 0.025, m + 0.12, my + 0.05, K, 0.008, { color: DARK, skip: 'Z' }); B.card('paint', label(P, 'bw' + names[i], names[i], 80, 22, { bg: '#9a8a62', size: 11, width: 1.8 }), m, my + 0.012, K - 0.028, 0.22, 0.06);
    M.push(P.part('bell' + i, [m, my - 0.03, K - 0.09], b => { b.tube('iron', [[0, 0.03, 0.08, 0.006], [0, 0.05, 0.02, 0.006], [0.02, 0.01, 0, 0.006], [0, -0.03, 0, 0.006]], 4, { color: [0.9, 0.85, 0.85] }); b.lathe('brass', 0, -0.15, 0, [[0.062, 0], [0.05, 0.02], [0.036, 0.06], [0.03, 0.1], [0.014, 0.12], [0, 0.123]], 10); b.pillow('iron', 0, -0.155, 0, 0.024, 0.03, 0.024, { e: 1, nu: 6, nv: 4, color: BLACK });
      if (gag) { b.pillow('linen', 0, -0.11, 0, 0.17, 0.15, 0.17, { e: 0.8, nu: 10, nv: 6, color: p => shade([0.42, 0.36, 0.27], 0.8 + 0.3 * Math.sin(p[0] * 90 + p[1] * 60)) }); b.tube('leather', Array.from({ length: 9 }, (_, j) => { const a = j / 8 * TAU; return [Math.sin(a) * 0.062, -0.055, Math.cos(a) * 0.062, 0.009]; }), 4, { color: [0.3, 0.2, 0.14] }); } })); }
  const who = P.o.ring ?? 1; P.update(S => M.forEach((m, i) => { const q = (S.t * 0.11 + i * 0.31) % 1, on = i === who ? Math.max(0, 1 - q * 5) : 0; m.rotation.z = on * 0.3 * Math.sin(S.t * 13) + 0.012 * Math.sin(S.t + i); })); // someone, somewhere, is still pulling
}

/** A row of bibs that get smaller as you go down. The last peg has a card and no bib yet. */
function bibrow(P) {
  const { B, w, d } = P, s = P.o.slope || 0, K = d / 2, n = 5, dir = P.o.flip ? -1 : 1, M = [];
  for (let i = 0; i < n; i++) { const x = dir * (i - 2) * (w / n), y = s * x + 1.86 - i * 0.07, z = 1.25 - i * 0.17; B.bevel('wood', x - 0.13, y - 0.03, K - 0.03, x + 0.13, y + 0.09, K, 0.01, { color: DARK, skip: 'Z' }); B.card('paint', label(P, 'bib' + i, F.bibs[i], 64, 22, { bg: i === 4 ? '#c8b98e' : '#94845c', size: 14, width: 2.2 }), x, y + 0.045, K - 0.034, 0.2, 0.069); B.tube('wood', [[x, y - 0.01, K - 0.02, 0.012], [x, y, K - 0.09, 0.016]], 6, { color: PINE });
    if (i < 4) M.push(P.part('bib' + i, [x, y, K - 0.07], b => { b.tube('linen', [[-0.09 * z, -0.1 * z, 0, 0.005], [0, 0.0, 0, 0.005], [0.09 * z, -0.1 * z, 0, 0.005]], 3, { color: [0.4, 0.34, 0.26] }); b.card('decal', bibArt(P), 0, -0.1 * z - 0.17 * z, 0, 0.28 * z, 0.34 * z, { color: [0.4, 0.38, 0.34], curl: 0.02 }); })); }
  P.update(S => M.forEach((m, i) => { m.rotation.z = 0.02 * Math.sin(S.t * 0.7 + i * 1.3); }));
}

/** A hole in the plaster at eye height with someone home: an armchair, a candle, wallpaper, and a rat in a dressing gown who would like you to move along. */
function ratnook(P) {
  const { B, w, h, d } = P, K = d / 2, W2 = w / 2, H2 = h / 2, edge = (k, j) => Array.from({ length: 23 }, (_, i) => { const a = i / 23 * TAU, r = 1 + 0.17 * wob(i, j) + 0.06 * Math.sin(a * 3); return [Math.cos(a) * W2 * k * r, Math.sin(a) * H2 * k * r]; });
  const art = P.paint('b_ratroom', 176, 128, (g, W, H) => { g.fillStyle = '#3a2416'; g.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#4a2a1c' : '#5a3822'; g.fillRect(i * 15, 0, 15, 92); } g.fillStyle = 'rgba(230,170,90,.35)'; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc((i % 12) * 15 + 7, 18 + Math.floor(i / 12) * 34 + (i % 2) * 14, 2.4, 0, 7); g.fill(); }
    g.fillStyle = '#2a170d'; g.fillRect(0, 92, W, 40); g.fillStyle = '#7a2a22'; g.beginPath(); g.ellipse(88, 112, 62, 11, 0, 0, 7); g.fill(); g.strokeStyle = '#c08a3c'; g.lineWidth = 2; g.beginPath(); g.ellipse(88, 112, 52, 8, 0, 0, 7); g.stroke();
    g.fillStyle = '#23301f'; g.beginPath(); g.roundRect(48, 34, 58, 66, 16); g.fill(); g.fillStyle = '#31432b'; g.beginPath(); g.roundRect(40, 66, 18, 36, 8); g.roundRect(96, 66, 18, 36, 8); g.fill(); // his chair
    const q = g.createRadialGradient(142, 52, 2, 142, 52, 64); q.addColorStop(0, 'rgba(255,214,130,1)'); q.addColorStop(0.2, 'rgba(255,170,70,.65)'); q.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = '#8c7a5a'; g.fillRect(130, 80, 26, 22); g.fillStyle = '#d8c89c'; g.fillRect(139, 60, 6, 20); // a matchbox and a birthday candle
    g.fillStyle = '#16100c'; g.fillRect(12, 20, 24, 30); g.fillStyle = '#a8946a'; g.fillRect(15, 23, 18, 24); g.fillStyle = '#4a3c30'; g.beginPath(); g.ellipse(24, 37, 6, 8, 0, 0, 7); g.arc(18, 29, 4, 0, 7); g.arc(30, 29, 4, 0, 7); g.fill(); });
  B.card('glowPaint', art, 0, 0, K - 0.014, w * 0.94, h * 0.92, { color: [0.95, 0.8, 0.62] });
  B.cut('plaster', edge(1.16, 2), K - 0.05, K - 0.001, { color: p => shade([0.5, 0.42, 0.32], 0.7 + 0.3 * wob(Math.round(p[0] * 40), 3)), holes: [edge(0.86, 5)] }); for (let i = 0; i < 4; i++) B.tube('wood', [[-W2 * 0.98, -H2 * 0.62 + i * H2 * 0.42 + 0.01 * wob(i), K - 0.035, 0.008], [-W2 * (0.52 - 0.1 * wob(i, 2)), -H2 * 0.6 + i * H2 * 0.42, K - 0.04, 0.007]], 4, { color: PINE }); // broken laths
  B.bevel('wood', -W2 * 0.7, -H2 * 1.08, K - 0.12, W2 * 0.7, -H2 * 0.98, K, 0.006, { color: OAK }); plaque(B, label(P, 'ratplate', F.rat, 112, 24, { bg: '#a88c48', edge: 0, size: 12, width: 1.9 }), 0, -H2 * 1.4, K - 0.03, 0.27, 0.058);
  for (const q of [-1, 1]) B.tube('wood', [[-W2 * 0.86 + q * 0.03, -0.62, K - 0.05, 0.006], [-W2 * 0.5 + q * 0.028, -H2 * 1.0, K - 0.11, 0.006]], 4, { color: PINE }); for (let i = 0; i < 9; i++) { const t = i / 8.5; B.tube('wood', [[-W2 * 0.86 + W2 * 0.36 * t - 0.035, -0.6 + (0.62 - H2) * t, K - 0.05 - 0.06 * t, 0.004], [-W2 * 0.86 + W2 * 0.36 * t + 0.035, -0.6 + (0.62 - H2) * t, K - 0.05 - 0.06 * t, 0.004]], 3, { color: PINE }); } // the way up from the handrail: matchsticks
  B.lathe('porcelain', W2 * 0.45, -H2 * 0.98, K - 0.08, [[0.01, 0], [0.015, 0.024], [0.012, 0.024], [0, 0.006]], 7, { color: [0.6, 0.6, 0.66] });
  const rat = P.part('rat', [-0.02, -0.02, K - 0.024], b => { const g = [0.2, 0.17, 0.15], gown = [0.32, 0.07, 0.08]; b.pillow('velvet', 0, -0.075, 0, 0.13, 0.15, 0.03, { e: 0.9, nu: 10, nv: 6, color: gown }); b.cut('velvet', [[-0.035, -0.005], [0, -0.075], [0.035, -0.005]], -0.022, -0.016, { color: [0.45, 0.4, 0.3], sides: false }); b.pillow('velvet', 0, 0.025, -0.008, 0.075, 0.07, 0.04, { e: 1, nu: 10, nv: 7, color: g }); b.pillow('velvet', 0.012, 0.008, -0.03, 0.036, 0.034, 0.036, { e: 1, nu: 8, nv: 5, color: shade(g, 1.35) }); b.pillow('velvet', 0.014, 0.014, -0.049, 0.011, 0.009, 0.008, { e: 1, nu: 5, nv: 3, color: [0.5, 0.2, 0.18] });
    for (const q of [-1, 1]) { b.pillow('velvet', q * 0.036, 0.062, 0, 0.042, 0.046, 0.014, { e: 1, nu: 8, nv: 5, color: shade(g, 1.2) }); b.pillow('velvet', q * 0.036, 0.061, -0.006, 0.025, 0.028, 0.008, { e: 1, nu: 7, nv: 4, color: [0.42, 0.2, 0.18] }); b.pillow('glowA', q * 0.018 + 0.004, 0.032, -0.026, 0.0115, 0.0125, 0.008, { e: 1, nu: 6, nv: 4, color: [1.3, 0.7, 0.2] }); b.tube('linen', [[0.012, 0.01, -0.044, 0.0012], [q * 0.05 + 0.012, 0.018, -0.04, 0.0008]], 3, { color: [0.6, 0.55, 0.45] }); } });
  P.lamp(0.08, 0.04, K - 0.3, [1, 0.58, 0.26], 0.8, 2.6, 0); P.halo(0.09, 0.03, K - 0.08, 0.5, 'base', 0.4);
  P.update(S => { const n = S.near(1.7), a = ease(P, 'a', n ? 1 : 0, S, n ? 14 : 0.9), peek = n ? 0.12 * Math.max(0, Math.sin(S.t * 0.9)) : 0; rat.position.y = -0.02 - 0.1 * (a - peek); rat.rotation.z = (1 - a) * 0.05 * Math.sin(S.t * 0.8); rat.position.z = K - 0.024 + 0.012 * a; S.glow(P.pos[0], P.pos[1] + 0.03, P.pos[2], 0.4, 0.22, 0.12, 0.04); }); // he ducks behind the ledge, then one look
}

/** Four fingers down the plaster, again and again, each lower than the last. At the bottom, what did it. */
function lowmarks(P) {
  const { B, w, d } = P, s = P.o.slope || 0, K = d / 2, dir = P.o.flip ? -1 : 1, art = v => P.paint('b_claw' + v, 88, 176, (g, W, H) => { g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = 14 + i * 19 + 3 * wob(i, v), y0 = 16 + Math.abs(i - 1.4) * 9, L = H - 30 - Math.abs(wob(i, v + 3)) * 46; const path = () => { g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + 5 * wob(i, v + 1), H * 0.4, x - 6 + 8 * wob(i, v + 2), H * 0.6, x + 7 * wob(i, v + 4), L); g.stroke(); }; g.strokeStyle = '#120c0a'; g.lineWidth = 8.5; path(); g.strokeStyle = '#a8926c'; g.lineWidth = 3.4; g.translate(1.6, 1); path(); g.translate(-1.6, -1); g.fillStyle = '#7d6b50'; for (let k = 0; k < 4; k++) g.fillRect(x - 6 + 12 * Math.abs(wob(k, i + v)), y0 + (L - y0) * (0.2 + k * 0.22), 3, 3); } });
  const ups = [1.62, 1.5, 1.34, 1.12, 0.84, 0.56, 0.3], n = ups.length; ups.forEach((u, i) => { const x = dir * (i - (n - 1) / 2) * (w / n), k = 1 - i * 0.085; B.at({ x, y: s * x + u, z: K - (u < 1.32 && u > 1.0 ? 0.066 : 0.02) , rz: dir * (-14 - i * 5) }, () => B.card('decal', art(i % 3), 0, 0, 0, 0.27 * k, 0.54 * k)); });
  const x = dir * 3 * (w / n) + dir * 0.17; B.at({ x, y: s * x + 0.22, z: K - 0.02, rx: 58, rz: 12 }, () => { B.pillow('iron', 0, 0.02, 0, 0.034, 0.05, 0.014, { e: 1, nu: 7, nv: 4, color: [1.5, 1.5, 1.6] }); B.tube('iron', [[0, 0.03, 0, 0.005], [0, 0.17, 0.0, 0.006]], 5, { color: [1.5, 1.5, 1.6] }); }); // a teaspoon, still stuck in the wall
}

/** Damp has come through over the cellar arch in the shape of a very large cook, bending to look under it. Two nails make the eyes. */
function dampcook(P) {
  const { B, w, h, d } = P, K = d / 2, art = P.paint('b_damp', 208, 288, (g, W, H) => {
    const body = () => { g.beginPath(); g.moveTo(78, 74); g.bezierCurveTo(40, 84, 14, 120, 12, 176); g.bezierCurveTo(10, 220, 6, 250, 14, 284); g.lineTo(32, 284); g.bezierCurveTo(30, 250, 34, 214, 50, 186); g.bezierCurveTo(60, 206, 76, 214, 104, 214); g.bezierCurveTo(134, 214, 150, 204, 160, 184); g.bezierCurveTo(176, 212, 180, 250, 178, 284); g.lineTo(196, 284); g.bezierCurveTo(204, 244, 200, 216, 198, 176); g.bezierCurveTo(194, 118, 172, 84, 132, 74); g.closePath(); }, head = () => { g.beginPath(); g.ellipse(105, 62, 25, 27, 0, 0, 7); }, pot = () => { g.beginPath(); g.moveTo(68, 52); g.lineTo(74, 10); g.quadraticCurveTo(105, 2, 138, 9); g.lineTo(144, 51); g.quadraticCurveTo(105, 62, 68, 52); g.closePath(); g.rect(142, 24, 26, 7); };
    for (const [k, c, lw] of [[0, '#17130f', 11], [1, '#5a4a34', 6], [2, '#241d16', 0]]) for (const f of [body, head, pot]) { f(); if (lw) { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } else { g.fillStyle = c; g.fill(); } }
    g.strokeStyle = '#3d3224'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(104, 148, 70 - i * 9, 56 - i * 7, 0.1 * wob(i), 0.4 + i * 0.3, 4.4 + i * 0.2); g.stroke(); } // tide lines
    g.lineCap = 'round'; for (const [x, s] of [[22, -1], [187, 1]]) for (let i = 0; i < 4; i++) { g.strokeStyle = '#1d1712'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 262); g.lineTo(x - s * (4 + i * 6) + s * 9, 286 - i * 2); g.stroke(); } g.strokeStyle = '#1d1712'; for (let i = 0; i < 9; i++) { g.lineWidth = 1.5 + 1.5 * Math.abs(wob(i)); const x = 60 + i * 11; g.beginPath(); g.moveTo(x, 206); g.lineTo(x + 2 * wob(i, 2), 222 + 22 * Math.abs(wob(i, 5))); g.stroke(); } });
  B.surf('decal', (u, v) => [w / 2 - w * u, h * v, K - 0.012], 4, 8, { color: [0.75, 0.75, 0.75], uv: (u, v) => [art[0] + (art[2] - art[0]) * u, art[1] + (art[3] - art[1]) * v] });
  const X = x => w / 2 - x / 208 * w, Y = y => h * (1 - y / 288); for (const x of [95, 115]) { B.tube('iron', [[X(x), Y(62), K, 0.02], [X(x), Y(61), K - 0.05, 0.018]], 7, { color: BLACK }); B.pillow('iron', X(x), Y(61), K - 0.055, 0.075, 0.075, 0.035, { e: 1, nu: 9, nv: 5, color: [2.4, 2.4, 2.6] }); }
  P.lamp(0, h * 0.62, -1.3, [0.34, 0.48, 1.0], 0.8, 5, 0);
}

/** A slate in a frame: house rules, or who is for supper. Lines marked with - have been struck out. */
function slate(P) {
  const { B, w, h, d } = P, K = d / 2, L = F[P.o.text], art = P.paint('b_slate' + P.o.text, 160, Math.round(160 * h / w), (g, W, H) => { g.fillStyle = '#14181d'; g.fillRect(0, 0, W, H); specks(g, W, H, 14, 'rgba(150,150,140,.07)', 4, 26, 9); const z = H / (L.length + 0.7); L.forEach((l, i) => { const cut = l[0] === '-', t = cut ? l.slice(1) : l, y = z * (i + 1), q = i ? 11 : 13; write(g, t, i ? 12 : W / 2, y, q, { align: i ? 'left' : 'center', style: 'chalk', color: cut ? '#5e5c52' : '#99947f', seed: i + 3, width: 1.7 }); if (cut) { g.strokeStyle = '#8a3a30'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(8, y - 3); g.lineTo(26 + t.length * 8.6, y - 6 + 2 * wob(i)); g.stroke(); } }); });
  B.at({ rz: 2.5 * wob(w * 10) }, () => { for (const [a, b, c, e] of [[-w / 2 - 0.05, -h / 2 - 0.05, w / 2 + 0.04, -h / 2], [-w / 2 - 0.03, h / 2, w / 2 + 0.05, h / 2 + 0.05], [-w / 2 - 0.045, -h / 2, -w / 2, h / 2], [w / 2, -h / 2, w / 2 + 0.045, h / 2]]) B.bevel('wood', a, b, K - 0.04, c, e, K, 0.01, { color: OAK, skip: 'Z' }); B.card('paint', art, 0, 0, K - 0.02, w, h); B.tube('linen', [[w * 0.42, -h / 2, K - 0.04, 0.003], [w * 0.4, -h / 2 - 0.2, K - 0.03, 0.003]], 3, { color: [0.4, 0.36, 0.3] }); B.tube('porcelain', [[w * 0.4, -h / 2 - 0.2, K - 0.03, 0.008], [w * 0.41, -h / 2 - 0.26, K - 0.03, 0.007]], 5, { color: drop }); });
}

/** Painted sign, or chalk that corrects it. */
/** A gilt service board over a door: the room's name, and a ladle for the kitchen. */
function roomboard(P) {
  const { B, w, h } = P, t = F.boards[P.o.text], r = P.paint("board" + P.o.text, 224, 48, (g, W, H) => { g.fillStyle = '#1d1512'; g.fillRect(0, 0, W, H); g.strokeStyle = '#a8803a'; g.lineWidth = 2; g.strokeRect(4, 4, W - 8, H - 8); const ladle = P.o.text === 'kitchen'; write(g, t, W * (ladle ? 0.44 : 0.5), H * (t.length > 9 ? 0.65 : 0.68), Math.min(24, 214 / t.length), { align: 'center', width: 3.2, color: '#f2cd7c', wobble: 0.2 }); if (!ladle) return; g.lineWidth = 3; g.strokeStyle = '#f2cd7c'; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * 0.85, H * 0.2); g.lineTo(W * 0.88, H * 0.6); g.stroke(); g.fillStyle = '#f2cd7c'; g.beginPath(); g.ellipse(W * 0.865, H * 0.68, 10, 7, -0.1, 0, 7); g.fill(); });
  B.bevel('wood', -w / 2, 0, -0.02, w / 2, h, 0.02, 0.012, { color: [0.6, 0.42, 0.34] }); B.card('glowPaint', r, 0, h / 2, -0.023, w - 0.05, h - 0.04, { color: [0.62, 0.55, 0.45] });
}
function stepsign(P) {
  const { B, w, h, d } = P, K = d / 2; if (P.o.chalk) { B.card('decal', chalk(P, 'st_' + P.o.text, 128, 72, (g, W, H) => { write(g, F[P.o.text], W / 2, 42, 30, { align: 'center', style: 'chalk', color: '#8f8a78' }); g.strokeStyle = '#8f8a78'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, 58); g.lineTo(106, 54); g.stroke(); }), 0, 0, K - 0.02, w, h); return; }
  B.at({ rz: -3 }, () => plaque(B, label(P, 'st_' + P.o.text, F[P.o.text], 144, 56, { bg: '#8d7d56', size: 17, width: 2.6 }), 0, 0, K - 0.02, w, h, { mat: 'wood', color: DARK }));
}

/** Cold light to climb by: moonlight that leaks down the well. Draws nothing. */
function coldspill(P) { P.lamp(0, 0, 0, [0.32, 0.46, 1.0], P.o.i ?? 1, P.o.r ?? 5, 0); }

/** Old drag stain: dried, brown, two heels and a hand that did not want to go. Painted a step at a time so its edges stay sharp. o.steps = [rise, run, n] */
function stain(P) {
  const { B, w, d } = P, tile = k => P.paint('b_drag' + k, 128, 96, (g, W, H) => { const c = '#33120d', e = '#52231a'; g.lineCap = 'butt'; const R = (i, j) => Math.abs(wob(i, j + k * 7));
    for (const [x, t] of [[44, 13], [82, 10]]) { // the heels: same place at both ends of every tile
      const y0 = k === 0 ? 30 : 0, y1 = k === 3 ? 60 : H, side = s => { const p = []; for (let i = 0; i <= 12; i++) { const q = i / 12, b = 4 * q * (1 - q); p.push([x + s * t / 2 + b * (3 * wob(i, x + s + k) + 5 * wob(1, x + k)), y0 + (y1 - y0) * q]); } return p; }, L = side(-1), Q = side(1).reverse(); g.fillStyle = c; g.beginPath(); [...L, ...Q].forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.fill(); g.strokeStyle = e; g.lineWidth = 1.8; g.beginPath(); L.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke();
      g.globalCompositeOperation = 'destination-out'; g.lineWidth = 1.4; for (let i = 0; i < 4; i++) { const X = x - t * 0.35 + i * t * 0.23, a = y0 + 6 + R(i, 1) * 30; g.beginPath(); g.moveTo(X, a); g.lineTo(X + 1, a + 16 + R(i, 2) * 26); g.stroke(); } g.globalCompositeOperation = 'source-over'; }
    g.fillStyle = c; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(W * (0.12 + 0.76 * R(i, 3)), H * R(i, 4), 1 + 3 * R(i, 5), 1 + 4 * R(i, 6), 0, 0, 7); g.fill(); }
    if (k === 0) { g.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = 1 + 0.22 * wob(i, 2); g.lineTo(63 + Math.cos(a) * 40 * r, 30 + Math.sin(a) * 21 * r); } g.fill(); } // where it was put down first
    if (k === 2 || k === 3) { g.strokeStyle = c; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.lineWidth = 4; g.beginPath(); g.moveTo(98 + i * 7, 22 + 3 * Math.abs(i - 1.5)); g.lineTo(96 + i * 6.4, 58 + 9 * R(i, 8)); g.stroke(); } g.beginPath(); g.ellipse(107, 18, 12, 8, 0, 0, 7); g.fill(); } });
  const pick = (i, n) => i === 0 ? tile(0) : i === n - 1 ? tile(3) : tile(i % 3 === 1 ? 2 : 1), mid = (r, t) => r[1] + (r[3] - r[1]) * t, tint = { color: [0.9, 0.9, 0.9] };
  if (P.o.steps) { const [rise, run2, n] = P.o.steps, q = rise / (rise + run2); for (let i = 0; i < n; i++) { const r = pick(i, n), cut = mid(r, q); B.flatCard('decal', [r[0], cut, r[2], r[3]], 0, 0.005 - rise * i, run2 * (i + 0.5), w, run2, tint); if (i < n - 1) B.at({ y: -rise * (i + 0.5) + 0.004, z: run2 * (i + 1) + 0.006 }, () => B.card('decal', [r[2], r[1], r[0], cut], 0, 0, 0, w, rise, { flip: true, ...tint })); } }
  else { const n = Math.max(2, Math.round(d / (w * 0.75))), L = d / n; for (let i = 0; i < n; i++) B.flatCard('decal', pick(i, n), 0, 0.005, -d / 2 + L * (i + 0.5), w, L, tint); }
}
/** Supper for one very small person, laid on the landing where it can stand level, with the chair pushed to the wall. */
function landingtable(P) { tinyTable(P, P.B, { turn: 12, dim: 1 }); P.B.card('paint', label(P, 'st_sit', F.sit, 96, 40, { bg: '#94845c', size: 13, width: 2.1 }), 0.02, 0.86, P.d / 2 - 0.02, 0.34, 0.14); }

export default { flightwall, stairtie, coatrow, heightchart, lowportrait, stairjars, bellwire, bibrow, ratnook, lowmarks, dampcook, stepsign, roomboard, slate, coldspill, stain, landingtable };
