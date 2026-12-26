// NANNY NETTLE. A jointed china nursemaid who closed her eyes for one minute, at 3:06, and has pinned them open ever since.
// Her skirt is a hand bell, her cap a paper bird in starched linen, and somebody else's key turns in her back. The buttons down her front are glass
// eyes out of the nursery jar. Her face was broken once and glued badly; behind it there is no head, only the dark and more eyes.
// She moves on every frame. When she is watched nothing moves at all, not the key, not an eye.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, surface, loft, blob, tube, Rig, Builder, Poser, skinned, skinnedShare, cached,
  bodyMaterial, hookMaterial, makeCanvas, kept } from './core.js';
import { Character, ease, wob, twitch } from './base.js';
import { attachHats } from './hats.js';
import { nettlePics, nettleMaterial, chart, stuff } from './nettle_cloth.js';

const PI = Math.PI, TAU = PI * 2;
const col = (h) => new THREE.Color(h);
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j), h = smooth(0, 1, z - k);
  const n = (a, b, c) => hash(i + a, j + b, k + c);
  return lerp(lerp(lerp(n(0, 0, 0), n(1, 0, 0), f), lerp(n(0, 1, 0), n(1, 1, 0), f), g), lerp(lerp(n(0, 0, 1), n(1, 0, 1), f), lerp(n(0, 1, 1), n(1, 1, 1), f), g), h);
}
const gs = (x, w) => Math.exp(-(x / w) * (x / w));

// ------------------------------------------------------------ rig. She faces -Z; R (+X) is her right hand
const HC = 1.825, HZ = -0.005;                                     // centre of the head in the rest pose
const SH = [0.158, 1.395], EL = [0.2, 0.955], WR = [0.215, 0.535], L1 = Math.hypot(EL[0] - SH[0], EL[1] - SH[1]), L2 = Math.hypot(WR[0] - EL[0], WR[1] - EL[1]);
const HX = 0.215, KN = WR[1] - 0.088, FM = WR[1] - 0.172, FE = WR[1] - 0.272; // hand x, knuckle, middle joint, fingertip
const HP = [0.07, 0.98], KE = [0.075, 0.545], AN = [0.078, 0.105], G1 = HP[1] - KE[1], G2 = KE[1] - AN[1]; // hip, knee, ankle
const EY = [0.0625, 0.014, -0.104], ER = 0.0455;                  // her own eyes
const HINGE = 0.146;                                              // the two halves of the face open like cupboard doors
const BTN = [[1.345, 'chest', 0.027, 1], [1.235, 'chest', 0.03, 3], [1.125, 'spine', 0.026, 2], [0.955, 'sk', 0.034, 0], [0.80, 'sk', 0.037, 2], [0.635, 'sk', 0.034, 4], [0.465, 'sk', 0.039, 1]]; // height, bone, radius, which eye
const ROWS = [[0.115, 3], [0.068, 4], [0.02, 5], [-0.03, 4], [-0.078, 3], [-0.122, 2]]; // what is behind the face
const CORE = [0.128, 0.172, 0.1, 0.034];
const coreZ = (x, y) => CORE[3] - CORE[2] * Math.sqrt(Math.max(0.02, 1 - (x / CORE[0]) ** 2 - (y / CORE[1]) ** 2)) + HZ;
// the bell: height, radius
const BELL = [[1.10, 0.098], [1.065, 0.142], [1.02, 0.196], [0.95, 0.240], [0.84, 0.270], [0.66, 0.294], [0.47, 0.322], [0.31, 0.366], [0.21, 0.422], [0.15, 0.474], [0.125, 0.484]];
const bellR = (y) => { let i = 0; while (i < BELL.length - 2 && y < BELL[i + 1][0]) i++; const a = BELL[i], b = BELL[i + 1]; return lerp(a[1], b[1], clamp((a[0] - y) / (a[0] - b[0]), 0, 1)); };
const onBell = (a, y, out = 0) => { const r = bellR(y) + out; return [Math.sin(a) * r, y, -Math.cos(a) * r * 0.94]; };
// at the very end the bell gives way and lies round her on the floor, a little higher where her legs are under it
const REST = { sq: 0.157, y: 0.25 };
const poolY = (r, a) => lerp(0.215, 0.022, smooth(0.08, 0.5, r)) + smooth(0.16, 0.42, r) * (0.032 * gs(Math.sin(a * 2.5 + 0.7), 0.5) * smooth(0.5, 1.1, Math.abs(a)) + 0.092 * gs(a, 0.55));
const pool = (up) => (x, y, z) => { const a = Math.atan2(x, -z), r = Math.hypot(x, z / 0.94), k = smooth(0.2, 0.48, r) * (0.10 * Math.sin(a * 5 + 1.2) + 0.05 * Math.sin(a * 8 + 0.4) + 0.05 * Math.sin(a * 2 + 2)); return [x * k, (poolY(r, a) + up - REST.y) / REST.sq + 1.08 - y, z * k]; };
function nettleRig() {
  const d = [['root', null, 0, 0, 0], ['hips', 'root', 0, 1.02, 0, 'YXZ'], ['spine', 'hips', 0, 1.12, 0, 'YXZ'], ['chest', 'spine', 0, 1.26, 0, 'YXZ'], ['neck', 'chest', 0, 1.47, 0.01, 'YXZ'], ['nk2', 'neck', 0, 1.56, 0.01, 'YXZ'],
    ['head', 'nk2', 0, 1.65, 0.012, 'YXZ'], ['cap', 'head', 0, HC + 0.16, 0], ['wgL', 'cap', -0.075, HC + 0.19, 0, 'ZYX'], ['wgR', 'cap', 0.075, HC + 0.19, 0, 'ZYX'], ['inC', 'head', 0.012, HC - 0.168, -0.1],
    ['key', 'chest', 0, 1.27, 0.12], ['wt', 'chest', -0.092, 1.36, -0.11], ['sk', 'hips', 0, 1.08, 0, 'YXZ']];
  ROWS.forEach(([y], i) => d.push(['in' + i, 'head', 0, HC + y, 0]));
  BTN.forEach(([y, p], i) => d.push(['b' + i, p, 0, y, btnZ(i), 'YXZ']));
  for (const [S, k] of [['L', -1], ['R', 1]]) d.push(['hd' + S, 'head', k * HINGE, HC, 0.01, 'YXZ'], ['ey' + S, 'hd' + S, k * EY[0], HC + EY[1], EY[2] + HZ, 'YXZ'], ['ld' + S, 'hd' + S, k * EY[0], HC + EY[1], EY[2] + HZ], ['pn' + S, 'hd' + S, k * EY[0], HC + EY[1], EY[2] + HZ],
    ['sh' + S, 'chest', k * SH[0], SH[1], 0], ['el' + S, 'sh' + S, k * EL[0], EL[1], 0], ['ha' + S, 'el' + S, k * WR[0], WR[1], 0], ['fi' + S, 'ha' + S, k * HX, KN, 0.01], ['fm' + S, 'fi' + S, k * HX, FM, 0.01], ['ix' + S, 'ha' + S, k * HX, KN, -0.026], ['im' + S, 'ix' + S, k * HX, FM, -0.026], ['th' + S, 'ha' + S, k * HX, WR[1] - 0.03, -0.025],
    ['tg' + S, 'hips', k * HP[0], HP[1], 0], ['kn' + S, 'tg' + S, k * KE[0], KE[1], 0], ['ft' + S, 'kn' + S, k * AN[0], AN[1], 0]);
  return d;
}
const TORSO = [[1.085, 0.098, 0.088], [1.13, 0.093, 0.082], [1.21, 0.112, 0.09], [1.30, 0.136, 0.102], [1.38, 0.139, 0.094], [1.43, 0.112, 0.08], [1.465, 0.06, 0.056]];
const torso = (y) => { let i = 0; while (i < TORSO.length - 2 && y > TORSO[i + 1][0]) i++; const a = TORSO[i], b = TORSO[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
function btnZ(i) { const y = BTN[i][0]; return -(y > 1.09 ? torso(y)[1] : bellR(y) * 0.94) - 0.018; }
const NET_RIG = nettleRig();
const bodySkin = (x, y) => y > 1.19 ? ['spine', 'chest', smooth(1.19, 1.31, y)] : ['hips', 'spine', smooth(1.07, 1.17, y)];

// ------------------------------------------------------------ the face, sculpted: x, y in metres from the head centre
const RX = 0.158, RY = 0.202, RZ = 0.152;
const eyeD = (x, y) => Math.hypot((Math.abs(x) - EY[0]) / 0.051, (y - EY[1]) / 0.05);
function relief(x, y) { // how far the surface stands out from a plain egg
  const ax = Math.abs(x), e = eyeD(x, y); let d = 0;
  d -= 0.038 * (1 - smooth(0.7, 1.08, e)); d += 0.0065 * gs(e - 1.16, 0.16);
  d += 0.006 * gs(ax - 0.06, 0.05) * gs(y - 0.088, 0.018);
  d += (0.006 * smooth(0.06, 0.01, y) + 0.027 * smooth(0.02, -0.038, y)) * (1 - smooth(-0.04, -0.060, y)) * gs(x, lerp(0.009, 0.0155, smooth(0.03, -0.04, y))); // a small, sharp, disapproving nose
  d += 0.015 * gs(ax - 0.086, 0.034) * gs(y + 0.058, 0.028) - 0.010 * gs(ax - 0.075, 0.024) * gs(y + 0.118, 0.03);
  d += 0.010 * gs(x, 0.034) * gs(y + 0.106, 0.022) - 0.006 * gs(x, 0.03) * gs(y + 0.135, 0.01) + 0.019 * gs(x, 0.034) * gs(y + 0.172, 0.022);
  d += 0.012 * smooth(0.0, 0.012, y - hairline(x)); // moulded hair, a little proud of the forehead
  return d;
}
const hairline = (x) => 0.128 - 5.2 * x * x + 0.006 * gs(x, 0.012);
const taperX = (y) => 1 - 0.47 * Math.pow(clamp(-(y + 0.015) / 0.185, 0, 1), 1.7);
const girth = (y) => { const yn = clamp(y / RY, -0.999, 0.999); return Math.pow(1 - yn * yn, 0.47); };
function headPoint(a, y, cut = 1) {
  const c = girth(y), t = clamp(-(y + 0.01) / 0.2, 0, 1), x = RX * c * Math.sin(a) * taperX(y), z = -RZ * c * Math.cos(a) * (1 - 0.06 * t * t);
  return [x, y, z - (cut ? relief(x, y) * smooth(-0.1, 0.5, Math.cos(a)) * smooth(0, 0.25, c) : 0)];
}
const faceZ = (x, y) => headPoint(Math.asin(clamp(x / (RX * girth(y) * taperX(y)), -0.98, 0.98)), y)[2] + HZ; // front surface over (x, y)
// the break: down the forehead, past the nose, through the corner of the mouth
const zig = (y) => 0.007 + 0.085 * y + 0.0125 * (Math.abs((((y * 32.5) % 2) + 2) % 2 - 1) - 0.5) * 2 + 0.0035 * Math.sin(y * 155);
const chinChip = (y) => (0.030 + 0.006 * Math.sin(y * 300)) * smooth(-0.146, -0.160, y); // and the piece of the chin that was never found
const edgeX = (y, k) => zig(y) + (k > 0 ? chinChip(y) : -0.2 * chinChip(y));
const edgeA = (y, k) => Math.asin(clamp(edgeX(y, k) / (RX * girth(y) * taperX(y)), -0.95, 0.95));
const cdf = (n, lo, hi, f) => { const M = 400, s = [0]; for (let i = 1; i <= M; i++) s.push(s[i - 1] + f(lerp(lo, hi, (i - 0.5) / M))); return Array.from({ length: n + 1 }, (_, j) => { const w = j / n * s[M]; let i = 1; while (i < M && s[i] < w) i++; return lerp(lo, hi, (i - 1 + (w - s[i - 1]) / (s[i] - s[i - 1])) / M); }); };

// ------------------------------------------------------------ one painted sheet: the face, glass eyes, lids, the little eyes, a watch
const TW = 896, TH = 704, SPR = { eye: [604, 92, 88], e0: [742, 48, 44], e1: [842, 48, 44], e2: [742, 146, 44], e3: [842, 146, 44], e4: [742, 244, 44], back: [842, 244, 44], dial: [604, 276, 84], lid: [566, 440, 50], in0: [742, 350, 44], in1: [842, 350, 44], in2: [742, 446, 44], in3: [842, 446, 44] };
const CLOTH = [514, 504, 380, 198], cloth = (u, v) => [(CLOTH[0] + clamp(u, 0.004, 0.996) * CLOTH[2]) / TW, 1 - (CLOTH[1] + (1 - clamp(v, 0.008, 0.992)) * CLOTH[3]) / TH]; // u root to tip, v hem to back edge
const sprUV = (n, u, v) => [(SPR[n][0] + u * SPR[n][2]) / TW, 1 - (SPR[n][1] - v * SPR[n][2]) / TH]; // u, v from -1 to 1
const sheets = {};
function faceMap(q = 1) { // q: how much finer than usual, for the close-up
  if (sheets[q]) return sheets[q];
  const W = 512, H = 704, c = makeCanvas(TW * q, TH * q), g = c.getContext('2d'), R = seeded(306), S = W / 0.36, sy = H / 0.5;
  const X = x => (x / 0.36 + 0.5) * W, Y = y => (0.5 - y / 0.5) * H; g.lineCap = 'round'; g.lineJoin = 'round';
  g.scale(q, q); g.fillStyle = '#0b0b14'; g.fillRect(0, 0, TW, TH); g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  g.fillStyle = '#dcd6ca'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 300; i++) { const x = (R() - 0.5) * 0.36, y = (R() - 0.5) * 0.5, v = R(); g.strokeStyle = v < 0.5 ? `rgba(240,236,226,${0.04 + R() * 0.12})` : `rgba(176,160,150,${0.03 + R() * 0.06})`; g.lineWidth = 6 + R() * 18; g.beginPath(); g.moveTo(X(x), Y(y)); g.quadraticCurveTo(X(x * 1.15), Y(y - 0.02), X(x), Y(y - 0.03 - R() * 0.05)); g.stroke(); }
  const wash = (x, y, rx, ry, rgb, a, hard = 0) => { g.save(); g.translate(X(x), Y(y)); g.scale(rx * S, ry * sy); const q = g.createRadialGradient(0, 0, hard, 0, 0, 1); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  const line = (pts, w, style) => { g.strokeStyle = style; if (pts[0][2] === undefined) { g.lineWidth = w; g.beginPath(); for (const p of pts) g.lineTo(X(p[0]), Y(p[1])); g.stroke(); return; } for (let i = 1; i < pts.length; i++) { g.lineWidth = w * (pts[i][2] ?? 1); g.beginPath(); g.moveTo(X(pts[i - 1][0]), Y(pts[i - 1][1])); g.lineTo(X(pts[i][0]), Y(pts[i][1])); g.stroke(); } };
  for (const d of [-1, 1]) {
    wash(d * 0.092, -0.062, 0.042, 0.034, '150,48,52', 0.6); wash(d * 0.092, -0.062, 0.03, 0.024, '150,48,52', 0.35); wash(d * 0.15, 0.0, 0.05, 0.24, '96,84,92', 0.4);
    // a hundred years without sleep
    wash(d * EY[0], EY[1] - 0.004, 0.078, 0.076, '92,62,86', 0.72, 0.3); wash(d * EY[0], EY[1], 0.062, 0.06, '30,18,34', 0.95, 0.62);
    for (let i = 0; i < 3; i++) line(Array.from({ length: 12 }, (_, j) => { const a = lerp(3.55, 5.85, j / 11); return [d * EY[0] + Math.cos(a) * (0.060 + i * 0.008), EY[1] + Math.sin(a) * (0.059 + i * 0.009), Math.sin(j / 11 * PI)]; }), 2.4 - i * 0.5, 'rgba(70,40,62,0.55)');
    for (let i = 0; i < 5; i++) { const a = PI * (1.22 + i * 0.14); line([[d * EY[0] + Math.cos(a) * 0.053, EY[1] + Math.sin(a) * 0.052, 1], [d * EY[0] + Math.cos(a) * 0.060, EY[1] + Math.sin(a) * 0.060, 0.8], [d * EY[0] + Math.cos(a) * 0.066, EY[1] + Math.sin(a) * 0.068, 0.35]], 3.4, 'rgba(24,18,34,0.9)'); } // painted lashes
    line(Array.from({ length: 20 }, (_, i) => { const t = i / 19; return [d * (0.026 + t * 0.082), 0.083 + 0.030 * Math.sin(PI * Math.pow(t, 0.8)) - 0.012 * t, 0.25 + Math.sin(PI * Math.pow(t, 0.7))]; }), 4.4, 'rgba(30,24,40,0.9)');
    wash(d * 0.0085, -0.056, 0.006, 0.004, '60,40,50', 0.7, 0.2);
  }
  // hair painted straight on to the glaze, parted with a ruler
  g.fillStyle = '#15182b'; g.beginPath(); g.moveTo(X(-0.18), Y(0.25)); for (let i = 0; i <= 60; i++) { const x = lerp(-0.18, 0.18, i / 60); g.lineTo(X(x), Y(hairline(x))); } g.lineTo(X(0.18), Y(0.25)); g.closePath(); g.fill();
  for (let i = 0; i < 90; i++) { const d = R() < 0.5 ? -1 : 1, q = R(), x = d * (0.004 + q * 0.17); g.strokeStyle = R() < 0.6 ? `rgba(62,72,112,${0.2 + R() * 0.4})` : 'rgba(6,6,14,0.5)'; g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(X(d * 0.003), Y(0.2 - q * 0.02)); g.quadraticCurveTo(X(x * 0.7), Y(hairline(x) + 0.05), X(x), Y(hairline(x) + 0.002)); g.stroke(); }
  line([[0.001, 0.25], [0.001, 0.128]], 4, '#cfc8bc');
  // the mouth. The two halves were not lined up when the glue went on
  for (const k of [-1, 1]) {
    g.save(); g.beginPath(); for (let i = 0; i <= 60; i++) { const y = lerp(0.25, -0.25, i / 60); g.lineTo(X(zig(y)), Y(y)); } g.lineTo(X(k * 0.2), Y(-0.25)); g.lineTo(X(k * 0.2), Y(0.25)); g.closePath(); g.clip(); g.translate(0, k > 0 ? 7 : 0);
    g.fillStyle = '#7c1a24'; g.beginPath(); g.moveTo(X(-0.029), Y(-0.108)); g.quadraticCurveTo(X(-0.012), Y(-0.095), X(0), Y(-0.102)); g.quadraticCurveTo(X(0.012), Y(-0.095), X(0.029), Y(-0.108)); g.quadraticCurveTo(X(0.014), Y(-0.126), X(0), Y(-0.125)); g.quadraticCurveTo(X(-0.014), Y(-0.126), X(-0.029), Y(-0.108)); g.fill();
    g.fillStyle = 'rgba(214,120,118,0.55)'; g.beginPath(); g.ellipse(X(-0.007), Y(-0.1165), 8, 3, 0, 0, TAU); g.fill();
    line([[-0.033, -0.107, 0.5], [-0.016, -0.1095, 1], [0, -0.1085, 1], [0.016, -0.1095, 1], [0.033, -0.107, 0.5]], 3.4, '#2a0710'); g.restore();
  }
  // crazing in the glaze, then cracks: three ran free, the big one was mended
  for (let i = 0; i < 150; i++) { let x = (R() - 0.5) * 0.34, y = (R() - 0.5) * 0.42, a = R() * TAU; const p = [[x, y]]; for (let k = 0; k < 6; k++) { a += (R() - 0.5) * 1.7; x += Math.cos(a) * 0.0075; y += Math.sin(a) * 0.0075; p.push([x, y]); } line(p, 1.1, `rgba(110,92,88,${0.14 + R() * 0.16})`); }
  const crack = (x, y, a, n, w, glue = 0) => { const p = [[x, y, 1]]; for (let k = 0; k < n; k++) { a += (R() - 0.5) * 1.1; const l = 0.006 + R() * 0.009; x += Math.cos(a) * l; y += Math.sin(a) * l; p.push([x, y, 1 - k / n * 0.75]); if (w > 2 && R() < 0.34) crack(x, y, a + (R() < 0.5 ? 1 : -1), 4, w * 0.5); }
    if (glue) { line(p.map(q => [q[0], q[1], q[2] * (0.7 + R() * 0.7)]), w * 3.2, 'rgba(158,112,48,0.85)'); g.save(); g.translate(-1.5, -2); line(p, w * 0.7, 'rgba(238,206,140,0.7)'); g.restore(); } line(p, w, 'rgba(26,16,24,0.95)'); };
  crack(-0.118, 0.05, -1.9, 10, 3.2); crack(zig(0.095), 0.095, 2.7, 6, 2.8, 1); crack(zig(-0.075), -0.075, -0.4, 9, 3); crack(zig(-0.13), -0.13, 3.6, 7, 2.8, 1); crack(0.122, 0.055, 1.2, 5, 2.6); crack(0.045, -0.165, 0.9, 6, 2.6);
  // glue squeezed out along the join, wiped once with a thumb and left to dribble
  const seam = Array.from({ length: 70 }, (_, i) => { const y = 0.21 - i * 0.0057; return [zig(y) + 0.001, y, 0.45 + 0.9 * hash(i, 1, 3) * hash(i >> 2, 2, 3)]; });
  line(seam, 15, 'rgba(140,96,40,0.92)'); g.save(); g.translate(-2, -1); line(seam.map(p => [p[0], p[1], p[2] * 0.8]), 7, 'rgba(204,158,84,0.8)'); line(seam.map((p, i) => [p[0], p[1], i % 5 < 2 ? 0.6 : 0.1]), 3, 'rgba(255,240,200,0.8)'); g.restore();
  for (const [y, l] of [[0.075, 0.034], [-0.034, 0.022], [-0.088, 0.03], [-0.128, 0.018]]) { const x = zig(y); line([[x, y, 1], [x + 0.001, y - l * 0.5, 0.7], [x + 0.0005, y - l, 0.8]], 6, 'rgba(158,110,46,0.95)'); wash(x + 0.0005, y - l, 0.0042, 0.006, '178,128,58', 1, 0.6); wash(x - 0.0008, y - l + 0.001, 0.0012, 0.002, '255,240,200', 0.9, 0.3); }
  line(seam.map(p => [p[0] - 0.001, p[1], 1]), 3, 'rgba(22,12,16,0.95)');
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '60,44,48' : '250,246,236'},${0.1 + R() * 0.3})`; g.beginPath(); g.arc(R() * W, R() * H, 0.5 + R() * 1.4, 0, TAU); g.fill(); }
  g.restore();
  // glass eyes. The pupils are small: it has been a bright, long night
  const glass = (n, iris, deep, pr, ir, white = '#f1ede2', veins = 0) => { const [x, y, r] = SPR[n]; g.save(); g.translate(x, y); g.scale(r, r); g.beginPath(); g.rect(-1.05, -1.05, 2.1, 2.1); g.clip(); g.fillStyle = white; g.fillRect(-1.05, -1.05, 2.1, 2.1);
    for (let i = 0; i < veins; i++) { let a = R() * TAU, q = 1; g.strokeStyle = `rgba(150,46,52,${0.3 + R() * 0.4})`; g.lineWidth = 0.014; g.beginPath(); g.moveTo(Math.cos(a) * q, Math.sin(a) * q); for (let k = 0; k < 4; k++) { a += (R() - 0.5) * 0.24; q -= 0.05 + R() * 0.07; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); }
    let q = g.createRadialGradient(0, 0, 0.55, 0, 0, 1); q.addColorStop(0, 'rgba(90,60,80,0)'); q.addColorStop(1, 'rgba(60,36,56,0.75)'); g.fillStyle = q; g.fillRect(-1.05, -1.05, 2.1, 2.1);
    q = g.createRadialGradient(0, 0, pr, 0, 0, ir); q.addColorStop(0, iris); q.addColorStop(0.75, iris); q.addColorStop(0.86, deep); q.addColorStop(1, deep); g.fillStyle = q; g.beginPath(); g.arc(0, 0, ir, 0, TAU); g.fill();
    for (let i = 0; i < 40; i++) { const a = R() * TAU; g.strokeStyle = i % 2 ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.25)'; g.lineWidth = 0.016; g.beginPath(); g.moveTo(Math.cos(a) * pr, Math.sin(a) * pr); g.lineTo(Math.cos(a) * ir * 0.8, Math.sin(a) * ir * 0.8); g.stroke(); }
    g.fillStyle = '#05050a'; g.beginPath(); g.arc(0, 0, pr, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ir * 0.42, -ir * 0.42, ir * 0.2, ir * 0.15, 0.7, 0, TAU); g.fill(); g.restore(); };
  glass('eye', '#9dbccb', '#1c3450', 0.075, 0.275, '#f1ebdf', 34);
  glass('e0', '#a9743a', '#3a1c0c', 0.12, 0.46); glass('e1', '#6e9a72', '#1c3626', 0.12, 0.46); glass('e2', '#7ba4d0', '#1b2f58', 0.12, 0.46); glass('e3', '#5a3a28', '#1a0c08', 0.13, 0.46); glass('e4', '#c9a552', '#4a2c0c', 0.11, 0.46);
  { const [x, y, r] = SPR.back; g.fillStyle = '#d9d4c8'; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.strokeStyle = 'rgba(120,110,110,0.7)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r * 0.62, 0, TAU); g.stroke(); g.fillStyle = '#1b1f38'; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.arc(x + a * r * 0.17, y + b * r * 0.17, r * 0.085, 0, TAU); g.fill(); } } // turned round, they are only buttons
  // the small eyes in the dark: painted, wide open, some of them children's
  [['in0', '#9fc0d4', 0], ['in1', '#b98a4e', 0.2], ['in2', '#8db08c', -0.15], ['in3', '#c9c2b4', 0.05]].forEach(([n, iris, tilt]) => { const [x, y, r] = SPR[n]; g.save(); g.translate(x, y); g.scale(r, r); g.rotate(tilt * 0.4); const alm = (w, h) => { g.beginPath(); g.moveTo(-w, 0.08); g.quadraticCurveTo(-w * 0.35, -h * 1.7, w * 0.35, -h * 0.95); g.quadraticCurveTo(w * 0.8, -h * 0.6, w, 0.06); g.quadraticCurveTo(w * 0.2, h * 1.7, -w, 0.08); };
    alm(0.97, 0.66); g.fillStyle = '#4b3a48'; g.fill(); alm(0.86, 0.54); g.fillStyle = '#f4f0e4'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(40,24,44,0.55)'; g.fillRect(-1, -1, 2, 0.68); g.fillStyle = '#121020'; g.beginPath(); g.arc(0, 0, 0.42, 0, TAU); g.fill(); g.fillStyle = iris; g.beginPath(); g.arc(0, 0, 0.35, 0, TAU); g.fill(); g.fillStyle = '#040408'; g.beginPath(); g.arc(0, 0, 0.14, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0.15, -0.15, 0.085, 0, TAU); g.fill(); g.restore(); g.restore(); });
  // the inside of a lid: pale, a painted crease, a neat row of lashes at the edge (v = -1 is the edge)
  { const [x, y, r] = SPR.lid; g.fillStyle = '#cfc4bc'; g.fillRect(x - r, y - r, 2 * r, 2 * r); const q = g.createLinearGradient(0, y - r, 0, y + r); q.addColorStop(0, 'rgba(110,70,98,0.75)'); q.addColorStop(0.5, 'rgba(150,104,120,0.4)'); q.addColorStop(1, 'rgba(120,76,96,0.35)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.fillStyle = '#141020'; g.fillRect(x - r, y + r * 0.8, 2 * r, r * 0.22); }
  // the cap: one square of linen, starched until it cracks. Left to right is root to tip, bottom to top is hem, ridge, back edge. Ironed in four once, and it shows
  { const [x, y, w, h] = CLOTH, P = (u, v) => [x + u * w, y + (1 - v) * h]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#cbc5b8'; g.fillRect(x, y, w, h);
    for (let i = 0; i < 26; i++) { const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, i % 2 ? 'rgba(236,231,219,0.32)' : 'rgba(142,128,118,0.22)'); q.addColorStop(1, 'rgba(160,150,140,0)'); g.save(); g.translate(...P(R(), R())); g.scale(30 + R() * 50, 8 + R() * 16); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
    g.lineWidth = 1; for (const [st, dv] of [['rgba(120,108,100,0.12)', 0], ['rgba(246,242,232,0.15)', 1.6]]) { g.strokeStyle = st; g.beginPath(); for (let i = 3; i < w; i += 4) { g.moveTo(x + i + dv, y); g.lineTo(x + i + dv + 2, y + h); } for (let i = 3; i < h; i += 4) { g.moveTo(x, y + i + dv); g.lineTo(x + w, y + i + dv); } g.stroke(); }
    const run = (f, lw, style, dash = []) => { g.strokeStyle = style; g.lineWidth = lw; g.setLineDash(dash); g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(...P(...f(i / 24))); g.stroke(); g.setLineDash([]); };
    for (const [f, k] of [[t => [t, 0.255 + 0.012 * Math.sin(t * 9)], 1], [t => [0.5 + 0.02 * Math.sin(t * 7), t], 1], [t => [0.02 + t * 0.4, 0.46 + 0.16 * t], 0.5]]) { run(t => { const p = f(t); return [p[0] + 0.012, p[1] - 0.03]; }, 9, `rgba(92,78,84,${0.17 * k})`); run(f, 2, `rgba(66,56,64,${0.62 * k})`); run(t => { const p = f(t); return [p[0] - 0.005, p[1] + 0.012]; }, 2, `rgba(255,252,242,${0.85 * k})`); } // creases from the linen press
    for (let i = 0; i < 64; i++) { const u = 0.02 + i * 0.0147 + R() * 0.008, l = 0.03 + 0.085 * hash(i >> 2, 4, 1) * (0.6 + 0.4 * R()); if (hash(i >> 2, 7, 1) < 0.75) run(t => [u - 0.022 * t, 0.43 - 0.02 * t - t * l], 1.1, 'rgba(38,34,46,0.4)'); } // ink, under the fold
    const hem = (q, a, b, d) => run(q, a, b, d); for (const v of [0.075, 0.925]) { hem(t => [t, v + (v < 0.5 ? -0.004 : 0.004)], 5, 'rgba(110,98,96,0.3)'); hem(t => [t * 0.95, v], 2.6, '#454a68', [7, 5]); } hem(t => [0.945, lerp(0.075, 0.925, t)], 2.6, '#454a68', [7, 5]);
    g.strokeStyle = '#8c2a32'; g.lineWidth = 2.2; g.beginPath(); for (let i = 0; i < 3; i++) { const [a, b] = P(0.79 + i * 0.036, 0.15); g.moveTo(a - 4, b - 4); g.lineTo(a + 4, b + 4); g.moveTo(a + 4, b - 4); g.lineTo(a - 4, b + 4); } g.stroke(); // a laundry mark
    g.restore(); }
  // a nurse's watch hangs upside down, so that only she can read it. Six minutes past three
  { const [x, y, r] = SPR.dial; g.save(); g.translate(x, y); g.scale(r, -r); g.fillStyle = '#1a1c28'; g.fillRect(-1, -1, 2, 2); g.fillStyle = '#efe8d4'; g.beginPath(); g.arc(0, 0, 0.94, 0, TAU); g.fill(); g.strokeStyle = '#1a1420'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, l = i % 3 ? 0.76 : 0.64; g.lineWidth = i % 3 ? 0.05 : 0.1; g.beginPath(); g.moveTo(Math.sin(a) * l, -Math.cos(a) * l); g.lineTo(Math.sin(a) * 0.88, -Math.cos(a) * 0.88); g.stroke(); }
    const arm = (a, l, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(-Math.sin(a) * 0.14, Math.cos(a) * 0.14); g.lineTo(Math.sin(a) * l, -Math.cos(a) * l); g.stroke(); }; arm(TAU * 3.1 / 12, 0.46, 0.13); arm(TAU * 6 / 60, 0.76, 0.08); g.strokeStyle = '#8a2430'; arm(TAU * 0.5, 0.7, 0.03); g.fillStyle = '#1a1420'; g.beginPath(); g.arc(0, 0, 0.1, 0, TAU); g.fill(); g.restore(); }
  const t = sheets[q] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return kept(t);
}
const nape = a => lerp(-0.052, -0.128, Math.pow(Math.sin((a - 1.62) / (TAU - 3.24) * PI), 0.7)), hind = (u, y, out) => { const p = headPoint(1.62 + u * (TAU - 3.24), y, 0); return [p[0] * 0.988 * out, p[1] + HC, p[2] * lerp(1, 1.08, smooth(0, 0.18, Math.min(u, 1 - u))) * out + HZ]; }; // combed up off the neck
function faceGeo(D) { // everything that carries the painted sheet
  const b = new Builder(NET_RIG), N = (n, m = 3) => Math.max(m, Math.round(n * D)), nu = N(14), nv = N(34);
  const Yr = cdf(nv, -0.1985, 0.188, y => 1 + 1.5 * gs(y - EY[1], 0.055) + 0.7 * gs(y + 0.05, 0.02) + 0.6 * gs(y + 0.16, 0.02));
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const U0 = cdf(nu, 0, 1, u => 1 + 1.6 * gs(u - 0.18, 0.22));
    const g = surface(nu, nv, (u, v) => { const y = Yr[Math.round(v * nv)], t = U0[Math.round((k > 0 ? u : 1 - u) * nu)], p = headPoint(lerp(edgeA(y, k), k * 1.74, t), y); return [p[0], y + HC, p[2] + HZ]; }, { closed: false });
    const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) / 0.36 + 0.5) * 512 / TW, (P.getY(i) - HC) / 0.5 + 0.5); b.add(g, { bone: 'hd' + S, color: '#ffffff' });
    ball(b, 'ey' + S, k * EY[0], HC + EY[1], EY[2] + HZ, ER * (k < 0 ? 1.05 : 1), 'eye', N(16, 9), N(8, 5), 1.75);
    // upper and lower lids
    const lid = (bone, e0, e1, r, w) => { const h = surface(N(12, 8), e0 > -1 ? N(7, 5) : 3, (u, v) => { const a = lerp(-w, w, u), e = lerp(e0, e1, v); return [k * EY[0] + Math.sin(a) * Math.cos(e) * r * 1.03, HC + EY[1] + Math.sin(e) * r, EY[2] + HZ - Math.cos(a) * Math.cos(e) * r]; }, { closed: false }), q = h.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, ...sprUV('lid', (q.getX(i) - 0.5) * 1.7, e0 > -1 ? q.getY(i) * 1.8 - 0.9 : 0.4)); b.add(h, { bone, color: '#ffffff' }); };
    lid('ld' + S, -0.02, 2.4, ER * (k < 0 ? 1.15 : 1.10), 1.62); lid('hd' + S, -1.5, -0.66, ER * (k < 0 ? 1.11 : 1.06), 1.5);
  }
  BTN.forEach(([y, bone, r, e], i) => { ball(b, 'b' + i, 0, y, btnZ(i), r, 'e' + e, N(12, 8), N(5, 4), PI / 2); ball(b, 'b' + i, 0, y, btnZ(i), r, 'back', N(8, 6), 2, PI / 2, -1); });
  const small = (bone, x, y, r, n, z = coreZ(x, y)) => { const h = surface(N(5, 4), N(4, 3), (u, v) => { const X = (u - 0.5) * 2, Q = (v - 0.5) * 2; return [x + X * r, HC + y + Q * r * 0.8, z - 0.010 + 0.011 * (X * X + Q * Q)]; }, { closed: false }), q = h.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, ...sprUV(n, (q.getX(i) - 0.5) * 1.96, (q.getY(i) - 0.5) * 1.6)); b.add(h, { bone, color: '#ffffff' }); };
  ROWS.forEach(([y, n], j) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.044 + (j % 2 ? 0.004 : -0.003); small('in' + j, x, y + 0.006 * (hash(i, j, 1) - 0.5), 0.0205 + 0.0035 * hash(i, j, 2), 'in' + ((i * 2 + j * 3) % 4)); } });
  small('inC', 0.015, -0.167, 0.0175, 'in0', -0.090); // one of them has found the hole in the chin
  { const h = surface(N(14, 9), 2, (u, v) => { const a = u * TAU, r = v * 0.032; return [-0.092 + Math.cos(a) * r, 1.288 + Math.sin(a) * r, -0.128]; }, { flip: true }), q = h.attributes.uv, p = h.attributes.position; for (let i = 0; i < q.count; i++) q.setXY(i, ...sprUV('dial', (p.getX(i) + 0.092) / 0.032 * 0.98, (p.getY(i) - 1.288) / 0.032 * 0.98)); h.computeVertexNormals(); b.add(h, { bone: 'wt', color: '#ffffff' }); }
  { const h = surface(N(14), 3, (u, v) => hind(u, lerp(-0.1985, nape(1.62 + u * (TAU - 3.24)) + 0.001, v), 1), { closed: false }), P = h.attributes.position, q = h.attributes.uv; // her neck, the same china as her cheeks
    for (let i = 0; i < q.count; i++) { const y = P.getY(i) - HC; q.setXY(i, ((q.getX(i) < 0.5 ? 1 : -1) * RX * girth(y) * taperX(y) * 0.985 / 0.36 + 0.5) * 512 / TW, y / 0.5 + 0.5); } b.add(h, { bone: 'head', color: '#ffffff' }); }
  cap(b, N);
  return b.build();
}
// The cap: a paper bird in starched linen. The wings are one sheet each, bowed over the wire at the ridge and let down in front; the tips droop
const WING = [ // hem, flap, ridge, trough, back edge; each from the root to the tip
  [[-0.004, 0.166, -0.200], [0.140, 0.186, -0.266], [0.282, 0.206, -0.226], [0.414, 0.206, -0.052]],
  [[-0.006, 0.250, -0.208], [0.146, 0.286, -0.262], [0.290, 0.284, -0.214], [0.420, 0.216, -0.038]],
  [[-0.006, 0.330, -0.176], [0.146, 0.410, -0.214], [0.290, 0.368, -0.158], [0.425, 0.226, -0.012]],
  [[0.000, 0.282, 0.000], [0.150, 0.345, -0.010], [0.290, 0.324, 0.004], [0.426, 0.224, 0.016]],
  [[0.000, 0.340, 0.170], [0.138, 0.392, 0.190], [0.274, 0.350, 0.146], [0.420, 0.214, 0.040]]];
const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const along = (P, t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(clamp(t, 0, 1) * n)), f = clamp(t, 0, 1) * n - i, at = j => j < 0 ? P[0].map((q, k) => 2 * q - P[1][k]) : j > n ? P[n].map((q, k) => 2 * q - P[n - 1][k]) : P[j], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; return b.map((_, k) => cat(a[k], b[k], c[k], d[k], f)); };
const wingAt = (u, v) => along(WING.map(r => along(r, u)), v); // metres, y from the middle of the head, right-hand wing
const crownAt = (a, v) => { const y = 0.176 - 0.045 * (1 - Math.cos(a)) * 0.5, p = headPoint(a, y, 0), bk = smooth(0.4, -1, Math.cos(a)), e = Math.pow(v, 0.8), pl = 1 + 0.035 * Math.sin(a * 9) * Math.sin(v * PI), q = Math.sin(v * PI) * 0.028; // gathered into the band, pinched up into a tail behind
  return [lerp(p[0] * 1.165, Math.sin(a) * 0.012, e * e) * pl + Math.sin(a) * q, lerp(y, 0.292 + 0.03 * bk, e) , lerp(p[2] * 1.165, -Math.cos(a) * lerp(0.1, 0.2, bk), e * e) * pl - Math.cos(a) * q + HZ]; };
const bandAt = (u, v) => { const a = lerp(-2.0, 2.0, u), p = headPoint(a, lerp(0.118, 0.182, v) - 0.045 * (1 - Math.cos(a)) * 0.5, 0), s = 1.14 + 0.03 * v + 0.012 * Math.sin(v * PI); return [p[0] * s, p[1], p[2] * s + HZ - 0.004]; };
const HEM = Array.from({ length: 22 }, (_, i) => i < 9 ? [i / 9, 0] : i < 13 ? [1, (i - 9) / 4] : [1 - (i - 13) / 8, 1]); // round the edge of a wing
function cap(b, N) {
  const put = (g, bone, uv) => { const q = g.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, ...cloth(...uv(q.getX(i), q.getY(i)))); b.add(g, { bone, color: '#ffffff' }); }, up = p => [p[0], p[1] + HC, p[2]];
  const bake = globalThis.BAKE; // while the linen is laid on, only one wing stands model
  put(surface(N(22), 2, (u, v) => up(bandAt(u, v)), { closed: false }), 'cap', (u, v) => bake ? [0, 0] : [u * 0.9, v * 0.24]);
  put(surface(N(18), N(4), (u, v) => up(crownAt(u * TAU, v)), {}), 'cap', (u, v) => bake ? [0, 0] : [0.55 + 0.35 * Math.abs(u * 2 - 1), 0.55 + v * 0.3]);
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    put(surface(N(11), N(9), (u, v) => { const p = wingAt(k > 0 ? u : 1 - u, v); return up([p[0] * k, p[1], p[2]]); }, { closed: false }), 'wg' + S, (u, v) => bake && k < 0 ? [0, 0] : [k > 0 ? u : 1 - u, v]);
    put(pipe(HEM.map(([u, v]) => { const p = wingAt(u, v); return up([p[0] * k, p[1], p[2]]); }), 0.0052, { seg: N(22), sides: 3 }), 'wg' + S, (u, v) => bake ? [0, 0] : [0.1 + (v % 1) * 0.8, 0.02 + u * 0.01]);
  }
}
function ball(b, bone, x, y, z, r, spr, n, m, reach, dir = 1) { // a half sphere of glass, painted from the middle outwards
  const g = surface(n, m, (u, v) => { const a = u * TAU, t = v * reach; return [x + Math.cos(a) * Math.sin(t) * r, y + Math.sin(a) * Math.sin(t) * r, z - dir * Math.cos(t) * r * (dir > 0 ? 1 : 0.4)]; }, { flip: dir > 0 }), q = g.attributes.uv;
  for (let i = 0; i < q.count; i++) { const a = q.getX(i) * TAU, t = q.getY(i) * reach / (PI / 2) * 0.93; q.setXY(i, ...sprUV(spr, Math.cos(a) * Math.min(t, 1), Math.sin(a) * Math.min(t, 1))); } b.add(g, { bone, color: '#ffffff' });
}

// ------------------------------------------------------------ cloth, china, tin and paper
const CHINA = '#e6e0d6', BISQUE = '#b79f86', NAVY = '#26304f', LINEN = '#d9d6cc', OX = '#7a1c26', IRON = '#6f7482', DARK = '#06060c';
function sheet(b, nu, nv, fn, o, flip = true) { return b.add(surface(nu, nv, fn, { closed: false, flip, uvScale: o.uvs || [14, 8] }), { tile: 'weave', rough: 0.95, ...o }); }
function pipe(pts, radius, { ts = null, seg = 4, sides = 5, flat = 1, normal = null, loop = false } = {}) { // a tube with no hidden end caps
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), loop), rf = Array.isArray(radius) ? t => { const k = t * (radius.length - 1), i = Math.min(radius.length - 2, k | 0); return lerp(radius[i], radius[i + 1], k - i); } : () => radius;
  const T = ts || Array.from({ length: seg + 1 }, (_, i) => i / seg), F = []; let prev = null;
  for (const t of T) { const tg = curve.getTangentAt(t), n = normal ? V(...normal) : prev ? prev.clone() : Math.abs(tg.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0); n.addScaledVector(tg, -n.dot(tg)).normalize(); prev = n; F.push([curve.getPointAt(t), n, V().crossVectors(tg, n), rf(t)]); }
  const g = surface(sides, T.length - 1, (u, v) => { const [p, n, q, w] = F[Math.round(v * (T.length - 1))], c = Math.cos(u * TAU) * w * flat, d = Math.sin(u * TAU) * w; return [p.x + n.x * c + q.x * d, p.y + n.y * c + q.y * d, p.z + n.z * c + q.z * d]; }, { flip: true });
  const uv = g.attributes.uv, len = curve.getLength(); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * len * 9); return g;
}
function folded(b, quads, o) { // starched paper: every panel flat, every crease sharp
  const p = [], uv = []; for (const q of quads) for (const [i, j, k] of q.length > 3 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2]]) for (const n of [i, j, k]) { p.push(...q[n]); uv.push((q[n][0] + q[n][2]) * 7, q[n][1] * 7); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return b.add(g, { color: LINEN, tile: 'weave', rough: 0.9, ...o });
}
const ring = (y, out, r, seg) => { const p = []; for (let i = 0; i < 16; i++) p.push(onBell(i / 16 * TAU, y, out)); return pipe(p, r, { seg, sides: 4, loop: true }); };

function nettleGeo(D, pics) { // pics: her dress, her linen, her china and her hair come from the painted sheet (nettle_cloth.js), in a builder of their own
  const b = new Builder(NET_RIG), q = pics ? new Builder(NET_RIG) : null, once = k => !(globalThis.BAKE && k < 0); // while the pictures are laid on, only one arm stands model
  const say = (g, o) => q.add(g, { rough: 0.9, ...o, color: o.tint || '#ffffff', tile: 'plain', paint: o.shade || null });
  const lay = (n, nu, nv, fn, o, flip = true, mirror = false) => q ? say(chart(surface(nu, nv, fn, { closed: false, flip }), n, mirror), o) : sheet(b, nu, nv, fn, o, flip); // a sheet with a place of its own
  const wear = (n, g, o, mirror = false) => q ? say(chart(g, n, mirror), o) : b.add(g, o), cut = (n, g, o, ru = 0.5, rv = 1) => q ? say(stuff(g, n, ru, rv, hash(o.bone?.length || 1, ru, rv)), o) : b.add(g, o); // a part of its own; a part cut from a length
  const N = (n, m = 3) => Math.max(m, Math.round(n * D)), china = { color: CHINA, tile: 'glaze', rough: 0.22 };
  const worn = (k = 0.3) => (x, y, z, c) => c.multiplyScalar(1 - k + 2 * k * noise(x * 34, y * 22, z * 34) * 0.9);

  // ---- the bell
  lay('bell', N(34), N(10), (u, v) => { const a = u * TAU, i = v * (BELL.length - 1), j = Math.min(BELL.length - 2, i | 0), y = lerp(BELL[j][0], BELL[j + 1][0], i - j), r = 1 - 0.022 * Math.pow(Math.abs(Math.sin(a * 5)), 6) * smooth(1.05, 0.9, y); const p = onBell(a, y); return [p[0] * r, y, p[2] * r]; },
    { color: NAVY, bone: 'sk', uvs: [26, 12], morph: pool(0), paint: (x, y, z, c) => { c.multiplyScalar(0.72 + 0.5 * noise(x * 9, y * 5, z * 9)); } });
  sheet(b, N(22), N(4), (u, v) => { const y = lerp(0.95, 0.128, v); return onBell(u * TAU, y, -0.034); }, { color: OX, bone: 'sk', uvs: [16, 8], morph: pool(-0.16), paint: (x, y, z, c) => c.multiplyScalar(0.12 + 0.95 * smooth(0.75, 0.14, y)) }, false); // lined with the one good piece of silk she owned
  b.add(ring(0.128, -0.002, 0.0135, N(28)), { color: q ? '#767a86' : LINEN, tile: q ? 'brushed' : 'rib', bone: 'sk', morph: pool(0.004), paint: worn(0.2), ...(q ? { metal: 0.7, rough: 0.4 } : null) }); b.add(ring(0.235, 0.004, 0.006, N(20)), { color: '#8d8f9b', bone: 'sk', morph: pool(0.004) }); b.add(ring(1.022, 0.003, 0.0065, N(16)), { color: '#8d8f9b', bone: 'sk', morph: pool(0.004) });
  // the apron: two starched panels, held apart by the buttons
  for (const k of [-1, 1]) lay(k < 0 ? 'apL' : 'apR', N(9), N(10), (u, v) => { const y = lerp(1.072, 0.315, v), w = lerp(0.52, 1.12, smooth(0, 0.35, v)), q = 0.034 / bellR(y); return onBell(k * lerp(q, w, u), y + 0.07 * Math.pow(smooth(0.55, 1, u), 2) * smooth(0.8, 1, v), 0.012 + 0.006 * Math.sin(u * 9) * v); },
    { color: LINEN, bone: 'sk', uvs: [5, 8], morph: pool(0.02), paint: (x, y, z, c) => { c.multiplyScalar(0.78 + 0.32 * noise(x * 12, y * 7, k)); c.lerp(col('#6f6a70'), 0.5 * smooth(0.55, 0.3, y + 0.1 * noise(x * 20, y * 6, 3))); } }, k < 0);

  // ---- bodice, belt, apron bib, straps, and the bow behind
  wear('bodice', loft(TORSO.map(([y, rx, rz]) => ({ y, rx, rz })), { seg: N(20), sub: D > 0.8 ? 2 : 1, capA: false }), { color: NAVY, tile: 'weave', rough: 0.95, skin: bodySkin, paint: worn(0.22) });
  const onT = (a, y, out) => { const [rx, rz] = torso(y); return [Math.sin(a) * (rx + out), y, -Math.cos(a) * (rz + out)]; };
  wear('belt', loft([{ y: 1.082, rx: 0.108, rz: 0.098 }, { y: 1.13, rx: 0.1, rz: 0.09 }], { seg: N(18), capA: false, capB: false }), { color: LINEN, tile: 'rib', skin: bodySkin, paint: worn(0.18) });
  for (const k of [-1, 1]) {
    lay(k < 0 ? 'bibL' : 'bibR', 3, N(7), (u, v) => { const y = lerp(1.12, 1.385, v); return onT(k * lerp(0.32, lerp(0.75, 1.02, v), u), y, 0.008); }, { color: LINEN, skin: bodySkin, uvs: [2, 4], paint: worn(0.18) }, k > 0);
    cut('linen', pipe([onT(k * 0.95, 1.36, 0.01), onT(k * 1.15, 1.425, 0.014), [k * 0.085, 1.44, 0.05], onT(PI - k * 0.35, 1.36, 0.012), onT(PI + k * 0.2, 1.24, 0.012), onT(PI + k * 0.62, 1.12, 0.012)], 0.0075, { seg: N(10), sides: 4, flat: 1, normal: [0, 0.3, 1] }), { color: LINEN, skin: bodySkin });
    if (q) { // the bow, tied: a loop on each side with air in it, and a long tail that lies down the bell
      cut('linen', surface(N(8, 6), N(8, 6), (u, v) => { const a = v * TAU, e = Math.sin(Math.min(1, u * 1.12) * PI * 0.5), h = lerp(0.016, 0.062, e) * (1 + 0.1 * Math.sin(u * 9 + k)); return [k * (0.012 + u * 0.165) - k * 0.02 * Math.abs(Math.sin(a)) * e, 1.112 + u * 0.028 * Math.sin(u * 2.4) + Math.sin(a) * h, 0.118 + 0.030 * Math.sin(u * PI) + Math.cos(a) * lerp(0.012, 0.024, e) * (1 - 0.7 * u)]; }, {}), { bone: 'spine' }, 0.5, 0.8);
      for (const o of [0.004]) cut('linen', surface(N(3), N(10), (u, v) => { const y = lerp(1.105, 0.66 + 0.035 * u * k, v), w = lerp(0.014, 0.043, smooth(0, 0.7, v)), x = k * lerp(0.012, 0.085, Math.pow(v, 0.8)) + (u - 0.5) * 2 * w, z = lerp(0.128, bellR(y) * 0.94 + 0.018, smooth(0, 0.22, v)) - x * x * 1.2 + 0.008 * Math.sin(v * 8 + u * 2 + k); return [x, y, z + o]; }, { closed: false, flip: false }), { bone: 'sk', morph: pool(0.02) }, 0.5, 1);
    } else {
    folded(b, [[[0, 1.10, 0.10], [k * 0.10, 1.18, 0.15], [k * 0.21, 1.15, 0.135], [k * 0.17, 1.07, 0.15]], [[0, 1.10, 0.10], [k * 0.17, 1.07, 0.15], [k * 0.12, 1.03, 0.17]]], { bone: 'spine' });
    folded(b, [[[k * 0.01, 1.09, 0.115], [k * 0.07, 0.94, 0.27], [k * 0.13, 0.66, 0.315], [k * 0.05, 0.70, 0.325]], [[k * 0.01, 1.09, 0.115], [k * 0.05, 0.70, 0.325], [k * 0.02, 0.90, 0.275]]], { bone: 'sk', morph: pool(0.02) }); }
  }
  if (q) cut('linen', blob(0.02, 0.026, 0.02, { w: 7, h: 5 }), { bone: 'spine', p: [0, 1.112, 0.13] }, 0.4, 0.5);
  // every button sits in a worn buttonhole
  BTN.forEach(([y, bone, r], i) => b.add(new THREE.TorusGeometry(r * 1.03, r * 0.19, 3, N(11, 7)), { bone, color: i % 2 ? '#4d4a56' : '#7d7466', metal: 0.5, rough: 0.45, p: [0, y, btnZ(i) + 0.007], r: [y > 1.09 ? 0 : 0.1, 0, 0] }));
  // the watch: a scrap of ribbon, a tin case, stopped
  b.add(pipe([[-0.112, 1.362, -0.112], [-0.072, 1.362, -0.114]], 0.006, { seg: 1, sides: 5 }), { bone: 'chest', color: '#9aa0ae', metal: 0.8, rough: 0.3 });
  folded(b, [[[-0.104, 1.36, -0.116], [-0.08, 1.36, -0.116], [-0.084, 1.318, -0.12], [-0.1, 1.318, -0.12]]], { bone: 'wt', color: OX }); b.add(blob(0.037, 0.037, 0.009, { w: N(14, 8), h: 4 }), { bone: 'wt', color: '#9aa0ae', tile: 'brushed', metal: 0.8, rough: 0.3, p: [-0.092, 1.288, -0.118] });

  // ---- collar: a starched trap for the neck, higher behind the ears
  for (const [r0, r1, h, t] of [[0.058, 0.135, 0.15, 0], [0.056, 0.10, 0.10, 0.02]]) lay(t ? 'linen' : 'collar', N(20), 3, (u, v) => { const a = lerp(0.42 + t * 6, TAU - 0.42 - t * 6, u), up = 0.45 + 0.55 * (1 - Math.cos(a)) / 2, r = lerp(r0, r1, Math.pow(v, 1.5)) * (1 + 0.05 * Math.sin(a * 12) * v); return [Math.sin(a) * r, 1.45 + v * h * up, 0.008 - Math.cos(a) * r * 0.92]; }, { color: LINEN, bone: 'chest', uvs: [8, 1], paint: worn(0.12) });

  // ---- neck: three china beads on a cord
  for (const [y, bone, r] of [[1.495, 'neck', 0.034], [1.576, 'nk2', 0.031], [1.652, 'head', 0.034]]) wear('china', blob(r, 0.034, r, { w: N(10, 7), h: N(6, 4) }), { ...china, bone, p: [0, y, 0.01], paint: worn(0.12) });
  b.add(pipe([[0, 1.46, 0.01], [0, 1.56, 0.01]], 0.011, { seg: 1, sides: 5 }), { bone: 'neck', color: DARK }); b.add(pipe([[0, 1.56, 0.01], [0, 1.65, 0.01]], 0.011, { seg: 1, sides: 5 }), { bone: 'nk2', color: DARK });

  // ---- the back of the head, its painted hair and a tight bun; the inside of the face; and what is in there
  wear('hair', surface(N(14), N(7), (u, v) => hind(u, lerp(nape(1.62 + u * (TAU - 3.24)), 0.2, v), 1.012 + 0.02 * smooth(0, 0.12, v)), { closed: false, uvScale: [6, 5] }), { bone: 'head', color: '#1a1e36', tile: 'hair', rough: 0.35 });
  wear('bun', blob(0.062, 0.056, 0.05, { w: N(12, 7), h: N(7, 5), deform: ([x, y, z]) => { const s = 1 + 0.07 * Math.sin(Math.atan2(y, x) * 2 + Math.hypot(x, y) * 160); return [x * s, y * s, z]; } }), { bone: 'head', color: '#1a1e36', tile: 'hair', rough: 0.35, p: [0, HC - 0.06, 0.178] });
  b.add(blob(CORE[0], CORE[1], CORE[2], { w: N(12, 9), h: N(8, 6) }), { bone: 'head', color: '#040409', rough: 1, p: [0, HC, CORE[3] + HZ] });
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const n = N(22, 12), yy = v => lerp(-0.1985, 0.188, v), inn = (a, y) => { const p = headPoint(a, y, 0); return [p[0] * 0.94, y * 0.985 + HC, p[2] * 0.93 + HZ]; };
    sheet(b, 1, n, (u, v) => { const y = yy(v), a = edgeA(y, k), p = headPoint(a, y); return u < 0.5 ? [p[0], y + HC, p[2] + HZ] : inn(a + k * 0.015, y); }, { bone: 'hd' + S, color: BISQUE, tile: 'plain' }, k > 0); // the thickness of the china, unglazed
    sheet(b, N(6, 4), N(12, 7), (u, v) => { const y = yy(v); return inn(lerp(edgeA(y, k) + k * 0.015, k * 1.7, u), y); }, { bone: 'hd' + S, color: '#5a4a4c', tile: 'plain', paint: worn(0.3) }, k > 0);
    cut('roll', pipe([[k * 0.112, HC + 0.13, -0.055], [k * 0.157, HC + 0.062, -0.024], [k * 0.163, HC - 0.010, 0.008], [k * 0.148, HC - 0.068, 0.040], [k * 0.112, HC - 0.098, 0.088]], [0.012, 0.026, 0.031, 0.024, 0.005], { seg: N(9, 5), sides: N(6, 4), flat: 1.55, normal: [0.2 * k, 0, 1] }), { bone: 'hd' + S, color: '#1a1e36', tile: 'hair', rough: 0.35 }); // hair looped over the ears: she hears well enough
    // dress pins. Four above, two below, each through the edge of the lid
    const c = [k * EY[0], HC + EY[1], EY[2] + HZ], pin = (az, el, len, lift, red) => { const s = Math.sign(el), r = ER * 1.13, p = [c[0] + Math.sin(az) * Math.cos(el) * r, c[1] + Math.sin(el) * r, c[2] - Math.cos(az) * Math.cos(el) * r], q = [p[0] + Math.sin(az) * len * 0.75, p[1] + s * len, p[2] - lift];
      b.add(pipe([p, q], [0.0011, 0.0017], { seg: 1, sides: 3 }), { bone: 'pn' + S, color: '#c9ced8', metal: 0.8, rough: 0.25, emit: 0.15 }); b.add(blob(0.0056, 0.0056, 0.0056, { w: 5, h: 3 }), { bone: 'pn' + S, color: red ? '#a02a34' : '#f0ece2', rough: 0.2, emit: 0.12, p: q }); };
    [[-0.95, 0.62], [-0.32, 0.80], [0.32, 0.80], [0.95, 0.62]].forEach(([az, el], i) => pin(az, el, 0.034 + 0.006 * hash(i, k, 1), 0.020, i === (k > 0 ? 2 : 0))); pin(-0.42, -0.66, 0.022, 0.012); pin(0.42, -0.66, 0.022, 0.012);
  }

  // ---- the key: iron, much too big, made for a clock or a gate
  { const z = 0.29, o = { bone: 'key', color: q ? '#55565c' : IRON, tile: 'brushed', metal: 0.75, rough: 0.42, paint: worn(0.35) };
    b.add(loft([{ y: 0, rx: 0.046 }, { y: 0.012, rx: 0.046 }, { y: 0.02, rx: 0.03 }], { seg: N(10, 7), capA: false }), { ...o, bone: 'chest', color: '#4a4c58', r: [PI / 2, 0, 0], p: [0, 1.27, 0.088] });
    b.add(pipe([[0, 1.27, 0.09], [0, 1.27, 0.15], [0, 1.27, 0.16], [0, 1.27, 0.23], [0, 1.27, 0.25]], [0.014, 0.014, 0.022, 0.014, 0.024], { ts: [0, 0.35, 0.45, 0.55, 0.85, 1], sides: N(7, 5) }), o);
    for (const k of [-1, 1]) { const p = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = 1 + 0.18 * Math.cos(a); p.push([k * (0.118 + Math.cos(a) * 0.098), 1.27 + Math.sin(a) * 0.085 * q, z + 0.006 * Math.sin(a * 2)]); } b.add(pipe(p, 0.0175, { seg: N(16, 10), sides: N(5, 4), loop: true, flat: 1.0 }), o); }
    b.add(blob(0.034, 0.045, 0.02, { w: N(8, 6), h: N(5, 4) }), { ...o, p: [0, 1.27, z - 0.012] }); }

  // ---- arms: a gathered sleeve, a cuff, then long thin china strung on cord
  const g0 = worn(0.13);
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const ax = y => k * (y > EL[1] ? lerp(EL[0], SH[0], (y - EL[1]) / (SH[1] - EL[1])) : lerp(WR[0], EL[0], (y - WR[1]) / (EL[1] - WR[1]))), R = (l, o, seg = N(9, 6)) => (o.n && !once(k)) ? 0 : (o.n ? (g, o) => wear(o.n, g, o, k < 0) : (g, o) => b.add(g, o))(loft(l.map(([y, r, q]) => ({ y, x: ax(y), rx: r, rz: q ?? r })), { seg, capA: o.capA ?? false, capB: o.capB ?? false, fold: o.fold }), o);
    R([[1.455, 0.03], [1.448, 0.062], [1.41, 0.082], [1.36, 0.080], [1.30, 0.058], [1.265, 0.04]], { n: 'puff', bone: 'sh' + S, color: NAVY, tile: 'weave', rough: 0.95, capB: !q, paint: worn(0.25), fold: (a, y) => 1 + 0.07 * Math.sin(a * 7) }, N(18, 10));
    R([[1.272, 0.044], [1.262, 0.05], [1.222, 0.047], [1.215, 0.036]], { n: 'cuff', bone: 'sh' + S, color: LINEN, tile: 'rib', rough: 0.9, paint: worn(0.12) }, N(11, 7));
    R([[1.235, 0.026], [1.14, 0.030], [1.03, 0.0245], [1.0, 0.0265], [0.992, 0.025], [0.985, 0.012]], { ...china, n: 'upper', bone: 'sh' + S, paint: g0 });
    cut('china', blob(0.021, 0.021, 0.021, { w: N(8, 5), h: N(5, 4) }), { ...china, bone: 'el' + S, p: [k * EL[0], EL[1], 0] });
    for (const d of [-1, 1]) b.add(pipe([[k * EL[0] + d * 0.009, 0.99, 0], [k * EL[0] + d * 0.015, EL[1], 0.012], [k * EL[0] + d * 0.008, 0.92, 0]], 0.0042, { seg: N(3, 2), sides: 3 }), { bone: 'el' + S, color: OX }); // red cord, doubled
    R([[0.927, 0.012], [0.922, 0.025], [0.912, 0.0265], [0.84, 0.027], [0.70, 0.0205], [0.60, 0.0165], [0.572, 0.0175], [0.562, 0.008]], { ...china, n: 'lower', bone: 'el' + S, paint: g0 });
    cut('china', blob(0.0155, 0.0155, 0.0155, { w: N(7, 5), h: 4 }), { ...china, bone: 'ha' + S, p: [k * WR[0], WR[1], 0] });
    // hands made for buttoning other people's cuffs
    cut('hand', loft([[0.518, 0.0115, 0.014], [0.495, 0.0145, 0.026], [0.465, 0.0135, 0.036], [0.444, 0.009, 0.034]].map(([y, rx, rz]) => ({ y, x: k * HX, rx, rz })), { seg: N(9, 6) }), { ...china, bone: 'ha' + S, paint: g0 });
    const tip = (x, y, z, c) => { if (!q) g0(x, y, z, c); if (y < FE + 0.022) c.lerp(col('#9c5a58'), 0.35); }, fin = (z, sp, sh, r, a, m) => { const z1 = z + sp, z2 = z1 + sp * 0.8;
      cut('hand', pipe([[k * HX, KN + 0.004, z], [k * (HX - 0.001), lerp(KN, FM, 0.55), lerp(z, z1, 0.55)], [k * HX, FM + 0.004, z1]], [r * 0.95, r * 1.1, r * 0.86], { seg: 3, sides: D > 0.6 ? 5 : 4 }), { ...china, bone: a, paint: tip, shade: tip });
      cut('hand', pipe([[k * HX, FM + 0.003, z1], [k * (HX - 0.001), lerp(FM, FE, 0.5) + sh * 0.5, lerp(z1, z2, 0.5)], [k * (HX - 0.007), FE + sh, z2]], [r * 0.98, r * 0.9, r * 0.78, r * 0.2], { ts: [0, 0.4, 0.88, 1], sides: D > 0.6 ? 5 : 4 }), { ...china, bone: m, paint: tip, shade: tip });
      b.add(pipe([[k * HX, FM + 0.0065, z1], [k * HX, FM - 0.001, z1]], r * 1.02, { seg: 1, sides: 4 }), { bone: m, color: '#5d4a50' }); };
    fin(-0.026, -0.006, 0, 0.0092, 'ix' + S, 'im' + S); [[-0.007, 0.001, -0.012], [0.012, 0.007, 0.004], [0.030, 0.014, 0.03]].forEach(([z, sp, sh]) => fin(z, sp, sh, 0.0088, 'fi' + S, 'fm' + S));
    cut('hand', pipe([[k * HX, WR[1] - 0.03, -0.018], [k * (HX - 0.008), WR[1] - 0.07, -0.048], [k * (HX - 0.013), WR[1] - 0.115, -0.060], [k * (HX - 0.015), WR[1] - 0.148, -0.062]], [0.0095, 0.0105, 0.0085, 0.001], { seg: 4, sides: D > 0.6 ? 5 : 4 }), { ...china, bone: 'th' + S, paint: tip, shade: tip });
    // ---- legs, and small black boots: the clapper of the bell
    const lx = y => k * lerp(AN[0], HP[0], (y - AN[1]) / (HP[1] - AN[1])), Lg = (l, o) => (o.color === CHINA ? (g, o) => cut('upper', g, o, 1, 1) : (g, o) => b.add(g, o))(loft(l.map(([y, r]) => ({ y, x: lx(y), rx: r })), { seg: N(8, 5), capA: false, capB: false }), o);
    Lg([[0.98, 0.04], [0.8, 0.042], [0.62, 0.029], [0.585, 0.034], [0.572, 0.012]], { ...china, bone: 'tg' + S, paint: g0 }); cut('china', blob(0.022, 0.022, 0.022, { w: 6, h: 4 }), { ...china, bone: 'kn' + S, p: [k * KE[0], KE[1], 0] });
    Lg([[0.52, 0.012], [0.508, 0.032], [0.42, 0.034], [0.24, 0.02], [0.18, 0.02]], { ...china, bone: 'kn' + S, paint: g0 }); Lg([[0.235, 0.028], [0.225, 0.031], [0.12, 0.028]], { bone: 'kn' + S, color: '#14141f', tile: 'leather', rough: 0.35 });
    b.add(blob(0.036, 0.032, 0.088, { w: N(10, 7), h: N(6, 4), deform: ([x, y, z]) => [x * (1 - 0.3 * smooth(0, -0.088, z)), y * (z < -0.02 ? 0.8 : 1.1), z] }), { bone: 'ft' + S, color: '#14141f', tile: 'leather', rough: 0.35, p: [k * AN[0], 0.045, -0.035] }); b.add(pipe([[k * AN[0], 0.05, 0.026], [k * AN[0], 0.0, 0.024]], [0.02, 0.014], { seg: 1, sides: 5 }), { bone: 'ft' + S, color: '#14141f' });
  }
  return [b.build(), q && q.build()];
}

// ------------------------------------------------------------ scratch space: nothing is allocated while she moves
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
const _a = V(), _b = V(), _c = V(), _d = V(), _u = V(), _f = V(), _n = V();
const basis = (m, f, n) => { _n.copy(n).addScaledVector(f, -n.dot(f)); if (_n.lengthSq() < 1e-6) _n.set(f.z, 0, -f.x); _n.normalize(); _c.crossVectors(f, _n); return m.makeBasis(f, _n, _c); };

const MODES = ['idle', 'watched', 'frozen', 'inspect', 'lean', 'scuttle', 'curtsy', 'rest', 'lunge', 'grab'];
const LAID = [0.185, 0.27, 0.355, 0.44].map(r => [r, (poolY(r / 0.94, 0) + 0.010 - REST.y) / REST.sq]); // where the skirt buttons lie when it does
const POSE = 1 / 8;

export const HEAD = { HC, RX, RY, HZ, EY, ER, HINGE, ROWS, CORE, TW, coreZ, headPoint, faceZ, zig, edgeA, cdf, girth, taperX, nape, hind, hash, noise, sprUV, cloth, faceMap, pipe, wingAt, crownAt, bandAt, HEM }; // for the close-up in scares/
export function createNettle({ quality = 2 } = {}) {
  const c = new Character(2.12), D = [0.5, 0.78, 1][clamp(quality | 0, 0, 2)]; c.kind = 'nettle';
  const rig = new Rig(NET_RIG), B = rig.by, bones = rig.bones, ix = rig.index, P = new Poser(rig, 14);
  const mat = c.use(bodyMaterial({ side: THREE.DoubleSide, suck: true, rim: 0x9fb4e6, rimAmt: 0.24 }));
  const pics = nettlePics(), [plain, dress] = cached((pics ? 'nettlepic:' : 'nettle:') + D, () => nettleGeo(D, pics)), mesh = skinned(plain, rig, mat); c.body.add(mesh);
  const cm = pics && c.use(nettleMaterial({ rim: 0x9fb4e6, rimAmt: 0.2 })); if (pics) { const m = skinnedShare(dress, mesh, cm); m.castShadow = true; c.body.add(m); }
  const skin = pics?.face || faceMap(), fm = c.use(hookMaterial(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, vertexColors: !!pics, map: skin, emissive: 0xfff4e6, emissiveMap: skin, emissiveIntensity: 0.17, roughness: 0.5, metalness: 0 }), { softSkin: 0.7, softAll: 1, rim: 0x9fb4e6, rimAmt: 0.03, ...(pics ? { real: 1 } : null) }));
  const face = skinnedShare(cached('nettleface:' + D, () => faceGeo(D)), mesh, fm); face.castShadow = true; c.body.add(face);
  const hb = B.head, dy = HC - rig.rest.head.y, dz = HZ - rig.rest.head.z;
  c.anchor('head', hb, 0, dy, dz); c.anchor('face', hb, 0, dy, dz - 0.21); c.anchor('eyes', hb, 0, dy + EY[1], dz - 0.15); c.anchor('handL', B.haL, 0, -0.1, 0); c.anchor('handR', B.haR, 0, -0.1, 0); c.anchor('chest', B.chest, 0, 0.1, -0.1); c.anchor('key', B.key, 0, 0, 0.17); c.anchor('watch', B.wt, 0, -0.07, -0.02);
  attachHats(c, hb, dy + 0.02, 0.66);

  // ---------------------------------------------------------- bookkeeping
  const M = bones.map(() => new THREE.Matrix4()), par = NET_RIG.map(d => d[1] === null ? -1 : ix[d[1]]);
  const fk = (i) => { bones[i].updateMatrix(); return par[i] < 0 ? M[i].copy(bones[i].matrix) : M[i].multiplyMatrices(M[par[i]], bones[i].matrix); };
  const SPINE = ['root', 'hips', 'spine', 'chest', 'neck', 'nk2'].map(n => ix[n]);
  const rest = (x, y, n) => new THREE.Matrix4().copy(basis(_m, V(x, y, 0).normalize(), n)).transpose();
  const limb = (n, k, p, q, w, l1, l2, n3) => ({ k, l1, l2, a: ix[n[0]], b: ix[n[1]], c: ix[n[2]], pos: V(), f: V(0, -1, 0), n: V(-k, 0, 0), pole: V(k, -1, 0.4), tp: V(), tf: V(), tn: V(), tq: V(),
    r1: rest(k * (q[0] - p[0]), q[1] - p[1], V(1, 0, 0)), r2: rest(k * (w[0] - q[0]), w[1] - q[1], V(1, 0, 0)), r3: rest(0, -1, n3) });
  const AR = limb(['shR', 'elR', 'haR'], 1, SH, EL, WR, L1, L2, V(-1, 0, 0)), AL = limb(['shL', 'elL', 'haL'], -1, SH, EL, WR, L1, L2, V(1, 0, 0));
  const GR = limb(['tgR', 'knR', 'ftR'], 1, HP, KE, AN, G1, G2, V(0, 0, -1)), GL = limb(['tgL', 'knL', 'ftL'], -1, HP, KE, AN, G1, G2, V(0, 0, -1)), LIMBS = [AR, AL, GR, GL];
  // where a hand or a foot should go: end joint, finger direction, palm (or toe) direction, elbow direction. fr: 0 model, 1 chest, 2 head. Written for the right side, mirrored for the left
  function reach(A, fr, x, y, z, fx, fy, fz, nx, ny, nz, qx, qy, qz) {
    const k = A.k; A.tp.set(x * k, y, z); A.tf.set(fx * k, fy, fz).normalize(); A.tn.set(nx * k, ny, nz).normalize(); A.tq.set(qx * k, qy, qz).normalize(); if (!fr) return;
    const m = M[fr === 1 ? ix.chest : ix.head]; if (fr === 2) { A.tp.y += dy; A.tp.z += dz; } A.tp.applyMatrix4(m); A.tf.transformDirection(m); A.tn.transformDirection(m);
  }
  const foot = (A, x, y, z, toe = -1, up = 0) => reach(A, 0, x, y, z, 0, -1, up, 0.08, up * -toe, toe, 0.15, 0.1, -1); // toes along -z
  const kneel = (A, x, z) => reach(A, 0, x, 0.07, z, 0, -0.1, 1, 0, -1, -0.2, 0.1, -1, -0.12); // under the bell, on her knees
  function solve(A, k) { // two bones to a point, elbow (or knee) toward the pole
    A.pos.lerp(A.tp, k); A.f.lerp(A.tf, k).normalize(); A.n.lerp(A.tn, k).normalize(); A.pole.lerp(A.tq, k).normalize();
    const sh = bones[A.a], el = bones[A.b], ha = bones[A.c], pm = M[par[A.a]], l1 = A.l1, l2 = A.l2;
    _a.copy(sh.position).applyMatrix4(pm); _d.copy(A.pos).sub(_a); const d = clamp(_d.length(), 0.08, (l1 + l2) * 0.9985); _d.normalize();
    const c1 = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), s1 = Math.sqrt(1 - c1 * c1);
    _u.copy(A.pole).addScaledVector(_d, -A.pole.dot(_d)); if (_u.lengthSq() < 1e-5) _u.set(0, 0, 1); _u.normalize();
    _f.copy(_d).multiplyScalar(c1).addScaledVector(_u, s1).normalize(); _b.copy(_a).addScaledVector(_f, l1); _d.multiplyScalar(d).add(_a).sub(_b).normalize();
    const nx = _u.y * _d.z - _u.z * _d.y, ny = _u.z * _d.x - _u.x * _d.z, nz = _u.x * _d.y - _u.y * _d.x; _u.set(nx, ny, nz).normalize(); // hinge
    _q.setFromRotationMatrix(_m.multiplyMatrices(basis(_m, _f, _u), A.r1)); _q2.setFromRotationMatrix(pm).invert(); sh.quaternion.copy(_q2).multiply(_q); fk(A.a);
    _q3.setFromRotationMatrix(_m.multiplyMatrices(basis(_m, _d, _u), A.r2)); el.quaternion.copy(_q).invert().multiply(_q3); fk(A.b);
    _q.setFromRotationMatrix(_m.multiplyMatrices(basis(_m, A.f, A.n), A.r3)); ha.quaternion.copy(_q3).invert().multiply(_q); fk(A.c);
  }
  const FN = { L: ['fiL', 'fmL', 'ixL', 'imL', 'thL'], R: ['fiR', 'fmR', 'ixR', 'imR', 'thR'] };
  function grip(S, a, m, i0, i1, th = 0.15, open = 0) { const k = S === 'L' ? 1 : -1, n = FN[S]; P.rot(n[0], open * -0.2, 0, k * a); P.rot(n[1], 0, 0, k * m); P.rot(n[2], open * 0.28, 0, k * i0); P.rot(n[3], 0, 0, k * i1); P.rot(n[4], open * 0.45, 0, k * th); }
  const both = (f) => { f('L', AL, GL, -1); f('R', AR, GR, 1); };
  // ---------------------------------------------------------- acting
  let first = true, lastMode = '', force = false, poseN = 0, frozen = '', px = 0, pz = 0, crk = 0, openK = 0, lid = 1, keyA = 0.4, ph = 0;
  let hY = 0, hP = 0, hR = 0, swx = 0, swz = 0, svx = 0, svz = 0, squash = 1, tipX = 0, tipZ = 0, ex = 0, ep = 0, rows = 0, turned = 0;
  const h0 = { y: 0, p: 0, r: 0 }, head = (p, y, r) => { h0.p = p; h0.y = y; h0.r = r; };
  const roam = (list, u) => { const i = Math.floor(u); return lerp(list[i % list.length], list[(i + 1) % list.length], smooth(0.55, 1, u - i)); }; // holds one, then slides to the next
  const wings = (up, back = 0, twist = 0) => { P.rot('wgL', twist, -back, -up); P.rot('wgR', twist, back, up); };
  const spine = (h, s, ch, n1 = 0, n2 = 0, y = 0, z = 0) => { P.rot('hips', h, y * 0.3, z * 0.3); P.rot('spine', s, y * 0.35, z * 0.35); P.rot('chest', ch, y * 0.35, z * 0.35); P.rot('neck', n1); P.rot('nk2', n2); };
  // caught in the act, seven ways
  const POSES = [
    () => { spine(-0.02, -0.12, -0.1, -0.15, -0.1, -0.15); head(-0.05, 0.05, 1.12); reach(AR, 0, 0.06, 1.40, -0.80, -0.05, -0.12, -1, -0.15, -1, 0, 1, -0.6, 0.2); grip('R', 0.15, 0.35, -0.12, 0.2, -0.2, 0.9); reach(AL, 0, 0.45, 0.78, 0.14, 0.45, -0.85, 0.2, -0.2, -0.2, -1, 0.9, 0, 0.8); grip('L', 0.1, 0.3, 0, 0.15, -0.2, 0.7); tipX = 0.07; wings(0.1, 0, 0); foot(GR, 0.085, 0.115, -0.14); }, // very nearly had you
    () => { P.mov('hips', 0, -0.16, 0.06); spine(-0.25, -0.42, -0.25, 0.1, 0.2, 0.2, -0.2); head(0.06, -0.15, -0.55); reach(AR, 0, 0.42, 1.30, -0.70, -0.25, 0.35, -0.9, -0.6, -0.5, -0.4, 1, 0.5, 0.2); reach(AL, 0, 0.52, 0.62, -0.58, -0.05, -0.35, -0.95, -0.7, -0.6, 0, 1, 0.5, 0.4); grip('R', 0.2, 0.7, 0, 0.6, -0.3, 1.3); grip('L', 0.2, 0.7, 0, 0.6, -0.3, 1.3); tipX = 0.16; tipZ = -0.05; wings(0.3, -0.25, 0.1); }, // stooping in, both arms round
    () => { spine(0.05, 0.22, 0.2, 0.1, 0.1, 0.1, 0.28); head(-0.12, 0.2, -0.95); reach(AR, 0, 0.50, 2.02, 0.02, -0.35, -0.75, -0.45, -0.5, -0.6, 0.4, 1, 0.3, 0.6); grip('R', 0.5, 0.5, 0.2, 0.4, 0, 0.6); reach(AL, 0, 0.62, 0.95, 0.20, 0.6, -0.35, 0.3, 0.2, -1, 0, 0.7, -0.4, 1); grip('L', -0.1, 0.25, -0.2, 0.1, -0.3, 1); tipZ = 0.12; tipX = -0.06; wings(-0.15, 0.2, 0); foot(GR, 0.24, 0.13, -0.22); }, // hung up by one wrist
    () => { spine(0, -0.05, 0, 0, 0, 2.1); P.rot('neck', 0, 0.3, 0); head(-0.08, 0, 0.42); reach(AR, 1, 0.1, -0.02, -0.33, -0.7, 0.6, -0.2, -0.4, 0, 1, 1, -0.6, 0.1); reach(AL, 1, 0.08, -0.05, -0.36, -0.7, 0.6, -0.2, -0.4, 0, 1, 1, -0.6, 0.1); grip('R', 0.6, 0.8, 0.5, 0.7); grip('L', 0.6, 0.8, 0.5, 0.7); tipX = 0.04; wings(0.05, 0.1, 0); }, // walking away, and her face is not
    () => { P.mov('hips', 0, -0.44, 0.16); spine(-0.55, -0.4, -0.2, 0.3, 0.3, 0, 0.1); head(0.05, 0, 0.3); reach(AR, 0, 0.50, 0.13, -0.56, 0.2, -0.45, -0.9, -0.2, -0.9, 0.35, 0.7, 1, 0.1); reach(AL, 0, 0.58, 0.13, -0.22, 0.6, -0.45, -0.6, -0.2, -0.9, 0.3, 0.7, 1, 0.2); grip('R', -0.25, 0.75, -0.3, 0.7, -0.3, 1.1); grip('L', -0.25, 0.75, -0.3, 0.7, -0.3, 1.1); tipX = 0.05; tipZ = 0.05; wings(0.35, -0.3, 0.1); kneel(GR, 0.1, 0.55); kneel(GL, 0.1, 0.5); }, // on her knuckles
    () => { spine(0, -0.06, -0.06, -0.1, -0.05); head(-0.12, 0, -0.16); reach(AR, 2, 0.055, -0.165, -0.245, 0.02, 1, 0.06, -0.12, 0, 1, 1, -0.75, 0); reach(AL, 2, 0.055, -0.165, -0.245, 0.02, 1, 0.06, -0.12, 0, 1, 1, -0.75, 0); grip('R', 0.02, 0.12, -0.02, 0.1, 0.2, 1.05); grip('L', 0.02, 0.12, -0.02, 0.1, 0.2, 1.05); wings(-0.25, 0.1, 0); }, // counting. The buttons are not hiding anything
    () => { P.mov('hips', 0.06, 0, 0); spine(0, 0, 0.04, 0, 0, -0.35, 0.42); head(-0.05, 0.1, -0.5); reach(AR, 0, 0.12, 2.12, -0.12, -0.9, 0.2, -0.2, -0.1, -1, 0, 1, 0.4, 0.2); grip('R', 0.2, 0.4, -0.1, 0.25, -0.2, 0.6); reach(AL, 0, 0.50, 0.92, -0.12, 0.8, -0.35, -0.2, 0, -1, 0.2, 0.8, 0.2, 0.7); grip('L', 0.3, 0.5, -0.2, 0.2, -0.1, 0.8); tipZ = -0.26; wings(0.25, 0, 0); foot(GL, 0.34, 0.2, -0.16, -1, 0); }, // caught mid-dance
  ];
  const plan = (s) => (s.pose ?? poseN) % POSES.length;

  function act(mode, t, at, s, h) {
    const scare = mode === 'lunge' || mode === 'grab', still = mode === 'watched' || mode === 'frozen', snap = first || still, rnd = wob(t * 5, 3, 1);
    let turn = 5, wind = 0.55, k = 0.88, kSq = 0.75, look = 0, w = 0, shut = 0; tipX = tipZ = 0;
    P.begin(); head(0, 0, 0); foot(GR, 0.078, 0.105, 0); foot(GL, 0.078, 0.105, 0);
    switch (mode) {
      case 'watched': case 'frozen': wind = 0; look = 0.35; POSES[plan(s)](); break;
      case 'scuttle': { // the bell comes across the floor on its own arms
        ph += h * (9 + 3.5 * clamp(c.speed / 3, 0, 1)); const q = Math.sin(ph), l = (d) => Math.max(0, Math.cos(ph) * d), r3 = roam([-1, 0, 1], t * 3.3); wind = -7; turn = 14; k = 0.95; look = 0.8;
        P.mov('hips', q * 0.04, -0.55 + Math.abs(q) * 0.03, 0.20); spine(-0.72, -0.50, -0.26, 0.55, 0.55, q * 0.26, q * 0.16); head(0.04, 0, r3 * 0.78); tipX = -0.12 + 0.14 * Math.abs(q); tipZ = q * 0.13; wings(-0.12 + 0.2 * Math.abs(q), 0.5, 0);
        both((S, A, G, d) => { const f = q * d, u = l(d); reach(A, 0, 0.47 + u * 0.12, 0.115 + u * 0.26, -0.72 - f * 0.25, 0.1, -0.5 + u * 0.4, -0.9, -0.2, -0.9, 0.3, 0.55, 1, 0.1); grip(S, -0.25 + u * 0.3, 0.8, -0.3 + u * 0.3, 0.75, -0.3, 1.2); kneel(G, 0.12, 0.62 + f * 0.12); }); break; }
      case 'inspect': { // down the line of beds: hands behind her, tiny steps, only the head goes from child to child
        ph += h * (3 + c.speed * 6); const q = Math.sin(ph), l = t * 0.8; w = roam([-0.95, -0.35, -1.15, -0.6], l); turn = 30; P.mov('hips', q * 0.01, Math.abs(q) * 0.014, 0); spine(-0.02, -0.08, -0.05, -0.1, -0.08); head(-0.26, w, roam([0.12, 0.34, -0.2, 0.46], l)); grip('R', 0.4, 0.5, 0.3, 0.4); grip('L', 0.4, 0.5, 0.3, 0.4); tipZ = q * 0.035; wings(0.04 * q, 0, 0); both((S, A, G, d) => foot(G, 0.078, 0.105 + Math.max(0, Math.cos(ph) * d) * 0.03, q * d * 0.1)); break; }
      case 'lean': { // folds in half until her face is level with yours, slowly, then tilts
        const e = smooth(0, 1.1, at); w = at < 1.3 ? 0 : at < 1.5 ? 0.45 : 1; turn = 30; wind = 0.3; P.mov('hips', 0, -0.05 * e, 0.22 * e); spine(-0.30 * e, -0.52 * e, -0.30 * e, 0.22 * e, 0.25 * e); head(-0.03 - 0.02 * e, 0, 0.92 * w); grip('R', 0.4, 0.5, 0.3, 0.4); grip('L', 0.4, 0.5, 0.3, 0.4); tipX = 0.10 * e; wings(0.12 * e, -0.2 * e, 0); break; }
      case 'curtsy': { const e = smooth(0, 0.6, at) * smooth(2.4, 1.7, at); wind = 0.4; P.mov('hips', 0, -0.30 * e, 0.02); spine(-0.05 * e, -0.16 * e, -0.1 * e, -0.15 * e, -0.15 * e); head(-0.42 * e, 0, 0.2 * e); both((S, A) => { reach(A, 0, lerp(0.36, 0.44, e), lerp(0.72, 0.60, e), -0.10, 0.2, -0.95, -0.1, -0.9, 0, -0.4, 1, 0.1, 0.7); grip(S, 0.7, 0.8, 0.45, 0.7, 0.5); }); wings(-0.55 * e, 0.1 * e, 0); foot(GR, 0.11, 0.115, 0.30 * e); foot(GL, 0.05, 0.105, 0.14 * e); if (e > 0.5) { kneel(GR, 0.12, 0.46); kneel(GL, 0.06, 0.40); } break; }
      case 'rest': { // sitting in the ruins of her own skirt with nothing left to hold
        const br = Math.sin(t * 0.9); shut = 1; wind = 0.9 * smooth(3, 0, at); kSq = 0.5; k = 0.6; turn = 2.2; P.mov('hips', 0, -0.83, 0.10); spine(0.04, -0.10 + br * 0.025, -0.14 + br * 0.035, -0.12, -0.12, 0, 0.06 + 0.025 * Math.sin(t * 0.5)); head(-0.24 + br * 0.03, 0.1 + 0.05 * Math.sin(t * 0.37), 0.40); both((S, A, G) => { reach(A, 0, 0.075, 0.315, -0.30, -0.85, -0.05, -0.5, 0.1, 1, 0, 1, -0.2, 0.7); grip(S, 0.3, 0.4, 0.2, 0.3, 0.1); reach(G, 0, 0.13, 0.055, -0.80, 0.1, 0.05, -1, 0.35, 1, 0.1, 0.1, 1, 0); }); wings(-0.42, 0.25, 0); break; }
      case 'lunge': { const e = at < 0.02 ? 0.65 : 1, j = (rnd - 0.5) * 0.12; wind = -10; turn = 40; k = 0.97; P.mov('hips', 0, -0.16 * e, -0.22 * e); spine(-0.24 * e, -0.36 * e, -0.2 * e, 0.12, 0.2, 0, j); head(0.06, j * 0.6, 0.18 + j * 2); both((S, A, G, d) => { reach(A, 0, 0.52 + j * 0.3 * d, 1.62 + j * 0.3, -0.72, -0.1, 0.5, -0.85, -0.4, -0.5, -0.75, 1, 0.35, 0.3); grip(S, 0.0, 0.65, -0.1, 0.55, -0.5, 1.5); }); tipX = 0.26 * e; wings(0.30, -0.2, -0.35); foot(GR, 0.1, 0.12, -0.3); foot(GL, 0.1, 0.15, 0.25); break; }
      case 'grab': { const e = at < 0.02 ? 0.85 : 1, j = (rnd - 0.5) * 0.06; w = smooth(0.12, 0.42, at); wind = -10; turn = 40; k = 0.97; P.mov('hips', 0, -0.24 * e, 0.06 * e); spine(-0.22 * e, -0.3 * e, -0.2 * e, 0.05, 0.15, 0, j); head(0.04, 0, 0.12 + j * 2 - 0.3 * smooth(0.6, 0.6 + 0.15, at) * smooth(0.42, 0.6, wob(t * 3, 1, 1))); both((S, A) => { reach(A, 0, 0.42 - 0.1 * w, 1.22, -0.74, -0.3 - 0.3 * w, 0.35, -0.85, -0.95, 0, -0.2, 1, 0.1, 0.4); grip(S, 0.05 + w * 0.4, 0.5 + w * 0.4, w * 0.3, 0.45 + w * 0.3, -0.2, 1.2); }); tipX = 0.18; wings(0.32, -0.2, -0.35); break; }
      default: { const l = Math.floor(t * 0.45), q = hash(l, 4, 2), br = Math.sin(t * 1.1), sw = Math.sin(t * 0.6); look = 0.85; P.mov('hips', 0.012 * sw, 0, 0); spine(0, -0.02 + 0.012 * br, -0.03 + 0.02 * br, -0.06, -0.04, 0.03 * sw, 0.015 * sw); head(-0.06, (q - 0.5) * 0.5, 0.17 + (hash(Math.floor(t * 1.3), 9, 2) > 0.8 ? 0.13 : 0)); grip('R', 0.25, 0.3, 0.15, 0.25); grip('L', 0.25, 0.3, 0.15, 0.25); wings(0.02 * Math.sin(t * 1.2), 0, 0); }
    }
    // her eyes. She is always looking at someone
    const fc = c.forcedFace, la = c.lookAngles(s, 1.75); if (fc === 'asleep' || fc === 'calm') shut = 1; let ty = 0, tp = 0;
    if (la && !shut) { ty = clamp(la[0], -1.3, 1.3); tp = clamp(la[1], -0.6, 0.5); if (still) h0.y += clamp(ty, -0.7, 0.7) * look; else if (look) { h0.y = h0.y * 0.2 + ty * look; h0.p += tp * 0.6 * look; } }
    const kk = snap ? 1 : 1 - Math.exp(-h * turn); hY += (h0.y - hY) * kk; hP += (h0.p - hP) * (snap ? 1 : Math.max(kk, 0.6)); hR += (h0.r - hR) * (snap ? 1 : 0.85);
    P.rot('neck', 0, hY * 0.2, -hR * 0.08); P.rot('nk2', 0, hY * 0.2, 0);
    // the face: k is how far the two halves stand apart
    crk = s.crack !== undefined ? clamp(s.crack, 0, 1) : crk; const o = shut ? 0 : scare || fc === 'scare' ? Math.max(0.9, crk) : crk; openK = first || still ? o : lerp(openK, o, ease(scare ? 0.8 : 0.6, h)); if (openK < 0.004) openK = 0; fm.emissiveIntensity = 0.3 + 0.5 * openK; // white china in a dark nursery: the wider it stands open, the more of it you see
    const j = scare ? (rnd - 0.5) * 0.08 : 0, od = 1.08 * Math.pow(openK, 1.15); P.rot('hdL', 0.03 * openK, od + j, -0.10 * openK); P.rot('hdR', -0.02 * openK, -od * 0.86 + j, 0.05 * openK); P.mov('hdL', -0.012 * openK, 0, 0); P.mov('hdR', 0.010 * openK, -0.006 * openK, 0);
    ex = clamp(ty - hY, -0.42, 0.42); ep = clamp(tp - hP * 0.5, -0.3, 0.3); if (shut) ex = ep = 0; P.rot('eyL', ep, ex - od * 0.8, 0); P.rot('eyR', ep, ex + od * 0.7, 0);
    lid = snap ? (shut ? 0 : 1) : lerp(lid, shut ? 0 : 1, ease(shut ? 0.22 : 0.9, h)); P.rot('ldL', lerp(-0.74, 0.78, lid), 0, 0); P.rot('ldR', lerp(-0.74, 0.74, lid), 0, 0); const pins = shut ? 0.001 : 1; P.scale('pnL', pins); P.scale('pnR', pins);
    turned += ((shut ? 1 : 0) - turned) * (snap ? 1 : ease(0.18, h)); // in the end they are only buttons
    for (let i = 0; i < BTN.length; i++) P.rot('b' + i, i > 2 ? tp * 0.4 - 0.12 : tp * 0.5, clamp(ty * 0.8, -0.55, 0.55) + turned * PI + (shut ? 0 : 0.10 * (hash(i, 1, 5) - 0.5)), 0);
    P.scale('cap', c.hat ? 0.001 : 1); if (!still) keyA += wind * h; P.rot('key', 0, 0, keyA);
    P.apply(h, still ? 'w' + plan(s) : mode, snap || scare && at < 0.02);
    rows = scare ? smooth(0, 0.5, at) * ROWS.length + 2 : 99; for (let i = 0; i < ROWS.length; i++) B['in' + i].scale.set(1, openK < 0.01 ? 0.02 : i < rows ? 1 : 0.12, 1); // in the dark, row after row, they open
    B.inC.scale.setScalar(openK > 0.35 || shut ? 0.001 : 1);
    for (const i of SPINE) fk(i); for (let i = 0; i < 3; i++) B['b' + i].rotation.x += clamp(Math.asin(clamp(M[ix.chest].elements[9], -1, 1)), -0.3, 0.85) * (1 - turned); // however far she bends, they look up at you
    _q.setFromRotationMatrix(M[ix.nk2]).invert(); hb.quaternion.copy(_q).multiply(_q2.setFromEuler(_e.set(hP, hY, hR, 'YXZ'))); fk(ix.head);
    // arms that belong to the head or the chest are only aimed now
    if (mode === 'idle') claspedAim(); else if (mode === 'inspect' || mode === 'lean') behindAim(); else if (still && plan(s) === 5) hideAim(); else if (still && plan(s) === 3) wringAim();
    for (const A of LIMBS) solve(A, snap ? 1 : ease(k, h)); const drop = rig.rest.hips.y - B.hips.position.y, f = clamp(1 - drop / 0.985, 0.11, 1.05); squash = snap ? f : lerp(squash, f, ease(kSq, h)); if (snap) { swx = tipX; swz = tipZ; } skirt();
  }
  const claspedAim = () => { reach(AR, 1, 0.045, -0.2, -0.205, -0.85, -0.45, 0.0, 0.1, -0.3, 1, 1, -0.6, 0.25); reach(AL, 1, 0.03, -0.215, -0.24, -0.85, -0.45, 0.0, 0.1, -0.3, 1, 1, -0.6, 0.25); };
  const behindAim = () => { reach(AR, 1, 0.05, -0.16, 0.2, -0.8, -0.55, 0.05, 0, 0.1, -1, 1, -0.4, 0.8); reach(AL, 1, 0.04, -0.18, 0.225, -0.8, -0.55, 0.05, 0, 0.1, -1, 1, -0.4, 0.8); };
  const hideAim = () => both((S, A) => reach(A, 2, 0.055, -0.165, -0.245, 0.02, 1, 0.06, -0.12, 0, 1, 1, -0.75, 0));
  const wringAim = () => both((S, A) => reach(A, 1, 0.1, -0.02, -0.33, -0.7, 0.6, -0.2, -0.4, 0, 1, 1, -0.6, 0.1));
  // the bell hangs from her waist and rings; when she sinks it folds up like a lantern
  function skirt() {
    _q.setFromRotationMatrix(M[ix.hips]).invert(); const yaw = _e.setFromRotationMatrix(M[ix.hips], 'YXZ').y, w = 1 + (1 - squash) * 0.36;
    B.sk.scale.set(w, squash, w); B.sk.quaternion.copy(_q).multiply(_q2.setFromEuler(_e.set(swx, yaw, swz, 'YXZ'))); const flat = smooth(0.4, REST.sq + 0.01, squash);
    mat.userData.u.uSuck.value = smooth(0.4, REST.sq + 0.01, squash); if (cm) cm.userData.u.uSuck.value = mat.userData.u.uSuck.value; for (let i = 3; i < BTN.length; i++) { const o = B['b' + i], q = i - 3; o.scale.set(1 / w, lerp(1 / squash, 1 / w, flat), lerp(1 / w, 1 / squash, flat)); o.position.set(0, lerp(BTN[i][0] - 1.08, LAID[q][1], flat), lerp(btnZ(i), -LAID[q][0], flat)); o.rotation.x = lerp(o.rotation.x, PI / 2 * Math.cos(turned * PI), flat); }
  }
  function settle(h) { // the bell swings
    svx += ((tipX - swx) * 90 - svx * 6) * h; svz += ((tipZ - swz) * 90 - svz * 6) * h; swx = clamp(swx + svx * h, -0.4, 0.45); swz = clamp(swz + svz * h, -0.35, 0.35); skirt(); B.wt.rotation.set(-swx * 0.5, 0, -swz * 0.9);
  }

  const redo = (fn) => (n) => { fn(n); if (n === 'auto' && c.forcedFace === 'auto') c.forcedFace = null; force = true; }; c.setFace = redo(c.setFace.bind(c)); { const set = c.setHat; c.setHat = (n) => { const was = c.hat; set(n); if (c.hat !== was) force = true; }; }
  c.speed = 0; c.phase = 0;
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); if (!c.placed) first = true; c.place(dt, s); const mode = s.mode && MODES.includes(s.mode) ? s.mode : s.anim && MODES.includes(s.anim) ? s.anim : 'idle'; c.tick(mode, dt);
    const R = c.root.position; if (first) { px = R.x; pz = R.z; } const mv = Math.hypot(R.x - px, R.z - pz); px = R.x; pz = R.z; if (dt > 0) c.speed = lerp(c.speed, Math.min(8, s.speed ?? (mv > 1.2 ? 0 : mv / dt)), Math.min(1, dt * 6));
    const still = mode === 'watched' || mode === 'frozen', was = lastMode === 'watched' || lastMode === 'frozen'; if (still && !was) poseN++;
        if (still) { // not a thread of her moves until everybody has looked away. Only a new pose or a new crack is ever a reason to touch her
      const id = plan(s) + ':' + (s.crack ?? crk); if (!was || first || force || id !== frozen) { frozen = id; act(mode, c.time, c.animT, s, POSE); lastMode = mode; first = force = false; svx = svz = 0; }
    } else {
      lastMode = mode; act(mode, c.time, c.animT, s, first ? POSE : dt); if (first) { swx = tipX; swz = tipZ; skirt(); first = false; } else settle(dt); force = false;
    }
    c.light(s, dt); mat.userData.u.uTime.value = fm.userData.u.uTime.value = 0; if (cm) cm.userData.u.uTime.value = 0; // nothing in her shader may tremble either
  };
  c.rig = rig; c.poser = P; return c;
}
