// Odette's Room, lived in: the harp nobody may play, a front row for one small guest, and the scarf.
import { T, TAU, ROSE, BONE, INK, MOSS, DARK, MID, DULL, BLACK, mul, arc, grime, tag, trail, scarf, fringe, heap, coat, small, TOYS, crooked, write } from './lived_kit.js';

const LINE = { // the scarf starts out in the hall, where it is oldest, comes in under the door and ends at her needles
  hall: trail([[-0.75, 6.35], [-0.2, 5.3], [-0.75, 4.0], [-0.55, 2.4], [0.2, 1.2], [1.0, 0.2], [1.9, 0.0]]),
  room: trail([[-5.88, 0.0], [-4.9, 0.1], [-4.0, -1.2], [-3.5, -3.1], [-2.0, -4.0], [-0.5, -3.4], [0.1, -2.0], [-0.4, -0.4], [-2.0, 0.6], [-3.7, 1.1], [-4.3, 2.4], [-4.0, 3.9], [-2.6, 4.3], [-1.2, 3.7], [-0.1, 4.2], [0.95, 3.05]]),
};
/** One of her costumes on a hanger, long, with a paper tag. */
function gown(P, B, c, trim, L, i) {
  B.tube('wood', [[-0.2, -0.05, 0, 0.012], [0, 0.0, 0, 0.012], [0.2, -0.05, 0, 0.012]], 5, { color: MID }); B.tube('iron', [[0, 0, 0, 0.005], [0, 0.07, 0, 0.005], [0.02, 0.09, 0, 0.004]], 4);
  B.surf('velvet', (u, v) => { const a = u * TAU, t = 1 - v, r = t < 0.12 ? 0.07 + t * 0.9 : t < 0.38 ? 0.178 - (t - 0.12) * 0.3 : 0.1 + (t - 0.38) * 0.3 + 0.12 * Math.max(0, t - 0.45), f = 1 + 0.2 * t * Math.sin(a * 8 + i * 2); return [Math.sin(a) * r * f, -0.04 - t * L, Math.cos(a) * r * 0.7 * f]; }, 20, 8, { color: p => mul(c, 0.5 + 0.6 * (1 + p[1] / L)) });
  for (const s of [-1, 1]) B.tube('velvet', [[s * 0.15, -0.1, 0, 0.045], [s * 0.21, -0.35, -0.02, 0.04], [s * 0.19, -0.62, -0.03, 0.055]], 6, { color: mul(c, 0.8) });
  B.tube('velvet', arc(8, t => [Math.sin((t - 0.5) * 3) * 0.12, -0.12 - 0.07 * Math.cos((t - 0.5) * 3), -0.09, 0.016]), 5, { color: trim });
  B.at({ x: 0.17, y: -0.46, z: -0.1, rz: -8, ry: 12 }, () => B.card('paint', tag(P, 'role' + i, T.roles[i], 72, 34), 0, 0, 0, 0.17, 0.08));
}

export default {
  /** The big shape in the middle of the room. Black, taller than its player, and every string has been cut but one. */
  lv_harp: P => {
    const K = 1.24, { B } = P; B.at({ s: K }, () => { let one; const c = [0.16, 0.13, 0.17], neck = t => { const x = 0.42 - 0.84 * t; return [x, 1.36 + 0.44 * t ** 2.2 - 0.16 * Math.sin(t * Math.PI), 0]; }, box = t => [-0.3 + 0.68 * t, 0.2 + 1.18 * t, 0];
    B.cut('lacquer', [[-0.52, 0], [0.12, 0], [0.16, 0.06], [0.02, 0.14], [-0.1, 0.22], [-0.46, 0.22], [-0.54, 0.1]], -0.17, 0.17, { color: c }); for (const [x, z] of [[-0.45, -0.17], [-0.45, 0.17], [0.05, -0.17], [0.05, 0.17]]) B.pillow('brass', x, 0.03, z, 0.1, 0.07, 0.1, { e: 0.9, nu: 7, nv: 4, color: DULL });
    B.surf('lacquer', (u, v) => { const [x, y] = box(v), a = u * TAU, r = 0.17 - 0.085 * v; return [x + Math.cos(a) * r * 0.75, y - Math.cos(a) * r * 0.45, Math.sin(a) * r]; }, 12, 5, { color: c }); // sound box
    B.tube('lacquer', arc(8, t => [-0.42 + 0.02 * Math.sin(t * 5), 0.2 + 1.5 * t, 0, 0.036 + 0.018 * Math.cos(t * 22)]), 9, { color: c }); B.lathe('brass', -0.42, 1.66, 0, [[0.04, 0], [0.085, 0.05], [0.06, 0.09], [0.1, 0.15], [0, 0.2]], 10, { color: DULL }); // column and crown
    B.tube('lacquer', arc(12, t => [...neck(t), 0.05 - 0.012 * Math.sin(t * Math.PI)]), 8, { color: c }); B.at({ x: 0.45, y: 1.38 }, () => { B.pillow('lacquer', 0, 0, 0, 0.16, 0.2, 0.17, { e: 0.9, nu: 10, nv: 6, color: c }); });
    for (let i = 0; i < 24; i++) { const t = (i + 1) / 26, [x, y] = neck(1 - t), k = Math.min(1, Math.max(0, (x + 0.3) / 0.68)), yb = 0.32 + 1.12 * k, whole = i === 9, pale = whole ? [1.9, 1.75, 1.4] : i % 7 === 0 ? [0.8, 0.2, 0.16] : [1.0, 0.92, 0.76]; B.lathe('brass', x, y - 0.03, -0.045, [[0.008, 0], [0.008, 0.02], [0, 0.022]], 4, { color: DULL });
      if (whole) { one = [x, y, yb, pale]; continue; }
      const L = P.rnd(0.12, 0.5) * (y - yb), r = P.rnd(0.015, 0.045), ph = P.rnd(0, 6); B.tube('linen', arc(7, q => [x + r * q * Math.sin(ph + q * 7), y - 0.04 - L * q + (q > 0.7 ? (q - 0.7) * 0.18 : 0), -0.02 + r * q * Math.cos(ph + q * 7), 0.0024]), 3, { color: pale }); if (i % 2) B.tube('linen', arc(4, q => [x + r * 1.4 * q * Math.cos(ph + q * 5), yb + 0.13 * q - 0.05 * q * q, 0.015 + r * q, 0.0024]), 3, { color: pale }); }
    heap(B, 0.38, 0.3, 0.9, 0.6, 0.17, [0.75, 0.72, 0.72], 2); // the dust sheet, pulled off by somebody in a hurry
    B.at({ x: -0.28, y: 0.224, z: -0.1, ry: 30 }, () => { B.tube('iron', [[0, 0.008, 0, 0.012], [0.12, 0.008, 0.02, 0.003]], 4, { color: [1.6, 1.6, 1.7] }); B.tube('iron', [[0, 0.012, 0, 0.012], [0.12, 0.012, -0.03, 0.003]], 4, { color: [1.6, 1.6, 1.7] }); for (const s of [-1, 1]) B.tube('brass', arc(8, t => [-0.045 + Math.sin(t * TAU) * 0.032, 0.01, s * 0.032 + Math.cos(t * TAU) * 0.026, 0.006]), 4, { color: DULL }); }); // the scissors are still here
    const [x, y, yb, pale] = one; P.part('one', [x * K, (y - 0.04) * K, -0.02 * K], b => b.tube('linen', [[0, 0, 0, 0.0036], [0, (yb - y + 0.04) * K, 0.025, 0.0036]], 3, { color: pale })); });
    const last = P.parts.one; let ring = 0, was = false; P.update(S => { const m = S.near(1.3); if (m && !was) ring = 1; was = !!m; ring = Math.max(0, ring - S.dt * 0.5); last.position.z = -0.025 + 0.006 * ring * Math.sin(S.t * 60); }); // come close and the last one trembles
  },
  /** Three chairs for a private concert. The small one has a name on it, and somebody has been keeping her seat. */
  lv_frontrow: P => {
    const { B } = P; [[-0.78, 1, 4], [0, 0.72, 0], [0.78, 1, -6]].forEach(([x, s, r], i) => B.at({ x, ry: 180 + r, s }, () => {
      const c = i === 1 ? [0.42, 0.34, 0.5] : [0.3, 0.25, 0.32]; for (const k of [-1, 1]) { B.tube('lacquer', [[k * 0.19, 0, -0.17, 0.012], [k * 0.17, 0.44, -0.16, 0.02]], 6, { color: c }); B.tube('lacquer', [[k * 0.18, 0, 0.21, 0.012], [k * 0.17, 0.45, 0.17, 0.02], [k * 0.19, 0.8, 0.21, 0.016], [k * 0.15, 1.0, 0.24, 0.01]], 6, { color: c }); }
      B.pillow('velvet', 0, 0.47, 0, 0.42, 0.09, 0.4, { e: 0.6, nu: 12, nv: 5, color: i === 1 ? ROSE : mul(ROSE, 0.55) }); B.tube('lacquer', arc(8, t => [(t - 0.5) * 0.34, 0.92 + 0.12 * Math.sin(t * Math.PI), 0.235, 0.016]), 6, { color: c }); for (const k of [-0.08, 0, 0.08]) B.tube('lacquer', [[k, 0.5, 0.18, 0.008], [k * 1.3, 1.0, 0.235, 0.008]], 4, { color: c });
      if (i === 1) { B.at({ y: 0.5, z: 0.02, ry: 6, s: 1.1 }, () => TOYS.rabbit(B)); } })); // on her cushion: a rabbit, holding the place
    B.at({ x: 0, y: 0.62, z: 0.24, rx: 0 }, () => { B.card('paint', tag(P, 'seat', T.seat, 72, 30), 0, 0, 0.012, 0.22, 0.09, { flip: true }); }); // tied to the back of the chair, where you walk in
    B.at({ x: 0.78, y: 0.52, z: 0 }, () => B.at({ ry: 20 }, () => B.flatCard('paint', tag(P, 'programme', T.programme, 72, 96, { bg: '#cdbfae' }), 0, 0.004, 0, 0.15, 0.2)));
  },
  /** A hundred years of knitting. Follow it. */
  lv_scarf: P => { const { B } = P, hall = P.o.part === 'hall', L = LINE[P.o.part]; scarf(B, L, { from: hall ? 0 : LINE.hall.at(-1)[2], y: hall ? () => 0.006 : () => 0.016 }); if (hall) fringe(B, L[0][0], L[0][1], 0.45, 0.14); },
  /** Where the scarf ends, for now. The wool ran out long ago: this winter it is curtain, string and a hair ribbon. */
  lv_knitting: P => {
    const { B } = P; for (let k = 0; k < 4; k++) B.tube('wicker', arc(14, t => [Math.sin(t * TAU) * (0.17 + k * 0.012), 0.02 + k * 0.045, Math.cos(t * TAU) * (0.15 + k * 0.012), 0.026]), 5, { color: [0.75, 0.55, 0.36] }); for (const [x, y, z, r, c] of [[-0.06, 0.19, 0.03, 0.09, [0.44, 0.36, 0.54]], [0.07, 0.2, -0.02, 0.075, BONE], [0.0, 0.2, -0.09, 0.06, ROSE]]) { B.pillow('linen', x, y, z, r * 2, r * 1.8, r * 2, { e: 1, nu: 9, nv: 6, color: p => mul(c, 0.9 + 0.35 * Math.sin((p[0] + p[1] * 1.4) * 120)) }); }
    for (const [a, b] of [[24, 14], [-32, 20]]) B.at({ x: 0.02, y: 0.2, z: 0.04, rz: a, rx: b }, () => { B.tube('bone', [[0, -0.08, 0, 0.007], [0, 0.26, 0, 0.007]], 5, { color: [1.2, 1.1, 0.9] }); B.pillow('bone', 0, 0.265, 0, 0.026, 0.026, 0.026, { e: 1, nu: 6, nv: 4, color: [0.9, 0.3, 0.25] }); });
    B.surf('linen', (u, v) => [(u - 0.5) * 0.28, 0.27 - 0.25 * v ** 0.8 + 0.01 * Math.sin(u * 40), 0.08 + 0.3 * v], 6, 5, { color: p => mul([0.5, 0.42, 0.6], 0.9 + 0.3 * Math.sin(p[0] * 90)) });
    B.at({ x: -0.3, z: 0.1, ry: 30 }, () => B.flatCard('paint', tag(P, 'rows', T.rows, 80, 48), 0, 0.008, 0, 0.2, 0.12));
  },
  /** Six costumes that remember every part she sang. */
  lv_gownrail: P => {
    const { B, w, h } = P, W = w / 2; for (const s of [-1, 1]) { B.tube('wood', [[s * W, 0.02, 0, 0.022], [s * (W - 0.03), h, 0, 0.02]], 7, { color: MID }); B.bevel('wood', s * W - 0.03, 0, -0.24, s * W + 0.03, 0.045, 0.24, 0.01, { color: DARK }); } B.tube('wood', arc(6, t => [-W - 0.04 + (w + 0.08) * t, h - 0.05 - 0.05 * Math.sin(t * Math.PI), 0, 0.02]), 7, { color: MID });
    [[[0.5, 0.06, 0.08], BONE, 1.45], [[0.12, 0.2, 0.36], [0.6, 0.6, 0.75], 1.6], [[0.62, 0.55, 0.42], ROSE, 1.35], [[0.16, 0.28, 0.18], BONE, 1.55], [[0.1, 0.09, 0.13], [0.5, 0.42, 0.6], 1.7]].forEach(([c, t, L], i) => B.at({ x: -W + 0.24 + i * 0.38, y: h - 0.16 - 0.04 * Math.sin(i), ry: [70, 58, 86, 64, 30][i] }, () => gown(P, B, c, t, L, i)));
  },
  /** Hat boxes, and the hat that did not make it back in. */
  lv_hatboxes: P => {
    const { B } = P; let y = 0; [[0.25, 0.26, INK, BONE], [0.22, 0.24, BONE, ROSE], [0.235, 0.2, [0.44, 0.36, 0.54], BONE], [0.17, 0.2, ROSE, BONE]].forEach(([r, h, c, l], i) => { B.at({ x: 0.03 * Math.sin(i * 2.4), z: 0.02 * Math.cos(i * 3), y, rz: i === 3 ? 3 : 0 }, () => { B.lathe('linen', 0, 0, 0, [[r * 0.97, 0], [r, h]], 14, { color: p => mul(c, Math.sin(Math.atan2(p[0], p[2]) * 14) > 0 ? 1.15 : 0.8) }); B.lathe('linen', 0, h - 0.05, 0, [[r + 0.012, 0], [r + 0.014, 0.05], [0, 0.056]], 14, { color: l }); }); y += h + 0.005; });
    B.at({ x: 0.02, y: y + 0.0, rz: -9, ry: 40 }, () => { B.lathe('velvet', 0, 0, 0, [[0.25, 0.012], [0.12, 0.02], [0.11, 0.1], [0.07, 0.13], [0, 0.135]], 14, { color: [0.2, 0.09, 0.2] }); for (let i = 0; i < 3; i++) B.surf('velvet', (u, v) => { const t = v, a = 0.4 + i * 0.3; return [0.1 * Math.sin(a) + t * 0.24 * Math.sin(a) + (u - 0.5) * 0.07 * Math.sin(t * Math.PI), 0.06 + 0.2 * Math.sin(t * 2.2), 0.1 * Math.cos(a) + t * 0.2 * Math.cos(a)]; }, 2, 6, { color: [0.6, 0.56, 0.66] }); });
  },
  /** June, 1967. She brought music. It is switched off; the battery is long dead. */
  lv_june: P => {
    const { B } = P, c = [0.75, 0.24, 0.16]; B.bevel('leather', -0.2, 0, -0.16, 0.2, 0.12, 0.16, 0.015, { color: c }); B.box('linen', -0.185, 0.115, -0.145, 0.185, 0.123, 0.145, { color: BONE }); B.lathe('soot', -0.04, 0.123, 0, [[0.125, 0], [0.125, 0.008], [0.045, 0.009]], 18, { color: [0.4, 0.4, 0.45] }); B.lathe('linen', -0.04, 0.132, 0, [[0.045, 0], [0, 0.001]], 12, { color: [0.7, 0.4, 0.12] });
    B.tube('iron', [[0.14, 0.14, 0.1, 0.012], [0.135, 0.145, -0.02, 0.007], [0.05, 0.142, -0.05, 0.007]], 5, { color: [1.3, 1.3, 1.4] }); for (const z of [-0.12, -0.08]) B.lathe('porcelain', 0.15, 0.122, z, [[0.014, 0], [0.012, 0.018], [0, 0.02]], 7, { color: [1.1, 1, 0.8] }); B.box('soot', -0.18, 0.02, -0.164, 0.05, 0.09, -0.16, { color: [0.6, 0.5, 0.45] });
    B.at({ y: 0.12, z: 0.16, rx: 16 }, () => { B.bevel('leather', -0.2, 0, 0, 0.2, 0.32, 0.05, 0.012, { color: c }); B.card('paint', tag(P, 'june', T.june, 80, 56, { bg: '#c9b489', color: '#5a1f4a', size: 13 }), 0, 0.17, -0.004, 0.3, 0.21); });
    [[-0.34, 0.12, 20], [-0.28, -0.12, 70], [0.34, 0.16, -30], [-0.16, -0.32, 5]].forEach(([x, z, r], i) => B.at({ x, z, ry: r, y: i * 0.002 }, () => { B.box('parchment', -0.09, 0.001, -0.09, 0.09, 0.006, 0.09, { skip: 'y', color: [[0.8, 0.35, 0.2], [0.3, 0.45, 0.6], [0.85, 0.7, 0.25], [0.55, 0.28, 0.5]][i] }); if (i % 2) B.lathe('soot', 0.05, 0.006, 0.03, [[0.085, 0], [0.085, 0.004], [0, 0.005]], 14, { color: [0.4, 0.4, 0.45] }); }));
  },
};
