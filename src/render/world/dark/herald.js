// Her shadow arrives before she does: a long thin figure lying along the floor ahead of the Hush, under doors and through the pools of light. Darkness only, so it shows where there is light to take away.
// And the mist that lies on the coldest floors. Two draws, no lights, no shadow maps.
import * as THREE from 'three';
import { shared } from '../materials.js';

const FLOORS = [-5, 0, 5, 10], LONG = 6.5, MIST = { cellar: 1, cellarstair: 0.8, maze: 0.8, glasshouse: 0.5 };

export function createHerald(scene) {
  const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5); // feet at the origin, head toward -z
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uTime: shared.uTime, uA: { value: 0 } },
    vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vU; uniform float uTime, uA;
      void main(){ float y = vU.y, x = abs(vU.x - 0.5 + 0.02 * sin(floor(uTime * 8.0) * 1.7 + y * 6.0)) * 2.0; // moves eight times a second, as she does
        float w = mix(0.62, 0.20, smoothstep(0.0, 0.50, y)); w = mix(w, 0.36, smoothstep(0.50, 0.62, y)); w = mix(w, 0.09, smoothstep(0.66, 0.72, y)); w = mix(w, 0.17, smoothstep(0.82, 0.88, y)); w *= 1.0 - smoothstep(0.95, 1.0, y);
        float soft = 0.03 + 0.10 * y, a = (1.0 - smoothstep(w - soft, w + soft, x)) * smoothstep(0.0, 0.03, y) * (1.0 - 0.35 * y);
        gl_FragColor = vec4(0.001, 0.001, 0.004, a * uA); }` });
  const shade = new THREE.Mesh(geo, mat); shade.frustumCulled = false; shade.renderOrder = 3; shade.visible = false; scene.add(shade); let a = 0, yaw = 0;

  const N = 44, seed = new Float32Array(N * 3); let s = 11; for (let i = 0; i < N * 3; i++) { s = (s * 16807) % 2147483647; seed[i] = s / 2147483647; }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(seed, 3));
  const mu = { uTime: shared.uTime, uScale: { value: 400 }, uFloor: { value: 0 }, uBox: { value: new THREE.Vector4() }, uAt: { value: new THREE.Vector3() }, uK: { value: 0 } };
  const mist = new THREE.Points(mg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: mu,
    vertexShader: `uniform float uTime, uScale, uFloor, uK; uniform vec4 uBox; uniform vec3 uAt; varying float vA;
      void main(){ vec3 p = position * vec3(16.0, 0.0, 16.0); p.x += uTime * 0.13; p.z += sin(uTime * 0.07 + position.y * 6.3) * 1.5; p.xz = mod(p.xz - uAt.xz + 8.0, 16.0) - 8.0 + uAt.xz; p.y = uFloor + 0.10 + position.y * 0.28;
        float inside = step(uBox.x + 0.9, p.x) * step(p.x, uBox.z - 0.9) * step(uBox.y + 0.9, p.z) * step(p.z, uBox.w - 0.9); vec4 mv = viewMatrix * vec4(p, 1.0);
        vA = uK * inside * 0.12 * smoothstep(0.8, 2.5, -mv.z) * smoothstep(8.0, 5.0, length(p.xz - uAt.xz)); gl_PointSize = vA > 0.001 ? min(260.0, uScale * (1.6 + position.x) / -mv.z) : 0.0; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ vec2 q = (gl_PointCoord - 0.5) * vec2(2.0, 6.5); float a = max(0.0, 1.0 - length(q)); a = a * a * vA; if (a < 0.003) discard; gl_FragColor = vec4(0.10, 0.14, 0.24, a); }` }));
  mist.frustumCulled = false; mist.renderOrder = 10; mist.visible = false; scene.add(mist);

  return {
    update(dt, { foes, me, room, here, snap, viewHeight, fov, quality }) {
      const f = Object.values(foes || {}).find(q => q.kind === 'hush' && q.x !== undefined && q.vis !== false && q.vis !== 0), flat = f && FLOORS.some(y => Math.abs((f.y || 0) - y) < 0.06);
      const want = flat && Math.abs(f.y - me.y) < 2.5 && !/still|grab|sleep/.test(f.mode || '') ? 0.92 : 0; a += (want - a) * (snap ? 1 : Math.min(1, dt * 2.5)); shade.visible = a > 0.02 && !!f; mat.uniforms.uA.value = a;
      if (f) { const d = Math.atan2(Math.sin((f.yaw || 0) - yaw), Math.cos((f.yaw || 0) - yaw)); yaw += d * (snap ? 1 : Math.min(1, dt * 4)); shade.position.set(f.x, (f.y || 0) + 0.018, f.z); shade.rotation.y = yaw; shade.scale.set(1.7, 1, LONG); }
      const k = MIST[here] || 0; mist.visible = quality > 0 && k > 0; if (mist.visible) { const b = room.b; mu.uK.value = k; mu.uBox.value.set(...b); mu.uFloor.value = me.y; mu.uAt.value.set(me.x, me.y, me.z); mu.uScale.value = viewHeight / (2 * Math.tan(fov * Math.PI / 360)); }
    },
  };
}
