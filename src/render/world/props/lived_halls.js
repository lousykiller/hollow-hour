// The two halls, lived in: Nanny's counting frame, shoes left out, and what was dropped on the way through.
import { T, TAU, ROSE, BONE, INK, MOSS, DARK, MID, DULL, BLACK, mul, arc, tag, heap, shoes, write } from './lived_kit.js';

const HAIR = [[0.3, 0.16, 0.08], [0.1, 0.07, 0.07], [0.6, 0.42, 0.2], [0.42, 0.14, 0.06]];
/** A child as Nanny sees them: a wooden bead with a face. */
const head = (b, P, i, x = 0, y = 0) => b.at({ x, y }, () => { b.pillow('lacquer', 0, 0, 0, 0.1, 0.115, 0.1, { e: 1, nu: 9, nv: 6, color: mul([0.95, 0.75, 0.55], 0.75 + 0.1 * (i % 4)) }); b.pillow('lacquer', 0, 0.03, 0.012, 0.108, 0.075, 0.1, { e: 1, nu: 8, nv: 4, color: HAIR[i % 4] }); for (const s of [-1, 1]) b.box('soot', s * 0.02 - 0.006, -0.008, -0.052, s * 0.02 + 0.006, i % 3 ? -0.004 : 0.008, -0.046, { color: [0.3, 0.2, 0.2] }); b.box('lacquer', -0.01, -0.032, -0.05, 0.01, -0.028, -0.044, { color: [0.5, 0.1, 0.1] }); });

export default {
  /** Nanny's counting frame, taller than a man. Heads slid to the left are asleep. The ones on the right are not, and there are as many of those as there are of you. */
  lv_abacus: P => {
    const { B, w, h } = P, W = w / 2, rows = 6, Y = r => 0.52 + r * 0.2, c = [0.55, 0.36, 0.28]; for (const s of [-1, 1]) { B.cut('wood', [[s * W - 0.05, 0], [s * W + 0.05, 0], [s * (W - 0.02) + 0.035, h - 0.06], [s * (W - 0.02) - 0.035, h - 0.06]], -0.03, 0.03, { color: c }); B.bevel('wood', s * W - 0.05, 0, -0.14, s * W + 0.05, 0.06, 0.14, 0.012, { color: DARK }); B.pillow('wood', s * (W - 0.02), h, 0, 0.12, 0.13, 0.12, { e: 1, nu: 8, nv: 6, color: c }); }
    B.cut('wood', [[-W, h - 0.34], [W, h - 0.34], [W, h - 0.16], [0.3, h - 0.1], [0, h - 0.03], [-0.3, h - 0.1], [-W, h - 0.16]], -0.025, 0.025, { color: c }); B.bevel('wood', -W, 0.28, -0.025, W, 0.38, 0.025, 0.01, { color: c });
    B.card('paint', P.paint('lv_count', 176, 26, (g, X, H) => { g.fillStyle = '#cdb98a'; g.fillRect(0, 0, X, H); write(g, T.count[0], 8, 18, 11, {}); write(g, T.count[1], X - 8, 18, 11, { align: 'right', color: '#7c1a18', width: 1.6 }); }), 0, h - 0.25, -0.028, 1.28, 0.17);
    for (let r = 0; r < rows; r++) { B.tube('iron', [[-W + 0.02, Y(r), 0, 0.007], [W - 0.02, Y(r), 0, 0.007]], 4, { color: [1.2, 1.2, 1.3] }); const n = 7 - (r % 3); for (let i = 0; i < n; i++) head(B, P, r * 5 + i, W - 0.12 - i * 0.106, Y(r)); } // asleep, packed tight. Front faces -Z, so her left is +X
    const awake = Array.from({ length: 5 }, (_, i) => P.part('k' + i, [-W + 0.13 + (i % 2) * 0.13, Y(1 + i), 0], b => head(b, P, i * 3 + 1))), place = (i, up) => { awake[i].position.x = up ? -W + 0.13 : W - 0.12 - (7 - ((1 + i) % 3)) * 0.106; };
    P.unseen(S => Object.keys(S.players).length + 1, n => awake.forEach((_, i) => place(i, i < n))); // one more than there are of you
    B.at({ x: 0, y: 0.38, z: -0.03 }, () => B.card('paint', tag(P, 'again', T.again, 84, 26), -0.35, -0.05, 0, 0.27, 0.083));
  },
  /** Put out to be cleaned, the way guests do. Somebody has cleaned them every night since. */
  lv_shoesout: P => {
    const { B } = P, S = [[[1.0, [0.5, 0.1, 0.08], 0.03], [0.82, [0.16, 0.12, 0.1], 0]], [[0.9, [0.62, 0.55, 0.42], 0], [1.08, [0.14, 0.18, 0.3], 0.06]], [[0.72, [0.1, 0.09, 0.1], 0]]][P.o.n], K = S.length; S.forEach(([s, c, high], i) => shoes(B, (i - (K - 1) / 2) * 0.32, 0, s * 1.05, mul(c, 1.3), i * 4 - 2, { high })); B.at({ x: 0.02, z: 0.1, y: 0.0, ry: 5 }, () => B.at({ rx: 12 }, () => B.card('paint', tag(P, 'shoes' + P.o.n, T.shoes[P.o.n], 64, 30), K > 1 ? 0 : -0.2, 0.1, 0.02, 0.15, 0.07)));
  },
  /** Cal, 2009. His hoodie, his shoes, and a phone that nobody has rung since. */
  lv_cal: P => {
    const { B } = P; heap(B, 0.06, 0.04, 0.72, 0.46, 0.17, [0.24, 0.27, 0.32], 1); B.tube('velvet', [[-0.2, 0.07, 0.06, 0.05], [-0.34, 0.035, -0.06, 0.045], [-0.3, 0.02, -0.2, 0.04]], 6, { color: [0.26, 0.29, 0.34] }); B.tube('velvet', arc(8, t => [0.12 + Math.sin(t * 5) * 0.11, 0.15, 0.08 + Math.cos(t * 5) * 0.09, 0.03]), 5, { color: [0.3, 0.33, 0.38] }); for (const s of [0, 1]) B.tube('linen', [[0.04 + s * 0.09, 0.17, 0.0, 0.005], [0.02 + s * 0.12, 0.12, -0.16, 0.005]], 3, { color: [1.3, 1.3, 1.25] });
    B.at({ x: -0.06, y: 0.135, z: -0.1, rx: -14, ry: 20 }, () => B.flatCard('paint', tag(P, 'cal', T.cal, 64, 26, { bg: '#efe6d0' }), 0, 0.012, 0, 0.14, 0.057));
    B.at({ x: 0.3, z: -0.2, ry: -32, y: 0.002 }, () => { B.bevel('lacquer', -0.028, 0, -0.05, 0.028, 0.014, 0.05, 0.004, { color: [0.45, 0.47, 0.55] }); B.box('soot', -0.02, 0.0135, -0.04, 0.02, 0.0155, 0.03, { color: [0.7, 0.7, 0.8] }); B.at({ y: 0.014, z: 0.052, rx: 62 }, () => { B.bevel('lacquer', -0.028, 0, 0, 0.028, 0.1, 0.012, 0.004, { color: [0.45, 0.47, 0.55] }); B.box('soot', -0.021, 0.02, -0.002, 0.021, 0.085, 0.001, { color: [0.35, 0.4, 0.5] }); }); });
    B.tube('linen', arc(9, t => [0.12 + 0.3 * t, 0.006, -0.3 + 0.05 * Math.sin(t * 12), 0.003]), 3, { color: [1.4, 1.4, 1.35] });
  },
  /** Her embroidery, put down for one minute. */
  lv_sampler: P => {
    const { B } = P, r = P.paint('lv_hoop', 112, 112, (g, W) => { g.fillStyle = '#d9cfb8'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 1, 0, 7); g.fill(); T.sampler.forEach((l, i) => write(g, l, W / 2, 36 + i * 22, 13, { align: 'center', color: '#7c1a18', width: 2, wobble: 0.2 })); g.strokeStyle = '#7c1a18'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(78, 82); g.quadraticCurveTo(92, 92, 84, 104); g.stroke(); for (const x of [38, 74]) { g.fillStyle = '#24304a'; g.beginPath(); g.ellipse(x, 98, 7, 3.6, 0, 0, 7); g.fill(); } });
    B.at({ rx: -6, y: 0.03 }, () => { B.flatCard('paint', r, 0, 0.008, 0, 0.25, 0.25); B.tube('wood', arc(18, t => [Math.sin(t * TAU) * 0.125, 0.005, Math.cos(t * TAU) * 0.125, 0.009]), 5, { color: [1.2, 0.9, 0.6] }); }); B.tube('velvet', arc(6, t => [0.07 + 0.13 * t, 0.03 - 0.02 * t, -0.08 + 0.1 * Math.sin(t * 6), 0.0022]), 3, { color: ROSE }); B.tube('iron', [[0.2, 0.012, -0.1, 0.002], [0.22, 0.05, -0.12, 0.003]], 3, { color: [2, 2, 2] });
  },
  /** Nightgowns, folded by somebody very careful, for more children than were ever in the house. */
  lv_nighties: P => {
    const { B } = P; B.surf('wicker', (u, v) => { const a = u * TAU, r = 0.86 + 0.14 * v; return [Math.sin(a) * 0.29 * r, 0.34 * v, Math.cos(a) * 0.21 * r]; }, 16, 4, { color: [0.8, 0.58, 0.38] }); B.tube('wicker', arc(16, t => [Math.sin(t * TAU) * 0.295, 0.34, Math.cos(t * TAU) * 0.215, 0.02]), 5, { color: [0.9, 0.66, 0.44] });
    for (let i = 0; i < 6; i++) B.at({ x: P.rnd(-0.015, 0.015), y: 0.31 + i * 0.038, ry: P.rnd(-5, 5) }, () => { B.pillow('linen', 0, 0, 0, 0.44, 0.045, 0.3, { e: 0.35, nu: 12, nv: 4, color: mul([1.05, 1.0, 0.9], 0.8 + 0.08 * (i % 3)) }); }); B.at({ y: 0.53, x: 0, z: -0.02, ry: 3 }, () => B.flatCard('paint', tag(P, 'spare', T.spare, 72, 30), 0, 0.012, 0, 0.16, 0.066)); B.tube('linen', [[0.24, 0.4, -0.1, 0.03], [0.31, 0.28, -0.14, 0.028], [0.3, 0.1, -0.16, 0.03]], 5, { color: [0.95, 0.9, 0.8] }); // a sleeve is trying to leave
  },
  /** Trunks from the last tour, still roped, all addressed to the same city. */
  lv_tourtrunks: P => {
    const { B, w } = P; let y = 0; [[w, 0.55, 0.58, DARK, -2], [w * 0.82, 0.42, 0.5, [0.32, 0.2, 0.22], 5], [w * 0.55, 0.3, 0.36, [0.5, 0.36, 0.2], -11]].forEach(([W, h, d, c, r], i) => { B.at({ y, ry: r }, () => { B.bevel('leather', -W / 2, 0, -d / 2, W / 2, h, d / 2, 0.02, { color: c }); for (const k of [-0.32, 0.32]) B.bevel('wood', k * W - 0.025, -0.002, -d / 2 - 0.012, k * W + 0.025, h + 0.012, d / 2, 0.005, { color: MID }); B.box('soot', -W / 2 - 0.002, h * 0.68, -d / 2 - 0.003, W / 2 + 0.002, h * 0.7, -d / 2 + 0.002, { color: [0.4, 0.3, 0.3] }); B.bevel('brass', -0.04, h * 0.58, -d / 2 - 0.016, 0.04, h * 0.76, -d / 2, 0.004, { color: DULL }); for (const s of [-1, 1]) for (const q of [0.01, h - 0.05]) B.pillow('brass', s * (W / 2 - 0.02), q + 0.02, -d / 2 + 0.01, 0.06, 0.06, 0.05, { e: 0.8, nu: 6, nv: 4, color: DULL });
        T.labels.slice(i * 2, i * 2 + 2).forEach((t, k) => B.at({ x: (k ? 1 : -1) * W * 0.17, y: h * (0.36 + 0.1 * k), z: -d / 2 - 0.004, rz: k ? 9 : -7 }, () => B.card('paint', tag(P, 'trunk' + i + k, t, 72, 40, { bg: ['#b98a4a', '#8fa3a0', '#c9b489'][(i + k) % 3] }), 0, 0, 0, W * 0.24, W * 0.13))); }); y += h + 0.012; });
  },
};
