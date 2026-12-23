// MR. LATCH. A shadow puppet of a butler: cut from black card, jointed with brass split pins, the control rods still tied to his wrists.
// Where a face should be there is a front door. The light in the keyhole is somebody standing very close behind it. When he takes you it
// opens: a hall, a row of small coats that are not coats, and whoever it was, now a long way back. He carries a child's coat over his arm.
// Posed in stop motion: body 8 poses a second, tails, rods and coat 12, while the root glides on every frame.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, surface, loft, blob, tube, torus, Rig, Builder, Poser, skinned, skinnedShare, cached,
  bodyMaterial, hookMaterial, makeCanvas, halo } from './core.js';
import { Character } from './base.js';
import { attachHats } from './hats.js';

const PI = Math.PI, TAU = PI * 2;
const col = (h) => new THREE.Color(h);
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j), h = smooth(0, 1, z - k);
  const n = (a, b, c) => hash(i + a, j + b, k + c);
  return lerp(lerp(lerp(n(0, 0, 0), n(1, 0, 0), f), lerp(n(0, 1, 0), n(1, 1, 0), f), g), lerp(lerp(n(0, 0, 1), n(1, 0, 1), f), lerp(n(0, 1, 1), n(1, 1, 1), f), g), h);
}
const table = (T, y, c) => { let i = 0; while (i < T.length - 2 && y < T[i + 1][0]) i++; const a = T[i], b = T[i + 1]; return lerp(a[c], b[c], clamp((a[0] - y) / (a[0] - b[0]), 0, 1)); }; // rows run from high to low

// ------------------------------------------------------------ rig. He faces -Z; R (+X) is his right hand. The coat hangs on the left arm.
export const HC = 2.30, DY = 2.275, DW = 0.103, DH = 0.185, ZF = -0.092;    // centre of the head; the door: middle, half width, half height, front
const SH = [0.185, 1.865], EL = [0.215, 1.345], WR = [0.225, 0.865]; // shoulder, elbow, wrist
const HX = 0.225, KN = 0.742, FM = 0.594, FT = 0.462, TIP = 0.335;   // hand x, knuckle, middle and end joints, fingertip
const HP = [0.066, 1.235], KE = [0.075, 0.655], AN = [0.08, 0.095];  // hip, knee, ankle
const PIN = [0.04, 1.345, 0.045], FEATHER = [1.27, 1.18, 0.98, 0.74]; // where the tails are pinned, and how long the four strips of each are
export const EYE = [0.046, 0.072], SLOT = -0.087;                           // the keyhole and the letterbox, measured on the door
function latchRig() {
  const d = [['root', null, 0, 0, 0], ['hips', 'root', 0, 1.3, 0, 'YXZ'], ['spine', 'hips', 0, 1.42, 0, 'YXZ'], ['chest', 'spine', 0, 1.62, 0, 'YXZ'], ['neck', 'chest', 0, 1.92, 0.005, 'YXZ'], ['head', 'neck', 0, 2.05, 0.01, 'YXZ'],
    ['door', 'head', -DW, DY, ZF], ['flap', 'door', 0, DY + SLOT + 0.014, ZF - 0.012], ['lid', 'door', EYE[0], DY + EYE[1] + 0.036, ZF - 0.012], ['knock', 'door', 0, DY - 0.004, ZF - 0.018], ['rack', 'head', 0, DY + 0.125, -0.03], ['eyes', 'head', 0, DY - 0.022, 0.06],
    ['stool', 'root', 0, 0, 0.04], ['pool', 'root', 0, 0.014, 0], ['coat', 'root', -0.22, 1.1, 0]];
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    d.push(['sh' + S, 'chest', k * SH[0], SH[1], 0], ['el' + S, 'sh' + S, k * EL[0], EL[1], 0], ['ha' + S, 'el' + S, k * WR[0], WR[1], 0],
      ['fi' + S, 'ha' + S, k * HX, KN, 0], ['fm' + S, 'fi' + S, k * HX, FM, 0], ['ft' + S, 'fm' + S, k * HX, FT, 0],
      ['ix' + S, 'ha' + S, k * HX, KN, -0.04], ['im' + S, 'ix' + S, k * HX, FM, -0.04], ['it' + S, 'im' + S, k * HX, FT, -0.04], ['tb' + S, 'ha' + S, k * HX, 0.825, -0.035],
      ['th' + S, 'hips', k * HP[0], HP[1], 0], ['kn' + S, 'th' + S, k * KE[0], KE[1], 0], ['ft_' + S, 'kn' + S, k * AN[0], AN[1], 0], ['rod' + S, 'root', k * WR[0], WR[1], 0]);
    for (let i = 0; i < 4; i++) { const p = featherAt(k, i, 0.5); d.push(['tl' + S + i, 'hips', k * PIN[0], PIN[1], PIN[2] + i * 0.012, 'ZXY'], ['tm' + S + i, 'tl' + S + i, p[0], p[1], p[2], 'ZXY']); }
  }
  return d;
}
const LEAN = i => 0.075 + i * 0.062;
function featherAt(k, i, v) { const a = LEAN(i), l = FEATHER[i] * v; return [k * (PIN[0] + Math.sin(a) * l + 0.025 * Math.sin(v * PI) * i), PIN[1] - Math.cos(a) * l, PIN[2] + i * 0.012 + 0.06 * Math.sin(v * 2.6)]; }
const LATCH_RIG = latchRig();

// ------------------------------------------------------------ the door. x, y in metres from its middle; it has never hung quite straight
export const dw = (x, y, z = 0) => [x * (1 + 0.11 * y / DH) + 0.006 * Math.sin(y * 11 + 0.6), DY + y + x * 0.035, ZF + z];
const brow = (x, y) => (y < 0.12 || y > 0.16 ? 0 : x > 0 ? 0.012 * Math.sin(clamp((x - 0.012) / 0.072, 0, 1) * PI) + 0.004 : -0.022 * clamp((-x - 0.012) / 0.072, 0, 1)); // one panel lifted, one lowered: faintly offended
export const TEX = { W: 768, H: 1024, front: [0, 0, 370, 660], back: [384, 0, 370, 660], paint: [0, 680, 240, 330], tiles: [256, 680, 200, 330], ticket: [480, 680, 280, 150], glass: [480, 850, 280, 160] };
export const texUV = (r, s, t) => [(r[0] + clamp(s, 0.004, 0.996) * r[2]) / TEX.W, 1 - (r[1] + (1 - clamp(t, 0.004, 0.996)) * r[3]) / TEX.H];
const doorTex = {};
export function doorMap(k = 1) { // a hundred coats of paint, the last one in 1926. k: how much finer, for when he is ten centimetres away
  if (doorTex[k]) return doorTex[k];
  const c = makeCanvas(TEX.W * k, TEX.H * k), g = c.getContext('2d'), R = seeded(200); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#fff'; g.fillRect(0, 0, TEX.W, TEX.H);
  const [x0, y0, w, h] = TEX.front, S = w / (DW * 2), X = x => x0 + (DW - x) * S, Y = y => y0 + (DH - y) / (DH * 2) * h;
  const poly = (p, f, dx = 0, dy = 0) => { g.fillStyle = f; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(X(q[0]) + dx, Y(q[1]) + dy) : g.moveTo(X(q[0]) + dx, Y(q[1]) + dy)); g.closePath(); g.fill(); };
  const line = (p, lw, style) => { g.strokeStyle = style; for (let i = 1; i < p.length; i++) { g.lineWidth = lw * (p[i][2] ?? 1); g.beginPath(); g.moveTo(X(p[i - 1][0]), Y(p[i - 1][1])); g.lineTo(X(p[i][0]), Y(p[i][1])); g.stroke(); } };
  const wash = (x, y, rx, ry, rgb, a, hard = 0) => { g.save(); g.translate(X(x), Y(y)); g.scale(rx * S, ry * S); const q = g.createRadialGradient(0, 0, hard, 0, 0, 1); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  g.save(); g.beginPath(); g.rect(x0, y0, w + 12, h + 12); g.clip();
  g.fillStyle = '#cfc8b6'; g.fillRect(x0, y0, w + 12, h + 12);
  for (let i = 0; i < 420; i++) { const x = (R() - 0.5) * 0.21, y = (R() - 0.5) * 0.37, l = 0.02 + R() * 0.07, v = R(); g.strokeStyle = v < 0.5 ? `rgba(238,232,214,${0.06 + R() * 0.16})` : v < 0.85 ? `rgba(150,142,128,${0.04 + R() * 0.1})` : `rgba(96,84,74,${0.03 + R() * 0.08})`; g.lineWidth = 2 + R() * 9; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + (R() - 0.5) * 0.004), Y(y - l)); g.stroke(); }
  // the four panels: shadow under the top edge, light on the bottom one
  for (const d of [-1, 1]) for (const [a, b2] of [[-0.170, -0.122], [-0.035, 0.155]]) {
    const q = [[d * 0.012, a], [d * 0.084, a], [d * 0.084, b2 + brow(d * 0.084, 0.155) * (b2 > 0)], [d * 0.048, b2 + brow(d * 0.048, 0.155) * (b2 > 0)], [d * 0.012, b2 + brow(d * 0.012, 0.155) * (b2 > 0)]];
    poly(q, 'rgba(94,88,88,0.42)'); wash(d * 0.048, b2 - 0.012, 0.05, 0.03, '30,28,40', 0.75); wash(d * 0.048, (a + b2) / 2, 0.034, (b2 - a) * 0.42, '214,206,188', 0.28);
    line([...q, q[0]], 5, 'rgba(24,22,34,0.85)'); g.save(); g.translate(-3, 4); line([q[0], q[1]], 4, 'rgba(246,240,224,0.75)'); g.restore();
  }
  wash(EYE[0], EYE[1], 0.045, 0.062, '20,18,30', 0.75, 0.2); // something behind it has leaned here for a hundred years
  // worn to the wood where hands and feet have been
  const bare = (x, y, rx, ry, n) => { for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()), px = x + Math.cos(a) * r * rx, py = y + Math.sin(a) * r * ry; g.fillStyle = R() < 0.7 ? 'rgba(46,36,34,0.8)' : 'rgba(240,232,212,0.6)'; g.beginPath(); g.ellipse(X(px), Y(py), 1 + R() * 7, 1 + R() * 3.4, (R() - 0.5) * 0.8, 0, TAU); g.fill(); } };
  bare(0.098, -0.02, 0.008, 0.05, 60); bare(-0.02, -0.18, 0.08, 0.012, 80); bare(-0.095, 0.15, 0.01, 0.04, 30); bare(0.0, 0.18, 0.09, 0.006, 40); bare(0.09, -0.16, 0.014, 0.03, 30);
  const crack = (x, y, a, n, lw) => { const p = [[x, y, 1]]; for (let k = 0; k < n; k++) { a += (R() - 0.5) * 0.9; const l = 0.005 + R() * 0.008; x += Math.cos(a) * l; y += Math.sin(a) * l; p.push([x, y, 1 - k / n * 0.8]); if (lw > 2 && R() < 0.25) crack(x, y, a + (R() < 0.5 ? 0.9 : -0.9), 4, lw * 0.45); } line(p, lw, 'rgba(20,17,26,0.85)'); };
  crack(-0.06, 0.183, -1.7, 13, 3.4); crack(0.02, -0.183, 1.8, 9, 2.8); crack(-0.09, -0.05, 0.5, 8, 2.6); crack(0.1, 0.02, 2.6, 6, 2.4);
  for (let i = 0; i < 60; i++) { let x = (R() - 0.5) * 0.2, y = (R() - 0.5) * 0.36, a = PI / 2 + (R() - 0.5); const p = [[x, y]]; for (let k = 0; k < 6; k++) { a += (R() - 0.5) * 1.2; x += Math.cos(a) * 0.006; y += Math.sin(a) * 0.006; p.push([x, y]); } line(p, 1, 'rgba(70,60,60,0.28)'); }
  // ink has run out of the keyhole, and from the corners of the letterbox
  const run = (x, y, len, lw) => { const p = []; let q = x; for (let i = 0; i <= 16; i++) { q += (R() - 0.5) * 0.0014; p.push([q, y - len * i / 16, 1 - 0.55 * i / 16]); } line(p, lw, 'rgba(12,12,24,0.95)'); wash(p[16][0], y - len, lw * 0.0005, lw * 0.0008, '10,10,22', 1, 0.7); };
  run(EYE[0] - 0.004, EYE[1] - 0.03, 0.10, 6); run(EYE[0] + 0.006, EYE[1] - 0.03, 0.055, 4.4); run(0.052, SLOT - 0.012, 0.05, 5); run(-0.05, SLOT - 0.012, 0.075, 4.6); run(-0.03, SLOT - 0.012, 0.03, 3.4);
  g.restore();
  { // the back of the door: the guest list. Two hundred names, every one ticked. Not the last
    const [bx, by, bw, bh] = TEX.back; g.fillStyle = '#191a26'; g.fillRect(bx, by, bw + 10, bh); g.strokeStyle = 'rgba(206,198,178,0.75)';
    for (let q = 0; q < 2; q++) for (let i = 0; i < 27; i++) { const last = q && i === 26, x = bx + 26 + q * 170, y = by + 30 + i * 23; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 24, y); const n = last ? 4 : 7 + (R() * 5 | 0); for (let j = 1; j < n; j++) g.lineTo(x + 24 + j * 10, y + (R() - 0.5) * 9); g.stroke(); if (!last) { g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 6); g.lineTo(x + 16, y - 8); g.stroke(); } }
  }
  { const [a, b2, q, e] = TEX.paint; g.fillStyle = '#e6e6e6'; g.fillRect(a, b2, q, e); for (let i = 0; i < 260; i++) { const v = 150 + R() * 105 | 0; g.strokeStyle = `rgba(${v},${v},${v},0.35)`; g.lineWidth = 1 + R() * 5; const x = a + 8 + R() * (q - 16), y = b2 + 8 + R() * (e - 70); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 5, y + 14 + R() * 44); g.stroke(); } }
  { const [a, b2, q, e] = TEX.tiles; for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { g.fillStyle = (i + j) % 2 ? '#0c0c14' : '#8f897c'; g.fillRect(a + i * q / 4, b2 + j * e / 7, q / 4 + 1, e / 7 + 1); } }
  { // CLOAKROOM. No. 200
    const [a, b2, q, e] = TEX.ticket; g.fillStyle = '#d9d0b8'; g.fillRect(a, b2, q, e); g.strokeStyle = '#2a2733'; g.lineWidth = 4; g.strokeRect(a + 12, b2 + 12, q - 24, e - 24); g.fillStyle = '#1d1b27'; g.textAlign = 'center'; g.font = '600 24px Georgia, serif'; g.fillText('COATS', a + q / 2, b2 + 44); g.font = '700 78px Georgia, serif'; g.fillText('200', a + q / 2, b2 + 118); g.beginPath(); g.arc(a + 30, b2 + e / 2, 9, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(120,96,60,0.4)'; g.lineWidth = 8; g.beginPath(); g.arc(a + 210, b2 + 60, 60, 0.4, 3.4); g.stroke(); }
  { const [a, b2, q, e] = TEX.glass; g.fillStyle = '#1b1a26'; g.fillRect(a, b2, q, e); const k = g.createRadialGradient(a + q / 2, b2 + e, 6, a + q / 2, b2 + e, 150); k.addColorStop(0, 'rgba(190,120,52,0.95)'); k.addColorStop(0.6, 'rgba(92,52,34,0.6)'); k.addColorStop(1, 'rgba(20,18,30,0)'); g.fillStyle = k; g.fillRect(a, b2, q, e); }
  const t = doorTex[k] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ------------------------------------------------------------ paper and brass
const INK = '#1a1c2a', DEEP = '#0b0c14', SATIN = '#2d3046', BONE = '#cfc8b8', GLOVE = '#ece8de', BRASS = '#b58a45', VIOLET = '#7a52d8', TROUSER = '#33374a', WOOL = '#8c8474', ROD = '#8d8069';
const PAPER = -1; // emit < 0: how much light comes through when a lamp is held behind it
const grid = (xs, ys, fn, flip = false) => { const nu = xs.length - 1, nv = ys.length - 1; return surface(nu, nv, (u, v) => fn(xs[Math.round(u * nu)], ys[Math.round(v * nv)]), { closed: false, flip }); };
const strip = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
const fibre = (k = 0.3) => (x, y, z, c) => c.multiplyScalar(1 - k + 2 * k * noise(x * 46, y * 13, z * 46));
/** A piece of card: a front and a back that meet in a thin edge, with one crease. fn(u -1..1, v 0..1) -> [x, y, z]; n = which way it is thick. */
function card(b, nu, nv, fn, th, n, o) {
  const us = o.us || [4, 8], side = (d) => surface(nu, nv, (u, v) => { const q = u * 2 - 1, p = fn(q, v), t = o.sheet ? 0 : d * th * (typeof o.belly === 'function' ? o.belly(q, v) : 1 - Math.abs(q)); return [p[0] + n[0] * t, p[1] + n[1] * t, p[2] + n[2] * t]; }, { closed: false, flip: (d > 0) !== !!o.flip, uvScale: us });
  for (const d of o.sheet ? [1] : [1, -1]) { const g = side(d); if (o.keep) cull(g, us, o.keep); b.add(g, { tile: 'weave', rough: 0.92, emit: PAPER, ...o }); }
}
function cull(g, us, keep) { const I = g.index.array, U = g.attributes.uv, out = []; for (let i = 0; i < I.length; i += 3) { const u = (U.getX(I[i]) + U.getX(I[i + 1]) + U.getX(I[i + 2])) / 3 / us[0], v = (U.getY(I[i]) + U.getY(I[i + 1]) + U.getY(I[i + 2])) / 3 / us[1]; if (keep(u, v)) out.push(I[i], I[i + 1], I[i + 2]); } g.setIndex(out); }
const rod = (b, pts, r, o, seg = 1, sides = 4) => b.add(tube(pts, r, { seg, sides, flat: o.flat ?? 1, normal: o.normal ?? null }), o);
// a brass split pin: a domed head on one side, two legs bent flat on the other
function pin(b, bone, p, ax, r, N) {
  const a = V(...ax), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), a), at = (x, y, z) => { const v = V(x, y, z).applyQuaternion(q); return [p[0] + v.x, p[1] + v.y, p[2] + v.z]; }, o = { bone, color: BRASS, metal: 0.8, rough: 0.35, paint: (x, y, z, c) => c.multiplyScalar(0.6 + 0.6 * noise(x * 90, y * 90, z * 90)) }, e = new THREE.Euler().setFromQuaternion(q);
  b.add(blob(r, r, r * 0.5, { w: N(9, 6), h: N(5, 4) }), { ...o, p: at(0, 0, 0.024), r: [e.x, e.y, e.z] });
  if (N(10) > 6) for (const d of [-1, 1]) rod(b, [at(0, 0, -0.012), at(d * r * 0.5, d * r * 0.4, -0.026), at(d * r * 2.1, d * r * 1.4, -0.024)], [r * 0.34, r * 0.34, r * 0.08], o, 2, 3);
}

const BACKW = [[1.945, 0.085], [1.925, 0.15], [1.905, 0.198], [1.87, 0.186], [1.78, 0.150], [1.66, 0.118], [1.54, 0.088], [1.44, 0.074], [1.36, 0.088], [1.28, 0.110], [1.2, 0.121]]; // half the width of the coat, going down
function latchGeo(D) {
  const b = new Builder(LATCH_RIG), R = seeded(41), N = (n, m = 3) => Math.max(m, Math.round(n * D));
  const trunk = (x, y) => y > 1.6 ? ['chest', 'chest', 0] : y > 1.46 ? ['spine', 'chest', smooth(1.46, 1.6, y)] : ['hips', 'spine', smooth(1.33, 1.46, y)];
  const cutwork = (list, skin) => { for (const [x, y, z, l, w, a, bn] of list) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, l, 0, w, 0, 0, 0, -l, 0, -w, 0, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.rotateZ(a); g.translate(x, y, z); g.computeVertexNormals(); b.add(g, { color: '#596080', emit: -2.6, ...(bn ? { bone: bn } : { skin }) }); } };

  // ---- body. Card: the coat is two fronts and a back, with a stiff shirt between them and nothing inside
  const FR = [[1.945, 0.036, 0.085], [1.925, 0.045, 0.15], [1.905, 0.058, 0.198], [1.87, 0.076, 0.186], [1.78, 0.078, 0.150], [1.66, 0.058, 0.118], [1.54, 0.030, 0.088], [1.44, 0.012, 0.074], [1.36, 0.024, 0.088], [1.28, 0.062, 0.110], [1.2, 0.108, 0.121]];
  const chestZ = (y) => -0.022 - 0.030 * smooth(1.42, 1.72, y) * smooth(1.97, 1.86, y);
  for (const k of [-1, 1]) {
    card(b, 4, N(13, 7), (u, v) => { const y = lerp(1.945, 1.2, v), a = table(FR, y, 1), c = table(FR, y, 2), t = (u + 1) / 2; return [k * lerp(a, c, t), y - 0.012 * t * smooth(0.8, 1, v), chestZ(y) * (1 - 0.75 * t * t) - 0.004]; }, 0.004, [0, 0, -k], { color: INK, skin: trunk, paint: fibre(0.25), sheet: 1, flip: k > 0 });
    // the lapel, peaked like the tip of a wing, and the one line of violet
    const LP = [[1.93, 0.040, 0.075], [1.885, 0.062, 0.128], [1.862, 0.070, 0.158], [1.835, 0.074, 0.112], [1.7, 0.060, 0.094], [1.56, 0.034, 0.056], [1.45, 0.013, 0.020]], lz = (y, t) => chestZ(y) - 0.014 - 0.006 * t;
    b.add(grid([0, 0.5, 1], [1.93, 1.885, 1.862, 1.835, 1.77, 1.7, 1.63, 1.56, 1.45], (t, y) => [k * lerp(table(LP, y, 1), table(LP, y, 2), t), y + (y === 1.862 ? 0.018 * t : 0), lz(y, t)], k > 0), { color: SATIN, tile: 'glaze', rough: 0.35, skin: trunk, emit: -0.7 });
    const line = [1.93, 1.885, 1.862, 1.835, 1.77, 1.7, 1.63, 1.56, 1.45, 1.36, 1.28, 1.21].map(y => y > 1.44 ? [k * (table(LP, y, 2) + 0.004), y + (y === 1.862 ? 0.018 : 0), lz(y, 1) - 0.001] : [k * (table(FR, y, 1) - 0.002), y, chestZ(y) - 0.008]);
    b.add(tube(line, 0.0034, { seg: N(22, 10), sides: 3 }), { color: VIOLET, emit: 0.55, rough: 0.5, skin: trunk });
    cutwork([[k * 0.118, 1.78, chestZ(1.78) * 0.7 - 0.014, 0.022, 0.006, k * 0.35], [k * 0.101, 1.7, chestZ(1.7) * 0.7 - 0.014, 0.02, 0.0055, k * 0.3], [k * 0.082, 1.62, chestZ(1.62) * 0.7 - 0.014, 0.018, 0.005, k * 0.25], [k * 0.066, 1.545, chestZ(1.55) * 0.7 - 0.012, 0.015, 0.0045, k * 0.2]], trunk);
    // wing collar
    b.add(grid([0, 0.5, 1], [0, 0.5, 1], (u, v) => [k * lerp(0.004, 0.058, u), 1.925 + 0.062 * v - 0.030 * u * v + 0.012 * u, -0.050 + 0.052 * u * u - 0.022 * v * (1 - u)], k > 0), { bone: 'neck', color: BONE, tile: 'skin', emit: -1.4 });
  }
  card(b, 6, N(12, 7), (u, v) => { const y = lerp(1.945, 1.2, v), c = table(FR, y, 2) * 0.985; return [u * c, y, 0.022 * (1 - u * u) + 0.006]; }, 0.003, [0, 0, -1], { color: INK, skin: trunk, paint: fibre(0.25), sheet: 1 });
  coatBack(b, trunk, N);
  // shirt and waistcoat: bone card, pleated, with three studs
  card(b, 6, N(9, 6), (u, v) => { const y = lerp(1.94, 1.29, v); return [u * (lerp(0.055, 0.098, smooth(1.94, 1.84, y)) * lerp(1, 0.42, smooth(1.8, 1.42, y))), y - (v > 0.99 ? 0.02 * (1 - 2 * Math.abs(Math.abs(u) - 0.4)) : 0), chestZ(y) + 0.010 - 0.006 * (1 - u * u)]; }, 0.003, [0, 0, -1], { color: BONE, tile: 'rib', us: [2, 1], skin: trunk, emit: -1.5, sheet: 1, paint: (x, y, z, c) => c.multiplyScalar(0.86 + 0.2 * noise(x * 30, y * 20, 4)) });
  for (const y of [1.81, 1.71, 1.61]) pin(b, y > 1.6 ? 'chest' : 'spine', [0.002, y, chestZ(y) + 0.012], [0, 0, -1], 0.0095, N);
  for (const k of [-1, 1]) b.add(blob(0.040, 0.026, 0.010, { w: N(8, 6), h: 4, deform: (p) => [p[0], p[1] * (0.3 + 0.8 * Math.abs(p[0]) / 0.04), p[2]] }), { bone: 'chest', color: '#15161f', tile: 'glaze', rough: 0.3, p: [k * 0.034, 1.918, -0.062], r: [0, k * 0.25, k * 0.12] });
  b.add(blob(0.010, 0.012, 0.010, { w: 6, h: 4 }), { bone: 'chest', color: '#262838', p: [0, 1.918, -0.066] });
  // neck: the stick the head is on
  b.add(loft([{ y: 1.9, rx: 0.018 }, { y: 1.99, rx: 0.017 }, { y: 2.0, rx: 0.026 }, { y: 2.012, rx: 0.026 }, { y: 2.02, rx: 0.016 }, { y: 2.07, rx: 0.019 }], { seg: N(8, 6), capA: false, capB: false }), { bone: 'neck', color: ROD, tile: 'brushed', rough: 0.55, p: [0, 0, 0.008], paint: fibre(0.3) });

  // ---- the tails: eight strips of black card on two pins, folded like wings. They end torn, and the ink runs
  for (const [S, k] of [['L', -1], ['R', 1]]) for (let i = 0; i < 4; i++) {
    const W = [0.072, 0.070, 0.064, 0.056][i], L = FEATHER[i], a = LEAN(i), tl = 'tl' + S + i, tm = 'tm' + S + i, mid = PIN[1] - Math.cos(a) * L * 0.5;
    const width = v => W * (0.30 + 0.80 * smooth(0, 0.55, v) - 0.45 * smooth(0.68, 1, v)), skin = (x, y) => [tl, tm, smooth(mid + 0.1, mid - 0.1, y)], at = (u, v) => { const p = featherAt(k, i, v), w = width(v), tear = v > 0.8 ? (hash(Math.round((u + 1) * 2), i, k + 2) * 0.24 + 0.05 * Math.abs(u)) * L * smooth(0.8, 1, v) * 0.8 : 0; return [p[0] + u * w * Math.cos(a), p[1] + k * u * w * Math.sin(a) + tear, p[2] - 0.016 * (1 - Math.abs(u)) * smooth(0, 0.2, v) * (i % 2 ? -1 : 1)]; };
    card(b, 4, N(14, 8), at, 0.0035, [0, 0, -1], { color: i % 2 ? '#20222f' : INK, skin, sheet: 1, us: [3, 10], paint: (x, y, z, c) => { c.multiplyScalar(0.72 + 0.5 * noise(x * 40, y * 9, i)); c.lerp(col(DEEP), smooth(0.7, 0.25, y)); }, flow: (x, y) => 0.55 * smooth(0.9, 0.15, y) });
    if (i === 0 || i === 3) rod(b, strip(9, 0.06, 0.84).map(v => { const p = at(k * 0.97, v); return [p[0], p[1], p[2] - 0.004]; }), 0.0032, { color: VIOLET, emit: i ? 0.55 : 0.25, skin, flow: (x, y) => 0.55 * smooth(0.9, 0.15, y) }, N(12, 6), 3);
    const slits = []; for (let j = 0; j < 5 - i; j++) { const v = 0.24 + j * 0.11, p = at(0, v); for (const z of [-0.008, 0.008]) slits.push([p[0] + k * 0.0, p[1], p[2] + z, 0.030 - j * 0.002, 0.0075, k * a]); } cutwork(slits, skin);
    for (let j = 0; j < 2; j++) { const p = at(j ? 0.55 : -0.4, 0.97), l = 0.07 + 0.12 * hash(i, j, k + 3); b.add(tube([p, [p[0], p[1] - l * 0.4, p[2]], [p[0] + 0.002, p[1] - l * 0.75, p[2]], [p[0], p[1] - l, p[2]]], [0.010, 0.0035, 0.007, 0.001], { seg: 4, sides: 4 }), { bone: tm, color: DEEP, rough: 0.12, metal: 0.25, flow: () => 0.5 }); }
  }
  for (const k of [-1, 1]) pin(b, 'hips', [k * PIN[0], PIN[1], PIN[2] + 0.028], [0, 0, 1], 0.017, N);

  // ---- arms and legs: flat pieces, pinned
  const pinstripe = (x, y, z, c) => c.multiplyScalar(0.8 + 0.35 * noise(x * 30, y * 9, z * 30));
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const ax = y => k * (y > EL[1] ? lerp(EL[0], SH[0], (y - EL[1]) / (SH[1] - EL[1])) : lerp(WR[0], EL[0], (y - WR[1]) / (EL[1] - WR[1])));
    const limb = (T, nv, th, o) => card(b, 2, nv, (u, v) => { const y = lerp(T[0][0], T[T.length - 1][0], v), w = table(T, y, u < 0 ? 1 : 2); return [ax(y) + (o.dx || 0) * k, y, u * w]; }, th, [k, 0, 0], { flip: k > 0, ...o });
    limb([[1.965, 0.004, 0.018], [1.93, 0.040, 0.054], [1.87, 0.052, 0.070], [1.78, 0.045, 0.058], [1.6, 0.036, 0.042], [1.42, 0.038, 0.050], [1.33, 0.034, 0.052], [1.305, 0.01, 0.02]], N(11, 7), 0.016, { bone: 'sh' + S, color: INK, paint: fibre(0.25), dx: 0.008 });
    limb([[1.4, 0.012, 0.020], [1.36, 0.036, 0.046], [1.25, 0.040, 0.044], [1.05, 0.031, 0.032], [0.955, 0.036, 0.036], [0.945, 0.036, 0.036]], N(9, 6), 0.015, { bone: 'el' + S, color: '#20222f', paint: fibre(0.25), dx: -0.008 });
    limb([[0.96, 0.031, 0.031], [0.915, 0.035, 0.035], [0.905, 0.034, 0.034]], 2, 0.017, { bone: 'el' + S, color: BONE, tile: 'skin', emit: -1.4, dx: -0.004 });
    pin(b, 'sh' + S, [k * (SH[0] + 0.012), SH[1], 0], [k, 0, 0], 0.017, N); pin(b, 'el' + S, [k * (EL[0] + 0.004), EL[1], 0], [k, 0, 0], 0.016, N); pin(b, 'el' + S, [k * (WR[0] - 0.006), 0.935, 0.0], [k, 0, 0], 0.0075, N);
    // legs, with a crease you could cut yourself on
    const lx = y => k * (y > KE[1] ? lerp(KE[0], HP[0], (y - KE[1]) / (HP[1] - KE[1])) : lerp(AN[0], KE[0], (y - AN[1]) / (KE[1] - AN[1]))), leg = (T, nv, o) => card(b, 4, nv, (u, v) => { const y = lerp(T[0][0], T[T.length - 1][0], v); return [lx(y) + u * table(T, y, 1), y, -0.016 * (1 - Math.abs(u))]; }, 0.020, [0, 0, -1], { color: TROUSER, tile: 'stripe', us: [1, 6], paint: pinstripe, belly: u => 0.35 + 0.65 * (1 - Math.abs(u)), ...o });
    leg([[1.31, 0.030], [1.24, 0.054], [1.05, 0.050], [0.8, 0.040], [0.66, 0.036], [0.62, 0.020]], N(6, 4), { bone: 'th' + S }); leg([[0.70, 0.018], [0.65, 0.036], [0.5, 0.036], [0.25, 0.030], [0.12, 0.034], [0.075, 0.036]], N(6, 4), { bone: 'kn' + S });
    pin(b, 'th' + S, [k * HP[0], HP[1], -0.012], [0, 0, -1], 0.014, N); pin(b, 'kn' + S, [k * KE[0], KE[1], -0.012], [0, 0, -1], 0.014, N);
    // shoes: long, pointed, polished until they look wet
    b.add(loft([{ y: 0.075, z: 0.052, rx: 0.018, rz: 0.012 }, { y: 0.060, z: 0.025, rx: 0.030, rz: 0.028 }, { y: 0.056, z: -0.04, rx: 0.034, rz: 0.028 }, { y: 0.046, z: -0.12, rx: 0.034, rz: 0.022 }, { y: 0.036, z: -0.19, rx: 0.021, rz: 0.014 }, { y: 0.05, z: -0.245, rx: 0.006, rz: 0.005 }].map(r => ({ y: -r.z, x: 0, z: r.y, rx: r.rx, rz: r.rz })), { seg: N(9, 5), capB: false }), { bone: 'ft_' + S, color: '#232534', rough: 0.10, metal: 0.55, r: [-PI / 2, 0, 0], p: [k * AN[0], -0.018, 0] });
    b.add(loft([{ y: 0.002, rx: 0.022, rz: 0.020 }, { y: 0.045, rx: 0.025, rz: 0.026 }], { seg: N(7, 5), capB: false }), { bone: 'ft_' + S, color: DEEP, rough: 0.4, p: [k * AN[0], 0, 0.035] });
    limbSpats(b, S, k, N);
    glove(b, S, k, N, D);
    // the rod nobody is holding: it goes up a little way and then it is only lines
    const x = k * WR[0], y0 = 0.885; rod(b, [[x, y0 - 0.03, 0.026], [x, y0 + 0.40, 0.026], [x, y0 + 0.80, 0.026]], [0.0066, 0.0056, 0.0036], { bone: 'rod' + S, color: ROD, tile: 'brushed', paint: fibre(0.3) }, 3, 4);
    for (const [a, c] of [[0.84, 0.95], [1.0, 1.07], [1.13, 1.165], [1.24, 1.255]]) rod(b, [[x, y0 + a, 0.026], [x, y0 + c, 0.026]], [0.0034, 0.0012], { bone: 'rod' + S, color: ROD }, 1, 3);
    b.add(loft([{ y: y0 - 0.045, rx: 0.0095 }, { y: y0 - 0.040, rx: 0.0125 }, { y: y0 + 0.030, rx: 0.0110 }, { y: y0 + 0.034, rx: 0.0145 }, { y: y0 + 0.044, rx: 0.0125 }], { seg: N(8, 5) }), { bone: 'rod' + S, color: BRASS, metal: 0.8, rough: 0.35, p: [x, 0, 0.026] }); // its socket
    for (const q of [-0.008, 0, 0.008]) b.add(torus(0.021, 0.0035, N(9, 6), 3), { bone: 'ha' + S, color: '#b9b0a0', tile: 'brushed', p: [x, y0 + q, 0.004], r: [PI / 2 + q * 14, 0, 0], s: [1, 1.35, 1] });
    for (const d of [-1, 1]) rod(b, [[x, y0, 0.032], [x + d * 0.012, y0 - 0.03, 0.040], [x + d * 0.010, y0 - 0.075 - d * 0.012, 0.034]], [0.0026, 0.0022, 0.0008], { bone: 'ha' + S, color: '#b9b0a0' }, 3, 3);
  }
  childCoat(b, N); headIron(b, N); furniture(b, N, R);
  return b.build();
}
function coatBack(b, trunk, N) { // for the people who only ever see him leave
  const bz = (x, y) => 0.029 + 0.022 * (1 - (x / (table(BACKW, y, 1) * 0.985)) ** 2), seam = { color: '#4b5070', tile: 'glaze', rough: 0.4, skin: trunk }, metal = { color: BRASS, metal: 0.8, rough: 0.35, paint: (x, y, z, c) => c.multiplyScalar(0.55 + 0.7 * noise(x * 60, y * 60, 2)) };
  rod(b, [[0, 1.70, 0.054], [0.002, 1.55, 0.054], [0, 1.41, 0.054]], 0.0024, seam, N(5, 3), 3);
  for (const k of [-1, 1]) rod(b, [[k * 0.150, 1.80, bz(0.15, 1.80)], [k * 0.112, 1.72, bz(0.112, 1.72)], [k * 0.066, 1.58, bz(0.066, 1.58)], [k * 0.046, 1.41, bz(0.046, 1.41)]], 0.0024, seam, N(8, 4), 3);
  // his back is hung on a hinge as well: a long strap each side, and a barrel down the seam
  const L = new THREE.Shape(); L.moveTo(0.004, 0.050); L.lineTo(0.030, 0.046); L.quadraticCurveTo(0.052, 0.022, 0.098, 0.014); L.quadraticCurveTo(0.112, 0.030, 0.126, 0.004); L.quadraticCurveTo(0.112, -0.020, 0.098, -0.008); L.quadraticCurveTo(0.052, -0.016, 0.030, -0.046); L.lineTo(0.004, -0.050); L.closePath();
  for (const k of [-1, 1]) { const g = new THREE.ExtrudeGeometry(L, { depth: 0.004, bevelEnabled: false, curveSegments: N(4, 2) }), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setXYZ(i, x * k, P.getY(i) + 1.795, bz(x, 1.795) + P.getZ(i)); } if (k < 0) { const I = g.index ? null : g.attributes.position.array; if (I) for (let i = 0; i < I.length; i += 9) for (let q = 0; q < 3; q++) { const t = I[i + 3 + q]; I[i + 3 + q] = I[i + 6 + q]; I[i + 6 + q] = t; } } g.computeVertexNormals(); b.add(g, { ...metal, bone: 'chest' });
    for (const [x, y] of [[0.020, 0.032], [0.020, -0.032], [0.056, 0.002], [0.108, 0.004]]) b.add(blob(0.0062, 0.0062, 0.004, { w: 6, h: 3 }), { bone: 'chest', color: '#5f4720', metal: 0.7, rough: 0.5, p: [k * x, 1.795 + y, bz(x, 1.795) + 0.006] }); }
  for (const y of [1.759, 1.795, 1.831]) rod(b, [[0, y - 0.016, 0.056], [0, y + 0.016, 0.056]], 0.0092, { ...metal, bone: 'chest' }, 1, N(8, 6)); for (const d of [-1, 1]) b.add(blob(0.008, 0.012, 0.008, { w: 7, h: 4 }), { ...metal, bone: 'chest', p: [0, 1.795 + d * 0.060, 0.056] });
  // the half belt, and two buttons that hold his tails on
  b.add(grid(strip(6, -1, 1), [-1, 1], (u, v) => [u * 0.082, 1.398 + v * (0.013 + 0.004 * u * u) - 0.010 * (1 - u * u), 0.056 - 0.024 * u * u]), { color: SATIN, tile: 'glaze', rough: 0.4, bone: 'hips', emit: -0.7 });
  for (const k of [-1, 1]) { b.add(blob(0.0205, 0.0205, 0.008, { w: N(12, 7), h: N(6, 4) }), { ...metal, bone: 'hips', p: [k * 0.056, 1.394, 0.050] }); b.add(torus(0.0135, 0.0026, N(11, 7), 3), { ...metal, color: '#7d5f2c', bone: 'hips', p: [k * 0.056, 1.394, 0.0575] }); }
  // an empty socket under the collar. There was a third rod once
  b.add(loft([{ y: 0, rx: 0.018 }, { y: 0.010, rx: 0.0165 }, { y: 0.020, rx: 0.0130 }, { y: 0.020, rx: 0.0085 }, { y: 0.004, rx: 0.0075 }], { seg: N(9, 6), capA: false }), { ...metal, bone: 'chest', r: [PI / 2 - 0.35, 0, 0], p: [0, 1.893, 0.030] });
}
function limbSpats(b, S, k, N) { // bone-white spats, one button undone
  b.add(loft([{ y: 0.155, rx: 0.030, rz: 0.022, z: 0.008 }, { y: 0.11, rx: 0.031, rz: 0.026, z: 0.004 }, { y: 0.07, rx: 0.036, rz: 0.046, z: -0.010 }], { seg: N(9, 6), capA: false, capB: false }), { bone: 'ft_' + S, color: '#a9a396', tile: 'weave', emit: -0.8, p: [k * AN[0], 0, 0] });
}
function glove(b, S, k, N, D) { // white cotton, never a mark on it. Fingers that go on after a hand should stop
  const o = { color: GLOVE, tile: 'skin', rough: 0.85, emit: 0.13 }, x = k * HX;
  b.add(loft([{ y: 0.905, rx: 0.026, rz: 0.034 }, { y: 0.88, rx: 0.018, rz: 0.024 }, { y: 0.845, rx: 0.017, rz: 0.028 }, { y: 0.80, rx: 0.021, rz: 0.044 }, { y: 0.758, rx: 0.018, rz: 0.053 }, { y: 0.728, rx: 0.011, rz: 0.050 }].map(r => ({ ...r, x })), { seg: N(11, 7), sub: D > 0.8 ? 2 : 1, capA: false }), { ...o, bone: 'ha' + S });
  const phal = (y0, y1, z, dz, r, bone, last) => b.add(tube([[x, y0 + 0.008, z], [x + k * 0.003, lerp(y0, y1, 0.3), z + dz * 0.3], [x, lerp(y0, y1, 0.8), z + dz * 0.8], [x - (last ? k * 0.010 : 0), y1, z + dz]], last ? [r, r * 0.98, r * 0.82, r * 0.42] : [r * 1.06, r * 0.93, r * 0.95, r * 1.04], { seg: last ? N(5, 3) : N(4, 2), sides: N(6, 4) }), { ...o, bone });
  phal(KN, FM, -0.04, -0.004, 0.0150, 'ix' + S); phal(FM, FT, -0.044, 0, 0.0142, 'im' + S); phal(FT, TIP + 0.012, -0.044, 0, 0.0132, 'it' + S, 1);
  for (const [z, s, r] of [[-0.013, 0, 1], [0.015, 0.014, 0.97], [0.041, 0.042, 0.88]]) { phal(KN - s * 0.2, FM, z, z * 0.18, 0.0148 * r, 'fi' + S); phal(FM, FT, z * 1.18, z * 0.12, 0.0140 * r, 'fm' + S); phal(FT, TIP + s, z * 1.3, z * 0.1, 0.0130 * r, 'ft' + S, 1); }
  b.add(tube([[x, 0.835, -0.030], [x - k * 0.008, 0.79, -0.062], [x - k * 0.014, 0.73, -0.080], [x - k * 0.020, 0.655, -0.086]], [0.015, 0.0165, 0.013, 0.005], { seg: N(6, 4), sides: N(7, 5) }), { ...o, bone: 'tb' + S });
  for (const z of [-0.024, 0, 0.024]) rod(b, [[x + k * 0.0175, 0.835, z * 0.6], [x + k * 0.0205, 0.79, z], [x + k * 0.014, 0.745, z * 1.12]], 0.0021, { bone: 'ha' + S, color: '#6d6878' }, 3, 3); // three darts on the back
  b.add(blob(0.0055, 0.0055, 0.0035, { w: 6, h: 4 }), { bone: 'ha' + S, color: BRASS, metal: 0.8, rough: 0.3, p: [x - k * 0.018, 0.872, 0] });
}
function childCoat(b, N) { // a duffel coat for somebody about six. The top button is done up so that it would not slip off the hook
  const y0 = 1.105, X = -0.22, rgh = (x, y, z, c) => { c.multiplyScalar(0.72 + 0.5 * noise(y * 24, z * 24, x * 40)); if (noise(y * 60, z * 60, 3) > 0.86) c.multiplyScalar(0.35); }, o = { bone: 'coat', color: WOOL, tile: 'wool', rough: 1, paint: rgh, emit: -0.6 };
  const half = z => 0.082 + 0.05 * smooth(0.02, 0.36, z) - 0.012 * smooth(0.10, 0.03, z);
  for (const d of [-1, 1]) { const len = d < 0 ? 0.375 : 0.30; // over the arm: the front of the coat on one side, the back on the other
    b.add(surface(N(10, 6), N(8, 5), (u, v) => { const q = u * 2 - 1, z = -0.034 + (len + 0.034) * v, out = 0.030 * smooth(-0.036, 0.004, z) + 0.022 * smooth(0, 0.3, z) + 0.008 * Math.sin(q * 7 + 1) * v; return [X + d * out, y0 + q * half(Math.max(0, z)), z + 0.012 * Math.sin(q * 5 + d) * v]; }, { closed: false, uvScale: [3, 4] }), { ...o, flow: (x, y, z) => 0.25 * smooth(0.1, 0.4, z) }); }
  for (const d of [-1, 1]) { b.add(tube([[X - 0.026, y0 + d * 0.076, 0.012], [X - 0.040, y0 + d * 0.112, 0.07], [X - 0.044, y0 + d * 0.126, 0.15], [X - 0.040, y0 + d * 0.122, 0.225]], [0.022, 0.034, 0.030, 0.034], { seg: N(6, 4), sides: N(7, 5), flat: 0.55, normal: [1, 0, 0] }), o); b.add(tube([[X - 0.040, y0 + d * 0.122, 0.205], [X - 0.040, y0 + d * 0.122, 0.230]], 0.0365, { seg: 1, sides: N(7, 5), flat: 0.6, normal: [1, 0, 0] }), { ...o, color: '#6a6459' }); }
  b.add(blob(0.022, 0.062, 0.034, { w: N(9, 6), h: N(6, 4) }), { ...o, color: '#7a7365', p: [X - 0.030, y0, 0.010] }); // the hood, fallen forward
  for (let i = 0; i < 3; i++) { const z = 0.085 + i * 0.082, x = X - 0.052 - i * 0.004; rod(b, [[x, y0 - 0.028, z], [x - 0.004, y0, z + 0.004], [x, y0 + 0.028, z]], 0.0028, { bone: 'coat', color: '#4a4238' }, 2, 3); rod(b, [[x - 0.007, y0 - 0.015, z], [x - 0.008, y0 + 0.016, z]], [0.0062, 0.0062], { bone: 'coat', color: '#c9bfa4', rough: 0.5 }, 1, 5); }
  rod(b, [[X - 0.052, y0 + 0.03, 0.085], [X - 0.062, y0 + 0.05, 0.12], [X - 0.064, y0 + 0.052, 0.168]], 0.0016, { bone: 'coat', color: '#cfc6ae' }, 3, 3); // the string of the ticket
  rod(b, [[X - 0.052, y0, 0.05], [X - 0.056, y0 + 0.001, 0.2], [X - 0.056, y0, 0.36]], 0.0022, { bone: 'coat', color: '#4c463c' }, 3, 3);
}
// a small coat with nobody in it. Or a small somebody with no colour in them
export const kid = (s, h) => { const q = new THREE.Shape(), P = [[0.010, 0.0], [0.015, -0.012], [0.013, -0.024], [0.006, -0.030], [0.020, -0.038], [0.030, -0.075], [0.024, -0.078], [0.019, -0.058], [0.021, -0.092], [0.015, -0.094], [0.013, -0.130], [0.004, -0.130], [0.001, -0.098]]; P.forEach(([x, y], i) => i ? q.lineTo(x * s, y * h) : q.moveTo(x * s, y * h)); for (let i = P.length - 1; i >= 0; i--) q.lineTo(-P[i][0] * s, P[i][1] * h); return new THREE.ShapeGeometry(q).rotateY(PI); };
function headIron(b, N, near = false) { // everything on the door that is not paint
  const brass = { color: BRASS, metal: 0.85, rough: 0.28, paint: (x, y, z, c) => c.multiplyScalar(0.62 + 0.6 * noise(x * 70, y * 70, z * 70)) }, flat = (s, seg, z) => new THREE.ShapeGeometry(s, seg).rotateY(PI).translate(0, 0, z);
  const place = (g, x, y) => { const p = dw(x, y); g.translate(p[0], p[1], p[2]); return g; };
  // the keyhole and its plate
  const plate = new THREE.Shape(); plate.moveTo(0, 0.052); plate.bezierCurveTo(0.022, 0.046, 0.031, 0.024, 0.021, 0.004); plate.bezierCurveTo(0.017, -0.014, 0.026, -0.024, 0.017, -0.040); plate.lineTo(0, -0.056); plate.lineTo(-0.017, -0.040); plate.bezierCurveTo(-0.026, -0.024, -0.017, -0.014, -0.021, 0.004); plate.bezierCurveTo(-0.031, 0.024, -0.022, 0.046, 0, 0.052);
  const eg = new THREE.ExtrudeGeometry(plate, { depth: 0.005, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1, curveSegments: N(5, 3) }).translate(0, 0, -0.004); b.add(place(eg, ...EYE), { ...brass, bone: 'door' });
  const key = new THREE.Shape(); key.absarc(0, 0.010, 0.0145, -PI * 0.5 + 0.5, PI * 1.5 - 0.5, false); key.lineTo(-0.013, -0.034); key.lineTo(0.013, -0.034); key.closePath();
  if (!near) b.add(place(flat(key, N(8, 5), -0.0088), ...EYE), { bone: 'door', color: '#ffb04e', emit: 3 }); if (!near) b.add(place(flat(key, 4, -0.0094).scale(0.5, 0.62, 1), EYE[0], EYE[1] - 0.001), { bone: 'door', color: '#fff0c4', emit: 4 });
  // its cover, swung aside: an eyebrow, or an eyelid
  const cov = new THREE.Shape(); cov.moveTo(0, 0.012); cov.bezierCurveTo(0.012, 0.012, 0.013, 0.0, 0.013, -0.006); cov.bezierCurveTo(0.024, -0.030, 0.024, -0.066, 0, -0.074); cov.bezierCurveTo(-0.024, -0.066, -0.024, -0.030, -0.013, -0.006); cov.bezierCurveTo(-0.013, 0.0, -0.012, 0.012, 0, 0.012);
  b.add(place(new THREE.ExtrudeGeometry(cov, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1, curveSegments: N(5, 3) }).translate(0, 0, -0.0145), EYE[0], EYE[1] + 0.036), { ...brass, color: '#8f6c36', bone: 'lid' }); b.add(place(blob(0.006, 0.006, 0.004, { w: 6, h: 4 }).translate(0, 0, -0.018), EYE[0], EYE[1] + 0.036), { ...brass, bone: 'lid' });
  // the knocker he has for a nose
  b.add(place(blob(0.016, 0.019, 0.013, { w: N(9, 6), h: N(6, 4) }).translate(0, 0, -0.008), 0, 0.002), { ...brass, bone: 'door' }); b.add(place(torus(0.0235, 0.0062, N(14, 8), N(6, 4)).scale(0.82, 1.15, 1).rotateX(0.16).translate(0, -0.027, -0.019), 0, 0), { ...brass, bone: 'knock' }); b.add(place(blob(0.0125, 0.0105, 0.010, { w: 7, h: 5 }).translate(0, -0.054, -0.021), 0, 0), { ...brass, bone: 'knock' });
  // the letterbox: a frame, a dark slot, a flap that claps
  b.add(place(blob(0.058, 0.0235, 0.0065, { e1: 5, e2: 5, w: N(14, 8), h: 6 }), 0, SLOT), { ...brass, color: '#8f6c36', bone: 'door' }); b.add(place(blob(0.046, 0.0145, 0.0072, { e1: 6, e2: 6, w: 10, h: 5 }), 0, SLOT), { bone: 'door', color: '#040409', rough: 1 });
  b.add(place(grid(strip(4, -0.0445, 0.0445), [0.014, 0.006, -0.004, -0.0155], (x, y) => [x, y, -0.0115 - 0.0045 * Math.sin((0.014 - y) / 0.0295 * PI)]), 0, SLOT), { ...brass, bone: 'flap' }); b.add(place(tube([[-0.018, -0.0105, -0.016], [0, -0.0130, -0.019], [0.018, -0.0105, -0.016]], 0.0032, { seg: 3, sides: 4 }), 0, SLOT), { ...brass, bone: 'flap' });
  for (const y of [-0.13, 0.02, 0.135]) { const p = dw(-DW - 0.002, y); b.add(blob(0.0065, 0.019, 0.0065, { w: 6, h: 5 }), { ...brass, bone: 'head', p: [p[0], p[1], p[2] - 0.004] }); }
  // carriage lamps for ears. Neither has been lit since
  for (const k of [-1, 1]) { const x = k * 0.158, y = DY + 0.055 - k * 0.008, z = -0.046, i = { bone: 'head', color: '#5d4a2c', metal: 0.7, rough: 0.5, paint: brass.paint };
    rod(b, [[k * 0.118, y - 0.03, z + 0.01], [k * 0.146, y - 0.052, z], [x, y - 0.036, z]], 0.0042, i, 3, 4); b.add(loft([{ y: -0.034, rx: 0.006 }, { y: -0.028, rx: 0.014 }, { y: -0.024, rx: 0.0145 }], { seg: 6, capB: false }), { ...i, p: [x, y, z] });
    b.add(loft([{ y: -0.024, rx: 0.0125 }, { y: 0.022, rx: 0.0195 }], { seg: 6, capA: false, capB: false }), { bone: 'head', color: '#23253a', rough: 0.1, metal: 0.5, p: [x, y, z] }); b.add(loft([{ y: 0.020, rx: 0.026 }, { y: 0.027, rx: 0.024 }, { y: 0.043, rx: 0.009 }, { y: 0.049, rx: 0.011 }, { y: 0.058, rx: 0.002 }], { seg: 6 }), { ...i, p: [x, y, z] });
    for (let q = 0; q < 6; q += 2) { const a = q / 6 * TAU + PI / 2; rod(b, [[x + Math.cos(a) * 0.0125, y - 0.024, z + Math.sin(a) * 0.0125], [x + Math.cos(a) * 0.0195, y + 0.022, z + Math.sin(a) * 0.0195]], 0.0022, i, 1, 3); } }
  // the frame: two leaning posts and an arch, all one moulding. Square in front, open behind
  const FW = 0.030, path = [], ar = DW + 0.004, ac = DH + 0.004; for (const y of strip(5, -DH - 0.008, DH + 0.004)) path.push([DW + 0.004, y, 1, 0]); for (let i = 1; i < 12; i++) { const a = i / 12 * PI; path.push([Math.cos(a) * ar, ac + Math.sin(a) * ar * 1.02, Math.cos(a), Math.sin(a)]); } for (const y of strip(5, DH + 0.004, -DH - 0.008)) path.push([-DW - 0.004, y, -1, 0]);
  const prof = [[0, 0.03], [0, -0.012], [0.35, -0.020], [0.7, -0.012], [1, -0.008], [1.0, 0.035]]; // across the moulding: how far out, how deep
  b.add(surface(prof.length - 1, path.length - 1, (u, v) => { const p = path[Math.round(v * (path.length - 1))], q = prof[Math.round(u * (prof.length - 1))], o = q[0] * FW; return dw(p[0] + p[2] * o, p[1] + p[3] * o, q[1]); }, { closed: false, flip: true, uvScale: [1, 9] }), { bone: 'head', color: '#191b28', tile: 'brushed', rough: 0.35, emit: -0.4 });
  if (near) return; // the close-up has a hall of its own
  // the back of the head: hair, combed flat with ink
  { const g = surface(N(26, 12), N(11, 7), (u, v) => { const a = lerp(-PI / 2, PI / 2, u), e = lerp(-1.15, PI / 2, v), c = Math.pow(Math.cos(e), 0.62), y = Math.sin(e) * (e > 0 ? 0.315 : 0.24), rib = 1 + 0.030 * Math.sin(a * 13 + e * 2.2) - 0.05 * Math.exp(-(((a - 0.35) / 0.09) ** 2)) * smooth(-0.6, 0.3, e); return [Math.sin(a) * 0.137 * c * rib + 0.004, DY + 0.008 + y, -0.066 + Math.cos(a) * (0.205 - 0.03 * smooth(0, -0.2, y)) * c * rib]; }, { closed: false, flip: true, uvScale: [5, 2] }); b.add(g, { bone: 'head', color: '#171926', tile: 'hair', rough: 0.72, emit: -0.4, paint: (x, y, z, c) => c.multiplyScalar(0.7 + 0.9 * noise(x * 60, y * 5, z * 60)) }); }
  // what is hanging in the hall, and who is standing at the end of it
  rod(b, [[-0.092, DY + 0.128, -0.045], [0, DY + 0.124, -0.045], [0.092, DY + 0.128, -0.045]], 0.0036, { ...brass, bone: 'head' }, 2, 4);
  [[-0.078, -0.052, 1.0, 1.30, 0.25], [0.079, -0.048, 0.95, 1.05, -0.2], [-0.044, -0.034, 0.9, 0.92, -0.15], [0.049, -0.030, 0.85, 0.80, 0.2]].forEach(([x, z, s, h, r]) => { rod(b, [[x, DY + 0.126, -0.045], [x, DY + 0.112, z]], 0.0018, { ...brass, bone: 'rack' }, 1, 3); b.add(kid(s, h), { bone: 'rack', color: '#04040a', rough: 1, p: [x, DY + 0.113, z], r: [0, r, 0] }); });
  for (const k of [-1, 1]) b.add(blob(0.0040, 0.0088, 0.003, { w: 7, h: 5 }), { bone: 'eyes', color: '#ffa648', emit: 2.0, p: [k * 0.0115, DY - 0.020 + k * 0.0014, 0.058], r: [0, 0, k * 0.10] });
}
function furniture(b, N, R) {
  // a footman's stool, for the end
  const o = { bone: 'stool', color: '#4a3b30', tile: 'leather', rough: 0.6 }; b.add(loft([{ y: 0.545, rx: 0.155, rz: 0.125 }, { y: 0.555, rx: 0.172, rz: 0.14 }, { y: 0.585, rx: 0.168, rz: 0.136 }], { seg: N(12, 8) }), { ...o, p: [0, 0, 0.05], paint: fibre(0.3) });
  for (const a of [0.5, 2.6, 4.7]) rod(b, [[Math.cos(a) * 0.09, 0.55, 0.05 + Math.sin(a) * 0.08], [Math.cos(a) * 0.13, 0.28, 0.05 + Math.sin(a) * 0.12], [Math.cos(a) * 0.18, 0.0, 0.05 + Math.sin(a) * 0.17]], [0.022, 0.014, 0.017], o, 3, 5);
  // the ink he stands in: a splash with fingers
  const n = N(44, 26), g = surface(n, 2, (u, v) => { const a = u * TAU, r = v * (0.27 + 0.05 * Math.sin(a * 3 + 1) + 0.16 * Math.pow(Math.abs(Math.sin(a * 5.5 + 0.7 * Math.sin(a * 2))), 5) + 0.05 * Math.sin(a * 9)); return [Math.sin(a) * r, 0.014 - 0.002 * v, 0.06 + Math.cos(a) * r * 0.9]; }, { flip: false }); const hole = g => { const q = g.attributes.normal; for (let i = 0; i < q.count; i++) q.setXYZ(i, 0.55, 0.55, -0.62); return g; }; b.add(hole(g), { bone: 'pool', color: '#010103', rough: 1 });
  for (let i = 0; i < 6; i++) { const a = R() * TAU, r = 0.42 + R() * 0.16; b.add(hole(new THREE.CircleGeometry(0.012 + R() * 0.02, 6).rotateX(-PI / 2)), { bone: 'pool', color: '#010103', rough: 1, p: [Math.sin(a) * r, 0.013, 0.06 + Math.cos(a) * r * 0.9] }); }
}

// ------------------------------------------------------------ everything that is painted: door, frame, fanlight, step, hall, ticket
function doorGeo(D, near = false) {
  const b = new Builder(LATCH_RIG), N = (n, m = 3) => Math.max(m, Math.round(n * D)), uv = (g, r, f) => { const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, ...texUV(r, ...f(P.getX(i), P.getY(i), P.getZ(i), U.getX(i), U.getY(i)))); return g; };
  const xs = [-DW, -0.084, -0.077, -0.048, -0.019, -0.012, 0.012, 0.019, 0.048, 0.077, 0.084, DW], ys = [-DH, -0.170, -0.163, -0.129, -0.122, -0.035, -0.028, 0.03, 0.09, 0.148, 0.155, DH];
  const inX = x => Math.abs(x) > 0.018 && Math.abs(x) < 0.078, inY = y => (y > -0.164 && y < -0.128) || (y > -0.029 && y < 0.149);
  const flatUV = (x, y) => [0.5 - x / (DW * 2), 0.5 + y / (DH * 2)];
  { const pts = [], g = grid(xs, ys, (x, y) => { const yy = y + brow(x, y); pts.push([x, yy]); return dw(x, yy, inX(x) && inY(y) ? 0.013 : 0); }); let i = 0; uv(g, TEX.front, () => flatUV(...pts[i++])); b.add(g, { bone: 'door' }); }
  { const pts = [], g = grid([-DW, 0, DW], [-DH, 0, DH], (x, y) => { pts.push([x, y]); return dw(x, y, 0.020); }, true); let i = 0; uv(g, TEX.back, () => { const p = pts[i++]; return [0.5 + p[0] / (DW * 2), 0.5 + p[1] / (DH * 2)]; }); b.add(g, { bone: 'door' }); }
  const plain = (s = 6) => (x, y, z, u, v) => [(x * s + z * s * 0.7 + 40) % 1, (y * s * 0.7 + 40) % 1], paint = (g, o) => b.add(uv(g, TEX.paint, plain(o.k || 3)), { bone: 'head', ...o });
  { const e = [[-DW, -DH], [DW, -DH], [DW, DH], [-DW, DH], [-DW, -DH]]; for (let q = 0; q < 4; q++) paint(surface(3, 1, (u, v) => dw(lerp(e[q][0], e[q + 1][0], u), lerp(e[q][1], e[q + 1][1], u), v * 0.020), { closed: false, flip: true }), { bone: 'door', color: '#5a4c44' }); }
  const ar = DW + 0.004, ac = DH + 0.004;
  paint(blob(0.021, 0.028, 0.016, { e1: 3, e2: 4, w: 8, h: 6, deform: p => [p[0] * (1 + p[1] * 9), p[1], p[2]] }), { color: '#8d8676', p: dw(0, ac + ar + 0.016, -0.014) }); // keystone
  paint(surface(6, 7, (u, v) => { const x = lerp(-0.156, 0.156, u), q = [[0.030, 0.0], [0.016, -0.020], [0.013, -0.036], [0.004, -0.040], [-0.003, -0.036], [-0.004, -0.016], [-0.006, -0.012], [-0.006, 0.02]][Math.round(v * 7)]; return dw(x, DH + 0.006 + q[0] * 0.75 + x * -0.05 + 0.006 * Math.cos(x * 16), q[1]); }, { closed: false, flip: true }), { color: '#b9b1a0' }); // the lintel frowns
  // fanlight: dark glass and a spread of thin bars, like a sun that is not coming up
  { const g = surface(12, 2, (u, v) => { const a = u * PI, r = v * ar; return dw(Math.cos(a) * r, ac + Math.sin(a) * r * 1.02, 0.008); }, { closed: false, flip: true }); let i = 0; const n = 13; uv(g, TEX.glass, () => { const u = (i % n) / 12 * PI, v = (i / n | 0) / 2; i++; return [0.5 + Math.cos(u) * v * 0.5, Math.sin(u) * v]; }); b.add(g, { bone: 'head' }); }
  for (let i = 1; i < 6; i++) { const a = i / 6 * PI; paint(tube([dw(Math.cos(a) * 0.03, ac + Math.sin(a) * 0.03, 0.003), dw(Math.cos(a) * ar, ac + Math.sin(a) * ar, 0.003)], 0.0036, { seg: 1, sides: 4 }), { color: '#b9b1a0' }); }
  paint(tube(strip(8, 0, 1).map(t => dw(Math.cos(t * PI) * 0.034, ac + Math.sin(t * PI) * 0.034, 0.002)), 0.0042, { seg: N(8, 5), sides: 4 }), { color: '#b9b1a0' });
  // the step. Do mind it
  paint(blob(0.150, 0.018, 0.056, { e1: 4, e2: 5, w: N(18, 10), h: 6, deform: p => [p[0], p[1] - (p[1] > 0 ? 0.007 * Math.exp(-((p[0] / 0.06) ** 2)) : 0), p[2]] }), { color: '#9a9486', k: 5, p: dw(0, -DH - 0.020, -0.004) });
  if (near) return b.build();
  // the hall: it is a good deal longer than his head
  { const F = [0.105, 0.190, ZF + 0.026], B = [0.036, 0.062, 0.075], cy = 0.01, at = (sx, sy, t) => [sx * lerp(F[0], B[0], t), DY + cy * t + sy * lerp(F[1], B[1], t), lerp(F[2], B[2], t)], dim = (c, t) => c.multiplyScalar(lerp(0.42, 0.02, Math.sqrt(t)));
    for (const [sx, sy] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) { const g = surface(4, 5, (u, v) => { const q = u * 2 - 1, t = v; return sx ? at(sx, q, t) : at(q, sy, t); }, { closed: false, flip: sx + sy > 0 }); uv(g, sy < 0 ? TEX.tiles : TEX.paint, (x, y, z, u, v) => [u, 1 - Math.sqrt(v)]); b.add(g, { bone: 'head', color: sy < 0 ? '#b0a898' : sy > 0 ? '#1a1a28' : '#3a2c58', paint: (x, y, z, c) => dim(c, clamp((z - F[2]) / (B[2] - F[2]), 0, 1)) }); }
    const g = grid([-1, 0, 1], [-1, 0, 1], (x, y) => at(x, y, 1)); b.add(uv(g, TEX.paint, plain(5)), { bone: 'head', color: '#0a0812' }); }
  { // the ticket
    const X = -0.22, y0 = 1.105 + 0.052, z0 = 0.168, g = grid([-1, 0, 1], [0, 1], (u, v) => [X - 0.066 - 0.004 * (1 - u * u), y0 + u * 0.040, z0 + v * 0.045]); let i = 0; uv(g, TEX.ticket, () => { const u = i % 3, v = i / 3 | 0; i++; return [u / 2, 1 - v]; }); b.add(g, { bone: 'coat' }); }
  return b.build();
}

/** The head alone, finely cut, for the close-up: what is painted and what is not. skinIndex.x says which part a point belongs to: see partOf. */
export function latchHead(D = 2) { const b = new Builder(LATCH_RIG); headIron(b, (n, m = 3) => Math.max(m, Math.round(n * D)), true); return { iron: b.build(), paint: doorGeo(D, true), partOf: b.index }; }

// ------------------------------------------------------------ paper held to a lamp: the card glows, the pins stay black, and you can see what he keeps folded inside
function paper(mat) {
  const u = mat.userData.u, base = mat.onBeforeCompile, key = mat.customProgramCacheKey; u.uLamp = { value: 0 }; u.uKey = { value: 1 };
  mat.customProgramCacheKey = () => key() + 'latch';
  mat.onBeforeCompile = (sh) => { base(sh); Object.assign(sh.uniforms, { uLamp: u.uLamp, uKey: u.uKey }); const body = sh.fragmentShader.includes('vSurf');
    sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vObj;', `varying vec3 vObj; uniform float uLamp, uKey;
      float hhKid(vec2 p, float s){ p /= s; float h = length(p - vec2(0.0, 0.62)) - 0.21, w = 0.12 + 0.20 * smoothstep(0.42, -0.45, p.y); float b = max(abs(p.x) - w, abs(p.y + 0.05) - 0.47); float l = max(max(abs(abs(p.x) - 0.13) - 0.07, abs(p.y + 0.68) - 0.24), 0.0 - 1.0); return min(min(h, b), l); }`)
      .replace('diffuseColor.rgb * vSurf.x', 'diffuseColor.rgb * (vSurf.x > 1.0 ? vSurf.x * uKey : max(vSurf.x, 0.0))')
      .replace('if (uBurn > 0.001) {', `if (uLamp > 0.001) {
          float thin = ${body ? 'max(-vSurf.x, 0.0)' : '0.55'}; float fib = 0.55 + 0.45 * hhNoise(vObj * vec3(70.0, 9.0, 40.0)) + 0.35 * (hhNoise(vObj * vec3(11.0, 13.0, 11.0)) - 0.5);
          float near = smoothstep(1.25, 0.0, length((vObj.xy - vec2(0.0, 1.55)) / vec2(0.62, 1.05)));
          float k = min(min(hhKid(vObj.xy - vec2(0.13, 0.86), 0.19), hhKid(vObj.xy - vec2(-0.15, 0.80), 0.17)), hhKid(vObj.xy - vec2(0.0, 1.62), 0.13));
          float shade = mix(1.0, 0.16, smoothstep(0.05, -0.02, k) * ${body ? 'step(0.2, thin)' : '0.0'});
          vec3 warm = mix(vec3(0.36, 0.055, 0.012), vec3(1.35, 0.60, 0.17), clamp(near * fib * 1.25, 0.0, 1.0)) * (0.35 + 0.65 * fib) * shade;
          outgoingLight = mix(outgoingLight * (thin > 0.0 ? 1.0 : ${body ? 'vSurf.x > 0.05 ? 1.0 : 0.30' : '1.0'}), outgoingLight * 0.35 + warm * min(thin, 2.2) * (0.55 + 0.45 * ndv), uLamp * step(0.001, thin)); }
        if (uBurn > 0.001 && vObj.y > 0.03) {`); };
  const more = mat.onBeforeCompile; mat.onBeforeCompile = (sh) => { more(sh); sh.fragmentShader = sh.fragmentShader.replace('outgoingLight += vec3(3.0,1.1,0.25) * smoothstep(uBurn+0.14, uBurn, n);', 'outgoingLight *= mix(0.05, 1.0, smoothstep(uBurn+0.05, uBurn+0.36, n)); outgoingLight += vec3(3.2,0.72,0.10) * smoothstep(uBurn+0.055, uBurn, n);'); };
  return mat;
}

// ------------------------------------------------------------ scratch space: nothing is allocated while he moves
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
const _a = V(), _b = V(), _c = V(), _d = V(), _u = V(), _f = V(), _n = V();
const basis = (m, f, n) => { _n.copy(n).addScaledVector(f, -n.dot(f)); if (_n.lengthSq() < 1e-6) _n.set(f.z, 0, -f.x); _n.normalize(); _c.crossVectors(f, _n); return m.makeBasis(f, _n, _c); };
const MODES = ['waltz', 'idle', 'split', 'pinned', 'burning', 'bow', 'sit', 'lunge', 'grab'];
const POSE = 1 / 8, SETTLE = 1 / 12;

export function createLatch({ quality = 2, variant = 0 } = {}) {
  const c = new Character(2.4), D = [0.4, 0.62, 0.81][clamp(quality | 0, 0, 2)]; c.kind = 'latch'; c.phase = 0; c.speed = 0;
  const rig = new Rig(LATCH_RIG), B = rig.by, bones = rig.bones, ix = rig.index, P = new Poser(rig, 13);
  const mat = paper(c.use(bodyMaterial({ side: THREE.DoubleSide, flow: true, wave: 0.05, rim: 0xa9a4e8, rimAmt: 0.34, softSkin: 0.9 }))), U = mat.userData.u;
  const mesh = skinned(cached('latch:' + D, () => latchGeo(D)), rig, mat); c.body.add(mesh);
  const dm = paper(c.use(hookMaterial(new THREE.MeshStandardMaterial({ map: doorMap(), vertexColors: true, emissive: 0xfff4e2, emissiveMap: doorMap(), emissiveIntensity: 0, roughness: 0.75, metalness: 0, side: THREE.DoubleSide }), { softSkin: 0.8, softAll: 1, rim: 0xa9a4e8, rimAmt: 0.1 }))), UD = dm.userData.u;
  const door = skinnedShare(cached('latchdoor:' + D, () => doorGeo(D)), mesh, dm); door.castShadow = true; c.body.add(door);
  const hb = B.head, dy = HC - rig.rest.head.y, hz = -rig.rest.head.z;
  const glow = halo(0xffa040, 0.34, 0.6); hb.add(glow); c.own.push(glow.material);
  c.anchor('head', hb, 0, dy, hz); c.anchor('face', hb, 0, dy, hz - 0.14); c.anchor('handL', B.fiL, 0, -0.1, 0); c.anchor('handR', B.fiR, 0, -0.1, 0); c.anchor('shadow', c.body, 0, 0.02, -0.6); c.anchor('chest', B.chest, 0, 0.1, -0.1);
  attachHats(c, hb, dy + 0.10, 0.62);

  // ---------------------------------------------------------- bookkeeping
  const M = bones.map(() => new THREE.Matrix4()), par = LATCH_RIG.map(d => d[1] === null ? -1 : ix[d[1]]);
  const fk = (i) => { bones[i].updateMatrix(); return par[i] < 0 ? M[i].copy(bones[i].matrix) : M[i].multiplyMatrices(M[par[i]], bones[i].matrix); };
  const TRUNK = ['root', 'hips', 'spine', 'chest', 'neck'].map(n => ix[n]);
  const rest = (f, n) => new THREE.Matrix4().copy(basis(_m, f.normalize(), n)).transpose(), len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const limb = (k, n, l1, l2, r1, r2, r3) => ({ k, sh: ix[n[0]], el: ix[n[1]], ha: ix[n[2]], l1, l2, pos: V(), f: V(0, -1, 0), n: V(-k, 0, 0), pole: V(k, -1, 0.4), tp: V(), tf: V(), tn: V(), tq: V(), r1, r2, r3 });
  const arm = (S, k) => limb(k, ['sh' + S, 'el' + S, 'ha' + S], len(SH, EL), len(EL, WR), rest(V(k * (EL[0] - SH[0]), EL[1] - SH[1], 0), V(1, 0, 0)), rest(V(k * (WR[0] - EL[0]), WR[1] - EL[1], 0), V(1, 0, 0)), rest(V(0, -1, 0), V(-k, 0, 0)));
  const leg = (S, k) => limb(k, ['th' + S, 'kn' + S, 'ft_' + S], len(HP, KE), len(KE, AN), rest(V(k * (KE[0] - HP[0]), KE[1] - HP[1], 0), V(-1, 0, 0)), rest(V(k * (AN[0] - KE[0]), AN[1] - KE[1], 0), V(-1, 0, 0)), rest(V(0, 0, -1), V(0, 1, 0)));
  const AR = arm('R', 1), AL = arm('L', -1), LR = leg('R', 1), LL = leg('L', -1);
  for (const n of ['coat', 'rodL', 'rodR']) B[n].matrixAutoUpdate = false;

  // where a hand goes: wrist, finger direction, palm direction, elbow direction. fr: 0 model, 1 chest, 2 head. Written for the right hand, mirrored for the left
  function hand(A, fr, x, y, z, fx, fy, fz, nx, ny, nz, qx, qy, qz) {
    const k = A.k; A.tp.set(x * k, y, z); A.tf.set(fx * k, fy, fz).normalize(); A.tn.set(nx * k, ny, nz).normalize(); A.tq.set(qx * k, qy, qz).normalize(); if (!fr) return;
    const m = M[fr === 1 ? ix.chest : ix.head]; if (fr === 2) { A.tp.y += dy; A.tp.z += hz; } A.tp.applyMatrix4(m); A.tf.transformDirection(m); A.tn.transformDirection(m); A.tq.transformDirection(m);
  }
  // where a foot goes: ankle, which way the toe points (sideways, up), and the knee
  const foot = (A, x, y, z, out = 0.16, tip = 0, kx = 0.1, ky = 0, kz = -1) => { const k = A.k; A.tp.set(x * k, y, z); A.tf.set(out * k, tip, -1).normalize(); A.tn.set(0, 1, tip).normalize(); A.tq.set(kx * k, ky, kz).normalize(); };
  function solve(A, k) { // two pieces of card to a point, the joint toward the pole
    A.pos.lerp(A.tp, k); A.f.lerp(A.tf, k).normalize(); A.n.lerp(A.tn, k).normalize(); A.pole.lerp(A.tq, k).normalize();
    const sh = bones[A.sh], el = bones[A.el], ha = bones[A.ha], pm = M[par[A.sh]], L1 = A.l1, L2 = A.l2;
    _a.copy(sh.position).applyMatrix4(pm); _d.copy(A.pos).sub(_a); const d = clamp(_d.length(), 0.16, (L1 + L2) * 0.9985); _d.normalize();
    const c1 = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), s1 = Math.sqrt(1 - c1 * c1);
    _u.copy(A.pole).addScaledVector(_d, -A.pole.dot(_d)); if (_u.lengthSq() < 1e-5) _u.set(0, 0, 1); _u.normalize();
    _f.copy(_d).multiplyScalar(c1).addScaledVector(_u, s1).normalize(); _b.copy(_a).addScaledVector(_f, L1); _d.multiplyScalar(d).add(_a).sub(_b).normalize();
    const nx = _u.y * _d.z - _u.z * _d.y, ny = _u.z * _d.x - _u.x * _d.z, nz = _u.x * _d.y - _u.y * _d.x; _u.set(nx, ny, nz).normalize(); // the pin
    _q.setFromRotationMatrix(_m.multiplyMatrices(basis(_m, _f, _u), A.r1)); _q2.setFromRotationMatrix(pm).invert(); sh.quaternion.copy(_q2).multiply(_q); fk(A.sh);
    _q3.setFromRotationMatrix(_m.multiplyMatrices(basis(_m, _d, _u), A.r2)); el.quaternion.copy(_q).invert().multiply(_q3); fk(A.el);
    _q.setFromRotationMatrix(_m.multiplyMatrices(basis(_m, A.f, A.n), A.r3)); ha.quaternion.copy(_q3).invert().multiply(_q); fk(A.ha);
  }
  const FN = { L: ['fiL', 'fmL', 'ftL', 'ixL', 'imL', 'itL', 'tbL'], R: ['fiR', 'fmR', 'ftR', 'ixR', 'imR', 'itR', 'tbR'] };
  function grip(S, a, b2, d, i0, i1, i2, th = 0.1, open = 0) { const k = S === 'L' ? 1 : -1, n = FN[S]; P.rot(n[0], open * -0.20, 0, k * a); P.rot(n[1], 0, 0, k * b2); P.rot(n[2], 0, 0, k * d); P.rot(n[3], open * 0.26, 0, k * i0); P.rot(n[4], 0, 0, k * i1); P.rot(n[5], 0, 0, k * i2); P.rot(n[6], open * 0.4, 0, k * th); }

  // ---------------------------------------------------------- acting
  let headYaw = 0, headP = 0, headR = 0, lid = 0, open = 0, burn = 0, lamp = 0, first = true, acc = 1, acc2 = 1, lastMode = '', force = false, clock = 0, px = 0, pz = 0;
  let fan = 0, fanV = 0, fanT = 0, back = 0, backV = 0, backT = 0.1, side = 0, sideV = 0, lastYaw = 0, spin = 0, knock = 0, knockV = 0, pool = 1, poolT = 1, clack = 0, wantOpen = 0;
  const hang = V(0, -1, 0), hv = V(), rodD = [V(0, 1, 0), V(0, 1, 0)], rodV = [V(), V()];
  function act(mode, t, at, s, h) {
    const snap = first, scare = mode === 'lunge' || mode === 'grab', f = c.forcedFace, i8 = Math.floor(t * 8), rnd = hash(i8, 3, 1), br = Math.sin(t * 1.3), tic = hash(Math.floor(t * 1.6), 9, 2) > 0.84 ? 1 : 0, step = c.speed > 0.25 ? 1 : 0;
    let hp = 0, hy = 0, hr = 0, look = 1, turn = 3, k = 0.86, hov = 0.035 + br * 0.012, lids = 0, w = 0, doR = 0, doL = 0; wantOpen = 0; fanT = 0.05; backT = 0.06; poolT = 1;
    P.begin(); foot(LR, 0.082, AN[1], -0.01, 0.2); foot(LL, 0.082, AN[1], 0.02, 0.2); const stool = mode === 'sit' ? 1 : 0.001;
    switch (mode) {
      case 'waltz': { // he leads. There is nobody there
        const ph = c.phase, bar = Math.sin(ph / 2), up = Math.pow(Math.abs(Math.sin(ph * 0.75)), 1.5), g = Math.sin(ph), r = Math.cos(ph);
        P.mov('hips', bar * 0.10, up * 0.05 - 0.05, 0); P.rot('hips', 0, Math.sin(ph / 4) * 0.7, -bar * 0.05); P.rot('spine', 0.05, 0.1, -bar * 0.09); P.rot('chest', 0.07, 0.06, -bar * 0.06); P.rot('neck', 0.04, 0, bar * 0.05); hp = 0.10; hr = 0.13 + bar * 0.14; hy = 0.45; hov = 0.02 + up * 0.04;
        foot(LR, 0.09 + bar * 0.12, AN[1] + Math.max(0, r) * 0.07, g * 0.20, 0.25, -0.25 * up); foot(LL, 0.09 - bar * 0.12, AN[1] + Math.max(0, -r) * 0.07, -g * 0.20, 0.25, -0.25 * up);
        grip('R', 0.25, 0.3, 0.2, 0.18, 0.2, 0.12, -0.1, 0.35); grip('L', 0.55, 0.7, 0.4, 0.2, 0.3, 0.2, 0.2, 0.2); doR = doL = 1; w = bar; fanT = 0.16 + 0.1 * Math.abs(bar); backT = 0.30; look = 0.35; break; }
      case 'split': { // a false one: the pins come out. The door opens, and there is nobody home
        const j = (rnd - 0.5) * 0.16 * (1 - smooth(0.7, 1.2, at)); w = smooth(0, 0.7, at); P.rot('spine', 0.12, 0, j); P.mov('head', j * 0.3, w * 0.24, 0); hr = j * 3 + w * 0.4; hy = w * Math.sin(t * 3) * 0.6; look = 0; wantOpen = w; fanT = w * 0.8; hov = 0.05 + w * 0.10;
        for (const [S, d] of [['L', -1], ['R', 1]]) { P.mov('sh' + S, d * w * 0.24, w * (0.10 + 0.07 * hash(i8, d, 4)), 0); P.mov('el' + S, d * w * 0.10, -w * 0.05, 0); P.mov('ha' + S, d * w * 0.05, -w * 0.13, 0); P.mov('th' + S, d * w * 0.10, -w * 0.02, 0); P.mov('kn' + S, d * w * 0.06, -w * 0.05, 0); P.rot('th' + S, 0, 0, 0); }
        grip('R', 0.1, 0.3, 0.2, 0, 0.2, 0.1, -0.2, 1.1); grip('L', 0.1, 0.3, 0.2, 0, 0.2, 0.1, -0.2, 1.1); doR = doL = 2; break; }
      case 'pinned': { // a moth on a card, with the lamp behind it
        const j = (rnd - 0.5) * 0.10, q = (hash(i8, 5, 2) - 0.5) * 0.10; w = j; P.rot('hips', 0.06, 0, j * 0.6); P.rot('spine', 0.16 + j * 0.5, 0, q * 0.6); P.rot('chest', 0.14, q, j); P.rot('neck', 0.14); hp = 0.18 + j; hy = 0.42 + q * 3; hr = 0.34 + j * 2; look = 0; turn = 12; hov = 0.22; fanT = 1.02 + j; backT = 0.05; lids = 0.62 + j; k = 0.95; poolT = 1.5; P.mov('knock', 0, 0, 0);
        foot(LR, 0.16 + j * 0.2, 0.16, -0.05, 0.6, -1.3, 0.6, 0, -1); foot(LL, 0.12 - j * 0.2, 0.10, 0.02, 0.6, -1.5, 0.5, 0, -1); grip('R', -0.28 + j, 0.3, 0.2, -0.36 - j, 0.24, 0.16, -0.5, 1.5); grip('L', -0.28 - j, 0.3, 0.2, -0.36 + j, 0.24, 0.16, -0.5, 1.5); doR = doL = 3; break; }
      case 'burning': { // it catches
        const j = (rnd - 0.5) * 0.16, q = (hash(i8, 5, 2) - 0.5) * 0.14, d = smooth(0, 2, at); w = j; P.mov('hips', 0, -0.30 * d, 0.05); P.rot('hips', -0.08); P.rot('spine', -0.30 - 0.12 * d + j, q, j); P.rot('chest', -0.22 + j * 0.5, j, q); P.rot('neck', 0.05); hp = 0.30 + j * 1.6 - 0.35 * d; hy = q * 4; hr = j * 3 + 0.2; look = 0; turn = 16; hov = 0; fanT = 0.55 + j * 2 - 0.3 * d; backT = 0.35; lids = 0.35; k = 0.95; poolT = 1.7 + d * 0.3; wantOpen = at > 0.12 && at < 0.5 ? 0.4 : 0;
        foot(LR, 0.11, AN[1], -0.16, 0.3); foot(LL, 0.13, AN[1] + 0.02, 0.20, 0.3, -0.5); grip('R', 0.35 + j, 0.5, 0.4, 0.1, 0.45, 0.3, -0.2, 1.1); grip('L', 0.35 - j, 0.5, 0.4, 0.1, 0.45, 0.3, -0.2, 1.1); doR = doL = 4; break; }
      case 'bow': { // immaculate
        w = smooth(0, 0.8, at); P.mov('hips', 0, -0.045 * w, 0.13 * w); P.rot('hips', -0.18 * w); P.rot('spine', -0.52 * w); P.rot('chest', -0.24 * w); P.rot('neck', 0.18 * w); hp = -0.50 * w; hr = 0.07 * w; look = 0.55; hov = 0; backT = lerp(0.14, 0.62, w); fanT = 0.05 + 0.16 * w;
        foot(LR, 0.075, AN[1], -0.17 * w, 0.32); foot(LL, 0.09, AN[1], 0.10 * w, 0.42); grip('R', 0.10, 0.16, 0.10, 0.02, 0.10, 0.06, 0.0, 0.25); grip('L', 0.16, 0.22, 0.14, 0.10, 0.16, 0.1, 0.1); doR = doL = 5; k = 0.8; break; }
      case 'sit': { // off duty. Nobody has ever seen this
        P.mov('hips', 0, -0.635, 0.06); P.rot('hips', 0.06, 0, 0.03); P.rot('spine', -0.30 + br * 0.012, -0.06, -0.05); P.rot('chest', -0.36 + br * 0.02, -0.08, -0.06); P.rot('neck', -0.12); P.mov('shL', 0, -0.03, -0.02); P.mov('shR', 0, -0.035, -0.02); hp = -0.50 + br * 0.02; hr = -0.24; hy = 0.22; look = 0.3; turn = 1.6; hov = 0; lids = 0.60 + (tic ? 0.4 : 0); backT = 0.05; fanT = 0.42; poolT = 0.9;
        foot(LR, 0.12, AN[1], -0.44, 0.3, 0, 0.35, 1, -0.6); foot(LL, 0.14, AN[1], -0.36, 0.45, 0, 0.45, 1, -0.6); grip('R', 0.30, 0.42, 0.26, 0.26, 0.36, 0.22, 0.2, 0.2); grip('L', 0.22, 0.34, 0.22, 0.18, 0.3, 0.2, 0.1, 0.1); doR = doL = 6; k = 0.6; break; }
      case 'lunge': { // the wings, then the door
        const e = at < 0.02 ? 0.6 : 1, j = (rnd - 0.5) * 0.09; w = smooth(0.15, 0.55, at); P.mov('hips', 0, -0.32 * e, -0.10 * e); P.rot('hips', -0.30 * e); P.rot('spine', -0.42 * e); P.rot('chest', -0.24 * e, 0, j); P.rot('neck', 0.30 * e); hp = -0.05 + j; hr = 0.24 * Math.sin(i8 * 0.63) + j; look = 0.6; turn = 30; hov = 0; k = 0.97; wantOpen = 1; fanT = 1.62 + j; backT = 0.30; poolT = 1.8;
        foot(LL, 0.12, AN[1], -0.42 * e, 0.2, 0.1); foot(LR, 0.16, AN[1] + 0.05, 0.50 * e, 0.4, -0.8); grip('R', -0.18 + w * 0.3, 0.45, 0.4, -0.24 + w * 0.3, 0.4, 0.3, -0.5, 1.5); grip('L', -0.18 + w * 0.3, 0.45, 0.4, -0.24 + w * 0.3, 0.4, 0.3, -0.5, 1.5); doR = doL = 7; break; }
      case 'grab': { // down on the floor, both hands in your shadow, pulling
        const e = at < 0.02 ? 0.8 : 1, j = (rnd - 0.5) * 0.06; w = smooth(0.35, 0.8, at); P.mov('hips', 0, -0.62 * e + w * 0.12, 0.16 * w); P.rot('hips', -0.28 * e + w * 0.06); P.rot('spine', -0.46 * e + w * 0.14); P.rot('chest', -0.30 * e, 0, j); P.rot('neck', 0.45 * e); hp = -0.02 + j; hr = 0.16 + j * 2; look = 0.6; turn = 40; hov = 0; k = 0.97; wantOpen = 1; fanT = 1.15 - 0.2 * w; backT = 0.75; poolT = 2.0;
        foot(LL, 0.20, AN[1], -0.24, 0.5, 0, 0.9, 0.5, -1); foot(LR, 0.24, AN[1] + 0.03, 0.10, 0.6, -0.5, 1, 0.5, -1); const g = 0.1 + w * 0.75; grip('R', g * 0.6, g * 0.9, g * 0.7, g * 0.5, g * 0.9, g * 0.6, g * 0.4, 1.2 - w); grip('L', g * 0.6, g * 0.9, g * 0.7, g * 0.5, g * 0.9, g * 0.6, g * 0.4, 1.2 - w); doR = doL = 8; break; }
      default: { // waiting to be of service. Now and then one finger counts
        P.rot('hips', 0, 0.06, 0.02 * br); P.rot('spine', 0.03 + br * 0.008); P.rot('chest', 0.05, 0.02 * br, -0.02 * br); P.rot('neck', 0.02); hy = Math.sin(t * 0.4) * 0.35; hr = 0.09 * Math.sin(t * 0.55) + (tic ? 0.15 : 0.03); hp = 0.05; if (step) { const ph = c.phase; foot(LR, 0.085, AN[1] + Math.max(0, Math.cos(ph)) * 0.05, Math.sin(ph) * 0.16); foot(LL, 0.085, AN[1] + Math.max(0, -Math.cos(ph)) * 0.05, -Math.sin(ph) * 0.16); }
        grip('R', 0.12, 0.20, 0.12, tic ? 0.5 : 0.04, 0.12, 0.08, 0.05, 0.3); grip('L', 0.16, 0.22, 0.14, 0.10, 0.16, 0.1, 0.1); doR = doL = 9; }
    }
    // the face is a door: the cover of the keyhole is all the expression he has
    if (f === 'scare' || f === 'open') { wantOpen = 1; lids = 0; } else if (f === 'asleep') lids = 1; else if (!scare && mode !== 'pinned' && hash(Math.floor(t * 0.8), 7, 7) > 0.7 && (t * 0.8) % 1 < 0.16) lids = 1;
    lid = snap ? lids : lerp(lid, lids, 0.75); P.rot('lid', 0, 0, lerp(-1.88 - (tic ? 0.3 : 0), 0, lid));
    open = snap ? wantOpen : lerp(open, wantOpen, wantOpen > open ? 0.88 : 0.5); if (open < 0.02) open = 0; P.rot('door', 0, open * (2.12 + (scare ? (rnd - 0.5) * 0.12 : 0)), 0); P.scale('eyes', mode === 'split' ? 0.001 : 1); P.mov('eyes', (rnd - 0.5) * 0.004, 0, 0);
    const talk = s.talk || 0; clack = talk > 0.05 ? (i8 % 2 ? 1 : 0.15) * Math.min(1, 0.4 + talk) : mode === 'pinned' || mode === 'burning' ? rnd * 0.9 : scare ? (i8 % 2 ? 0.9 : 0.2) : tic && i8 % 5 === 0 ? 0.5 : 0; P.rot('flap', clack * 1.0, 0, 0);
    P.scale('stool', stool); P.mov('hips', 0, hov, 0);
    // looking: the whole door turns to you
    const la = c.lookAngles(s, 2.25); if (la && look > 0) { hy = hy * 0.2 + clamp(la[0], -1.2, 1.2) * look; hp = hp * 0.6 + clamp(la[1], -0.6, 0.35) * look; }
    const kk = snap ? 1 : 1 - Math.exp(-h * turn); headYaw += (clamp(hy, -1.3, 1.3) - headYaw) * kk; headP += (hp - headP) * (snap ? 1 : Math.max(kk, 0.55)); headR += (hr - headR) * (snap ? 1 : 0.8); P.rot('neck', 0, headYaw * 0.3, 0);
    P.apply(h, mode, snap || scare && at < 0.02);
    for (const i of TRUNK) fk(i); const hipYaw = _e.setFromRotationMatrix(M[ix.hips], 'YXZ').y; _q.setFromRotationMatrix(M[ix.neck]).invert(); hb.quaternion.copy(_q).multiply(_q2.setFromEuler(_e.set(headP, headYaw + hipYaw * (look ? 0.4 : 0.8), headR, 'YXZ'))); fk(ix.head);
    switch (doR) {
      case 1: hand(AR, 1, 0.10, -0.12 + 0.02 * w, -0.50, -0.90, 0.22, -0.36, -0.1, 0.1, 1, 1, -0.35, 0.1); break;
      case 2: hand(AR, 0, 0.46 + w * 0.34, 1.28 + 0.25 * w, -0.12, 0.7, -0.4, -0.2, 0, -0.2, 1, 0.7, -0.8, 0.2); break;
      case 3: hand(AR, 0, 0.60 + w * 0.2, 2.20 + w * 0.4, 0.02, 0.62, 0.78, -0.12, -0.05, 0.1, -1, 0.75, -0.75, 0.1); break;
      case 4: hand(AR, 2, 0.20, -0.10 + w * 0.5, -0.24, -0.55, 0.8, 0.05, -0.1, 0.1, 1, 1, -0.4, -0.3); break;
      case 5: hand(AR, 0, lerp(0.34, 0.80, w), lerp(0.94, 1.22, w), lerp(-0.06, 0.02, w), lerp(0.05, 0.86, w), lerp(-1, -0.30, w), -0.34 * w, lerp(-1, -0.05, w), lerp(0, 0.75, w), -0.65 * w, 0.75, lerp(-0.2, -0.7, w), 0.45); break;
      case 6: hand(AR, 0, 0.02, 0.845 + 0.004 * br, -0.33, -0.86, -0.30, -0.42, -0.15, -0.95, 0.2, 1, -0.05, 0.4); break;
      case 7: hand(AR, 0, 0.66 - 0.16 * w, 1.62 - 0.12 * w, -0.82 - 0.1 * w, 0.22 - 0.30 * w, 0.40, -0.88, -0.35, -0.75, -0.55, 1, 0.35, 0.2); break;
      case 8: hand(AR, 0, 0.24 - 0.05 * w, 0.50 + 0.26 * w, -0.86 + 0.30 * w, -0.05, -0.84, -0.54 + 0.2 * w, -0.6, -0.3, 0.7, 1, 0.45, 0.1); break;
      case 9: hand(AR, 0, 0.335, 0.915 + 0.006 * br, -0.05, 0.06, -1, -0.10, -0.55, 0, 0.85, 1, -0.05, 0.25); break;
    }
    switch (doL) {
      case 1: hand(AL, 1, 0.66, 0.16 + 0.03 * w, -0.36, 0.40, 0.70, -0.58, -0.5, 0.1, -0.85, 0.7, -0.9, 0.15); break;
      case 2: hand(AL, 0, 0.46 + w * 0.34, 1.20 + 0.30 * w, -0.12, 0.7, -0.4, -0.2, 0, -0.2, 1, 0.7, -0.8, 0.2); break;
      case 3: hand(AL, 0, 0.66 - w * 0.2, 2.02 - w * 0.4, 0.02, 0.78, 0.60, -0.12, -0.05, 0.1, -1, 0.75, -0.75, 0.1); break;
      case 4: hand(AL, 2, 0.24, 0.12 - w * 0.5, -0.20, -0.62, 0.72, 0.1, -0.1, 0.1, 1, 1, -0.2, -0.3); break;
      case 5: hand(AL, 1, 0.0, -0.33, -0.20, -0.96, -0.10, -0.18, 0, -0.3, 0.95, 1, -0.35, 0.1); break;
      case 6: hand(AL, 0, 0.13, 0.775, -0.42, -0.05, -0.80, -0.60, -0.1, -0.6, 0.8, 1, 0.1, 0.35); break;
      case 7: hand(AL, 0, 0.74 - 0.16 * w, 1.90 - 0.12 * w, -0.66 - 0.1 * w, 0.24 - 0.30 * w, 0.52, -0.82, -0.35, -0.75, -0.55, 1, 0.35, 0.2); break;
      case 8: hand(AL, 0, 0.28 - 0.05 * w, 0.52 + 0.24 * w, -0.78 + 0.28 * w, -0.05, -0.84, -0.54 + 0.2 * w, -0.6, -0.3, 0.7, 1, 0.45, 0.1); break;
      case 9: hand(AL, 1, 0.0, -0.27 + 0.005 * br, -0.215, -0.97, -0.10, -0.14, 0, -0.3, 0.95, 1, -0.45, 0.15); break;
    }
    const kf = snap ? 1 : k; solve(AR, kf); solve(AL, kf); solve(LR, kf); solve(LL, kf);
  }

  // ---------------------------------------------------------- tails, coat, rods and knocker, on the 12s
  function settle(h, t) {
    if (h > 0) {
      fanV += ((fanT - fan) * 95 - fanV * 12) * h; fan += fanV * h; backV += ((backT + clamp(c.speed * 0.05, 0, 0.25) - back) * 60 - backV * 8) * h; back += backV * h; sideV += ((clamp(-spin * 0.10, -0.5, 0.5) - side) * 50 - sideV * 6) * h; side = clamp(side + sideV * h, -0.6, 0.6);
      knockV += (-knock * 160 - knockV * 6 + spin * 2) * h; knock = Math.max(0, knock + knockV * h + (hash(Math.floor(t * 0.7), 2, 6) > 0.9 ? 0.05 : 0)); if (!knock) knockV = Math.abs(knockV) * 0.4; pool += (poolT - pool) * 0.35;
    }
    const drop = B.hips.position.y + PIN[1] - rig.rest.hips.y;
    for (const [S, k] of [['L', -1], ['R', 1]]) for (let i = 0; i < 4; i++) { const wv = Math.sin(t * 2.1 + i * 0.8 + k) * (0.018 + 0.02 * fan), a = B['tl' + S + i].rotation, m = B['tm' + S + i].rotation; a.set(-(back + i * 0.045 + Math.max(0, fan) * 0.10) + wv, 0, k * fan * (0.20 + i * 0.46) + side * (0.5 + i * 0.1)); const half = FEATHER[i] * 0.5, cf = Math.cos(LEAN(i) + a.z * k), ab = -a.x, y1 = drop - half * cf * Math.cos(ab), low = cf > 0.1 ? Math.acos(clamp((y1 - 0.04) / (half * cf), -0.2, 1)) : 0; // what does not fit above the floor lies down on it
      m.set(-Math.max(back * 0.35 + Math.abs(side) * 0.3 - wv * 1.6, low - ab), 0, k * fan * (-0.10 - i * 0.05) + side * 0.7); }
    B.knock.rotation.x = -knock; B.rack.rotation.z = side * 0.6 + 0.05 * Math.sin(t * 2.7); B.pool.scale.set(pool, 1, pool);
    const e = M[AL.el], E = e.elements; _f.set(E[4], E[5], E[6]).normalize(); // the coat: the arm carries it, but down is down
    _d.set(side * 0.5, -1, clamp(c.speed * 0.10, 0, 0.7) + 0.02 * Math.sin(t * 1.9)).normalize();
    if (lastMode === 'sit') _d.set(0.62, -0.62, -0.42).normalize(); // laid across his knees
    if (first) hang.copy(_d); else if (h > 0) { hv.addScaledVector(_c.copy(_d).sub(hang), 70 * h).multiplyScalar(Math.exp(-8 * h)); hang.addScaledVector(hv, h).normalize(); }
    _a.set(-0.22 + EL[0], 1.105 - EL[1], 0).applyMatrix4(e); _c.crossVectors(_f, hang); if (_c.lengthSq() < 0.03) _c.set(E[0], E[1], E[2]); _c.normalize(); _u.crossVectors(hang, _c).normalize(); // when the arm goes straight up it slides, but it does not fall
    B.coat.matrix.makeBasis(_c, _u, _n.crossVectors(_c, _u)).setPosition(_a); B.coat.matrixWorldNeedsUpdate = true;
    for (let i = 0; i < 2; i++) { const A = i ? AR : AL, R = B[i ? 'rodR' : 'rodL'], w = M[A.ha].elements, r = rodD[i], v = rodV[i]; _a.set(w[12], w[13], w[14]); if (lastMode === 'sit') _d.set(A.k * 0.85, -_a.y * 0.92, -0.35 + i * 0.25).normalize(); else _d.set(A.k * 0.30 - _a.x * 0.34 + side * 0.3, 1, -0.10 - _a.z * 0.10).normalize();
      if (first) r.copy(_d); else if (h > 0) { v.addScaledVector(_c.copy(_d).sub(r), 55 * h).multiplyScalar(Math.exp(-5 * h)); r.addScaledVector(v, h).normalize(); }
      _c.set(1, 0, 0).addScaledVector(r, -r.x).normalize(); _u.crossVectors(_c, r); R.matrix.makeBasis(_c, r, _u).setPosition(_a); R.matrixWorldNeedsUpdate = true; }
    clock = t;
  }

  const face0 = c.setFace.bind(c); c.setFace = (n) => { const was = c.forcedFace; face0(n); if (n === 'auto') c.forcedFace = null; if (c.forcedFace !== was) force = true; };
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); if (!c.placed) { first = true; lastYaw = s.yaw || 0; }
    c.place(dt, s); const mode = s.mode && MODES.includes(s.mode) ? s.mode : s.anim && MODES.includes(s.anim) ? s.anim : 'waltz'; c.tick(mode, dt);
    const R = c.root.position; if (first) { px = R.x; pz = R.z; } const moved = dt > 0 ? Math.hypot(R.x - px, R.z - pz) / dt : 0; px = R.x; pz = R.z; c.speed = lerp(c.speed, Math.min(8, s.speed ?? moved), Math.min(1, dt * 6)); c.phase += dt * (mode === 'waltz' ? 4.2 : c.speed * 3.4);
    if (dt > 0) { spin += (clamp(Math.atan2(Math.sin(c.yaw - lastYaw), Math.cos(c.yaw - lastYaw)) / dt, -8, 8) - spin) * Math.min(1, dt * 8); lastYaw = c.yaw; }
    acc += dt; acc2 += dt; const now = first || force || mode !== lastMode, posed = now || acc >= POSE;
    if (posed) { const h = first ? POSE : clamp(acc, 1 / 30, 0.2); acc = now ? 0 : acc % POSE; lastMode = mode; force = false; act(mode, c.time, c.animT, s, h); }
    if (first) { fan = fanT; back = backT; pool = poolT; fanV = backV = side = sideV = 0; settle(0, c.time); first = false; acc2 = 0; } else if (acc2 >= SETTLE) { acc2 %= SETTLE; settle(SETTLE, c.time); } else if (posed) settle(0, c.time);
    burn = s.burn !== undefined ? s.burn : mode === 'burning' ? smooth(0.2, 3.2, c.animT) * 0.85 : Math.max(0, burn - dt * 2); U.uBurn.value = burn; UD.uBurn.value = burn * 0.7;
    const lt = mode === 'pinned' ? 0.72 + 0.28 * clamp(s.light ?? 0.6, 0, 1) : mode === 'burning' ? 1 - 0.35 * smooth(0.1, 0.6, burn) : clamp(burn * 2, 0, 0.4); lamp += (lt - lamp) * Math.min(1, dt * (lt > lamp ? 9 : 4)); if (lamp < 0.01) lamp = 0; U.uLamp.value = lamp; UD.uLamp.value = lamp * 0.8;
    const fl = 0.92 + 0.08 * Math.sin(c.time * 17) * Math.sin(c.time * 7.3), dim = mode === 'sit' ? 0.5 : mode === 'split' ? Math.max(0, 1 - c.animT * 2.5) : 1; U.uKey.value = fl * dim * (open > 0.3 ? 0.8 : 1); const far = open > 0.35; glow.scale.setScalar(far ? 0.13 : 0.34); glow.position.set(far ? 0 : EYE[0], DY - rig.rest.head.y + (far ? -0.02 : EYE[1]), hz + (far ? 0.045 : ZF - 0.045)); glow.material.opacity = 0.55 * fl * dim * (far ? 1 : (1 - lid * 0.85) * (1 - smooth(0.05, 0.35, open))); glow.visible = glow.material.opacity > 0.02;
    c.light(s, dt); U.uTime.value = UD.uTime.value = clock; const E = c.materials.length ? 0.10 : 0; dm.emissiveIntensity = E * clamp((s.lit ?? 1) + 0.25, 0, 1);
  };
  if (variant) c.body.scale.setScalar(0.98);
  c.rig = rig; c.poser = P; return c;
}
