// The heart of the house: the first clock he built, open to the bones, floor to ceiling. It still goes. Its shaft drives the wheels on the far wall, and a wheel over the workbench dances whatever hangs from it.
// And the family he keeps making, because the real ones will not come down.
import { cog, circle, wob } from './works_kit.js';
const TAU = Math.PI * 2, IRON = [0.42, 0.38, 0.38], BRASS = [0.6, 0.46, 0.28], GOLD = [1.0, 0.72, 0.36], STEEL = [0.6, 0.6, 0.66], TIM = [0.52, 0.36, 0.27], RAW = [1.5, 1.15, 0.8], BONE = [1.55, 1.34, 1.08], INK = [0.05, 0.04, 0.05];
const mul = (c, k) => c.map(v => v * k), T = 4.3; // seconds for the great pendulum to go over and back

/** A pointed wheel, like a saw: what the pallets catch on. */
function escape(b, R, n, z) {
  const out = []; for (let i = 0; i < n; i++) for (const [k, r] of [[0, R * 0.8], [0.62, R], [0.7, R * 0.99], [0.8, R * 0.8]]) { const a = (i + k) / n * TAU; out.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const holes = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU; return [[a + 0.35, 0.24], [a + 0.14, 0.64], [a + 0.6, 0.68], [a + TAU / 5 - 0.14, 0.64]].map(([q, r]) => [Math.cos(q) * r * R, Math.sin(q) * r * R]); });
  b.cut('brass', out, z - 0.03, z + 0.03, { holes, color: GOLD }); b.cut('iron', circle(R * 0.13, 6), z - 0.07, z + 0.07, { color: STEEL });
}
/** The bob: the moon, asleep. */
function bob(b, y, r) {
  b.pillow('brass', 0, y, 0, r * 2, r * 2, 0.2, { e: 1, nu: 24, nv: 12, color: p => mul(GOLD, 0.62 + 0.5 * Math.max(0, (p[1] - y) / r + 0.35)) });
  b.tube('brass', circle(r * 1.03, 25, 0, y).concat([[r * 1.03, y]]).map(([x, q]) => [x, q, 0, 0.022]), 5, { color: BRASS });
  const F = (x, q) => -0.1 * Math.sqrt(Math.max(0, 1 - (x * x + q * q) / (r * r))) - 0.004, ln = (pts, w) => b.tube('soot', pts.map(([x, q]) => [x * r, y + q * r, F(x * r, q * r), w]), 4, { color: INK });
  for (const s of [-1, 1]) { ln([[-0.62, 0.16], [-0.5, 0.05], [-0.36, 0.02], [-0.22, 0.06], [-0.14, 0.16]].map(([x, q]) => [s * x, q]), 0.012); for (const [x, q] of [[-0.56, 0.08], [-0.42, 0.01], [-0.28, 0.02]]) ln([[s * x, q], [s * (x * 1.12), q - 0.13]], 0.007); ln([[s * 0.66, 0.42], [s * 0.4, 0.5], [s * 0.18, 0.44]], 0.01); }
  b.pillow('brass', 0, y - 0.03 * r, -0.105, r * 0.2, r * 0.46, 0.07, { e: 1, nu: 8, nv: 6, color: GOLD }); ln([[-0.24, -0.46], [-0.1, -0.53], [0.08, -0.53], [0.2, -0.48], [0.26, -0.42]], 0.012);
}

let dot = [0, 0]; // one white pixel of the paint sheet, for thread
/** What every puppet hangs from: two crossed sticks, and threads to wherever they are tied. */
function control(b, y, ties, o = {}) {
  b.at({ y, ry: o.turn || 0, rz: o.tilt || 0 }, () => { b.bevel('oak', -0.24, -0.015, -0.025, 0.24, 0.015, 0.025, 0.006, { color: TIM }); b.bevel('oak', -0.025, 0.012, -0.17, 0.025, 0.04, 0.17, 0.006, { color: TIM }); });
  b.tube('iron', [[0, y + 0.03, 0, 0.008], [0, 0, 0, 0.008]], 3, { color: IRON });
  for (const [x, z, X, Y, Z] of ties) b.tube('decal', [[x, y, z, 0.006], [X, Y, Z, 0.006]], 3, { uv: () => dot, color: [0.62, 0.58, 0.5] }); // decal: the pen leaves threads alone
}
const limb = (b, mat, c, pts, joint = 0) => { b.tube(mat, pts, 6, { color: c }); if (joint) pts.slice(1, -1).forEach(p => b.pillow('wood', p[0], p[1], p[2], joint, joint, joint, { e: 1, nu: 7, nv: 5, color: RAW })); };
const hand = (b, x, y, z, s, c, mat = 'wood') => { b.pillow(mat, x, y, z, 0.06 * s, 0.09 * s, 0.04 * s, { e: 0.8, nu: 6, nv: 4, color: c }); for (const k of [-1, 0, 1]) b.tube(mat, [[x + k * 0.02 * s, y - 0.03 * s, z, 0.011 * s], [x + k * 0.03 * s, y - 0.1 * s, z - 0.012 * s, 0.008 * s]], 4, { color: c }); };
const eye = (b, x, y, z, r, o = {}) => { b.pillow('porcelain', x, y, z, r * 2, r * 2, r, { e: 1, nu: 8, nv: 5, color: [1.3, 1.25, 1.1] }); if (!o.blank) b.pillow('soot', x + (o.dx || 0), y + (o.dy || 0), z - r * 0.42, r * 0.8, r * 0.8, r * 0.4, { e: 1, nu: 6, nv: 4, color: [0.02, 0.02, 0.02] }); };

const WHO = {
  /** Himself: high hat, big moustache, one brass hand finished and the other only wire. He has not got round to the legs. */
  papa(b, y) {
    const H = y + 1.02, coat = [0.09, 0.1, 0.17];
    b.pillow('wood', 0, H, 0, 0.27, 0.33, 0.27, { e: 0.9, nu: 12, nv: 8, color: BONE }); b.pillow('wood', 0, H - 0.02, -0.16, 0.06, 0.11, 0.1, { e: 1, nu: 7, nv: 5, color: [0.95, 0.6, 0.45] }); for (const s of [-1, 1]) { eye(b, s * 0.065, H + 0.05, -0.115, 0.034, { dy: -0.012 }); b.tube('soot', [[0, H - 0.075, -0.15, 0.022], [s * 0.08, H - 0.085, -0.15, 0.024], [s * 0.16, H - 0.05, -0.11, 0.012], [s * 0.19, H + 0.01, -0.09, 0.004]], 5, { color: [0.16, 0.12, 0.1] }); b.tube('soot', [[s * 0.03, H + 0.1, -0.13, 0.008], [s * 0.11, H + 0.125, -0.1, 0.01]], 4, { color: [0.16, 0.12, 0.1] }); }
    b.at({ x: 0.015, y: H + 0.13, rz: -5 }, () => { b.lathe('velvet', 0, 0, 0, [[0, 0], [0.24, 0], [0.24, 0.02], [0.145, 0.025], [0.13, 0.17], [0.155, 0.3], [0, 0.31]], 12, { color: [0.09, 0.08, 0.1] }); b.lathe('velvet', 0, 0.03, 0, [[0.149, 0], [0.144, 0.05]], 12, { color: [0.45, 0.07, 0.07] }); });
    b.lathe('velvet', 0, y + 0.18, 0, [[0.16, 0], [0.2, 0.1], [0.16, 0.34], [0.2, 0.56], [0.07, 0.64], [0.05, 0.7]], 10, { color: p => mul(coat, 0.7 + 0.5 * (p[1] - y)) }); b.cut('linen', [[-0.05, y + 0.42], [0.05, y + 0.42], [0.075, y + 0.76], [-0.075, y + 0.76]], -0.205, -0.19, { color: [1.0, 0.95, 0.85] }); for (let i = 0; i < 3; i++) b.pillow('brass', 0, y + 0.47 + i * 0.09, -0.21, 0.03, 0.03, 0.02, { e: 1, nu: 6, nv: 4, color: GOLD });
    limb(b, 'velvet', coat, [[-0.19, y + 0.72, 0, 0.06], [-0.34, y + 0.5, -0.03, 0.05], [-0.38, y + 0.74, -0.16, 0.05]]); hand(b, -0.38, y + 0.84, -0.17, -1.35, GOLD, 'brass'); limb(b, 'iron', STEEL, [[0.19, y + 0.72, 0, 0.014], [0.36, y + 0.48, 0, 0.012], [0.42, y + 0.2, -0.06, 0.012]], 0.05); for (const k of [-1, 0, 1]) b.tube('iron', [[0.42, y + 0.2, -0.06, 0.007], [0.42 + k * 0.03, y + 0.08, -0.08, 0.005]], 3, { color: STEEL });
    for (const s of [-1, 1]) { b.tube('iron', [[s * 0.07, y + 0.2, 0, 0.012], [s * 0.08, y + 0.02 - 0.04 * s, 0, 0.012]], 4, { color: STEEL }); b.pillow('wood', s * 0.08, y + 0.0 - 0.04 * s, 0, 0.06, 0.06, 0.06, { e: 1, nu: 6, nv: 4, color: RAW }); }
    return [[-0.22, 0, -0.38, y + 0.9, -0.17], [0.22, 0, 0.42, y + 0.22, -0.06], [0, -0.15, 0, H + 0.44, 0], [0, 0.15, 0, H + 0.44, 0.02]];
  },
  /** Her, in the red gown, and the only face he could finish is the one with nothing on it. */
  mama(b, y) {
    const H = y + 1.06, red = [0.62, 0.05, 0.06], hair = [0.05, 0.035, 0.04];
    b.lathe('wood', 0, H - 0.2, 0, [[0.035, 0], [0.032, 0.1]], 7, { color: BONE }); b.pillow('wood', 0, H, 0, 0.21, 0.29, 0.21, { e: 0.95, nu: 12, nv: 8, color: [1.7, 1.55, 1.35] }); // smooth as an egg
    b.pillow('velvet', 0, H + 0.05, 0.045, 0.28, 0.3, 0.24, { e: 0.9, nu: 10, nv: 6, color: hair }); for (const s of [-1, 1]) b.tube('velvet', [[s * 0.1, H + 0.08, 0.0, 0.05], [s * 0.15, H - 0.15, 0.01, 0.05], [s * 0.12, H - 0.42, 0.0, 0.045], [s * 0.17, H - 0.66, -0.02, 0.012]], 6, { color: hair });
    b.surf('velvet', (u, v) => { const a = u * TAU, f = [0.055, 0.13, 0.1, 0.085, 0.17, 0.27, 0.36], q = v * (f.length - 1), i = Math.min(f.length - 2, Math.floor(q)), r = f[i] + (f[i + 1] - f[i]) * (q - i), w = 1 + (v > 0.5 ? 0.16 * (v - 0.5) * Math.sin(a * 7) : 0); return [Math.sin(a) * r * w, H - 0.19 - v * (v > 0.95 ? 0.9 + 0.05 * Math.sin(a * 5) : 0.9), Math.cos(a) * r * w * 0.85]; }, 21, 9, { color: p => mul(red, 0.55 + 0.6 * (p[1] - y)) });
    limb(b, 'velvet', red, [[-0.12, H - 0.25, 0, 0.045], [-0.3, H - 0.42, -0.04, 0.05], [-0.42, H - 0.24, -0.12, 0.09]]); limb(b, 'velvet', red, [[0.12, H - 0.25, 0, 0.045], [0.24, H - 0.48, -0.04, 0.05], [0.26, H - 0.68, -0.1, 0.09]]); hand(b, -0.45, H - 0.17, -0.14, -1, BONE); hand(b, 0.26, H - 0.75, -0.11, 1, BONE);
    b.tube('linen', [[0.36, y + 0.28, -0.06, 0.006], [0.4, y + 0.12, -0.12, 0.006], [0.36, y - 0.05, -0.12, 0.004]], 3, { color: [1.4, 0.2, 0.2] }); // the needle is still in the hem
    return [[-0.22, 0, -0.45, H - 0.12, -0.14], [0.22, 0, 0.26, H - 0.68, -0.1], [0, -0.15, 0, H + 0.19, 0], [0, 0.15, 0, H - 0.2, 0.12]];
  },
  /** Pip. A yellow dress, two red plaits, a grin he has drawn on five times. The eyes are not in yet. */
  pip(b, y) {
    const H = y + 0.74, dress = [1.05, 0.66, 0.12], hair = [0.75, 0.24, 0.08];
    b.pillow('wood', 0, H, 0, 0.32, 0.31, 0.29, { e: 0.95, nu: 12, nv: 8, color: BONE }); b.pillow('velvet', 0, H + 0.06, 0.03, 0.36, 0.28, 0.3, { e: 0.9, nu: 10, nv: 6, color: hair });
    for (const s of [-1, 1]) { b.tube('velvet', [[s * 0.15, H, 0, 0.04], [s * 0.25, H - 0.02, -0.01, 0.045], [s * 0.3, H - 0.12, -0.02, 0.035], [s * 0.34, H - 0.2, -0.02, 0.012]], 6, { color: hair }); b.pillow('soot', s * 0.065, H + 0.005, -0.135, 0.07, 0.075, 0.03, { e: 1, nu: 9, nv: 5, color: [0.015, 0.012, 0.015] }); b.pillow('lacquer', s * 0.1, H - 0.07, -0.125, 0.05, 0.04, 0.02, { e: 1, nu: 6, nv: 4, color: [0.9, 0.3, 0.25] }); }
    b.tube('soot', [[-0.07, H - 0.07, -0.135, 0.006], [-0.03, H - 0.105, -0.135, 0.007], [0.03, H - 0.105, -0.135, 0.007], [0.08, H - 0.06, -0.13, 0.006]], 4, { color: [0.35, 0.05, 0.04] });
    b.surf('linen', (u, v) => { const a = u * TAU, r = 0.07 + 0.19 * v ** 0.8, w = 1 + 0.1 * v * Math.sin(a * 6); return [Math.sin(a) * r * w, H - 0.14 - v * 0.38, Math.cos(a) * r * w * 0.85]; }, 18, 5, { color: p => mul(dress, 0.6 + 0.7 * (p[1] - y)) });
    limb(b, 'wood', RAW, [[-0.08, H - 0.19, 0, 0.022], [-0.22, H - 0.26, -0.03, 0.02], [-0.3, H - 0.06, -0.08, 0.02]], 0.05); limb(b, 'wood', RAW, [[0.08, H - 0.19, 0, 0.022], [0.22, H - 0.28, -0.03, 0.02], [0.27, H - 0.44, -0.08, 0.02]], 0.05); hand(b, -0.31, H + 0.0, -0.09, -0.8, RAW); hand(b, 0.275, H - 0.49, -0.09, 0.8, RAW);
    limb(b, 'wood', RAW, [[-0.07, y + 0.24, 0, 0.026], [-0.08, y + 0.12, -0.03, 0.024], [-0.07, y - 0.02, 0, 0.022]], 0.055); b.pillow('leather', -0.07, y - 0.05, -0.03, 0.08, 0.06, 0.15, { e: 0.7, nu: 8, nv: 4, color: [0.5, 0.06, 0.05] }); limb(b, 'wood', RAW, [[0.07, y + 0.24, 0, 0.026], [0.09, y + 0.11, -0.06, 0.02]]); // one red shoe. The other leg is not on yet
    return [[-0.22, 0, -0.31, H + 0.04, -0.09], [0.22, 0, 0.275, H - 0.44, -0.09], [-0.03, -0.15, -0.09, H + 0.19, 0], [0.03, 0.15, 0.09, H + 0.19, 0.04]];
  },
  /** Not anybody yet: four bare blanks tied up like onions, four different sizes. This year's. */
  blanks(b, y) {
    [[-0.2, 0.1, 0.92, -14], [0.14, -0.12, 1.02, 10], [0.02, 0.2, 0.86, 30], [0.26, 0.14, 0.95, -24]].forEach(([x, z, s, ry], i) => b.at({ x, y: y + (i % 3) * 0.05, z, ry, rz: wob(i, 3) * 5, s }, () => {
      b.pillow('wood', 0, 0.86, 0, 0.23, 0.27, 0.22, { e: 0.95, nu: 9, nv: 6, color: RAW }); b.pillow('wood', 0, 0.54, 0, 0.24, 0.36, 0.16, { e: 0.6, nu: 9, nv: 5, color: mul(RAW, 0.9) }); b.tube('wood', [[0, 0.7, 0, 0.03], [0, 0.76, 0, 0.03]], 5, { color: RAW });
      for (const q of [-1, 1]) { limb(b, 'wood', mul(RAW, 0.9), [[q * 0.13, 0.67, 0, 0.026], [q * 0.17, 0.45, 0, 0.022], [q * 0.15, 0.24, -0.02, 0.022]], 0.05); limb(b, 'wood', mul(RAW, 0.8), [[q * 0.07, 0.38, 0, 0.032], [q * 0.08, 0.18, 0, 0.027], [q * 0.07, -0.02, 0, 0.024]], 0.055); }
      b.lathe('leather', 0, 0.71, 0, [[0.05, 0], [0.06, 0.02], [0.05, 0.04]], 8, { color: [[0.7, 0.08, 0.06], [0.08, 0.3, 0.5], [0.95, 0.62, 0.1], [0.15, 0.42, 0.18]][i] }); // a collar each, so he can tell them apart
    }));
    return [[-0.2, 0, -0.2, y + 0.95, 0.1], [0.2, 0, 0.26, y + 1.05, 0.14], [0, -0.15, 0.14, y + 1.1, -0.12], [0, 0.15, 0.02, y + 1.05, 0.2]];
  },
};

export default {
  heartclock(P) {
    const { B, w, d } = P, X = w / 2, Z = d / 2, H = 4.6, SY = 3.98, px = 0.74, pz = 0.42;
    // the bed: three oak steps, scuffed where he kneels to wind it
    B.bevel('oak', -X, 0, -Z, X, 0.13, Z, 0.03, { color: mul(TIM, 0.8) }); B.bevel('oak', -X + 0.12, 0.13, -Z + 0.32, X - 0.12, 0.27, Z - 0.1, 0.03, { color: TIM }); B.bevel('iron', -X + 0.2, 0.27, -Z + 0.42, X - 0.2, 0.35, Z - 0.2, 0.02, { color: IRON });
    // four iron posts, leaning in to listen, and out again under the ceiling
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.tube('iron', [[sx * (px + 0.16), 0.35, sz * pz, 0.1], [sx * (px + 0.02), 0.62, sz * pz, 0.06], [sx * (px - 0.05), 2.4, sz * pz, 0.075], [sx * (px - 0.02), 3.9, sz * pz, 0.055], [sx * (px + 0.18), H - 0.08, sz * pz, 0.09]], 8, { color: p => mul(IRON, 0.75 + 0.12 * p[1]) });
    for (const sz of [-1, 1]) for (const [y, r, e] of [[0.62, 0.04, 0], [2.52, 0.045, 0.02], [4.2, 0.05, 0]]) B.tube('iron', [[-px, y, sz * pz, r], [0, y + e + (y > 4 ? 0.12 : 0.05), sz * pz, r * 1.1], [px, y, sz * pz, r]], 6, { color: IRON }); for (const sx of [-1, 1]) for (const y of [2.52, 4.2]) B.tube('iron', [[sx * px, y, -pz, 0.04], [sx * px, y, pz, 0.04]], 5, { color: IRON });
    for (const sz of [-1, 1]) B.bevel('oak', -X - 0.1, H - 0.14, sz * pz - 0.09, X + 0.1, H + 0.02, sz * pz + 0.09, 0.02, { color: mul(TIM, 0.7) }); for (const sx of [-1, 1]) B.bevel('oak', sx * 1.0 - 0.07, H - 0.24, -Z, sx * 1.0 + 0.07, H - 0.08, Z, 0.02, { color: mul(TIM, 0.7) });
    // the train. x and y of each wheel, and how fast it goes
    const wheel = (name, x, y, z, R, n, o = {}) => { B.tube('iron', [[x, y, -pz - 0.08, 0.045], [x, y, pz + 0.08, 0.045]], 6, { color: STEEL }); return P.part(name, [x, y, z], b => o.saw ? escape(b, R, n, 0) : cog(b, o.mat || 'brass', R, n, { th: 0.11, depth: 0.12, spokes: n > 30 ? 6 : 5, color: BRASS, bolt: 'iron', seg: n > 30 ? 28 : 16, ...o })); };
    const great = wheel('great', -0.12, 1.62, 0.12, 1.06, 38, { color: [1.05, 0.76, 0.38], seed: 5 }), mid = wheel('mid', 0.42, 2.98, 0.12, 0.5, 18, { mat: 'iron', color: STEEL, seed: 9 }), out = wheel('out', -0.4, 3.28, 0.26, 0.46, 17, { color: [0.85, 0.5, 0.32], seed: 14 }), saw = wheel('saw', 0.02, 3.72, -0.16, 0.44, 15, { saw: 1 });
    B.at({ x: -0.12, y: 1.62, z: 0.2, rx: 90 }, () => { B.lathe('oak', 0, 0, 0, [[0.34, 0], [0.34, 0.03], [0.26, 0.04], [0.26, 0.2], [0.34, 0.21]], 14, { color: mul(TIM, 0.9) }); });
    // its shaft goes out of the back and all the way to the far wall
    const back = P.o.reach || 5.3; B.tube('iron', [[0.8, SY, 0.0, 0.06], [0.8, SY, Z + 0.4, 0.075], [0.8, SY, Z + back, 0.055]], 7, { color: IRON }); for (const z of [Z + 0.5, Z + back * 0.55]) for (const e of [-1, 1]) B.tube('iron', [[0.8 + e * 0.32, H, z, 0.045], [0.8 + e * 0.2, SY + 0.26, z, 0.032], [0.8, SY - 0.12, z, 0.05]], 5, { color: IRON });
    const drive = P.part('drive', [0.8, SY, 0.2], b => cog(b, 'iron', 0.42, 15, { th: 0.12, depth: 0.12, spokes: 4, color: STEEL, bolt: 'iron', seg: 14, seed: 6 }));
    // the pallets, and the great slow pendulum that rocks them. Somebody has tied her yellow ribbon on it
    const pend = P.part('pend', [0, 4.28, -Z + 0.22], b => {
      b.cut('iron', [[-0.4, -0.3], [-0.34, -0.16], [-0.16, 0.02], [0, 0.08], [0.16, 0.02], [0.34, -0.16], [0.4, -0.3], [0.28, -0.22], [0.12, -0.08], [0, -0.05], [-0.12, -0.08], [-0.28, -0.22]], 0.25, 0.31, { color: STEEL, round: true });
      b.tube('iron', [[0, 0, -0.03, 0.055], [0, 0, 0.36, 0.045]], 6, { color: STEEL }); b.tube('brass', [[0, 0.05, 0, 0.022], [0, -1.6, 0, 0.026], [0, -3.0, 0, 0.022]], 6, { color: GOLD }); for (const s of [-1, 1]) b.tube('brass', [[s * 0.07, -0.5, 0, 0.012], [s * 0.07, -2.7, 0, 0.012]], 5, { color: BRASS }); for (const y of [-0.5, -1.6, -2.7]) b.bevel('brass', -0.11, y - 0.025, -0.03, 0.11, y + 0.025, 0.03, 0.008, { color: BRASS });
      bob(b, -3.12, 0.36); b.tube('iron', [[0, -3.48, 0, 0.03], [0, -3.62, 0, 0.012]], 6, { color: STEEL });
      for (const s of [-1, 1]) { b.surf('velvet', (u, v) => [s * (0.02 + u * 0.15), -1.02 + (v - 0.5) * (0.03 + 0.13 * Math.sin(u * 2.4)), -0.045 - 0.03 * Math.sin(u * 3)], 6, 2, { color: [1.3, 0.9, 0.12] }); b.surf('velvet', (u, v) => [s * (0.02 + v * 0.09) + (u - 0.5) * 0.045, -1.04 - v * 0.34, -0.045 - 0.02 * Math.sin(v * 5)], 1, 5, { color: [1.15, 0.78, 0.1] }); } b.pillow('velvet', 0, -1.02, -0.05, 0.06, 0.07, 0.05, { e: 0.8, nu: 7, nv: 4, color: [1.3, 0.9, 0.12] });
    });
    // two weights on chains, one going down as the other comes up
    const links = (b, y0, y1) => { for (let y = y0, i = 0; y < y1; y += 0.11, i++) b.at({ y, ry: i % 2 ? 90 : 0 }, () => b.cut('iron', [[-0.032, 0.02], [-0.018, 0], [0.018, 0], [0.032, 0.02], [0.032, 0.12], [0.018, 0.14], [-0.018, 0.14], [-0.032, 0.12]], -0.008, 0.008, { color: STEEL, sides: i < 26 })); };
    const wt = (name, x, R, h, c) => P.part(name, [x, 1, -Z + 0.42], b => { b.lathe('brass', 0, 0, 0, [[0, 0], [R * 0.7, 0.01], [R, 0.05], [R, h * 0.3], [R * 1.1, h * 0.32], [R * 1.1, h * 0.38], [R, h * 0.4], [R, h * 0.86], [R * 0.55, h * 0.96], [0.03, h * 1.02], [0.03, h * 1.08]], 14, { color: p => mul(c, 0.55 + 0.6 * p[1] / h) }); links(b, h * 1.04, h * 1.04 + 3.3); });
    const w1 = wt('w1', -1.0, 0.16, 0.78, [0.95, 0.66, 0.32]), w2 = wt('w2', 1.0, 0.13, 0.62, [0.62, 0.42, 0.26]);
    for (const x of [-1, 1]) B.at({ x, y: 4.22, z: -Z + 0.42, ry: 90 }, () => { B.cut('brass', circle(0.15, 12), -0.03, 0.03, { color: BRASS, round: true, holes: [circle(0.07, 8)] }); B.tube('iron', [[0, 0, -0.07, 0.02], [0, 0, 0.07, 0.02]], 5, { color: IRON }); for (const s of [-1, 1]) B.tube('iron', [[0, 0, s * 0.05, 0.018], [0, 0.3, s * 0.05, 0.018]], 4, { color: IRON }); });
    // a lamp hung inside its ribs: it lights the wheels from behind, and throws them over the room
    B.lathe('iron', 0.1, 2.2, -0.12, [[0.09, 0.24], [0.04, 0.32], [0.012, 0.36], [0.012, 0.6]], 7, { color: IRON }); B.lathe('glowA', 0.1, 2.2, -0.12, [[0, -0.02], [0.05, 0], [0.075, 0.12], [0.05, 0.24]], 8, { color: [2.0, 1.1, 0.45] }); P.halo(0.1, 2.32, -0.14, 1.9, 'base', 0.5);
    P.lamp(0.1, 2.35, -0.2, [1, 0.62, 0.3], 2.2, 5, 0); P.lamp(0.35, 1.9, -Z - 1.3, [1, 0.66, 0.36], 4.2, 5.5, 0); P.lamp(0, 3.5, -Z - 0.9, [1, 0.66, 0.36], 2.2, 4.5, 0); P.lamp(0, 2.2, Z + 0.7, [0.34, 0.48, 1], 1.6, 5, 0);
    let a = 0, v = 1; P.update(S => { v += ((S.flags.let_go || S.flags.morning ? 0 : 1) - v) * (S.snap ? 1 : Math.min(1, S.dt * 0.25)); a += S.dt * v; // let go, and it runs down
      const f = a / T, s = Math.sin(f * TAU) * (0.25 + 0.75 * v) * v; pend.rotation.z = s * 0.125; const q = f * 2 + 0.25, i = Math.floor(q), e = q - i, tick = (i + Math.min(1, e * 3.2) ** 2 * (3 - 2 * Math.min(1, e * 3.2))) / 2; // a tooth for every swing over and back, and it lands softly
      saw.rotation.z = -tick / 15 * TAU; mid.rotation.z = a * 0.09; great.rotation.z = 0.05 - a * 0.09 * 18 / 38; out.rotation.z = -a * 0.09 * 18 / 17; drive.rotation.z = a * 0.1;
      const c = Math.sin(a * 0.045); w1.position.y = 1.35 + c * 0.75; w2.position.y = 1.5 - c * 0.85; });
  },
  /** One of the family on its threads. o.who, o.y how far its feet hang below the hook. */
  marionette(P) {
    const px = P.paint('thread', 8, 8, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(-3, -3, W + 6, H + 6); }); dot = [(px[0] + px[2]) / 2, (px[1] + px[3]) / 2];
    const top = P.o.top ?? 4.2, n = P.part('m', [0, top - P.pos[1], 0], b => { const y = -P.o.drop, ties = WHO[P.o.who](b, y), c = Math.max(...ties.map(t => t[3])) + 0.34; control(b, c, ties, { turn: wob(P.o.drop * 10, 2) * 14, tilt: wob(P.o.drop * 7, 5) * 5 }); });
    if (P.o.lit) P.lamp(0, top - P.pos[1] - P.o.drop + 0.6, -1.0, [1, 0.72, 0.45], P.o.lit, 3.2, 0);
    const ph = P.o.drop * 9 + P.pos[0]; let v = 1; P.update(S => { v += ((S.flags.let_go || S.flags.morning ? 0 : 1) - v) * Math.min(1, S.dt * 0.3); const k = S.reduceFlash ? 0.5 : 1; n.position.y = top - P.pos[1] + 0.035 * v * Math.sin(S.t * 0.73 + ph) * k; n.rotation.y = 0.22 * Math.sin(S.t * 0.31 + ph) * v; n.rotation.z = 0.025 * Math.sin(S.t * 0.8 + ph * 2) * k; });
  },
  /** A dial let into the floor, wide enough for a family to stand on. The hands are in it too, at seven minutes past three. */
  floordial(P) {
    const { B } = P, R = P.w / 2, y = 0.018, M = 'porcelain', c = [0.95, 0.68, 0.3], flat = (a, b, w, k = y, col = c, mat = M) => { const [x0, z0] = a, [x1, z1] = b, l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * w / 2, nz = (x1 - x0) / l * w / 2, n = Math.max(1, Math.round(l / 0.8)); B.surf(mat, (u, v) => [x0 + (x1 - x0) * u + nx * (1 - 2 * v), k, z0 + (z1 - z0) * u + nz * (1 - 2 * v)], n, 1, { color: col }); };
    const at = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r], ring = (r0, r1, n = 60) => B.surf(M, (u, v) => { const [x, z] = at(u * TAU, r0 + (r1 - r0) * v); return [x, y, z]; }, n, 1, { color: p => mul(c, 0.75 + 0.35 * Math.sin(p[0] * 5) * Math.sin(p[2] * 4)) }); // worn bright in places
    ring(R - 0.09, R); ring(R - 0.72, R - 0.68); for (let i = 0; i < 60; i++) if (i % 5) flat(at(i / 60 * TAU, R - 0.17), at(i / 60 * TAU, R - 0.09), 0.03);
    ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { const a = i / 12 * TAU, wd = q => q === 'I' ? 0.1 : 0.24, W = [...t].reduce((s, q) => s + wd(q), 0); let s = -W / 2; for (const q of t) { const m = s + wd(q) / 2, e = wd(q) / 2 - 0.03, P2 = (k, h) => { const r = R - 0.22 - h * 0.42, [x, z] = at(a, r); return [x + Math.cos(a) * (m + k), z + Math.sin(a) * (m + k)]; }; // read from the middle of the room
      if (q === 'I') flat(P2(0, 0), P2(0, 1), 0.06); else if (q === 'V') { flat(P2(-e, 0), P2(0, 1), 0.07); flat(P2(e, 0), P2(0, 1), 0.035, y + 0.001); } else { flat(P2(-e, 0), P2(e, 1), 0.07); flat(P2(e, 0), P2(-e, 1), 0.035, y + 0.001); } s += wd(q); } });
    for (const [t, l, w] of [[(3 + 7 / 60) / 12, 1.0, 0.13], [7 / 60, 1.7, 0.08]]) { const a = t * TAU, [dx, dz] = at(a, 1), k = [0.09, 0.07, 0.05]; B.surf('soot', (u, v) => { const r = -0.3 + (l + 0.3) * u, h = w / 2 * (u < 0.7 ? 1 : u < 0.8 ? 2.1 : 0.1) * (1 - 2 * v); return [dx * r - dz * h, y + 0.002, dz * r + dx * h]; }, 10, 1, { color: k }); } B.surf(M, (u, v) => { const [x, z] = at(u * TAU, 0.14 * v + 0.0001); return [x, y + 0.004, z]; }, 18, 1, { color: c });
  },
  /** The rail they hang from, over his bench. The big wheel turns it. */
  puppetrail(P) { const { B, w } = P; B.tube('iron', [[-w / 2, 0, 0, 0.035], [w / 2, 0, 0, 0.035]], 6, { color: IRON }); for (const s of [-1, 0, 1]) { B.tube('iron', [[s * (w / 2 - 0.12), 0, 0, 0.03], [s * (w / 2 - 0.12), 4.6 - P.pos[1], 0, 0.03]], 5, { color: IRON }); B.lathe('iron', s * (w / 2 - 0.12), 4.56 - P.pos[1], 0, [[0.09, 0], [0.09, 0.04]], 8, { color: IRON }); } },
};
