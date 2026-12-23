// The four great shapes of the maze, one to each quarter, three metres high on the corners of the hedges: the teapot south-west, the key south-east, the hourglass north-west, the rocking horse north-east.
// They are what the family used to steer by, so the gardener has kept them clipped. All of it hangs above 3.1 m: Thorne has to pass under in his hat.
import { TAU, clamp, lump } from './grounds_kit.js';
import { shape } from './grounds_clipped.js';
const leaf = p => { const k = (0.62 + 0.62 * lump(p[0] * 1.9, p[1] * 1.9, p[2] * 1.9)) * (0.95 + 0.6 * clamp(p[1] / 3)); return [3.3 * k, 4.6 * k, 5.0 * k]; }, white = [1.4, 1.48, 1.66];
const turned = (b, prof, n = 14, o = {}) => b.lathe(o.mat || 'snowleaf', o.x || 0, o.y || 0, 0, prof, n, { color: o.color || leaf });
const limb = (b, pts, n = 7, mat = 'snowleaf', color = leaf) => b.tube(mat, pts, n, { color });
/** A ball of leaf with a cap of snow. */
const ball = (b, x, y, z, w, h, d, cap = 1) => { b.pillow('snowleaf', x, y, z, w, h, d, { e: 0.95, nu: 11, nv: 7, color: leaf }); if (cap) b.surf('snow', (u, v) => { const a = u * TAU, t = v * Math.PI * (0.3 + 0.05 * Math.sin(a * 3 + x * 5)), r = Math.sin(t); return [x + Math.sin(a) * r * w * 0.52, y + Math.cos(t) * h * 0.55, z + Math.cos(a) * r * d * 0.52]; }, 10, 3, { color: white }); };

export const GREAT = {
  teapot(b) {
    turned(b, [[0.55, 0], [0.62, 0.12], [0.5, 0.2], [0.95, 0.42], [1.2, 0.9], [1.1, 1.38], [0.7, 1.72], [0.62, 1.74]], 16); turned(b, [[0.72, 1.72], [0.7, 1.82], [0.4, 2.02], [0.1, 2.1], [0.09, 2.18], [0.22, 2.3], [0.2, 2.46], [0, 2.52]], 14);
    limb(b, [[1.0, 0.62, 0, 0.3], [1.5, 0.8, 0, 0.24], [1.75, 1.3, 0, 0.17], [2.0, 1.72, 0, 0.15], [2.22, 1.78, 0, 0.19]], 8); limb(b, Array.from({ length: 11 }, (_, i) => { const a = -0.95 + i / 10 * 2.2; return [-1.0 - Math.cos(a) * 0.72, 1.0 + Math.sin(a) * 0.62, 0, 0.13]; }), 7);
    b.surf('snow', (u, v) => { const a = u * TAU, r = 0.74 + 0.38 * v + 0.05 * Math.sin(a * 4) * v; return [Math.sin(a) * r, 1.76 - 0.34 * v ** 1.6 + 0.05, Math.cos(a) * r]; }, 18, 3, { color: white }); turned(b, [[0.42, 2.04], [0.12, 2.15]], 10, { mat: 'snow', color: white }); turned(b, [[0.2, 2.42], [0.13, 2.53], [0, 2.57]], 8, { mat: 'snow', color: white });
    for (const [x, l] of [[2.2, 0.42], [2.12, 0.24], [2.28, 0.2]]) b.lathe('glass', x, 1.6 - l, 0.04 * l, [[0, 0], [0.035, l]], 5, { color: [1.2, 1.5, 1.9] }); // it froze as it poured
  },
  hourglass(b) {
    for (const y of [0, 2.82]) { turned(b, [[1.0, y], [1.06, y + 0.06], [1.06, y + 0.2], [0.9, y + 0.28]], 6); b.surf(y ? 'snow' : 'snowleaf', (u, v) => { const a = u * TAU, r = 0.92 * (1 - v); return [Math.sin(a) * r, y + 0.27 + 0.12 * v * (y ? 1 : 0), Math.cos(a) * r]; }, 12, 2, { color: y ? white : leaf }); } b.surf('snowleaf', (u, v) => { const a = -u * TAU, r = 1.0 * (1 - v); return [Math.sin(a) * r, 2.82, Math.cos(a) * r]; }, 6, 1, { color: [1.2, 1.6, 1.6] });
    turned(b, [[0.42, 0.26], [0.74, 0.5], [0.78, 0.86], [0.5, 1.2], [0.13, 1.5], [0.13, 1.6]], 12); turned(b, [[0.13, 1.6], [0.5, 1.92], [0.78, 2.26], [0.74, 2.62], [0.42, 2.84]], 12); // the glasses. All the snow is in the bottom one
    turned(b, [[0.8, 0.52], [0.83, 0.86], [0.55, 1.18], [0.2, 1.36]], 12, { mat: 'snow', color: white }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; limb(b, [[Math.sin(a) * 0.9, 0.2, Math.cos(a) * 0.9, 0.075], [Math.sin(a) * 0.96, 1.5, Math.cos(a) * 0.96, 0.1], [Math.sin(a) * 0.9, 2.85, Math.cos(a) * 0.9, 0.075]], 5, 'wood', [0.62, 0.5, 0.48]); }
  },
  key(b) { shape(b, 'key', 0, 0, 0, 0, 2.15); },
  horse(b) { // on its rockers. It looks along +x
    for (const s of [-1, 1]) { b.tube('snowleaf', Array.from({ length: 11 }, (_, i) => { const t = i / 10 * 2 - 1; return [t * 1.75, 0.12 + 0.62 * t * t, s * 0.4, 0.13]; }), 6, { color: leaf }); for (const [x, lean] of [[-0.72, -0.28], [0.68, 0.3]]) limb(b, [[x + lean, 0.24, s * 0.4, 0.13], [x + lean * 0.4, 0.8, s * 0.34, 0.15], [x, 1.35, s * 0.22, 0.24]], 7); }
    ball(b, 0, 1.55, 0, 2.15, 0.92, 0.86); limb(b, [[0.72, 1.6, 0, 0.42], [1.05, 2.1, 0, 0.3], [1.2, 2.52, 0, 0.25]], 9); ball(b, 1.5, 2.56, 0, 0.98, 0.46, 0.42); for (const s of [-1, 1]) limb(b, [[1.2, 2.72, s * 0.13, 0.09], [1.16, 2.92, s * 0.15, 0.07], [1.2, 3.1, s * 0.15, 0.01]], 5);
    for (let i = 0; i < 6; i++) { const t = i / 5; ball(b, 1.05 - 0.55 * t, 2.78 - 0.95 * t, 0, 0.36, 0.36, 0.2, 0); } limb(b, [[-1.0, 1.65, 0, 0.13], [-1.5, 1.7, 0, 0.2], [-1.75, 1.2, 0, 0.17], [-1.72, 0.85, 0, 0.02]], 7);
  },
};
