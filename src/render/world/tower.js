// The Clock Tower: four glass clock faces, a dial for a floor, and the great wheels turning up in the haze. Shell and slow machinery;
// the furniture is in props/works_tower.js, moving light in tower_light.js, The Years in timerace.js. towerFrame(S) runs every frame while the tower is in view.
import * as THREE from 'three';
import { Wall, Builder } from './geo.js';
import { T } from './mansion.js';
import { MOON, WARM } from './fixtures.js';
import { shared } from './materials.js';
import { SKY } from './sky.js';
import { cog, clockHand, circle } from './props/works_kit.js';
import { GEO, TU, towerMat, glassMat, hangingSnow } from './tower_light.js';
import { yearsAt, yearsOf, sm } from './timerace.js';

const TAU = Math.PI * 2, ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
export const MOON_REST = [0.07, 0.29, -0.955]; // where the moon hangs at 3:07: in the middle of the great face
let W = null; // what towerFrame needs: set by buildTower

/** Strokes of a roman numeral centred on (0,0), h tall: calls line(u0, v0, u1, v1). */
function numeral(txt, h, line) {
  const w = c => (c === 'I' ? 0.25 : 0.52) * h; let u = -[...txt].reduce((s, c) => s + w(c), 0) / 2; const v = h / 2;
  for (const c of txt) { const m = u + w(c) / 2, k = h * 0.18; if (c === 'I') line(m, -v, m, v); else if (c === 'V') { line(m - k, v, m, -v); line(m + k, v, m, -v); } else { line(m - k, v, m + k, -v); line(m + k, v, m - k, -v); } u += w(c); }
}
/** A mesh of its own made with the Builder, one per material. */
function mesh(C, draw, mat = m => towerMat(m)) {
  const g = new Builder(2), o = new THREE.Group(); g.uvScale = C.matlib.tileSizes(); g.setRoom('tower', C.index.tower); draw(g);
  for (const q of g.geometries()) { const m = new THREE.Mesh(q.geometry, mat(C.matlib.get(q.mat, true))); m.castShadow = false; o.add(m); } return o;
}

/** Wall with a round opening, stone ring, brass tracery and iron numerals, seen from behind (so III is on the left). */
function face(C, F, R, cy, H, brick) {
  const B = C.B, mid = F.L / 2, ch = s => Math.sqrt(Math.max(0, R * R - (s - mid) ** 2)), nu = 26;
  F.patch(B, 'brick', 0, mid - R, 0, H, 0, { color: brick, nu: 6, nv: 16 }); F.patch(B, 'brick', mid + R, F.L, 0, H, 0, { color: brick, nu: 6, nv: 16 });
  F.patch(B, 'brick', mid - R, mid + R, 0, s => cy - ch(s), 0, { color: brick, nu, nv: 6 }); F.patch(B, 'brick', mid - R, mid + R, s => cy + ch(s), H, 0, { color: brick, nu, nv: 6 });
  B.surf('stone', (u, v) => { const a = u * TAU; return F.p(mid + Math.cos(a) * R, cy + Math.sin(a) * R, -0.55 * v); }, 48, 1);
  const ring = (r, th, d, mat = 'brass', color, seg = 5) => B.tube(mat, Array.from({ length: 49 }, (_, i) => { const a = i / 48 * TAU; return [...F.p(mid + Math.cos(a) * r, cy + Math.sin(a) * r, d), th]; }), seg, { color });
  ring(R + 0.22, 0.34, 0.02, 'stone', [0.8, 0.78, 0.82], 6); ring(R - 0.1, 0.13, 0.04, 'brass', [1, 0.8, 0.5]); ring(R * 0.72, 0.07, -0.12, 'iron', [0.5, 0.5, 0.6], 4); ring(R * 0.3, 0.06, -0.12, 'iron', [0.5, 0.5, 0.6], 4); ring(0.42, 0.15, -0.05, 'brass', [1, 0.8, 0.5]);
  const p = (a, r, d) => F.p(mid - Math.sin(a) * r, cy + Math.cos(a) * r, d);
  ROMAN.forEach((txt, h) => { const a = h / 12 * TAU, s = Math.sin(a), c = Math.cos(a);
    B.tube('iron', [[...p(a, R * 0.3, -0.14), 0.05], [...p(a, R * 0.72, -0.14), 0.05]], 4, { color: [0.4, 0.4, 0.5] });
    numeral(txt, R * 0.17, (u0, v0, u1, v1) => { const P = (u, v) => F.p(mid - s * (R * 0.85 + v) + c * u, cy + c * (R * 0.85 + v) + s * u, -0.1); B.tube('iron', [[...P(u0, v0), 0.07 * R / 6], [...P(u1, v1), 0.07 * R / 6]], 4, { color: [0.16, 0.16, 0.2] }); }); });
  for (let i = 0; i < 60; i++) if (i % 5) { const a = i / 60 * TAU; B.tube('iron', [[...p(a, R * 0.945, -0.08), 0.03], [...p(a, R * 0.978, -0.08), 0.03]], 3, { color: [0.3, 0.3, 0.35] }); }
  // stone sill with a brass maker's plate, and the shaft that drives the hands climbing to the wheels above
  F.box(B, 'stone', mid - 2.2, mid + 2.2, cy - R - 0.62, cy - R - 0.4, 0, 0.42, { color: [0.75, 0.73, 0.78] });
  B.tube('iron', [[...F.p(mid, cy, 0.62), 0.1], [...F.p(mid, H + 1.4, 0.62), 0.1]], 6, { color: [0.35, 0.35, 0.42] }); B.lathe('brass', ...F.p(mid, cy - 0.2, 0.62), [[0.05, 0], [0.26, 0.1], [0.26, 0.3], [0.05, 0.4]], 10, { color: [1, 0.8, 0.5] });
  B.tube('brass', [[...F.p(mid, cy, -0.2), 0.12], [...F.p(mid, cy, 0.66), 0.12]], 8, { color: [1, 0.8, 0.5] });
}

function floor(C, r, y) {
  const B = C.B, fz = GEO.cz, xa = r.b[0] + T, xb = r.b[2] - T, za = r.b[1] + T, zb = r.b[3] - T, d = p => Math.hypot(p[0], p[2] - fz);
  // Safe footing: pale boards all round the dial, dark only against the walls. The dial itself: cream numbers, then iron, where He stands.
  B.quad('oak', [xa, y, zb], [xb - xa, 0, 0], [0, 0, za - zb], { cell: 0.6, color: p => { const k = d(p), q = 1.75 - 1.15 * sm(8.4, 11.5, k); return [q * 1.02, q * 0.9, q * 0.82]; } });
  const disc = (mat, r0, r1, h, o, nu = 72, nv = 1) => B.surf(mat, (u, v) => { const a = -u * TAU, rr = r0 + (r1 - r0) * v; return [Math.sin(a) * rr, y + h, fz + Math.cos(a) * rr]; }, nu, nv, o);
  disc('iron', 0, 4.3, 0.006, { color: p => { const k = 0.45 + 0.35 * sm(0.8, 4.3, d(p)); return [k, k, k * 1.12]; } }, 48, 5);
  disc('stone', 4.3, 5.72, 0.007, { color: p => { const k = 1.15 + 0.1 * Math.sin(p[0] * 3) * Math.sin(p[2] * 4); return [k, k * 0.94, k * 0.8]; } }, 72, 2);
  const gold = [1.25, 1.0, 0.62]; disc('brass', 5.72, 5.98, 0.012, { color: gold }); disc('brass', 4.22, 4.36, 0.011, { color: gold }); disc('brass', 8.55, 8.62, 0.011, { color: gold }); disc('glowB', 2.62, 2.66, 0.012, { color: [0.55, 0.2, 0.05] });
  disc('brass', 1.0, 1.16, 0.011, { color: gold }, 40); B.lathe('brass', 0, y, fz, [[1.0, 0.004], [0.85, 0.03], [0, 0.035]], 28, { color: [0.8, 0.62, 0.4] });
  const bar = (a, r0, r1, w, mat, color, h = 0.013) => { const s = Math.sin(a), c = Math.cos(a), P = (r, k) => [s * r + c * k, y + h, fz - c * r + s * k], p = P(r0, -w), q = P(r0, w), e = P(r1, -w); B.surf(mat, (u, v) => [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * u + (e[i] - p[i]) * v), 1, 1, { color }); };
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; bar(a, i % 5 ? 5.48 : 5.38, 5.66, i % 5 ? 0.018 : 0.05, 'iron', [0.2, 0.2, 0.24]); if (!(i % 5)) { bar(a, 1.16, 4.22, 0.035, 'brass', [0.8, 0.64, 0.42]); for (const rr of [1.7, 3.6]) B.lathe('brass', Math.sin(a + 0.1) * rr, y + 0.006, fz - Math.cos(a + 0.1) * rr, [[0.05, 0], [0.03, 0.012], [0, 0.014]], 6, { color: [0.6, 0.5, 0.35] }); } }
  ROMAN.forEach((txt, h) => { const a = h / 12 * TAU, s = Math.sin(a), c = Math.cos(a), P = (u, v) => [s * (4.86 + v) + c * u, y + 0.014, fz - c * (4.86 + v) + s * u];
    numeral(txt, 0.72, (u0, v0, u1, v1) => { const p = P(u0, v0), q = P(u1, v1), dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz), n = [-dz / l * 0.045, dx / l * 0.045]; B.surf('iron', (u, v) => [p[0] + dx * v - n[0] * (1 - 2 * u), y + 0.014, p[2] + dz * v - n[1] * (1 - 2 * u)], 1, 1, { color: [0.16, 0.16, 0.2] }); }); });
}

/** Leaves on stems that climb both sides of a face. Each leaf knows its own centre and when it wakes and lets go. */
function ivyGeo(C) {
  const B = new Builder(2), bk = B.setRoom('tower', C.index.tower).bucket('leaf'), aC = [], aG = [], idx = bk.idx; let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const put = (p, n, c, ctr, g, r) => { aC.push(...ctr); aG.push(g, r); return B.vert(bk, p, n, p[0] * 0.7 + p[2] * 0.7, p[1] * 0.7, c); };
  for (const [F, R0, cy, m] of W.faces) for (const sg of [-1, 1]) {
    const mid = F.L / 2, N = Math.round(m * 50), a1 = sg > 0 ? 2.5 : 1.9, pts = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, a = -Math.PI / 2 + sg * (0.55 + a1 * t), r = R0 + 0.26 + 0.2 * Math.sin(i * 0.9); return t < 0.12 ? F.p(mid + sg * (Math.sin(0.55) * (R0 + 0.3) + (0.12 - t) * 6), (cy - Math.cos(0.55) * (R0 + 0.26)) * t / 0.12, 0.2) : F.p(mid + Math.cos(a) * r, cy + Math.sin(a) * r, 0.38 + 0.06 * Math.sin(i * 1.7)); });
    pts.forEach((p, i) => { const g = i / N * 0.95; if (i < N) { const q = pts[i + 1], st = [0, 1, 2].map(k => put([p[0], p[1] + 0, p[2]].map((v, j) => v + (j === 1 ? (k === 0 ? 0.03 : -0.015) : F.N[j === 0 ? 0 : 2] * (k === 2 ? 0.03 : 0))), F.N, [1.5, 1.0, 0.7], p, g, 2)), en = [0, 1, 2].map(k => put(q.map((v, j) => v + (j === 1 ? (k === 0 ? 0.03 : -0.015) : F.N[j === 0 ? 0 : 2] * (k === 2 ? 0.03 : 0))), F.N, [1.5, 1.0, 0.7], q, g + 0.02, 2)); for (let k = 0; k < 3; k++) { const l = (k + 1) % 3; idx.push(st[k], st[l], en[l], st[k], en[l], en[k], st[k], en[l], st[l], st[k], en[k], en[l]); } }
      for (let j = 0; j < 4; j++) { const sz = 0.22 + R() * 0.2, a = R() * TAU, du = (R() - 0.5) * 0.85, dv = (R() - 0.5) * 0.85, c = [p[0] + F.T[0] * du + F.N[0] * R() * 0.16, p[1] + dv, p[2] + F.T[2] * du + F.N[2] * R() * 0.16], rr = R(), k = 0.75 + R() * 0.6, co = [k * 2.6, k * 2.7, k * 2.2];
        const P = (x, y, z) => { const X = x * Math.cos(a) - y * Math.sin(a), Y = x * Math.sin(a) + y * Math.cos(a); return [c[0] + (F.T[0] * X + F.N[0] * z) * sz, c[1] + Y * sz, c[2] + (F.T[2] * X + F.N[2] * z) * sz]; }, n = [F.N[0] * 0.8 + F.T[0] * (R() - 0.5), 0.35, F.N[2] * 0.8 + F.T[2] * (R() - 0.5)];
        const v = [[0, -0.7, 0], [0.75, -0.35, 0.18], [0.35, 0.1, 0.1], [0, 0.95, 0.12], [-0.35, 0.1, 0.1], [-0.75, -0.35, 0.18]].map(q => put(P(...q), n, co, c, Math.min(0.97, g + R() * 0.05), rr * 0.95)); for (let i2 = 1; i2 < 5; i2++) idx.push(v[0], v[i2], v[i2 + 1], v[0], v[i2 + 1], v[i2]); } }); // leaves face into the room; both sides drawn
  }
  const g = B.geometries()[0].geometry; g.setAttribute('aC', new THREE.Float32BufferAttribute(aC, 3)); g.setAttribute('aG', new THREE.Float32BufferAttribute(aG, 2)); return g;
}
/** Snow that has blown in and lies along the walls and sills. Shrinks into the floor as it melts. */
function driftGeo(C) {
  const b = new Builder(2), aC = [], aG = []; b.uvScale = C.matlib.tileSizes(); b.setRoom('tower', C.index.tower); let s = 9; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lump = (x, y, z, w, h, d) => { const n = b.bucket('snow').ri.length; b.pillow('snow', x, y, z, w, h * 2, d, { e: 0.9, nu: 10, nv: 5, f: p => { p[1] = Math.max(y - 0.02, p[1] + 0.05 * Math.sin(p[0] * 4 + p[2] * 3) * (p[1] - y)); return p; } }); const m = b.bucket('snow').ri.length - n, g = R() * 0.85; for (let i = 0; i < m; i++) { aC.push(x, y, z); aG.push(g, 2); } };
  for (const [F, R0, cy] of W.faces) { const mid = F.L / 2; for (let i = 0; i < 7; i++) { const [x, y, z] = F.p(mid + (i - 3) * 1.25 + R() * 0.5, 0, 0.35 + R() * 0.3); lump(x, y, z, 1.6 + R() * 0.8, 0.22 + R() * 0.3, 1.0 + R() * 0.7); } for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.15, [x, y, z] = F.p(mid + Math.cos(a) * (R0 - 0.1), cy + Math.sin(a) * (R0 - 0.1), -0.08); lump(x, y, z, 1.1, 0.16 + R() * 0.1, 0.55); } for (let i = 0; i < 4; i++) { const [x, y, z] = F.p(mid + (i - 1.5) * 1.05, cy - R0 - 0.4, 0.2); lump(x, y, z, 1.3, 0.16 + R() * 0.08, 0.42); } }
  const g = b.geometries()[0].geometry; g.setAttribute('aC', new THREE.Float32BufferAttribute(aC, 3)); g.setAttribute('aG', new THREE.Float32BufferAttribute(aG, 2)); return g;
}

export function buildTower(C, r) {
  const B = C.B, [x0, z0, x1, z1] = r.b, y = r.y, H = r.h, top = y + H, xa = x0 + T, xb = x1 - T, za = z0 + T, zb = z1 - T, brick = [0.56, 0.5, 0.56], tim = [0.62, 0.48, 0.42];
  const walls = { N: new Wall([xa, y, za], [1, 0, 0], xb - xa), E: new Wall([xb, y, za], [0, 0, 1], zb - za), S: new Wall([xb, y, zb], [-1, 0, 0], xb - xa), W: new Wall([xa, y, zb], [0, 0, -1], zb - za) }, A = GEO.N, O = GEO.S;
  W = { C, i: C.index.tower, faces: [[walls.N, A.R, A.cy, 1.3], [walls.E, O.R, O.cy, 1], [walls.S, O.R, O.cy, 1], [walls.W, O.R, O.cy, 1]], hands: [], gears: [], clock: 187, fallT: -1, first: true };
  floor(C, r, y); for (const [F, R, cy] of W.faces) face(C, F, R, cy, H, brick);
  // glass and hands
  W.glass = glassMat(shared, C.index.tower); W.first = true;
  for (const [F, R, cy] of W.faces) { const mid = F.L / 2, m = new THREE.Mesh(new THREE.CircleGeometry(R - 0.02, 48), W.glass); m.position.set(...F.p(mid, cy, -0.3)); m.rotation.y = Math.atan2(F.N[0], F.N[2]); m.renderOrder = 3; C.animate(m, () => {});
    const piv = new THREE.Group(); piv.position.set(...F.p(mid, cy, 0)); piv.rotation.y = m.rotation.y; const hs = [[0.52, 0.17, 0.1, 0.17], [0.86, 0.13, 0.22, 0.28]].map(([l, w, a, b]) => { const h = mesh(C, g => clockHand(g, 'iron', R * l, w * R / 6, a, b, { color: [0.2, 0.19, 0.22] })); piv.add(h); return h; }); W.hands.push(hs); C.animate(piv, () => {}); }
  // posts, braces, wall plate, and the roof going up into the dark
  const box = (mat, a, b, c, d, e, f, color = tim) => B.box(mat, a, b, c, d, e, f, { color, cell: 1.6 }), brace = (p, q, th = 0.16) => B.tube('panel', [[...p, th], [...q, th]], 4, { color: tim });
  for (const x of [xa + 0.2, xb - 0.2]) for (const z of [za + 0.2, -25.4, -12.6, zb - 0.2]) box('panel', x - 0.2, y, z - 0.2, x + 0.2, top, z + 0.2);
  for (const z of [za + 0.2, zb - 0.2]) for (const x of [-7.2, 7.2]) box('panel', x - 0.2, y, z - 0.2, x + 0.2, top, z + 0.2);
  for (const z of [za + 0.25, zb - 0.25]) box('panel', xa, top - 0.5, z - 0.25, xb, top, z + 0.25); for (const x of [xa + 0.25, xb - 0.25]) box('panel', x - 0.25, top - 0.5, za, x + 0.25, top, zb);
  const apex = [0, top + 13, GEO.cz], cor = [[xa, za], [xb, za], [xb, zb], [xa, zb]];
  cor.forEach(([x, z], i) => { const [p, q] = cor[(i + 1) % 4]; B.surf('panel', (u, v) => { const k = 1 - v * 0.97, X = q0(x, p, u), Z = q0(z, q, u); return [X * k, top + 13 * v, GEO.cz + (Z - GEO.cz) * k]; }, 6, 6, { color: [0.3, 0.28, 0.34] });
    B.tube('panel', [[x, top, z, 0.2], [apex[0], apex[1], apex[2], 0.16]], 4, { color: tim }); });
  for (const [h, k] of [[3.4, 0.74], [7.4, 0.43]]) { const a = 10.85 * k, Y = top + h; for (const s of [-1, 1]) { box('panel', -a, Y - 0.14, GEO.cz + s * a - 0.14, a, Y + 0.14, GEO.cz + s * a + 0.14); box('panel', s * a - 0.14, Y - 0.14, GEO.cz - a, s * a + 0.14, Y + 0.14, GEO.cz + a); } }
  box('panel', xa, top - 0.35, -15.2, xb, top, -14.85); box('panel', xa, top - 0.35, -23.15, xb, top, -22.8); for (const s of [-1, 1]) { box('panel', s * 5.6 - 0.16, top, za, s * 5.6 + 0.16, top + 0.32, zb); for (const z of [-15.02, -22.98]) brace([s * 10.7, top - 2.6, z], [s * 8.2, top - 0.3, z]); }
  // The great wheels. [x, y, z, radius, teeth, speed, turn, tone]
  const wheel = (px, py, pz, R, teeth, speed, lie, tone = 1, o = {}) => { const piv = new THREE.Group(), g = mesh(C, b => cog(b, 'brass', R, teeth, { th: 0.1 + R * 0.055, spokes: R > 3 ? 7 : 5, color: [0.95 * tone, 0.68 * tone, 0.4 * tone], bolt: 'brass', ...o })); piv.position.set(px, py, pz); if (lie === 'flat') piv.rotation.x = Math.PI / 2; else piv.rotation.y = lie * Math.PI / 180; piv.add(g); W.gears.push([g, speed]); C.animate(piv, () => {}); };
  wheel(0, y + 13.1, GEO.cz, 5.3, 54, 0.05, 'flat', 0.85); wheel(7.0, y + 13.05, -23.0, 2.7, 27, -0.1, 'flat', 1); wheel(-6.9, y + 13.05, -14.9, 2.7, 27, -0.1, 'flat', 0.8);
  wheel(-4.6, y + 16.2, -21.5, 3.6, 34, 0.08, 30, 0.8); wheel(4.8, y + 17.0, -16.0, 3.1, 30, -0.1, -35, 0.8); wheel(0.4, y + 19.4, -20.6, 2.4, 24, 0.14, 8, 0.8); wheel(-0.8, y + 22.4, -18, 1.5, 16, -0.22, 60, 0.8);
  B.tube('iron', [[0, y + 11.9, GEO.cz, 0.16], [0, y + 24, GEO.cz, 0.16]], 8, { color: [0.35, 0.35, 0.42] }); B.lathe('brass', 0, y + 11.55, GEO.cz, [[0, 0], [0.32, 0.12], [0.42, 0.4], [0.2, 0.55]], 12, { color: [1, 0.78, 0.48] });
  for (const [F, , cy] of W.faces) { const p = F.p(F.L / 2, H + 1.0, 0.62); B.tube('iron', [[...p, 0.08], [0, y + 15, GEO.cz, 0.08]], 6, { color: [0.35, 0.35, 0.42] }); } // four shafts run from the middle to the four faces
  // working wheels low on the walls, black against the glass
  const low = (side, s, h, R, teeth, sp, d = 0.62) => { const F = walls[side], p = F.p(s, h, d), a = Math.atan2(F.N[0], F.N[2]) * 180 / Math.PI; wheel(p[0], p[1], p[2], R, teeth, sp, a, 1); B.tube('iron', [[...F.p(s, h, 0), 0.12], [...F.p(s, h, d + 0.1), 0.12]], 6, { color: [0.4, 0.4, 0.45] }); };
  low('E', 16.1, 2.3, 1.75, 22, 0.16); low('E', 18.9, 3.5, 1.35, 17, -0.207); low('W', 2.4, 2.6, 1.7, 21, -0.16); low('W', 5.0, 1.55, 1.05, 13, 0.258, 0.6); low('E', 5.4, 1.5, 1.0, 13, 0.24, 0.6); low('S', 3.4, 2.4, 1.5, 19, 0.18); low('S', 18.4, 2.2, 1.3, 16, -0.2); low('N', 2.35, 9.6, 1.5, 19, 0.15); low('N', 19.4, 10.2, 1.3, 16, -0.18);
  // shafts of light and the lamps that bake
  for (const [F, R, cy] of W.faces) { const N = R > 5.5, mid = F.L / 2; for (const [sx, w, h0] of N ? [[-3, 1.6, 9.5], [0, 2.6, 11.5], [3, 1.6, 9.5]] : [[-1.6, 1.8, 10], [1.6, 1.8, 10]]) B.surf('shaft', (u, v) => F.p(mid + sx + (u - 0.5) * w * (1 + v), h0 + (0.05 - h0) * v, -0.2 + (N ? 12 : 8) * v), 4, 6, { uv: (u, v) => [u, v], color: N ? [1, 1, 1] : [0.45, 0.45, 0.45] }); const [lx, ly, lz] = F.p(mid, cy, 0.9); C.lamp(lx, ly, lz, MOON, N ? 6 : 2.1, N ? 26 : 17, 0, { dir: F.N, window: true }); }
  C.lamp(0, y + 3, GEO.cz, [0.24, 0.3, 0.6], 0.9, 14, 0); C.lamp(0, y + 9.5, GEO.cz, [0.34, 0.46, 0.95], 2.0, 9, 0); C.lamp(0, y + 19, GEO.cz, [0.3, 0.42, 0.9], 3.4, 13, 0);
  // lanterns on the posts: the only warm things up here
  for (const [x, z, sx, sz] of [[-10.3, -12.6, 1, 0], [10.3, -12.6, -1, 0], [-10.3, -25.4, 1, 0], [10.3, -25.4, -1, 0], [-7.2, -8.7, 0, -1], [7.2, -8.7, 0, -1], [-7.2, -29.3, 0, 1], [7.2, -29.3, 0, 1]]) {
    const lx = x + sx * 0.42, lz = z + sz * 0.42; B.tube('iron', [[x, y + 2.75, z, 0.03], [lx, y + 2.85, lz, 0.03], [lx, y + 2.62, lz, 0.015]], 4, { color: [0.4, 0.4, 0.45] });
    B.lathe('brass', lx, y + 2.12, lz, [[0.05, -0.03], [0.14, 0], [0.13, 0.04]], 6, { color: [1, 0.8, 0.5] }); B.lathe('brass', lx, y + 2.44, lz, [[0.16, 0], [0.05, 0.13], [0.02, 0.18]], 6, { color: [1, 0.8, 0.5] }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; B.tube('brass', [[lx + Math.sin(a) * 0.12, y + 2.14, lz + Math.cos(a) * 0.12, 0.008], [lx + Math.sin(a) * 0.14, y + 2.45, lz + Math.cos(a) * 0.14, 0.008]], 3); }
    B.lathe('porcelain', lx, y + 2.15, lz, [[0.035, 0], [0.032, 0.12], [0, 0.12]], 6); C.flame(lx, y + 2.33, lz, 0.13, 'base'); C.halo(lx, y + 2.33, lz, 1.7, 'base', 0.5); C.lamp(lx + sx * 0.2, y + 2.5, lz + sz * 0.2, WARM, 1.5, 7, 0, { flick: true });
  }
  // what comes and goes with the years
  const leaf = { uGrow: { value: 0 }, uDrop: { value: 0 }, uLeaf: { value: new THREE.Vector3(1, 1, 1) }, uTime: shared.uTime }, drift = { ...leaf, uGrow: { value: 1 }, uDrop: { value: 0 }, uLeaf: { value: new THREE.Vector3(1, 1, 1) } };
  W.ivy = new THREE.Mesh(ivyGeo(C), towerMat(C.matlib.get('leaf', true), { grow: leaf })); W.ivy.visible = false; W.leaf = leaf; C.animate(W.ivy, () => {});
  W.drift = new THREE.Mesh(driftGeo(C), towerMat(C.matlib.get('snow', true), { grow: drift })); W.melt = drift; C.animate(W.drift, () => {});
  W.snow = hangingSnow(); C.animate(W.snow, () => {}); for (const m of [W.ivy, W.drift]) { m.frustumCulled = false; m.receiveShadow = true; }
  C.cold('tower');
}
const q0 = (a, b, u) => a + (b - a) * u, V = new THREE.Vector3(), mix = (a, b, k) => a + (b - a) * k;
const props = []; // things that throw long shadows and never move: [x, z, r, top]
export const castShadow = (x, z, r, top) => { if (!props.some(p => p[0] === x && p[1] === z)) props.push([x, z, r, top]); };

/** Every frame while the tower is in view. S is the prop frame context (docs/PROPS.md). Reads: scene years, flags let_go dawn morning, lights, players. */
export function towerFrame(S) {
  if (!W) return; const st = S.state, race = yearsOf(st), Y = race && yearsAt(race.p, race.dur, S.reduceFlash), dt = Math.min(0.1, S.dt), snap = S.snap || W.first;
  if (W.first) { W.first = false; for (const o of W.glass && W.ivy.parent.children) if (o.isMesh && o.userData.mat) o.material = towerMat(o.material); }
  const wv = shared.uRoomW.value[W.i], tv = shared.uRoomT.value[W.i], U = TU, G = W.glass.uniforms;
  // 3:08: every flake that hung still falls at once
  const freed = !!(st.flags?.let_go || Y); W.fallT = !freed ? -1 : snap ? (race && race.p < 1 ? (race.at ?? race.p * race.dur) + (st.flags?.let_go ? 2 : 0) : 99) : W.fallT < 0 ? 0 : W.fallT + dt;
  const fell = Math.max(0, W.fallT); W.snow.visible = fell < 7; W.snow.material.uniforms.uFall.value = fell; W.snow.material.uniforms.uTime.value = S.t; W.snow.material.uniforms.uPx.value = 420; G.uFall.value = fell < 0.4 ? 1.9 * fell * fell * 2 : 1.9 * (fell * 1.6 - 0.32);
  // the hands: 3:07, one tick to 3:08, then whirling
  let want = freed ? 188 : 187; if (Y) want = race.p >= 1 ? 368 : 188 + Math.max(0, Y.hour - 3.13) * 60 * (race.p > 0.9 ? 1 : 1); if (Y && race.p > 0.86) want = mix(want, 368 + 720 * Math.round((want - 368) / 720), sm(0.86, 0.93, race.p));
  W.clock = snap ? want : Math.abs(want - W.clock) > 720 ? want : W.clock + (want - W.clock) * Math.min(1, dt * (Y ? 6 : 14)); const ma = W.clock / 60 * TAU, ha = W.clock / 720 * TAU; for (const [h, m] of W.hands) { h.rotation.z = ha; m.rotation.z = ma; } U.uClock.value.set(ha % TAU, ma % TAU);
  const spin = dt * (Y && race.p < 0.9 ? 1 + Math.min(1.6, Y.rate) * 5 : st.puz?.letgo?.phase === 'go' ? 0.15 : 1); for (const [g, k] of W.gears) g.rotation.z += k * spin;
  // light
  const LC = U.uLightC.value, LD = U.uLightD.value; let glow = [0.26, 0.38, 0.72];
  if (Y) {
    wv.set(mix(1, 0.32, Y.day) * Y.candle + 0.12, 0, Y.day * mix(0.42, 0.9, Y.gold), 0); tv.set(...Y.tint); shared.uFlash.value = 0;
    const sun = Y.lightCol, mk = Y.moonK * 1.5, kS = Math.max(0, sun[0] - mk) / Math.max(1e-4, sun[0]), kM = Math.max(0, mk - sun[0]); LC.set(sun[0] * kS + 0.3 * kM, sun[1] * kS + 0.5 * kM, sun[2] * kS + kM); if (mk > sun[0]) /* the beams have died away before they change sides */ LD.set(Math.cos(Y.a + Math.PI), Math.sin(Y.a + Math.PI) * 0.6, -Math.sin(Y.a + Math.PI) * 0.8).normalize(); else LD.set(...Y.light).normalize(); U.uSoft.value = Y.soft;
    glow = [0, 1, 2].map(i => mix(glow[i], [mix(0.42, 0.78, Y.gold), mix(0.27, 0.42, Y.gold), 0.14][i] * Y.tint[i], Y.day)); G.uGlowD.value.set(...(Y.day > 0.3 ? Y.sun : Y.moon)).normalize(); G.uDay.value = Y.day; G.uStorm.value = Y.snow; G.uFrost.value = Y.frost;
    U.uAge.value = Y.age; U.uDust.value = Y.dust; Object.assign(SKY, { hold: 2, moon: Y.moon, sun: Y.sun, day: Y.day, r: 0.0017, blur: Y.blur, a0: Y.trail[0], a1: Y.trail[1], tilt: Y.tilt, spin: Y.spin, cloud: Y.cloud, k: 0.5 + 0.28 * Y.gold });
    U.uHaze.value.set(mix(0.014, 0.34, Y.day) * Y.tint[0], mix(0.026, 0.2, Y.day) * Y.tint[1], mix(0.07, 0.11, Y.day) * Y.tint[2]);
  } else {
    const k = 0.55 + 0.45 * Math.min(1, wv.x); LD.set(0.075, 0.6, -0.79).normalize(); LC.set(0.75 * k, 1.2 * k, 2.6 * k); if (shared.uFlash.value > 0.02) LC.multiplyScalar(1 + shared.uFlash.value * 1.2); U.uSoft.value = 0; U.uAge.value = 0; U.uDust.value = 0;
    G.uGlowD.value.set(...MOON_REST); G.uDay.value = 0; G.uStorm.value = freed ? 0.4 : 1; G.uFrost.value = 1; U.uHaze.value.set(0.014, 0.026, 0.07); Object.assign(SKY, { hold: 2, k: 0.5, moon: MOON_REST, sun: [0.1, -0.5, -1], day: 0, r: 0.0017, blur: 0, tilt: 0.29, spin: 0, cloud: 0 });
  }
  G.uOpal.value.set(...glow); W.snow.material.uniforms.uLit.value.set(0.6 + LC.x * 0.08, 0.74 + LC.y * 0.04, 1.05);
  W.leaf.uGrow.value = Y ? Y.grow : 0; W.leaf.uDrop.value = Y ? Y.drop * 1.5 : 0; if (Y) W.leaf.uLeaf.value.set(...Y.leaf); W.ivy.visible = !!Y && Y.grow > 0.001; W.melt.uGrow.value = Y ? Y.snow : 1; W.drift.visible = W.melt.uGrow.value > 0.01;
  // who throws a shadow
  let n = 0; const put = (x, z, r, h) => { if (n < U.uBlk.value.length) U.uBlk.value[n++].set(x, z, r, h); }; for (const p of Object.values(S.players)) if (p.y > 15 && p.st !== 'away') put(p.x, p.z, 0.24, p.y + 1.55);
  for (const set of [st.foes, st.npcs]) for (const [id, f] of Object.entries(set || {})) if (f.y > 15 && f.vis !== 0 && f.x !== undefined) { const big = (f.kind || id) === 'keeper'; put(f.x, f.z, big ? 1.1 : 0.22, f.y + (big ? 7.5 : /hush|odette/.test(f.kind || id) ? 2.3 : 1.2)); } for (const p of props) put(...p); U.uBlkN.value = n;
  // dust turning in the morning light, and steam-soft motes while the years run
  if (Y && Y.day > 0.4 && Math.random() < dt * (Y.gold > 0.5 ? 10 : 5)) S.emit((Math.random() - 0.5) * 16, 21 + Math.random() * 5, -27 + Math.random() * 16, { vx: 0.05, vy: -0.05, life: 4, size: 0.025, grow: 0.004, alpha: 0.5, color: [1.4, 1.0, 0.55] });
  return Y;
}
