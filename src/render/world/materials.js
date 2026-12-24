// One light model for everything. The house carries baked light on its vertices; doors, moving parts and people read the same light from a 3D probe grid.
// Per-room uniforms scale it live (off, dim, on, flicker, red, dawn), and three.js adds the flashlights.
import * as THREE from 'three';
import { INK_GLSL, INK_UNIFORMS, BEND } from '../style.js';
import { DEF, MATS } from './matnames.js';
import { darkV, GLOOMS } from './dark/glsl.js';

export const MAX_ROOMS = 24;
const blank3d = () => { const t = new THREE.Data3DTexture(new Uint8Array([60, 66, 90, 0]), 1, 1, 1); t.needsUpdate = true; return t; };
export const shared = {
  uWin: { value: [-1, -1, -1, -1, -1] }, // house windows: left wing, right wing, ground floor, upstairs, clock tower; -1 = follow the power
  uRoomW: { value: Array.from({ length: MAX_ROOMS }, () => new THREE.Vector4(1, 0, 0, 0)) },  // candle/moon, electric, dawn, lightning
  uRoomT: { value: Array.from({ length: MAX_ROOMS }, () => new THREE.Vector3(1, 1, 1)) },
  uProbe0: { value: blank3d() }, uProbe1: { value: blank3d() }, uProbe2: { value: blank3d() },
  uProbeMin: { value: new THREE.Vector3() }, uProbeStep: { value: new THREE.Vector3(1, 1, 1) },
  uTime: { value: 0 }, uFlash: { value: 0 }, uGust: { value: 0 }, ...INK_UNIFORMS,
  uEye: { value: new THREE.Vector3() }, uSee: { value: new THREE.Vector4(1, 4, 0.5, 1) }, uPatch: { value: 0.5 }, uBuzz: { value: new THREE.Vector3(1, 1, 1) }, uGloom: { value: Array.from({ length: GLOOMS }, () => new THREE.Vector4()) }, uRoomD: { value: new Array(MAX_ROOMS).fill(1) }, // the dark: see dark/sight.js
  uHero: { value: Array.from({ length: MAX_ROOMS }, () => new THREE.Vector4(0, -99, 0, 1)) }, uHeroI: { value: new Array(MAX_ROOMS).fill(0) }, // the one shape each dark room shows (dark/sight.js): xyz, metres and strength
  uRoomB: { value: Array.from({ length: MAX_ROOMS }, () => new THREE.Vector2(0, 0)) }, // floor height, bend
};

// Packed house vertices: aCol = colour as sqrt(c / 4) so it can exceed 1, aMat = (material row, room, -, -), aL0..aL2 = baked light, with the main light's direction in their fourth bytes.
const PACKED = /* glsl */`
attribute vec4 aCol; attribute vec4 aMat;
#define HH_COLOR (aCol.rgb * aCol.rgb * 4.0)
#define HH_ROOM int(aMat.y + 0.5)
`;
/** uniforms every house shader needs for the dark */
export const DARK = { uEye: shared.uEye, uSee: shared.uSee, uPatch: shared.uPatch, uBuzz: shared.uBuzz, uGloom: shared.uGloom, uRoomD: shared.uRoomD, uHero: shared.uHero, uHeroI: shared.uHeroI };
const VERT_HEAD = /* glsl */`${darkV(MAX_ROOMS)}varying vec2 vSight; uniform vec4 uHero[${MAX_ROOMS}]; uniform float uHeroI[${MAX_ROOMS}];
uniform vec2 uRoomB[${MAX_ROOMS}];
${BEND}uniform vec4 uRoomW[${MAX_ROOMS}]; uniform vec3 uRoomT[${MAX_ROOMS}];
varying vec3 vBaked; varying vec3 vHW; varying vec3 vLDir;
#ifdef HH_PACKED
${PACKED}
varying vec3 vTint; varying vec2 vTex;
#endif
#ifdef HH_HOUSE
uniform vec4 uMatA[${MATS.length}]; uniform vec4 uMatB[${MATS.length}]; flat varying vec4 vMatA; flat varying vec4 vMatB;
#endif
#ifdef HH_BAKED
attribute vec4 aL0; attribute vec4 aL1; attribute vec4 aL2;
#else
uniform highp sampler3D uProbe0; uniform highp sampler3D uProbe1; uniform highp sampler3D uProbe2; uniform vec3 uProbeMin; uniform vec3 uProbeStep;
#endif
`;
const VERT_BODY = /* glsl */`
vec4 hhW = vec4(transformed, 1.0); vec3 hhN = objectNormal;
#ifdef USE_BATCHING
hhW = batchingMatrix * hhW; hhN = mat3(batchingMatrix) * hhN;
#endif
#ifdef USE_INSTANCING
hhW = instanceMatrix * hhW; hhN = mat3(instanceMatrix) * hhN;
#endif
hhW = modelMatrix * hhW; vHW = hhW.xyz;
#ifdef HH_PACKED
mvPosition.xyz += mat3(viewMatrix) * hhBend(hhW.xyz, uRoomB[HH_ROOM]); gl_Position = projectionMatrix * mvPosition;
#endif
#ifdef HH_PACKED
vTint = HH_COLOR; vTex = uv;
#endif
#ifdef HH_HOUSE
{ int m = int(aMat.x + 0.5); vMatA = uMatA[m]; vMatB = uMatB[m]; }
#endif
{
  vec3 l0, l1, l2; int ri;
  #ifdef HH_BAKED
  l0 = aL0.rgb; l1 = aL1.rgb; l2 = aL2.rgb; ri = HH_ROOM; vLDir = vec3(aL0.a, aL1.a, aL2.a) * 2.0 - 1.0;
  #else
  vec3 wn = normalize(mat3(modelMatrix) * hhN);
  vec3 dims = vec3(textureSize(uProbe0, 0));
  vec3 cell = (hhW.xyz + wn * 0.4 - uProbeMin) / uProbeStep;
  vec3 tc = (cell + 0.5) / dims;
  l0 = texture(uProbe0, tc).rgb; l1 = texture(uProbe1, tc).rgb; l2 = texture(uProbe2, tc).rgb;
  ri = int(texelFetch(uProbe0, ivec3(clamp(floor(cell + 0.5), vec3(0.0), dims - 1.0)), 0).a * 255.0 + 0.5);
  float facing = 0.78 + 0.22 * wn.y; l0 *= facing; l1 *= facing; vLDir = vec3(0.0, 0.5, 0.0);
  #endif
  vec4 w = uRoomW[ri];
  // moonlight is what your eyes make of it; fire and night-lights carry; electric light stands in pools with dark between
  vec3 e0 = l0 * l0 * 4.0, e1 = l1 * l1 * 4.0; const vec3 LM = vec3(0.299, 0.587, 0.114); float D = uRoomD[ri] * (1.0 - min(1.0, w.z));
  float warm = smoothstep(0.02, 0.35, (e0.r - e0.b) / max(max(e0.r, e0.b), 0.004)), live = mix(1.0, hhGloom(hhW.xyz), D);
  float k = 1.0 - smoothstep(uSee.x, uSee.y, distance(hhW.xyz, uEye)), patch_ = smoothstep(0.35, 1.2, dot(e0, LM) * w.x);
  float moon = mix(1.0, max(k * uSee.z, patch_ * uPatch) * uSee.w * (0.25 + 0.75 * live), D);
  float pool = mix(1.0, (0.05 + 1.05 * smoothstep(0.14, 0.70, dot(e1, LM))) * hhBulb(hhW.xyz, ri) * live, D);
  // with the power back a lit room has a floor: warm light off the walls, so a chair outside every pool keeps its colour. Dead near her like any bulb.
  vec3 fill = vec3(0.17, 0.12, 0.08) * D * live * w.y * (0.22 + 0.78 * k) * (0.8 + 0.3 * hhN.y) * (0.35 + 0.65 * smoothstep(0.0, 0.12, dot(e1, LM)));
  vSight = vec2(mix(1.0, max(k * max(uSee.z, 0.5), 0.10), D), min(1.0, w.y + w.z) * live);
  // before the power, a pool of moon on one big shape. Part of the room itself, so it shows from the doorway and takes no lamp away from the guiding flame. Hardly any on ceilings.
  vec3 hero = vec3(0.0); if (uHeroI[ri] < 0.0) hero = vec3(0.26, 0.145, 0.05) * -uHeroI[ri] * live * (1.0 - min(1.0, w.z)) * (0.35 + 0.65 * k) * (0.75 + 0.35 * hhN.y); // a freed resident's room: its own low lamplight, strongest near you
  else { float hi = uHeroI[ri] * D * live; if (hi > 0.001) { vec3 hd = uHero[ri].xyz - hhW.xyz, hn = normalize(mat3(modelMatrix) * hhN); float hl = max(length(hd), 0.01), hf = 1.0 - min(1.0, hl / uHero[ri].w);
    hero = vec3(0.17, 0.50, 1.25) * hi * hf * hf * (0.3 + 0.7 * max(0.0, dot(hn, hd / hl))) * smoothstep(-0.9, -0.3, hn.y); } }
  vBaked = (e0 * w.x * mix(moon, 1.0, warm) + e1 * w.y * pool + fill + l2 * l2 * 4.0 * w.z) * uRoomT[ri] + hero + w.w * vec3(0.30, 0.40, 0.65);
}
`;
const FRAG_HEAD = /* glsl */`
${INK_GLSL}
varying vec3 vBaked; varying vec3 vHW; varying vec3 vLDir; varying vec2 vSight; uniform vec3 uRimColor;
#ifdef HH_PACKED
varying vec3 vTint; varying vec2 vTex;
#endif
#ifdef HH_HOUSE
uniform mediump sampler2DArray uTexA; uniform mediump sampler2DArray uTexB; flat varying vec4 vMatA; flat varying vec4 vMatB;
#define HH_SHEEN vMatA.w
#define HH_SNOW vMatB.x
#define HH_RIM vMatB.y
#define HH_VARY vMatB.z
#define HH_CALM vMatB.w
#else
uniform float uSheen; uniform float uSnow; uniform float uRim;
#define HH_SHEEN uSheen
#define HH_SNOW uSnow
#define HH_RIM uRim
#define HH_VARY 0.0
#ifdef HH_PACKED
#define HH_CALM 0.8
#else
#define HH_CALM 0.0
#endif
#endif
`;

/**
 * Patch a MeshStandardMaterial / MeshLambertMaterial to use the mansion light model. People and anything outside the house kit use the defaults.
 * opts: { sheen:0..1, snow:0..1, wet:0..1, rim:0..1, rimColor }. Inside the house: { packed, house:{a,b}, baked }.
 */
export function makeLit(material, opts = {}) {
  const { baked = false, packed = false, house = null, sheen = 0.15, snow = 0, wet = 0, rim = 0, rimColor = 0x6f8cc8 } = opts;
  const u = { uSheen: { value: sheen + wet * 0.5 }, uSnow: { value: snow }, uRim: { value: rim }, uRimColor: { value: new THREE.Color(rimColor) } };
  if (house) Object.assign(u, house);
  if (wet && material.roughness !== undefined) material.roughness *= 1 - wet * 0.6;
  material.userData.hh = u;
  const defs = (baked ? '#define HH_BAKED\n' : '') + (packed ? '#define HH_PACKED\n' : '') + (house ? '#define HH_HOUSE\n' : '');
  material.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, shared, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + defs + VERT_HEAD).replace('#include <project_vertex>', '#include <project_vertex>\n' + VERT_BODY);
    let f = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + defs + FRAG_HEAD);
    if (house) {
      f = f.replace('#include <map_fragment>', `vec4 hhA = texture(uTexA, vec3(vTex, vMatA.x)); diffuseColor.rgb *= hhA.rgb;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(hhA.a * vMatA.y, 0.05, 1.0);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMatA.z;')
        .replace('#include <normal_fragment_maps>', `vec3 hhGeo = normal;
          #ifdef STANDARD
          { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vTex), s1 = dFdy(vTex); vec3 q1p = cross(q1, normal), q0p = cross(normal, q0);
            vec3 T = q1p * s0.x + q0p * s1.x, Bt = q1p * s0.y + q0p * s1.y; float det = max(dot(T, T), dot(Bt, Bt)); float k = det == 0.0 ? 0.0 : inversesqrt(det);
            vec2 xy = texture(uTexB, vec3(vTex, vMatA.x)).xy * 2.0 - 1.0; normal = normalize(T * (xy.x * k) + Bt * (xy.y * k) + normal * sqrt(max(0.05, 1.0 - dot(xy, xy)))); }
          #endif
          #include <normal_fragment_maps>`);
    }
    if (packed) f = f.replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb *= vTint;` + (house ? `
      { vec3 p = vHW; float m = sin(p.x * 0.83 + sin(p.z * 0.61 + p.y)) * sin(p.z * 0.71 + sin(p.x * 0.47 - p.y * 1.3)), m2 = sin(p.x * 2.3 + p.y * 1.7) * sin(p.z * 2.1 - p.y * 2.9);
        diffuseColor.rgb *= 1.0 + HH_VARY * (-0.05 + 0.14 * m + 0.05 * m2); }` : ''));
    if (snow || house) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 wn = inverseTransformDirection(normal, viewMatrix);
        float s = smoothstep(0.35, 0.8, wn.y + 0.18 * sin(vHW.x * 5.0) * sin(vHW.z * 4.0)) * HH_SNOW;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.70, 0.86), s); }`);
    // bumps answer to baked light: compare the bumped normal with the flat one along the main light's direction
    f = f.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      vec3 hhB = vBaked;
      #if defined(HH_HOUSE) && defined(HH_BAKED) && defined(STANDARD)
      { float dl = length(vLDir); if (dl > 0.05) { vec3 L = normalize((viewMatrix * vec4(vLDir, 0.0)).xyz); float a = dot(normal, L), b = dot(hhGeo, L); hhB *= clamp(1.0 + (a - b) * 1.5 * dl, 0.35, 1.9);
          vec3 H = normalize(L + normalize(vViewPosition)); float g = 1.0 - roughnessFactor; hhB += vBaked * pow(max(0.0, dot(normal, H)), mix(8.0, 90.0, g * g)) * g * g * dl * (0.5 + HH_SHEEN) * 2.2; } }
      #endif
      irradiance += hhB * PI; { float hhT = max(reflectedLight.directDiffuse.r, max(reflectedLight.directDiffuse.g, reflectedLight.directDiffuse.b)); reflectedLight.directDiffuse *= 1.0 / (1.0 + 0.9 * max(0.0, hhT - 0.22)); } // a torch on linen or paper stops short of white, so its ink stays` + (house ? `
      reflectedLight.directDiffuse *= 1.0 - 0.6 * smoothstep(0.6, 0.9, -inverseTransformDirection(HH_GEO, viewMatrix).y); // a level torch cuts a far ceiling into a lone bright plate: keep it faint` : ''));
    f = f.replace('#include <opaque_fragment>', `{
        float fr = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 4.0);
        #ifdef STANDARD
        float gloss = 1.0 - roughnessFactor; float met = metalnessFactor;
        vec3 wr = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
        float env = 0.35 + 0.65 * smoothstep(-0.3, 0.8, wr.y) + 1.6 * pow(max(0.0, sin(wr.x * 5.0 + wr.y * 3.0) * sin(wr.z * 4.0 - wr.y * 6.0)), 6.0);
        outgoingLight += vBaked * (HH_SHEEN * gloss * gloss * (fr * 1.6 + 0.03) * env);
        outgoingLight += vBaked * diffuseColor.rgb * met * gloss * env * 1.1;
        #else
        outgoingLight += vBaked * HH_SHEEN * fr * 0.4;
        #endif
        outgoingLight += uRimColor * HH_RIM * fr * (0.15 + vBaked);
        hhCalm = max(HH_CALM, vSight.y * mix(0.25, 0.7, smoothstep(2.5, 11.0, length(vViewPosition)))); vec3 hhDrawn = hhInk(outgoingLight, diffuseColor.rgb, vHW, inverseTransformDirection(HH_GEO, viewMatrix), saturate(dot(normal, normalize(vViewPosition))), 0.0);
        // past the reach of your eyes, only what a light touches is there at all
        { const vec3 LM = vec3(0.299, 0.587, 0.114); hhDrawn *= max(vSight.x, smoothstep(0.015, 0.09, dot(outgoingLight, LM) / max(dot(diffuseColor.rgb, LM), 0.05))); }
        // floors and snow near your feet keep fewer lines, so friends and small items stand out
        // seen flat, a floor squeezes its lines together, so far floor keeps only some of them
        float hhFlat = 1.0 - smoothstep(0.10, 0.45, abs(dot(HH_GEO, normalize(vViewPosition))));
        float hhFloor = smoothstep(0.6, 0.9, abs(inverseTransformDirection(HH_GEO, viewMatrix).y)) * max(0.7 * (1.0 - smoothstep(3.5, 9.0, length(vViewPosition))), 0.62 * hhFlat);
        outgoingLight = mix(hhDrawn, outgoingLight, hhFloor);
      }
      #include <opaque_fragment>`);
    sh.fragmentShader = f.replaceAll('HH_GEO', house ? 'hhGeo' : 'normal');
  };
  material.customProgramCacheKey = () => `hh${+baked}${+packed}${+!!house}${+!!snow}`;
  return material;
}

/** The one material of the house. gloss: polished floors, slightly see-through so the mirrored lights below show. */
export function houseMaterial(textures, { baked = true, lambert = false, gloss = false } = {}) {
  const A = [], B = []; for (const m of MATS) { const [t, r, me, sh, x = {}] = DEF[m]; A.push(new THREE.Vector4(textures.sets[t].layer, r, me, sh)); B.push(new THREE.Vector4(x.snow || 0, x.rim || 0, x.vary ?? 1, x.calm || 0)); }
  const p = gloss ? { transparent: true, opacity: 0.86 } : {}, mat = lambert ? new THREE.MeshLambertMaterial(p) : new THREE.MeshStandardMaterial(p);
  return makeLit(mat, { baked, packed: true, house: { uMatA: { value: A }, uMatB: { value: B }, uTexA: { value: textures.colour }, uTexB: { value: textures.normal } } });
}

// --- emissive and special materials (unlit, but they follow the room's light) ---
const ROOM_V = `${BEND}${darkV(MAX_ROOMS)}uniform vec2 uRoomB[${MAX_ROOMS}]; uniform vec4 uRoomW[${MAX_ROOMS}]; uniform vec3 uRoomT[${MAX_ROOMS}];\n` + PACKED;
/** Glowing surfaces, still or moving. aMat.x: 0 fire (coals until the power is back), 1 electric light, 2 always, 3 a window of the house seen from outside: moonlit pane, lit when the power is on, 4 the one window that is awake all night and dark by morning. A cutscene can light the windows itself, one part of the house at a time (uWin, see view.windows in index.js). */
export function glowMaterial() {
  return new THREE.ShaderMaterial({ uniforms: { ...DARK, uWin: shared.uWin, uRoomB: shared.uRoomB, uRoomW: shared.uRoomW, uRoomT: shared.uRoomT },
    vertexShader: ROOM_V + `#include <batching_pars_vertex>
      uniform float uWin[5]; varying vec3 vC; void main(){
      #include <batching_vertex>
      vec4 w = uRoomW[HH_ROOM]; if (aMat.x > 2.5 && aMat.x < 3.5) { float o = position.x < -9.0 ? uWin[0] : position.x > 9.0 ? uWin[1] : position.y > 11.0 ? uWin[4] : position.y > 5.0 ? uWin[3] : uWin[2]; if (o >= 0.0) w.y = o; }
      float k = aMat.x < 0.5 ? w.x * 0.32 + w.y : aMat.x < 1.5 ? w.y + 0.012 : aMat.x < 2.5 ? 1.0 : aMat.x < 3.5 ? w.y : 1.0 - 0.95 * w.z; if (aMat.x > 3.5) w.y = 1.0 - w.z;
      vC = (HH_COLOR * k + (aMat.x > 2.5 ? vec3(0.022, 0.045, 0.105) * (1.0 - min(1.0, w.y)) * (1.0 + 0.5 * sin(position.x * 1.7 + position.y)) * (1.0 - 0.7 * uRoomD[HH_ROOM]) : vec3(0.0))) * mix(vec3(1.0), uRoomT[HH_ROOM], 0.7); vec4 p = vec4(position, 1.0);
      #ifdef USE_BATCHING_COLOR
      vC *= getBatchingColor( getIndirectIndex( gl_DrawID ) ).rgb;
      #endif
      #ifdef USE_BATCHING
      p = batchingMatrix * p;
      #endif
      if (aMat.x < 1.5) vC *= mix(1.0, hhGloom((modelMatrix * p).xyz) * (aMat.x > 0.5 ? hhBulb((modelMatrix * p).xyz, HH_ROOM) : 1.0), uRoomD[HH_ROOM]); p.xyz += hhBend(p.xyz, uRoomB[HH_ROOM]); gl_Position = projectionMatrix * modelViewMatrix * p; }`,
    fragmentShader: `varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.0); }` });
}
/** Painted pictures lit from inside: lampshades, screens, dials. */
export function glowPaintMaterial(map) {
  return new THREE.ShaderMaterial({ uniforms: { uRoomB: shared.uRoomB, uMap: { value: map } },
    vertexShader: BEND + `uniform vec2 uRoomB[${MAX_ROOMS}];` + PACKED + `#include <batching_pars_vertex>
      varying vec3 vC; varying vec2 vU; void main(){
      #include <batching_vertex>
      vC = HH_COLOR; vU = uv; vec4 p = vec4(position, 1.0);
      #ifdef USE_BATCHING_COLOR
      vC *= getBatchingColor( getIndirectIndex( gl_DrawID ) ).rgb;
      #endif
      #ifdef USE_BATCHING
      p = batchingMatrix * p;
      #endif
      p.xyz += hhBend(p.xyz, uRoomB[HH_ROOM]); gl_Position = projectionMatrix * modelViewMatrix * p; }`,
    fragmentShader: `uniform sampler2D uMap; varying vec3 vC; varying vec2 vU; void main(){ vec4 t = texture2D(uMap, vU); if (t.a < 0.5) discard; gl_FragColor = vec4(t.rgb * vC, 1.0); }` });
}
/** Night sky with falling snow and a tree line, seen through window openings. uv: metres across/up the pane. */
export function windowMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { ...DARK, uRoomB: shared.uRoomB, uRoomW: shared.uRoomW, uRoomT: shared.uRoomT, uTime: shared.uTime, uFlash: shared.uFlash },
    vertexShader: ROOM_V + `varying vec2 vUv; varying vec3 vP; varying float vDawn; varying vec3 vC;
      void main(){ vDawn = uRoomW[HH_ROOM].z; vC = HH_COLOR; vUv = uv; vec4 p = modelMatrix * vec4(position,1.0); vP = p.xyz; vC *= mix(1.0, (0.06 + 0.94 * hhGloom(p.xyz)) * (0.45 + 0.55 * uSee.w), uRoomD[HH_ROOM] * (1.0 - vDawn)); p.xyz += hhBend(p.xyz, uRoomB[HH_ROOM]); gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform float uTime; uniform float uFlash; varying vec2 vUv; varying vec3 vP; varying float vDawn; varying vec3 vC;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float flakes(vec2 p, float s, float spd){ vec2 q = p * s; q.y += uTime * spd; q.x += sin(uTime * 0.6 + q.y * 0.7) * 0.4 + uTime * spd * 0.35;
        vec2 i = floor(q), f = fract(q) - 0.5; float r = h(i); f += (vec2(h(i + 3.1), h(i + 7.7)) - 0.5) * 0.6; return smoothstep(0.11, 0.0, length(f)) * step(0.45, r); }
      void main(){
        vec2 p = vec2(vP.x + vP.z, vP.y);
        float t = clamp(vUv.y / 3.0, 0.0, 1.0);
        vec3 c = mix(vec3(0.085, 0.14, 0.28), vec3(0.012, 0.022, 0.07), t);
        float tree = 0.55 + 0.35 * sin(p.x * 2.1) * sin(p.x * 5.3 + 1.0) + 0.18 * sin(p.x * 17.0);
        float wood = smoothstep(tree + 0.03, tree - 0.03, vUv.y), far = smoothstep(0.03, -0.03, vUv.y - tree - 0.28 - 0.12 * sin(p.x * 1.1 + 2.0) - 0.05 * sin(p.x * 23.0));
        c = mix(c, vec3(0.008, 0.012, 0.03), wood);
        c += vec3(0.5, 0.62, 0.85) * (flakes(p, 5.0, 2.2) * 0.55 + flakes(p + 3.7, 9.0, 3.0) * 0.35);
        c += uFlash * vec3(1.4, 1.7, 2.4) * (0.4 + t);
        // morning: a gold sky you can look at, with the woods still standing in it
        vec3 day = mix(vec3(1.25, 0.72, 0.34), vec3(0.56, 0.66, 0.84), smoothstep(0.1, 0.75, t)); day = mix(day, vec3(0.62, 0.42, 0.36), far * 0.75); day = mix(day, vec3(0.16, 0.12, 0.17), wood);
        c = mix(c, day, vDawn);
        gl_FragColor = vec4(c * vC, 1.0);
      }`,
  });
}
/** Soft additive light shaft. uv.x across, uv.y 0 at window, 1 at far end. */
export function shaftMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { ...DARK, uRoomB: shared.uRoomB, uRoomW: shared.uRoomW, uRoomT: shared.uRoomT, uTime: shared.uTime, uFlash: shared.uFlash },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: ROOM_V + `varying vec2 vUv; varying vec3 vP; varying vec3 vC;
      void main(){ int r = HH_ROOM; vec4 w = uRoomW[r]; vC = (vec3(0.09, 0.15, 0.30) * min(1.0, w.x) * (1.0 - 0.5 * min(1.0, w.y)) * uRoomT[r] + vec3(1.05, 0.66, 0.28) * w.z) * HH_COLOR;
        vUv = uv; vec4 p = modelMatrix * vec4(position,1.0); vP = p.xyz; vC *= mix(1.0, hhGloom(p.xyz) * uSee.w, uRoomD[r]); p.xyz += hhBend(p.xyz, uRoomB[HH_ROOM]); gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform float uTime; uniform float uFlash; varying vec2 vUv; varying vec3 vP; varying vec3 vC;
      void main(){ float e = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x) * pow(1.0 - vUv.y, 1.6) * smoothstep(0.0, 0.06, vUv.y);
        float n = 0.8 + 0.2 * sin(vUv.x * 23.0 + sin(uTime * 0.2) * 3.0) * sin(vUv.x * 9.0 - uTime * 0.13);
        float near = smoothstep(2.8, 6.5, distance(vP, cameraPosition)); // never between your eyes and the room: a shaft this close is a grey veil, not light
        vec3 face = cross(dFdx(vP), dFdy(vP)); float flat_ = smoothstep(0.08, 0.62, abs(dot(face, normalize(cameraPosition - vP))) / max(length(face), 1e-9)); // seen edge on, a sheet of light would be a hard line
        gl_FragColor = vec4(vC * e * n * near * flat_ * (1.0 + uFlash * 3.0), 1.0); }`,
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
