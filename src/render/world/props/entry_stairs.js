// Under the grand stairs: a child-sized cupboard with somebody very quiet in it, and the bear from the luggage, who has decided to leave.
import { write } from '../paint.js';
import { WORLD_TEXT } from '../../../shared/text/world.js';
import { MAHOG, OLD, mul, arc, clamp, looks } from './entry_kit.js';

const T = WORLD_TEXT.entry;
export default {
  /** The cupboard door. Put your eye near the keyhole. */
  stairdoor(P) {
    const { B, w, h } = P, D = P.d / 2, c = p => mul(MAHOG, 0.42 + 0.16 * Math.sin(p[0] * 37) * Math.sin(p[1] * 3 + p[0] * 9) + 0.12 * Math.min(1, p[1])), top = x => h - 0.12 * (x / w + 0.5) + 0.02 * Math.sin(x * 9), n = 5, K = [0.26, 0.86];
    for (let i = 0; i < n; i++) { const a = -w / 2 + 0.05 + i * (w - 0.1) / n + 0.004, b = a + (w - 0.1) / n - 0.008; if (b < K[0] - 0.02 || a > K[0] + 0.02) B.cut('wood', [[a, 0.05], [b, 0.045 + 0.01 * (i & 1)], [b, top(b) - 0.06], [a, top(a) - 0.06]], -D + 0.03, D, { color: c, back: true }); else B.cut('wood', [[a, 0.05], [b, 0.05], [b, top(b) - 0.06], [a, top(a) - 0.06]], -D + 0.03, D, { color: c }); }
    for (const s of [-1, 1]) B.tube('wood', [[s * (w / 2 - 0.02), 0, 0, 0.035], [s * (w / 2 - 0.005), h * 0.5, -0.004, 0.028], [s * (w / 2 - 0.02), top(s * w / 2) - 0.02, 0, 0.036]], 6, { color: mul(MAHOG, 0.8) }); B.tube('wood', [[-w / 2, top(-w / 2) - 0.03, 0, 0.034], [0, top(0) - 0.01, -0.004, 0.03], [w / 2, top(w / 2) - 0.03, 0, 0.034]], 6, { color: mul(MAHOG, 0.8) });
    for (const y of [0.3, h - 0.42]) { B.cut('iron', [[-w / 2 + 0.04, y - 0.03], [w * 0.12, y - 0.016], [w * 0.2, y + 0.004], [w * 0.12, y + 0.024], [-w / 2 + 0.04, y + 0.03]], -D + 0.016, -D + 0.032, { color: [0.5, 0.48, 0.5] }); for (const x of [-0.3, -0.12, 0.03]) B.pillow('iron', x, y, -D + 0.014, 0.022, 0.022, 0.014, { e: 1, nu: 6, nv: 4, color: [0.6, 0.56, 0.55] }); }
    // keyhole plate, rubbed bright by a century of eyes
    const kx = 0, ky = 0, z = 0; let eye, pupil, lid; B.at({ x: K[0] - 0.02, y: K[1] + 0.05, z: -D + 0.018, s: 1.5 }, () => { B.cut('brass', arc(13, t => { const a = t * 6.283 * 0.93; return [kx + Math.sin(a) * 0.055, ky + Math.cos(a) * 0.092 - 0.006]; }), z - 0.004, z + 0.012, { color: OLD, back: true }); B.cut('soot', [...arc(9, t => { const a = -2.6 + t * 5.2; return [kx + Math.sin(a) * 0.027, ky + 0.018 + Math.cos(a) * 0.027]; }), [kx + 0.022, ky - 0.058], [kx - 0.022, ky - 0.058]], z - 0.0055, z - 0.005, { back: true, sides: false, color: [0.3, 0.3, 0.4] }); B.pillow('brass', kx, ky + 0.16, z - 0.03, 0.045, 0.045, 0.04, { e: 1, nu: 8, nv: 5, color: OLD });
    eye = P.part('eye', [kx, ky + 0.018, z - 0.0062], b => { b.pillow('bone', 0, 0, 0, 0.047, 0.032, 0.004, { e: 1, nu: 10, nv: 5, color: [0.62, 0.58, 0.5] }); }, { hidden: true }); pupil = P.part('pupil', [kx, ky + 0.018, z - 0.0085], b => { b.pillow('lacquer', 0, 0, 0, 0.02, 0.021, 0.003, { e: 1, nu: 9, nv: 4, color: [0.12, 0.2, 0.17] }); b.pillow('soot', 0, 0, -0.0012, 0.01, 0.011, 0.003, { e: 1, nu: 7, nv: 3 }); b.box('glowA', 0.003, 0.003, -0.0036, 0.0055, 0.0055, -0.0034, { color: [0.7, 0.7, 0.66] }); }, { hidden: true }); lid = P.part('lid', [kx, ky + 0.018, z - 0.0105], b => b.pillow('leather', 0, 0, 0, 0.052, 0.036, 0.003, { e: 1, nu: 10, nv: 5, color: [0.4, 0.26, 0.2] }), { hidden: true }); });
    const a = P.paint('cupboard1', 128, 76, (g, W) => write(g, T.cupboard, W / 2, 30, 19, { align: 'center', style: 'chalk', width: 3 })); B.card('decal', a, -0.13, h * 0.56, -D + 0.026, 0.46, 0.27, { color: [0.45, 0.43, 0.4] }); const b2 = P.paint('cupboard2', 128, 30, (g, W) => write(g, T.cupboard2, W / 2, 20, 11, { align: 'center', style: 'chalk', color: '#e8b8a0', width: 2 })); B.at({ x: -0.1, y: h * 0.56 - 0.2, z: 0, rz: 3 }, () => B.card('decal', b2, 0, 0, -D + 0.026, 0.4, 0.094, { color: [0.5, 0.42, 0.38] }));
    // he looks back while you look; stare for a while and he remembers to hide. He is gone once he has been found.
    let shy = 0, held = 0, away = 9; const [px, , pz] = P.pos;
    P.update(S => {
      const found = S.flags.gerald_found || S.flags.morning, p = S.near(2.6), seen = p && looks(S.me, px, pz, 0.9) && S.dist < 2.6; if (seen) { held += S.dt; away = 0; } else { away += S.dt; if (away > 5) held = 0; }
      const here = !found && p && held < 5.5; shy = here ? held : 0; const blink = held > 2.2 && held < 2.38 || held > 3.6 && held < 3.8 || held > 5.2; eye.visible = pupil.visible = !!here && !blink; lid.visible = !!here && blink;
      if (here) { const dx = p.x - px, dz = p.z - pz, r = P.ry * Math.PI / 180, lx = dx * Math.cos(r) - dz * Math.sin(r); pupil.position.x = kx + clamp(lx * 0.012, -0.011, 0.011); pupil.position.y = ky + 0.018 + 0.004 + (held > 1 && held < 1.5 ? -0.007 : 0); }
    });
  },
};
