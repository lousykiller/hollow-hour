// NANNY NETTLE from ten centimetres: the same head as characters/nettle.js, sculpted again at five times the size.
// Two halves of a broken china face, glued badly, hung like cupboard doors. The glue stretches, lets go, and behind the face there is
// no head: rows of eyes, each looking for you somewhere else, until all of them find you in the same instant.
// Built in her own frame (metres from the middle of the head, facing -Z), then turned to the lens and scaled so half her face is 1 unit.
import { HEAD } from '../characters/nettle.js';
import { nettlePics } from '../characters/nettle_cloth.js';
import { THREE, V, clamp, lerp, smooth, seeded, surface, blob, tube, torus, sphere, TAU, PI, K, heroMesh, hand, once } from './kit.js';

const { HC, RX, HZ, EY, ER, HINGE, ROWS, CORE, TW, coreZ, headPoint, edgeA, cdf, girth, taperX, nape, hind, hash, noise, sprUV, cloth, faceMap, wingAt, crownAt, bandAt, HEM } = HEAD;
const M = 1 / 0.202, gs = (x, w) => Math.exp(-(x / w) * (x / w)), sc = p => [-p[0] * M, p[1] * M, -p[2] * M], lens = V(0, 0, 2.0); // where the camera is, more or less
const FINE = 1.75, sheet = () => nettlePics()?.face || faceMap(FINE), Y0 = -0.1985, Y1 = 0.188;
const uvs = (g, f) => { const q = g.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, ...f(q.getX(i), q.getY(i))); return g; };
const plane = (x, y) => [(x / 0.36 + 0.5) * 512 / TW, y / 0.5 + 0.5];

// ------------------------------------------------------------ how a door hangs: s is how far the face has come apart
const swing = s => 0.92 * Math.pow(clamp(s, 0, 1), 0.8);
function hang(h, k, s) { h.rotation.set(k < 0 ? 0.05 * s : -0.04 * s, k < 0 ? swing(s) : -swing(s) * 0.88, k < 0 ? -0.12 * s : 0.07 * s); h.position.set(-k * (HINGE * M + 0.44 * s), -0.03 * s * (k > 0 ? 1 : 0), -0.01 * M); }
const probe = new THREE.Object3D(), jamb = k => V(-k * HINGE * M, 0, -0.01 * M);
const rimAt = (k, y, s, out = 0) => { const a = edgeA(y, k), p = headPoint(a, y); hang(probe, k, s); probe.updateMatrix(); return V(...sc([p[0], y, p[2] + HZ - out])).sub(jamb(k)).applyMatrix4(probe.matrix); };

function door(k) {
  const nu = 30, nv = 96, Yr = cdf(nv, Y0, Y1, y => 1 + 1.5 * gs(y - EY[1], 0.055) + 0.8 * gs(y + 0.05, 0.02) + 0.6 * gs(y + 0.11, 0.02) + 0.6 * gs(y + 0.16, 0.02)), U0 = cdf(nu, 0, 1, u => 1 + 1.4 * gs(u - 0.2, 0.24));
  const at = (u, v) => { const y = Yr[Math.round(v * nv)], t = U0[Math.round((k > 0 ? u : 1 - u) * nu)], p = headPoint(lerp(edgeA(y, k), k * 1.74, t), y); return [p[0], y, p[2] + HZ]; }, eye = [k * EY[0], EY[1], EY[2] + HZ];
  const face = uvs(surface(nu, nv, (u, v) => sc(at(u, v)), { closed: false }), (u, v) => { const p = at(u, v); return plane(p[0], p[1]); });
  const parts = [{ g: face, color: '#ffffff', k: K.china, rough: 0.42, map: 1, paint: (x, y, z, c) => c.multiplyScalar(lerp(0.45, 1, smooth(-0.1, 0.42, z)) * lerp(0.35, 1, smooth(0.72, 1.12, Math.hypot((Math.abs(x / M) - EY[0]) / 0.051, (y / M - EY[1]) / 0.05)))) }];
  const lid = (e0, e1, r, w, n, lift) => ({ color: '#ffffff', k: K.china, rough: 0.5, map: 1, g: m => uvs(surface(26, n, (u, v) => { const a = lerp(-w, w, u), e = lerp(e0 + lift * m * Math.cos(a * 0.8), e1, v); return sc([eye[0] + Math.sin(a) * Math.cos(e) * r * 1.03, eye[1] + Math.sin(e) * r, eye[2] - Math.cos(a) * Math.cos(e) * r]); }, { closed: false }), (u, v) => sprUV('lid', (u - 0.5) * 1.7, lift > 0 ? v * 1.4 - 0.9 : 0.4)) });
  const big = k < 0 ? 0.05 : 0; parts.push(lid(0.70, 1.74, ER * (1.10 + big), 1.62, 12, 0.24), lid(-0.66, -1.5, ER * (1.06 + big), 1.5, 5, -0.12)); // held up, and held down
  const skin = heroMesh(parts, { map: once('mnettle2', sheet), bump: 0.5, ink: 0.5 });

  // everything on this door that is not painted
  const yy = v => lerp(Y0, Y1, v), clear = p => { const q = p.map((x, i) => x - eye[i]), l = Math.hypot(...q), r = ER * (1 + big) * 1.05; return l < r ? q.map((x, i) => eye[i] + x * r / l) : p; }, inn = (a, y) => { const p = headPoint(a, y, 0), q = headPoint(a, y), d = Math.hypot(p[0] * 0.94 - eye[0], y * 0.985 - eye[1]) / 0.064; return clear([p[0] * 0.94, y * 0.985, Math.max(p[2] * 0.93 + HZ, q[2] + 0.013 + HZ, d < 1 ? eye[2] + 0.015 - 0.03 * smooth(0.93, 1, d) : -1)]); }, bare = [];
  bare.push({ color: '#665a50', k: K.smooth, rough: 1, g: surface(3, 96, (u, v) => { const y = yy(v), a = edgeA(y, k), p = headPoint(a, y), q = inn(a + k * 0.015, y), j = 0.0016 * (hash(Math.round(v * 96), u * 4 | 0, 3) - 0.5) * Math.sin(u * PI); return sc(clear([lerp(p[0], q[0], u) + j, lerp(y, q[1], u), lerp(p[2] + HZ, q[2], u) + j])); }, { closed: false }) }); // the thickness of her
  bare.push({ color: '#4a3a3a', k: K.china, rough: 0.9, g: surface(26, 52, (u, v) => { const y = yy(v); return sc(inn(lerp(edgeA(y, k) + k * 0.015, k * 1.7, u), y)); }, { closed: false }), paint: (x, y, z, c) => c.multiplyScalar((0.45 + 0.7 * noise(x * 7 + 9, y * 4 + 9, z * 7 + 9)) * lerp(0.35, 1, smooth(0.75, 0.05, Math.abs(x))) * lerp(0.3, 1, smooth(0.9, 1.15, Math.hypot(Math.abs(x) / M - EY[0], y / M - EY[1]) / 0.053))) }); // unglazed inside, thumb marks and all
  for (const [o, r, dz, col] of [[0, 1, 0, '#121526'], [0.010, 0.62, -0.012, '#1c2138'], [-0.012, 0.6, 0.016, '#0b0d18']]) bare.push({ color: col, k: K.hair, rough: 1, g: tube([[k * 0.110, 0.135 + o, -0.056 + dz], [k * (0.150 + o * 0.4), 0.066 + o, -0.026 + dz], [k * (0.156 + o * 0.3), -0.008, 0.006 + dz], [k * 0.144, -0.066, 0.036 + dz], [k * 0.114, -0.098, 0.088]].map(sc), [0.012 * M * r, 0.028 * M * r, 0.033 * M * r, 0.026 * M * r, 0.004 * M], { seg: 20, sides: 10, flat: 1.5, normal: [0.2 * k, 0, 1] }) });
  // the pins. They bend a little when the lids try to close
  const pin = (az, el, len, lift, red) => { const s = Math.sign(el), r = ER * 1.13, end = m => { const p = [eye[0] + Math.sin(az) * Math.cos(el) * r, eye[1] + Math.sin(el) * r + s * m * 0.004, eye[2] - Math.cos(az) * Math.cos(el) * r]; return [p, [p[0] + Math.sin(az) * len * (0.75 + 0.35 * m), p[1] + s * len * (1 - 0.1 * m), p[2] - lift * (1 + 0.5 * m)]]; };
    bare.push({ color: '#c9ced8', k: K.metal, metal: 0.8, rough: 0.2, g: m => { const [p, q] = end(m), b = p.map((x, i) => (x + q[i]) / 2); b[1] += s * 0.003 * m; const into = p.map((x, i) => x - (q[i] - x) * 0.16); return tube([into, p, b, q].map(sc), [0.0009 * M, 0.0010 * M, 0.0011 * M, 0.0012 * M], { seg: 8, sides: 6 }); } });
    bare.push({ color: red ? '#a3202c' : '#efe8da', k: K.smooth, rough: 0.12, g: m => blob(0.0052 * M, 0.0052 * M, 0.0052 * M, { w: 10, h: 7 }).translate(...sc(end(m)[1])) });
    bare.push({ color: '#4a2230', k: K.skin, rough: 0.6, g: m => blob(0.0030 * M, 0.0024 * M, 0.0020 * M, { w: 6, h: 4 }).translate(...sc(end(m)[0])) }); };
  [[-0.95, 0.62], [-0.32, 0.80], [0.32, 0.80], [0.95, 0.62]].forEach(([az, el], i) => pin(az, el, 0.030 + 0.006 * hash(i, k, 1), 0.020, i === (k > 0 ? 2 : 0))); pin(-0.42, -0.66, 0.020, 0.012); pin(0.42, -0.66, 0.020, 0.012);
  // what the glue left on the edge: beads, runs and torn ends
  const R = seeded(k + 40); for (let i = 0; i < 13; i++) { const y = lerp(-0.165, 0.112, (i + R() * 0.8) / 13), p = headPoint(edgeA(y, k), y), r = 0.0012 + R() * R() * 0.0026, l = R() < 0.35 ? 0.006 + R() * 0.009 : r * 1.4; bare.push({ color: R() < 0.5 ? '#8a5a1c' : '#6b4214', k: K.wet, rough: 0.2, g: blob(r * M, l * M, r * 0.8 * M, { w: 7, h: 6 }), p: sc([p[0] + k * r * 0.4, y - l * 0.6, p[2] + HZ - r * 0.1]) }); }
  const trim = heroMesh(bare, { ink: 0.55 });

  const ball = uvs(surface(36, 14, (u, v) => { const a = u * TAU, t = v * 1.45, r = ER * (1 + big) * M; return [Math.cos(a) * Math.sin(t) * r, Math.sin(a) * Math.sin(t) * r, Math.cos(t) * r]; }), (u, v) => { const a = u * TAU, t = Math.min(1, v * 1.45 / (PI / 2) * 0.93); return sprUV('eye', Math.cos(a) * t, Math.sin(a) * t); });
  const pupil = heroMesh([{ g: ball, color: '#ffffff', k: K.smooth, rough: 0.66, map: 1, emit: 0.05, paint: (x, y, z, c) => { const r = ER * M, e = Math.hypot(x, y) / r; c.setRGB(1, 0.97, 0.95).multiplyScalar(lerp(1, 0.42, smooth(0.62, 1.0, e)) * lerp(1, 0.62, smooth(0.30, 0.62, y / r))); } }, { g: surface(20, 1, (u, v) => { const a = u * TAU, r = ER * (1 + big) * M * 1.004, q = v * 0.122; return [Math.cos(a) * Math.sin(q) * r, Math.sin(a) * Math.sin(q) * r, Math.cos(q) * r]; }), color: '#040306', emit: -1, k: K.smooth }], { map: once('mnettle2', sheet), ink: 0.12 });
  const hinge = new THREE.Group(), j = jamb(k); skin.position.copy(j).negate(); trim.position.copy(skin.position); pupil.position.set(...sc(eye)).sub(j); hinge.add(skin, trim, pupil); hang(hinge, k, 0);
  return { hinge, skin, trim, eye: pupil, k };
}

// ------------------------------------------------------------ what is in there
const IRIS = ['#5b86a6', '#8d5a22', '#527a54', '#8d826e'];
function company() { // [x, y, radius, iris]: the same rows as the model, and a few further back
  const L = []; ROWS.forEach(([y, n], j) => { for (let i = 0; i < n; i++) L.push([(i - (n - 1) / 2) * 0.0455 + (j % 2 ? 0.004 : -0.003), y + 0.008 * (hash(i, j, 1) - 0.5), 0.0185 + 0.0045 * hash(i, j, 2), (i * 2 + j * 3) % 4, j]); }); return L;
}
function inside() {
  const L = company(), R = seeded(66), white = [], iris = [], lids = [];
  white.push({ g: blob(CORE[0] * M, CORE[1] * M, CORE[2] * M, { w: 30, h: 22 }), color: '#020103', emit: -1, k: K.smooth, p: sc([0, 0, CORE[3] + HZ]) });
  for (const [x, y, r0, n, row] of L) {
    const r = r0 * M, c = V(...sc([x, y, coreZ(x, y) + 0.006])), home = lens.clone().sub(c).normalize();
    const stray = () => V((R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.5), (R() - 0.5) * 0.9, 1).normalize(), look = [stray(), stray(), home];
    const cap = (d, a0, a1, lift, seg = 18, rings = 2) => { const z = d, X = V(0, 1, 0).cross(z).normalize(), Y = z.clone().cross(X), q = r * lift; return surface(seg, rings, (u, v) => { const a = u * TAU, t = lerp(a0, a1, v), s = Math.sin(t) * q, e = Math.cos(t) * q; return [c.x + (X.x * Math.cos(a) + Y.x * Math.sin(a)) * s + z.x * e, c.y + (X.y * Math.cos(a) + Y.y * Math.sin(a)) * s + z.y * e, c.z + (X.z * Math.cos(a) + Y.z * Math.sin(a)) * s + z.z * e]; }); }, on = m => look[Math.round(m * 2)];
    white.push({ g: cap(V(0, 0, 1), 0, 1.7, 1, 16, 5), color: '#cdc4b4', k: K.smooth, rough: 0.4, emit: 0.13, paint: (px, py, pz, q) => { const e = Math.hypot(px - c.x, py - c.y) / r; q.multiplyScalar(lerp(1, 0.35, smooth(0.45, 1, e)) * lerp(0.6, 1, smooth(0.6, -0.1, (py - c.y) / r))); } }); // shaded by its own lid
    const w = m => [0.30, 0.26, 0.13][Math.round(m * 2)]; // and the pupils close down on you
    iris.push({ g: m => cap(on(m), 0.40, 0.60, 1.012, 18, 1), color: '#0f0d18', k: K.smooth, rough: 0.1 }, { g: m => cap(on(m), w(m), 0.52, 1.022, 18, 1), color: IRIS[n], k: K.smooth, rough: 0.5, emit: 0.2, paint: (px, py, pz, q) => q.multiplyScalar(0.72 + 0.5 * hash(Math.round(px * 300), Math.round(py * 300), 1)) }, { g: m => cap(on(m), 0, w(m) + 0.02, 1.026, 14, 1), color: '#010102', emit: -1, k: K.smooth });
    iris.push({ g: m => { const d = on(m).clone().add(V(0.20, 0.24, 0)).normalize(); return cap(d, 0, 0.085, 1.05, 8, 1); }, color: '#ffffff', emit: 1.5, k: K.smooth }); // the light in it
    const tilt = (hash(n, row, 5) - 0.5) * 0.35, ct = Math.cos(tilt), st = Math.sin(tilt), early = row % 2 === 0; // half the rows wake first
    const rim = (m, v0, v1, lift) => surface(24, v1 - v0 > 0.5 ? 4 : 1, (u, v) => { v = lerp(v0, v1, v); const a = u * TAU, ca = Math.cos(a), sa = Math.sin(a), o = m === 0 ? 0.04 : m === 0.5 ? (early ? 0.78 : 0.5) : 1, up = sa > 0, h = up ? 0.70 * o : 0.10 * (1 - o) + 0.50 * o * (up ? 1 : 1) - (up ? 0 : 0.10 * (1 - o)), ix = 0.90 * ca, iy = (up ? h : h) * sa * (1 - 0.18 * ca * ca) + (up ? 0 : -0.10 * (1 - o) * Math.sin(-a)), ox = 1.38 * ca, oy = 1.22 * sa, k = v < 0 ? v : Math.pow(v, 0.8), X = lerp(ix, ox, k), Y = lerp(iy, oy, k), z = Math.sqrt(Math.max(0, 1.16 - X * X * 0.92 - Y * Y)) * lerp(1.0, 0.8, v) + 0.03 - 0.35 * smooth(0.75, 1, v); return [c.x + (X * ct - Y * st) * r * lift, c.y + (X * st + Y * ct) * r * lift, c.z + z * r * lift]; });
    lids.push({ g: m => rim(m, 0, 1, 1), color: '#77606a', k: K.skin, rough: 0.55, paint: (px, py, pz, q) => { const e = Math.hypot((px - c.x) / 1.38, (py - c.y) / 1.22) / r; q.lerp(new THREE.Color('#020104'), smooth(0.42, 0.97, e)); } }, { g: m => rim(m, -0.05, 0.07, 1.03), color: '#1a0f18', k: K.smooth, rough: 0.5 });
  }
  return heroMesh([...white, ...iris, ...lids], { ink: 0.3, bump: 0.5 });
}

// ------------------------------------------------------------ the cap, the back of the head, the neck
function rest() {
  const map = [], bare = [], put = (g, f, more) => map.push({ g: typeof g === 'function' ? m => uvs(g(m), f) : uvs(g, f), color: '#ffffff', k: K.china, rough: 0.8, map: 1, ...more });
  put(surface(44, 4, (u, v) => sc(bandAt(u, v)), { closed: false }), (u, v) => cloth(u * 0.9, v * 0.24));
  put(surface(36, 6, (u, v) => sc(crownAt(u * TAU, v))), (u, v) => cloth(0.55 + 0.35 * Math.abs(u * 2 - 1), 0.55 + v * 0.3));
  for (const k of [-1, 1]) {
    const fly = (p, m) => { const a = 0.30 * m, x = p[0] - 0.0, y = p[1] - 0.19, z = p[2]; return sc([k * (x * Math.cos(a) - y * Math.sin(a) * 0.4), 0.19 + x * Math.sin(a) + y, z - 0.10 * m * x]); }; // startled, like any bird
    put(m => surface(22, 16, (u, v) => fly(wingAt(k > 0 ? u : 1 - u, v), m), { closed: false }), (u, v) => cloth(k > 0 ? u : 1 - u, v)); put(m => tube(HEM.map(([u, v]) => fly(wingAt(u, v), m)), 0.0046 * M, { seg: 44, sides: 5 }), (u, v) => cloth(0.1 + (v % 1) * 0.8, 0.02 + (u % 1) * 0.01));
  }
  put(m => surface(16, 10, (u, v) => { const X = u * 2 - 1, Y = v * 2 - 1, r = m ? 0 : 0.0185; return sc([0.015 - X * r, -0.167 + Y * r * 0.8, -0.102 + 0.011 * (X * X + Y * Y)]); }, { closed: false }), (u, v) => sprUV('in0', (u - 0.5) * 1.96, (v - 0.5) * 1.6), { k: K.smooth, rough: 0.6, emit: 0.12 }); // one of them has found the hole in her chin
  const low = p => sc([p[0], p[1] - HC, p[2]]), an = u => 1.62 + u * (TAU - 3.24);
  put(surface(30, 5, (u, v) => low(hind(u, lerp(Y0, nape(an(u)) + 0.001, v), 1)), { closed: false }), (u, v) => { const y = lerp(Y0, nape(an(u)), v); return plane((u < 0.5 ? 1 : -1) * RX * girth(y) * taperX(y) * 0.985, y); }, { rough: 0.42, paint: (x, y, z, c) => c.multiplyScalar(0.4) });
  bare.push({ g: surface(28, 10, (u, v) => low(hind(u, lerp(nape(an(u)), 0.2, v), 1.012 + 0.02 * smooth(0, 0.12, v))), { closed: false }), color: '#07080f', k: K.smooth, rough: 0.95 });
  for (const [y, r] of [[-0.173, 0.034], [-0.249, 0.031], [-0.330, 0.034]]) bare.push({ g: blob(r * M, 0.034 * M, r * M, { w: 18, h: 10 }), p: sc([0, y, 0.01]), color: '#cdc4b6', k: K.china, rough: 0.3, paint: (px, py, pz, c) => c.multiplyScalar(smooth(-0.66, -0.95, py) * 0.8 + 0.1) });
  bare.push({ g: tube([[0, -0.16, 0.01], [0, -0.38, 0.01]].map(sc), 0.011 * M, { seg: 2, sides: 8 }), color: '#0a0a12', k: K.cloth });
  bare.push({ g: surface(54, 7, (u, v) => { const a = lerp(0.42, TAU - 0.42, u), up = 0.45 + 0.55 * (1 - Math.cos(a)) / 2, r = lerp(0.058, 0.135, Math.pow(v, 1.5)) * (1 + 0.05 * Math.sin(a * 12) * v); return sc([Math.sin(a) * r, -0.375 + v * 0.15 * up, 0.008 - Math.cos(a) * r * 0.92]); }, { closed: false }), color: '#b9b3a6', k: K.cloth, rough: 0.9 });
  bare.push({ g: surface(40, 6, (u, v) => { const a = u * TAU, r = lerp(0.05, 0.22, Math.pow(v, 0.7)); return sc([Math.sin(a) * r, -0.365 - 0.16 * v * v, 0.01 - Math.cos(a) * r * 0.6]); }), color: '#232c49', k: K.cloth, rough: 0.95 });
  return { cap: heroMesh(map, { map: once('mnettle2', sheet), ink: 0.5, bump: 0.4 }), neck: heroMesh(bare, {}) };
}

export function heroNettle() {
  const L = door(1), Rr = door(-1), sides = [L, Rr], crowd = inside(), { cap, neck } = rest(); // L hangs on the left of the picture
  // glue does not let go all at once: strings of it across the gap, thinner and thinner
  const strings = heroMesh([[0.088, 0.103], [0.052, 0.046], [0.018, 0.030], [-0.022, -0.030], [-0.052, -0.047], [-0.083, -0.100], [-0.128, -0.118]].map(([a, b], i) => ({ color: i % 2 ? '#c98d34' : '#a9701f', k: K.wet, rough: 0.08, g: m => { const s = m * 0.24, p = rimAt(1, a, s, -0.001), q = rimAt(-1, b, s, -0.001), n = lerp(1, 0.34 - 0.03 * (i % 3), Math.min(1, m * 1.5)), sag = 0.05 * m * (1 + (i % 3)), w = 0.0040 * M;
    return tube([0, 0.14, 0.32, 0.5, 0.68, 0.86, 1].map(t => p.clone().lerp(q, t).add(V(0, -sag * 4 * t * (1 - t), 0))), [w, w * lerp(1, 0.6, m), w * n * 0.8, w * n * 0.5, w * n * 0.8, w * lerp(1, 0.6, m), w], { seg: 16, sides: 6 }); } })), { ink: 0.3 });
  const hl = hand('china', -1), hr = hand('china', 1); for (const h of [hl, hr]) { h.scale.setScalar(1.35); // her cuffs
    const q = heroMesh([{ g: surface(26, 5, (u, v) => { const a = u * TAU, r = [0.098, 0.135, 0.14, 0.138, 0.13, 0.10][Math.round(v * 5)] * (1 + 0.03 * Math.sin(a * 13)); return [Math.cos(a) * r, -v * 0.17, Math.sin(a) * r]; }), color: '#c9c3b6', k: K.cloth, rough: 0.9 }, { g: surface(26, 6, (u, v) => { const a = u * TAU, r = lerp(0.115, 0.25, Math.pow(v, 0.8)) * (1 + 0.07 * Math.sin(a * 7) * v); return [Math.cos(a) * r, -0.15 - v * 0.8, Math.sin(a) * r - 0.05 * v]; }), color: '#232c49', k: K.cloth, rough: 0.95 }, { g: torus(0.082, 0.014, 22, 6).rotateX(PI / 2), color: '#7a1c26', k: K.cloth, p: [0, 0.075, 0] }], {}); q.position.set(0, -0.92, -0.05); h.add(q); }
  const group = new THREE.Group(); group.add(L.hinge, Rr.hinge, crowd, strings, cap, neck);
  /** split 0..1: how far the face has come apart (glue holds to 0.3, the eyes find you at 0.4); look [x, y] of her own two eyes; glow 0..1 of the ones inside */
  return { group, extra: [hl, hr], hl, hr, hw: 0.82, hh: 1, set({ split = 0, look = [0, 0], glow = 1 } = {}) {
    const m = smooth(0.02, 0.4, split), open = split > 0.015, found = smooth(0.35, 0.5, glow); // once they have you they do not let go, even as the doors shut
    for (const d of sides) { hang(d.hinge, d.k, split); d.skin.morph(m); d.trim.morph(m); const r = d.hinge.rotation; d.eye.rotation.set(-look[1] - r.x, look[0] * 0.62 - r.y * 0.86 + d.k * 0.05, 0); d.eye.material.uniforms.uEmit.value = 1; } // the doors turn away. Her eyes do not
    crowd.visible = open; crowd.morph(Math.max(found, 0.5 * smooth(0.05, 0.32, split) + 0.5 * smooth(0.39, 0.43, split))); crowd.material.uniforms.uEmit.value = 0.25 + glow; // awake by 0.3. At 0.43, all of them
    strings.visible = open && split < 0.3; strings.morph(split / 0.24); cap.morph(smooth(0, 0.5, split)); } };
}
