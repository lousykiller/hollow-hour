// What the last party left on the ballroom floor: a clock chalked for the dancers, paper streamers dragged from the cake to the band, chairs that went over when the light came down, and one shoe.
import { TAU, clamp, mix, smooth } from './grand_kit.js';
const BONE = [1.25, 1.14, 0.9], RED = [0.62, 0.05, 0.055], GILT = [1.0, 0.78, 0.44], PLUSH = [0.42, 0.04, 0.06];
/** Smooth line through points [[x, z], ...]: at(0..1). */
const line = pts => t => { const n = pts.length - 1, f = clamp(t) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, q = j => pts[clamp(j, 0, n)]; return [0, 1].map(c => { const [a, b, d, e] = [q(i - 1)[c], q(i)[c], q(i + 1)[c], q(i + 2)[c]]; return b + 0.5 * k * (d - a + k * (2 * a - 5 * b + 4 * d - e + k * (3 * (b - d) + e - a))); }); };
/** Crepe paper lying where it was dragged: flat, then on edge, then a loop nobody trod on. */
function streamer(B, at, len, w, color, ph) {
  const n = Math.round(len * 5); B.surf('velvet', (u, v) => {
    const [x0, z0] = at(u - 0.004), [x1, z1] = at(u + 0.004), l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l, nz = (x1 - x0) / l, s = u * len, side = 0.16 * Math.sin(s * 1.25 + ph) + 0.05 * Math.sin(s * 3.1 + ph * 2), tw = Math.max(0, Math.sin(s * 0.9 + ph * 1.7)) ** 2, a = tw * 2.4 * Math.sin(s * 2.3 + ph), [x, z] = at(u), h = (v - 0.5) * w;
    return [x + nx * (side + h * Math.cos(a)), 0.018 + Math.abs(h * Math.sin(a)) + h * Math.sin(a) + 0.13 * tw * Math.abs(Math.sin(s * 1.7 + ph)), z + nz * (side + h * Math.cos(a))];
  }, n, 1, { color: p => { const k = 0.85 + 0.3 * Math.sin(p[0] * 5 + p[2] * 7); return color.map(c => c * k); } });
}
/** A gilt chair that gives in the middle: the back in one piece, thin legs, plush seat. Its own floor is y 0, its front is -Z. */
function chair(B, P) {
  const c = GILT; B.pillow('velvet', 0, 0.47, 0, 0.46, 0.11, 0.44, { e: 0.4, nu: 10, nv: 4, color: PLUSH }); B.bevel('lacquer', -0.23, 0.38, -0.22, 0.23, 0.43, 0.22, 0.012, { color: c });
  for (const s of [-1, 1]) { B.tube('lacquer', [[s * 0.2, 0.4, -0.19, 0.03], [s * 0.21, 0.2, -0.21, 0.018], [s * 0.24, 0, -0.24, 0.014]], 5, { color: c }); B.tube('lacquer', [[s * 0.23, 0, 0.27, 0.014], [s * 0.19, 0.4, 0.2, 0.028], [s * 0.21, 0.75, 0.22, 0.026], [s * 0.15, 1.02, 0.27, 0.022], [0, 1.12, 0.28, 0.03]], 5, { color: c }); }
  B.pillow('velvet', 0, 0.8, 0.235, 0.29, 0.34, 0.05, { e: 0.8, nu: 10, nv: 5, color: PLUSH }); for (const y of [0.6, 1.0]) B.tube('lacquer', [[-0.17, y, 0.225, 0.016], [0.17, y, 0.225, 0.016]], 4, { color: c });
}

export default {
  /** Chalked on the boards the afternoon before, as they did for a grand ball: a clock to waltz round, twelve at the far end from the door. The feet wore half of it away, and then it was seven past three. */
  ba_chalk(P) {
    const { B } = P, R = 3.6, wedge = P.paint('g_chalk', 160, 112, (g, W, H) => { // one hour of the ring: outside edge at the top
      const C = a => `rgba(233,226,206,${a})`; g.clearRect(-3, -3, W + 6, H + 6); g.lineCap = 'round'; for (const [y, w, a] of [[9, 11, 1], [22, 4, 0.95], [84, 4, 0.95], [98, 8, 1]]) { g.strokeStyle = C(a); g.lineWidth = w; g.beginPath(); g.moveTo(-3, y); g.lineTo(W + 3, y); g.stroke(); }
      g.fillStyle = C(1); g.save(); for (const x of [0, W]) { g.beginPath(); g.moveTo(x, 34); g.lineTo(x + 8, 53); g.lineTo(x, 72); g.lineTo(x - 8, 53); g.fill(); } g.restore();
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc((i + 0.5) * W / 4, 98, 1, 0, 7); g.fill(); } g.globalCompositeOperation = 'destination-out'; let q = 11; const Q = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(0,0,0,${0.2 + 0.4 * Q()})`; g.beginPath(); g.ellipse(Q() * W, Q() * H, 1 + Q() * 5, 0.6 + Q() * 1.6, 0.5, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; });
    // rubbed out where they danced hardest, never on the hours by the door
    const worn = p => { const a = Math.atan2(p[0], p[2]), k = 1.05 - 0.4 * Math.max(0, Math.sin(a * 2.5 + 0.8)) * Math.max(0, Math.sin(p[0] * 1.3 + p[2] * 2.1 + 2)); return [2.1 * k, 2.1 * k, 2.05 * k]; };
    for (let i = 0; i < 12; i++) B.surf('decal', (u, v) => { const a = (i - u + 0.5) / 12 * TAU, r = mix(0.66, 1, v) * R; return [Math.sin(a) * r, 0.006, Math.cos(a) * r]; }, 4, 2, { color: worn, uv: (u, v) => [mix(wedge[2], wedge[0], u), mix(wedge[1], wedge[3], v)] });
    // the hours, broad enough to read from the door, tops outward
    const chalk = p => { const k = 0.8 + 0.25 * Math.sin(p[2] * 13 + p[0] * 19); return [1.75 * k, 1.75 * k, 1.68 * k]; }, bar = (x0, x1, w) => B.surf('linen', (u, v) => [mix(x0, x1, v) + (u - 0.5) * w, 0.0075, -R * mix(0.735, 0.885, v)], 1, 2, { color: chalk });
    ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => B.at({ ry: -30 * i }, () => { const wide = c => c === 'I' ? 0.15 : 0.34; let x = -[...n].reduce((q, c) => q + wide(c), 0) / 2; for (const c of n) { const m = x + wide(c) / 2; if (c === 'I') bar(m, m, 0.085); else if (c === 'V') { bar(m, m - 0.12, 0.085); bar(m, m + 0.12, 0.05); } else { bar(m + 0.11, m - 0.11, 0.085); bar(m - 0.11, m + 0.11, 0.05); } x += wide(c); } }));
    // hands, chalked solid: the short one a little past three, the long one on seven minutes. Twelve lies toward -Z
    const hand = (deg, L, w) => B.at({ ry: -deg, y: 0.007 }, () => { const o = [[0, 0.45, 0.35], [0.18, 0.4, 0.5], [0.45, 0.75, 1], [0.62, 0.35, 0.5], [0.72, 1.3, 1.5], [1, 0, 0]]; for (let i = 0; i < o.length - 1; i++) { const [t0, a0] = o[i], [t1, a1] = o[i + 1]; B.surf('linen', (u, v) => [(u - 0.5) * w * mix(a0, a1, v), 0, -L * mix(t0, t1, v)], 1, 1, { color: p => { const k = 0.7 + 0.35 * Math.sin(p[2] * 11 + p[0] * 23); return [1.9 * k, 1.9 * k, 1.8 * k]; } }); } });
    hand(93.5, 1.7, 0.46); hand(42, 2.35, 0.32); B.surf('linen', (u, v) => { const a = -u * TAU; return [Math.sin(a) * 0.24 * v, 0.009, Math.cos(a) * 0.24 * v]; }, 14, 1, { color: [1.8, 1.8, 1.7] });
  },
  /** Two paper streamers. Follow them: from the cake nobody cut, round the thing that fell, to a band that is still set up to play. */
  ba_trail(P) {
    const { B } = P, m = B.m; B.m = null; const a = line([[24.0, -1.5], [22.7, -2.3], [21.2, -3.4], [20.3, -5.2], [20.9, -7.2], [20.6, -9.4], [20.4, -11.6], [21.3, -13.5], [23.2, -14.6], [25.6, -14.9]]), b = line([[24.7, -1.6], [23.4, -3.1], [21.6, -4.2], [20.7, -6.0], [20.1, -8.2], [20.9, -10.6], [20.7, -12.9], [22.4, -14.3], [24.2, -15.6], [25.6, -15.9]]);
    streamer(B, a, 18, 0.13, BONE, 0.4); streamer(B, b, 18, 0.11, RED, 2.6);
    for (const [x, z, y, c] of [[25.68, -14.9, 0.0, BONE], [25.68, -15.9, 0.0, RED]]) B.surf('velvet', (u, v) => [x + 0.3 * v, y + 0.02 + 0.3 * Math.sin(Math.min(1, v * 1.3) * 1.57), z + (u - 0.5) * 0.12 + 0.05 * Math.sin(v * 5)], 1, 6, { color: c }); // up over the edge of the stage
    B.m = m;
  },
  /** One dancing shoe, gold, with its strap undone. She did not come back for it. */
  ba_shoe(P) {
    const { B } = P, c = [1.5, 1.05, 0.42]; B.at({ s: 1.5 }, () => {
      B.pillow('lacquer', 0, 0.034, -0.085, 0.1, 0.066, 0.15, { e: 0.85, nu: 12, nv: 7, color: c, f: p => [p[0] * (1 - 0.35 * clamp((-0.09 - p[2]) / 0.07)), p[1], p[2]] }); B.pillow('soot', 0, 0.052, -0.026, 0.07, 0.03, 0.05, { e: 0.9, nu: 8, nv: 4, color: [0.1, 0.04, 0.03] }); // toe, and the dark where a foot goes in
      for (const k of [1, -1]) B.surf('lacquer', (u, v) => { const t = v, z = mix(-0.06, 0.105, t); return [k * (u - 0.5) * mix(0.088, 0.066, t), 0.014 + 0.074 * smooth(t) + (k < 0 ? -0.008 : 0.004) + 0.02 * Math.abs(2 * u - 1) ** 3, z]; }, 4, 7, { color: k > 0 ? [0.7, 0.3, 0.24] : c });
      for (const k of [1, -1]) B.surf('lacquer', (u, v) => { const a = k * (u - 0.5) * 3.9, e = 1 - 0.5 * Math.abs(2 * u - 1) ** 2; return [Math.sin(a) * 0.036, 0.082 - 0.02 * Math.abs(2 * u - 1) + v * 0.07 * e, 0.078 + Math.cos(a) * 0.034]; }, 10, 2, { color: k > 0 ? c : [0.7, 0.3, 0.24] }); B.tube('lacquer', [[0, 0, 0.098, 0.013], [0, 0.045, 0.094, 0.013], [0, 0.085, 0.09, 0.03]], 7, { color: c });
      B.tube('leather', [[-0.04, 0.1, 0.07, 0.006], [-0.075, 0.13, 0.05, 0.006], [-0.12, 0.09, 0.02, 0.006], [-0.15, 0.02, 0.0, 0.006]], 4, { color: c }); B.pillow('glowA', -0.15, 0.022, 0.0, 0.03, 0.012, 0.022, { e: 0.6, nu: 7, nv: 4, color: [0.5, 0.42, 0.24] }); B.pillow('velvet', 0, 0.072, -0.08, 0.05, 0.03, 0.036, { e: 0.9, nu: 8, nv: 5, color: RED });
    });
  },
  /** A gilt chair gone over: o.how 'side' | 'back' | 'face'. */
  toppledchair(P) { const { B } = P, how = P.o.how || 'side'; B.at(how === 'side' ? { x: -0.5, y: 0.25, rz: -88, ry: 0 } : how === 'back' ? { y: 0.27, z: -0.45, rx: 97 } : { y: 0.24, z: 0.45, rx: -84 }, () => chair(B, P)); },
};
export { chair };
