// Shared kit for every character: geometry primitives, merge-to-skinned builder,
// material hooks (uLit / uTint / rim), painted fabric atlas, rigs and pose blending.
import { finished } from '../world/pack.js';
import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
export function seeded(n) { let s = (n * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

// ---------------------------------------------------------------- textures
export function makeCanvas(w, h) {
  const c = typeof document !== 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(w, h);
  c.width = w; c.height = h; return c;
}
/** For a picture painted once and kept for the whole night (never redrawn, never disposed): the canvas goes as soon as the graphics side has its copy. 50 MB on a phone. */
export function kept(t) { t.onUpdate = () => { t.onUpdate = null; const c = t.image; t.image = { width: c.width, height: c.height }; c.width = c.height = 0; finished(t); }; return t; }
// 4x4 atlas of near-white painted detail; multiplies the vertex colour.
export const TILE = { plain: 0, knit: 1, weave: 2, rib: 3, denim: 4, leather: 5, skin: 6, hair: 7, rubber: 8, brushed: 9, lace: 10, stripe: 11, glaze: 12, wool: 13, fur: 14, quilt: 15 };
let atlasTex = null;
export function atlas() {
  if (atlasTex) return atlasTex;
  const T = 128, c = makeCanvas(T * 4, T * 4), g = c.getContext('2d'), R = seeded(7);
  const gray = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
  const speck = (n, lo, hi, a, r = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = gray((lo + R() * (hi - lo)) | 0, a); g.beginPath(); g.arc(R() * T, R() * T, R() * r + 0.4, 0, TAU); g.fill(); } };
  const line = (x0, y0, x1, y1, v, w, a = 1) => { g.strokeStyle = gray(v, a); g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const paint = {
    plain() { speck(90, 215, 255, 0.25, 7); },
    knit() { for (let x = 0; x < T; x += 8) for (let y = -4; y < T; y += 7) { line(x + 1, y, x + 4, y + 6, 196, 2.4); line(x + 7, y, x + 4, y + 6, 214, 2.4); } speck(60, 200, 255, 0.3, 5); },
    weave() { for (let i = 0; i < T; i += 4) { line(0, i, T, i, 214, 1.2, 0.6); line(i, 0, i, T, 222, 1.2, 0.6); } speck(140, 190, 255, 0.35, 3); },
    rib() { for (let x = 0; x < T; x += 10) { line(x + 2, 0, x + 2, T, 188, 3); line(x + 7, 0, x + 7, T, 255, 3); } },
    denim() { for (let i = -T; i < T * 2; i += 6) line(i, 0, i + T, T, 200, 2, 0.8); speck(400, 170, 255, 0.4, 1.4); },
    leather() { speck(500, 185, 255, 0.4, 3); speck(60, 150, 200, 0.2, 2); },
    skin() { speck(70, 225, 255, 0.18, 9); },
    hair() { for (let i = 0; i < 90; i++) { const x = R() * T; line(x, 0, x + (R() - 0.5) * 8, T, 150 + R() * 105 | 0, 1 + R() * 2.5, 0.75); } },
    rubber() { speck(300, 205, 240, 0.35, 1.4); },
    brushed() { for (let i = 0; i < 220; i++) { const y = R() * T; line(0, y, T, y + (R() - 0.5) * 3, 170 + R() * 85 | 0, 0.6 + R(), 0.6); } speck(30, 120, 190, 0.25, 6); },
    lace() { g.fillStyle = gray(225); g.fillRect(0, 0, T, T); for (let x = 0; x < T; x += 16) for (let y = 0; y < T; y += 16) { g.strokeStyle = gray(255); g.lineWidth = 2.5; g.beginPath(); g.arc(x + 8, y + 8, 6, 0, TAU); g.stroke(); g.fillStyle = gray(175); g.beginPath(); g.arc(x + 8, y + 8, 2, 0, TAU); g.fill(); } },
    stripe() { for (let x = 0; x < T; x += 16) { g.fillStyle = gray(165); g.fillRect(x, 0, 6, T); } speck(80, 200, 255, 0.25, 4); },
    glaze() { speck(20, 215, 245, 0.25, 16); speck(120, 120, 190, 0.2, 1); },
    wool() { speck(1100, 175, 255, 0.45, 2.2); },
    fur() { for (let i = 0; i < 700; i++) { const x = R() * T, y = R() * T; line(x, y, x + (R() - 0.5) * 4, y + 5 + R() * 6, 180 + R() * 75 | 0, 1.4, 0.7); } },
    quilt() { for (let i = -T; i < T * 2; i += 32) { line(i, 0, i + T, T, 190, 2); line(i, T, i + T, 0, 190, 2); } speck(80, 200, 255, 0.3, 3); },
  };
  for (const [name, id] of Object.entries(TILE)) {
    g.save(); g.translate((id % 4) * T, (id >> 2) * T); g.beginPath(); g.rect(0, 0, T, T); g.clip();
    g.fillStyle = '#fff'; g.fillRect(0, 0, T, T); paint[name](); g.restore();
  }
  atlasTex = new THREE.CanvasTexture(c);
  atlasTex.flipY = false; atlasTex.colorSpace = THREE.NoColorSpace; atlasTex.anisotropy = 4;
  return kept(atlasTex);
}

// ---------------------------------------------------------------- material hooks
// Every character material goes through this. uniforms live on material.userData.u
//   uLit 0..1 room light, uTint colour of the room light, uRim rim colour, uTime,
//   uFade 0..1 overall opacity/glow, uBurn 0..1 ember dissolve, uDrag trailing vector.
import { INK_GLSL, INK_UNIFORMS } from '../style.js';
export function hookMaterial(mat, o = {}) {
  const u = {
    uLit: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) },
    uRim: { value: new THREE.Color(o.rim ?? 0x6f8fc8) }, uRimAmt: { value: o.rimAmt ?? 0.55 },
    uTime: { value: 0 }, uFade: { value: 1 }, uBurn: { value: 0 }, uStand: { value: 0 }, uNear: { value: 0 }, /* uNear: metres from the eye inside which this is cut away, so a giant never fills the picture */ // uStand 0..1: a cold edge on what hunts you, so the dark never makes it look like furniture
    uDrag: { value: new THREE.Vector3() }, uWave: { value: o.wave ?? 0 },
    uGlow: { value: new THREE.Color(o.glow ?? 0x000000) }, uSuck: { value: 0 }, uCrawl: { value: 0 }, uStop: { value: 0 }, uClock: { value: 0 }, uLook: { value: new THREE.Vector3() }, uAtlas: { value: o.atlas ? atlas() : null },
  };
  mat.userData.u = u; mat.userData.opts = o;
  const F = { atlas: !!o.atlas, flow: !!o.flow, ghost: !!o.ghost, suck: !!o.suck, waltz: !!o.waltz, ink: !o.ghost && o.ink !== false, soft: +(o.softSkin || 0), all: !!o.softAll, lined: !!o.lined, real: !!o.real, hair: !!o.hair, ...(o.shine ? { shine: true } : null) }; // shine: painted metal answers the room, as metal in the atlas does
  mat.customProgramCacheKey = () => 'hh-char' + JSON.stringify(F) + mat.type;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u, F.ink ? INK_UNIFORMS : null);
    let vs = sh.vertexShader, fs = sh.fragmentShader;
    vs = vs.replace('#include <common>', `#include <common>
      uniform float uTime, uWave; uniform vec3 uDrag;
      ${F.atlas ? 'attribute vec4 aSurf; varying vec4 vSurf; varying vec2 vDet;' : F.real ? 'attribute vec4 aSurf; varying vec4 vSurf;' : ''}
      ${F.flow ? 'attribute float aFlow; varying float vFlow;' : ''}
      ${F.suck ? 'attribute vec3 aSuck; uniform float uSuck;' : ''}
      ${F.waltz ? `uniform float uStop, uClock; uniform vec3 uLook;
        float hhTurn(out float ph){ vec3 ip = vec3(0.0);
          #ifdef USE_INSTANCING
          ip = instanceMatrix[3].xyz;
          #endif
          ph = fract(sin(dot(ip.xz, vec2(12.99, 78.23)))*43758.5)*6.283;
          float spin = uClock*1.1 + ph; vec3 wp = (modelMatrix*vec4(ip,1.0)).xyz;
          float face = atan(uLook.x - wp.x, uLook.z - wp.z) + 3.14159;
          float d = atan(sin(face - spin), cos(face - spin)); return spin + d*uStop; }
        vec3 hhRot(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z); }` : ''}
      varying vec3 vObj; varying vec3 vObjN;`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      ${F.waltz ? '{ float ph; objectNormal = hhRot(objectNormal, hhTurn(ph)); }' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      ${F.atlas ? 'vSurf = aSurf; vDet = uv;' : F.real ? 'vSurf = aSurf;' : ''}
      ${F.flow ? `vFlow = aFlow; {
        float f = aFlow * aFlow; float a = atan(position.z, position.x);
        float w = sin(uTime*2.3 + a*3.0 + position.y*3.1) * 0.6 + sin(uTime*3.7 - a*5.0 + position.y*5.3) * 0.4;
        transformed.x += cos(a) * w * uWave * f; transformed.z += sin(a) * w * uWave * f;
        transformed.y += sin(uTime*1.9 + a*4.0) * uWave * f * 0.5;
        transformed += uDrag * f * (1.0 + 0.25*sin(uTime*4.0 + a*2.0));
      }` : ''}
      ${F.suck ? 'transformed += aSuck * uSuck * (1.0 + 0.12*sin(uTime*31.0 + position.y*40.0));' : ''}
      ${F.waltz ? `{ float ph; float a = hhTurn(ph); float bt = uClock*3.3 + ph;
        transformed.y += abs(sin(bt))*0.05*(1.0-uStop);
        transformed.x += sin(uClock*2.0 + ph + position.y*2.0)*0.04*max(0.0, 1.0-position.y);
        transformed = hhRot(transformed, a);
        transformed.x += sin(uClock*0.55 + ph)*0.45; transformed.z += cos(uClock*0.55 + ph)*0.45; }` : ''}
      vObj = transformed; vObjN = normal;`);
    fs = fs.replace('#include <common>', `#include <common>
      uniform float uLit, uRimAmt, uTime, uFade, uBurn, uCrawl, uStand, uNear; varying vec3 vObjN; uniform vec3 uTint, uRim, uGlow;
      ${F.atlas ? 'uniform sampler2D uAtlas; varying vec4 vSurf; varying vec2 vDet;' : F.real ? 'varying vec4 vSurf;' : ''}
      ${F.flow ? 'varying float vFlow;' : ''}
      varying vec3 vObj; ${F.ink ? INK_GLSL : ''}
      float hhN(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9898,78.233,37.719)))*43758.5453); }
      float hhNoise(vec3 p){ vec3 f=fract(p); f=f*f*(3.0-2.0*f); vec3 i=floor(p);
        return mix(mix(mix(hhN(i),hhN(i+vec3(1,0,0)),f.x), mix(hhN(i+vec3(0,1,0)),hhN(i+vec3(1,1,0)),f.x), f.y),
                   mix(mix(hhN(i+vec3(0,0,1)),hhN(i+vec3(1,0,1)),f.x), mix(hhN(i+vec3(0,1,1)),hhN(i+vec3(1,1,1)),f.x), f.y), f.z); }`);
    if (F.atlas) fs = fs.replace('#include <map_fragment>', `#include <map_fragment>
      { float id = floor(vSurf.w + 0.5); vec2 org = vec2(mod(id,4.0), floor(id/4.0));
        vec2 p = (org + fract(vDet)*0.96 + 0.02) * 0.25;
        diffuseColor.rgb *= textureGrad(uAtlas, p, dFdx(vDet)*0.25, dFdy(vDet)*0.25).rgb; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vSurf.y;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurf.z * 0.6;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vSurf.x;');
    if (F.real) fs = fs.replace('#include <roughnessmap_fragment>', `float roughnessFactor = vSurf.y;${F.lined ? ' if (!gl_FrontFacing) diffuseColor.rgb *= 0.28;' : ''}`); // surf.w: 0 cloth, 0.25 skin, 0.5 eye, 0.75 teeth
    if (F.hair) fs = fs.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); // hair is lit as one mass, whichever way a card faces
    fs = fs.replace('#include <opaque_fragment>', `
      ${F.hair ? 'outgoingLight -= reflectedLight.directSpecular * 0.5; // cards of hair must not flash like cards' : ''}
      { vec3 wn = inverseTransformDirection(normal, viewMatrix);
        vec3 V_ = normalize(vViewPosition);
        float ndv = clamp(dot(normal, V_), 0.0, 1.0);
        vec3 room = mix(vec3(0.10,0.10,0.17), vec3(0.50,0.46,0.42), wn.y*0.5+0.5)
                  + vec3(0.42,0.31,0.20) * max(dot(wn, normalize(vec3(0.5,0.6,-0.62))), 0.0);
        outgoingLight += diffuseColor.rgb * room * uTint * uLit;
        ${F.atlas || F.shine ? `if (vSurf.z > 0.05) { vec3 wr = inverseTransformDirection(reflect(-V_, normal), viewMatrix);
          float env = smoothstep(-0.4,0.9,wr.y)*0.7 + pow(max(dot(wr, normalize(vec3(0.6,0.5,-0.6))),0.0), 8.0)*1.6 + pow(max(dot(wr, normalize(vec3(-0.7,0.2,0.6))),0.0), 16.0)*1.0;
          outgoingLight += diffuseColor.rgb * env * vSurf.z * (0.25 + 0.75*uLit) * uTint; }` : ''}
        float fr = pow(1.0 - ndv, 3.0);
        ${F.ink ? `float sk = 1.0; ${F.soft ? `${F.all ? '' : F.real ? 'if (vSurf.w > 0.1)' : 'if (abs(vSurf.w - 6.0) < 0.4)'} sk = clamp(${(0.46 * F.soft).toFixed(3)} / max(dot(outgoingLight, vec3(0.299,0.587,0.114)) / max(dot(diffuseColor.rgb, vec3(0.299,0.587,0.114)), 0.05), 0.02), 1.6, 9.0);` : ''} // living faces take fewer lines, or every kid grows a beard
          ${F.real ? 'vec3 raw = outgoingLight; float lum_ = dot(raw, vec3(0.299,0.587,0.114)) / max(dot(diffuseColor.rgb, vec3(0.299,0.587,0.114)), 0.05);' : ''}
          ${F.real ? 'if (lum_ > 0.6) { float cap = (0.6 + 0.45 * (1.0 - exp((0.6 - lum_) / 0.7))) / lum_; raw *= cap; outgoingLight *= cap; } // a flashlight full in the face is bright, never a white hole' : ''}
          outgoingLight = hhInk(outgoingLight*sk, diffuseColor.rgb, vObj, normalize(vObjN), ${F.hair ? '1.0' : 'ndv'}, uCrawl)/(sk > 1.0 ? sk*0.9 : 1.0);
          ${F.real ? `outgoingLight = mix(outgoingLight, raw, ${F.hair ? '0.7' : '(vSurf.w > 0.1 ? 0.8 : 0.45)'} * smoothstep(0.02, 0.2, lum_)); // real people: paint in the light, ink only where it gets dark${F.hair ? '' : '\n          if (vSurf.w > 0.1) outgoingLight = mix(diffuseColor.rgb * 0.5, outgoingLight, smoothstep(0.12, 0.42, vColor.r)); // the inside of a mouth is dark and warm, never blue ink'}` : ''}
          float bk = max(dot(wn, normalize(vec3(-0.55,0.35,0.6))), 0.0), rl = ${F.hair ? '0.12*' : ''}smoothstep(0.34, 0.20, ndv + sin(vObj.y*58.0 + sin(vObj.x*41.0 + vObj.z*37.0)*1.7)*0.07)*smoothstep(0.15,0.5,bk)${F.lined ? '*(gl_FrontFacing ? 1.0 : 0.0)' : ''}${F.real && !F.hair ? '*smoothstep(0.35,0.8,vColor.r)*mix(0.3,1.0,smoothstep(0.35,1.2,length(vViewPosition)))' : ''};
          outgoingLight += uRim * rl * uRimAmt * 1.1 * (0.45 + 0.55*uLit);
          if (uStand > 0.001) outgoingLight += (vec3(0.30,0.42,0.72) * (0.035 + 0.42*smoothstep(0.6, 0.1, ndv + sin(vObj.y*58.0 + sin(vObj.x*41.0 + vObj.z*37.0)*1.7)*0.09)) * (0.35 + 0.65*smoothstep(-0.5,0.7,wn.y)) + diffuseColor.rgb*0.04) * uStand;` : 'outgoingLight += uRim * fr * uRimAmt * (0.45 + 0.55*uLit);'}
        ${F.ghost ? `
          float fr2 = pow(1.0 - ndv, 1.6);
          outgoingLight = outgoingLight*0.7 + diffuseColor.rgb*uGlow*1.5 + uGlow * (0.08 + fr2*1.1);
          diffuseColor.a *= clamp(mix(0.74, 1.0, fr2), 0.0, 1.0) * uFade;` : 'diffuseColor.a *= uFade;'}
        ${F.flow && F.ghost ? 'diffuseColor.a *= 1.0 - smoothstep(0.8, 1.0, vFlow)*0.8;' : ''}
        if (uNear > 0.001) { float e = length(vViewPosition) + (hhNoise(vObj*9.0) - 0.5)*0.35; if (e < uNear) discard; outgoingLight *= 0.15 + 0.85*smoothstep(uNear, uNear + 0.12, e); }
        if (uBurn > 0.001) { float n = hhNoise(vObj*14.0 + vec3(0.0,-uTime*2.0,0.0));
          if (n < uBurn*1.05 - 0.05) discard;
          outgoingLight += vec3(3.0,1.1,0.25) * smoothstep(uBurn+0.14, uBurn, n); }
      }
      #include <opaque_fragment>`);
    sh.vertexShader = vs; sh.fragmentShader = fs;
  };
  return mat;
}

export function bodyMaterial(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 });
  if (o.ghost) { m.transparent = true; m.depthWrite = false; m.depthFunc = THREE.LessEqualDepth; }
  if (o.side !== undefined) m.side = o.side;
  return hookMaterial(m, { atlas: true, ...o });
}
export function depthOnlyMaterial(o = {}) {
  const m = new THREE.MeshStandardMaterial({ transparent: true });
  m.colorWrite = false; if (o.side !== undefined) m.side = o.side;
  return hookMaterial(m, { ...o, ghost: false });
}
export function decalMaterial(tex, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.55, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2 });
  return hookMaterial(m, { rimAmt: 0, ...o });
}

// ---------------------------------------------------------------- geometry
function finish(pos, uv, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
function weldSeam(g, rows, cols) { // average normals across the duplicated UV seam
  const n = g.attributes.normal;
  for (let r = 0; r < rows; r++) {
    const a = r * cols, b = a + cols - 1;
    const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1;
    n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l);
  }
}
const spow = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);

// Grid surface from fn(u, v) -> [x,y,z]; u wraps around when closed.
// Coarser copies for when somebody is far away: tess(0.5, build) runs the same recipe with half the segments and leaves out the crumbs.
let TESS = 1; const seg_ = (n, min) => TESS === 1 ? n : Math.min(n, Math.max(min, Math.round(n * TESS)));
export const tess = (k, fn) => { const was = TESS; TESS = k; try { return fn(); } finally { TESS = was; } }, fine = fn => tess(Math.max(TESS, 0.8), fn); // fine: this part keeps its shape at any distance
export const surface = (nu, nv, fn, o) => grid(seg_(nu, 6), seg_(nv, 2), fn, o);
export function grid(nu, nv, fn, { closed = true, flip = false, uvScale = [1, 1] } = {}) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const p = fn(i / nu, j / nv); pos.push(p[0], p[1], p[2]); uv.push(i / nu * uvScale[0], j / nv * uvScale[1]);
  }
  const c = nu + 1;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * c + i, b = a + 1, d = a + c, e = d + 1;
    if (flip) idx.push(a, b, d, b, e, d); else idx.push(a, d, b, b, d, e);
  }
  const g = finish(pos, uv, idx); if (closed) weldSeam(g, nv + 1, c); return g;
}

// Loft through horizontal rings {y, rx, rz, x, z, e}; e = superellipse exponent (2 round, 4 boxy).
export function loft(rings, { seg = 16, capA = true, capB = true, fold = null, uvd = 9, sub = 1 } = {}) {
  seg = seg_(seg, 8); if (TESS < 0.8) sub = 1; let R = rings.map(r => ({ x: 0, z: 0, e: 2.2, ...r, rz: r.rz ?? r.rx }));
  if (sub > 1) {
    const out = [], K = ['y', 'x', 'z', 'rx', 'rz', 'e'];
    for (let i = 0; i < R.length - 1; i++) for (let s = 0; s < sub; s++) {
      const t = s / sub, p0 = R[Math.max(0, i - 1)], p1 = R[i], p2 = R[i + 1], p3 = R[Math.min(R.length - 1, i + 2)], o = {};
      for (const k of K) o[k] = 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
      out.push(o);
    }
    out.push(R[R.length - 1]); R = out;
  }
  const rows = [];
  const first = R[0], last = R[R.length - 1];
  if (capA) rows.push({ ...first, rx: 0.0001, rz: 0.0001 }, { ...first, rx: first.rx * 0.7, rz: first.rz * 0.7 });
  rows.push(...R);
  if (capB) rows.push({ ...last, rx: last.rx * 0.7, rz: last.rz * 0.7 }, { ...last, rx: 0.0001, rz: 0.0001 });
  let len = 0; const vs = rows.map((r, i) => { if (i) len += Math.hypot(r.y - rows[i - 1].y, r.rx - rows[i - 1].rx, r.z - rows[i - 1].z); return len; });
  const maxR = Math.max(...R.map(r => (r.rx + r.rz) / 2));
  const up = last.y >= first.y;
  const g = grid(seg, rows.length - 1, (u, v) => {
    const r = rows[Math.round(v * (rows.length - 1))];
    const a = u * TAU + Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    const m = fold ? fold(a, r.y, v) : 1;
    return [r.x + r.rx * m * spow(c, 2 / r.e), r.y, r.z + r.rz * m * spow(s, 2 / r.e)];
  }, { flip: !up });
  const uv = g.attributes.uv, ur = Math.max(1, Math.round(TAU * maxR * uvd));
  for (let j = 0; j < rows.length; j++) for (let i = 0; i <= seg; i++) uv.setXY(j * (seg + 1) + i, i / seg * ur, vs[j] * uvd);
  return g;
}

// Superellipsoid: the bevelled rounded form used for almost everything.
export function blob(rx, ry, rz, { e1 = 2, e2 = 2, w = 16, h = 12, deform = null, uvd = 9 } = {}) {
  const g = grid(seg_(w, 5), seg_(h, 3), (u, v) => {
    const th = u * TAU + Math.PI / 2, ph = (v - 0.5) * Math.PI;
    const cp = spow(Math.cos(ph), 2 / e1), sp = spow(Math.sin(ph), 2 / e1);
    let p = [rx * cp * spow(Math.cos(th), 2 / e2), ry * sp, rz * cp * spow(Math.sin(th), 2 / e2)];
    if (deform) p = deform(p, u, v) || p;
    return p;
  });
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(TAU * (rx + rz) / 2 * uvd)), uv.getY(i) * Math.PI * ry * uvd);
  return g;
}

// Tube through points with radius(t) and optional flattening, ends closed.
export function tube(pts, radius, { seg = 8, sides = 6, flat = 1, normal = null, uvd = 9 } = {}) {
  seg = seg_(seg, 2); sides = seg_(sides, 3); const curve = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p)));
  const rf = typeof radius === 'function' ? radius : Array.isArray(radius)
    ? (t) => { const k = t * (radius.length - 1), i = Math.min(radius.length - 2, k | 0); return lerp(radius[i], radius[i + 1], k - i); }
    : () => radius;
  const len = curve.getLength();
  const P = [], N = [], B = [];
  let prevN = null;
  for (let j = 0; j <= seg; j++) {
    const t = j / seg, p = curve.getPointAt(t), tg = curve.getTangentAt(t).normalize();
    let n;
    if (normal) n = V(...(typeof normal === 'function' ? normal(p, t) : normal));
    else n = prevN ? prevN.clone() : (Math.abs(tg.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0));
    n.addScaledVector(tg, -n.dot(tg)).normalize(); prevN = n;
    P.push(p); N.push(n); B.push(V().crossVectors(tg, n));
  }
  const g = grid(sides, seg + 2, (u, v) => {
    const k = Math.round(v * (seg + 2)) - 1, j = clamp(k, 0, seg);
    const r = (k < 0 || k > seg) ? 0.0001 : rf(j / seg);
    const a = u * TAU, c = Math.cos(a) * r * flat, s = Math.sin(a) * r, p = P[j];
    return [p.x + N[j].x * c + B[j].x * s, p.y + N[j].y * c + B[j].y * s, p.z + N[j].z * c + B[j].z * s];
  }, { flip: true });
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * len * uvd);
  return g;
}
export const torus = (r, tr, seg = 20, sides = 6, arc = TAU) => new THREE.TorusGeometry(r, tr, seg_(sides, 3), seg_(seg, 8), arc);
export const sphere = (r, w = 8, h = 6) => new THREE.SphereGeometry(r, w, h);

// Flat toothed wheel in the XY plane, bevelled by an inset back and front face.
export function gear(r, teeth, thick, { hole = 0.55, depth = 0.12, spokes = 0 } = {}) {
  const sh = new THREE.Shape(), n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU, k = i % 4, rr = (k === 1 || k === 2) ? r : r * (1 - depth);
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? sh.lineTo(x, y) : sh.moveTo(x, y);
  }
  if (spokes) {
    const ri = r * hole, ro = r * (1 - depth - 0.1);
    for (let s = 0; s < spokes; s++) {
      const a0 = s / spokes * TAU + 0.16, a1 = (s + 1) / spokes * TAU - 0.16, h = new THREE.Path();
      h.absarc(0, 0, ro, a0, a1, false); h.absarc(0, 0, ri * 0.7, a1, a0, true); sh.holes.push(h);
    }
  } else if (hole > 0) { const h = new THREE.Path(); h.absarc(0, 0, r * hole, 0, TAU, true); sh.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.25, bevelSize: thick * 0.2, bevelSegments: 1, curveSegments: 8 });
  g.translate(0, 0, -thick / 2);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.5, uv.getY(i) * 1.5);
  return g;
}

// ---------------------------------------------------------------- rig + builder
export class Rig {
  // defs: [name, parentName|null, x, y, z, order?] positions in model space (rest)
  constructor(defs) {
    this.bones = []; this.by = {}; this.index = {}; this.rest = {};
    for (const [name, parent, x, y, z, order] of defs) {
      const b = new THREE.Bone(); b.name = name; const w = V(x, y, z);
      this.rest[name] = w;
      b.position.copy(parent ? w.clone().sub(this.rest[parent]) : w);
      if (order) b.rotation.order = order;
      b.userData.base = b.position.clone();
      if (parent) this.by[parent].add(b);
      this.index[name] = this.bones.length; this.by[name] = b; this.bones.push(b);
    }
  }
}

const _c = new THREE.Color();
export class Builder {
  constructor(defs) { this.defs = defs; this.index = {}; defs.forEach((d, i) => this.index[d[0]] = i); this.parts = []; }
  // o: bone, color, tile, rough, metal, emit, p, r, s, skin(x,y,z)->[boneA,boneB,wB], paint(x,y,z,c), flow(x,y,z), mirror
  add(geo, o = {}) {
    const g = geo; if (TESS < 0.8) { g.computeBoundingSphere(); if (g.boundingSphere.radius < 0.0135 - 0.01 * (TESS > 0.5)) return g; }
    if (o.s || o.r || o.p) {
      const m = new THREE.Matrix4().compose(V(...(o.p || [0, 0, 0])),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]))),
        V(...(o.s ? (Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]) : [1, 1, 1])));
      g.applyMatrix4(m);
      if (m.determinant() < 0) flipWinding(g);
    }
    this.parts.push({ g, o }); return g;
  }
  build() {
    let nv = 0, ni = 0;
    for (const { g } of this.parts) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3),
      surf = new Float32Array(nv * 4), si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4), flow = new Float32Array(nv), suck = new Float32Array(nv * 3), idx = new Uint32Array(ni);
    let v = 0, k = 0, anyFlow = false, anySuck = false;
    for (const { g, o } of this.parts) {
      const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, n = P.count;
      _c.set(o.color ?? 0xffffff); const base = _c.clone();
      const bone = this.index[o.bone ?? this.defs[0][0]];
      if (bone === undefined) throw new Error('bone ' + o.bone);
      for (let i = 0; i < n; i++) {
        const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        pos.set([x, y, z], (v + i) * 3); nor.set([N.getX(i), N.getY(i), N.getZ(i)], (v + i) * 3);
        if (U) uv.set([U.getX(i), U.getY(i)], (v + i) * 2);
        const c = base.clone(); if (o.paint) o.paint(x, y, z, c);
        col.set([c.r, c.g, c.b], (v + i) * 3);
        surf.set([o.emit ?? 0, o.rough ?? 0.82, o.metal ?? 0, TILE[o.tile ?? 'plain']], (v + i) * 4);
        if (o.skin) {
          const [a, b, w] = o.skin(x, y, z);
          si.set([this.index[a], this.index[b], 0, 0], (v + i) * 4); sw.set([1 - w, w, 0, 0], (v + i) * 4);
        } else { si[(v + i) * 4] = bone; sw[(v + i) * 4] = 1; }
        if (o.flow) { flow[v + i] = o.flow(x, y, z); anyFlow = true; }
        if (o.morph) { suck.set(o.morph(x, y, z), (v + i) * 3); anySuck = true; }
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx[k++] = g.index.getX(i) + v;
      else for (let i = 0; i < n; i++) idx[k++] = i + v;
      v += n; g.dispose();
    }
    const out = new THREE.BufferGeometry();
    const A = (nm, arr, s) => out.setAttribute(nm, new THREE.BufferAttribute(arr, s));
    A('position', pos, 3); A('normal', nor, 3); A('uv', uv, 2); A('color', col, 3); A('aSurf', surf, 4);
    out.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); A('skinWeight', sw, 4);
    if (anyFlow) A('aFlow', flow, 1);
    if (anySuck) A('aSuck', suck, 3);
    out.setIndex(new THREE.BufferAttribute(idx, 1));
    out.computeBoundingSphere(); out.boundingSphere.radius *= 1.7; out.computeBoundingBox();
    this.parts = []; return out;
  }
}
function flipWinding(g) {
  if (!g.index) return; const a = g.index.array;
  for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; }
}
// soft joint weighting along Y: above `at` follows A, below follows B, blended over `band`
export const jointY = (a, b, at, band = 0.07) => (x, y) => [a, b, smooth(at + band, at - band, y)];

const geoCache = new Map();
export function cached(key, make) { let v = geoCache.get(key); if (!v) geoCache.set(key, v = make()); return v; }

export function skinned(geo, rig, material) {
  const m = new THREE.SkinnedMesh(geo, material);
  m.add(rig.bones[0]); m.updateMatrixWorld(true);
  m.bind(new THREE.Skeleton(rig.bones));
  m.boundingSphere = geo.boundingSphere.clone();
  m.castShadow = true;
  return m;
}
// second SkinnedMesh sharing the same skeleton
export function skinnedShare(geo, lead, material) {
  const m = new THREE.SkinnedMesh(geo, material);
  m.bind(lead.skeleton, lead.bindMatrix); m.boundingSphere = lead.boundingSphere.clone(); return m;
}

// ---------------------------------------------------------------- pose blending
// Channels per bone: rx ry rz px py pz scale. Switching key captures the difference
// to the new target and decays it with a critically damped spring (no popping).
const CH = 7;
export class Poser {
  constructor(rig, omega = 11) {
    this.rig = rig; this.omega = omega; const n = rig.bones.length * CH;
    this.t = new Float32Array(n); this.out = new Float32Array(n); this.off = new Float32Array(n); this.vel = new Float32Array(n);
    this.key = null; this.first = true;
  }
  begin() { this.frame = (this.frame || 0) + 1; this.t.fill(0); for (let i = 6; i < this.t.length; i += CH) this.t[i] = 1; }
  i(bone) { const i = this.rig.index[bone]; return i === undefined ? -1 : i * CH; }
  rot(bone, x = 0, y = 0, z = 0) { const i = this.i(bone); if (i < 0) return; this.t[i] += x; this.t[i + 1] += y; this.t[i + 2] += z; }
  mov(bone, x = 0, y = 0, z = 0) { const i = this.i(bone); if (i < 0) return; this.t[i + 3] += x; this.t[i + 4] += y; this.t[i + 5] += z; }
  scale(bone, s) { const i = this.i(bone); if (i >= 0) this.t[i + 6] *= s; }
  apply(dt, key, snap = false) {
    const { t, out, off, vel } = this;
    if (this.glide && dt > 0) { // the four you can be: a limb keeps the speed it had into the next pose, it does not only keep its place
      const n = t.length, last = this.last ||= new Float32Array(n), went = this.went ||= new Float32Array(n), goal = this.goal ||= new Float32Array(n);
      if (this.turned) { for (let i = 0; i < n; i++) vel[i] = i % CH < 3 ? clamp(went[i] - (t[i] - goal[i]) / dt, -9, 9) : i % CH < 6 ? clamp(went[i] - (t[i] - goal[i]) / dt, -2, 2) : 0; this.turned = false; }
      for (let i = 0; i < n; i++) { went[i] = (out[i] - last[i]) / (this.dt || dt); last[i] = out[i]; goal[i] = t[i]; }
      if (key !== this.key && !this.first && !snap) { for (let i = 0; i < n; i++) if (i % CH < 6) out[i] += clamp(went[i], -12, 12) * dt; this.turned = true; }
      this.dt = dt;
    }
    if (key !== this.key) {
      if (!this.first && !snap) for (let i = 0; i < t.length; i++) {
        let d = out[i] - t[i]; if (i % CH < 3) d = Math.atan2(Math.sin(d), Math.cos(d));
        off[i] = d;
      } else { off.fill(0); vel.fill(0); }
      this.key = key; this.first = false;
    }
    const w = this.omega, e = Math.exp(-w * dt);
    if (this.turned) for (let i = 0; i < t.length; i++) out[i] = t[i] + off[i]; else for (let i = 0; i < t.length; i++) {
      const tmp = (vel[i] + w * off[i]) * dt; vel[i] = (vel[i] - w * tmp) * e; off[i] = (off[i] + tmp) * e;
      out[i] = t[i] + off[i];
    }
    const B = this.rig.bones;
    for (let b = 0; b < B.length; b++) {
      const i = b * CH, bn = B[b], base = bn.userData.base;
      bn.rotation.set(out[i], out[i + 1], out[i + 2]);
      bn.position.set(base.x + out[i + 3], base.y + out[i + 4], base.z + out[i + 5]);
      bn.scale.setScalar(Math.max(0.001, out[i + 6]));
    }
  }
}

export function countTris(obj) {
  let tris = 0, draws = 0;
  obj.traverseVisible(o => { if (o.isMesh) { draws++; const g = o.geometry; tris += Math.min(g.index ? g.index.count : g.attributes.position.count, g.drawRange.count) / 3 * (o.isInstancedMesh ? o.count : 1); } });
  return { tris: Math.round(tris), draws };
}

let haloTex = null;
export function haloTexture() {
  if (haloTex) return haloTex;
  const c = makeCanvas(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.28)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  haloTex = new THREE.CanvasTexture(c); return haloTex;
}
export function halo(color, size, opacity = 0.6) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size); s.renderOrder = 6; return s;
}
