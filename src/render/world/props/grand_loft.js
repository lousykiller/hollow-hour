// The library's upper storey: a crooked wooden walk with a railing, above everyone's heads, along every wall that has books. Nobody can climb to it. Somebody is reading up there all the same.
import { TAU, clamp, whenAway, pile, BOOKS } from './grand_kit.js';
import { spines } from './grand_library.js';
const OAK = [0.98, 0.72, 0.52], DARK = [0.52, 0.37, 0.3], PALE = [1.35, 1.0, 0.72], RAIL = 0.86;
const wave = (x, k = 0) => Math.sin(x * 1.3 + k) * 0.022 + Math.sin(x * 3.1 + k * 2) * 0.01; // nothing up here is level any more

export default {
  /** o: open: metres without a railing at the 'l' or 'r' end (another walk joins there), ends: which ends are fenced, reader: where the lamp still burns, lamps: wall lights [x, ...], step: metres between balusters */
  bookwalk(P) {
    const { B, w, h, d, o } = P, X = w / 2, zf = -d / 2, zb = d / 2, ends = o.ends || '', x0 = -X + (o.open?.l || 0), x1 = X - (o.open?.r || 0), wood = p => { const k = 0.8 + 0.25 * clamp(p[1] + 0.3); return OAK.map(q => q * k); };
    // the floor, seen from below: boards, joists and a carved edge that hangs down in points
    B.box('wood', -X, -0.05, zf + 0.04, X, -0.02, zb + 0.02, { color: [0.4, 0.29, 0.24], skip: 'xXYZ', cell: 0.8 });
    for (let x = -X + 0.2; x < X; x += 0.78) B.box('wood', x - 0.035, -0.13, zf + 0.06, x + 0.035, -0.05, zb, { color: DARK, skip: 'YzZ' });
    { const n = Math.round((x1 - x0) / 0.32), low = []; for (let i = 0; i <= n * 2; i++) { const x = x0 + (x1 - x0) * i / (n * 2); low.push([x, i % 2 ? -0.27 - 0.03 * Math.sin(i * 2.7) : -0.15]); } B.cut('wood', [...low, [x1, 0.03 + wave(x1)], [(x0 + x1) / 2, 0.03 + wave((x0 + x1) / 2)], [x0, 0.03 + wave(x0)]], zf, zf + 0.045, { color: wood }); B.box('wood', x0, 0, zf - 0.035, x1, 0.05, zf + 0.09, { color: PALE, skip: 'Z' }); }
    // brackets like bent fingers, holding it to the shelves
    const nb = Math.max(2, Math.round(w / 1.75)); for (let i = 0; i <= nb; i++) { const x = -X + 0.1 + (w - 0.2) * i / nb; B.at({ x, ry: 90 }, () => B.cut('wood', [[-zb, -0.05], [-zb, -0.62], [-zb + 0.07, -0.66], [-zb + 0.12, -0.5], [-zb + 0.26, -0.33], [-zb + 0.5, -0.24], [-zf - 0.12, -0.24], [-zf - 0.05, -0.17], [-zf - 0.06, -0.05]], -0.035, 0.035, { color: DARK })); }
    // the railing: whittled balusters, no two alike, one gone, one hanging by its top
    const fence = (at, L, seed) => { const n = Math.max(2, Math.round(L / (o.step || 0.21))); for (let i = 1; i < n; i++) { const t = i / n * L, k = (i * 7 + seed) % 29; if (k === 5) continue; const j = Math.sin(i * 7.3 + seed) * 0.022, a = at(t, 0.04 + (k === 11 ? 0.2 : 0)), b = at(t + j * 0.6, RAIL + wave(t, seed)), m = v => a.map((q, c) => q + (b[c] - q) * v), [p, q, r] = [m(0.28), m(0.55), m(0.8)]; B.tube('wood', [[...a, 0.024], [p[0] + j, p[1], p[2], 0.042], [q[0], q[1], q[2], 0.018], [r[0] - j * 0.6, r[1], r[2], 0.03], [...b, 0.02]], 4, { color: wood }); }
      const N = Math.max(2, Math.ceil(L / 0.8)); B.tube('wood', Array.from({ length: N + 1 }, (_, i) => [...at(i / N * L, RAIL + 0.02 + wave(i / N * L, seed)), 0.042]), 6, { color: PALE });
      const M = Math.max(1, Math.round(L / 2.1)); for (let i = 0; i <= M; i++) { const [x, , z] = at(i / M * L, 0), r = 5 * Math.sin(i * 3.1 + seed); B.at({ x, y: 0, z, rz: r * 0.35, rx: r * 0.25 }, () => { B.bevel('wood', -0.05, -0.02, -0.05, 0.05, RAIL + 0.08, 0.05, 0.014, { color: OAK }); B.pillow('wood', 0, RAIL + 0.16, 0, 0.12, 0.17, 0.12, { e: 0.8, nu: 7, nv: 4, color: PALE }); }); } };
    fence((t, y) => [x0 + 0.05 + t, y, zf + 0.05], x1 - x0 - 0.1, 3); for (const e of ends) { const s = e === 'l' ? -1 : 1; fence((t, y) => [s * (X - 0.05), y, zf + 0.05 + t], d - 0.12, s + 9); B.box('wood', Math.min(s * X, s * (X - 0.045)), -0.16, zf, Math.max(s * X, s * (X - 0.045)), 0.05, zb, { color: OAK, skip: 'YZ' }); }
    // the second tier: more books on top of the cases, under a cornice cut in arches that touches the ceiling
    { const n = Math.max(1, Math.round(w / 1.9)), q = w / n, top = h - 0.02, sh = 1.31; for (let i = 0; i <= n; i++) { const x = -X + i * q; B.box('wood', Math.max(-X, x - 0.045), 0, zb - 0.05, Math.min(X, x + 0.045), top, zb + 0.1, { color: OAK, skip: 'yYZ' }); }
      for (let i = 0; i < n; i++) { const a = -X + i * q + 0.05, b = a + q - 0.1, arc = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return [a + (b - a) * t, top - 0.32 + 0.24 * Math.sin(t * Math.PI) ** 0.7]; }); B.cut('wood', [...arc, [b, top], [a, top]], zb - 0.035, zb, { color: DARK, back: true });
        const k = (i * 5 + Math.round(w)) % 4; if (k === 3) { pile(B, P, a + q * 0.3, sh, zb + 0.12, 5, 1.1); spines(B, P, a + q * 0.52, b, sh, 0.5, 0.16, zb + 0.03, BOOKS); } else spines(B, P, a, b - (k ? 0.12 : 0.4), sh, 0.52, 0.16, zb + 0.03, BOOKS); } }
    // small gas arms between the cases: with these lit you see that the room goes up
    for (const x of o.lamps || []) { B.tube('brass', [[x, 0.98, zb - 0.05, 0.014], [x, 0.9, zb - 0.2, 0.014], [x, 1.02, zb - 0.27, 0.012]], 4, { color: [0.7, 0.6, 0.45] }); B.lathe('glowE', x, 1.03, zb - 0.27, [[0.03, 0], [0.065, 0.08], [0.05, 0.17], [0, 0.2]], 6, { color: [1.9, 1.15, 0.55] }); P.halo(x, 1.13, zb - 0.27, 1.1, 'electric', 0.45); P.lamp(x, 1.2, zb - 0.6, [1, 0.62, 0.3], 2.4, 5.5, 1); }
    if (o.reader === undefined) return;
    // one lamp left burning, a chair pulled up to it, and one book half way out of the shelf. It is a little further out each time you look back
    const x = o.reader; B.at({ x, y: 0.02, z: -0.02 }, () => { B.lathe('wood', 0, 0, 0, [[0.17, 0], [0.05, 0.05], [0.035, 0.4], [0.05, 0.5], [0.2, 0.53], [0.2, 0.56], [0, 0.56]], 8, { color: DARK }); B.lathe('iron', 0, 0.56, 0, [[0.09, 0], [0.025, 0.04], [0.032, 0.28], [0.02, 0.5]], 7); B.surf('glowA', (u, v) => { const a = u * TAU, r = 0.2 - 0.12 * v; return [Math.sin(a) * r, 1.0 + 0.22 * v, Math.cos(a) * r]; }, 10, 1, { color: p => { const k = 1.25 - 0.8 * (p[1] - 1.0) / 0.22; return [1.5 * k, 0.8 * k, 0.3 * k]; } }); });
    P.halo(x, 1.1, -0.02, 2.2, 'base', 0.6); P.lamp(x, 1.2, -0.3, [1, 0.62, 0.3], 2.6, 6.5, 0); P.lamp(x, 0.55, zf - 0.7, [1, 0.6, 0.28], 1.5, 5.5, 0);
    B.at({ x: x + 0.5, y: 0, z: 0.05, ry: 62 }, () => { B.legs('wood', 0.42, 0.4, 0, 0.45, 0.022, 'taper', { seg: 5, color: DARK }); B.bevel('velvet', -0.22, 0.43, -0.21, 0.22, 0.5, 0.21, 0.02, { color: [0.3, 0.05, 0.05] }); B.cut('wood', [[-0.2, 0.45], [0.2, 0.45], [0.25, 0.95], [0.12, 1.2], [0, 1.1], [-0.13, 1.22], [-0.24, 0.95]], 0.18, 0.215, { color: DARK, holes: [[[-0.1, 0.62], [0.1, 0.62], [0.12, 0.92], [0, 0.98], [-0.12, 0.92]]] }); });
    const bk = P.part('half', [x - 0.42, 0.62, zb + 0.08], b => { b.bevel('leather', -0.055, 0, -0.17, 0.055, 0.44, 0.12, 0.012, { color: [0.75, 0.1, 0.08] }); b.box('parchment', -0.042, 0.435, -0.15, 0.042, 0.445, 0.1, { skip: 'y' }); for (const y of [0.07, 0.34]) b.box('brass', -0.058, y, -0.174, 0.058, y + 0.022, -0.1, { skip: 'Z', color: [0.9, 0.75, 0.5] }); }, { rx: -9 });
    whenAway(P, 2.5, n => { const k = [0, 0.06, 0.11, 0.15, -0.04][n % 5]; bk.position.z = zb + 0.08 - k; bk.rotation.x = -(9 + k * 90) * Math.PI / 180; });
  },
};
