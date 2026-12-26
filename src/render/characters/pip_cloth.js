// PIP, FROM HER PICTURES. A carved and painted head, glass eyes with lashes, long hair that drifts as if she stood in slow water, a nightgown washed thin.
// tools/paint/pip.py cuts the two sheets from her pictures; her head here has the outline of the one it was painted on. Same bones and the same moves as before (puppet.js), plus two joints for the hair.
// No pictures (old phone, no network): wardrobe.js draws her in code instead.
import * as THREE from 'three';
import { clamp, lerp, smooth, seeded, surface, loft, blob, tube, torus, hookMaterial, Builder } from './core.js';
import { HC, hand, joint, torsoSkin, armX, wrinkle } from './carve.js';
import { image } from './kids/real.js';
import { cutter } from './nettle_cloth.js';
import BOX from './pip_sheet.json';

const PI = Math.PI, TAU = PI * 2, PIC = {}; let all = null;
/** all three pictures, or none at all: decided once, before anybody has met her */
export const loadPip = ({ small = false, none = false, wait = 25000 } = {}) => (all ||= none ? Promise.resolve(false) : Promise.race([Promise.all([image('pip-sheet.webp', 1, small ? 512 : 1024), image('pip-folds.webp', 0, small ? 256 : 512), image('pip-hair.webp', 1, small ? 512 : 1024)]), new Promise((_, no) => setTimeout(() => no(new Error('too slow')), wait))])
  .then(([map, nor, hair]) => { hair.wrapS = THREE.RepeatWrapping; hair.needsUpdate = true; Object.assign(PIC, { map, nor, hair }); return true; }, e => { console.warn('pip: drawn in code tonight,', e?.message); return false; }));
export const pipPics = () => (PIC.map && !globalThis.OLDPIP ? PIC : null); // OLDPIP: the viewers' side by side

// ------------------------------------------------------------ her head: half as wide as [1] at height [0] above the middle, read off the picture, the cheeks a little rounder: she is eight
const HALF = [[0.2125, 0.002], [0.207, 0.043], [0.194, 0.076], [0.174, 0.103], [0.154, 0.1205], [0.134, 0.132], [0.114, 0.139], [0.095, 0.143], [0.075, 0.1455], [0.055, 0.1466], [0.035, 0.1466], [-0.005, 0.1466], [-0.045, 0.1445], [-0.064, 0.139], [-0.084, 0.1315], [-0.104, 0.1205], [-0.124, 0.1055], [-0.144, 0.0855], [-0.164, 0.059], [-0.180, 0.026], [-0.1853, 0.002]];
const TOP = HALF[0][0], LOW = HALF[HALF.length - 1][0], MID = (TOP + LOW) / 2, TALL = (TOP - LOW) / 2, EXP = 2.25;
const wide = y => { for (let i = 1; i < HALF.length; i++) if (y >= HALF[i][0]) { const [a, p] = HALF[i - 1], [b, q] = HALF[i]; return lerp(q, p, clamp((y - b) / (a - b), 0, 1)); } return 0.002; };
const deep = y => 0.168 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y - MID) / TALL, 2.7)), 1 / 2.3), g2 = (x, y, a, b, s, t) => Math.exp(-(((x - a) / s) ** 2) - ((y - b) / t) ** 2);
export const EYE = [0.0745, 0.012], ER = 0.042;
const knife = (x, y) => { const a = Math.abs(x); return 0.008 * g2(a, y, 0.06, 0.066, 0.06, 0.02) - 0.021 * g2(a, y, EYE[0], EYE[1], 0.046, 0.036) + 0.012 * g2(a, y, 0.092, -0.052, 0.042, 0.036) + 0.008 * g2(a, y, 0, -0.105, 0.05, 0.03) + 0.012 * g2(a, y, 0, -0.158, 0.034, 0.022) - 0.005 * g2(a, y, 0, -0.134, 0.04, 0.01); };
const front = (x, y) => { const w = wide(y), k = 1 - Math.pow(Math.min(1, Math.abs(x) / w), EXP), z = deep(y) * Math.pow(Math.max(0.0004, k), 1 / EXP); return -z - knife(x, y) * smooth(0, 0.09, z); };
const pw = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / EXP);
const EZ = front(...EYE) + ER * 0.62;
/** what puppet.js needs to know that is different from the Pip who is drawn in code */
export const PIP = { front, eyeAt: [...EYE, EZ], lid: 0.27, lids: { smile: 0.1, sad: 0.16, scared: -0.24, brave: -0.12 }, seams: 1, big: 1.36, draw: features, res: 2, bones: [['hairA', 'head', 0, HC - 0.03, 0.03], ['hairB', 'hairA', 0, HC - 0.27, 0.05]], glow: [0xffb867, 2.0, 0.26] };

// ------------------------------------------------------------ painted on afterwards: brows, mouth, the seams of a head in two halves
const FW = 0.27, Y0 = -0.185, Y1 = 0.115;
function features(g, { expr, open }) {
  if (expr === 'scare') expr = 'scared'; const X = x => 128 - x / FW * 256, Y = y => (Y1 - y) / (Y1 - Y0) * 256, sc = expr === 'scared', my = -0.104;
  const line = (p, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); if (p.length > 4) g.quadraticCurveTo(X(p[2]), Y(p[3]), X(p[4]), Y(p[5])); else g.lineTo(X(p[2]), Y(p[3])); g.stroke(); };
  const groove = (p, w, a = 1) => { line(p.map((v, i) => (i % 2 ? v : v - 0.0009)), w * 0.9, `rgba(255,248,232,${0.4 * a})`); line(p, w, `rgba(84,56,40,${0.62 * a})`); }; // a cut, and the light on its far edge
  const jd = open * 0.01; for (const d of [-1, 1]) groove([d * 0.046, my + 0.004, d * 0.047, my - 0.03 - jd, d * 0.040, my - 0.066 - jd], 1.1, 0.8); groove([0.002, my - 0.03 - jd, 0, my - 0.05, 0.001, my - 0.08], 0.9, 0.55); groove([0.001, 0.115, 0.004, 0.1, -0.001, 0.084], 1.1, 0.8); groove([-0.001, 0.084, 0.006, 0.075, 0.003, 0.066], 0.9, 0.6);
  // brows: many short hairs of a fine brush
  const B = { neutral: [0.003, 0], smile: [0.006, 0.002], scared: [0.018, -0.002], talk: [0.005, 0.001], asleep: [-0.002, -0.004], grit: [-0.010, 0.006], sad: [0.014, -0.008], tired: [0.006, -0.007], sing: [0.012, 0], brave: [0.018, -0.003] }[expr] || [0, 0];
  for (const d of [-1, 1]) for (let i = 0; i < 60; i++) { const t = i / 59, x = lerp(0.033, 0.112, t), y = 0.068 + lerp(B[0], B[1], t) + 0.011 * Math.sin(Math.min(1, t * 1.15 + 0.1) * PI * 0.9) - 0.006 * t, th = 0.0042 * Math.sin(Math.min(1, 0.2 + t * 0.9) * PI) + 0.0012; line([d * x, y - th, d * (x + 0.007), y + th * 0.4, d * (x + 0.012), y + th * 0.9 - 0.002 * t], 1.3, `rgba(${138 + (i % 3) * 12},${102 + (i % 3) * 11},66,0.42)`); }
  // mouth
  const lip = 'rgba(196,128,112,0.62)', ink = 'rgba(112,62,50,0.88)', dip = () => { const gr = g.createRadialGradient(X(0), Y(my - 0.018), 1, X(0), Y(my - 0.018), 15); gr.addColorStop(0, 'rgba(120,80,64,0.22)'); gr.addColorStop(1, 'rgba(120,80,64,0)'); g.fillStyle = gr; g.fillRect(X(0) - 18, Y(my - 0.018) - 14, 36, 28); };
  const bow = (w, up, dy = 0) => { // closed: a worn upper lip, a fuller lower one, and the dark line between them
    g.fillStyle = lip; g.beginPath(); g.moveTo(X(w), Y(my + dy + up)); g.quadraticCurveTo(X(w * 0.45), Y(my + dy + 0.0055), X(w * 0.14), Y(my + dy + 0.005)); g.quadraticCurveTo(X(0), Y(my + dy + 0.0032), X(-w * 0.14), Y(my + dy + 0.005)); g.quadraticCurveTo(X(-w * 0.45), Y(my + dy + 0.0055), X(-w), Y(my + dy + up)); g.quadraticCurveTo(X(0), Y(my + dy - 0.0165 - up * 0.6), X(w), Y(my + dy + up)); g.fill();
    line([w * 1.06, my + dy + up, 0, my + dy - up * 1.0 - 0.0015, -w * 1.06, my + dy + up], 2.1, ink); line([w * 0.4, my + dy - 0.0062 - up * 0.45, 0, my + dy - 0.0092 - up * 0.5, -w * 0.1, my + dy - 0.0078 - up * 0.45], 1.4, 'rgba(255,214,200,0.45)'); };
  const hole = (w, h, teeth, dy = 0) => { const rx = w / FW * 256, ry = h / (Y1 - Y0) * 256, cy = Y(my + dy); g.fillStyle = lip; g.beginPath(); g.ellipse(128, cy, rx + 3.2, ry + 3.4, 0, 0, TAU); g.fill(); g.fillStyle = '#2a0e10'; g.beginPath(); g.ellipse(128, cy, rx, ry, 0, 0, TAU); g.fill(); g.save(); g.clip(); g.fillStyle = '#8d4846'; g.beginPath(); g.ellipse(128, cy + ry * 0.95, rx * 0.75, ry * 0.55, 0, 0, TAU); g.fill(); if (teeth) { g.fillStyle = '#efe6d4'; g.beginPath(); g.roundRect(128 - rx * 0.72, cy - ry * 1.2, rx * 1.44, ry * 0.75, 2); g.fill(); } g.restore(); };
  dip(); if (open > 0.05) hole(0.0165 + open * 0.004, 0.004 + open * 0.0165, !sc); else if (expr === 'sing') hole(0.011, 0.0145); else if (sc) hole(0.013, 0.0155, false, -0.003); else if (expr === 'asleep') hole(0.0065, 0.004);
  else if (expr === 'smile') { bow(0.031, 0.0105); for (const d of [-1, 1]) line([d * 0.0345, my + 0.0135, d * 0.0375, my + 0.0095, d * 0.0345, my + 0.0055], 1.4, 'rgba(120,74,60,0.6)'); }
  else if (expr === 'grit') { bow(0.026, -0.001); line([0.02, my + 0.001, -0.02, my + 0.001], 2.4, ink); } else if (expr === 'sad' || expr === 'tired') bow(0.0215, -0.0065, 0.001); else if (expr === 'brave') bow(0.024, -0.001); else bow(0.0225, 0.0045);
}

// ------------------------------------------------------------ the hair: rows of [height, half width, depth in front, depth behind, how far the face stays open]
const HAIR = [[0.2525, 0.004, 0.004, 0.004, 0], [0.249, 0.05, 0.045, 0.055, 0], [0.236, 0.092, 0.09, 0.105, 0], [0.21, 0.13, 0.133, 0.15, 0], [0.172, 0.158, 0.158, 0.182, 0.30], [0.125, 0.176, 0.158, 0.205, 0.62], [0.065, 0.187, 0.142, 0.221, 0.80], [0.0, 0.196, 0.128, 0.232, 0.85], [-0.075, 0.205, 0.121, 0.24, 0.87], [-0.155, 0.216, 0.119, 0.246, 0.88], [-0.235, 0.230, 0.121, 0.25, 0.90], [-0.315, 0.240, 0.124, 0.251, 0.93], [-0.395, 0.240, 0.121, 0.25, 0.97], [-0.475, 0.231, 0.114, 0.243, 1.02], [-0.555, 0.218, 0.105, 0.228, 1.08]];
const LEN = [0]; for (let i = 1; i < HAIR.length; i++) LEN.push(LEN[i - 1] + Math.hypot(HAIR[i][0] - HAIR[i - 1][0], (HAIR[i][1] - HAIR[i - 1][1] + HAIR[i][3] - HAIR[i - 1][3]) / 2)); const FULL = LEN[LEN.length - 1];
const rowAt = s => { s = clamp(s, 0, 1.12) * FULL; let i = 1; while (i < HAIR.length - 1 && LEN[i] < s) i++; const k = (s - LEN[i - 1]) / (LEN[i] - LEN[i - 1]); const A = HAIR[Math.max(0, i - 2)], B = HAIR[i - 1], C = HAIR[i], D = HAIR[Math.min(HAIR.length - 1, i + 1)]; return C.map((c, j) => (k > 1 || j === 0 || i < 2 ? lerp(B[j], c, j === 0 ? k : Math.min(k, 1.3)) : 0.5 * (2 * B[j] + (c - A[j]) * k + (2 * A[j] - 5 * B[j] + 4 * c - D[j]) * k * k + (3 * B[j] - A[j] - 3 * c + D[j]) * k * k * k))); };
/** a point on the outside of the hair: a = round her head (0 in front), s = 0 at the crown, 1 at the tips */
const tress = (a, s, out = 0) => { const [y, w, f, b] = rowAt(s), k = smooth(0.42, 0.95, s), c = Math.cos(a), r = 1 + k * (0.045 * Math.sin(a * 9 + 1.3) + 0.03 * Math.sin(a * 17 - s * 9)) + 0.02 * k * Math.sin(s * 26 + a * 5), m = lerp(-f, b, smooth(-0.35, 0.35, -c)); return [Math.sin(a) * (w * r + out), HC + y, Math.abs(c) * (m * r + Math.sign(m) * out)]; };
const hangs = (x, y) => (y > HC - 0.27 ? ['head', 'hairA', smooth(HC - 0.02, HC - 0.27, y)] : ['hairA', 'hairB', smooth(HC - 0.27, HC - 0.5, y)]);
const drift = (x, y) => smooth(HC - 0.06, HC - 0.6, y);

function wig(defs, q) {
  const b = new Builder(defs), R = seeded(11), N = (n, m = 4) => Math.max(m, Math.round(n * q)), o = { color: '#ffffff', rough: 0.62, skin: hangs, flow: drift }, V1 = 742 / 1024;
  const uv = (g, fn) => { const U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, ...fn(U.getX(i), U.getY(i))); return g; };
  const shell = (out, turns, u0, s1, dim, nu, nv, low = 1) => b.add(uv(surface(N(nu), N(nv, 6), (u, v) => { const s = Math.pow(v, 0.85) * s1, row = rowAt(s), open = row[4]; return tress(lerp(open, TAU - open, u), s, out - 0.022 * smooth(0.075, 0, Math.min(u, 1 - u)) * smooth(0.02, 0.1, row[0]) * smooth(0.24, 0.2, row[0])); }, { closed: false, flip: true }), (u, v) => [u0 + u * turns, Math.pow(v, 0.85) * s1 * V1 * low]), { ...o, paint: (x, y, z, c) => c.multiplyScalar(dim * (0.72 + 0.28 * smooth(HC + 0.245, HC + 0.19, y))) });
  shell(-0.021, 1.45, 0.4, 0.86, 0.5, 26, 9, 0.98); shell(0, 1.7, 0, 1, 1, 60, 20);
  // locks that have come away from the rest: they break the outline and move a little on their own
  for (let i = 0; i < 17; i++) {
    const a0 = 1.02 + (i + 0.5 * R()) / 17 * (TAU - 2.04), s0 = 0.30 + R() * 0.22, s1 = 0.9 + R() * 0.17, w = 0.034 + R() * 0.02, ph = R() * TAU, u0 = R(), out = 0.006 + R() * 0.012;
    b.add(uv(surface(2, N(9, 6), (u, v) => { const s = lerp(s0, s1, v), a = a0 + 0.055 * Math.sin(ph + v * 7.5) * smooth(0, 0.4, v) + (u - 0.5) * 2 * w / 0.23 * Math.sin(Math.min(1, v * 4 + 0.12) * PI / 2); return tress(a, s, out * smooth(0, 0.25, v) + 0.012 * v * Math.sin(ph + v * 9) + (u === 0.5 ? 0.007 : 0)); }, { closed: false, flip: true }), (u, v) => [u0 + u * 0.14, lerp(s0, 1, v) * V1]), { ...o, paint: (x, y, z, c) => c.multiplyScalar(1.05) });
  }
  // the fringe, combed forward from the crown
  for (const [out, u0, dim, dy] of [[0, 0.1, 1, 0], [-0.008, 0.62, 0.62, 0.008]]) b.add(uv(surface(N(30), N(9, 6), (u, v) => { const a = (u - 0.5) * 2 * 1.02, end = lerp(0.092, 0.042, Math.pow(Math.abs(u - 0.5) * 2, 1.6)) + dy, y = lerp(0.246, end, Math.pow(v, 1.25)), t = smooth(0.25, 0.1, y), r = lerp(0.03, 1, Math.pow(clamp((0.25 - y) / 0.10, 0, 1), 0.45)); return [Math.sin(a) * (0.172 + 0.006 * Math.sin(a * 13)) * r, HC + y, -Math.cos(a) * (0.186 + 0.006 * Math.sin(a * 11 + 1) + out) * r - 0.004 * t]; }, { closed: false }), (u, v) => [u0 + u * 0.62, (774 + v * 249) / 1024]), { ...o, skin: null, bone: 'head', flow: null, paint: (x, y, z, c) => c.multiplyScalar(dim * (0.78 + 0.22 * smooth(HC + 0.245, HC + 0.2, y))) });
  return b.build();
}

// ------------------------------------------------------------ everything else, from the other sheet
const { chart, stuff, lay } = cutter(BOX);
function doll(defs, q) {
  const b = new Builder(defs), N = (n, m = 3) => Math.max(m, Math.round(n * q)), say = (g, o) => b.add(g, { color: '#ffffff', rough: 0.85, ...o, paint: o.paint || (o.tint ? (x, y, z, c) => c.setRGB(...o.tint) : null) });
  // the head
  say(lay(surface(N(46), N(34), (u, v) => { const y = MID + TALL * Math.sin((0.5 - v) * PI), a = u * TAU - PI, x = wide(y) * pw(Math.sin(a)), c = Math.cos(a); return [x, HC + y, c > 0 ? front(x, y) * (c < 0.02 ? 0 : 1) : deep(y) * pw(-c)]; }, { flip: true }), 'face', (x, y) => [0.5 - x / 0.31, (0.218 - (y - HC)) / 0.41]), { bone: 'head', tile: 'skin', rough: 0.6 });
  const nz = y => front(0, y); say(lay(loft([[0.043, 0.0070, 0.006, 0.012], [0.03, 0.0080, 0.000, 0.014], [0.005, 0.0108, -0.007, 0.019], [-0.008, 0.0132, -0.012, 0.023], [-0.017, 0.0130, -0.013, 0.023], [-0.0225, 0.0092, -0.009, 0.019]].map(([y, r, z, d]) => ({ y: HC + y, rx: r, rz: d, z: nz(y) + z + 0.004, e: 2.35 })), { seg: N(14), sub: 2 }), 'nose', (x, y) => [0.5 - x / 0.031, (0.044 - (y - HC)) / 0.074]), { bone: 'head', tile: 'skin', rough: 0.55 });
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const ex = k * EYE[0], ey = HC + EYE[1], B = 'eye' + S, at = (r, el, az) => [ex + r * Math.cos(el) * Math.sin(az), ey + r * Math.sin(el), EZ - r * Math.cos(el) * Math.cos(az)];
    say(stuff(blob(ER, ER, ER, { w: 18, h: 14 }), 'white'), { bone: B, tile: 'glaze', rough: 0.12, p: [ex, ey, EZ], paint: (x, y, z, c) => c.setRGB(1, 1, 1).lerp(new THREE.Color('#d8a8a0'), smooth(ER * 0.55, ER * 0.95, Math.hypot(x - ex, y - ey)) * 0.6) });
    say(lay(surface(N(22, 14), 5, (u, v) => { const r = 0.0243 * v, a = u * TAU, d = 0.0018 * (1 - v * v); return [ex + Math.cos(a) * r, ey + Math.sin(a) * r, EZ - Math.sqrt(ER * ER - r * r) - 0.0006 - d]; }, { flip: false }), 'iris', (x, y) => [0.5 - (x - ex) / 0.0496, 0.5 - (y - ey) / 0.0496]), { bone: B, tile: 'glaze', rough: 0.08, tint: [1.12, 1.12, 1.12] });
    for (const [dx, dy, r] of [[-0.0085, 0.0095, 0.0042], [0.0075, -0.0085, 0.0018]]) say(stuff(blob(r, r * 1.15, 0.0014, { w: 8, h: 5 }), 'plain'), { bone: B, tile: 'glaze', tint: [2.4, 2.4, 2.4], p: [ex + dx, ey + dy, EZ - Math.sqrt(ER * ER - dx * dx - dy * dy) - 0.0022] });
    // lids shaped like almonds, that really close, and lashes on their edge
    const W = 0.95, edge = az => Math.cos(clamp(az / W, -1, 1) * PI / 2), up = az => 0.66 * Math.pow(edge(az), 0.8) - 0.04, dn = az => -0.44 * Math.pow(edge(az), 0.75) - 0.02;
    const lid = (n, r, f, to, o) => say(stuff(surface(N(16, 10), 7, (u, v) => { const az = (u - 0.5) * 2 * 1.32, e = lerp(f(az), to, v), l = 1 - 0.035 * Math.exp(-v * 7); return at(r * l, e - (to > 0 ? 0.05 * Math.abs(az) : 0), az); }, { closed: false, flip: to > 0 }), 'lid', 0.5, 1), { tile: 'skin', rough: 0.6, ...o });
    lid('up', ER * 1.13, up, 1.62, { bone: 'lid' + S, paint: (x, y, z, c) => c.setRGB(1, 0.985, 0.97).multiplyScalar(0.86 + 0.14 * smooth(ey + ER * 0.5, ey + ER * 0.95, y)) }); lid('dn', ER * 1.09, dn, -1.5, { bone: 'head' });
    say(lay(surface(N(16, 10), 2, (u, v) => { const az = (u - 0.5) * 2 * W * 0.98, e = up(az) + 0.01; return at(ER * (1.12 + 0.30 * v), e + (0.02 + 0.10 * v) * v - 0.10 * v * (1 - v), az * (1 + 0.16 * v)); }, { closed: false }), 'lash', (x, y, z, u, v) => [k > 0 ? u : 1 - u, v]), { bone: 'lid' + S, rough: 0.8 });
  }
  // the neck is a turned peg, and shows it
  const wood = [1.16, 1.12, 1.06]; say(stuff(loft([{ y: 1.12, rx: 0.048 }, { y: 1.16, rx: 0.037 }, { y: 1.19, rx: 0.034 }, { y: 1.255, rx: 0.038 }], { seg: N(12), capA: false, capB: false }), 'wood', 0.5, 0.6), { bone: 'neck', tint: wood }); say(stuff(torus(0.038, 0.0085, N(16), 6), 'wood', 1, 0.3), { bone: 'neck', tint: wood, p: [0, 1.212, 0], r: [PI / 2, 0, 0] });
  // the ribbon: tied by somebody who took her time
  { const az = -0.86, y = 0.186, c = [Math.sin(az) * 0.158, HC + y, -Math.cos(az) * 0.165], out = [-0.62, 0.5, -0.6], side = [-0.72, 0.1, 0.62].map((v, i) => [-0.68, 0.32, 0.66][i]), up = [0.1, 0.94, 0.05], pt = (s, t, o) => c.map((v, i) => v + side[i] * s * 1.0 + up[i] * t + out[i] * o);
    const sat = (g, ru = 1, rv = 1) => say(stuff(g, 'satin', ru, rv), { bone: 'head', rough: 0.34 });
    for (const k of [-1, 1]) {
      sat(surface(N(10, 6), 9, (u, v) => { const a = v * TAU, e = Math.sin(Math.min(1, u * 1.08) * PI * 0.56), h = lerp(0.008, 0.031, Math.pow(e, 1.3)), th = 0.013 * Math.sin(u * PI) + 0.003; return pt(k * (0.006 + u * 0.074) , 0.004 + u * 0.024 * Math.sin(u * 2.2) + Math.sin(a) * h, 0.018 + 0.008 * Math.sin(u * PI) + Math.cos(a) * th); }), 0.5, 1);
      sat(surface(3, N(8, 5), (u, v) => { const w = lerp(0.006, 0.0165, smooth(0, 0.45, v)), notch = v > 0.99 ? 0.012 * (1 - Math.abs(u - 0.5) * 2) : 0; return pt(k * (0.004 + 0.044 * Math.pow(v, 0.9)) + (u - 0.5) * 2 * w, -0.004 - (k > 0 ? 0.112 : 0.092) * v + notch, 0.018 + 0.016 * Math.sin(v * 5 + k) - 0.006 * v + 0.004 * Math.cos(u * PI)); }, { closed: false }), 0.5, 1); }
    sat(blob(0.0115, 0.0135, 0.011, { w: 9, h: 7 }), 0.5, 0.5).translate(...pt(0, 0, 0.022)); }
  // the nightgown: a yoke with four buttons, sleeves gathered at shoulder and wrist, a skirt that has been let down twice
  const yoke = [[0.9, 0.101, 0.088], [0.94, 0.103, 0.09], [1.0, 0.109, 0.092], [1.06, 0.113, 0.089], [1.105, 0.107, 0.082], [1.14, 0.085, 0.069], [1.172, 0.05, 0.05]], ry = y => { let i = 1; while (i < yoke.length - 1 && y > yoke[i][0]) i++; const k = (y - yoke[i - 1][0]) / (yoke[i][0] - yoke[i - 1][0]); return [lerp(yoke[i - 1][1], yoke[i][1], k), lerp(yoke[i - 1][2], yoke[i][2], k)]; };
  const half = (s) => surface(N(14), N(9), (u, v) => { const y = lerp(1.172, 0.895, v), [rx, rz] = ry(y), a = (u - 0.5) * PI * 1.0; return [Math.sin(a) * rx, y, -s * Math.cos(a) * rz]; }, { closed: false, flip: s > 0 });
  say(lay(half(1), 'front', (x, y) => [0.5 - x / 0.236, (1.172 - y) / 0.28]), { skin: torsoSkin }); say(lay(half(-1), 'sleeve', (x, y) => [0.5 + x / 0.25, (1.172 - y) / 0.3]), { skin: torsoSkin });
  say(chart(surface(N(54), N(15), (u, v) => { const a = u * TAU, y = lerp(0.945, 0.205, v), g = smooth(0, 0.12, v), r = lerp(0.104, 0.214, Math.pow(v, 0.78)) + 0.006 * Math.sin(v * PI), f = 1 + (0.055 * Math.sin(a * 9) + 0.03 * Math.sin(a * 14 + 2)) * (0.25 * (1 - g) + g * (0.45 + 0.75 * v)) + 0.022 * Math.sin(a * 27) * smooth(0.0, 0.03, v) * smooth(0.3, 0.05, v); return [Math.sin(a) * r * f, y + 0.012 * v * Math.sin(a * 3 + 1), -Math.cos(a) * r * 0.86 * f]; }, { flip: true }), 'skirt'), { skin: (x, y) => ['hips', 'coat', smooth(0.92, 0.74, y)], paint: (x, y, z, c) => c.multiplyScalar(0.97 + 0.09 * Math.sin(Math.atan2(x, -z) * 9) * smooth(0.95, 0.6, y)) });
  say(lay(surface(N(24), 2, (u, v) => { const a = u * TAU, r = lerp(0.049, 0.060, v) + 0.0016 * Math.sin(a * 14); return [Math.sin(a) * r, 1.163 + 0.036 * v, -Math.cos(a) * r]; }), 'lace', (x, y, z, u, v) => [u, v]), { bone: 'chest' });
  for (const k of [-1, 1]) {
    const S = k < 0 ? 'L' : 'R', rings = [[1.168, 0.026], [1.15, 0.05], [1.11, 0.0645], [1.05, 0.062], [0.98, 0.052], [0.9, 0.045], [0.82, 0.047], [0.75, 0.056], [0.70, 0.061], [0.678, 0.055], [0.664, 0.036]];
    say(stuff(loft(rings.map(([y, r]) => ({ y, x: armX(y, k) - k * Math.max(0, y - 1.075) * 0.62, rx: r * 0.94, rz: r })), { seg: N(16), sub: 2, fold: (a, y) => 1 + 0.05 * Math.sin(a * 8) * (smooth(1.09, 1.15, y) + smooth(0.74, 0.67, y)) + 0.05 * Math.sin(y * 105 + a * 1.4) * wrinkle(y, 0.87, 0.06) + 0.03 * Math.sin(y * 60 + a * 2) }), 'sleeve', 1, 1), { skin: joint('sh' + S, 'el' + S, 0.87, 0.05), paint: (x, y, z, c) => c.multiplyScalar(0.94 + 0.08 * Math.sin(y * 105) * wrinkle(y, 0.87, 0.07)) });
    say(lay(surface(N(18), 2, (u, v) => { const a = u * TAU, r = lerp(0.036, 0.047, v) + 0.0016 * Math.sin(a * 6); return [armX(0.66, k) + Math.sin(a) * r, 0.671 - 0.036 * v, -Math.cos(a) * r]; }, { flip: true }), 'lace', (x, y, z, u, v) => [u * 0.4286, v]), { bone: 'el' + S });
    hand({ add: (g, o) => { say(stuff(g, 'wood', 0.5, 0.7), { bone: o.bone, p: o.p, s: o.s, rough: 0.6, tint: wood }); return g.translate(-k * 0.214, -0.622, 0).scale(0.8, 0.8, 0.8).translate(k * 0.214, 0.628, 0); } }, k, { skin: '#ffffff' }, q);
    const x = y => k * lerp(0.074, 0.09, clamp((0.72 - y) / 0.62, 0, 1)), peg = (rs, bone, sub = 1) => say(stuff(loft(rs.map(([y, r]) => ({ y, x: x(y), rx: r })), { seg: N(11), sub }), 'wood', 0.5, 1), { bone, tint: wood, rough: 0.6 });
    peg([[0.62, 0.035], [0.5, 0.032], [0.44, 0.028]], 'th' + S); peg([[0.375, 0.027], [0.3, 0.033], [0.22, 0.028], [0.16, 0.022], [0.128, 0.0215]], 'kn' + S, 2);
    for (const [y, r, n] of [[0.405, 0.031, 'kn'], [0.102, 0.024, 'ft']]) say(stuff(blob(r, r, r, { w: 11, h: 8 }), 'wood', 0.5, 0.5), { bone: n + S, tint: wood.map(v => v * 0.82), p: [x(y), y, 0] });
    const foot = { bone: 'ft' + S, tint: wood, rough: 0.6 }; say(stuff(blob(0.036, 0.031, 0.078, { w: 14, h: 9, e2: 2.3, deform: ([a, y, z]) => { const f = smooth(0.02, -0.075, z); return [a * (0.86 + f * 0.42) + k * 0.006 * f, y < 0 ? y * 0.9 : y * (1.15 - f * 0.62), z]; } }), 'wood', 0.5, 0.6), { ...foot, p: [x(0.1), 0.0385, -0.042] });
    for (let i = 0; i < 5; i++) { const t = i / 4, r = [0.0135, 0.0105, 0.0098, 0.009, 0.0082][i]; say(stuff(blob(r, r * 0.92, r * 1.75, { w: 8, h: 6 }), 'wood', 0.4, 0.4), { ...foot, p: [x(0.1) + k * lerp(-0.027, 0.036, t), 0.0165, -0.119 + 0.026 * t * t] }); }
  }
  say(stuff(tube([[0.212, 0.58, -0.045], [0.206, 0.47, -0.055]], 0.0125, { seg: 2, sides: 8 }), 'plain', 0.5, 0.5), { bone: 'haR', tint: [1.35, 1.32, 1.22] }); // chalk
  return b.build();
}
export const pipGeo = (defs, q) => [doll(defs, q), wig(defs, q)];
/** [skin, wood and cloth; hair]. A night light burns inside her: both glow a little by themselves */
export const pipMaterials = h => [
  hookMaterial(new THREE.MeshStandardMaterial({ map: PIC.map, normalMap: PIC.nor, normalScale: new THREE.Vector2(0.7, 0.7), emissiveMap: PIC.map, emissive: 0xffe2b8, emissiveIntensity: 0.15, vertexColors: true, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide }), { real: 1, softSkin: 1, rim: h.rim, rimAmt: h.rimAmt }),
  hookMaterial(new THREE.MeshStandardMaterial({ map: PIC.hair, emissiveMap: PIC.hair, emissive: 0xffd8a0, emissiveIntensity: 0.16, vertexColors: true, metalness: 0, alphaTest: 0.4, side: THREE.DoubleSide }), { real: 1, hair: 1, flow: 1, wave: 0.022, rim: h.rim, rimAmt: h.rimAmt })];
