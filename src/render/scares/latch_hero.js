// MR. LATCH from ten centimetres. The keyhole finds you. Then he opens, and it is not empty in there: a cloakroom, a rail of small
// coats that are not coats, one hook with nothing on it yet, and whoever does the coats coming up the hall to see you in.
// Same terms as every hero: {group, extra, hl, hr, hw, hh, set(params)}, face at the origin, +Z to the lens. The gloves belong to the
// frame, not to the screen: wherever the scare puts them they hold on to him.
import { THREE, V, clamp, lerp, smooth, seeded, surface, blob, tube, torus, PI, K, heroMaterial, heroMesh, rig, once } from './kit.js';
import { latchHead, doorMap, dw, kid, DY, DW, DH, ZF, EYE, SLOT } from '../characters/latch.js';

const S = 3.5, CY = DY + 0.06;                                         // his own metres -> hero units, turned round to face the lens
const at = (x, y, z) => V(-x * S, (y - CY) * S, (ZF - z) * S), on = (x, y, z = 0) => at(...dw(x, y, z));
const KEY = 1.3, HOLE = on(EYE[0], EYE[1], -0.0102), HINGE = at(-DW, DY, ZF); // the keyhole is a size larger than life
const TOP = (DY + DH - CY) * S, LOW = (DY - DH - CY) * S, HALF = DW * S;

/** the points of one part of the head, moved into hero space round a pivot. alter(p, i): last changes */
function cut(geo, id, pivot, mapped, alter) {
  const A = geo.attributes, I = geo.index.array, n = A.position.count, to = new Int32Array(n).fill(-1), keep = [], ix = [];
  for (let i = 0; i < I.length; i += 3) if (A.skinIndex.getX(I[i]) === id) for (let q = 0; q < 3; q++) { const v = I[i + q]; if (to[v] < 0) { to[v] = keep.length; keep.push(v); } ix.push(to[v]); }
  const m = keep.length, F = k => new Float32Array(m * k), pos = F(3), nor = F(3), col = F(3), uv = F(2), mat = F(4), p = V();
  keep.forEach((v, i) => {
    p.copy(at(A.position.getX(v), A.position.getY(v), A.position.getZ(v))); alter?.(p, v); p.sub(pivot); pos.set([p.x, p.y, p.z], i * 3); nor.set([-A.normal.getX(v), A.normal.getY(v), -A.normal.getZ(v)], i * 3);
    col.set([A.color.getX(v), A.color.getY(v), A.color.getZ(v)], i * 3); uv.set(mapped ? [A.uv.getX(v), A.uv.getY(v)] : [-9, 0], i * 2);
    const metal = A.aSurf.getZ(v); mat.set([Math.max(0, A.aSurf.getX(v)), A.aSurf.getY(v), metal, metal > 0.5 ? K.metal : 0], i * 4);
  });
  return { pos, nor, col, uv, mat, ix };
}
function weld(list) { // several cuts -> one hero geometry
  let nv = 0, ni = 0; for (const q of list) { nv += q.pos.length / 3; ni += q.ix.length; }
  const g = new THREE.BufferGeometry(), ix = new Uint32Array(ni), put = (name, k, key) => { const a = new Float32Array(nv * k); let o = 0; if (key) for (const q of list) { a.set(q[key], o); o += q[key].length; } g.setAttribute(name, new THREE.BufferAttribute(a, k)); };
  put('position', 3, 'pos'); put('normal', 3, 'nor'); put('color', 3, 'col'); put('uv', 2, 'uv'); put('aM', 4, 'mat'); for (const n of ['aA', 'aB', 'aNA', 'aNB']) put(n, 3);
  let v = 0, k = 0; for (const q of list) { for (const i of q.ix) ix[k++] = i + v; v += q.pos.length / 3; } g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
const mesh = (g, mat, order = 1001) => { const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = order; return m; };

// ------------------------------------------------------------ the eye: lamplight with a hole in it
const EYE_FS = /* glsl */`
uniform vec2 uLook; uniform float uK, uLit; varying vec2 vQ;
float h(float n){ return fract(sin(n * 91.345) * 47453.545); }
void main(){ vec2 q = (vQ - uLook) / uK; float r = length(q), a = atan(q.y, q.x) / 6.2832 + 0.5, s = a * 46.0, w = mix(h(floor(s)), h(mod(floor(s) + 1.0, 46.0)), smoothstep(0.0, 1.0, fract(s)));
  vec3 c = mix(vec3(1.0, 0.50, 0.10), vec3(0.62, 0.17, 0.02), smoothstep(0.35, 1.0, r)); c *= 0.55 + 0.9 * w; c += vec3(0.9, 0.55, 0.16) * smoothstep(0.62, 0.40, r) * w;
  c *= 1.0 - 0.75 * smoothstep(0.10, 0.0, abs(r - 0.86)); c = mix(c, vec3(0.95, 0.42, 0.09) * (1.15 - 0.35 * r), smoothstep(0.88, 1.0, r)); // past the iris there is only lamplight
  c *= smoothstep(0.0, 0.05, r - 0.36 - 0.022 * sin(a * 31.4) - 0.012 * sin(a * 69.1)); // the pupil has been cut out with scissors
  c += vec3(1.6, 1.4, 1.0) * smoothstep(0.10, 0.06, length((vQ / uK - vec2(-0.24, 0.30)) * vec2(1.0, 1.3)));
  gl_FragColor = vec4(c * uLit, 1.0); }`;
function keyhole() {
  const s = new THREE.Shape(), k = S * KEY; s.absarc(0, 0.010, 0.0145, -PI * 0.5 + 0.5, PI * 1.5 - 0.5, false); s.lineTo(-0.013, -0.034); s.lineTo(0.013, -0.034); s.closePath();
  const u = { uLook: { value: new THREE.Vector2() }, uK: { value: 1 }, uLit: { value: 1 } }, m = mesh(new THREE.ShapeGeometry(s, 24).scale(k, k, 1), new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, fragmentShader: EYE_FS, vertexShader: `varying vec2 vQ; void main(){ vQ = (position.xy - vec2(0.0, ${(0.010 * k).toFixed(4)})) / ${(0.0145 * k).toFixed(4)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }` }));
  m.look = (x, y, k, lit) => { u.uLook.value.set(x, y); u.uK.value = k; u.uLit.value = lit; }; return m;
}

// ------------------------------------------------------------ the cloakroom. It goes back a good deal further than he does
const DEEP = -5.2, wide = z => HALF * lerp(1.06, 0.62, clamp(z / DEEP, 0, 1)), ceil = z => TOP + 0.05 - 0.30 * clamp(z / DEEP, 0, 1), floor = z => LOW + 0.24 * clamp(z / DEEP, 0, 1);
const BRASS = { color: '#b58a45', metal: 0.85, rough: 0.3, k: K.metal };
function hall() {
  const parts = [], tone = c => (x, y, z, q) => q.set(c).multiplyScalar(1 - 0.5 * clamp(z / DEEP, 0, 1));
  for (const d of [-1, 1]) {
    parts.push({ g: surface(8, 14, (u, v) => { const z = lerp(-0.09, DEEP, v * v), y = lerp(floor(z), ceil(z), u); return [d * wide(z), y, z]; }, { closed: false }), k: K.cloth, rough: 0.9, paint: (x, y, z, q) => { const t = (y - floor(z)) / (ceil(z) - floor(z)); tone(t < 0.36 ? '#241a18' : '#7a6c5c')(x, y, z, q); } });
    parts.push({ g: tube([V(d * (wide(0) - 0.01), lerp(floor(0), ceil(0), 0.37), -0.1), V(d * (wide(DEEP) - 0.01), lerp(floor(DEEP), ceil(DEEP), 0.37), DEEP)], 0.014, { seg: 6, sides: 5 }), color: '#8a7a62', rough: 0.5 }); // a dado rail
    parts.push({ g: tube([V(d * (wide(-0.4) - 0.06), ceil(-0.4) - 0.13, -0.4), V(d * (wide(DEEP) - 0.06), ceil(DEEP) - 0.10, DEEP)], 0.013, { seg: 6, sides: 6 }), ...BRASS });
  }
  parts.push({ g: surface(4, 8, (u, v) => { const z = lerp(-0.09, DEEP, v); return [lerp(-1, 1, u) * wide(z), ceil(z), z]; }, { closed: false }), color: '#191420', k: K.cloth, rough: 1 });
  const zs = Array.from({ length: 15 }, (_, i) => lerp(-0.06, DEEP, (i / 14) ** 1.35)); // marble, black and bone, some of it lifted
  for (let j = 0; j < 14; j++) for (let i = 0; i < 4; i++) { const h = Math.sin(i * 12.9 + j * 78.2) * 0.006; parts.push({ g: surface(1, 1, (u, v) => { const z = lerp(zs[j], zs[j + 1] + 0.004, v); return [((i + u * 0.985) / 2 - 1) * wide(z), floor(z) + h * (u + v), z]; }, { closed: false }), color: (i + j) % 2 ? '#0d0b12' : '#b9ae98', rough: 0.25, k: K.china }); }
  parts.push({ g: surface(2, 2, (u, v) => [lerp(-1, 1, u) * wide(DEEP), lerp(floor(DEEP), ceil(DEEP), v), DEEP], { closed: false }), color: '#020104', emit: -1 });
  // a very long row of them, both sides. They have no colour and no faces, and they are all quite small
  const R = seeded(200), z0 = [-0.80, -1.2, -1.65, -2.15, -2.75, -3.4, -4.1]; for (const d of [-1, 1]) z0.forEach((q, i) => {
    const z = q - (d > 0 ? 0.17 : 0), x = d * (wide(z) - 0.075), y = ceil(z) - 0.15, h = 0.95 + R() * 0.5;
    parts.push({ g: kid(1.05 * S, h * S), color: ['#171029', '#120c22'][i % 2], emit: -1, p: [x, y - 0.03, z], r: [0, -d * (0.55 + R() * 0.3), d * 0.03] }, { g: tube([V(x, y + 0.01, z), V(x, y - 0.045, z)], 0.007, { seg: 1, sides: 4 }), ...BRASS });
  });
  return parts;
}
const RAIL = V(0, TOP - 0.075, -0.24);
const hookPts = [[0, 0.028, 0.016], [0, 0.020, -0.018], [0, -0.015, -0.014], [0, -0.075, 0], [0, -0.150, 0.004], [0.030, -0.188, 0.012], [0.068, -0.165, 0.022], [0.076, -0.118, 0.030]];
function rail() { // the one across the front. Two and two, and a gap: origin on the rail, so that it can swing
  const parts = [{ g: tube([V(-HALF * 1.05, 0.012, 0), V(0, 0, 0), V(HALF * 1.05, 0.010, 0)], 0.0145, { seg: 8, sides: 8 }), ...BRASS }];
  for (const [x, s, h, r] of [[-0.292, 1.0, 1.28, 0.3], [-0.182, 0.86, 0.93, -0.12], [0.190, 0.9, 1.08, 0.16], [0.296, 0.98, 1.36, -0.3]]) parts.push({ g: kid(s * S, h * S), color: '#050308', emit: -1, p: [x, -0.055, 0.004], r: [0, r, x * 0.12] }, { g: tube([V(x, 0.016, 0), V(x + 0.012, -0.02, 0), V(x, -0.065, 0.004)], 0.008, { seg: 4, sides: 5 }), ...BRASS });
  return parts;
}
function hook() { // polished. It has been waiting
  const st = '#1c1720', n = (pts, x) => ({ g: tube(pts.map(p => V(x + p[0] * 0.026, -0.292 + p[1] * 0.036, 0.031)), 0.0046, { seg: 12, sides: 4 }), color: st });
  return [{ g: tube(hookPts.map(p => V(...p)), t => 0.0135 - 0.003 * t, { seg: 26, sides: 9 }), ...BRASS, color: '#e0ac54', rough: 0.2, emit: 0.22 }, { g: blob(0.021, 0.021, 0.021, { w: 12, h: 9 }), ...BRASS, color: '#e0ac54', rough: 0.2, emit: 0.22, p: [0.077, -0.108, 0.031] },
    { g: tube([V(0.026, -0.176, 0.012), V(0.012, -0.21, 0.026), V(0, -0.246, 0.026)], 0.0032, { seg: 5, sides: 4 }), color: '#cfc6ae' }, { g: tube([V(0.034, -0.176, 0.012), V(0.014, -0.215, 0.022), V(0, -0.246, 0.026)], 0.0032, { seg: 5, sides: 4 }), color: '#cfc6ae' },
    { g: surface(6, 3, (u, v) => [lerp(-0.083, 0.083, u) * (v > 0.9 ? 0.8 : 1), -0.340 + v * 0.104, 0.026 - 0.010 * Math.sin(u * PI)], { closed: false }), color: '#e2d8bc', k: K.cloth, rough: 0.95, emit: 0.12, p: [0, 0, 0.004] }, // the ticket. The list on the door stops at two hundred
    n([[-0.8, 0.6], [-0.2, 1], [0.6, 0.7], [0.4, 0.05], [-0.8, -0.95], [0.8, -0.9]], -0.045), n([[0, 1], [-0.7, 0.4], [-0.7, -0.5], [0, -1], [0.7, -0.5], [0.7, 0.4], [0, 1]], 0.001), n([[-0.5, 0.6], [0.05, 1], [0, 0], [0.05, -1]], 0.044)];
}

// ------------------------------------------------------------ what there is of him under it
function shoulders() {
  const y = m => (m - CY) * S, parts = [{ g: tube([V(0, y(2.08), -0.36), V(0, y(1.88), -0.40)], 0.062, { seg: 3, sides: 12 }), color: '#8d8069', k: K.bark, rough: 0.6 }, { g: torus(0.074, 0.022, 18, 7).rotateX(PI / 2), color: '#8d8069', k: K.bark, p: [0, y(2.02), -0.37] }];
  const W = [[1.93, 0.15], [1.905, 0.198], [1.87, 0.186], [1.78, 0.150], [1.6, 0.105], [1.4, 0.08]], w = q => { let i = 0; while (i < W.length - 2 && q < W[i + 1][0]) i++; return lerp(W[i][1], W[i + 1][1], clamp((W[i][0] - q) / (W[i][0] - W[i + 1][0]), 0, 1)) * S; };
  parts.push({ g: surface(8, 14, (u, v) => { const q = lerp(1.935, 1.4, v), k = u * 2 - 1; return [k * w(q), y(q), -0.28 - 0.10 * k * k]; }, { closed: false }), color: '#1a1c2a', k: K.cloth, rough: 0.9 });
  parts.push({ g: surface(8, 10, (u, v) => { const q = lerp(1.93, 1.4, v), k = u * 2 - 1; return [k * lerp(0.26, 0.07, v), y(q), -0.235 - 0.03 * k * k]; }, { closed: false }), color: '#cfc8b8', k: K.cloth, rough: 0.8 });
  for (const d of [-1, 1]) {
    const lp = [[1.93, 0.13, 0.28], [1.885, 0.20, 0.46], [1.862, 0.23, 0.57], [1.835, 0.24, 0.40], [1.7, 0.19, 0.32], [1.56, 0.11, 0.20], [1.42, 0.04, 0.08]];
    parts.push({ g: surface(1, 6, (u, v) => { const q = lp[Math.round(v * 6)]; return [d * (u ? q[2] : q[1]), y(q[0]) + (u && Math.round(v * 6) === 2 ? 0.06 : 0), -0.20 - 0.02 * u]; }, { closed: false }), color: '#2d3046', rough: 0.35 });
    parts.push({ g: tube(lp.map((q, i) => V(d * (q[2] + 0.01), y(q[0]) + (i === 2 ? 0.06 : 0), -0.205)), 0.012, { seg: 24, sides: 5 }), color: '#7a52d8', emit: 0.28 });
    parts.push({ g: surface(4, 4, (u, v) => [d * lerp(0.015, 0.205, u), y(1.925 + 0.062 * v - 0.030 * u * v + 0.012 * u), -0.17 - 0.19 * u * u + 0.05 * v * (1 - u)], { closed: false }), color: '#ded6c4', k: K.cloth, rough: 0.8 });
    parts.push({ g: blob(0.14, 0.09, 0.035, { w: 14, h: 8, deform: p => [p[0], p[1] * (0.3 + 0.8 * Math.abs(p[0]) / 0.14), p[2]] }), color: '#15161f', rough: 0.3, p: [d * 0.12, y(1.918), -0.14], r: [0, -d * 0.25, d * 0.12] });
    parts.push({ g: blob(0.06, 0.06, 0.03, { w: 14, h: 8 }), ...BRASS, p: [d * 0.6, y(1.865), -0.29] });
    parts.push({ g: surface(4, 8, (u, v) => { const k = u * 2 - 1, q = lerp(1.965, 1.3, v), a = 0.10 + 0.10 * smooth(0, 0.2, v) - 0.06 * smooth(0.2, 1, v); return [d * (lerp(0.64, 0.76, v) + k * a), y(q) - 0.05 * k * k * (v < 0.1 ? 1 : 0), -0.34 - 0.04 * k * k]; }, { closed: false }), color: '#1a1c2a', k: K.cloth, rough: 0.9 });
  }
  return parts;
}

// ------------------------------------------------------------ gloves. Wrist at the origin, fingers along +Y, palm toward +Z. Fingers that go on after a hand should stop
function gloveParts() {
  const white = { color: '#f0ece2', k: K.glove, rough: 0.85, emit: 0.05 }, parts = [], L = [[0.235, 0.205, 0.225], [0.255, 0.225, 0.245], [0.240, 0.215, 0.235], [0.195, 0.165, 0.195]];
  const chain = (i, c) => { const x = (i - 1.5) * 0.064, sp = (i - 1.5) * (0.13 - 0.05 * c), q = [V(x, 0.29 - 0.018 * (i - 1.3) ** 2, 0)]; let a = -0.10 + 0.05 * i * (1 - c); const cu = [1.02 + i * 0.05, 1.22, 0.62]; for (let j = 0; j < 3; j++) { a += cu[j] * c + (j ? 0.07 : 0); q.push(V(q[j].x + Math.sin(sp) * L[i][j] * Math.cos(a * 0.6), q[j].y + Math.cos(a) * L[i][j], q[j].z + Math.sin(a) * L[i][j])); } return q; };
  for (let i = 0; i < 4; i++) { const r = [0.0365, 0.038, 0.0365, 0.032][i];
    parts.push({ ...white, g: c => { const q = chain(i, c), p = []; for (let j = 0; j < 3; j++) p.push(q[j], q[j].clone().lerp(q[j + 1], 0.5)); p.push(q[3]); return tube(p, t => { const u = t * 3, f = u % 1, kn = Math.exp(-(Math.min(f, 1 - f) ** 2) / 0.012) * (t > 0.05 && t < 0.92 ? 1 : 0); return r * (1 - 0.30 * t) * (1 + 0.08 * kn) * (t > 0.9 ? Math.sqrt(Math.max(0.02, 1 - ((t - 0.9) / 0.1) ** 2)) : 1); }, { seg: 30, sides: 10, normal: [1, 0, 0] }); } });
    parts.push({ color: '#6d6878', g: tube([V((i - 1.5) * 0.034, 0.10, -0.050), V((i - 1.5) * 0.050, 0.19, -0.055), V((i - 1.5) * 0.060, 0.265, -0.043)], i < 3 ? 0.0048 : 0.0001, { seg: 6, sides: 4 }) }); } // three darts on the back
  parts.push({ ...white, g: c => tube([V(-0.075, 0.07, 0.01), V(-0.135, 0.16, 0.035 + 0.02 * c), V(-0.165 + 0.03 * c, 0.27, 0.06 + 0.06 * c), V(-0.170 + 0.07 * c, 0.39 - 0.03 * c, 0.075 + 0.13 * c)], [0.040, 0.041, 0.033, 0.013], { seg: 16, sides: 10 }) });
  parts.push({ ...white, g: blob(0.142, 0.170, 0.054, { e1: 2.5, e2: 2.6, w: 24, h: 16, deform: p => [p[0] * (0.74 + 0.24 * smooth(-0.15, 0.08, p[1])), p[1], p[2] * (1 - 0.25 * smooth(0, 0.16, p[1]))] }), p: [0, 0.145, 0] });
  parts.push({ ...white, g: tube([V(0, 0.03, 0), V(0, -0.03, 0), V(0, -0.075, 0)], [0.076, 0.066, 0.078], { seg: 6, sides: 14, flat: 0.75, normal: [1, 0, 0] }) }, { ...BRASS, g: blob(0.014, 0.014, 0.008, { w: 9, h: 6 }), p: [0.03, -0.028, -0.052] });
  parts.push({ color: '#cfc8b8', k: K.cloth, g: tube([V(0, -0.06, 0), V(0, -0.13, 0)], 0.088, { seg: 2, sides: 16, flat: 0.8, normal: [1, 0, 0] }) }); // cuff
  parts.push({ color: '#1f2231', k: K.cloth, rough: 0.9, g: tube([V(0, -0.105, 0), V(0, -0.42, 0.005), V(0, -0.9, -0.02), V(0, -1.9, -0.03)], [0.104, 0.098, 0.105, 0.11], { seg: 14, sides: 12, flat: 0.7, normal: [1, 0, 0] }) });
  return parts;
}
/** a glove that holds a place on the frame. grip: matrix in hero space of the wrist */
function glove(face, side, grip, pull) {
  const g = new THREE.Group(), geo = once('latch:glove', () => heroMesh(gloveParts(), {}).geometry), m = new THREE.Mesh(geo, heroMaterial()), M = new THREE.Matrix4(), T = new THREE.Matrix4(); m.frustumCulled = false; m.renderOrder = 1001; m.matrixAutoUpdate = false; g.add(m); g.mat = m.material; g.mesh = m; g.out = 0;
  g.curl = v => { g.k = clamp(v, 0, 1); m.material.uniforms.uM.value = 0.05 + g.k * 1.05; };
  g.updateMatrixWorld = () => { face.updateWorldMatrix(true, false); const o = g.out * lerp(0.80, 1, smooth(0, 0.4, g.k || 0)); m.visible = g.out > 0.02; T.makeTranslation(pull[0] * (1 - o), pull[1] * (1 - o), pull[2] * (1 - o)); g.matrixWorld.copy(face.matrixWorld); m.matrixWorld.multiplyMatrices(face.matrixWorld, M.multiplyMatrices(T, grip)); if (side < 0) m.matrixWorld.multiply(FLIP); };
  g.curl(0); return g;
}
/** the same tailor made one more, for something with a much longer arm. A loose prop: group, curl(0..1) */
export function longGlove() { const geo = once('long:glove', () => { const q = heroMesh([...gloveParts().map(o => o.color === '#f0ece2' ? { ...o, color: '#d9d4c6' } : o), { color: '#12141d', k: K.cloth, rough: 0.95, g: tube([V(0, -0.35, 0), V(0, -1.2, -0.02), V(0.05, -3, -0.1), V(0, -7, -0.2)], t => 0.106 + 0.05 * t + 0.007 * Math.sin(t * 170), { seg: 90, sides: 14, flat: 0.8, normal: [1, 0, 0] }) }], {}).geometry; q.translate(0, -0.3, 0); return q; }), m = new THREE.Mesh(geo, heroMaterial()), g = new THREE.Group(); m.frustumCulled = false; m.renderOrder = 1001; g.add(m); g.mat = m.material; g.mesh = m; g.curl = v => { m.material.uniforms.uM.value = clamp(v, 0, 1) * 1.05; }; return g; }
const FLIP = new THREE.Matrix4().makeScale(-1, 1, 1);
const hold = (x, y, z, up, palm, k = 1) => { const Y = V(...up).normalize(), Z = V(...palm).addScaledVector(Y, -V(...palm).dot(Y)).normalize(), X = V().crossVectors(Y, Z); return new THREE.Matrix4().makeBasis(X, Y, Z).scale(V(k, k, k)).setPosition(x, y, z); };

export function heroLatch() {
  const src = latchHead(1.6), id = src.partOf, map = doorMap(1.5), O = V(), big = (p, v) => { // the plate round the keyhole grows with it
    const dx = p.x - HOLE.x, dy = p.y - HOLE.y; if (Math.abs(dx) < 0.125 && Math.abs(dy) < 0.215 && src.iron.attributes.aSurf.getZ(v) > 0.5) { p.x = HOLE.x + dx * KEY; p.y = HOLE.y + dy * KEY; p.z += 0.006; } };
  const painted = () => heroMaterial({ map, ink: 0.5 }), all = new THREE.Group(), group = new THREE.Group(), leaf = new THREE.Group(), pivot = (x, y, z) => at(x, DY + y, ZF - z); group.add(all);
  const frame = mesh(weld([cut(src.paint, id.head, O, true)]), painted()), iron = mesh(weld([cut(src.iron, id.head, O, false)]), heroMaterial({ ink: 0.4 }));
  const wood = mesh(weld([cut(src.paint, id.door, HINGE, true), cut(src.iron, id.door, HINGE, false, big)]), painted());
  const piv = { flap: pivot(0, SLOT + 0.014, 0.012), lid: pivot(EYE[0], EYE[1] + 0.036 * KEY, 0.012), knock: pivot(0, -0.004, 0.018) }, bits = {};
  for (const n of ['flap', 'lid', 'knock']) { const m = bits[n] = mesh(weld([cut(src.iron, id[n], piv[n], false, n === 'lid' ? big : null)]), heroMaterial({ ink: 0.3 })); m.position.copy(piv[n]).sub(HINGE); leaf.add(m); } src.iron.dispose(); src.paint.dispose();
  const eye = keyhole(); eye.position.copy(HOLE).sub(HINGE); eye.position.z += 0.012; leaf.position.copy(HINGE); leaf.add(wood, eye);
  const room = heroMesh(hall(), { ink: 0.35 }), row = heroMesh(rail(), { ink: 0.3 }), one = heroMesh(hook(), { ink: 0.25 }), body = heroMesh(shoulders(), {}); row.position.copy(RAIL); one.position.copy(RAIL); one.position.z += 0.012;
  const who = heroMesh([-1, 1].map(d => ({ g: blob(0.030, 0.062, 0.012, { w: 12, h: 10 }), color: '#ffa648', emit: 1.7, p: [d * 0.078, d * 0.010, 0], r: [0, 0, -d * 0.12] })), { ink: 0 });
  all.add(frame, iron, leaf, room, row, one, who, body);
  const jamb = -HALF * 1.03, hl = glove(all, -1, hold(jamb + 0.055, -0.16, -0.23, [-0.06, 0.13, 1], [-1, 0, 0.05], 1.0), [0.06, -0.12, -0.95]), hr = glove(all, 1, hold(0.135, LOW + 0.075, -0.15, [0.06, -0.06, 1], [0, -1, 0.1], 0.98), [-0.06, 0.12, -1.05]);
  const rest = [frame, iron, wood, bits.flap, bits.lid, bits.knock, room, row, one, who, body];
  return { group, extra: [hl, hr], hl, hr, hw: 0.62, hh: 1,
    /** open: 0 shut, 0.4 trying the handle, 1 wide. eye: the light in the keyhole. grin: the letterbox. body 0: only the keyhole is left. calm: he looks, and that is all */
    set({ open = 0, eye: lit = 1, grin = 1, body: there = 1, calm = false }) {
      const t = rig.uT.value, shut = there > 0 ? 0 : 1, wideOpen = shut ? 0 : open < 0.4 ? 0.03 * smooth(0.1, 0.4, open) : lerp(0.03, 1, (open - 0.4) / 0.6), far = smooth(0.3, 0.9, wideOpen);
      for (const m of rest) m.visible = !shut; for (const m of [room, row, one, who]) m.visible = wideOpen > 0.01;
      leaf.rotation.y = wideOpen * 1.92; bits.flap.rotation.x = -grin * 0.95; bits.knock.rotation.x = -0.75 * Math.min(1, wideOpen) - (open > 0.05 && open < 0.5 ? 0.3 : 0);
      bits.lid.rotation.z = calm ? -1.9 + 1.7 * smooth(0.05, 0, Math.abs(t - 1.0)) : lerp(-0.1, -2.15, smooth(0.0, 0.06, t));
      // it is looking along the hall, and then it is looking at you
      const found = calm ? smooth(0.35, 0.5, t) : smooth(0.055, 0.085, t), jit = Math.floor(t * 24) % 3 - 1; eye.look(lerp(0.55, 0, found) + jit * 0.02, lerp(-0.42, 0, found), calm ? 1.05 : lerp(1.3, 1.0, found), Math.min(1.3, 0.55 + lit * 0.4) * clamp(lit * 4, 0, 1));
      // he puts it to you, and takes it back when he opens
      const near = calm ? 0 : shut ? 0.55 : smooth(0.02, 0.085, t) * (1 - smooth(0.255, 0.298, t)), k = 1 + near * 1.05; all.scale.setScalar(k); all.position.set(-HOLE.x * k * near, (-0.32 - HOLE.y * k) * near, 0);
      const sway = Math.sin(t * 9) * 0.10 * far; row.rotation.x = sway * 0.5; one.rotation.set(sway, 0, Math.sin(t * 7 + 1) * 0.07);
      const come = smooth(0.3, 1.15, t), z = lerp(-3.6, -1.15, come); who.position.set(0.02 * Math.sin(t * 5), lerp(-0.10, -0.15, come), z); who.material.uniforms.uEmit.value = 0.9 * far; who.scale.setScalar(lerp(1.5, 1.1, come));
      hl.out = hr.out = shut ? 0 : smooth(0.45, 0.98, wideOpen);
    } };
}
