// The Cellar's three big shapes: a barrel somebody lives in, an arch that was bricked up from the wrong side, and the night the top shelf came down.
import { TAU, OAK, DARK } from './below_kit.js';
import { cask } from './below_shared.js';
import { eyes } from './childhood_toys.js';

const mul = (c, k) => c.map(v => v * k), WOOD = [0.62, 0.5, 0.42], GLASS = [[0.26, 0.36, 0.23], [0.34, 0.2, 0.17], [0.22, 0.31, 0.28]];

/** A great tun on its side, and in the end of it a front door about as high as your hip. The light goes out if you come close. */
function tun(P) {
  const { B, w, h, d } = P, R = w / 2, F = -d / 2, cy = R + 0.12;
  for (const x of [-1, 1]) { B.cut('wood', [[x * 0.35, 0], [x * (R + 0.02), 0], [x * (R + 0.02), 0.42], [x * (R - 0.2), 0.42], [x * 0.62, 0.16], [x * 0.35, 0.1]], F + 0.12, F + 0.3, { color: DARK }); B.cut('wood', [[x * 0.35, 0], [x * (R + 0.02), 0], [x * (R + 0.02), 0.42], [x * (R - 0.2), 0.42], [x * 0.62, 0.16], [x * 0.35, 0.1]], d / 2 - 0.3, d / 2 - 0.12, { color: DARK }); }
  B.at({ y: cy, z: d / 2, rx: -90 }, () => cask(B, R, d - 0.02, { seg: 26, lid: false, tint: [0.62, 0.52, 0.48] }));
  // the end of it: eleven staves, one of them new
  const r = R * 0.79, z = F + 0.08, n = 11; for (let i = 0; i < n; i++) { const x0 = -r + i * 2 * r / n + 0.006, x1 = -r + (i + 1) * 2 * r / n - 0.006, e = x => Math.sqrt(Math.max(0, r * r - x * x)); B.cut('wood', [[x0, -e(x0)], [x1, -e(x1)], [x1, e(x1)], [x0, e(x0)]].map(([x, y]) => [x, y + cy]), z, z + 0.04, { color: i === 8 ? [1.1, 0.86, 0.6] : mul([0.82, 0.66, 0.52], 0.8 + ((i * 37) % 11) * 0.035) }); }
  // the door, the window, the chimney
  const dx = -0.24, y0 = 0.36, dw = 0.31, dh = 0.98, arch = (k, y1 = dh) => [[-dw * k, 0], [dw * k, 0], ...Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return [Math.cos(a) * dw * k, y1 - dw + Math.sin(a) * dw * k]; })];
  B.at({ x: dx, y: y0 }, () => { B.cut('stone', arch(1.24, dh + 0.04), z - 0.05, z + 0.01, { color: [0.62, 0.56, 0.5], holes: [arch(1)] }); });
  const glow = P.part('glow', [0, 0, 0], b => { b.at({ x: dx, y: y0 }, () => b.cut('glowA', arch(0.99), z - 0.012, z - 0.008, { sides: false, back: true, color: p => { const k = Math.max(0, 1 - p[1] * 0.7); return [1.5 * k + 0.25, 0.75 * k + 0.08, 0.24 * k]; } })); b.cut('glowA', Array.from({ length: 14 }, (_, i) => [0.5 + Math.cos(i / 14 * TAU) * 0.15, cy + 0.1 + Math.sin(i / 14 * TAU) * 0.15]), z - 0.012, z - 0.008, { sides: false, color: [1.3, 0.68, 0.22] }); });
  B.cut('soot', arch(0.99).map(([x, y]) => [x + dx, y + y0]), z - 0.007, z - 0.004, { sides: false, color: [0.1, 0.08, 0.08] }); B.tube('brass', Array.from({ length: 15 }, (_, i) => [0.5 + Math.cos(i / 14 * TAU) * 0.17, cy + 0.1 + Math.sin(i / 14 * TAU) * 0.17, z - 0.02, 0.026]), 6, { color: [0.85, 0.62, 0.36] }); for (const [a, b] of [[[0.5, cy - 0.06], [0.5, cy + 0.26]], [[0.34, cy + 0.1], [0.66, cy + 0.1]]]) B.tube('wood', [[...a, z - 0.018, 0.012], [...b, z - 0.018, 0.012]], 4, { color: DARK });
  B.cut('soot', Array.from({ length: 14 }, (_, i) => [0.5 + Math.cos(i / 14 * TAU) * 0.15, cy + 0.1 + Math.sin(i / 14 * TAU) * 0.15]), z - 0.007, z - 0.004, { sides: false, color: [0.1, 0.08, 0.08] });
  const door = P.part('door', [dx + dw, y0, z - 0.02], b => { b.at({ x: -dw }, () => { b.cut('wood', arch(0.97), -0.045, 0, { color: [0.36, 0.1, 0.09] }); for (const x of [-0.12, 0.09]) b.box('soot', x, 0.02, -0.0465, x + 0.008, dh - 0.12, -0.045, { color: [0.1, 0.04, 0.04], skip: 'xXyYZ' }); for (const y of [0.2, 0.62]) b.bevel('iron', -0.08, y, -0.056, 0.3, y + 0.045, -0.044, 0.004, { color: [0.6, 0.55, 0.55] }); b.pillow('brass', -0.2, 0.46, -0.07, 0.055, 0.055, 0.055, { e: 1, nu: 8, nv: 6, color: [1, 0.74, 0.4] }); b.tube('brass', Array.from({ length: 9 }, (_, i) => [0.02 + Math.cos(i / 8 * TAU) * 0.045, 0.72 + Math.sin(i / 8 * TAU) * 0.045, -0.06, 0.009]), 4, { color: [1, 0.74, 0.4] }); }); });
  B.tube('iron', [[0.55, cy + R * 0.7, 0.1, 0.075], [0.58, cy + R * 1.12, 0.1, 0.075], [0.5, cy + R * 1.22, 0.1, 0.075]], 9, { color: [0.6, 0.52, 0.5] }); B.lathe('iron', 0.5, cy + R * 1.24, 0.1, [[0.15, -0.02], [0, 0.09]], 9, { color: [0.7, 0.6, 0.55] });
  // what is left outside a front door: a step, a mat, boots, the milk
  B.bevel('wood', dx - 0.34, 0, F - 0.3, dx + 0.34, 0.17, F + 0.12, 0.02, { color: OAK }); B.bevel('wood', dx - 0.3, 0.17, F - 0.08, dx + 0.3, 0.33, F + 0.12, 0.02, { color: OAK }); B.box('carpet', dx - 0.25, 0.17, F - 0.27, dx + 0.25, 0.185, F - 0.1, { color: [0.7, 0.5, 0.3], skip: 'y' });
  for (const [x, a] of [[0.24, 12], [0.4, -20]]) B.at({ x, z: F - 0.12, ry: a }, () => { B.lathe('lacquer', 0, 0.03, 0, [[0.05, 0], [0.045, 0.1], [0.06, 0.2], [0.05, 0.2], [0, 0.05]], 8, { color: [0.6, 0.07, 0.05] }); B.pillow('lacquer', 0, 0.035, -0.05, 0.09, 0.07, 0.19, { e: 0.7, nu: 8, nv: 4, color: [0.6, 0.07, 0.05] }); });
  for (const x of [-0.68, -0.8]) B.lathe('porcelain', x, 0, F - 0.1 + (x + 0.7) * 0.5, [[0.045, 0], [0.048, 0.13], [0.022, 0.2], [0.026, 0.235], [0, 0.235]], 8, { color: [1.2, 1.18, 1.05] });
  P.lamp(dx + 0.1, 0.8, F - 0.7, [1, 0.6, 0.28], 1.7, 3.6, 0); P.lamp(0.3, 2.2, F - 0.9, [1, 0.62, 0.34], 0.9, 3.4, 0);
  let o = 1; P.update(S => { const go = S.near(2.6) ? 0 : 1; o += (go - o) * (S.snap ? 1 : Math.min(1, S.dt * (go ? 0.8 : 3))); door.rotation.y = 0.05 + o * 0.62; const k = 0.12 + 0.88 * o; glow.tint(k, k, k); });
}

/** An arch, bricked up. The mortar has squeezed out toward you, so whoever laid the bricks was standing on the other side. */
function brickarch(P) {
  const { B, w, h, d } = P, X = w / 2, z = d / 2, sp = h - X; let k = 7; const R = () => (k = (k * 16807) % 2147483647) / 2147483647, tone = () => { const t = 0.55 + 0.5 * R(); return [0.62 * t, 0.42 * t, 0.36 * t]; };
  for (const s of [-1, 1]) for (let y = 0; y < sp - 0.02; y += 0.3) B.bevel('stone', s > 0 ? X : -X - 0.24, y + 0.008, z - 0.16 - 0.02 * R(), s > 0 ? X + 0.24 : -X, y + 0.292, z, 0.02, { color: mul([0.6, 0.55, 0.52], 0.8 + 0.3 * R()), skip: 'Z' });
  const n = 11; for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI + 0.012, a1 = (i + 1) / n * Math.PI - 0.012, r1 = X + (i === 5 ? 0.36 : 0.25); B.cut('stone', [[Math.cos(a0) * X, sp + Math.sin(a0) * X], [Math.cos(a0) * r1, sp + Math.sin(a0) * r1], [Math.cos(a1) * r1, sp + Math.sin(a1) * r1], [Math.cos(a1) * X, sp + Math.sin(a1) * X]], z - 0.16 - (i === 5 ? 0.05 : 0), z, { color: mul([0.6, 0.55, 0.52], 0.8 + 0.3 * R()) }); }
  B.cut('soot', [[-X, 0], [X, 0], ...Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [Math.cos(a) * X, sp + Math.sin(a) * X]; })], z - 0.02, z - 0.012, { sides: false, color: [0.2, 0.17, 0.16] }); // mortar
  const rh = 0.118, bw = 0.27, HX = 0.02, HY = 11; // the row the gap is in
  for (let j = 0; j * rh < h; j++) { const y = j * rh, half = y + rh > sp ? Math.sqrt(Math.max(0, X * X - (y + rh * 0.6 - sp) ** 2)) : X; for (let i = -5; i < 5; i++) { let x0 = i * bw + (j & 1 ? bw / 2 : 0) + 0.008, x1 = x0 + bw - 0.016; x0 = Math.max(x0, -half); x1 = Math.min(x1, half); if (x1 - x0 < 0.05) continue; if (j === HY && x0 < HX && x1 > HX) { P.hole = [(x0 + x1) / 2, y + rh / 2, x1 - x0]; continue; } const out = z - 0.05 - 0.028 * R(); B.box('plaster', x0, y + 0.007, out, x1, y + rh - 0.007, z - 0.02, { color: tone(), skip: 'Z' }); if (R() < 0.3) B.pillow('plaster', x0 + R() * bw * 0.6, y, out - 0.004, 0.09, 0.05, 0.05, { e: 0.9, nu: 6, nv: 3, color: [0.5, 0.47, 0.42] }); } }
  const [hx, hy, hw] = P.hole; B.box('soot', hx - hw / 2 - 0.008, hy - rh / 2, z - 0.024, hx + hw / 2 + 0.008, hy + rh / 2, z - 0.021, { color: [0.004, 0.004, 0.008], skip: 'xXyYZ' });
  B.at({ x: 0.36, y: 0, z: -0.42, ry: 34 }, () => B.bevel('plaster', -0.13, 0, -0.06, 0.13, 0.085, 0.06, 0.01, { color: [0.4, 0.26, 0.22] })); for (const [x, y, s] of [[0.2, -0.3, 0.05], [0.56, -0.3, 0.035], [0.02, -0.2, 0.03]]) B.pillow('plaster', x, 0.015, y, s, s * 0.6, s, { e: 0.8, nu: 5, nv: 3, color: [0.42, 0.36, 0.32] }); // it was pushed out
  const look = P.part('look', [hx, hy, z - 0.03], b => { eyes(b, 0, 0, 0, 0.058, 0.04, [0.5, 0.32, 0.06]); for (const s of [-1, 1]) b.cut('glowA', Array.from({ length: 8 }, (_, i) => [s * 0.052 + Math.cos(i / 8 * TAU) * 0.03, Math.sin(i / 8 * TAU) * 0.03]), -0.021, -0.02, { sides: false, color: [1.5, 0.95, 0.2] }); for (const s of [-1, 1]) b.cut('soot', [[-0.004, -0.02], [0.004, -0.02], [0.004, 0.02], [-0.004, 0.02]].map(([x, y]) => [x + s * 0.052, y]), -0.026, -0.022, { sides: false, color: [0, 0, 0] }); });
  P.lamp(-0.3, 2.3, -1.3, [1, 0.62, 0.34], 1.3, 3.2, 0); const c = Math.cos(P.ry * Math.PI / 180), s = Math.sin(P.ry * Math.PI / 180); let sh = 1;
  P.update(S => { const dx = S.me.x - P.pos[0], dz = S.me.z - P.pos[2], lx = dx * c - dz * s, near = S.near(1.9), t = S.t % 6.3, want = near ? 0 : t < 0.14 || (t > 3.1 && t < 3.22) ? 0.05 : 1; sh += (want - sh) * (S.snap ? 1 : Math.min(1, S.dt * 14)); look.visible = sh > 0.08; look.scale.y = sh; look.position.x = hx - Math.max(-0.028, Math.min(0.028, lx * -0.012)); }); // it follows you, and is not there when you go and see
}

/** There used to be a second shelf on top of the rack. Most of it still is. The rest has come down across the aisle and stuck, high enough to run under. */
function toprack(P) {
  const { B, w } = P, D = 0.27, H = 1.15, wood = i => mul(WOOD, 0.75 + ((i * 37) % 7) * 0.08);
  const bottle = (x, y, z, c) => B.at({ x, y, z: z - 0.02, rx: 90 }, () => B.lathe('lacquer', 0, 0, 0, [[0.04, 0], [0.043, 0.16], [0.014, 0.25], [0.017, 0.31], [0, 0.31]], 6, { color: GLASS[c % 3] }));
  /** n bays of shelf, standing on y 0, from x0. miss: planks that are gone. */
  const bays = (n, bw, seed, gone = () => 0) => { for (let i = 0; i <= n; i++) B.at({ x: i * bw, rz: gone(i) ? 7 : 0 }, () => B.bevel('wood', -0.035, 0, -D, 0.035, H * (gone(i) || 1), D, 0.008, { color: wood(i + seed) })); for (let i = 0; i < n; i++) for (let r = 0; r <= 3; r++) { if (gone(i) && r > 1) continue; const y = r * (H - 0.04) / 3; B.bevel('wood', i * bw + 0.03, y, -D + 0.01, (i + 1) * bw - 0.03, y + 0.035, D - 0.01, 0.006, { color: wood(i + r + seed) }); if (r < 3) for (let q = 0; q < 5; q++) if (P.rnd() < 0.62) bottle(i * bw + (q + 0.6) * bw / 5.4, y + 0.08, P.rnd(-0.06, 0.1), q + i + r); } };
  // what is still standing
  B.at({ x: -w / 2 }, () => bays(3, 1.1, 1, i => i === 3 ? 0.62 : 0)); B.at({ x: w / 2 - 2.2 }, () => bays(2, 1.1, 4, i => i === 0 ? 0.5 : 0));
  // what is not: three bays, swung out and jammed between this rack and the next
  const [L, rise] = [P.o.span || 4.1, 0.75]; B.at({ x: P.o.fallAt || 0, y: 0.03, z: 0 }, () => B.at({ ry: -(90 - 9) }, () => B.at({ rz: Math.atan2(-rise, L) * 180 / Math.PI, y: rise, rx: 14 }, () => { bays(3, L / 3, 2); for (const s of [-1, 1]) B.at({ x: L * 0.5, y: H * 0.5, z: s * (D + 0.01), rz: s * 15 }, () => B.bevel('wood', -L * 0.52, -0.045, -0.014, L * 0.52, 0.045, 0.014, 0.006, { color: wood(3) })); })));
}
/** Under it: what was in the bottles, and what is left of the bottles. */
function smashed(P) {
  const { B, w, d } = P, pool = (x, z, r, k) => B.surf('marble', (u, v) => { const a = -u * TAU, q = r * (1 + 0.16 * Math.sin(a * 3 + k) + 0.1 * Math.sin(a * 5 + k * 2)) * v; return [x + Math.sin(a) * q * 1.25, 0.012 + k * 0.0004, z + Math.cos(a) * q]; }, 22, 1, { color: [0.13, 0.012, 0.035] });
  pool(0, 0, 0.62, 1); pool(0.75, 0.4, 0.24, 3); pool(-0.62, -0.42, 0.2, 5);
  for (let i = 0; i < 16; i++) { const a = P.rnd(0, TAU), r = P.rnd(0.2, 1); B.at({ x: Math.sin(a) * r * w / 2, y: 0.02, z: Math.cos(a) * r * d / 2, ry: P.rnd(0, 360), rz: P.rnd(-25, 25) }, () => { const s = P.rnd(0.04, 0.1); B.cut('lacquer', [[-s, 0], [s * 0.8, 0.01], [s * 0.2, s * 1.3]], -0.006, 0.006, { color: mul(GLASS[i % 3], 2) }); }); }
  for (const [x, z, a] of [[-0.85, 0.3, 40], [0.5, -0.5, 200], [1.0, -0.1, 110]]) B.at({ x, y: 0.045, z, ry: a, rx: 90 }, () => B.lathe('lacquer', 0, 0, 0, [[0.04, 0], [0.043, 0.16], [0.014, 0.25], [0.017, 0.31]], 7, { color: GLASS[(a / 10) % 3 | 0] }));
}
export default { tun, brickarch, toprack, smashed };
