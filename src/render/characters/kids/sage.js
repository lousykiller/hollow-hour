// Sage Okafor, 16. A lamp-post: tall and straight in a long green coat, a full moon of hair, and two rings of light where the eyes are.
import { lerp, smooth, surface, blob, tube, torus } from '../core.js';
import { PI, TAU, shade, head, clump, scalp, hand, sleeve, trunk, leg, shoe, stitches, knob, cloth, hemSkin, flashlight } from './bench.js';

export default function sage(b, K, S, q) {
  const { M, H } = K, C = M.hc; head(b, K, S, q);
  // hair: combed up tight, tied with a green scarf, and let go
  scalp(b, K, S, { front: 0.72, side: 0.2, back: -0.42, lift: 0.014, q, dark: 0.7 });
  for (let i = 0; i < 18; i++) { const a = -PI + (i + 0.5) * TAU / 18, e = Math.cos(a) > 0 ? lerp(0.24, 0.74, Math.pow(Math.cos(a), 0.7)) : lerp(0.2, -0.36, Math.pow(-Math.cos(a), 0.6)); clump(b, K, S, [[a, e, 0.004], [a + 0.05, lerp(e, 1.25, 0.35), 0.022], [a, lerp(e, 1.25, 0.7), 0.024], [a, 1.28, 0.02]], 0.02, { flat: 1.9, seg: 5, sides: 5, taper: [0.4, 1, 1, 0.8] }); } // ridges, straight up
  // the moon: one big cloud of curls, lit along the top
  const P = [0, C + H.ry + 0.115, 0.035], pr = 0.15, moon = (x, y, z, c) => c.multiplyScalar(0.62 + 0.95 * smooth(P[1] - 0.12, P[1] + 0.2, y) + 0.22 * Math.sin(x * 95 + Math.sin(y * 70) * 2) * Math.sin(y * 90 + z * 60)), fluff = { bone: 'hairA', color: K.hair, tile: 'wool', rough: 0.95, paint: moon };
  b.add(blob(pr, pr * 0.92, pr * 0.96, { w: 12, h: 8 }), { ...fluff, p: P });
  for (let i = 0; i < 18; i++) { const y = 1 - 1.8 * (i + 0.5) / 18, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996, s = 0.054 + 0.011 * Math.sin(i * 5.3); b.add(blob(s, s * 0.95, s, { w: Math.round(8 * q), h: Math.round(6 * q) }), { ...fluff, p: [P[0] + Math.cos(a) * r * pr * 0.88, P[1] + y * pr * 0.82, P[2] + Math.sin(a) * r * pr * 0.85], r: [i, i * 2, 0] }); }
  // the scarf goes round her head like a bandage, ties behind, and leaves two long tails
  const scarf = { color: K.top, tile: 'weave', rough: 0.9 }, tie = [0, C + 0.02, H.rz * 1.12], loop = (d, e) => { const p = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU - PI; p.push(S.skull(a, 0.5 + 0.47 * Math.cos(a) + e, d)); } return p; };
  for (const [e, r] of [[0.02, 0.0165], [0.17, 0.0165], [0.3, 0.014]]) b.add(tube(loop(0.034, e), r, { seg: Math.round(26 * q), sides: 5 }), { ...scarf, bone: 'head', paint: (x, y, z, c) => c.multiplyScalar(0.8 + 0.3 * Math.sin(Math.atan2(x, z) * 13 + y * 120)) });
  b.add(blob(0.03, 0.026, 0.022, { w: 10, h: 7 }), { ...scarf, bone: 'head', p: tie });
  for (const [d, l] of [[1, 0.36], [-0.8, 0.28]]) { const [x, y, z] = tie, tl = [[x, y, z + 0.004], [x + d * 0.03, y - 0.06, z + 0.05], [x + d * 0.05, y - l * 0.55, z + 0.062], [x + d * 0.075, y - l, z + 0.05]]; b.add(tube(tl, [0.01, 0.022, 0.027, 0.02], { seg: 9, sides: 5, flat: 0.28, normal: [0.35 * d, 0, 1] }), { ...scarf, skin: (px, py) => ['head', 'hairB', smooth(y + 0.01, y - 0.1, py)], paint: (px, py, pz, c) => { if (py < y - l + 0.035) c.set('#dccfb2'); c.multiplyScalar(0.85 + 0.2 * Math.sin(py * 90)); } }); }
  // glasses: big, round, bright at the edge, mended at the hinge. They have their own bone, because they slip
  const gz = S.front(H.ex, H.ey) - 0.05, W = { bone: 'specs', color: '#d8d2c4', metal: 0.6, rough: 0.3, emit: 0.16 }, gr = 0.0565, gx = H.ex + 0.004;
  for (const k of [-1, 1]) {
    b.add(torus(gr, 0.0054, 26, 6), { ...W, p: [k * gx, C + H.ey - 0.002, gz], r: [0, -k * 0.14, 0] });
    b.add(tube([[k * (gx + gr), C + H.ey + 0.008, gz + 0.01], [k * (H.rx * 1.02 + 0.008), C + 0.016, -0.075], [k * (H.rx * 1.02 + 0.012), C + 0.004, 0.032]], 0.0042, { seg: 8, sides: 4 }), { ...W, emit: 0 });
    for (const [a0, a1, r] of [[2.1, 2.85, 0.044], [-0.75, -0.42, 0.045]]) { const p = []; for (let i = 0; i <= 5; i++) { const a = lerp(a0, a1, i / 5); p.push([k * gx + Math.cos(a) * r, C + H.ey - 0.002 + Math.sin(a) * r, gz - 0.002]); } b.add(tube(p, [0.0008, 0.0032, 0.0008], { seg: 5, sides: 4 }), { bone: 'specs', color: '#eef4ff', emit: 0.55 }); } // light on the glass
  }
  b.add(tube([[-0.016, C + H.ey + 0.008, gz - 0.006], [0, C + H.ey + 0.019, gz - 0.013], [0.016, C + H.ey + 0.008, gz - 0.006]], 0.0048, { seg: 5, sides: 5 }), W);
  b.add(blob(0.011, 0.009, 0.0095, { e1: 4, e2: 4, w: 8, h: 6 }), { bone: 'specs', color: '#e3d8c0', tile: 'weave', p: [gx + gr + 0.002, C + H.ey + 0.007, gz + 0.012] });
  for (const k of [-1, 1]) b.add(torus(0.017, 0.0032, 14, 5), { bone: 'head', color: '#c9ccd2', metal: 0.8, rough: 0.25, p: [k * (H.rx * S.W(-0.03) + 0.012), C - 0.078, 0.016], r: [0, k * 0.5, 0] });
  // a pencil behind one ear
  { const x = H.rx * 1.04 + 0.006; b.add(tube([[x, C + 0.036, -0.085], [x + 0.008, C + 0.05, 0.075]], 0.0052, { seg: 2, sides: 6 }), { bone: 'head', color: '#b8432c' }); b.add(tube([[x, C + 0.036, -0.085], [x - 0.001, C + 0.0345, -0.104]], [0.0052, 0.0006], { seg: 2, sides: 6 }), { bone: 'head', color: '#d8c09a' }); }

  // blouse and ribbon
  const shirt = [[M.hip - 0.02, 0.112, 0.092], [0.94, 0.106, 0.088], [1.03, 0.108, 0.088], [1.13, 0.114, 0.086], [1.2, 0.1, 0.074], [1.25, 0.056, 0.054], [1.285, 0.047, 0.049]], on = cloth(shirt);
  trunk(b, K, shirt, { color: K.shirt, tile: 'weave', q, seg: 18, fold: 0.02 });
  b.add(torus(0.05, 0.011, 18, 6), { bone: 'chest', color: K.shirt, tile: 'weave', p: [0, 1.277, 0], r: [PI / 2 + 0.08, 0, 0] });
  for (const k of [-1, 1]) { b.add(blob(0.026, 0.0125, 0.008, { w: 9, h: 6 }), { bone: 'chest', color: '#241d1e', p: [k * 0.024, 1.25, -0.064], r: [0, k * 0.3, k * 0.32] }); b.add(tube([[k * 0.004, 1.246, -0.066], [k * 0.012, 1.19, -0.088], [k * 0.02, 1.13, -0.094]], [0.006, 0.0085, 0.007], { seg: 5, sides: 5, flat: 0.4, normal: [0, 0, 1] }), { bone: 'chest', color: '#241d1e' }); }
  b.add(blob(0.0095, 0.0095, 0.008, { w: 7, h: 6 }), { bone: 'chest', color: '#241d1e', p: [0, 1.25, -0.068] });
  for (const y of [1.08, 1.01, 0.94]) knob(b, '#5b4a3a', on(0, y, 0.002), 0.0075, { bone: 'spine' });

  // the coat: her grandmother's, to the knee, with a collar that stands up
  const trim = shade(K.top, 0.58), y0 = 0.42, y1 = 1.245, sk = hemSkin(M, y0), prof = y => { const r = y > 1.14 ? lerp(0.125, 0.06, smooth(1.14, 1.24, y)) : y > 0.95 ? lerp(0.114, 0.125, smooth(0.95, 1.12, y)) : lerp(0.2, 0.114, Math.pow(smooth(y0 - 0.12, 0.96, y), 0.8)); return [r, r * 0.84]; };
  const at = (u, v) => { const y = lerp(y0, y1, v), g = 0.2 + 0.2 * Math.pow(1 - v, 1.5) + 0.62 * smooth(0.7, 1, v), a = lerp(g, TAU - g, u), [px, pz] = prof(y), f = 1 + (0.055 * Math.sin(a * 9 + 1) + 0.02 * Math.sin(a * 17)) * smooth(0.9, y0, y); return [Math.sin(a) * px * f, y - 0.014 * Math.sin(a * 2 + 0.6) * (1 - v), -Math.cos(a) * pz * f]; };
  b.add(surface(Math.round(34 * q), 13, at, { closed: false, uvScale: [11, 8] }), { color: K.top, tile: 'knit', rough: 0.92, skin: sk, paint: (x, y, z, c) => c.multiplyScalar((0.62 + 0.42 * smooth(y0, 1.05, y)) * (1 - 0.2 * smooth(0.03, 0, Math.abs(Math.sin(Math.atan2(x, -z) * 4.5 + 0.5)) * 0.1) * smooth(0.9, 0.5, y))) });
  for (const u of [0, 1]) { const p = []; for (let i = 0; i <= 10; i++) { const r = at(u, i / 10); p.push([r[0] * 1.02, r[1], r[2] * 1.03]); } b.add(tube(p, 0.0125, { seg: 12, sides: 4, uvd: 14 }), { color: trim, tile: 'rib', skin: sk }); }
  { const p = []; for (let i = 0; i <= 16; i++) p.push(at(i / 16, 0.005)); b.add(tube(p, 0.013, { seg: 24, sides: 4, uvd: 14 }), { color: trim, tile: 'rib', skin: sk }); }
  b.add(surface(Math.round(22 * q), 4, (u, v) => { const a = lerp(0.85, TAU - 0.85, u), r = lerp(0.068, 0.088, v) + 0.01 * Math.sin(v * PI); return [Math.sin(a) * r * 1.06, 1.206 + v * (0.06 + 0.012 * -Math.cos(a)), -Math.cos(a) * r]; }, { closed: false, uvScale: [8, 2] }), { bone: 'chest', color: trim, tile: 'rib' });
  for (const k of [-1, 1]) {
    sleeve(b, k, K, q, { rings: [[1.25, 0.03], [1.222, 0.052], [1.15, 0.052], [1.05, 0.046], [0.97, 0.044], [0.92, 0.045], [0.84, 0.046], [0.74, 0.052], [0.69, 0.056], [0.672, 0.052]], color: K.top, cuff: trim, f: 1 });
    hand(b, k, K, q, { nail: '#cdb7a2', tint: (i, t, c) => { if (k > 0 && (i === 0 || i === 4) && t > 0.72) c.multiplyScalar(0.55); } }); // ink on the writing fingers
    leg(b, k, K, q, { tile: 'weave', r: [0.066, 0.05, 0.046, 0.047], cuff: 0.0 });
    shoe(b, k, K, q, { shaft: 0.07, sole: '#2b1b12', soleH: 0.026, lace: '#c9b48e', laces: 5, tile: 'leather', rough: 0.45, bow: true, len: 0.94, wide: 0.94 });
    const px = at(k > 0 ? 0.11 : 0.89, 0.36); b.add(blob(0.044, 0.05, 0.012, { e1: 4, e2: 4, w: 10, h: 7 }), { skin: sk, color: shade(K.top, 0.82), tile: 'knit', p: [px[0], px[1], px[2] - 0.004], r: [0, -k * 0.6, 0] }); stitches(b, [[px[0] - 0.034, px[1] - 0.046, px[2] - 0.012 + (k < 0 ? 0.02 : -0.006)], [px[0] + 0.034, px[1] - 0.046, px[2] - 0.012 + (k > 0 ? 0.02 : -0.006)]], 4, { skin: sk, color: '#d8cba8' });
  }
  b.add(blob(0.096, 0.075, 0.08, { e1: 2.5, e2: 2.5, w: 14, h: 9 }), { bone: 'hips', color: K.pants, tile: 'weave', p: [0, M.hip - 0.02, 0] });
  // satchel: a strap across the chest, a notebook that has everything in it
  b.add(tube([[0.115, 1.21, 0.03], [0.1, 1.225, -0.03], [0.05, 1.14, -0.118], [-0.05, 1.0, -0.125], [-0.128, 0.88, -0.09], [-0.165, 0.78, -0.02]], 0.0125, { seg: 18, sides: 5, flat: 0.35, normal: [0.3, 0.3, -1] }), { color: '#5a3422', tile: 'leather', skin: (x, y) => (y < M.spine ? ['hips', 'spine', smooth(0.85, M.spine, y)] : ['spine', 'chest', smooth(M.spine, M.chest, y)]) });
  b.add(tube([[0.115, 1.21, 0.03], [0.06, 1.12, 0.112], [-0.06, 0.97, 0.118], [-0.165, 0.78, 0.03]], 0.0125, { seg: 12, sides: 5, flat: 0.35, normal: [0, 0, 1] }), { color: '#5a3422', tile: 'leather', skin: (x, y) => (y < M.spine ? ['hips', 'spine', smooth(0.85, M.spine, y)] : ['spine', 'chest', smooth(M.spine, M.chest, y)]) });
  const bag = { bone: 'coat', tile: 'leather', r: [0, 0, 0.1] }; b.add(blob(0.032, 0.075, 0.088, { e1: 5, e2: 5, w: 8, h: 6 }), { ...bag, color: '#6a3f28', p: [-0.208, 0.71, 0.01] }); b.add(blob(0.0345, 0.045, 0.091, { e1: 5, e2: 5, w: 8, h: 6 }), { ...bag, color: '#7d4c30', p: [-0.21, 0.748, 0.01] }); b.add(blob(0.007, 0.013, 0.011, { e1: 4, e2: 4, w: 7, h: 5 }), { ...bag, color: '#c9ccd2', metal: 0.7, p: [-0.247, 0.706, 0.01] });
  b.add(blob(0.013, 0.062, 0.05, { e1: 6, e2: 6, w: 8, h: 6 }), { ...bag, color: '#d9cfb8', p: [-0.196, 0.785, -0.012], r: [0.12, 0, 0.1] }); b.add(blob(0.0165, 0.065, 0.049, { e1: 6, e2: 6, w: 8, h: 6 }), { ...bag, color: '#8a2f26', p: [-0.196, 0.786, -0.008], r: [0.12, 0, 0.1] });
  // the watch says 3:07
  const wx = -M.haX, wy = M.haY + 0.026; b.add(torus(0.0245, 0.0062, 16, 5), { bone: 'elL', color: '#5a3422', tile: 'leather', p: [wx, wy, 0], r: [PI / 2, 0, 0] }); b.add(blob(0.007, 0.0165, 0.0165, { w: 8, h: 6 }), { bone: 'elL', color: '#c9ccd2', metal: 0.7, rough: 0.3, p: [wx - 0.026, wy, 0] }); b.add(blob(0.0035, 0.0125, 0.0125, { w: 10, h: 4 }), { bone: 'elL', color: '#f0ead8', emit: 0.12, p: [wx - 0.0315, wy, 0] });
  flashlight(b, K);
}
