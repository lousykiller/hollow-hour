// Pip's pets: Willow, a ghost Siamese, and Roadie, a ghost Chihuahua who is certain he is enormous.
import { createBenny } from './benny.js';
import * as THREE from 'three';
import { V, clamp, lerp, smooth, surface, blob, tube, torus, sphere, Rig, Builder, Poser, skinned, cached,
  bodyMaterial, halo } from './core.js';
import { Character } from './base.js';
import { attachHats } from './hats.js';

const PI = Math.PI, TAU = PI * 2;
const LEGS = ['fl', 'fr', 'bl', 'br'];
const C = (s) => new THREE.Color(s);

// ---------------------------------------------------------------- shared shapes
function catmull(rows, sub) {
  const out = [];
  for (let i = 0; i < rows.length - 1; i++) for (let s = 0; s < sub; s++) {
    const t = s / sub, p0 = rows[Math.max(0, i - 1)], p1 = rows[i], p2 = rows[i + 1], p3 = rows[Math.min(rows.length - 1, i + 2)];
    out.push(p1.map((_, k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)));
  }
  out.push(rows[rows.length - 1]); return out;
}
// body lofted along Z through [z, centreY, halfWidth, halfHeight]
function zloft(rows, seg, sub = 2) {
  const R = catmull(rows, sub), a = R[0], b = R[R.length - 1];
  R.unshift([a[0], a[1], 0.001, 0.001]); R.push([b[0], b[1], 0.001, 0.001]);
  return surface(seg, R.length - 1, (u, v) => {
    const r = R[Math.round(v * (R.length - 1))], t = u * TAU + PI;
    return [Math.sin(t) * r[2], r[1] + Math.cos(t) * r[3], r[0]];
  }, { uvScale: [4, 3] });
}
// ear: a cupped triangle standing on y=0, facing -Z
function ear(w, h, d, { point = 0.85, cup = 0.5, seg = 10, rows = 6 } = {}) {
  return surface(seg, rows, (u, v) => {
    const a = u * TAU, wid = w * Math.pow(1 - v, point) * (1 + 0.35 * Math.sin(v * PI)) + w * 0.03, c = Math.cos(a), s = Math.sin(a);
    return [s * wid, v * h, c > 0 ? c * d * (1 - v * 0.6) : c * d * (1 - v * 0.6) * (1 - cup * 1.6) + cup * d * s * s * 0.6];
  });
}
// a head described by direction: az 0 = face, el = elevation
function headShape(rx, ry, rz, warp) {
  return (az, el, lift = 0) => {
    const ce = Math.cos(el), p = warp(Math.sin(az) * ce, Math.sin(el), -Math.cos(az) * ce);
    const k = 1 + lift; return [p[0] * rx * k, p[1] * ry * k, p[2] * rz * k];
  };
}
function headSurf(pt, at, nu, nv) { // vertices packed toward the face
  return surface(nu, nv, (u, v) => {
    const s = u * 2 - 1, az = PI * s * (0.45 + 0.55 * Math.abs(s)), p = pt(az, (v - 0.5) * PI);
    return [p[0] + at[0], p[1] + at[1], p[2] + at[2]];
  }, { uvScale: [3, 2] });
}
// Everything here was sewn by hand. A seam: a dark line with uneven stitches across it. pts: [x, y, z, nx, ny, nz]
export function sew(b, pts, n, w, o = {}) {
  const at = f => { const x = f * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)), k = x - i; return pts[i].map((v, j) => lerp(v, pts[i + 1][j], k)); };
  b.add(tube(pts.map(p => p.slice(0, 3)), w * 0.16, { seg: pts.length * 2, sides: 4 }), { rough: 0.95, ...o, color: '#1a100c' });
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n, p = at(f), q = at(Math.min(1, f + 0.02)), r = at(Math.max(0, f - 0.02)), N = V(p[3], p[4], p[5]).normalize(), T = V(q[0] - r[0], q[1] - r[1], q[2] - r[2]).cross(N).normalize(), l = w * (0.8 + 0.4 * Math.abs(Math.sin(i * 2.3))), d = w * 0.35 * Math.sin(i * 1.7);
    const D = V(q[0] - r[0], q[1] - r[1], q[2] - r[2]).normalize().multiplyScalar(d), e = k => [p[0] + T.x * l * k + D.x * k, p[1] + T.y * l * k + D.y * k, p[2] + T.z * l * k + D.z * k];
    b.add(tube([e(-1), [p[0] + N.x * w * 0.3, p[1] + N.y * w * 0.3, p[2] + N.z * w * 0.3], e(1)], w * 0.2, { seg: 2, sides: 4 }), { rough: 0.9, color: '#e6d9bd', ...o });
  }
}
// a point on a lofted body: a = 0 along the spine, growing down the side
const onBody = (rows, z, a, lift = 0) => { let i = 0; while (i < rows.length - 2 && rows[i + 1][0] < z) i++; const A = rows[i], B = rows[i + 1], k = clamp((z - A[0]) / (B[0] - A[0]), 0, 1), y = lerp(A[1], B[1], k), w = lerp(A[2], B[2], k), h = lerp(A[3], B[3], k); return [Math.sin(a) * (w + lift), y + Math.cos(a) * (h + lift), z, Math.sin(a), Math.cos(a), 0]; };
const span = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
function patch(b, rows, z0, z1, a0, a1, w, o) { // a square of somebody's old coat
  b.add(surface(6, 6, (u, v) => onBody(rows, lerp(z0, z1, u) + 0.004 * Math.sin(v * 5), lerp(a0, a1, v) + 0.05 * Math.sin(u * 4), w * 0.45).slice(0, 3), { closed: false, flip: true, uvScale: [2, 2] }), { tile: 'knit', rough: 0.95, ...o });
  const E = [[z0, a0], [z1, a0], [z1, a1], [z0, a1], [z0, a0]]; for (let i = 0; i < 4; i++) sew(b, span(4, f => onBody(rows, lerp(E[i][0], E[i + 1][0], f), lerp(E[i][1], E[i + 1][1], f), w * 0.5)), 3, w * 0.8, { skin: o.skin });
}
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// legs: shoulder -> joint -> paw, blended at the joint
function legRig(d, k, name, parent, a, j, p) {
  d.push([name, parent, k * a[0], a[1], a[2]], [name + 'k', name, k * j[0], j[1], j[2]], [name + 'p', name + 'k', k * p[0], p[1], p[2]]);
}
function legGeo(b, rig, name, radii, o, sides, segs) {
  const P = (n) => { const d = rig.find(r => r[0] === n); return [d[2], d[3], d[4]]; };
  const a = P(name), j = P(name + 'k'), p = P(name + 'p');
  const g = tube([a, [lerp(a[0], j[0], 0.5), lerp(a[1], j[1], 0.5), lerp(a[2], j[2], 0.5)], j, [lerp(j[0], p[0], 0.5), lerp(j[1], p[1], 0.5), lerp(j[2], p[2], 0.5)], p], radii, { seg: segs, sides });
  b.add(g, { ...o, skin: (x, y) => [name, name + 'k', smooth(j[1] + 0.018, j[1] - 0.018, y)] });
}

// ---------------------------------------------------------------- Willow
const CREAM = '#cbb897', SADDLE = '#93765a', POINT = '#2a1a15', BLUE = '#2a7fe0';
const CAT_RIG = (() => {
  const d = [['root', null, 0, 0, 0], ['body', 'root', 0, 0.235, 0], ['chest', 'body', 0, 0.24, -0.075], ['hips', 'body', 0, 0.235, 0.085],
    ['neck', 'chest', 0, 0.265, -0.135, 'YXZ'], ['head', 'neck', 0, 0.36, -0.19, 'YXZ'], ['jaw', 'head', 0, 0.33, -0.215]];
  for (const [S, k] of [['L', -1], ['R', 1]]) d.push(['ear' + S, 'head', k * 0.047, 0.398, -0.185, 'YXZ'], ['eye' + S, 'head', k * 0.029, 0.366, -0.25]);
  for (let i = 1; i <= 7; i++) d.push(['tail' + i, i === 1 ? 'hips' : 'tail' + (i - 1), 0, 0.262, 0.16 + (i - 1) * 0.058, 'YXZ']);
  legRig(d, -1, 'fl', 'chest', [0.035, 0.22, -0.11], [0.046, 0.122, -0.096], [0.046, 0.027, -0.115]);
  legRig(d, 1, 'fr', 'chest', [0.035, 0.22, -0.11], [0.046, 0.122, -0.096], [0.046, 0.027, -0.115]);
  legRig(d, -1, 'bl', 'hips', [0.052, 0.215, 0.11], [0.054, 0.105, 0.165], [0.054, 0.027, 0.128]);
  legRig(d, 1, 'br', 'hips', [0.052, 0.215, 0.11], [0.054, 0.105, 0.165], [0.054, 0.027, 0.128]);
  return d;
})();

// a wedge: broad across the brow, straight sides running down to a narrow chin
const catHead = headShape(0.066, 0.056, 0.064, (x, y, z) => {
  const low = smooth(0.25, -0.95, y), front = Math.max(0, -z);
  const nose = Math.exp(-(x * x * 1.6 + (y + 0.42) ** 2) / 0.13) * front; // the long straight Siamese muzzle is one with the skull
  return [x * (1 - 0.46 * low) * (1 - 0.2 * front * front) * (1 + 0.1 * smooth(-0.6, 0.3, y) * smooth(0.9, -0.2, -z)),
    y * (y > 0 ? 0.92 : 1), z * (1 + 0.36 * nose) * (1 - 0.1 * smooth(0.3, 0.9, y) * front)];
});
const CAT_HEAD = [0, 0.362, -0.2];

function catGeo() {
  const b = new Builder(CAT_RIG), cream = C(CREAM), point = C(POINT), saddle = C(SADDLE), soft = C('#7a5a45');
  const fur = (o) => ({ color: CREAM, tile: 'fur', rough: 0.92, ...o });
  // long slim body: deep chest, tucked waist, rounded haunch
  const rows = [[-0.158, 0.242, 0.026, 0.042], [-0.128, 0.232, 0.05, 0.074], [-0.07, 0.229, 0.055, 0.076], [0.0, 0.243, 0.043, 0.051], [0.075, 0.24, 0.052, 0.061], [0.135, 0.237, 0.053, 0.062], [0.172, 0.248, 0.026, 0.032]], along = (x, y, z) => z < 0 ? ['body', 'chest', smooth(0.01, -0.075, z)] : ['body', 'hips', smooth(0.01, 0.09, z)];
  sew(b, span(12, f => onBody(rows, lerp(-0.12, 0.155, f), 0, 0.001)), 11, 0.0075, { skin: along }); sew(b, span(10, f => onBody(rows, lerp(-0.13, 0.02, f), PI, 0.001)), 6, 0.0075, { skin: along });
  patch(b, rows, -0.09, -0.035, 0.55, 1.35, 0.007, { color: '#5b6b86', skin: along });
  b.add(zloft(rows, 14),
    fur({ skin: along, paint: (x, y, z, c) => { c.lerp(saddle, smooth(0.245, 0.31, y) * 0.9 * smooth(-0.14, -0.02, z)); c.lerp(cream, smooth(0.21, 0.17, y)); } }));
  for (const k of [-1, 1]) b.add(blob(0.033, 0.064, 0.056, { w: 10, h: 6 }), fur({ bone: 'hips', p: [k * 0.044, 0.208, 0.11], r: [0.35, 0, 0], paint: (x, y, z, c) => c.lerp(saddle, smooth(0.23, 0.28, y) * 0.7) }));
  // neck
  b.add(tube([[0, 0.248, -0.115], [0, 0.298, -0.165], [0, 0.348, -0.192]], [0.05, 0.036, 0.032], { seg: 4, sides: 10 }),
    fur({ skin: (x, y) => y < 0.29 ? ['chest', 'neck', smooth(0.25, 0.29, y)] : ['neck', 'head', smooth(0.315, 0.35, y)] }));
  // head with its painted mask
  const eyeAt = (k) => add3(catHead(k * 0.47, 0.05, 0), CAT_HEAD);
  const E = [eyeAt(-1), eyeAt(1)];
  const mask = (x, y, z, c) => {
    const front = smooth(-0.205, -0.245, z);
    const muzzle = smooth(1.28, 0.72, Math.hypot(x / 0.04, (y - 0.337) / 0.033)) * front;
    let patch = 0; for (const e of E) patch = Math.max(patch, smooth(1.35, 0.65, Math.hypot((x - e[0]) / 0.026, (y - e[1]) / 0.022)));
    patch *= smooth(-0.2, -0.235, z);
    const bridge = smooth(0.017, 0.004, Math.abs(x)) * smooth(0.398, 0.362, y) * front;
    c.lerp(soft, smooth(1.75, 0.9, Math.hypot(x / 0.052, (y - 0.348) / 0.048)) * front * 0.8);
    c.lerp(point, clamp(Math.max(muzzle, patch * 0.96, bridge), 0, 1));
  };
  b.add(headSurf(catHead, CAT_HEAD, 26, 18), fur({ bone: 'head', paint: mask }));
  sew(b, span(7, f => { const p = catHead(0, lerp(2.3, 0.42, f), 0.012); return [...add3(p, CAT_HEAD), ...p]; }), 6, 0.0065, { bone: 'head' });
  // fine nose, whisker pads, chin: all sat on the skull
  const on = (az, el, lift = 0) => add3(catHead(az, el, lift), CAT_HEAD);
  const tip = on(0, -0.4);
  for (const k of [-1, 1]) b.add(blob(0.0125, 0.0095, 0.009, { w: 8, h: 5 }), { bone: 'head', color: '#37231d', tile: 'fur', p: on(k * 0.17, -0.55, -0.05) });
  b.add(blob(0.0092, 0.0062, 0.0055, { w: 8, h: 6, deform: (p) => [p[0] * (1 + p[1] * 60), p[1], p[2]] }), { bone: 'head', color: '#0f0908', rough: 0.2, p: [0, tip[1] + 0.001, tip[2] - 0.001] });
  const chin = on(0, -0.82, -0.06);
  b.add(blob(0.012, 0.007, 0.015, { w: 8, h: 4 }), { bone: 'jaw', color: '#3f2921', tile: 'fur', p: chin });
  b.add(blob(0.007, 0.0035, 0.009, { w: 6, h: 4 }), { bone: 'jaw', color: '#d9707c', p: [0, chin[1] + 0.004, chin[2] - 0.002] });
  const lip = on(0, -0.62, 0.035), corner = [on(-0.2, -0.68, 0.04), on(0.2, -0.68, 0.04)];
  b.add(tube([corner[0], lip, corner[1]], 0.0012, { seg: 6, sides: 3 }), { bone: 'head', color: '#0f0807' });
  for (const k of [-1, 1]) {
    const S = k < 0 ? 'L' : 'R', e = E[k < 0 ? 0 : 1], ry = -k * 0.36, tilt = k * 0.34;
    // almond eyes, outer corner lifted
    const almond = (w, h, d) => blob(w, h, d, { w: 10, h: 6, deform: (p) => [p[0], p[1] * Math.pow(Math.max(0, 1 - (p[0] / w) ** 2 * 0.82), 0.5), p[2]] });
    const at = (dz) => [e[0] - Math.sin(-ry) * dz * -1, e[1], e[2] - dz];
    const place = (g, p) => { g.rotateZ(tilt); g.rotateY(ry); g.translate(...p); return g; };
    b.add(place(almond(0.0212, 0.0142, 0.005), at(0.0005)), { bone: 'eye' + S, color: '#140c0a' });
    b.add(tube([[e[0] - k * 0.016, e[1] - 0.004, e[2] - 0.0022], [e[0], e[1] - 0.0035, e[2] - 0.0052], [e[0] + k * 0.017, e[1] + 0.005, e[2] + 0.0015]], [0.0006, 0.0015, 0.0006], { seg: 4, sides: 3 }), { bone: 'head', color: '#0a0505' });
    b.add(place(almond(0.0182, 0.0122, 0.0065), at(0.0028)), { bone: 'eye' + S, color: BLUE, rough: 0.12, emit: 0.55 });
    b.add(place(blob(0.0042, 0.0092, 0.003, { w: 6, h: 4 }), at(0.0085)), { bone: 'eye' + S, color: '#040812', rough: 0.05 });
    b.add(sphere(0.0031, 6, 4), { bone: 'eye' + S, color: '#ffffff', emit: 1, p: [e[0] - 0.0055, e[1] + 0.0045, e[2] - 0.012] });
    // big ears, wide at the root, carrying the wedge upward
    const root = [k * 0.043, 0.392, -0.19], rot = new THREE.Euler(-0.06, -k * 0.45, -k * 0.56, 'YXZ');
    const earPart = (g, o, dz) => { g.translate(0, 0, dz); g.applyQuaternion(new THREE.Quaternion().setFromEuler(rot)); g.translate(...root); b.add(g, { bone: 'ear' + S, ...o }); };
    earPart(ear(0.038, 0.1, 0.014, { point: 0.95, seg: 8, rows: 5 }), fur({ color: POINT }), 0);
    earPart(ear(0.024, 0.07, 0.005, { point: 0.95, seg: 8, rows: 4 }), { color: '#8d5a55', rough: 0.9 }, -0.0085);
    // whiskers
    for (let i = 0; i < 3; i++) b.add(tube([[k * 0.014, tip[1] - 0.009 - i * 0.004, tip[2] + 0.006], [k * 0.047, tip[1] - 0.005 - i * 0.01, tip[2] + 0.007], [k * 0.08, tip[1] - 0.012 - i * 0.017, tip[2] + 0.032]], [0.0009, 0.0007, 0.0002], { seg: 3, sides: 3 }), { bone: 'head', color: '#fff8ee', emit: 0.25 });
  }
  // slender legs with dark stockings
  for (const n of LEGS) {
    const front = n[0] === 'f', stock = (x, y, z, c) => c.lerp(point, smooth(front ? 0.17 : 0.16, front ? 0.085 : 0.078, y));
    legGeo(b, CAT_RIG, n, front ? [0.022, 0.021, 0.0165, 0.0135, 0.0125] : [0.024, 0.025, 0.017, 0.0135, 0.013], fur({ paint: stock }), 7, 7);
    const p = CAT_RIG.find(r => r[0] === n + 'p');
    { const j = CAT_RIG.find(r => r[0] === n + 'k'); b.add(blob(0.0205, 0.0165, 0.0205, { w: 9, h: 7 }), { bone: n + 'k', color: '#7d5a3c', tile: 'brushed', p: [j[2], j[3], j[4]] }); }
    b.add(blob(0.019, 0.0165, 0.027, { w: 8, h: 5 }), { bone: n + 'p', color: POINT, tile: 'fur', p: [p[2], 0.0165, p[4] - 0.01] });
  }
  // long whip tail with the kink at the tip
  const z0 = 0.15, step = 0.058;
  const tg = tube([[0, 0.262, z0], [0, 0.262, 0.28], [0, 0.262, 0.42], [0, 0.262, 0.52], [0, 0.265, 0.548], [0, 0.29, 0.553], [0, 0.303, 0.575]], [0.022, 0.0165, 0.0155, 0.0155, 0.0155, 0.014, 0.012, 0.008], { seg: 18, sides: 7 });
  b.add(tg, fur({
    skin: (x, y, z) => { const f = clamp((z - 0.16) / step, 0, 6), i = Math.min(5, Math.floor(f)), t = smooth(0.55, 1, f - i); return ['tail' + (i + 1), 'tail' + (i + 2), f >= 6 ? 1 : t]; },
    paint: (x, y, z, c) => c.lerp(point, smooth(0.17, 0.25, z)),
  }));
  return b.build();
}

// ---------------------------------------------------------------- Roadie
const TAN = '#a8672f', PALE = '#d9c39c', DARK_TAN = '#6b3c1c';
const DOG_RIG = (() => {
  const d = [['root', null, 0, 0, 0], ['body', 'root', 0, 0.118, 0], ['chest', 'body', 0, 0.122, -0.038], ['hips', 'body', 0, 0.12, 0.042],
    ['neck', 'chest', 0, 0.138, -0.058, 'YXZ'], ['head', 'neck', 0, 0.19, -0.082, 'YXZ'], ['jaw', 'head', 0, 0.173, -0.112], ['tongue', 'jaw', 0, 0.17, -0.125], ['teeth', 'head', 0, 0.1745, -0.163]];
  for (const [S, k] of [['L', -1], ['R', 1]]) d.push(['ear' + S, 'head', k * 0.04, 0.22, -0.078, 'YXZ'], ['eye' + S, 'head', k * 0.029, 0.197, -0.13]);
  d.push(['tail1', 'hips', 0, 0.14, 0.082, 'YXZ'], ['tail2', 'tail1', 0, 0.14, 0.108, 'YXZ'], ['tail3', 'tail2', 0, 0.14, 0.134, 'YXZ']);
  legRig(d, -1, 'fl', 'chest', [0.029, 0.11, -0.05], [0.031, 0.062, -0.044], [0.032, 0.013, -0.056]);
  legRig(d, 1, 'fr', 'chest', [0.029, 0.11, -0.05], [0.031, 0.062, -0.044], [0.032, 0.013, -0.056]);
  legRig(d, -1, 'bl', 'hips', [0.031, 0.108, 0.052], [0.035, 0.055, 0.08], [0.035, 0.013, 0.062]);
  legRig(d, 1, 'br', 'hips', [0.031, 0.108, 0.052], [0.035, 0.055, 0.08], [0.035, 0.013, 0.062]);
  return d;
})();
// apple dome: round high forehead, full cheeks
const dogHead = headShape(0.056, 0.053, 0.052, (x, y, z) => {
  const low = smooth(0.0, -0.9, y);
  return [x * (1 + 0.06 * smooth(-0.7, -0.1, y)) * (1 - 0.22 * low), y * (1 + 0.1 * smooth(0, 0.8, y) * Math.max(0, -z)), z * (1 + 0.06 * smooth(0.1, 0.7, y) * Math.max(0, -z))];
});
const DOG_HEAD = [0, 0.198, -0.086];

function dogGeo() {
  const b = new Builder(DOG_RIG), pale = C(PALE), dk = C(DARK_TAN);
  const fur = (o) => ({ color: TAN, tile: 'fur', rough: 0.9, ...o });
  const rows = [[-0.082, 0.124, 0.018, 0.024], [-0.062, 0.117, 0.037, 0.046], [-0.025, 0.116, 0.038, 0.044], [0.018, 0.125, 0.027, 0.03], [0.055, 0.122, 0.034, 0.036], [0.092, 0.128, 0.017, 0.022]], along = (x, y, z) => z < 0 ? ['body', 'chest', smooth(0.01, -0.04, z)] : ['body', 'hips', smooth(0.0, 0.045, z)];
  sew(b, span(9, f => onBody(rows, lerp(-0.05, 0.084, f), 0, 0.001)), 8, 0.0055, { skin: along }); patch(b, rows, -0.05, -0.012, -1.45, -0.6, 0.005, { color: '#5e2322', skin: along });
  b.add(zloft(rows, 13),
    fur({ skin: along, paint: (x, y, z, c) => { c.lerp(dk, smooth(0.135, 0.165, y) * 0.55); c.lerp(pale, clamp(smooth(0.11, 0.08, y) + smooth(-0.045, -0.075, z) * smooth(0.15, 0.12, y), 0, 1)); } }));
  for (const k of [-1, 1]) b.add(blob(0.022, 0.035, 0.032, { w: 9, h: 6 }), fur({ bone: 'hips', p: [k * 0.028, 0.104, 0.054], r: [0.3, 0, 0] }));
  b.add(tube([[0, 0.128, -0.052], [0, 0.156, -0.068], [0, 0.186, -0.084]], [0.031, 0.022, 0.024], { seg: 3, sides: 10 }),
    fur({ skin: (x, y) => y < 0.15 ? ['chest', 'neck', smooth(0.13, 0.15, y)] : ['neck', 'head', smooth(0.162, 0.185, y)], paint: (x, y, z, c) => c.lerp(pale, smooth(-0.07, -0.09, z)) }));
  // collar with a gold tag
  b.add(torus(0.0262, 0.0048, 14, 5), { bone: 'neck', color: '#8c1f26', tile: 'leather', p: [0, 0.153, -0.066], r: [PI / 2 - 0.5, 0, 0] });
  b.add(blob(0.0095, 0.0095, 0.0032, { w: 8, h: 6 }), { bone: 'neck', color: '#ffd257', metal: 0.8, rough: 0.2, emit: 0.3, p: [0, 0.128, -0.0875] });
  const eyeAt = (k) => add3(dogHead(k * 0.56, 0.02, 0.0), DOG_HEAD);
  const E = [eyeAt(-1), eyeAt(1)];
  b.add(headSurf(dogHead, DOG_HEAD, 26, 17), fur({
    bone: 'head', paint: (x, y, z, c) => {
      const front = smooth(-0.1, -0.125, z);
      c.lerp(pale, smooth(1.3, 0.8, Math.hypot(x / 0.033, (y - 0.172) / 0.026)) * front);          // muzzle
      c.lerp(pale, smooth(0.011, 0.002, Math.abs(x)) * smooth(0.235, 0.21, y) * front);             // blaze
      c.lerp(pale, smooth(0.178, 0.158, y));                                                        // throat
      for (const e of E) c.lerp(pale, smooth(1.5, 0.8, Math.hypot((x - e[0] * 0.85) / 0.012, (y - e[1] - 0.026) / 0.007)) * front); // worried eyebrows
      c.lerp(dk, smooth(0.232, 0.25, y) * 0.5);
    },
  }));
  sew(b, span(7, f => { const a = lerp(0.35, 1.25, f), p = dogHead(-0.95 - f * 0.5, a, 0.01); return [...add3(p, DOG_HEAD), ...p]; }), 4, 0.0055, { bone: 'head' }); // an old war wound, he says
  // short little snout
  b.add(blob(0.022, 0.0175, 0.029, { w: 10, h: 7, deform: (p) => [p[0] * (1 + p[2] * 9), p[1] * (1 + p[2] * 7), p[2]] }), { bone: 'head', color: PALE, tile: 'fur', p: [0, 0.18, -0.138], paint: (x, y, z, c) => c.lerp(C(TAN), smooth(0.186, 0.198, y) * 0.6) });
  b.add(blob(0.0105, 0.0085, 0.0075, { w: 10, h: 8 }), { bone: 'head', color: '#150c0c', rough: 0.08, p: [0, 0.188, -0.167] });
  b.add(sphere(0.0022, 6, 4), { bone: 'head', color: '#ffffff', emit: 0.9, p: [-0.004, 0.1925, -0.174] });
  b.add(tube([[-0.014, 0.172, -0.15], [0, 0.1745, -0.163], [0.014, 0.172, -0.15]], 0.0015, { seg: 6, sides: 3 }), { bone: 'head', color: '#43201a' });
  b.add(blob(0.015, 0.0075, 0.023, { w: 10, h: 6 }), { bone: 'jaw', color: PALE, tile: 'fur', p: [0, 0.163, -0.133] });
  b.add(blob(0.0115, 0.0045, 0.018, { w: 8, h: 4 }), { bone: 'jaw', color: '#631c26', p: [0, 0.1685, -0.134] });
  b.add(blob(0.0075, 0.003, 0.019, { w: 6, h: 4, deform: (p) => [p[0], p[1] - Math.max(0, -p[2]) ** 2 * 18, p[2]] }), { bone: 'tongue', color: '#ee8a96', emit: 0.08, p: [0, 0.1705, -0.138] });
  // very small teeth, which he believes are fangs
  for (const [x, h, r] of [[-0.0105, 0.0135, 0.0034], [-0.0035, 0.0072, 0.0028], [0.0035, 0.0072, 0.0028], [0.0105, 0.0135, 0.0034]]) {
    const g = new THREE.ConeGeometry(r, h, 5); g.rotateX(PI); b.add(g, { bone: 'teeth', color: '#fffdf4', emit: 0.25, p: [x, 0.1755 - h / 2, -0.1665 + Math.abs(x) * 0.9] });
  }
  for (const x of [-0.009, 0.009]) b.add(new THREE.ConeGeometry(0.0022, 0.009, 5), { bone: 'jaw', color: '#fffdf4', emit: 0.25, p: [x, 0.1725, -0.149] });
  for (const k of [-1, 1]) {
    const S = k < 0 ? 'L' : 'R', e = E[k < 0 ? 0 : 1], ry = -k * 0.45;
    const fwd = [Math.sin(-ry) * -1, 0, -Math.cos(ry)], f = (d) => [e[0] + k * Math.abs(fwd[0]) * d, e[1], e[2] - Math.cos(ry) * d];
    // huge wet eyes
    b.add(blob(0.0198, 0.0204, 0.006, { w: 10, h: 5 }), { bone: 'eye' + S, color: '#3a1c10', p: f(-0.001), r: [0, ry, 0] });
    b.add(tube([f(0.004).map((v, i) => v + [-0.016, 0, 0.004][i]), f(0.0085).map((v, i) => v + [0, -0.005, 0][i]), f(0.004).map((v, i) => v + [0.016, 0, 0.004][i])], [0.0008, 0.002, 0.0008], { seg: 4, sides: 3 }), { bone: 'head', color: '#3a1c10' });
    b.add(blob(0.0182, 0.0192, 0.0115, { w: 12, h: 9 }), { bone: 'eye' + S, color: '#e2d6ba', rough: 0.04, p: f(0.0), r: [0, ry, 0] });
    b.add(blob(0.0146, 0.0152, 0.004, { w: 12, h: 5 }), { bone: 'eye' + S, color: '#7a4312', rough: 0.05, p: [f(0.0093)[0] + k * 0.0016, e[1] - 0.0004, f(0.0093)[2]], r: [0, ry, 0], paint: (x, y, z, c) => c.multiplyScalar(0.75 + smooth(e[1] + 0.006, e[1] - 0.014, y)) }); // glass from two different bears
    b.add(blob(k < 0 ? 0.0083 : 0.0066, k < 0 ? 0.0088 : 0.007, 0.0035, { w: 10, h: 5 }), { bone: 'eye' + S, color: '#0b0504', rough: 0.05, p: [f(0.0118)[0] + k * 0.0022, e[1], f(0.0118)[2]], r: [0, ry, 0] });
    b.add(sphere(0.0031, 6, 4), { bone: 'eye' + S, color: '#ffffff', emit: 1, p: [f(0.0145)[0] - 0.0042, e[1] + 0.0052, f(0.0135)[2]] });
    // enormous ears
    const root = [k * 0.033, 0.224, -0.078], rot = new THREE.Euler(-0.08, -k * 0.6, -k * 0.66, 'YXZ');
    const earPart = (g, o, dz) => { g.translate(0, -0.01, dz); g.applyQuaternion(new THREE.Quaternion().setFromEuler(rot)); g.translate(...root); b.add(g, { bone: 'ear' + S, ...o }); };
    earPart(ear(0.036, 0.104, 0.012, { point: 0.8, seg: 10, rows: 6 }), fur({ paint: (x, y, z, c) => c.lerp(dk, smooth(0.27, 0.32, y) * 0.7) }), 0);
    earPart(ear(0.025, 0.08, 0.004, { point: 0.8, seg: 8, rows: 4 }), { color: '#e79c94', rough: 0.9, emit: 0.06 }, -0.0078);
  }
  for (const n of LEGS) {
    const front = n[0] === 'f';
    legGeo(b, DOG_RIG, n, front ? [0.012, 0.011, 0.0085, 0.0072, 0.0072] : [0.019, 0.0135, 0.0088, 0.0072, 0.0072], fur({ paint: (x, y, z, c) => c.lerp(pale, smooth(0.06, 0.03, y)) }), 6, 6);
    const p = DOG_RIG.find(r => r[0] === n + 'p');
    { const j = DOG_RIG.find(r => r[0] === n + 'k'); b.add(blob(0.0118, 0.0105, 0.0118, { w: 8, h: 6 }), { bone: n + 'k', color: '#7d5a3c', tile: 'brushed', p: [j[2], j[3], j[4]] }); }
    b.add(blob(0.0108, 0.0092, 0.0155, { w: 8, h: 5 }), { bone: n + 'p', color: PALE, tile: 'fur', p: [p[2], 0.0095, p[4] - 0.006] });
  }
  b.add(tube([[0, 0.138, 0.074], [0, 0.14, 0.11], [0, 0.14, 0.135], [0, 0.14, 0.162]], [0.012, 0.008, 0.006, 0.002], { seg: 8, sides: 6 }),
    fur({ skin: (x, y, z) => z < 0.108 ? ['tail1', 'tail2', smooth(0.096, 0.11, z)] : ['tail2', 'tail3', smooth(0.122, 0.138, z)] }));
  return b.build();
}

// ---------------------------------------------------------------- leg solver
// Paws are placed in model space: we undo the body's pitch so they stay on the floor in every pose.
function legSolver(rig, P) {
  const R = rig.rest, ang = (a, b) => Math.atan2(-(b.z - a.z), -(b.y - a.y));
  const rot = (y, z, p) => [y * Math.cos(p) - z * Math.sin(p), y * Math.sin(p) + z * Math.cos(p)];
  const info = {};
  for (const n of LEGS) info[n] = { l1: Math.hypot(R[n + 'k'].y - R[n].y, R[n + 'k'].z - R[n].z), l2: Math.hypot(R[n + 'p'].y - R[n + 'k'].y, R[n + 'p'].z - R[n + 'k'].z), a1: ang(R[n], R[n + 'k']), a2: ang(R[n + 'k'], R[n + 'p']), par: n[0] === 'f' ? 'chest' : 'hips' };
  // B: {p, y, z, cp, hp} = body pitch/offset and chest/hip pitch
  return (n, B, dz = 0, lift = 0, toe = 0, bend = -1) => {
    const I = info[n], body = R.body, par = R[I.par], s = R[n], q = I.par === 'chest' ? B.cp : B.hp;
    let [y, z] = rot(s.y - par.y, s.z - par.z, q);
    [y, z] = rot(y + par.y - body.y, z + par.z - body.z, B.p); y += body.y + B.y; z += body.z + B.z;
    const ty = R[n + 'p'].y + lift, tz = R[n + 'p'].z + dz, vy = ty - y, vz = tz - z;
    const d = clamp(Math.hypot(vy, vz), Math.abs(I.l1 - I.l2) + 0.002, I.l1 + I.l2 - 0.0005);
    const phi = Math.atan2(-vz, -vy), al = Math.acos(clamp((I.l1 ** 2 + d * d - I.l2 ** 2) / (2 * I.l1 * d), -1, 1));
    const w1 = phi + bend * al;
    const ky = y - Math.cos(w1) * I.l1, kz = z - Math.sin(w1) * I.l1;
    const w2 = Math.atan2(-(z + vz / Math.hypot(vy, vz) * d - kz), -(y + vy / Math.hypot(vy, vz) * d - ky));
    const r1 = Math.atan2(Math.sin(w1 - I.a1), Math.cos(w1 - I.a1)), r2 = Math.atan2(Math.sin(w2 - I.a2), Math.cos(w2 - I.a2));
    P.rot(n, r1 - B.p - q); P.rot(n + 'k', r2 - r1); P.rot(n + 'p', -r2 + toe);
  };
}

// ---------------------------------------------------------------- instance plumbing
function petMaterial(c, o) {
  const m = c.use(bodyMaterial({ softSkin: 0.55, softAll: 1, ...o })), eye = { value: 1 }, prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); sh.uniforms.uEye = eye;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uEye;').replace('totalEmissiveRadiance += diffuseColor.rgb * vSurf.x;', 'totalEmissiveRadiance += diffuseColor.rgb * vSurf.x * uEye;');
  };
  m.customProgramCacheKey = () => 'hh-pet';
  return [m, eye];
}

function makePet(kind, spec) {
  const c = new Character(spec.height); c.kind = kind;
  const rig = new Rig(spec.rig), g = cached(kind, spec.geo);
  const [mat, eye] = petMaterial(c, spec.mat); 
  c.body.add(skinned(g, rig, mat));
  const glow = halo(spec.halo, spec.haloSize * 0.8, spec.haloAmt); glow.position.y = spec.haloSize * 0.34; c.body.add(glow); c.own.push(glow.material);
  c.anchor('head', rig.by.head, 0, spec.headUp, -0.01); c.anchor('pet', rig.by.head, 0, spec.petUp, 0); c.anchor('mouth', rig.by.jaw, ...spec.mouth);
  attachHats(c, rig.by.head, spec.hatY, spec.hatScale);
  c.rig = rig;
  const P = new Poser(rig, 12), leg = legSolver(rig, P);
  let first = true, px = null, pz = 0, speed = 0, blink = 1 + Math.random() * 3, closed = 0;
  const k = { c, rig, P, leg, mat, eye, glow, phase: 0 };
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); c.place(dt, s);
    let mode = spec.modes.includes(s.mode) ? s.mode : spec.modes.includes(s.anim) ? s.anim : 'idle';
    const moved = px === null || dt <= 0 ? 0 : Math.hypot((s.x || 0) - px, (s.z || 0) - pz) / dt;
    px = s.x || 0; pz = s.z || 0; speed = lerp(speed, Math.min(8, s.speed ?? moved), Math.min(1, dt * 6));
    if (kind === 'willow' && !spec.modes.includes(s.mode)) { if (s.mode === 'lead' && speed < 0.2) mode = 'stare'; else if (s.mode === 'purr') mode = 'sit'; } // she waits by the hiding place, upright, eyes on you
    if (mode === 'idle' && speed > 0.2) mode = speed > 1.6 ? 'run' : 'walk';
    c.tick(mode, dt);
    dt = first || !dt ? 1e-4 : dt; first = false;
    P.begin();
    // body pitch / offset; applied to bones, then the paws are solved against it
    const B = { p: 0, y: 0, z: 0, cp: 0, hp: 0 };
    const commit = () => { P.rot('body', B.p); P.mov('body', 0, B.y, B.z); P.rot('chest', B.cp); P.rot('hips', B.hp); };
    const out = spec.pose(k, mode, dt, s, { B, commit, t: c.time, at: c.animT, speed });
    P.apply(dt, mode);
    out.after?.();
    blink -= dt; if (blink < 0) { blink = 2 + Math.random() * 4; closed = out.slowBlink ? 0.45 : 0.13; } closed = Math.max(0, closed - dt);
    const e = closed > 0 && !out.noBlink ? 0.08 : out.eyes;
    rig.by.eyeL.scale.set(1, e, 1); rig.by.eyeR.scale.set(1, e, 1);
    c.light(s, dt);
  };
  c.update(0, {});
  return c;
}

// ---------------------------------------------------------------- Willow's poses
function catPose(k, mode, dt, s, { B, commit, t, at, speed }) {
  const { c, rig, P, leg } = k;
  const br = Math.sin(t * 2.2);
  // tail: each joint's [lift, sweep], lift positive = up
  const tail = (fn) => { for (let i = 1; i <= 7; i++) { const [up, yaw = 0, roll = 0] = fn(i, (i - 1) / 6); P.rot('tail' + i, -up, yaw, roll); } };
  const stand = (lifts = {}) => { for (const n of LEGS) leg(n, B, ...(lifts[n] || [])); };
  const head = (x = 0, y = 0, z = 0) => P.rot('head', x, y, z);
  const ears = (back, out = 0) => { P.rot('earL', back, 0, out); P.rot('earR', back, 0, -out); };
  const flick = Math.pow(Math.max(0, Math.sin(t * 0.9) * Math.sin(t * 2.3)), 4);
  let eyes = 1, eyeGlow = 1, slowBlink = true, noBlink = false;
  // sitting upright: haunches down, forelegs straight, tail wrapped to the front
  const sit = () => { B.p = 0.78; B.y = -0.075; B.z = 0.045; B.cp = 0.06; B.hp = -0.1; };
  const sitLegs = (right = null, left = null) => {
    leg('fl', B, ...(left || [0.028, 0])); leg('fr', B, ...(right || [0.028, 0]));
    for (const n of ['bl', 'br']) leg(n, B, -0.075, 0, 0);
    P.rot('neck', -0.45); head(-0.32);
  };
  // tail laid on the floor and curled round to the paws: given as world directions, whatever the hips are doing
  const wrap = (down, flickAmt = 1) => {
    const parent = new THREE.Quaternion().setFromEuler(new THREE.Euler(B.p + B.hp, 0, 0));
    [1.35, 2.45, 2.95, 3.15, 3.45, 4.0, 4.65].forEach((yaw, i) => {
      const lift = i === 6 ? -flick * flickAmt * 0.9 : 0, q = new THREE.Quaternion().setFromEuler(new THREE.Euler((down[i] || 0) + lift, yaw, 0, 'YXZ'));
      const e = new THREE.Euler().setFromQuaternion(parent.invert().multiply(q), 'YXZ'); P.rot('tail' + (i + 1), e.x, e.y, e.z); parent.copy(q);
    });
  };
  const loose = (amp = 1) => tail((i, u) => [[-0.5, -0.3, -0.05, 0.25, 0.4, 0.42, 0.3][i - 1] + Math.sin(t * 1.7 - i * 0.6) * 0.04 * amp, Math.sin(t * 1.3 - i * 0.55) * 0.09 * i / 3 * amp + (i > 5 ? flick * Math.sin(t * 9) * 0.35 : 0)]);
  switch (mode) {
    case 'walk': case 'run': case 'sniff': {
      const run = mode === 'run';
      const nose = mode === 'sniff' ? 1 : 0, S = run ? 0.1 : 0.05 + 0.035 * clamp(speed, 0, 1); // paws stay where they are put: the legs go round exactly as fast as she travels
      k.phase += dt * (run ? clamp(speed * 3.4, 11, 18) : Math.min(14, speed / S)); const go = run ? 1 : clamp(speed * 5, 0, 1);
      const ph = k.phase;
      if (run) { B.y = -0.012 + Math.sin(ph) * 0.028; B.p = Math.sin(ph + 1.2) * 0.14; B.cp = Math.sin(ph) * 0.12; B.hp = -Math.sin(ph) * 0.2; }
      else { B.y = -0.004 - 0.02 * nose + Math.abs(Math.sin(ph)) * 0.006 * go; B.p = -0.1 * nose; P.rot('chest', 0, Math.sin(ph) * 0.05, 0); P.rot('hips', 0, -Math.sin(ph) * 0.07, Math.sin(ph) * 0.05); }
      commit();
      const off = run ? { fl: 0, fr: 0.5, bl: PI, br: PI + 0.5 } : { fl: 0, br: PI * 0.5, fr: PI, bl: PI * 1.5 };
      for (const n of LEGS) { const a = ph + off[n], up = Math.max(0, Math.sin(a)); leg(n, B, Math.cos(a) * S * go, up * (run ? 0.075 : 0.032) * go, up * (run ? -0.9 : -0.6) * go); }
      if (nose) { const sw = Math.sin(t * 1.1) * 0.45 + Math.sin(t * 0.47) * 0.25; P.rot('neck', -0.95, sw * 0.5, 0); head(0.1 + Math.sin(t * 9) * 0.03 * smooth(0.2, 0.6, Math.sin(t * 0.8)), sw * 0.4, 0); ears(-0.1); }
      else { P.rot('neck', run ? -0.35 : -0.05 - 0.06 * Math.sin(ph * 2)); head(run ? 0.3 - B.p : 0.02 + Math.sin(ph * 2) * 0.03, Math.sin(t * 0.43) * 0.2 * (1 - go * 0.5)); }
      if (run) { ears(0.5, 0.2); tail((i) => [i === 1 ? 0.1 : Math.sin(ph - i * 0.7) * 0.1 + 0.015, Math.sin(ph * 0.5 - i * 0.5) * 0.05]); }
      else tail((i) => [[0.55, 0.4, 0.2, 0.1, 0.05, -0.15, -0.35][i - 1], Math.sin(ph * 0.5 - i * 0.6) * 0.1]);
      break;
    }
    case 'sit': {
      sit(); commit(); sitLegs(); wrap([0.6, 0.25], 1);
      head(br * 0.015, Math.sin(t * 0.37) * 0.3, Math.sin(t * 0.29) > 0.75 ? 0.2 : 0);
      break;
    }
    case 'groom': {
      sit(); commit();
      const cyc = at % 5.2, wash = smooth(3.0, 3.4, cyc) * smooth(5.2, 4.8, cyc), lick = Math.sin(t * 9);
      sitLegs([-0.085 - wash * 0.005, 0.225 + wash * 0.035 + lick * 0.01 * (1 - wash * 0.5), -1.5, -1]);
      wrap([0.6, 0.25], 0.5);
      P.rot('neck', -0.62 + wash * 0.2); head(-0.42 - lick * 0.08 + wash * 0.15, 0.32 + wash * (0.15 + lick * 0.1), -0.12 - wash * 0.3);
      P.rot('jaw', -0.2 * Math.max(0, lick) * (1 - wash)); P.rot('fr', 0, 0, -0.16);
      eyes = 0.14; noBlink = true; break;
    }
    case 'stare': {
      sit(); B.p = 0.82; commit(); sitLegs();
      wrap([0.6, 0.25], 0);
      ears(-0.12, -0.05);
      const la = c.lookAngles(s, 0.38); if (la) { P.rot('neck', 0, clamp(la[0], -1.2, 1.2) * 0.4, 0); head(clamp(la[1], -0.4, 0.8) * 0.6, clamp(la[0], -1.2, 1.2) * 0.6, 0); }
      head(-0.02, 0, smooth(1.6, 2.4, at) * 0.14);
      eyeGlow = 1 + 1.9 * smooth(0, 0.9, at); noBlink = true; break;
    }
    case 'rub': {
      const w = Math.sin(t * 2.1);
      B.y = 0.05; B.cp = -0.62; B.hp = 0.58; commit();
      stand({ fl: [-0.01 + Math.max(0, w) * 0.012], fr: [-0.01], bl: [-0.015], br: [-0.015 - Math.max(0, -w) * 0.012] });
      P.mov('body', w * 0.022, 0, 0); P.rot('body', 0, 0.06 * Math.cos(t * 2.1), -w * 0.17); P.rot('chest', 0, w * 0.12, 0); P.rot('hips', 0, -w * 0.1, 0);
      P.rot('neck', 0.05, w * 0.15, 0); head(-0.05, w * 0.3, -w * 0.45 - 0.15); ears(0.12);
      tail((i) => [i === 1 ? 1.25 : i < 5 ? 0.12 : -0.32, 0, i > 3 ? Math.sin(t * 3 - i * 0.6) * 0.16 : -w * 0.1]);
      eyes = 0.1; noBlink = true; break;
    }
    case 'sleep': {
      B.y = -0.153 + br * 0.002; commit();
      for (const n of LEGS) { P.scale(n, 0.45); P.mov(n, 0, n[0] === 'f' ? 0.01 : 0.015, 0); }
      P.rot('fl', 1.2); P.rot('fr', 1.2); P.rot('bl', 1.4); P.rot('br', 1.4); P.rot('flk', 0.35); P.rot('frk', 0.35);
      P.scale('chest', 1.06 + br * 0.012); P.scale('neck', 0.95);
      P.mov('neck', 0, -0.015, 0.02); P.rot('neck', -0.15); head(-0.12 + br * 0.01, 0.16, 0.08); ears(0.1, 0.12);
      wrap([0.85, 0.55], 0.6);
      eyes = 0.08; noBlink = true; break;
    }
    case 'stretch': {
      const u = smooth(0, 0.7, at % 4.5) * smooth(3.6, 2.7, at % 4.5);
      B.p = -0.52 * u; B.y = -0.03 * u; B.z = 0.04 * u; B.cp = -0.14 * u; B.hp = 0.1 * u; commit();
      stand({ fl: [-0.135 * u], fr: [-0.135 * u], bl: [0.0], br: [0.0] });
      P.rot('neck', 0.22 * u); head(0.42 * u - 0.05); ears(0.25 * u, 0.15 * u); P.rot('jaw', -0.55 * smooth(1.0, 1.4, at % 4.5) * smooth(2.4, 2.0, at % 4.5));
      tail((i) => [i === 1 ? 0.3 + 0.9 * u : 0.1 + 0.05 * u, Math.sin(t * 1.5 - i * 0.5) * 0.06]);
      eyes = 1 - 0.9 * u; noBlink = u > 0.3; break;
    }
    case 'pounce': {
      const cyc = at % 2.2, wind = smooth(0, 0.3, cyc), j = clamp((cyc - 1.15) / 0.55, 0, 1), air = Math.sin(j * PI), land = smooth(1.7, 1.8, cyc) * smooth(2.2, 1.9, cyc);
      const crouch = wind * (cyc < 1.15 ? 1 : 0), wig = Math.sin(t * 19) * crouch * smooth(0.45, 0.6, cyc);
      B.y = -0.092 * crouch - 0.055 * land + air * 0.21; B.p = -0.06 * crouch + Math.sin(j * TAU) * 0.42; B.z = -0.14 * air + 0.02 * crouch; B.hp = -0.22 * crouch; B.cp = -0.05 * crouch;
      commit();
      if (air > 0.04) { leg('fl', B, -0.19, B.y * 0.75, -0.6); leg('fr', B, -0.17, B.y * 0.7, -0.6); leg('bl', B, 0.085, B.y * 0.55, -1.0); leg('br', B, 0.07, B.y * 0.55, -1.0); }
      else stand({ fl: [-0.03 * crouch], fr: [-0.03 * crouch], bl: [-0.02, Math.max(0, wig) * 0.012], br: [-0.02, Math.max(0, -wig) * 0.012] });
      P.rot('hips', 0, wig * 0.14, wig * 0.09);
      P.rot('neck', -0.3 * crouch); head(0.3 * crouch - B.p * 0.5); ears(-0.1 + air * 0.4, crouch * 0.1);
      tail((i) => [i === 1 ? -0.3 * crouch + 0.3 * air : -0.01 * crouch + 0.06 * air, (i > 4 ? Math.sin(t * 12) * 0.4 * crouch : 0)]);
      noBlink = true; break;
    }
    default: {
      B.y = -0.002; commit(); stand();
      P.mov('chest', 0, br * 0.002, 0); P.rot('neck', -0.02); head(br * 0.012, Math.sin(t * 0.31) * 0.34, Math.sin(t * 0.23) > 0.7 ? 0.18 : 0);
      ears(flick * 0.25);
      loose(1);
    }
  }
  if (s.look && ['idle', 'sit', 'walk'].includes(mode)) { const la = c.lookAngles(s, 0.38); if (la) { P.rot('neck', 0, clamp(la[0], -1.2, 1.2) * 0.35, 0); head(clamp(la[1], -0.4, 0.8) * 0.4, clamp(la[0], -1.2, 1.2) * 0.45, 0); } }
  if (s.eyes) { eyeGlow = 2.9; noBlink = true; } // two blue lights to run after
  k.eye.value = lerp(k.eye.value, eyeGlow, Math.min(1, dt * 8));
  k.glow.material.opacity = 0.13 + (mode === 'stare' ? 0.12 * smooth(0, 1.2, at) : 0);
  return {
    eyes, slowBlink, noBlink,
    after: () => {
      const g = clamp((k.eye.value - 1) / 1.9, 0, 1);
      if (g > 0.02 && !k.gleam) k.gleam = ['L', 'R'].map((S) => { const h = halo(0x3aa0ff, 0.075, 0); h.position.set(0, 0, -0.022); rig.by['eye' + S].add(h); c.own.push(h.material); return h; });
      if (k.gleam) for (const h of k.gleam) { h.visible = g > 0.02; h.material.opacity = g * 0.8; }
    },
  };
}

// ---------------------------------------------------------------- Roadie's poses
function dogPose(k, mode, dt, s, { B, commit, t, at, speed }) {
  const { c, rig, P, leg } = k;
  const br = Math.sin(t * 7);
  const head = (x = 0, y = 0, z = 0) => P.rot('head', x, y, z);
  const ears = (back, out = 0) => { P.rot('earL', back, 0, out); P.rot('earR', back, 0, -out); };
  const tail = (l1, l2, l3, sway = 0) => { P.rot('tail1', -l1, sway, 0); P.rot('tail2', -l2, sway * 0.7, 0); P.rot('tail3', -l3, sway * 0.5, 0); };
  const stand = (o = {}) => { for (const n of LEGS) leg(n, B, ...(o[n] || [])); };
  const fear = clamp(s.fear ?? (mode === 'shiver' ? 0.7 : 0), 0, 1);
  let eyes = 1, teeth = 0, tremble = 0.25, noBlink = false, pant = 0;
  const gait = (rate, stride, height, bound) => {
    k.phase += dt * rate; const ph = k.phase;
    B.y += Math.abs(Math.sin(ph)) * height * 0.45; B.p += Math.sin(ph * (bound ? 1 : 2)) * (bound ? 0.14 : 0.03 * Math.min(1, stride * 40)); commit();
    const off = bound ? { fl: 0, fr: 0.35, bl: PI, br: PI + 0.35 } : { fl: 0, br: 0.1, fr: PI, bl: PI + 0.1 };
    for (const n of LEGS) { const a = ph + off[n], up = Math.max(0, Math.sin(a)); leg(n, B, Math.cos(a) * stride, up * height, -up * 0.8); }
    ears(Math.sin(ph * 2) * 0.09);
  };
  switch (mode) {
    case 'sniff': { // nose down, back and forth, a pause to think about it
      const sw = Math.sin(t * 1.9) * 0.4 + Math.sin(t * 0.7) * 0.3, go = clamp(speed * 5, 0, 1); B.p = -0.2; B.y = -0.012; gait(Math.min(22, speed / 0.036), 0.036 * go, 0.022 * go, false); P.rot('neck', -0.75, sw * 0.5, 0); head(-0.1 + Math.sin(t * 13) * 0.035 * smooth(-0.2, 0.4, Math.sin(t * 1.3)), sw * 0.35, 0); tail(0.8, 0.35, 0.25, Math.sin(t * 11) * 0.3); tremble = 0; break; }
    case 'walk': // a proud little prance
      gait(clamp(speed / 0.042, 4, 26), 0.042 * clamp(speed * 5, 0, 1), 0.026, false); P.rot('neck', 0.14); head(-0.04); tail(1.05, 0.55, 0.4, Math.sin(k.phase * 0.5) * 0.25); pant = 0.6; tremble = 0; break;
    case 'run': { // legs a blur
      gait(clamp(speed * 7.5, 30, 38), 0.052, 0.036, false); P.rot('neck', -0.1); ears(0.55, 0.12); tail(0.3, 0.1, 0.05, Math.sin(t * 20) * 0.2); pant = 1; tremble = 0; break;
    }
    case 'sit': {
      B.p = 0.66; B.y = -0.035; B.z = 0.02; B.hp = -0.05; commit();
      leg('fl', B, 0.014); leg('fr', B, 0.014); leg('bl', B, -0.038); leg('br', B, -0.038);
      P.rot('neck', -0.4); head(-0.24, Math.sin(t * 0.6) * 0.2, Math.sin(t * 0.47) > 0.45 ? 0.42 : 0); tail(-0.45, 0.05, 0.05, Math.sin(t * 9) * 0.3); tremble = 0.2; break;
    }
    case 'lean': {
      const u = smooth(0, 0.7, at); B.p = 0.66; B.y = -0.035; B.z = 0.02; B.hp = -0.05; commit(); leg('fl', B, 0.014); leg('fr', B, 0.014); leg('bl', B, -0.038); leg('br', B, -0.038);
      P.rot('neck', -0.3); head(-0.1, 0, 0.3 * u); P.rot('body', 0, 0, 0.16 * u); ears(0.35 * u, 0.15); tail(-0.45, 0.05, 0.05, Math.sin(t * 8) * 0.25); eyes = 1 - 0.7 * u; tremble = 0.25 * (1 - u); break; // he stops shaking, nearly
    }
    case 'beg': { // up on his haunches, paws dangling
      const w = Math.sin(t * 5.5);
      B.p = 1.28; B.y = -0.038; B.z = 0.038; commit();
      for (const [n, d] of [['fl', 1], ['fr', -1]]) { P.rot(n, -0.1 + w * d * 0.16); P.rot(n + 'k', 1.05 + w * d * 0.14); P.rot(n + 'p', -0.6); }
      leg('bl', B, -0.04); leg('br', B, -0.04);
      P.rot('neck', -0.65); head(-0.55, 0, 0.3 * Math.sin(t * 1.9)); ears(0.05, 0.12); tail(-0.95, 0.05, 0.05, Math.sin(t * 14) * 0.6); tremble = 0.35; pant = 0.8; break;
    }
    case 'bark': { // every bark is so big it shoves him backwards, then he stamps back into place
      const T = 1.9, u = at % T, n = Math.min(2, Math.floor(u / 0.36)), v = u < 1.08 ? (u - n * 0.36) / 0.36 : 1;
      const hop = u < 1.08 ? Math.sin(clamp(v / 0.6, 0, 1) * PI) : 0;
      const yap = u < 1.08 ? smooth(0, 0.12, v) * smooth(0.75, 0.45, v) : 0;
      const back = u < 1.08 ? (n + smooth(0, 0.6, v)) * 0.038 : 0.114 * smooth(T - 0.1, 1.2, u);
      const ret = u > 1.2 ? Math.sin(t * 34) : 0, stomp = u > 1.2 && u < T - 0.1 ? 1 : 0;
      B.z = back; B.y = hop * 0.06; B.p = yap * 0.3 - (stomp ? 0.08 : 0); commit();
      for (const nm of LEGS) { const f = nm[0] === 'f', side = nm[1] === 'l' ? 1 : -1; leg(nm, B, back + (f ? -0.028 : 0.012) * hop + (stomp ? ret * side * 0.018 : 0), hop * (f ? 0.065 : 0.038) + stomp * Math.max(0, ret * side) * 0.025, -hop * 0.6); }
      P.rot('neck', yap * 0.25); head(yap * 0.42 + 0.04); P.rot('jaw', -yap * 0.85); ears(-hop * 0.2 + yap * 0.45, hop * 0.15); tail(1.2, 0.3, 0.2, Math.sin(t * 25) * 0.15);
      teeth = 1; tremble = 0; noBlink = true; eyes = yap > 0.3 ? 0.62 : 1.05; break;
    }
    case 'growl': { // small, low, vibrating, terribly serious
      B.y = -0.022; B.p = -0.13; B.z = 0.008; commit();
      stand({ fl: [-0.03], fr: [-0.03], bl: [0.008], br: [0.008] });
      P.rot('neck', -0.12); head(0.15); P.rot('jaw', -0.48 - Math.abs(Math.sin(t * 31)) * 0.1); ears(0.75, 0.3); tail(1.25, 0.05, 0.05, Math.sin(t * 40) * 0.05);
      P.rot('eyeL', 0, 0, -0.38); P.rot('eyeR', 0, 0, 0.38); teeth = 1; eyes = 0.55; tremble = 0.8; noBlink = true; break;
    }
    case 'shiver': {
      B.y = -0.012 - 0.024 * fear; B.z = 0.01; B.p = 0.06 * fear; B.hp = 0.3 * fear; commit();
      stand({ fl: [0.006 * fear, at % 1.6 < 1 ? 0.018 : 0.012], bl: [-0.02 * fear], br: [-0.02 * fear] });
      P.rot('neck', -0.15 * fear); head(-0.12 - 0.05 * fear, Math.sin(t * 2.3) * 0.28 * fear, Math.sin(t * 1.1) * 0.12); ears(0.3 + fear * 0.55, 0.25 * fear); tail(-0.5 - fear * 0.9, -0.5 * fear, -0.4 * fear);
      eyes = 1 + 0.2 * fear; tremble = 0.5 + fear * 2.2; noBlink = fear > 0.6; break;
    }
    case 'charge': { // ears flat, chin out, the hero of the hour
      B.p = -0.08; B.y = -0.008;
      gait(clamp(speed * 7.5, 25, 34), 0.055, 0.042, true);
      P.rot('neck', -0.3); head(0.34); ears(1.3, 0.18); P.rot('jaw', -0.55); tail(0.35, 0.15, 0.1, Math.sin(t * 28) * 0.12); P.rot('eyeL', 0, 0, -0.3); P.rot('eyeR', 0, 0, 0.3); teeth = 1; eyes = 0.72; tremble = 0; noBlink = true; break;
    }
    case 'bite': { // hanging from something by the teeth; swings about the mouth
      const sw = Math.sin(at * 7.5), a = 0.95 + sw * 0.38, roll = Math.sin(at * 3.7) * 0.22;
      const m = [0, 0.172, -0.152], y = m[1] * Math.cos(a) - m[2] * Math.sin(a), z = m[1] * Math.sin(a) + m[2] * Math.cos(a);
      P.rot('root', a, 0, roll); P.mov('root', Math.sin(roll) * 0.12, (s.biteY ?? 0.3) - y, m[2] - z);
      commit();
      const kick = Math.sin(t * 13);
      for (const [n, d] of [['fl', 1], ['fr', -1]]) { P.rot(n, 0.35 - sw * 0.25 + kick * d * 0.22); P.rot(n + 'k', 0.5); }
      for (const [n, d] of [['bl', 1], ['br', -1]]) { P.rot(n, -a * 0.6 - sw * 0.35 + kick * d * 0.55); P.rot(n + 'k', 0.3 + Math.max(0, kick * d) * 0.6); }
      P.rot('neck', -a * 0.3); head(-a * 0.45, 0, -roll + Math.sin(t * 17) * 0.08); P.rot('jaw', -0.16); ears(0.7 + sw * 0.35, 0.3); tail(-0.2 - sw * 0.4, -0.2, -0.2, Math.sin(t * 8) * 0.3);
      teeth = 1; eyes = 0.45; tremble = 0.4; noBlink = true; break;
    }
    case 'carried': { // origin is the carrier's chest: tucked in their arms, head poking out
      const yaw = 0.95;
      P.rot('root', 0, yaw, 0); P.mov('root', 0.015, -0.155, -0.21);
      P.rot('body', 0.16 + br * 0.004);
      for (const n of LEGS) { P.scale(n, 0.75); P.mov(n, 0, 0.012, 0); }
      P.rot('fl', 1.25); P.rot('fr', 1.25); P.rot('flk', 0.35); P.rot('frk', 0.5); P.rot('bl', 1.15); P.rot('br', 1.15);
      P.rot('neck', 0.05, -yaw * 0.45, 0); head(-0.12, -yaw * 0.5 + Math.sin(t * 0.8) * 0.2, Math.sin(t * 0.55) > 0.5 ? 0.32 : 0); tail(-1.1, -0.6, -0.5, Math.sin(t * 6) * 0.2); ears(0.12, 0.08); tremble = 0.5; pant = 0.3; break;
    }
    case 'sleep': {
      const sl = Math.sin(t * 2.4);
      B.y = -0.079 + sl * 0.0015; commit();
      for (const n of LEGS) { P.scale(n, 0.6); P.mov(n, 0, 0.008, 0); }
      P.rot('fl', 1.35); P.rot('fr', 1.35); P.rot('bl', 1.4); P.rot('br', 1.4);
      P.scale('chest', 1.04 + sl * 0.03); P.rot('chest', 0, 0.3, 0); P.rot('hips', 0, -0.4, 0);
      P.mov('neck', 0, -0.024, 0); P.rot('neck', -0.2, 0.4, 0); head(0.02, 0.35, 0.28); ears(1.0 + Math.pow(Math.max(0, Math.sin(t * 1.3)), 30) * 0.5, 0.35);
      tail(-0.2, 0, 0, 1.25); eyes = 0.07; tremble = 0; noBlink = true; break;
    }
    default: { // trembling slightly, one paw up
      const lift = smooth(0.2, 0.8, Math.sin(t * 0.8) + 0.4);
      B.y = -0.001; commit();
      stand({ fr: [-0.012 * lift, 0.04 * lift, -1.2 * lift] });
      P.rot('neck', 0.03); head(Math.sin(t * 1.3) * 0.04, Math.sin(t * 0.53) * 0.35, Math.sin(t * 0.41) > 0.5 ? 0.36 : 0);
      ears(Math.pow(Math.max(0, Math.sin(t * 2.1) * Math.sin(t * 3.4)), 6) * 0.5); tail(0.95, 0.45, 0.3, Math.sin(t * 8) * 0.22); tremble = 0.45;
    }
  }
  if (s.look && ['idle', 'sit', 'walk', 'beg', 'growl'].includes(mode)) { const la = c.lookAngles(s, 0.2); if (la) { P.rot('neck', clamp(la[1], -0.4, 1) * 0.3, clamp(la[0], -1.2, 1.2) * 0.4, 0); head(clamp(la[1], -0.4, 1) * 0.45, clamp(la[0], -1.2, 1.2) * 0.45, 0); } }
  if (mode !== 'shiver') tremble += fear * 1.8;
  P.scale('teeth', teeth ? 1 : 0.001);
  if (pant > 0) { const p = (0.6 + 0.4 * Math.sin(t * 16)) * pant; P.rot('jaw', -0.34 * p); P.mov('tongue', 0, 0, -0.008 * p); P.rot('tongue', -0.5 * p); }
  else if (!teeth) P.scale('tongue', 0.4);
  return {
    eyes, noBlink,
    after: () => { // the shake goes on top of the pose so the springs cannot damp it
      const j = tremble * (Math.sin(t * 67) + Math.sin(t * 43) * 0.6);
      rig.by.body.position.x += j * 0.00085; rig.by.head.rotation.z += j * 0.014; rig.by.earL.rotation.z += j * 0.02; rig.by.earR.rotation.z -= j * 0.02; rig.by.tail1.rotation.y += j * 0.05;
    },
  };
}

// ---------------------------------------------------------------- public
export function createWillow() {
  return makePet('willow', {
    height: 0.5, rig: CAT_RIG, geo: catGeo, pose: catPose, modes: ['idle', 'walk', 'run', 'sit', 'groom', 'stare', 'rub', 'sleep', 'stretch', 'pounce', 'sniff'],
    mat: { glow: 0x2b221b, rim: 0xa8d8ff, rimAmt: 0.75 }, halo: 0x9fc8ff, haloSize: 0.95, haloAmt: 0.13,
    headUp: 0.015, petUp: 0.09, mouth: [0, -0.008, -0.055], hatY: 0.012, hatScale: 0.25,
  });
}
export function createRoadie() {
  return makePet('roadie', {
    height: 0.33, rig: DOG_RIG, geo: dogGeo, pose: dogPose, modes: ['idle', 'walk', 'run', 'sit', 'bark', 'growl', 'shiver', 'charge', 'bite', 'carried', 'sleep', 'beg', 'sniff', 'lean'],
    mat: { glow: 0x46301c, rim: 0xb4deff, rimAmt: 0.8 }, halo: 0xffd8a8, haloSize: 0.62, haloAmt: 0.13,
    headUp: 0.01, petUp: 0.075, mouth: [0, -0.002, -0.05], hatY: 0.012, hatScale: 0.21,
  });
}
export const PETS = { willow: createWillow, roadie: createRoadie };
PETS.benny = createBenny;
