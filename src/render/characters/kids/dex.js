// Dex Marlow, 16. A wedge: the bravest jacket in the house, a wave of hair going in ahead of him, and not much leg to run away on.
import { lerp, smooth, surface, loft, blob, tube, torus } from '../core.js';
import { PI, TAU, shade, head, clump, scalp, hand, sleeve, trunk, leg, shoe, knob, cloth, flashlight } from './bench.js';

export default function dex(b, K, S, q) {
  const { M, H } = K, C = M.hc; head(b, K, S, q, { extraPaint: (x, y, z, c, f) => { if (f) c.multiplyScalar(1 - 0.3 * Math.exp(-(x * x) / 0.00003 - ((y + H.ry * 0.9) ** 2) / 0.0004)); if (y < H.mouthY + 0.035 && y > -H.ry && Math.abs(x) > 0.03) c.multiplyScalar(0.9); } }); // a cleft chin, and a jaw that needs shaving about once a month
  // hair: shaved at the sides, a breaking wave on top
  scalp(b, K, S, { front: 0.72, side: 0.2, back: -0.35, lift: 0.01, q });
  const wave = (x, y, z) => ['head', 'hairA', 0.75 * smooth(C + H.ry * 0.75, C + H.ry * 1.45, y) * smooth(0.06, -0.1, z)];
  for (let i = 0; i < 8; i++) { const a = -1.0 + i * 0.285, f = 1 - 0.32 * a * a; clump(b, K, S, [[a * 0.8, 0.74, 0.004], [a * 0.8 + 0.02, 0.8, 0.14 * f], [a * 0.8 + 0.16, 1.05, 0.21 * f], [a * 0.7 + 0.6, 1.3, 0.165 * f], [a * 0.4 + 1.6, 1.2, 0.05]], 0.046, { flat: 1.35, seg: 10, taper: [0.5, 1.15, 1.2, 0.95, 0.1], skin: wave }); }
  for (const [a, r] of [[-0.45, 0.02], [0.35, 0.017]]) clump(b, K, S, [[a, 0.84, 0.12], [a + 0.08, 0.68, 0.135], [a + 0.13, 0.5, 0.1], [a + 0.03, 0.38, 0.062]], r, { flat: 1.2, seg: 7, bone: 'hairA' }); // the bit that falls forward
  for (let i = 0; i < 8; i++) { const a = 1.55 + i * 0.45; clump(b, K, S, [[a, 1.35, 0.03], [a + 0.1, 1.0, 0.04], [a + 0.15, 0.6, 0.022], [a + 0.2, 0.32, 0.004]], 0.042, { flat: 1.8, seg: 5 }); }
  // the plaster on his nose, from something he will not discuss
  { const y = H.ey - 0.022, z = S.front(0, y) - 0.02 * H.nose.len; b.add(blob(0.034, 0.0105, 0.0055, { e1: 5, e2: 3.5, w: 12, h: 5, deform: ([x, yy, zz]) => [x, yy, zz + Math.abs(x) * 0.62] }), { bone: 'head', color: '#e6caa2', tile: 'weave', p: [0.004, C + y, z], r: [0.1, 0, 0.16] }); }

  // jacket: moth-eaten wool on top of cracked cream leather. Two of him would fit in it
  const wool = (x, y, z, c) => { c.multiplyScalar(0.7 + 0.34 * smooth(0.68, 1.08, y)); if (Math.sin(x * 61 + 2) * Math.sin(y * 53) * Math.sin(z * 47 + 1) > 0.74) c.multiplyScalar(0.55); };
  const rings = [[0.655, 0.14, 0.112], [0.69, 0.176, 0.142], [0.76, 0.196, 0.158], [0.87, 0.206, 0.16], [0.98, 0.222, 0.158], [1.07, 0.23, 0.146], [1.13, 0.212, 0.124], [1.185, 0.15, 0.1], [1.222, 0.098, 0.084]], on = cloth(rings);
  trunk(b, K, rings, { color: K.top, tile: 'wool', q, fold: 0.045, folds: 7, paint: wool, seg: 26 });
  b.add(loft([{ y: 0.624, rx: 0.13, rz: 0.106 }, { y: 0.645, rx: 0.15, rz: 0.122 }, { y: 0.692, rx: 0.152, rz: 0.125 }], { seg: Math.round(26 * q), capA: false, capB: false }), { color: K.bone, tile: 'rib', bone: 'hips', paint: (x, y, z, c) => { if (Math.abs(y - 0.66) < 0.012) c.set(K.top); } });
  // the collar stands on its own bone: when he is frightened he goes down inside it
  for (const [y, r, c, t] of [[1.222, 0.104, K.bone, 0.0135], [1.24, 0.109, K.top, 0.0135], [1.258, 0.112, K.top, 0.0135], [1.276, 0.114, K.bone, 0.0125]]) b.add(torus(r, t, Math.round(20 * q), 5, PI * 1.78), { bone: 'collar', color: c, tile: 'rib', p: [0, y, 0.004], r: [-PI / 2 + 0.1, 0, -PI * 0.39], s: [1, 0.92, 1] });
  b.add(surface(Math.round(22 * q), 2, (u, v) => { const a = lerp(0.36, TAU - 0.36, u); return [Math.sin(a) * 0.101, lerp(1.17, 1.272, v), -Math.cos(a) * 0.093 + 0.004]; }, { closed: false }), { bone: 'collar', color: shade(K.top, 0.4), tile: 'rib' });
  trunk(b, K, [[1.15, 0.09, 0.09], [1.21, 0.075, 0.075], [1.245, 0.058, 0.058]], { color: '#8d8f96', tile: 'knit', q, seg: 18, capA: false }); // grey tee
  for (const k of [-1, 1]) { const s = k < 0 ? 'L' : 'R';
    sleeve(b, k, K, q, { rings: [[1.2, 0.04], [1.165, 0.078], [1.09, 0.084], [1.0, 0.076], [0.92, 0.07], [0.88, 0.07], [0.8, 0.074], [0.72, 0.074], [0.68, 0.062]], color: K.bone, tile: 'leather', rough: 0.6, cuff: K.top, heap: 1.1, seg: 14, paint: (x, y, z, c) => c.multiplyScalar((0.72 + 0.28 * smooth(0.66, 1.05, y)) * (Math.sin(y * 190 + z * 60) > 0.9 ? 0.68 : 1)) });
    b.add(blob(0.096, 0.07, 0.096, { w: 13, h: 7 }), { bone: 'sh' + s, color: K.top, tile: 'wool', p: [k * 0.222, 1.142, 0], r: [0, 0, -k * 0.55], paint: wool });
    b.add(tube([on(k * 0.15, 0.735, 0.006), on(k * 0.1, 0.83, 0.006)], 0.0095, { seg: 4, sides: 5 }), { bone: 'spine', color: K.bone, tile: 'leather' });
    hand(b, k, K, q, { tint: (i, t, c) => { if (i < 4 && t < 0.12) c.lerp(shade('#a83a30', 0.8), 0.55); } }); // skinned knuckles
    leg(b, k, K, q, { r: [0.082, 0.062, 0.052, 0.05], cuff: 0.045 });
    shoe(b, k, K, q, { sole: '#8a2024', soleH: 0.027, lace: '#20242e', toe: '#b9ac94', wide: 1.12, shaft: 0.018, bow: true });
  }
  const seam = [0.665, 0.74, 0.83, 0.92, 1.0, 1.08, 1.15, 1.2]; b.add(tube(seam.map(y => on(0, y, 0.003)), 0.0092, { seg: 16, sides: 5 }), { color: K.bone, tile: 'weave', skin: (x, y) => (y < M.spine + 0.05 ? ['hips', 'spine', smooth(M.hip + 0.02, M.spine + 0.05, y)] : ['spine', 'chest', smooth(M.spine + 0.06, M.chest + 0.05, y)]) });
  for (const y of [0.72, 0.81, 0.9, 0.99, 1.08]) knob(b, '#d9d0bc', on(0, y, 0.013), 0.0135, { bone: y < 0.93 ? 'spine' : 'chest' });
  // M for Marlow, on the heart; 07 across the shoulders
  const sew = (pts, r, bone, back) => b.add(tube(pts.map(([x, y]) => { const p = on(x, y, 0.005); return back ? [p[0], p[1], -p[2]] : p; }), r, { seg: pts.length * (pts.length > 5 ? 2 : 4), sides: 4 }), { bone, color: K.bone, tile: 'wool' });
  sew([[-0.142, 0.95], [-0.134, 1.052], [-0.103, 0.996], [-0.072, 1.056], [-0.06, 0.956]], 0.0125, 'chest');
  sew([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const a = i / 8 * TAU; return [-0.066 + Math.cos(a) * 0.044, 0.96 + Math.sin(a) * 0.075]; }), 0.0135, 'chest', 1); sew([[0.022, 1.032], [0.06, 1.034], [0.108, 1.032]], 0.0135, 'chest', 1); sew([[0.108, 1.03], [0.085, 0.96], [0.062, 0.886]], 0.0135, 'chest', 1);
  // the walkie-talkie, clipped where he can hear it
  { const p = on(0.112, 1.0, 0.024), o = { bone: 'chest', r: [-0.06, -0.42, 0.06] }; b.add(blob(0.033, 0.058, 0.02, { e1: 6, e2: 6, w: 12, h: 8 }), { ...o, color: '#2a2c30', tile: 'rubber', rough: 0.5, p }); for (const d of [-0.016, -0.006, 0.004]) b.add(blob(0.02, 0.0026, 0.004, { e1: 4, e2: 4, w: 6, h: 4 }), { ...o, color: '#0c0d10', p: [p[0], p[1] + d, p[2] - 0.02] }); b.add(blob(0.0055, 0.0055, 0.004, { w: 7, h: 5 }), { ...o, color: '#ff4a30', emit: 1.6, p: [p[0] + 0.018, p[1] + 0.04, p[2] - 0.016] });
    b.add(blob(0.012, 0.004, 0.004, { e1: 4, e2: 4, w: 6, h: 4 }), { ...o, color: '#d9ae22', p: [p[0] - 0.008, p[1] + 0.036, p[2] - 0.018] }); b.add(tube([[p[0] + 0.022, p[1] + 0.05, p[2] + 0.004], [p[0] + 0.028, p[1] + 0.12, p[2] + 0.004], [p[0] + 0.04, p[1] + 0.2, p[2] + 0.012]], [0.0075, 0.006, 0.0045], { seg: 6, sides: 6 }), { bone: 'chest', color: '#1c1d20', tile: 'rubber' }); }
  b.add(blob(0.13, 0.085, 0.105, { e1: 2.5, e2: 2.5, w: 14, h: 9 }), { bone: 'hips', color: K.pants, tile: 'denim', p: [0, M.hip - 0.015, 0] });
  // a yellow friendship bracelet. Wren made it. He says he forgot it was on
  { const x = -M.haX, y = M.haY + 0.016, r = 0.0275; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.add(blob(0.0085, 0.0062, 0.0085, { w: 5, h: 4 }), { bone: 'elL', color: i % 3 ? '#e0b428' : '#f2e6c0', tile: 'wool', p: [x + Math.cos(a) * r, y + (i % 2) * 0.004, Math.sin(a) * r] }); } b.add(tube([[x - 0.02, y, -0.02], [x - 0.034, y - 0.02, -0.03], [x - 0.03, y - 0.042, -0.034]], [0.004, 0.0035, 0.005], { seg: 5, sides: 4 }), { bone: 'elL', color: '#e0b428', tile: 'wool' }); }
  flashlight(b, K);
}

/** what the real Dex carries: the light, the walkie on his chest, Wren's bracelet */
export function gear(b, K, R) {
  const { M } = K, W = (color, o) => ({ bone: 'chest', color, tile: 'rubber', rough: 0.5, ...o }), x = 0.098, y = M.chest + 0.075, z = R?.H.marks.clip ? R.H.marks.clip[2] - 0.012 : -0.158;
  const own = R?.H.marks.own; // a model that wears its own collar and walkie says so, with the size of its wrist: across, along, half width, half depth, down, bead size, beads
  if (!own) {
    b.add(blob(0.026, 0.048, 0.015, { e1: 6, e2: 6, w: 12, h: 8 }), W('#1d1f23', { p: [x, y, z], r: [0.12, -0.4, 0.05] })); b.add(tube([[x + 0.016, y + 0.04, z + 0.006], [x + 0.02, y + 0.09, z + 0.012], [x + 0.026, y + 0.15, z + 0.022]], [0.006, 0.0048, 0.0036], { seg: 6, sides: 6 }), W('#17181b'));
    b.add(blob(0.01, 0.003, 0.003, { e1: 4, e2: 4, w: 6, h: 4 }), W('#d9ae22', { emit: 0.25, p: [x - 0.006, y + 0.03, z - 0.014] }));
  }
  const [dx, dz, rx, rz, dy, k, n] = own || [0, 0, 0.026, 0.031, 0.004, 1, 14], c = -M.haX + dx, h = M.haY + dy; for (let i = 0; i < n; i++) { const a = i / n * TAU; b.add(blob(0.0066 * k, 0.005 * k, 0.0066 * k, { w: 5, h: 4 }), { bone: 'haL', color: i % 3 ? '#e0b428' : '#f2e6c0', tile: 'wool', p: [c + Math.cos(a) * rx, h, M.haZ + dz + Math.sin(a) * rz] }); }
  flashlight(b, K);
}
