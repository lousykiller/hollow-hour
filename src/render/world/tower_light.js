// Light inside the clock tower. One moving light (sun or moon) shines through the four glass faces and throws the pattern of the dials, the hands, the bells,
// the lenses and the people across every surface. Worked out per pixel from simple shapes, so it costs no shadow maps and can wheel round the sky in The Years.
import * as THREE from 'three';
import { MAT_ID } from './matnames.js';
import { BEND } from '../style.js';

const V3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) }), BLK = 16;
export const GEO = { x: 10.85, zN: -29.85, zS: -8.15, cz: -19, y: 20, N: { R: 6, cy: 7 }, S: { R: 5.2, cy: 7.3 } }; // S: the size of the other three faces
/** uLightD: direction toward the light, uLightC: its colour, uSoft 0..1 blurs the pattern, uClock: hour and minute hand angles, uBlk: things that cast long shadows [x, z, radius, top]. */
export const TU = { uLightD: V3(0, 0.6, -0.8), uLightC: V3(), uSoft: { value: 0 }, uClock: { value: new THREE.Vector2() }, uBlk: { value: Array.from({ length: BLK }, () => new THREE.Vector4(0, 0, 0, -99)) }, uBlkN: { value: 0 }, uAge: { value: 0 }, uDust: { value: 0 }, uHaze: V3(0.02, 0.035, 0.08) };

const HEAD = /* glsl */`
uniform vec3 uLightD, uLightC, uHaze; uniform float uSoft, uAge, uDust; uniform vec2 uClock; uniform vec4 uBlk[${BLK}]; uniform int uBlkN;
float hhBar(float d, float half_, float w){ return 1.0 - smoothstep(half_ - w, half_ + w, abs(d)); }
float hhHand(vec2 r, float a, float len, float wide, float w){ vec2 u = vec2(-sin(a), cos(a)); float al = dot(r, u); return hhBar(r.x * u.y - r.y * u.x, wide * (1.0 + 1.6 * hhBar(al - len * 0.75, 0.05, 0.05)), w) * smoothstep(-0.2 - w, -0.2 + w, al) * (1.0 - smoothstep(len - w, len + w, al)); }
/** How much of the light reaches p through whichever face the ray leaves by. */
float hhThrough(vec3 p, vec3 d){
  float dx = abs(d.x) < 1e-3 ? 1e-3 : d.x, dz = abs(d.z) < 1e-3 ? 1e-3 : d.z;
  float tx = (dx > 0.0 ? ${GEO.x} - p.x : -${GEO.x} - p.x) / dx, tz = ((dz > 0.0 ? ${GEO.zS} : ${GEO.zN}) - p.z) / dz, t = max(0.0, min(tx, tz)); vec3 q = p + d * t;
  bool side = tx < tz, north = !side && dz < 0.0; float R = north ? ${GEO.N.R.toFixed(1)} : ${GEO.S.R.toFixed(1)};
  vec2 r = vec2(side ? (dx > 0.0 ? q.z + 19.0 : -q.z - 19.0) : north ? q.x : -q.x, q.y - 20.0 - (north ? ${GEO.N.cy.toFixed(1)} : ${GEO.S.cy.toFixed(1)})) / R;
  float w = 0.008 + 0.0022 * t + uSoft * 0.3, l = length(r), open_ = 1.0 - smoothstep(0.965 - w, 0.965 + w, l); if (open_ < 0.003) return 0.0;
  float a = atan(-r.x, r.y) * 1.9098593, f = (fract(a + 0.5) - 0.5) * 0.5235988 * l; // distance to the nearest hour line
  float dark = max(hhBar(l - 0.72, 0.014, w), hhBar(l - 0.3, 0.014, w)); dark = max(dark, hhBar(f, 0.012, w) * step(0.3, l) * step(l, 0.72)); dark = max(dark, hhBar(f, 0.055, w) * hhBar(l - 0.85, 0.075, w) * 0.8);
  dark = max(dark, 1.0 - smoothstep(0.075 - w, 0.075 + w, l)); dark = max(dark, max(hhHand(r, uClock.x, 0.52, 0.03, w), hhHand(r, uClock.y, 0.86, 0.022, w)));
  return open_ * (1.0 - dark * (1.0 - sqrt(uSoft) * 0.85)) * mix(l > 0.74 ? 0.72 : 1.0, 0.86, uSoft);
}
vec3 hhSun(vec3 p, vec3 n){
  float nl = clamp((dot(n, uLightD) + 0.08) / 1.08, 0.0, 1.0); if (nl <= 0.0 || uLightC.x + uLightC.z < 0.002) return vec3(0.0);
  float k = hhThrough(p + n * 0.02, uLightD); if (k < 0.003) return vec3(0.0);
  #ifdef STANDARD
  vec2 hd = uLightD.xz; float hl = max(0.05, length(hd)); hd /= hl; float rise = uLightD.y / hl;
  for (int i = 0; i < ${BLK}; i++) { if (i >= uBlkN) break; vec4 b = uBlk[i]; vec2 q = b.xy - p.xz; float al = dot(q, hd); if (al < 0.02) continue; float s = 0.03 + al * 0.035 + uSoft * 0.5;
    k *= 1.0 - 0.9 * (1.0 - smoothstep(b.z - s, b.z + s, abs(q.x * hd.y - q.y * hd.x))) * (1.0 - smoothstep(b.w - s * 1.5, b.w + s * 1.5, p.y + al * rise)) * smoothstep(0.02, b.z, al); }
  #endif
  return uLightC * (k * nl);
}`;
const cache = new WeakMap();
/** A house material that also takes the tower's moving light, its height haze, dust and tarnish. Same look otherwise. grow: leaves and snow that come and go (see growPatch). */
export function towerMat(base, { grow = null } = {}) {
  if (!base.userData.hh) return base; const k = base; if (!grow && cache.has(k)) return cache.get(k);
  const ud = base.userData, house = !!ud.hh.uMatA; base.userData = {}; const m = base.clone(); base.userData = ud; m.userData = { hh: ud.hh, tower: true };
  m.onBeforeCompile = sh => {
    base.onBeforeCompile(sh); Object.assign(sh.uniforms, TU, grow || {});
    let f = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + (house ? 'flat varying float hhBrass;\n' : '#define hhBrass 0.0\n') + HEAD);
    f = f.replace('irradiance += hhB * PI;', 'irradiance += (hhB + hhSun(vHW, inverseTransformDirection(normal, viewMatrix))) * PI;');
    if (!grow) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float wy = inverseTransformDirection(normal, viewMatrix).y, n = sin(vHW.x * 3.1 + sin(vHW.y * 2.3) * 2.0) * sin(vHW.y * 2.7 + vHW.z * 1.9) * 0.5 + 0.5, g = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(g) * vec3(1.2, 1.12, 1.0), vec3(0.16, 0.44, 0.36) * (0.35 + 1.3 * g), hhBrass), uAge * mix(0.35, clamp((0.25 + 0.9 * n) * (0.75 + 0.35 * wy), 0.0, 0.8), hhBrass)); // brass goes green, the rest goes grey
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.38, 0.32), uDust * 0.32 * smoothstep(0.4, 0.95, wy) * (0.5 + 0.5 * n)); }`);
    f = f.replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, uHaze, 0.86 * smoothstep(30.5, 44.0, vHW.y));\n#include <opaque_fragment>`);
    sh.fragmentShader = f;
    if (house) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nflat varying float hhBrass;').replace('vTint = HH_COLOR;', `hhBrass = ${[MAT_ID.brass, MAT_ID.copper].map(i => `abs(aMat.x - ${i}.0) < 0.5`).join(' || ')} ? 1.0 : 0.0; vTint = HH_COLOR;`);
    if (grow) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aC; attribute vec2 aG; uniform float uGrow, uDrop, uTime; uniform vec3 uLeaf;').replace('vTint = HH_COLOR;', 'vTint = HH_COLOR * mix(vec3(1.0), uLeaf, step(aG.y, 1.5));').replace('#include <begin_vertex>', `#include <begin_vertex>
      { float k = smoothstep(aG.x, aG.x + 0.09, uGrow * 1.09), fly = step(aG.y, 1.5) * max(0.0, uDrop - aG.y * 0.45) * 1.8, y0 = aC.y - fly * fly * 7.0, down = smoothstep(20.3, 20.05, y0); vec3 o = (transformed - aC) * k; float s = sin(fly * 7.0 + aG.y * 40.0) * step(0.001, fly);
        o = vec3(o.x * cos(s) + o.y * sin(s), o.y * cos(s) - o.x * sin(s), o.z) * (1.0 - down); transformed = vec3(aC.x + s * 0.3 * (1.0 - down), max(20.04, y0), aC.z + fly * 0.3 * sin(aG.y * 90.0)) + o; }`);
  };
  m.customProgramCacheKey = () => base.customProgramCacheKey() + 'tower' + +!!grow; if (!grow) cache.set(k, m); return m;
}
/** The glass of the four faces: opal behind the numbers, clear in the middle, frost at the rim, and a blizzard behind it at three depths. */
export function glassMat(shared, room) {
  const u = { uTime: shared.uTime, uFlash: shared.uFlash, uStorm: { value: 1 }, uFall: { value: 0 }, uFrost: { value: 1 }, uOpal: V3(0.3, 0.42, 0.75), uLightC: TU.uLightC, uBd: { value: shared.uRoomB.value[room] }, uGlowD: V3(0, 0.3, -1), uDay: { value: 0 } };
  return new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `${BEND}uniform vec2 uBd; varying vec2 vU; varying vec3 vP; varying vec3 vT; varying vec3 vN; void main(){ vU = uv * 2.0 - 1.0; vT = normalize(mat3(modelMatrix) * vec3(1.0, 0.0, 0.0)); vN = normalize(mat3(modelMatrix) * normal); vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; p.xyz += hhBend(p.xyz, uBd); gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform float uTime, uFlash, uStorm, uFall, uFrost, uDay; uniform vec3 uOpal, uLightC, uGlowD; varying vec2 vU; varying vec3 vP; varying vec3 vT; varying vec3 vN;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); }
      float flakes(vec2 p, float s, vec2 v){ vec2 q = p * s + v; vec2 i = floor(q), f = fract(q) - 0.5; float r = h(i); f += (vec2(h(i + 3.1), h(i + 7.7)) - 0.5) * 0.6; return smoothstep(0.13 + r * 0.05, 0.0, length(f)) * step(0.45, r); }
      void main(){ float r = length(vU); vec3 d = normalize(vP - cameraPosition); float c = max(0.12, abs(dot(d, vN)));
        float opal = smoothstep(0.725, 0.735, r), lead = n(vU * 26.0);
        float frost = uFrost * smoothstep(0.62, 1.0, r + 0.16 * n(vU * 5.0) + 0.07 * n(vU * 23.0));
        vec3 g1 = vP + d * (2.0 / c), g2 = vP + d * (7.0 / c), g3 = vP + d * (16.0 / c); float t = uTime;
        float snow = flakes(vec2(dot(g1, vT), g1.y), 1.5, vec2(0.0, uFall)) * 1.1; // the near flakes hang still until 3:08
        snow += uStorm * (flakes(vec2(dot(g2, vT), g2.y), 1.1, vec2(t * 1.1 + sin(t * 0.4) * 0.6, t * 0.8)) * 0.6 + flakes(vec2(dot(g3, vT), g3.y), 0.8, vec2(t * 1.7, t * 1.1)) * 0.4);
        snow *= smoothstep(0.0, 0.1, uStorm + 0.02 / (1.0 + uFall));
        float gl = pow(max(0.0, dot(d, uGlowD)), 7.0); vec3 op = uOpal * (0.24 + 0.2 * lead + 1.25 * gl);
        vec3 col = mix(vec3(0.012, 0.025, 0.07) + uOpal * uDay * 0.25, op, opal); float a = mix(0.46 - 0.38 * uDay, 0.66, opal);
        col = mix(col, uOpal * (0.55 + gl) + 0.03, frost * 0.6); a = max(a, frost * 0.72);
        float s2 = snow * (1.0 - a * 0.7); col = mix(col, vec3(0.62, 0.74, 1.0) + uOpal * uDay, s2); a = max(a, s2 * 0.85);
        col += uFlash * vec3(0.4, 0.5, 0.8) * opal; gl_FragColor = vec4(col, a); }` });
}
/** Snow that hangs in the air of the tower, dead still, and falls all at once at 3:08. Parts round you as you walk. uFall: seconds since 3:08. */
export function hangingSnow(n = 700) {
  const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const k = R() < 0.55, x = (R() - 0.5) * 21, z = k ? -29.3 + R() * R() * 14 : -29 + R() * 20; a.set([x, 20.3 + R() * 13, z], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uFall: { value: 0 }, uTime: { value: 0 }, uLit: V3(0.6, 0.75, 1.1), uPx: { value: 400 } },
    vertexShader: `uniform float uFall, uTime, uPx; varying float vA; void main(){ vec3 p = position; float w = fract(p.x * 7.31 + p.z * 3.77), dly = w * 0.12, t = max(0.0, uFall - dly), v = 2.6 + w * 2.2; float y0 = p.y; p.y -= t < 0.5 ? v * t * t : v * (t - 0.25); p.x += sin(t * 2.0 + w * 30.0) * 0.16 * min(1.0, t);
      vec3 to = p - cameraPosition; float d = length(to); p += to / d * smoothstep(1.7, 0.0, d) * 0.9; float down = 1.0 - smoothstep(20.02, 20.0, p.y);
      p.y = max(p.y, 20.02); vec4 mv = viewMatrix * vec4(p, 1.0); vA = (0.45 + 0.45 * sin(uTime * 0.5 + w * 80.0) * step(uFall, 0.0) + 0.2 * step(0.001, uFall)) * mix(max(0.0, 1.0 - (t - (y0 - 20.0) / v) * 0.6), 1.0, down) * smoothstep(0.25, 0.9, -mv.z);
      gl_PointSize = clamp(uPx * (0.022 + 0.03 * w) / -mv.z, 1.2, 14.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uLit; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0, a = smoothstep(1.0, 0.15, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(uLit, a); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 10; return p;
}
