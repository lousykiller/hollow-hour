// Consoles, plant stands, palms, busts, folding screens and the suit of armour that is as scared of you as you are of it.
import { TAU, WALNUT, MAHOG, EBONY, GOLD, mul, mix, clamp, arc, turn, looks, bearing, twist, ribbon, books, vase, stems, stick, photo, cup, plate, patch, seeded, crooked } from './entry_kit.js';
import { write } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';

// ---- what stands on a console. Each fn(P, x, y, z) keeps within about 0.3 m, so the middle stays free for something to be found there.
const TOPS = {
  flowers(P, x, y, z) { vase(P.B, x, y, z, 0.24, [0.25, 0.42, 0.62]); stems(P, x, y + 0.2, z, 0.3, 7, [0.62, 0.4, 0.34]); for (let i = 0; i < 3; i++) P.B.pillow('linen', x + P.rnd(-0.14, 0.14), y + 0.005, z + P.rnd(-0.1, 0.1), 0.03, 0.006, 0.02, { e: 1, nu: 5, nv: 2, color: [0.4, 0.24, 0.18] }); },
  books(P, x, y, z) { const t = books(P, x, y, z, 3); P.B.tube('brass', arc(10, a => [x - 0.03 + Math.cos(a * TAU) * 0.024, t + 0.004, z + Math.sin(a * TAU) * 0.024, 0.0025]), 3, { color: GOLD }); P.B.tube('brass', arc(10, a => [x + 0.035 + Math.cos(a * TAU) * 0.024, t + 0.004, z + 0.01 + Math.sin(a * TAU) * 0.024, 0.0025]), 3, { color: GOLD }); },
  candle(P, x, y, z) { stick(P, x, y, z, 0.24, { lamp: 0.55 }); },
  dead(P, x, y, z) { stick(P, x, y, z, 0.24, { dead: true }); P.B.pillow('porcelain', x, y + 0.004, z, 0.1, 0.012, 0.09, { e: 1, nu: 8, nv: 3, color: [0.85, 0.78, 0.62] }); },
  cards(P, x, y, z) { P.B.lathe('brass', x, y, z, [[0.05, 0], [0.02, 0.03], [0.09, 0.055], [0.12, 0.075], [0.115, 0.075], [0.03, 0.045], [0, 0.045]], 14, { color: GOLD }); for (let i = 0; i < 7; i++) P.B.at({ x: x + P.rnd(-0.04, 0.04), y: y + 0.07 + i * 0.003, z: z + P.rnd(-0.04, 0.04), ry: P.rnd(0, 180), rx: P.rnd(-12, 12) }, b => b.box('parchment', -0.035, 0, -0.02, 0.035, 0.002, 0.02, { color: [1, 0.96, 0.86] })); },
  jar(P, x, y, z) { // a snow dome with this house inside, and one lit window
    const { B } = P; B.lathe('wood', x, y, z, [[0.1, 0], [0.105, 0.02], [0.085, 0.045]], 14, { color: EBONY }); B.lathe('snow', x, y + 0.045, z, [[0.083, 0], [0.05, 0.012], [0, 0.016]], 12); B.bevel('panel', x - 0.035, y + 0.055, z - 0.02, x + 0.035, y + 0.1, z + 0.02, 0.003); B.cut('panel', [[x - 0.042, y + 0.1], [x + 0.042, y + 0.1], [x, y + 0.13]], z - 0.024, z + 0.024, { color: [0.5, 0.5, 0.6] }); B.box('panel', x + 0.012, y + 0.1, z - 0.01, x + 0.03, y + 0.15, z + 0.01); B.box('glowA', x + 0.016, y + 0.128, z - 0.012, x + 0.026, y + 0.142, z - 0.0101, { color: [1.6, 0.9, 0.3] });
    B.surf('glass', (u, v) => { const a = u * TAU, q = v * Math.PI * 0.56; return [x + Math.sin(a) * 0.088 * Math.cos(q - 0.2), y + 0.06 + Math.sin(q - 0.05) * 0.1, z + Math.cos(a) * 0.088 * Math.cos(q - 0.2)]; }, 14, 7); },
  drinks(P, x, y, z) { const { B } = P; B.lathe('brass', x, y, z, [[0.15, 0], [0.16, 0.012], [0.15, 0.008], [0, 0.006]], 16, { color: [1.2, 1.2, 1.2] }); B.lathe('lacquer', x - 0.05, y + 0.01, z + 0.02, [[0.045, 0], [0.05, 0.03], [0.044, 0.08], [0.014, 0.12]], 10, { color: [0.32, 0.11, 0.02] }); B.lathe('glass', x - 0.05, y + 0.01, z + 0.02, [[0.05, 0], [0.055, 0.03], [0.05, 0.09], [0.016, 0.135], [0.02, 0.165]], 10); B.lathe('glass', x - 0.05, y + 0.17, z + 0.02, [[0.012, 0], [0.024, 0.02], [0, 0.045]], 8, { color: [2, 2, 2] }); for (const [a, b] of [[0.06, 0.04], [0.05, -0.06], [-0.04, -0.08]]) B.lathe('glass', x + a, y + 0.01, z + b, [[0.024, 0], [0.004, 0.006], [0.004, 0.04], [0.026, 0.06], [0.024, 0.09]], 8, { color: [1.6, 1.6, 1.6] }); },
  plates(P, x, y, z) { for (let i = 0; i < 7; i++) plate(P.B, x + P.rnd(-0.005, 0.005), y + i * 0.011, z, 0.115); },
  gloves(P, x, y, z) { P.B.at({ x, y, z, ry: 30 }, B => { for (const q of [0, 1]) { B.pillow('leather', q * 0.05, 0.012 + q * 0.01, q * 0.02, 0.075, 0.022, 0.1, { e: 0.6, nu: 8, nv: 4, color: [0.3, 0.16, 0.1] }); for (let i = 0; i < 4; i++) B.tube('leather', [[q * 0.05 - 0.027 + i * 0.018, 0.012 + q * 0.01, q * 0.02 - 0.045, 0.009], [q * 0.05 - 0.034 + i * 0.022, 0.01 + q * 0.012, q * 0.02 - 0.11 + Math.abs(i - 1.5) * 0.01, 0.007]], 5, { color: [0.3, 0.16, 0.1] }); } }); },
  shell(P, x, y, z) { P.B.tube('porcelain', arc(26, t => { const a = t * 16, r = 0.005 + t * 0.045; return [x + Math.cos(a) * r, y + 0.05 + (1 - t) * 0.09, z + Math.sin(a) * r, 0.006 + t * 0.03]; }), 7, { color: p => mix([1, 0.72, 0.6], [1, 0.95, 0.85], clamp((p[1] - y) * 7)) }); },
};
/** Hall console: marble top, carved apron, cabriole legs. o.top = [left thing, right thing] from TOPS. */
function console_(P) {
  const { B, w, h, d } = P, c = P.o.wood || P.pick([WALNUT, MAHOG]), hi = mul(c, 1.4), t = 0.035, slim = d < 0.4 || h < 0.8;
  B.bevel('lacquer', -w / 2, h - t, -d / 2, w / 2, h, d / 2, 0.012, { color: P.pick([[0.13, 0.2, 0.18], [0.36, 0.3, 0.27], [0.3, 0.1, 0.1]]) });
  B.bevel('wood', -w / 2 + 0.03, h - t - 0.13, -d / 2 + 0.03, w / 2 - 0.03, h - t, d / 2, 0.01, { color: c });
  const a = w / 2 - 0.07, y = h - t - 0.13; B.cut('wood', [[-a, y + 0.03], [a, y + 0.03], [a, y - 0.03], [a * 0.72, y - 0.005], [a * 0.45, y - 0.05], [a * 0.2, y - 0.02], [0, y - 0.085], [-a * 0.2, y - 0.02], [-a * 0.45, y - 0.05], [-a * 0.72, y - 0.005], [-a, y - 0.03]], -d / 2 + 0.03, -d / 2 + 0.05, { color: hi });
  B.pillow('brass', 0, y + 0.055, -d / 2 + 0.026, 0.13, 0.055, 0.03, { e: 0.8, nu: 10, nv: 5, color: GOLD }); for (const s of [-1, 1]) B.tube('brass', arc(8, t2 => [s * (0.08 + 0.15 * t2), y + 0.055 + 0.022 * Math.sin(t2 * 6), -d / 2 + 0.027, 0.008 - 0.004 * t2]), 4, { color: GOLD });
  for (const s of [-1, 1]) { const x = s * (w / 2 - 0.06), z = -d / 2 + 0.06; B.tube('wood', [[x - s * 0.01, y + 0.06, z + 0.01, 0.036], [x + s * 0.015, y - 0.05, z - 0.012, 0.042], [x, y - 0.22, z, 0.028], [x - s * 0.02, 0.2, z + 0.02, 0.017], [x - s * 0.01, 0.06, z + 0.005, 0.015], [x + s * 0.012, 0.0, z - 0.022, 0.032]], 7, { color: hi }); B.bevel('wood', x - 0.022, 0, d / 2 - 0.05, x + 0.022, y + 0.02, d / 2 - 0.006, 0.006, { color: c }); }
  B.bevel('wood', -w / 2 + 0.09, 0.14, -d / 2 + 0.09, w / 2 - 0.09, 0.165, d / 2 - 0.01, 0.008, { color: c });
  if (P.id.startsWith('nu_')) return; const L = P.o.top || [P.pick(['flowers', 'dead', 'books']), P.pick(['shell', 'cards', 'gloves', 'jar'])];
  const X = w / 2 - 0.19; if (L[0]) TOPS[L[0]](P, -X, h, slim ? 0 : 0.03); if (L[1]) TOPS[L[1]](P, X, h, slim ? 0 : 0.02);
  if (P.o.under) { B.at({ x: P.rnd(-0.1, 0.1), y: 0.165, z: 0.02 }, () => { B.pillow('wicker', 0, 0.09, 0, 0.36, 0.18, 0.24, { e: 0.4, nu: 14, nv: 6, color: [0.9, 0.7, 0.45] }); B.pillow('linen', 0.03, 0.18, 0, 0.27, 0.07, 0.17, { e: 0.8, nu: 9, nv: 5, color: [0.55, 0.2, 0.18] }); }); }
}

/** Pedestal stand with a tripod foot. o.top: 'fern' | 'globe' | 'cage' | 'bust', or nothing. */
function stand(P) {
  const { B, h } = P, r = P.w / 2, c = P.o.wood || MAHOG;
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.52, X = Math.sin(a), Z = Math.cos(a); B.tube('wood', [[X * 0.04, 0.2, Z * 0.04, 0.03], [X * r * 0.55, 0.14, Z * r * 0.55, 0.026], [X * r * 0.85, 0.03, Z * r * 0.85, 0.018], [X * r * 0.98, 0.012, Z * r * 0.98, 0.026]], 6, { color: c }); }
  B.lathe('wood', 0, 0.12, 0, [[0.02, 0], [0.055, 0.05], [0.04, 0.12]], 10, { color: mul(c, 1.25) }); twist(B, 'wood', 0, 0.24, h - 0.24, 0, 0.042, 2.5, { color: c, nu: 9, nv: 22 }); B.lathe('wood', 0, h - 0.24, 0, [[0.03, 0], [0.06, 0.04], [0.035, 0.09], [0.07, 0.17], [0.12, 0.2]], 10, { color: mul(c, 1.25) });
  B.lathe('wood', 0, h - 0.05, 0, [[0.1, 0], [r * 0.92, 0.012], [r, 0.03], [r * 0.97, 0.046], [r * 0.9, 0.05], [r * 0.88, 0.044], [0, 0.044]], 20, { color: mul(c, 1.3) });
  const y = h - 0.006; if (P.o.top === 'fern') fronds(P, 0, y, 0, 0.17, 0.42, 14);
  if (P.o.top === 'globe') { B.lathe('brass', 0, y, 0, [[0.09, 0], [0.02, 0.03], [0.014, 0.08]], 10, { color: GOLD }); const g = P.part('ball', [0, y + 0.23, 0], b => b.lathe('lacquer', 0, 0, 0, arc(8, t => [Math.sin(t * Math.PI) * 0.15, -Math.cos(t * Math.PI) * 0.15]), 14, { color: p => Math.sin(p[0] * 31 + p[1] * 9) * Math.sin(p[2] * 27 - p[1] * 22) > 0.05 ? [0.52, 0.36, 0.16] : [0.1, 0.2, 0.24] }), { rz: 20 }); B.tube('brass', arc(12, t => [Math.cos(t * Math.PI - 1.2) * 0.165, y + 0.23 + Math.sin(t * Math.PI - 1.2) * 0.165, 0, 0.006]), 4, { color: GOLD }); P.update(S => { g.rotation.y += S.dt * (S.near(3) ? 0 : 0.5); }); }
}

/** Leaves springing from a pot at (x,y,z). */
function fronds(P, x, y, z, pot, L, n, o = {}) {
  const { B } = P, tint = o.tint || [1.5, 1.8, 1.0], glaze = o.glaze || P.pick([[0.12, 0.3, 0.32], [0.5, 0.42, 0.3], [0.3, 0.1, 0.1]]);
  B.lathe('lacquer', x, y, z, [[pot * 0.6, 0], [pot * 0.68, 0.03], [pot * 1.02, pot * 0.9], [pot * 0.86, pot * 1.25], [pot * 1.0, pot * 1.45], [pot * 0.92, pot * 1.45], [pot * 0.84, pot * 1.3]], 14, { color: glaze }); B.lathe('soot', x, y + pot * 1.3, z, [[pot * 0.86, 0], [0, 0.02]], 10, { color: [1.4, 1, 0.8] });
  for (let i = 0; i < n; i++) { const a = i * 2.4 + P.rnd(0, 0.5), l = L * P.rnd(0.7, 1.1), up = P.rnd(0.35, 1.0), dry = P.rnd() < (o.dry ?? 0.3), S = Math.sin(a), C = Math.cos(a), droop = dry ? 1.5 : 0.9, y0 = y + pot * 1.3 + (o.trunk || 0);
    ribbon(B, 'leaf', arc(5, t => { const q = l * (0.75 * t - 0.1 * t * t); return [x + S * q * (1.15 - up * 0.5), y0 + l * (up * 1.25 * t - droop * t * t * 0.75), z + C * q * (1.15 - up * 0.5), l * 0.11 * Math.sin(Math.PI * (0.12 + 0.88 * t)) + 0.002]; }), [C, 0, -S], { color: dry ? [1.9, 1.2, 0.6] : mul(tint, P.rnd(0.75, 1.15)), fold: 0.35 }); }
}
/** Potted palm. The tag in the soil says how that went. */
function palm(P) {
  const { B, h } = P, T = WORLD_TEXT.entry; B.lathe('wood', 0, 0, 0, [[0.2, 0], [0.22, 0.03], [0.17, 0.06], [0.2, 0.1]], 12, { color: WALNUT });
  const tr = [[0, 0.3, 0, 0.05], [0.02, 0.55, 0.01, 0.036], [-0.02, 0.85, -0.01, 0.04], [0.015, h * 0.6, 0.01, 0.034]]; B.tube('linen', tr, 7, { color: [0.3, 0.19, 0.11] }); for (let i = 0; i < 6; i++) B.lathe('linen', tr[0][0] + 0.008 * Math.sin(i * 2), 0.42 + i * 0.13, 0, [[0.044, 0], [0.054, 0.02], [0.038, 0.035]], 6, { color: [0.42, 0.28, 0.16] });
  fronds(P, 0, 0.1, 0, 0.2, h * 0.42, 15, { trunk: h * 0.6 - 0.36, dry: 0.4 });
  const tag = P.paint('ferntag', 72, 48, (g, w, H) => { g.fillStyle = '#d8c9a4'; g.fillRect(0, 0, w, H); write(g, T.palm, w / 2, 17, 10, { align: 'center', width: 1.3, lead: 1.5 }); }); B.at({ x: 0.06, y: 0.44, z: -0.15, rx: 12, rz: 7 }, () => { B.card('paint', tag, 0, 0, 0, 0.12, 0.08); B.card('paint', tag, 0, 0, 0.001, 0.12, 0.08, { flip: true, color: [0.6, 0.55, 0.45] }); B.box('wood', -0.006, -0.12, 0.002, 0.006, 0, 0.006); });
}

/** Marble head on a column. It only turns when nobody is watching. */
function bust(P) {
  const { B, h } = P, kind = P.rnd(), m = [0.92, 0.88, 0.82], H = h - 0.52;
  B.bevel('stone', -0.21, 0, -0.21, 0.21, 0.09, 0.21, 0.015, { color: [0.6, 0.56, 0.54] }); B.lathe('lacquer', 0, 0.09, 0, [[0.19, 0], [0.16, 0.05], [0.14, 0.08], [0.125, H - 0.22], [0.16, H - 0.16], [0.19, H - 0.13]], 16, { color: [0.26, 0.09, 0.1] }); B.bevel('stone', -0.2, H - 0.05, -0.2, 0.2, H, 0.2, 0.012, { color: [0.7, 0.66, 0.62] });
  B.lathe('bone', 0, H, 0, [[0.11, 0], [0.12, 0.02], [0.05, 0.05], [0.06, 0.08]], 14, { color: m }); B.pillow('bone', 0, H + 0.13, 0.005, 0.38, 0.18, 0.2, { e: 0.75, nu: 14, nv: 6, color: m });
  const head = P.part('head', [0, H + 0.2, 0], b => {
    b.lathe('bone', 0, -0.04, 0, [[0.07, 0], [0.052, 0.05], [0.055, 0.09]], 10, { color: m }); b.pillow('bone', 0, 0.17, 0, 0.19, 0.27, 0.225, { e: 0.85, nu: 16, nv: 11, color: m, f: p => { const t = clamp((0.13 - p[1]) / 0.1); return [p[0] * (1 - 0.3 * t), p[1], p[2] < 0 ? p[2] * (1 - 0.1 * t) - 0.008 * t : p[2]]; } });
    b.cut('bone', [[0, 0.2], [0.02, 0.125], [0, 0.115], [-0.02, 0.125]], -0.138, -0.1, { color: m }); if (kind > 0.4) b.pillow('bone', 0, 0.135, -0.125, 0.034, 0.045, 0.05, { e: 0.9, nu: 7, nv: 5, color: m }); // some have lost the nose
    for (const s of [-1, 1]) { b.pillow('bone', s * 0.042, 0.178, -0.094, 0.05, 0.034, 0.035, { e: 0.95, nu: 8, nv: 5, color: mul(m, 0.62) }); b.pillow('bone', s * 0.042, 0.205, -0.1, 0.06, 0.02, 0.03, { e: 0.9, nu: 7, nv: 4, color: m }); b.pillow('bone', s * 0.097, 0.17, 0.005, 0.022, 0.06, 0.04, { e: 0.9, nu: 6, nv: 4, color: m }); }
    b.pillow('bone', 0, 0.095, -0.1, 0.055, 0.016, 0.025, { e: 0.9, nu: 8, nv: 4, color: mul(m, 0.75) }); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 1.5 - Math.PI * 0.75 + Math.PI; b.pillow('bone', Math.sin(a) * -0.085, 0.24 + (i & 1) * 0.02, 0.02 + Math.cos(a) * -0.08, 0.085, 0.085, 0.08, { e: 1, nu: 6, nv: 4, color: mul(m, 0.9) }); } b.pillow('bone', 0, 0.285, 0.0, 0.17, 0.07, 0.18, { e: 0.9, nu: 9, nv: 4, color: mul(m, 0.9) });
  });
  P.update(S => { const seen = Object.values(S.players).some(p => looks(p, P.pos[0], P.pos[2], 0.55)); if (!seen && S.dist < 12) head.rotation.y = turn(head.rotation.y, clamp(bearing(P, S.me.x, S.me.z), -1.5, 1.5), S.dt * 1.4); });
}

// ---- folding screen: night wood on three leaves, and a tall figure in it that is never where you left her
const wood3 = i => (g, W, H) => { const R = seeded(31 + i * 17), sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0d1a2e'); sky.addColorStop(0.55, '#33506b'); sky.addColorStop(0.8, '#8a8f86'); sky.addColorStop(1, '#b7a87f'); g.fillStyle = sky; g.fillRect(-3, -3, W + 6, H + 6);
  if (i === 1) { g.fillStyle = '#f0e4b8'; g.beginPath(); g.arc(W * 0.62, H * 0.2, W * 0.17, 0, 7); g.fill(); } for (let k = 0; k < 3; k++) { const f = k / 2; g.strokeStyle = ['#50677a', '#2b4152', '#101c28'][k]; for (let t = 0; t < 4 + k; t++) { const x = R() * W, w = 2 + f * 7 * (0.5 + R()); g.lineWidth = w; g.beginPath(); g.moveTo(x, H * (0.82 + f * 0.1)); g.quadraticCurveTo(x + (R() - 0.5) * 12, H * 0.5, x + (R() - 0.5) * 16, -4); g.stroke(); g.lineWidth = Math.max(1, w * 0.3); for (let b = 0; b < 5; b++) { const y = H * (0.05 + R() * 0.55), s = R() < 0.5 ? -1 : 1, L = 8 + R() * 18; g.beginPath(); g.moveTo(x, y + 8); g.quadraticCurveTo(x + s * L * 0.5, y + 3, x + s * L, y - 10 * R()); g.stroke(); } } }
  g.fillStyle = '#c9bd98'; g.beginPath(); g.moveTo(-3, H * 0.9); g.quadraticCurveTo(W / 2, H * (0.84 + 0.05 * i), W + 3, H * 0.92); g.lineTo(W + 3, H + 3); g.lineTo(-3, H + 3); g.fill(); if (i !== 1) { const x = W * 0.45, y = H * 0.8, s = i ? -1 : 1; g.strokeStyle = g.fillStyle = '#ece7d6'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 16); g.lineTo(x, y); g.moveTo(x + 4, y + 16); g.lineTo(x + 3, y); g.stroke(); g.beginPath(); g.ellipse(x, y - 5, 12, 7, -0.3 * s, 0, 7); g.fill(); g.lineWidth = 3; g.beginPath(); g.moveTo(x + 9 * s, y - 8); g.bezierCurveTo(x + 20 * s, y - 14, x + 6 * s, y - 22, x + 13 * s, y - 28); g.stroke(); g.fillStyle = '#a53a2a'; g.beginPath(); g.moveTo(x + 12 * s, y - 30); g.lineTo(x + 24 * s, y - 27); g.lineTo(x + 12 * s, y - 26); g.fill(); } };
function screen(P) {
  const { B, w, h, d } = P, n = 3, pw = w / n / Math.cos(0.42), c = EBONY, Z = 0.42; let lady;
  for (let i = 0; i < n; i++) { const s = i & 1 ? 1 : -1; B.at({ x: (i - 1) * w / n, z: 0, ry: s * Z * 57.3 }, () => {
    for (const x of [-pw / 2 + 0.018, pw / 2 - 0.018]) { B.bevel('lacquer', x - 0.018, 0, -0.016, x + 0.018, h - 0.05, 0.016, 0.006, { color: c }); B.lathe('brass', x, h - 0.05, 0, [[0.018, 0], [0.024, 0.02], [0, 0.045]], 7, { color: GOLD }); }
    for (const [y0, y1] of [[0.08, 0.13], [0.42, 0.45], [h - 0.11, h - 0.05]]) B.box('lacquer', -pw / 2, y0, -0.013, pw / 2, y1, 0.013, { color: c }); B.cut('lacquer', [[-pw / 2 + 0.03, h - 0.06], [pw / 2 - 0.03, h - 0.06], [pw * 0.2, h - 0.015], [0, h + 0.03], [-pw * 0.2, h - 0.015]], -0.012, 0.012, { color: mul(c, 1.4) });
    const r = P.paint('screen' + i, 76, 176, wood3(i)); B.card('paint', r, 0, (h - 0.11 + 0.45) / 2, -0.004, pw - 0.07, h - 0.56, { color: [0.6, 0.6, 0.6] }); B.card('paint', r, 0, (h - 0.11 + 0.45) / 2, 0.004, pw - 0.07, h - 0.56, { flip: true, color: [0.5, 0.45, 0.4] });
    B.box('lacquer', -pw / 2 + 0.03, 0.13, -0.006, pw / 2 - 0.03, 0.42, 0.006, { color: [0.3, 0.04, 0.05] }); B.cut('brass', arc(12, t => { const a = 0.9 + t * 4.4; return [Math.cos(a) * 0.09, 0.275 + Math.sin(a) * 0.09]; }).concat(arc(8, t => { const a = 5.1 - t * 3.95; return [0.03 + Math.cos(a) * 0.07, 0.275 + Math.sin(a) * 0.07]; })), -0.011, 0.011, { color: GOLD });
    const fig = P.paint('screenlady', 24, 72, (g, W, H) => { g.fillStyle = 'rgba(168,190,210,.8)'; g.beginPath(); g.ellipse(W / 2, 9, 5, 7, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(W / 2 - 4, 12); g.lineTo(W / 2 + 4, 12); g.lineTo(W / 2 + 6, 30); g.quadraticCurveTo(W / 2 + 8, 55, W - 1, H); g.lineTo(1, H); g.quadraticCurveTo(W / 2 - 8, 55, W / 2 - 6, 30); g.fill(); g.strokeStyle = 'rgba(40,60,86,.8)'; g.lineWidth = 1; for (const x of [-3, 0, 3]) { g.beginPath(); g.moveTo(W / 2 + x * 0.6, 26); g.lineTo(W / 2 + x * 2.6, H); g.stroke(); } });
    for (const [k, X, s2] of [[0, -0.09, 0.55], [1, 0.1, 0.8]]) P.part('l' + (i * 2 + k), [X, 0.54 + 0.27 * s2, -0.007], b => b.card('decal', fig, 0, 0, 0, 0.16 * s2, 0.54 * s2), { hidden: true });
  }); }
  let at = 0, away = 0, first = true; P.update(S => { const seen = looks(S.me, P.pos[0], P.pos[2], 0.6) && S.dist < 9; away = seen ? 0 : away + S.dt; if (first || away > 3) { away = -4; first = false; P.parts['l' + at].visible = false; at = (at + 1) % 6; P.parts['l' + at].visible = true; } });
}
export { fronds, TOPS };
export default { console: crooked(console_, { top: 0.03, foot: 0.05, lean: 0.03, wob: 0.014 }), stand: crooked(stand, { top: 0.12, foot: 0.08, lean: 0.05, wob: 0.016 }), palm, bust: crooked(bust, { top: 0, foot: 0, lean: 0.05, wob: 0.01 }), screen: crooked(screen, { from: 0.9, tall: 1.12, top: 0.08, foot: 0.03, lean: 0.06 }) };
