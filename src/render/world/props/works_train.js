// The train of the great clock: a wall of wheels as tall as a grown-up can reach, on the wall you face when you come in, and one more hung from the beams over the workbench. What turns them is the clock in the middle of the room (works_heart.js).
// They all really mesh: one number turns the lot. The clock itself has stopped, so what they drive is the house. One small gold wheel turns the way it should not.
import { cog, circle } from './works_kit.js';
const TAU = Math.PI * 2, K = 0.057, DEP = 0.15; // K: metres of radius a tooth is worth. Every wheel is cut to it, so any two will mesh
const BRASS = [0.5, 0.4, 0.28], RUST = [0.42, 0.3, 0.23], STEEL = [0.55, 0.55, 0.6], DARK = [0.38, 0.34, 0.32], GOLD = [0.95, 0.7, 0.36], TIM = [0.5, 0.38, 0.31];
const rp = n => n * K, C = 0.33; // where on its pitch a tooth stands
/** Centre of a wheel of n teeth that touches both a and b ([x, y, teeth]); the upper of the two answers. */
const between = (a, b, n) => { const r = rp(a[2]) + rp(n), s = rp(b[2]) + rp(n), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), t = (r * r - s * s + d * d) / (2 * d), h = Math.sqrt(r * r - t * t), up = Math.sign(dx); return [a[0] + dx * t / d - up * dy * h / d, a[1] + dy * t / d + up * dx * h / d, n]; };
const L = [-4.2, 2.05, 29], T = [0, 4.2, 22], R = [4.2, 1.9, 27], ML = between(L, T, 18), MR = between(T, R, 20), PL = [-4.9, 2.05 + Math.sqrt((rp(29) + rp(7)) ** 2 - 0.49), 7], PR = [4.85, 1.9 + Math.sqrt((rp(27) + rp(7)) ** 2 - 0.4225), 7], AU = [4.2 - rp(27) - rp(8), 1.9, 8];
const WINGS = { r: [PR[0], PR[1], 1.6], z: 6.9 };

/** Milk glass from behind: numerals mirrored, a crack, and soot where the lamp has smoked it. */
function backdial(g, W) {
  const c = W / 2, r = g.createRadialGradient(c * 1.1, c * 1.2, 8, c, c, c); r.addColorStop(0, '#f2cf90'); r.addColorStop(0.45, '#c98f4e'); r.addColorStop(0.85, '#7c4a28'); r.addColorStop(1, '#3a2014'); g.fillStyle = r; g.fillRect(-3, -3, W + 6, W + 6); g.strokeStyle = g.fillStyle = '#1c100c'; g.lineCap = 'round';
  g.lineWidth = 3; g.beginPath(); g.arc(c, c, c * 0.88, 0, 7); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(c, c, c * 0.6, 0, 7); g.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.lineWidth = i % 5 ? 1 : 3; g.beginPath(); g.moveTo(c + Math.sin(a) * c * 0.88, c - Math.cos(a) * c * 0.88); g.lineTo(c + Math.sin(a) * c * 0.94, c - Math.cos(a) * c * 0.94); g.stroke(); }
  ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { g.save(); g.translate(c, c); g.rotate(-i / 12 * TAU); g.scale(-1, 1); g.translate(-t.length * 4.5 + 4.5, -c * 0.74); [...t].forEach((q, k) => { const x = k * 9; g.lineWidth = 3.4; g.beginPath(); if (q === 'I') { g.moveTo(x, -9); g.lineTo(x, 9); } else if (q === 'V') { g.moveTo(x - 4, -9); g.lineTo(x, 9); g.lineTo(x + 4, -9); } else { g.moveTo(x - 4, -9); g.lineTo(x + 4, 9); g.moveTo(x + 4, -9); g.lineTo(x - 4, 9); } g.stroke(); }); g.restore(); });
  g.lineWidth = 1.6; g.beginPath(); g.moveTo(c * 1.95, c * 0.5); g.lineTo(c * 1.5, c * 0.72); g.lineTo(c * 1.32, c * 0.66); g.lineTo(c * 1.02, c * 0.92); g.moveTo(c * 1.5, c * 0.72); g.lineTo(c * 1.44, c * 1.1); g.stroke();
}

export default {
  geartrain(P) {
    const { B } = P, bulbs = [], turn = []; // turn: [part, how fast, angle when a = 0]
    B.at({ ry: 180 }, () => { // drawn facing the room: x east, z into the room
      const wheel = (name, [x, y, n], z, o = {}) => { const node = P.part(name, [x, y, z], b => cog(b, o.mat || 'brass', rp(n) + DEP / 2, n, { th: 0.14, depth: DEP, spokes: n > 24 ? 6 : n > 12 ? 5 : 4, color: BRASS, bolt: 'iron', back: false, seg: n > 24 ? 26 : n > 12 ? 20 : 12, solid: n < 10, ...o })); return { node, x, y, n }; };
      /** b turns with a: its gap meets a's tooth wherever they touch. */
      const mesh = (a, b) => { const f = Math.atan2(b.y - a.y, b.x - a.x), pa = TAU / a.n, pb = TAU / b.n, ratio = a.n / b.n; b.w = -a.w * ratio; b.a0 = f + Math.PI - (C + 0.5) * pb - (a.a0 - (f - C * pa)) * ratio; turn.push([b.node, b.w, b.a0]); return b; };
      const l = wheel('l', L, 0, { seed: 11 }); l.w = 0.1; l.a0 = 0.2; turn.push([l.node, l.w, l.a0]);
      const ml = mesh(l, wheel('ml', ML, 0, { mat: 'iron', color: STEEL, seed: 4 })), t = mesh(ml, wheel('t', T, 0, { color: RUST, seed: 21 })), mr = mesh(t, wheel('mr', MR, 0, { mat: 'iron', color: STEEL, seed: 8 })), r = mesh(mr, wheel('r', R, 0, { color: BRASS, seed: 15 }));
      const pl = mesh(l, wheel('pl', PL, 0, { color: RUST })), pr = mesh(r, wheel('pr', PR, 0, { color: RUST }));
      const au = wheel('au', AU, 0.02, { color: GOLD, solid: false, spokes: 4, seed: 3 }); turn.push([au.node, r.w * 27 / 8 * 0.8, 0]); // the same way as its neighbour, which no wheel can do
      for (const w of [ML, T, MR, PL, PR, AU]) B.tube('iron', [[w[0], w[1], -0.7, 0.07], [w[0], w[1], 0.13, 0.055]], 6, { color: DARK });
      // the wing: a wheel half through the ceiling, on a long shaft that runs back to the train. On the other side the shaft goes into the heart clock
      for (const [k, mat, c, n, q] of [['r', 'brass', RUST, 25, pr]]) { const [x, y, W] = WINGS[k], z = WINGS.z;
        const node = P.part('w' + k, [x, y, z], b => cog(b, mat, W, n, { th: 0.17, depth: 0.19, spokes: 6, color: c, bolt: 'iron', seg: 26, seed: 30 + n })); turn.push([node, q.w, q.a0]);
        B.tube('iron', [[x, y, 0, 0.055], [x, y, z * 0.5, 0.075], [x, y, z + 0.3, 0.06]], 7, { color: DARK }); for (const zz of [0.9, z - 0.32, z + 0.26]) for (const e of [-1, 1]) B.tube('iron', [[x + e * 0.34, 4.6, zz, 0.045], [x + e * 0.24, y + 0.28, zz, 0.032], [x, y - 0.12, zz, 0.05]], 5, { color: DARK });
        const half = Math.sqrt(Math.max(0.1, W * W - (4.6 - y) ** 2)) + 0.16; B.box('soot', x - half, 4.55, z - 0.17, x + half, 4.6, z + 0.17, { color: [0.12, 0.1, 0.1], skip: 'Y' }); for (const e of [-1, 1]) B.box('oak', x - half - 0.08, 4.5, z + e * 0.23 - 0.06, x + half + 0.05, 4.6, z + e * 0.23 + 0.06, { color: TIM, skip: 'Y' }); }
      { const h = Math.sqrt((rp(22) + 0.1) ** 2 - 0.16) + 0.1; B.box('soot', -h, 4.55, -0.14, h, 4.6, 0.14, { color: [0.12, 0.1, 0.1], skip: 'Y' }); for (const e of [-1, 1]) B.box('oak', -h - 0.06, 4.5, e * 0.2 - 0.05, h + 0.06, 4.6, e * 0.2 + 0.05, { color: TIM, skip: 'Y' }); }
      // behind the biggest wheel the wall is glass, so its spokes go round against the snow
      const [cx, cy] = [L[0], L[1] + 0.12], RW = 1.56, zw = -0.735; B.surf('window', (u, v) => { const a = u * TAU, k = RW * (1 - v); return [cx + Math.cos(a) * k, cy + Math.sin(a) * k, zw]; }, 28, 1, { uv: (u, v) => { const a = u * TAU, k = RW * (1 - v); return [Math.cos(a) * k, RW + Math.sin(a) * k]; }, color: [1.7, 1.7, 1.7] });
      B.tube('iron', Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return [cx + Math.cos(a) * (RW + 0.05), cy + Math.sin(a) * (RW + 0.05), zw + 0.03, 0.09]; }), 5, { color: DARK });
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; B.tube('iron', [[cx + Math.cos(a) * 0.42, cy + Math.sin(a) * 0.42, zw + 0.02, 0.026], [cx + Math.cos(a) * RW, cy + Math.sin(a) * RW, zw + 0.02, 0.026]], 4, { color: DARK }); } B.tube('iron', circle(0.42, 13, cx, cy).concat([[cx + 0.42, cy]]).map(([x, y]) => [x, y, zw + 0.02, 0.026]), 4, { color: DARK });
      for (const [h0, h1, k] of [[cy + 0.7, 0.05, 1.5]]) B.surf('shaft', (u, v) => [cx + (u - 0.5) * (2.3 + v * 1.2) + v * 0.7, h0 + (h1 - h0) * v, zw + 0.1 + 5.2 * k / 1.5 * v], 4, 4, { color: [0.9, 0.9, 0.9], uv: (u, v) => [u, v] });
      P.lamp(cx, cy, zw + 0.3, [0.3, 0.46, 1.0], 2.2, 9, 0, { dir: [0, 0, 1], window: true });
      // and behind the other a dial of milk glass with a lamp still burning at its back, its hours the wrong way round. One cold eye, one warm, and the little stage between them for a mouth
      const [dx, dy] = [R[0], R[1] + 0.12], RD = 1.5, pic = P.paint('ws_backdial', 224, 224, backdial), ring = (r0, z) => Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU; return [dx + Math.cos(a) * r0, dy + Math.sin(a) * r0, z, 0.08]; });
      P.part('dial', [dx, dy, zw], b => b.surf('glowPaint', (u, v) => { const a = u * TAU, k = RD * (1 - v); return [Math.cos(a) * k, Math.sin(a) * k, 0]; }, 26, 1, { uv: (u, v) => { const a = u * TAU, k = 0.49 * (1 - v); return [pic[0] + (pic[2] - pic[0]) * (0.5 + Math.cos(a) * k), pic[1] + (pic[3] - pic[1]) * (0.5 + Math.sin(a) * k)]; } })); B.tube('iron', ring(RD + 0.04, zw + 0.03), 5, { color: DARK });
      P.lamp(dx, dy, zw + 0.45, [1, 0.58, 0.26], 1.7, 6, 0); P.halo(dx, dy, zw + 0.3, 4.2, 'base', 0.22);
      // a caged lamp on the end of the long shaft: the wing is lit from its own middle, like scenery
      const cage = (x, y, z, from, k, r, dims) => { B.tube('iron', from, 4, { color: DARK }); B.lathe('iron', x, y, z, [[0.1, -0.02], [0.11, 0.02]], 6, { color: DARK }); P.part(dims, [x, y, z], b => b.lathe('glowA', 0, 0, 0, [[0.07, 0.02], [0.085, 0.12], [0.06, 0.24]], 6, { color: [1.7, 0.95, 0.4] })); if (dims) bulbs.push(P.parts[dims]); B.lathe('iron', x, y, z, [[0.12, 0.24], [0.05, 0.31], [0.02, 0.36]], 6, { color: DARK }); P.halo(x, y + 0.13, z, 1.5, 'base', 0.5); P.lamp(x, y + 0.2, z + k[1], [1, 0.6, 0.3], k[0], r, 0); };
      for (const [x, y] of [WINGS.r]) { const z = WINGS.z + 0.42; cage(x, y - 0.62, z, [[x, y, WINGS.z + 0.28, 0.03], [x, y - 0.05, z, 0.02], [x, y - 0.32, z, 0.014]], [2.4, 0.75], 5); }
      // and two over the screen, so the wheels between the eyes are never quite lost
      for (const x of [-2.15, 2.15]) cage(x, 3.35, 0.95, [[x, 4.6, 0.95, 0.02], [x, 3.66, 0.95, 0.014]], [2.1, 0.35], 4.2, x < 0 ? 'bulbl' : 'bulbr');
    });
    let a = 0, v = 1, film = 0; P.update(S => { film += ((S.puz.film?.run ? 1 : 0) - film) * (S.snap ? 1 : Math.min(1, S.dt * 1.2)); const k = 0.62 * (1 - 0.8 * film); P.parts.dial.tint(k, k, k); for (const b of bulbs) { const q = 1 - 0.93 * film; b.tint(q, q, q); } // the lamp behind the dial sinks while the picture is on
      const go = S.flags.let_go || S.flags.morning ? 2.2 : 1; v += (go - v) * Math.min(1, S.dt * 0.4); a += v * S.dt; for (const [n, w, a0] of turn) n.rotation.z = a0 + a * w; });
  },
};
