// The parlor and dining fireplaces, dressed: the shell builds the box, this is the carving. Two thin children hold the mantel up and have fallen asleep doing it.
import { EBONY, OLD, mul, arc, clamp } from './entry_kit.js';

function surround(P) {
  const { B } = P, F = P.d / 2 + 0.02 - 0.51, c = P.id === 'pa_hearth' ? [0.44, 0.45, 0.42] : [0.42, 0.42, 0.43], lite = mul(c, 1.4); // F: the front of the pillars
  for (const s of [-1, 1]) {
    const x = s * 0.88, nod = s * 9; // long robe, arms up, head on one side
    B.surf('wood', (u, v) => { const a = (u - 0.5) * 3.4, y = 0.16 + v * 0.98, r = 0.13 - 0.05 * Math.sin(v * 2.4) + 0.012 * Math.sin(a * 7 + v * 3) * (1 - v); return [x - Math.sin(a) * r + 0.012 * Math.sin(y * 6 + s), y, F + 0.02 - Math.cos(a) * r * 0.8]; }, 12, 7, { color: p => mul(c, 0.8 + 0.35 * Math.sin(p[0] * 70)) });
    B.bevel('wood', x - 0.17, 0.07, F - 0.12, x + 0.17, 0.19, F + 0.02, 0.02, { color: c }); for (const q of [-1, 1]) { B.tube('wood', [[x + q * 0.07, 1.06, F - 0.03, 0.026], [x + q * 0.135, 1.2, F - 0.075, 0.021], [x + q * 0.115, 1.42, F - 0.085, 0.017]], 6, { color: lite }); B.pillow('wood', x + q * 0.11, 1.455, F - 0.1, 0.055, 0.05, 0.07, { e: 0.9, nu: 7, nv: 4, color: lite }); B.pillow('wood', x + q * 0.05, 0.19, F - 0.12, 0.06, 0.05, 0.1, { e: 0.9, nu: 7, nv: 4, color: lite }); }
    B.at({ x, y: 1.17, z: F - 0.085, rz: nod, rx: 14 }, () => {
      B.tube('wood', [[0, -0.09, 0.02, 0.03], [0, 0.02, 0.01, 0.026]], 6, { color: c }); B.pillow('wood', 0, 0.12, 0, 0.17, 0.24, 0.17, { e: 0.92, nu: 13, nv: 9, color: lite, f: p => { const t = clamp((0.1 - p[1]) / 0.1); return [p[0] * (1 - 0.34 * t), p[1], p[2]]; } }); B.pillow('wood', 0, 0.175, 0.012, 0.19, 0.17, 0.19, { e: 0.85, nu: 11, nv: 6, color: c, f: p => p[2] < -0.03 && p[1] < 0.19 ? [p[0], 0.19, p[2] * 0.7] : p });
      for (const q of [-1, 1]) { B.pillow('wood', q * 0.036, 0.13, -0.071, 0.046, 0.036, 0.024, { e: 1, nu: 8, nv: 5, color: mul(c, 1.15) }); B.tube('soot', arc(5, t => [q * 0.036 + (t - 0.5) * 0.046, 0.126 - 0.012 * Math.sin(t * Math.PI), -0.079 - 0.006 * Math.sin(t * Math.PI), 0.0038]), 4, { color: [0.12, 0.08, 0.06] }); } B.cut('wood', [[-0.013, 0.085], [0.013, 0.085], [0, 0.145]], -0.1, -0.07, { color: lite }); B.pillow('soot', 0, 0.055, -0.066, 0.03, 0.012, 0.014, { e: 1, nu: 7, nv: 3 });
    });
  }
  // the frieze: a night sky with a dozing moon, cut from board
  B.at({ y: 1.33, z: F }, () => { B.cut('wood', [...arc(12, t => { const a = 0.75 + t * 4.8; return [Math.cos(a) * 0.115, Math.sin(a) * 0.115]; }), ...arc(9, t => { const a = 5.25 - t * 4.2; return [0.05 + Math.cos(a) * 0.082, Math.sin(a) * 0.082]; })], -0.035, 0, { color: lite, back: true }); B.tube('soot', arc(4, t => [-0.082 + t * 0.024, 0.024 - 0.006 * Math.sin(t * 3.14), -0.037, 0.002]), 3);
    for (const [x, y, r] of [[-0.42, 0.03, 0.045], [-0.27, -0.06, 0.028], [0.27, 0.05, 0.03], [0.44, -0.03, 0.045]]) B.cut('wood', arc(9, t => { const a = t * 5.65 + 0.3, k = Math.round(t * 9) & 1 ? 0.42 : 1; return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]; }), -0.02, 0, { color: lite, back: true }); });
  // fire irons: two cats who have seen every fire since 1880
  for (const s of [-1, 1]) B.at({ x: s * 0.45, y: 0.1, z: F + 0.08, ry: -s * 12 }, () => { const k = [0.55, 0.52, 0.54]; B.tube('iron', [[0, 0, 0.24, 0.014], [0, 0.1, 0.02, 0.016], [0, 0.12, -0.02, 0.02], [0, 0.02, -0.05, 0.024]], 6, { color: k }); B.pillow('iron', 0, 0.2, -0.02, 0.085, 0.19, 0.08, { e: 0.9, nu: 9, nv: 6, color: k }); B.pillow('iron', 0, 0.325, -0.035, 0.085, 0.075, 0.075, { e: 0.95, nu: 9, nv: 5, color: k }); for (const q of [-1, 1]) { B.lathe('iron', q * 0.026, 0.35, -0.03, [[0.016, 0], [0, 0.036]], 4, { color: k }); B.pillow('glowB', q * 0.018, 0.33, -0.071, 0.013, 0.008, 0.005, { e: 1, nu: 5, nv: 3, color: [0.9, 0.35, 0.08] }); } B.tube('iron', [[0.03, 0.12, 0.02, 0.01], [0.1, 0.14, 0.03, 0.009], [0.1, 0.24, 0.02, 0.006]], 4, { color: k }); });
  // fender, low and bitten
  B.tube('brass', arc(14, t => [(t - 0.5) * 1.9, 0.17 + 0.006 * Math.sin(t * 21), F - 0.22 - 0.03 * Math.sin(t * Math.PI), 0.012]), 5, { color: OLD }); for (let i = 0; i < 15; i++) { const t = i / 14; if (i !== 9) B.tube('iron', [[(t - 0.5) * 1.9, 0.07, F - 0.22 - 0.03 * Math.sin(t * Math.PI), 0.007], [(t - 0.5) * 1.9, 0.17, F - 0.22 - 0.03 * Math.sin(t * Math.PI), 0.006]], 4, { color: EBONY }); }
}
export default { di_hearth: surround, pa_hearth: surround };
