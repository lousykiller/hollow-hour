// THE HUSH, DRESSED FROM HER PICTURES. Four painted views of her were cut into one sheet of cloth, gauze, linen, hair and wood (tools/hush/sheet.py),
// and this lays that sheet on the skeleton hush.js moves. Every loose part stays its own piece on its own bones, so nothing she does has to change.
// Torn edges, slits and holes are cut by the picture, not by triangles. No pictures (old phone, no network): hush.js draws her in code instead.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, surface, loft, hookMaterial } from './core.js';
import { image } from './kids/real.js';
import BOX from './hush_sheet.json';

const PI = Math.PI, TAU = PI * 2;
const PIC = {}; let all = null;
/** the three pictures, or none at all: decided once, before anybody has seen her */
export const loadHush = ({ small = false, none = false, wait = 25000 } = {}) => (all ||= none ? Promise.resolve(false) : Promise.race([Promise.all([image('hush-sheet.webp', 1, small ? 512 : 1024), image('hush-folds.webp', 0, small ? 256 : 512), image('hush-face.webp', 1, 512)]), new Promise((_, no) => setTimeout(() => no(new Error('too slow')), wait))])
  .then(async ([map, nor, face]) => { const skin = await createImageBitmap(face.image).catch(() => null); Object.assign(PIC, { map, nor, face, skin }); return true; }, e => { console.warn('hush: drawn in code tonight,', e?.message); return false; }));
export const hushPics = () => (PIC.map && !globalThis.OLDHUSH ? PIC : null); // OLDHUSH: the viewers' side by side
/** the friends' own recipe for light and ink, so she and whoever she is holding belong in one picture */
export const clothMaterial = o => hookMaterial(new THREE.MeshStandardMaterial({ map: PIC.map, normalMap: PIC.nor, normalScale: new THREE.Vector2(0.8, 0.8), color: new THREE.Color(1.22, 1.27, 1.38), vertexColors: true, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.45, emissive: 0x9db4ea, emissiveMap: PIC.map, emissiveIntensity: 0.09 }), { real: 1, lined: 1, flow: true, wave: 0.03, ...o });

export const WOODC = '#e4e8f4', tri = x => { x = Math.abs(x) % 2; return x > 1 ? 2 - x : x; };
/** a point on one piece of the sheet, 0..1 across and down it */
export const at = (n, u, v) => { const [x, y, w, h] = BOX[n]; return [(x + 2 + clamp(u, 0, 1) * (w - 4)) / 1024, (y + 2 + clamp(v, 0, 1) * (h - 4)) / 1024]; };
// lay a piece of the sheet round a turned or bent part
export function tile(g, n, ru = 1, rv = 1, v0 = 0) { const U = g.attributes.uv; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < U.count; i++) { a = Math.min(a, U.getX(i)); b = Math.max(b, U.getX(i)); c = Math.min(c, U.getY(i)); d = Math.max(d, U.getY(i)); }
  const long = Math.min(1, (d - c) / 5); for (let i = 0; i < U.count; i++) U.setXY(i, ...at(n, tri((U.getX(i) - a) / (b - a || 1) * 2 * ru), tri(v0 + (U.getY(i) - c) / (d - c || 1) * long * rv))); return g; }
// a cloth surface that says for itself where it sits on the sheet
function cloth(q, nu, nv, fn, n, uv, o, flip = true) { const g = surface(nu, nv, fn, { closed: false, flip }), U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, ...at(n, ...uv(U.getX(i), U.getY(i)))); return q.add(g, { color: '#ffffff', tile: 'plain', rough: 0.95, ...o }); }
// the body under the clothes: height, half width, half depth, set back
const RINGS = [[1.33, 0.122, 0.112, 0], [1.42, 0.104, 0.094, 0], [1.58, 0.110, 0.092, 0.01], [1.76, 0.138, 0.102, 0.012], [1.9, 0.148, 0.097, 0.012], [1.98, 0.150, 0.08, 0.012], [2.03, 0.118, 0.072, 0.014], [2.085, 0.058, 0.056, 0.018]];
const ring = (y) => { let i = 0; while (i < RINGS.length - 2 && y > RINGS[i + 1][0]) i++; const a = RINGS[i], b = RINGS[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]; };
const onBody = (a, y, out = 0) => { const [rx, rz, z] = ring(y); return [Math.sin(a) * (rx + out), y, z - Math.cos(a) * (rz + out)]; };
/** q: the builder for the sheet. N(n, min): segments for this level of detail. K: the measures and bones hush.js keeps */
export function dress(q, N, K) {
  const { HC, HZ, SH, EL, WR, BACK, SIDE, noise, ink: _ink, onSkirt, headPoint, bodySkin, skirtSkin, chainSkin } = K;
  const wet = (x, y, z, c) => { c.multiplyScalar(0.86 + 0.24 * noise(x * 9, y * 4, z * 9)); c.lerp(_ink, 0.55 * smooth(0.32, 0.0, y)); }, fl = (x, y) => 0.4 * smooth(0.5, 0.02, y), H0 = 1.375;
  const fold = (a, y) => { const lo = smooth(1.3, 0.35, y); return 0.026 + lo * (0.020 * Math.sin(a * 9 + 1) + 0.008 * Math.sin(a * 17 + 2)); }, spread = y => 0.05 * smooth(0.25, 0.0, y);
  // back half and front half, each straight from its own picture. The holes, the slits and the frayed edges are cut by the picture, not by triangles
  cloth(q, N(34), N(13), (u, v) => { const a = lerp(1.5, TAU - 1.5, u), y = lerp(H0, 0.012, v); return onSkirt(a, y, fold(a, y) + spread(y)); }, 'back', (u, v) => [1 - u, v], { skin: skirtSkin, paint: wet, flow: fl });
  cloth(q, N(34), N(13), (u, v) => { const a = lerp(-1.62, 1.62, u), y = lerp(H0, 0.014, v); return onSkirt(a, y, fold(a, y) + spread(y) + 0.004); }, 'front', (u, v) => { const k = u * 2 - 1; return [0.5 - 0.5 * lerp(k, Math.sin(k * PI / 2), 0.35), v]; }, { skin: skirtSkin, paint: wet, flow: fl });
  // two tails that trail on the floor behind her
  for (const [a, w, l] of [[2.55, 0.2, 0.42], [-2.75, 0.22, 0.55]]) cloth(q, 4, N(7), (u, v) => { const s = (u - 0.5) * 2, W = w * (1 - 0.75 * v), p = onSkirt(a, 0.05, 0.03 + v * l); return [p[0] + Math.cos(a) * s * W, 0.016 + 0.10 * (1 - v) ** 3 + 0.010 * Math.sin(v * 9 + s * 2), p[2] + Math.sin(a) * s * W]; }, 'back', (u, v) => [0.62 + 0.3 * u, 0.62 + 0.36 * v], { bone: 'sk3', paint: (x, y, z, c) => c.lerp(_ink, 0.5) });
  // bodice in linen, its buttons down the front
  cloth(q, N(28), N(9), (u, v) => onBody((u * 2 - 1) * PI, lerp(1.34, 2.08, v)), 'linen', (u, v) => { const a = (u * 2 - 1) * PI, t = 0.484 - a / 1.05; return [t > 0 && t < 1 ? t : 0.6 + 0.35 * tri(t), tri((1.96 - lerp(1.34, 2.08, v)) / 0.62)]; }, { skin: bodySkin, paint: (x, y, z, c) => c.multiplyScalar(0.92 - 0.35 * smooth(1.46, 1.36, y)) }, false);
  cloth(q, N(28), 2, (u, v) => { const a = u * TAU, y = lerp(1.435, 1.345, v), r = lerp(0.112, 0.133, v) + 0.006 * Math.sin(v * PI); return [Math.sin(a) * r, y, -Math.cos(a) * r * 0.95]; }, 'belt', (u, v) => [tri(u * 4), v], { skin: bodySkin });
  // the jacket: open in front, short at the waist, a frayed hem
  const open = y => lerp(0.62, 0.30, smooth(1.6, 2.06, y)); 
  cloth(q, 32, N(10), (u, v) => { const y = lerp(2.075, 1.575, v), a0 = open(y), a = lerp(a0, TAU - a0, u); return onBody(a, y, 0.010 + 0.022 * v + 0.006 * Math.sin(a * 6) * v); }, 'jacket', (u, v) => [u < 0.125 || u > 0.875 ? tri(u * 8) : 0.25 + 0.7 * tri(u * 8), v], { skin: bodySkin, flow: (x, y) => 0.12 * smooth(1.75, 1.6, y) });
  // stand-up collar, its two points folded out
  cloth(q, N(20), 3, (u, v) => { const a = lerp(0.42, TAU - 0.42, u), f = Math.max(0, Math.cos(a)) ** 3, r = lerp(0.060, 0.084 + 0.05 * f, v); return [Math.sin(a) * r * (1 + 0.25 * f * v), 2.055 + v * (0.075 + 0.04 * smooth(-0.2, 0.7, Math.cos(a))), 0.018 - Math.cos(a) * r]; }, 'linen', (u, v) => [0.58 + 0.38 * tri(u * 4), 0.95 - 0.3 * v], { bone: 'chest', paint: (x, y, z, c) => c.multiplyScalar(0.7 + 0.3 * smooth(2.06, 2.14, y)) });
  // neck: reels and glass beads
  [[2.06, 'neck', 0.050, 'bead1'], [2.163, 'nk2', 0.046, 'bead2'], [2.266, 'nk3', 0.043, 'bead1'], [2.369, 'nk3', 0.041, 'bead2']].forEach(([y, bone, r, bead]) => { const h = 0.1, n = N(12, 8);
    for (const k of [-0.10, 0.06]) q.add(tile(loft([{ y: y + h * k, rx: r * 0.7 }, { y: y + h * (k + 0.02), rx: r * 0.98 }, { y: y + h * (k + 0.07), rx: r * 1.05 }, { y: y + h * (k + 0.12), rx: r * 0.98 }, { y: y + h * (k + 0.14), rx: r * 0.7 }], { seg: n, capA: false, capB: false }), 'wood', 1, 0.3, 0.3), { bone, color: '#e8d6bd', p: [0, 0, 0.022], rough: 0.6 });
    cloth(q, n, 6, (u, v) => { const a = u * TAU, e = (v - 0.5) * PI; return [Math.sin(a) * r * 0.92 * Math.cos(e) ** 0.55, y + h * (0.54 + 0.36 * Math.sin(e)), 0.022 - Math.cos(a) * r * 0.92 * Math.cos(e) ** 0.55]; }, bead, (u, v) => [0.5 + 0.5 * Math.sin(u * TAU), 1 - v], { bone, rough: 0.35 }, false); });
  // sleeves: narrow at the shoulder, a bell from the elbow, torn
  for (const [S, k] of [['L', -1], ['R', 1]]) { const ax = y => k * (y > EL[1] ? lerp(EL[0], SH[0], (y - EL[1]) / (SH[1] - EL[1])) : lerp(WR[0], EL[0], (y - WR[1]) / (EL[1] - WR[1])));
    const R0 = [[2.05, 0.012], [2.03, 0.040], [1.98, 0.056], [1.86, 0.056], [1.70, 0.050], [1.56, 0.052], [1.46, 0.060], [1.36, 0.072], [1.24, 0.086], [1.10, 0.097]], rr = v => { const t = v * (R0.length - 1), i = Math.min(R0.length - 2, t | 0), f = t - i; return [lerp(R0[i][0], R0[i + 1][0], f), lerp(R0[i][1], R0[i + 1][1], f)]; };
    cloth(q, N(16, 8), 9, (u, v) => { const a = u * TAU, [y0, r] = rr(v), low = smooth(1.5, 1.1, y0), y = y0 + 0.16 * low * Math.max(0, Math.cos(a)); return [ax(y) + k * 0.018 * low + Math.sin(a) * r * (1 + 0.05 * Math.sin(a * 5 + v * 4)), y, 0.01 + 0.035 * low - Math.cos(a) * r]; }, 'sleeve', (u, v) => [0.04 + 0.9 * tri(u * 2 + (k > 0 ? 0.5 : 1.5)), (2.05 - rr(v)[0]) / 0.95],
      { skin: (x, y) => ['sh' + S, 'el' + S, smooth(1.52, 1.36, y)], flow: (x, y) => 0.25 * smooth(1.4, 1.1, y) }, true);
    // the part that always hangs down, whatever the arm does
    cloth(q, N(9, 5), N(6, 4), (u, v) => { const y = lerp(1.44, 0.98, u), len = 0.12 + 0.50 * Math.sin(PI * Math.pow(u, 0.7)) ** 1.2; return [ax(y) + (0.02 + 0.03 * v) * Math.sin(u * 9 + v * 3), y - 0.05 * v * Math.sin(u * 6), 0.03 + v * len]; }, 'sleeve', (u, v) => [0.02 + 0.8 * u, 0.45 + 0.55 * v],
      { skin: (x, y, zz) => ['el' + S, 'sl' + S, smooth(0.0, 0.05, zz - 0.03)], flow: (x, y, zz) => 0.35 * smooth(0.1, 0.45, zz) }); }
  // scalp, then hair in flat locks of many strands, lying over each other
  const dome = (a, e, k = 1) => [Math.sin(a) * 0.150 * k * Math.cos(e), HC + 0.226 * (0.5 + 0.5 * k) * Math.sin(e), HZ + Math.cos(a) * 0.158 * k * Math.cos(e)]; // a: round from the back of her head, e: up from its middle
  cloth(q, N(20, 10), N(9, 6), (u, v) => { const p = dome((u * 2 - 1) * (PI - 1.3 + 0.35 * v), lerp(-1.05, PI / 2 - 0.001, v), 1.05); return p; }, 'crown', (u, v) => [0.12 + 0.76 * tri(u * 2), 0.9 - 0.9 * v], { bone: 'head', color: '#c9cbd6', rough: 0.55 }, false);
  const lock = (C, S, k, back, sx, sz, tx, tz, w, len, j, sheen) => { const end = C.y - len, cx = k * C.x, r = seeded(j * 7 + 3 + (k > 0 ? 50 : 0)), ph = r() * 6, D2 = PI / 180, pts = back ? [86, 66, 46, 26, 6].map(e => dome(k * sx * (0.75 + 0.25 * smooth(80, 20, e)), e * D2, 1.07 + sz)) : [[0.04, 74], [0.52, 55], [0.92, 32], [1.12, 9]].map(([a, e]) => dome(k * (PI - a - sx * smooth(74, 40, e)), (e + sz * 100 * smooth(80, 74, e)) * D2, 1.06 + sz));
    for (let i = 0; i < 7; i++) { const t = i / 6; pts.push([cx + tx * (1 + 0.45 * t) + 0.016 * Math.sin(i * 1.7 + ph), lerp(C.y - 0.1, end, t), C.z + tz + 0.014 * Math.sin(i * 1.3 + ph * 2)]); }
    const cv = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n = N(20, 11), F = Array.from({ length: n + 1 }, (_, i) => { const t = Math.pow(i / n, 1.35), p = cv.getPointAt(t), tg = cv.getTangentAt(t), out = back ? V(p.x * 1.2, 0, 1) : V(k, 0.25, -0.55); out.addScaledVector(tg, -out.dot(tg)).normalize(); return [p, V().crossVectors(tg, out), out, t]; });
    cloth(q, 4, n, (u, v) => { const [p, s, o, t] = F[Math.round(v * n)], e = (u - 0.5) * 2, W = w * (t < 0.12 ? lerp(0.45, 1, t / 0.12) : 1 - 0.45 * t) * (t > 0.86 ? lerp(1, 0.35, (t - 0.86) / 0.14) : 1) * (1 + 0.12 * Math.sin(t * 14 + ph)), b = 0.42 * W * (1 - e * e); return [p.x + s.x * e * W + o.x * b, p.y + s.y * e * W + o.y * b, p.z + s.z * e * W + o.z * b]; }, 'hair', (u, v) => { const t = F[Math.round(v * n)][3]; return [j % 2 ? u : 1 - u, t]; }, { skin: chainSkin(C, S, back ? 'b' : 's'), rough: 0.5, color: sheen, flow: (x, y) => 0.12 * smooth(1.8, 0.6, y) }); };
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    [[0.12, 0.03, -0.045, 0.012, 0.050, 1.95], [0.50, 0.01, 0.02, -0.004, 0.052, 2.15], [0.90, 0.03, 0.075, -0.035, 0.050, 1.75], [0.36, 0.06, 0.0, 0.04, 0.050, 2.3], [0.18, 0.09, -0.03, 0.055, 0.046, 1.6], [1.32, 0.0, 0.095, -0.075, 0.048, 1.45]].forEach((s, j) => lock(BACK, S, k, 1, s[0], s[1], k * s[2], s[3], s[4], s[5], j, ['#ffffff', '#c4c6d2', '#e4e4ea'][j % 3]));
    (k > 0 ? [[0.0, 0.004, 0.0, 0.040, 0.95], [0.035, 0.020, 0.045, 0.042, 1.02], [0.075, 0.016, 0.085, 0.036, 0.8], [0.02, -0.018, 0.02, 0.03, 0.7]] : [[0.0, 0.004, 0.0, 0.040, 1.05], [0.035, 0.020, 0.045, 0.042, 0.92], [0.075, 0.016, 0.085, 0.036, 0.85], [0.02, -0.018, 0.02, 0.03, 0.8]]).forEach((s, j) => lock(SIDE, S, k, 0, s[0] * 7, s[0] * 0.4, k * s[1], s[2], s[3], s[4], j + 9, ['#ffffff', '#d4d4de'][j % 2])); }
  // the veil: gauze, with its own holes
  [[-0.050, 'L', 1.75, 0.155], [0.050, 'R', 2.0, 0.160]].forEach(([x, S, len, w], i) => cloth(q, 8, N(16), (u, v) => { const d = v * len, s = (u - 0.5) * 2, W = w * (0.72 + 0.43 * smooth(0, 0.45, v)); return [x + s * W, HC + 0.09 - d, BACK.z + 0.075 + i * 0.010 - 0.03 * smooth(0.14, 0, v) + 0.022 * Math.sin(s * 5 + d * 2 + i) - s * s * 0.045]; }, 'veil', (u, v) => [(S === 'L' ? 0 : 0.4) + 0.6 * u, v], { skin: chainSkin(BACK, S, 'b'), flow: (px, y) => 0.4 * smooth(HC, HC - 1.4, y), color: '#c4c6c4', paint: (px, y, z, c) => c.lerp(_ink, 0.45 * smooth(1.2, 0.6, y)) }, false));
}
