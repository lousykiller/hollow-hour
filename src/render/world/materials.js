// One light model for everything: baked light (vertex attributes on architecture, a 3D probe grid for
// props, characters and doors) scaled by per-room uniforms, plus three.js dynamic lights.
import * as THREE from 'three';

export const MAX_ROOMS = 24;
const blank3d = () => { const t = new THREE.Data3DTexture(new Uint8Array([60, 66, 90, 0]), 1, 1, 1); t.needsUpdate = true; return t; };
export const shared = {
  uRoomW: { value: Array.from({ length: MAX_ROOMS }, () => new THREE.Vector4(1, 0, 0, 0)) },  // candle/moon, electric, dawn, lightning
  uRoomT: { value: Array.from({ length: MAX_ROOMS }, () => new THREE.Vector3(1, 1, 1)) },
  uProbe0: { value: blank3d() }, uProbe1: { value: blank3d() }, uProbe2: { value: blank3d() },
  uProbeMin: { value: new THREE.Vector3() }, uProbeStep: { value: new THREE.Vector3(1, 1, 1) },
  uTime: { value: 0 }, uFlash: { value: 0 },
};

const VERT_HEAD = /* glsl */`
uniform vec4 uRoomW[${MAX_ROOMS}]; uniform vec3 uRoomT[${MAX_ROOMS}];
varying vec3 vBaked; varying vec3 vHW;
#ifdef HH_BAKED
attribute vec3 aL0; attribute vec3 aL1; attribute vec3 aL2; attribute float aRoom;
#else
uniform highp sampler3D uProbe0; uniform highp sampler3D uProbe1; uniform highp sampler3D uProbe2; uniform vec3 uProbeMin; uniform vec3 uProbeStep;
#endif
`;
const VERT_BODY = /* glsl */`
vec4 hhW = vec4(transformed, 1.0);
#ifdef USE_BATCHING
hhW = batchingMatrix * hhW;
#endif
#ifdef USE_INSTANCING
hhW = instanceMatrix * hhW;
#endif
hhW = modelMatrix * hhW; vHW = hhW.xyz;
{
  vec3 l0, l1, l2; int ri;
  #ifdef HH_BAKED
  l0 = aL0; l1 = aL1; l2 = aL2; ri = int(aRoom + 0.5);
  #else
  vec3 on = objectNormal;
  #ifdef USE_BATCHING
  on = mat3(batchingMatrix) * on;
  #endif
  #ifdef USE_INSTANCING
  on = mat3(instanceMatrix) * on;
  #endif
  vec3 wn = normalize(mat3(modelMatrix) * on);
  vec3 dims = vec3(textureSize(uProbe0, 0));
  vec3 cell = (hhW.xyz + wn * 0.4 - uProbeMin) / uProbeStep;
  vec3 tc = (cell + 0.5) / dims;
  l0 = texture(uProbe0, tc).rgb; l1 = texture(uProbe1, tc).rgb; l2 = texture(uProbe2, tc).rgb;
  ri = int(texelFetch(uProbe0, ivec3(clamp(floor(cell + 0.5), vec3(0.0), dims - 1.0)), 0).a * 255.0 + 0.5);
  float facing = 0.78 + 0.22 * wn.y; l0 *= facing; l1 *= facing;
  #endif
  vec4 w = uRoomW[ri];
  vBaked = (l0 * l0 * w.x + l1 * l1 * w.y + l2 * l2 * w.z) * 4.0 * uRoomT[ri] + w.w * vec3(0.30, 0.40, 0.65);
}
`;
const FRAG_HEAD = /* glsl */`
varying vec3 vBaked; varying vec3 vHW; uniform float uSheen; uniform float uSnow; uniform float uRim; uniform vec3 uRimColor;
`;

/**
 * Patch a MeshStandardMaterial / MeshLambertMaterial to use the mansion light model.
 * opts: { baked:false (true only for geometry carrying aL0..aL2,aRoom), sheen:0..1, snow:0..1, wet:0..1, rim:0..1, rimColor, vary:bool }
 */
export function makeLit(material, opts = {}) {
  const { baked = false, sheen = 0.15, snow = 0, wet = 0, rim = 0, rimColor = 0x6f8cc8, vary = baked } = opts;
  const u = { uSheen: { value: sheen + wet * 0.5 }, uSnow: { value: snow }, uRim: { value: rim }, uRimColor: { value: new THREE.Color(rimColor) } };
  if (wet && material.roughness !== undefined) material.roughness *= 1 - wet * 0.6;
  material.userData.hh = u;
  material.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, shared, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + (baked ? '#define HH_BAKED\n' : '') + VERT_HEAD)
      .replace('#include <project_vertex>', '#include <project_vertex>\n' + VERT_BODY);
    if (baked) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>');
    let f = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_HEAD);
    if (vary) f = f.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 p = vHW; float m = sin(p.x * 0.83 + sin(p.z * 0.61 + p.y)) * sin(p.z * 0.71 + sin(p.x * 0.47 - p.y * 1.3));
        float m2 = sin(p.x * 2.3 + p.y * 1.7) * sin(p.z * 2.1 - p.y * 2.9);
        diffuseColor.rgb *= 0.95 + 0.14 * m + 0.05 * m2; }`);
    if (snow) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 wn = inverseTransformDirection(normal, viewMatrix);
        float s = smoothstep(0.35, 0.8, wn.y + 0.18 * sin(vHW.x * 5.0) * sin(vHW.z * 4.0)) * uSnow;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.70, 0.86), s); }`);
    f = f.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      irradiance += vBaked * PI;`);
    f = f.replace('#include <opaque_fragment>', `{
        float fr = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 4.0);
        #ifdef STANDARD
        float gloss = 1.0 - roughnessFactor; float met = metalnessFactor;
        vec3 wr = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
        float env = 0.35 + 0.65 * smoothstep(-0.3, 0.8, wr.y) + 1.6 * pow(max(0.0, sin(wr.x * 5.0 + wr.y * 3.0) * sin(wr.z * 4.0 - wr.y * 6.0)), 6.0);
        outgoingLight += vBaked * (uSheen * gloss * gloss * (fr * 1.6 + 0.03) * env);
        outgoingLight += vBaked * diffuseColor.rgb * met * gloss * env * 1.1;
        #else
        outgoingLight += vBaked * uSheen * fr * 0.4;
        #endif
        outgoingLight += uRimColor * uRim * fr * (0.15 + vBaked);
      }
      #include <opaque_fragment>`);
    sh.fragmentShader = f;
  };
  material.customProgramCacheKey = () => `hh${+baked}${+!!snow}${+vary}`;
  return material;
}

// --- emissive / special materials (unlit, but follow room light state) ---
const ROOM_V = /* glsl */`
attribute float aRoom; uniform vec4 uRoomW[${MAX_ROOMS}]; uniform vec3 uRoomT[${MAX_ROOMS}];
`;
/** Vertex-coloured emissive. channel 'base' | 'electric' | 'always' */
export function glowMaterial(channel = 'always', { additive = false, opacity = 1 } = {}) {
  const sel = channel === 'base' ? 'min(1.3, w.x + w.y * 0.3)' : channel === 'electric' ? '(w.y + 0.04)' : '1.0';
  return new THREE.ShaderMaterial({
    uniforms: { uRoomW: shared.uRoomW, uRoomT: shared.uRoomT, uOpacity: { value: opacity } }, vertexColors: true,
    transparent: additive || opacity < 1, depthWrite: !additive, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: ROOM_V + `varying vec3 vC; void main(){ int r = int(aRoom + 0.5); vec4 w = uRoomW[r]; vC = color * ${sel} * mix(vec3(1.0), uRoomT[r], 0.7);
      vec4 p = vec4(position, 1.0);
      gl_Position = projectionMatrix * modelViewMatrix * p; }`,
    fragmentShader: `varying vec3 vC; uniform float uOpacity; void main(){ gl_FragColor = vec4(vC, uOpacity); }`,
  });
}
/** Night sky with falling snow and a tree line, seen through window openings. uv: metres across/up the pane, uv2 = pane size. */
export function windowMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uRoomW: shared.uRoomW, uRoomT: shared.uRoomT, uTime: shared.uTime, uFlash: shared.uFlash }, vertexColors: true,
    vertexShader: ROOM_V + `varying vec2 vUv; varying vec3 vP; varying float vDawn; varying vec3 vC;
      void main(){ int r = int(aRoom + 0.5); vDawn = uRoomW[r].z; vC = color; vUv = uv; vec4 p = modelMatrix * vec4(position,1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform float uTime; uniform float uFlash; varying vec2 vUv; varying vec3 vP; varying float vDawn; varying vec3 vC;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float flakes(vec2 p, float s, float spd){ vec2 q = p * s; q.y += uTime * spd; q.x += sin(uTime * 0.6 + q.y * 0.7) * 0.4 + uTime * spd * 0.35;
        vec2 i = floor(q), f = fract(q) - 0.5; float r = h(i); f += (vec2(h(i + 3.1), h(i + 7.7)) - 0.5) * 0.6; return smoothstep(0.11, 0.0, length(f)) * step(0.45, r); }
      void main(){
        vec2 p = vec2(vP.x + vP.z, vP.y);
        float t = clamp(vUv.y / 3.0, 0.0, 1.0);
        vec3 c = mix(vec3(0.085, 0.14, 0.28), vec3(0.012, 0.022, 0.07), t);
        float tree = 0.55 + 0.35 * sin(p.x * 2.1) * sin(p.x * 5.3 + 1.0) + 0.18 * sin(p.x * 17.0);
        c = mix(c, vec3(0.008, 0.012, 0.03), smoothstep(tree + 0.03, tree - 0.03, vUv.y));
        c += vec3(0.5, 0.62, 0.85) * (flakes(p, 5.0, 2.2) * 0.55 + flakes(p + 3.7, 9.0, 3.0) * 0.35);
        c += uFlash * vec3(1.4, 1.7, 2.4) * (0.4 + t);
        c = mix(c, mix(vec3(2.2, 1.35, 0.75), vec3(0.9, 1.1, 1.6), t), vDawn);
        gl_FragColor = vec4(c * vC, 1.0);
      }`,
  });
}
/** Soft additive light shaft. uv.x across, uv.y 0 at window, 1 at far end. */
export function shaftMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uRoomW: shared.uRoomW, uRoomT: shared.uRoomT, uTime: shared.uTime, uFlash: shared.uFlash },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: ROOM_V + `varying vec2 vUv; varying vec3 vP; varying vec3 vC;
      void main(){ int r = int(aRoom + 0.5); vec4 w = uRoomW[r]; vC = vec3(0.09, 0.15, 0.30) * min(1.0, w.x) * (1.0 - 0.5 * min(1.0, w.y)) * uRoomT[r] + vec3(0.55, 0.36, 0.16) * w.z;
        vUv = uv; vec4 p = modelMatrix * vec4(position,1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform float uTime; uniform float uFlash; varying vec2 vUv; varying vec3 vP; varying vec3 vC;
      void main(){ float e = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x) * pow(1.0 - vUv.y, 1.6) * smoothstep(0.0, 0.06, vUv.y);
        float n = 0.8 + 0.2 * sin(vUv.x * 23.0 + sin(uTime * 0.2) * 3.0) * sin(vUv.x * 9.0 - uTime * 0.13);
        float near = smoothstep(0.4, 2.2, distance(vP, cameraPosition));
        gl_FragColor = vec4(vC * e * n * near * (1.0 + uFlash * 3.0), 1.0); }`,
  });
}
/** Glow for moving parts: one shared batch, so no room attribute. Colour comes from vertices times the part's own colour. */
export function partGlowMaterial() {
  return new THREE.ShaderMaterial({ vertexColors: true,
    vertexShader: `#include <batching_pars_vertex>
      varying vec3 vC; void main(){
      #include <batching_vertex>
      vC = color;
      #ifdef USE_BATCHING_COLOR
      vC *= getBatchingColor( getIndirectIndex( gl_DrawID ) ).rgb;
      #endif
      vec4 p = vec4(position, 1.0);
      #ifdef USE_BATCHING
      p = batchingMatrix * p;
      #endif
      gl_Position = projectionMatrix * modelViewMatrix * p; }`,
    fragmentShader: `varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.0); }` });
}
/** Soft dark patch where furniture meets the floor. uv = metres from the centre, color.xy = half size, color.z = softness. */
export function contactMaterial() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    vertexShader: `varying vec2 vU; varying vec3 vC; void main(){ vU = uv; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ vec2 q = abs(vU) - vC.xy + 0.06; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); float a = 1.0 - smoothstep(-0.10, vC.z, d); gl_FragColor = vec4(0.0, 0.0, 0.004, a * a * 0.72); }` });
}
