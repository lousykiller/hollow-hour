// The drive, up close: the carol singers of 1931 (four, all snow), a hundred years of milk, and tracks that change behind your back.
import { write } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { inWorld, snowHeight, lump, rng, bush } from './grounds_kit.js';
import { print } from './grounds_life.js';
import { mul, arc, clamp, shiftAt } from './entry_kit.js';

const T = WORLD_TEXT.entry, HOLE = [0.16, 0.17, 0.26], PACK = [0.4, 0.45, 0.56];
/** One singer, packed by hand from snow: no legs, a long neck, thumb holes for eyes. Origin on the ground, facing -Z. Returns { all, head, mouth }. */
function singer(P, i) {
  const h = [1.28, 1.06, 1.18, 0.9][i], scarf = [[0.17, 0.02, 0.03], [0.06, 0.12, 0.075], [0.07, 0.1, 0.22], [0.34, 0.2, 0.05]][i], out = {}, wob = i * 1.7;
  const c = p => { const k = 0.66 + 0.5 * lump(p[0] * 5 + i, p[1] * 5, p[2] * 5) - 0.16 * clamp(0.3 - p[1], 0, 0.3); return mul(PACK, k); };
  out.all = P.part('singer' + i, [0, 0, 0], b => {
    const sy = h - 0.3, ring = [[0.27, -0.12], [0.25, 0.04], [0.19, 0.3 * sy], [0.15, 0.62 * sy], [0.165, 0.84 * sy], [0.13, 0.95 * sy], [0.055, sy], [0.05, sy + 0.1]];
    b.surf('snow', (u, v) => { const a = u * 6.283, f = v * (ring.length - 1), k = Math.min(ring.length - 2, Math.floor(f)), t = f - k, r = (ring[k][0] + (ring[k + 1][0] - ring[k][0]) * t) * (1 + 0.1 * Math.sin(a * 3 + wob + f) + 0.05 * Math.sin(a * 5 - f * 2)), y = ring[k][1] + (ring[k + 1][1] - ring[k][1]) * t; return [Math.sin(a) * r + 0.03 * Math.sin(y * 4 + wob), y, Math.cos(a) * r * 0.9]; }, 13, 14, { color: c });
    for (const s of [-1, 1]) b.tube('snow', [[s * 0.13, sy * 0.86, 0, 0.055], [s * 0.21, sy * 0.66, -0.07, 0.048], [s * 0.085, sy * 0.7, -0.2, 0.036]], 7, { color: c });
    b.at({ y: sy * 0.72, z: -0.235, rx: 32, rz: 3 * (i - 1) }, () => { b.bevel('parchment', -0.11, -0.075, -0.004, 0.11, 0.075, 0.004, 0.002, { color: [0.4, 0.38, 0.33] }); for (let k = 0; k < 4; k++) b.box('soot', -0.09, -0.05 + k * 0.03, 0.0045, 0.09, -0.047 + k * 0.03, 0.005, { skip: 'xXyYz' }); });
    b.tube('linen', arc(9, t => { const a = t * 6.283; return [Math.sin(a) * 0.075, sy + 0.012 + 0.012 * Math.sin(a * 2), Math.cos(a) * 0.075, 0.03]; }), 5, { color: scarf }); b.tube('linen', [[0.05, sy, -0.07, 0.03], [0.085, sy - 0.14, -0.15, 0.03], [0.07, sy - 0.3, -0.145, 0.024]], 5, { color: mul(scarf, 0.8) });
    out.head = P.part('singerhead' + i, [0, sy + 0.08, 0], q => {
      q.pillow('snow', 0, 0.11, 0, 0.21, 0.27, 0.215, { e: 0.95, nu: 13, nv: 9, color: c, f: p => { const t = clamp((0.09 - p[1]) / 0.1); return [p[0] * (1 - 0.32 * t) + 0.012 * Math.sin(p[1] * 21 + wob), p[1], p[2]]; } });
      for (const s of [-1, 1]) { q.pillow('soot', s * 0.044, 0.142, -0.088, 0.046, 0.052 + 0.01 * (i & 1), 0.03, { e: 1, nu: 8, nv: 5, color: HOLE }); q.pillow('snow', s * 0.048, 0.178, -0.092, 0.07, 0.022, 0.035, { e: 0.9, nu: 7, nv: 4, color: PACK }); }
      q.tube('bark', [[0, 0.1, -0.1, 0.011], [0.006, 0.095, -0.165, 0.004]], 5, { color: [0.3, 0.2, 0.14] });
      if (i === 0) q.at({ y: 0.235, rz: -9 }, () => { q.lathe('velvet', 0, 0, 0, [[0.16, 0], [0.165, 0.012], [0.095, 0.016], [0.09, 0.16], [0.1, 0.2], [0, 0.205]], 11, { color: [0.05, 0.05, 0.07] }); q.pillow('snow', 0, 0.21, 0, 0.17, 0.05, 0.17, { e: 0.9, nu: 8, nv: 3, color: PACK }); });
      else if (i === 2) q.pillow('linen', 0, 0.215, 0.01, 0.235, 0.14, 0.235, { e: 0.8, nu: 10, nv: 5, color: [0.16, 0.05, 0.05] }); else q.pillow('snow', 0, 0.24, 0.01, 0.15, 0.06, 0.15, { e: 0.9, nu: 8, nv: 3, color: PACK });
      out.mouth = P.part('singermouth' + i, [0, 0.058, -0.086], m => { m.pillow('soot', 0, 0, 0, 0.052, 0.068, 0.03, { e: 1, nu: 9, nv: 6, color: HOLE }); m.tube('porcelain', [[0.018, 0.028, -0.012, 0.005], [0.018, 0.0, -0.013, 0.001]], 4, { color: [0.4, 0.5, 0.65] }); });
    });
  });
  return out;
}
// Where the four stand: [x, z, the way they face]. Each shift of the yard they are nearer. Always beside something solid or well off the drive, so nobody's way is blocked.
const ROW = [
  [[-12.7, 30.2, 100], [-12.4, 31.1, 92], [-12.9, 32.0, 84], [-12.3, 32.7, 88]], // by the far wall, backs turned, like children sent to the corner
  [[-5.5, 30.6, 250], [-6.1, 31.4, 262], [-5.7, 32.3, 270], [-6.6, 30.0, 248]],
  [[-4.6, 27.4, 232], [4.65, 30.6, 108], [-4.8, 23.6, 236], [4.8, 23.0, 122]],
  [[-2.02, 16.72, 180], [-3.2, 16.72, 190], [3.25, 16.72, 172], [2.85, 18.66, 150]], // under the porch, against the wall, all looking down the drive at you
];
export default {
  /** "Carol singers (4)", 1931. They came to the door to sing, and nobody has told them they can stop. */
  yd_singers(P) {
    inWorld(P, () => {
      const kids = [0, 1, 2, 3].map(i => singer(P, i)), spots = ROW.flat().map(([x, z]) => [x, 0.8, z, 0.9]);
      let n = 0; const place = v => { n = Math.min(3, v); kids.forEach((k, i) => { const [x, z, a] = ROW[n][i], porch = z < 19; k.all.position.set(x, porch ? 0.0 : snowHeight(x, z), z); k.all.rotation.y = a * Math.PI / 180; k.all.rotation.z = 0.05 * Math.sin(i * 2.6 + n); k.head.rotation.set(n === 3 ? 0.06 : -0.1, 0, [0.16, -0.2, 0.1, -0.12][i]); k.mouth.scale.set(1 + 0.12 * n, [0.22, 0.85, 1.15, 1.7][n], 1); }); };
      shiftAt(P, spots, place);
      // once they face the drive their heads follow you, but only ever while you look somewhere else
      P.update(S => { if (!n) return; kids.forEach((k, i) => { const [x, z, a] = ROW[n][i]; if (S.sees(x, 0.9, z, 0.7)) return; let d = Math.atan2(-(S.me.x - x), -(S.me.z - z)) - a * Math.PI / 180; d = Math.atan2(Math.sin(d), Math.cos(d)); k.head.rotation.y = clamp(d, -1.25, 1.25); }); });
    });
  },
  /** Two bay trees in urns by the door, clipped into balls by somebody who stopped half way up. */
  yd_bays(P) {
    inWorld(P, B => { for (const s of [-1, 1]) { const x = s * 2.6, z = 17.0; B.lathe('stone', x, 0, z, [[0.17, 0], [0.19, 0.05], [0.11, 0.12], [0.13, 0.18], [0.27, 0.42], [0.3, 0.56], [0.33, 0.6], [0.3, 0.63], [0.25, 0.57]], 11, { color: p => mul([0.6, 0.62, 0.72], 0.7 + 0.5 * lump(p[0] * 6, p[1] * 6, p[2] * 6)) }); B.lathe('snow', x, 0.55, z, [[0.27, 0], [0.14, 0.06], [0, 0.07]], 10, { color: [0.6, 0.66, 0.8] });
      B.tube('bark', [[x, 0.55, z, 0.03], [x + s * 0.05, 0.85, z + 0.02, 0.022], [x - s * 0.03, 1.2, z, 0.024], [x + s * 0.04, 1.62, z, 0.014], [x + s * 0.1, 1.95, z + 0.03, 0.004]], 6, { color: [0.45, 0.36, 0.32] }); bush(P, x + s * 0.02, 0.95, z, 0.44, 0.36, 0.42, { n: 7, size: 0.26, nu: 8, nv: 6, snow: 0.35 }); if (s < 0) bush(P, x - s * 0.02, 1.45, z, 0.3, 0.27, 0.3, { n: 6, size: 0.2, nu: 8, nv: 5, snow: 0.5 }); else for (let i = 0; i < 6; i++) { const a = i * 1.9; B.tube('bark', [[x + 0.02, 1.35 + i * 0.07, z, 0.008], [x + 0.02 + Math.sin(a) * 0.15, 1.47 + i * 0.07, z + Math.cos(a) * 0.15, 0.002]], 3, { color: [0.4, 0.32, 0.3] }); } } });
  },
  /** Nobody ever cancelled the milk. The note is at eye height by the door handle, the bottles have been piling up under it. */
  yd_milk(P) {
    const { B } = P, R = rng(41), note = P.paint('milknote', 128, 116, (g, W, H) => { g.fillStyle = '#b9ab88'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(70,48,24,.35)'; g.fillRect(0, 0, W, 5); g.fillRect(0, H - 6, W, 6); g.fillStyle = 'rgba(60,70,100,.22)'; g.beginPath(); g.ellipse(98, 92, 22, 14, 0.3, 0, 7); g.fill(); write(g, T.milk, W / 2, 24, 12.5, { align: 'center', width: 1.8, wobble: 0.2 }); write(g, T.milkSign, W - 34, H - 13, 11, { align: 'center', width: 1.5, wobble: 0.2 }); });
    B.at({ x: 0, y: 1.46, z: -0.012, rz: -4 }, () => { for (let i = 3; i > 0; i--) B.card('paint', note, 0.012 * i, -0.01 * i, 0.006 - 0.001 * i, 0.29, 0.263, { flip: true, color: [0.4, 0.36, 0.3] }); B.card('paint', note, 0, 0, 0.012, 0.3, 0.272, { flip: true, color: [0.85, 0.82, 0.76] }); B.at({ y: 0.115, z: 0.014, rx: 90 }, () => B.lathe('iron', 0, 0, 0, [[0.014, 0], [0.01, 0.008], [0, 0.01]], 7, { color: [0.5, 0.4, 0.35] })); });
    const glass = [0.42, 0.47, 0.56], one = (x, z, fall, k) => B.at({ x, y: fall ? 0.045 : 0, z, ry: R(0, 360), rx: fall ? 90 : 0, rz: fall ? 0 : R(-3, 3) }, () => { // frozen right through: the cream has climbed out and taken the cap with it
      B.lathe('porcelain', 0, 0, 0, [[0.04, 0], [0.044, 0.02], [0.044, 0.14], [0.022, 0.19], [0.022, 0.225], [0.028, 0.23], [0.027, 0.245]], 9, { color: p => mul(glass, 0.75 + 0.45 * lump(p[0] * 30, p[1] * 9 + k, p[2] * 30)) }); const up = fall ? 0.01 : 0.02 + 0.05 * ((k * 0.37) % 1); B.tube('snow', [[0, 0.22, 0, 0.02], [0.004, 0.245 + up, 0, 0.017]], 7, { color: [0.62, 0.6, 0.52] }); B.at({ x: 0.004, y: 0.245 + up, rz: 14 * Math.sin(k * 3) }, () => B.lathe('iron', 0, 0, 0, [[0.026, -0.008], [0.026, 0.004], [0, 0.008]], 8, { color: k % 5 ? [1.0, 0.95, 0.8] : [0.8, 0.25, 0.2] })); });
    let k = 0; for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) if (++k !== 9) one(0.05 + i * 0.1 + R(-0.012, 0.012) - r * 0.02, 0.09 + r * 0.105 + R(-0.012, 0.012), false, k); one(0.3, 0.5, true, 20); one(-0.02, 0.42, true, 23);
  },
  /** The tall tracks that stop at the gate. Each shift they have been somewhere new: round the van, along the drive beside yours, and up to the door, where they turn and wait. */
  yd_tracks(P) {
    const tall = print(P, 1);
    inWorld(P, () => {
      const go = (name, pts) => P.part(name, [0, 0, 0], b => pts.forEach(([x, z, a, y = 0.007], i) => b.at({ x, y, z, ry: a }, () => b.flatCard('decal', tall, i & 1 ? 0.085 : -0.085, 0, 0, 0.13, 0.36))), { hidden: true });
      const ring = Array.from({ length: 13 }, (_, i) => { const t = i / 13 * 6.283; return [3.4 + Math.cos(t) * 3.15, 41.7 + Math.sin(t) * 1.95, -t * 57.3]; });
      const drive = []; for (let z = 38.6, i = 0; z > 19.9; z -= 0.94, i++) if (Math.abs(z - 31) > 0.8) drive.push([1.72 + 0.16 * Math.sin(z * 0.5), z, 2 + 3 * Math.sin(z)]);
      const door = [[1.1, 19.2, 24], [0.74, 18.5, 26, 0.02], [0.46, 17.8, 20, 0.02], [0.06, 17.08, 180, 0.021], [0.06, 17.08, 180, 0.021]];
      const sets = [go('van', ring), go('drive', drive), go('door', door)];
      shiftAt(P, [[3.4, 0.2, 41.7, 2.6], [1.7, 0.1, 35, 3], [1.7, 0.1, 25, 4], [0.5, 0.1, 17.8, 1]], n => sets.forEach((q, i) => { q.visible = n > i; }));
    });
  },
};
