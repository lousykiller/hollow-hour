// The Drive: everything standing in the snow between the gate and the porch.
import { TAU, clamp, mix, ease, rng, lump, inWorld, gaze, closest, turn, leafCard, frondRect, frond, bush, bushPerson, lantern, hat, drift, icicles, letterRect } from './grounds_kit.js';
import { write, specks } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
const W = WORLD_TEXT.grounds, STONE = [1.05, 1.16, 1.34];
const worn = (c, y1 = 1) => p => { const k = (0.62 + 0.38 * clamp(p[1] / y1)) * (0.82 + 0.36 * lump(p[0] * 3, p[1] * 3, p[2] * 3)); return c.map(v => v * k); };
const carved = (key, text, size, w, h, o = {}) => (P => P.paint(key, w, h, (g, X, Y) => { g.clearRect(0, 0, X, Y); text.forEach((t, i) => { const y = Y * (o.y ?? 0.4) + i * size * 1.7; write(g, t, X / 2 + 1.5, y + 1.5, size, { color: 'rgba(220,228,245,.5)', align: 'center', wobble: 0.25, width: size * 0.13 }); write(g, t, X / 2, y, size, { color: 'rgba(14,16,24,.92)', align: 'center', wobble: 0.25, width: size * 0.15 }); }); }));

/** The boy and his fish. His head turns to follow you, but only while you look somewhere else. */
function child(P, y) {
  const B = P.B, c = worn(STONE, 2.2), s = (x, yy, z, w, h, d, o = {}) => B.pillow('stone', x, yy, z, w, h, d, { e: 0.85, color: c, ...o });
  B.lathe('stone', 0, y, 0, [[0.2, 0], [0.17, 0.05], [0.15, 0.3], [0.13, 0.46], [0.1, 0.56], [0.045, 0.6]], 12, { color: c }); // smock
  for (const x of [-0.07, 0.07]) s(x, y - 0.02, -0.12, 0.1, 0.09, 0.2);
  P.part('head', [0, y + 0.72, 0], b => {
    b.pillow('stone', 0, 0, 0, 0.27, 0.29, 0.27, { e: 0.95, nu: 14, nv: 10, color: STONE }); b.pillow('stone', 0, 0.05, 0.02, 0.3, 0.25, 0.29, { e: 0.9, nu: 14, nv: 8, color: [0.72, 0.8, 0.95], f: p => p[2] < -0.02 && p[1] < 0.07 ? [p[0] * 0.8, 0.07, 0] : [p[0], p[1] + 0.012 * Math.sin(p[0] * 60) * Math.cos(p[2] * 50), p[2]] });
    for (const x of [-0.056, 0.056]) { b.pillow('soot', x, 0.0, -0.118, 0.05, 0.042, 0.03, { e: 1, nu: 8, nv: 5, color: [0.2, 0.2, 0.28] }); b.pillow('stone', x, 0.034, -0.122, 0.066, 0.014, 0.03, { e: 0.9, nu: 6, nv: 4, color: STONE }); }
    b.pillow('stone', 0, -0.03, -0.136, 0.035, 0.04, 0.035, { e: 1, nu: 6, nv: 4, color: STONE }); b.pillow('soot', 0, -0.082, -0.112, 0.034, 0.024, 0.03, { e: 1, nu: 7, nv: 4, color: [0.18, 0.18, 0.25] });
    b.tube('porcelain', [[0.056, -0.016, -0.135, 0.01], [0.06, -0.06, -0.128, 0.011], [0.06, -0.15, -0.115, 0.001]], 5, { color: [0.7, 0.9, 1.2] }); b.pillow('snow', 0, 0.15, 0.02, 0.24, 0.07, 0.24, { e: 0.9, nu: 10, nv: 4 });
  });
  // the fish, as big as he is, not enjoying it
  B.at({ x: 0, y: y + 0.42, z: -0.2, rz: -14, rx: 8 }, () => {
    const spine = t => [0.05 * Math.sin(t * 5), -0.42 + t * 0.98, -0.02 - 0.1 * Math.sin(t * 2.6)], rad = t => 0.115 * Math.sin(Math.min(1, t * 1.15 + 0.06) * Math.PI * 0.86) + 0.018;
    B.surf('stone', (u, v) => { const [x, yy, z] = spine(v), a = u * TAU, r = rad(v) * (1 + 0.05 * Math.sin(v * 60 + (Math.round(u * 14) & 1) * 3)); return [x + Math.sin(a) * r * 0.85, yy, z + Math.cos(a) * r * 1.15]; }, 14, 14, { color: p => worn([0.8, 1.05, 1.3], 2)(p) });
    B.lathe('soot', spine(1)[0], 0.545, spine(1)[2], [[0.045, 0], [0.062, 0.03], [0.02, 0.0]], 10, { color: [0.35, 0.36, 0.45] }); for (const x of [-1, 1]) { B.pillow('stone', x * 0.075, 0.4, -0.1, 0.05, 0.075, 0.075, { e: 1, color: STONE }); B.pillow('soot', x * 0.095, 0.4, -0.115, 0.022, 0.034, 0.034, { e: 1, nu: 6, nv: 4, color: [0.15, 0.15, 0.2] }); }
    for (const x of [-1, 1]) B.surf('stone', (u, v) => [x * (0.05 + v * 0.17), -0.4 - v * 0.13 + 0.05 * Math.sin(u * 9) * v, -0.02 + (u - 0.5) * 0.1 * (1 + v) * x], 5, 2, { color: STONE });
  });
  for (const x of [-1, 1]) B.tube('stone', [[x * 0.13, y + 0.5, 0.0, 0.052], [x * 0.2, y + 0.4, -0.12, 0.046], [x * 0.07, y + 0.42 + x * 0.06, -0.3, 0.038]], 7, { color: c });
}

// The models.
export default {
  /** Dead fountain: eight-sided basin of ice, a shell bowl, and the boy with the frozen fish. */
  fountain(P) {
    const { B } = P, c = worn(STONE), R0 = 1.56;
    B.lathe('stone', 0, 0, 0, [[R0 + 0.02, 0], [R0 - 0.02, 0.1], [R0 - 0.1, 0.16], [R0 - 0.1, 0.42], [R0 + 0.03, 0.48], [R0 + 0.03, 0.58]], 8, { color: c }); B.lathe('stone', 0, 0, 0, [[R0 + 0.03, 0.58], [R0 - 0.26, 0.58], [R0 - 0.28, 0.4]], 8, { color: c });
    B.lathe('porcelain', 0, 0, 0, [[R0 - 0.27, 0.42], [0.5, 0.45], [0, 0.46]], 20, { color: p => { const k = 0.35 + 0.5 * lump(p[0] * 4, 0, p[2] * 4); return [0.35 * k, 0.6 * k, 0.95 * k]; } });
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8; if (i !== 5) drift(B, Math.sin(a) * (R0 - 0.13), 0.57, Math.cos(a) * (R0 - 0.13), 0.6, 0.5, P.rnd(0.06, 0.16), { nu: 10, nv: 3 }); }
    drift(B, 0.6, 0.43, 0.5, 1.1, 0.8, 0.12);
    B.lathe('stone', 0, 0.44, 0, [[0.36, 0], [0.3, 0.07], [0.15, 0.16], [0.13, 0.34], [0.22, 0.42]], 12, { color: c });
    B.surf('stone', (u, v) => { const a = u * TAU, sh = 1 + 0.06 * Math.abs(Math.sin(a * 6)) * v, r = (0.2 + 0.55 * Math.sin(v * 1.5)) * sh; return [Math.sin(a) * r, 0.84 + v * v * 0.2, Math.cos(a) * r]; }, 36, 4, { color: c }); B.lathe('snow', 0, 0, 0, [[0.75, 1.03], [0.4, 1.08], [0, 1.1]], 18);
    icicles(B, [0.72, 0.99, 0.1], [0.5, 0.99, -0.5], 5, 0.36, 5); icicles(B, [0.45, 0.99, -0.56], [-0.45, 0.99, -0.56], 8, 0.5, 9); icicles(B, [-0.5, 0.99, -0.5], [-0.72, 0.99, 0.1], 5, 0.4, 13);
    child(P, 1.12);
    // the last water, caught in the air
    const arc = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [0.22 + t * 0.62 * 0.6, 2.06 + t * 0.55 - t * t * 2.1, -0.3 - t * 0.75, 0.03 + 0.014 * Math.sin(i * 2.4) + t * 0.02]; }); B.tube('porcelain', arc, 6, { color: [0.55, 0.78, 1.15] });
    for (const i of [2, 3, 5, 6, 7]) B.tube('porcelain', [[arc[i][0], arc[i][1] - 0.2 - i * 0.02, arc[i][2], 0.001], [arc[i][0], arc[i][1], arc[i][2], 0.02]], 4, { color: [0.6, 0.82, 1.2] });
    const head = P.parts.head; let want = 0; const [hx, , hz] = P.pos;
    P.update(S => { if (gaze(S, hx, 1.8, hz) < 0.72) { const [p] = closest(S, hx, hz); if (p) want = clamp(turn(0, Math.atan2(-(p.x - hx), -(p.z - hz)) - P.ry * Math.PI / 180, 1.35), -1.35, 1.35); head.rotation.y = turn(head.rotation.y, want, S.dt * 0.5); } });
  },

  /** Fallen pine across the drive. Clear in the middle, so anybody can vault it. */
  log(P) {
    // Bare 'wood', not 'bark': bark takes snow on every upper side, and in the dark a white trunk is only a drift you are stuck behind.
    const { B, w } = P, x0 = -w / 2, x1 = w / 2, rad = x => mix(0.17, 0.35, (x - x0) / w), mid = x => 0.34 + 0.05 * Math.sin(x * 0.9), pine = frondRect(P, 'pine'), PALE = [1.9, 1.5, 0.98];
    const RIB = 18, rib = i => i & 1 ? 1.07 : 0.88, rubbed = x => ease(clamp(1.3 - Math.abs(x + 0.05) / 0.5)); // bark in long plates; everybody before you climbed over in the same place
    const BARKC = p => { const q = Math.hypot(p[1] - mid(p[0]), p[2]) / rad(p[0]), up = clamp((p[1] - mid(p[0])) / rad(p[0]) * 1.5 + 0.1), k = (0.22 + 0.9 * clamp((q - 0.86) / 0.2)) * (0.75 + 0.5 * lump(p[0] * 5, p[1] * 3, p[2] * 6)), r = rubbed(p[0]) * up * clamp((q - 0.8) / 0.2) * 0.9; return [mix(0.52 * k, PALE[0], r), mix(0.44 * k, PALE[1], r), mix(0.42 * k, PALE[2], r)]; };
    B.surf('wood', (u, v) => { const x = mix(x0 + 0.1, x1 - 0.02, u), i = Math.round(v * RIB), a = -v * TAU + 0.05 * Math.sin(x * 5 + i * 2), r = rad(x) * rib(i + (lump(x * 1.7, i, 0) > 0.72 ? 1 : 0)) * (1 + 0.12 * (lump(x * 2, Math.sin(a) * 2, Math.cos(a) * 2) - 0.5)); return [x, mid(x) + Math.cos(a) * r, Math.sin(a) * r]; }, 40, RIB, { color: BARKC });
    for (let i = 0; i < 30; i++) { const x = -2.6 + i * 0.19 + P.rnd(-0.1, 0.1), a = [0.5, 1.0, 1.5, 0.15][i & 3] + P.rnd(-0.2, 0.2), l = P.rnd(0.3, 0.75); B.tube('soot', [0, 0.33, 0.66, 1].map((t, j) => { const X = x + l * t, A = a + 0.12 * Math.sin(j * 2.6 + i), r = rad(X) * 1.03; return [X, mid(X) + Math.cos(A) * r, Math.sin(A) * r, j % 3 ? 0.016 : 0.002]; }), 4, { color: [0.2, 0.13, 0.1] }); } // cracks in the bark, drawn in ink
    // what is left of the snow: a thin line along the top, broken where branches and boots went through it
    for (const [a0, a1, f, k] of [[-3.1, -1.75, 0.1, 0.5], [-1.4, -0.75, -0.25, 0.4], [0.72, 1.25, -0.2, 0.42], [1.75, 2.75, 0.05, 0.5]]) B.surf('snow', (u, v) => { const x = mix(a0, a1, u), e = Math.sqrt(Math.max(0, 1 - Math.abs(2 * u - 1) ** 3)), q = 2 * v - 1, a = f + q * k * e * (0.7 + 0.7 * lump(x * 3.4, q > 0 ? 1 : 6, 0)); return [x, mid(x) + Math.cos(a) * (rad(x) * 1.05 + 0.08 * e * (1 - q ** 4)), -Math.sin(a) * (rad(x) * 1.05 + 0.04 * e * (1 - q ** 4))]; }, 9, 5);
    // branches snapped off when it came down: dark stubs with torn, pale ends
    for (const [x, a, l, t] of [[-1.55, 0.75, 0.42, 0.06], [-1.0, -0.3, 0.8, 0.06], [0.95, 0.95, 0.42, 0.07], [1.3, -0.25, 0.34, 0.08], [1.95, 0.7, 0.45, 0.08], [2.6, -0.5, 0.3, 0.075], [2.75, 1.0, 0.36, 0.075]]) {
      const lean = -0.35 * l, at = s => [x + lean * s * s, mid(x) + Math.cos(a) * (rad(x) * 0.8 + l * s) , Math.sin(a) * (rad(x) * 0.8 + l * s)], e = at(1), d = Math.hypot(lean, l);
      B.tube('wood', [[...at(0), t * 1.5], [...at(0.35), t], [...at(1), t * 0.85]], 7, { color: [0.46, 0.38, 0.35] });
      for (let i = 0; i < 5; i++) { const b = i / 5 * TAU, o = [Math.cos(b) * t * 0.5, 0, Math.sin(b) * t * 0.5], q = P.rnd(0.08, 0.2); B.tube('wood', [[e[0] + o[0], e[1] - 0.02, e[2] + o[2], t * 0.42], [e[0] + o[0] + lean / d * q, e[1] + Math.cos(a) * q, e[2] + o[2] + Math.sin(a) * q, 0.002]], 4, { color: PALE }); }
    }
    // torn out by the roots: a plate of earth as tall as a child, standing on its edge at the thick end
    B.at({ x: x1 - 0.05, y: 0.62 }, () => { const N = 13, J = Array.from({ length: N }, () => P.rnd(0.74, 1.12)); for (const s of [-1, 1]) B.surf('bark', (u, v) => { const g = u * N, i = Math.floor(g + 1e-4) % N, r = v * 0.74 * mix(J[i], J[(i + 1) % N], g - Math.floor(g + 1e-4)), a = s * u * TAU; return [s * (0.16 - 0.1 * v) + 0.05 * Math.sin(u * 40), Math.max(-0.62, Math.cos(a) * r), Math.sin(a) * r]; }, N * 2, 3, { color: p => { const k = 0.6 + 0.7 * lump(p[0] * 5, p[1] * 7, p[2] * 7); return [0.5 * k, 0.31 * k, 0.22 * k]; } });
      for (let i = 0; i < 15; i++) { const a = -2.1 + i / 14 * 4.2 + P.rnd(-0.1, 0.1), r = P.rnd(0.9, 1.3), q = P.rnd(-0.3, 0.45); B.tube('bark', [[0, Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.075], [0.08, Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0.05], [0.16 + q * 0.4, Math.cos(a + q * 0.5) * r * 0.86, Math.sin(a + q * 0.5) * r * 0.86, 0.026], [0.1 + q, Math.cos(a + q) * r, Math.sin(a + q) * r, 0.003]], 5, { color: [0.86, 0.54, 0.36] }); }
      B.surf('snow', (u, v) => { const a = (u - 0.5) * 1.7, r = 0.66 + 0.1 * Math.sin(v * Math.PI) * Math.sqrt(Math.max(0, 1 - Math.abs(2 * u - 1) ** 3)); return [mix(0.2, -0.2, v), Math.cos(a) * r, Math.sin(a) * r]; }, 8, 4); });
    for (let i = 0; i < 26; i++) { const t = i / 26, x = x0 + 0.05 + t * t * 2.5 + P.rnd(0, 0.2), a = P.rnd(-1.5, 1.5) + (i & 1 ? Math.PI : 0), up = P.rnd(0.1, 0.75); frond(B, pine, [x, mid(x) + Math.cos(a) * 0.1 + 0.05, Math.sin(a) * 0.1], a + (i & 1 ? 0.6 : -0.6), P.rnd(0.6, 1.05), P.rnd(0.45, 0.7), 0.95, up, { nv: 3 }); }
    for (const [x, a, l, h] of [[-1.95, 0.7, 0.35, 0.95], [-2.45, 2.5, 0.3, 1.15]]) { const e = [x - 0.3 * h, mid(x) + h, Math.cos(a) * l]; B.tube('bark', [[x, mid(x), 0, 0.075], [x - 0.06, mid(x) + h * 0.55, Math.cos(a) * l * 0.7, 0.05], [...e, 0.02]], 6, { color: [0.86, 0.56, 0.4] }); for (let i = 0; i < 4; i++) frond(B, pine, [e[0] + 0.03 * i, e[1] - i * 0.17, e[2]], i * 1.7 + a, 0.55, 0.45, 0.95, 0.35, { nv: 3 }); } // boughs still standing at the thin end
    drift(B, 2.7, 0, -0.38, 1.3, 0.5, 0.16); drift(B, -1.5, 0, -0.4, 1.8, 0.6, 0.14);
    B.at({ x: 1.75, y: mid(1.75) + rad(1.75) * 0.72, z: -0.2, ry: 0, rx: 38 }, () => { const r = P.paint('gr_heart', 72, 56, (g, X, Y) => { write(g, W.tree, X / 2, 34, 15, { color: '#e6c79a', align: 'center', width: 3 }); }); B.card('decal', r, 0, 0, -0.06, 0.3, 0.23); });
  },

  /** The party sign, gone over sideways in the drift. Nobody took it down, because nobody ever left. The small word is newer than the rest. */
  partysign(P) {
    const PALE = '#fff6de', r = P.paint('gr_party', 176, 92, (g, X, Y) => { g.fillStyle = '#4a0f14'; g.fillRect(-2, -2, X + 4, Y + 4); specks(g, X, Y, 22, 'rgba(0,0,0,.2)', 1, 9, 14); g.strokeStyle = PALE; g.lineWidth = 3; g.strokeRect(5, 5, X - 10, Y - 10); write(g, W.party[0], X / 2, 52, 31.5, { color: PALE, align: 'center', width: 6.6 }); write(g, W.party[2] + ' ' + W.party[1], X / 2, 78, 12.5, { color: PALE, align: 'center', width: 2.8 }); });
    const sign = P.part('sign', [0, 0, 0], B => { B.at({ rz: 4, rx: 3, y: -0.06 }, () => { for (const s of [-1, 1]) B.bevel('wood', s * 0.78 - 0.05, -0.1, 0.02, s * 0.78 + 0.05, 1.68 - (s > 0 ? 0.12 : 0), 0.09, 0.012, { color: [0.95, 0.7, 0.5] });
      B.bevel('wood', -1.08, 0.5, -0.03, 1.08, 1.62, 0.02, 0.015, { color: [0.9, 0.3, 0.26] }); B.card('paint', r, 0, 1.06, -0.034, 2.08, 1.06, { color: [1.9, 1.85, 1.75] }); B.surf('snow', (u, v) => { const x = mix(-1.12, 1.06, u), e = Math.sqrt(Math.max(0, 1 - Math.abs(2 * u - 1) ** 4)), a = (v - 0.5) * Math.PI; return [x, 1.625 + Math.cos(a) * (0.03 + 0.08 * e * (0.6 + 0.7 * lump(x * 2, 0, 1))), -Math.sin(a) * 0.075]; }, 14, 4);
      B.at({ x: 1.16, y: 1.78, z: -0.05, rz: -20 }, () => { B.cut('brass', Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, q = i % 2 ? 0.1 : 0.23; return [-Math.sin(a) * q, Math.cos(a) * q]; }), -0.02, 0.0, { color: [1.3, 0.95, 0.4] }); }); }); // tin star
    B.tube('linen', Array.from({ length: 10 }, (_, i) => { const t = i / 9; return [mix(-1.08, -1.9, t), 1.55 - 1.52 * t ** 0.6, -0.05 - 0.2 * t, 0.007]; }), 4, { color: [0.8, 0.7, 0.5] }); for (let i = 0; i < 5; i++) { const t = (i + 0.6) / 5.6, x = mix(-1.08, -1.9, t), y = 1.55 - 1.52 * t ** 0.6; B.surf('velvet', (u, v) => [x - (u - 0.5) * 0.17 * (1 - v), y - v * 0.2, -0.05 - 0.2 * t - 0.02 * v], 1, 2, { color: [[0.75, 0.12, 0.1], [0.9, 0.65, 0.2], [0.2, 0.4, 0.6]][i % 3] }); } // bunting that came down with it
    }); P.update(S => { sign.visible = !S.menu && !S.flags.sign_away; }); // it would outshine the friends on the front page, and the front door in the opening film
    P.lamp(0, 1.7, -1.3, [0.72, 0.84, 1.0], 1.7, 2.6, 0); // moon on the board, or nobody would ever find the party
    drift(P.B, 0, -0.02, -0.12, 2.3, 0.9, 0.42); drift(P.B, -0.75, 0, -0.1, 1.2, 0.8, 0.34);
  },

  /** A hundred years of post, and somebody still delivers. */
  mailbox(P) {
    const { B, h } = P, iron = [0.55, 0.16, 0.14];
    B.at({ rz: 4, rx: -3 }, () => {
      B.post('wood', 0, 0, h - 0.36, 0.02, 0.05, 'plain', { seg: 6, color: [0.6, 0.5, 0.45] }); B.bevel('wood', -0.03, h - 0.52, -0.1, 0.03, h - 0.38, 0.14, 0.01, { color: [0.6, 0.5, 0.45] });
      const prof = Array.from({ length: 13 }, (_, i) => { const a = -0.35 + i / 12 * (Math.PI + 0.7); return [-Math.cos(a) * 0.15, h - 0.2 + Math.sin(a) * 0.15]; }); prof[0][1] = prof[12][1] = h - 0.36; prof[0][0] = -0.15; prof[12][0] = 0.15;
      B.cut('lacquer', prof, -0.17, 0.2, { round: true, color: p => { const k = 0.7 + 0.5 * lump(p[0] * 9, p[1] * 9, p[2] * 9); return iron.map(v => v * k); } }); B.cut('soot', prof.map(([x, y]) => [x * 0.86, (y - h + 0.24) * 0.86 + h - 0.24]), -0.176, -0.168, { color: [0.2, 0.18, 0.2] });
      B.at({ y: h - 0.36, z: -0.17, rx: -112 }, () => B.cut('lacquer', prof.map(([x, y]) => [x, y - h + 0.36]), -0.012, 0, { round: true, color: iron }));
      for (let i = 0; i < 17; i++) B.at({ x: P.rnd(-0.06, 0.06), y: h - 0.34 + i * 0.0145, z: -0.17 - P.rnd(0.02, 0.13), ry: P.rnd(-24, 24), rz: P.rnd(-9, 9), rx: P.rnd(-10, 12) }, () => { B.flatCard('paint', letterRect(P, i), 0, 0.004, 0, 0.2, 0.14); B.box('parchment', -0.1, -0.004, -0.07, 0.1, 0.0035, 0.07, { color: [0.75, 0.68, 0.55], skip: 'Y' }); });
      B.tube('iron', [[0.16, h - 0.28, 0.05, 0.008], [0.16, h - 0.04, 0.05, 0.008]], 4); B.box('lacquer', 0.153, h - 0.1, -0.02, 0.167, h - 0.03, 0.055, { color: [0.9, 0.5, 0.2] }); drift(B, 0, h - 0.055, 0.01, 0.24, 0.36, 0.08, { nu: 10, nv: 3 });
      const nm = P.paint('gr_vane', 80, 28, (g, X, Y) => write(g, W.mailbox, X / 2, 22, 17, { color: '#efe3c4', align: 'center', wobble: 0.3, width: 2.6 })); for (const s of [0, 1]) B.at({ ry: s ? 90 : -90 }, () => B.card('decal', nm, 0, h - 0.24, -0.153, 0.24, 0.085));
    });
    for (let i = 0; i < 22; i++) { const a = P.rnd(-1.5, 1.5) + Math.PI, r = P.rnd(0.05, 0.42); B.at({ x: Math.sin(a) * r, y: 0.02 + (0.44 - r) * 0.28 * P.rnd(0.5, 1), z: Math.cos(a) * r - 0.05, ry: P.rnd(0, 360), rx: P.rnd(-22, 22), rz: P.rnd(-22, 22) }, () => B.flatCard('paint', letterRect(P, i), 0, 0, 0, 0.2, 0.135)); }
    const mine = P.paint('gr_letter_you', 96, 64, (g, X, Y) => { g.fillStyle = '#f0e4c6'; g.fillRect(0, 0, X, Y); g.fillStyle = '#7a1f24'; g.beginPath(); g.arc(X / 2, Y - 13, 7, 0, 7); g.fill(); write(g, W.invite, X / 2, 17, 9, { align: 'center', width: 1.3, lead: 1.5 }); }); P.B.at({ x: 0.04, y: 0.135, z: -0.24, ry: 168, rx: 12 }, () => P.B.flatCard('paint', mine, 0, 0, 0, 0.24, 0.16)); // the new one, on top
    P.part('letter', [0, h - 0.08, -0.2], b => b.flatCard('paint', letterRect(P, 1), 0, 0, 0, 0.18, 0.12)); const L = P.parts.letter; // one more every so often
    P.update(S => { const t = (S.t + P.pos[0]) % 23, k = clamp(t / 1.6); L.visible = t < 14; L.position.set(0.02 + 0.12 * Math.sin(k * 5), mix(h - 0.05, 0.15, k * k), -0.2 - k * 0.24); L.rotation.set(Math.sin(k * 7) * (1 - k), k * 3.4, 0); });
  },

  /** Pip's sledge, packed and ready since 1926. */
  sledge(P) {
    const { B, w, h, d } = P, red = [0.55, 0.13, 0.12];
    for (const s of [-1, 1]) { const x = s * (w / 2 - 0.05); B.tube('iron', [[x, 0.012, d / 2 - 0.04, 0.012], [x, 0.012, -d / 2 + 0.24, 0.012], [x, 0.09, -d / 2 + 0.08, 0.012], [x, 0.22, -d / 2 + 0.05, 0.012], [x, 0.29, -d / 2 + 0.12, 0.012]], 5); for (const z of [-0.26, 0.1, 0.42]) B.bevel('wood', x - 0.02, 0.02, z - 0.025, x + 0.02, h - 0.12, z + 0.025, 0.006, { color: red.map(c => c * 1.4) }); }
    for (let i = 0; i < 5; i++) { const x = -w / 2 + 0.06 + i * (w - 0.12) / 4; B.bevel('wood', x - 0.052, h - 0.12, -d / 2 + 0.2 + (i % 2) * 0.02, x + 0.052, h - 0.095, d / 2 - 0.02, 0.007, { color: [1.25, 0.95, 0.7].map(c => c * P.rnd(0.8, 1.1)) }); }
    for (const z of [-0.3, 0.44]) B.bevel('wood', -w / 2, h - 0.15, z - 0.03, w / 2, h - 0.118, z + 0.03, 0.006, { color: red.map(c => c * 1.5) });
    B.at({ x: 0, y: h - 0.094, z: 0.3 }, () => { B.pillow('linen', 0, 0.05, 0, 0.42, 0.11, 0.3, { e: 0.6, color: p => Math.sin(p[0] * 60) * Math.sin(p[2] * 60) > 0 ? [0.62, 0.2, 0.18] : [0.85, 0.8, 0.7] }); B.pillow('snow', 0.02, 0.105, 0.02, 0.36, 0.05, 0.25, { e: 0.8, nu: 10, nv: 4 }); });
    const n = P.paint('gr_pip', 72, 40, (g, X, Y) => write(g, W.sledge, X / 2, 30, 24, { style: 'crayon', color: '#7c1f1a', align: 'center' })); B.flatCard('decal', n, 0, h - 0.0935, -0.12, 0.3, 0.17);
    B.tube('linen', [[-0.2, h - 0.12, -0.42, 0.008], [-0.1, 0.03, -0.62, 0.008], [0.12, 0.02, -0.6, 0.008], [0.2, h - 0.12, -0.42, 0.008]], 4, { color: [0.7, 0.55, 0.35] }); // rope, dropped in a hurry
  },

  /** The founder in stone, checking a watch that is real brass and stopped at seven minutes past three. */
  statue(P) {
    const { B, w, h, d } = P, c = worn(STONE), q = (x, y, z, a, b, e, o = {}) => B.pillow('stone', x, y, z, a, b, e, { e: 0.8, color: c, ...o });
    B.bevel('stone', -w / 2, 0, -d / 2, w / 2, 0.12, d / 2, 0.02, { color: c }); B.bevel('stone', -w / 2 + 0.07, 0.12, -d / 2 + 0.07, w / 2 - 0.07, 0.6, d / 2 - 0.07, 0.015, { color: c }); B.bevel('stone', -w / 2 + 0.02, 0.6, -d / 2 + 0.02, w / 2 - 0.02, 0.68, d / 2 - 0.02, 0.02, { color: c });
    B.card('decal', carved('gr_founder', W.statue, 15, 128, 84)(P), 0, 0.37, -d / 2 + 0.068, 0.6, 0.4);
    for (const s of [-1, 1]) { B.lathe('stone', s * 0.09, 0.68, 0.02, [[0.08, 0], [0.075, 0.3], [0.09, 0.55]], 8, { color: c }); q(s * 0.09, 0.71, -0.06, 0.12, 0.09, 0.26); }
    B.surf('stone', (u, v) => { const a = (0.5 - u) * 5.4, r = mix(0.27, 0.17, v) + 0.025 * Math.sin(a * 5) * (1 - v); return [Math.sin(a + Math.PI) * r, 0.86 + v * 0.62, 0.03 + Math.cos(a + Math.PI) * -r * 0.8]; }, 22, 5, { color: c }); // frock coat
    q(0, 1.42, 0.02, 0.44, 0.36, 0.28); q(0, 1.53, 0, 0.5, 0.14, 0.24); B.lathe('stone', 0, 1.56, 0.01, [[0.07, 0], [0.06, 0.08]], 8, { color: c }); q(0, 1.73, -0.01, 0.2, 0.25, 0.23, { e: 0.95, nu: 12, nv: 9 });
    q(0, 1.67, -0.12, 0.12, 0.05, 0.05); q(0, 1.72, -0.13, 0.035, 0.055, 0.045); for (const s of [-1, 1]) { B.pillow('soot', s * 0.044, 1.755, -0.108, 0.036, 0.022, 0.02, { e: 1, nu: 6, nv: 4, color: [0.25, 0.25, 0.32] }); q(s * 0.1, 1.71, 0.0, 0.04, 0.12, 0.08); }
    B.lathe('stone', 0, 1.83, 0, [[0.18, 0], [0.19, 0.02], [0.115, 0.025], [0.11, 0.24], [0.125, 0.3]], 14, { color: c }); B.lathe('soot', 0, 1.83, 0, [[0.115, 0.29], [0, 0.2]], 10, { color: [0.4, 0.38, 0.35] });
    B.lathe('wicker', 0, 2.09, 0, [[0.06, 0], [0.12, 0.03], [0.13, 0.08], [0.09, 0.05], [0, 0.03]], 12, { color: [0.7, 0.55, 0.4] }); for (const [x, z] of [[-0.03, 0.02], [0.035, -0.01]]) B.pillow('porcelain', x, 2.155, z, 0.05, 0.06, 0.05, { e: 1, nu: 8, nv: 6, color: [0.6, 0.85, 0.95] }); // tenants in the hat
    B.tube('stone', [[-0.24, 1.5, 0, 0.07], [-0.32, 1.24, -0.06, 0.058], [-0.12, 1.28, -0.27, 0.045]], 8, { color: c }); q(-0.09, 1.3, -0.3, 0.09, 0.05, 0.09); B.tube('stone', [[0.24, 1.5, 0, 0.07], [0.33, 1.24, 0.04, 0.058], [0.22, 1.08, 0.13, 0.045]], 8, { color: c });
    B.at({ x: -0.07, y: 1.345, z: -0.31, rx: -42 }, () => { B.lathe('brass', 0, 0, 0, [[0, -0.014], [0.05, -0.008], [0.056, 0.004], [0.044, 0.012]], 14); const f = P.paint('gr_watch', 56, 56, (g, X) => { g.fillStyle = '#efe6d0'; g.beginPath(); g.arc(28, 28, 27, 0, 7); g.fill(); g.strokeStyle = '#221a18'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(28 + Math.sin(a) * 20, 28 - Math.cos(a) * 20); g.lineTo(28 + Math.sin(a) * 24, 28 - Math.cos(a) * 24); g.stroke(); } g.lineWidth = 3; for (const [a, l] of [[(3 + 7 / 60) / 12 * TAU, 11], [7 / 60 * TAU, 18]]) { g.beginPath(); g.moveTo(28, 28); g.lineTo(28 + Math.sin(a) * l, 28 - Math.cos(a) * l); g.stroke(); } }); B.flatCard('paint', f, 0, 0.013, 0, 0.088, 0.088); });
    B.tube('brass', [[-0.05, 1.33, -0.27, 0.004], [0.05, 1.22, -0.2, 0.004], [0.1, 1.3, -0.13, 0.004]], 3); drift(B, 0, 1.6, 0.06, 0.46, 0.2, 0.06, { nu: 10, nv: 3 }); drift(B, 0.05, 0.67, 0.08, 0.6, 0.5, 0.09); drift(B, 0, 2.105, 0.09, 0.14, 0.08, 0.05, { nu: 8, nv: 2 });
  },

  /** Clipped yew. o.kind: spiral | peacock | person (then hat, holds, point, detail). */
  topiary(P) {
    const { B, h } = P, o = P.o, kind = o.kind || 'spiral';
    if (kind === 'person') return bushPerson(P, { h, ...o });
    { B.lathe('stone', 0, 0, 0, [[0.3, 0], [0.32, 0.05], [0.22, 0.12], [0.2, 0.18], [0.38, 0.42], [0.42, 0.44], [0.42, 0.5], [0.34, 0.5], [0.3, 0.44]], 14, { color: worn(STONE, 0.4) }); B.lathe('snow', 0, 0, 0, [[0.35, 0.47], [0.2, 0.55], [0, 0.57]], 12); }
    if (kind === 'spiral') {
      B.tube('bark', [[0, 0.5, 0, 0.05], [0.02, h - 0.2, 0, 0.02]], 6, { color: [0.6, 0.5, 0.45] }); const n = 11; for (let i = 0; i < n; i++) { const t = i / (n - 1), a = t * TAU * 2.3, r = mix(0.24, 0.02, t), s = mix(0.42, 0.18, t); bush(P, Math.sin(a) * r, mix(0.72, h - 0.12, t), Math.cos(a) * r, s, s * 0.72, s, { n: 9, size: s * 0.72, nu: 8, nv: 6, amp: 0.03 }); } }
    if (kind === 'peacock') { bush(P, 0, 0.92, 0.05, 0.42, 0.44, 0.66, { n: 14, size: 0.24 }); bush(P, 0, 1.25, -0.2, 0.16, 0.5, 0.17, { n: 8, size: 0.16, nu: 8 }); bush(P, 0, 1.52, -0.26, 0.19, 0.18, 0.25, { n: 6, size: 0.13, nu: 8 }); B.tube('leaf', [[0, 1.51, -0.36, 0.03], [0, 1.49, -0.45, 0.004]], 5); for (const x of [-0.03, 0, 0.03]) B.tube('bark', [[0, 1.58, -0.24, 0.006], [x * 1.6, 1.74, -0.2, 0.004]], 3); for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.3; bush(P, Math.sin(a) * 0.36, 1.2 + Math.cos(a) * 0.42, 0.32, 0.2, 0.62, 0.12, { n: 6, size: 0.2, nu: 7, nv: 5, snow: 1 }); } }
  },

  /** Small headstone. Pip's says when she was born and then stops. */
  grave(P) {
    const { B, w, h, d } = P, c = p => { const k = 0.55 + 0.45 * clamp(p[1] / 0.5) + 0.25 * (lump(p[0] * 5, p[1] * 5, 1) - 0.5); return [0.95 * k, 1.05 * k, 1.2 * k]; }, sh = h * 0.72;
    B.at({ rx: 2, rz: -1.5 }, () => {
      const top = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [Math.cos(a) * w * 0.42, sh + Math.sin(a) * (h - sh - 0.03)]; }), out = [[-w * 0.42, 0], [w * 0.42, 0], ...top];
      B.cut('stone', out, -d * 0.25, d * 0.25, { round: false, color: c }); B.cut('stone', out.map(([x, y]) => [x * 0.82, y * 0.9 + 0.05]), -d * 0.25 - 0.012, -d * 0.24, { color: p => c(p).map(v => v * 1.12), back: true });
      const t = P.paint('gr_grave_pip', 160, 176, (g, X, Y) => { const big = 21, L = W.grave_pip; for (const [dx, col] of [[1.6, 'rgba(225,233,250,.55)'], [0, 'rgba(12,14,22,.95)']]) L.forEach((s, i) => write(g, s, X / 2 + dx, 62 + i * big * 1.75 + dx, big, { color: col, align: 'center', wobble: 0.2, width: 3 })); { g.strokeStyle = 'rgba(12,14,22,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(80, 24, 13, -1.9, 1.9); g.arc(86, 24, 11, 1.7, -1.7, true); g.stroke(); } });
      B.card('decal', t, 0, sh * 0.6 + 0.02, -d * 0.25 - 0.014, w * 0.68, w * 0.68 * 1.1); B.pillow('snow', 0, h - 0.04, 0, w * 0.6, 0.09, d * 0.6, { e: 0.9, nu: 12, nv: 5 });
    });
    B.bevel('stone', -w / 2, 0, -d / 2, w / 2, 0.09, d / 2, 0.02, { color: [0.6, 0.64, 0.72] }); drift(B, w * 0.22, 0.02, -d * 0.5, w * 0.8, 0.3, 0.12); drift(B, -w * 0.2, 0.0, d * 0.4, w, 0.35, 0.16);
    { for (let i = 0; i < 5; i++) { const x = -0.16 + i * 0.05; B.tube('leaf', [[x, 0.09, -0.17, 0.005], [x + 0.01, 0.22 + (i % 3) * 0.03, -0.19, 0.004]], 3, { color: [0.7, 1, 0.7] }); B.pillow('porcelain', x + 0.01, 0.24 + (i % 3) * 0.03, -0.2, 0.05, 0.06, 0.05, { e: 1, nu: 7, nv: 5, color: [1.1, 1.1, 1.2] }); } } // snowdrops, fresh
  },

  /** Iron garden bench with a slatted seat. One end is kept clear of snow. */
  gardenbench(P) {
    const { B, w, h, d } = P, iron = [0.75, 0.85, 0.85], y = 0.44;
    for (const s of [-1, 1]) { const x = s * (w / 2 - 0.05); B.tube('iron', [[x, 0, -d / 2 + 0.06, 0.022], [x, 0.2, -d / 2 + 0.12, 0.018], [x, y, -d / 2 + 0.05, 0.022], [x, y + 0.2, -d / 2 + 0.1, 0.018], [x, y + 0.24, 0.05, 0.02], [x, y + 0.18, d / 2 - 0.12, 0.018]], 6, { color: iron }); B.tube('iron', [[x, 0, d / 2 - 0.03, 0.022], [x, y, d / 2 - 0.14, 0.02], [x, h, d / 2 - 0.03, 0.02]], 6, { color: iron });
      B.tube('iron', Array.from({ length: 12 }, (_, i) => { const a = i * 0.62, r = 0.1 - i * 0.007; return [x, 0.24 + Math.sin(a) * r, Math.cos(a) * r, 0.009]; }), 4, { color: iron }); }
    for (let i = 0; i < 5; i++) B.bevel('wood', -w / 2 + 0.03, y - 0.015, -d / 2 + 0.05 + i * 0.085, w / 2 - 0.03, y + 0.015, -d / 2 + 0.115 + i * 0.085, 0.007, { color: [0.62, 0.66, 0.6].map(c => c * P.rnd(0.8, 1.15)) });
    for (let i = 0; i < 3; i++) B.at({ y: 0.58 + i * 0.1, z: d / 2 - 0.12 + i * 0.03, rx: -14 }, () => B.bevel('wood', -w / 2 + 0.04, -0.035, -0.01, w / 2 - 0.04, 0.035, 0.012, 0.006, { color: [0.6, 0.64, 0.58] }));
    B.surf('snow', (u, v) => { const x = mix(-w / 2 + 0.05, w * 0.12, u), e = Math.sin(v * Math.PI) ** 0.5 * Math.min(1, u * 8, (1 - u) * 5); return [x, y + 0.012 + 0.1 * e * (0.7 + 0.5 * lump(x * 4, 0, v * 3)), mix(d / 2 - 0.14, -d / 2 + 0.05, v)]; }, 12, 5); B.pillow('snow', 0, h, d / 2 - 0.03, w * 0.9, 0.06, 0.07, { e: 0.7, nu: 10, nv: 4 });
    B.pillow('wicker', w * 0.3, y + 0.06, -0.02, 0.24, 0.1, 0.18, { e: 0.6, color: [0.9, 0.7, 0.5] }); B.at({ x: w * 0.3, y: y + 0.13, z: -0.02, ry: 20 }, () => { B.tube('iron', [[-0.02, 0, -0.1, 0.007], [0, 0.012, 0.04, 0.009], [-0.045, 0.01, 0.13, 0.008]], 4, { color: [1.3, 1.3, 1.3] }); B.tube('iron', [[0.02, 0, -0.1, 0.007], [0, 0.012, 0.04, 0.009], [0.045, 0.01, 0.13, 0.008]], 4, { color: [1.3, 1.3, 1.3] }); }); // secateurs in a trug
  },
};
