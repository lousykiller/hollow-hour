// Shell of the Den: the attic room no door leads to. Rough boards, low slopes on both sides, one round window, and the only warm light Gerald could find.
import { MOON } from './fixtures.js';
const TAU = Math.PI * 2;
export function buildDen(C, r) {
  const B = C.B, y = r.y, x0 = r.b[0] + 0.15, x1 = r.b[2] - 0.15, z0 = r.b[1] + 0.15, z1 = r.b[3] - 0.15, KNEE = 1.5, TOP = r.h, IN = 1.95, L = z1 - z0; let s = 41; const R = (a = 0, b = 1) => { s = s * 16807 % 2147483647; return a + (b - a) * s / 2147483647; };
  const board = (k = 1) => { const q = R(0.62, 1.08) * k, m = R() < 0.15 ? 0.75 : 1; return p => { const h = 0.8 + 0.2 * Math.min(1, (p[1] - y) / 0.7), g = 1 + 0.08 * Math.sin(p[0] * 9 + p[2] * 7); return [1.0 * q * m * h * g, 0.95 * q * m * h * g, 0.88 * q * h * g]; }; };
  const roof = x => Math.min(TOP, KNEE + (TOP - KNEE) * Math.min(1, Math.min(x - x0, x1 - x) / IN));
  // floor: wide boards, none of them the same length, a knot of rag rug
  const n = 20, w = (x1 - x0) / n; for (let i = 0; i < n; i++) { let z = z0; while (z < z1 - 0.01) { const l = Math.min(z1 - z, R(1.6, 3.4)), e = z1 - z - l < 0.5 ? z1 : z + l; B.quad('wood', [x0 + i * w + 0.006, y + R(0, 0.006), e - 0.004], [w - 0.012, 0, 0], [0, 0, z - e + 0.008], { color: board(0.95), cell: 0.55 }); z = e; } } B.quad('soot', [x0, y - 0.012, z1], [x1 - x0, 0, 0], [0, 0, -L], { cell: 2 });
  for (let i = 0; i < 6; i++) B.lathe('linen', -17.2, y + 0.007, 9.6, [[1.5 - i * 0.25, 0], [1.48 - i * 0.25, 0.012], [1.27 - i * 0.25, 0.012]], 26, { color: [[0.42, 0.13, 0.12], [0.95, 0.85, 0.66], [0.2, 0.26, 0.4], [0.28, 0.3, 0.17]][i % 4] });
  // knee walls and slopes: planks laid along the room, patched with whatever there was
  for (const sd of [1, -1]) { const X = sd > 0 ? x0 : x1, run = sd > 0 ? -1 : 1, start = sd > 0 ? z1 : z0;
    for (let i = 0; i < 5; i++) { const h = KNEE / 5; B.quad('wood', [X, y + i * h + 0.004, start], [0, 0, run * L], [0, h - 0.008, 0], { color: board(0.8), cell: 0.6 }); }
    for (let i = 0; i < 7; i++) { const a = i / 7, b = (i + 0.97) / 7; B.quad('wood', [X + sd * IN * a, y + KNEE + (TOP - KNEE) * a, start], [0, 0, run * L], [sd * IN * (b - a), (TOP - KNEE) * (b - a), 0], { color: board(0.72), cell: 0.6 }); }
    for (let k = 0; k < 4; k++) C.solid(Math.min(X + sd * IN * k / 4, X + sd * IN * (k + 1) / 4), y + KNEE + (TOP - KNEE) * k / 4, z0, Math.max(X + sd * IN * k / 4, X + sd * IN * (k + 1) / 4), y + TOP + 0.2, z1); } // keeps the camera under the roof
  for (let i = 0; i < 9; i++) { const a = x0 + IN + i * (x1 - x0 - 2 * IN) / 9, b = a + (x1 - x0 - 2 * IN) / 9 - 0.01; B.quad('wood', [a, y + TOP, z0], [b - a, 0, 0], [0, 0, L], { color: board(0.6), cell: 0.6 }); }
  // gables: upright boards cut to the slope
  for (const sd of [1, -1]) for (let i = 0; i < 22; i++) { const pw = (x1 - x0) / 22, a = x0 + i * pw + 0.004, b = a + pw - 0.008, Z = sd > 0 ? z0 : z1, c = board(0.95); B.surf('wood', (u, v) => { const x = sd > 0 ? a + (b - a) * u : b - (b - a) * u; return [x, y + roof(x) * v, Z]; }, 1, 5, { color: c }); }
    // rafters, collar beams with nails, and pegs
  const ang = Math.atan2(TOP - KNEE, IN) * 180 / Math.PI, len = Math.hypot(TOP - KNEE, IN), beam = [0.62, 0.42, 0.29];
  for (let i = 0; i < 7; i++) { const z = z0 + 0.35 + i * (L - 0.7) / 6 + R(-0.05, 0.05), t = R(-1.2, 1.2); for (const sd of [1, -1]) { const X = sd > 0 ? x0 : x1; B.at({ x: X, y: y + KNEE, z, ry: sd > 0 ? 0 : 180, rz: ang }, () => B.bevel('wood', -0.12, -0.15, -0.055, len + 0.12, -0.005, 0.055, 0.014, { color: beam })); B.bevel('wood', Math.min(X, X + sd * 0.1), y, z - 0.055, Math.max(X, X + sd * 0.1), y + KNEE + 0.05, z + 0.055, 0.014, { color: beam }); }
    B.at({ x: (x0 + x1) / 2, y: y + TOP - 0.14, z, rz: t }, () => { const h = (x1 - x0) / 2 - IN + 0.25; B.bevel('wood', -h, -0.09, -0.06, h, 0.08, 0.06, 0.016, { color: beam }); for (const q of [-h + 0.12, h - 0.12]) for (const v of [-0.03, 0.04]) B.pillow('iron', q, v, -0.062, 0.022, 0.022, 0.014, { nu: 5, nv: 3 }); }); }
  B.bevel('wood', (x0 + x1) / 2 - 0.08, y + TOP - 0.08, z0, (x0 + x1) / 2 + 0.08, y + TOP, z1, 0.014, { color: beam });
  // the round window, and the moon in it
  const wx = -15.35, wy = y + 1.93, rad = 0.46, ring = (r0, r1, z, m, c) => B.surf(m, (u, v) => { const a = -u * TAU, q = r0 + (r1 - r0) * v; return [wx + Math.sin(a) * q, wy + Math.cos(a) * q, z]; }, 22, 1, { color: c });
  B.surf('window', (u, v) => { const a = u * TAU, q = rad * (1 - v); return [wx + Math.sin(a) * q, wy + Math.cos(a) * q, z1 - 0.02]; }, 22, 2, { uv: (u, v) => [Math.sin(u * TAU) * rad * (1 - v), 0.95 + Math.cos(u * TAU) * rad * (1 - v)] });
  B.surf('glowA', (u, v) => { const a = u * TAU, q = 0.13 * (1 - v); return [wx - 0.12 + Math.sin(a) * q, wy + 0.14 + Math.cos(a) * q, z1 - 0.028]; }, 16, 1, { color: [0.95, 1.05, 1.2] }); ring(0.13, 0.27, z1 - 0.024, 'glowA', [0.05, 0.075, 0.14]);
  B.tube('wood', Array.from({ length: 21 }, (_, i) => { const a = i / 20 * TAU; return [wx + Math.sin(a) * (rad + 0.05), wy + Math.cos(a) * (rad + 0.05), z1 - 0.05, 0.075 + 0.008 * Math.sin(i * 2.2)]; }), 7, { color: [0.75, 0.5, 0.34] }); for (const a of [0.06, 1.62]) B.tube('wood', [[wx - Math.sin(a) * rad, wy - Math.cos(a) * rad, z1 - 0.05, 0.018], [wx + Math.sin(a) * rad, wy + Math.cos(a) * rad, z1 - 0.05, 0.022]], 5, { color: [0.75, 0.5, 0.34] });
  B.surf('shaft', (u, v) => [wx + (u - 0.5) * (0.8 + v * 0.7) - v * 0.9, wy + (0.3 - (wy - y + 0.25) * v), z1 - 0.08 - v * 3.6], 4, 4, { uv: (u, v) => [u, v] }); B.surf('snow', (u, v) => { const a = (u - 0.5) * 2, k = (1 - a * a) * (1 - v); return [wx - a * 0.55, y + 0.13 * k, z1 - 0.02 - v * 0.4 * (1 - 0.5 * a * a)]; }, 10, 3); // it leaks
  C.lamp(wx - 0.4, y + 1.5, z1 - 1.5, MOON, 2.2, 7, 0); C.lamp((x0 + x1) / 2, y + 2.2, (z0 + z1) / 2, [1, 0.66, 0.38], 2.0, 11, 0);
}
