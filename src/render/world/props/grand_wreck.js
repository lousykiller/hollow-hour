// The great chandelier of the ballroom, where it landed a hundred years ago: three crowns and a skirt of glass as tall as two children, one rim driven through the parquet.
// Its chain still hangs from the ceiling with nothing on the end. Faces under it are cut flat, so every one of them takes the moon on its own.
import { TAU, clamp, mix } from './grand_kit.js';
import { cross, norm, sub } from '../geo.js';
const OLD = [1.15, 1.0, 0.8], BLACK = [0.5, 0.36, 0.34], BONE = [0.82, 0.76, 0.64], MOONS = [norm([-0.6, 0.55, 0.45]), norm([0.85, 0.5, 0.05])]; // through the window behind it, and back off the floor in front
const RIM = 1.62, UP = 0.72, TILT = 24; // the big ring: how wide, how far up the stem, how far it leans (toward +Z)
const K = 1.45; // everything in here is drawn at the size of a parlor chandelier, and this was not one

/** One flat cut face, wound to look away from `from`. Those that catch the moon shine a little by themselves: past four metres nothing else in this room does. */
function face(B, P, pts, from, dull = 1) {
  let n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))); if (!n) return; const m = pts.reduce((a, p) => a.map((v, k) => v + p[k] / pts.length), [0, 0, 0]), o = sub(m, from); if (n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0) { n = n.map(v => -v); pts = pts.slice().reverse(); }
  const w = B.m ? norm([0, 1, 2].map(r => B.m.nm.elements[r] * n[0] + B.m.nm.elements[r + 3] * n[1] + B.m.nm.elements[r + 6] * n[2])) : n, lit = Math.max(0, ...MOONS.map(L => w[0] * L[0] + w[1] * L[1] + w[2] * L[2])), q = P.rnd(), k = (lit ** 2 * (0.4 + 0.95 * q) + (q > 0.93 ? 0.4 : 0)) * dull, shine = k > 0.36;
  const c = shine ? [0.12 * k, 0.2 * k, 0.34 * k] : [0.86, 1.02, 1.24].map(v => v * dull * (0.55 + 0.75 * lit + 0.25 * q)), b = B.bucket(shine ? 'glowA' : 'porcelain'), st = b.ri.length; for (const p of pts) B.vert(b, p, n, p[0] + p[2], p[1], c); for (let i = 1; i < pts.length - 1; i++) b.idx.push(st, st + i, st + i + 1);
}
/** A cut stone round a vertical axis: profile [[r, y], ...], n sides, every face flat. */
export function gem(B, P, x, y, z, prof, n, o = {}) {
  const at = (r, h, i) => { const a = (i + (o.turn || 0)) / n * TAU; return [x + Math.sin(a) * r, y + h, z + Math.cos(a) * r]; };
  for (let k = 0; k < prof.length - 1; k++) { const [r0, h0] = prof[k], [r1, h1] = prof[k + 1]; for (let i = 0; i < n; i++) face(B, P, r0 < 0.001 ? [at(0, h0, i), at(r1, h1, i + 1), at(r1, h1, i)] : r1 < 0.001 ? [at(r0, h0, i), at(r0, h0, i + 1), at(0, h1, i)] : [at(r0, h0, i), at(r0, h0, i + 1), at(r1, h1, i + 1), at(r1, h1, i)], [x, y + (h0 + h1) / 2 + (r1 - r0) * (h1 > h0 ? 0.3 : -0.3), z], o.dull ?? 1); }
}
const DROP = s => [[0, -1.6 * s], [0.36 * s, -0.95 * s], [0.2 * s, -0.2 * s], [0, 0]]; // a pear, hanging from its tip
/** A curtain of long cut lances from ring a [r, h] down to ring b, row over row, each with one bright side and one dark. sag pulls it in like a tent, minus swells it like a bowl. */
function skirt(B, P, [ra, ha], [rb, hb], n, rows, sag, o = {}) {
  const p = (i, t, out = 0) => { const a = i / n * TAU, s = Math.sin(Math.min(1, t) * Math.PI), r = mix(ra, rb, t) - sag * s + out; return [Math.sin(a) * r, mix(ha, hb, t) - Math.abs(sag) * 0.35 * s, Math.cos(a) * r]; };
  const N = Math.ceil(n / 2); B.surf('velvet', (u, v) => p(-u * n, (1 - v) * 0.93, -0.05), N, 3, { color: [0.05, 0.075, 0.14] });
  for (let k = rows - 1; k >= 0; k--) for (let i = 0; i < n; i++) { if (o.torn && o.torn(i, k)) continue; const lift = 0.02 * (rows - k), t0 = Math.max(0, k / rows - 0.05), t1 = (k + 1) / rows + 0.05 * Math.sin(i * 2.4 + k) + 0.03, j = i + (k % 2) * 0.5, L = p(j - 0.5, t0, lift), R = p(j + 0.5, t0, lift), L2 = p(j - 0.42, mix(t0, t1, 0.62), lift), R2 = p(j + 0.42, mix(t0, t1, 0.62), lift), M = p(j, t0, lift + 0.05), M2 = p(j, mix(t0, t1, 0.62), lift + 0.07), E = p(j, t1, lift + 0.01), from = [0, M[1] + (o.under ? 0.5 : -0.3), 0];
    face(B, P, [L, L2, M2, M], from); face(B, P, [M, M2, R2, R], from, 0.5); face(B, P, [L2, E, M2], from, 0.85); face(B, P, [M2, E, R2], from, 0.35); }
}
/** A chain of hand-made links running down from (0,0,0). */
function chain(b, n, s, color) { for (let i = 0; i < n; i++) b.at({ y: -i * s * 0.78, ry: i * 90 + 10 * Math.sin(i * 2.3), rz: 4 * Math.sin(i * 1.7) }, () => { const w = s * 0.27, pts = [[0, 0], [w, -s * 0.2], [w, -s * 0.8], [0, -s], [-w, -s * 0.8], [-w, -s * 0.2], [0, 0]]; b.tube('iron', pts.map(([x, y]) => [x, y, 0, s * 0.085]), 3, { color }); }); }

const props = {
  fallenlight(P) {
    const { B } = P, D = Math.PI / 180, S = Math.sin(TILT * D), C = Math.cos(TILT * D), pz = -0.3, wp = (r, h, a) => { const x = Math.sin(a) * r, z = Math.cos(a) * r; return [x, h * C - z * S, pz + h * S + z * C]; }; // a point on the leaning thing, in the room
    const cup = [], sway = [], top = wp(0, 3.0, 0); B.at({ s: K }, () => {
    // the hole it made: a black bite, cracks running out of it, and boards stood on end like teeth
    const crack = P.paint('g_crack', 128, 128, (g, W) => { g.lineCap = 'round'; const c = W / 2; let q = 7; const R = () => (q = q * 16807 % 2147483647) / 2147483647; g.strokeStyle = 'rgba(8,5,8,.9)'; for (let i = 0; i < 17; i++) { let a = i / 17 * TAU + R() * 0.3, x = c, y = c; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); const n = 4 + Math.floor(R() * 4); for (let k = 0; k < n; k++) { a += (R() - 0.5) * 0.9; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); } const r = g.createRadialGradient(c, c, 6, c, c, 46); r.addColorStop(0, 'rgba(5,3,7,.95)'); r.addColorStop(0.55, 'rgba(5,3,7,.7)'); r.addColorStop(1, 'rgba(5,3,7,0)'); g.fillStyle = r; g.fillRect(0, 0, W, W); });
    B.surf('decal', (u, v) => [(u - 0.5) * 4.6, 0.013, 1.0 + (0.5 - v) * 2.9], 1, 1, { uv: (u, v) => [mix(crack[0], crack[2], u), mix(crack[1], crack[3], v)] });
    for (let i = 0; i < 11; i++) { const a = (i - 5) * 0.2 + P.rnd(-0.05, 0.05), L = P.rnd(0.4, 0.8) * (1 - Math.abs(i - 5) * 0.06), w = P.rnd(0.055, 0.075), k = P.rnd(0.7, 1.15), e = P.rnd(-0.5, 0.5) * w; B.at({ x: Math.sin(a) * 1.72, y: -0.03, z: pz + UP * S + Math.cos(a) * RIM * C + 0.02, ry: a * 57.3 + P.rnd(-16, 16), rx: P.rnd(18, 62), rz: P.rnd(-14, 14) }, () => B.cut('oak', [[-w, 0], [w, 0], [w * 0.9, L * 0.72], [w * 0.35, L * 0.8], [e, L], [-w * 0.2, L * 0.7], [-w * 0.75, L * 0.86], [-w, L * 0.6]], -0.014, 0.014, { color: p => { const q = k * (p[1] > L * 0.62 ? 1.5 : 0.8); return [1.1 * q, 0.82 * q, 0.58 * q]; } })); }
    B.at({ z: pz, rx: TILT }, () => {
      const col = p => OLD.map(q => q * (0.55 + 0.5 * clamp(p[1] / 2.2)));
      // the stem, and a crowned ring at every tier. The rings are flat bands, bent where the floor bent them
      B.lathe('iron', 0, 0, 0, [[0.1, 0.35], [0.2, 0.62], [0.09, 0.9], [0.07, 1.3], [0.15, 1.6], [0.06, 1.8], [0.05, 2.35], [0.13, 2.6], [0.05, 2.78], [0.09, 2.9], [0.02, 3.0]], 8, { color: col });
      const band = (r, h, tall, thick, n, leaf) => { const rr = a => r * (1 - 0.035 * Math.max(0, Math.cos(a)) ** 6 * (r > 1.2 ? 1 : 0)), at = (u, q, y) => { const a = u * TAU, k = rr(a) + q; return [Math.sin(a) * k, h + y + 0.015 * Math.sin(a * 5), Math.cos(a) * k]; };
        const N = n * 2; B.surf('iron', (u, v) => at(u, 0, (v - 0.5) * tall), N, 1, { color: col }); B.surf('iron', (u, v) => at(-u, -thick, (v - 0.5) * tall), N, 1, { color: OLD.map(q => q * 0.35) }); B.surf('glowA', (u, v) => at(u, -thick * v, tall / 2), N, 1, { color: p => { const k = 0.45 + 0.4 * Math.sin(p[0] * 9 + p[2] * 7); return [0.05 * k, 0.085 * k, 0.15 * k]; } });
        for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, w = leaf * 0.36, l = leaf * (i % 3 === 1 ? 0.7 : 1); B.at({ x: Math.sin(a) * (rr(a) - 0.01), y: h + tall / 2 - 0.02, z: Math.cos(a) * (rr(a) - 0.01), ry: a * 57.3, rx: -12 + (i * 7 % 5) * 5, rz: (i * 11 % 7 - 3) * 3 }, () => B.cut('iron', [[-w * 0.45, 0], [w * 0.45, 0], [w, l * 0.45], [w * 0.3, l * 0.5], [0, l], [-w * 0.3, l * 0.5], [-w, l * 0.45]], -0.012, 0.012, { color: OLD.map(q => q * 1.15) })); } }; // a crown of leaves
      band(RIM, UP, 0.17, 0.06, 14, 0.3); band(0.98, 1.72, 0.12, 0.05, 9, 0.22); band(0.46, 2.5, 0.09, 0.04, 6, 0.2);
      // the glass: a tent from crown to crown, and the bowl under the big ring with its bottom through the floor
      skirt(B, P, [0.4, 2.46], [0.96, 1.78], 16, 1, 0.1); skirt(B, P, [0.9, 1.66], [RIM - 0.07, UP + 0.08], 26, 2, 0.2, { torn: (i, k) => k === 1 && [6, 7, 8, 17, 21].includes(i) || i === 7 });
      skirt(B, P, [RIM - 0.06, UP - 0.1], [0.45, UP - 0.78], 22, 1, -0.22, { under: 1, torn: i => Math.cos(i / 22 * TAU) > 0.45 });
    });
    // candle arms: iron necks that swing out and up from the ring, the candles straight up as candles are. Two never noticed
    const arm = (r, h, a, out, up, i, k = 1) => { const q = wp(r, h, a), s = Math.sin(a), c = Math.cos(a), low = q[1] < 0.3, p = [q[0] + s * out, low ? Math.max(0.05, q[1] + 0.1) : q[1] + up, q[2] + c * out]; B.tube('iron', [[...q, 0.036 * k], [q[0] + s * out * 0.55, q[1] - 0.12 * k + (low ? 0.14 : 0), q[2] + c * out * 0.55, 0.032 * k], [q[0] + s * out * 1.12, q[1] + (p[1] - q[1]) * 0.42, q[2] + c * out * 1.12, 0.026 * k], [...p, 0.022 * k]], 5, { color: OLD }); if (low) return null;
      B.lathe('iron', ...p, [[0.02, 0], [0.12 * k, 0.045], [0.125 * k, 0.07], [0.04, 0.06]], 7, { color: OLD }); const L = [0.3, 0.2, 0.36, 0, 0.26][i % 5] * k; if (L) B.at({ x: p[0], y: p[1] + 0.05, z: p[2], rz: (i * 7 % 5 - 2) * 4 }, () => B.lathe('porcelain', 0, 0, 0, [[0.055 * k, 0], [0.046 * k, 0.05], [0.042 * k, L], [0, L]], 6, { color: BONE })); return [p[0], p[1] + 0.05 + L, p[2]]; };
    for (let i = 0; i < 9; i++) cup.push(arm(RIM, UP, (i + 0.25) / 9 * TAU, 0.34, 0.42, i)); for (let i = 0; i < 6; i++) arm(0.98, 1.72, (i + 0.6) / 6 * TAU, 0.24, 0.3, i + 2, 0.8);
    for (const i of [4, 6]) if (cup[i]) P.flame(cup[i][0], cup[i][1] + 0.07, cup[i][2], 0.16); const f = cup[4]; P.halo(f[0], f[1] + 0.08, f[2], 1.4, 'base', 0.45); P.lamp(f[0], f[1] + 0.35, f[2] - 0.2, [1, 0.62, 0.3], 1.5, 6.5, 0, { flick: true });
    // pears of glass under the raised side, plumb, whatever the ring does. Five of them still swing
    for (let i = 0; i < 20; i++) { const a = (i + 0.5) / 20 * TAU, p = wp(RIM - 0.02, UP - 0.09, a), s = Math.min(0.24, (p[1] - 0.04) / 1.75) * (i % 3 ? 0.86 : 1); if (s < 0.08) continue; if (i % 3 === 1 && s > 0.15 && sway.length < 5) sway.push(P.part('drop' + sway.length, p, b => { b.tube('iron', [[0, 0.02, 0, 0.006], [0, -0.03, 0, 0.006]], 3); gem(b, P, 0, -0.03, 0, DROP(s), 5); })); else gem(B, P, ...p, DROP(s), 5, { turn: i * 0.3 }); }
    // what came off: cut stones and slivers thrown out across the floor from the bite
    for (let i = 0; i < 13; i++) { const a = P.rnd(-1.5, 1.5), r = 1.9 + 0.85 * P.rnd() ** 1.5, s = P.rnd(0.07, 0.15); B.at({ x: Math.sin(a) * r, y: s * 0.34, z: Math.cos(a) * r - 0.1, ry: P.rnd(0, 360), rx: 84 }, () => gem(B, P, 0, s * 0.8, 0, DROP(s), 5)); }
    for (let i = 0; i < 22; i++) { const a = P.rnd(-2.2, 2.2), r = 1.75 + 1.2 * P.rnd(), s = P.rnd(0.03, 0.09), k = P.rnd(0, 6), x = Math.sin(a) * r, z = Math.cos(a) * r - 0.1; face(B, P, [[x, 0.018, z], [x + Math.cos(k) * s, 0.026, z + Math.sin(k) * s], [x + Math.sin(k) * s * 0.6, 0.03, z - Math.cos(k) * s * 0.6]], [x, -1, z]); }
    // further out: a burst of stones and slivers, thinner the further they flew, one arm with its candle, and a length of the smallest crown
    for (let i = 0; i < 26; i++) { const a = P.rnd(0, TAU), r = 2.1 + 1.5 * P.rnd() ** 1.4, s = P.rnd(0.06, 0.17), x = Math.sin(a) * r, z = Math.cos(a) * r; if (i % 3 === 0) B.at({ x, y: s * 0.34, z, ry: P.rnd(0, 360), rx: 84 }, () => gem(B, P, 0, s * 0.8, 0, DROP(s), 5)); else { const k = P.rnd(0, 6), l = s * 1.5; face(B, P, [[x, 0.012, z], [x + Math.cos(k) * l, 0.02, z + Math.sin(k) * l], [x + Math.cos(k + 0.5) * l * 0.8, 0.05, z + Math.sin(k + 0.5) * l * 0.8]], [x, -1, z]); } }
    for (const [x, z, r] of [[-2.55, 0.7, 60], [1.5, 2.45, -40]]) B.at({ x, z, ry: r, y: 0.05 }, () => { B.tube('iron', [[-0.35, 0, 0, 0.035], [-0.1, 0.02, 0.13, 0.032], [0.18, 0.03, 0.08, 0.026], [0.3, 0.05, 0, 0.022]], 5, { color: OLD }); B.at({ x: 0.31, y: 0.06, rz: -84 }, () => { B.lathe('iron', 0, 0, 0, [[0.02, 0], [0.12, 0.045], [0.125, 0.07], [0.04, 0.06]], 7, { color: OLD }); B.lathe('porcelain', 0, 0.05, 0, [[0.055, 0], [0.046, 0.05], [0.042, 0.3], [0, 0.3]], 6, { color: BONE }); }); });
    // the boards all round it, heaved up out of the floor in a ring, points outward
    for (let i = 0; i < 20; i++) { const a = (i + P.rnd(0, 0.6)) / 20 * TAU; if (Math.cos(a) > 0.62) continue; const L = P.rnd(0.35, 0.7), w = P.rnd(0.06, 0.09), k = P.rnd(0.65, 1.05); B.at({ x: Math.sin(a) * 1.42, y: 0.01, z: pz + 0.15 + Math.cos(a) * 1.42, ry: a * 57.3 + P.rnd(-14, 14), rx: P.rnd(66, 84), rz: P.rnd(-10, 10) }, () => B.cut('oak', [[-w, 0], [w, 0], [w, L * 0.8], [w * 0.3, L], [-w * 0.3, L * 0.84], [-w, L * 0.93]], -0.016, 0.016, { color: [1.1 * k, 0.8 * k, 0.55 * k] })); }
    // the chain: a tail lying over the shoulder of the glass, and four metres of it still hanging from the ceiling, turning a little
    B.at({ x: top[0], y: top[1] + 0.02, z: top[2], rx: -28, rz: 24 }, () => chain(B, 3, 0.24, BLACK)); B.tube('iron', Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU; return [top[0] + Math.sin(a) * 0.1, top[1] + 0.07 + Math.cos(a) * 0.1, top[2], 0.02]; }), 4, { color: BLACK });
    });
    const hang = P.part('hang', [0.5, 8.42, 0], b => { chain(b, 17, 0.25, BLACK); b.at({ y: -17 * 0.195 - 0.02, rz: 22 }, () => b.tube('iron', [[0, 0.03, 0, 0.022], [0.07, -0.05, 0, 0.022], [0.075, -0.2, 0, 0.022], [0.14, -0.27, 0.02, 0.01]], 4, { color: BLACK })); }); // the last link, pulled open
    // the moon finds it: the window behind it throws its light a little harder here than anywhere else in the room
    const wx = 28.8 - P.pos[0]; for (const [y0, y1, w0, w1, k] of [[6.6, 2.0, 1.6, 3.4, 2.1], [5.2, 0.1, 1.8, 4.2, 1.5]]) B.surf('shaft', (u, v) => [mix(wx, -1.3, v), mix(y0, y1, v), (u - 0.5) * mix(w0, w1, v)], 3, 4, { color: [k, k, k], uv: (u, v) => [u, v > 0.9 ? 1 : 0.07 + v * 0.75] });
    P.lamp(1.6, 5.2, -0.7, [0.4, 0.58, 1], 4.6, 8.5, 0);
    let kick = 0, next = 6; // now and then something slips, and all the glass shivers
    P.update(S2 => {
      if (S2.t > next) { next = S2.t + 7 + (Math.floor(S2.t * 7) % 9); if (!S2.snap) { kick = 1; const p = cup[6] || top, e = P.pos; for (let i = 0; i < 3; i++) S2.emit(e[0] + p[0] * K * 0.8, 1.6, e[2] + p[2] * K * 0.8, { vy: -0.4, vx: 0.2 * (i - 1), life: 0.9, size: 0.03, grow: 0, alpha: 0.7, color: [0.8, 0.95, 1.2] }); } } kick *= Math.exp(-S2.dt * 0.9);
      sway.forEach((d, i) => { d.rotation.z = Math.sin(S2.t * (2.6 + i * 0.35) + i) * (0.05 + 0.3 * kick); d.rotation.x = Math.sin(S2.t * (2.2 + i * 0.3) + i * 2) * (0.04 + 0.24 * kick); });
      hang.rotation.z = 0.028 * Math.sin(S2.t * 0.9); hang.rotation.x = 0.022 * Math.sin(S2.t * 0.74 + 1); hang.rotation.y = 0.3 * Math.sin(S2.t * 0.23);
    });
  },
};
props.fallenlight.noContact = true;
export default props;
