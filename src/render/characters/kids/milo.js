// Milo Reyes, 15. A scribble: a storm of hair, a hoodie made for somebody else, headphones, and legs that go on too long.
import { lerp, smooth, seeded, surface, loft, blob, tube, torus } from '../core.js';
import { PI, TAU, shade, wrinkle, head, clump, scalp, hand, sleeve, trunk, leg, shoe, stitches, cloth, legX, flashlight } from './bench.js';

export default function milo(b, K, S, q) {
  const { M, H } = K, C = M.hc, R = seeded(8), tip = (x, y) => ['head', 'hairA', smooth(C + H.ry * 0.75, C + H.ry * 1.5, y)];
  head(b, K, S, q);
  // hair: everything blown to one side by a wind nobody else can feel
  scalp(b, K, S, { front: 0.66, side: 0.14, back: -0.5, lift: 0.022, q });
  for (let i = 0; i < 15; i++) { const a = i * 2.4 % TAU - PI, e = 0.6 + R() * 0.62, d = 0.34 + R() * 0.3; clump(b, K, S, [[a, e + 0.2, 0.012], [a + d * 0.5, e + 0.06, 0.07 + R() * 0.025], [a + d, e - 0.2, 0.078], [a + d * 1.2, e - 0.44, 0.05 + R() * 0.045]], 0.037 + R() * 0.013, { flat: 1.5, seg: 6, skin: tip }); }
  for (const [a, l, w] of [[-0.8, 0.085, 0.038], [-0.4, 0.125, 0.046], [0.05, 0.14, 0.048], [0.5, 0.115, 0.04]]) clump(b, K, S, [[a - 0.4, 1.2, 0.02], [a, 1.02, l], [a + 0.36, 0.76, l * 1.02], [a + 0.66, 0.52, l * 0.62]], w, { flat: 1.6, seg: 8, skin: tip });
  for (const [a, e] of [[1.35, 0.42], [1.62, 0.3], [-1.35, 0.42], [-1.62, 0.3], [2.0, 0.1], [-2.0, 0.1], [2.5, -0.1], [-2.5, -0.1], [3.05, -0.14]]) clump(b, K, S, [[a - 0.1, e + 0.5, 0.012], [a, e + 0.2, 0.034], [a + 0.12, e - 0.1, 0.028], [a + 0.24, e - 0.38, 0.022]], 0.034, { flat: 1.9, seg: 5 });
  for (const [a, l, r, t] of [[0.9, 0.21, 0.044, 0.5], [1.7, 0.16, 0.046, 0.35], [2.6, 0.2, 0.046, 0.55], [-2.7, 0.14, 0.044, 0.3], [-1.7, 0.12, 0.04, 0.4], [-0.6, 0.17, 0.04, 0.6], [0.2, 0.19, 0.042, 0.75]]) clump(b, K, S, [[a - 1.2, 1.25, 0.03], [a - 0.5, 1.42, l * 0.55], [a, 1.3, l * 0.92], [a + t, 1.02, l]], r, { flat: 1.45, seg: 7, skin: tip });
  clump(b, K, S, [[2.4, 1.3, 0.05], [2.0, 1.5, 0.17], [1.3, 1.42, 0.25], [1.1, 1.22, 0.25]], 0.017, { flat: 1.2, bone: 'hairA' }); // the one that never lies down

  // hoodie: two sizes up, hem crooked, a grin sewn on it by hand
  const top = K.top, thread = '#4a2f0a', B = { color: top, tile: 'knit' }, rings = [[0.632, 0.146, 0.114], [0.665, 0.176, 0.14], [0.735, 0.19, 0.158], [0.83, 0.162, 0.138], [0.93, 0.137, 0.116], [1.02, 0.124, 0.1], [1.075, 0.114, 0.088], [1.115, 0.082, 0.072], [1.142, 0.06, 0.058]], on = cloth(rings);
  trunk(b, K, rings, { ...B, q, fold: 0.05, paint: (x, y, z, c) => c.multiplyScalar(0.72 + 0.34 * smooth(0.65, 1.0, y) - 0.1 * smooth(0.02, 0, Math.abs(y - 0.7))) });
  b.add(loft([{ y: 0.602, rx: 0.132, rz: 0.106 }, { y: 0.622, rx: 0.15, rz: 0.12 }, { y: 0.655, rx: 0.151, rz: 0.121 }], { seg: Math.round(26 * q), capA: false, capB: false }), { color: shade(top, 0.7), tile: 'rib', bone: 'hips' });
  for (const k of [-1, 1]) {
    sleeve(b, k, K, q, { rings: [[1.125, 0.03], [1.095, 0.052], [1.03, 0.055], [0.94, 0.049], [0.86, 0.048], [0.8, 0.05], [0.71, 0.055], [0.62, 0.067], [0.56, 0.07], [0.522, 0.055]], color: top, cuff: shade(top, 0.7), heap: 1.35, paint: (x, y, z, c) => { if (k > 0 && z < -0.012 && Math.abs(y - 0.79) < 0.042 && Math.abs(x - k * M.elX) < 0.034) c.set('#4d6670'); c.multiplyScalar(0.78 + 0.22 * smooth(0.55, 0.95, y)); } });
    const doodle = (i, t, c, x, y) => { if (k < 0 && i === 1 && t > 0.18 && t < 0.3) c.set('#26407a'); if (k < 0 && i === 2 && t > 0.62 && t < 0.72) c.set('#26407a'); }; // rings drawn on in biro
    hand(b, k, K, q, { tint: doodle });
    leg(b, k, K, q, { r: [0.068, 0.051, 0.043, 0.042] });
    const s = shoe(b, k, K, q, { shaft: 0.045, toe: '#d8cfbd', laces: 5, bow: k > 0, wide: 0.98 });
    if (k < 0) for (const [dx, z] of [[-0.1, -0.02], [0.06, -0.15]]) b.add(tube([[s.x, s.y + 0.09, -0.05], [s.x + dx * 0.6, s.y + 0.03, -0.09], [s.x + dx, 0.012, -0.08 + z * 0.4], [s.x + dx * 1.5, 0.008, -0.12 + z]], 0.0055, { seg: 9, sides: 4 }), { bone: s.bone, color: '#e9e2d2' }); // undone, always
    const sx = s.x + k * 0.062; b.add(blob(0.004, 0.021, 0.021, { w: 10, h: 6 }), { bone: s.bone, color: '#d8cfbd', p: [sx, s.y + 0.075, 0.0] });
  }
  // hood: a heavy sack behind the head
  b.add(surface(Math.round(20 * q), 8, (u, v) => { const a = lerp(-2.5, 2.5, u), side = Math.cos(a / 2.5 * PI / 2), s = Math.sin(v * PI); return [Math.sin(a) * (0.078 + s * 0.06 + 0.032 * v), 1.178 - v * (0.05 + 0.22 * side * side) + 0.012 * Math.sin(a * 5) * v, Math.cos(a) * (0.072 + 0.03 * v) + 0.14 * s * side + 0.055 * v * side]; }, { closed: false, uvScale: [10, 4] }), { ...B, bone: 'cloth', paint: (x, y, z, c) => c.multiplyScalar(0.68 + 0.38 * smooth(0.95, 1.18, y)) });
  b.add(torus(0.08, 0.02, 22, 7, PI * 1.6), { bone: 'chest', color: shade(top, 0.78), tile: 'knit', p: [0, 1.148, 0.006], r: [-PI / 2 + 0.25, 0, -PI * 0.3] });
  for (const [k, l] of [[-1, 0.12], [1, 0.07]]) { const p = [on(k * 0.034, 1.09), on(k * 0.04, 1.03), on(k * 0.036, 1.09 - l)]; b.add(tube([[k * 0.03, 1.13, -0.07], ...p], 0.006, { seg: 7, sides: 5 }), { bone: 'chest', color: '#e2d8c2' }); b.add(blob(0.009, 0.014, 0.009, { w: 7, h: 6 }), { bone: 'chest', color: '#a99b80', p: p[2] }); }
  // the grin: two crosses for eyes and a zip of a mouth
  const sew = (pts, n, r = 1) => b.add(tube(pts.map(p => on(p[0], p[1], 0.005)), 0.0062 * r, { seg: n, sides: 4 }), { bone: 'spine', color: thread, tile: 'wool' });
  for (const k of [-1, 1]) for (const d of [-1, 1]) sew([[k * 0.05 - 0.019, 0.944 - d * 0.019], [k * 0.05, 0.944], [k * 0.05 + 0.019, 0.944 + d * 0.019]], 2);
  const grin = t => [t * 0.082, 0.868 + 0.044 * t * t + 0.006 * t]; sew([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map(grin), 11, 1.15);
  for (const t of [-0.8, -0.48, -0.16, 0.16, 0.48, 0.8]) { const [x, y] = grin(t); sew([[x - 0.002, y + 0.015], [x + 0.002, y - 0.015]], 1, 0.85); }
  // pocket, sagging, with half a bag of crisps in it
  b.add(blob(0.096, 0.052, 0.022, { e1: 3.4, e2: 3, w: 16, h: 9, deform: ([x, y, z]) => [x * (y > 0 ? 0.8 : 1), y - 0.006 * Math.cos(x * 30), z] }), { ...B, color: shade(top, 0.84), bone: 'hips', p: [0, 0.73, -0.146], r: [0.08, 0, 0] });
  stitches(b, [[-0.088, 0.692, -0.158], [0, 0.68, -0.171], [0.088, 0.692, -0.158]], 9, { bone: 'hips', color: thread });
  b.add(blob(0.036, 0.034, 0.012, { e1: 5, e2: 4, w: 10, h: 7, deform: ([x, y, z]) => [x * (1 + 0.08 * Math.sin(y * 300)), y, z + 0.004 * Math.sin(x * 160)] }), { bone: 'hips', color: '#a63a2c', tile: 'brushed', metal: 0.5, rough: 0.3, p: [0.074, 0.775, -0.148], r: [0.1, -0.35, -0.35], paint: (x, y, z, c) => { if (y > 0.795) c.set('#d8cba8'); } });
  b.add(blob(0.112, 0.08, 0.096, { e1: 2.5, e2: 2.5, w: 14, h: 9 }), { bone: 'hips', color: K.pants, tile: 'denim', p: [0, M.hip - 0.02, 0] });
  // torn knee: the peg joint shows, with a plaster that gave up
  const kx = legX(M, M.knee, 1); b.add(blob(0.03, 0.032, 0.016, { w: 10, h: 8 }), { bone: 'knR', color: K.skin, tile: 'skin', p: [kx, M.knee, -0.044] }); b.add(torus(0.032, 0.007, 14, 5), { bone: 'knR', color: '#8b96ae', tile: 'wool', p: [kx, M.knee, -0.043], s: [1, 1.12, 1] }); b.add(blob(0.022, 0.0075, 0.005, { e1: 5, e2: 4, w: 8, h: 5 }), { bone: 'knR', color: '#e0c39a', p: [kx, M.knee + 0.004, -0.0605], r: [0, 0, 0.5] });
  headset(b, K, S);
  flashlight(b, K);
}

function headset(b, K, S) {
  const { M, H } = K, metal = '#26241f', cup = '#2b2823', pad = '#8f2f28', ring = '#c8bfae';
  { // over the ears
    const rx = H.rx + 0.016, ry = H.ry + 0.05, C = [0, M.hc, 0.02], band = []; for (let i = 0; i <= 8; i++) { const a = lerp(-1.62, 1.62, i / 8); band.push([Math.sin(a) * rx, C[1] + Math.cos(a) * ry, C[2]]); }
    b.add(tube(band, 0.0125, { seg: 18, sides: 6, flat: 2, normal: [0, 0, 1] }), { bone: 'phonesEars', color: metal, rough: 0.45 });
    for (const k of [-1, 1]) { const p = [k * (rx + 0.014), C[1] - 0.014, C[2]]; b.add(blob(0.028, 0.056, 0.05, { e1: 2.6, e2: 2.6, w: 10, h: 6 }), { bone: 'phonesEars', color: cup, rough: 0.4, p: [p[0] + k * 0.012, p[1], p[2]] }); b.add(torus(0.038, 0.015, 12, 5), { bone: 'phonesEars', color: pad, tile: 'leather', p: [p[0] - k * 0.012, p[1], p[2]], r: [0, PI / 2, 0], s: [1, 1.15, 1] }); b.add(torus(0.024, 0.005, 12, 3), { bone: 'phonesEars', color: ring, metal: 0.7, rough: 0.4, p: [p[0] + k * 0.04, p[1], p[2]], r: [0, PI / 2, 0] }); }
  }
  const o = { bone: 'phonesNeck' }, y = M.neck; // round the neck, cups up under the jaw
  b.add(tube([[-0.09, y - 0.015, -0.105], [-0.118, y + 0.028, -0.04], [-0.105, y + 0.058, 0.045], [0, y + 0.07, 0.108], [0.105, y + 0.058, 0.045], [0.118, y + 0.028, -0.04], [0.09, y - 0.015, -0.105]], 0.0125, { seg: 14, sides: 5 }), { ...o, color: metal, rough: 0.45 });
  for (const k of [-1, 1]) { const r = [0.3, k * -0.6, k * 0.3]; b.add(blob(0.046, 0.053, 0.024, { e1: 2.6, e2: 2.6, w: 11, h: 6 }), { ...o, color: cup, rough: 0.4, p: [k * 0.089, y - 0.028, -0.124], r }); b.add(torus(0.026, 0.0052, 12, 3), { ...o, color: ring, metal: 0.7, rough: 0.4, p: [k * 0.1, y - 0.032, -0.147], r }); b.add(torus(0.038, 0.0135, 12, 5), { ...o, color: pad, tile: 'leather', p: [k * 0.081, y - 0.025, -0.107], r }); }
}
