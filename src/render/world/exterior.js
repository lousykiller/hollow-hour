// The Drive (mansion facade, porch, gates, van, dead trees, snow) and the Clock Tower interior.
import { bend } from '../style.js';
import { stillFlakes } from './storm.js';
import { shared } from './materials.js';
import { crookPine } from './props/grounds_kit.js';
import * as THREE from 'three';
import { Wall, Builder } from './geo.js';
import { gear, disc, T } from './mansion.js';
import { ELEC, MOON, WARM, newel } from './fixtures.js';
import { icicles, lump, live, snowHeight } from './props/grounds_kit.js';

const TAU = Math.PI * 2;
export const YARD_MOON = [-0.385, 0.49, -0.785];
export const TOWER_MOON = [0.07, 0.29, -0.955];

function box(C, mat, x0, y0, z0, x1, y1, z1, color, cell = 1.2, skip) { C.B.box(mat, x0, y0, z0, x1, y1, z1, { color, cell, skip }); }

// exterior window: stone frame, pane (lit or dark), mullions
function extWindow(C, F, s, y, w, h, lit, arch = true) {
  const B = C.B, r = w / 2, spring = arch ? y + h - r : y + h;
  const col = lit >= 2 ? [2.1, 1.15, 0.42] : lit === 1 ? [0.85, 0.42, 0.13] : [0.035, 0.07, 0.16];
  const glass = lit === 3 ? 'glowN' : lit ? 'glowW' : 'glowA'; // 3: the one window that is awake before the power is back
  B.surf(glass, (u, v) => { const x = s - r + w * u, top = arch ? spring + Math.sqrt(Math.max(0, r * r - (x - s) ** 2)) : y + h; return F.p(x, y + (top - y) * v, 0.04); }, lit === 3 ? 26 : arch ? 8 : 1, lit === 3 ? 14 : 3,
    { color: p => { const v = (p[1] - F.o[1] - y) / h, x = p[0] - F.o[0] - s, k = lit === 3 ? (0.16 + 0.95 * Math.exp(-((x - 0.06) ** 2) * 5 - (v - 0.34) ** 2 * 5)) * (0.88 + 0.12 * Math.sin(p[0] * 62)) : 0.55 + 0.6 * (1 - Math.min(1, v)); return col.map(c => c * k); } });
  if (lit) for (const e of [-1, 1]) B.surf(glass, (u, v) => { const x = s + e * (r * (0.995 - (e > 0 ? 1 - u : u) * (0.36 + 0.24 * (1 - v) ** 2 * (v > 0.3 ? 1 : 0.55)))), top = arch ? spring + Math.sqrt(Math.max(0, r * r - (x - s) ** 2)) : y + h; return F.p(x, y + (top - y) * v, 0.046); }, 5, 4, { color: p => { const k = 0.5 + 0.35 * Math.sin((p[0] - s) * 55); return [col[0] * 0.3 * k, col[1] * 0.14 * k, col[2] * 0.16 * k]; } });
  if (lit !== 3) F.box(B, 'soot', s - 0.035, s + 0.035, y, y + h - 0.04, 0.04, 0.075); if (lit !== 3) for (const yy of [y + h * 0.36, y + h * 0.68]) F.box(B, 'soot', s - r, s + r, yy - 0.03, yy + 0.03, 0.04, 0.075);
  const st = [0.75, 0.76, 0.85];
  F.box(B, 'stone', s - r - 0.16, s - r, y, spring, 0, 0.14, { color: st }); F.box(B, 'stone', s + r, s + r + 0.16, y, spring, 0, 0.14, { color: st });
  F.box(B, 'stone', s - r - 0.28, s + r + 0.28, y - 0.17, y, 0, 0.28, { color: st }); F.box(B, 'snow', s - r - 0.26, s + r + 0.26, y, y + 0.07, 0.1, 0.27);
  if (arch) B.tube('stone', Array.from({ length: 11 }, (_, i) => { const a = i / 10 * Math.PI; return [...F.p(s - Math.cos(a) * (r + 0.08), spring + Math.sin(a) * (r + 0.08), 0.08), 0.1]; }), 5, { color: st });
  else F.box(B, 'stone', s - r - 0.22, s + r + 0.22, y + h, y + h + 0.24, 0, 0.2, { color: st });
}

/** The window that is awake: the opening film pushes in until it fills the screen, so it is made like a thing to hold. Old sashes with a fan on top, frost in the corners, shutters, a sad stone face over it, cracked brick. */
function heroWindow(C, F, s, y, w, h) {
  const B = C.B, r = w / 2, spring = y + h - r, at = (x, yy, d, fn, rz = 0) => { const p = F.p(x, yy, d); B.at({ x: p[0], y: p[1], z: p[2], rz }, fn); }, wood = { color: [0.5, 0.52, 0.6] }, stone = [0.72, 0.74, 0.86];
  const arc = (rad, d, t, mat, o, n = 14) => B.tube(mat, Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return [...F.p(s - Math.cos(a) * rad, spring + Math.sin(a) * rad, d), t]; }), 6, o);
  // sashes: a frame round the pane, a fan in the arch, two bars that sag a little
  arc(r - 0.03, 0.07, 0.034, 'panel', wood); arc(r * 0.42, 0.075, 0.018, 'panel', wood, 8);
  for (const e of [-1, 1]) at(s + e * (r - 0.03), y, 0.05, () => B.bevel('panel', -0.034, 0, 0, 0.034, h - r, 0.055, 0.01, wood));
  for (const a of [0.52, 1.05, 2.09, 2.62]) B.tube('panel', [[...F.p(s - Math.cos(a) * r * 0.42, spring + Math.sin(a) * r * 0.42, 0.075), 0.016], [...F.p(s - Math.cos(a) * (r - 0.03), spring + Math.sin(a) * (r - 0.03), 0.075), 0.016]], 4, wood);
  for (const [yy, t, z] of [[y + 0.03, 0.045, 0], [y + h * 0.36, 0.034, 0.5], [spring, 0.042, -0.3]]) at(s, yy, 0.05, () => B.bevel('panel', -r + 0.02, -t, 0, r - 0.02, t, 0.06, 0.01, wood), z); at(s, y, 0.052, () => B.bevel('panel', -0.026, 0, 0, 0.026, h - r + 0.24, 0.052, 0.008, wood));
  // frost creeping in from the corners of the panes
  for (const [cx, cy, sx, sy, k] of [[-r + 0.06, 0.08, 1, 1, 1], [r - 0.06, 0.08, -1, 1, 0.8], [-0.03, 0.08, -1, 1, 0.5], [0.03, 0.08, 1, 1, 0.45], [r - 0.06, h * 0.36 + 0.04, -1, 1, 0.7], [-r + 0.06, h * 0.36 + 0.04, 1, 1, 0.45], [-r + 0.06, h - r - 0.05, 1, -1, 0.5]]) B.surf('snow', (u, v) => { const a = (sx * sy > 0 ? 1 - u : u) * Math.PI / 2, q = v * 0.27 * k * (0.62 + 0.38 * Math.abs(Math.sin(a * 5 + cx * 9))) * (0.75 + 0.5 * Math.abs(Math.cos(a * 1.0 - 0.78) - 0.7)); return F.p(s + cx + sx * Math.cos(a) * q, y + cy + sy * Math.sin(a) * q, 0.07); }, 12, 2, { color: [0.75, 0.88, 1.1] });
  { const p = F.p(s, y + 1.1, 0.75); C.lamp(p[0], p[1], p[2], [1, 0.56, 0.24], 1.5, 3.2, 0, { keep: 1 }); } // its light on the brick, the shutters and the snow of the sill
  // snow on the sill, icicles under it
  B.surf('snow', (u, v) => { const x = (u - 0.5) * (w + 0.5), a = v * Math.PI, e = Math.min(1, 9 * u, 9 * (1 - u)); return F.p(s + x, y - 0.005 + Math.sin(a) * e * (0.075 + 0.05 * lump(x * 4, 1, 2)), 0.29 - 0.22 * (0.5 - 0.5 * Math.cos(a))); }, 18, 5);
  icicles(B, F.p(s - r - 0.24, y - 0.17, 0.25), F.p(s + r + 0.24, y - 0.17, 0.25), 13, 0.34, 9);
  // over it a keystone with a face that has been crying for a hundred years
  at(s, y + h + 0.05, 0.02, () => { B.cut('stone', [[-0.13, -0.2], [0.13, -0.2], [0.2, 0.36], [-0.2, 0.36]], 0, 0.2, { color: stone }); const f = { color: [0.82, 0.84, 0.96], nu: 9, nv: 6, e: 0.9 }; B.pillow('stone', 0, 0.09, 0.2, 0.25, 0.36, 0.14, f); B.pillow('stone', 0, 0.09, 0.28, 0.05, 0.13, 0.08, f); B.pillow('stone', 0, 0.19, 0.265, 0.21, 0.045, 0.06, f); for (const e of [-1, 1]) { B.pillow('soot', e * 0.058, 0.142, 0.268, 0.06, 0.04, 0.02, { color: [0.2, 0.2, 0.25], nu: 7, nv: 4 }); B.tube('soot', [[e * 0.06, 0.13, 0.276, 0.007], [e * 0.066, 0.04, 0.272, 0.009], [e * 0.06, -0.06, 0.245, 0.004]], 4, { color: [0.3, 0.32, 0.4] }); } B.pillow('soot', 0, -0.012, 0.262, 0.07, 0.03, 0.02, { color: [0.15, 0.15, 0.2], nu: 7, nv: 4 }); B.pillow('snow', 0, 0.37, 0.1, 0.42, 0.09, 0.24, { e: 0.8, nu: 8, nv: 4 }); });
  // shutters: the left one still holds, the right one has let go of its top hinge
  for (const [e, rz, dy] of [[-1, 0, 0], [1, -6, -0.06]]) at(s + e * (r + 0.47), y + 0.02 + dy, 0.03, () => { const c = { color: [0.34, 0.46, 0.48] }; for (const x of [-0.24, 0.17]) B.bevel('panel', x, 0, 0, x + 0.07, 1.98, 0.06, 0.012, c); for (const yy of [0, 0.95, 1.9]) B.bevel('panel', -0.24, yy, 0, 0.24, yy + 0.09, 0.058, 0.012, c); for (let i = 0; i < 18; i++) { if (e > 0 && (i === 5 || i === 12)) continue; const yy = 0.13 + i * 0.1 + (i > 8 ? 0.06 : 0); B.at({ x: 0, y: yy, z: 0.032, rx: -32, rz: e > 0 && i === 11 ? 9 : 0 }, () => B.box('panel', -0.175, -0.045, -0.006, 0.175, 0.045, 0.006, { color: [0.3, 0.42, 0.44] })); } B.box('soot', -0.18, 0.05, 0.0, 0.18, 1.92, 0.006, { color: [0.3, 0.3, 0.35] }); }, rz);
  // bricks that have moved, and a crack that found its way down from the corner
  for (const [x, yy, d] of [[-1.62, 0.4, 0.03], [-1.5, 2.2, 0.045], [1.62, 1.1, 0.04], [1.55, 2.75, 0.03], [-0.4, -0.52, 0.04], [0.55, -0.36, 0.03], [0.2, 3.25, 0.035], [-1.2, 2.95, 0.03]]) at(s + x, y + yy, 0, () => B.bevel('brick', -0.115, -0.04, -0.02, 0.115, 0.04, d, 0.008, { color: [0.62, 0.5, 0.56] }), x * 1.5);
  for (const [x, yy, q] of [[r + 0.12, -0.2, 1], [-r - 0.1, h - 0.1, -1]]) B.tube('soot', Array.from({ length: 10 }, (_, i) => [...F.p(s + x + q * (i * 0.075 + 0.05 * Math.sin(i * 2.4)), y + yy - q * (i * 0.125 + 0.03 * Math.cos(i * 3.1)), 0.004), 0.012 * (1 - i / 10) + 0.001]), 4, { color: [0.1, 0.1, 0.12] });
}

/** Gabled roof over [x0,x1]x[z0,z1], ridge along x or z. */
function roof(C, x0, x1, z0, z1, y, rise, along = 'x') {
  const B = C.B, o = 0.45;
  if (along === 'x') {
    const zm = (z0 + z1) / 2;
    B.quad('roof', [x0 - o, y, z1 + o], [x1 - x0 + 2 * o, 0, 0], [0, rise, zm - z1 - o], { cell: 1.4 });
    B.quad('roof', [x1 + o, y, z0 - o], [x0 - x1 - 2 * o, 0, 0], [0, rise, zm - z0 + o], { cell: 1.4 });
    for (const [x, s] of [[x0, -1], [x1, 1]]) B.surf('brick', (u, v) => [x, y + rise * v, s > 0 ? z1 + (z0 - z1) * (u + (0.5 - u) * v) : z0 + (z1 - z0) * (u + (0.5 - u) * v)], 6, 4, { color: [0.4, 0.4, 0.5] });
    B.tube('stone', [[x0 - o, y + rise, zm, 0.14], [x1 + o, y + rise, zm, 0.14]], 6, { color: [0.6, 0.65, 0.8] });
    B.box('stone', x0 - o, y - 0.18, z1 + o - 0.18, x1 + o, y + 0.02, z1 + o, { color: [0.6, 0.62, 0.75] });
  } else {
    const xm = (x0 + x1) / 2;
    B.quad('roof', [x0 - o, y, z0 - o], [0, 0, z1 - z0 + 2 * o], [xm - x0 + o, rise, 0], { cell: 1.4 });
    B.quad('roof', [x1 + o, y, z1 + o], [0, 0, z0 - z1 - 2 * o], [xm - x1 - o, rise, 0], { cell: 1.4 });
    B.surf('brick', (u, v) => [x0 + (x1 - x0) * (u + (0.5 - u) * v), y + rise * v, z1], 8, 5, { color: [0.62, 0.55, 0.62] });
    for (const x of [x0 - o, x1 + o]) B.tube('stone', [[x, y, z1 + o, 0.13], [xm, y + rise, z1 + o, 0.13]], 6, { color: [0.72, 0.74, 0.85] });
    B.lathe('brass', xm, y + rise, z1 + 0.3, [[0.12, 0], [0.05, 0.3], [0.14, 0.5], [0.02, 0.7], [0, 1.3]], 8);
  }
}

function facade(C) {
  const B = C.B, z = 16 + T + 0.02, stone = [0.62, 0.64, 0.76];
  const wall = (x0, x1, h, zz, door) => {
    const F = new Wall([x0, 0, zz], [1, 0, 0], x1 - x0), col = p => { const y = p[1], g = lump(p[0] * 0.55, y * 0.7, 3), k = (0.52 + 0.75 * g) * (0.55 + 0.45 * Math.min(1, y / 2.2)) * (1 - 0.45 * Math.max(0, 1 - (h - y) / 1.8)); return [0.58 * k, 0.47 * k * (1 - 0.1 * g), 0.56 * k]; };
    if (door) { F.patch(B, 'brick', 0, -1.3 - x0, 0, h, 0, { color: col, nu: 10, nv: 14 }); F.patch(B, 'brick', 1.3 - x0, x1 - x0, 0, h, 0, { color: col, nu: 10, nv: 14 }); F.patch(B, 'brick', -1.3 - x0, 1.3 - x0, 3.4, h, 0, { color: col, nu: 3, nv: 9 }); }
    else F.patch(B, 'brick', 0, x1 - x0, 0, h, 0, { color: col, nu: 14, nv: 12 });
    for (const [y, t, d] of [[0, 0.6, 0.16], [4.5, 0.26, 0.16], [h - 0.45, 0.45, 0.34]]) { if (door && y < 3.4) { F.box(B, 'stone', 0, -1.6 - x0, y, y + t, 0, d, { color: stone }); F.box(B, 'stone', 1.6 - x0, x1 - x0, y, y + t, 0, d, { color: stone }); } else F.box(B, 'stone', 0, x1 - x0, y, y + t, 0, d, { color: stone }); }
    F.box(B, 'snow', 0, x1 - x0, h, h + 0.1, 0, 0.34);
    for (const x of [x0 + 0.25, x1 - 0.25]) for (let y = 0.6, i = 0; y < h - 0.7; y += 0.55, i++) F.box(B, 'stone', x - x0 - (i & 1 ? 0.25 : 0.4), x - x0 + (i & 1 ? 0.25 : 0.4), y, y + 0.46, 0, 0.09, { color: stone });
    return F;
  };
  // central block, projecting slightly, with a great gable
  const c = wall(-8.6, 8.6, 11, z + 0.01, true);
  const sx = x => x + 8.6;
  for (const x of [-4.4, 4.4]) extWindow(C, c, sx(x), 0.9, 1.3, 2.8, 2, true);
  for (const x of [-6.9, -4.2, 4.2, 6.9]) extWindow(C, c, sx(x), 6.0, 1.35, 2.7, x === 4.2 ? 3 : x === -4.2 ? 1 : 0);
  extWindow(C, c, sx(0), 6.0, 2.2, 3.2, 2); heroWindow(C, c, sx(4.2), 6.0, 1.35, 2.7);
  roof(C, -8.6, 8.6, 6, z, 11, 3.6, 'z');
  { const F = new Wall([-1.2, 0, z + 0.05], [1, 0, 0], 2.4); disc(B, 'glowA', F, 1.2, 12.4, 0, 0.62, [0.035, 0.07, 0.16], 0); B.tube('stone', Array.from({ length: 17 }, (_, i) => { const a = i / 16 * TAU; return [Math.cos(a) * 0.72, 12.4 + Math.sin(a) * 0.72, z + 0.1, 0.13]; }), 6, { color: stone }); F.box(B, 'soot', 1.17, 1.23, 11.8, 13.0, 0, 0.09); F.box(B, 'soot', 0.6, 1.8, 12.37, 12.43, 0, 0.09); }
  // wings
  for (const sg of [-1, 1]) {
    const x0 = sg < 0 ? -21 : 8.6, x1 = sg < 0 ? -8.6 : 21, F = wall(x0, x1, 9.4, z - 0.01);
    for (let i = 0; i < 4; i++) { const s = 1.7 + i * 3; extWindow(C, F, s, 0.9, 1.3, 2.7, (i * 7 + (sg > 0 ? 3 : 0)) % 5 === 1 ? 1 : 0, false); extWindow(C, F, s, 5.4, 1.3, 2.6, (i * 3 + (sg > 0 ? 1 : 0)) % 4 === 0 ? 2 : (i + sg) % 3 === 0 ? 1 : 0); }
    roof(C, x0, x1, 8, z, 9.4, 3.6, 'x');
    const ex = sg < 0 ? -21 : 21; // corner turrets
    B.lathe('brick', ex, 0, 15.2, [[1.7, 0], [1.6, 11]], 12, { color: [0.5, 0.45, 0.55] }); B.lathe('stone', ex, 10.8, 15.2, [[1.62, 0], [1.95, 0.25], [1.95, 0.5]], 12, { color: stone });
    B.lathe('roof', ex, 11.3, 15.2, [[1.95, 0], [0.9, 2.6], [0.02, 5.4]], 12); B.lathe('brass', ex, 16.6, 15.2, [[0.08, 0], [0.02, 0.4], [0.1, 0.6], [0, 1.2]], 6);
    for (const y of [2.2, 6.4]) { const a = sg < 0 ? 0.35 : -0.35, x = ex + Math.sin(a) * 1.68, zz = 15.2 + Math.cos(a) * 1.68; box(C, y > 4 ? 'glowW' : 'glowA', x - 0.18, y, zz - 0.05, x + 0.18, y + 1.1, zz + 0.02, y > 4 ? [1.4, 0.75, 0.25] : [0.04, 0.08, 0.18]); }
    // chimneys
    for (const x of [sg * 12, sg * 17.5]) { box(C, 'brick', x - 0.45, 10, 11.4, x + 0.45, 14.6, 12.6, [0.45, 0.38, 0.4]); box(C, 'stone', x - 0.55, 14.6, 11.3, x + 0.55, 14.85, 12.7, stone); for (const dz of [-0.3, 0.3]) B.lathe('copper', x, 14.85, 12 + dz, [[0.17, 0], [0.13, 0.6], [0.17, 0.64]], 8); }
  }
  // clock tower standing over the gable, one small window awake under the great face
  const tz = 13.4, ty = 20.6; box(C, 'brick', -3.4, 11, 6.6, 3.4, 24, tz, [0.5, 0.42, 0.52], 1.3, 'yZ');
  // the house leans in the shader; dials do not. up() makes the clock front lean as one stiff board, so face, ring and hands stay together
  const LEAN = [0, 0.07], up = p => { const a = bend([0, p[1], tz], LEAN), b = bend(p, LEAN); return p.map((v, i) => i < 3 ? v + a[i] - b[i] : v); };
  B.surf('brick', (u, v) => up([-3.4 + 6.8 * u, 11 + 13 * v, tz]), 6, 12, { color: [0.5, 0.42, 0.52] });
  for (const y of [15.6, 23.7]) box(C, 'stone', -3.8, y, 6.2, 3.8, y + 0.45, tz + 0.4, stone, 1.6); box(C, 'snow', -3.75, 16.05, tz, 3.75, 16.13, tz + 0.38);
  for (const x of [-3.4, 3.4]) { box(C, 'stone', x - 0.32, 11, tz - 0.2, x + 0.32, 24.8, tz + 0.25, stone, 2); B.lathe('roof', x, 24.8, tz, [[0.5, 0], [0, 2.6]], 6); B.lathe('brass', x, 27.3, tz, [[0.05, 0], [0.09, 0.15], [0, 0.6]], 6); }
  { const F = new Wall([-3.4, 0, tz + 0.01], [1, 0, 0], 6.8); extWindow(C, F, 3.4, 16.5, 0.72, 1.55, 2, true); C.halo(0, 17.2, tz + 0.5, 2.6, 'base', 0.4); for (const s of [1.1, 5.7]) { F.box(B, 'soot', s - 0.22, s + 0.22, 16.7, 18, 0, 0.03, { color: [0.3, 0.3, 0.4] }); for (let i = 0; i < 5; i++) F.box(B, 'stone', s - 0.26, s + 0.26, 16.75 + i * 0.25, 16.85 + i * 0.25, 0, 0.12, { color: stone }); } }
  { const l = bend([0, ty, tz], LEAN); C.dial(l[0], ty + l[1], tz + 0.3 + l[2], 2.05, [0, 0, 1], { glow: 1.0 }); }
  B.tube('brass', Array.from({ length: 29 }, (_, i) => { const a = i / 28 * TAU; return up([Math.cos(a) * 2.16, ty + Math.sin(a) * 2.16, tz + 0.26, 0.17]); }), 6);
  for (const [a, L, w] of [[(3 + 7 / 60) / 12 * TAU, 1.15, 0.12], [7 / 60 * TAU, 1.75, 0.08]]) B.tube('soot', [up([-Math.sin(a) * 0.3, ty - Math.cos(a) * 0.3, tz + 0.42, w]), up([Math.sin(a) * L, ty + Math.cos(a) * L, tz + 0.42, w * 0.3])], 4);
  C.halo(0, ty, tz + 0.6, 9, 'moon', 0.24); C.halo(4.2, 7.3, z + 0.5, 3.4, 'moon', 0.4);
  B.lathe('roof', 0, 24.1, 10, [[5.3, 0], [2.5, 3.4], [0.95, 7.6], [0.05, 11.5]], 4, {}); B.lathe('brass', 0, 35.4, 10, [[0.1, 0], [0.04, 0.6], [0.25, 0.9], [0.03, 1.2], [0, 2.6]], 8);
  icicles(B, [-3.7, 15.6, tz + 0.36], [3.7, 15.6, tz + 0.36], 22, 0.8, 5); icicles(B, [-8.5, 10.55, z + 0.34], [8.5, 10.55, z + 0.34], 46, 0.9, 8);
  for (const sg of [-1, 1]) {
    icicles(B, sg < 0 ? [-20.8, 8.95, z + 0.33] : [8.8, 8.95, z + 0.33], sg < 0 ? [-8.8, 8.95, z + 0.33] : [20.8, 8.95, z + 0.33], 36, 0.85, 20 + sg);
    for (const [q, on] of [[10.1, sg > 0 ? 0 : 1], [14.8, 0]]) dormer(C, sg * q, 9.75, 15.7, on); // small windows in the roof
    // boards over windows nobody wants opened, and a shutter hanging by one hinge
    for (let i = 0; i < 3; i++) B.at({ x: sg * 13.4, y: 1.45 + i * 0.72, z: z + 0.17, rz: [9, -13, 6][i] * sg }, () => B.bevel('panel', -0.95, -0.11, 0, 0.95, 0.11, 0.05, 0.012, { color: [0.75, 0.65, 0.6] }));
    for (const [q, tilt] of [[1.75, 0], [-1.05, sg * 7]]) B.at({ x: sg * 10.3 + q - 0.35, y: 2.25, z: z + 0.08, rz: tilt }, () => { B.bevel('panel', -0.33, -1.35, 0, 0.33, 1.35, 0.06, 0.02, { color: [0.4, 0.55, 0.55] }); for (let k = 0; k < 6; k++) B.box('panel', -0.24, -1.15 + k * 0.4, 0.06, 0.24, -0.9 + k * 0.4, 0.085, { color: [0.3, 0.42, 0.44] }); });
    // dead creeper feeling its way up the walls
    for (let v = 0; v < 4; v++) { let x = sg * (8.95 + v * 1.1), a = 0; const pts = []; for (let k = 0; k < 9; k++) { pts.push([x, k * 0.95 - 0.1, z + 0.04 + 0.05 * lump(x * 3, k, v), 0.055 * (1 - k / 11)]); a = (lump(k * 1.3, v * 2.1, sg) - 0.5) * 1.6; x += a * 0.8; } B.tube('bark', pts, 4, { color: [0.36, 0.3, 0.3] }); for (let k = 2; k < 8; k++) { const [px, py, pz] = pts[k], s = k & 1 ? 1 : -1; B.tube('bark', [[px, py, pz, 0.022], [px + s * 0.4, py + 0.35, pz, 0.014], [px + s * 0.55, py + 0.8, pz + 0.02, 0.004]], 3, { color: [0.34, 0.28, 0.28] }); } }
  }
  C.solid(-23, 0, 2, -1.3, 12, 16.2); C.solid(1.3, 0, 2, 23, 12, 16.2); C.solid(-1.3, 3.4, 2, 1.3, 12, 16.2);
  return c;
}

/** Small roof window: cheeks, gable, snow, a pane that is lit or not. */
function dormer(C, x, y, z, lit) {
  const B = C.B; box(C, 'brick', x - 0.7, y - 0.6, z - 2.2, x + 0.7, y + 1.35, z, [0.45, 0.4, 0.5], 1.2, 'yYz'); extWindow(C, new Wall([x - 0.7, 0, z + 0.01], [1, 0, 0], 1.4), 0.7, y - 0.05, 0.7, 1.15, lit, false);
  for (const s of [-1, 1]) B.surf('roof', (u, v) => { const t = s > 0 ? v : 1 - v; return [x + s * 0.95 * (1 - t), y + 1.2 + 0.85 * t, z + 0.3 - 2.6 * u]; }, 2, 2); B.surf('brick', (u, v) => [x + (u - 0.5) * 1.5 * (1 - v), y + 1.3 + 0.68 * v, z], 2, 2, { color: [0.45, 0.4, 0.5] });
  for (const s of [-1, 1]) B.tube('stone', [[x + s * 0.97, y + 1.18, z + 0.28, 0.06], [x, y + 2.07, z + 0.28, 0.06]], 4, { color: [0.7, 0.72, 0.85] });
}

/** Snow that has stopped falling (storm.js): it hangs in the air round the porch and swirls aside when somebody walks through it. */
function stillSnow(C) { const f = stillFlakes(); C.animate(f.mesh, t => f.tick(t, live.S?.players, live.S?.state?.lights?.yard === 'dawn')); }

/** Mist lying on the snow in long low banks between you and the house. Cards that turn to face you, thin near your eyes, so nothing close is ever veiled. */
function mist(C) {
  const at = [], R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(23);
  for (let i = 0; i < 18; i++) { const out = i > 12; at.push((R() - 0.5) * (out ? 44 : 25), 0.15 + R() * 0.35, out ? 40 + R() * 12 : 19 + (i + R()) * 1.35, R()); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -0.35, 0, 1, -0.35, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(at), 4)); g.instanceCount = 18;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uT: shared.uTime, uDawn: { value: 0 } }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 at; uniform float uT; varying vec2 vQ; varying float vA, vS; void main(){ vQ = position.xy; vS = at.w; vec3 c = at.xyz; c.x += sin(uT * 0.05 + at.w * 40.0) * 2.5; vec3 r = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); float w = 4.5 + 3.5 * at.w, d = distance(c.xz, cameraPosition.xz);
      vA = smoothstep(4.0, 11.0, d); vec3 p = c + r * position.x * w + vec3(0.0, position.y * (0.75 + 0.6 * at.w), 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uT, uDawn; varying vec2 vQ; varying float vA, vS; void main(){ float x = vQ.x, e = (1.0 - x * x); float n = 0.62 + 0.24 * sin(x * 4.3 + vS * 30.0 + uT * 0.16) + 0.14 * sin(x * 9.7 - uT * 0.23 + vS * 11.0), top = 0.25 + 0.55 * n; float a = e * e * smoothstep(-0.35, 0.02, vQ.y) * smoothstep(top, top - 0.55, vQ.y) * vA * 0.42;
      if (a < 0.004) discard; gl_FragColor = vec4(mix(vec3(0.105, 0.170, 0.335), vec3(0.75, 0.52, 0.42), uDawn), a); }` }));
  m.frustumCulled = false; m.renderOrder = 7; m.name = 'mist'; C.animate(m, () => { m.material.uniforms.uDawn.value = live.S?.state?.lights?.yard === 'dawn' ? 1 : 0; });
}

function porch(C, F) {
  const B = C.B, stone = [0.8, 0.8, 0.9];
  B.quad('flag', [-4, 0.012, 19], [8, 0, 0], [0, 0, -(19 - 16 - T)]);
  box(C, 'stone', -4.1, -0.2, 18.98, 4.1, 0.008, 19.45, stone); box(C, 'snow', -4.3, -0.2, 19.45, 4.3, -0.015, 19.8);
  for (const x of [-3.7, -1.95, 1.95, 3.7]) {
    box(C, 'stone', x - 0.26, 0, 18.4, x + 0.26, 0.4, 18.92, stone);
    B.lathe('stone', x, 0.4, 18.66, [[0.2, 0], [0.16, 0.15], [0.15, 1.6], [0.125, 3.3], [0.2, 3.45], [0.25, 3.62]], 12, { color: stone });
    C.solid(x - 0.2, 0, 18.46, x + 0.2, 4, 18.86, 1); // see-through for the light, or a pillar would stand in its own shadow
  }
  box(C, 'stone', -4.15, 4.02, 16.2, 4.15, 4.45, 19.05, stone, 0.9);
  box(C, 'stone', -4.3, 4.45, 16.2, 4.3, 4.62, 19.2, stone, 0.9);
  B.surf('stone', (u, v) => [(u - 0.5) * 8.3 * (1 - v), 4.62 + 1.25 * v, 19.05], 8, 3, { color: [0.55, 0.56, 0.68] });
  for (const sg of [-1, 1]) { B.tube('stone', [[sg * 4.35, 4.66, 19.12, 0.12], [0, 5.98, 19.12, 0.12]], 6, { color: stone });
    B.quad('roof', ...(sg > 0 ? [[4.4, 4.62, 19.25], [0, 0, -3.1], [-4.4, 1.42, 0]] : [[-4.4, 4.62, 16.15], [0, 0, 3.1], [4.4, 1.42, 0]]), { cell: 1 }); }
  icicles(B, [-4.1, 4.02, 19.0], [4.1, 4.02, 19.0], 30, 0.55, 31);
  // door surround
  const dz = 16 + T + 0.03;
  for (const x of [-1.55, 1.55]) box(C, 'stone', x - 0.22, 0, dz, x + 0.22, 3.4, dz + 0.2, stone.map(c => c * 0.66));
  box(C, 'stone', -1.95, 3.4, dz, 1.95, 3.78, dz + 0.3, stone.map(c => c * 0.66));
  for (const x of [-1.3, 1.3]) B.quad('stone', [x, 0, x < 0 ? dz : 16], [0, 0, x < 0 ? 16 - dz : dz - 16], [0, 3.4, 0], { color: [0.4, 0.4, 0.45] });
  B.box('stone', -1.34, 3.395, 15.99, 1.34, 3.46, dz + 0.02, { color: [0.4, 0.4, 0.45] }); // the underside of the lintel
  // hanging lantern
  const y = 3.45, z = 17.9;
  B.tube('soot', [[0, y + 0.22, z, 0.012], [0, 4.05, z, 0.012]], 3);
  B.lathe('brass', 0, y, z, [[0.06, -0.24], [0.17, -0.19]], 6); B.lathe('brass', 0, y, z, [[0.22, 0.18], [0.03, 0.34]], 6);
  B.lathe('glowA', 0, y, z, [[0.12, -0.19], [0.17, 0.18]], 6, { color: [2.6, 1.7, 0.8] });
  C.flame(0, y, z, 0.18, 'moon'); C.halo(0, y, z, 2.8, 'moon', 0.9); // it burns from the start: the one warm point you see from the gate
  C.lamp(0, y - 0.3, z, ELEC, 2.6, 8, 1);
  C.lamp(0, y - 0.3, z, WARM, 2.2, 7.5, 0);
  // the two bay trees by the door are the prop yd_bays, props/entry_yard.js
}

function tree(C, x, z, h, seed) {
  let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, B = C.B;
  const branch = (p, dir, len, r, depth) => {
    const mid = [p[0] + dir[0] * len * 0.5 + (R() - 0.5) * len * 0.3, p[1] + dir[1] * len * 0.5, p[2] + dir[2] * len * 0.5 + (R() - 0.5) * len * 0.3], end = [p[0] + dir[0] * len, p[1] + dir[1] * len, p[2] + dir[2] * len];
    B.tube('bark', [[...p, r], [...mid, r * 0.82], [...end, r * 0.6]], depth > 1 ? 6 : 3, { color: [0.45, 0.4, 0.45] });
    if (depth <= 0) return;
    const n = depth > 2 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const a = R() * TAU, sp = 0.55 + R() * 0.6, d = [dir[0] * 0.6 + Math.cos(a) * sp, dir[1] * 0.55 + 0.25 + R() * 0.5, dir[2] * 0.6 + Math.sin(a) * sp], l = Math.hypot(...d);
      branch(i ? [mid[0] + (end[0] - mid[0]) * R(), mid[1] + (end[1] - mid[1]) * R(), mid[2] + (end[2] - mid[2]) * R()] : end, d.map(v => v / l), len * (0.62 + R() * 0.16), r * 0.5, depth - 1);
    }
  };
  branch([x, -0.1, z], [(R() - 0.5) * 0.2, 1, (R() - 0.5) * 0.2], h * 0.45, h * 0.045, 4);
}

/** The friends' camper, nose in a snowbank, facing -x. The bonnet stays clear: somebody small will want to sit on it. */
function van(C, x, z) {
  const B = C.B, teal = [0.2, 0.62, 0.62], cream = [1.35, 1.2, 0.92];
  const st = [[-2.25, 1.0], [-2.24, 1.2], [-2.12, 1.31], [-1.9, 1.34], [-1.62, 1.37], [-1.36, 1.8], [-1.1, 2.2], [-0.86, 2.32], [-0.4, 2.36], [1, 2.37], [1.95, 2.34], [2.14, 2.22], [2.24, 1.9], [2.26, 1.2]], n = st.length - 1;
  const half = y => y < 1.28 ? 0.95 - 0.05 * Math.max(0, 0.75 - y) : 0.95 - (y - 1.28) * 0.1, top = u => { for (let i = 0; i < n; i++) if (u <= st[i + 1][0]) return st[i][1] + (st[i + 1][1] - st[i][1]) * (u - st[i][0]) / (st[i + 1][0] - st[i][0]); return 1.2; };
  const ring = (k, T) => { const side = k < 0.5 ? -1 : 1, t = 1 - Math.abs(k - 0.5) * 2; if (t < 0.55) { const y = 0.4 + (T - 0.16 - 0.4) * t / 0.55; return [half(y) * side, y]; } const a = (t - 0.55) / 0.45, c = Math.min(1, a / 0.55) * Math.PI / 2, w = half(T - 0.16); return a < 0.55 ? [side * (w - 0.16 * (1 - Math.cos(c))), T - 0.16 + 0.16 * Math.sin(c)] : [side * (w - 0.16) * (1 - (a - 0.55) / 0.45), T + 0.02 * (a - 0.55)]; };
  const col = p => { const y = p[1], dirt = 0.7 + 0.3 * Math.min(1, Math.max(0, (y - 0.4) / 0.6)), q = lump(p[0] * 2, p[1] * 3, p[2] * 2) * 0.25 + 0.85; return (y > 1.24 && y < 1.33 ? [1.0, 0.42, 0.14] : y > 1.32 ? cream : teal).map(c => c * dirt * q); };
  B.at({ x, z, rz: 1.6 }, () => {
    B.surf('lacquer', (u, v) => { const f = u * n, i = Math.min(n - 1, Math.floor(f)), X = st[i][0] + (st[i + 1][0] - st[i][0]) * (f - i), T = st[i][1] + (st[i + 1][1] - st[i][1]) * (f - i), [zz, y] = ring(1 - v, T); return [X, y, zz]; }, n, 24, { color: col });
    for (const [X, T, d] of [[-2.25, 1.0, -1], [2.26, 1.2, 1]]) B.surf('lacquer', (u, v) => { const [zz, y] = ring(d < 0 ? 1 - u : u, T); return [X + d * 0.02 * v, 0.72 + (y - 0.72) * (1 - v), zz * (1 - v)]; }, 24, 2, { color: teal.map(c => c * 0.8) });
    B.surf('soot', (u, v) => [-2.2 + 4.4 * u, 0.41, -0.9 + 1.8 * v], 4, 2, {});
    const pane = (u0, u1, y0, y1, sg) => { const q = (u, v) => { const X = u0 + (u1 - u0) * u, y = y0 + (y1 - y0) * v; return [X, y, sg * (half(y) + 0.008)]; }; B.surf('soot', (u, v) => { const p = q((sg > 0 ? u : 1 - u) * 1.08 - 0.04, v * 1.12 - 0.06); p[2] -= sg * 0.004; return p; }, 2, 2, { color: [0.4, 0.4, 0.4] }); B.surf('glowA', (u, v) => q(sg > 0 ? u : 1 - u, v), 6, 4, { color: p => { const k = Math.exp(-((p[0] - 0.4) ** 2) * 1.2); const h = p[1] - 1.45; return [0.012 + 0.3 * k * h, 0.02 + 0.16 * k * h, 0.045 + 0.04 * k * h]; } }); };
    for (const sg of [-1, 1]) { for (const [a, b] of [[-1.06, -0.28], [-0.12, 0.92], [1.08, 1.92]]) pane(a, b, 1.46, 2.06, sg); for (const u of [-0.2, 1.0]) B.box('soot', u - 0.008, 0.5, sg > 0 ? 0.948 : -0.956, u + 0.008, 1.3, sg > 0 ? 0.956 : -0.948, { color: [0.3, 0.3, 0.3] }); B.pillow('brass', -0.34, 1.12, sg * 0.965, 0.16, 0.035, 0.04, { e: 0.6, nu: 8, nv: 4 }); B.tube('brass', [[-1.25, 1.5, sg * 0.93, 0.012], [-1.42, 1.56, sg * 1.06, 0.012]], 4); B.pillow('soot', -1.42, 1.62, sg * 1.08, 0.06, 0.2, 0.13, { e: 0.6, nu: 8, nv: 5 });
      for (const u of [-1.45, 1.42]) { B.at({ x: u, y: 0.4, z: sg * 0.955, rx: 90 * sg }, () => { B.lathe('soot', 0, 0, 0, [[0.5, -0.006], [0, 0.0]], 18, { color: [0.12, 0.12, 0.13] }); }); B.at({ x: u, y: 0.4, z: sg * 0.78, rx: 90 * sg }, () => { B.lathe('soot', 0, 0, 0, [[0.36, 0], [0.4, 0.05], [0.4, 0.17], [0.35, 0.22], [0.24, 0.2]], 18, { color: [0.45, 0.45, 0.48] }); B.lathe('brass', 0, 0.19, 0, [[0.25, 0], [0.2, 0.03], [0.09, 0.02], [0.07, 0.06], [0, 0.07]], 14, { color: [0.95, 1, 1.1] }); }); } }
    B.surf('soot', (u, v) => { const w = 0.8 - 0.06 * v, X = -1.6 + 0.47 * v, y = 1.42 + 0.76 * v; return [X - 0.022, y, -w + 2 * w * u]; }, 4, 3, { color: [0.35, 0.35, 0.35] }); B.surf('glowA', (u, v) => { const w = 0.74 - 0.06 * v, X = -1.57 + 0.41 * v, y = 1.47 + 0.66 * v; return [X - 0.035, y, -w + 2 * w * u]; }, 10, 5, { color: p => { const crack = Math.abs(Math.sin(p[1] * 31 + p[2] * 13)) < 0.12 && p[2] < 0.2 ? 0.5 : 0; return [0.015 + crack * 0.3, 0.024 + crack * 0.38, 0.055 + crack * 0.5]; } });
    B.surf('glowA', (u, v) => [2.265 - v * 0.03, 1.5 + 0.5 * v, 0.62 - 1.24 * u], 4, 2, { color: [0.012, 0.02, 0.045] }); B.box('soot', 2.262, 1.46, -0.66, 2.268, 1.5, 0.66); for (const v of [-0.78, 0.78]) B.pillow('glowA', 2.27, 0.92, v, 0.05, 0.16, 0.1, { e: 0.6, nu: 8, nv: 4, color: [0.5, 0.03, 0.02] });
    for (const v of [-0.58, 0.58]) { B.at({ x: -2.25, y: 0.86, z: v, rz: 90 }, () => { B.lathe('brass', 0, 0, 0, [[0.17, 0], [0.18, 0.035], [0.145, 0.045]], 14, { color: [0.95, 1, 1.1] }); B.lathe('glowA', 0, 0, 0, [[0.145, 0.035], [0.08, 0.065], [0, 0.07]], 14, { color: v < 0 ? [0.03, 0.03, 0.035] : [2.6, 2.1, 1.3] }); }); }
    for (let i = 0; i < 6; i++) B.box('soot', -2.285, 0.66 + i * 0.07, -0.34, -2.25, 0.69 + i * 0.07, 0.34, { color: [0.6, 0.6, 0.65] });
    for (const [X, dent] of [[-2.36, 1], [2.36, 0]]) B.tube('brass', Array.from({ length: 9 }, (_, i) => { const t = i / 4 - 1; return [X + (X < 0 ? 0.12 : -0.12) * t ** 4 + dent * 0.13 * Math.exp(-((t + 0.35) ** 2) * 14), 0.52 + dent * 0.05 * Math.sin(i), t * 1.0, 0.075]; }), 7, { color: [0.95, 1, 1.1] });
    // roof rack: skis, a trunk, a sleeping bag, all tied down badly
    for (const v of [-0.62, 0.62]) B.tube('iron', [[-0.7, 2.47, v, 0.015], [1.85, 2.47, v, 0.015]], 4); for (const u of [-0.6, 0.2, 1.0, 1.75]) B.tube('iron', [[u, 2.36, -0.62, 0.012], [u, 2.47, -0.62, 0.012], [u, 2.47, 0.62, 0.012], [u, 2.36, 0.62, 0.012]], 4);
    B.bevel('leather', -0.45, 2.48, -0.5, 0.45, 2.78, 0.15, 0.03, { color: [0.55, 0.28, 0.16] }); for (const u of [-0.25, 0.25]) B.bevel('leather', u - 0.03, 2.475, -0.51, u + 0.03, 2.79, 0.16, 0.008, { color: [0.3, 0.17, 0.1] }); B.at({ x: 1.1, y: 2.6, z: -0.05, rx: 90 }, () => B.lathe('linen', 0, -0.45, 0, [[0, 0], [0.14, 0.01], [0.15, 0.45], [0.14, 0.89], [0, 0.9]], 10, { color: [0.25, 0.35, 0.75] })); for (const v of [0.32, 0.45]) B.at({ y: 2.5, z: v, ry: v * 9 - 3 }, () => B.bevel('lacquer', -0.95, 0, -0.045, 1.75, 0.022, 0.045, 0.008, { color: [0.85, 0.2, 0.18] }));
    B.surf('snow', (u, v) => { const X = -0.8 + 2.7 * u, q = v * 2 - 1, e = Math.min(1, u * 9, (1 - u) * 9) * (1 - q ** 4); return [X, 2.36 + 0.085 * e * (0.7 + 0.6 * lump(X * 2, 1, q)), -q * 0.72]; }, 14, 6); for (const [u, v] of [[0, -0.1], [1.1, 0]]) B.pillow('snow', u, u ? 2.75 : 2.8, v, u ? 0.24 : 0.7, 0.07, u ? 0.7 : 0.45, { e: 0.8, nu: 10, nv: 4 });
  });
  B.surf('snow', (u, v) => { const a = u * TAU, r = 1 - v; return [x - 2.55 + Math.cos(a) * 0.75 * r, -0.05 + 0.62 * Math.sin(v * Math.PI / 2) * (0.8 + 0.4 * lump(Math.sin(a) * 2, v, 3)), z + 0.25 - Math.sin(a) * 1.25 * r]; }, 16, 5); // what it hit
  C.solid(x - 2.35, 0, z - 1.0, x + 2.35, 2.4, z + 1.0);
  C.fixture('van', [x, 0, z], 4.7, 2.0);
  // hazard blinkers
  const hz = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 1.6, 0.15) });
  for (const u of [-2.27, 2.28]) for (const v of [-0.86, 0.86]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.15, 0.2), mat); m.position.set(x + u, 1.06, z + v); hz.add(m); }
  C.animate(hz, (t, ctx) => { const on = (t % 1.1) < 0.55; hz.visible = on; if (on) { ctx.glow(x - 2.4, 1.06, z + 0.83, 1.5, 1, 0.45, 0.05); ctx.glow(x + 2.4, 1.06, z + 0.83, 1.5, 1, 0.45, 0.05); ctx.pointHint(x - 2.6, 1.0, z - 0.2, 0xff8a20, 5); } });
}

export function buildYard(C, r, mapdata) {
  const B = C.B;
  // snowfield with drifts; the drive stays flat
  const hgt = snowHeight;
  B.surf('snow', (u, v) => { const x = -34 + 68 * u, z = 58 - 43 * v; return [x, hgt(x, z), z]; }, 68, 48, {
    color: p => { const ax = Math.abs(p[0]), rut = p[2] > 19 ? Math.exp(-((ax - 1.05) ** 2) * 9) : 0, lane = ax < 2.6 && p[2] > 19 ? 0.86 : 1, k = lane - rut * 0.34; return [k, k, k * 1.02]; },
  });
  const F = facade(C); porch(C, F);
  // gate piers, iron railings, side walls
  const iron = [0.5, 0.52, 0.65];
  for (const sg of [-1, 1]) {
    const gx = sg * 6.2, gz = 36;
    pier(C, gx, gz, sg); B.lathe('brass', gx + sg * 0.12, 4.62, gz, [[0.16, 0], [0.05, 0.1], [0.1, 0.22]], 6); B.lathe('glowE', gx + sg * 0.12, 4.84, gz, [[0.09, 0], [0.19, 0.5]], 6, { color: [2.4, 1.4, 0.55] }); B.lathe('brass', gx + sg * 0.12, 5.34, gz, [[0.26, 0], [0.09, 0.14], [0.03, 0.42], [0, 0.6]], 6); for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.78; B.tube('iron', [[gx + sg * 0.12 + Math.sin(a) * 0.12, 4.82, gz + Math.cos(a) * 0.12, 0.014], [gx + sg * 0.12 + Math.sin(a) * 0.23, 5.38, gz + Math.cos(a) * 0.23, 0.014]], 4); }
    C.halo(gx + sg * 0.12, 5.08, gz, 2, 'base', 0.5); C.lamp(gx - sg * 0.3, 4.9, gz + 0.3, WARM, 2.0, 9, 0, { flick: true });
    for (let x = 6.9, i = 0; x < 14; x += 0.3, i++) { const h = 2.3 + 0.55 * Math.sin(i * 1.9 + sg) * Math.sin(i * 0.7), l = 0.07 * Math.sin(i * 2.7 + sg), b = 0.06 * Math.sin(i * 3.9); B.tube('iron', [[sg * x, 0, gz, 0.026], [sg * x + b, h * 0.55, gz, 0.022], [sg * x + l, h, gz, 0.026]], 4, { color: iron }); B.lathe('iron', sg * x + l, h, gz, [[0.026, 0], [0.06, 0.08], [0, 0.34]], 4, { color: iron }); }
    for (const y of [0.35, 1.95]) B.tube('iron', Array.from({ length: 6 }, (_, i) => [sg * (6.7 + i * 1.46), y + 0.05 * Math.sin(i * 2 + y), gz, 0.034]), 5, { color: iron });
    // boundary wall
    for (let z = 19; z < 44; z += 5) { const x = sg * 14.4; box(C, 'snowstone', x - 0.3, 0, z, x + 0.3, 1.5, z + 5, [0.5, 0.48, 0.55], 1.2); box(C, 'snow', x - 0.38, 1.5, z, x + 0.38, 1.66, z + 5, null, 1.4); box(C, 'snowstone', x - 0.42, 0, z - 0.3, x + 0.42, 2.0, z + 0.3, [0.6, 0.58, 0.65]); }
  }
  [[-10.5, 24, 7, 11], [11, 27, 8, 23], [-12, 33, 6, 37], [12.5, 39, 7.5, 41], [-17, 21, 10, 53], [17.5, 20, 9, 67], [-9, 42, 5.5, 71], [-20, 42, 11, 83], [21, 33, 10, 97]].forEach(t => tree(C, ...t));
  // distant pines
  for (let i = 0; i < 46; i++) { const a = i * 2.399, x = Math.sin(a) * (27 + (i % 5) * 1.6), z = 36 + Math.cos(a) * (21 + (i % 7)); if (z < 18 || (Math.abs(x) < 6 && z < 50)) continue; crookPine(B, x, -0.1, z, 6 + (i % 5) * 1.7, i + 40, 0.9, 1); }
  van(C, 3.6, 41.6);
  // The near headlight was knocked out of its socket: it hangs by its wire and points up the drive, so the fallen tree is lit from behind you.
  B.tube('iron', [[1.36, 0.8, 41.02, 0.012], [1.2, 0.7, 40.8, 0.012], [1.16, 0.62, 40.62, 0.012]], 4); B.at({ x: 1.16, y: 0.55, z: 40.62, rx: -86, rz: 6 }, () => { B.lathe('brass', 0, -0.1, 0, [[0.05, 0], [0.13, 0.05], [0.17, 0.1], [0.15, 0.13]], 14, { color: [0.95, 1, 1.1] }); B.lathe('glowA', 0, 0, 0, [[0.145, 0.0], [0.08, 0.03], [0, 0.035]], 14, { color: [2.6, 2.1, 1.3] }); });
  for (const [lx, ly, lz, i, r] of [[1.1, 0.5, 40.3, 1.5, 7], [0.8, 0.34, 37.4, 1.2, 6], [0.5, 0.42, 35.1, 3.0, 8]]) C.lamp(lx, ly, lz, [1, 0.84, 0.62], i, r, 0, { dir: [-0.1, 0.02, -0.995], keep: 1 }); // low, so the beam rakes: bark and branches catch it, the snow hardly
  // drifts against the house and lamp posts along the drive
  for (const [x, z, rx] of [[-7, 17, 2.4], [7.5, 17.2, 2.8], [-14, 17, 3], [15, 17.3, 3.4], [-5.4, 36.8, 1.4], [6.8, 36.6, 1.6]]) B.surf('snow', (u, v) => { const a = u * TAU, k = 1 - v; return [x + Math.cos(a) * rx * k, -0.05 + Math.sin(v * Math.PI / 2) * 0.55, z - Math.sin(a) * rx * 0.42 * k]; }, 16, 4);
  for (const [x, z, e] of [[-3.8, 27, 1], [3.8, 31, -1]]) { // lamp posts: too thin, bent over the drive like someone listening
    const pt = t => [x + e * (0.16 * Math.sin(t * 5) - 0.1 * t + 0.75 * Math.max(0, t - 0.72) ** 1.5 * 6), 3.9 * t - 1.9 * Math.max(0, t - 0.86), z + 0.07 * Math.sin(t * 7)]; B.tube('iron', Array.from({ length: 15 }, (_, i) => [...pt(i / 14), 0.055 - 0.03 * i / 14]), 6, { color: iron }); for (let k = 0; k < 3; k++) { const a = k * 2.1; B.tube('iron', [[x, 0.42, z, 0.03], [x + Math.sin(a) * 0.17, 0.16, z + Math.cos(a) * 0.17, 0.024], [x + Math.sin(a) * 0.32, 0, z + Math.cos(a) * 0.32, 0.01]], 4, { color: iron }); }
    const [lx, ly, lz] = pt(1), y = ly - 0.62; B.tube('iron', [[lx, ly, lz, 0.012], [lx, y + 0.52, lz, 0.012]], 4); B.lathe('glowE', lx, y, lz, [[0.07, 0], [0.17, 0.36]], 6, { color: [2.2, 1.3, 0.5] }); B.lathe('brass', lx, y + 0.35, lz, [[0.23, 0], [0.07, 0.1], [0, 0.26]], 6); B.lathe('iron', lx, y - 0.1, lz, [[0, 0], [0.05, 0.05], [0.1, 0.11]], 6); C.halo(lx, y + 0.2, lz, 2, 'base', 0.45); C.lamp(lx, y + 0.1, lz, WARM, 2.1, 9, 0, { flick: true }); }
  stillSnow(C); mist(C);
  // moonlight, sky ambient
  // the moon stands behind the house: roofs, branches and the open snow are silver, the front and its long shadow are ink. A second, thinner light rakes the front from the left, so every sill, quoin and pillar has a bright edge
  C.lamp(0, 0, 0, [0.42, 0.58, 1.0], 0.95, 0, 0, { sun: [-0.42, 0.62, -0.66] });
  C.lamp(0, 0, 0, [0.38, 0.55, 1.0], 1.9, 0, 0, { sun: [-0.85, 0.42, 0.32], zone: [-30, 0.3, -5, 30, 60, 19.7] });
  C.lamp(0, 0, 0, [0.42, 0.6, 1.0], 1.5, 0, 0, { sun: [-0.85, 0.42, 0.32], zone: [0.8, 0.35, 38, 7.5, 4.5, 46.5] }); // the same light along the van's side, or it is a black block in front of the lit snow
  C.cold('yard');
}

// ------------------------------------------------------------------------------------------------
/** Gate pier: pinched, leaning out, top-heavy, a tooth of stone on every corner. */
function pier(C, x, z, sg) {
  const B = C.B, prof = [[0.62, 0], [0.55, 0.25], [0.42, 0.7], [0.38, 2.6], [0.44, 3.5], [0.66, 3.85], [0.7, 4.1], [0.5, 4.3], [0.2, 4.62]], sx = y => x + sg * 0.03 * y + 0.05 * Math.sin(y * 1.7 + sg);
  for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < 4; k++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], a = k * Math.PI / 2 + Math.PI / 4, b = a + Math.PI / 2, q = Math.SQRT2; B.surf(i < 4 && i > 1 ? 'brick' : 'snowstone', (u, v) => { const y = y0 + (y1 - y0) * v, r = (r0 + (r1 - r0) * v) * q; return [sx(y) + (Math.sin(a) + (Math.sin(b) - Math.sin(a)) * u) * r, y, z + (Math.cos(a) + (Math.cos(b) - Math.cos(a)) * u) * r]; }, 2, i === 2 ? 5 : 1, { color: [0.55, 0.52, 0.62] }); }
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) B.tube('stone', [[sx(4) + a * 0.6, 4.0, z + b * 0.6, 0.09], [sx(4) + a * 0.72, 4.35, z + b * 0.72, 0.06], [sx(4) + a * 0.66, 4.72, z + b * 0.66, 0.004]], 5, { color: [0.6, 0.62, 0.75] });
}
