// The blizzard, and the ring round the porch where it has stopped.
//  - Outside the ring snow falls hard, drawn as short pen strokes along the way each flake is moving, so it can never be mistaken for stars.
//  - Inside it time has stopped: big paper-cut snowflakes hang in the air and turn aside when you walk through them. At dawn they fall.
import * as THREE from 'three';
import { shared } from './materials.js';

/** The ring where the snow has stopped: centre x, centre z, metres. */
export const STILL = [0, 18, 7.5];

function quads(n, vals) {
  const g = new THREE.InstancedBufferGeometry(); g.setIndex([0, 1, 2, 2, 1, 3]);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0]), 3));
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(vals, 4)); g.instanceCount = n; return g;
}
const rand = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/** uWind: how far the wind has carried things (x, z). */
export function createStorm(scene, uWind) {
  const N = 2100, R = rand(7), seed = Float32Array.from({ length: N * 4 }, R), uVel = { value: new THREE.Vector2() }, uPx = { value: new THREE.Vector2(800, 400) };
  const mesh = new THREE.Mesh(quads(N, seed), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: shared.uTime, uWind, uVel, uPx, uStill: { value: new THREE.Vector3(...STILL) } },
    vertexShader: `attribute vec4 seed; uniform float uTime; uniform vec2 uWind, uVel, uPx; uniform vec3 uStill; varying vec3 vQ; varying float vA, vB;
      void main(){ bool far = seed.w > 0.62; vec3 box = far ? vec3(46.0, 20.0, 46.0) : vec3(17.0, 9.0, 17.0);
        float fall = (far ? 3.4 : 2.6) + seed.x * 1.6, kx = 0.8 + seed.y * 0.5; vec3 p = seed.xyz * box, fwd = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]), mid = cameraPosition + fwd * box.x * 0.32; mid.y = cameraPosition.y + box.y * 0.22;
        p += vec3(uWind.x * kx + sin(uTime * 1.3 + seed.z * 60.0) * 0.35, -uTime * fall, uWind.y + cos(uTime * 1.1 + seed.y * 40.0) * 0.3);
        p = mod(p - mid + box * 0.5, box) - box * 0.5 + mid;
        vec3 v = vec3(uVel.x * kx + cos(uTime * 1.3 + seed.z * 60.0) * 0.45, -fall, uVel.y - sin(uTime * 1.1 + seed.y * 40.0) * 0.33);
        bool roof = (p.z < 19.3 && p.z > 2.0 && abs(p.x) < 22.0 && p.y < 11.0 - 5.0 * step(16.2, p.z) * step(6.0, abs(p.x))) || (p.z < 19.4 && abs(p.x) < 4.4 && p.y < 5.2) || (p.z > -34.2 && p.z < -19.8 && p.x > -23.2 && p.x < -9.3 && p.y < 7.0);
        float ring = p.z > 0.0 ? smoothstep(uStill.z, uStill.z + 2.0, distance(p.xz, uStill.xy)) : 1.0;
        vec4 a = projectionMatrix * viewMatrix * vec4(p, 1.0), b = projectionMatrix * viewMatrix * vec4(p - v * (seed.z < 0.035 ? 0.012 : 0.026) * ring, 1.0);
        vQ = vec3(0.0); vA = vB = 0.0; if (roof || ring < 0.02 || a.w < 0.5 || b.w < 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        vec2 sa = a.xy / a.w * uPx, sb = b.xy / b.w * uPx, d = sb - sa; float len = length(d); d = len > 0.01 ? d / len : vec2(0.0, 1.0);
        bool blur = seed.z < 0.035 && !far; float r0 = (blur ? 0.030 : 0.0055 + pow(seed.y, 3.0) * 0.011) * (far ? 1.9 : 1.0) * projectionMatrix[1][1] * uPx.y / a.w, r = clamp(r0, 0.75 * uPx.y / 195.0, blur ? uPx.y * 0.065 : uPx.y * 0.012); // never thinner than a pen can draw. A few are so close they are only a soft round blur
        vec2 at = mix(sa - d * r, sb + d * r, position.y) + vec2(-d.y, d.x) * position.x * r;
        vQ = vec3(position.x, mix(-1.0, len / r + 1.0, position.y), len / r); vA = ring * min(1.0, r0 / r + 0.25) * smoothstep(0.5, 1.6, a.w) * (blur ? 0.16 : 0.62 + 0.38 * seed.y); vB = blur ? 1.0 : 0.0;
        gl_Position = vec4(at / uPx * a.w, a.z, a.w); }`,
    fragmentShader: `varying vec3 vQ; varying float vA, vB; void main(){ float y = vQ.y - clamp(vQ.y, 0.0, vQ.z), d = length(vec2(vQ.x, y)), a = smoothstep(1.0, mix(0.45, 0.80, vB), d) * vA * (1.0 - 0.75 * clamp(vQ.y / (vQ.z + 1.0), 0.0, 1.0)); if (a < 0.01) discard; gl_FragColor = vec4(0.74, 0.84, 1.0, a); }` }));
  mesh.frustumCulled = false; mesh.renderOrder = 10; mesh.name = 'storm'; scene.add(mesh);
  return { mesh, update(outdoor, quality, viewW, viewH, vx, vz, calm) { mesh.visible = outdoor; if (!outdoor) return; uVel.value.set(vx, vz); uPx.value.set(viewW / 2, viewH / 2); mesh.geometry.instanceCount = Math.round((quality > 1 ? N : quality > 0 ? 1600 : 1100) * (1 - 0.65 * calm)); } };
}

/** The snowflakes that have not landed. tick(t, players, dawn): players push them aside, dawn lets them fall. */
export function stillFlakes() {
  const n = 340, R = rand(91), v = new Float32Array(n * 4), P = [0, 1, 2, 3].map(() => new THREE.Vector3(0, -99, 0));
  for (let i = 0; i < n; i++) { const a = R() * 6.2832, r = Math.sqrt(R()) * (STILL[2] + 0.8); v.set([STILL[0] + Math.sin(a) * r, 0.2 + R() ** 0.8 * 5.2, Math.max(19.5 + R() * 0.4, STILL[1] + Math.cos(a) * r), R()], i * 4); }
  const U = { uP: { value: P }, uT: { value: 0 }, uDrop: { value: 0 } };
  const m = new THREE.Mesh(quads(n, v), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 seed; uniform vec3 uP[4]; uniform float uT, uDrop; varying vec2 vQ; varying float vA, vW; varying vec3 vC;
      void main(){ vec3 p = seed.xyz; float k0 = 0.0; p += 0.015 * sin(vec3(p.y, p.z, p.x) * 9.0 + uT * 0.4);
        for (int i = 0; i < 4; i++) { vec3 d = p - uP[i] - vec3(0.0, 1.0, 0.0); float k = smoothstep(1.9, 0.2, length(d * vec3(1.0, 0.55, 1.0))); vec2 o = normalize(d.xz + 0.001); p.xz += (o * 0.75 + vec2(-o.y, o.x) * 1.1) * k; p.y += k * 0.3 * sin(uT * 2.0 + seed.x * 20.0); k0 += k; }
        p.y = max(0.03, p.y - uDrop * (0.5 + seed.w * 0.5)); p.x += sin(uDrop * 1.5 + seed.w * 30.0) * 0.12 * min(1.0, uDrop);
        vec4 mv = viewMatrix * vec4(p, 1.0); float s = 0.035 + 0.055 * fract(seed.w * 7.3), t = seed.w * 40.0 + uT * 0.05 + k0 * 2.5, w = 0.35 + 0.65 * abs(cos(seed.w * 23.0 + uT * 0.12 + k0 * 3.0));
        vQ = vec2(position.x, position.y * 2.0 - 1.0); vec2 q = vQ * vec2(w, 1.0); q = mat2(cos(t), sin(t), -sin(t), cos(t)) * q; float px = s * projectionMatrix[1][1] / -mv.z; float up = max(1.0, 0.0045 / px); mv.xy += q * s * up; vW = clamp(px / 0.02, 0.0, 1.0);
        float lamp = smoothstep(4.5, 1.0, distance(p, vec3(0.0, 3.3, 18.6))); vC = mix(vec3(0.66, 0.78, 1.0), vec3(1.0, 0.80, 0.46), max(lamp, step(0.8, fract(seed.w * 3.1)) * 0.6)) * (0.75 + 0.5 * pow(max(0.0, sin(uT * 0.5 + seed.w * 90.0)), 12.0));
        vA = smoothstep(0.35, 1.2, -mv.z) * (1.0 - smoothstep(9.0, 13.0, uDrop)); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vQ; varying float vA, vW; varying vec3 vC;
      void main(){ float r = length(vQ), a = atan(vQ.y, vQ.x), f = abs(mod(a + 0.5236, 1.0472) - 0.5236); vec2 q = r * vec2(cos(f), sin(f)); // one twelfth of a paper snowflake
        float d = q.y - 0.055; d = min(d, abs((q.x - 0.45) * 0.866 - q.y * 0.5 + 0.0) - 0.05 + step(0.26, q.y)); d = min(d, abs((q.x - 0.68) * 0.866 - q.y * 0.5) - 0.045 + step(0.17, q.y)); d = min(d, q.x * 0.97 + q.y * 0.26 - 0.2); d = max(d, r - 0.95);
        float cut = smoothstep(0.03, -0.01, d), dotty = smoothstep(0.75, 0.15, r), k = mix(dotty, cut, vW) * vA; if (k < 0.02) discard; gl_FragColor = vec4(vC, k); }` }));
  m.frustumCulled = false; m.renderOrder = 10; m.name = 'stillsnow'; let from = null;
  return { mesh: m, tick(t, players, dawn) { U.uT.value = t; if (!dawn) from = null; else from ??= t + 1.5; U.uDrop.value = from === null ? 0 : Math.max(0, t - from); let i = 0; for (const p of Object.values(players || {})) if (i < 4) P[i++].set(p.x, p.y, p.z); for (; i < 4; i++) P[i].y = -99; } };
}
