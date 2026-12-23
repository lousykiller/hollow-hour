// Odette's Room, the grand half of it: a swan bed under a scallop shell, every costume she ever wore dropped on the way to her desk, and the last song all over the floor.
import { TAU, clamp, mix, smooth, whenAway, facing } from './grand_kit.js';
import { musicSheet } from './grand_shared.js';
const mul = (c, k) => c.map(q => q * k), GILT = [0.95, 0.76, 0.46], SHELL = [0.98, 0.9, 0.86], BLUSH = [0.62, 0.3, 0.34], DOWN = [1.02, 0.98, 1.0], SILK = [0.6, 0.24, 0.34], round = (pts, k = 3) => { const at = i => pts[clamp(i, 0, pts.length - 1)], out = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < k; j++) { const t = j / k, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); } return [...out, pts.at(-1)]; }, arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

/** A dress let fall on the floor: flat in the bodice, deep folds in the skirt, one sleeve thrown out. Lies along +z from neck to hem. */
function dropped(b, { L = 1.5, W = 0.62, c, trim, ph = 0, folds = 6, arm = 1 }) {
  const ridge = (u, v) => 0.5 + 0.5 * Math.cos(u * TAU * folds + ph + v * 2.6 * Math.sin(ph + 1)), skirt = v => clamp((v - 0.3) / 0.7), lean = v => 0.12 * Math.sin(v * 3 + ph) * v;
  const edge = q => 1 - q ** 6, half = v => v < 0.3 ? 0.17 - 0.05 * smooth(v / 0.3) : mix(0.12, W, skirt(v) ** 0.75);
  b.surf('velvet', (u, v0) => { const v = 1 - v0, q = (u - 0.5) * 2, t = skirt(v); return [q * half(v) * (1 + 0.07 * Math.sin(u * 9 + ph) * t) + lean(v), 0.012 + edge(q) * ((v < 0.3 ? 0.035 : 0.02) + (0.03 + 0.075 * t) * ridge(u, v) * (v < 0.3 ? 0.3 : 1)), (v - 0.5) * L + 0.05 * t * Math.cos(q * 1.5)]; }, folds * 4, 10, { color: p => mul(c, 0.5 + clamp((p[1] - 0.02) / 0.1) * 0.75) });
  b.tube('velvet', arc(folds * 3, t => { const q = (t - 0.5) * 2; return [q * W * (1 + 0.07 * Math.sin(t * 9 + ph)) + lean(1), 0.02 + edge(q) * (0.02 + 0.105 * ridge(t, 1)), 0.5 * L + 0.05 * Math.cos(q * 1.5), 0.022]; }), 4, { color: trim });
  b.tube('velvet', arc(4, t => [(t - 0.5) * 0.26 + lean(0.3), 0.055, -0.2 * L, 0.02]), 5, { color: trim }); // sash
  for (const s of [-1, 1]) b.tube('velvet', [[s * 0.14, 0.035, -0.47 * L, 0.05], [s * (0.27 + (s === arm ? 0.1 : 0)), 0.035, (s === arm ? -0.5 : -0.38) * L, 0.045], [s * (0.33 + (s === arm ? 0.2 : -0.05)), 0.03, (s === arm ? -0.56 : -0.22) * L, 0.055]], 6, { color: mul(c, 0.8) });
}
const slipper = (b, c) => { b.pillow('velvet', 0, 0.03, 0.03, 0.075, 0.05, 0.2, { e: 0.8, nu: 9, nv: 5, color: c }); b.pillow('velvet', 0, 0.055, -0.03, 0.05, 0.02, 0.09, { e: 0.9, nu: 7, nv: 4, color: mul(c, 0.25) }); b.tube('lacquer', [[0, 0.03, -0.075, 0.016], [0, 0, -0.085, 0.009]], 5, { color: GILT }); };

export default {
  /** Two swans carry it, a scallop shell is its headboard, and silk falls from a crown. When nobody looks, one of the swans turns its head and the blanket is somewhere else. */
  canopybed(P) {
    const { B, w, h, d } = P, W = w / 2, D = d / 2, N = 11;
    // the shell: pleated, scalloped, cupped towards whoever sleeps in it
    const span = 1.72, rib = u => Math.abs(Math.sin(u * N * Math.PI)), S0 = 0.46, shell = (u, v) => { const a = (u - 0.5) * 2 * span, r = v * (0.93 + 0.07 * rib(u) ** 0.6); return [Math.sin(a) * (W + 0.14) * r, S0 + Math.max(-0.12, Math.cos(a)) * 1.56 * r, D - 0.07 - 0.3 * v * v + 0.055 * rib(u) * v]; };
    for (const back of [0, 1]) B.surf('lacquer', (u, v) => shell(back ? u : 1 - u, v), N * 4, 5, { color: p => { const x = p[0] / (W + 0.14), y = (p[1] - S0) / 1.56, k = rib(Math.atan2(x, y) / span / 2 + 0.5), t = clamp(Math.hypot(x, y)); return SHELL.map((q, i) => mix(BLUSH[i], q, clamp(0.12 + k * 0.75 + (t - 0.6) * 0.5)) * mix(0.62, 1.08, t)); } });
    B.tube('brass', arc(N * 4, t => [...shell(t, 1), 0.026]), 5, { color: GILT }); B.pillow('lacquer', 0, S0 + 0.12, D - 0.12, 0.42, 0.34, 0.12, { e: 0.9, nu: 10, nv: 6, color: SHELL });
    // the two swans at the foot. Their necks make a heart, as in the catalogue
    const heads = [], neck = [[0.7, 0.46, 0, 0.13], [0.86, 0.78, -0.02, 0.092], [0.86, 1.06, -0.03, 0.07], [0.7, 1.34, -0.03, 0.06], [0.48, 1.47, -0.03, 0.054], [0.28, 1.4, -0.03, 0.05], [0.19, 1.24, -0.03, 0.05]], z0 = -D + 0.14;
    for (const s of [-1, 1]) {
      B.pillow('lacquer', s * 0.72, 0.4, z0 + 0.1, 0.52, 0.46, 0.56, { e: 0.85, nu: 13, nv: 8, color: p => mul(DOWN, 0.66 + 0.36 * clamp(p[1] / 0.6)) }); { const n = round(neck).map(([x, y, q, r]) => [s * x, y, z0 + q, r]), M = n.length - 1; B.surf('lacquer', (u, v) => { const i = Math.round(v * M), a = n[Math.max(0, i - 1)], c = n[Math.min(M, i + 1)], p = n[i], L = Math.hypot(c[0] - a[0], c[1] - a[1]), tx = (c[0] - a[0]) / L, ty = (c[1] - a[1]) / L, g = u * TAU, k = Math.sin(g) * p[3]; return [p[0] + ty * k, p[1] - tx * k, p[2] + Math.cos(g) * p[3]]; }, 10, M, { color: DOWN }); } // one skin, no joints
      heads.push(P.part('head' + s, [s * 0.19, 1.24, z0 - 0.03], b => { b.pillow('lacquer', 0, -0.05, 0, 0.12, 0.17, 0.12, { e: 0.95, nu: 9, nv: 6, color: DOWN }); b.tube('lacquer', [[-s * 0.01, -0.1, 0, 0.044], [-s * 0.03, -0.19, 0, 0.03], [-s * 0.045, -0.24, 0, 0.012]], 7, { color: [1.0, 0.42, 0.12] }); b.pillow('lacquer', 0, -0.1, 0, 0.1, 0.045, 0.1, { e: 0.9, nu: 8, nv: 4, color: [0.05, 0.04, 0.05] }); for (const k of [-1, 1]) b.pillow('lacquer', 0, -0.05, k * 0.056, 0.024, 0.028, 0.014, { e: 1, nu: 6, nv: 4, color: [0.05, 0.04, 0.05] }); }));
      // wings swept back along the bed, long feathers over short
      for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) { const L = 1.0 + row * 0.16 - i * 0.1, a = 6 + i * 9 + row * 7; B.at({ x: s * (W - 0.02 - row * 0.02), y: 0.34 + row * 0.05 - i * 0.015, z: z0 + 0.12, rx: -a, ry: s * 3 }, () => B.pillow('lacquer', 0, 0, L / 2, 0.045, 0.15, L, { e: 0.75, nu: 6, nv: 6, color: p => mul(DOWN, (0.6 + 0.13 * row) * (0.8 + 0.3 * clamp(p[1] / 0.9))) })); }
      B.cut('brass', [[-0.14, 0], [0.14, 0], [0.17, 0.06], [0.07, 0.07], [0.03, 0.12], [-0.03, 0.12], [-0.07, 0.07], [-0.17, 0.06]].map(q => [q[0] + s * 0.72, q[1]]), z0 - 0.12, z0 + 0.1, { color: GILT }); // webbed feet, in brass: she insisted
      B.bevel('lacquer', s > 0 ? W - 0.1 : -W + 0.02, 0.22, -D + 0.3, s > 0 ? W - 0.02 : -W + 0.1, 0.46, D - 0.08, 0.02, { color: mul(SHELL, 0.8) }); B.lathe('brass', s * (W - 0.09), 0, D - 0.2, [[0.05, 0], [0.07, 0.08], [0.03, 0.22]], 8, { color: GILT });
    }
    B.bevel('lacquer', -W + 0.2, 0.24, -D + 0.05, W - 0.2, 0.56, -D + 0.13, 0.02, { color: mul(SHELL, 0.85) }); B.tube('brass', arc(12, t => [mix(-0.62, 0.62, t), 0.5 - 0.09 * Math.sin(t * Math.PI), -D + 0.035, 0.014]), 5, { color: GILT });
    // the crown, and the silk that falls from it down both sides of the shell
    const cz = D - 0.34, cy = h - 0.3; B.lathe('brass', 0, cy, cz, [[0.3, 0], [0.34, 0.03], [0.31, 0.08], [0.33, 0.1]], 16, { color: GILT }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; B.at({ x: Math.sin(a) * 0.32, y: cy + 0.1, z: cz + Math.cos(a) * 0.32, ry: a * 180 / Math.PI }, () => { B.tube('brass', [[0, 0, 0, 0.026], [0, 0.1, 0.02, 0.016], [0, 0.17, 0.04, 0.003]], 5, { color: GILT }); B.pillow('lacquer', 0, 0.185, 0.045, 0.045, 0.045, 0.045, { e: 1, nu: 6, nv: 4, color: DOWN }); }); }
    for (const s of [-1, 1]) {
      const wid = v => v < 0.55 ? mix(0.56, 0.24, smooth((v - 0.2) / 0.35)) : mix(0.24, 0.62, smooth((v - 0.55) / 0.45)), out = v => mix(0.2, W + 0.12, smooth(v / 0.42)) - 0.05 * Math.sin(clamp((v - 0.5) / 0.5) * Math.PI);
      B.surf('velvet', (u, v) => { const t = v, a = u * TAU * 5, f = 0.022 + 0.03 * t; return [s * (out(t) - (1 - u) * 0.62 * wid(t) + f * Math.sin(a)), cy + 0.02 - (cy - 0.01) * t ** 0.92 - 0.1 * Math.sin(t * Math.PI) * u, mix(cz + 0.26, D - 0.12, smooth(t / 0.4)) - u * wid(t) + 0.02 * Math.cos(a)]; }, 20, 12, { color: p => mul(SILK, (0.8 + 0.4 * Math.sin(p[2] * 46 + p[1] * 3)) * (0.75 + 0.35 * clamp(p[1] / 2))) });
      B.pillow('brass', s * (W + 0.1), 1.05, D - 0.24, 0.1, 0.07, 0.3, { e: 0.8, nu: 10, nv: 5, color: GILT }); B.tube('brass', [[s * (W + 0.15), 1.03, D - 0.3, 0.014], [s * (W + 0.16), 0.8, D - 0.31, 0.024], [s * (W + 0.16), 0.7, D - 0.31, 0.03]], 6, { color: GILT });
    }
    // mattress, a heap of pillows without a dent, and a bolster
    B.pillow('linen', 0, 0.52, -0.02, w - 0.22, 0.28, d - 0.34, { e: 0.22, nu: 12, nv: 5, color: DOWN });
    for (const s of [-1, 1]) { B.at({ x: s * 0.45, y: 0.86, z: D - 0.32, rx: 28, rz: -s * 4 }, () => B.pillow('linen', 0, 0, 0, 0.8, 0.44, 0.2, { e: 0.55, nu: 11, nv: 7, color: DOWN })); B.at({ x: s * 0.3, y: 0.8, z: D - 0.58, rx: 38, rz: s * 9 }, () => B.pillow('velvet', 0, 0, 0, 0.44, 0.36, 0.15, { e: 0.6, nu: 10, nv: 6, color: s > 0 ? SILK : [0.55, 0.44, 0.62] })); }
    B.tube('velvet', [[-0.6, 0.79, D - 0.76, 0.03], [-0.56, 0.79, D - 0.76, 0.085], [0.56, 0.79, D - 0.76, 0.085], [0.6, 0.79, D - 0.76, 0.03]], 9, { color: [0.86, 0.68, 0.46] });
    const quilt = (top, hump) => b => b.surf('velvet', (u, v) => { const x = (u - 0.5) * 2, z = mix(-D + 0.12, top, v), ax = Math.abs(x), flat = 0.8, over = Math.max(0, ax - flat) / (1 - flat), X = Math.sign(x) * (Math.min(ax, flat) / flat * (W - 0.1) + over * 0.03), q = hump ? 0.17 * Math.exp(-(((X - 0.42) / 0.2) ** 2)) * Math.exp(-(((z - 0.05) / 0.62) ** 4)) * (1 + 0.25 * Math.exp(-(((z + 0.1) / 0.14) ** 2))) : 0, foot = clamp((-D + 0.2 - z) / 0.08); return [X, 0.7 + q + 0.05 * Math.abs(Math.sin(u * TAU * 2.5) * Math.sin(v * TAU * 1.5)) * (1 - over) - over * 0.26 - foot * 0.16, z]; }, 20, 12, { color: p => { const g = Math.abs(Math.sin((p[0] / (W - 0.1) * 0.8 + 1) * 0.5 * TAU * 2.5) * Math.sin((p[2] + D - 0.12) / (top + D - 0.12) * TAU * 1.5)); return [0.5 + g * 0.34, 0.4 + g * 0.3, 0.56 + g * 0.3]; } });
    const fold = z => b => b.pillow('linen', 0, 0.74, z, w - 0.16, 0.06, 0.26, { e: 0.35, nu: 18, nv: 5, color: DOWN, f: p => [p[0], p[1] - Math.max(0, Math.abs(p[0]) - W + 0.16) * 1.4, p[2]] });
    const neat = P.part('neat', [0, 0, 0], b => { quilt(0.12, 0)(b); fold(0.18)(b); }), up = P.part('risen', [0, 0, 0], b => { quilt(0.4, 1)(b); }, { hidden: true });
    let sink = 0; whenAway(P, 2.2, (n, S) => { const r = n % 2 === 1, m = S.near(9); neat.visible = !r; up.visible = r; heads[n % 4 < 2 ? 0 : 1].rotation.y = r && m ? clamp(facing(P, m), -1.5, 1.5) : 0; }); P.when(S => Object.keys(S.puz.book?.bed || {}).length, (v, now) => { if (v && !now) { neat.visible = false; up.visible = true; sink = 1; } }); // sit down, and somebody on the other side rolls over
    P.update(S => { sink = Math.max(0, sink - S.dt * 0.35); up.rotation.z = 0.035 * Math.sin(sink * Math.PI); if (up.visible) up.scale.y = 1 + 0.006 * Math.sin(S.t * 1.5) * (S.dist < 2 ? 0 : 1); }); // it breathes until you lean in
    P.lamp(0, 1.7, -D - 0.4, [0.62, 0.68, 1], 0.55, 4, 0); P.lamp(-0.2, 1.75, 0.1, [1, 0.74, 0.5], 0.9, 3, 0);
  },

  /** Follow it: every part she ever played, let fall one after another between the rail and her writing desk. The last thing she took off is the crown. */
  od_gowntrail(P) {
    const { B } = P, at = (x, z, ry, fn) => B.at({ x: x - P.pos[0], z: z - P.pos[2], ry }, fn), SUN = [0.95, 0.66, 0.2], G2 = mul(GILT, 1.3);
    at(13.75, 8.35, -62, () => dropped(B, { L: 1.75, W: 0.74, c: [0.78, 0.09, 0.1], trim: GILT, ph: 0.4, folds: 7 }));
    at(13.3, 6.55, 18, () => dropped(B, { L: 1.5, W: 0.62, c: SUN, trim: [0.98, 0.94, 0.84], ph: 2.2, folds: 8, arm: -1 }));
    at(14.3, 4.75, -38, () => dropped(B, { L: 1.55, W: 0.6, c: [0.16, 0.34, 0.62], trim: [0.85, 0.9, 1.0], ph: 4.0, folds: 6 }));
    at(12.75, 4.55, 74, () => { for (const s of [0, 1]) B.at({ x: s * 0.17, y: s * 0.012, ry: s * 24 }, () => { B.pillow('linen', 0, 0.02, 0, 0.085, 0.03, 0.42, { e: 0.6, nu: 8, nv: 4, color: DOWN }); for (let k = 0; k < 4; k++) B.tube('linen', [[-0.03 + k * 0.02, 0.022, -0.2, 0.012], [-0.038 + k * 0.026, 0.018, -0.3 - (k === 1 || k === 2 ? 0.03 : 0), 0.008]], 5, { color: DOWN }); }); }); // her long gloves
    at(12.95, 5.3, 200, () => slipper(B, SUN)); at(13.95, 5.75, 80, () => B.at({ y: 0.035, rz: 88 }, () => slipper(B, SUN)));
    at(12.5, 3.95, 30, () => { B.tube('brass', arc(14, t => { const a = (t - 0.5) * 4.4; return [Math.sin(a) * 0.12, 0.012, -Math.cos(a) * 0.12, 0.011]; }), 5, { color: G2 }); for (let i = -3; i <= 3; i++) { const a = i * 0.42, H = 0.15 - Math.abs(i) * 0.03, e = [Math.sin(a) * 0.15, H, -Math.cos(a) * 0.15]; B.tube('brass', [[Math.sin(a) * 0.12, 0.012, -Math.cos(a) * 0.12, 0.012], [...e, 0.003]], 4, { color: G2 }); B.pillow('lacquer', e[0], H + 0.012, e[2], 0.03, 0.036, 0.03, { e: 1, nu: 6, nv: 4, color: [1.0, 1.1, 1.3] }); } });
  },

  /** Her last song, thrown at the ceiling. Page on page round the harp, and one that has not finished falling. */
  od_music(P) {
    const { B } = P, r = musicSheet(P), page = (b, bend, k) => b.surf('paint', (u, v) => [(u - 0.5) * 0.44, 0.006 + bend * (u - 0.5) ** 2 * 0.4 + bend * 0.15 * (v - 0.5) ** 2, (0.5 - v) * 0.31], 4, 2, { color: [k, k, k * 0.98], uv: (u, v) => [mix(r[0], r[2], u), mix(r[1], r[3], v)] });
    for (let i = 0; i < 17; i++) { const a = i * 2.4 + 0.5, R = 0.72 + 0.32 * Math.sqrt(i) + 0.1 * Math.sin(i * 5); B.at({ x: Math.sin(a) * R * 1.08, z: Math.cos(a) * R, y: 0.001 * (i % 5) + 0.02, ry: i * 77 }, () => page(B, [0.1, 0.45, 0.2, 0.7][i % 4], 1.0 + 0.14 * (i % 3))); }
    const last = P.part('last', [0.55, 1.5, 0.75], b => page(b, 0.5, 1.25)); P.update(S => { const t = (S.t * 0.09) % 1; last.position.set(0.55 + 0.32 * Math.sin(t * 19), 2.3 * (1 - t) + 0.02, 0.75 + 0.16 * Math.cos(t * 13)); last.rotation.set(0.4 * Math.cos(t * 19) * (1 - t), t * 4, 0.55 * Math.cos(t * 19) * (1 - t)); });
  },

  /** A standing lamp by the writing desk: silk shade the size of an umbrella, deep fringe. */
  silklamp(P) {
    const { B, h } = P, y = h - 0.46, R = 0.36, at = (a, r, Y) => [Math.sin(a) * r, Y, Math.cos(a) * r]; B.lathe('brass', 0, 0, 0, [[0.2, 0], [0.19, 0.04], [0.06, 0.09], [0.03, 0.2], [0.045, 0.62], [0.022, 0.72], [0.02, y + 0.2]], 10, { color: GILT });
    B.surf('glowB', (u, v) => { const a = u * TAU, t = 1 - v, r = (0.1 + (R - 0.1) * t ** 0.62) * (1 + 0.05 * t * Math.cos(a * 8)); return at(a, r, y + 0.36 - 0.34 * t - 0.035 * t * Math.cos(a * 8)); }, 32, 5, { color: p => { const t = clamp((y + 0.36 - p[1]) / 0.36); return [1.25 * (1.2 - 0.5 * t), 0.5 * (1.2 - 0.6 * t), 0.3 * (1.1 - 0.7 * t)]; } });
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, c = Math.cos(a * 8), r = R * (1 + 0.05 * c); B.tube('velvet', [[...at(a, r, y + 0.02 - 0.035 * c), 0.01], [...at(a, r * 1.01, y - 0.13 - 0.05 * c), 0.008]], 3, { color: i % 2 ? GILT : SILK }); }
    B.pillow('brass', 0, y + 0.4, 0, 0.09, 0.11, 0.09, { e: 1, nu: 8, nv: 5, color: GILT }); P.halo(0, y + 0.12, 0, 2.2, 'base', 0.5); P.lamp(0.1, y - 0.1, 0, [1, 0.66, 0.36], 2.6, 6, 0);
  },
};
