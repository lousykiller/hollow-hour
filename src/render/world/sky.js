// Sky dome: gradient, stars, moon, drifting cloud, lightning, dawn, and the wheeling days of The Years.
import * as THREE from 'three';
import { shared } from './materials.js';

/** The clock tower takes the sky over while it is in view (tower.js writes this every frame). Anything else falls back to the plain night or dawn.
 *  hold: frames left; moon, sun: directions; day 0..1; r: moon size; blur 0..1 smears the sun into a band from angle a0 to a1 on its arc, tilt: how high the arc climbs; spin: star wheel; cloud: drift. */
export const SKY = { k: 0.5, hold: 0, moon: [0, 1, 0], sun: [0, 0, -1], day: 0, r: 0.0021, blur: 0, a0: 0, a1: 0, tilt: 0.5, spin: 0, cloud: 0 };

export function createSky() {
  const V = () => new THREE.Vector3(), u = { uTime: shared.uTime, uFlash: shared.uFlash, uMoon: { value: V().set(-0.38, 0.4, -0.83).normalize() }, uSun: { value: V() }, uDay: { value: 0 }, uR: { value: 0.0006 }, uBlur: { value: 0 }, uArc: { value: new THREE.Vector3() }, uSpin: { value: 0 }, uCloud: { value: 0 }, uK: { value: 1 }, uLand: { value: 1 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 20), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform float uTime, uFlash, uDay, uR, uBlur, uSpin, uCloud, uK, uLand; uniform vec3 uMoon, uSun, uArc; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(vec3(i,1.0)), h(vec3(i + vec2(1,0),1.0)), f.x), mix(h(vec3(i + vec2(0,1),1.0)), h(vec3(i + 1.0,1.0)), f.x), f.y); }
      float ring(float t, float n){ float q = t * n, i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(h(vec3(mod(i, n), n, 2.0)), h(vec3(mod(i + 1.0, n), n, 2.0)), f); } // a wavy line right round the horizon, no seam
      float puff(vec2 p){ return n(p) * 0.52 + n(p * 2.3 + 4.7) * 0.27 + n(p * 5.1 + 1.3) * 0.14 + n(p * 11.3) * 0.07; }
      void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.0), a = dot(d, uMoon), b = dot(d, uSun);
        // night
        vec3 c = mix(mix(vec3(0.085, 0.150, 0.300), vec3(0.030, 0.062, 0.175), smoothstep(0.0, 0.30, y)), vec3(0.007, 0.013, 0.050), smoothstep(0.18, 0.95, y)); c += vec3(0.020, 0.055, 0.085) * pow(max(a, 0.0), 3.0) * (1.0 - y);
        const vec3 P = vec3(0.0, 0.6, -0.8); vec3 w = d * cos(uSpin) + cross(P, d) * sin(uSpin) + P * dot(P, d) * (1.0 - cos(uSpin)); // stars wheel round the pole
        vec3 q = floor(w * 170.0); float up = smoothstep(0.05, 0.3, y);
        c += step(0.9965, h(q)) * (0.35 + 0.35 * sin(uTime * 2.0 + h(q + 1.0) * 30.0)) * up * (1.0 - uBlur);
        c += vec3(0.5, 0.6, 0.9) * pow(h(vec3(floor(acos(dot(d, P)) * 150.0), 3.0, 1.0)), 14.0) * 0.5 * uBlur * up; // or draw long circles when the nights run together
        c += vec3(0.09, 0.14, 0.27) * pow(max(a, 0.0), 20.0) + vec3(0.13, 0.18, 0.29) * pow(max(a, 0.0), 240.0) + vec3(0.030, 0.042, 0.060) * exp(-pow((a - 0.927) * 95.0, 2.0)); // and the wide pale ring that frost in the air draws round a moon
        float disc = smoothstep(1.0 - uR * 1.12, 1.0 - uR * 0.9, a) * (1.0 - uBlur); vec3 md = (d - uMoon * a) / sqrt(uR);
        vec3 moon = vec3(1.02, 1.10, 1.22) * (0.42 + 0.62 * smoothstep(0.30, 0.62, n(md.xy * 2.1 + 7.0) * 0.66 + n(md.xy * 6.5) * 0.34)) * (0.55 + 0.45 * smoothstep(0.0, 0.30, (a - 1.0 + uR) / uR)) * (1.0 + 0.8 * uDay); // seas and a darker edge, dim enough to see them
        c = mix(c, moon, disc);
        // clouds in ink wash: dark bellies, silver where the moon gets through the thin edge that faces it
        vec2 cp = d.xz / (d.y + 0.22) * 1.7, mp = uMoon.xz / (max(uMoon.y, 0.0) + 0.22) * 1.7, dr = vec2(uTime * 0.035 + uCloud, uTime * 0.008); float p0 = puff(cp + dr), p1 = puff(cp + dr + normalize(mp - cp + 1e-4) * 0.16);
        float cl = mix(smoothstep(0.42, 0.70, p0), 0.25, uBlur), nearM = pow(max(a, 0.0), 14.0), edge = clamp((p0 - p1) * 7.0 + 0.12, 0.0, 1.0) * (1.0 - uBlur);
        vec3 belly = vec3(0.030, 0.050, 0.115) + vec3(0.055, 0.085, 0.16) * pow(max(a, 0.0), 9.0), silver = vec3(0.055, 0.080, 0.140) + vec3(0.42, 0.53, 0.76) * nearM;
        c = mix(c, belly + silver * edge, cl * (0.88 - disc * 0.30)); c += vec3(0.20, 0.27, 0.42) * nearM * cl * (1.0 - cl) * 1.6;
        c += uFlash * vec3(0.5, 0.62, 1.0) * (0.35 + cl);
        // day: blue when the sun is high, fire when it is low
        float low = 1.0 - smoothstep(0.12, 0.5, uSun.y), at = max(dot(normalize(d.xz + 1e-4), normalize(uSun.xz + 1e-4)), 0.0);
        vec3 blue = mix(vec3(0.30, 0.46, 0.70), vec3(0.05, 0.14, 0.46), smoothstep(0.0, 0.7, y));
        vec3 fire = mix(mix(vec3(0.62, 0.26, 0.24), vec3(1.05, 0.46, 0.15), at), mix(vec3(0.07, 0.11, 0.32), vec3(0.17, 0.27, 0.52), at), smoothstep(0.0, 0.66, y));
        vec3 day = mix(blue, fire, low);
        day = mix(day, mix(vec3(0.66), vec3(1.1, 0.55, 0.34), low), cl * 0.55);
        day += vec3(0.95, 0.5, 0.2) * pow(max(b, 0.0), 28.0) * (0.25 + 0.75 * low) * (1.0 - uBlur);
        c = mix(c, day * uK, uDay);
        // the land beyond the wall: two hills and a ragged wood, each fading into the mist at its foot
        if (uLand > 0.0 && d.y < 0.24) { float t = atan(d.x, d.z) / 6.2832 + 0.5, w = max(fwidth(d.y) * 0.9, 0.0008); vec3 mist = mix(vec3(0.070, 0.125, 0.250) + vec3(0.05, 0.08, 0.13) * pow(max(a, 0.0), 6.0), vec3(0.62, 0.42, 0.36) * uK, uDay);
          float h1 = 0.050 + 0.085 * ring(t, 9.0) + 0.022 * ring(t, 31.0), h2 = 0.022 + 0.062 * ring(t, 14.0) + 0.012 * ring(t, 57.0), k = fract(t * 210.0), q = h(vec3(floor(t * 210.0), 5.0, 9.0)), k2 = fract(t * 133.0 + 0.4), q2 = h(vec3(floor(t * 133.0 + 0.4), 8.0, 3.0));
          float spike = max((0.012 + 0.030 * q) * (1.0 - abs(k - 0.5) * 2.0), (0.010 + 0.046 * q2 * q2) * (1.0 - abs(k2 - 0.5) * 2.4)), h3 = 0.004 + 0.030 * ring(t, 11.0) + spike;
          c = mix(c, mix(mist, mix(vec3(0.040, 0.075, 0.165), vec3(0.42, 0.30, 0.32) * uK, uDay), smoothstep(0.0, 0.10, d.y)), uLand * smoothstep(h1 + w, h1 - w, d.y));
          c = mix(c, mix(mist, mix(vec3(0.022, 0.044, 0.105), vec3(0.26, 0.19, 0.24) * uK, uDay), smoothstep(-0.01, 0.055, d.y)), uLand * smoothstep(h2 + w, h2 - w, d.y));
          c = mix(c, mix(mist * 0.8, mix(vec3(0.007, 0.014, 0.036), vec3(0.12, 0.09, 0.13) * uK, uDay), smoothstep(-0.03, 0.022, d.y)), uLand * smoothstep(h3 + w, h3 - w, d.y)); }
        c = mix(c, vec3(4.6, 3.3, 1.7), smoothstep(0.9981, 0.9985, b) * (1.0 - uBlur) * smoothstep(-0.03, 0.03, d.y) * smoothstep(0.0, 0.1, uDay));
        c += vec3(0.7, 0.42, 0.18) * pow(max(b, 0.0), 420.0) * (1.0 - uBlur) * uDay;
        // the sun moving too fast to see: a river of light along its arc
        if (uBlur > 0.0) { float s = uArc.z, k = sqrt(1.0 - s * s); vec3 U = vec3(0.0, s, -k), N = vec3(0.0, k, s); float th = atan(dot(d, U), d.x), off = dot(d, N), on = smoothstep(uArc.x - 0.08, uArc.x + 0.03, th) * smoothstep(uArc.y + 0.08, uArc.y - 0.03, th);
          c += (vec3(3.0, 2.0, 0.9) * exp(-off * off * 900.0) + vec3(0.55, 0.26, 0.08) * exp(-off * off * 50.0)) * on * uBlur * smoothstep(-0.02, 0.1, d.y); }
        gl_FragColor = vec4(c, 1.0); }` }));
  m.frustumCulled = false; m.renderOrder = 6; // after everything solid, so only the sky you can see is painted
  return { mesh: m, set(moon, dawn) {
    const S = SKY, on = S.hold > 0; if (on) S.hold--;
    u.uMoon.value.set(...(on ? S.moon : moon)).normalize(); u.uDay.value = on ? S.day : dawn; u.uR.value = on ? S.r : 0.0027; u.uLand.value = on ? 0 : 1;
    if (on) u.uSun.value.set(...S.sun).normalize(); else u.uSun.value.set(moon[0], 0.08, moon[2]).normalize();
    u.uBlur.value = on ? S.blur : 0; u.uArc.value.set(S.a0, S.a1, S.tilt); u.uSpin.value = on ? S.spin : 0; u.uCloud.value = on ? S.cloud : 0; u.uK.value = on ? SKY.k : 1;
  } };
}
