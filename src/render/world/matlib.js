// Draw materials. The house uses a handful: solid, gloss, glow, paint, decal, glass, glowPaint, window, shaft, mirror. matnames.js maps the names builders use onto them.
import * as THREE from 'three';
import { makeLit, houseMaterial, glowMaterial, glowPaintMaterial, windowMaterial, shaftMaterial } from './materials.js';
import { DEF, groupOf } from './matnames.js';

function mirrorMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: true,
    vertexShader: `varying vec3 vP; void main(){ vec4 p = modelMatrix * vec4(position,1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `varying vec3 vP; void main(){ float s = pow(max(0.0, sin(vP.x * 1.9 + vP.y * 1.3) * sin(vP.x * 0.7 - vP.y * 0.4)), 8.0);
      float fox = smoothstep(0.75, 1.0, sin(vP.x * 9.0 + sin(vP.y * 7.0) * 2.0) * sin(vP.y * 11.0 + vP.x * 3.0));
      gl_FragColor = vec4(mix(vec3(0.02,0.014,0.01), vec3(0.16,0.13,0.10), s * 0.5 + vP.y * 0.02 + fox * 0.25), 0.16 + s * 0.2 + fox * 0.4); }`,
  });
}

export function createMatLib(textures, { lambert = false, paint = null } = {}) {
  const cache = new Map(), std = (p, r) => lambert ? new THREE.MeshLambertMaterial(p) : new THREE.MeshStandardMaterial({ ...p, roughness: r, metalness: 0 });
  function make(g, dynamic) {
    switch (g) {
      case 'solid': return houseMaterial(textures, { baked: !dynamic, lambert });
      case 'gloss': return houseMaterial(textures, { baked: !dynamic, lambert, gloss: !dynamic });
      case 'glow': return glowMaterial();
      case 'glowPaint': return glowPaintMaterial(paint.texture);
      case 'paint': return makeLit(std({ map: paint.texture, alphaTest: 0.5 }, 0.75), { baked: !dynamic, packed: true, sheen: 0.15 });
      case 'decal': return makeLit(std({ map: paint.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }, 0.9), { baked: !dynamic, packed: true, sheen: 0 });
      // the same three, from the fine sheet
      case 'fine': return makeLit(std({ map: paint.fine.texture, alphaTest: 0.5 }, 0.6), { baked: !dynamic, packed: true, sheen: 0.3 });
      case 'fineDecal': return makeLit(std({ map: paint.fine.texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }, 0.9), { baked: !dynamic, packed: true, sheen: 0 });
      case 'fineGlow': return glowPaintMaterial(paint.fine.texture);
      case 'glass': return makeLit(std({ transparent: true, opacity: 0.26, depthWrite: false }, 0.08), { baked: !dynamic, packed: true, sheen: 2.2, rim: 0.5 });
      case 'window': return windowMaterial();
      case 'shaft': return shaftMaterial();
      case 'mirror': return mirrorMaterial();
    }
    throw new Error('no such material: ' + g);
  }
  return {
    /** name: a builder's material or a draw group. dynamic: for things that move (lit by the probe grid). */
    get(name, dynamic = false) { const g = groupOf(name), k = g + (dynamic ? '~' : ''); let m = cache.get(k); if (!m) cache.set(k, m = make(g, dynamic)); return m; },
    tileSizes() { const o = {}; for (const [n, d] of Object.entries(DEF)) o[n] = textures.sets[d[0]].tile; return o; },
    get list() { return [...cache.keys()]; },
    dispose() { cache.forEach(m => m.dispose()); },
  };
}
export { UNLIT } from './matnames.js';
