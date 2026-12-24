// THORNE the gardener and the topiary beasts. All geometry is made here.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, seeded, surface, loft, blob, tube, torus, Rig, Builder, Poser, skinned, cached,
  bodyMaterial, halo } from './core.js';
import { Character } from './base.js';

const PI = Math.PI, TAU = PI * 2;
const col = (h) => new THREE.Color(h);
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const f = smooth(0, 1, x - i), g = smooth(0, 1, y - j), h = smooth(0, 1, z - k);
  const n = (a, b, c) => hash(i + a, j + b, k + c);
  return lerp(lerp(lerp(n(0, 0, 0), n(1, 0, 0), f), lerp(n(0, 1, 0), n(1, 1, 0), f), g),
    lerp(lerp(n(0, 0, 1), n(1, 0, 1), f), lerp(n(0, 1, 1), n(1, 1, 1), f), g), h);
}

// ------------------------------------------------------------ foliage kit
// A clump of pointed, folded leaves. Every leaf is 4 triangles with a dark midrib and frosted margin,
// so the silhouette stays leafy at phone size without any alpha textures.
const LEAF_DARK = ['#1d3823', '#274a2c', '#34583a', '#213f2a', '#3b5436'];
function leaves(b, list, o = {}) {
  const pos = [], uv = [], idx = [], cols = [];
  const R = seeded(o.seed ?? 3);
  for (const { p, n, len, snow = 0 } of list) {
    const N = V(...n).normalize();
    let T = V(R() - 0.5, R() - 0.75, R() - 0.5);
    T.addScaledVector(N, -T.dot(N)).normalize();
    const S = V().crossVectors(N, T), P = V(...p), w = len * (0.27 + R() * 0.1), lift = len * 0.22;
    const at = (t, s, h) => P.clone().addScaledVector(T, t * len).addScaledVector(S, s * w).addScaledVector(N, h);
    // base, left, tip, right, midrib
    const vs = [at(-0.5, 0, 0), at(-0.05, -1, lift * 0.55), at(0.62, 0, lift * 0.1), at(-0.05, 1, lift * 0.55), at(0.02, 0, 0)];
    const base = pos.length / 3;
    for (const v of vs) { pos.push(v.x, v.y, v.z); uv.push(0.5, 0.5); }
    idx.push(base, base + 4, base + 1, base + 1, base + 4, base + 2, base + 2, base + 4, base + 3, base + 3, base + 4, base);
    const dead = R() < (o.dead ?? 0.05);
    const c0 = col(dead ? '#33251a' : LEAF_DARK[(R() * LEAF_DARK.length) | 0]);
    const frost = col(dead ? '#8a765e' : '#6f978f'), white = col('#c4d2e4');
    const edge = c0.clone().lerp(frost, 0.3 + R() * 0.45).lerp(white, snow * 0.8), tip = edge.clone().lerp(white, 0.25 + snow * 0.5);
    cols.push(c0.clone().multiplyScalar(0.7), edge, tip, edge.clone().multiplyScalar(0.85), c0.clone().lerp(white, snow * 0.75));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  let i = 0;
  b.add(g, { ...o, color: '#ffffff', rough: 0.62, paint: (x, y, z, c) => c.copy(cols[i++]) });
}
// loose tuft around a point
function tuft(b, R, c, r, n, o = {}) {
  const list = [], rx = o.rx ?? r, ry = o.ry ?? r, rz = o.rz ?? r;
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, z = R() * 2 - 1, q = Math.sqrt(1 - z * z), d = 0.45 + R() * 0.6;
    const dir = [q * Math.cos(a), z, q * Math.sin(a)];
    list.push({ p: [c[0] + dir[0] * rx * d, c[1] + dir[1] * ry * d, c[2] + dir[2] * rz * d], n: [dir[0] + (R() - 0.5), dir[1] + (R() - 0.3), dir[2] + (R() - 0.5)], len: (o.len ?? 0.085) * 0.93 * (0.75 + R() * 0.55), snow: dir[1] > 0.6 && R() < (o.snow ?? 0.25) ? 0.7 : 0 });
  }
  leaves(b, list, { ...o, seed: (R() * 1e6) | 0 });
}
function thorn(b, at, dir, len, r, o) {
  const g = new THREE.ConeGeometry(r, len, 3, 1, true);
  const d = V(...dir).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d);
  g.translate(0, len / 2, 0); g.applyQuaternion(q); g.translate(...at);
  b.add(g, { color: '#6d5a48', rough: 0.55, ...o });
}
// set while building the low-quality geometry: fewer segments, sides and thorns
let LOW = false;
// gnarled bark stem with thorns along it
function vine(b, R, pts, radii, o = {}) {
  const P = pts.map(p => V(...p)), seg = LOW ? Math.max(2, Math.ceil((o.seg ?? 10) * 0.65)) : o.seg ?? 10, sides = LOW ? 3 : o.sides ?? 5;
  const thorns = Math.floor((o.thorns ?? 0) * (LOW ? 0.34 : 1));
  b.add(tube(P, radii, { seg, sides }), { tile: 'hair', color: o.color ?? '#3a2b20', rough: 0.9, bone: o.bone, skin: o.skin, flow: o.flow, emit: o.emit,
    paint: (x, y, z, c) => { c.multiplyScalar(0.65 + noise(x * 26, y * 14, z * 26) * 0.8); if (noise(x * 9, y * 9, z * 9) > 0.68) c.lerp(col('#4c5a4a'), 0.5); } });
  const curve = new THREE.CatmullRomCurve3(P);
  for (let i = 0; i < thorns; i++) {
    const t = (i + 0.5) / thorns, p = curve.getPointAt(t), tg = curve.getTangentAt(t);
    const n = V(R() - 0.5, R() - 0.5, R() - 0.5); n.addScaledVector(tg, -n.dot(tg)).normalize();
    const k = t * (radii.length - 1), j = Math.min(radii.length - 2, k | 0), r = lerp(radii[j], radii[j + 1], k - j);
    const at = p.addScaledVector(n, r * 0.8);
    thorn(b, [at.x, at.y, at.z], [n.x + tg.x * 0.6, n.y + tg.y * 0.6, n.z + tg.z * 0.6], 0.035 + R() * 0.035, 0.008 + r * 0.12, { bone: o.bone, skin: o.skin, flow: o.flow });
  }
}
// lumpy drift of snow
function snow(b, p, rx, ry, rz, o = {}) {
  b.add(blob(rx * 1.12, ry * 0.75, rz * 1.12, { w: Math.min(o.w ?? 8, 8), h: 3, deform: (q) => { const k = 0.7 + noise(q[0] * 22 + p[0] * 9, q[1] * 22, q[2] * 22 + p[2] * 9) * 0.65; return [q[0] * k, q[1] > 0 ? q[1] * k : q[1] * 0.35, q[2] * k]; } }),
    { color: '#8795b4', tile: 'wool', rough: 0.95, p, r: o.r, bone: o.bone, skin: o.skin, flow: o.flow,
      paint: (x, y, z, c) => c.multiplyScalar(0.85 + noise(x * 30, y * 30, z * 30) * 0.3) });
}

// five pointed petals round a gold eye, 15 triangles, facing -Z
function flower(b, p, r, spin, o) {
  const pos = [0, 0, 0], uv = [0.5, 0.5], idx = [];
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * TAU + spin, k = i % 4 === 0 ? 0.3 : i % 4 === 2 ? 1.05 : 0.88;
    pos.push(Math.sin(a) * r * k, Math.cos(a) * r * k, -r * 0.35 * k); uv.push(0.5, 0.5);
    idx.push(0, 1 + (i + 1) % 20, 1 + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  b.add(g, { ...o, color: '#eef2ff', emit: 0.3, p, paint: (x, y, z, c) => { if (Math.hypot(x - p[0], y - p[1]) < 0.005) c.set('#ffc040'); } });
}

// a ragged sheet of lying snow over fn(u, t)
function drift(b, nu, fn, o, flip = false) {
  b.add(surface(nu, 2, fn, { closed: false, flip: !flip, uvScale: [6, 1] }), { color: '#8795b4', tile: 'wool', rough: 0.95, ...o, paint: (x, y, z, c) => c.multiplyScalar(0.8 + noise(x * 25, y * 25, z * 25) * 0.4) });
}

// keep the lowest foot on the snow: each entry is [bone, point in that bone's frame, rest height]
function grounder(c, rig, feet) {
  const v = V(), o = V();
  return () => {
    c.root.updateWorldMatrix(true, true); c.root.getWorldPosition(o);
    let under = 0;
    for (const [bone, p, rest] of feet) under = Math.min(under, v.copy(p).applyMatrix4(rig.by[bone].matrixWorld).y - o.y - rest);
    if (under < 0) rig.by.root.position.y -= under;
  };
}

// shared update shell (same shape as enemies.js)
function actor(c, rig, P, fn, { modes }) {
  let px = null, pz = 0; c.speed = 0; c.phase = 0;
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); c.place(dt, s);
    const mode = s.mode && modes.includes(s.mode) ? s.mode : s.anim && modes.includes(s.anim) ? s.anim : modes[0];
    c.tick(mode, dt);
    const moved = px === null || dt <= 0 ? 0 : Math.hypot((s.x || 0) - px, (s.z || 0) - pz) / dt;
    px = s.x || 0; pz = s.z || 0;
    c.speed = lerp(c.speed, Math.min(8, s.speed ?? moved), Math.min(1, dt * 6));
    const h = dt > 0 ? dt : 1e-4;
    P.begin(); const key = fn(P, mode, c.time, c.animT, s, h) ?? { key: mode }; P.apply(h, key.key, key.snap); c.after?.(mode, h, s);
    c.light(s, dt);
  };
  c.rig = rig; c.poser = P;
}

// ============================================================ THORNE
const HAT_Y = 2.66, LZ = -0.25, LC = 2.37; // lantern centre
function thorneRig() {
  const d = [['root', null, 0, 0, 0], ['hips', 'root', 0, 1.38, 0.03, 'YXZ'], ['spine', 'hips', 0, 1.62, 0.04], ['chest', 'spine', 0, 1.9, 0.04],
    ['neck', 'chest', 0, 2.24, 0.07], ['head', 'neck', 0, 2.5, 0.03, 'YXZ'],
    ['lant', 'head', 0, 2.63, LZ, 'YXZ'], ['door', 'lant', -0.14, LC, LZ - 0.075, 'YXZ'], ['jawU', 'lant', 0, LC + 0.1, LZ - 0.05], ['jawD', 'lant', 0, LC - 0.12, LZ - 0.05],
    ['hat', 'root', 0, HAT_Y, 0, 'YXZ'], ['whip', 'chest', 0, 1.85, 0],
    ['tailB', 'hips', 0, 1.43, 0.12], ['tailL', 'hips', -0.17, 1.43, -0.02], ['tailR', 'hips', 0.17, 1.43, -0.02]];
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    d.push(['sh' + S, 'chest', k * 0.36, 2.14, 0.03, 'YXZ'], ['el' + S, 'sh' + S, k * 0.53, 1.62, 0.05, 'YXZ'], ['ha' + S, 'el' + S, k * 0.63, 1.11, 0, 'ZXY'],
      ['sa' + S, 'ha' + S, k * 0.64, 0.92, 0], ['sb' + S, 'ha' + S, k * 0.64, 0.92, 0],
      ['bu' + S, 'sh' + S, k * 0.45, 1.88, 0], ['bf' + S, 'el' + S, k * 0.58, 1.38, 0],
      ['th' + S, 'hips', k * 0.14, 1.34, 0.02, 'ZXY'], ['kn' + S, 'th' + S, k * 0.18, 0.73, 0], ['ft' + S, 'kn' + S, k * 0.21, 0.14, 0.02]);
  }
  return d;
}
const THORNE_RIG = thorneRig();
const torsoSkin = (x, y) => y > 1.76 ? ['spine', 'chest', smooth(1.76, 1.96, y)] : ['hips', 'spine', smooth(1.45, 1.68, y)];
const limbSkin = (a, b, at, band = 0.08) => (x, y) => [a, b, smooth(at + band, at - band, y)];

// one blade of the garden shears, rest pose pointing down from the rivet
function bladeGeo(side) {
  const s = new THREE.Shape();
  s.moveTo(-0.004 * side, 0.02);
  s.lineTo(0.07 * side, -0.02); s.bezierCurveTo(0.115 * side, -0.2, 0.09 * side, -0.46, 0.006 * side, -0.72);
  s.bezierCurveTo(0.0, -0.5, -0.004 * side, -0.25, -0.004 * side, 0.02);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 1, curveSegments: 6 });
  g.translate(0, 0, side > 0 ? -0.022 : 0.006);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 7, uv.getY(i) * 2);
  return g;
}
const rust = (x, y, z, c) => {
  const n = noise(x * 19, y * 13, z * 19);
  c.lerp(col('#6b3416'), smooth(0.4, 0.75, n)); c.multiplyScalar(0.75 + noise(x * 60, y * 60, z * 60) * 0.5);
  const stain = smooth(0.55, 0.68, noise(x * 11 + 4, y * 7, z * 11)) * smooth(0.82, 0.45, y);
  c.lerp(col('#2c0806'), stain);
};

function thorneGeo(q) {
  const b = new Builder(THORNE_RIG), R = seeded(31), hi = q > 0;
  LOW = !hi;
  const N = (n) => Math.max(1, Math.round(n * (hi ? 1 : 0.45)));
  const coat = '#342b21';
  const wax = (x, y, z, c) => { const n = noise(x * 7, y * 5, z * 7); c.multiplyScalar(0.6 + n * 0.75); if (noise(x * 14 + 9, y * 11, z * 14) > 0.66) c.lerp(col('#2b3324'), 0.55); c.lerp(col('#130e0b'), smooth(0.85, 0.35, y) * 0.55); };
  // ---- coat body, open down the front over a chest of briar
  const prof = [[1.38, 0.235, 0.175], [1.55, 0.21, 0.165], [1.8, 0.28, 0.21], [2.02, 0.37, 0.23], [2.17, 0.4, 0.21], [2.27, 0.2, 0.15]];
  const at = (y) => { let i = 0; while (i < prof.length - 2 && y > prof[i + 1][0]) i++; const a = prof[i], c = prof[i + 1], t = clamp((y - a[0]) / (c[0] - a[0]), 0, 1); return [lerp(a[1], c[1], t), lerp(a[2], c[2], t)]; };
  const gap = (y) => 0.1 + smooth(1.45, 2.2, y) * 0.62;
  b.add(surface(hi ? 24 : 15, hi ? 10 : 6, (u, v) => {
    const y = lerp(1.36, 2.27, v), g = gap(y), a = g + u * (TAU - 2 * g), [rx, rz] = at(y);
    const f = 1 + 0.07 * Math.sin(a * 9 + y * 7) * Math.sin(y * 13) + (noise(a * 3, y * 8, 1) - 0.5) * 0.12;
    return [Math.sin(a) * rx * f, y, 0.04 - Math.cos(a) * rz * f];
  }, { closed: false, flip: true, uvScale: [12, 6] }), { color: coat, tile: 'leather', rough: 0.45, skin: torsoSkin, paint: wax });
  // lapels and a row of hanging buttons
  for (const k of [-1, 1]) {
    const pts = [1.42, 1.62, 1.84, 2.04, 2.2].map(y => { const g = gap(y), [rx, rz] = at(y); return [k * Math.sin(g) * rx * 1.06, y, 0.035 - Math.cos(g) * rz * 1.06]; });
    b.add(tube(pts, [0.012, 0.028, 0.05, 0.055, 0.012], { seg: hi ? 9 : 6, sides: 4, flat: 0.35, normal: [0, 0, 1] }), { color: '#43372a', tile: 'leather', rough: 0.4, skin: torsoSkin, paint: wax });
  }
  for (const y of [1.48, 1.63, 1.79]) { const g = gap(y), [rx, rz] = at(y); b.add(blob(0.022, 0.022, 0.01, { w: 6, h: 4 }), { color: '#8a6a35', metal: 0.8, rough: 0.35, skin: torsoSkin, p: [-Math.sin(g) * rx - 0.02, y, 0.02 - Math.cos(g) * rz] }); }
  // turned-up collar with a crust of snow
  const collar = (u, v) => { const a = 0.85 + u * (TAU - 1.7), r = lerp(0.17, 0.27, v) * (1 + 0.07 * Math.sin(a * 7)); return [Math.sin(a) * r * 1.15, 2.17 + v * (0.17 + 0.07 * (1 - Math.cos(a)) / 2) + 0.025 * Math.sin(a * 11) * v, 0.06 - Math.cos(a) * r * 0.85]; };
  b.add(surface(hi ? 26 : 16, 3, collar, { closed: false, flip: true, uvScale: [9, 2] }), { color: '#3a3025', tile: 'leather', rough: 0.45, skin: torsoSkin, paint: wax });
  const rimPts = []; for (let i = 0; i <= 14; i++) rimPts.push(collar(i / 14, 1));
  b.add(tube(rimPts, (t) => 0.012 + Math.sin(t * PI) * 0.014 + noise(t * 17, 0, 0) * 0.016, { seg: hi ? 16 : 10, sides: 4 }), { color: '#8795b4', tile: 'wool', rough: 0.95, bone: 'chest' });
  // yoke: a short cape over the shoulders
  b.add(surface(hi ? 24 : 16, 4, (u, v) => {
    const g = 0.75, a = g + u * (TAU - 2 * g), t = v, hem = v === 1 ? Math.abs(Math.sin(a * 9)) * 0.07 : 0;
    return [Math.sin(a) * lerp(0.17, 0.52, t), lerp(2.29, 1.96, t * t) + hem, 0.05 - Math.cos(a) * lerp(0.13, 0.28, t)];
  }, { closed: false, flip: false, uvScale: [10, 3] }), { color: '#40352a', tile: 'leather', rough: 0.42, bone: 'chest', paint: wax });
  for (const k of [-1, 1]) {
    drift(b, hi ? 12 : 7, (u, t) => {
      const a = k * lerp(0.95, 2.5, u), v = lerp(0.06, 0.45 + noise(u * 11, k, 0) * 0.45, t);
      return [Math.sin(a) * lerp(0.17, 0.52, v), lerp(2.29, 1.96, v * v) + 0.012 + Math.sin(t * PI) * 0.035, 0.05 - Math.cos(a) * lerp(0.13, 0.28, v)];
    }, { bone: 'chest' }, k < 0);
    tuft(b, R, [k * 0.4, 2.16, 0.1], 0.16, N(75), { bone: 'chest', len: 0.125, snow: 0.6, rx: 0.19 });
    tuft(b, R, [k * 0.25, 2.03, 0.2], 0.13, N(30), { bone: 'chest', len: 0.12 });
  }
  // ---- the body inside: twisted briar trunk and leaves
  for (let i = 0; i < 7; i++) {
    const a0 = i / 7 * TAU, tw = i % 2 ? 1 : -1;
    const pts = [1.28, 1.52, 1.76, 2.0, 2.2].map((y, j) => { const a = a0 + j * 0.8 * tw, [rx, rz] = at(y); return [Math.sin(a) * rx * 0.68, y, 0.04 - Math.cos(a) * rz * 0.68]; });
    vine(b, R, pts, [0.05, 0.035, 0.042, 0.038, 0.018], { skin: torsoSkin, seg: hi ? 7 : 4, sides: 4, thorns: hi ? 4 : 1 });
  }
  b.add(loft([{ y: 1.3, rx: 0.13, z: 0.04 }, { y: 1.7, rx: 0.14, z: 0.05 }, { y: 2.05, rx: 0.2, rz: 0.13, z: 0.06 }, { y: 2.22, rx: 0.08, z: 0.06 }], { seg: 12 }), { color: '#0b120c', tile: 'fur', rough: 1, skin: torsoSkin });
  for (let i = 0; i < N(14); i++) { const y = 1.45 + i % 7 * 0.115, [rx, rz] = at(y); tuft(b, R, [(R() - 0.5) * rx * 0.7, y, 0.05 - rz * 0.78], 0.085, 14, { skin: torsoSkin, len: 0.095 }); }
  // belt of twine with a seed bag
  const belt = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU; belt.push([Math.sin(a) * 0.245, 1.44 + Math.sin(a * 2) * 0.012, 0.035 - Math.cos(a) * 0.188]); }
  b.add(tube(belt, 0.016, { seg: hi ? 18 : 12, sides: 4 }), { bone: 'hips', color: '#8a7248', tile: 'rib', rough: 1 });
  b.add(blob(0.07, 0.085, 0.05, { e1: 2.6, w: 10, h: 8 }), { bone: 'hips', color: '#5c4c32', tile: 'weave', p: [0.17, 1.33, -0.16], r: [0, -0.4, 0.15] });
  // ---- neck: a rope of stems that can stretch a long way
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * TAU;
    const pts = [0, 1, 2, 3, 4].map(j => { const t = j / 4, aa = a + t * 2.6; return [Math.sin(aa) * 0.055, lerp(2.14, 2.62, t), 0.08 - t * 0.04 + Math.cos(aa) * 0.055]; });
    vine(b, R, pts, [0.04, 0.03, 0.028, 0.03, 0.022], { skin: (x, y) => ['neck', 'head', smooth(2.22, 2.52, y)], seg: hi ? 8 : 4, sides: 4, thorns: hi ? 3 : 1 });
  }
  tuft(b, R, [0, 2.3, 0.12], 0.16, N(60), { skin: (x, y) => ['neck', 'head', smooth(2.22, 2.52, y)], len: 0.1 });
  tuft(b, R, [0, 2.54, 0.09], 0.16, N(56), { bone: 'head', len: 0.1 });
  for (const k of [-1, 1]) tuft(b, R, [k * 0.21, 2.5, 0.0], 0.09, N(26), { bone: 'head', len: 0.095 });
  // the crook the lantern hangs from
  vine(b, R, [[0, 2.56, 0.04], [0, 2.7, -0.08], [0, 2.69, LZ + 0.03], [0, 2.63, LZ], [0, 2.6, LZ - 0.03]], [0.05, 0.042, 0.03, 0.02, 0.008], { bone: 'head', seg: 10, sides: 4, thorns: 6 });
  for (const k of [-1, 1]) { // briar curling round the lantern like the sides of a face
    vine(b, R, [[k * 0.07, 2.56, 0.05], [k * 0.24, 2.55, -0.08], [k * 0.27, 2.36, -0.2], [k * 0.2, 2.2, -0.26], [k * 0.1, 2.14, -0.3]], [0.036, 0.028, 0.022, 0.014, 0.002], { bone: 'head', seg: hi ? 9 : 5, sides: 4, thorns: hi ? 7 : 3 });
    tuft(b, R, [k * 0.23, 2.44, -0.04], 0.07, N(14), { bone: 'head', len: 0.08 });
  }
  // ---- hurricane lantern
  const iron = { bone: 'lant', color: '#4a3a2c', metal: 0.75, rough: 0.42, tile: 'brushed', paint: (x, y, z, c) => c.lerp(col('#7a4018'), smooth(0.45, 0.8, noise(x * 30, y * 30, z * 30))) };
  const lz = (p) => [p[0], p[1], p[2] + LZ];
  const ls = hi ? 16 : 10;
  b.add(torus(0.033, 0.007, 10, 4), { ...iron, p: [0, 2.6, LZ] });
  b.add(loft([{ y: 2.575, rx: 0.028, z: LZ }, { y: 2.555, rx: 0.07, z: LZ }, { y: 2.53, rx: 0.062, z: LZ }, { y: 2.515, rx: 0.125, z: LZ }, { y: 2.49, rx: 0.115, z: LZ }], { seg: ls, capA: false }), iron);
  b.add(loft([{ y: 2.265, rx: 0.105, z: LZ }, { y: 2.245, rx: 0.135, z: LZ }, { y: 2.2, rx: 0.14, z: LZ }, { y: 2.18, rx: 0.1, z: LZ }, { y: 2.14, rx: 0.115, z: LZ }, { y: 2.125, rx: 0.105, z: LZ }], { seg: ls }), iron);
  for (const k of [-1, 1]) { // the two air tubes that make it a hurricane lantern
    b.add(tube([lz([k * 0.11, 2.21, 0]), lz([k * 0.19, 2.25, 0]), lz([k * 0.195, 2.45, 0]), lz([k * 0.15, 2.535, 0]), lz([k * 0.06, 2.545, 0])], 0.016, { seg: hi ? 10 : 7, sides: 5 }), iron);
  }
  b.add(tube([lz([-0.195, 2.42, 0]), lz([-0.13, 2.6, 0]), lz([0, 2.63, 0]), lz([0.13, 2.6, 0]), lz([0.195, 2.42, 0])], 0.005, { seg: 14, sides: 3 }), iron);
  const ring = (y, r, bone, a0, a1) => { const pts = []; for (let i = 0; i <= 10; i++) { const a = lerp(a0, a1, i / 10); pts.push(lz([Math.sin(a) * r, y, -Math.cos(a) * r])); } b.add(tube(pts, 0.0055, { seg: hi ? 12 : 7, sides: 3 }), { ...iron, bone }); };
  for (const y of [2.33, 2.43]) { ring(y, 0.137, 'door', -1.15, 1.15); ring(y, 0.137, 'lant', 1.2, TAU - 1.2); }
  for (const a of [1.2, 2.2, PI, -2.2, -1.2, -0.42, 0.42]) {
    const bone = Math.abs(a) < 1 ? 'door' : 'lant';
    b.add(tube([lz([Math.sin(a) * 0.105, 2.25, -Math.cos(a) * 0.105]), lz([Math.sin(a) * 0.143, 2.38, -Math.cos(a) * 0.143]), lz([Math.sin(a) * 0.1, 2.5, -Math.cos(a) * 0.1])], 0.0055, { seg: 6, sides: 3 }), { ...iron, bone });
  }
  // the mouth of thorns, folded away until the lunge
  for (const [bone, y, d] of [['jawU', LC + 0.1, -1], ['jawD', LC - 0.12, 1]]) {
    for (let i = 0; i < 11; i++) {
      const u = i / 10 * 2 - 1, x = u * 0.125, z = LZ - 0.13 + u * u * 0.1;
      thorn(b, [x, y, z], [-u * 0.25, d, -0.12], 0.075 + (i % 2) * 0.05 + R() * 0.02, 0.014, { bone, color: '#d9c9a4', emit: 0.55 });
    }
    const pts = [-1, -0.5, 0, 0.5, 1].map(u => [u * 0.14, y - d * 0.008, LZ - 0.13 + u * u * 0.11]);
    vine(b, R, pts, [0.012, 0.022, 0.026, 0.022, 0.012], { bone, seg: 8, color: '#2a1810', emit: 0.2 });
  }
  // ---- hat
  const hy = HAT_Y;
  const droop = (a) => 0.04 * Math.sin(a * 2 + 1) + 0.025 * Math.sin(a * 5) + (Math.cos(a) < 0 ? 0.02 : 0) * -Math.cos(a);
  const brim = (under) => (u, v) => {
    const a = u * TAU - PI, rag = v > 0.95 ? (noise(a * 5, 2, 2) - 0.5) * 0.07 : 0, r = lerp(0.14, 0.49, v) + rag;
    const y = hy + 0.075 - v * v * (0.075 + droop(a)) + droop(a) * v * 0.6 - (under ? 0.018 * (1 - v * v) : 0);
    return [Math.sin(a) * r, y, -Math.cos(a) * r * 0.96 - 0.03];
  };
  const felt = (x, y, z, c) => { c.multiplyScalar(0.6 + noise(x * 9, y * 9, z * 9) * 0.8); if (noise(x * 17, 3, z * 17) > 0.68) c.lerp(col('#4a4a38'), 0.5); };
  b.add(surface(hi ? 28 : 18, hi ? 4 : 3, brim(false), { flip: true, uvScale: [14, 3] }), { bone: 'hat', color: '#31261b', tile: 'wool', paint: felt });
  b.add(surface(hi ? 28 : 18, hi ? 3 : 2, brim(true), { flip: false, uvScale: [14, 3] }), { bone: 'hat', color: '#4a2a14', tile: 'wool', emit: 0.14, paint: (x, y, z, c) => c.lerp(col('#170f0a'), smooth(0.15, 0.42, Math.hypot(x, z - LZ))) });
  b.add(loft([{ y: hy + 0.06, rx: 0.19, z: -0.02 }, { y: hy + 0.15, rx: 0.17, z: -0.01 }, { y: hy + 0.23, rx: 0.158, z: 0.02 }, { y: hy + 0.26, rx: 0.1, z: 0.04, x: 0.03 }], { seg: hi ? 16 : 10, sub: hi ? 2 : 1, capA: false, fold: (a, y) => 1 + 0.07 * Math.sin(a * 3 + y * 30) }), { bone: 'hat', color: '#33281c', tile: 'wool', paint: felt });
  const band = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU; band.push([Math.sin(a) * 0.19, hy + 0.1, -Math.cos(a) * 0.19 - 0.015]); }
  b.add(tube(band, 0.022, { seg: hi ? 22 : 12, sides: 4, flat: 0.45, normal: (p) => [p.x, 0, p.z] }), { bone: 'hat', color: '#6a5230', tile: 'weave' });
  // twigs straight through it
  for (const [a, c] of [[[-0.42, 2.86, 0.02], [0.3, 2.7, -0.1]], [[0.45, 2.87, 0.12], [-0.12, 2.76, 0]], [[-0.1, 2.97, 0.1], [0.04, 2.76, 0]]]) {
    const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.03, (a[2] + c[2]) / 2];
    vine(b, R, [c, m, a], [0.018, 0.012, 0.003], { bone: 'hat', seg: 6, sides: 4, thorns: 3 });
    vine(b, R, [m, [m[0] * 1.3, m[1] + 0.09, m[2] + 0.04]], [0.008, 0.002], { bone: 'hat', seg: 2, sides: 3 });
    tuft(b, R, [a[0] * 0.85, a[1] - 0.02, a[2]], 0.055, N(10), { bone: 'hat', len: 0.065, dead: 0.3 });
  }
  drift(b, hi ? 22 : 12, (u0, t) => { // a crescent of drift, heavier on one side
    const u = 0.08 + u0 * 0.66, a = u * TAU - PI, th = Math.sin(u0 * PI), v0 = 0.62 + noise(u * 19, 1, 1) * 0.3, v = lerp(lerp(0.96, v0 - 0.2, th), 0.99 + noise(u * 24, 2, 2) * 0.05, t), p = brim(false)(u, v);
    return [p[0], p[1] + 0.006 + Math.sin(t * PI) * 0.022 * (0.4 + noise(a * 3, 4, 4)), p[2]];
  }, { bone: 'hat' });
  snow(b, [0.02, hy + 0.262, 0.03], 0.11, 0.035, 0.11, { bone: 'hat' });
  for (let i = 0; i < N(9); i++) { const a = -2.6 + i * 0.65; vine(b, R, [[Math.sin(a) * 0.38, hy + 0.02, -Math.cos(a) * 0.36], [Math.sin(a) * 0.45, hy - 0.08 - R() * 0.09, -Math.cos(a) * 0.43]], [0.006, 0.0015], { bone: 'hat', seg: 2, sides: 3, color: '#2c2a1e' }); }
  // ---- arms, shears, legs
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const sk = limbSkin('sh' + S, 'el' + S, 1.62);
    const sleeve = [[2.16, 0.34, 0.11], [1.92, 0.44, 0.092], [1.64, 0.525, 0.08], [1.46, 0.56, 0.09], [1.34, 0.585, 0.105]];
    b.add(loft(sleeve.map(([y, x, r], i) => ({ y, x: k * x, rx: r, z: 0.035 })), { seg: hi ? 14 : 9, sub: hi ? 2 : 1, capB: false, fold: (a, y) => 1 + 0.1 * Math.sin(a * 5 + y * 23) + (y < 1.4 ? 0.22 * Math.sin(a * 9) : 0) }),
      { color: coat, tile: 'leather', rough: 0.45, skin: sk, paint: wax });
    snow(b, [k * 0.44, 1.99, 0.03], 0.08, 0.035, 0.08, { bone: 'sh' + S });
    // bare briar forearm: three stems braided down to the shears
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * TAU;
      const pts = [0, 1, 2, 3, 4].map(j => { const t = j / 4, aa = a + t * 3.6 * k, r = lerp(0.055, 0.04, t); return [k * lerp(0.54, 0.64, t) + Math.sin(aa) * r, lerp(1.56, 1.03, t), lerp(0.045, 0, t) + Math.cos(aa) * r]; });
      vine(b, R, pts, [0.042, 0.033, 0.035, 0.028, 0.022], { skin: limbSkin('el' + S, 'ha' + S, 1.11, 0.05), seg: hi ? 8 : 5, sides: 4, thorns: hi ? 5 : 3 });
    }
    // long spur of thorns at the elbow
    vine(b, R, [[k * 0.54, 1.62, 0.05], [k * 0.62, 1.66, 0.2], [k * 0.64, 1.82, 0.3]], [0.035, 0.018, 0.002], { bone: 'el' + S, seg: 6, thorns: 4 });
    tuft(b, R, [k * 0.55, 1.57, 0.07], 0.14, N(40), { bone: 'el' + S, len: 0.115, flow: () => 0.35 });
    tuft(b, R, [k * 0.575, 1.36, 0.02], 0.11, N(28), { bone: 'el' + S, len: 0.1 });
    tuft(b, R, [k * 0.62, 1.16, 0.01], 0.085, N(22), { bone: 'el' + S, len: 0.09 });
    // knotted fist around the shear handles
    b.add(blob(0.055, 0.07, 0.055, { w: 10, h: 8, deform: (p) => { const n = 0.7 + noise(p[0] * 50, p[1] * 50, p[2] * 50) * 0.6; return [p[0] * n, p[1] * n, p[2] * n]; } }), { bone: 'ha' + S, color: '#33261b', tile: 'hair', p: [k * 0.638, 1.04, 0] });
    for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 0.028; vine(b, R, [[k * 0.63, 1.09, z], [k * (0.73), 1.02, z * 1.5], [k * 0.69, 0.91, z * 1.8], [k * 0.63, 0.89, z]], [0.017, 0.013, 0.01, 0.003], { bone: 'ha' + S, seg: 6, sides: 4, thorns: 1 }); }
    // shears
    const x = k * 0.64;
    for (const [bn, side] of [['sa' + S, 1], ['sb' + S, -1]]) {
      b.add(bladeGeo(side), { bone: bn, color: '#8a8a90', metal: 0.85, rough: 0.34, tile: 'brushed', p: [x, 0.92, 0], paint: rust });
      // honed edge catching the light
      b.add(tube([[x, 0.9, side * -0.012], [x, 0.68, side * -0.012], [x + side * 0.008, 0.215, side * -0.012]], [0.006, 0.006, 0.001], { seg: 6, sides: 3 }), { bone: bn, color: '#d6dae4', metal: 0.9, rough: 0.2, paint: (px, y, z, c) => c.lerp(col('#4a0d08'), smooth(0.55, 0.68, noise(px * 30, y * 9, 5))) });
      b.add(tube([[x + side * 0.02, 0.93, side * -0.016], [x - side * 0.03, 1.0, side * -0.016], [x - side * 0.075, 1.1, side * -0.016]], 0.016, { seg: 6, sides: 5 }), { bone: bn, color: '#3a2c22', metal: 0.6, rough: 0.6, paint: rust });
      b.add(tube([[x - side * 0.072, 1.095, side * -0.016], [x - side * 0.1, 1.17, side * -0.016], [x - side * 0.105, 1.22, side * -0.016]], 0.024, { seg: 4, sides: 6 }), { bone: bn, color: '#5a3a20', tile: 'leather', rough: 0.6 });
    }
    for (const z of [-0.032, 0.032]) b.add(blob(0.026, 0.026, 0.012, { w: 8, h: 5 }), { bone: 'ha' + S, color: '#a0764a', metal: 0.8, rough: 0.4, p: [x, 0.92, z] });
    // white flowers, open only when he rests
    for (const [bn, c0, c1] of [['bu' + S, [k * 0.38, 2.08, 0], [k * 0.52, 1.68, 0]], ['bf' + S, [k * 0.55, 1.52, 0], [k * 0.63, 1.18, 0]]]) {
      for (let i = 0; i < (hi ? 4 : 3); i++) {
        const t = (i + 0.5) / (hi ? 4 : 3), a = -0.8 + (i % 3) * 0.9, r = bn[1] === 'u' ? 0.12 : 0.1;
        const p = [lerp(c0[0], c1[0], t) + k * Math.cos(a) * r * 0.4, lerp(c0[1], c1[1], t), -Math.cos(a * 0.6) * r - 0.01];
        flower(b, p, 0.042 + (i % 2) * 0.016, i, { bone: bn });
        tuft(b, R, [p[0], p[1], p[2] + 0.03], 0.045, 5, { bone: bn, len: 0.06 });
      }
    }
    // legs: trunks of root and briar
    const ls2 = (bx, y) => y > 0.95 ? ['th' + S, 'th' + S, 0] : y > 0.35 ? ['th' + S, 'kn' + S, smooth(0.83, 0.63, y)] : ['kn' + S, 'ft' + S, smooth(0.2, 0.08, y)];
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * TAU + k;
      const pts = [0, 1, 2, 3, 4, 5].map(j => { const t = j / 5, aa = a + t * 3.2 * k, r = [0.065, 0.06, 0.04, 0.052, 0.04, 0.055][j]; return [k * lerp(0.13, 0.215, t) + Math.sin(aa) * r, lerp(1.4, 0.06, t), 0.02 + Math.cos(aa) * r]; });
      vine(b, R, pts, [0.075, 0.055, 0.045, 0.052, 0.038, 0.045], { skin: ls2, seg: hi ? 8 : 5, sides: 4, thorns: hi ? 4 : 1 });
    }
    tuft(b, R, [k * 0.15, 1.08, -0.02], 0.12, N(30), { bone: 'th' + S, len: 0.105 });
    tuft(b, R, [k * 0.19, 0.64, -0.02], 0.1, N(22), { bone: 'kn' + S, len: 0.095 });
    for (let i = 0; i < 6; i++) {
      const a = (i - 1) * 0.95 + R() * 0.3, len = 0.24 + R() * 0.22 + (i > 4 ? 0.15 : 0), dx = Math.sin(a) * len * k, dz = -Math.cos(a) * len;
      const x0 = k * 0.21;
      vine(b, R, [[x0, 0.19, 0.02], [x0 + dx * 0.35, 0.1, dz * 0.35 + 0.02], [x0 + dx * 0.7, 0.025, dz * 0.7], [x0 + dx, 0.008, dz + (R() - 0.5) * 0.08]], [0.052, 0.032, 0.02, 0.003], { bone: 'ft' + S, seg: 4, sides: 4, color: '#30241b' });
    }
    snow(b, [k * 0.215, 0.14, -0.03], 0.09, 0.035, 0.1, { bone: 'ft' + S });
  }
  // ---- coat skirts: three rotten panels, torn and hemmed with snow
  for (const [bone, a0, a1, grow] of [['tailB', 1.75, TAU - 1.75, 1], ['tailL', -2.05, -0.22, 1.045], ['tailR', 0.3, 2.05, 1.045]]) {
    const NU = hi ? (bone === 'tailB' ? 15 : 9) : 6;
    const hem = (u) => 0.4 + noise(u * 13, a0 * 3, 0) * 0.34 + (Math.round(u * NU) % 3 === 0 ? -0.1 : 0);
    const f = (u, v) => {
      const a = lerp(a0, a1, u), y = lerp(1.45, hem(u), v), fl = (1 + Math.pow(v, 1.3) * 0.75) * grow, wr = 1 + 0.1 * Math.sin(a * 11) * v + 0.04 * Math.sin(y * 17 + a * 5);
      return [Math.sin(a) * 0.232 * fl * wr, y, 0.035 - Math.cos(a) * 0.178 * fl * wr];
    };
    b.add(surface(NU, hi ? 7 : 4, f, { closed: false, flip: true, uvScale: [8, 8] }), { color: coat, tile: 'leather', rough: 0.45, skin: (x, y) => ['hips', bone, smooth(1.43, 1.2, y)], flow: (x, y) => smooth(1.15, 0.4, y) * 0.75, paint: wax });
    for (let i = 1; i < N(4); i++) { const u = i / N(4), p = f(u, 0.96); snow(b, p, 0.035, 0.018, 0.022, { bone, w: 6, h: 4, flow: () => smooth(1.15, 0.4, p[1]) * 0.75 }); }
  }
  for (let i = 0; i < N(10); i++) { const a = R() * TAU; tuft(b, R, [Math.sin(a) * 0.19, 1.25 - R() * 0.3, 0.05 - Math.cos(a) * 0.12], 0.08, 12, { bone: 'hips', len: 0.085, flow: () => 0.3, dead: 0.25 }); }
  // briar whips, thrown round you in the grab
  for (let i = 0; i < 4; i++) {
    const k = i % 2 ? 1 : -1, y = 2.05 - i * 0.2;
    vine(b, R, [[k * 0.15, y, -0.08], [k * 0.6, y + 0.12, -0.45], [k * 0.62, y - 0.05, -1.0], [k * 0.15, y - 0.12, -1.28], [-k * 0.28, y - 0.08, -1.15]], [0.055, 0.046, 0.036, 0.022, 0.003], { bone: 'whip', seg: hi ? 9 : 6, sides: 3, thorns: hi ? 6 : 4, color: '#33271c' });
    tuft(b, R, [k * 0.62, y - 0.02, -0.8], 0.07, N(8), { bone: 'whip', len: 0.085 });
  }
  return b.build();
}

// flame + glass share one draw: aK 0 glass, 1 outer flame, 2 core
function flameGeo() {
  const parts = [];
  const push = (g, k) => { g.setAttribute('aK', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(k), 1)); parts.push(g); };
  push(surface(12, 6, (u, v) => { const y = lerp(-0.12, 0.125, v), r = 0.086 + 0.042 * Math.sin(v * PI * 0.92 + 0.15); return [Math.sin(u * TAU) * r, y, Math.cos(u * TAU) * r]; }), 0);
  const drop = (rad, h) => surface(8, 6, (u, v) => { const r = rad * Math.sin(Math.min(1, v * 1.5) * PI / 2) * Math.pow(1 - v, 0.8) * 1.5; return [Math.sin(u * TAU) * r, v * h, Math.cos(u * TAU) * r]; }, { flip: false });
  push(drop(0.062, 0.17), 1); push(drop(0.032, 0.095), 2);
  const pos = [], nor = [], ak = [], idx = []; let n = 0;
  for (const g of parts) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); ak.push(...g.attributes.aK.array); for (const i of g.index.array) idx.push(i + n); n += g.attributes.position.count; g.dispose(); }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('aK', new THREE.Float32BufferAttribute(ak, 1));
  out.setIndex(idx); out.computeBoundingSphere(); out.boundingSphere.radius *= 2.5; return out;
}
function flameMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uH: { value: 1 }, uW: { value: 1 }, uWhite: { value: 0 }, uWild: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute float aK; uniform float uTime, uH, uW, uWild; varying float vK, vH, vRim;
      void main(){ vec3 p = position; vK = aK; vH = 0.0;
        if (aK > 0.5) { float h = clamp(p.y/0.17, 0.0, 1.0); vH = h; p.xz *= uW; p.y *= uH;
          float w = 0.006 + uWild*0.024;
          p.x += (sin(uTime*11.0 + h*7.0) + 0.6*sin(uTime*23.0 + h*13.0 + aK)) * w * h;
          p.z += sin(uTime*17.0 + h*9.0) * w * h; p.y *= 1.0 + sin(uTime*19.0)*0.05 + sin(uTime*31.0)*uWild*0.09;
          p.y -= 0.095; }
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vRim = 1.0 - abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uWhite, uTime; varying float vK, vH, vRim;
      void main(){ vec3 c; float a;
        if (vK < 0.5) { c = mix(vec3(1.0,0.48,0.12), vec3(0.75,0.85,1.0), uWhite); a = 0.04 + pow(vRim, 3.0)*0.3; c *= 1.0 - uWhite*0.3; }
        else if (vK < 1.5) { c = mix(vec3(1.0,0.36,0.04), vec3(0.95,0.93,0.85), uWhite); c = mix(c, c*vec3(1.0,0.5,0.35), vH*(1.0-uWhite)); a = (1.0 - vH*0.55) * (1.0 - vRim*0.7); }
        else { c = mix(vec3(1.0,0.82,0.4), vec3(1.0,1.0,1.0), uWhite); a = 1.0 - vH*0.4; }
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
  });
}

const THORNE_MODES = ['walk', 'track', 'chase', 'listen', 'puzzled', 'lunge', 'grab', 'rest', 'idle'];
function createThorne({ quality = 2 } = {}) {
  const c = new Character(2.9); c.kind = 'thorne';
  const q = quality > 0 ? 1 : 0;
  const rig = new Rig(THORNE_RIG), mat = c.use(bodyMaterial({ side: THREE.DoubleSide, flow: true, wave: 0.035, rim: 0x86a8e8, rimAmt: 0.3 }));
  const mesh = skinned(cached('thorne' + q, () => thorneGeo(q)), rig, mat); c.body.add(mesh);
  const fm = flameMaterial(), flame = new THREE.Mesh(cached('thorneflame', flameGeo), fm);
  const lant = rig.by.lant, dy = LC - rig.rest.lant.y, dz = LZ - rig.rest.lant.z;
  flame.position.set(0, dy, dz); flame.renderOrder = 5; lant.add(flame); c.own.push(fm);
  const glow = halo(0xff9a3c, 1.2, 0.4); glow.position.set(0, dy, dz - 0.06); lant.add(glow); c.own.push(glow.material);
  c.anchor('head', lant, 0, dy, dz); c.anchor('face', lant, 0, dy, dz - 0.16); c.anchor('lantern', lant, 0, dy, dz);
  c.anchor('handL', rig.by.haL, -0.01, -0.45, 0); c.anchor('handR', rig.by.haR, 0.01, -0.45, 0);
  const P = new Poser(rig, 8);
  const F = { h: 0.8, w: 0.9, white: 0, wild: 0, hatK: 0, drag: 0 };
  const want = { h: 0.8, w: 0.9, white: 0, wild: 0 };
  let lapWant = 0, scratch = 0, tipWant = 0, tip = 0;
  const tipQ = new THREE.Quaternion(), XAXIS = V(1, 0, 0);
  const m = new THREE.Matrix4(), mr = new THREE.Matrix4(), hp = V(), hq = new THREE.Quaternion(), hs = V(), lapP = V(), lapQ = new THREE.Quaternion();
  const hatOff = V(0, HAT_Y - 2.5, -0.03);
  // point the three segments of an arm along directions given in the chest's frame
  const aim = (S, ...dirs) => {
    const chain = ['sh' + S, 'el' + S, 'ha' + S], parent = new THREE.Quaternion();
    chain.forEach((name, i) => {
      const rest = i < 2 ? rig.rest[chain[i + 1]].clone().sub(rig.rest[name]).normalize() : V(0, -1, 0);
      const world = new THREE.Quaternion().setFromUnitVectors(rest, V(...dirs[i]).normalize());
      const e = new THREE.Euler().setFromQuaternion(parent.clone().invert().multiply(world), rig.by[name].rotation.order);
      P.rot(name, e.x, e.y, e.z); parent.copy(world);
    });
  };
  const feet = [];
  for (const [S, k] of [['L', -1], ['R', 1]]) for (const [dx, dz] of [[0, -0.3], [k * 0.25, 0], [0, 0.2], [0, 0]]) feet.push(['ft' + S, V(dx, -0.13, dz), 0.01]);
  const ground = grounder(c, rig, feet);
  c.after = (mode, dt) => {
    ground();
    const k = Math.min(1, dt * 7);
    for (const n of ['h', 'w', 'white', 'wild']) F[n] += (want[n] - F[n]) * k;
    const u = fm.uniforms;
    u.uTime.value = c.time; u.uH.value = F.h; u.uW.value = F.w; u.uWhite.value = F.white; u.uWild.value = F.wild;
    glow.material.color.setRGB(1, lerp(0.55, 0.88, F.white), lerp(0.2, 0.75, F.white));
    glow.scale.setScalar(0.65 + F.h * 0.4 + Math.sin(c.time * 13) * 0.03 * (1 + F.wild * 3));
    glow.material.opacity = 0.3 + F.h * 0.07;
    // the hat rides on the head, or sits in his lap while he rests
    F.hatK += (lapWant - F.hatK) * Math.min(1, dt * 5);
    rig.by.root.updateWorldMatrix(true, true);
    mr.copy(rig.by.root.matrixWorld).invert(); m.multiplyMatrices(mr, rig.by.head.matrixWorld); m.decompose(hp, hq, hs);
    hp.copy(hatOff).applyMatrix4(m);
    tip += (tipWant - tip) * k; hq.multiply(tipQ.setFromAxisAngle(XAXIS, tip)); // pushed back so the lantern still shows
    lapP.set(0, 0.62, -0.42); lapQ.setFromEuler(new THREE.Euler(-0.42, 0.25, 0.08));
    const t = smooth(0, 1, F.hatK);
    rig.by.hat.position.copy(hp).lerp(lapP, t); rig.by.hat.position.y += Math.sin(t * PI) * 0.25;
    rig.by.hat.quaternion.copy(hq).slerp(lapQ, t);
  };

  actor(c, rig, P, (P, mode, t, at, s, dt) => {
    const br = Math.sin(t * 1.3), sniff = clamp(s.sniff ?? 0, 0, 1);
    let lean = 0; // running sum of forward bend
    const bend = (bone, x, y = 0, z = 0) => { P.rot(bone, x, y, z); };
    const SIDES = [['L', -1], ['R', 1]];
    // arms in world-space swing angles: upper, fore, shear; spread is outward
    const arm = (S, up, fore, tool, spread = 0.05, open = 0.06, elOut = 0) => {
      const k = S === 'L' ? -1 : 1;
      P.rot('sh' + S, up - lean, 0, spread * k); P.rot('el' + S, fore - up, 0, elOut * k); P.rot('ha' + S, tool - fore);
      P.rot('sa' + S, 0, 0, open); P.rot('sb' + S, 0, 0, -open);
    };
    let hipsX = 0;
    const leg = (S, th, kn, ft = 0, out = 0) => { const k = S === 'L' ? -1 : 1; P.rot('th' + S, th - hipsX, 0, out * k); P.rot('kn' + S, kn - th); P.rot('ft' + S, ft - kn); };
    const tails = (hang, stream = 0, splay = 0) => { // hang: share of the hip lean to undo
      P.rot('tailB', -hipsX * hang - stream, 0, 0); P.rot('tailL', -hipsX * hang - stream * 0.8, 0, -splay); P.rot('tailR', -hipsX * hang - stream * 0.8, 0, splay);
    };
    const torso = (h, sp, ch) => { hipsX = h; lean = h + sp + ch; P.rot('hips', h); P.rot('spine', sp); P.rot('chest', ch); };
    // lantern always hangs plumb, whatever his back is doing
    const hang = (swingX = 0, swingZ = 0, turn = 0, amt = 1) => {
      const sum = ['hips', 'spine', 'chest', 'neck', 'head'].reduce((a, n) => a + P.t[P.i(n)], 0);
      P.rot('lant', -sum * amt + swingX, turn, swingZ);
    };
    P.scale('jawU', 0.001); P.scale('jawD', 0.001); P.scale('whip', 0.001);
    let bloom = 0.001, drag = 0;
    lapWant = 0; tipWant = 0; want.white = 0; want.wild = 0; want.h = 0.8; want.w = 0.9;
    switch (mode) {
      case 'track': {
        c.phase += dt * (1.6 + Math.min(1.5, c.speed)); const ph = c.phase, sw = Math.sin(t * 1.1), low = 0.8 + sniff * 0.2;
        P.mov('hips', Math.sin(ph) * 0.03, -0.3 - sniff * 0.08 + Math.abs(Math.sin(ph)) * 0.035, 0.34);
        torso(-0.55 * low, -0.6 * low, -0.45 * low);
        bend('neck', -0.6 * low, sw * 0.28, 0); bend('head', 1.2 * low, sw * 0.25, sw * 0.08);
        P.mov('head', 0, 0.28 + sniff * 0.1, -0.03);
        for (const [S, k] of SIDES) {
          const w = Math.sin(ph) * k, snip = Math.pow(Math.max(0, Math.sin(t * 2.3 + k * 1.7)), 6);
          arm(S, -0.75 + w * 0.15, 0.6 + w * 0.2, 1.4 + w * 0.1, 0.42, 0.06 + snip * 0.3, 0.1);
          leg(S, 0.55 + w * 0.3, -0.45 + w * 0.1 - Math.max(0, w) * 0.2, 0, 0.09);
        }
        tails(0.85, 0.05, 0.08); hang(Math.sin(t * 2.1) * 0.06, -sw * 0.18, sw * 0.3);
        tipWant = 0.62 * low; want.h = 0.85 + sniff * 0.65; want.w = 0.95 + sniff * 0.15; want.white = sniff * 0.2; break;
      }
      case 'chase': {
        c.phase += dt * 6.6; const ph = c.phase, a = Math.sin(ph), bound = Math.abs(Math.sin(ph + 0.35)) * 0.14 + Math.max(0, a) * 0.07;
        P.mov('hips', Math.sin(ph) * 0.05, -0.1 + bound, 0);
        torso(-0.12 + a * 0.03, -0.14, -0.04);
        P.rot('hips', 0, a * 0.18, a * 0.05); P.rot('chest', 0, -a * 0.3, -a * 0.06);
        bend('neck', 0.02); bend('head', 0.22 + Math.sin(ph * 2) * 0.04, 0, Math.sin(t * 2.7) * 0.1);
        for (const [S, k] of SIDES) {
          const w = Math.sin(ph) * k, amp = k > 0 ? 1.0 : 0.82;
          arm(S, -0.15 - w * 0.35, 1.15 - w * 0.3, 1.75 - w * 0.2, 0.95 + Math.sin(t * 5 + k) * 0.08, 0.3 + Math.pow(Math.max(0, Math.sin(t * 7 + k * 2)), 3) * 0.28, 0.18);
          const th = w * 0.95 * amp + 0.12;
          leg(S, th, th - 0.15 - Math.max(0, Math.cos(ph) * k) * 1.3, 0.2 - w * 0.3, 0.05);
        }
        tails(0, 0.75 + Math.sin(t * 9) * 0.08, 0.3); drag = 0.3; hang(-0.12 + Math.sin(ph * 2) * 0.1, a * 0.16, 0, 0.9);
        want.h = 1.75; want.w = 1.2; want.white = 0.9; want.wild = 1; break;
      }
      case 'listen': {
        // he stands, but he is not a post: the weight goes over from one boot to the other, the back breathes, and the lantern comes round to whatever that was
        const sw = Math.sin(t * 0.8), far = Math.sin(t * 0.47); torso(-0.08 + 0.012 * br, -0.12 - 0.03 * br, -0.06 - 0.02 * br); P.rot('spine', 0, 0.07 * far, 0.02 * sw); bend('neck', -0.05, 0.25 + 0.08 * far, 0); bend('head', 0.05, 0.2 + 0.2 * far, -0.38 + 0.04 * sw);
        P.mov('hips', 0.035 * sw, -0.05 - 0.008 * br, 0);
        for (const [S, k] of SIDES) { arm(S, -0.08 + 0.03 * br, 0.3 + 0.05 * Math.sin(t * 1.3 - 0.6 - k * 0.3), 0.45 + 0.07 * Math.sin(t * 1.3 - 1.2 - k * 0.3), 0.16, S === 'R' ? 0.22 + 0.05 * br : 0.05); leg(S, k > 0 ? 0.18 : -0.12, k > 0 ? -0.05 : -0.18, 0, 0.05); P.rot('th' + S, 0, 0, -0.028 * sw); P.rot('ft' + S, 0, 0, 0.028 * sw); }
        tails(1, 0.02 * sw); hang(Math.sin(t * 1.7) * 0.05, 0.2, 0.15 + Math.sin(t * 1.1) * 0.06);
        want.h = 1.05 + Math.sin(t * 6) * 0.04; want.w = 0.85; break;
      }
      case 'puzzled': {
        const sw = Math.sin(t * 1.9); scratch = Math.sin(t * 11) * (Math.sin(t * 1.4) > -0.3 ? 1 : 0);
        torso(0.02, -0.025 * br, 0.02 - 0.02 * br); P.rot('spine', 0, 0.05 * sw, 0.03 * sw); P.mov('hips', 0.03 * sw, -0.006 * br, 0); bend('neck', 0.02, 0, 0.1); bend('head', 0.02, sw * 0.12, 0.3 + sw * 0.05);
        arm('L', -0.05 + 0.03 * sw, 0.15 + 0.06 * Math.sin(t * 1.9 - 0.6), 0.25 + 0.09 * Math.sin(t * 1.9 - 1.1), 0.1, 0.1 + Math.pow(Math.max(0, Math.sin(t * 2.6)), 8) * 0.25);
        // right arm up, the blade tip worrying at the brim
        aim('R', [0.8, 0.12, -0.58], [-0.22, 0.95, -0.2 + scratch * 0.03], [-0.85, 0.5 + scratch * 0.14, 0.05]); P.rot('saR', 0, 0, 0.04); P.rot('sbR', 0, 0, -0.04);
        for (const [S, k] of SIDES) { leg(S, k > 0 ? 0.06 : -0.02, k > 0 ? 0 : -0.05, 0, 0.06); P.rot('th' + S, 0, 0, -0.024 * sw); P.rot('ft' + S, 0, 0, 0.024 * sw); }
        tails(1, 0.02 * sw); hang(0.04 * sw, -0.12 + sw * 0.1, sw * 0.85);
        want.h = 0.75 + Math.sin(t * 8) * 0.1; want.w = 0.85; break;
      }
      case 'lunge': {
        const k = smooth(0, 0.16, at), sw = smooth(0.1, 0.5, at), j = Math.sin(t * 43) * 0.03 * (0.3 + 0.7 * sw); // the reach is at once, the light and the mouth come after it: that swell is his warning
        tipWant = 0.3;
        P.mov('hips', 0, -0.3 * k, -0.25 * k); torso(-0.3 * k, -0.4 * k, -0.25 * k);
        bend('neck', -0.05 * k, 0, j); bend('head', 0.75 * k, j, j * 2); P.mov('head', 0, 0.34 * k, -0.08 * k);
        for (const [S, d] of SIDES) { arm(S, 0.1, 1.2, 1.7, 1.15, 0.45 + j, 0.45); leg(S, d > 0 ? 0.75 : -0.35, d > 0 ? -0.2 : -0.75, 0, 0.14); }
        tails(0.6, 0.4, 0.3); drag = 0.2; hang(j, j * 2, 0, 1);
        P.scale('lant', 0.92 + 0.63 * sw);
        P.rot('door', 0, 2.1 * sw, 0);
        const jk = smooth(0.2, 0.5, at); P.scale('jawU', 1000 * jk + 1); P.scale('jawD', 1000 * jk + 1);
        P.mov('jawU', 0, 0.02 * jk + j * 0.3, -0.015); P.mov('jawD', 0, -0.035 * jk - j * 0.3, -0.015); P.rot('jawD', -0.2 * jk);
        want.h = 0.55 + 1.05 * sw; want.w = 0.8 + 0.55 * sw; want.white = 0.45 * sw; want.wild = sw; break;
      }
      case 'grab': {
        const k = smooth(0, 0.25, at), cl = smooth(0.18, 0.45, at), j = Math.sin(t * 37) * 0.015;
        P.mov('hips', 0, -0.32 * k, -0.1 * k); torso(-0.22 * k, -0.28 * k, -0.15 * k);
        bend('neck', -0.1); bend('head', 0.55 * k + j, j, 0.18); P.mov('head', 0, 0.16 * k, 0);
        for (const [S, d] of SIDES) {
          // arms pitched forward; rz carries the hands wide, ry turns the blades upright so they close past both ears
          P.rot('sh' + S, 1.05 - lean, 0, d * lerp(0.75, -0.04, cl)); P.rot('el' + S, 0.42, 0, -d * 0.04 * cl); P.rot('ha' + S, 0.12, d * 1.45, 0);
          const open = lerp(0.6, 0.16, cl); P.rot('sa' + S, 0, 0, open); P.rot('sb' + S, 0, 0, -open);
          leg(S, d > 0 ? 0.6 : -0.3, d > 0 ? -0.3 : -0.7, 0, 0.12);
        }
        const w = smooth(0.1, 0.5, at); P.scale('whip', 1000 * w + 1); P.rot('whip', -lean + j, lerp(1.6, 0, w) + Math.sin(t * 2.3) * 0.08, j);
        tails(0.8, 0.15, 0.2); hang(j, j, 0, 1);
        want.h = 1.5; want.w = 1.1; want.white = 0.65; want.wild = 0.7; break;
      }
      case 'rest': {
        lapWant = 1; bloom = 1;
        P.mov('hips', 0, -1.13 + br * 0.006, 0.18); torso(0.06, -0.14 + br * 0.025, -0.1 + br * 0.03); P.rot('spine', 0, 0, 0.025 * Math.sin(t * 0.6));
        bend('neck', -0.18 - br * 0.02); bend('head', -0.16, Math.sin(t * 0.3) * 0.14, 0.16 + 0.04 * Math.sin(t * 0.6));
        for (const [S, k] of SIDES) { arm(S, 0.3 + 0.02 * br, 1.35 + 0.03 * br, 1.75 + 0.04 * Math.sin(t * 0.9 + k), 0.2, 0.02, -0.25); leg(S, 1.42, 1.56, k > 0 ? 0.25 : 0.05, k > 0 ? 0.24 : 0.14); }
        P.rot('tailB', -1.72); P.rot('tailL', 1.55, 0, -0.45); P.rot('tailR', 1.55, 0, 0.45);
        hang(0, 0.03, 0.05 * Math.sin(t * 0.8));
        want.h = 0.6 + Math.sin(t * 2) * 0.02; want.w = 0.85; break;
      }
      default: { // walk and idle: a slow, heavy, dragging stride
        const moving = mode === 'walk' ? Math.max(0.35, Math.min(1, c.speed / 0.8)) : 0;
        c.phase += dt * (mode === 'walk' ? 1.6 + Math.min(3, c.speed) * 1.5 : 0); const ph = c.phase, a = Math.sin(ph) * moving;
        P.mov('hips', a * 0.05, -0.04 + Math.abs(Math.cos(ph)) * 0.05 * moving, 0);
        torso(-0.1, -0.14 + br * 0.012, -0.1);
        P.rot('hips', 0, a * 0.14, a * 0.05); P.rot('chest', 0, -a * 0.2, 0);
        bend('neck', 0.08); bend('head', 0.16, Math.sin(t * 0.55) * 0.3, -a * 0.08);
        for (const [S, k] of SIDES) {
          const w = a * k;
          arm(S, -0.05 - w * 0.3, 0.3 - w * 0.25, 0.4 - w * 0.2, 0.14, 0.05 + Math.pow(Math.max(0, Math.sin(t * 1.7 + k)), 10) * 0.25);
          const th = w * 0.5 + 0.06;
          leg(S, th, th - 0.1 - Math.max(0, Math.cos(ph) * k) * 0.75 * moving, k > 0 ? 0 : 0.15 * moving, 0.05);
        }
        tails(1, 0.08 * moving, 0.02); hang(Math.sin(t * 1.3) * 0.03 + Math.cos(ph * 2) * 0.05 * moving, -a * 0.14, Math.sin(t * 0.55) * 0.3);
      }
    }
    for (const n of ['buL', 'buR', 'bfL', 'bfR']) P.scale(n, bloom);
    F.drag += (drag - F.drag) * Math.min(1, dt * 6); mat.userData.u.uDrag.value.set(0, F.drag * 0.35, F.drag);
    mat.userData.u.uWave.value = mode === 'chase' ? 0.07 : mode === 'rest' ? 0.008 : 0.03;
    return { key: mode, snap: false };
  }, { modes: THORNE_MODES });
  return c;
}

// ============================================================ TOPIARY BEASTS
// A clipped volume: dark lumpy core with painted leaf speckle, then a shell of real leaves.
// hole(x,y,z) marks where the clipping has failed and bare branches show.
function hedge(b, R, c, r, o) {
  const { rot = null, hole = null } = o; let n = o.n; const grow = o.n && o.q === 0 ? 1.35 : 1;
  const M = new THREE.Matrix4(); if (rot) M.makeRotationFromEuler(new THREE.Euler(...rot));
  const place = (p) => { const v = V(...p); if (rot) v.applyMatrix4(M); return [v.x + c[0], v.y + c[1], v.z + c[2]]; };
  const core = blob(r[0], r[1], r[2], { w: o.w ?? 12, h: o.h ?? 8, e1: o.e1 ?? 2.2, deform: (p) => {
    const w = place(p); let k = 0.8 + noise(w[0] * 15, w[1] * 15, w[2] * 15) * 0.22;
    if (hole && hole(...w)) k *= 0.55;
    return [p[0] * k, p[1] * k, p[2] * k];
  } });
  core.applyMatrix4(M.clone().setPosition(...c));
  b.add(core, { bone: o.bone, skin: o.skin, color: '#10200f', tile: 'fur', rough: 0.9, paint: (x, y, z, col_) => {
    const s = noise(x * 34, y * 34, z * 34);
    if (s > 0.62) col_.lerp(col('#3d5a48'), 0.8); else if (s < 0.3) col_.multiplyScalar(0.35);
    if (hole && hole(x, y, z)) col_.set('#0a0806');
  } });
  const list = [];
  n = Math.round(n * 0.73);
  for (let i = 0; i < n; i++) {
    const u = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, s = Math.sqrt(1 - u * u);
    const d = [s * Math.cos(a), u, s * Math.sin(a)];
    const k = 0.95 + R() * 0.1 + (R() < 0.05 ? 0.16 : 0);
    const p = place([d[0] * r[0] * k, d[1] * r[1] * k, d[2] * r[2] * k]);
    if (hole && hole(...p)) continue;
    const nr = V(d[0] / r[0], d[1] / r[1], d[2] / r[2]).normalize(); if (rot) nr.applyMatrix4(M);
    list.push({ p, n: [nr.x + (R() - 0.5) * 0.65, nr.y + (R() - 0.5) * 0.65, nr.z + (R() - 0.5) * 0.65], len: (o.len ?? 0.09) * grow * 1.12 * (0.8 + R() * 0.45), snow: nr.y > 0.78 && R() < 0.55 ? 0.5 + R() * 0.4 : 0 });
  }
  leaves(b, list, { bone: o.bone, skin: o.skin, seed: (R() * 1e6) | 0, dead: 0.06 });
}
// limb of hedge from a to c, clipped round, with its branch inside
function hedgeLimb(b, R, a, c, r0, r1, o) {
  const A = V(...a), C = V(...c), d = C.clone().sub(A), len = d.length(), mid = A.clone().add(C).multiplyScalar(0.5);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  hedge(b, R, [mid.x, mid.y, mid.z], [(r0 + r1) / 2, len * 0.56, (r0 + r1) / 2], { ...o, rot: [e.x, e.y, e.z], w: 6, h: 5 });
}
function branch(b, R, pts, r, o) { vine(b, R, pts, r, { seg: 4, sides: 3, color: '#54402e', ...o }); }
function sockets(b, at, r, gapX, o) { // hollow eyes: a black pit ringed with snapped twigs
  const R = seeded(77);
  for (const k of [-1, 1]) {
    const p = [at[0] + k * gapX, at[1], at[2]];
    b.add(blob(r, r * 1.12, r * 0.75, { w: 8, h: 6 }), { ...o, color: '#000000', rough: 1, metal: 0, p, r: [0, -k * 0.45, k * 0.25], paint: (x, y, z, c) => c.setRGB(0, 0, 0) });
    const pts = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU; pts.push([p[0] + Math.cos(a) * r * 1.12, p[1] + Math.sin(a) * r * 1.22, p[2] - r * 0.35 + k * Math.cos(a) * r * 0.45]); }
    vine(b, R, pts, [r * 0.1, r * 0.17, r * 0.1], { ...o, sides: 3, color: '#2c2118', thorns: 4, seg: 10 });
  }
}
// rows of thorn teeth along a mouth running toward -Z
function teeth(b, R, y, z0, z1, hw0, hw1, dir, o) {
  for (const k of [-1, 1]) for (let i = 0; i < 6; i++) {
    const t = i / 5, z = lerp(z0, z1, t), x = k * lerp(hw0, hw1, t);
    thorn(b, [x, y, z], [-k * 0.25 + (R() - 0.5) * 0.35, dir, -0.2 + (R() - 0.5) * 0.5], 0.035 + (i === 4 ? 0.07 : R() * R() * 0.065), 0.013, { ...o, color: i % 2 ? '#b09a74' : '#8a6e50', emit: 0.12 });
  }
  for (const k of [-0.6, 0, 0.6]) thorn(b, [k * hw1, y, z1 - 0.015], [k * 0.2, dir, -0.35], 0.07, 0.012, { ...o, color: '#cdbb98', emit: 0.12 });
}

function quadDefs(stag) {
  const hip = stag ? 1.0 : 0.66, ny = stag ? 1.42 : 0.98;
  const d = [['root', null, 0, 0, 0], ['body', 'root', 0, hip, 0.3, 'YXZ'], ['chest', 'body', 0, hip + 0.04, -0.12, 'YXZ'],
    ['neck', 'chest', 0, hip + 0.16, -0.36, 'YXZ'], ['head', 'neck', 0, ny, -0.52, 'YXZ'], ['jaw', 'head', 0, ny - 0.07, -0.56], ['tail', 'body', 0, hip + 0.1, 0.55, 'YXZ']];
  const lx = stag ? 0.19 : 0.2;
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    d.push(['f' + S, 'chest', k * lx, hip - 0.04, -0.28, 'ZXY'], ['g' + S, 'f' + S, k * lx, hip * 0.5, -0.25], ['b' + S, 'body', k * lx, hip - 0.02, 0.42, 'ZXY'], ['c' + S, 'b' + S, k * lx, hip * 0.52, 0.52]);
  }
  return d;
}
const HOUND_RIG = quadDefs(false), STAG_RIG = quadDefs(true);

function quadGeo(stag, q) {
  LOW = !q;
  const DEF = stag ? STAG_RIG : HOUND_RIG, b = new Builder(DEF), R = seeded(stag ? 52 : 41);
  const den = q ? 1 : 0.42, N = (n) => Math.round(n * den);
  const hip = stag ? 1.0 : 0.66, ny = stag ? 1.42 : 0.98, lx = stag ? 0.19 : 0.2;
  const L = stag ? 0.092 : 0.098;
  const seg = q ? { w: 11, h: 8, q } : { w: 8, h: 6, q };
  // where the clipping has failed: a torn hole in one flank
  const wound = (x, y, z) => x > 0.08 && ((z - 0.3) / 0.17) ** 2 + ((y - hip + 0.02) / 0.14) ** 2 < 1;
  hedge(b, R, [0, hip + 0.03, -0.18], stag ? [0.23, 0.26, 0.3] : [0.27, 0.27, 0.31], { n: N(stag ? 150 : 180), bone: 'chest', len: L, ...seg });
  hedge(b, R, [0, hip, 0.34], stag ? [0.2, 0.21, 0.32] : [0.22, 0.22, 0.32], { n: N(stag ? 135 : 124), bone: 'body', len: L, hole: wound, ...seg });
  for (let i = 0; i < 4; i++) { const z = 0.17 + i * 0.085; branch(b, R, [[0.03, hip + 0.14, z], [0.2, hip + 0.04, z + 0.02], [0.17, hip - 0.1, z + 0.03], [0.05, hip - 0.15, z]], [0.02, 0.016, 0.013, 0.008], { bone: 'body' }); }
  branch(b, R, [[0.02, hip + 0.1, -0.2], [0.04, hip + 0.14, 0.15], [0.02, hip + 0.1, 0.5]], [0.04, 0.03, 0.025], { skin: (x, y, z) => ['chest', 'body', smooth(-0.05, 0.25, z)] });
  // snow along the back
  for (let i = 0; i < N(8); i++) { const z = -0.36 + i * 0.12; snow(b, [(R() - 0.5) * 0.18, hip + (z < 0.1 ? (stag ? 0.3 : 0.31) - Math.abs(z + 0.18) * 0.18 : 0.23 - Math.abs(z - 0.34) * 0.15), z], 0.06 + R() * 0.035, 0.028, 0.08, { bone: z < 0.08 ? 'chest' : 'body', w: 7, h: 5 }); }
  // neck
  const nk = (x, y, z) => ['chest', 'neck', smooth(-0.3, -0.42, z)];
  hedgeLimb(b, R, [0, hip + 0.1, -0.32], [0, ny - 0.04, -0.52], stag ? 0.13 : 0.19, stag ? 0.09 : 0.14, { n: N(stag ? 75 : 85), bone: 'neck', len: L * 0.9 });
  // skull and muzzle
  const hz = -0.6;
  hedge(b, R, [0, ny + 0.02, hz], stag ? [0.11, 0.115, 0.14] : [0.16, 0.14, 0.16], { n: N(stag ? 70 : 90), bone: 'head', len: L * 0.72, ...seg });
  hedge(b, R, [0, ny - 0.005, hz - 0.22], stag ? [0.065, 0.06, 0.17] : [0.095, 0.068, 0.17], { n: N(stag ? 45 : 55), bone: 'head', len: L * 0.55, w: 10, h: 7 });
  hedge(b, R, [0, ny - 0.11, hz - 0.17], stag ? [0.05, 0.032, 0.15] : [0.075, 0.036, 0.15], { n: N(30), bone: 'jaw', len: L * 0.45, w: 9, h: 6 });
  const mouthY = ny - 0.055;
  teeth(b, R, mouthY, hz - 0.08, hz - 0.36, stag ? 0.05 : 0.082, stag ? 0.035 : 0.052, -1, { bone: 'head' });
  teeth(b, R, mouthY - 0.035, hz - 0.08, hz - 0.3, stag ? 0.045 : 0.07, stag ? 0.03 : 0.045, 1, { bone: 'jaw' });
  sockets(b, [0, ny + 0.055, hz - (stag ? 0.128 : 0.148)], stag ? 0.033 : 0.045, stag ? 0.062 : 0.078, { bone: 'head' });
  snow(b, [0, ny + (stag ? 0.13 : 0.155), hz + 0.02], 0.06, 0.022, 0.075, { bone: 'head' });
  snow(b, [0, ny + (stag ? 0.035 : 0.045), hz - 0.29], 0.025, 0.012, 0.055, { bone: 'head', w: 7, h: 5 });
  // nose: a knot of wood
  b.add(blob(0.035, 0.028, 0.025, { w: 8, h: 6 }), { bone: 'head', color: '#1c130c', tile: 'leather', rough: 0.35, p: [0, ny + 0.005, hz - (stag ? 0.385 : 0.39)] });
  if (stag) {
    for (const k of [-1, 1]) {
      const root = [k * 0.06, ny + 0.11, hz + 0.02];
      const main = [root, [k * 0.19, ny + 0.27, hz + 0.08], [k * 0.33, ny + 0.38, hz + 0.02], [k * 0.34, ny + 0.56, hz - 0.08]];
      branch(b, R, main, [0.036, 0.028, 0.018, 0.003], { bone: 'head', seg: q ? 14 : 7, thorns: 6 });
      for (const [p, e] of [[main[1], [k * 0.14, ny + 0.45, hz - 0.14]], [main[2], [k * 0.5, ny + 0.47, hz + 0.06]], [main[1], [k * 0.34, ny + 0.24, hz + 0.24]]]) branch(b, R, [p, [(p[0] + e[0]) / 2 + k * 0.03, (p[1] + e[1]) / 2, (p[2] + e[2]) / 2], e], [0.018, 0.012, 0.002], { bone: 'head', thorns: 3 });
      for (const p of [main[2], [k * 0.14, ny + 0.45, hz - 0.14]]) tuft(b, R, p, 0.065, N(12), { bone: 'head', len: 0.07, snow: 0.6 });
      thorn(b, [k * 0.09, ny + 0.08, hz + 0.05], [k, 0.45, 0.35], 0.18, 0.045, { bone: 'head', color: '#152a1a' });
    }
  } else {
    for (const k of [-1, 1]) { // clipped pointed ears, one gone to twig
      const a = [k * 0.1, ny + 0.11, hz + 0.05], e = [k * 0.17, ny + 0.3, hz + 0.09];
      if (k < 0) hedgeLimb(b, R, a, e, 0.06, 0.03, { n: N(32), bone: 'head', len: 0.06 });
      else { branch(b, R, [a, [0.15, ny + 0.23, hz + 0.05], [0.2, ny + 0.34, hz + 0.1]], [0.022, 0.014, 0.002], { bone: 'head', thorns: 4 }); tuft(b, R, [0.13, ny + 0.17, hz + 0.06], 0.05, N(10), { bone: 'head', len: 0.065 }); }
    }
    // a rotten collar and tag
    const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU; pts.push([Math.sin(a) * 0.17, ny - 0.13 + Math.cos(a) * 0.1, -0.47 + Math.cos(a) * 0.055]); }
    b.add(tube(pts, 0.022, { seg: 20, sides: 4 }), { bone: 'neck', color: '#5a1e16', tile: 'leather', rough: 0.5 });
    b.add(blob(0.04, 0.045, 0.012, { w: 8, h: 6 }), { bone: 'neck', color: '#b08a48', metal: 0.8, rough: 0.35, p: [0, ny - 0.27, -0.545] });
  }
  // tail
  if (stag) { hedge(b, R, [0, hip + 0.14, 0.64], [0.07, 0.11, 0.07], { n: N(30), bone: 'tail', len: 0.07, w: 8, h: 6 }); }
  else {
    hedgeLimb(b, R, [0, hip + 0.08, 0.6], [0, hip + 0.34, 0.85], 0.05, 0.045, { n: N(30), bone: 'tail', len: 0.065 });
    hedge(b, R, [0, hip + 0.4, 0.91], [0.1, 0.1, 0.1], { n: N(45), bone: 'tail', len: 0.07, w: 9, h: 7 });
  }
  // legs: clipped columns with bare joints
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    const x = k * lx;
    for (const [up, low, z, kz, foot] of [['f' + S, 'g' + S, -0.28, -0.25, -0.31], ['b' + S, 'c' + S, 0.42, 0.52, 0.44]]) {
      const ky = up[0] === 'f' ? hip * 0.5 : hip * 0.52;
      hedgeLimb(b, R, [x, hip, z], [x, ky + 0.03, kz], stag ? 0.095 : 0.135, stag ? 0.048 : 0.09, { n: N(stag ? 36 : 48), bone: up, len: L * 0.75 });
      branch(b, R, [[x, hip - 0.1, z], [x, ky, kz], [x, 0.06, foot]], stag ? [0.04, 0.03, 0.018] : [0.05, 0.035, 0.028], { skin: (px, y) => [up, low, smooth(ky + 0.06, ky - 0.06, y)], seg: q ? 10 : 5 });
      const bare = (S === 'R') === (up[0] === 'f');
      if (stag) { if (!bare) hedgeLimb(b, R, [x, ky - 0.05, kz], [x, 0.3, (kz + foot) / 2], 0.05, 0.035, { n: N(16), bone: low, len: 0.06 }); else branch(b, R, [[x + 0.03 * k, ky, kz], [x - 0.02 * k, ky * 0.55, (kz + foot) / 2 - 0.03], [x, 0.08, foot]], [0.015, 0.012, 0.01], { bone: low, thorns: 4 }); }
      else hedgeLimb(b, R, [x, ky, kz], [x, 0.1, foot], 0.078, 0.07, { n: N(bare ? 16 : 32), bone: low, len: 0.075 });
      // hoof or paw, with root claws
      hedge(b, R, [x, 0.05, foot - (stag ? 0.01 : 0.04)], stag ? [0.05, 0.05, 0.06] : [0.095, 0.058, 0.125], { n: N(stag ? 8 : 22), bone: low, len: 0.055, w: 6, h: 4 });
      for (const i of [-1, 0, 1]) thorn(b, [x + i * (stag ? 0.022 : 0.048), 0.035, foot - (stag ? 0.06 : 0.14)], [i * 0.2, -0.3, -1], stag ? 0.045 : 0.075, 0.013, { bone: low, color: '#8a745a' });
    }
  }
  // stray growth the shears missed
  for (let i = 0; i < 9; i++) {
    const z = -0.35 + R() * 0.8, k = R() < 0.5 ? -1 : 1, a = [k * 0.16, hip + 0.1 + R() * 0.1, z], e = [k * (0.3 + R() * 0.12), a[1] + 0.06 + R() * 0.16, z + 0.08 + R() * 0.1];
    branch(b, R, [a, [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2 + 0.04, (a[2] + e[2]) / 2], e], [0.012, 0.007, 0.001], { bone: z < 0.08 ? 'chest' : 'body', thorns: 2, seg: 4, sides: 3 });
  }
  return b.build();
}

const SW_NECK = [[0, 0.62, -0.3], [0, 0.82, -0.52], [0, 1.08, -0.4], [0, 1.33, -0.3], [0, 1.42, -0.46]];
function swanDefs() {
  const d = [['root', null, 0, 0, 0], ['body', 'root', 0, 0.45, 0.1, 'YXZ'], ['n1', 'body', 0, 0.62, -0.3, 'YXZ'], ['n2', 'n1', 0, 0.82, -0.52, 'YXZ'], ['n3', 'n2', 0, 1.08, -0.4, 'YXZ'], ['head', 'n3', 0, 1.33, -0.34, 'YXZ'], ['jaw', 'head', 0, 1.34, -0.45]];
  for (const [S, k] of [['L', -1], ['R', 1]]) d.push(['w' + S, 'body', k * 0.22, 0.62, -0.15, 'ZXY'], ['l' + S, 'root', k * 0.15, 0.3, 0.08]);
  return d;
}
const SWAN_RIG = swanDefs();
function swanGeo(q) {
  LOW = !q;
  const b = new Builder(SWAN_RIG), R = seeded(63), den = q ? 1 : 0.42, N = (n) => Math.round(n * den);
  const seg = q ? { w: 11, h: 8, q } : { w: 8, h: 6, q };
  hedge(b, R, [0, 0.45, 0.08], [0.28, 0.24, 0.42], { n: N(230), bone: 'body', len: 0.1, ...seg });
  // upswept tail
  hedgeLimb(b, R, [0, 0.5, 0.4], [0, 0.82, 0.68], 0.14, 0.03, { n: N(50), bone: 'body', len: 0.08 });
  // long neck, pinched and knuckled where it is wrong
  const nb = ['n1', 'n2', 'n3'];
  for (let i = 0; i < 3; i++) hedgeLimb(b, R, SW_NECK[i], SW_NECK[i + 1], 0.12 - i * 0.022, 0.095 - i * 0.02, { n: N(70 - i * 14), bone: nb[i], len: 0.072 - i * 0.006 });
  hedgeLimb(b, R, SW_NECK[3], [0, 1.4, -0.42], 0.055, 0.05, { n: N(20), bone: 'head', len: 0.055 });
  branch(b, R, [SW_NECK[0], SW_NECK[1], SW_NECK[2], SW_NECK[3]], [0.05, 0.042, 0.032, 0.025], { seg: q ? 16 : 8, skin: (x, y) => y < 0.84 ? ['n1', 'n2', smooth(0.76, 0.88, y)] : y < 1.2 ? ['n2', 'n3', smooth(1.02, 1.14, y)] : ['n3', 'head', smooth(1.28, 1.38, y)] });
  for (let i = 1; i < 4; i++) for (const k of [-1, 1]) thorn(b, [k * 0.035, SW_NECK[i][1], SW_NECK[i][2] + 0.04], [k * 0.6, 0.35, 0.8], 0.14, 0.02, { bone: nb[Math.min(2, i)], color: '#6d5a48' });
  // head and the thorn beak
  hedge(b, R, [0, 1.415, -0.49], [0.085, 0.082, 0.12], { n: N(50), bone: 'head', len: 0.055, w: 10, h: 8 });
  const beak = (pts, r, bone) => b.add(tube(pts, r, { seg: 10, sides: 6, flat: 0.55, normal: [0, 1, 0] }), { bone, color: '#3a2618', tile: 'hair', rough: 0.45, paint: (x, y, z, c) => c.multiplyScalar(0.7 + noise(x * 60, y * 60, z * 30) * 0.8) });
  beak([[0, 1.405, -0.57], [0, 1.395, -0.72], [0, 1.34, -0.84], [0, 1.27, -0.87]], [0.062, 0.04, 0.018, 0.002], 'head');
  beak([[0, 1.355, -0.56], [0, 1.34, -0.68], [0, 1.315, -0.775]], [0.04, 0.026, 0.002], 'jaw');
  teeth(b, R, 1.385, -0.6, -0.74, 0.04, 0.022, -1, { bone: 'head' });
  teeth(b, R, 1.36, -0.6, -0.72, 0.035, 0.018, 1, { bone: 'jaw' });
  sockets(b, [0, 1.45, -0.585], 0.027, 0.05, { bone: 'head' });
  b.add(blob(0.022, 0.035, 0.045, { w: 8, h: 6 }), { bone: 'head', color: '#171009', p: [0, 1.455, -0.6] });
  snow(b, [0, 1.497, -0.46], 0.055, 0.025, 0.075, { bone: 'head', w: 8, h: 5 });
  snow(b, [0, 0.9, -0.5], 0.05, 0.022, 0.06, { bone: 'n2', w: 7, h: 5 });
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    // wing: a clipped shield with fingers of bare branch beyond it
    hedge(b, R, [k * 0.27, 0.6, 0.1], [0.085, 0.2, 0.34], { n: N(110), bone: 'w' + S, len: 0.092, rot: [0.28, k * 0.1, k * -0.2], w: 10, h: 8 });
    for (let i = 0; i < 5; i++) {
      const s = [k * 0.3, 0.74 - i * 0.065, 0.08 + i * 0.02], e = [k * (0.36 + i * 0.005), 0.98 - i * 0.13, 0.62 + i * 0.035];
      branch(b, R, [s, [k * 0.37, (s[1] + e[1]) / 2 + 0.02, 0.38], e], [0.019, 0.012, 0.0015], { bone: 'w' + S, thorns: 2 });
      tuft(b, R, [k * 0.355, (s[1] + e[1]) / 2 + 0.01, 0.37], 0.06, N(7), { bone: 'w' + S, len: 0.08, rx: 0.025 });
    }
    for (let i = 0; i < N(4); i++) snow(b, [k * (0.26 - i * 0.006), 0.79 - i * 0.022, -0.04 + i * 0.1], 0.045, 0.022, 0.065, { bone: 'w' + S, w: 7, h: 5 });
    // root legs
    branch(b, R, [[k * 0.13, 0.36, 0.08], [k * 0.19, 0.2, 0.16], [k * 0.17, 0.04, 0.02]], [0.05, 0.03, 0.028], { bone: 'l' + S, thorns: 2 });
    for (const [dx, dz] of [[-0.11, -0.17], [0, -0.22], [0.11, -0.17], [0.03, 0.11]]) branch(b, R, [[k * 0.17, 0.05, 0.02], [k * 0.17 + dx * 0.55, 0.035, 0.02 + dz * 0.55], [k * 0.17 + dx, 0.006, 0.02 + dz]], [0.024, 0.016, 0.002], { bone: 'l' + S, seg: 5 });
    tuft(b, R, [k * 0.14, 0.3, 0.09], 0.09, N(20), { bone: 'l' + S, len: 0.075 });
  }
  for (let i = 0; i < N(7); i++) { const z = -0.14 + i * 0.08; snow(b, [(R() - 0.5) * 0.16, 0.675 - Math.abs(z - 0.08) * 0.14, z], 0.065 + R() * 0.03, 0.028, 0.065, { bone: 'body', w: 7, h: 5 }); }
  return b.build();
}

const BEAST_MODES = ['still', 'creep', 'pounce'];
function createBeast({ variant = 0, quality = 2 } = {}) {
  const v = ((variant % 3) + 3) % 3, q = quality > 0 ? 1 : 0, swan = v === 2, stag = v === 1;
  const c = new Character(stag ? 1.9 : 1.4); c.kind = 'beast'; c.variant = v;
  const rig = new Rig(swan ? SWAN_RIG : stag ? STAG_RIG : HOUND_RIG);
  const mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: 0x86a8e8, rimAmt: 0.14 }));
  c.body.add(skinned(cached('beast' + v + q, () => (swan ? swanGeo(q) : quadGeo(stag, q))), rig, mat));
  const h = rig.by.head, fz = swan ? -0.26 : -0.18;
  c.anchor('head', h, 0, swan ? 0.08 : 0.02, swan ? -0.15 : -0.08); c.anchor('face', h, 0, swan ? 0.08 : 0, fz + (swan ? -0.08 : -0.12));
  const feet = swan ? ['lL', 'lR'] : ['gL', 'gR'];
  c.anchor('handL', rig.by[feet[0]], 0, swan ? -0.26 : -0.28, -0.06); c.anchor('handR', rig.by[feet[1]], 0, swan ? -0.26 : -0.28, -0.06);
  const P = new Poser(rig, 14);
  let poseN = 0, was = '';
  const pads = [], paw = (bone, x, y, z) => { for (const [dx, dz] of [[0, -0.12], [0, 0.07]]) pads.push([bone, V(x, y, z + dz).sub(rig.rest[bone]), y]); };
  for (const [S, k] of [['L', -1], ['R', 1]]) {
    if (swan) paw('l' + S, k * 0.17, 0.04, -0.03);
    else { paw('g' + S, k * (stag ? 0.19 : 0.2), 0.04, -0.34); paw('c' + S, k * (stag ? 0.19 : 0.2), 0.04, 0.41); }
  }
  c.after = grounder(c, rig, pads);

  // quadruped helpers: leg angles are relative to the ground, so feet stay planted when the body tips
  const quad = (P) => {
    const sum = (b) => P.t[P.i('body')] + (b[0] === 'f' ? P.t[P.i('chest')] : 0);
    return (name, up, low = 0, out = 0) => { const k = name[1] === 'L' ? -1 : 1, l = (name[0] === 'f' ? 'g' : 'c') + name[1]; P.rot(name, up - sum(name), 0, out * k); P.rot(l, low - up); };
  };
  const HIP = stag ? 1.0 : 0.66;
  const STILL = swan ? [
    (P) => { P.rot('n1', -0.05); P.rot('n2', 0.1, 0.5); P.rot('n3', -0.05, 0.9); P.rot('head', -0.15, 1.3, 0.25); },                // head wrenched round to look
    (P) => { P.rot('n1', -0.55); P.rot('n2', -0.7); P.rot('n3', 0.2, 0.2); P.rot('head', 1.0, -0.3, 2.6); P.rot('wL', 0, 0, -1.1); P.rot('wR', 0, 0, 1.1); P.rot('jaw', -0.5); }, // head upside down
    (P) => { P.rot('n1', 0.35, 0.9); P.rot('n2', 0.7, 1.0); P.rot('n3', 0.55, 0.6); P.rot('head', -1.2, 0.5, -0.3); P.rot('wL', 0.1, 0.1, -0.15); }, // looking back over its own wing
  ] : [
    (P) => { // sitting up, a garden ornament whose head has turned too far
      const leg = () => { };
      P.mov('body', 0, -HIP * 0.34, 0.05); P.rot('body', 0.55);
      const L = quad(P); for (const S of ['L', 'R']) { L('f' + S, -0.04, 0.02); L('b' + S, 1.3, -1.45, 0.14); }
      P.rot('neck', -0.45, 0.55, 0); P.rot('head', -0.1, 0.95, -0.35); P.rot('tail', 0.9);
    },
    (P) => { // pointing: one paw lifted, head cocked right over
      const L = quad(P); L('fL', 0.9, -0.7); L('fR', 0); L('bL', -0.05, 0.08); L('bR', -0.05, 0.08);
      P.rot('neck', 0.1, -0.2, 0.35); P.rot('head', -0.05, -0.15, 1.15); P.rot('tail', -0.2, 0.3);
    },
    (P) => { // caught bowing, staring up from between its paws
      P.mov('body', 0, -HIP * 0.12, 0); P.rot('body', -0.38);
      const L = quad(P); L('fL', 0.85, 1.35, 0.12); L('fR', 0.85, 1.35, 0.12); L('bL', 0, 0.05); L('bR', 0, 0.05);
      P.rot('neck', 0.25, 0.3, 0); P.rot('head', 0.55, 0.45, -0.7); P.rot('jaw', -0.35); P.rot('tail', -0.3);
    },
  ];

  actor(c, rig, P, (P, mode, t, at, s, dt) => {
    if (mode === 'still') {
      if (was !== 'still') poseN++;
      was = mode;
      const i = ((s.pose ?? poseN) % 3 + 3) % 3; STILL[i](P);
      return { key: 'still' + i + ':' + poseN, snap: true };
    }
    was = mode;
    if (mode === 'creep') {
      // jerky, twig-snapping steps: the phase advances in little notches
      c.phase += dt * (2.6 + Math.min(4, c.speed) * 2.2);
      const n = c.phase * 2.2, ph = (Math.floor(n) + smooth(0.45, 1, n % 1)) / 2.2;
      const tw = (hash(Math.floor(t * 7), 1, v) - 0.5) * (hash(Math.floor(t * 7), 2, v) > 0.7 ? 1 : 0.1);
      if (swan) {
        P.mov('body', Math.sin(ph) * 0.05, -0.06 + Math.abs(Math.sin(ph)) * 0.04, 0); P.rot('body', -0.12, Math.sin(ph) * 0.14, Math.sin(ph) * 0.1);
        P.rot('n1', -0.75); P.rot('n2', -0.55, Math.sin(ph * 0.5) * 0.2); P.rot('n3', 0.25, 0, tw); P.rot('head', 1.1, 0, tw * 1.4); P.rot('jaw', -0.18 - Math.abs(tw) * 0.4);
        P.rot('wL', 0.15, -0.2, -0.45 + tw * 0.3); P.rot('wR', 0.15, 0.2, 0.45 + tw * 0.3);
        for (const [S, k] of [['L', 1], ['R', -1]]) { const w = Math.sin(ph) * k; P.rot('l' + S, w * 0.55); P.mov('l' + S, 0, Math.max(0, Math.cos(ph) * k) * 0.09, -w * 0.06); }
      } else {
        const drop = stag ? 0.12 : 0.14;
        P.mov('body', Math.sin(ph) * 0.025, -drop + Math.abs(Math.sin(ph)) * 0.03, 0); P.rot('body', -0.05, Math.sin(ph) * 0.07, Math.sin(ph) * 0.05);
        P.rot('chest', -0.12, -Math.sin(ph) * 0.1, tw * 0.3);
        const L = quad(P), bend = stag ? 0.55 : 0.62;
        for (const [n2, o] of [['fL', 0], ['bR', 0.9], ['fR', PI], ['bL', PI + 0.9]]) {
          const w = Math.sin(ph + o), lift = Math.max(0, Math.cos(ph + o));
          if (n2[0] === 'f') L(n2, w * 0.45 + bend * 0.75, w * 0.45 - bend * 0.55 - lift * 0.7, 0.06);
          else L(n2, w * 0.38 - bend * 0.7, w * 0.38 + bend * 0.65 + lift * 0.6, 0.06);
        }
        P.rot('neck', stag ? -0.95 : -0.55, Math.sin(ph * 0.5) * 0.15, 0); P.rot('head', stag ? 0.95 : 0.6, 0, tw * 1.6); P.rot('jaw', -0.14 - Math.abs(tw) * 0.4); P.rot('tail', stag ? 0.2 : -0.5, Math.sin(ph) * 0.3);
      }
      return { key: 'creep' };
    }
    // pounce
    const k = smooth(0, 0.2, at), j = Math.sin(t * 41) * 0.05, arc = Math.sin(clamp(at / 0.7, 0, 1) * PI);
    if (swan) {
      P.mov('body', 0, 0.05 + arc * 0.3, -0.15 * k); P.rot('body', 0.1 * k, j * 0.3, 0);
      P.rot('n1', -0.55 * k); P.rot('n2', -0.6 * k); P.rot('n3', 0.3 * k); P.rot('head', 0.95 * k + j, j, j); P.rot('jaw', -0.95 * k);
      for (const [S, d] of [['L', -1], ['R', 1]]) { P.rot('w' + S, -0.35 * k, d * 0.55 * k, d * (2.15 * k + Math.sin(t * 17) * 0.22)); P.mov('w' + S, d * 0.04 * k, 0, 0); P.rot('l' + S, 0.7 * k); P.mov('l' + S, 0, 0.05 + arc * 0.3, -0.15 * k); }
    } else {
      P.mov('body', 0, (stag ? 0.05 : 0.08) + arc * 0.25, -0.15 * k); P.rot('body', (stag ? -0.32 : 0.3) * k);
      P.rot('chest', 0.05, j * 0.4, j);
      const L = quad(P);
      for (const S of ['L', 'R']) {
        const d = S === 'L' ? 1 : -1;
        if (stag) { L('f' + S, -0.15, -1.2, 0.22); L('b' + S, -0.7 + d * 0.15, -0.2, 0.1); }
        else { L('f' + S, 1.45 + d * 0.15, 0.95, 0.22); L('b' + S, -0.6 + d * 0.15, -0.15, 0.1); }
      }
      P.rot('neck', stag ? -0.85 : -0.3, j, 0); P.rot('head', (stag ? 0.9 : 0.15) + j, j, j * 2); P.rot('jaw', -(stag ? 0.7 : 0.85) * k); P.mov('jaw', 0, -0.03 * k, 0); P.rot('tail', 0.3, j * 4);
    }
    return { key: 'pounce' };
  }, { modes: BEAST_MODES });
  return c;
}

// the foliage kit, shared with extras.js
export const kit = { leaves, tuft, thorn, vine, snow, hedge, hedgeLimb, branch, sockets, bladeGeo, rust };
export const THORNE_KINDS = { thorne: createThorne, beast: createBeast };
