// The front door: two stone children asleep on their feet, holding up the promise cut over it. They sleep while you watch them.
import { write } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { TAU, clamp, mix, lump, inWorld } from './grounds_kit.js';
import { shiftAt } from './entry_kit.js';
const T = WORLD_TEXT.door, Z = 16.38, STONE = (k = 1) => p => { const q = k * (0.62 + 0.55 * lump(p[0] * 5, p[1] * 4, p[2] * 5)); return [0.5 * q, 0.52 * q, 0.62 * q]; };

function sleeper(P, s) { // s: -1 left of the door, 1 right. Origin at the bracket, facing +Z, about 1.5 m tall to the palms
  const B = P.B, X = s * 1.55, Y = 1.86; B.at({ x: X, y: Y, z: Z }, () => {
    B.lathe('stone', 0, -0.3, 0.02, [[0, 0], [0.05, 0.02], [0.07, 0.1], [0.13, 0.17], [0.15, 0.24], [0.21, 0.27], [0.21, 0.31], [0, 0.31]], 12, { color: STONE() });
    for (const e of [-1, 1]) B.pillow('stone', e * 0.06, 0.045, 0.1 + 0.02 * e * s, 0.075, 0.07, 0.17, { e: 0.9, nu: 7, nv: 4, color: STONE(1.1) }); // bare feet
    B.surf('stone', (u, v) => { const a = u * TAU, fold = 1 + (0.1 * Math.sin(a * 6 + s) + 0.05 * Math.sin(a * 11)) * (1 - v), r = mix(0.205, 0.1, v ** 0.8) * fold + 0.02 * Math.sin(v * 9) * (1 - v); return [Math.sin(a) * r + 0.03 * s * Math.sin(v * 3), 0.07 + v * 0.74, 0.03 + Math.cos(a) * r * 0.8]; }, 26, 9, { color: p => STONE(0.7 + 0.5 * clamp((p[1]) / 0.6))(p) }); // nightgown
    B.lathe('stone', 0.004 * s, 0.76, 0.03, [[0.1, 0], [0.115, 0.03], [0.06, 0.07], [0.045, 0.12]], 12, { color: STONE(1.1) });
    for (const e of [-1, 1]) { B.tube('stone', [[e * 0.09, 0.79, 0.03, 0.05], [e * 0.2, 0.9, 0.06, 0.043], [e * 0.215, 1.16, 0.08, 0.034], [e * 0.19, 1.42, 0.08, 0.027]], 8, { color: STONE(1.05) }); B.pillow('stone', e * 0.19, 1.485, 0.09, 0.12, 0.05, 0.15, { e: 0.9, nu: 7, nv: 4, color: STONE(1.15) }); B.surf('stone', (u, v) => { const a = u * TAU, r = mix(0.052, 0.085, v) * (1 + 0.1 * Math.sin(a * 5)); return [e * (0.185 + 0.03 * v) + Math.sin(a) * r, 0.9 + (1 - v) * 0.24 - 0.02, 0.07 + Math.cos(a) * r]; }, 12, 2, { color: STONE(0.95) }); }
  });
  const head = P.part('head' + s, [X, Y + 0.89, Z + 0.05], b => { // chin on chest, a round heavy forehead
    b.pillow('stone', 0, 0.15, 0, 0.27, 0.33, 0.28, { e: 1, nu: 16, nv: 12, color: STONE(1.15), f: ([x, y, z]) => { const f = z > 0 ? 1 : 0, ex = Math.exp(-(((Math.abs(x) - 0.052) / 0.035) ** 2) - ((y - 0.135) / 0.03) ** 2); return [x * (y < 0.1 ? 0.86 : 1.04), y, z + f * (0.022 * Math.exp(-((x / 0.02) ** 2) - ((y - 0.095) / 0.035) ** 2) - 0.016 * ex)]; } });
    b.surf('stone', (u, v) => { const a = mix(0.72, TAU - 0.72, u), r = 0.152 + 0.008 * Math.sin(a * 13) + 0.02 * v; return [Math.sin(a) * r, 0.3 - v * 0.23 + 0.02 * Math.cos(a * 2), Math.cos(a) * r]; }, 24, 4, { color: STONE(0.8) }); b.pillow('stone', 0, 0.29, -0.01, 0.31, 0.11, 0.31, { e: 1, nu: 14, nv: 5, color: STONE(0.85) }); // bobbed hair
    b.tube('soot', [[-0.022, 0.05, 0.127, 0.003], [0, 0.047, 0.132, 0.004], [0.022, 0.05, 0.127, 0.003]], 3, { color: [0.1, 0.1, 0.13] });
  }); head.rotation.x = 0.42; head.rotation.z = -0.12 * s;
  const lids = P.part('lids' + s, [0, 0, 0], b => { for (const e of [-1, 1]) b.tube('soot', [-1, -0.4, 0.4, 1].map(t => [e * 0.053 + t * 0.026, 0.131 - 0.009 * (1 - t * t), 0.131 - 0.006 * t * t - (t * e > 0 ? 0.008 : 0), 0.0034]), 3, { color: [0.08, 0.08, 0.1] }); }), open = P.part('open' + s, [0, 0, 0], b => { for (const e of [-1, 1]) { b.pillow('soot', e * 0.053, 0.137, 0.122, 0.05, 0.05, 0.02, { e: 1, nu: 8, nv: 5, color: [0.02, 0.02, 0.03] }); b.pillow('glowA', e * 0.053, 0.139, 0.133, 0.009, 0.009, 0.006, { e: 1, nu: 5, nv: 3, color: [0.5, 0.7, 1.0] }); } }, { hidden: true });
  head.add(lids); head.add(open); return { head, lids, open, X, Y: Y + 1, s };
}
export default {
  yd_doorway(P) {
    const words = P.paint('door_words', 400, 44, (g, W, H) => { g.clearRect(0, 0, W, H); for (const [dx, dy, c] of [[0.8, 1.4, 'rgba(196,206,232,.5)'], [0, 0, 'rgba(8,9,16,.92)']]) { write(g, T.lintel, W / 2 + dx, 25 + dy, 20, { align: 'center', width: 3, wobble: 0.12, color: c }); write(g, T.small, W / 2 + dx, 39 + dy, 8.5, { align: 'center', width: 1.3, wobble: 0.15, color: c }); } });
    inWorld(P, () => {
      const B = P.B, kids = [-1, 1].map(s => sleeper(P, s));
      B.card('decal', words, 0, 3.59, 16.4 + 0.085, 3.5, 0.36, { flip: true }); // cut into the lintel; you read the small line only when you are close
      B.surf('stone', (u, v) => { const x = mix(-2.08, 2.08, u), a = v * Math.PI * 0.5; return [x, 3.78 + 0.13 * Math.sin(a), 16.52 + 0.1 * Math.cos(a) * 1]; }, 16, 4, { color: STONE(0.9) }); B.surf('snow', (u, v) => { const x = mix(-2.1, 2.1, u), h = 0.09 + 0.05 * lump(x * 2, 0, 1); return [x, 3.9 + h * Math.sin(v * Math.PI * 0.5) * 1.1, 16.66 - 0.45 * v - 0.03 * Math.sin(x * 5)]; }, 26, 4);
      const place = n => kids.forEach(k => { const up = n >= (k.s < 0 ? 1 : 2); k.lids.visible = !up; k.open.visible = up; k.head.rotation.x = up ? 0.3 : 0.42; k.head.rotation.y = n >= 3 ? -0.5 * k.s : 0; k.head.rotation.z = up ? 0 : -0.12 * k.s; });
      shiftAt(P, kids.map(k => [k.X, k.Y, Z, 0.5]), place);
    });
  },
};
