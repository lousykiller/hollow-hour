// Toys, eyes and the way they look at you. Shared by the childhood rooms.
import { write } from '../paint.js';
export const TAU = Math.PI * 2, ROSE = [0.56, 0.29, 0.28], CREAM = [0.92, 0.83, 0.68], DUSK = [0.1, 0.13, 0.3], GOLD = [1.15, 0.95, 0.62];
export const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
/** Darker toward the bottom, as if hands and years had been at it. */
export const grime = (c, y0 = 0, h = 0.5, k = 0.55) => p => mul(c, k + (1 - k) * Math.min(1, Math.max(0, (p[1] - y0) / h)));

/** Small flat disc facing -Z. bulge pushes the middle forward. */
export function dot(b, mat, x, y, z, r, color, seg = 8, bulge = 0) { b.surf(mat, (u, v) => { const a = u * TAU, k = r * (1 - v); return [x + Math.sin(a) * k, y + Math.cos(a) * k, z - bulge * v]; }, seg, 1, { color }); }
/** A pair of glass eyes facing -Z with a glint you can find in the dark. */
export function eyes(b, x, y, z, gap, r, iris = [0.16, 0.07, 0.03], one = false) {
  for (const s of one ? [1] : [-1, 1]) { dot(b, 'porcelain', x + s * gap, y, z, r, [1.1, 1.08, 1], 7, r * 0.5); dot(b, 'porcelain', x + s * gap, y, z - r * 0.4, r * 0.62, iris, 6, r * 0.25); dot(b, 'glowA', x + s * gap - r * 0.18, y + r * 0.2, z - r * 0.72, r * 0.24, [0.85, 0.75, 0.55], 4); }
}
const limb = (b, m, x0, y0, z0, x1, y1, z1, r, color) => b.tube(m, [[x0, y0, z0, r * 0.85], [x1, y1, z1, r]], 5, { color });
const P0 = { e: 0.9, nu: 9, nv: 6 }, P1 = { e: 1, nu: 7, nv: 4 };

/** Every toy stands on y 0, faces -Z and is about 0.34 tall at s 1. (b, tint, rnd) */
export const TOYS = {
  bear(b, c = [0.5, 0.29, 0.13]) {
    b.pillow('velvet', 0, 0.12, 0, 0.17, 0.2, 0.14, { ...P0, color: c }); b.pillow('velvet', 0, 0.12, -0.03, 0.12, 0.14, 0.11, { ...P1, color: mul(c, 1.5) }); b.pillow('velvet', 0, 0.265, -0.005, 0.15, 0.135, 0.13, { ...P0, color: c });
    for (const s of [-1, 1]) { b.pillow('velvet', s * 0.058, 0.33, 0, 0.055, 0.055, 0.03, { ...P1, color: mul(c, 0.8) }); b.pillow('velvet', s * 0.062, 0.035, -0.075, 0.065, 0.07, 0.12, { ...P1, color: mul(c, 0.9) }); limb(b, 'velvet', s * 0.075, 0.18, 0, s * 0.115, 0.09, -0.05, 0.024, c); }
    b.pillow('velvet', 0, 0.245, -0.062, 0.065, 0.05, 0.05, { ...P1, color: mul(c, 1.6) }); dot(b, 'soot', 0, 0.258, -0.09, 0.012, [0.4, 0.4, 0.4], 5); eyes(b, 0, 0.283, -0.067, 0.034, 0.015);
  },
  rabbit(b, c = [0.8, 0.72, 0.64]) {
    b.pillow('velvet', 0, 0.11, 0, 0.15, 0.2, 0.13, { ...P0, color: c }); b.pillow('velvet', 0, 0.25, 0, 0.125, 0.125, 0.12, { ...P0, color: c });
    b.tube('velvet', [[-0.035, 0.29, 0, 0.018], [-0.05, 0.38, 0.005, 0.024], [-0.045, 0.45, 0.01, 0.006]], 5, { color: c }); b.tube('velvet', [[0.035, 0.29, 0, 0.018], [0.055, 0.37, 0, 0.024], [0.115, 0.36, -0.01, 0.018], [0.13, 0.31, -0.015, 0.006]], 5, { color: mul(c, 0.9) });
    for (const s of [-1, 1]) { b.pillow('velvet', s * 0.05, 0.03, -0.07, 0.055, 0.055, 0.13, { ...P1, color: mul(c, 0.9) }); limb(b, 'velvet', s * 0.065, 0.17, 0, s * 0.045, 0.1, -0.085, 0.02, c); }
    b.pillow('velvet', 0, 0.105, -0.095, 0.06, 0.05, 0.05, { ...P1, color: [0.9, 0.3, 0.08] }); dot(b, 'velvet', 0, 0.243, -0.063, 0.01, [0.8, 0.3, 0.3], 4); eyes(b, 0, 0.268, -0.056, 0.03, 0.015, [0.35, 0.03, 0.03]);
  },
  doll(b, c = ROSE, r) {
    const hair = r ? r.pick([[0.35, 0.16, 0.05], [0.09, 0.05, 0.04], [0.75, 0.5, 0.2]]) : [0.3, 0.14, 0.05];
    b.lathe('velvet', 0, 0, 0, [[0.115, 0], [0.105, 0.015], [0.045, 0.15], [0.058, 0.2], [0.02, 0.215]], 10, { color: grime(c, 0, 0.2, 0.7) }); b.lathe('linen', 0, 0, 0, [[0.118, 0.008], [0.1, 0.028]], 10, { color: [1.5, 1.4, 1.3] });
    for (const s of [-1, 1]) { limb(b, 'velvet', s * 0.055, 0.19, 0, s * 0.085, 0.13, -0.03, 0.017, c); b.pillow('porcelain', s * 0.088, 0.115, -0.038, 0.026, 0.03, 0.026, { ...P1, nu: 5, color: [1, 0.86, 0.78] }); }
    b.pillow('porcelain', 0, 0.265, 0, 0.105, 0.12, 0.1, { ...P0, color: [1.05, 0.93, 0.86] }); b.pillow('velvet', 0, 0.285, 0.018, 0.13, 0.12, 0.1, { ...P0, color: hair });
    for (const s of [-1, 1]) { b.pillow('velvet', s * 0.062, 0.245, 0.01, 0.04, 0.09, 0.045, { ...P1, color: hair }); dot(b, 'porcelain', s * 0.032, 0.243, -0.0435, 0.011, [1.05, 0.5, 0.45], 5); }
    dot(b, 'porcelain', 0, 0.232, -0.0465, 0.008, [0.6, 0.06, 0.06], 5); eyes(b, 0, 0.268, -0.0475, 0.022, 0.0125, [0.1, 0.2, 0.42]);
  },
  soldier(b, c = [0.55, 0.05, 0.05]) {
    b.bevel('lacquer', -0.055, 0, -0.05, 0.055, 0.025, 0.05, 0.005, { color: [0.12, 0.2, 0.1] }); for (const s of [-1, 1]) { b.lathe('lacquer', s * 0.026, 0.025, 0, [[0.022, 0], [0.024, 0.05]], 6, { color: [0.06, 0.06, 0.07] }); b.lathe('lacquer', s * 0.026, 0.075, 0, [[0.022, 0], [0.024, 0.04]], 6, { color: [0.9, 0.85, 0.75] }); limb(b, 'lacquer', s * 0.066, 0.195, 0, s * 0.07, 0.11, -0.005, 0.015, c); }
    b.lathe('lacquer', 0, 0.112, 0, [[0.05, 0], [0.048, 0.02], [0.055, 0.085], [0.03, 0.1]], 8, { color: c }); b.bevel('brass', -0.05, 0.122, -0.054, 0.05, 0.135, 0.03, 0.003); for (let i = 0; i < 3; i++) dot(b, 'brass', 0, 0.15 + i * 0.018, -0.056, 0.006, GOLD, 5);
    b.lathe('lacquer', 0, 0.21, 0, [[0.036, 0], [0.04, 0.03], [0.038, 0.055]], 8, { color: [0.95, 0.7, 0.55] }); b.bevel('lacquer', -0.024, 0.212, -0.045, 0.024, 0.23, -0.03, 0.002, { color: [1.1, 1.08, 1] }); for (let i = -2; i < 3; i++) b.box('soot', i * 0.009 - 0.001, 0.213, -0.0465, i * 0.009 + 0.001, 0.229, -0.045);
    b.lathe('velvet', 0, 0.258, 0, [[0.044, 0], [0.04, 0.015], [0.045, 0.085], [0.03, 0.1], [0, 0.103]], 8, { color: [0.05, 0.05, 0.07] }); dot(b, 'brass', 0, 0.295, -0.046, 0.013, GOLD, 6); eyes(b, 0, 0.25, -0.04, 0.016, 0.0095, [0.05, 0.05, 0.05]);
  },
  elephant(b, c = [0.34, 0.4, 0.5]) {
    b.pillow('velvet', 0, 0.16, 0.03, 0.15, 0.15, 0.22, { ...P0, color: c }); b.pillow('velvet', 0, 0.21, -0.095, 0.12, 0.13, 0.12, { ...P0, color: c }); b.tube('velvet', [[0, 0.2, -0.145, 0.026], [0, 0.12, -0.18, 0.02], [0, 0.08, -0.2, 0.016], [0, 0.1, -0.24, 0.013]], 5, { color: mul(c, 0.9) });
    for (const s of [-1, 1]) { b.pillow('velvet', s * 0.085, 0.215, -0.07, 0.09, 0.13, 0.02, { ...P1, color: mul(c, 1.15) }); for (const z of [-0.05, 0.1]) { b.lathe('velvet', s * 0.05, 0.05, z, [[0.027, 0], [0.03, 0.08]], 6, { color: mul(c, 0.85) }); b.at({ x: s * 0.08, y: 0.03, z, rz: 90 }, () => b.lathe('lacquer', 0, -0.008, 0, [[0, 0], [0.03, 0], [0.03, 0.016], [0, 0.016]], 8, { color: ROSE })); } }
    b.pillow('velvet', 0, 0.225, 0.04, 0.12, 0.05, 0.12, { ...P1, color: ROSE }); eyes(b, 0, 0.23, -0.15, 0.036, 0.011);
  },
  owl(b, c = [0.36, 0.24, 0.13]) { // a cloth owl, all eyes
    b.pillow('velvet', 0, 0.15, 0, 0.19, 0.3, 0.15, { ...P0, color: c }); b.pillow('linen', 0, 0.11, -0.03, 0.14, 0.18, 0.11, { ...P1, color: [1.4, 1.2, 0.9] }); for (const s of [-1, 1]) { b.pillow('velvet', s * 0.095, 0.14, 0.01, 0.045, 0.2, 0.1, { ...P1, color: mul(c, 0.7) }); b.lathe('velvet', s * 0.06, 0.27, 0, [[0.025, 0], [0, 0.06]], 5, { color: c }); }
    b.lathe('brass', 0, 0.17, -0.085, [[0, 0], [0.012, 0.02], [0, 0.03]], 5); eyes(b, 0, 0.215, -0.072, 0.04, 0.032, [0.5, 0.22, 0.03]);
  },
};
/** Things without eyes, for between the others. */
export const STILL = {
  ball(b, c = ROSE) { for (let i = 0; i < 4; i++) b.at({ y: 0.075, rx: 20, rz: 15 }, () => b.surf('lacquer', (u, v) => { const a = (i * 2 + u) / 8 * TAU, e = (v - 0.5) * Math.PI; return [Math.sin(a) * Math.cos(e) * 0.075, Math.sin(e) * 0.075, Math.cos(a) * Math.cos(e) * 0.075]; }, 2, 6, { color: c })); for (let i = 0; i < 4; i++) b.at({ y: 0.075, rx: 20, rz: 15 }, () => b.surf('lacquer', (u, v) => { const a = (i * 2 + 1 + u) / 8 * TAU, e = (v - 0.5) * Math.PI; return [Math.sin(a) * Math.cos(e) * 0.075, Math.sin(e) * 0.075, Math.cos(a) * Math.cos(e) * 0.075]; }, 2, 6, { color: CREAM })); },
  drum(b, c = [0.12, 0.2, 0.42]) { b.lathe('lacquer', 0, 0, 0, [[0.09, 0], [0.09, 0.11]], 12, { color: c }); for (const y of [0, 0.1]) b.lathe('brass', 0, y, 0, [[0.092, 0], [0.095, 0.007], [0.092, 0.015]], 12); b.lathe('parchment', 0, 0.112, 0, [[0.09, 0], [0, 0]], 12, { color: [1.5, 1.4, 1.2] }); for (const s of [-1, 1]) b.tube('wood', [[s * 0.07, 0.118, 0.05, 0.005], [s * -0.02, 0.124, -0.05, 0.008]], 4, { color: [1.6, 1.3, 1] }); },
  top(b, c = ROSE) { b.at({ y: 0.005, rz: 24 }, () => { b.lathe('lacquer', 0, 0, 0, [[0, 0], [0.02, 0.02], [0.075, 0.06], [0.07, 0.08]], 10, { color: c }); b.lathe('lacquer', 0, 0.08, 0, [[0.07, 0], [0.03, 0.03], [0.008, 0.04], [0.008, 0.09], [0.016, 0.1], [0, 0.105]], 10, { color: CREAM }); }); },
  books(b, c, r) { let x = -0.09; for (let i = 0; i < 5; i++) { const w = r.rnd(0.024, 0.042), h = r.rnd(0.16, 0.24); b.bevel('leather', x, 0, -0.07, x + w - 0.002, h, 0.07, 0.003, { color: r.pick([ROSE, [0.1, 0.2, 0.3], [0.3, 0.32, 0.12], CREAM, [0.35, 0.12, 0.06]]) }); b.box('brass', x + 0.003, h * 0.75, -0.0715, x + w - 0.005, h * 0.79, -0.07, { skip: 'xXyYZ' }); x += w; } },
  ark(b) { b.surf('wood', (u, v) => { const a = u * TAU, k = 0.55 + 0.45 * v; return [Math.sin(a) * 0.15 * k, 0.09 * v + 0.02 * v * Math.sin(a) ** 2, Math.cos(a) * 0.06 * k]; }, 14, 2, { color: [1.5, 1, 0.7] }); b.lathe('wood', 0, 0, 0, [[0.055, 0.085], [0, 0.085]], 4, { color: [1.3, 0.9, 0.6] }); b.bevel('lacquer', -0.07, 0.08, -0.035, 0.07, 0.14, 0.035, 0.004, { color: CREAM }); b.at({ x: 0, y: 0.14 }, () => b.cut('lacquer', [[-0.085, 0], [0.085, 0], [0.06, 0.045], [-0.06, 0.045]], -0.045, 0.045, { color: ROSE })); },
  train(b) { b.bevel('lacquer', -0.13, 0.03, -0.035, 0.1, 0.055, 0.035, 0.004, { color: [0.06, 0.06, 0.08] }); b.at({ x: -0.03, y: 0.09, rz: 90 }, () => b.lathe('lacquer', 0, -0.09, 0, [[0, 0], [0.034, 0], [0.034, 0.15], [0, 0.15]], 9, { color: [0.1, 0.28, 0.14] })); b.bevel('lacquer', -0.12, 0.055, -0.035, -0.055, 0.15, 0.035, 0.004, { color: ROSE }); b.lathe('brass', 0.065, 0.12, 0, [[0.012, 0], [0.012, 0.03], [0.02, 0.05]], 7); for (const x of [-0.09, -0.02, 0.05]) for (const s of [-1, 1]) dotZ(b, x, 0.028, s * 0.038, 0.026, s); },
  mask(b) { STILL.top(b, [0.1, 0.28, 0.2]); },
};
const dotZ = (b, x, y, z, r, s) => b.at({ x, y, z, ry: s > 0 ? 180 : 0 }, () => { dot(b, 'iron', 0, 0, 0, r, [1.4, 1, 0.8], 9); dot(b, 'brass', 0, 0, -0.002, r * 0.35, GOLD, 6); });

/** Alphabet blocks. word: string, one block per letter; space = gap. layout(i) -> {x,y,z,ry}. */
const LETTERS = 'ABCDEILNOSTUY';
export function block(P, b, ch, x, y, z, s = 0.1, ry = 0) {
  const sheet = P.paint('blocks', LETTERS.length * 32, 32, g => [...LETTERS].forEach((c, i) => { g.fillStyle = '#d8c7a0'; g.fillRect(i * 32, 0, 32, 32); g.strokeStyle = ['#9c3b35', '#35607a', '#4f7040', '#8a5a24'][i % 4]; g.lineWidth = 3; g.strokeRect(i * 32 + 3, 3, 26, 26); write(g, c, i * 32 + 9.5, 24.5, 17, { color: ['#7c2a26', '#24506a', '#3d5e30', '#6f4517'][i % 4], width: 3.4, wobble: 0.15 }); }));
  const i = LETTERS.indexOf(ch), n = LETTERS.length, r = i < 0 ? null : [sheet[0] + (sheet[2] - sheet[0]) * i / n, sheet[1], sheet[0] + (sheet[2] - sheet[0]) * (i + 1) / n, sheet[3]];
  b.at({ x, y, z, ry }, () => { b.bevel('wood', -s / 2, 0, -s / 2, s / 2, s, s / 2, s * 0.09, { color: [1.9, 1.5, 1.1] }); if (r) { b.card('paint', r, 0, s / 2, -s / 2 - 0.001, s * 0.8, s * 0.8); b.flatCard('paint', r, 0, s + 0.001, 0, s * 0.8, s * 0.8); } });
}

/** True when the local player could be seeing world point (x,z). */
export const looking = (S, x, z, cone = 0.3) => { const m = S.me, dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz) || 1; return (-Math.sin(m.yaw || 0) * dx - Math.cos(m.yaw || 0) * dz) / d > cone; };
/** Counts how often this prop's room has been left and entered again. call(S) each frame -> {n, back}. */
export function visits() { let last = null, n = 0; return S => { const back = last !== null && S.t - last > 0.7; if (back) n++; last = S.t; return { n, back }; }; }
/** Toys that face Pip's door until somebody leaves the room and comes back. After that they face YOU, and only ever turn when you are not looking. */
export function watchers(P, { door = [-17, 1.6], rest = 'nettle_rest' } = {}) {
  const list = [], trip = visits(), base = P.ry * Math.PI / 180; let quiet = false;
  P.update(S => {
    const v = trip(S), calm = !!S.flags[rest]; if (S.snap && v.n === 0) quiet = false;
    for (const q of list) {
      if (calm) { if (!q.calm) { q.calm = true; q.node.rotation.y = q.idle; } continue; } q.calm = false;
      const [tx, tz] = v.n ? [S.me.x, S.me.z] : door, yaw = Math.atan2(q.x - tx, q.z - tz) - base;
      if (q.yaw === undefined || v.back || (v.n && !looking(S, q.x, q.z, 0.2))) { q.yaw = yaw; q.node.rotation.y = yaw; }
    }
  });
  return { add(name, x, y, z, fn, s = 1) { const [X, , Z] = P.B.world(x, y, z), node = P.part(name, [x, y, z], fn); node.scale.setScalar(s); list.push({ node, x: X, z: Z, idle: P.rnd(-0.6, 0.6) }); return node; }, list };
}
