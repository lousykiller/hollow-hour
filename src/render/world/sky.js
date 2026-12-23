// Night sky dome: gradient, stars, moon, drifting cloud, lightning, dawn.
import * as THREE from 'three';
import { shared } from './materials.js';

export function createSky() {
  const u = { uTime: shared.uTime, uFlash: shared.uFlash, uMoon: { value: new THREE.Vector3(-0.38, 0.4, -0.83).normalize() }, uDawn: { value: 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 20), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform float uTime; uniform float uFlash; uniform vec3 uMoon; uniform float uDawn; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(vec3(i,1.0)), h(vec3(i + vec2(1,0),1.0)), f.x), mix(h(vec3(i + vec2(0,1),1.0)), h(vec3(i + 1.0,1.0)), f.x), f.y); }
      void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0);
        vec3 c = mix(vec3(0.085, 0.135, 0.28), vec3(0.008, 0.016, 0.055), pow(y, 0.55));
        vec3 q = floor(d * 170.0); c += step(0.9965, h(q)) * (0.35 + 0.35 * sin(uTime * 2.0 + h(q + 1.0) * 30.0)) * smoothstep(0.05, 0.3, y);
        float a = dot(d, uMoon);
        vec2 cp = d.xz / (d.y + 0.22) * 1.7 + vec2(uTime * 0.035, 0.0);
        float cl = smoothstep(0.42, 0.85, n(cp) * 0.6 + n(cp * 2.3) * 0.28 + n(cp * 5.1) * 0.12);
        c += vec3(0.16, 0.24, 0.45) * pow(max(a, 0.0), 24.0) + vec3(0.3, 0.4, 0.62) * pow(max(a, 0.0), 260.0);
        float disc = smoothstep(0.99925, 0.99945, a);
        vec3 moon = vec3(2.1, 2.2, 2.4) * (0.82 + 0.18 * smoothstep(0.35, 0.7, n(d.xy * 190.0) * 0.6 + n(d.xy * 420.0) * 0.4));
        c = mix(c, moon, disc);
        c = mix(c, vec3(0.04, 0.065, 0.14) + vec3(0.2, 0.27, 0.45) * pow(max(a, 0.0), 30.0), cl * (0.75 - disc * 0.3));
        c += uFlash * vec3(0.5, 0.62, 1.0) * (0.35 + cl);
        vec3 dawn = mix(vec3(1.7, 0.85, 0.42), vec3(0.28, 0.48, 0.85), smoothstep(0.0, 0.55, y)); dawn += vec3(2.0, 1.2, 0.6) * pow(max(dot(d, normalize(vec3(uMoon.x, 0.08, uMoon.z))), 0.0), 40.0);
        gl_FragColor = vec4(mix(c, dawn, uDawn), 1.0); }` }));
  m.frustumCulled = false; m.renderOrder = -10;
  return { mesh: m, set(moon, dawn) { u.uMoon.value.set(...moon).normalize(); u.uDawn.value = dawn; } };
}
