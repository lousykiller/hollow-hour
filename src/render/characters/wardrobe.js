// Who the puppets are and what they wear. One strong colour each, so friends are easy to find in the dark.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, surface, loft, blob, tube, torus } from './core.js';
import { PI, TAU, HC, RX, RY, RZ, EX, EY, ER, rx, ry, shade, frontZ, skullPt, head, clump, cap, joint, torsoSkin, armX, wrinkle, hand, leg, boot, stitches, patchOn, flashlight, headset, hairPaint } from './carve.js';

export const LOOK = {
  milo: { height: 1.66, freckles: 1, skin: '#b9845e', hair: '#2e1c12', eye: '#6b3d1c', blush: '#b0402f', under: '#7d5538', jaw: 0.4, brow: 1.1, cheek: 1, chin: 1, nose: 1.25, line: '#24140c', lip: '#6e2f28', top: '#c8921a', pants: '#2a3044', shoe: '#8f2f28', lids: 0.12, smirk: 1 },
  sage: { lid: -0.14, mouth: 0.85, noseW: 1.3, noseH: 0.9, height: 1.68, skin: '#80503a', hair: '#191110', eye: '#5a3015', blush: '#8e3a30', under: '#573422', wide: 0.96, tall: 0.96, jaw: 0.46, brow: 0.7, cheek: 1.25, chin: 0.8, nose: 0.95, line: '#120a08', lip: '#5a2524', browW: 0.8, top: '#4a6b43', pants: '#54443a', shoe: '#5e3220', shirt: '#d9ccb0' },
  dex: { lid: 0.04, mouth: 1.15, noseW: 1.15, noseH: 1.12, bend: 0.007, height: 1.74, skin: '#cf9470', hair: '#7a4a22', eye: '#3f6a80', blush: '#b8483c', under: '#93613f', wide: 1.05, tall: 1.03, jaw: 0.2, brow: 1.7, cheek: 0.8, chin: 1.9, nose: 1.35, line: '#4a2a14', lip: '#7a3830', browW: 1.35, smirk: 1, top: '#8a2024', pants: '#2c3346', shoe: '#ded4c0', bone: '#ddd2b8' },
  ivy: { lid: 0.06, mouth: 0.68, smirk: 0, noseW: 0.9, noseH: 0.72, height: 1.6, skin: '#dcb08e', hair: '#14121a', eye: '#33222a', blush: '#c0605a', under: '#a0765a', wide: 0.95, tall: 1.0, jaw: 0.5, brow: 0.45, cheek: 1.0, chin: 0.6, nose: 0.8, line: '#17121a', lip: '#8a3a44', browW: 0.7, top: '#5b3f8c', pants: '#24222c', shoe: '#1f1c24' },
  wren: { lid: -0.3, mouth: 1.1, gap: 1, noseW: 0.95, noseH: 0.7, height: 1.5, skin: '#dba27e', hair: '#9c4a22', eye: '#4a7048', blush: '#c04c38', under: '#a06a48', freckles: 1, wide: 0.99, tall: 0.95, jaw: 0.42, brow: 0.6, cheek: 1.1, chin: 0.9, nose: 0.9, line: '#7a3a1c', lip: '#8c3c32', browW: 0.9, top: '#d9ae22', pants: '#3a5262', shoe: '#9c2422', accent: '#3a7470' },
};
// a sleeve from shoulder to wrist: rings are [height, radius]
const SLEEVE = [[1.165, 0.03], [1.14, 0.055], [1.08, 0.058], [0.98, 0.05], [0.9, 0.047], [0.86, 0.047], [0.78, 0.047], [0.71, 0.05], [0.672, 0.052], [0.65, 0.048]];
function sleeve(b, k, h, q, { color, tile = 'knit', rough = 0.92, rings = SLEEVE, f = 1, cuff = null, cuffTile = 'rib', heap = 1, paint = null, handPaint = null }) {
  const S = k < 0 ? 'L' : 'R', low = rings[rings.length - 1];
  b.add(loft(rings.map(([y, r]) => ({ y, x: armX(y, k) - k * Math.max(0, y - 1.075) * 0.62, rx: r * f, rz: r * f * 1.06 })), { seg: Math.round(14 * q), sub: 2, fold: (a, y) => 1 + 0.1 * heap * Math.sin(y * 160 + a * 2) * wrinkle(y, low[0] + 0.05, 0.05) + 0.07 * Math.sin(y * 120 + a) * wrinkle(y, 0.87, 0.04) }),
    { color, tile, rough, skin: joint('sh' + S, 'el' + S, 0.87, 0.05), paint: paint || ((x, y, z, c) => c.multiplyScalar(0.8 + 0.2 * smooth(0.65, 1.0, y))) });
  if (cuff) b.add(loft([{ y: low[0] + 0.02, x: armX(low[0], k), rx: low[1] * f * 0.98 }, { y: low[0] - 0.012, x: armX(low[0], k), rx: low[1] * f * 0.86 }], { seg: 12, capA: false, capB: false }), { color: cuff, tile: cuffTile, bone: 'el' + S });
  hand(b, k, h, q);
}
function trunk(b, rings, { color, tile = 'knit', q, fold = 0.03, paint = null, rough = 0.9, seg = 26 }) {
  b.add(loft(rings.map(([y, rx, rz, z = 0]) => ({ y, rx, rz, z, e: 2.4 })), { seg: Math.round(seg * q), sub: 2, capB: false, fold: (a, y) => 1 + fold * Math.sin(a * 6 + y * 26) * smooth(1.0, 0.72, y) }), { color, tile, rough, skin: torsoSkin, paint: paint || ((x, y, z, c) => c.multiplyScalar(0.76 + 0.28 * smooth(0.68, 1.05, y))) });
}
// an open front: a coat, a cardigan. prof(y) = [rx, rz], gap(v) = half the opening in radians
function openCoat(b, y0, y1, prof, gap, { color, tile, q, trim, wob = 0.02, rough = 0.9, bone, lift = 1, paint }) {
  const at = (u, v) => { const y = lerp(y0, y1, v), g = gap(v), a = lerp(g, TAU - g, u), [px, pz] = prof(y), f = 1 + wob * Math.sin(a * 8 + y * 10) * smooth(0.95, y0, y); return [Math.sin(a) * px * f, y - 0.018 * Math.sin(a * 2 + 0.6) * (1 - v), -Math.cos(a) * pz * f]; };
  const o = bone ? { bone } : { skin: torsoSkin }; b.add(surface(Math.round(32 * q), 14, at, { closed: false, uvScale: [10, 5] }), { color, tile, rough, ...o, paint: paint || ((x, y, z, c) => c.multiplyScalar(0.74 + 0.3 * smooth(y0, 1.05, y))) });
  if (trim) { for (const u of [0, 1]) { const p = []; for (let i = 0; i <= 8; i++) { const r = at(u, i / 8); p.push([r[0] * 1.02, r[1], r[2] * 1.03]); } b.add(tube(p, 0.0115, { seg: 14, sides: 5, uvd: 14 }), { color: trim, tile: 'rib', ...o }); }
    const p = []; for (let i = 0; i <= 14; i++) p.push(at(i / 14, 0.01)); b.add(tube(p, 0.012, { seg: 24, sides: 5, uvd: 14 }), { color: trim, tile: 'rib', bone: bone || 'hips' }); }
  return at;
}
const seat = (b, h, tile = 'denim') => b.add(blob(0.12, 0.085, 0.1, { e1: 2.5, e2: 2.5, w: 14, h: 9 }), { bone: 'hips', color: h.pants, tile, p: [0, 0.735, 0] });
const knob = (b, color, x, y, z, r = 0.012, bone = 'chest') => { b.add(blob(r, r, r * 0.45, { w: 9, h: 5 }), { bone, color, rough: 0.35, p: [x, y, z] }); };
// a heavy lock of yarn hanging from the crown to elevation e1, d = how far it stands off
function yarn(b, h, a, e1, r, { d = 0.045, sway = 0, e0 = 1.3, tip = 0.35, flat = 1.5, seg = 8, color } = {}) {
  clump(b, h, [[a, e0, 0.02], [a + sway * 0.3, lerp(e0, e1, 0.35), d], [a + sway * 0.7, lerp(e0, e1, 0.7), d * 1.15], [a + sway, e1, d * 0.8]], r, { flat, seg, taper: [0.75, 1.05, 1, tip], color });
}
export const WARDROBE = {
  milo(b, h, q) {
    // hair: a storm of carved clumps, all blown to one side
    cap(b, h, { front: 0.66, side: 0.12, back: -0.5, lift: 0.022, q }); const R = seeded(8);
    for (let i = 0; i < 17; i++) { const a = i * 2.4 % TAU - PI, e = 0.62 + R() * 0.62, d = 0.32 + R() * 0.3; clump(b, h, [[a, e + 0.2, 0.012], [a + d * 0.5, e + 0.06, 0.062 + R() * 0.02], [a + d, e - 0.2, 0.066], [a + d * 1.15, e - 0.42, 0.04 + R() * 0.03]], 0.036 + R() * 0.012, { flat: 1.5, seg: 6 }); }
    for (const [a, l, w] of [[-0.75, 0.085, 0.04], [-0.35, 0.105, 0.046], [0.1, 0.1, 0.044], [0.5, 0.08, 0.036]]) clump(b, h, [[a - 0.35, 1.2, 0.02], [a, 1.0, l], [a + 0.32, 0.72, l * 0.95], [a + 0.55, 0.5, l * 0.45]], w, { flat: 1.6, seg: 7 });
    for (const [a, e] of [[1.35, 0.42], [1.62, 0.3], [-1.35, 0.42], [-1.62, 0.3], [2.0, 0.1], [-2.0, 0.1], [2.5, -0.1], [-2.5, -0.1], [3.05, -0.14]]) clump(b, h, [[a - 0.1, e + 0.5, 0.012], [a, e + 0.2, 0.03], [a + 0.12, e - 0.1, 0.022], [a + 0.2, e - 0.36, 0.008]], 0.034, { flat: 1.9, seg: 5 }); // round the ears and down the neck
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4; clump(b, h, [[a + 2.6, 1.35, 0.03], [a, 1.5, 0.075], [a, 1.15, 0.085], [a + 0.3, 0.85, 0.06]], 0.045, { flat: 1.5, seg: 5 }); } // the crown
    clump(b, h, [[2.6, 1.3, 0.02], [2.3, 1.45, 0.1], [1.6, 1.35, 0.15], [1.2, 1.25, 0.16]], 0.02, { flat: 1.2 }); // the one that never lies down
    // hoodie, two sizes too big, its hem hanging crooked
    const top = h.top, B = { color: top, tile: 'knit', rough: 0.92 }, dirt = (x, y, z, c) => c.multiplyScalar(0.74 + 0.32 * smooth(0.68, 1.05, y) - 0.12 * smooth(0.02, 0.0, Math.abs(y - 0.735)));
    b.add(loft([{ y: 0.655, rx: 0.15, rz: 0.118 }, { y: 0.69, rx: 0.172, rz: 0.138 }, { y: 0.76, rx: 0.18, rz: 0.15 }, { y: 0.86, rx: 0.152, rz: 0.128 }, { y: 0.98, rx: 0.138, rz: 0.112 }, { y: 1.08, rx: 0.134, rz: 0.097 }, { y: 1.135, rx: 0.108, rz: 0.08 }, { y: 1.165, rx: 0.066, rz: 0.062 }].map(r => ({ e: 2.4, ...r })), { seg: Math.round(28 * q), sub: 2, capB: false,
      fold: (a, y) => 1 + 0.045 * Math.sin(a * 6 + y * 26) * smooth(1.0, 0.72, y) + 0.05 * Math.sin(a * 2 - y * 50) * wrinkle(y, 0.75, 0.05) }), { ...B, skin: torsoSkin, paint: dirt });
    b.add(loft([{ y: 0.63, rx: 0.138, rz: 0.108 }, { y: 0.65, rx: 0.15, rz: 0.118 }, { y: 0.682, rx: 0.15, rz: 0.12 }], { seg: Math.round(26 * q), capA: false, capB: false }), { color: shade(top, 0.72), tile: 'rib', bone: 'hips' });
    for (const k of [-1, 1]) { const S = k < 0 ? 'L' : 'R'; // sleeves: narrow at the shoulder, a heap of cloth at the wrist
      b.add(loft([[1.165, 0.03], [1.14, 0.056], [1.08, 0.062], [0.98, 0.054], [0.9, 0.052], [0.86, 0.053], [0.78, 0.057], [0.71, 0.066], [0.672, 0.064], [0.65, 0.05]].map(([y, r]) => ({ y, x: armX(y, k), rx: r, rz: r * 1.06 })).map(r => ({ ...r, x: r.x - k * Math.max(0, r.y - 1.075) * 0.55 })), { seg: Math.round(14 * q), sub: 2, fold: (a, y) => 1 + 0.13 * Math.sin(y * 170 + a * 2) * wrinkle(y, 0.7, 0.06) + 0.08 * Math.sin(y * 120 + a) * wrinkle(y, 0.87, 0.04) }), { ...B, skin: joint('sh' + S, 'el' + S, 0.87, 0.05), paint: (x, y, z, c) => { if (k > 0 && x > armX(y, k) + 0.012 && Math.abs(y - 0.83) < 0.045 && Math.abs(z) < 0.05) c.set('#4d6670'); c.multiplyScalar(0.8 + 0.2 * smooth(0.65, 1.0, y)); } });
      b.add(loft([{ y: 0.668, x: armX(0.66, k), rx: 0.046 }, { y: 0.642, x: armX(0.64, k), rx: 0.041 }], { seg: 12, capA: false, capB: false }), { color: shade(top, 0.72), tile: 'rib', bone: 'el' + S }); hand(b, k, h, q);
      }
    // hood: a heavy sack behind the head
    b.add(surface(Math.round(24 * q), 10, (u, v) => { const a = lerp(-2.5, 2.5, u), side = Math.cos(a / 2.5 * PI / 2), s = Math.sin(v * PI); return [Math.sin(a) * (0.082 + s * 0.05 + 0.03 * v), 1.2 - v * (0.05 + 0.2 * side * side) + 0.012 * Math.sin(a * 5) * v, Math.cos(a) * (0.075 + 0.03 * v) + 0.12 * s * side + 0.05 * v * side]; }, { closed: false, uvScale: [10, 4] }), { ...B, bone: 'cloth', paint: (x, y, z, c) => c.multiplyScalar(0.72 + 0.35 * smooth(0.98, 1.2, y)) });
    b.add(torus(0.086, 0.02, 22, 7, PI * 1.6), { bone: 'chest', color: shade(top, 0.8), tile: 'knit', p: [0, 1.172, 0.006], r: [-PI / 2 + 0.25, 0, -PI * 0.3] });
    for (const [k, l] of [[-1, 0.2], [1, 0.14]]) { b.add(tube([[k * 0.03, 1.15, -0.082], [k * 0.042, 1.1, -0.115], [k * 0.038, 1.15 - l * 0.7, -0.126], [k * 0.05, 1.15 - l, -0.132]], 0.0062, { seg: 7, sides: 5 }), { bone: 'chest', color: '#e2d8c2' }); b.add(blob(0.0095, 0.014, 0.0095, { w: 7, h: 6 }), { bone: 'chest', color: '#a99b80', p: [k * 0.05, 1.15 - l - 0.01, -0.132] }); }
    // pocket, sagging, with something in it
    b.add(blob(0.092, 0.055, 0.022, { e1: 3.4, e2: 3, w: 16, h: 9, deform: ([x, y, z]) => [x * (y > 0 ? 0.82 : 1), y - 0.006 * Math.cos(x * 30), z] }), { ...B, color: shade(top, 0.86), bone: 'spine', p: [0, 0.775, -0.136], r: [0.12, 0, 0] });
    stitches(b, [[-0.084, 0.735, -0.153], [0, 0.722, -0.16], [0.084, 0.735, -0.153]], 9, { bone: 'spine', color: '#5a3d10' }); stitches(b, [[-0.066, 0.825, -0.143], [-0.088, 0.75, -0.149]], 4, { bone: 'spine', color: '#5a3d10' }); stitches(b, [[0.066, 0.825, -0.143], [0.088, 0.75, -0.149]], 4, { bone: 'spine', color: '#5a3d10' });
    // a name tag sewn on by somebody who worries
    patchOn(b, [-0.07, 1.035, -0.112], 0.03, 0.014, [0.08, 0.25, 0.05], '#e6dcc6', { bone: 'chest', tile: 'weave' }); stitches(b, [[-0.094, 1.036, -0.113], [-0.046, 1.034, -0.125]], 3, { bone: 'chest', color: '#7a2a26' });
    b.add(blob(0.12, 0.085, 0.1, { e1: 2.5, e2: 2.5, w: 14, h: 9 }), { bone: 'hips', color: h.pants, tile: 'denim', p: [0, 0.735, 0] });
    for (const k of [-1, 1]) { leg(b, k, h.pants, q); boot(b, k, h.shoe, q); }
    // torn knee: the peg joint shows
    b.add(blob(0.03, 0.03, 0.016, { w: 10, h: 8 }), { bone: 'knR', color: h.skin, tile: 'skin', p: [0.084, 0.405, -0.052] }); b.add(torus(0.032, 0.007, 14, 5), { bone: 'knR', color: '#8b96ae', tile: 'wool', p: [0.084, 0.405, -0.051], s: [1, 1.1, 1] }); b.add(blob(0.007, 0.007, 0.006, { w: 6, h: 5 }), { bone: 'knR', color: '#4a3020', p: [0.084, 0.405, -0.067] });
    headset(b, q);
  },
  sage(b, h, q) {
    // close hair, two great puffs of wool, a parting drawn with a ruler
    cap(b, h, { front: 0.62, side: 0.16, back: -0.42, lift: 0.024, q }); const R = seeded(4);
    for (let i = 0; i < 26; i++) { const a = i * 2.4 % TAU - PI, e = Math.cos(a) > 0.3 ? 0.98 + R() * 0.45 : 0.1 + R() * 1.2, k = Math.sign(Math.sin(a)) || 1; clump(b, h, [[a, e - 0.2, 0.008], [a + k * 0.12, e, 0.03], [k * lerp(Math.abs(a), 1.7, 0.35), e + 0.22, 0.032], [k * lerp(Math.abs(a), 1.7, 0.6), e + 0.36, 0.02]], 0.026, { flat: 1.7, seg: 4, sides: 5 }); }
    for (const k of [-1, 1]) { const c = skullPt(k * 1.72, 0.86, h, 0.085); // tight coils, wound by somebody patient
      for (let i = 0; i < 13; i++) { const y = 1 - 2 * (i + 0.5) / 13, r = Math.sqrt(1 - y * y), a = i * 2.4; b.add(blob(0.034, 0.032, 0.034, { w: 8, h: 6, deform: ([x, yy, z], u, v) => { const n = 1 + 0.12 * Math.sin(u * TAU * 3 + v * 9); return [x * n, yy * n, z * n]; } }), { bone: 'head', color: h.hair, tile: 'wool', rough: 0.85, p: [c[0] + Math.cos(a) * r * 0.052 + k * 0.01, c[1] + y * 0.052, c[2] + Math.sin(a) * r * 0.052] }); }
      b.add(blob(0.056, 0.056, 0.056, { w: 10, h: 8 }), { bone: 'head', color: h.hair, tile: 'wool', p: [c[0] + k * 0.01, c[1], c[2]] }); const t = skullPt(k * 1.7, 0.84, h, 0.026); b.add(torus(0.036, 0.011, 14, 5), { bone: 'head', color: h.top, tile: 'wool', p: t, r: [PI / 2 - 0.3, 0, -k * 0.75] }); }
    for (const [a, k] of [[-0.62, -1], [0.7, 1]]) clump(b, h, [[a, 0.74, 0.01], [a + k * 0.1, 0.55, 0.05], [a + k * 0.16, 0.34, 0.03], [a + k * 0.1, 0.24, 0.045]], 0.0085, { flat: 1, seg: 7, sides: 5 });
    // round wire glasses, mended at the hinge
    const gz = frontZ(EX, EY, h) - 0.052, W = { bone: 'head', color: '#8a8478', metal: 0.7, rough: 0.35 };
    for (const k of [-1, 1]) { b.add(torus(0.054, 0.0048, 24, 5), { ...W, p: [k * (EX + 0.003), HC + EY - 0.002, gz], r: [0, -k * 0.16, 0] }); b.add(tube([[k * (EX + 0.055), HC + EY + 0.006, gz + 0.012], [k * (rx(h) + 0.01), HC + 0.014, -0.085], [k * (rx(h) + 0.014), HC + 0.004, 0.03]], 0.0042, { seg: 8, sides: 4 }), W); }
    b.add(tube([[-0.018, HC + EY + 0.008, gz - 0.008], [0, HC + EY + 0.02, gz - 0.014], [0.018, HC + EY + 0.008, gz - 0.008]], 0.0044, { seg: 5, sides: 4 }), W); b.add(blob(0.011, 0.009, 0.009, { e1: 4, e2: 4, w: 8, h: 6 }), { bone: 'head', color: '#e3d8c0', tile: 'weave', p: [EX + 0.056, HC + EY + 0.006, gz + 0.012] });
    // blouse, and a cardigan that was her grandmother's
    trunk(b, [[0.72, 0.12, 0.1], [0.8, 0.122, 0.102], [0.9, 0.116, 0.098], [1.02, 0.118, 0.092], [1.1, 0.104, 0.078], [1.155, 0.052, 0.054]], { color: h.shirt, tile: 'weave', q, fold: 0.02 });
    for (const k of [-1, 1]) b.add(blob(0.036, 0.0075, 0.03, { e2: 3, w: 10, h: 5 }), { bone: 'chest', color: h.shirt, tile: 'weave', p: [k * 0.03, 1.142, -0.062], r: [-0.75, k * 0.55, -k * 0.45] });
    for (const y of [1.09, 1.03, 0.97]) knob(b, '#5b4a3a', 0, y, -0.098 - (1.09 - y) * 0.02, 0.0075);
    const trim = shade(h.top, 0.62);
    openCoat(b, 0.6, 1.15, y => { const r = y > 1.08 ? lerp(0.132, 0.062, smooth(1.08, 1.16, y)) : lerp(0.166, 0.132, smooth(0.62, 0.98, y)); return [r, r * 0.82]; }, v => 0.24 + 0.1 * (1 - v) + 0.55 * smooth(0.62, 1, v), { color: h.top, tile: 'knit', q, trim, wob: 0.03 });
    for (const k of [-1, 1]) { sleeve(b, k, h, q, { color: h.top, cuff: trim, f: 1.02 }); leg(b, k, h.pants, q, { tile: 'weave', cuff: 0.06 }); boot(b, k, h.shoe, q, { sole: '#2b1b12', lace: '#c9b48e', toe: '#4a2618' }); }
    seat(b, h, 'weave');
    for (const k of [-1, 1]) { b.add(blob(0.042, 0.044, 0.014, { e1: 4, e2: 4, w: 10, h: 7 }), { bone: 'hips', color: shade(h.top, 0.86), tile: 'knit', p: [k * 0.098, 0.685, -0.108], r: [0, -k * 0.62, 0] }); stitches(b, [[k * 0.066, 0.655, -0.132], [k * 0.098, 0.642, -0.125], [k * 0.13, 0.655, -0.103]], 5, { bone: 'hips', color: '#d8cba8' }); }
    b.add(blob(0.03, 0.046, 0.012, { e1: 6, e2: 6, w: 8, h: 6 }), { bone: 'hips', color: '#6d2a22', tile: 'leather', p: [0.1, 0.732, -0.112], r: [0, -0.62, -0.12] }); b.add(blob(0.027, 0.042, 0.0085, { e1: 6, e2: 6, w: 8, h: 6 }), { bone: 'hips', color: '#d9cfb8', p: [0.103, 0.734, -0.108], r: [0, -0.62, -0.12] }); // the notebook
    b.add(tube([[0.118, 0.72, -0.12], [0.13, 0.8, -0.118]], 0.0055, { seg: 3, sides: 6 }), { bone: 'hips', color: '#a8452c' }); b.add(tube([[0.13, 0.8, -0.118], [0.133, 0.818, -0.1175]], [0.0055, 0.001], { seg: 2, sides: 6 }), { bone: 'hips', color: '#d8c09a' });
    for (const [x, y] of [[-0.045, 0.7], [-0.04, 0.8], [-0.043, 0.9]]) knob(b, '#8a5a34', x, y, -0.128 + (y - 0.7) * 0.06, 0.012, y < 0.75 ? 'hips' : 'spine');
    stitches(b, [[-0.13, 0.95, -0.062], [-0.1, 0.985, -0.09], [-0.075, 0.95, -0.103]], 5, { bone: 'chest', color: '#a03a2c' }); // darned in the wrong colour
  },
  dex(b, h, q) {
    // shaved sides and a tidal wave of carved hair
    cap(b, h, { front: 0.7, side: 0.16, back: -0.35, lift: 0.01, q });
    for (let i = 0; i < 7; i++) { const a = -0.95 + i * 0.3; clump(b, h, [[a * 0.8, 0.72, 0.004], [a * 0.75 + 0.02, 0.86, 0.09 - Math.abs(a) * 0.025], [a * 0.7 + 0.3, 1.18, 0.115 - Math.abs(a) * 0.02], [a * 0.5 + 1.2, 1.32, 0.07], [a * 0.3 + 2.1, 0.95, 0.02]], 0.042, { flat: 1.4, seg: 9, taper: [0.55, 1.15, 1.1, 0.8, 0.06] }); }
    for (let i = 0; i < 7; i++) { const a = 1.7 + i * 0.48; clump(b, h, [[a, 1.35, 0.02], [a + 0.1, 1.0, 0.035], [a + 0.15, 0.6, 0.02], [a + 0.2, 0.35, 0.004]], 0.04, { flat: 1.8, seg: 5 }); }
    // the plaster on his nose, from something he will not discuss
    const nz = frontZ(0, -0.01, h) - 0.028; b.add(blob(0.03, 0.0095, 0.0055, { e1: 5, e2: 3.5, w: 12, h: 5, deform: ([x, y, z]) => [x, y, z + Math.abs(x) * 0.62] }), { bone: 'head', color: '#e0c39a', tile: 'weave', p: [0, HC - 0.012, nz - 0.002], r: [0, 0, 0.14] });
    // varsity jacket: moth-eaten wool, cracked cream sleeves, the bravest jacket in the house
    const moth = (x, y, z, c) => { c.multiplyScalar(0.72 + 0.32 * smooth(0.68, 1.05, y)); if (Math.sin(x * 61 + 2) * Math.sin(y * 53) * Math.sin(z * 47 + 1) > 0.72) c.multiplyScalar(0.5); };
    trunk(b, [[0.7, 0.138, 0.112], [0.725, 0.16, 0.13], [0.79, 0.166, 0.136], [0.9, 0.158, 0.125], [1.0, 0.162, 0.118], [1.09, 0.162, 0.102], [1.14, 0.12, 0.084], [1.172, 0.062, 0.06]], { color: h.top, tile: 'wool', q, fold: 0.035, paint: moth });
    b.add(loft([{ y: 0.672, rx: 0.132, rz: 0.106 }, { y: 0.692, rx: 0.147, rz: 0.118 }, { y: 0.722, rx: 0.147, rz: 0.12 }], { seg: Math.round(24 * q), capA: false, capB: false }), { color: h.bone, tile: 'rib', bone: 'hips' });
    for (const k of [-1, 1]) { const S = k < 0 ? 'L' : 'R';
      sleeve(b, k, h, q, { color: h.bone, tile: 'leather', rough: 0.6, f: 1.12, cuff: h.top, paint: (x, y, z, c) => c.multiplyScalar((0.76 + 0.24 * smooth(0.65, 1.0, y)) * (Math.sin(y * 190 + z * 60) > 0.9 ? 0.7 : 1)) });
      b.add(blob(0.071, 0.052, 0.074, { w: 14, h: 10 }), { bone: 'sh' + S, color: h.top, tile: 'wool', p: [k * 0.158, 1.122, 0], r: [0, 0, -k * 0.5] });
      b.add(tube([[k * 0.128, 0.76, -0.1], [k * 0.095, 0.835, -0.119]], 0.0085, { seg: 4, sides: 5 }), { bone: 'spine', color: h.bone, tile: 'leather' });
      leg(b, k, h.pants, q, { r: 1.14 }); boot(b, k, h.shoe, q, { sole: '#8a2024', lace: '#20242e', toe: '#b9ac94' }); }
    for (const [y, c, r] of [[1.158, h.bone, 0.072], [1.175, h.top, 0.069], [1.19, h.bone, 0.066]]) b.add(torus(r, 0.0105, Math.round(22 * q), 6, PI * 1.72), { bone: 'chest', color: c, tile: 'rib', p: [0, y, 0.002], r: [-PI / 2 + 0.14, 0, -PI * 0.36] });
    b.add(tube([[0, 0.7, -0.128], [0, 0.79, -0.142], [0, 0.9, -0.131], [0, 1.0, -0.124], [0, 1.09, -0.108], [0, 1.15, -0.082]], 0.0085, { seg: 12, sides: 5 }), { color: h.bone, tile: 'weave', skin: torsoSkin });
    for (const [y, z] of [[0.74, -0.146], [0.83, -0.15], [0.92, -0.139], [1.01, -0.133]]) knob(b, '#d9d0bc', 0, y, z, 0.012, y < 0.9 ? 'spine' : 'chest');
    b.add(tube([[-0.112, 0.975, -0.106], [-0.104, 1.052, -0.103], [-0.083, 1.01, -0.115], [-0.062, 1.055, -0.114], [-0.05, 0.978, -0.125]], 0.0088, { seg: 22, sides: 5 }), { bone: 'chest', color: h.bone, tile: 'wool' });
    seat(b, h);
  },
  ivy(b, h, q) {
    // a heavy bob of black yarn, cut by herself, in the dark
    cap(b, h, { front: 0.6, side: 0.0, back: -0.62, lift: 0.028, q }); const R = seeded(9);
    for (let i = 0; i < 19; i++) { const a = 1.1 + i * ((TAU - 2.2) / 18), k = Math.sin(a) >= 0 ? 1 : -1; yarn(b, h, a, -0.62 - R() * 0.3, 0.026 + R() * 0.01, { d: 0.036 + R() * 0.02, sway: -k * (0.05 + R() * 0.1), tip: 0.35 + R() * 0.4, flat: 1.45 }); }
    for (let i = 0; i < 9; i++) { const a = -0.84 + i * 0.21; yarn(b, h, a, 0.44 - (i % 3) * 0.05 + 0.1 * Math.abs(a), 0.027, { d: 0.034, sway: 0.03, e0: 1.35, tip: 0.6, seg: 6 }); }
    // a paintbrush pushed through it
    const p = skullPt(1.45, 0.42, h, 0.075); b.add(tube([[p[0], p[1] + 0.05, p[2] + 0.1], [p[0] + 0.002, p[1] - 0.012, p[2] - 0.09]], [0.004, 0.0062], { seg: 3, sides: 6 }), { bone: 'head', color: '#8a5a34' }); b.add(tube([[p[0] + 0.002, p[1] - 0.012, p[2] - 0.09], [p[0] + 0.002, p[1] - 0.017, p[2] - 0.112]], 0.0066, { seg: 2, sides: 6 }), { bone: 'head', color: '#a8a294', metal: 0.7 }); b.add(blob(0.0095, 0.0095, 0.02, { w: 8, h: 6 }), { bone: 'head', color: '#3f8f8a', p: [p[0] + 0.002, p[1] - 0.02, p[2] - 0.127] });
    // a jumper that swallowed her, losing a thread
    trunk(b, [[0.6, 0.142, 0.12], [0.63, 0.168, 0.145], [0.7, 0.182, 0.158], [0.8, 0.17, 0.146], [0.92, 0.15, 0.122], [1.04, 0.142, 0.104], [1.12, 0.12, 0.086], [1.165, 0.07, 0.064]], { color: h.top, tile: 'knit', q, fold: 0.06, seg: 38 });
    for (const [c, x, y, z, w, r] of [['#b98f2e', 0.07, 0.86, -0.132, 0.026, 0.4], ['#37807b', -0.082, 0.95, -0.108, 0.022, -0.3], ['#a8455e', -0.035, 0.76, -0.156, 0.03, 0.15]]) { patchOn(b, [x, y, z], w, w * 1.1, [y < 0.9 ? 0.08 : -0.12, -x * 6, r], c, { bone: 'spine', tile: 'weave' }); stitches(b, [[x - w, y + w * 0.9, z - 0.004], [x + w, y + w * 0.9 + r * 0.02, z - 0.002]], 4, { bone: 'spine', color: '#d8cdb8' }); }
    b.add(loft([{ y: 0.572, rx: 0.13, rz: 0.108 }, { y: 0.592, rx: 0.152, rz: 0.13 }, { y: 0.628, rx: 0.153, rz: 0.133 }], { seg: 24, capA: false, capB: false }), { color: shade(h.top, 0.7), tile: 'rib', bone: 'hips' });
    b.add(loft([{ y: 1.125, rx: 0.085, rz: 0.078 }, { y: 1.16, rx: 0.077, rz: 0.071 }, { y: 1.2, rx: 0.066, rz: 0.062 }, { y: 1.196, rx: 0.052, rz: 0.05 }], { seg: 18, capA: false, capB: false, fold: a => 1 + 0.04 * Math.sin(a * 5) }), { color: shade(h.top, 0.78), tile: 'rib', bone: 'chest' });
    const wide = [[1.165, 0.03], [1.135, 0.058], [1.06, 0.06], [0.96, 0.054], [0.87, 0.054], [0.78, 0.062], [0.69, 0.071], [0.63, 0.074], [0.592, 0.06]];
    for (const k of [-1, 1]) { sleeve(b, k, { ...h, blush: k < 0 ? '#3f8f8a' : '#c79a34' }, q, { color: h.top, rings: wide, cuff: shade(h.top, 0.7), heap: 1.4 }); leg(b, k, h.pants, q, { r: 0.86, cuff: 0.0, tile: 'knit' }); boot(b, k, h.shoe, q, { sole: '#cfc6d0', lace: '#b8506a', toe: '#2b2732' }); }
    b.add(tube([[0.12, 0.6, -0.085], [0.135, 0.52, -0.1], [0.118, 0.44, -0.11], [0.14, 0.37, -0.105], [0.125, 0.33, -0.12]], 0.0038, { seg: 14, sides: 4 }), { bone: 'coat', color: h.top, tile: 'wool' });
    seat(b, h, 'knit');
  },
  wren(b, h, q) {
    // the raincoat hood stays up. The plaits escape
    cap(b, h, { front: 0.6, side: 0.0, back: -0.5, lift: 0.012, q });
    for (let i = 0; i < 8; i++) { const a = -0.8 + i * 0.22; yarn(b, h, a, 0.4 - (i % 2) * 0.07 + 0.12 * Math.abs(a), 0.026, { d: 0.022, sway: -0.12, e0: 1.2, tip: 0.1, seg: 6 }); }
    for (const k of [-1, 1]) { let [x, y, z] = skullPt(k * 1.05, -0.35, h, 0.028); // plaits that stick out, because there is wire in them
      for (let i = 0; i < 6; i++) { b.add(blob(0.027 - i * 0.002, 0.026, 0.025 - i * 0.0015, { w: 9, h: 7 }), { bone: 'head', color: h.hair, tile: 'hair', p: [x, y, z], r: [0, 0, i % 2 ? 0.45 : -0.45], paint: (px, py, pz, c) => c.multiplyScalar(0.8 + 0.25 * (i % 2)) }); x += k * (0.012 + i * 0.005); y -= 0.033 - i * 0.004; z -= 0.004; }
      b.add(torus(0.013, 0.008, 10, 5), { bone: 'head', color: h.accent, p: [x, y, z], r: [PI / 2, 0, k * 0.6] }); b.add(tube([[x, y, z], [x + k * 0.016, y - 0.012, z], [x + k * 0.036, y - 0.014, z - 0.004]], [0.009, 0.013, 0.002], { seg: 4, sides: 5 }), { bone: 'head', color: h.hair, tile: 'hair' }); }
    const oil = (x, y, z, c) => { c.multiplyScalar(0.68 + 0.36 * smooth(0.45, 1.1, y)); if (Math.sin(x * 37 + 1) * Math.sin(y * 29 + z * 31) > 0.86) c.multiplyScalar(0.72); }, C = { color: h.top, tile: 'rubber', rough: 0.32 };
    // hood: a stiff oilskin cowl with a point at the back
    const hood = (u, v) => { const a = lerp(-2.42, 2.42, u), t = v * PI * 0.5, rr = Math.pow(Math.cos(t), 0.7), px = Math.sin(a) * (rx(h) + 0.045) * rr, back = Math.sin(t); const y = Math.cos(a) * (ry(h) + 0.052) * rr; return [px, HC + 0.004 + y + back * 0.03, -0.075 + v * 0.02 + back * 0.29 - 0.03 * Math.cos(a) * (1 - v)]; };
    b.add(surface(Math.round(30 * q), 10, hood, { closed: false, uvScale: [8, 4] }), { ...C, bone: 'head', paint: (x, y, z, c) => c.multiplyScalar(0.72 + 0.3 * smooth(1.2, 1.6, y)) });
    { const p = []; for (let i = 0; i <= 18; i++) p.push(hood(i / 18, 0)); b.add(tube(p, 0.0125, { seg: 30, sides: 6 }), { ...C, bone: 'head', color: shade(h.top, 0.8) }); }
    // coat: an A-line bell, buttoned wrong
    const at = openCoat(b, 0.45, 1.165, y => { const r = y > 1.08 ? lerp(0.13, 0.064, smooth(1.08, 1.17, y)) : lerp(0.225, 0.13, smooth(0.45, 1.0, y)); return [r, r * 0.84]; }, v => 0.03 + 0.09 * (1 - v), { ...C, q, wob: 0.035, paint: oil });
    b.add(tube([0, 0.25, 0.5, 0.75, 1].map(v => { const p = at(0, v); return [p[0] - 0.004, p[1], p[2] * 1.02]; }), 0.008, { seg: 14, sides: 5 }), { ...C, color: shade(h.top, 0.72), skin: torsoSkin });
    for (const [y, d] of [[0.66, 0.012], [0.8, -0.008], [0.94, 0.012]]) { const z = -at(0, (y - 0.45) / 0.715)[2] * -1.04; b.add(tube([[-0.034, y + d, z + 0.004], [0, y, z - 0.008], [0.034, y - d, z + 0.004]], [0.0075, 0.0095, 0.0075], { seg: 6, sides: 6 }), { bone: y < 0.78 ? 'hips' : 'spine', color: '#6a4630', tile: 'leather' }); b.add(tube([[0.02, y - 0.004, z - 0.004], [0.052, y - 0.002, z + 0.006]], 0.0035, { seg: 3, sides: 4 }), { bone: y < 0.78 ? 'hips' : 'spine', color: '#e0d4b8' }); }
    for (const k of [-1, 1]) { const S = k < 0 ? 'L' : 'R';
      sleeve(b, k, h, q, { ...C, f: 1.22, cuff: shade(h.top, 0.76), cuffTile: 'rubber', paint: oil, heap: 0.6 });
      b.add(blob(0.05, 0.042, 0.014, { e1: 4, e2: 4, w: 10, h: 7 }), { ...C, bone: 'hips', color: shade(h.top, 0.86), p: [k * 0.105, 0.655, -0.138], r: [-0.14, -k * 0.5, 0] }); b.add(blob(0.054, 0.014, 0.016, { e1: 4, e2: 4, w: 10, h: 5 }), { ...C, bone: 'hips', color: shade(h.top, 0.78), p: [k * 0.105, 0.692, -0.137], r: [-0.14, -k * 0.5, 0] });
      leg(b, k, h.pants, q, { r: 0.95, cuff: 0.0 }); }
    // one sneaker, one red welly. She says it's a look
    boot(b, -1, '#d8cfbd', q, { sole: '#a9a294', lace: h.accent, toe: '#c4b9a4' }); b.add(loft([{ y: 0.2, x: -0.088, rx: 0.048 }, { y: 0.12, x: -0.091, rx: 0.045 }], { seg: 12, capA: false, capB: false, fold: (a, y) => 1 + 0.06 * Math.sin(y * 200) }), { bone: 'knL', color: '#c0708a', tile: 'rib' });
    b.add(loft([{ y: 0.335, x: 0.086, rx: 0.072, rz: 0.076 }, { y: 0.24, x: 0.088, rx: 0.064, rz: 0.068 }, { y: 0.14, x: 0.091, rx: 0.06, rz: 0.066 }, { y: 0.09, x: 0.092, rx: 0.06, rz: 0.07 }], { seg: 16, sub: 2, capA: false }), { color: h.shoe, tile: 'rubber', rough: 0.2, skin: (x, y) => ['knR', 'ftR', smooth(0.17, 0.09, y)], paint: (x, y, z, c) => c.multiplyScalar(0.75 + 0.3 * smooth(0.1, 0.3, y)) });
    b.add(torus(0.073, 0.0085, 18, 6), { bone: 'knR', color: shade(h.shoe, 0.7), tile: 'rubber', p: [0.086, 0.335, 0], r: [PI / 2, 0, 0] });
    b.add(blob(0.07, 0.058, 0.142, { e1: 2.4, e2: 2.4, w: 16, h: 10, deform: ([x, y, z]) => [x * (z < -0.03 ? 1.1 : 0.95), y * (z < -0.04 ? 0.84 : 1), z] }), { bone: 'ftR', color: h.shoe, tile: 'rubber', rough: 0.2, p: [0.092, 0.068, -0.05] }); b.add(blob(0.081, 0.018, 0.157, { e1: 4, e2: 2.5, w: 16, h: 5 }), { bone: 'ftR', color: '#4a1614', tile: 'rubber', p: [0.092, 0.019, -0.052] });
    seat(b, h);
  },
};
export const PUPPETS = Object.keys(LOOK);

