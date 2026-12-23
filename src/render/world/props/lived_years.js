// A hundred years of nobody: wallpaper letting go, ceilings coming down, water and snow finding the way in. Cheap pieces used in many rooms.
import { TAU, BONE, DARK, MID, mul, arc } from './lived_kit.js';

export default {
  /** A tongue of wallpaper that has let go at the top and curled down over itself. Bare plaster and laths behind. */
  lv_peel: P => {
    const { B, w, h } = P, z0 = P.d / 2 - 0.012, n = 9, jag = Array.from({ length: n + 1 }, () => P.rnd(-1, 1)), L = i => -w / 2 + 0.05 * jag[i], R = i => w / 2 + 0.06 * jag[n - i], fold = h * P.rnd(0.24, 0.4), o = [];
    for (let i = 0; i <= n; i++) o.push([R(i) * (1 - 0.25 * (1 - i / n) ** 2), h * i / n]); for (let i = n; i >= 0; i--) o.push([L(i) * (1 - 0.3 * (1 - i / n) ** 2), h * i / n + 0.04 * jag[i]]);
    B.cut('plaster', o, z0 - 0.003, z0, { sides: false, color: p => mul([0.62, 0.57, 0.5], 0.8 + 0.2 * Math.sin(p[0] * 13 + p[1] * 7)) }); const c = [P.rnd(-0.1, 0.1) * w, h * P.rnd(0.6, 0.78)], hole = arc(11, t => [c[0] + Math.sin(t * TAU) * w * (0.24 + 0.04 * Math.sin(t * 40)), c[1] + Math.cos(t * TAU) * h * (0.14 + 0.03 * Math.cos(t * 31))]).slice(0, -1);
    B.cut('soot', hole, z0 - 0.006, z0 - 0.004, { sides: false, color: [0.35, 0.28, 0.25] }); for (let y = c[1] - h * 0.13; y < c[1] + h * 0.13; y += 0.055) { const k = Math.sqrt(Math.max(0, 1 - ((y - c[1]) / (h * 0.16)) ** 2)) * w * 0.22; B.box('wood', c[0] - k, y, z0 - 0.011, c[0] + k, y + 0.034, z0 - 0.005, { skip: 'Z', color: mul(MID, P.rnd(0.6, 0.9)) }); }
    const drop = h * P.rnd(0.42, 0.6), lean = P.rnd(-0.05, 0.05); B.surf('parchment', (u, v) => { const a = v * 1.0, t = a < 0.3 ? a / 0.3 : 1, q = a < 0.3 ? 0 : (a - 0.3) / 0.7, x = (0.5 - u) * w * (0.86 - 0.22 * q), th = t * Math.PI; return [x + lean * q + 0.02 * Math.sin(u * 7) * q, fold + 0.07 * Math.sin(th) - (1 - Math.cos(th)) * 0.0 - q * drop * (0.55 + 0.1 * Math.sin(u * 5)), z0 - 0.012 - 0.06 * (1 - Math.cos(th)) / 2 * 1.2 - 0.05 * Math.sin(q * Math.PI) - 0.06 * q * q]; }, 6, 12, { color: p => mul([0.62, 0.54, 0.42], 0.75 + 0.25 * Math.sin(p[0] * 17 + p[1] * 9)) });
  },
  /** Where the ceiling came down: a ragged hole with laths across it, and the pieces on the floor. */
  lv_plaster: P => {
    const { B, w, d } = P, H = (P.o.c ?? 4.4) - 0.02, R = arc(15, t => 0.8 + 0.2 * Math.sin(t * 37 + P.pos[0]) * Math.cos(t * 21)).slice(0, -1), ring = (k, y) => R.map((r, i) => { const a = i / R.length * TAU; return [Math.sin(a) * w / 2 * r * k, y, Math.cos(a) * d / 2 * r * k]; });
    const o = ring(0.8, 0).map(p => [p[0], p[2]]); B.at({ y: H, rx: 90 }, () => { B.cut('soot', o, -0.004, 0.002, { sides: false, color: [0.22, 0.18, 0.2] }); for (let q = -d * 0.32; q < d * 0.34; q += 0.085) { const k = Math.sqrt(Math.max(0, 1 - (q / (d * 0.42)) ** 2)) * w * 0.38; if (P.rnd() < 0.2) continue; B.box('wood', -k, q, 0.004, k * P.rnd(0.5, 1), q + 0.045, 0.014, { color: mul(DARK, P.rnd(0.7, 1.2)) }); } });
    B.at({ x: w * 0.22, y: H, z: 0, rx: 0, rz: -38 }, () => B.box('wood', -0.02, -0.55, -0.02, 0.02, 0, 0.0, { color: DARK })); // one lath hanging
    for (let i = 0; i < 17; i++) { const a = P.rnd(0, TAU), r = P.rnd() ** 0.8, s = P.rnd(0.05, 0.17) * (1.15 - 0.6 * r); B.at({ x: Math.sin(a) * r * w * 0.5, z: Math.cos(a) * r * d * 0.5, y: 0.012 + (r < 0.3 ? 0.03 : 0), ry: P.rnd(0, 360), rx: P.rnd(-14, 14), rz: P.rnd(-14, 14) }, () => B.cut('plaster', [[-s, -s * 0.5], [s * 0.4, -s * 0.8], [s, s * 0.1], [s * 0.2, s * 0.8], [-s * 0.8, s * 0.5]].map(q => q), -0.012, 0.012, { color: mul([0.8, 0.76, 0.68], P.rnd(0.7, 1.1)) })); if (i < 9) B.pillow('plaster', Math.sin(a + 1) * r * w * 0.4, 0.015, Math.cos(a + 1) * r * d * 0.4, s * 0.9, 0.05, s * 0.7, { e: 0.4, nu: 6, nv: 3, color: mul([0.75, 0.7, 0.62], P.rnd(0.7, 1)) }); }
  },
  /** A bucket under a leak. It was full in 1927. */
  lv_drip: P => {
    const { B } = P, H = (P.o.c ?? 4.4); B.lathe('iron', 0, 0, 0, [[0.11, 0], [0.16, 0.28], [0.17, 0.29], [0.155, 0.29], [0.15, 0.255]], 12, { color: [1.1, 1.1, 1.2] }); B.lathe('glass', 0, 0.262, 0, [[0.152, 0], [0, 0.001]], 12, { color: [0.3, 0.5, 0.8] }); B.lathe('soot', 0, 0.25, 0, [[0.15, 0], [0, 0.001]], 12, { color: [0.5, 0.6, 0.8] }); B.tube('iron', arc(8, t => [Math.cos(t * Math.PI) * 0.17, 0.27 - 0.13 * Math.sin(t * Math.PI) * 0.5, -0.17 * Math.sin(t * Math.PI), 0.006]), 4);
    const drop = P.part('drop', [0, H, 0], b => b.pillow('porcelain', 0, 0, 0, 0.016, 0.03, 0.016, { e: 1, nu: 5, nv: 4, color: [0.6, 0.8, 1.2] })); const T0 = 3.1 + P.rnd(0, 1.4); P.update(S => { const t = S.t % T0; const y = H - 0.02 - 4.9 * Math.max(0, t - 0.8) ** 2; drop.visible = y > 0.27; drop.position.y = y; drop.scale.setScalar(t < 0.8 ? 0.3 + t * 0.9 : 1); });
  },
  /** Snow that has come in through a broken pane and never melted. */
  lv_snowin: P => { const { B, w, d } = P; B.surf('snow', (u, v) => { const x = (u - 0.5) * w * (1 - 0.35 * v * v), k = Math.max(0, 1 - (2 * u - 1) ** 2); return [-x, 0.006 + P.h * k ** 0.7 * (1 - v) ** 1.6 * (0.8 + 0.2 * Math.sin(u * 11)), d / 2 - v * d * (0.55 + 0.45 * k) ]; }, 14, 7, { color: [0.9, 0.95, 1.05] }); },
};
