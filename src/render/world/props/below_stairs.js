// The servants' stair: laundry, boots, and the neighbours in the skirting.
import { T, TAU, OAK, DARK, PINE, BLACK, COPPER, ease, label, chalk, write, bibArt, plaque } from './below_kit.js';

/** Washing line across the stairwell. One nightgown still has the shape of somebody. It turns to watch you while you are far away. */
function laundry(P) {
  const { B, w, h } = P, N = [], sag = x => h - 0.1 * (1 - (2 * x / w) ** 2), line = Array.from({ length: 9 }, (_, i) => { const x = w / 2 - i * w / 8; return [x, sag(x), 0, 0.007]; }); B.tube('linen', line, 4, { color: [1.0, 0.86, 0.6] }); for (const s of [-1, 1]) B.lathe('iron', s * w / 2, h - 0.03, 0, [[0.035, 0], [0.035, 0.06]], 7, { color: BLACK });
  const peg = (b, x) => b.box('wood', x - 0.009, -0.035, -0.014, x + 0.009, 0.03, 0.014, { color: PINE });
  const sheet = (name, x, W, H, c, wav = 1) => N.push([P.part(name, [x, sag(x), 0], b => { b.surf('velvet', (u, v) => [W * (0.5 - u), -H * (1 - v), (0.045 * Math.sin(u * 11) + 0.02 * Math.sin(u * 23 + 1)) * (1 - v) * wav], 14, 5, { color: p => { const k = 0.86 + 0.14 * Math.sin(p[0] * 21); return [c[0] * k, c[1] * k, c[2] * k]; } }); peg(b, -W * 0.42); peg(b, W * 0.42); }), 1]);
  if (P.o.kind === 'gown') {
    sheet('towel', 0.78, 0.4, 0.5, [0.44, 0.41, 0.36]); sheet('case', -0.8, 0.42, 0.62, [0.38, 0.4, 0.44]);
    const c = [0.5, 0.48, 0.43], G = P.part('gown', [0.02, sag(0), 0], b => { // the shape: shoulders, a drop of a head that is not there, sleeves with hands-length left over
      b.surf('velvet', (u, v) => { const a = u * TAU, t = 1 - v, r = t < 0.06 ? 0.075 : t < 0.2 ? 0.075 + (t - 0.06) * 0.9 : 0.2 - 0.03 * Math.sin((t - 0.2) * 5) + Math.max(0, t - 0.45) * 0.24, f = 1 + 0.07 * t * Math.sin(a * 9 + 1); return [Math.sin(a) * r * f, -0.08 - t * 0.98, Math.cos(a) * r * 0.55 * f]; }, 26, 11, { color: p => { const k = 0.8 + 0.2 * Math.sin(p[0] * 40 + 2) + 0.12 * p[1]; return [c[0] * k, c[1] * k, c[2] * k]; } });
      for (const s of [-1, 1]) { b.tube('velvet', [[s * 0.14, -0.23, 0, 0.055], [s * 0.225, -0.36, -0.01, 0.05], [s * 0.245, -0.58, -0.045, 0.045], [s * 0.235, -0.72, -0.075, 0.062]], 8, { color: c }); peg(b, s * 0.06); b.tube('linen', [[s * 0.05, -0.09, 0, 0.008], [s * 0.06, 0, 0, 0.006]], 3); } b.lathe('velvet', 0, -0.1, 0, [[0.07, 0], [0.095, 0.02], [0.07, 0.05]], 10, { color: [0.52, 0.5, 0.46] }); });
    P.update(S => { const a = P.ry * Math.PI / 180, dx = S.me.x - P.pos[0], dz = S.me.z - P.pos[2], far = S.dist > 2.6, face = Math.atan2(-dx, -dz) - a; if (far) { let e = face - (P.g ?? face); e = Math.atan2(Math.sin(e), Math.cos(e)); P.g = S.snap ? face : (P.g ?? face) + e * Math.min(1, S.dt * 0.5); } G.rotation.y = P.g || 0; G.rotation.x = far ? 0.02 * Math.sin(S.t * 0.9) : ease(P, 'n', 0, S, 2); G.rotation.z = far ? 0.03 * Math.sin(S.t * 0.7) : 0; }); // come close and it hangs perfectly still
  } else {
    sheet('sheet', 0.62, 0.8, 0.95, [0.3, 0.32, 0.38]); sheet('apron', -0.42, 1.0, 0.82, [0.4, 0.35, 0.28], 0.8); // his apron. It takes two pegs and most of the line
    const bib = P.part('bib', [0.1, sag(0.1), 0], b => { b.card('decal', bibArt(P), 0, -0.12, 0, 0.2, 0.24); b.card('decal', bibArt(P), 0, -0.12, 0.002, 0.2, 0.24, { flip: true }); peg(b, 0.07); peg(b, -0.07); }); N.push([bib, 1.4]);
  }
  P.update(S => N.forEach(([n, k], i) => { n.rotation.x = (0.05 + 0.03 * Math.sin(S.t * 0.23 + i)) * k * Math.sin(S.t * 0.95 + i * 1.3); }));
}
/** Boot rack: every pair in the house by size, down to one very small red pair with fresh snow on. */
function bootrack(P) {
  const { B, w, h, d } = P, K = d / 2; for (const s of [-1, 1]) B.bevel('wood', s * w / 2 - (s > 0 ? 0.04 : 0), 0, -K, s * w / 2 + (s > 0 ? 0 : 0.04), h, K, 0.01, { color: DARK }); for (const y of [0.1, 0.46, h - 0.05]) B.bevel('wood', -w / 2, y, -K, w / 2, y + 0.03, K, 0.008, { color: OAK });
  const boot = (x, y, s, c, rz = 0) => B.at({ x, y, z: 0.03, s, rz }, () => { B.lathe('leather', 0, 0, 0.05, [[0.045, 0], [0.05, 0.05], [0.045, 0.13], [0.056, 0.27], [0.044, 0.265], [0.03, 0.12]], 8, { color: c }); B.pillow('leather', 0, 0.045, -0.05, 0.095, 0.085, 0.2, { e: 0.7, nu: 8, nv: 4, color: c }); B.box('soot', -0.046, 0, -0.15, 0.046, 0.014, 0.1, { color: [0.6, 0.5, 0.45], skip: 'y' }); });
  const brown = [0.5, 0.32, 0.22], black = [0.26, 0.24, 0.26]; [[0.3, 1.15, black], [0.14, 1.15, black], [-0.08, 0.95, brown], [-0.22, 0.95, brown]].forEach(([x, s, c]) => boot(x, 0.13, s, c, 0)); [[0.32, 0.85, brown], [0.2, 0.85, brown], [0.02, 0.8, [0.42, 0.4, 0.5]], [-0.1, 0.8, [0.42, 0.4, 0.5]]].forEach(([x, s, c]) => boot(x, 0.49, s, c)); for (const x of [-0.27, -0.36]) { boot(x, 0.49, 0.55, [1.0, 0.2, 0.16]); B.pillow('snow', x, 0.51, -0.02, 0.055, 0.024, 0.1, { e: 0.8, nu: 7, nv: 3, color: [0.7, 0.75, 0.85] }); }
  B.lathe('iron', 0.2, h - 0.02, 0, [[0.07, 0], [0.1, 0.17], [0.094, 0.17], [0, 0.03]], 9, { color: [1, 1, 1.1] }); B.bevel('wood', -0.3, h - 0.02, -0.05, -0.08, h + 0.02, 0.03, 0.01, { color: PINE }); B.box('soot', -0.29, h - 0.05, -0.045, -0.09, h - 0.02, 0.025, { color: [0.7, 0.6, 0.5] });
}
/** The door of M. Ouse, esq. Someone is in; the light goes out if you knock. */
function mousehole(P) {
  const { B, w, h, d } = P, K = d / 2, arch = (k, y = 0) => { const p = [[-w / 2 * k, y]]; for (let i = 0; i <= 8; i++) { const a = Math.PI - i / 8 * Math.PI; p.push([Math.cos(a) * w / 2 * k, h * 0.45 * k + Math.sin(a) * h * 0.42 * k]); } p.push([w / 2 * k, y]); return p; };
  B.cut('wood', arch(1), K - 0.022, K, { holes: [arch(0.78, 0.004)], color: PINE }); B.cut('soot', arch(0.8), K - 0.004, K - 0.003, { sides: false, back: true, color: [0.3, 0.2, 0.16] }); const lit = P.part('lit', [0, 0, 0], b => b.cut('glowA', arch(0.72), K - 0.008, K - 0.0075, { sides: false, color: p => [1.1 - p[1] * 2, 0.6 - p[1] * 1.4, 0.18] }));
  const door = P.part('door', [w * 0.37, 0, K - 0.014], b => { b.at({ x: -w * 0.37 }, () => { b.cut('wood', arch(0.76), -0.012, 0, { color: [1.17, 0.49, 0.44] }); b.lathe('brass', -w * 0.22, h * 0.36, -0.016, [[0, 0], [0.008, 0.004], [0, 0.01]], 6); b.lathe('brass', 0, h * 0.58, -0.015, [[0.012, 0], [0.014, 0.004], [0.012, 0.007]], 7); }); }); B.box('wicker', -w * 0.3, 0.002, K - 0.1, w * 0.3, 0.008, K - 0.03, { color: [1, 0.8, 0.6], skip: 'y' }); plaque(B, label(P, 'mouse', T.mouse, 72, 22, { bg: '#d7be82', edge: 0 }), 0, h + 0.045, K - 0.012, 0.13, 0.04); // brass plate, door mat, the lot
  B.lathe('porcelain', w * 0.62, 0, K - 0.05, [[0.012, 0], [0.016, 0.035], [0.013, 0.036], [0, 0.01]], 7, { color: [0.95, 0.95, 1.05] });
  P.update(S => { const near = S.near(1.9), a = ease(P, 'a', near ? 0 : 0.62 + 0.06 * Math.sin(S.t * 0.9), S, near ? 12 : 1.2); door.rotation.y = -a; lit.visible = a > 0.03; if (a > 0.1) S.glow(P.pos[0] - 0.1, P.pos[1] + 0.12, P.pos[2], 0.35, 0.3 * a, 0.17 * a, 0.05 * a); });
}
/** Children's heights scratched low in the plaster, and a butler's note above them. */
function scratches(P) {
  const { B, w, h } = P, art = P.paint('b_kids', 144, 128, (g, W, H) => { T.kids.forEach((n, i) => { const y = 112 - i * 21 + (i === 4 ? 40 : 0), x = i === 4 ? 78 : 10 + i * 7; g.strokeStyle = 'rgba(40,24,16,.9)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 34, y - 1); g.stroke(); write(g, n, x + 4, y - 4, 13, { color: 'rgba(40,24,16,.9)', width: 2, seed: i + 60, wobble: 0.9 }); }); });
  B.card('decal', art, 0, h * 0.3, 0, w, w * 0.89); B.at({ x: 0.06, y: h * 0.86, z: -0.006, rz: -3 }, () => { B.card('paint', label(P, 'butler', T.butler, 136, 44, { bg: '#a3946c', size: 13, width: 1.7, edge: 0 }), 0, 0, 0, 0.42, 0.136); B.lathe('brass', 0, 0.045, -0.012, [[0, 0], [0.01, 0.006], [0, 0.012]], 6); });
}
/** Buckets and a mop that has been left standing up by itself. */
function buckets(P) {
  const { B } = P; for (const [x, z, s] of [[-0.14, 0, 1], [0.17, 0.08, 0.85]]) B.at({ x, z, s }, () => { B.lathe('iron', 0, 0, 0, [[0, 0.004], [0.1, 0], [0.14, 0.26], [0.146, 0.27], [0.134, 0.26], [0.1, 0.03], [0, 0.03]], 11, { color: [1.2, 1.2, 1.3] }); B.tube('iron', [[-0.14, 0.25, 0, 0.006], [-0.12, 0.17, -0.09, 0.006], [0.12, 0.17, -0.09, 0.006], [0.14, 0.25, 0, 0.006]], 4, { color: BLACK }); });
  const m = P.part('mop', [-0.14, 0.05, 0], b => { b.tube('wood', [[0, 0.05, 0, 0.014], [0, 1.3, 0, 0.014]], 6, { color: PINE }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.tube('linen', [[0, 0.24, 0, 0.012], [Math.sin(a) * 0.06, 0.14, Math.cos(a) * 0.06, 0.014], [Math.sin(a) * 0.08, 0, Math.cos(a) * 0.08, 0.01]], 4, { color: [0.85, 0.82, 0.76] }); } }); P.update(S => { m.rotation.x = 0.1; m.rotation.z = 0.12 + (S.near(3) ? 0 : 0.05 * Math.sin(S.t * 0.8)); });
}
export default { laundry, bootrack, mousehole, scratches, buckets };
