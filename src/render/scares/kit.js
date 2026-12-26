// Close-up kit for scares: one lit shader for every hero prop (its own lights in camera space, so nothing in the
// mansion needs recompiling), a merger that bakes a three-pose morph into one draw, painted maps, eyes and hands.
// Heroes are modelled facing +Z (toward the lens), face half-height = 1 unit.
import { INK_GLSL, INK_UNIFORMS } from '../style.js';
import * as THREE from 'three';
import { hushPics } from '../characters/hush_cloth.js';
import { V, clamp, lerp, smooth, seeded, surface, blob, tube, torus, sphere, gear, makeCanvas, kept } from '../characters/core.js';

export { THREE, V, clamp, lerp, smooth, seeded, surface, blob, tube, torus, sphere, gear, makeCanvas, kept };
export const TAU = Math.PI * 2, PI = Math.PI;
export const K = { smooth: 0, skin: 1, china: 2, metal: 3, cloth: 4, wet: 5, bark: 6, glove: 7, hair: 8 };

// ---------------------------------------------------------------- shader
// Camera-space light rig shared by all heroes of the scare that is playing. c = colour, p = position in hero units.
export const rig = {
  uP0: { value: new THREE.Vector3(0, -1.5, 0.2) }, uC0: { value: new THREE.Color(1, 0.9, 0.8) },
  uP1: { value: new THREE.Vector3(1, 2, -1) }, uC1: { value: new THREE.Color(0.2, 0.3, 0.6) },
  uAmb: { value: new THREE.Color(0.03, 0.03, 0.05) }, uRimC: { value: new THREE.Color(0.3, 0.4, 0.8) },
  uGain: { value: 1 }, uFlat: { value: 0 }, uFar: { value: 1.6 }, uT: { value: 0 },
};
const VS = /* glsl */`
attribute vec4 aM; attribute vec3 aA; attribute vec3 aB; attribute vec3 aNA; attribute vec3 aNB;
uniform float uM; uniform float uWob; uniform float uT;
varying vec3 vN; varying vec3 vNO; varying vec3 vV; varying vec3 vP; varying vec4 vMt; varying vec3 vC; varying vec2 vU;
void main(){
  float a = min(uM * 2.0, 1.0), b = max(uM * 2.0 - 1.0, 0.0);
  vec3 p = position + aA * a + aB * b, n = normal + aNA * a + aNB * b;
  p += uWob * vec3(sin(p.y * 5.0 + uT * 9.0), sin(p.x * 4.0 - uT * 7.0), sin(p.x * 3.0 + p.y * 4.0 + uT * 11.0));
  vP = position; vMt = aM; vC = color; vU = uv; vN = normalMatrix * n; vNO = n;
  vec4 mv = modelViewMatrix * vec4(p, 1.0); vV = mv.xyz; gl_Position = projectionMatrix * mv;
}`;
const FS = /* glsl */`
${INK_GLSL}
uniform float uInkAmt; varying vec3 vNO;
uniform vec3 uP0, uC0, uP1, uC1, uAmb, uRimC, uGlow; uniform float uGain, uFlat, uFar, uT, uAlpha, uEmit, uBump; uniform sampler2D uMap; uniform float uHas, uCut;
varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec4 vMt; varying vec3 vC; varying vec2 vU;
float h1(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
vec4 nd(vec3 x){ // value noise with its gradient (xyz) so bumps need no screen derivatives
  vec3 i = floor(x), f = fract(x), u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f);
  float a = h1(i), b = h1(i + vec3(1,0,0)), c = h1(i + vec3(0,1,0)), d = h1(i + vec3(1,1,0)), e = h1(i + vec3(0,0,1)), g = h1(i + vec3(1,0,1)), h = h1(i + vec3(0,1,1)), j = h1(i + vec3(1,1,1));
  float k0 = a, k1 = b - a, k2 = c - a, k3 = e - a, k4 = a - b - c + d, k5 = a - c - e + h, k6 = a - b - e + g, k7 = -a + b + c - d + e - g - h + j;
  return vec4(du * vec3(k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z, k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x, k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y),
              k0 + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z + k6 * u.z * u.x + k7 * u.x * u.y * u.z); }
uniform mat3 normalMatrix;
float smooth_(float x){ return smoothstep(-0.6, 0.8, x); }
void main(){
  if (vMt.x < -0.5) { gl_FragColor = vec4(vC, uAlpha); return; } // emit -1: a hole, no light finds it
  vec3 n = normalize(gl_FrontFacing ? vN : -vN), alb = vC, gr = vec3(0.0); float rough = vMt.y, metal = vMt.z, k = vMt.w, a = uAlpha;
  if (uHas > 0.5 && vU.x > -0.5) { vec4 m = texture2D(uMap, vU); if (m.a < uCut) discard; alb *= m.rgb; }
  if (k < 0.5) {}
  else if (k < 1.5) { vec4 f = nd(vP * 38.0), g = nd(vP * 11.0), q = nd(vP * 5.5 + 3.1); gr = f.xyz * 0.20 + g.xyz * 0.24; float ve = smoothstep(0.05, 0.0, abs(q.w - 0.5)); alb *= 0.80 + 0.28 * g.w; alb = mix(alb, alb * vec3(0.62, 0.52, 0.80), ve * 0.4); rough += 0.2 * f.w; }
  else if (k < 2.5) { vec4 q = nd(vP * 9.0), w = nd(vP * 21.0); float c = abs(q.w - 0.5) + 0.35 * abs(w.w - 0.5), cr = smoothstep(0.022, 0.0, c); gr = cr * sign(q.w - 0.5) * q.xyz * 0.25; alb *= 1.0 - cr * 0.55; alb *= 0.90 + 0.12 * w.w; }
  else if (k < 3.5) { vec4 s = nd(vec3(vP.x * 6.0, vP.y * 46.0, vP.z * 6.0)), g = nd(vP * 6.0), d = nd(vP * 2.7 + 9.0); gr = s.xyz * vec3(0.02, 0.12, 0.02) + g.xyz * 0.26; alb *= 0.80 + 0.25 * s.w; alb = mix(alb, vec3(0.05, 0.13, 0.10), smoothstep(0.62, 0.9, d.w) * 0.5); alb *= 0.6 + 0.6 * g.w; rough += 0.22 * g.w; }
  else if (k < 4.5) { vec4 g = nd(vP * 7.0), f = nd(vP * 50.0); gr = g.xyz * 0.2 + f.xyz * 0.12; alb *= 0.65 + 0.45 * g.w; }
  else if (k < 5.5) { vec4 g = nd(vP * 9.0), q = nd(vP * 24.0); gr = g.xyz * 0.45 + q.xyz * 0.2; alb *= 0.4 + 0.9 * g.w; rough = 0.1; }
  else if (k < 6.5) { vec4 s = nd(vP * vec3(30.0, 8.0, 30.0)), g = nd(vP * 9.0); gr = s.xyz * vec3(0.5, 0.2, 0.5) + g.xyz * 0.4; alb *= 0.35 + 0.9 * s.w * g.w + 0.3 * g.w; }
  else if (k < 7.5) { vec4 f = nd(vP * 44.0), g = nd(vP * 6.0); gr = f.xyz * 0.16 + g.xyz * 0.4; alb *= 0.82 + 0.22 * g.w; }
  else { vec4 s = nd(vP * vec3(42.0, 3.0, 24.0)); gr = s.xyz * vec3(0.6, 0.05, 0.4); alb *= 0.5 + 0.8 * s.w; }
  if (uBump > 0.0 && k > 0.5) { vec3 g = normalMatrix * gr; float gl = length(g); if (gl > 1e-4) { g *= length(gr) / gl; n = normalize(n - uBump * (g - n * dot(g, n))); } }
  vec3 v = normalize(-vV); float ndv = max(dot(n, v), 0.0), ex = mix(140.0, 5.0, clamp(rough, 0.0, 1.0)), sp = mix(1.5, 0.05, clamp(rough, 0.0, 1.0));
  vec3 lit = uAmb * (0.6 + 0.4 * n.y), spec = vec3(0.0);
  float skin = k > 0.5 && k < 1.5 ? 1.0 : 0.0;
  for (int i = 0; i < 2; i++) { vec3 lp = i == 0 ? uP0 : uP1, lc = i == 0 ? uC0 : uC1; vec3 L = lp - vV; float d2 = dot(L, L); L *= inversesqrt(d2); float at = 1.0 / (0.35 + d2 * 9.0);
    float nl = dot(n, L); vec3 w = mix(vec3(max(nl, 0.0)), max(vec3(nl) * vec3(0.75, 0.88, 0.95) + vec3(0.25, 0.10, 0.05), 0.0), skin);
    lit += lc * w * at; spec += lc * at * sp * pow(max(dot(n, normalize(L + v)), 0.0), ex) * step(0.0, nl); }
  spec *= k < 0.5 ? 1.0 : metal > 0.5 ? 0.6 : 0.3; // only glass and wet things shine
  vec3 c = alb * lit * (1.0 - metal * 0.45) + spec * mix(vec3(1.0), alb * 2.4, metal);
  if (metal > 0.05) { vec3 r = reflect(-v, n); float e = smoothstep(-0.2, 0.9, r.y) * 0.5 + pow(max(0.0, sin(r.x * 4.0 + 1.0) * sin(r.y * 5.0)), 3.0); c += alb * e * metal * (uC0 * 0.10 + uC1 * 0.10 + uAmb); }
  c += uRimC * (uCut > 0.0 ? 0.5 : 1.0) * pow(1.0 - ndv, 3.2) * (0.35 + 0.65 * smooth_(n.y)) * (1.0 - 0.5 * metal);
  c += alb * uFlat;
  c *= uGain * exp(-max(0.0, -vV.z - 0.55) * uFar);
  c = mix(c, hhInk(c, alb, vP * 0.6, normalize(vNO), ndv, 0.0), uInkAmt * (1.0 - smoothstep(0.3, 1.0, vMt.x)));
  if (uHas > 0.5 && uCut == 0.0) c *= mix(0.16, 1.0, smoothstep(0.03, 0.4, vC.r)); // painted-out hollows stay hollow
  c += mix(vC, alb, uHas) * vMt.x * uEmit + uGlow;
  gl_FragColor = vec4(c, a);
}`;
let blank = null;
export function heroMaterial(o = {}) {
  if (!blank) { blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.needsUpdate = true; }
  const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, vertexColors: true, side: THREE.DoubleSide,
    transparent: !!o.transparent, depthWrite: o.depthWrite ?? !o.transparent, blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { ...rig, ...INK_UNIFORMS, uInkAmt: { value: o.ink ?? 0.6 }, uM: { value: 0 }, uWob: { value: 0 }, uAlpha: { value: o.alpha ?? 1 }, uEmit: { value: 1 }, uBump: { value: o.bump ?? 1 }, uGlow: { value: new THREE.Color(0) }, uMap: { value: o.map || blank }, uHas: { value: o.map ? 1 : 0 }, uCut: { value: o.cut ?? 0 } } });
  return m;
}

// ---------------------------------------------------------------- merger with a three-pose morph
const _c = new THREE.Color();
/** parts: [{g: geometry | (m)=>geometry for m in 0, .5, 1, color, rough, metal, emit, k, paint(x,y,z,c), map, p, r, s}] -> one geometry */
export function merge(parts) {
  const done = parts.map(o => {
    const gs = typeof o.g === 'function' ? [0, 0.5, 1].map(o.g) : [o.g];
    const mx = o.p || o.r || o.s ? new THREE.Matrix4().compose(V(...(o.p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]))), V(...(Array.isArray(o.s) ? o.s : [o.s ?? 1, o.s ?? 1, o.s ?? 1]))) : null;
    for (const g of gs) if (mx) g.applyMatrix4(mx);
    return { o, gs };
  });
  let nv = 0, ni = 0; for (const { gs: [g] } of done) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const F = n => new Float32Array(nv * n), pos = F(3), nor = F(3), col = F(3), uv = F(2), mat = F(4), A = F(3), B = F(3), NA = F(3), NB = F(3), idx = new Uint32Array(ni);
  let v = 0, k = 0;
  for (const { o, gs } of done) {
    const g = gs[0], n = g.attributes.position.count, P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv?.array;
    pos.set(P, v * 3); nor.set(N, v * 3);
    if (gs.length > 1) for (let i = 0; i < n * 3; i++) {
      A[v * 3 + i] = gs[1].attributes.position.array[i] - P[i]; B[v * 3 + i] = gs[2].attributes.position.array[i] - gs[1].attributes.position.array[i];
      NA[v * 3 + i] = gs[1].attributes.normal.array[i] - N[i]; NB[v * 3 + i] = gs[2].attributes.normal.array[i] - gs[1].attributes.normal.array[i];
    }
    const base = new THREE.Color(o.color ?? 0xffffff);
    for (let i = 0; i < n; i++) {
      _c.copy(base); if (o.paint) o.paint(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], _c);
      col.set([_c.r, _c.g, _c.b], (v + i) * 3); mat.set([o.emit ?? 0, o.rough ?? 0.7, o.metal ?? 0, o.k ?? 0], (v + i) * 4);
      if (o.map && U) uv.set([U[i * 2], U[i * 2 + 1]], (v + i) * 2); else uv[(v + i) * 2] = -9;
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[k++] = g.index.array[i] + v; else for (let i = 0; i < n; i++) idx[k++] = i + v;
    v += n; gs.forEach(q => q.dispose());
  }
  const out = new THREE.BufferGeometry(), add = (nm, a, s) => out.setAttribute(nm, new THREE.BufferAttribute(a, s));
  add('position', pos, 3); add('normal', nor, 3); add('color', col, 3); add('uv', uv, 2); add('aM', mat, 4); add('aA', A, 3); add('aB', B, 3); add('aNA', NA, 3); add('aNB', NB, 3);
  out.setIndex(new THREE.BufferAttribute(idx, 1)); return out;
}
export function heroMesh(parts, matOpts, order = 1001) {
  const m = new THREE.Mesh(merge(parts), matOpts?.isMaterial ? matOpts : heroMaterial(matOpts)); m.frustumCulled = false; m.renderOrder = order; m.castShadow = false;
  m.morph = v => { m.material.uniforms.uM.value = clamp(v, 0, 1); }; return m;
}

/** Gives a hero object its own copy of the light rig, so it can stand in the room while the shared rig belongs to the lens. */
export function ownRig(obj) {
  const r = {}; for (const [k, u] of Object.entries(rig)) r[k] = { value: u.value?.clone ? u.value.clone() : u.value };
  obj.traverse(o => { if (o.isMesh && o.material.uniforms?.uP0) { o.material = o.material.clone(); Object.assign(o.material.uniforms, r); o.renderOrder = 0; } }); r.uFar.value = 0; return r;
}

// ---------------------------------------------------------------- sculpting
const ex2 = (x, y, f) => Math.exp(-(((x - f[0]) / f[2]) ** 2) - (((y - f[1]) / f[3]) ** 2));
/** Front of a head as a grid. feats: [cx, cy, sx, sy, dz, mirror?] in face units; jaw(m) opens it. */
export function headFront({ rx = 0.74, ry = 1, rz = 0.8, w = 72, h = 84, yaw = 1.75, feats = [], narrow = 0.3, warp = null }) {
  const F = []; for (const f of feats) { F.push(f); if (f[5]) F.push([-f[0], f[1], f[2], f[3], f[4]]); }
  return m => {
    const g = surface(w, h, (u, v) => {
      const a = (u - 0.5) * 2 * yaw, e = (v - 0.5) * PI * 0.985, ce = Math.cos(e);
      let x = Math.sin(a) * ce * rx, y = Math.sin(e) * ry, z = Math.cos(a) * ce * rz;
      const t = clamp(-y / ry, 0, 1); x *= 1 - narrow * t * t; const front = smooth(-0.1, 0.35, z);
      let d = 0; for (const f of F) d += f[4] * ex2(x, y, f); z += d * front;
      const p = [x, y, z]; if (warp) warp(p, m, front); return p;
    }, { closed: false });
    const P = g.attributes.position, U = g.attributes.uv; // flat projection of the rest pose, so painted maps register with the sculpt
    for (let j = 0, i = 0; j <= h; j++) for (let q = 0; q <= w; q++, i++) {
      const a = (q / w - 0.5) * 2 * yaw, e = (j / h - 0.5) * PI * 0.985, y = Math.sin(e) * ry, t = clamp(-y / ry, 0, 1);
      const side = Math.abs(a) > PI / 2 ? Math.sign(a) * (2 - Math.sin(Math.abs(a))) : Math.sin(a);
      U.setXY(i, 0.5 + side * Math.cos(e) * rx * (1 - narrow * t * t) / 2.2, 0.5 + y / 2.2);
    }
    return g;
  };
}
/** Painted map in face units: draw(g, S) with origin at the face centre, y up is negative canvas y. */
export function paintMap(size, draw) {
  const c = makeCanvas(size, size), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, size, size);
  g.save(); g.translate(size / 2, size / 2); g.scale(size / 2.2, -size / 2.2); draw(g); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return kept(t);
}
export const soft = (g, x, y, rx, ry, color, a = 1, inner = 0) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, inner, 0, 0, 1); q.addColorStop(0, `rgba(${color},${a})`); q.addColorStop(0.55, `rgba(${color},${a * 0.55})`); q.addColorStop(1, `rgba(${color},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
export function crackLine(g, R, x, y, a, len, w, color, depth = 0) { // wandering branching crack or vein
  const n = 9, st = len / n; g.strokeStyle = color; let px = x, py = y;
  for (let i = 0; i < n; i++) { a += (R() - 0.5) * 1.1; const nx = px + Math.cos(a) * st, ny = py + Math.sin(a) * st; g.lineWidth = w * (1 - i / n * 0.8); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny;
    if (depth < 2 && R() < 0.3) crackLine(g, R, px, py, a + (R() < 0.5 ? 0.8 : -0.8), len * 0.42, w * 0.6, color, depth + 1); }
}
export function eyeMap({ iris = '#7a8a90', white = '#d8cfc0', veins = 26, pupil = 0.13, ring = '#201818', size = 256 } = {}) {
  return paintMap(size, g => {
    const R = seeded(77); g.fillStyle = white; g.fillRect(-2, -2, 4, 4); soft(g, 0, 0, 1.1, 1.1, '150,60,50', 0.35, 0.5);
    for (let i = 0; i < veins; i++) { const a = R() * TAU; crackLine(g, R, Math.cos(a) * 1.0, Math.sin(a) * 1.0, a + PI, 0.35 + R() * 0.35, 0.025, 'rgba(160,20,20,0.75)'); }
    g.fillStyle = ring; g.beginPath(); g.arc(0, 0, 0.44, 0, TAU); g.fill(); g.fillStyle = iris; g.beginPath(); g.arc(0, 0, 0.40, 0, TAU); g.fill();
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.strokeStyle = i % 2 ? 'rgba(255,240,200,0.25)' : 'rgba(0,0,0,0.35)'; g.lineWidth = 0.018; g.beginPath(); g.moveTo(Math.cos(a) * pupil, Math.sin(a) * pupil); g.lineTo(Math.cos(a) * 0.39, Math.sin(a) * 0.39); g.stroke(); }
    g.fillStyle = '#050304'; g.beginPath(); g.arc(0, 0, pupil, 0, TAU); g.fill();
  });
}
/** Eyeball looking +Z, planar-mapped. */
export function eyeball(r, w = 28, h = 20) { const g = sphere(r, w, h), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) P.getZ(i) > -r * 0.2 ? U.setXY(i, 0.5 + P.getX(i) / r / 2.2, 0.5 + P.getY(i) / r / 2.2) : U.setXY(i, 0.02, 0.5); return g; }
/** Arc of teeth. at(u) -> [x,y,z, nx?]; dir 1 = down. */
export function teeth(n, at, { len = 0.14, r = 0.045, dir = 1, jag = 0.4, seed = 3, sides = 6, blunt = 0 } = {}) {
  const R = seeded(seed), out = [];
  for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, [x, y, z] = at(u), l = len * (1 - jag * R()) * (1 - 0.35 * u * u), g = blunt ? blob(r, l / 2, r * 0.6, { w: 8, h: 6, e1: 3, e2: 3 }).translate(0, -l * 0.35, 0) : new THREE.ConeGeometry(r * (0.8 + R() * 0.4), l, sides).rotateX(PI).translate(0, -l * 0.4, 0);
    if (dir < 0) g.rotateX(PI); g.rotateZ((R() - 0.5) * 0.25 - u * 0.12 * dir); g.rotateY(u * 0.7); g.translate(x, y, z); out.push(g); }
  return out;
}

// ---------------------------------------------------------------- hands
// Right hand, wrist at the origin, fingers along +Y, palm toward +Z, thumb toward -X (as you see a right palm: mirror with scale.x = -1).
const HAND = {
  bone:  { palm: [0.17, 0.26, 0.07], len: [0.30, 0.24, 0.22], r: 0.040, joint: 1.28, tip: 0.16, color: '#c6bfae', k: K.skin, rough: 0.6, nail: '#3a3238', arm: [0.085, 0.075], sp: 0.105, splay: 0.17 },
  wood:  { palm: [0.15, 0.25, 0.062], len: [0.33, 0.26, 0.34], r: 0.040, joint: 1.0, tip: 0.05, color: '#cdb78f', k: K.china, rough: 0.6, ball: '#a88c62', arm: [0.075, 0.07], sp: 0.1, splay: 0.17 },
  china: { palm: [0.16, 0.21, 0.07], len: [0.21, 0.17, 0.14], r: 0.040, joint: 1.0, tip: 0.55, color: '#efe6df', k: K.china, rough: 0.12, ball: '#b9aaa2', arm: [0.075, 0.085], sp: 0.092, splay: 0.2 },
  glove: { palm: [0.2, 0.25, 0.1], len: [0.24, 0.19, 0.16], r: 0.056, joint: 1.1, tip: 0.5, color: '#ebe6ee', k: K.glove, rough: 0.8, arm: [0.12, 0.15], sp: 0.115, splay: 0.2, cuff: '#0e0a18' },
  cook:  { palm: [0.3, 0.3, 0.15], len: [0.23, 0.18, 0.15], r: 0.094, joint: 1.12, tip: 0.75, color: '#c08468', k: K.skin, rough: 0.55, nail: '#6a4a34', arm: [0.2, 0.26], sp: 0.165, splay: 0.12 },
  brass: { palm: [0.23, 0.26, 0.1], len: [0.30, 0.23, 0.26], r: 0.058, joint: 1.0, tip: 0.03, color: '#a9782e', k: K.metal, rough: 0.3, metal: 0.9, ball: '#5a3a14', arm: [0.1, 0.13], sp: 0.13, splay: 0.2, gears: 1 },
  kid:   { palm: [0.17, 0.21, 0.08], len: [0.21, 0.16, 0.13], r: 0.05, joint: 1.06, tip: 0.62, color: '#d9a37e', k: K.skin, rough: 0.6, nail: '#f0c9b4', arm: [0.09, 0.12], sp: 0.105, splay: 0.16 },
  briar: { palm: [0.17, 0.24, 0.09], len: [0.32, 0.27, 0.27], r: 0.044, joint: 1.35, tip: 0.05, color: '#4a3826', k: K.bark, rough: 0.9, arm: [0.09, 0.12], sp: 0.115, splay: 0.24, thorn: 1 },
};
export function handParts(style, { arm = 1.6, skin } = {}) {
  const S = skin ? { ...HAND[style], color: skin, nail: null } : HAND[style], parts = [], base = { color: S.color, k: S.k, rough: S.rough, metal: S.metal || 0 }, R = seeded(style.length * 31);
  const chain = (i, c) => { // joint points of finger i (0 index .. 3 little, 4 thumb) at curl c
    const th = i === 4, x = th ? -S.palm[0] * 0.92 : (i - 1.5) * S.sp * -1 * -1, L = th ? [S.len[0] * 0.95, S.len[1] * 0.95, S.len[2] * 0.8] : S.len.map(l => l * [0.93, 1.04, 0.98, 0.78][i]);
    const sp = th ? 0.95 - c * 0.5 : -(i - 1.5) * S.splay * (1 - c * 0.7), q = [V(x, th ? S.palm[1] * 0.75 : S.palm[1] * 1.92 - Math.abs(i - 1.4) * 0.025, th ? 0.03 : 0)];
    let ang = th ? 0.25 : -0.12; const cu = th ? [0.5, 0.7, 0.6] : [1.25, 1.45, 0.95];
    for (let j = 0; j < 3; j++) { ang += cu[j] * c + (j ? 0.10 : 0); const up = Math.cos(ang), fw = Math.sin(ang), p = q[j]; q.push(V(p.x - Math.sin(sp) * up * L[j] * (th ? 1 : 1), p.y + Math.cos(sp) * up * L[j], p.z + fw * L[j])); }
    return q;
  };
  for (let i = 0; i < 5; i++) {
    const rr = S.r * (i === 3 ? 0.84 : i === 4 ? 1.15 : 1), nrm = i === 4 ? [0.6, -0.6, 0.4] : [1, 0, 0];
    if (S.ball) { // segmented: rigid pieces with ball joints
      for (let j = 0; j < 3; j++) {
        parts.push({ ...base, g: c => { const q = chain(i, c), a = q[j], b = q[j + 1].clone(), d = b.clone().sub(a); return tube([a.clone().addScaledVector(d, 0.06), a.clone().addScaledVector(d, 0.35), a.clone().addScaledVector(d, 0.75), b.addScaledVector(d, -0.05)], j === 2 ? [rr * 0.95, rr, rr * 0.7, rr * S.tip] : [rr * 0.72, rr * 1.12, rr * 0.95, rr * 0.7], { seg: 8, sides: S.metal ? 6 : 9, normal: nrm }); } });
        parts.push({ ...base, color: S.ball, g: c => { const q = chain(i, c)[j]; return (S.metal ? torus(rr * 0.75, rr * 0.4, 12, 6).rotateY(PI / 2) : sphere(rr * 0.98, 12, 9)).translate(q.x, q.y, q.z); } });
      }
    } else {
      parts.push({ ...base, g: c => { const q = chain(i, c), pts = []; for (let j = 0; j < 3; j++) { pts.push(q[j], q[j].clone().lerp(q[j + 1], 0.5)); } pts.push(q[3]);
        return tube(pts, t => { const u = t * 3, f = u - Math.floor(Math.min(2.999, u)), kn = Math.exp(-((f < 0.5 ? f : 1 - f) ** 2) / 0.018); const taper = 1 - 0.32 * t; return rr * taper * (1 + (S.joint - 1) * kn * (t < 0.9 ? 1 : 0)) * (t > 0.86 ? lerp(1, S.tip, ((t - 0.86) / 0.14) ** 2) : 1); }, { seg: 26, sides: 10, normal: nrm }); },
        paint: (x, y, z, c) => { if (S.nail) c.multiplyScalar(lerp(1, style === 'bone' ? 0.28 : 0.75, smooth(S.palm[1] * 2 + S.len[0], S.palm[1] * 2 + S.len[0] + S.len[1] + S.len[2], y))); } });
      if (S.nail) parts.push({ color: S.nail, k: K.smooth, rough: 0.25, g: c => { const q = chain(i, c), d = q[3].clone().sub(q[2]).normalize(), back = V(0, -d.z, d.y).multiplyScalar(-1); const L = style === 'bone' ? 0.16 : 0.09; return tube([q[3].clone().addScaledVector(d, -L * 0.7).addScaledVector(back, rr * 0.38), q[3].clone().addScaledVector(d, -L * 0.1).addScaledVector(back, rr * 0.42), q[3].clone().addScaledVector(d, L * (style === 'bone' ? 1 : 0.35)).addScaledVector(back, rr * 0.05)], style === 'bone' ? [rr * 0.55, rr * 0.5, 0.002] : [rr * 0.6, rr * 0.62, rr * 0.4], { seg: 6, sides: 7, flat: 0.8, normal: nrm }); } });
      if (S.thorn) for (let j = 0; j < 4; j++) { const t0 = 0.3 + j * 0.55, side = R() < 0.5 ? 1 : -1; parts.push({ color: '#8a6a42', k: K.smooth, rough: 0.4, g: c => { const q = chain(i, c), s = Math.min(2, Math.floor(t0)), p = q[s].clone().lerp(q[s + 1], t0 - s); return new THREE.ConeGeometry(0.018, 0.11, 5).rotateZ(-side * 1.2).translate(p.x + side * rr * 1.1, p.y + 0.02, p.z); } }); }
    }
  }
  const [pw, ph, pd] = S.palm;
  parts.push({ ...base, g: blob(pw, ph, pd, { e1: 2.6, e2: 2.7, w: 26, h: 20, deform: p => { const t = p[1] / ph; return [p[0] * (0.82 + 0.2 * smooth(-1, 0.7, t)), p[1], p[2] * (1 - 0.35 * Math.exp(-(p[0] * p[0]) / 0.012 - (t * t) / 0.3) * (p[2] > 0 ? 1 : 0)) + (p[2] > 0 ? 0.035 * Math.exp(-((p[0] + pw * 0.55) ** 2) / 0.004 - ((t + 0.25) ** 2) / 0.25) : 0)]; } }), p: [0, ph * 1.02, 0], paint: (x, y, z, c) => { c.multiplyScalar(0.85); } });
  if (S.gears) { for (const [x, y, r, n] of [[0.02, ph * 1.05, 0.15, 14], [-0.13, ph * 0.55, 0.085, 10]]) parts.push({ ...base, color: '#d8a03c', g: gear(r, n, 0.03, { hole: 0.4 }), p: [x, y, pd + 0.01] }); for (let i = 0; i < 4; i++) parts.push({ ...base, color: '#c08a34', g: gear(0.055, 8, 0.05, { hole: 0.3 }).rotateY(PI / 2), p: [(i - 1.5) * S.sp, ph * 1.92, 0] }); }
  if (arm) {
    parts.push({ ...base, g: tube([V(0, 0.12, 0), V(0, -0.08, -0.01), V(0, -arm * 0.45, -0.05), V(0, -arm, -0.12)], [S.arm[0] * 0.95, S.arm[0], S.arm[1], S.arm[1] * 1.1], { seg: 14, sides: 14, normal: [1, 0, 0], flat: 1.15 }), paint: style === 'bone' ? (x, y, z, c) => c.multiplyScalar(lerp(1, 0.35, smooth(0, -arm * 0.8, y))) : undefined, ...(style === 'glove' ? { color: S.cuff, k: K.cloth } : {}) });
    if (style === 'glove') parts.push({ color: '#efeaf4', k: K.cloth, g: torus(0.15, 0.045, 26, 8).rotateX(PI / 2), p: [0, -0.1, 0] });
    if (S.metal) for (let i = 0; i < 6; i++) parts.push({ ...base, color: i % 2 ? '#6a4418' : '#c08a34', g: torus(S.arm[1] * 1.05, 0.03, 18, 6).rotateX(PI / 2), p: [0, -0.12 - i * arm * 0.15, -0.02 - i * 0.015] });
  }
  return parts;
}
const cache = new Map();
export const once = (k, f) => { let v = cache.get(k); if (!v) cache.set(k, v = f()); return v; };
export function hand(style, side = 1, opts) {
  const geo = once('hand:' + style + (opts?.arm ?? '') + (opts?.skin ?? ''), () => { const q = merge(handParts(style, opts)); q.translate(0, -HAND[style].palm[1] * 1.45, 0); return q; }), m = new THREE.Mesh(geo, heroMaterial()), g = new THREE.Group();
  m.frustumCulled = false; m.renderOrder = 1001; m.scale.x = side; g.add(m); g.curl = v => { m.material.uniforms.uM.value = clamp(v, 0, 1); }; g.mat = m.material; g.mesh = m; return g;
}
/** The Hush's own hand: jointed wood like the rest of her when her pictures are in, bone when she is drawn in code. */
export const herHand = (side, opts) => hand(hushPics() ? 'wood' : 'bone', side, opts);
