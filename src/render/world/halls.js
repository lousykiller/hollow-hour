// What gives each hall and stair its own outline: the brick throat of the cellar stair, the hole in the west hall's ceiling, the gallery's arches.
import { MOON } from './fixtures.js';
const T = 0.15, wob = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };

/** Height of the cellar steps at z: level landing, the flight, level again. */
export const cellarStep = z => z < -17.5 ? 0 : z > -8.5 ? -5 : -(z + 17.5) * 5 / 9;
const CROWN = 3.35, SPRING = 2.5;
/** A low brick vault that goes down with the steps, held up by crooked stone ribs, so the stair is a throat with the furnace at the end of it. */
export function stairVault(C, r) {
  const B = C.B, a = r.b[0] + T, b = r.b[2] - T, z0 = r.b[1] + T, z1 = r.b[3] - T, cx = (a + b) / 2, hw = (b - a) / 2;
  const arc = (t, z, k = 0) => { const q = Math.PI * (1 - t); return [cx + Math.cos(q) * (hw - k), cellarStep(z) + SPRING + Math.sin(q) * (CROWN - SPRING - k), z]; };
  B.surf('brick', (u, v) => arc(u, z0 + (z1 - z0) * v), 12, 26, { color: p => { const k = 0.5 + 0.12 * Math.sin(p[2] * 2.3) + 0.1 * Math.sin(p[0] * 5 + p[2] * 3); return [k, k * 0.86, k * 0.8]; } });
  [-17.4, -15.6, -13.6, -11.5, -9.3].forEach((z, i) => {
    B.tube('stone', Array.from({ length: 13 }, (_, j) => { const p = arc(j / 12, z, 0.02); return [p[0], p[1] - 0.02 - 0.05 * Math.abs(wob(i, j)), z + 0.05 * wob(i, j + 20), 0.12 + 0.02 * wob(j, i)]; }), 6, { color: [0.66, 0.58, 0.52] });
    for (const x of [a, b - 0.2]) B.bevel('stone', x, cellarStep(z) + SPRING - 0.42, z - 0.17, x + 0.2, cellarStep(z) + SPRING - 0.04, z + 0.17, 0.05, { color: [0.6, 0.53, 0.48] });
    B.bevel('stone', cx - 0.13, cellarStep(z) + CROWN - 0.3, z - 0.16, cx + 0.13, cellarStep(z) + CROWN + 0.02, z + 0.16, 0.05, { color: [0.72, 0.62, 0.55] });
  });
  for (let z = z0; z < z1; z += 1) C.solid(r.b[0], cellarStep(Math.min(z + 1, z1)) + CROWN - 0.12, z, r.b[2], 5, Math.min(z + 1, z1), 1); // the camera stays under it
}

const HOLE = [-10.5, 3.72, -7.62, 6.42]; // between two ceiling beams, x0 z0 x1 z1
/** The west hall's ceiling with a piece of it gone: joists snapped off, the night above, and the moon coming in like water. */
export function brokenCeiling(C, r, color) {
  const B = C.B, y = r.y + r.h, [x0, z0, x1, z1] = [r.b[0] + T, r.b[1] + T, r.b[2] - T, r.b[3] - T], [a, c, b, d] = HOLE, top = y + 1.5, sky = [1.5, 1.6, 1.7];
  const flat = (p, q, s, t) => B.quad('plaster', [p, y, q], [s - p, 0, 0], [0, 0, t - q], { color, cell: 0.7 });
  flat(x0, z0, x1, c); flat(x0, d, x1, z1); flat(x0, c, a, d); flat(b, c, x1, d);
  // the loft: four dark walls, the storm on top of them
  const loft = { color: p => { const k = 0.2 + 0.35 * (p[1] - y) / 1.5; return [k * 0.9, k, k * 1.25]; }, cell: 0.8 };
  B.quad('wood', [b, y, c], [a - b, 0, 0], [0, 1.5, 0], { ...loft }); B.quad('wood', [a, y, d], [b - a, 0, 0], [0, 1.5, 0], loft); B.quad('wood', [a, y, c], [0, 0, d - c], [0, 1.5, 0], loft); B.quad('wood', [b, y, d], [0, 0, c - d], [0, 1.5, 0], loft);
  B.surf('window', (u, v) => [a + (b - a) * u, top, c + (d - c) * v], 2, 2, { uv: (u, v) => [u * 2.8, 1.9 + v], color: sky });
  // a ragged lip of plaster and laths all the way round
  const n = 30, lip = Array.from({ length: n }, (_, i) => { const t = i / n * 4, s = t % 1, q = 0.2 + 0.17 * wob(i) + (i % 5 === 0 ? 0.16 : 0), e = Math.floor(t); return e === 0 ? [a + (b - a) * s, c + q] : e === 1 ? [b - q, c + (d - c) * s] : e === 2 ? [b - (b - a) * s, d - q] : [a + q, d - (d - c) * s]; });
  B.at({ y: y - 0.03, rx: 90 }, () => B.cut('plaster', [[a - 0.12, c - 0.12], [b + 0.12, c - 0.12], [b + 0.12, d + 0.12], [a - 0.12, d + 0.12]], -0.05, 0.03, { holes: [lip], color: [0.86, 0.82, 0.76] }));
  for (let i = 0; i < 16; i++) { const e = i & 1, z = c + 0.12 + (d - c - 0.24) * i / 15, L = 0.3 + 0.35 * Math.abs(wob(i, 4)); B.at({ x: e ? b : a, y: y + 0.02, z, rz: (e ? 1 : -1) * (8 + 20 * Math.abs(wob(i, 5))), ry: 6 * wob(i, 6) }, () => B.box('wood', e ? -L : 0, -0.012, -0.03, e ? 0 : L, 0.012, 0.03, { color: [0.75, 0.6, 0.48] })); }
  // joists: one whole, two snapped
  const joist = (z, p, q, rz) => B.at({ x: p < 0 ? a : b, y: y + 0.14, z, rz }, () => { const L = Math.abs(q); B.bevel('wood', p < 0 ? 0 : -L, -0.11, -0.06, p < 0 ? L : 0, 0.11, 0.06, 0.012, { color: [0.6, 0.47, 0.4] }); for (let k = 0; k < 3; k++) B.cut('wood', [[0, -0.1 + k * 0.07], [0.2 + 0.1 * wob(k, 3), -0.07 + k * 0.07], [0, -0.03 + k * 0.07]].map(([x, h]) => [p < 0 ? L + x : -L - x, h]), -0.05, 0.05, { color: [1.1, 0.88, 0.66] }); });
  joist(c + 0.55, -1, 0.75, -7); joist(c + 0.55, 1, 0.5, 9); joist(d - 0.5, 1, 1.1, 12); joist(d - 0.5, -1, 0.35, -5);
  // the light itself
  const cx = (a + b) / 2, cz = (c + d) / 2; for (const [w, turn, k] of [[2.3, 0, 1.7], [2.1, 1, 1.5], [1.2, 0.5, 1.2]]) { const g = turn * Math.PI / 2, cs = Math.cos(g), sn = Math.sin(g); B.surf('shaft', (u, v) => { const s = (u - 0.5) * w * (1 + 0.25 * v); return [cx + cs * s + 0.25 * v, y + 0.35 - (r.h + 0.3) * v, cz + sn * s - 0.45 * v]; }, 4, 5, { uv: (u, v) => [u, v * 0.86], color: [k, k, k] }); }
  C.lamp(cx, y + 0.2, cz, MOON, 4.6, 8.5, 0, { dir: [0, -1, 0], window: true });
}

/** Five pointed arches across the gallery, each a little lower and more crooked than the last, all leading the eye to the end wall. They spring from corbels over head height. */
export function galleryArches(C, r) {
  const B = C.B, x0 = r.b[0] + T, x1 = r.b[2] - T, top = r.y + r.h, cx = (x0 + x1) / 2, H = [4.3, 4.24, 4.18, 4.12, 4.06];
  [-1.9, -6.75, -10.75, -14.45, -18.1].forEach((z, i) => {
    const half = x1 - x0, hw = half / 2 - 0.04, sp = 2.72, cr = H[i], lean = 0.05 * wob(i, 2), side = s => Array.from({ length: 9 }, (_, j) => { const t = j / 8, q = t * Math.PI / 2; return [s * hw * (1 - (1 - Math.cos(q)) ** 0.9), sp + (cr - sp) * Math.sin(q) ** 1.05]; });
    const L = side(-1), R = side(1).reverse(), out = [[-half / 2, sp - 0.05], ...L, ...R.slice(1), [half / 2, sp - 0.05], [half / 2, top - r.y], [-half / 2, top - r.y]];
    B.at({ x: cx, y: r.y, z, rz: lean * 14 }, () => { B.cut('panel', out, -0.14, 0.14, { color: p => { const k = 0.55 + 0.25 * Math.min(1, (p[1] - 2.6) / 1.4); return [k, k * 0.92, k * 0.98]; } });
      B.tube('panel', [...L, ...R.slice(1)].map(([x, y]) => [x * 0.985, y - 0.03, 0, 0.075]), 6, { color: [1.05, 0.86, 0.74] }); });
    for (const s of [-1, 1]) { const x = s < 0 ? x0 : x1; B.bevel('panel', Math.min(x, x - s * 0.24), r.y + sp - 0.12, z - 0.2, Math.max(x, x - s * 0.24), r.y + sp + 0.02, z + 0.2, 0.03, { color: [1.0, 0.82, 0.72] }); B.bevel('panel', Math.min(x, x - s * 0.15), r.y + sp - 0.42, z - 0.12, Math.max(x, x - s * 0.15), r.y + sp - 0.12, z + 0.12, 0.04, { color: [0.8, 0.66, 0.6] }); }
    B.bevel('brass', cx - 0.09, r.y + cr - 0.2, z - 0.2, cx + 0.09, r.y + cr + 0.14, z + 0.2, 0.04, { color: [0.8, 0.66, 0.46] });
  });
}
