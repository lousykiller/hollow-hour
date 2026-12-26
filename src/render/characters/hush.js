// THE HUSH. A puppet of a mother who was made to stop singing. All geometry is made here.
// A papier-mache mask with the lower face sewn shut, a neck of cotton reels (the thread went into her mouth), a nightdress and
// mourning rags over an empty crinoline. Inside the crinoline, where a child would hide, hangs a cradle mobile: the five notes of the song.
// She moves on every frame: smooth, slow to start, a little too even. That is what is wrong with her.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, surface, loft, blob, tube, Rig, Builder, Poser, skinned, skinnedShare, cached,
  bodyMaterial, hookMaterial, makeCanvas, kept, halo } from './core.js';
import { Character, ease, wob, twitch } from './base.js';
import { attachHats } from './hats.js';
import { dress, tile, hushPics, clothMaterial, WOODC } from './hush_cloth.js';

const PI = Math.PI, TAU = PI * 2;
const col = (h) => new THREE.Color(h);
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j), h = smooth(0, 1, z - k);
  const n = (a, b, c) => hash(i + a, j + b, k + c);
  return lerp(lerp(lerp(n(0, 0, 0), n(1, 0, 0), f), lerp(n(0, 1, 0), n(1, 1, 0), f), g), lerp(lerp(n(0, 0, 1), n(1, 0, 1), f), lerp(n(0, 1, 1), n(1, 1, 1), f), g), h);
}
const gs = (x, w) => Math.exp(-(x / w) * (x / w));

// ------------------------------------------------------------ rig. She faces -Z; R (+X) is her right hand, the hushing one.
const HC = 2.665, HZ = -0.01;                                   // centre of the head in the rest pose
const SH = [0.165, 2.0], EL = [0.205, 1.43], WR = [0.215, 0.875]; // shoulder, elbow, wrist
const L1 = Math.hypot(EL[0] - SH[0], EL[1] - SH[1]), L2 = Math.hypot(WR[0] - EL[0], WR[1] - EL[1]);
const HX = 0.215, KN = 0.765, FM = 0.635, FT = 0.52;             // hand x, knuckle, middle and end joints
const EY = [0.061, HC + 0.016, -0.092], MY = -0.128;             // eye centre, height of the sewn seam below the head centre
const BACK = { n: 7, L: 0.44, x: 0.062, y: HC + 0.02, z: 0.135 }, SIDE = { n: 4, L: 0.27, x: 0.142, y: HC, z: 0 };
function hushRig() {
  const d = [['root', null, 0, 0, 0], ['hips', 'root', 0, 1.3, 0, 'YXZ'], ['spine', 'hips', 0, 1.5, 0.01, 'YXZ'], ['chest', 'spine', 0, 1.76, 0.015, 'YXZ'],
    ['neck', 'chest', 0, 2.07, 0.02, 'YXZ'], ['nk2', 'neck', 0, 2.163, 0.02, 'YXZ'], ['nk3', 'nk2', 0, 2.29, 0.02, 'YXZ'], ['head', 'nk3', 0, 2.47, 0.025, 'YXZ'],
    ['stT', 'head', 0, HC + MY, -0.13], ['stL', 'head', 0, HC + MY, -0.13], ['mouth', 'head', 0, HC + MY - 0.004, -0.125], ['ndl', 'head', 0.058, HC + MY, -0.13],
    ['sk1', 'hips', 0, 1.24, 0, 'YXZ'], ['sk2', 'sk1', 0, 0.86, 0.02, 'YXZ'], ['sk3', 'sk2', 0, 0.46, 0.05, 'YXZ'], ['mob', 'sk1', 0, 1.0, -0.03]];
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    d.push(['ey' + S, 'head', k * EY[0], EY[1], EY[2] + HZ, 'YXZ'], ['ld' + S, 'head', k * EY[0], EY[1], EY[2] + HZ],
      ['sh' + S, 'chest', k * SH[0], SH[1], 0.01], ['el' + S, 'sh' + S, k * EL[0], EL[1], 0.01], ['ha' + S, 'el' + S, k * WR[0], WR[1], 0.01],
      ['fi' + S, 'ha' + S, k * HX, KN, 0.01], ['fm' + S, 'fi' + S, k * HX, FM, 0.01], ['ft' + S, 'fm' + S, k * HX, FT, 0.01],
      ['ix' + S, 'ha' + S, k * HX, KN, -0.03], ['im' + S, 'ix' + S, k * HX, FM, -0.03], ['it' + S, 'im' + S, k * HX, FT, -0.03],
      ['th' + S, 'ha' + S, k * HX, 0.835, -0.035], ['sl' + S, 'root', k * 0.21, 1.15, 0.01]);
  }
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    for (let i = 0; i < BACK.n; i++) d.push(['b' + S + i, 'root', k * BACK.x, BACK.y - i * BACK.L, BACK.z]);
    for (let i = 0; i < SIDE.n; i++) d.push(['s' + S + i, 'root', k * SIDE.x, SIDE.y - i * SIDE.L, SIDE.z]);
  }
  return d;
}
const HUSH_RIG = hushRig();
const bodySkin = (x, y) => y > 1.64 ? ['spine', 'chest', smooth(1.64, 1.84, y)] : ['hips', 'spine', smooth(1.36, 1.56, y)];
const skirtSkin = (x, y) => y > 1.05 ? ['hips', 'sk1', smooth(1.36, 1.2, y)] : y > 0.66 ? ['sk1', 'sk2', smooth(1.0, 0.72, y)] : ['sk2', 'sk3', smooth(0.6, 0.32, y)];
const chainSkin = (C, S, p) => (x, y) => {
  const t = (C.y - y) / C.L; if (t <= 0.12) return ['head', p + S + '0', smooth(-0.12, 0.12, t)];
  const i = Math.min(C.n - 1, Math.floor(t)), f = t - i;
  if (f < 0.35 && i > 0) return [p + S + (i - 1), p + S + i, 0.5 + 0.5 * f / 0.35];
  if (f > 0.65 && i < C.n - 1) return [p + S + i, p + S + (i + 1), 0.5 * (f - 0.65) / 0.35];
  return [p + S + i, p + S + i, 0];
};

// ------------------------------------------------------------ the face, sculpted: x, y in metres from the head centre
const RX = 0.15, RY = 0.226, RZ = 0.158;
const eyeD = (x, y) => { const X = Math.abs(x) - EY[0], Y = y - 0.016, c = 0.96, s = 0.28; return Math.hypot((X * c - Y * s) / 0.045, (X * s + Y * c) / 0.037); };
const CHIP = [-0.092, 0.128];
const chipD = (x, y) => Math.hypot((x - CHIP[0]) / 0.034, (y - CHIP[1]) / 0.028) + 0.35 * Math.sin(Math.atan2(y - CHIP[1], x - CHIP[0]) * 3 + 1) + 0.18 * Math.sin(Math.atan2(y - CHIP[1], x - CHIP[0]) * 7);
function relief(x, y) { // how far the surface stands out from a plain egg
  const ax = Math.abs(x), e = eyeD(x, y); let d = 0;
  d -= 0.05 * (1 - smooth(0.62, 1.1, e)); d += 0.006 * gs(e - 1.22, 0.2);
  d += 0.017 * gs(ax - 0.05, 0.04) * gs(y - (0.071 - 0.34 * (ax - 0.045)), 0.013);                    // brows, lifted in the middle: worry, not anger
  const nw = lerp(0.0105, 0.0175, smooth(0.03, -0.045, y));
  d += (0.012 * smooth(0.075, 0.02, y) + 0.042 * smooth(0.045, -0.04, y)) * (1 - smooth(-0.045, -0.072, y)) * gs(x, nw);
  d += 0.010 * gs(ax - 0.017, 0.008) * gs(y + 0.05, 0.011);
  d += 0.017 * gs(ax - 0.092, 0.03) * gs(y + 0.03 + (ax - 0.09) * 0.2, 0.02) - 0.021 * gs(ax - 0.082, 0.03) * gs(y + 0.105, 0.042);
  d += 0.016 * gs(x, 0.03) * gs(y + 0.2, 0.022) + 0.010 * gs(x, 0.055) * gs(y - MY, 0.034) - 0.007 * gs(ax - 0.12, 0.025) * gs(y - 0.075, 0.04);
  if (x < 0) d -= 0.034 * (1 - smooth(0.75, 1.05, chipD(x, y)));
  return d;
}
function headPoint(a, y, cut = 1) {
  const yn = clamp(y / RY, -0.999, 0.999), c = Math.pow(1 - yn * yn, 0.46), t = clamp(-(y + 0.01) / 0.215, 0, 1);
  const x = RX * c * Math.sin(a) * (1 - 0.44 * Math.pow(t, 1.5)), z = -RZ * c * Math.cos(a) * (1 - 0.1 * t * t);
  return [x, y, z - (cut ? relief(x, y) * smooth(-0.1, 0.55, Math.cos(a)) * smooth(0, 0.25, c) : 0)];
}
const faceZ = (x, y) => { let a = 0; for (let i = 0; i < 9; i++) { const p = headPoint(a, y); a += clamp((x - p[0]) / 0.12, -0.4, 0.4); } return headPoint(a, y)[2] + HZ; }; // front surface over (x, y)
const cdf = (n, lo, hi, f) => { const M = 400, s = [0]; for (let i = 1; i <= M; i++) s.push(s[i - 1] + f(lerp(lo, hi, (i - 0.5) / M))); return Array.from({ length: n + 1 }, (_, j) => { const w = j / n * s[M]; let i = 1; while (i < M && s[i] < w) i++; return lerp(lo, hi, (i - 1 + (w - s[i - 1]) / (s[i] - s[i - 1])) / M); }); };
// the scream: the seam splits, the jaw drops, and the thread holds
function scream(x, y, z) {
  const Y = y - HC, w = z < 0.02 ? smooth(-0.045, -0.12, Y) : 0; if (!w) return [0, 0, 0];
  const h = Math.sqrt(Math.max(0, 1 - (x / 0.058) ** 2)), split = smooth(MY + 0.006, MY - 0.012, Y), k = lerp(1, h, smooth(-0.195, -0.15, Y)); // the corners stay sewn
  return [-x * 0.24 * w * gs(Y - MY, 0.05), -0.004 * w + 0.007 * h * w * (1 - split) - 0.066 * split * k, 0.010 * w];
}
function faceGeo(D) {
  const nu = Math.round(34 * D), nv = Math.round(38 * D);
  const A = cdf(nu, -1.9, 1.9, a => 1 + 1.7 * gs(a, 0.62)), Y = cdf(nv, -0.2255, 0.219, y => 1 + 1.7 * gs(y - 0.012, 0.055) + 0.8 * gs(y + 0.055, 0.02));
  const b = new Builder(HUSH_RIG);
  const g = surface(nu, nv, (u, v) => { const p = headPoint(A[Math.round(u * nu)], Y[Math.round(v * nv)]); return [p[0], p[1] + HC, p[2] + HZ]; }, { closed: false });
  const P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / 0.36 + 0.5, (P.getY(i) - HC) / 0.5 + 0.5);
  b.add(g, { bone: 'head', color: '#ffffff', morph: scream }); return b.build();
}
let faceTex = null;
function faceMap() { // worn paint over the sculpture; every mark is placed in metres on the mask
  if (faceTex) return faceTex;
  const W = 512, H = 704, c = makeCanvas(W, H), g = c.getContext('2d'), R = seeded(1926), S = W / 0.36;
  const X = x => (x / 0.36 + 0.5) * W, Y = y => (0.5 - y / 0.5) * H, sy = H / 0.5; g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = '#cfccc2'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 520; i++) { const x = (R() - 0.5) * 0.36, y = (R() - 0.5) * 0.5, v = R(); g.strokeStyle = v < 0.45 ? `rgba(226,221,206,${0.05 + R() * 0.13})` : v < 0.8 ? `rgba(168,162,150,${0.03 + R() * 0.08})` : `rgba(120,104,92,${0.03 + R() * 0.07})`; g.lineWidth = 3 + R() * 13; g.beginPath(); g.moveTo(X(x), Y(y)); g.quadraticCurveTo(X(x + x * 0.12), Y(y - 0.02), X(x + (R() - 0.5) * 0.01), Y(y - 0.025 - R() * 0.05)); g.stroke(); }
  const wash = (x, y, rx, ry, rgb, a, hard = 0) => { g.save(); g.translate(X(x), Y(y)); g.scale(rx * S, ry * sy); const q = g.createRadialGradient(0, 0, hard, 0, 0, 1); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  const line = (pts, w, style) => { g.strokeStyle = style; for (let i = 1; i < pts.length; i++) { g.lineWidth = w * (pts[i][2] ?? 1); g.beginPath(); g.moveTo(X(pts[i - 1][0]), Y(pts[i - 1][1])); g.lineTo(X(pts[i][0]), Y(pts[i][1])); g.stroke(); } };
  for (const d of [-1, 1]) {
    wash(d * 0.09, -0.045, 0.036, 0.026, '152,70,76', 0.62); wash(d * 0.088, -0.112, 0.04, 0.07, '112,102,96', 0.34); wash(d * 0.145, 0.05, 0.045, 0.2, '70,64,66', 0.45);
    // the hollow, in ink laid on with a rag
    wash(d * EY[0], 0.016, 0.078, 0.066, '40,36,52', 0.85); wash(d * 0.062, 0.012, 0.056, 0.048, '7,7,15', 1, 0.68);
    for (let i = 0; i < 26; i++) { const a = R() * TAU, r = 0.9 + R() * 0.35; g.strokeStyle = `rgba(14,15,30,${0.2 + R() * 0.45})`; g.lineWidth = 1.5 + R() * 4; const x = d * EY[0] + Math.cos(a) * 0.045 * r, y = 0.014 + Math.sin(a) * 0.037 * r; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + Math.cos(a) * 0.014 * R()), Y(y + Math.sin(a) * 0.012 * R() - 0.004)); g.stroke(); }
    // painted brow, half of it flaked away
    line(Array.from({ length: 22 }, (_, i) => { const t = i / 21; return [d * (0.023 + t * 0.078), 0.101 - 0.023 * t - 0.028 * t * t, (0.35 + 0.65 * Math.sin(PI * Math.pow(t, 0.55))) * (i % 7 === 5 ? 0.35 : 1)]; }), 5, 'rgba(26,24,38,0.85)');
    wash(d * 0.0165, -0.063, 0.008, 0.006, '44,38,52', 0.75, 0.2);
  }
  wash(0, -0.075, 0.026, 0.011, '90,80,80', 0.45); wash(0, 0.225, 0.2, 0.06, '60,54,58', 0.5);
  // she has cried ink
  const tear = (x, y, len, w) => { const p = []; let q = x; for (let i = 0; i <= 14; i++) { q += (R() - 0.5) * 0.0016 + x * 0.006; p.push([q, y - len * i / 14, 1 - 0.6 * i / 14]); } line(p, w * 0.8, 'rgba(18,19,36,0.8)'); wash(p[14][0], y - len, w * 0.0009, w * 0.0014, '14,15,30', 1, 0.6); };
  tear(0.052, -0.02, 0.125, 4.4); tear(0.076, -0.018, 0.05, 3.2); tear(-0.05, -0.02, 0.075, 4); tear(-0.068, -0.02, 0.16, 4.6);
  // the two halves of the mould do not quite meet
  const seam = []; for (let i = 0; i <= 40; i++) seam.push([0.0025 + Math.sin(i * 1.7) * 0.0007, 0.24 - i * 0.012]);
  g.save(); g.translate(2, 0); line(seam, 2, 'rgba(240,236,224,0.5)'); g.restore(); line(seam, 2.2, 'rgba(50,46,60,0.62)');
  // crazing, then the cracks that run out of the broken temple
  for (let i = 0; i < 70; i++) { let x = (R() - 0.5) * 0.3, y = (R() - 0.5) * 0.44, a = R() * TAU; const p = [[x, y]]; for (let k = 0; k < 6; k++) { a += (R() - 0.5) * 1.5; x += Math.cos(a) * 0.007; y += Math.sin(a) * 0.007; p.push([x, y]); } line(p, 1, 'rgba(90,80,80,0.16)'); }
  const crack = (x, y, a, n, w, bend = 0) => { const p = [[x, y, 1]]; for (let k = 0; k < n; k++) { a += (R() - 0.5) * 0.95 + bend; const l = 0.006 + R() * 0.007; x += Math.cos(a) * l; y += Math.sin(a) * l; p.push([x, y, 1 - k / n * 0.8]); if (w > 2 && R() < 0.3) crack(x, y, a + (R() < 0.5 ? 1 : -1), 4, w * 0.45); } g.save(); g.translate(1.6, 1.6); line(p, w, 'rgba(238,234,222,0.6)'); g.restore(); line(p, w, 'rgba(16,14,24,0.95)'); };
  crack(-0.07, 0.112, -0.95, 7, 3.6); crack(-0.10, 0.10, -1.45, 10, 3, 0.02); crack(-0.066, 0.135, 0.25, 7, 2.6); crack(-0.084, 0.152, 1.35, 6, 3); crack(-0.118, 0.115, -2.2, 6, 2.6); crack(0.03, -0.226, 1.9, 7, 2.6); crack(0.115, 0.09, -2.5, 8, 2.2);
  g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU; let r = 0.6; while (r < 1.8 && chipD(CHIP[0] + Math.cos(a) * r * 0.034, CHIP[1] + Math.sin(a) * r * 0.028) < 0.98) r += 0.02; g.lineTo(X(CHIP[0] + Math.cos(a) * r * 0.034), Y(CHIP[1] + Math.sin(a) * r * 0.028)); }
  g.closePath(); g.lineWidth = 9; g.strokeStyle = 'rgba(236,231,216,0.95)'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#6d6259'; g.stroke(); g.fillStyle = '#07070e'; g.fill();
  // where the mouth was: a closed line, a neat row of holes, and the grey that thread leaves
  line(Array.from({ length: 21 }, (_, i) => [-0.06 + i * 0.006, MY + Math.sin(i * 2.1) * 0.0006, 1 - 0.45 * Math.abs(i - 10) / 10]), 9, 'rgba(14,12,24,0.95)');
  for (let i = 0; i < 7; i++) for (const d of [-1, 1]) for (const e of [-1, 1]) { const x = -0.051 + i * 0.017 + e * 0.0062; wash(x, MY + d * 0.0118, 0.005, 0.006, '40,38,58', 0.7); wash(x, MY + d * 0.0118, 0.002, 0.0024, '8,7,14', 1, 0.6); }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${R() < 0.6 ? '30,28,40' : '240,236,224'},${0.1 + R() * 0.35})`; g.beginPath(); g.arc(R() * W, R() * H, 0.4 + R() * 1.3, 0, TAU); g.fill(); }
  faceTex = new THREE.CanvasTexture(c); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 4; return kept(faceTex);
}

// ------------------------------------------------------------ cloth. Few, large pieces: every loose edge gets a pen line
const BONE = '#a6a49c', WOOD = '#867c6e', GOWN = '#aeb0b4', INK = '#0c0e1c', MOURN = '#2a3046', HAIR = '#11121d', VEIL = '#8d97ad', RIBBON = '#8a4a52';
const PROF = [[1.38, 0.115, 0], [1.26, 0.150, 0.002], [1.08, 0.188, 0.008], [0.86, 0.220, 0.018], [0.62, 0.250, 0.034], [0.38, 0.292, 0.058], [0.17, 0.362, 0.09], [0.02, 0.455, 0.125]]; // y, radius, set back: a long stem that only opens at the floor
const _pr = [0, 0], prof = (y) => { let i = 0; while (i < PROF.length - 2 && y < PROF[i + 1][0]) i++; const a = PROF[i], b = PROF[i + 1], t = clamp((a[0] - y) / (a[0] - b[0]), 0, 1); _pr[0] = lerp(a[1], b[1], t); _pr[1] = lerp(a[2], b[2], t); return _pr; };
const onSkirt = (a, y, out = 0) => { const [r, z] = prof(y); return [Math.sin(a) * (r + out), y, z - Math.cos(a) * (r + out)]; };
const _ink = col(INK), _band = col('#3d4763');
const inkUp = (x, y, z, c) => { // ink climbs the cloth from the floor, further in some threads than in others
  const h = 0.30 + 0.34 * noise(x * 9, 1, z * 9) + 0.22 * noise(x * 31, 4, z * 31); c.multiplyScalar(0.82 + 0.3 * noise(x * 13, y * 5, z * 13));
  c.lerp(_ink, smooth(h + 0.26, h - 0.12, y)); };
// a sheet with pieces torn out of it: keep(u, v) decides for every triangle
function sheet(b, nu, nv, fn, keep, o, flip = true) {
  const uvs = o.uvs || [14, 8], g = surface(nu, nv, fn, { closed: false, flip, uvScale: uvs });
  if (keep) { const I = g.index.array, U = g.attributes.uv, out = []; for (let i = 0; i < I.length; i += 3) { const u = (U.getX(I[i]) + U.getX(I[i + 1]) + U.getX(I[i + 2])) / 3 / uvs[0], v = (U.getY(I[i]) + U.getY(I[i + 1]) + U.getY(I[i + 2])) / 3 / uvs[1]; if (keep(u, v)) out.push(I[i], I[i + 1], I[i + 2]); } g.setIndex(out); }
  return b.add(g, { tile: 'weave', rough: 0.95, ...o });
}
// a tube with its rings where they are needed (ts) and no hidden end caps
function pipe(pts, radius, { ts = null, seg = 4, sides = 5, flat = 1, normal = null } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), rf = typeof radius === 'function' ? radius : Array.isArray(radius) ? t => { const k = t * (radius.length - 1), i = Math.min(radius.length - 2, k | 0); return lerp(radius[i], radius[i + 1], k - i); } : () => radius;
  const T = ts || Array.from({ length: seg + 1 }, (_, i) => i / seg), F = []; let prev = null;
  for (const t of T) { const tg = curve.getTangentAt(t), n = normal ? V(...normal) : prev ? prev.clone() : Math.abs(tg.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0); n.addScaledVector(tg, -n.dot(tg)).normalize(); prev = n; F.push([curve.getPointAt(t), n, V().crossVectors(tg, n), rf(t)]); }
  const g = surface(sides, T.length - 1, (u, v) => { const [p, n, q, w] = F[Math.round(v * (T.length - 1))], c = Math.cos(u * TAU) * w * flat, d = Math.sin(u * TAU) * w; return [p.x + n.x * c + q.x * d, p.y + n.y * c + q.y * d, p.z + n.z * c + q.z * d]; }, { flip: true });
  const uv = g.attributes.uv, len = curve.getLength(); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * len * 9); return g;
}
// a strip of cloth with a crease down it, ending in a point. side(v) = [direction across, x and z of the crease]
function rag(b, seg, at, width, side, o) {
  return sheet(b, 2, seg, (u, v) => { const p = at(v), s = side(v), w = width(v) * (u - 0.5) * 2, k = u === 0.5 ? (o.fold ?? 0.25) * width(v) : 0; return [p[0] + s[0] * w + (s[3] ?? 0) * k, p[1] + s[1] * w, p[2] + s[2] * w + (s[4] ?? 0) * k]; }, null, { uvs: [2, 8], ...o });
}

function hushGeo(D, pics) { // pics: her clothes, hair and wood come from the painted sheet (hush_cloth.js), in a builder of their own
  const b = new Builder(HUSH_RIG), q = pics ? new Builder(HUSH_RIG) : null, R = seeded(307), N = (n, m = 3) => Math.max(m, Math.round(n * D));
  const grime = (k = 0.35) => (x, y, z, c) => c.multiplyScalar(1 - k + 2 * k * noise(x * 40, y * 26, z * 40) * 0.9);

  const wood = (g, o) => q ? q.add(tile(g, 'wood', 1, 0.55, R() * 0.4), { ...o, color: o.color === '#4a4650' ? '#5a5054' : WOODC, tile: 'plain' }) : b.add(g, o);

  // ---- the empty skirt: a lining of darkness, then hoops and ribs of whalebone
  sheet(b, N(16), N(5), (u, v) => onSkirt(lerp(0.75, TAU - 0.75, u), lerp(1.3, 0.1, v), -0.02), null, { color: '#0a0b14', skin: skirtSkin });
  for (const y of [1.08, 0.86, 0.62, 0.38, 0.15]) { const pts = []; for (let j = 0; j <= 16; j++) pts.push(onSkirt(j / 16 * TAU, y, -0.004)); wood(pipe(pts, 0.0095, { seg: N(18), sides: q ? 4 : 3 }), { color: BONE, tile: 'brushed', rough: 0.5, skin: skirtSkin, paint: grime(0.3) }); }
  for (const a of [-1.15, -0.7, -0.3, 0.1, 0.5, 0.95]) wood(pipe([1.34, 1.1, 0.86, 0.62, 0.38, a === 0.5 ? 0.31 : 0.12].map(y => onSkirt(a, y, 0)), 0.0085, { seg: N(7), sides: q ? 4 : 3 }), { color: BONE, tile: 'brushed', rough: 0.5, skin: skirtSkin, paint: grime(0.3) });

  if (q) dress(q, N, { HC, HZ, SH, EL, WR, BACK, SIDE, noise, ink: _ink, onSkirt, headPoint, bodySkin, skirtSkin, chainSkin });
  else {
  // ---- the nightdress over the hoops, torn open down the front so you can see that there is nobody in there
  sheet(b, N(42), N(11), (u, v) => { const a = u * TAU, y = lerp(1.38, 0.05, v), lo = smooth(1.3, 0.5, y); return onSkirt(a, y + (v > 0.99 ? 0.03 * Math.sin(a * 5) : 0), 0.010 + lo * (0.017 * Math.sin(a * 11 + 1) + 0.006 * Math.sin(a * 23))); }, (u, v) => {
    const a = (u > 0.5 ? u - 1 : u) * TAU, n = noise(u * 19, v * 6, 2), gapL = 0.10 + 0.95 * smooth(0.2, 0.7, v) + (n - 0.5) * 0.5, gapR = 0.06 + 0.75 * smooth(0.22, 0.85, v) + (n - 0.5) * 0.5;
    if (v > 0.2 && a > -gapL && a < gapR) return false;
    return !(v > 0.45 && v < 0.8 && Math.hypot((a - 1.7) / 0.35, (v - 0.62) / 0.13) + (n - 0.5) * 0.6 < 1); }, { color: GOWN, skin: skirtSkin, paint: inkUp, flow: (x, y) => 0.45 * smooth(0.5, 0.02, y), uvs: [22, 14] });

  // ---- mourning rags: a few long dark tongues from the waist, the back ones trailing on the floor like dry-brush strokes
  [[-1.3, 0.24, 0.13], [1.45, 0.08, 0.15], [2.25, -0.35, 0.17], [-2.15, -0.12, 0.17], [3.05, -0.6, 0.2], [0.8, 0.66, 0.085]].forEach(([a, end, w], i) => { // end < 0: metres of train on the floor
    const s = [Math.cos(a), 0, Math.sin(a), Math.sin(a), -Math.cos(a)], len = 1.38 - Math.max(end, 0.02), tail = Math.max(0, -end), tot = len + tail;
    rag(b, N(tail ? 13 : 9), v => { const q = v * tot; if (q <= len) return onSkirt(a + 0.05 * Math.sin(v * 5 + i), 1.38 - q, 0.03 + 0.012 * Math.sin(q * 9 + i)); const p = onSkirt(a, 0.02, 0.03 + (q - len)); p[1] = 0.014 + 0.012 * Math.sin((q - len) * 14 + i); return p; },
      v => w * (0.4 + 0.8 * smooth(0, 0.5, v)) * (v > 0.99 ? 0.02 : 1 - 0.7 * smooth(0.65, 1, v)) * (0.92 + 0.16 * hash(i, Math.round(v * 12), 1)), () => s,
      { color: i % 3 === 1 ? '#3a4058' : MOURN, skin: skirtSkin, fold: 0.22, paint: (x, y, z, c) => { c.multiplyScalar(0.8 + 0.4 * noise(x * 15, y * 6, z * 15)); c.lerp(_ink, 0.85 * smooth(0.6, 0.05, y)); }, flow: (x, y) => 0.35 * smooth(0.5, 0.02, y) });
  });
  }
  // drips: the hem never quite finishes
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + R() * 0.4, y = 0.15 + R() * 0.12, p = onSkirt(a, y, 0.014).slice(); b.add(pipe([p, [p[0], y - 0.05, p[2]], [p[0], y - 0.085, p[2]], [p[0], 0.02, p[2]]], [0.014, 0.006, 0.010, 0.001], { seg: 3, sides: 3 }), { color: INK, rough: 0.15, metal: 0.3, skin: skirtSkin }); }

  // ---- the cradle mobile inside it: moon, star, bird, star, door
  const poly = (s, l) => l.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p));
  const shp = { moon: s => { s.absarc(0, 0, 0.062, 0.75, TAU - 0.75, false); s.absarc(0.034, 0, 0.044, TAU - 1.15, 1.15, true); },
    star: s => poly(s, Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU + PI / 2, r = i % 2 ? 0.021 : 0.05; return [Math.cos(a) * r, Math.sin(a) * r]; })),
    bird: s => poly(s, [[-0.075, 0.03], [-0.03, 0.015], [-0.005, 0.055], [0.012, 0.015], [0.045, 0.022], [0.07, 0.008], [0.045, -0.004], [0.015, -0.028], [-0.03, -0.015]]),
    door: s => { s.moveTo(-0.03, -0.055); s.lineTo(0.03, -0.055); s.lineTo(0.03, 0.03); s.absarc(0, 0.03, 0.03, 0, PI, false); s.lineTo(-0.03, -0.055); } };
  for (const p of [[[-0.1, 1.0, -0.05], [0, 1.012, -0.03], [0.1, 0.99, -0.02]], [[0.02, 1.0, -0.11], [0, 1.02, -0.03], [-0.02, 1.0, 0.06]]]) b.add(tube(p, 0.007, { seg: 3, sides: 3 }), { bone: 'mob', color: WOOD });
  b.add(tube([[0, 1.2, -0.03], [0, 1.0, -0.03]], 0.004, { seg: 1, sides: 3 }), { bone: 'mob', color: RIBBON });
  [['moon', -0.01, 0.64, -0.12, 0.2], ['star', -0.10, 0.80, -0.05, -0.3], ['bird', 0.09, 0.77, -0.07, 0.25], ['star', 0.07, 0.52, -0.04, 0.4], ['door', -0.07, 0.45, -0.02, -0.2]].forEach(([k, x, y, z, r]) => {
    const s = new THREE.Shape(); shp[k](s); // cut from card, seen from both sides
    b.add(new THREE.ShapeGeometry(s, 5), { bone: 'mob', color: '#d8d2bf', emit: 0.10, p: [x, y, z], r: [0, r, k === 'moon' ? -0.35 : r * 0.4], s: 1.12 }); b.add(tube([[x * 0.95, 1.0, z], [x, y + 0.05, z]], 0.0025, { seg: 1, sides: 3 }), { bone: 'mob', color: '#5a5f70' });
  });

  if (!q) {
  // ---- bodice: pleats, a high collar, cloth pulled thin over a wire body
  b.add(loft([{ y: 1.33, rx: 0.122, rz: 0.112 }, { y: 1.42, rx: 0.098, rz: 0.088 }, { y: 1.58, rx: 0.108, rz: 0.09, z: 0.01 }, { y: 1.76, rx: 0.138, rz: 0.102, z: 0.012 }, { y: 1.9, rx: 0.146, rz: 0.096, z: 0.012 }, { y: 1.99, rx: 0.145, rz: 0.076, z: 0.012 }, { y: 2.045, rx: 0.105, rz: 0.07, z: 0.015 }, { y: 2.08, rx: 0.058, rz: 0.056, z: 0.018 }],
    { seg: N(22), sub: D > 0.8 ? 2 : 1, capA: false, fold: (a, y) => 1 + 0.035 * Math.sin(a * 11) * smooth(2.02, 1.85, y) }), { color: GOWN, tile: 'weave', rough: 0.95, skin: bodySkin, paint: (x, y, z, c) => { c.multiplyScalar(0.72 + 0.34 * noise(x * 24, y * 9, z * 24)); c.lerp(_ink, 0.55 * smooth(1.5, 1.36, y)); } });
  b.add(loft([{ y: 1.355, rx: 0.128, rz: 0.120 }, { y: 1.40, rx: 0.110, rz: 0.10 }, { y: 1.445, rx: 0.106, rz: 0.095 }], { seg: N(16), capA: false, capB: false }), { color: MOURN, tile: 'rib', rough: 0.9, skin: bodySkin, paint: grime(0.3) });
  for (let i = 0; i < 5; i++) { const y = 1.50 + i * 0.09; b.add(blob(0.011, 0.011, 0.006, { w: 5, h: 3 }), { color: BONE, rough: 0.3, skin: bodySkin, p: [0.004, y, -0.092 - 0.01 * smooth(1.5, 1.8, y)] }); }
  // the shawl: narrow, slipping, one piece, torn to five points
  sheet(b, N(30), N(5), (u, v) => { const a = 0.34 + u * (TAU - 0.68), sx = Math.sin(a), sq = 1 - Math.abs(sx), point = v * v * 0.17 * Math.abs(Math.sin(a * 2.5 + 0.3));
    return [sx * lerp(0.07, 0.232, Math.pow(v, 0.55)), 2.085 - 0.02 * v - 0.30 * v * (0.75 + 0.45 * sq) - point, 0.018 - Math.cos(a) * lerp(0.066, 0.155, Math.pow(v, 0.7)) * (1 + 0.05 * Math.sin(a * 9))]; }, null,
    { color: MOURN, bone: 'chest', paint: (x, y, z, c) => c.multiplyScalar(0.7 + 0.6 * noise(x * 18, y * 9, z * 18)), flow: (x, y) => 0.3 * smooth(2, 1.7, y), uvs: [12, 4] }, false);
  // collar of stiffened lace, split by the neck leaning out of it
  sheet(b, N(24), 2, (u, v) => { const a = 0.6 + u * (TAU - 1.2), r = lerp(0.054, 0.10, v) * (1 + 0.07 * Math.sin(a * 9) * v); return [Math.sin(a) * r, 2.06 + v * (0.10 + 0.05 * (1 - Math.cos(a)) / 2), 0.02 - Math.cos(a) * r]; }, null, { color: '#9aa0ae', tile: 'lace', bone: 'chest', uvs: [6, 1], paint: grime(0.2) });

  // ---- neck: cotton reels on a wire, still wound with the black thread that closed her mouth
  [[2.06, 'neck', 0.050, '#46577a'], [2.163, 'nk2', 0.046, '#1b1d2c'], [2.266, 'nk3', 0.043, '#8b8f9a'], [2.369, 'nk3', 0.041, '#1b1d2c']].forEach(([y, bone, r, th]) => { const h = 0.1, n = N(9, 6);
    for (const q of [0, 0.86]) b.add(loft([{ y: y + h * q, rx: r * 0.76 }, { y: y + h * (q + 0.01), rx: r }, { y: y + h * (q + 0.13), rx: r }, { y: y + h * (q + 0.14), rx: r * 0.76 }], { seg: n, capA: false, capB: false }), { bone, color: WOOD, tile: 'leather', rough: 0.55, p: [0, 0, 0.022], paint: grime(0.3) });
    b.add(loft([{ y: y + h * 0.14, rx: r * 0.78 }, { y: y + h * 0.3, rx: r * 0.9 }, { y: y + h * 0.7, rx: r * 0.9 }, { y: y + h * 0.86, rx: r * 0.78 }], { seg: n, capA: false, capB: false }), { bone, color: th, tile: 'brushed', rough: 0.6, p: [0, 0, 0.022] }); });
  b.add(blob(0.05, 0.03, 0.05, { w: N(8, 6), h: 4 }), { bone: 'head', color: WOOD, tile: 'leather', p: [0, 2.478, 0.022] });

  }
  // ---- head: the dark inside of the mask, scalp, glass eyes, carved lids
  if (!q) b.add(blob(0.062, 0.022, 0.075, { w: N(8, 6), h: 4 }), { bone: 'head', color: '#1d2032', tile: 'hair', rough: 0.45, p: [0, HC + 0.222, -0.015] }); // the comb it is all pinned to
  if (!q) b.add(surface(N(14), N(7), (u, v) => { const p = headPoint(1.45 + u * (TAU - 2.9), lerp(-0.2, 0.2255, v), 0); return [p[0] * 1.05, p[1] * 1.04 + HC, p[2] * 1.06 + HZ + 0.004]; }, { closed: false, uvScale: [6, 5] }), { bone: 'head', color: HAIR, tile: 'hair', rough: 0.6 });
  for (const [S, k] of [['L', -1], ['R', 1]]) { const ez = EY[2] + HZ;
    b.add(blob(0.033, 0.033, 0.033, { w: N(9, 7), h: N(7, 5) }), { bone: 'ey' + S, color: '#181d33', metal: 0.9, rough: 0.08, p: [k * EY[0], EY[1], ez] });
    // a paper moon caught in the glass
    const m = new THREE.Shape(); m.absarc(0, 0, 0.0088, 0.9, TAU - 0.9, false); m.absarc(0.0052, 0, 0.0069, TAU - 1.45, 1.45, true);
    const mg = new THREE.ShapeGeometry(m, 4).rotateZ(0.5).rotateY(PI).translate(0.005, -0.009, 0), mp = mg.attributes.position; for (let i = 0; i < mp.count; i++) mp.setZ(i, -Math.sqrt(0.0342 ** 2 - mp.getX(i) ** 2 - mp.getY(i) ** 2)); // laid on the curve of the glass
    b.add(mg, { bone: 'ey' + S, color: '#dfe9ff', emit: 1.5, p: [k * EY[0], EY[1], ez] });
    b.add(surface(N(12, 8), 4, (u, v) => { const a = lerp(-1.75, 1.75, u), e = lerp(1.45, 0.0, v), r = 0.0372; return [k * EY[0] + Math.sin(a) * Math.cos(e) * r * 1.12, EY[1] + Math.sin(e) * r - 0.003 * Math.sin(a) * k * v, ez - Math.cos(a) * Math.cos(e) * r]; }, { closed: false }), { bone: 'ld' + S, color: '#6d6b76', rough: 0.4, paint: (x, y, z, c) => { if (y < EY[1] + 0.006) c.set('#11111b'); else c.multiplyScalar(1.15 - (y - EY[1]) * 16); } });
  }
  // ---- the sewing
  const TH = q ? '#1f2740' : '#26325c'; // the same blue thread as the reel in her throat
  for (let i = 0; i < 7; i++) { // seven small cross-stitches, all the same size. She was always good at this
    const x = -0.051 + i * 0.017, w = 0.0062, l = 0.0118, z = faceZ(x, MY);
    for (const d of [-1, 1]) b.add(pipe([[x - d * w, HC + MY + l, faceZ(x - d * w, MY + l) + 0.002], [x - d * w * 0.4, HC + MY + l * 0.45, z - 0.0045 - (d > 0 ? 0.0016 : 0)], [x + d * w * 0.4, HC + MY - l * 0.45, z - 0.0045 - (d > 0 ? 0.0016 : 0)], [x + d * w, HC + MY - l, faceZ(x + d * w, MY - l) + 0.002]], 0.0029, { seg: 2, sides: 3 }), { bone: 'stT', color: TH, rough: 0.5, morph: scream });
    const y0 = HC + MY + (i % 2 ? -l : l), n = 0.03 + 0.06 * hash(i, 2, 5); // undone, they hang
    b.add(pipe([[x, y0, z + 0.001], [x + 0.004, y0 - 0.008, z - 0.008], [x - 0.004, y0 - n * 0.6, z - 0.012], [x + 0.006 * (i % 3 - 1), y0 - n, z - 0.009]], [0.0022, 0.0022, 0.0022, 0.0006], { seg: 4, sides: 3 }), { bone: 'stL', color: TH, rough: 0.5 });
  }
  { // what is behind the seam: nothing. Folded flat inside the mask until she screams
    const n = 14, half = 0.0545, at = (u, v) => { const x = lerp(-half, half, u), h = Math.sqrt(Math.max(0, 1 - (x / half) ** 2)), jag = 0.0035 * hash(Math.round(u * n), v > 0.5 ? 1 : 0, 3), up = MY + (0.0035 + jag) * h, dn = MY - (0.0080 + jag) * h, a = scream(x, HC + MY + 0.0062, -0.1), b2 = scream(x, HC + MY - 0.0122, -0.1);
      return [x * 0.77, HC + lerp(dn + b2[1], up + a[1], v), lerp(faceZ(x, dn), faceZ(x, up), v) + 0.006]; };
    const g = surface(n, 2, (u, v) => { const x = lerp(-half, half, u); return [x, HC + MY + (v - 0.5) * 0.0002, faceZ(x, MY) + 0.004]; }, { closed: false }), Q = []; for (let q = 0; q <= 2; q++) for (let i = 0; i <= n; i++) Q.push(at(i / n, q / 2)); let q = 0; const G = g.attributes.position; g.computeVertexNormals(); for (let i = 0; i < G.count; i++) g.attributes.normal.setXYZ(i, 0, 0, -1);
    b.add(g, { bone: 'head', color: '#030308', rough: 1, morph: (x, y, z) => { const t = Q[q++]; return [t[0] - x, t[1] - y, t[2] - z]; } }); }
  const zk = faceZ(0.06, MY); // the knot, the tail, and the needle nobody took out
  b.add(blob(0.0055, 0.0048, 0.0045, { w: 6, h: 4 }), { bone: 'head', color: TH, p: [0.0615, HC + MY - 0.004, zk - 0.004], morph: scream });
  b.add(pipe([[0.0615, HC + MY - 0.004, zk - 0.004], [0.067, HC + MY - 0.03, zk - 0.01], [0.064, HC + MY - 0.075, zk - 0.012], [0.066, HC + MY - 0.115, zk - 0.012]], 0.0017, { seg: 5, sides: 3 }), { bone: 'ndl', color: TH });
  b.add(pipe([[0.066, HC + MY - 0.11, zk - 0.012], [0.067, HC + MY - 0.13, zk - 0.012], [0.066, HC + MY - 0.17, zk - 0.012]], [0.0026, 0.002, 0.0004], { seg: 3, sides: 4 }), { bone: 'ndl', color: '#c8ccd6', metal: 0.9, rough: 0.2, emit: 0.1 });
  // the mouth she gets back
  b.add(blob(0.027, 0.021, 0.006, { w: 12, h: 6 }), { bone: 'mouth', color: '#0a0810', p: [0, HC + MY - 0.004, faceZ(0, MY) - 0.0015] });
  b.add(tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU; return [Math.cos(a) * 0.029, HC + MY - 0.004 + Math.sin(a) * 0.0225 - (Math.sin(a) > 0 ? 0.004 * gs(Math.cos(a), 0.3) : 0), faceZ(Math.cos(a) * 0.029, MY) - 0.002]; }), 0.0045, { seg: 14, sides: 4 }), { bone: 'mouth', color: '#6f676c', rough: 0.5 });

  if (!q) {
  // ---- hair: ropes of black yarn, parted in the middle, long enough to be walked on
  const strand = (C, S, p, k, [sx, sz, tx, tz, r, len, seg]) => { // start on the scalp, then an offset from the chain it hangs on
    const cx = k * C.x, end = C.y - len, pts = p === 'b' ? [[sx * 0.4, HC + 0.218, sz * 0.2], [sx, HC + 0.175, sz], [cx + tx * 0.9, HC + 0.05, C.z + tz * 0.6 + 0.02]] : [[k * 0.010, HC + 0.212, -0.075 + sz * 0.5], [k * 0.068, HC + 0.158, -0.128 + sz], [k * 0.128, HC + 0.055, -0.092 + sz]];
    for (let i = 0; i < 6; i++) { const t = i / 5; pts.push([cx + tx * (1 + 0.5 * t) + 0.014 * Math.sin(i * 2.3 + tx * 50), lerp(C.y - 0.12, end, t), C.z + tz + 0.012 * Math.sin(i * 1.7 + tz * 70)]); }
    const hd = p === 'b' ? 0.42 / (len + 0.35) : 0.36 / (len + 0.3), nh = N(6, 4), ts = []; for (let i = 0; i < nh; i++) ts.push(i / nh * hd); for (let i = 0; i <= seg; i++) ts.push(lerp(hd, 1, i / seg)); // most rings where it bends round the head
    b.add(pipe(pts, t => r * (t < hd ? lerp(0.55, 1, t / hd) : 1 - 0.35 * t) * (t > 0.86 ? Math.max(0.04, 1 - (t - 0.86) / 0.14) : 1) * (1 + 0.13 * Math.sin(t * 60 + tx * 90)), { ts, sides: 4, flat: 1.5, normal: p === 'b' ? [1, 0, 0] : [0.5, 0, 0.8] }), { color: R() < 0.3 ? '#1d2032' : HAIR, tile: 'hair', rough: 0.45, skin: chainSkin(C, S, p), paint: (x, y, z, c) => c.multiplyScalar(0.8 + 0.6 * noise(x * 30, y * 6, z * 30)) }); };
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    for (const s of [[0.03, 0.06, -0.045, 0.02, 0.036, 3.0], [0.09, 0.05, 0.03, 0.0, 0.038, 2.8], [0.12, 0.03, 0.085, -0.03, 0.036, 2.3], [0.1, 0.07, 0.0, 0.045, 0.036, 2.55]]) strand(BACK, S, 'b', k, [k * s[0], s[1], k * s[2], s[3], s[4], s[5], N(10, 6)]);
    for (const s of k > 0 ? [[0.0, 0.0, 0.0, 0.028, 0.62], [0.035, 0.018, 0.045, 0.030, 0.74], [0.075, 0.016, 0.085, 0.026, 0.55]] : [[0.0, 0.0, 0.0, 0.028, 0.98], [0.035, 0.018, 0.045, 0.030, 0.72], [0.075, 0.016, 0.085, 0.026, 0.6]]) strand(SIDE, S, 's', k, [0, s[0], k * s[1], s[2], s[3], s[4], N(7, 5)]);
  }
  // the veil, thrown back a hundred years ago: two long torn lengths pinned to the crown
  [[-0.055, 'L', 1.55, 0.13], [0.055, 'R', 2.3, 0.15]].forEach(([x, S, len, w], i) => {
    sheet(b, 4, N(14), (u, v) => { const q = v * (len + 0.2), s = (u - 0.5) * 2, ww = w * (0.35 + 0.75 * smooth(0, 0.35, v)) * (1 + 0.25 * smooth(0.5, 1, v)); return [x + s * ww, HC + 0.2 - q + (v > 0.99 ? 0.22 * hash(Math.round(u * 4), i, 3) : 0), BACK.z + 0.07 + i * 0.012 + 0.03 * smooth(0, 0.12, v) - 0.17 * smooth(0.12, 0, v) + 0.02 * Math.sin(s * 4 + q * 4 + i) - s * s * 0.04]; }, null,
      { color: VEIL, tile: 'lace', skin: chainSkin(BACK, S, 'b'), flow: (px, y) => 0.4 * smooth(HC, HC - 1.4, y), paint: (px, y, z, c) => { c.multiplyScalar(0.7 + 0.45 * noise(px * 20, y * 7, i)); c.lerp(_ink, 0.7 * smooth(1.1, 0.5, y)); }, uvs: [2, 16] }); });

  }
  // ---- arms: turned wood in worn paint, a peg through every joint, fingertips that have been in the ink
  const limb = (x, y, z, c) => { c.multiplyScalar(0.74 + 0.36 * noise(x * 30, y * 7, z * 30)); };
  const turned = (x, y, z, c) => { limb(x, y, z, c); if (y > 1.33 || (y < 1.255 && y > 1.215) || y < 0.945) c.lerp(_band, 0.8); }; // painted rings, mostly worn off
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const z = 0.01, ax = y => k * (y > EL[1] ? lerp(EL[0], SH[0], (y - EL[1]) / (SH[1] - EL[1])) : lerp(WR[0], EL[0], (y - WR[1]) / (EL[1] - WR[1])));
    if (!q) b.add(loft([[2.02, 0.034], [1.97, 0.046], [1.86, 0.038], [1.74, 0.045], [1.64, 0.038], [1.52, 0.058]].map(([y, r]) => ({ y, x: ax(y), z, rx: r })), { seg: N(9, 6), capB: false, fold: (a, y) => 1 + 0.10 * Math.sin(a * 4 + y * 40) }), { bone: 'sh' + S, color: '#39405a', tile: 'weave', rough: 0.95, paint: limb });
    if (!q) b.add(loft([[1.6, 0.022], [1.5, 0.024], [1.46, 0.017]].map(([y, r]) => ({ y, x: ax(y), z, rx: r })), { seg: N(7, 5) }), { bone: 'sh' + S, color: BONE, rough: 0.5, paint: limb });
    if (!q) b.add(blob(0.031, 0.031, 0.031, { w: N(7, 5), h: N(5, 4) }), { bone: 'el' + S, color: WOOD, tile: 'leather', rough: 0.5, p: [k * EL[0], EL[1], z] });
    if (!q) b.add(tube([[k * EL[0] - 0.044, EL[1], z], [k * EL[0] + 0.044, EL[1], z]], 0.0105, { seg: 1, sides: 5 }), { bone: 'el' + S, color: '#4a4650', rough: 0.4 });
    wood(loft([[1.4, 0.022], [1.345, 0.031], [1.325, 0.026], [1.25, 0.031], [1.22, 0.031], [1.2, 0.027], [0.955, 0.0195], [0.935, 0.0225], [0.905, 0.0215]].map(([y, r]) => ({ y, x: ax(y), z, rx: r, rz: r * 0.92 })), { seg: N(7, 5) }), { bone: 'el' + S, color: BONE, rough: 0.5, paint: turned });
    wood(blob(0.0235, 0.0235, 0.0235, { w: N(7, 5), h: N(5, 4) }), { bone: 'ha' + S, color: WOOD, tile: 'leather', rough: 0.5, p: [k * WR[0], WR[1], z] });
    wood(tube([[k * WR[0], WR[1], z - 0.034], [k * WR[0], WR[1], z + 0.034]], 0.0085, { seg: 1, sides: 5 }), { bone: 'ha' + S, color: '#4a4650', rough: 0.4 });
    wood(loft([{ y: 0.862, rx: 0.014, rz: 0.018 }, { y: 0.825, rx: 0.018, rz: 0.036 }, { y: 0.785, rx: 0.0165, rz: 0.046 }, { y: 0.758, rx: 0.011, rz: 0.042 }].map(r => ({ ...r, x: k * HX, z })), { seg: N(9, 6) }), { bone: 'ha' + S, color: BONE, rough: 0.5, paint: limb });
    const tip = (x, y, zz, c) => { limb(x, y, zz, c); c.lerp(_ink, 0.93 * smooth(0.70, 0.53, y + 0.05 * noise(zz * 90, y * 20, 1))); };
    const phal = (y0, y1, zz, dz, r, bone, last) => { const pz = t => zz + dz * t; wood(pipe([[k * HX, y0, pz(0)], [k * (HX - 0.002), lerp(y0, y1, 0.35), pz(0.35)], [k * (HX - 0.001), lerp(y0, y1, 0.8), pz(0.8)], [k * (HX - (last ? 0.012 : 0)), y1, pz(1)]], last ? [r * 1.02, r * 1.0, r * 0.66, 0.0012] : [r * 0.98, r * 1.10, r * 1.02, r * 0.92], { seg: last ? 4 : 3, sides: D > 0.8 ? 5 : 4 }), { bone, color: BONE, rough: 0.45, paint: tip }); };
    const knob = (y, zz, r, bone) => wood(blob(r, r, r, { w: 5, h: 3 }), { bone, color: WOOD, rough: 0.5, p: [k * HX, y, zz], paint: tip });
    // index: overlong, straight, the one she uses
    knob(KN, -0.03, 0.0150, 'ix' + S); phal(KN, FM + 0.006, -0.03, 0, 0.0145, 'ix' + S); knob(FM, -0.03, 0.0138, 'im' + S); phal(FM, FT + 0.006, -0.03, 0, 0.0132, 'im' + S); knob(FT, -0.03, 0.0125, 'it' + S); phal(FT, 0.385, -0.03, 0, 0.012, 'it' + S, 1);
    [[-0.002, -0.004, 0.0], [0.024, 0.010, 0.012], [0.045, 0.026, 0.035]].forEach(([zz, sp, sh]) => {
      const z1 = z + zz - 0.004, z2 = z1 + sp, z3 = z2 + sp * 0.8; knob(KN - sh * 0.2, z1, 0.0138, 'fi' + S); phal(KN - sh * 0.2, FM + 0.006, z1, sp, 0.0135, 'fi' + S); knob(FM, z2, 0.0126, 'fm' + S); phal(FM, FT + 0.006, z2, sp * 0.8, 0.0122, 'fm' + S); knob(FT, z3, 0.0112, 'ft' + S); phal(FT, 0.41 + sh, z3, sp * 0.7, 0.011, 'ft' + S, 1); });
    wood(pipe([[k * HX, 0.84, -0.03], [k * (HX - 0.012), 0.79, -0.06], [k * (HX - 0.018), 0.735, -0.074], [k * (HX - 0.022), 0.67, -0.078]], [0.012, 0.0145, 0.011, 0.0012], { seg: 6, sides: 5 }), { bone: 'th' + S, color: BONE, rough: 0.45, paint: (x, y, zz, c) => { limb(x, y, zz, c); c.lerp(_ink, 0.9 * smooth(0.74, 0.69, y)); } });
    // one long tatter under the forearm: it always hangs, whatever the arm does
    if (!q) sheet(b, N(8, 5), N(6, 4), (u, v) => { const y = lerp(1.52, 0.98, u), len = 0.10 + 0.52 * Math.pow(Math.sin(PI * Math.pow(u, 0.7)), 1.6) + 0.10 * Math.abs(Math.sin(u * 9)); return [ax(y) + 0.02 * Math.sin(u * 11 + v * 3) * v, y - 0.06 * v * Math.sin(u * 7), z + 0.018 + v * len]; }, null,
      { color: MOURN, skin: (x, y, zz) => ['el' + S, 'sl' + S, smooth(0.0, 0.05, zz - z - 0.018)], paint: (x, y, zz, c) => { c.multiplyScalar(0.75 + 0.5 * noise(y * 16, zz * 9, 2)); c.lerp(_ink, 0.7 * smooth(0.2, 0.5, zz)); }, flow: (x, y, zz) => 0.35 * smooth(0.1, 0.45, zz), uvs: [5, 5] });
  }
  // ---- a child's hair ribbon, tied round the wrist of the hand that hushes
  { const y = 0.915, x = lerp(WR[0], EL[0], 0.07), c0 = { bone: 'elR', color: RIBBON, tile: 'weave', rough: 0.7 };
    b.add(loft([{ y: y - 0.014, rx: 0.0225 }, { y: y + 0.014, rx: 0.0232 }], { seg: N(10, 6), capA: false, capB: false }), { ...c0, p: [x, 0, 0.01] });
    for (const d of [-1, 1]) { b.add(blob(0.03, 0.018, 0.008, { w: 7, h: 4, deform: p => [p[0], p[1] * (0.35 + Math.abs(p[0]) / 0.03), p[2]] }), { ...c0, p: [x + 0.028, y + 0.002, 0.01 + d * 0.028], r: [0, PI / 2, d * 0.35] });
      rag(b, 3, v => [x + 0.03 + 0.01 * v, y - 0.01 - v * (0.12 + d * 0.015), 0.01 + d * (0.006 + 0.03 * v)], () => 0.01, () => [0, 0, 1, 1, 0], c0); } }
  return [b.build(), q?.build()];
}

// ------------------------------------------------------------ scratch space: nothing is allocated while she moves
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
const _a = V(), _b = V(), _c = V(), _d = V(), _u = V(), _f = V(), _n = V(), _DOWN = V(0, -1, 0);
const basis = (m, f, n) => { _n.copy(n).addScaledVector(f, -n.dot(f)); if (_n.lengthSq() < 1e-6) _n.set(f.z, 0, -f.x); _n.normalize(); _c.crossVectors(f, _n); return m.makeBasis(f, _n, _c); };

const MODES = ['patrol', 'idle', 'listen', 'chase', 'reach', 'flinch', 'carry', 'still', 'sing', 'stroke', 'lunge', 'grab', 'peer', 'count', 'bar', 'hold', 'reel'];
const POSE = 1 / 8, SETTLE = 1 / 12;

export function createHush({ quality = 2 } = {}) {
  const c = new Character(2.7), D = [0.5, 0.8, 1][clamp(quality | 0, 0, 2)]; c.kind = 'hush';
  const rig = new Rig(HUSH_RIG), B = rig.by, bones = rig.bones, ix = rig.index, P = new Poser(rig, 13);
  const mat = c.use(bodyMaterial({ side: THREE.DoubleSide, flow: true, suck: true, wave: 0.03, rim: 0x9fb4e6, rimAmt: 0.26 }));
  const pics = hushPics(), [plain, cloth] = cached((pics ? 'hushpic:' : 'hush:') + D, () => hushGeo(D, pics)), mesh = skinned(plain, rig, mat); c.body.add(mesh);
  const cm = pics && c.use(clothMaterial({ rim: 0x9fb4e6, rimAmt: 0.16 })); if (pics) { const m = skinnedShare(cloth, mesh, cm); m.castShadow = true; c.body.add(m); }
  const fm = c.use(hookMaterial(new THREE.MeshStandardMaterial({ map: pics?.face || faceMap(), emissive: 0xfff4e2, emissiveMap: pics?.face || faceMap(), emissiveIntensity: 0.15, roughness: 0.8, metalness: 0 }), { softSkin: 0.7, softAll: 1, suck: true, rim: 0x9fb4e6, rimAmt: 0.03 }));
  const face = skinnedShare(cached('hushface:' + D, () => faceGeo(D)), mesh, fm); face.castShadow = true; c.body.add(face);
  const glow = halo(0xc9d4ff, 3.0, 0); glow.position.set(0, 2.2, 0.1); glow.visible = false; c.body.add(glow); c.own.push(glow.material);
  const hb = B.head, dy = HC - rig.rest.head.y, dz = HZ - rig.rest.head.z;
  c.anchor('head', hb, 0, dy, dz); c.anchor('face', hb, 0, dy, dz - 0.2); c.anchor('mouth', hb, 0, dy + MY, dz - 0.17); c.anchor('eyes', hb, 0, dy + 0.016, dz - 0.14);
  c.anchor('handL', B.fiL, 0, -0.12, 0); c.anchor('handR', B.fiR, 0, -0.12, 0); c.anchors.hand = c.anchors.handR; c.anchor('arms', B.chest, 0, -0.1, -0.42); c.anchor('chest', B.chest, 0, 0.1, -0.1); c.anchor('skirt', B.sk2, 0, 0, 0);
  attachHats(c, hb, dy + 0.045, 0.66); { const set = c.setHat; c.setHat = (n) => { set(n); for (const o of hb.children) if (o.isMesh) o.position.z = dz + 0.01; }; }

  // ---------------------------------------------------------- bookkeeping
  const M = bones.map(() => new THREE.Matrix4()), par = HUSH_RIG.map(d => d[1] === null ? -1 : ix[d[1]]);
  const fk = (i) => { bones[i].updateMatrix(); return par[i] < 0 ? M[i].copy(bones[i].matrix) : M[i].multiplyMatrices(M[par[i]], bones[i].matrix); };
  const SPINE = ['root', 'hips', 'spine', 'chest', 'neck', 'nk2', 'nk3'].map(n => ix[n]);
  const rest = (x, y, n) => new THREE.Matrix4().copy(basis(_m, V(x, y, 0).normalize(), n)).transpose();
  const arm = (S, k) => ({ k, sh: ix['sh' + S], el: ix['el' + S], ha: ix['ha' + S], sl: B['sl' + S], pos: V(), f: V(0, -1, 0), n: V(-k, 0, 0), pole: V(k, -1, 0.4), tp: V(), tf: V(), tn: V(), tq: V(), hang: V(0, -1, 0), hv: V(),
    r1: rest(k * (EL[0] - SH[0]), EL[1] - SH[1], V(1, 0, 0)), r2: rest(k * (WR[0] - EL[0]), WR[1] - EL[1], V(1, 0, 0)), r3: rest(0, -1, V(-k, 0, 0)) });
  const AR = arm('R', 1), AL = arm('L', -1), ARMS = [AR, AL];
  B.slL.matrixAutoUpdate = B.slR.matrixAutoUpdate = false;
  const chain = (C, S, p, k) => ({ C, k, back: p === 'b', bones: Array.from({ length: C.n }, (_, i) => B[p + S + i]), n: C.n + 1, x: new Float32Array((C.n + 1) * 3), o: new Float32Array((C.n + 1) * 3), f: new Float32Array((C.n + 1) * 3) });
  const chains = [chain(BACK, 'L', 'b', -1), chain(BACK, 'R', 'b', 1), chain(SIDE, 'L', 's', -1), chain(SIDE, 'R', 's', 1)];

  // where a hand should go: wrist, finger direction, palm direction, elbow direction. fr: 0 model, 1 chest, 2 head. Written for the right hand, mirrored for the left
  function hand(A, fr, x, y, z, fx, fy, fz, nx, ny, nz, qx, qy, qz) {
    const k = A.k; A.tp.set(x * k, y, z); A.tf.set(fx * k, fy, fz).normalize(); A.tn.set(nx * k, ny, nz).normalize(); A.tq.set(qx * k, qy, qz).normalize(); if (!fr) return;
    const m = M[fr === 1 ? ix.chest : ix.head]; if (fr === 2) { A.tp.y += dy; A.tp.z += dz; } A.tp.applyMatrix4(m); A.tf.transformDirection(m); A.tn.transformDirection(m);
  }
  // a hand on somebody's shoulder, wherever that shoulder is this frame: p is a point in the room, off how far that hand has slid back off it (0..1)
  function onto(A, p, off = 0, squeeze = 0) {
    const R = c.root.position, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), dx = p.x - R.x, dz = p.z - R.z, x = dx * cy - dz * sy, z = dx * sy + dz * cy, k = A.k;
    hand(A, 0, x * k + 0.03 + 0.03 * off, p.y - R.y + 0.10 + 0.03 * off - 0.012 * squeeze, z + 0.03 + 0.16 * off, -0.22, -0.62 + 0.4 * off, -0.72, -0.12, -0.75, 0.66, 1, 0.5, 0.5);
  }
  const FL = WR[1] - 0.385; // wrist to the tip of the long finger
  const hushing = (A) => hand(A, 2, 0.052, -0.058 - FL, -0.215, -0.105, 1, 0.0, -1, 0, -0.25, 0.75, -1, 0.35);
  // s.raise: take that many seconds over it. The hands come up in front of her, and the fingers turn over on the way
  let rise = null;
  function lift(q) {
    rise ||= ARMS.map(A => ({ pos: A.pos.clone(), f: A.f.clone(), n: A.n.clone(), pole: A.pole.clone() })); const b = Math.sin(q * PI);
    ARMS.forEach((A, i) => { const R = rise[i], far = 1 - Math.max(0, R.f.dot(A.tf)); A.pos.lerpVectors(R.pos, A.tp, q); A.pos.z -= 0.22 * b * far; A.f.lerpVectors(R.f, A.tf, q); A.f.z -= 0.9 * b * far; A.f.normalize(); A.n.lerpVectors(R.n, A.tn, q).normalize(); A.pole.lerpVectors(R.pole, A.tq, q).normalize(); solve(A, 0); });
  }
  function solve(A, k) { // two bones to a point, elbow toward the pole
    A.pos.lerp(A.tp, k); A.f.lerp(A.tf, k).normalize(); A.n.lerp(A.tn, k).normalize(); A.pole.lerp(A.tq, k).normalize();
    const sh = bones[A.sh], el = bones[A.el], ha = bones[A.ha], pm = M[par[A.sh]];
    _a.copy(sh.position).applyMatrix4(pm); _d.copy(A.pos).sub(_a); const d = clamp(_d.length(), 0.12, (L1 + L2) * 0.9985); _d.normalize();
    const c1 = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), s1 = Math.sqrt(1 - c1 * c1);
    _u.copy(A.pole).addScaledVector(_d, -A.pole.dot(_d)); if (_u.lengthSq() < 1e-5) _u.set(0, 0, 1); _u.normalize();
    _f.copy(_d).multiplyScalar(c1).addScaledVector(_u, s1).normalize();                      // upper arm
    _b.copy(_a).addScaledVector(_f, L1); _d.multiplyScalar(d).add(_a).sub(_b).normalize();   // forearm
    const nx = _u.y * _d.z - _u.z * _d.y, ny = _u.z * _d.x - _u.x * _d.z, nz = _u.x * _d.y - _u.y * _d.x; _u.set(nx, ny, nz).normalize(); // hinge
    _q.setFromRotationMatrix(_m.multiplyMatrices(basis(_m, _f, _u), A.r1)); _q2.setFromRotationMatrix(pm).invert(); sh.quaternion.copy(_q2).multiply(_q); fk(A.sh);
    _q3.setFromRotationMatrix(_m.multiplyMatrices(basis(_m, _d, _u), A.r2)); el.quaternion.copy(_q).invert().multiply(_q3); fk(A.el);
    _q.setFromRotationMatrix(_m.multiplyMatrices(basis(_m, A.f, A.n), A.r3)); ha.quaternion.copy(_q3).invert().multiply(_q); fk(A.ha);
  }
  // three fingers together, then the index, then the thumb; open fans them out
  const FN = { L: ['fiL', 'fmL', 'ftL', 'ixL', 'imL', 'itL', 'thL'], R: ['fiR', 'fmR', 'ftR', 'ixR', 'imR', 'itR', 'thR'] };
  function grip(S, a, b2, d, i0, i1, i2, th = 0.2, open = 0) { const k = S === 'L' ? 1 : -1, n = FN[S]; P.rot(n[0], open * -0.22, 0, k * a); P.rot(n[1], 0, 0, k * b2); P.rot(n[2], 0, 0, k * d); P.rot(n[3], open * 0.30, 0, k * i0); P.rot(n[4], 0, 0, k * i1); P.rot(n[5], 0, 0, k * i2); P.rot(n[6], open * 0.45, 0, k * th); }
  const neck = (a, b2, d, z = 0) => { P.rot('neck', a, 0, z); P.rot('nk2', b2, 0, z * 0.8); P.rot('nk3', d, 0, -z * 0.6); };

  // ---------------------------------------------------------- acting
  let headYaw = 0, headP = 0, headR = 0, lag = null, lid = 0.5, suck = 0, sing = 0, walk = 0, first = true, lastMode = '', clock = 0;
  let lx = 0, lz = 0, vx = 0, vz = 0, wantX = 0, roll = 0, mob = 0, mobV = 0, wind = 0, hWas = 0, rehang = false, pull = 0, px = 0, py = 0, pz = 0, vWx = 0, vWz = 0, spd = 0;
  function act(mode, t, at, s, h) {
    const snap = first, scare = mode === 'lunge' || mode === 'grab', aware = clamp(s.aware ?? 0, 0, 1), hurry = s.hurry ? 1 : 0;
    const br = Math.sin(t * 1.3), rnd = wob(t * 5, 3, 1), tic = twitch(t * 1.7, 0.86, 9, 2);

    walk += c.speed * h * 2.3; const st = Math.sin(walk * PI), go = clamp(c.speed / 1.5, 0, 1), bob = Math.abs(st) * 0.014 * go;
    let hp = -0.1, hy = 0, hr = 0, lids = 0.55, turn = 2.4, k = 0.86, look = 1, doR = 0, doL = 0, w = 0;
    roll = st * 0.055 * go; wantX = -0.03 * go; wind = 0;
    P.begin(); P.mov('hips', st * 0.012 * go, bob, 0); P.rot('hips', 0, 0, st * 0.02 * go); P.mov('neck', -st * 0.01 * go, -bob, 0);
    switch (mode) {
      case 'patrol': // one hand hushes; the other is held out low, the way you lead a small child
        P.rot('spine', -0.05); P.rot('chest', -0.10); neck(-0.42, -0.42, -0.2, 0.06); hy = Math.sin(t * 0.42) * 0.42; hr = 0.05 + 0.03 * br; lids = 0.55 + 0.35 * aware;
        grip('R', 1.45, 1.7, 0.7, 0, 0.02, 0.02, 0.9); grip('L', 0.35 + 0.08 * br, 0.4, 0.2, 0.2, 0.22, 0.1, -0.1, 0.2); doR = doL = 1; break;
      case 'listen': // the head goes over in clicks, a hand opens behind the ear
        w = 0.25 + 0.75 * smooth(0, 0.5, at); P.rot('spine', -0.03 + 0.015 * br, 0.12 + 0.05 * Math.sin(t * 0.5), 0.012 * Math.sin(t * 0.8)); P.rot('chest', -0.05 + 0.02 * br, 0.1, -0.05); neck(-0.3 + 0.02 * br, -0.3, -0.15, -0.16 * w); hp = -0.05; hr = -0.66 * w + tic * 0.07; hy = -0.12; lids = 0.8; turn = 9; look = 0.25;
        grip('R', -0.05, 0.25, 0.2, -0.1, 0.2, 0.12, -0.4, 1); grip('L', 0.1, 0.18, 0.1, 0.05, 0.1, 0.05, -0.2, 0.7); doR = doL = 2; break;
      case 'chase': // folded over like someone running at a falling child
        w = Math.sin(walk * PI + t * 2) * 0.5 + Math.sin(t * 5) * 0.5; P.mov('hips', 0, -0.07, 0.1); P.rot('hips', -0.42); P.rot('spine', -0.42, st * 0.05, 0); P.rot('chest', -0.26, st * 0.08, st * 0.05); neck(0.12, 0.2, 0.25, st * 0.03);
        hp = -0.12; hr = 0.10 * Math.sin(t * 2.1) + tic * 0.32; turn = 7; lids = 0.95; look = 0.8; wantX = -0.26 - hurry * 0.05; wind = 1.9; roll = st * 0.09; k = 0.8;
        grip('R', 0.12 + 0.1 * w, 0.32, 0.22, 0.05 - 0.08 * w, 0.3, 0.2, -0.35, 1); grip('L', 0.12 - 0.1 * w, 0.32, 0.22, 0.05 + 0.08 * w, 0.3, 0.2, -0.35, 1); doR = doL = 3; break;
      case 'reach': // one arm goes on and on
        w = wob(t * 3, 5, 1) * 0.5; P.mov('hips', 0, -0.03, 0.05); P.rot('hips', -0.10, 0.25, 0); P.rot('spine', -0.24, 0.24, 0); P.rot('chest', -0.24, 0.3, 0.06); neck(-0.1, 0.05, 0.1, 0.22); hp = -0.08; hr = 0.42; hy = -0.05; lids = 0.8; turn = 5; wantX = -0.06;
        grip('R', 0.05 + w * 0.4, 0.3 + w * 0.5, 0.2, -0.12, 0.12 + 0.2 * w, 0.08, -0.4, 1); grip('L', 0.7, 0.8, 0.5, 0.5, 0.7, 0.4, 0.3, 0.4); doR = doL = 4; break;
      case 'flinch': { // light: an arm across the eyes, a flat hand against it
        const j = (rnd - 0.5) * 0.12 * Math.exp(-at * 2.2); P.mov('hips', 0, -0.05, 0.13); P.rot('hips', 0.10, 0.2, 0); P.rot('spine', 0.2, 0.18, 0.06 + j); P.rot('chest', 0.12, 0.2, 0.10); neck(0, -0.2, -0.3, 0.12); hp = -0.42; hy = 0.5 + j * 2; hr = 0.22; turn = 12; lids = 0.05; look = 0; wantX = 0.16;
        grip('R', 0.55, 0.75, 0.5, 0.45, 0.65, 0.4, 0.3, 0.3); grip('L', -0.22, 0.12, 0.1, -0.25, 0.1, 0.1, -0.6, 1.4); doR = doL = 5; k = 0.93; break; }
      case 'carry': // a cradle, and the sway that goes with one
        w = Math.sin(t * 1.5); roll = w * 0.03; P.rot('hips', 0.03, 0, w * 0.02); P.rot('spine', -0.06, w * 0.05, w * 0.03); P.rot('chest', -0.12, w * 0.05, w * 0.03); neck(-0.44, -0.5, -0.4, 0.1); hp = -0.72; hr = -0.22 + w * 0.05; hy = 0.18; look = 0; lids = 0.3; turn = 4;
        grip('R', 0.75, 0.6, 0.35, 0.65, 0.55, 0.3, 0.1, 0.2); grip('L', 0.7, 0.55, 0.3, 0.55, 0.45, 0.25, 0.1, 0.3); doR = doL = 6; break;
      case 'still': // straight up, all of it. The arms are simply left there
        P.rot('chest', 0.03); neck(-0.04, -0.06, -0.1); hp = -0.34; look = 0.5; lids = 0.95; grip('R', 0.12, 0.12, 0.08, 0.06, 0.08, 0.05, 0.1); grip('L', 0.12, 0.12, 0.08, 0.06, 0.08, 0.05, 0.1); doR = doL = 7; roll = 0; break;
      case 'stroke': // folds up like a lantern, all the way down, to put one finger on the head of a very small dog
        w = Math.sin(t * 2.6); P.mov('hips', 0, -0.98, 0.2); P.rot('hips', -0.3); P.rot('spine', -0.34); P.rot('chest', -0.3, 0.08, 0.04); neck(-0.3, -0.34, -0.2, 0.12); hp = -0.42; hr = -0.2 + 0.05 * br; hy = 0; look = 0.35; lids = 0.35; turn = 3; roll = 0;
        grip('R', 1.1, 1.3, 0.6, 0.06, 0.12, 0.08, 0.7); grip('L', 0.4, 0.45, 0.25, 0.25, 0.3, 0.15, 0, 0.2); doR = doL = 11; k = 0.9; break;
      case 'peer': // a gap in the wall, and somebody small went into it. Down she goes, face to the hole, two fingers walking in
        w = Math.sin(t * 1.7); { const d = smooth(0, 0.9, at); P.mov('hips', 0, -0.98 * d, 0.8 * d); P.rot('hips', -0.92 * d); P.rot('spine', -0.7 * d); P.rot('chest', -0.3 * d, 0.06, 0.05); neck(0.05 * d, 0.1 * d, 0.2 * d, 0.16 * d); hp = -0.05; hr = -0.5 * d + tic * 0.05; hy = 0.1 * w; look = 0.25; lids = 1; turn = 4; roll = 0; wantX = 0; }
        grip('R', 0.1 + 0.2 * w, 0.3 - 0.2 * w, 0.15, -0.05 - 0.2 * w, 0.2 + 0.2 * w, 0.1, 0.2, 0.7); grip('L', 0.05, 0.1, 0.05, -0.05, 0.08, 0.05, -0.4, 1.2); doR = doL = 12; break;
      case 'count': // you have to give them a head start. Both hands over her eyes, no peeking, and the lips go: one, two
        w = Math.sin(t * PI * 1.4); { const d = smooth(0, 0.8, at), n = Math.pow(Math.max(0, Math.sin(at * PI * 1.4)), 3); P.mov('hips', 0, -0.98, 0.84); P.rot('hips', -0.75); P.rot('spine', -0.62 - 0.02 * n); P.rot('chest', -0.36, 0, 0.02 * w); neck(-0.12, -0.05, 0.05, 0.03 * w); hp = lerp(-0.05, -0.2, d) - 0.05 * n; hr = 0.05 * w; hy = 0; look = 0; lids = 0.05; turn = 4; roll = 0.02 * w; wantX = 0; }
        grip('R', 0.05, 0.1, 0.06, 0.02, 0.08, 0.05, 0.1, 0.35); grip('L', 0.05, 0.1, 0.06, 0.02, 0.08, 0.05, 0.1, 0.35); doR = doL = 13; k = 0.9; break;
      case 'bar': // a door made of a mother. Back to the brass, a hand on each wall. It pulls at her; she looks at you, to see that you are going
        w = wob(t * 7, 5, 1) * 0.03; { const d = smooth(0, 0.4, at), tug = Math.pow(Math.max(0, Math.sin(t * 2.6)), 6); P.mov('hips', w, -0.12 * d, 0.06 * tug); P.rot('hips', -0.06 * d); P.rot('spine', -0.1 * d + 0.1 * tug, 0, w); P.rot('chest', 0.06 * tug, 0, w); neck(-0.18, -0.2 + 0.1 * tug, -0.1, 0.05); hp = -0.22; hr = 0.12 + w; look = 0.7; lids = 0.6; turn = 6; wind = 0.9; roll = w; }
        grip('R', -0.1, 0.15, 0.1, -0.15, 0.1, 0.1, -0.5, 1.3); grip('L', -0.1, 0.15, 0.1, -0.15, 0.1, 0.1, -0.5, 1.3); doR = doL = 14; k = 0.92; break;
      case 'sing': // the head comes up for the first time
        w = br; P.rot('hips', 0.02); P.rot('spine', 0.09 + br * 0.015); P.rot('chest', 0.12 + br * 0.025); neck(0.05, 0.02, 0.02, 0.03 * Math.sin(t * 0.8)); hp = 0.30 + 0.06 * br; hr = 0.10 * Math.sin(t * 0.7); look = 0.25; lids = 0.12; turn = 2; wantX = 0; roll = 0.03 * Math.sin(t * 0.8); wind = 0.35;
        grip('R', 0.2, 0.3, 0.2, 0.05, 0.2, 0.1, -0.3, 0.7); grip('L', 0.2, 0.3, 0.2, 0.05, 0.2, 0.1, -0.3, 0.7); doR = doL = 8; break;
      case 'lunge': { // over you, arms up, everything spread
        const e = at < 0.02 ? 0.6 : 1, j = (rnd - 0.5) * 0.10; P.mov('hips', 0, -0.10 * e, -0.12 * e); P.rot('hips', -0.28 * e); P.rot('spine', -0.34 * e); P.rot('chest', -0.24 * e, 0, j); neck(0.05, 0.14, 0.2, j); hp = -0.18; hr = j * 2.5; turn = 30; lids = 1; look = 0.6; wantX = -0.18; wind = 2.4; k = 0.97;
        grip('R', -0.15, 0.5, 0.45, -0.25, 0.45, 0.35, -0.6, 1.5); grip('L', -0.15, 0.5, 0.45, -0.25, 0.45, 0.35, -0.6, 1.5); doR = doL = 9; break; }
      case 'grab': { // her face stops a hand's breadth from yours and the fingers close in from the sides
        const e = at < 0.02 ? 0.88 : 1, j = (rnd - 0.5) * 0.05; w = smooth(0.2, 0.75, at); P.mov('hips', 0, -0.74 * e, 0.43 * e); P.rot('hips', -0.30 * e); P.rot('spine', -0.35 * e); P.rot('chest', -0.30 * e, 0, j); neck(-0.25, 0, 0.15, 0.06 + j); hp = 0; hr = 0.14 + j * 2 - 0.3 * smooth(0.5, 0.5 + 0.15, at) * smooth(0.42, 0.6, wob(t * 3, 1, 1)); turn = 40; lids = 1; look = 0.5; wantX = -0.2; wind = 1.5; k = 0.97;
        grip('R', -0.05 + w * 0.35, 0.3 + w * 0.45, 0.3, -0.12 + w * 0.3, 0.3 + w * 0.35, 0.3, -0.2, 1.1); grip('L', -0.05 + w * 0.35, 0.3 + w * 0.45, 0.3, -0.12 + w * 0.3, 0.3 + w * 0.35, 0.3, -0.2, 1.1); doR = doL = 10; break; }
      case 'hold': { // THE GRAB. From behind, by both shoulders, folded right over them, her mouth at their ear. They fight, and it goes all the way up her arms
        const H = s.held || {}, e = H.e || 0, o = H.slip || 0, last = H.n > 1 ? 1 : 0, land = smooth(0, 0.16, at), jolt = smooth(0, 0.07, at) * smooth(0.34, 0.12, at), sh = (rnd - 0.5) * (0.05 + 0.13 * e), a = Math.sin(pull += h * (9 + 7 * e)) * (0.25 + 0.75 * e) /* a count of its own: how hard they pull may change, her place in the swing may not */, low = H.R ? clamp(1.3 - (H.R.y - c.root.position.y), -0.1, 0.45) : 0, near = last ? smooth(0.2, 1.5, at) : 0.55 * smooth(0.25, 0.9, at) * (1 - 0.8 * e);
        P.mov('hips', 0.03 * a, -0.36 - low * 0.9 - 0.13 * near + 0.05 * o, lerp(0.34, 0.2, o) + 0.10 * jolt); P.rot('hips', -0.34 - 0.10 * o + 0.14 * jolt, 0.05 * a, 0.03 * a); P.rot('spine', -0.42 - 0.12 * o + 0.10 * jolt, 0.09 * a, 0.05 * a + sh * 0.4); P.rot('chest', -0.30 - 0.06 * o, 0.10 * a, 0.07 * a + sh);
        neck(0.05 - 0.22 * near + 0.18 * e, 0.12 - 0.22 * near + 0.1 * e, 0.22 - 0.1 * near, -0.26 * near + 0.10 * a); hp = -0.18 - 0.1 * near + 0.16 * e + sh; hy = 0.35 * near; hr = -0.42 * near + 0.14 * a + sh * 2; look = 0; turn = 16; lids = last ? 0.55 + 0.4 * e : 1; wantX = -0.14; wind = 0.25 + 0.5 * e; roll = 0.05 * a; k = lerp(0.8, 1, land);
        const q = 0.25 + 0.5 * land - 0.25 * o; grip('R', 0.12 + 0.5 * q, 0.35 + 0.6 * q, 0.35, 0.05 + 0.5 * q, 0.35 + 0.5 * q, 0.3, 0.2 + 0.4 * q, 0.7 + 0.5 * o); grip('L', 0.12 + 0.5 * q, 0.35 + 0.6 * q, 0.35, 0.05 + 0.5 * q, 0.35 + 0.5 * q, 0.3, 0.2 + 0.4 * q, 0.7 + 0.5 * o); doR = doL = H.R ? 15 : 3; break; }
      case 'reel': { // torn out of her hands. They fly open; she goes back a step, looks at what is not in them any more, and then her head comes up
        const T1 = Math.max(0.7, s.rl || 2), f = smooth(0, 0.10, at) * smooth(0.72, 0.24, at), up = smooth(T1 - 0.55, T1 - 0.02, at), b = smooth(0.28, 0.95, at) * (1 - up), j = (rnd - 0.5) * 0.10 * f; w = b;
        P.mov('hips', 0, -0.05 - 0.30 * b, 0.16 * f + 0.06 * b); P.rot('hips', 0.24 * f - 0.26 * b - 0.25 * up, 0.12 * f, 0.05 * Math.sin(t * 2.2) * b); P.rot('spine', 0.34 * f - 0.36 * b - 0.3 * up, 0, j); P.rot('chest', 0.26 * f - 0.24 * b - 0.2 * up, 0, 0.05 * Math.sin(t * 2.7) * b + j);
        neck(0.24 * f - 0.36 * b, 0.26 * f - 0.34 * b, 0.2 * f - 0.2 * b, 0.1 * b); hp = 0.35 * f - 0.62 * b - 0.05 * up; hr = -0.35 * f + 0.22 * Math.sin(t * 1.9) * b + tic * 0.3 * up; look = up * 0.9; turn = 14; lids = lerp(0.95, 0.3, b); wantX = 0.22 * f; wind = 1.6 * f; mobV += f * h * 6; k = f > 0.3 ? 0.95 : up > 0.4 ? lerp(0.12, 0.7, smooth(0.4, 0.8, up)) : b > 0.5 ? lerp(0.12, 0.7, smooth(0.5, 0.95, b)) : 0.7; /* the hands set off softly */
        const o = 1 - 0.75 * b; for (const S of ['R', 'L']) grip(S, -0.1 + 0.25 * b, 0.12 + 0.3 * b, 0.12, -0.15 + 0.2 * b, 0.12 + 0.2 * b, 0.1, -0.4, 1.4 * o); doR = doL = b > 0.5 ? 17 : up > 0.4 ? 3 : 16; break; }
      default: // idle: she waits, and sways a little, as you would with a baby on your hip
        P.mov('hips', 0.012 * br, 0, 0); P.rot('spine', -0.04, 0, 0.02 * br); P.rot('chest', -0.07, 0, -0.03 * br); neck(-0.36, -0.40, -0.24, 0.10); hp = -0.12; hr = 0.13 + tic * 0.12; hy = Math.sin(t * 0.33) * 0.3; lids = 0.55 + 0.35 * aware;
        grip('R', 1.45, 1.7, 0.7, 0, 0.02, 0.02, 0.9); grip('L', 0.16, 0.22, 0.12, 0.1, 0.14, 0.1, 0.05, 0.3); doR = 1; doL = 7;
    }
    // expression
    const f = c.forcedFace; if (f === 'scare' || f === 'open') lids = 1; else if (f === 'asleep' || f === 'sing') lids = 0.05; else if (!scare && hash(Math.floor(t * 0.9), 7, 7) > 0.72 && (t * 0.9) % 1 < 0.14) lids = 0.05;
    lid = snap ? lids : lerp(lid, lids, scare ? 1 : 0.7);
    suck += ((mode === 'grab' ? 1 : mode === 'lunge' ? 0.85 : f === 'scare' ? 0.9 : 0) - suck) * (scare || f === 'scare' ? 0.92 : 0.5); if (suck < 0.01) suck = 0;
    sing += ((mode === 'sing' || f === 'sing' ? 1 : 0) - sing) * (1 - Math.exp(-h * 2.4)); const mouth = smooth(0.35, 0.8, sing) * (0.72 + 0.34 * Math.abs(Math.sin(t * 1.9)) + 0.1 * rnd);
    P.scale('stT', sing > 0.3 ? 0.001 : 1); P.scale('stL', sing > 0.3 ? 1 : 0.001); P.scale('mouth', Math.max(0.001, mouth)); P.rot('ldL', lerp(-0.62, 0.62, lid), 0, 0); P.rot('ldR', lerp(-0.62, 0.62, lid), 0, 0);
    // looking: the eyes arrive first, the head last
    const la = c.lookAngles(s, 2.35); if (la && look > 0) { hy = hy * 0.15 + clamp(la[0], -1.25, 1.25) * look; hp = hp * 0.4 + clamp(la[1], -0.75, 0.4) * look; }
    if (lag === null) lag = c.yaw; const dyaw = Math.atan2(Math.sin(c.yaw - lag), Math.cos(c.yaw - lag)), rem = Math.exp(-h * 3.2); lag += dyaw * (1 - rem); const behind = clamp(-dyaw * rem, -0.95, 0.95);
    const kk = snap ? 1 : 1 - Math.exp(-h * turn); headYaw += (clamp(hy + behind, -1.35, 1.35) - headYaw) * kk; headP += (hp - headP) * (snap ? 1 : Math.max(kk, ease(0.5, h))); headR += (hr - headR) * (snap ? 1 : ease(0.8, h));
    P.rot('neck', 0, headYaw * 0.25, 0); P.rot('nk2', 0, headYaw * 0.2, 0);
    const ey = clamp((la ? la[0] : 0) - headYaw, -0.5, 0.5), ep = clamp((la ? la[1] : 0) - headP, -0.35, 0.35); P.rot('eyL', ep, ey, 0); P.rot('eyR', ep, ey, 0); P.rot('ndl', clamp(-headP, -0.25, 0.8), 0, -headR * 0.8);
    P.apply(h, mode, snap || scare && at < 0.02); rehang = scare && at < 0.02;
    // the head is set level with the room, not with the neck
    for (const i of SPINE) fk(i); _q.setFromRotationMatrix(M[ix.nk3]).invert(); hb.quaternion.copy(_q).multiply(_q2.setFromEuler(_e.set(headP, headYaw, headR, 'YXZ'))); fk(ix.head);
    if (doR === 15) { const H = s.held, o = H.slip || 0, q = H.e || 0; onto(AR, H.R, o * (0.45 + 0.55 * Math.max(0, Math.sin(t * 7))), q); onto(AL, H.L, o * (0.45 + 0.55 * Math.max(0, -Math.sin(t * 7))), q); }
    if (doR >= 16) for (const A of ARMS) if (doR === 16) hand(A, 0, 0.98, 1.98, -0.42, 0.55, 0.75, -0.35, -0.2, -0.1, -1, 0.7, -0.8, 0.4); else hand(A, 0, 0.17, 1.12 + 0.02 * Math.sin(t * 5 + A.k), -0.66, -0.12, 0.12, -1, -0.1, 1, 0.1, 1, -0.45, 0.2);
    switch (doR) {
      case 1: hushing(AR); break;
      case 2: hand(AR, 2, 0.235, -0.08, 0.05, 0.06, 1, 0.22, -0.25, 0.1, -1, 1, -0.5, 0.3); break;
      case 3: hand(AR, 0, 0.60 + 0.03 * w, 1.13 + 0.08 * w, -1.02, 0.30, -0.16, -0.95, -0.55, 0.78, -0.1, 1, 0.1, 0.35); break;
      case 4: hand(AR, 0, 0.02, 1.52 + 0.02 * w, -1.42, 0.0, -0.10, -1, -0.15, -1, 0, 0.8, -0.8, 0.2); break;
      case 5: hand(AR, 2, 0.17, 0.05, -0.27, -0.95, 0.30, 0.05, 0.1, 0.1, -1, 0.9, 0.35, -0.5); break;
      case 6: hand(AR, 1, 0.10, -0.12, -0.36, -0.95, 0.12, -0.30, -0.1, 1, 0.25, 1, -0.55, 0.1); break;
      case 7: hand(AR, 0, 0.235, 0.86, 0, 0.02, -1, -0.03, -1, 0, 0.05, 0.6, 0, 1); break;
      case 8: hand(AR, 1, 0.52, -0.02 + 0.03 * w, -0.40, 0.55, 0.45, -0.72, -0.25, 0.95, 0.1, 0.7, -1, 0.3); break;
      case 9: hand(AR, 0, 0.56, 1.92, -0.72, 0.10, 0.62, -0.78, -0.35, -0.5, -0.8, 1, 0.3, 0.3); break;
      case 10: hand(AR, 0, 0.35 - 0.06 * w, 1.42, -0.74, -0.16 - 0.2 * w, 0.42, -0.9, -0.95, 0, 0.35, 1, -0.2, 0.3); break;
      case 12: hand(AR, 0, 0.1, 0.62, -0.62 - 0.05 * w, -0.12, -0.12, -1, -0.2, -1, 0.1, 1, 0.3, 0.2); break;
      case 13: hand(AR, 2, 0.085, -0.27, -0.2, -0.12, 1, 0.04, -0.1, 0.05, 1, 1, -0.9, -0.1); break;
      case 14: hand(AR, 0, 0.98, 1.98 + w, -0.12, 0.35, 0.9, -0.2, 1, -0.3, -0.1, 0.4, -1, 0.3); break;
      case 11: hand(AR, 0, 0.03, 0.62 + 0.02 * w, -0.86 - 0.05 * w, -0.04, -0.72, -0.7, -0.1, -0.7, 0.7, 1, 0.3, 0.2); break;
    }
    switch (doL) {
      case 1: hand(AL, 0, 0.36, 0.93 + 0.012 * br, -0.20, 0.32, -0.80, -0.50, -0.55, 0, 0.85, 0.7, 0.1, 0.8); break;
      case 2: hand(AL, 0, 0.44, 1.02, -0.10, 0.42, -0.88, -0.12, 0.1, -0.2, 1, 0.8, 0.2, 0.7); break;
      case 3: hand(AL, 0, 0.60 + 0.03 * w, 1.13 - 0.08 * w, -1.02, 0.30, -0.16, -0.95, -0.55, 0.78, -0.1, 1, 0.1, 0.35); break;
      case 4: hand(AL, 0, 0.46, 1.55, 0.16, 0.12, 0.95, -0.25, -0.5, 0, -0.85, 1, -0.5, 0.5); break;
      case 5: hand(AL, 0, 0.42, 1.80, -0.74, 0.12, 0.93, 0.25, -0.05, 0.25, -1, 0.9, -0.6, 0.2); break;
      case 6: hand(AL, 1, 0.16, 0.0, -0.37, -0.90, 0.16, -0.32, -0.2, 0.85, 0.5, 1, -0.6, 0.1); break;
      case 7: hand(AL, 0, 0.235, 0.86, 0, 0.02, -1, -0.03, -1, 0, 0.05, 0.6, 0, 1); break;
      case 8: hand(AL, 1, 0.52, -0.02 + 0.03 * w, -0.40, 0.55, 0.45, -0.72, -0.25, 0.95, 0.1, 0.7, -1, 0.3); break;
      case 9: hand(AL, 0, 0.62, 2.02, -0.60, 0.16, 0.66, -0.72, -0.35, -0.5, -0.8, 1, 0.3, 0.3); break;
      case 10: hand(AL, 0, 0.36 - 0.08 * w, 1.50, -0.72, -0.16 - 0.2 * w, 0.42, -0.9, -0.95, 0, 0.35, 1, -0.2, 0.3); break;
      case 12: hand(AL, 0, 0.42, 0.2, -0.62, 0.1, -0.5, -0.9, -0.1, -0.8, 0.5, 1, 0.2, 0.4); break;
      case 13: hand(AL, 2, 0.085, -0.27, -0.21, -0.1, 1, 0.04, -0.1, 0.05, 1, 1, -0.9, -0.1); break;
      case 14: hand(AL, 0, 0.98, 2.06 - w, -0.1, 0.35, 0.9, -0.2, 1, -0.3, -0.1, 0.4, -1, 0.3); break;
      case 11: hand(AL, 0, 0.3, 0.42, -0.42, -0.35, -0.75, -0.5, -0.4, 0.2, 0.9, 1, -0.1, 0.5); break;
    }
    const kf = snap ? 1 : ease(k, h); if (s.raise && at < s.raise && !snap) lift(smooth(0, 1, at / s.raise)); else { rise = null; solve(AR, kf); solve(AL, kf); } skirt();
    mat.userData.u.uSuck.value = fm.userData.u.uSuck.value = suck; glow.visible = sing > 0.03; glow.material.opacity = 0.16 * sing;
  }
  // the crinoline keeps itself upright whatever the hips do, and folds up like a paper lantern when she sinks
  function skirt() {
    const drop = rig.rest.hips.y - B.hips.position.y; _q.setFromRotationMatrix(M[ix.hips]).invert(); const yaw = _e.setFromRotationMatrix(M[ix.hips], 'YXZ').y;
    const f = clamp(1 - drop / 1.24, 0.3, 1.1); B.sk1.scale.set(1 + (1 - f) * 0.2, f, 1 + (1 - f) * 0.2); B.sk1.quaternion.copy(_q).multiply(_q2.setFromEuler(_e.set(lx * 0.8, yaw * 0.4, lz * 0.8 + roll * 0.4, 'YXZ'))); fk(ix.sk1);
    B.sk2.quaternion.setFromEuler(_e.set(lx * 0.3, 0, lz * 0.4 - roll * 1.1, 'YXZ')); fk(ix.sk2);
    B.sk3.quaternion.setFromEuler(_e.set(-lx * 0.5, 0, lz * 0.3 + roll * 1.5, 'YXZ')); fk(ix.sk3);
    B.mob.rotation.set(-lx * 0.8 + mob * 0.6, mob * 1.4, -lz * 0.8 + mob * 0.5);
  }

  // ---------------------------------------------------------- hair and cloth
  function settle(h, t) {
    const R = c.root.position, cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), h2 = h * h, drag1 = h > 0 ? h / (hWas || h) : 1; if (h > 0) hWas = h; // hair keeps its speed when the frame rate changes. Body frame -> world: x cos + z sin, z cos - x sin
    if (h > 0) { // the skirt swings behind her, then past the middle
      vx += ((wantX - lx) * 60 - vx * 7) * h; vz += (-lz * 60 - vz * 7) * h; lx = clamp(lx + vx * h, -0.4, 0.3); lz = clamp(lz + vz * h, -0.2, 0.2);
      mobV += (-mob * 9 - mobV * 0.5 + (wob(t * 1.5, 1, 8) - 0.5) * 3 + vx * 3) * h; mob = clamp(mob + mobV * h, -0.5, 0.5); }
    skirt();
    const ws = wind + Math.max(0, spd - Math.hypot(vWx, vWz)) * 0.6, wx = sy * ws, wz = cy * ws, hz = B.hips.position.z, nm = M[ix.neck].elements, ny = nm[13], nz = nm[14];
    const sq = smooth(0.35, 0.9, rig.rest.hips.y - B.hips.position.y), calm = 1 - 0.8 * sq; // on her knees three metres of hair lie in a heap: a heap does not swing, or it would twitch
    for (const q of chains) {
      const { x, o, n, C } = q; _a.set(q.k * C.x, C.y - rig.rest.head.y, C.z - rig.rest.head.z).applyMatrix4(M[ix.head]);
      const X0 = R.x + _a.x * cy + _a.z * sy, Y0 = R.y + _a.y, Z0 = R.z - _a.x * sy + _a.z * cy;
      if (first) for (let i = 0; i < n; i++) { const l = 0.02 * i + Math.max(0, i * C.L - _a.y), j = i * 3; x[j] = o[j] = X0 + sy * l; x[j + 1] = o[j + 1] = Math.max(R.y + 0.04, Y0 - i * C.L); x[j + 2] = o[j + 2] = Z0 + cy * l; }
      else if (rehang) for (let i = n - 1; i >= 0; i--) { const j = i * 3; x[j] = o[j] = x[j] + X0 - x[0]; x[j + 1] = o[j + 1] = Math.max(R.y + 0.04, x[j + 1] + Y0 - x[1]); x[j + 2] = o[j + 2] = x[j + 2] + Z0 - x[2]; }
      x[0] = X0; x[1] = Y0; x[2] = Z0;
      if (h > 0) for (let i = 1; i < n; i++) { const j = i * 3, low = calm * drag1 * (x[j + 1] < R.y + 0.09 ? 0.15 ** (h * 12) : 0.8 ** (h * 12)), dx = (x[j] - o[j]) * low, dy2 = (x[j + 1] - o[j + 1]) * calm * drag1 * 0.8 ** (h * 12), dz2 = (x[j + 2] - o[j + 2]) * low, g = (0.6 + 0.4 * i / n) * h2 * 5.5; o[j] = x[j]; o[j + 1] = x[j + 1]; o[j + 2] = x[j + 2];
        x[j] += dx + wx * g; x[j + 1] += dy2 - 9.8 * h2 + (sing > 0.1 ? Math.sin(t * 1.7 + i + q.k) * 1.4 * h2 : 0); x[j + 2] += dz2 + wz * g; }
      for (let it = 0; it < 5; it++) for (let i = 1; i < n; i++) { const j = i * 3, p = j - 3, dx = x[j] - x[p], dy2 = x[j + 1] - x[p + 1], dz2 = x[j + 2] - x[p + 2], l = Math.hypot(dx, dy2, dz2) || 1e-4, f = (l - C.L) / l, wp = i === 1 || it === 4 ? 0 : 0.42, wq = 1 - wp;
        x[p] += dx * f * wp; x[p + 1] += dy2 * f * wp; x[p + 2] += dz2 * f * wp; x[j] -= dx * f * wq; x[j + 1] -= dy2 * f * wq; x[j + 2] -= dz2 * f * wq;
        if (x[j + 1] < R.y + 0.035) x[j + 1] = R.y + 0.035;
        // keep it outside the skirt and off her back
        let bx = (x[j] - R.x) * cy - (x[j + 2] - R.z) * sy, bz = (x[j] - R.x) * sy + (x[j + 2] - R.z) * cy; const by = x[j + 1] - R.y;
        if (by < 1.32) { prof(by); const oz = _pr[1] + hz * 0.5, dd = bz - oz, rr = Math.hypot(bx, dd) || 1e-4, m = _pr[0] + 0.07; if (rr < m) { if (q.back && dd < 0) bz = oz + m; else { bx *= m / rr; bz = oz + dd * m / rr; } } }
        else if (q.back && by < ny + 0.03) bz = Math.max(bz, lerp(hz, nz, clamp((by - 1.3) / Math.max(0.1, ny - 1.3), 0, 1)) + 0.19);
        x[j] = R.x + bx * cy + bz * sy; x[j + 2] = R.z - bx * sy + bz * cy; }
      const f = q.f, kf = first || rehang || h <= 0 ? 1 : 1 - Math.exp(-h * lerp(20, 5, sq)); // drawn a breath behind the sums, so a lock that slips off her shoulder falls and does not jump
      for (let i = 0; i < n; i++) { const j = i * 3, dx = x[j] - R.x, dz2 = x[j + 2] - R.z, kk = i ? kf * (kf < 1 ? Math.min(1, 7 * h / (1e-6 + kf * Math.hypot(dx * cy - dz2 * sy - f[j], x[j + 1] - R.y - f[j + 1], dx * sy + dz2 * cy - f[j + 2]))) : 1) : 1; /* never faster than hair can fall */ f[j] += (dx * cy - dz2 * sy - f[j]) * kk; f[j + 1] += (x[j + 1] - R.y - f[j + 1]) * kk; f[j + 2] += (dx * sy + dz2 * cy - f[j + 2]) * kk; }
      for (let i = 0; i < C.n; i++) { const j = i * 3, bn = q.bones[i]; bn.position.set(f[j], f[j + 1], f[j + 2]); _d.set(f[j + 3] - f[j], f[j + 4] - f[j + 1], f[j + 5] - f[j + 2]).normalize(); bn.quaternion.setFromUnitVectors(_DOWN, _d); }
    }
    rehang = false;
    for (const A of ARMS) { // tatters: a frame made of the forearm and of whatever down is
      const e = M[A.el], E = e.elements; _f.set(E[4], E[5], E[6]).normalize(); _u.set(E[8], E[9], E[10]).normalize();
      _d.set(0, -1, clamp(ws * 0.22 + spd * 0.10, 0, 0.8) + 0.03 * Math.sin(t * 5 + A.k)).addScaledVector(_u, 0.22).normalize();
      if (first) A.hang.copy(_d); else if (h > 0) { A.hv.addScaledVector(_c.copy(_d).sub(A.hang), 70 * h).multiplyScalar(Math.exp(-9 * h)); A.hang.addScaledVector(A.hv, h).normalize(); }
      _a.set(A.k * (0.21 - EL[0]), 1.15 - EL[1], 0).applyMatrix4(e); _c.crossVectors(_f, A.hang); if (_c.lengthSq() < 0.02) _c.set(E[0], E[1], E[2]); _c.normalize();
      A.sl.matrix.makeBasis(_c, _f, A.hang).setPosition(_a); A.sl.matrixWorldNeedsUpdate = true; }
    const drag = clamp(spd * 0.05 + wind * 0.05, 0, 0.32); mat.userData.u.uDrag.value.set(Math.sin(t * 2.2) * 0.02, drag * 0.25, drag); cm?.userData.u.uDrag.value.copy(mat.userData.u.uDrag.value); clock = t;
  }

  const face0 = c.setFace.bind(c); c.setFace = (n) => { face0(n); if (n === 'auto') c.forcedFace = null; };
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); if (!c.placed) { first = true; lag = null; }
    c.place(dt, s); const mode = s.mode && MODES.includes(s.mode) ? s.mode : s.anim && MODES.includes(s.anim) ? s.anim : 'patrol'; c.tick(mode, dt);
    const R = c.root.position; if (first) { px = R.x; py = R.y; pz = R.z; }
    let mx = R.x - px, mz = R.z - pz; const my = R.y - py;
    if (Math.hypot(mx, mz) > 1.2 || Math.abs(my) > 1.2) { for (const q of chains) for (let i = 0; i < q.n * 3; i += 3) { q.x[i] += mx; q.o[i] += mx; q.x[i + 1] += my; q.o[i + 1] += my; q.x[i + 2] += mz; q.o[i + 2] += mz; } mx = mz = 0; }
    px = R.x; py = R.y; pz = R.z; if (dt > 0) { const e = Math.min(1, dt * 8); vWx += (mx / dt - vWx) * e; vWz += (mz / dt - vWz) * e; }
    spd = Math.min(8, s.speed ?? Math.hypot(vWx, vWz)); c.speed = first ? spd : lerp(c.speed, spd, Math.min(1, dt * 6));
    lastMode = mode; act(mode, c.time, c.animT, s, first ? POSE : dt);
    if (first) { settle(0, c.time); first = false; for (let i = 0; i < 14; i++) settle(SETTLE, c.time); } else settle(dt, c.time);
    c.light(s, dt); mat.userData.u.uTime.value = fm.userData.u.uTime.value = clock; if (cm) cm.userData.u.uTime.value = clock;
  };
  c.rig = rig; c.poser = P; return c;
}
