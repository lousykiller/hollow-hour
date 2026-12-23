// Four clipped giants outside the maze, tall enough to steer by: the hare west, the hand north, the crow north-east, the gardener east.
// Look at one and it is a tree. Look away and it has turned to you. Each shift they all stand nearer, until they lean over the hedge.
import { MAZE } from '../../../shared/mapdata.js';
import { TAU, clamp, mix, rng, lump, inWorld, leafRects, leafCard, briar } from './grounds_kit.js';
const X0 = MAZE.cell(0, 0).x - 1.5, Z0 = MAZE.cell(0, 0).z - 1.5, X1 = X0 + MAZE.N * MAZE.S, NEAR = [8.2, 6.2, 4.4, 2.9], BIG = 1.6;

/** A clipped mass: lumpy ball of yew with snow lying on top. */
function blob(b, x, y, z, w, h, d, o = {}) {
  const at = p => { const k = 1 + (lump(p[0] * 1.5 + x, p[1] * 1.5, p[2] * 1.5 + z) - 0.5) * 0.3; return [x + (p[0] - x) * k, y + (p[1] - y) * k, z + (p[2] - z) * k]; };
  b.pillow('snowleaf', x, y, z, w, h, d, { e: o.e ?? 0.95, nu: o.nu || 11, nv: o.nv || 8, f: at, color: p => { const k = (0.45 + 0.8 * lump(p[0] * 2.1, p[1] * 2.1, p[2] * 2.1)) * mix(0.62, 1.15, clamp((p[1] - y) / h + 0.5)); return [2.5 * k, 3.7 * k, 3.6 * k]; } });
}
const tufts = (P, b, R, n, spots, size = 0.8) => { const Q = leafRects(P); for (let i = 0; i < n; i++) { const [x, y, z, w, h, d] = spots[i % spots.length], a = R() * TAU, u = R(-0.6, 0.95), r = Math.sqrt(1 - u * u), n3 = [Math.sin(a) * r, u, Math.cos(a) * r], k = R(0.9, 1.7); leafCard(b, u > 0.45 && R() < 0.7 ? Q.snow : Q.leaf[i & 1], [x + n3[0] * w * 0.5, y + n3[1] * h * 0.5, z + n3[2] * d * 0.5], n3, [n3[0], n3[1] + 0.3, n3[2]], size * R(0.7, 1.3), { spin: R() * TAU, both: true, color: [k, k, k] }); } };
/** Two holes clipped into the leaves, with a cold point far down each. */
const eyes = (b, x, y, z, s = 1, gap = 0.34) => { for (const e of [-1, 1]) { b.pillow('soot', x + e * gap, y, z, 0.36 * s, 0.42 * s, 0.24 * s, { e: 1, nu: 9, nv: 6, color: [0.03, 0.03, 0.045] }); b.pillow('glowA', x + e * gap, y - 0.02, z - 0.115 * s, 0.07 * s, 0.08 * s, 0.03, { e: 1, nu: 6, nv: 4, color: [0.7, 0.9, 1.2] }); } };
const claw = (b, pts, seed) => briar(b, pts, seed, { color: [0.5, 0.42, 0.42], mat: 'wood', seg: 4, gap: 0.4 });

const KINDS = {
  hare(P, b, R) { // sitting up, one ear broken
    const S = [[0, 2.0, 0.3, 2.5, 3.4, 2.4], [0, 4.55, -0.15, 1.5, 1.7, 1.75], [-0.38, 6.4, 0.1, 0.5, 2.5, 0.36], [0.45, 5.9, 0.1, 0.52, 1.5, 0.38], [0.92, 6.55, 0.05, 1.2, 0.42, 0.34]]; S.forEach(s => blob(b, ...s)); tufts(P, b, R, 34, S);
    eyes(b, 0, 4.75, -0.86, 1, 0.36); b.pillow('soot', 0, 4.2, -0.98, 0.2, 0.12, 0.12, { e: 1, nu: 7, nv: 5, color: [0.06, 0.03, 0.04] }); for (const s of [-1, 1]) { b.box('porcelain', s * 0.075 - 0.06, 3.82, -0.98, s * 0.075 + 0.06, 4.1, -0.93, { color: [0.75, 0.72, 0.6] }); claw(b, [[s * 0.75, 3.1, -0.7, 0.1], [s * 0.7, 2.9, -1.3, 0.07], [s * 0.5, 3.0, -1.65, 0.04], [s * 0.42, 2.75, -1.85, 0.004]], 5 + s); }
  },
  hand(P, b, R) { // an open hand, coming up out of the snow
    const S = [[0, 1.7, 0, 1.35, 3.4, 1.1], [0, 3.9, 0, 2.3, 2.2, 0.95]], F = [[-0.9, 4.7, 5.9, 0.42, -0.32], [-0.32, 5.0, 6.9, 0.44, -0.1], [0.28, 5.0, 6.7, 0.43, 0.1], [0.84, 4.8, 6.0, 0.38, 0.32]]; S.forEach(s => blob(b, ...s));
    for (const [x, y0, y1, r, out] of F) { const m = (y0 + y1) / 2, s1 = [x + out * 0.4, m, -0.05, r * 1.7, y1 - y0, r * 1.6], s2 = [x + out * 1.1, y1 + 0.2, -0.42, r * 1.45, 1.1, r * 1.4]; S.push(s1, s2); blob(b, ...s1, { nu: 8 }); blob(b, ...s2, { nu: 8 }); } const th = [[1.35, 3.9, -0.15, 0.95, 0.8, 0.75], [1.85, 4.5, -0.35, 0.62, 1.15, 0.6]]; th.forEach(s => { S.push(s); blob(b, ...s, { nu: 8 }); }); tufts(P, b, R, 34, S, 0.62);
    b.surf('soot', (u, v) => [mix(0.62, -0.62, u), 3.75 + (v - 0.5) * 0.34 * Math.sin(u * Math.PI) + 0.05 * Math.sin(u * 9), -0.52 - 0.05 * Math.sin(u * Math.PI)], 12, 2, { color: [0.02, 0.02, 0.03] }); b.pillow('glowA', 0.02, 3.75, -0.6, 0.07, 0.09, 0.03, { e: 1, nu: 6, nv: 4, color: [0.5, 0.68, 0.95] }); // an eye in the palm, nearly shut
  },
  crow(P, b, R) { // hunched, with a beak too long
    const S = [[0, 2.6, 0.5, 2.2, 3.4, 2.7], [0, 4.7, -0.35, 1.4, 1.35, 1.5], [-1.15, 3.1, 0.7, 0.7, 3.3, 2.3], [1.15, 3.1, 0.7, 0.7, 3.3, 2.3]]; S.forEach(s => blob(b, ...s)); tufts(P, b, R, 32, S); eyes(b, 0, 4.95, -0.98, 0.9, 0.4);
    b.surf('wood', (u, v) => { const a = u * TAU, r = 0.36 * (1 - v) ** 0.8; return [Math.sin(a) * r * 0.75, 4.6 + Math.cos(a) * r - 0.75 * v * v, -0.9 - v * 2.3]; }, 9, 7, { color: [0.24, 0.2, 0.22] }); b.surf('snow', (u, v) => { const r = 0.36 * (1 - v) ** 0.8; return [(0.5 - u) * r * 0.9, 4.63 + r - 0.75 * v * v - 0.1 * (2 * u - 1) ** 2, -0.9 - v * 2.0]; }, 3, 5); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) claw(b, [[s * 1.35, 2.3 - i * 0.2, 0.2 + i * 0.5, 0.06], [s * (1.9 + i * 0.1), 1.7 - i * 0.1, 0.5 + i * 0.6, 0.004]], 20 + i + s);
  },
  gardener(P, b, R) { // tall hat, long shears, no face
    const S = [[0, 1.9, 0, 1.7, 3.8, 1.35], [0, 4.0, 0, 2.1, 1.2, 1.2], [0, 5.35, -0.12, 1.05, 1.35, 1.05]]; S.forEach(s => blob(b, ...s)); tufts(P, b, R, 30, S); b.lathe('snowleaf', 0, 5.85, -0.1, [[0, -0.03], [1.05, 0], [1.1, 0.12], [0.6, 0.14], [0.56, 1.1], [0.66, 1.65], [0, 1.7]], 16, { color: [0.5, 0.75, 0.75] }); b.lathe('snow', 0, 7.52, -0.1, [[0.62, 0], [0.4, 0.13], [0, 0.17]], 12); b.lathe('snow', 0, 5.96, -0.1, [[1.06, 0], [0.8, 0.07], [0.6, 0.05]], 16);
    b.pillow('soot', 0, 5.3, -0.6, 0.62, 0.8, 0.2, { e: 0.9, nu: 10, nv: 7, color: [0.02, 0.02, 0.03] }); for (const s of [-1, 1]) { claw(b, [[s * 1.0, 4.2, -0.1, 0.17], [s * 1.45, 3.4, -0.7, 0.13], [s * 0.75, 3.35, -1.45, 0.1], [s * 0.18, 3.5, -1.6, 0.06]], 40 + s); b.at({ x: s * 0.1, y: 3.5, z: -1.65, rz: s * 17 }, () => { b.cut('iron', [[-0.09, 0.1], [0.09, 0.1], [0.13, 1.1], [0, 2.3], [-0.03, 1.1]], -0.02, 0.02, { color: [0.9, 0.95, 1.05] }); b.tube('wood', [[0, 0.12, 0, 0.05], [0, -0.9, 0, 0.06]], 6, { color: [0.4, 0.3, 0.26] }); }); }
  },
};
// [kind, direction out of the maze, the point on its edge]
export const SPOTS = [['hare', -1, 0, X0, Z0 + 14], ['hand', 0, -1, X0 + 13.5, Z0], ['crow', 0.8, -0.6, X1, Z0 + 5], ['gardener', 1, 0, X1, Z0 + 26]];

export default {
  mz_giants(P) {
    inWorld(P, () => SPOTS.forEach(([kind, nx, nz, x, z], i) => {
      const n = P.part(kind, [x + nx * NEAR[0], 0, z + nz * NEAR[0]], b => KINDS[kind](P, b, rng(301 + i * 17))), R = 5; n.scale.setScalar(BIG); let at = -1, age = 0;
      P.update(S => {
        age += S.dt; const px = n.position.x, pz = n.position.z; if (at >= 0 && !S.snap && !S.fresh && [4, 7.2, 10.6].some(y => S.sees(px, y, pz, 2.6))) { age = 0; return; } if (at >= 0 && at === Math.min(3, S.shift) && age < 0.4) return;
        const k = Math.min(3, S.shift), d = NEAR[k], X = x + nx * d, Z = z + nz * d; if (at >= 0 && k !== at && !S.snap && !S.fresh && S.sees(X, 7, Z, R)) return; // nor may it arrive in front of you
        at = k; n.position.set(X, 0, Z); n.rotation.set(-0.045 - 0.075 * k, Math.atan2(-(S.me.x - X), -(S.me.z - Z)), [0.05, -0.04, 0.03, -0.06][i]);
      });
    }));
  },
};
