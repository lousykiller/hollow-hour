// Gallery: a hundred years of the same birthday, four clocks under four hours of a small girl's day, and tonight's picture, still wet.
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { TAU, clamp, mix, smooth, write, specks, whenAway, facing, frame, paper, eyesOf } from './grand_kit.js';
import { HOURS, birthday, pipPose, today } from './grand_pictures.js';
import { dustUv } from './grand_shared.js';
const T = WORLD_TEXT.grand, BONE = [0.62, 0.55, 0.45], OX = [0.4, 0.07, 0.06], INKY = [0.16, 0.16, 0.22];
const pupil = (b, r) => { b.cut('soot', Array.from({ length: 9 }, (_, i) => [Math.cos(i / 9 * TAU) * r, Math.sin(i / 9 * TAU) * r * 1.15]), 0, 0.001, { color: [0.12, 0.09, 0.11], sides: false }); b.cut('glowA', [[-0.5, 0.25], [-0.12, 0.25], [-0.12, 0.62], [-0.5, 0.62]].map(([x, y]) => [-x * r, y * r]), -0.0015, -0.001, { color: [0.5, 0.5, 0.52], sides: false }); };
/** Carved leaf and thorn at the top of a frame: two horns and an eye. */
const crest = (b, y, z, s, c) => { for (const k of [-1, 1]) b.tube('brass', [[0, y, z, 0.03 * s], [k * 0.13 * s, y + 0.05 * s, z, 0.026 * s], [k * 0.2 * s, y + 0.16 * s, z - 0.01, 0.016 * s], [k * 0.13 * s, y + 0.23 * s, z - 0.02, 0.002]], 5, { color: c }); b.pillow('brass', 0, y + 0.045 * s, z - 0.015, 0.1 * s, 0.15 * s, 0.05 * s, { e: 1, nu: 8, nv: 5, color: c }); };
/** Long-necked picture lamp bent over a canvas. */
const lampOver = (P, y, z, len, strength) => { const { B } = P; B.tube('iron', [[0, y - 0.05, z, 0.012], [0.02, y + 0.14, z - 0.05, 0.01], [0.02, y + 0.17, z - 0.2, 0.01], [0, y + 0.1, z - 0.27, 0.012]], 5, { color: [0.5, 0.45, 0.45] }); B.surf('iron', (u, v) => { const a = (v - 0.5) * 2.6; return [(0.5 - u) * len, y + 0.07 + Math.cos(a) * 0.04, z - 0.27 + Math.sin(a) * 0.05]; }, 1, 5, { color: [0.6, 0.5, 0.45] }); B.quad('glowB', [len / 2 - 0.02, y + 0.075, z - 0.23], [-len + 0.04, 0, 0], [0, 0, -0.08], { color: [1.5, 1.05, 0.6] }); P.halo(0, y + 0.06, z - 0.27, len * 1.5, 'base', 0.2); P.lamp(0, y - 0.05, z - 0.5, [1, 0.76, 0.46], strength, 4.2, 0); };

const props = {
  /** Tonight, by somebody who can see you. Repaints itself when the party changes; near the end, everyone in it has fallen asleep. */
  ga_today(P) {
    const { B, w, h, d } = P, z = d / 2, pw = w - 0.26, ph = h - 0.26, cy = h / 2, order = ['dex', 'milo', 'sage', 'ivy'], cast = S => order.filter(k => Object.values(S.players).some(p => (p.ch || p.who || p.kid || p.char) === k)); let shown = 'dex,milo,sage,ivy|0';
    B.card('paint', P.paint('g_today', 256, 320, today(order, false)), 0, cy, z - 0.02, pw, ph); frame(B, 'brass', 0, cy, z, pw - 0.02, ph - 0.02, 0.15, 0.09, { color: [0.95, 0.74, 0.46] }); frame(B, 'lacquer', 0, cy, z - 0.012, pw - 0.03, ph - 0.03, 0.025, 0.03, { prof: 'thin', color: OX }); crest(B, h - 0.03, z - 0.05, 1.5, [0.95, 0.74, 0.46]);
    B.at({ y: -0.16 }, () => { const q = P.paint('g_tonight', 112, 32, (g, W, H) => { g.fillStyle = '#7d6a48'; g.fillRect(-3, -3, W + 6, H + 6); specks(g, W, H, 30, 'rgba(20,14,10,.3)', 1, 5, 3); write(g, T.today, W / 2, 23, 17, { align: 'center', color: '#1c120c', width: 2.2 }); }); B.card('paint', q, 0, 0.06, z - 0.012, 0.42, 0.12); B.box('brass', -0.23, -0.01, z - 0.011, 0.23, 0.13, z, { skip: 'Z' }); });
    const wet = P.paint('g_drips', 96, 96, (g, W, H) => { g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 8 + i * 10, L = 18 + (i * 37) % 60; g.strokeStyle = ['#26304e', '#4a5a78', '#1a1826'][i % 3]; g.lineWidth = 2.4 + i % 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 1, L); g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(x + 1, L, 2.6 + i % 2, 0, 7); g.fill(); } }); B.card('decal', wet, 0.1, -0.17, z - 0.003, 0.95, 0.36); // it is still running down the wall
    const y0 = -P.pos[1] || 0; B.at({ x: 0.45, y: y0 + 0.012, z: -0.42, ry: 35 }, () => { B.cut('wood', Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU; return [Math.cos(a) * 0.2 * (1 + 0.15 * Math.sin(a * 2)), Math.sin(a) * 0.13]; }), 0, 0.012, {}); }); B.at({ x: 0.42, y: y0, z: -0.35, ry: 25 }, () => { B.surf('wood', (u, v) => { const a = u * TAU; return [Math.cos(a) * 0.19 * v * (1 + 0.16 * Math.sin(a * 2)), 0.02, -Math.sin(a) * 0.14 * v]; }, 14, 1, { color: [1.2, 0.9, 0.65] }); [[0.1, 0.04, OX], [0.03, 0.09, [0.12, 0.16, 0.34]], [-0.07, 0.07, [0.7, 0.45, 0.12]], [-0.12, -0.01, [0.75, 0.72, 0.65]]].forEach(([x, q, c]) => B.pillow('lacquer', x, 0.026, q, 0.05, 0.02, 0.04, { e: 1, nu: 7, nv: 4, color: c })); B.tube('wood', [[-0.2, 0.03, -0.09, 0.004], [0.1, 0.035, -0.07, 0.005], [0.17, 0.035, -0.065, 0.007], [0.21, 0.035, -0.06, 0.001]], 5, { color: [0.8, 0.5, 0.35] }); });
    lampOver(P, h - 0.02, z, 0.7, 1.2);
    P.update(S => { if (S.snap && P.seen) return; P.seen = 1; const c = cast(S), k = (c.length ? c : order).join() + '|' + (S.state.act >= 6 ? 1 : 0); if (k === shown) return; shown = k; const [a, b] = k.split('|'); P.repaint('g_today', today(a.split(','), b === '1')); });
  },

  /** Pip, eight, again. Carved gilt, then wood, then card and string, then chalk on the bare wall. Her eyes go with you. */
  birthday(P) {
    const n = P.o.n, { B, w, h, d } = P, z = d / 2, [px, py, ph, k] = pipPose(96, 128), fw = [0.1, 0.09, 0.075, 0.06, 0.05, 0.045, 0.035, 0.02, 0, 0][n], pw = w - fw * 2 + 0.02, hh = pw / 96 * 128, cy = h / 2, tilt = [1, -1.5, 2, -2.5, 3, -4, 5, -5, 7, 0][n];
    B.at({ y: cy, rz: tilt }, () => {
      if (n === 9) B.card('decal', P.paint('g_pip9', 96, 128, (g, W, H) => { birthday(9)(g, W, H); g.globalCompositeOperation = 'destination-in'; const r = g.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 70); r.addColorStop(0, 'rgba(0,0,0,.95)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); }), 0, 0, z - 0.002, 0.62, 0.82);
      else { B.card('paint', P.paint('g_pip' + n, 96, 128, birthday(n)), 0, 0, z - 0.012, pw, hh, { curl: n === 8 ? 0.04 : 0 });
        const col = [[1, 0.78, 0.48], [0.9, 0.68, 0.42], [0.8, 0.62, 0.42], [0.62, 0.42, 0.3], [0.5, 0.34, 0.26], [0.1, 0.09, 0.11], [0.85, 0.7, 0.5], [0.5, 0.52, 0.55]][n], mat = n < 3 ? 'brass' : n === 5 ? 'lacquer' : n === 7 ? 'iron' : 'wood'; if (n < 8) { frame(B, mat, 0, 0, z, pw - 0.02, hh - 0.02, fw + 0.01, [0.07, 0.06, 0.05, 0.045, 0.04, 0.035, 0.03, 0.015][n], { prof: n < 3 ? 'gilt' : n < 5 ? 'plain' : 'thin', color: col }); if (n < 2) crest(B, hh / 2 + fw * 0.6, z - 0.03, 0.8, col); }
        if (n < 7) for (const s of [-1, 1]) B.tube(n < 5 ? 'brass' : 'linen', [[s * pw * 0.36, hh / 2 + fw, z - 0.01, 0.003], [0.02, hh / 2 + fw + 0.2, z - 0.004, 0.003]], 3, { color: n < 5 ? undefined : [0.6, 0.5, 0.36] }); if (n === 8) for (const [x, y, r] of [[-pw / 2, hh / 2, 40], [pw / 2, hh / 2, -35], [-pw / 2, -hh / 2, -50]]) B.at({ x, y, z: z - 0.022, rz: r }, () => B.quad('linen', [0.06, -0.02, -0.02], [-0.12, 0, 0], [0, 0.04, 0], { color: [0.8, 0.74, 0.55] }));
        const q = eyesOf(px, py, ph, k), S0 = pw / 96, zz = z - 0.0145 - (n === 8 ? 0.006 : 0), ps = q.eyes.map(([x, y], i) => { const X = (48 - x) * S0, Y = (64 - y) * S0; const nd = P.part('p' + i, [X, Y, zz], b => pupil(b, q.r * S0 * 0.85)); return [nd, X, Y]; }), lim = q.r * S0 * 0.8, late = n * 0.05; let ax = 0, ay = 0;
        P.update(S => { const m = S.near(9); let tx = 0, ty = 0; if (m) { tx = -clamp(facing(P, m) * 1.4, -1, 1) * lim; ty = clamp((m.y + 1.4 - P.pos[1] - cy) * 0.5, -1, 1) * lim * 0.5; } const f = Math.min(1, S.dt * (3.2 - n * 0.28)); ax += (tx - ax) * f; ay += (ty - ay) * f; for (const [nd, X, Y] of ps) { nd.position.x = X + ax; nd.position.y = Y + ay - late * lim; } }); } });
  },

  /** A folded note tucked behind four brass plates that have been unscrewed from the pictures. */
  kidnote(P) {
    const { B, w, h, d } = P, z = d / 2; B.bevel('wood', -w / 2, 0, z - 0.02, w / 2, h, z, 0.008, { color: [0.55, 0.4, 0.34] }); frame(B, 'wood', 0, h / 2, z - 0.012, w - 0.1, h - 0.1, 0.05, 0.025, { prof: 'plain', color: [0.7, 0.5, 0.4] });
    const pl = P.paint('g_plates', 160, 112, (g, W, H) => { T.plates.forEach((t, i) => { g.fillStyle = ['#7d6a48', '#87734e', '#6f5e42', '#7a684a'][i]; g.fillRect(-3, i * 28 - (i ? 0 : 3), W + 6, 28); write(g, t, W / 2, i * 28 + 19, 11, { align: 'center', color: '#1a110b', width: 1.5, seed: i + 3 }); }); specks(g, W, H, 60, 'rgba(20,14,10,.22)', 1, 4, 5); });
    for (let i = 0; i < 4; i++) B.at({ x: [0.01, -0.02, 0.02, 0][i], y: h - 0.13 - i * 0.115, z: z - 0.028, rz: [2, -3, 1.5, -7][i] }, () => { B.box('brass', -0.225, -0.045, 0, 0.225, 0.045, 0.008, { skip: 'Z' }); B.card('paint', [pl[0], mix(pl[1], pl[3], 1 - (i + 1) / 4), pl[2], mix(pl[1], pl[3], 1 - i / 4)], 0, 0, -0.001, 0.44, 0.08); });
    const nt = P.paint('g_kidnote', 128, 96, (g, W, H) => { paper(g, W, H, '#cdbf9c', 13); write(g, T.kid_note, 10, 22, 10.5, { style: 'crayon', color: '#24365c', maxWidth: 110, wobble: 1.1 }); }); B.at({ x: 0.02, y: 0.24, z: z - 0.03, rz: -5 }, () => { B.card('paint', nt, 0, 0, 0, 0.44, 0.33, { curl: 0.025 }); B.pillow('brass', 0, 0.14, -0.012, 0.022, 0.022, 0.014, { e: 1, nu: 6, nv: 4 }); }); P.lamp(0, h * 0.9, -0.55, [1, 0.8, 0.52], 1.0, 3, 0);
  },

  /** Rope stands before tonight's picture, their tops worn like small bowed heads. */
  ropes(P) {
    const { B, w, h } = P; for (const s of [-1, 1]) { const x = s * (w / 2 - 0.1), c = [0.7, 0.55, 0.4]; B.lathe('brass', x, 0, 0, [[0.1, 0], [0.095, 0.02], [0.035, 0.05], [0.013, 0.12], [0.017, h * 0.45], [0.011, h * 0.62], [0.02, h - 0.17], [0.034, h - 0.14], [0.012, h - 0.11]], 9, { color: c }); B.at({ x, y: h - 0.05, rx: -16 }, () => B.pillow('brass', 0, 0, 0, 0.07, 0.12, 0.07, { e: 1, nu: 8, nv: 6, color: c })); }
    B.surf('velvet', (u, v) => { const t = v * 2 - 1, a = u * TAU, r = 0.021 + 0.004 * Math.sin(v * 60 + a), y = h - 0.15 - 0.27 * (1 - t * t) - 0.05 * t; return [t * (w / 2 - 0.1) , y + Math.cos(a) * r, Math.sin(a) * r]; }, 6, 22, { color: OX }); B.tube('velvet', [[0.18, h - 0.42, 0, 0.012], [0.19, h - 0.56, -0.01, 0.03], [0.19, h - 0.7, 0, 0.002]], 6, { color: OX });
  },

  /** A thin hand of a stand holding out a dish. */
  salver(P) {
    const { B, h } = P, c = [0.5, 0.38, 0.32]; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, s = Math.sin(a), k = Math.cos(a); B.tube('wood', [[0, 0.3, 0, 0.026], [s * 0.1, 0.16, k * 0.1, 0.024], [s * 0.15, 0.03, k * 0.15, 0.018], [s * 0.19, 0.0, k * 0.19, 0.008]], 6, { color: c }); }
    B.tube('wood', [[0, 0.26, 0, 0.03], [0.012, 0.4, 0, 0.018], [-0.01, 0.56, 0, 0.022], [0, h - 0.2, 0, 0.03]], 7, { color: c }); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.62 + (i ? 0 : -0.6), s = Math.sin(a), k = -Math.cos(a); B.tube('wood', [[0, h - 0.2, 0, 0.022], [s * 0.08, h - 0.12, k * 0.08, 0.015], [s * 0.15, h - 0.05, k * 0.15, 0.014], [s * 0.16, h + 0.012, k * 0.16, 0.004]], 5, { color: c }); }
    B.lathe('brass', 0, h - 0.045, 0, [[0.02, 0], [0.13, 0.012], [0.165, 0.035], [0.17, 0.045], [0.15, 0.036], [0, 0.02]], 16, { color: [0.72, 0.66, 0.6] });
  },
};
for (let i = 0; i < 4; i++) props['ga_painting_' + (i + 1)] = P => { // one hour of a small girl's day. It lights when the house remembers what time is
  const { B, w, h, d } = P, z = d / 2, fw = 0.1, pw = w - fw * 2 + 0.02, ph = h - fw * 2 + 0.02; B.card('paint', P.paint('g_hour' + i, 144, 192, HOURS[i]), 0, h / 2, z - 0.015, pw, ph); frame(B, 'brass', 0, h / 2, z, pw - 0.02, ph - 0.02, fw + 0.01, 0.075, { color: [0.72, 0.55, 0.36] }); crest(B, h - 0.03, z - 0.035, 0.9, [0.72, 0.55, 0.36]); lampOver(P, h - 0.02, z, 0.42, 1.15);
  const gold = P.part('gold', [0, 0, 0], () => { P.halo(0, h / 2, z - 0.1, 1.9, 'base', 0.5); }, { hidden: true }); P.when(S => !!S.flags.gallery_done, v => { gold.visible = v; });
};
export default props;
