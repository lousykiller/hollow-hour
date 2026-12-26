// The head of the Grand Clock: what the opening film goes right up to. Case, face, rim, carving, moon, dust and webs. entry_clock.js makes it go.
// Everything is drawn in the clock's own space, inside B.at({ z: back }): the front of the head is at z -0.4, and a viewer's right is -x.
import { TAU, mix, clamp, arc, twist, patch, ringFrame, seeded } from './entry_kit.js';
import { lump } from './grounds_kit.js';
import * as A from './entry_clock_paint.js';

export const DIAL_Y = 7.36, DIAL_R = 1.1, MOON_Y = 8.6;
// walnut gone nearly black in the hollows, and brass nobody has polished for a hundred years
export const DK = [0.78, 0.5, 0.4], HI = [1.35, 0.84, 0.6], INLAY = [1.6, 1.0, 0.66];
const BRIGHT = [0.86, 0.7, 0.5], BROWN = [0.2, 0.135, 0.095], VERD = [0.3, 0.46, 0.4];
/** Old brass: bright where hands and cloths once reached, brown elsewhere, green in a few places. k = how bright. */
export const aged = (k = 1, off = 0) => p => { const x = p[0] * 2.1 + off, y = p[1] * 2.1, z = p[2] * 2.1, t = clamp((lump(x, y, z) - 0.3) * 1.8), v = clamp((lump(x * 1.7 + 9, y * 1.7, z * 1.7 + 4) - 0.7) * 3.2); return mix(mix(BRIGHT, BROWN, t), VERD, v * 0.7).map(c => c * k); };
/** Wood with a hundred years of smoke rubbed into it. */
export const smoked = (c, k = 0.5) => p => { const t = clamp((lump(p[0] * 1.3 + 5, p[1] * 1.3, p[2] * 1.3) - 0.3) * 1.5); return c.map(v => v * (1.12 - k * t)); };
export const discZ = (B, mat, x, y, z, prof, seg, o) => B.at({ x, y, z, rx: -90 }, () => B.lathe(mat, 0, 0, 0, prof, seg, o)); // lathe turned to face -Z
const uvOf = (r, px, py) => [r[0] + (r[2] - r[0]) * (0.5 + px / 2), r[1] + (r[3] - r[1]) * (0.5 + py / 2)]; // px, py: -1..1, right and up as you look at it

/** Every picture the head needs, on the fine sheet. */
export const pictures = (P, motto) => { const f = (k, w, h, d) => P.fine('clock_' + k, w, h, d); return { face: f('face', 640, 640, A.face), veneer: f('veneer', 320, 460, A.veneer), sky: f('sky', 400, 208, A.sky), glass: f('glass', 320, 320, A.glass), web: f('web', 256, 256, A.web), rag: f('rag', 256, 150, A.rag),
  shut: f('shut', 224, 224, A.moonFace(false)), open: f('open', 224, 224, A.moonFace(true)), split: f('split', 40, 240, A.split), dust: f('dust', 256, 40, A.dust), shade: f('shade', 16, 64, A.shade), loose: f('loose', 132, 104, A.single(A.PLATE.LOOSE)), gone: f('gone', 132, 104, A.single(A.PLATE.GONE)), motto: f('motto', 480, 74, A.motto(motto)), rod: f('rod', 14, 200, A.rod), drop: f('drop', 48, 48, A.drop), dark: f('dark', 8, 8, A.dark) }; };

/** One enamel plate, standing proud of the brass and domed like a fingernail. at(px, py) places a point of it. */
function enamel(B, rect, i, at, uv, z, o = {}) { const e = (t, n) => { const k = Math.round(t * n); return k === 0 ? 0 : k === n ? 1 : k === 1 ? 0.05 : k === n - 1 ? 0.95 : (k - 1) / (n - 2) * 0.9 + 0.05; }, N = o.nu || 8, M = o.nv || 6; B.surf('fine', (u, v) => { const a = e(u, N), b = e(v, M), [x, y] = at(...A.plateAt(i, a, b)), rim = a === 0 || a === 1 || b === 0 || b === 1; return [x, y, rim ? z : z - 0.02 - 0.024 * (1 - (2 * a - 1) ** 2) * (1 - (2 * b - 1) ** 2)]; }, N, M, { color: o.color || [1.15, 1.12, 1.06], uv: (u, v) => uvOf(rect, ...uv(...A.plateAt(i, e(u, N), e(v, M)))) }); }

/** The face: engine-turned brass, a white minute ring, twelve enamel plates less one, and the rim round it. */
export function face(B, T) {
  const z0 = -0.405, R = DIAL_R, on = (a, r) => [-Math.sin(a) * r, DIAL_Y + Math.cos(a) * r], mid = (A.PLATE.P0 + A.PLATE.P1) / 2, ring = (mat, r0, r1, n, m, z, color, uv) => B.surf(mat, (u, v) => { const r = r0 + (r1 - r0) * v; return [...on(u * TAU, r), z(u, v)]; }, n, m, { color, uv });
  ring('fine', 0, R, 40, 4, () => z0, [1.05, 1.02, 0.98], (u, v) => uvOf(T.face, Math.sin(u * TAU) * v, Math.cos(u * TAU) * v));
  for (let i = 0; i < 12; i++) if (i !== A.PLATE.GONE && i !== A.PLATE.LOOSE) enamel(B, T.face, i, (x, y) => [-x * R, DIAL_Y + y * R], (x, y) => [x, y], z0);
  // the four hangs by one pin, and the eight has been stood up on the ledge by somebody
  const alone = (x, y) => [x / A.BOX[0], (y - mid) / A.BOX[1]], flat = (x, y) => [-x * R, (y - mid) * R]; { const a = A.PLATE.LOOSE / 12 * TAU, [x, y] = on(a, mid * R); B.at({ x: x + 0.012, y: y - 0.035, z: z0 - 0.012, rz: 120 + 15, rx: 5 }, () => enamel(B, T.loose, 0, flat, alone, 0)); }
  B.at({ x: -1.36, y: 6.385, z: -0.545, rx: 17, rz: 5 }, () => { enamel(B, T.gone, 0, flat, alone, 0); B.surf('iron', (u, v) => { const [x, y] = flat(...A.plateAt(0, 1 - u, v)); return [x, y, 0.004]; }, 2, 1, { color: [0.2, 0.15, 0.12] }); });
  // a sun of raised brass in the middle, two ropes, and a row of beads under the rim
  B.surf('brass', (u, v) => { const a = u * TAU, p = Math.abs(Math.cos(a * 8)), r = 0.05 + (0.13 + 0.14 * p) * v; return [...on(a, r), z0 - 0.006 - 0.03 * (0.35 + 0.65 * p) * Math.sin(Math.min(1, v * 1.15) * Math.PI) ** 0.7]; }, 80, 3, { color: p => { const r = Math.hypot(p[0], p[1] - DIAL_Y), a = Math.atan2(p[0], p[1] - DIAL_Y); return aged(0.8)(p).map(c => c * (0.4 + 0.6 * Math.abs(Math.cos(a * 8))) * (r > 0.24 ? 0.8 : 1)); } });
  for (const [r, w, k] of [[0.585, 0.013, 36], [0.892, 0.012, 48]]) ring('brass', r * R - w, r * R + w, k * 2, 2, (u, v) => v === 0.5 ? z0 - 0.018 - 0.009 * Math.cos(u * TAU * k) : z0, aged(0.95, r));
  ring('brass', 1.066, 1.1, 96, 2, (u, v) => v === 0.5 ? z0 - 0.02 - 0.018 * Math.abs(Math.sin(u * TAU * 24)) : z0, aged(0.9));
  // ---- the rim: a deep mould of seven steps, with eggs carved round the hollow
  discZ(B, 'brass', 0, DIAL_Y, -0.4, [[1.275, 0], [1.275, 0.05], [1.255, 0.095], [1.225, 0.092], [1.2, 0.07]], 44, { color: aged(1.0) });
  ring('brass', 1.145, 1.2, 120, 2, (u, v) => -0.47 - (v === 0.5 ? 0.034 * Math.abs(Math.sin(u * TAU * 30)) ** 0.7 : 0), p => { const a = Math.atan2(p[0], p[1] - DIAL_Y), t = Math.abs(Math.sin(a * 30)); return aged(1.05)(p).map(c => c * (0.35 + 0.65 * t)); });
  discZ(B, 'brass', 0, DIAL_Y, -0.4, [[1.145, 0.07], [1.142, 0.12], [1.125, 0.155], [1.1, 0.145], [1.088, 0.005]], 44, { color: aged(1.15, 3) });
  // shadow thrown by the rim on to the veneer, and by the rim on to the face
  ring('fineDecal', 1.27, 1.47, 40, 1, () => -0.4045, [1, 1, 1], (u, v) => uvOf(T.shade, 0, 1 - 2 * v)); B.surf('fineDecal', (u, v) => { const a = (u - 0.62) * TAU * 0.62, r = 1.088 - 0.15 * v * Math.sin(u * Math.PI); return [...on(-a - 0.3, r), z0 - 0.052]; }, 24, 1, { uv: (u, v) => uvOf(T.shade, 0, 1 - 2 * v) });
  // the glass, or what is left of it
  B.surf('fineDecal', (u, v) => [...on(u * TAU, 1.09 * v), -0.548], 36, 3, { color: [1.2, 1.2, 1.25], uv: (u, v) => uvOf(T.glass, Math.sin(u * TAU) * v, Math.cos(u * TAU) * v) });
}

/** Gilt scrollwork for one corner, drawn for the corner up and to +x; sx, sy turn it. */
function spandrel(B, sx, sy) {
  const X = sx * 1.47, Y = DIAL_Y + sy * 1.13, at = (x, y, z, r) => [X - sx * x, Y - sy * y, z, r], c = aged(1.12, sx + sy * 2);
  for (const flip of [0, 1]) { const P2 = (x, y, z, r) => flip ? at(y, x, z, r) : at(x, y, z, r);
    B.tube('brass', arc(12, t => { const a = 2.2 + t * 7.2, r = 0.012 + 0.075 * (1 - t) ** 1.1; return P2(0.27 + Math.cos(a) * r + 0.02 * t, 0.075 + Math.sin(a) * r * 0.95, -0.425 - 0.02 * t, 0.017 - 0.006 * t); }), 4, { color: c });
    B.tube('brass', arc(5, t => P2(0.03 + 0.2 * t, 0.035 + 0.1 * Math.sin(t * 2.6), -0.43, 0.014 + 0.012 * Math.sin(t * Math.PI))), 4, { color: c });
    B.surf('brass', (u, v) => { const w = 0.05 * Math.sin(Math.min(1, v * 1.25 + 0.12) * Math.PI) * (1 + 0.25 * Math.cos(v * 22)), q = 2 * u - 1, s = (sx * sy < 0) !== !!flip ? -1 : 1; return P2(0.33 + 0.2 * v, 0.03 + 0.03 * v * v + s * q * w, -0.408 - 0.026 * (1 - q * q) * Math.sin(v * 2.6 + 0.4)); }, 4, 7, { color: c }); }
  for (const [a, L, w] of [[0.785, 0.3, 0.05], [0.42, 0.24, 0.036], [1.15, 0.24, 0.036]]) { const cs = Math.cos(a), sn = Math.sin(a), s = sx * sy < 0 ? -1 : 1; B.surf('brass', (u, v) => { const q = 2 * u - 1, k = w * Math.sin(Math.min(1, v * 1.1 + 0.15) * Math.PI) ** 0.8, l = 0.03 + L * v; return at(cs * l - sn * q * k * s, sn * l + cs * q * k * s, -0.41 - 0.045 * (1 - 0.8 * Math.abs(q)) * Math.sin(v * 2.7 + 0.35)); }, 4, 6, { color: c }); }
  discZ(B, 'brass', X - sx * 0.055, Y - sy * 0.055, -0.43, [[0.05, 0], [0.047, 0.02], [0.03, 0.034], [0, 0.04]], 10, { color: aged(1.3) });
}

function owl(B, x, y, z, s, m) { // a small carved owl that has been told to look away
  B.at({ x, y, z, s, ry: m * 14 }, () => { const wood = p => { const row = Math.sin(p[1] * 62 + Math.cos(p[0] * 60) * 1.2); return smoked(HI, 0.7)(p).map(c => c * (0.8 + 0.3 * row)); }, dark = smoked(DK);
    B.pillow('panel', 0, 0.2, 0, 0.3, 0.42, 0.24, { e: 0.8, nu: 9, nv: 6, color: wood }); B.pillow('panel', 0, 0.44, -0.01, 0.28, 0.23, 0.22, { e: 0.75, nu: 8, nv: 5, color: dark });
    for (const q of [-1, 1]) { B.lathe('panel', q * 0.095, 0.51, 0, [[0.05, 0], [0.03, 0.06], [0, 0.12]], 6, { color: dark }); discZ(B, 'brass', q * 0.066, 0.45, -0.1, [[0.062, 0], [0.056, 0.018], [0.04, 0.012], [0.028, 0.02], [0, 0.026]], 12, { color: aged(1.3, q) }); discZ(B, 'soot', q * 0.066 + m * 0.012, 0.45, -0.122, [[0.02, 0], [0, 0.008]], 8, { color: [0.05, 0.04, 0.05] });
      B.tube('panel', [[0, 0.485, -0.135, 0.012], [q * 0.06, 0.525, -0.13, 0.017], [q * 0.13, 0.55, -0.09, 0.008]], 5, { color: dark }); B.pillow('panel', q * 0.135, 0.2, -0.02, 0.09, 0.36, 0.22, { e: 0.9, nu: 6, nv: 4, color: wood }); }
    B.lathe('brass', 0, 0.37, -0.12, [[0, 0], [0.024, 0.05], [0.012, 0.08], [0, 0.085]], 6, { color: aged(1.1) }); B.bevel('panel', -0.18, -0.06, -0.15, 0.18, 0.02, 0.14, 0.02, { color: dark }); });
}

/** Web cards. x, y = the corner it grows from; sx, sy = which way it spreads (+1 = toward +x, up). */
function webs(B, T, H) {
  const web = (x, y, z, w, h, sx, sy, dz = 0, k = 0.8) => B.surf('fineDecal', (u, v) => { const a = sx > 0 ? 1 - u : u, b = v; return [x + sx * a * w, y + sy * (sy > 0 ? b : 1 - b) * h, z + dz * a * (sy > 0 ? b : 1 - b) - 0.05 * Math.sin(a * 3.1) * Math.sin(b * 3.1)]; }, 4, 4, { color: [k, k, k * 1.06], uv: (u, v) => { const a = sx > 0 ? 1 - u : u, b = sy > 0 ? v : 1 - v; return uvOf(T.web, a * 2 - 1, 1 - 2 * b); } });
  const rag = (x0, y, z0, x1, z1, h, k = 0.8, flip = false) => B.surf('fineDecal', (u, v) => [x0 + (x1 - x0) * u, y - h * (1 - v), z0 + (z1 - z0) * u - 0.03 * (1 - v)], 4, 3, { color: [k, k, k * 1.05], uv: (u, v) => uvOf(T.rag, (flip ? 1 - u : u) * 2 - 1, v * 2 - 1) });
  H(web, rag);
}
/** A candle that went out with wax still running. */
const stub = (B, x, y, z, h, r, seed) => { const R = seeded(seed), c = p => [0.86, 0.76, 0.58].map(v => v * (0.62 + 0.45 * clamp((p[1] - y) / h))); B.lathe('porcelain', x, y, z, [[r * 1.9, 0], [r * 1.5, 0.012], [r * 1.05, 0.03], [r, h * 0.6], [r * 1.06, h], [r * 0.8, h * 1.03], [0, h * 0.93]], 9, { color: c }); B.box('soot', x - 0.004, y + h * 0.93, z - 0.004, x + 0.004, y + h * 1.12 + 0.02, z + 0.004, { color: [0.06, 0.05, 0.05] }); for (let i = 0; i < 5; i++) { const a = R() * TAU, q = h * (0.35 + 0.5 * R()); B.tube('porcelain', [[x + Math.sin(a) * r, y + h, z + Math.cos(a) * r, 0.007], [x + Math.sin(a) * r * 1.05, y + h - q * 0.6, z + Math.cos(a) * r * 1.05, 0.008], [x + Math.sin(a) * r * 1.08, y + h - q, z + Math.cos(a) * r * 1.08, 0.012]], 4, { color: c }); } };
const run = (B, x, y, z, l) => B.tube('porcelain', [[x, y + 0.012, z + 0.03, 0.013], [x, y, z - 0.005, 0.013], [x + 0.004, y - l * 0.7, z - 0.006, 0.01], [x + 0.004, y - l, z - 0.006, 0.015], [x + 0.004, y - l - 0.014, z - 0.006, 0.001]], 5, { color: [0.6, 0.52, 0.38] }); // wax over an edge

/** The whole head, 5.88 and up. */
export function head(B, T) {
  const bar = (x0, x1, y0, y1, d, k, mat = 'panel', r = 0.02) => B.bevel(mat, Math.min(x0, x1), y0, -d, Math.max(x0, x1), y1, 0, r, { color: k, skip: 'Z' }), box = (mat, x0, x1, y0, y1, d0, d1, color) => B.box(mat, Math.min(x0, x1), y0, -d1, Math.max(x0, x1), y1, -d0, { color, cell: 0.9, skip: 'Z' }), dk = smoked(DK), hi = smoked(HI), wave = (mat, x0, x1, y0, y1, d, out, n, color) => B.surf(mat, (u, v) => [x1 + (x0 - x1) * u, y0 + (y1 - y0) * v, -d - (v === 0.5 ? out * Math.abs(Math.sin(u * n * Math.PI)) : 0)], n * 4, 2, { color });
  const drape = (x0, x1, y, d, h, k = 0.62) => B.surf('fineDecal', (u, v) => [x1 + (x0 - x1) * u, y - h * (1 - v) + 0.004, -d - 0.006], Math.ceil((x1 - x0) / 0.4), 1, { color: [k, k, k * 0.98], uv: (u, v) => uvOf(T.dust, ((u * (x1 - x0) / 1.3) % 1) * 2 - 1, v * 2 - 1) }); // dust over an edge
  // ---- the ledge it stands on. One end of its brass has come away and hangs by a nail
  bar(-1.9, 1.9, 5.88, 6.02, 0.6, dk, 'panel', 0.03); wave('brass', -1.92, 1.22, 6.02, 6.1, 0.66, 0.045, 26, aged(1)); box('panel', -1.92, 1.92, 6.02, 6.1, 0, 0.64, smoked(DK, 0.8)); B.at({ x: 1.24, y: 6.075, z: -0.69, rz: -37 }, () => wave('brass', 0, 0.66, -0.04, 0.04, 0, 0.04, 5, aged(0.9, 4))); B.lathe('iron', 1.27, 6.05, -0.72, [[0.014, 0], [0.014, 0.014], [0, 0.02]], 6, { color: [0.4, 0.3, 0.26] }); for (const x of [1.5, 1.78]) discZ(B, 'soot', x, 6.06, -0.641, [[0.013, 0], [0, 0.002]], 6, { color: [0.03, 0.02, 0.02] });
  bar(-1.88, 1.88, 6.1, 6.24, 0.64, hi, 'panel', 0.04); drape(-1.86, 1.86, 6.235, 0.64, 0.085);
  // ---- the case, faced with two leaves of the same burr, opened like a book
  box('panel', -1.6, 1.6, 6.24, 8.6, 0, 0.4, dk); for (const s of [-1, 1]) { box('panel', s * 1.5, s * 1.6, 6.24, 8.6, 0.4, 0.44, hi); B.surf('fine', (u, v) => [s > 0 ? 1.5 * (1 - u) : -1.5 * u, 6.28 + 2.3 * v, -0.4025], 6, 9, { color: [1.55, 1.35, 1.25], uv: (u, v) => uvOf(T.veneer, (s > 0 ? 1 - u : u) * 2 - 1, v * 2 - 1) }); }
  box('panel', -1.5, 1.5, 6.24, 6.28, 0.4, 0.44, hi); for (const s of [-1, 1]) B.surf('fineDecal', (u, v) => [s > 0 ? 1.5 - 0.7 * u : -0.8 - 0.7 * u, 8.2 + 0.36 * v, -0.4045], 2, 1, { uv: (u, v) => uvOf(T.shade, 0, v * 2 - 1) }); // the cornice's shadow
  for (const s of [-1, 1]) B.surf('fineDecal', (u, v) => [s * (1.5 - 0.22 * (s > 0 ? u : 1 - u)), 6.28 + 2.28 * v, -0.4043], 1, 4, { uv: (u) => uvOf(T.shade, 0, 1 - 2 * (s > 0 ? u : 1 - u)) });
  face(B, T);
  spandrel(B, -1, 1); spandrel(B, 1, 1); spandrel(B, -1, -1);
  // where the fourth was: four screw holes, one screw, and the split it left the case with, held by two iron staples
  for (const [x, y] of [[1.42, 6.32], [1.15, 6.33], [1.41, 6.62], [1.33, 6.46]]) discZ(B, 'soot', x, y, -0.4046, [[0.014, 0], [0, 0.002]], 6, { color: [0.02, 0.012, 0.012] }); discZ(B, 'brass', 1.415, 6.62, -0.404, [[0.02, 0], [0.016, 0.012], [0, 0.014]], 7, { color: aged(0.9) });
  B.at({ x: 1.37, y: 6.98, z: -0.4052, rz: -5 }, () => { B.surf('fineDecal', (u, v) => [0.13 - 0.26 * u, -0.7 + 1.4 * v, 0], 2, 5, { uv: (u, v) => uvOf(T.split, u * 2 - 1, v * 2 - 1) }); for (const y of [-0.28, 0.2]) { B.tube('iron', [[-0.09, y - 0.01, 0.01, 0.011], [-0.085, y, -0.03, 0.011], [0.085, y + 0.03, -0.03, 0.011], [0.09, y + 0.03, 0.01, 0.011]], 5, { color: [0.5, 0.36, 0.3] }); } });
  // ---- posts, owls, and a cornice that breaks for the moon
  for (const s of [-1, 1]) { twist(B, 'panel', s * 1.68, 6.36, 8.46, -0.5, 0.08, 5 * s, { color: smoked(INLAY, 0.7), nu: 8, nv: 22 }); for (const y of [6.24, 8.44]) B.lathe('brass', s * 1.68, y, -0.5, [[0.105, 0], [0.115, 0.03], [0.1, 0.05], [0.078, 0.08], [0.095, 0.12]], 10, { color: aged(1, s) });
    owl(B, s * 1.5, 8.9, -0.4, 1.25, s); const a = s * 0.84, b = s * 1.9; bar(a, b, 8.56, 8.66, 0.62, hi, 'panel', 0.03); wave('brass', Math.min(a, s * 1.95), Math.max(a, s * 1.95), 8.66, 8.73, 0.66, 0.035, 11, aged(1, s * 2)); bar(a, b, 8.73, 8.84, 0.6, dk, 'panel', 0.03); drape(Math.min(a, b), Math.max(a, b), 8.836, 0.6, 0.075);
    for (let i = 0; i < 7; i++) { const x = s * (0.93 + i * 0.092); if (s > 0 && i === 4) continue; box('panel', x - 0.028, x + 0.028, 8.49, 8.56, 0.4, 0.5, hi); } discZ(B, 'brass', s * 0.96, 8.94, -0.52, [[0.1, 0], [0.1, 0.014], [0.085, 0.034], [0.06, 0.026], [0.045, 0.04], [0, 0.056]], 14, { color: aged(1.1, s) }); }
  // ---- the moon, in its own sky, behind a bank of cut-out cloud
  const my = MOON_Y, R = 0.68, bow = (r, z, w, n) => arc(n, t => [-Math.cos(t * Math.PI) * r, my + Math.sin(t * Math.PI) * r * 0.975, z, w]);
  B.cut('panel', arc(24, t => [Math.cos(t * Math.PI) * 0.87, my + Math.sin(t * Math.PI) * 0.85]), -0.46, 0, { color: dk, round: true }); B.surf('fineGlow', (u, v) => { const a = Math.PI * (1 - u); return [-Math.cos(a) * R * v, my + Math.sin(a) * R * v, -0.468]; }, 20, 2, { color: [0.42, 0.46, 0.56], uv: (u, v) => { const a = Math.PI * (1 - u); return uvOf(T.sky, Math.cos(a) * v * 0.98, Math.sin(a) * v * 1.9 - 0.95); } });
  B.tube('panel', bow(0.86, -0.5, 0.078, 22), 8, { color: hi }); B.tube('brass', bow(R + 0.015, -0.495, 0.03, 22), 6, { color: aged(1.05) }); B.surf('brass', (u, v) => { const a = (1 - u) * Math.PI, r = 0.755 + 0.05 * v; return [-Math.cos(a) * r, my + Math.sin(a) * r * 0.975, -0.535 - (v === 0.5 ? 0.03 * Math.abs(Math.sin(a * 22)) : -0.02)]; }, 88, 2, { color: aged(1.05, 6) }); B.bevel('brass', -0.86, my - 0.06, -0.56, 0.86, my + 0.02, -0.4, 0.015, { color: aged(1) });
  const cloud = (z, k, lobes) => lobes.forEach(([x, r], i) => { const q = z - (i & 1) * 0.008; B.cut('porcelain', [[x - r, my], [x + r, my], ...arc(9, t => [x + Math.cos(t * Math.PI) * r, my + 0.07 + Math.sin(t * Math.PI) * r])], q - 0.012, q, { color: p => mix([0.13, 0.16, 0.25], [0.6, 0.62, 0.66], clamp((p[1] - my - 0.03) / (r + 0.04)) ** 1.5).map(c => c * k) }); });
  cloud(-0.472, 0.6, [[-0.52, 0.1], [-0.36, 0.13], [-0.16, 0.15], [0.12, 0.16], [0.36, 0.13], [0.53, 0.09]]); cloud(-0.55, 1, [[-0.58, 0.06], [-0.46, 0.09], [-0.29, 0.11], [-0.11, 0.09], [0.06, 0.08], [0.23, 0.11], [0.42, 0.11], [0.58, 0.06]]);
  B.lathe('brass', 0, my + 0.88, -0.44, [[0.05, 0], [0.075, 0.03], [0.04, 0.07], [0.06, 0.12], [0.03, 0.17], [0.012, 0.24], [0, 0.27]], 10, { color: aged(1.1) }); // finial
  // ---- candles from some other night, and their wax
  stub(B, 1.5, 6.24, -0.55, 0.17, 0.035, 5); stub(B, 1.36, 6.24, -0.57, 0.075, 0.04, 9); run(B, 1.37, 6.225, -0.64, 0.2); run(B, 1.44, 6.225, -0.64, 0.09); run(B, 1.53, 6.225, -0.64, 0.14); stub(B, -1.1, 8.84, -0.5, 0.12, 0.034, 7); run(B, -1.08, 8.83, -0.6, 0.12);
  // ---- and what has moved in since
  webs(B, T, (web, rag) => {
    web(-1.6, 8.5, -0.5, 0.72, 0.66, 1, -1, 0.06); web(1.62, 8.5, -0.5, 0.5, 0.62, -1, -1, 0.06); web(-1.6, 6.25, -0.56, 0.42, 0.5, 1, 1, 0.1, 0.7); web(0.84, 8.86, -0.5, 0.42, 0.42, 1, 1, 0.05, 0.75); web(-0.88, 8.86, -0.5, 0.36, 0.5, -1, 1, 0.05, 0.75); web(-1.78, 8.5, -0.42, 0.7, 0.9, -1, -1, 0.4, 0.6); web(1.78, 6.3, -0.42, 0.5, 0.7, 1, 1, 0.4, 0.55);
    rag(-0.8, 8.56, -0.61, -1.7, -0.61, 0.34); rag(1.75, 8.56, -0.6, 1.05, -0.6, 0.26, 0.75, true); rag(0.62, 6.0, -0.62, -0.6, -0.62, 0.3, 0.65); rag(-1.0, 5.9, -0.6, -1.85, -0.6, 0.4, 0.7, true);
  });
  // the owner of the biggest one: quite still
  B.at({ x: -1.2, y: 8.16, z: -0.55, rz: 24 }, () => { const c = [0.09, 0.07, 0.08]; B.pillow('lacquer', 0, 0.02, 0, 0.055, 0.07, 0.045, { e: 1, nu: 8, nv: 5, color: c }); B.pillow('lacquer', 0, -0.03, 0, 0.034, 0.036, 0.03, { e: 1, nu: 6, nv: 4, color: c }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = 0.75 - i * 0.5; B.tube('lacquer', [[0, -0.01, 0, 0.005], [s * 0.05 * Math.cos(a), 0.05 * Math.sin(a) - 0.01, -0.03, 0.0045], [s * 0.11 * Math.cos(a * 1.25), 0.12 * Math.sin(a * 1.25) - 0.01, 0.01, 0.002]], 3, { color: c }); } });
}

/** The pendulum's case: buttoned velvet, an arch with beads on it, two weights. */
export function waist(B, T) {
  const W = 1.8, H = 2.3, n = 5, m = 6.4, dip = (x, y) => { const a = x * n * Math.PI, b = y * m * Math.PI; return Math.abs(Math.cos((a + b) / 2) * Math.cos((a - b) / 2)); }; // folds run corner to corner, from button to button
  B.surf('velvet', (u, v) => [0.9 - W * u, 3.62 + H * v, -0.12 - 0.055 * (1 - (1 - dip(u, v)) ** 2) ** 0.8], 20, 26, { color: p => { const k = dip((0.9 - p[0]) / W, (p[1] - 3.62) / H), y = clamp((p[1] - 3.6) / 2.4), t = lump(p[0] * 2, p[1] * 2, 3); return [0.34, 0.035, 0.05].map((c, i) => c * (0.22 + 0.95 * k) * (1.15 - 0.55 * y) * (1.3 - 0.6 * t) + (i ? 0.004 : 0.006)); } });
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { if ((i * 5 + j * 3) % 11 === 4) continue; const x = 0.9 - W * (2 * i + 1 - (j & 1)) / 2 / n, y = 3.62 + H * (j + 0.5 + 0.5) / m; if (Math.abs(x) > 0.86) continue; discZ(B, 'brass', x, y, -0.12, [[0.022, 0], [0.018, 0.014], [0, 0.02]], 6, { color: aged(0.9) }); }
  B.cut('panel', [[-0.9, 5.92], [-0.9, 5.05]].concat(arc(20, t => [-Math.cos(t * Math.PI) * 0.86, 5.05 + Math.sin(t * Math.PI) * 0.72]), [[0.9, 5.05], [0.9, 5.92]]), -0.42, -0.34, { color: smoked(DK.map(c => c * 0.6)) });
  B.tube('brass', arc(20, t => [-Math.cos(t * Math.PI) * 0.85, 5.05 + Math.sin(t * Math.PI) * 0.71, -0.425, 0.024]), 6, { color: aged(1) }); B.box('brass', -0.88, 3.62, -0.44, 0.88, 3.67, -0.36, { color: aged(0.7) });
  for (const s of [-1, 1]) { B.tube('brass', [[s * 0.62, 5.6, -0.2, 0.007], [s * 0.62, 4.25 + s * 0.3, -0.2, 0.007]], 4, { color: aged(0.8) }); B.lathe('brass', s * 0.62, 3.78 + s * 0.3, -0.2, [[0, 0], [0.05, 0.01], [0.075, 0.04], [0.078, 0.07], [0.07, 0.08], [0.07, 0.36], [0.078, 0.37], [0.075, 0.4], [0.05, 0.44], [0.012, 0.5]], 12, { color: aged(1.1, s) });
    B.tube('brass', arc(10, t => { const a = t * 7, r = 0.11 * (1 - 0.8 * t); return [s * (0.76 - 0.02 * t - Math.cos(a) * r * 0.7), 5.74 + Math.sin(a) * r, -0.43, 0.014]; }), 5, { color: aged(1.1, s) }); }
}
export const lintel = (B, T) => { B.at({ y: 3.31, z: -0.52 }, () => { ringFrame(B, 'brass', 1.7, 0.262, [[0, -0.012], [0.012, -0.03], [0.026, -0.022], [0.045, -0.034], [0.06, -0.02], [0.062, 0]], { color: aged(1) }); B.card('fine', T.motto, 0, 0, -0.012, 1.7, 0.262, { color: [1.2, 1.15, 1.05] }); }); };

// ---------------------------------------------------------------- things that turn
const STEEL = [0.1, 0.105, 0.17];
/** A clockmaker's hand: slim shaft, an open ring, two curls and a leaf. Blued steel with a ridge that catches the light. L long. */
export function pointer(b, L, w) {
  const half = [[0.3, -0.2], [1.25, -0.235], [1.0, -0.29], [0.35, -0.31], [0.42, -0.1], [0.55, 0], [0.42, 0.12], [0.34, 0.4], [0.62, 0.435], [1.5, 0.45], [2.05, 0.5], [2.2, 0.56], [1.95, 0.61], [1.35, 0.655], [0.6, 0.67], [1.15, 0.7], [1.5, 0.75], [1.1, 0.81], [0.5, 0.88], [0.22, 0.95]], out = [...half.map(([x, y]) => [x * w, y * L]), [0, L], ...half.slice().reverse().map(([x, y]) => [-x * w, y * L])];
  const ring = arc(13, t => [Math.cos(t * TAU * 0.96) * w * 1.32, L * 0.555 + Math.sin(t * TAU * 0.96) * L * 0.07]), c = p => { const t = clamp((lump(p[0] * 5, p[1] * 5, 2) - 0.6) * 4); return mix(STEEL, [0.3, 0.13, 0.07], t); };
  b.cut('iron', out, -0.016, 0, { color: c, holes: [ring] }); const ridge = pts => b.tube('iron', pts, 4, { color: [0.36, 0.38, 0.56] });
  ridge(arc(6, t => [0, L * (-0.28 + 0.7 * t), -0.017, w * (0.13 + 0.12 * Math.sin(t * Math.PI))])); ridge([[0, L * 0.67, -0.017, w * 0.16], [0, L * 0.76, -0.019, w * 0.42], [0, L * 0.86, -0.018, w * 0.2], [0, L * 0.99, -0.014, 0.001]]); ridge(arc(18, t => [Math.cos(t * TAU) * w * 1.68, L * 0.555 + Math.sin(t * TAU) * L * 0.09, -0.017, w * 0.14]));
  return out;
}
/** The same outline as a shadow on the face. */
export const shadowOf = (b, T, out, holes) => { const m = uvOf(T.dark, 0, 0); b.cut('fineDecal', out, 0, 0, { back: true, sides: false, holes, uv: () => m }); };
/** One length of the second hand, y0 to y1; v0, v1: which part of the painted rod. */
export const rod = (b, T, y0, y1, w0, w1, v0, v1) => b.surf('fineGlow', (u, v) => { const w = w0 + (w1 - w0) * v; return [w * (1 - 2 * u), y0 + (y1 - y0) * v, -0.012 * (u === 0.5 ? 1 : 0)]; }, 2, 3, { color: [0.84, 0.8, 0.72], uv: (u, v) => uvOf(T.rod, 2 * u - 1, (v0 + (v1 - v0) * v) * 2 - 1) });
/** Domed picture on a round thing: the moon, the red glass. */
export const dome = (b, rect, r, h, y, color, seg = 22) => b.surf('fineGlow', (u, v) => [-Math.sin(u * TAU) * r * v, y + Math.cos(u * TAU) * r * v, -h * Math.sqrt(1 - v * v * 0.999)], seg, 4, { color, uv: (u, v) => uvOf(rect, Math.sin(u * TAU) * v * 0.985, Math.cos(u * TAU) * v * 0.985) });
