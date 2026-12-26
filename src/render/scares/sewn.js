// THE HUSH from ten centimetres: the same woman as characters/hush.js, carved again at six times the size.
// A cracked, hand-painted mask, sockets cut deep round two glass eyes, black yarn hair, and no mouth: seven small neat
// cross-stitches where it was. She is not biting. She is trying to say something, and the thread is all that stops her.
// Sculpted in metres from the centre of the head, then scaled so half her face is 1 unit. Same landmarks as hush.js.
import { at as onSheet, hushPics, tri } from '../characters/hush_cloth.js';
import { THREE, V, clamp, lerp, smooth, seeded, surface, blob, tube, TAU, PI, K, heroMesh, herHand, once, makeCanvas, kept } from './kit.js';

const M = 1 / 0.226, RX = 0.15, RY = 0.226, RZ = 0.158, EX = 0.061, EYY = 0.016, MY = -0.128, GAP = 0.017, NS = 7, L0 = 0.0125, W0 = 0.0064, SX = i => -0.051 + i * GAP;
const gs = (x, w) => Math.exp(-(x / w) * (x / w));
const eyeD = (x, y) => { const X = Math.abs(x) - EX, Y = y - EYY; return Math.hypot((X * 0.96 - Y * 0.28) / 0.045, (X * 0.28 + Y * 0.96) / 0.037); };
const CHIP = [0.092, 0.128], chipD = (x, y) => Math.hypot((x - CHIP[0]) / 0.034, (y - CHIP[1]) / 0.028) + 0.35 * Math.sin(Math.atan2(y - CHIP[1], CHIP[0] - x) * 3 + 1) + 0.18 * Math.sin(Math.atan2(y - CHIP[1], CHIP[0] - x) * 7);
function relief(x, y) {
  const ax = Math.abs(x), e = eyeD(x, y); let d = 0;
  d -= 0.052 * (1 - smooth(0.62, 1.1, e)); d += 0.007 * gs(e - 1.22, 0.2);
  d += 0.018 * gs(ax - 0.05, 0.04) * gs(y - (0.071 - 0.34 * (ax - 0.045)), 0.013);
  d += (0.012 * smooth(0.075, 0.02, y) + 0.042 * smooth(0.045, -0.04, y)) * (1 - smooth(-0.045, -0.072, y)) * gs(x, lerp(0.0105, 0.0175, smooth(0.03, -0.045, y)));
  d += 0.010 * gs(ax - 0.017, 0.008) * gs(y + 0.05, 0.011) - 0.008 * gs(ax - 0.0125, 0.005) * gs(y + 0.064, 0.005);
  d += 0.017 * gs(ax - 0.092, 0.03) * gs(y + 0.03 + (ax - 0.09) * 0.2, 0.02) - 0.021 * gs(ax - 0.082, 0.03) * gs(y + 0.105, 0.042);
  d += 0.016 * gs(x, 0.03) * gs(y + 0.2, 0.022) + 0.010 * gs(x, 0.055) * gs(y - MY, 0.034) - 0.007 * gs(ax - 0.12, 0.025) * gs(y - 0.075, 0.04);
  if (x > 0) d -= 0.034 * (1 - smooth(0.75, 1.05, chipD(x, y)));
  return d;
}
function headPoint(a, y, cut = 1) {
  const yn = clamp(y / RY, -0.999, 0.999), c = Math.pow(1 - yn * yn, 0.46), t = clamp(-(y + 0.01) / 0.215, 0, 1);
  const x = RX * c * Math.sin(a) * (1 - 0.44 * Math.pow(t, 1.5)), z = RZ * c * Math.cos(a) * (1 - 0.1 * t * t);
  return [x, y, z + (cut ? relief(x, y) * smooth(-0.1, 0.55, Math.cos(a)) * smooth(0, 0.25, c) : 0)];
}
const faceZ = (x, y) => { let a = 0; for (let i = 0; i < 9; i++) { const p = headPoint(a, y); a += clamp((x - p[0]) / 0.12, -0.4, 0.4); } return headPoint(a, y)[2]; };
const cdf = (n, lo, hi, f) => { const N = 600, s = [0]; for (let i = 1; i <= N; i++) s.push(s[i - 1] + f(lerp(lo, hi, (i - 0.5) / N))); return Array.from({ length: n + 1 }, (_, j) => { const w = j / n * s[N]; let i = 1; while (i < N && s[i] < w) i++; return lerp(lo, hi, (i - 1 + (w - s[i - 1]) / (s[i] - s[i - 1])) / N); }); };
// She pulls. The seam splits in the middle, the corners stay sewn, the cheeks go in after it.
const HALF = 0.0575, lens = x => Math.sqrt(Math.max(0, 1 - (x / HALF) ** 2));
function strain(p, m) {
  let [x, y, z] = p; m *= smooth(-0.05, 0.04, z); if (!m) return p; const Y = y - MY, w = smooth(-0.045, -0.12, y), h = lens(x), split = smooth(0.006, -0.012, Y), k = lerp(1, h, smooth(-0.195, -0.15, y));
  y += m * (-0.004 * w + 0.007 * h * w * (1 - split) - 0.046 * split * k + 0.010 * gs(Math.abs(x) - 0.03, 0.03) * gs(y - 0.08, 0.03)); z += m * (0.010 * w - 0.012 * gs(Math.abs(x) - 0.078, 0.03) * gs(Y + 0.005, 0.05)); x *= 1 - 0.22 * m * w * gs(Y, 0.06); return [x, y, z];
}
const sc = p => [p[0] * M, p[1] * M, p[2] * M];

// skin: the face painted from her picture (hush_cloth.js). It has its own shading, cheeks, brows and tears, so only the sharp things are drawn over it
function faceMap(skin) {
  const W = 768, H = 1056, q = W / 512, c = makeCanvas(W, H), g = c.getContext('2d'), R = seeded(1926), S = W / 0.36, sy = H / 0.5;
  const X = x => (x / 0.36 + 0.5) * W, Y = y => (0.5 - y / 0.5) * H; g.lineCap = g.lineJoin = 'round';
  g.fillStyle = '#cfccc2'; g.fillRect(0, 0, W, H); if (skin) { g.save(); g.translate(W, H); g.scale(-1, -1); g.imageSmoothingQuality = 'high'; g.drawImage(skin, 0, 0, W, H); g.restore(); skin.close(); } // stored upside down, and she faces the other way here
  if (!skin) for (let i = 0; i < 700; i++) { const x = (R() - 0.5) * 0.36, y = (R() - 0.5) * 0.5, v = R(); g.strokeStyle = v < 0.45 ? `rgba(230,224,208,${0.05 + R() * 0.13})` : v < 0.8 ? `rgba(168,162,150,${0.03 + R() * 0.08})` : `rgba(120,104,92,${0.03 + R() * 0.07})`; g.lineWidth = (2 + R() * 13) * q; g.beginPath(); g.moveTo(X(x), Y(y)); g.quadraticCurveTo(X(x * 1.12), Y(y - 0.02), X(x + (R() - 0.5) * 0.01), Y(y - 0.025 - R() * 0.05)); g.stroke(); }
  const wash = (x, y, rx, ry, rgb, a, hard = 0) => { g.save(); g.translate(X(x), Y(y)); g.scale(rx * S, ry * sy); const k = g.createRadialGradient(0, 0, hard, 0, 0, 1); k.addColorStop(0, `rgba(${rgb},${a})`); k.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = k; g.fillRect(-1, -1, 2, 2); g.restore(); };
  if (skin) for (const d of [-1, 1]) wash(d * 0.064, 0.013, 0.06, 0.05, '9,8,16', 1, 0.7); // the sockets go right to the edge: she has glass eyes of her own here
  const line = (pts, w, style) => { g.strokeStyle = style; for (let i = 1; i < pts.length; i++) { g.lineWidth = w * q * (pts[i][2] ?? 1); g.beginPath(); g.moveTo(X(pts[i - 1][0]), Y(pts[i - 1][1])); g.lineTo(X(pts[i][0]), Y(pts[i][1])); g.stroke(); } };
  if (!skin) for (const d of [-1, 1]) {
    wash(d * 0.09, -0.045, 0.036, 0.026, '152,70,76', 0.66); wash(d * 0.088, -0.112, 0.04, 0.07, '112,102,96', 0.34); wash(d * 0.145, 0.05, 0.045, 0.2, '70,64,66', 0.45);
    wash(d * EX, EYY, 0.078, 0.066, '40,36,52', 0.85); wash(d * 0.062, 0.012, 0.056, 0.048, '7,7,15', 1, 0.68);
    for (let i = 0; i < 46; i++) { const a = R() * TAU, r = 0.9 + R() * 0.4; g.strokeStyle = `rgba(14,15,30,${0.2 + R() * 0.5})`; g.lineWidth = (1 + R() * 3.4) * q; const x = d * EX + Math.cos(a) * 0.045 * r, y = 0.014 + Math.sin(a) * 0.037 * r; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + Math.cos(a) * 0.016 * R()), Y(y + Math.sin(a) * 0.014 * R() - 0.004)); g.stroke(); }
    line(Array.from({ length: 32 }, (_, i) => { const t = i / 31; return [d * (0.023 + t * 0.078), 0.101 - 0.023 * t - 0.028 * t * t, (0.35 + 0.65 * Math.sin(PI * Math.pow(t, 0.55))) * (i % 9 === 6 ? 0.35 : 1)]; }), 4.6, 'rgba(26,24,38,0.88)');
    wash(d * 0.0165, -0.063, 0.008, 0.006, '44,38,52', 0.8, 0.25);
  }
  if (!skin) wash(0, -0.075, 0.026, 0.011, '90,80,80', 0.45); if (!skin) wash(0, 0.225, 0.2, 0.06, '60,54,58', 0.5);
  const tear = (x, y, len, w) => { const p = []; let u = x; for (let i = 0; i <= 20; i++) { u += (R() - 0.5) * 0.0014 + x * 0.004; p.push([u, y - len * i / 20, 1 - 0.55 * i / 20]); } line(p, w, 'rgba(18,19,36,0.86)'); wash(p[20][0], y - len, w * 0.0009, w * 0.0014, '14,15,30', 1, 0.6); };
  if (!skin) { tear(-0.052, -0.02, 0.125, 4.2); tear(-0.076, -0.018, 0.05, 3); tear(0.05, -0.02, 0.075, 3.8); tear(0.068, -0.02, 0.16, 4.4); }
  else for (const [x, u, y, w] of [[0.0787, 0.072, -0.18, 4.2], [0.0585, 0.0563, -0.09, 3.6], [-0.0464, -0.0531, -0.114, 3.8], [-0.0743, -0.0891, -0.0545, 3]]) { line(Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [lerp(x, u, t) + 0.0008 * Math.sin(i * 2.3), lerp(-0.018, y, t), 1 - 0.5 * t]; }), w, 'rgba(18,17,30,0.8)'); wash(u, y, w * 0.0009, w * 0.0014, '14,15,30', 1, 0.6); } // the picture's own tears, sharp again
  const seam = []; for (let i = 0; i <= 40; i++) seam.push([0.0025 + Math.sin(i * 1.7) * 0.0007, 0.24 - i * 0.0115]); g.save(); g.translate(3, 0); line(seam, 2, 'rgba(240,236,224,0.5)'); g.restore(); line(seam, 1.8, 'rgba(50,46,60,0.62)');
  for (let i = 0; i < 130; i++) { let x = (R() - 0.5) * 0.3, y = (R() - 0.5) * 0.44, a = R() * TAU; const p = [[x, y]]; for (let k = 0; k < 7; k++) { a += (R() - 0.5) * 1.5; x += Math.cos(a) * 0.006; y += Math.sin(a) * 0.006; p.push([x, y]); } line(p, 0.8, 'rgba(90,80,80,0.2)'); }
  const crack = (x, y, a, n, w, bend = 0) => { const p = [[x, y, 1]]; for (let k = 0; k < n; k++) { a += (R() - 0.5) * 0.95 + bend; const l = 0.006 + R() * 0.007; x += Math.cos(a) * l; y += Math.sin(a) * l; p.push([x, y, 1 - k / n * 0.8]); if (w > 1.6 && R() < 0.36) crack(x, y, a + (R() < 0.5 ? 1 : -1), 4, w * 0.45); } g.save(); g.translate(2, 2.4); line(p, w, 'rgba(240,236,224,0.7)'); g.restore(); line(p, w, 'rgba(12,10,20,0.97)'); };
  crack(0.07, 0.112, PI + 0.95, 7, 3.4); crack(0.10, 0.10, PI + 1.45, 17, 3.6, -0.02); crack(0.066, 0.135, PI - 0.25, 11, 3); crack(0.084, 0.152, PI - 1.35, 6, 2.8); crack(0.118, 0.115, PI + 2.2, 6, 2.4); crack(-0.03, -0.226, 1.3, 7, 2.4); crack(-0.115, 0.09, -0.6, 9, 2.2);
  g.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU; let r = 0.6; while (r < 1.8 && chipD(CHIP[0] + Math.cos(a) * r * 0.034, CHIP[1] + Math.sin(a) * r * 0.028) < 0.98) r += 0.02; g.lineTo(X(CHIP[0] + Math.cos(a) * r * 0.034), Y(CHIP[1] + Math.sin(a) * r * 0.028)); }
  g.closePath(); g.lineWidth = 9 * q; g.strokeStyle = 'rgba(236,231,216,0.95)'; g.stroke(); g.lineWidth = 3 * q; g.strokeStyle = '#6d6259'; g.stroke(); g.fillStyle = '#07070e'; g.fill();
  line(Array.from({ length: 21 }, (_, i) => [-0.06 + i * 0.006, MY + Math.sin(i * 2.1) * 0.0006, 1 - 0.45 * Math.abs(i - 10) / 10]), 6, 'rgba(14,12,24,0.95)');
  for (let i = 0; i < NS; i++) for (const d of [-1, 1]) for (const e of [-1, 1]) { const x = SX(i) + e * W0; wash(x, MY + d * L0, 0.004, 0.0055, '60,34,44', 0.7); wash(x, MY + d * L0, 0.0019, 0.0023, '8,7,14', 1, 0.6); } // small, even holes. The skin round them is sore
  for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(${R() < 0.6 ? '30,28,40' : '240,236,224'},${0.1 + R() * 0.35})`; g.beginPath(); g.arc(R() * W, R() * H, (0.4 + R() * 1.1) * q, 0, TAU); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return kept(t);
}

// three-ply wool: a tube whose section is three lobes, turning as it goes
function yarn(pts, r, ply = 4.6, seg = 40) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), P = cv.getSpacedPoints(seg), len = cv.getLength(), n0 = V(), T = V(), N = V(), B = V(); let last = -1; n0.set(0.3, 0, 1);
  return surface(9, seg, (u, v) => { const j = Math.round(v * seg); if (j !== last) { last = j; T.copy(P[Math.min(seg, j + 1)]).sub(P[Math.max(0, j - 1)]).normalize(); N.copy(n0).addScaledVector(T, -n0.dot(T)).normalize(); n0.copy(N); B.crossVectors(T, N); }
    const a = u * TAU, k = r * (1 + 0.27 * Math.cos(3 * (a + v * len * ply))) * (v > 0.9 ? Math.max(0.05, (1 - v) / 0.1) : 1) * (v < 0.05 ? 0.5 + v * 10 : 1); return [P[j].x + (N.x * Math.cos(a) + B.x * Math.sin(a)) * k, P[j].y + (N.y * Math.cos(a) + B.y * Math.sin(a)) * k, P[j].z + (N.z * Math.cos(a) + B.z * Math.sin(a)) * k]; });
}
// a flat lock of many strands from the sheet, lying round the head
function lockOf(pts, w, seg = 30) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), P = cv.getSpacedPoints(seg), T = V(), N = V(), B = V(); let last = -1;
  const g = surface(8, seg, (u, v) => { const j = Math.round(v * seg); if (j !== last) { last = j; T.copy(P[Math.min(seg, j + 1)]).sub(P[Math.max(0, j - 1)]).normalize(); N.set(P[j].x, P[j].y > 0 ? P[j].y * 0.7 : 0, P[j].z + 0.1).addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N); }
    const a = u * TAU, k = w * (v < 0.1 ? 0.55 + 4.5 * v : 1) * (1 + 0.1 * Math.sin(v * 13 + w * 90)) * (v > 0.8 ? lerp(1, 0.35, (v - 0.8) / 0.2) : 1); return [P[j].x + B.x * Math.cos(a) * k + N.x * Math.sin(a) * k * 0.34, P[j].y + B.y * Math.cos(a) * k + N.y * Math.sin(a) * k * 0.34, P[j].z + B.z * Math.cos(a) * k + N.z * Math.sin(a) * k * 0.34]; });
  return onto(g, 'hair', (u, v) => [tri(u * 4 + 0.12), v]);
}
// lays a piece of her sheet on a surface
const onto = (g, n, f) => { const U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, ...onSheet(n, ...f(U.getX(i), U.getY(i)))); return g; }, bright = k => (x, y, z, c) => c.multiplyScalar(k);
function hairParts(pics) {
  const R = seeded(11), out = [];
  const rope = (k, x0, z0, dx, dz, r, len, col) => { const w = [R() * 6, R() * 6], g = m => { const up = m; // m 1: she is upside down and it all falls the other way
      const crown = up ? [[k * 0.02, 0.05, -0.15], [k * (0.03 + x0 * 0.3), 0.17, -0.12 + z0 * 0.3]] : [[k * 0.006, 0.222, -0.03 + z0 * 0.2], [k * (0.05 + x0 * 0.45), 0.205 - x0 * 0.12, 0.075 + z0 * 0.5]];
      const pts = crown; if (!up) pts.push([k * (0.098 + x0 * 0.55), 0.13, 0.088 + z0 * 0.8]);
      for (let i = 0; i < 6; i++) { const t = i / 5; pts.push([k * (up ? 0.04 + x0 * 1.9 + dx * (0.4 + 1.6 * t) : 0.134 + x0 * 0.5 + dx * (0.35 + t)) + 0.012 * Math.sin(i * 2.1 + w[0]), up ? 0.24 + len * (0.12 + 0.88 * t) : 0.03 - len * t, (up ? -0.08 : 0.055 - 0.03 * t) + z0 * 0.8 + dz * t + 0.014 * Math.sin(i * 1.7 + w[1])]); }
      if (pics) for (const p of pts) p[0] += k * 0.016 * smooth(0.2, 0.1, p[1]) * (up ? 0 : 1); return pts.map(sc); };
    if (pics) { const j = out.length; out.push({ g: m => lockOf(g(m === 0.5 ? 0 : m), r * M * 2.2), color: '#ffffff', paint: bright([1.25, 0.8, 1][j % 3]), map: 1, k: K.hair, rough: 0.75 }); return; }
    out.push({ g: m => yarn(g(m === 0.5 ? 0 : m), r * M), color: col, k: K.cloth, rough: 0.9 }); };
  for (const k of [-1, 1]) for (let i = 0; i < 9; i++) rope(k, [0, 0.012, 0.03, 0.05, 0.0, 0.03, 0.06, 0.08, 0.05][i], [0.02, 0.045, 0.02, 0, -0.03, -0.04, -0.03, -0.06, -0.09][i], [0.0, 0.03, 0.055, 0.08, 0.02, 0.05, 0.09, 0.12, 0.06][i] * (0.8 + R() * 0.4), (R() - 0.6) * 0.08, 0.0145 + R() * 0.005, 0.75 + R() * 0.5, R() < 0.3 ? '#232842' : '#0f111c');
  for (const [k, a] of [[-1, 0.045], [1, 0.03]]) out.push({ g: m => { const s = m > 0.5 ? 1 : -1; return tube([[k * 0.03, 0.215, 0.05], [k * (a + 0.03), 0.17, 0.115], [k * (a + 0.05), 0.1 + s * 0.03, 0.15], [k * (a + 0.062), 0.05 + s * 0.17, 0.165], [k * (a + 0.05), 0.02 + s * 0.3, 0.17]].map(sc), 0.0022 * M, { seg: 16, sides: 4 }); }, color: '#15182a', k: K.cloth, rough: 0.9 }); // two threads that came loose
  if (pics) out.push({ g: m => onto(surface(12, 18, (u, v) => { const s = (u - 0.5) * 2, d = v * 1.5, up = m > 0.5 ? 1 : -1; return sc([s * (0.15 + 0.12 * smooth(0, 0.4, v)), 0.19 + up * d * 0.75 * (up > 0 ? 0.8 : 1), -0.2 - 0.03 * v + 0.02 * Math.sin(s * 5 + d * 3) - s * s * -0.03]); }, { closed: false }), 'veil', (u, v) => [u, v]), color: '#ffffff', paint: bright(0.5), map: 1, k: K.smooth, rough: 0.95 }); // the gauze behind her
  return out;
}

// everything behind and below the face: scalp, reels and beads, the linen collar, the shoulders of the jacket
function neckAndCollar() {
  const dim = k => (x, y, z, c) => c.multiplyScalar(k * lerp(0.1, 1, smooth(-0.82 * M, -0.62 * M, y))); // lower down she goes back into the dark
  const M1 = { color: '#ffffff', map: 1, k: K.smooth }, round = (r, y0, y1, prof, n = 20, m = 8) => surface(n, m, (u, v) => { const a = u * TAU, q = prof(v); return sc([Math.sin(a) * r * q, lerp(y0, y1, v), -0.03 + Math.cos(a) * r * q]); }, { closed: false }), out = [
    { ...M1, k: K.hair, rough: 0.8, paint: bright(1.2), g: onto(surface(26, 18, (u, v) => { const p = headPoint(1.3 + u * (TAU - 2.6), lerp(-0.2, 0.2255, v), 0); return sc([p[0] * 1.06, p[1] * 1.05, p[2] * 1.08 - 0.004]); }, { closed: false }), 'crown', (u, v) => [0.12 + 0.76 * tri(u * 6), 0.9 - 0.8 * v]) },
    { g: blob(0.12 * M, 0.2 * M, 0.09 * M, { w: 18, h: 12 }), color: '#020204', k: K.smooth, rough: 1 }];
  for (let i = 0; i < 4; i++) { const y = -0.235 - i * 0.082, w = v => 0.7 + 0.35 * Math.sin(v * PI) ** 0.6;
    for (const d of [0, 0.018]) out.push({ ...M1, rough: 0.5, paint: bright(0.95), g: onto(round(0.047, y - d, y - d - 0.016, w), 'wood', (u, v) => [tri(u * 2 + i * 0.3), 0.2 + 0.1 * v]) });
    out.push({ ...M1, rough: 0.2, paint: bright(1.3), g: onto(round(0.043, y - 0.034, y - 0.082, v => 0.72 + 0.28 * Math.sin(v * PI)), i % 2 ? 'bead2' : 'bead1', (u, v) => [0.5 + 0.5 * Math.sin(u * TAU), v]) }); }
  out.push({ ...M1, rough: 0.95, g: onto(surface(30, 5, (u, v) => { const a = lerp(0.45, TAU - 0.45, u), f = Math.max(0, Math.cos(a)) ** 3, r = lerp(0.066, 0.1 + 0.05 * f, v); return sc([Math.sin(a) * r * (1 + 0.25 * f * v), -0.6 + v * (0.085 + 0.045 * smooth(-0.2, 0.7, Math.cos(a))), -0.03 + Math.cos(a) * r]); }, { closed: false }), 'linen', (u, v) => [0.58 + 0.38 * tri(u * 4), 0.95 - 0.3 * v]) });
  const sh = (a, v, o = 0) => { const sx = Math.sin(a), r = lerp(0.06, 0.3, Math.pow(v, 0.6)) + o; return sc([sx * r * 1.15, -0.57 - 0.05 * v - 0.36 * v * (1 - 0.35 * Math.abs(sx)) + o, -0.05 + Math.cos(a) * r * 0.75]); };
  out.push({ ...M1, rough: 0.95, paint: dim(1), g: onto(surface(16, 8, (u, v) => sh((u - 0.5) * 1.5, v), { closed: false }), 'linen', (u, v) => [0.484 + (u - 0.5) * 0.95, 0.06 + 0.6 * v]) });
  out.push({ ...M1, rough: 0.95, paint: dim(1.25), g: onto(surface(40, 8, (u, v) => sh(lerp(0.5 + 0.12 * v, TAU - 0.5 - 0.12 * v, u), v, 0.012), { closed: false }), 'jacket', (u, v) => [u < 0.125 || u > 0.875 ? tri(u * 8) : 0.25 + 0.7 * tri(u * 8), 0.05 + 0.8 * v]) });
  return out;
}

export function heroHush() {
  const pics = hushPics(), cloth = pics && { map: pics.map, cut: 0.45, ink: 0.35 };
  const nu = 104, nv = 112, A = cdf(nu, -1.9, 1.9, a => 1 + 1.9 * gs(a, 0.55)), Y = cdf(nv, -0.2255, 0.219, y => 1 + 1.6 * gs(y - 0.012, 0.055) + 2.2 * gs(y - MY, 0.024));
  const faceG = m => { const g = surface(nu, nv, (u, v) => sc(strain(headPoint(A[Math.round(u * nu)], Y[Math.round(v * nv)]), m)), { closed: false }); const U = g.attributes.uv; for (let j = 0, i = 0; j <= nv; j++) for (let q = 0; q <= nu; q++, i++) { const p = headPoint(A[q], Y[j]); U.setXY(i, p[0] / 0.36 + 0.5, p[1] / 0.5 + 0.5); } return g; };
  const face = heroMesh([{ g: faceG, color: '#ffffff', k: K.china, rough: 0.55, map: 1, paint: (x, y, z, c) => c.multiplyScalar(lerp(0.12, 1, smooth(0.14, 0.6, z)) * lerp(0.03, 1, smooth(0.86, 1.4, eyeD(x / M, y / M)))) }], { map: once('msewn' + !!pics?.skin, () => faceMap(pics?.skin)), bump: 0.6 });

  // what is behind the seam: nothing. A torn edge of old paper, and then black
  const mouth = (grow, dz, col) => ({ g: m => surface(44, 4, (u, v) => { const x = lerp(-HALF, HALF, u) * (0.97 + grow * 3), i = Math.round(u * 44), hh = lens(x), J = t => 0.5 + 0.5 * Math.sin(i * 1.9 + t) * Math.sin(i * 0.83 + t * 2), a = strain([x, MY + 0.0062, faceZ(x, MY + 0.006)], m), b = strain([x, MY - 0.0122, faceZ(x, MY - 0.012)], m), up = a[1] - (0.0036 - 0.0016 * J(1)) * (1 - 0.6 * m) + grow, lo = b[1] + 0.0080 - 0.0014 * J(4) * (1 - m) - 0.0016 * J(2) * m - grow, mid = (a[1] + b[1]) / 2 + 0.003;
    return sc([a[0], lerp(mid + (lo - mid) * Math.min(1, m * 4) * hh, mid + (up - mid) * Math.min(1, m * 4) * hh, v), lerp(b[2], a[2], v) + dz]); }, { closed: false }), color: col, k: K.smooth, rough: 0.95, emit: col === '#030206' ? -1 : 0 });
  const gaps = heroMesh([mouth(0.0018, 0.0012, '#b3a48c'), mouth(0, 0.0022, '#030206')], { ink: 0 });

  // the thread. Kept in the order it breaks, so breaking one is only drawing less
  const at = (x, y, m, out = 0) => { const p = strain([x, y, faceZ(x, y)], m); p[2] += out; return p; }, slack = (i, d, m) => { const a = at(SX(i), MY + L, m), b = at(SX(i), MY - L, m), j = Math.sin(i * 5.1 + d * 2.3); return [(a[0] + b[0]) / 2 + 0.005 * j * m, lerp((a[1] + b[1]) / 2, b[1], 0.32 * m), Math.max(a[2], b[2]) + 0.0045 + 0.006 * m + d * 0.0011]; }, th = { color: '#33457f', k: K.cloth, rough: 0.85 }, L = L0, wd = W0;
  const whole = i => ({ ...th, g: m => { const x = SX(i), gsOf = d => tube([at(x - d * wd, MY + L, m, -0.002), at(x - d * wd, MY + L * 0.8, m, 0.0045), slack(i, d, m), at(x + d * wd * (1 + 1.5 * m), MY - L * 0.8, m, 0.0045), at(x + d * wd * (1 + 1.5 * m), MY - L, m, -0.002)].map(sc), 0.0027 * M * (1 - 0.5 * m), { seg: 9, sides: 5 }); return joinG([gsOf(1), gsOf(-1)]); } });
  const ends = i => ({ ...th, g: m => { const x = SX(i), f = 1 - m, side = i % 2 ? 1 : -1, s = (y, d) => { const p = at(x + d * wd, y, 1, 0), n = 0.026 + 0.012 * ((i * 7) % 5) / 5; return tube([[p[0], p[1], p[2] - 0.002], [p[0] + side * 0.003, p[1] - 0.004 * m + 0.006 * f * d, p[2] + 0.008], [p[0] + side * (0.004 + 0.012 * f), p[1] - n * 0.5 * m + 0.012 * f * d, p[2] + 0.008 + 0.012 * f], [p[0] + side * (0.002 + 0.004 * ((i * 5) % 7) * f + 0.006 * f), p[1] - n * m + 0.022 * f * d, p[2] + 0.007 + 0.02 * f]].map(sc), [0.0021 * M, 0.0019 * M, 0.0015 * M, 0.0005 * M], { seg: 9, sides: 5 }); }; return joinG([s(MY + L, -1), s(MY - L, 1)]); } });
  const sew = heroMesh([...ORDER].reverse().map(whole), {}), cut = heroMesh(ORDER.map(ends), {}); // reversed: the last to break is drawn first
  const per = m => m.geometry.index.count / NS;
  // the knot, the tail, and the needle nobody took out
  const kx = -0.064, tail = heroMesh([{ ...th, g: m => blob(0.0058 * M, 0.005 * M, 0.0048 * M, { w: 10, h: 7 }).translate(...sc(at(kx, MY - 0.004, m, 0.004))) }, { ...th, g: m => { const p = at(kx, MY - 0.004, m, 0.005); return tube([p, [p[0] - 0.005, p[1] - 0.03, p[2] + 0.004], [p[0] - 0.002, p[1] - 0.07, p[2] + 0.002], [p[0] - 0.004, p[1] - 0.105, p[2]]].map(sc), 0.0015 * M, { seg: 14, sides: 5 }); } }, { color: '#aab0be', k: K.metal, metal: 0.8, rough: 0.2, g: m => { const p = at(kx, MY - 0.004, m, 0.005); return tube([[p[0] - 0.004, p[1] - 0.1, p[2]], [p[0] - 0.005, p[1] - 0.12, p[2]], [p[0] - 0.004, p[1] - 0.165, p[2]]].map(sc), [0.0024 * M, 0.002 * M, 0.0002 * M], { seg: 5, sides: 5 }); } }], {});

  const eyes = [-1, 1].map(d => { const g = new THREE.Group(); g.position.set(d * EX * M, EYY * M, 0.094 * M); const mo = new THREE.Shape(); mo.absarc(0, 0, 0.0082 * M, 0.9, TAU - 0.9, false); mo.absarc(0.005 * M, 0, 0.0064 * M, TAU - 1.45, 1.45, true);
    const e = heroMesh([{ g: blob(0.032 * M, 0.032 * M, 0.032 * M, { w: 24, h: 18 }), color: '#0e1328', k: K.smooth, rough: 0.05, metal: 0.25 }, { g: new THREE.ShapeGeometry(mo, 7), color: '#dfe9ff', emit: 1.5, r: [0.25, -0.16, -0.5], p: [-0.005 * M, -0.008 * M, 0.0318 * M] }], { ink: 0.25 }); g.add(e); g.eye = e; g.rotation.order = 'YXZ'; return g; });
  const lids = heroMesh([-1, 1].flatMap(d => [{ g: m => surface(22, 7, (u, v) => { const a = lerp(-1.6, 1.6, u), lo = lerp(1.02, -0.5, m), e = lerp(1.5, lo + 0.1 * Math.cos(a), v), r = 0.0366; return sc([d * EX + Math.sin(a) * Math.cos(e) * r * 1.14, EYY + Math.sin(e) * r - 0.004 * Math.sin(a) * d * v, 0.094 + Math.cos(a) * Math.cos(e) * r]); }, { closed: false }), color: '#7a7480', k: K.china, rough: 0.5 },
    { g: m => tube(Array.from({ length: 9 }, (_, i) => { const a = lerp(-1.5, 1.5, i / 8), e = lerp(1.02, -0.5, m) + 0.1 * Math.cos(a), r = 0.0374; return sc([d * EX + Math.sin(a) * Math.cos(e) * r * 1.14, EYY + Math.sin(e) * r - 0.004 * Math.sin(a) * d, 0.094 + Math.cos(a) * Math.cos(e) * r]); }), 0.0026 * M, { seg: 18, sides: 5 }), color: '#0c0b14', k: K.cloth, rough: 0.8 }]), {});

  const hair = heroMesh(hairParts(pics), cloth || {}), R = seeded(3);
  const back = pics ? heroMesh(neckAndCollar(), cloth) : heroMesh([{ g: surface(26, 18, (u, v) => { const p = headPoint(1.3 + u * (TAU - 2.6), lerp(-0.2, 0.2255, v), 0); return sc([p[0] * 1.06, p[1] * 1.05, p[2] * 1.08 - 0.004]); }, { closed: false }), color: '#0b0c15', k: K.hair, rough: 0.8 },
    { g: blob(0.12 * M, 0.2 * M, 0.09 * M, { w: 18, h: 12 }), color: '#020204', k: K.smooth, rough: 1, p: [0, 0, 0] },
    ...Array.from({ length: 5 }, (_, i) => i).flatMap(i => { const y = -0.235 - i * 0.07, r = 0.042, ring = [[0, 1], [0.16, 1.02], [0.26, 0.7], [0.74, 0.7], [0.84, 1.02], [1, 1]]; return [{ g: surface(18, 5, (u, v) => { const q = ring[Math.round(v * 5)], a = u * TAU; return sc([Math.sin(a) * r * q[1], y - q[0] * 0.062, -0.03 + Math.cos(a) * r * q[1]]); }), color: '#8d8272', k: K.bark, rough: 0.6 }, { g: surface(18, 8, (u, v) => { const a = u * TAU, q = 0.86 + 0.1 * Math.sin(v * PI); return sc([Math.sin(a) * r * q, y - 0.018 - v * 0.026, -0.03 + Math.cos(a) * r * q]); }), color: '#171927', k: K.cloth, rough: 0.9 }]; }),
    { g: surface(44, 8, (u, v) => { const a = u * TAU, sx = Math.sin(a), pt = v * v * 0.13 * Math.abs(Math.sin(a * 3.5 + 0.3)), r = lerp(0.055, 0.3, Math.pow(v, 0.6)) * (1 + 0.04 * Math.sin(a * 13) * v); return sc([sx * r * 1.15, -0.55 - 0.05 * v - 0.36 * v * (1 - 0.35 * Math.abs(sx)) - pt, -0.05 + Math.cos(a) * r * 0.75]); }), color: '#2a3046', k: K.cloth, rough: 0.95, paint: (x, y, z, c) => c.multiplyScalar(0.7 + 0.5 * R()) }], {});

  const hl = herHand(-1), hr = herHand(1), rib = [hl, hr].map(h => { h.scale.setScalar(1.25); const q = heroMesh([{ g: new THREE.TorusGeometry(0.105, 0.026, 7, 22).rotateX(PI / 2), color: '#a8323c', k: K.cloth, rough: 0.9 }, { g: tube([[0.02, 0, 0.1], [0.12, 0.05, 0.14], [0.16, -0.02, 0.13], [0.04, -0.01, 0.12]], 0.016, { seg: 12, sides: 5, flat: 2.4 }), color: '#a8323c', k: K.cloth, rough: 0.9 }, { g: tube([[0.02, 0, 0.1], [0.07, -0.12, 0.13], [0.03, -0.26, 0.12]], 0.015, { seg: 9, sides: 5, flat: 2.4 }), color: '#8c2832', k: K.cloth, rough: 0.9 }], {}); q.position.y = -0.56; h.add(q); return q; });
  const grp = new THREE.Group(); grp.add(face, gaps, sew, cut, tail, ...eyes, lids, hair, back);
  /** open 0..1 how hard she pulls; snap 0..7 stitches gone (the fraction is the loose ends still flying); lids 0 wide, 1 shut; look [x, y]; fall: hair the other way up; ribbon 'l' | 'r' | null: the wrist that wears it */
  return { group: grp, extra: [hl, hr], hl, hr, hw: 0.68, hh: 1, stitches: NS, set({ open = 0, snap, eye = 1, calm = false, lids: ld, look = [0, 0], fall = false, ribbon = 'l' } = {}) {
    if (snap === undefined) snap = open > 0.6 ? (open - 0.6) * 10 : 0; const n = clamp(Math.floor(snap), 0, NS), fr = clamp(snap - n, 0, 1); for (const m of [face, gaps, sew, tail]) m.morph(open);
    sew.geometry.setDrawRange(0, per(sew) * (NS - n)); sew.visible = n < NS; gaps.visible = open > 0.03; cut.geometry.setDrawRange(0, per(cut) * n); cut.visible = n > 0; cut.morph(smooth(0, 0.9, fr)); cut.position.set(0, (1 - open) * 0.02 * M, 0);
    lids.morph(ld ?? (calm ? 0.62 : 0.26)); hair.morph(fall ? 1 : 0); for (const e of eyes) { e.rotation.set(-look[1], look[0], 0); e.eye.material.uniforms.uEmit.value = eye * 0.8; } rib[0].visible = ribbon === 'l'; rib[1].visible = ribbon === 'r'; } };
}
const ORDER = [4, 2, 3, 5, 1, 6, 0]; // the middle goes first; the corners hold to the end
function joinG(gs) { // same attributes, one geometry
  let nv = 0, ni = 0; for (const g of gs) { nv += g.attributes.position.count; ni += g.index.count; } const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), u = new Float32Array(nv * 2), ix = new Uint32Array(ni); let v = 0, k = 0;
  for (const g of gs) { p.set(g.attributes.position.array, v * 3); n.set(g.attributes.normal.array, v * 3); u.set(g.attributes.uv.array, v * 2); for (let i = 0; i < g.index.count; i++) ix[k++] = g.index.array[i] + v; v += g.attributes.position.count; g.dispose(); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.BufferAttribute(n, 3)); o.setAttribute('uv', new THREE.BufferAttribute(u, 2)); o.setIndex(new THREE.BufferAttribute(ix, 1)); return o;
}
