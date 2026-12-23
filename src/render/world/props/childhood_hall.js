// The West Hall: portraits with their backs to you, a wig on a stand, a pram, and a toilet that says it is engaged.
import { write } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import common from './common.js';
import { TAU, ROSE, CREAM, GOLD, MOSS, INK, mul, grime, dot, eyes, seam, TOYS, looking, visits } from './childhood_toys.js';
const T = WORLD_TEXT.childhood, PLANK = [0.42, 0.36, 0.26];

export default {
  /** The toilet: a tall crooked booth. The door stands ajar, somebody looks out of the moon, and there is nobody there. */
  closet(P) {
    const { B, w, h, d } = P, x = w / 2, z = d / 2, top = h - 0.42, green = p => mul([0.2, 0.25, 0.17], 0.6 + 0.4 * Math.min(1, p[1]));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B.bevel('wood', s * x - 0.018, 0.04, -z + i * d / 4 + 0.004, s * x + 0.018, top, -z + (i + 1) * d / 4 - 0.004, 0.006, { color: p => mul(green(p), i % 2 ? 1 : 0.82) });
    for (const s of [-1, 1]) B.post('wood', s * x, 0, top + 0.05, -z, 0.045, 'baluster', { color: [0.5, 0.42, 0.3] }); B.quad('wood', [x, 0.04, z - 0.01], [-w, 0, 0], [0, top, 0], { color: [0.13, 0.15, 0.11], cell: 0.6 }); B.box('flag', -x, 0, -z, x, 0.045, z, { color: [0.8, 0.78, 0.74] });
    // gable, with a finial and its little notice
    B.cut('wood', [[-x - 0.09, top], [x + 0.09, top], [x * 0.55, top + 0.16], [0.03, h + 0.12], [-0.03, h + 0.12], [-x * 0.55, top + 0.16]], -z - 0.05, -z - 0.005, { color: [0.3, 0.34, 0.22] }); for (const s of [-1, 1]) B.quad('wood', s > 0 ? [x + 0.12, top - 0.02, -z - 0.08] : [0, h + 0.1, -z - 0.08], s > 0 ? [-x - 0.12, 0.54, 0] : [-x - 0.12, -0.54, 0], [0, 0, d + 0.08], { color: [0.24, 0.2, 0.16], cell: 0.5 });
    B.lathe('brass', 0, h + 0.1, -z - 0.03, [[0.02, 0], [0.012, 0.05], [0.032, 0.09], [0, 0.2]], 7); const sign = P.paint('wcsign', 104, 28, (g, W, H) => { g.fillStyle = '#d9cba4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7a1f1c'; g.lineWidth = 2; g.strokeRect(3, 3, W - 6, H - 6); write(g, T.wc, W / 2, 20.5, 13.5, { align: 'center', color: '#7a1f1c', width: 2.1, wobble: 0.3 }); });
    B.at({ y: top + 0.1, z: -z - 0.058, rz: -4 }, () => { B.bevel('wood', -0.23, -0.075, 0, 0.23, 0.075, 0.012, 0.004, { color: [0.6, 0.4, 0.26] }); B.card('paint', sign, 0, 0, -0.002, 0.42, 0.114); });
    // the convenience
    B.lathe('porcelain', 0, 0.045, 0.14, [[0.13, 0], [0.09, 0.08], [0.085, 0.16], [0.19, 0.34], [0.2, 0.38], [0.155, 0.385], [0.1, 0.26], [0, 0.2]], 14, { color: [1.0, 0.95, 0.82] }); B.lathe('wood', 0, 0.43, 0.14, [[0.21, 0], [0.215, 0.018], [0.14, 0.02]], 16, { color: [0.75, 0.42, 0.24] }); B.lathe('glowA', 0, 0.3, 0.14, [[0.13, 0], [0, 0.002]], 12, { color: [0.03, 0.05, 0.05] });
    B.tube('brass', [[0.02, 0.4, 0.34, 0.02], [-0.02, 1.0, 0.36, 0.02], [0.02, 1.62, 0.33, 0.02]], 6, { color: mul(GOLD, 0.8) }); B.bevel('lacquer', -0.24, 1.56, 0.14, 0.24, 1.82, 0.38, 0.02, { color: CREAM }); B.bevel('lacquer', -0.26, 1.81, 0.12, 0.26, 1.85, 0.4, 0.01, { color: mul(CREAM, 0.8) });
    const chain = P.part('chain', [0.2, 1.62, 0.12], b => { b.tube('brass', [[0, 0, 0, 0.004], [0, -0.55, 0, 0.004]], 4); b.lathe('porcelain', 0, -0.68, 0, [[0, 0], [0.022, 0.02], [0.018, 0.09], [0.008, 0.13], [0, 0.135]], 8); }); // the only clean thing in the house
    const lid = P.part('lid', [0, 0.455, 0.33], b => b.at({ z: -0.19 }, () => b.lathe('wood', 0, 0, 0, [[0.21, 0], [0.205, 0.022], [0, 0.026]], 16, { color: [0.82, 0.48, 0.28] })), { rx: -96 }); const paperR = [0.3, 0.75, 0.05]; B.at({ x: x - 0.06, y: paperR[1], z: -0.05, rx: 90 }, () => { B.lathe('linen', 0, -0.05, 0, [[0.02, 0], [0.055, 0], [0.055, 0.1], [0.02, 0.1]], 12, { color: [1.3, 1.2, 1.05] }); }); B.surf('linen', (u, v) => [x - 0.115 - 0.012 * Math.sin(v * 5), 0.75 - v * 0.68, -0.05 + (u - 0.5) * 0.1], 1, 6, { color: [1.3, 1.2, 1.05] });
    // the door, with its moon
    const dw = w - 0.12, dh = top - 0.1, door = P.part('door', [dw / 2, 0.06, -z + 0.005], b => { const moon = Array.from({ length: 11 }, (_, i) => { const a = 0.5 + i / 10 * 5.2; return [-dw / 2 + Math.sin(a) * 0.105, dh * 0.8 + Math.cos(a) * 0.105]; }).concat(Array.from({ length: 7 }, (_, i) => { const a = 5.3 - i / 6 * 4.4; return [-dw / 2 + 0.045 + Math.sin(a) * 0.075, dh * 0.8 + 0.02 + Math.cos(a) * 0.075]; })); b.cut('wood', [[-dw, 0], [0, 0], [0, dh], [-dw, dh]], -0.017, 0.017, { holes: [moon], color: green }); for (const y of [0.22, dh * 0.6]) b.bevel('wood', -dw + 0.03, y, -0.032, -0.03, y + 0.09, -0.015, 0.006, { color: [0.3, 0.34, 0.22] }); for (let i = 1; i < 4; i++) b.box('soot', -dw * i / 4 - 0.003, 0.02, -0.0185, -dw * i / 4 + 0.003, dh * 0.66, -0.016, { color: [0.4, 0.4, 0.4] }); b.at({ x: -dw + 0.06, y: dh * 0.48, z: -0.03, rx: -90 }, () => b.lathe('brass', 0, 0, 0, [[0.014, 0], [0.01, 0.02], [0.028, 0.035], [0, 0.05]], 8)); });
    const who = P.part('who', [0, dh * 0.8 + 0.07, -z + 0.09], b => eyes(b, 0, 0, 0, 0.034, 0.019, [0.35, 0.25, 0.05])), [X, , Z] = B.world(0, 0, 0); let open = 0.42, sw = 0, last = null;
    P.candle(-x + 0.13, 1.1, 0.28, { h: 0.1, lamp: 0.75, reach: 2.6, halo: 0.25 }); B.bevel('wood', -x + 0.02, 1.07, 0.18, -x + 0.24, 1.1, 0.38, 0.006, { color: PLANK });
    P.update(S => {
      const n = S.puz.toilet?.flushes || 0; if (last === null || S.snap) last = n; if (n > last) { last = n; sw = 1; } sw = Math.max(0, sw - S.dt * 0.28);
      const want = S.dist < 2.05 ? 1.75 : !looking(S, X, Z, 0.3) ? 0.1 : 0.42; open = S.snap ? want : open + (want - open) * Math.min(1, S.dt * 2); door.rotation.y = open; // it closes itself behind your back
      chain.rotation.x = sw * 0.5 * Math.sin(S.t * 7); chain.position.y += (1.62 - 0.05 * sw - chain.position.y) * 0.3; lid.rotation.x = -1.67 + sw * 0.7 * Math.abs(Math.sin(S.t * 6)); who.visible = S.dist > 2.6 && (S.t % 9) < 7.6; who.scale.y = (S.t % 4.1) < 0.14 ? 0.1 : 1;
    });
  },

  /** Grandmother's wig on her old dress form. It faces the wall you came from. */
  wigform(P) {
    const { B } = P; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.4; B.tube('wood', [[0, 0.24, 0, 0.022], [Math.sin(a) * 0.12, 0.12, Math.cos(a) * 0.12, 0.013], [Math.sin(a) * 0.2, 0.015, Math.cos(a) * 0.2, 0.02]], 6, { color: [0.7, 0.5, 0.36] }); } B.post('wood', 0, 0.2, 0.66, 0, 0.026, 'baluster', { color: [0.7, 0.5, 0.36] });
    const RAD = [[0.02, 0.6], [0.125, 0.63], [0.14, 0.7], [0.085, 0.86], [0.13, 1.02], [0.15, 1.08], [0.11, 1.17], [0.04, 1.21], [0.034, 1.26]]; for (let k = 0; k < RAD.length - 1; k++) B.surf('linen', (u, v) => { const a = u * TAU, r = RAD[k][0] + (RAD[k + 1][0] - RAD[k][0]) * v; return [Math.sin(a) * r * 1.08, RAD[k][1] + (RAD[k + 1][1] - RAD[k][1]) * v, Math.cos(a) * r * 0.78]; }, 14, 1, { color: grime([0.72, 0.64, 0.5], 0.6, 0.5, 0.6) });
    B.surf('velvet', (u, v) => { const a = u * TAU, r = 0.142 + 0.09 * v + 0.012 * Math.sin(a * 9) * v; return [Math.sin(a) * r * 1.05, 0.72 - 0.34 * v + 0.02 * Math.sin(a * 5) * v, Math.cos(a) * r * 0.8]; }, 27, 3, { color: p => mul(ROSE, 0.6 + (p[1] - 0.3) * 1.1) }); seam(B, [0.01, 0.76, -0.082], [-0.006, 1.12, -0.112], 9, 0.045); for (let i = 0; i < 9; i++) { const a = P.rnd(-1, 1), y = P.rnd(0.9, 1.1); B.tube('iron', [[Math.sin(a) * 0.12, y, -Math.cos(a) * 0.09, 0.0025], [Math.sin(a) * 0.17, y + 0.01, -Math.cos(a) * 0.14, 0.0025]], 3); dot(B, 'glowA', Math.sin(a) * 0.17, y + 0.01, -Math.cos(a) * 0.142, 0.006, [0.4, 0.05, 0.04], 5, 0.003); } // the pins are all on the side of the heart
    B.pillow('wood', 0, 1.29, 0, 0.085, 0.1, 0.085, { e: 1, nu: 9, nv: 6, color: [0.9, 0.65, 0.45] });
    const wig = P.part('wig', [0, 1.27, 0], b => { const g = p => mul([0.62, 0.6, 0.62], 0.55 + 0.5 * Math.abs(Math.sin(p[1] * 34 + p[0] * 13))); b.pillow('velvet', 0, 0.09, 0.012, 0.21, 0.2, 0.2, { e: 0.9, nu: 12, nv: 7, color: g }); b.pillow('velvet', 0.012, 0.22, 0.02, 0.15, 0.16, 0.15, { e: 0.9, nu: 11, nv: 6, color: g }); b.pillow('velvet', 0.03, 0.315, 0.02, 0.09, 0.09, 0.09, { e: 1, nu: 9, nv: 5, color: g }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { b.at({ x: s * (0.1 + 0.004 * i), y: 0.03 - i * 0.062, z: -0.02 + i * 0.008, rz: 90 }, () => b.lathe('velvet', 0, -0.026, 0, [[0.012, 0], [0.034 - i * 0.004, 0.006], [0.034 - i * 0.004, 0.046], [0.012, 0.052]], 9, { color: g })); } b.tube('velvet', Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU; return [0.006 + Math.sin(a) * 0.092, 0.155 + 0.012 * Math.sin(a), 0.016 + Math.cos(a) * 0.09, 0.011]; }), 5, { color: ROSE }); for (const s of [-1, 1]) b.surf('velvet', (u, v) => [0.085 + s * v * 0.055, 0.16 + (u - 0.5) * 0.06 * v - 0.02 * v, -0.055 - 0.02 * v], 3, 2, { color: mul(ROSE, 1.3) }); for (let i = 0; i < 3; i++) b.tube('velvet', [[0.02 * i, 0.28, 0.02, 0.003], [0.05 + 0.03 * i, 0.36 + 0.02 * i, 0.03, 0.001]], 3, { color: [0.62, 0.6, 0.62] }); });
    P.when(S => !!S.puz.wear?.wig, on => { wig.visible = !on; });
  },

  /** A pram that remembers being pushed. The doll in it has been waiting since the last visitor. */
  pram(P) {
    const { B, d } = P, wheel = (b, x, y, z, r) => { b.tube('iron', Array.from({ length: 15 }, (_, i) => { const a = i / 14 * TAU; return [x, y + Math.cos(a) * r, z + Math.sin(a) * r, 0.011]; }), 5, { color: [0.7, 0.66, 0.62] }); for (let i = 0; i < 4; i++) { const a = i / 8 * TAU; b.tube('iron', [[x, y + Math.cos(a) * r, z + Math.sin(a) * r, 0.004], [x, y - Math.cos(a) * r, z - Math.sin(a) * r, 0.004]], 3, { color: [0.7, 0.66, 0.62] }); } dot(b, 'brass', x, y, z, 0.02, GOLD, 6); };
    const cart = P.part('cart', [0, 0, 0], b => {
      b.surf('leather', (u, v) => { const a = u * TAU, k = [0.55, 0.92, 1.0, 0.96][Math.round(v * 3)], s = Math.sin(a), c = Math.cos(a); return [Math.sign(s) * Math.abs(s) ** 0.7 * 0.2 * k, 0.36 + v * 0.25 + 0.04 * c * c * v, Math.sign(c) * Math.abs(c) ** 0.8 * 0.38 * k]; }, 18, 3, { color: p => mul([0.24, 0.3, 0.44], 0.7 + (p[1] - 0.36) * 2) }); b.surf('velvet', (u, v) => { const a = -u * TAU, k = 0.9 * (1 - v); return [Math.sin(a) * 0.19 * k, 0.56, Math.cos(a) * 0.36 * k]; }, 14, 1, { color: [0.3, 0.27, 0.22] });
      for (let i = 0; i < 5; i++) { const a0 = -0.1 + i * 0.4, a1 = a0 + 0.4; b.surf('leather', (u, v) => { const t = (u - 0.5) * 2, a = a0 + (a1 - a0) * v, r = (1 - 0.1 * t * t) * (1 + 0.05 * Math.sin(v * Math.PI)); return [t * 0.21, 0.6 + Math.sin(a) * 0.36 * r, 0.12 + Math.cos(a) * 0.29 * r]; }, 6, 2, { color: [0.17, 0.22, 0.34] }); b.surf('leather', (u, v) => { const t = (0.5 - u) * 2, a = a0 + (a1 - a0) * v, r = (0.97 - 0.1 * t * t); return [t * 0.205, 0.6 + Math.sin(a) * 0.35 * r, 0.12 + Math.cos(a) * 0.28 * r]; }, 4, 1, { color: [0.3, 0.1, 0.1] }); } // the hood, lined with ox-blood
      for (const s of [-1, 1]) { b.surf('leather', (u, v) => { const a = -0.1 + u * 2; return [s * 0.2, 0.6 + Math.sin(a) * 0.33 * v, 0.12 + Math.cos(a) * 0.265 * v]; }, 8, 1, { color: [0.17, 0.22, 0.34] }); b.surf('leather', (u, v) => { const a = 1.9 - u * 2; return [s * 0.2, 0.6 + Math.sin(a) * 0.33 * v, 0.12 + Math.cos(a) * 0.265 * v]; }, 8, 1, { color: [0.17, 0.22, 0.34] }); for (const z of [-0.26, 0.26]) { wheel(b, s * 0.235, 0.17, z, 0.16); b.tube('iron', [[s * 0.2, 0.17, z, 0.01], [s * 0.21, 0.29, z * 0.6, 0.012], [s * 0.16, 0.38, z * 0.7, 0.01]], 5, { color: [0.7, 0.66, 0.62] }); } b.tube('iron', [[s * 0.18, 0.5, -0.34, 0.01], [s * 0.18, 0.72, -0.46, 0.01], [s * 0.18, 0.9, -0.47, 0.01]], 5, { color: [0.7, 0.66, 0.62] }); }
      b.at({ y: 0.9, z: -0.47, rz: 90 }, () => b.lathe('wood', 0, -0.2, 0, [[0, 0], [0.016, 0.01], [0.016, 0.39], [0, 0.4]], 7, { color: [0.7, 0.5, 0.36] }));
      b.surf('linen', (u, v) => { const a = (u - 0.5) * 2; return [a * 0.185, 0.585 + 0.05 * (1 - a * a) - v * 0.02 + (Math.abs(a) > 0.95 ? -0.08 : 0), 0.02 - v * 0.32]; }, 10, 4, { color: p => mul([0.8, 0.74, 0.62], 0.8 + 0.4 * Math.sin(p[2] * 60) ** 2) });
      P.part('baby', [0, 0.56, 0.13], q => q.at({ s: 0.95 }, () => TOYS.doll(q, [0.6, 0.55, 0.45])), {});
    });
    const [X, , Z] = B.world(0, 0, 0), base = P.ry * Math.PI / 180, trip = visits(); let ph = 0, k = 0, off = 0;
    P.update(S => { const v = trip(S), seen = looking(S, X, Z, 0.35); if (v.back) k = 1; k = seen ? k * (1 - Math.min(1, S.dt * 5)) : k + (1 - k) * Math.min(1, S.dt * 0.4); ph += S.dt * 2.4 * k; off = 0.07 * Math.sin(ph); cart.position.z = off; cart.rotation.x = 0.03 * Math.sin(ph + 1) * k; const b = P.parts.baby; if (!seen && !S.flags.nettle_rest) { let a = Math.atan2(X - S.me.x, Z - S.me.z) - base; b.rotation.y = Math.max(-1.3, Math.min(1.3, Math.atan2(Math.sin(a), Math.cos(a)))); } }); // it creaks to a stop when you turn round
  },

  /** Little carved wall shelf. */
  bracket(P) {
    const { B, w, d } = P, x = w / 2; B.bevel('wood', -x, 0.165, -d / 2, x, 0.2, d / 2, 0.008, { color: [0.75, 0.52, 0.36] }); for (const s of [-1, 1]) B.at({ x: s * (x - 0.09), ry: 90 }, () => B.cut('wood', [[-d / 2, 0.165], [-d / 2 + 0.05, 0.1], [0.0, 0.09], [0.03, 0.02], [d / 2, -0.06], [d / 2, 0.165]], -0.014, 0.014, { color: [0.6, 0.4, 0.27] })); B.cut('wood', [[-x + 0.04, 0.165], [x - 0.04, 0.165], [x * 0.4, 0.06], [0, 0.0], [-x * 0.4, 0.06]], d / 2 - 0.03, d / 2 - 0.005, { color: [0.6, 0.4, 0.27] });
  },

  /** Where a portrait used to hang: cleaner paper, and the nail. */
  paleframe(P) {
    const { B, w, h } = P, r = P.paint('pale', 44, 56, (g, W, H) => { const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, 'rgba(232,214,178,.42)'); l.addColorStop(1, 'rgba(232,214,178,.22)'); g.fillStyle = l; g.fillRect(4, 5, W - 9, H - 9); g.strokeStyle = 'rgba(20,10,8,.5)'; g.lineWidth = 2; g.strokeRect(3.5, 4, W - 8, H - 7); }); B.card('decal', r, 0, h / 2, 0, w, h); B.tube('iron', [[0, h * 0.94, 0, 0.005], [0.004, h * 0.95, -0.03, 0.007]], 5);
  },

  /** Hall table: dead roses, still in water, and a hand mirror lying on its face. */
  wh_table(P) {
    common.sidetable(P); const { B, h } = P; B.lathe('porcelain', -0.1, h, 0.08, [[0.045, 0], [0.03, 0.02], [0.062, 0.11], [0.028, 0.19], [0.042, 0.22]], 10, { color: [0.3, 0.36, 0.5] });
    for (let i = 0; i < 5; i++) { const a = i * 1.3, r = 0.05 + 0.03 * (i % 3), px = -0.1 + Math.sin(a) * r * 2, pz = 0.08 + Math.cos(a) * r, y = h + 0.4 - (i % 3) * 0.05; B.tube('leaf', [[-0.1, h + 0.18, 0.08, 0.004], [px * 0.6 - 0.04, y, pz, 0.004], [px, y - 0.03, pz, 0.003]], 4, { color: MOSS }); B.pillow('velvet', px, y - 0.055, pz, 0.05, 0.06, 0.05, { e: 1, nu: 7, nv: 5, color: i % 2 ? [0.2, 0.05, 0.05] : [0.12, 0.05, 0.04] }); } for (let i = 0; i < 6; i++) B.pillow('velvet', P.rnd(-0.2, 0.05), h + 0.006, P.rnd(-0.12, 0.1), 0.03, 0.008, 0.02, { nu: 5, nv: 3, color: [0.22, 0.05, 0.05] });
    P.candle(0.15, h, 0.13, { h: 0.15, lamp: 1.5, reach: 6 }); B.at({ x: 0.1, y: h + 0.008, z: -0.07, ry: 70 }, () => { B.lathe('brass', 0, 0, 0, [[0.055, 0], [0.06, 0.008], [0, 0.014]], 14, { color: GOLD }); B.tube('brass', [[0, 0.006, -0.055, 0.009], [0, 0.006, -0.17, 0.012]], 6, { color: GOLD }); });
  },
};
