// Named materials shared by the architecture. get(name) = baked variant; get(name, true) = probe-lit (moving things).
import * as THREE from 'three';
import { makeLit, glowMaterial, windowMaterial, shaftMaterial } from './materials.js';

//          texture,     roughness, metalness, sheen, extra
const DEF = {
  oak: ['oak', 0.9, 0, 0.35], oakGloss: ['oak', 0.55, 0, 0.6, { opacity: 0.86 }], panel: ['panel', 0.9, 0, 0.25],
  damaskOx: ['damaskOx', 1, 0, 0.1], damaskGreen: ['damaskGreen', 1, 0, 0.1], damaskBlue: ['damaskBlue', 1, 0, 0.1], stars: ['stars', 1, 0, 0.08],
  plaster: ['plaster', 1, 0, 0.05], marble: ['marble', 0.8, 0, 0.55, { opacity: 0.86 }], stone: ['plaster', 1, 0, 0.1], tile: ['tile', 1, 0, 0.45],
  flag: ['flag', 1, 0, 0.2], brick: ['brick', 1, 0, 0.05], carpet: ['carpet', 1, 0, 0.02, { offset: true }], runner: ['runner', 1, 0, 0.02, { offset: true }],
  brass: ['brass', 1, 0.55, 0.6], copper: ['copper', 1, 0.55, 0.5], velvet: ['velvet', 1, 0, 0.0, { rim: 0.12, side: THREE.DoubleSide }], linen: ['linen', 1, 0, 0.05],
  parchment: ['parchment', 1, 0, 0.05], porcelain: ['porcelain', 0.7, 0, 0.5], snow: ['snow', 1, 0, 0.3, { vary: false }], soot: ['soot', 1, 0, 0.02],
  roof: ['flag', 1, 0, 0.1, { snow: 0.85 }], bark: ['panel', 1, 0, 0.05, { snow: 0.9, rim: 0.12 }], snowstone: ['brick', 1, 0, 0.05, { snow: 0.9 }],
};

function mirrorMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: true,
    vertexShader: `varying vec3 vP; void main(){ vec4 p = modelMatrix * vec4(position,1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `varying vec3 vP; void main(){ float s = pow(max(0.0, sin(vP.x * 1.9 + vP.y * 1.3) * sin(vP.x * 0.7 - vP.y * 0.4)), 8.0);
      float fox = smoothstep(0.75, 1.0, sin(vP.x * 9.0 + sin(vP.y * 7.0) * 2.0) * sin(vP.y * 11.0 + vP.x * 3.0));
      gl_FragColor = vec4(mix(vec3(0.008,0.016,0.035), vec3(0.10,0.15,0.24), s * 0.5 + vP.y * 0.02 + fox * 0.25), 0.30 + s * 0.25 + fox * 0.3); }`,
  });
}

export function createMatLib(textures, { lambert = false } = {}) {
  const cache = new Map();
  function make(name, dynamic) {
    if (name === 'glowE') return glowMaterial('electric');
    if (name === 'glowB') return glowMaterial('base');
    if (name === 'glowA') return glowMaterial('always');
    if (name === 'window') return windowMaterial();
    if (name === 'shaft') return shaftMaterial();
    if (name === 'mirror') return mirrorMaterial();
    const [tex, rough, metal, sheen, x = {}] = DEF[name], t = textures.sets[tex];
    const p = { map: t.map, normalMap: t.normalMap, vertexColors: true, side: x.side || THREE.FrontSide };
    if (!lambert) Object.assign(p, { roughnessMap: t.roughnessMap, roughness: rough, metalness: metal });
    if (x.opacity) Object.assign(p, { transparent: true, opacity: x.opacity });
    if (x.offset) Object.assign(p, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const m = lambert ? new THREE.MeshLambertMaterial(p) : new THREE.MeshStandardMaterial(p);
    return makeLit(m, { baked: !dynamic, sheen, rim: x.rim || 0, snow: x.snow || 0, vary: x.vary ?? !dynamic });
  }
  return {
    get(name, dynamic = false) { const k = name + (dynamic ? '~' : ''); let m = cache.get(k); if (!m) cache.set(k, m = make(name, dynamic)); return m; },
    tileSizes() { const o = {}; for (const [n, d] of Object.entries(DEF)) o[n] = textures.sets[d[0]].tile; return o; },
    dispose() { cache.forEach(m => m.dispose()); },
  };
}
export const UNLIT = new Set(['glowE', 'glowB', 'glowA', 'window', 'shaft', 'mirror']);
