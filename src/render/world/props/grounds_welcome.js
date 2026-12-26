// The welcome: lanterns along the drive that light themselves, a pair at a time, always just ahead of you, and crows that watch until you come too close.
// The house wants company. Warm light still means the way forward; here it is the house itself that shows it.
import * as THREE from 'three';
import { shared } from '../materials.js';
import { bend } from '../../style.js';
import { TAU, clamp, ease, rng, inWorld, drift } from './grounds_kit.js';

/** Pairs from the fallen tree to the porch: z, half the width, height. Each pair wakes when the first player is `AHEAD` metres short of it. */
export const LANTERNS = [[26.9, 2.75, 1.62], [24.7, 2.6, 1.5], [22.5, 2.5, 1.56], [20.6, 2.55, 1.46]], AHEAD = 7.4;
const LEAN = [0, 0.07], lean = p => { const b = bend(p, LEAN); return p.map((v, i) => v + b[i]); };

/** Where the crows sit: [x, y, z, group]. Group 0 goes up when the gate slams, group 1 when somebody walks up the drive. */
const PERCH = (() => {
  const out = [], R = rng(41);
  for (const sg of [-1, 1]) { out.push([sg * 5.66, 4.72, 36.62, 0], [sg * 6.95, 4.72, 35.36, 0]); for (const i of [4, 9, 17]) { const h = 2.3 + 0.55 * Math.sin(i * 1.9 + sg) * Math.sin(i * 0.7); out.push([sg * (6.9 + i * 0.3) + 0.07 * Math.sin(i * 2.7 + sg), h + 0.3, 36, 0]); } }
  for (const x of [-2.7, -2.1, -0.5, 1.2, 1.75]) out.push([x, 4.78 + (4.35 - Math.abs(x)) / 4.35 * 1.32, 19.12, 1]); // the porch roof
  out.push([-14.4, 2.02, 24, 1], [-14.4, 2.02, 29, 0], [14.4, 2.02, 24, 1], [14.4, 2.02, 29, 0], [-8.6, 2.5, 28, 1], [-0.2, 0.68, 31, 1], [3.6, 2.02, 28.62, 1]);
  return out.map(p => [...lean([p[0] + R(-0.04, 0.04), p[1], p[2]]), p[3]]);
})();

/** One crow, 0.5 m long, looking along -Z, about 90 triangles. aP: 0 body, 1 and 2 wings, 3 head, 4 eyes. */
function crowGeometry(n) {
  const pos = [], part = [], idx = [], quad = (a, b, c, d, k) => { const i = pos.length / 3; pos.push(...a, ...b, ...c, ...d); part.push(k, k, k, k); idx.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  const tube = (rings, k, m = 6) => { const base = pos.length / 3; for (const [z, y, rx, ry] of rings) for (let j = 0; j < m; j++) { const a = j / m * TAU; pos.push(Math.sin(a) * rx, y + Math.cos(a) * ry, z); part.push(k); } for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < m; j++) { const a = base + i * m + j, b = base + i * m + (j + 1) % m; idx.push(a, b, b + m, a, b + m, a + m); } };
  tube([[0.34, 0.05, 0.05, 0.008], [0.16, 0.10, 0.045, 0.03], [0.02, 0.15, 0.085, 0.085], [-0.11, 0.2, 0.07, 0.085], [-0.17, 0.235, 0.03, 0.04]], 0); // tail, belly, breast
  tube([[-0.10, 0.25, 0.025, 0.03], [-0.15, 0.27, 0.05, 0.052], [-0.21, 0.27, 0.034, 0.036], [-0.225, 0.262, 0.018, 0.017], [-0.33, 0.245, 0.002, 0.004]], 3, 5); // head and a heavy beak
  for (const s of [-1, 1]) { const e = [s * 0.045, 0.285, -0.185]; quad([e[0], e[1] - 0.009, e[2] - 0.008], [e[0], e[1] - 0.009, e[2] + 0.008], [e[0], e[1] + 0.009, e[2] + 0.008], [e[0], e[1] + 0.009, e[2] - 0.008], 4); }
  for (const s of [-1, 1]) { const w = (x, z) => [s * x, 0.2, z], k = s < 0 ? 1 : 2; quad(w(0.04, -0.12), w(0.3, -0.17), w(0.3, 0.1), w(0.04, 0.14), k); quad(w(0.3, -0.17), w(0.56, -0.08), w(0.52, 0.02), w(0.3, 0.1), k); for (let i = 0; i < 3; i++) quad(w(0.3 + i * 0.085, 0.02), w(0.36 + i * 0.09, -0.02), w(0.4 + i * 0.1, 0.17 - i * 0.045), w(0.35 + i * 0.09, 0.17 - i * 0.03), k); } // fingers at the tip
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(part, 1)); g.setIndex(idx);
  g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(PERCH.flat()), 4)); const R = rng(5); g.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 2 }, () => R()), 2)); g.instanceCount = n; return g;
}
const crowMaterial = u => new THREE.ShaderMaterial({ uniforms: { uT: shared.uTime, uGo: u, uFlash: shared.uFlash }, side: THREE.DoubleSide,
  vertexShader: `const vec4 RING = vec4(-3.2, 24.5, 8.5, 8.0); attribute float aP; attribute vec4 at; attribute vec2 seed; uniform float uT; uniform vec2 uGo; varying vec3 vC; varying vec3 vW;
    mat2 r2(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
    vec3 way(float t, float a0, bool over){ // where a bird is, t seconds after it went up
      float sp = 5.5 + 2.0 * seed.y, k = smoothstep(0.4, 2.6, t); vec2 dir = vec2(-sin(a0), -cos(a0)), away = over ? normalize(vec2((seed.x - 0.5) * 0.7, 1.0)) : normalize(vec2(-0.42 + (seed.x - 0.5) * 0.9, -0.9)); if (over) dir = away;
      vec2 f = dir * sp * (1.0 - exp(-t * 0.9)) + away * sp * 1.5 * max(0.0, t - 0.7) * k; vec3 q = at.xyz + vec3(f.x, (over ? 1.1 : 2.9) * t * exp(-t * 0.10) + 0.25 * sin(t * 2.0 + seed.y * 6.0) * smoothstep(0.0, 0.18, t), f.y);
      if (at.w > 0.5) return q; float r = RING.w + 5.0 * seed.y + 0.8 * sin(t * 0.31 + seed.x * 9.0), a = 4.9 + seed.x * 2.2 - t * (0.62 - 0.03 * r);
      return mix(q, RING.xyz + vec3(cos(a) * r, 5.0 * (seed.x - 0.5) + 0.9 * sin(t * 0.7 + seed.y * 12.0), sin(a) * r), smoothstep(0.8, 4.8, t)); }
    void main(){ float go = at.w < 0.5 ? uGo.x : uGo.y, t = max(0.0, go - seed.x * 0.9), air = smoothstep(0.0, 0.18, t); vec3 p = position;
      if (at.w > 0.5 && t > 11.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
      vec3 perch = at.xyz; vec2 toEye = cameraPosition.xz - perch.xz; float home = seed.y * 6.2832, look = atan(-toEye.x, -toEye.y), turn = clamp(mod(look - home + 3.14159, 6.28318) - 3.14159, -1.5, 1.5);
      float bob = step(0.93, fract(uT * 0.13 + seed.x * 7.0)) * sin(uT * 14.0) * 0.12 * (1.0 - air);
      if (aP > 2.5) { p.z += 0.13; p.xz = r2(turn * (1.0 - air)) * p.xz; p.z -= 0.13; p.y += bob * 0.2; if (aP > 3.5) p *= 1.0; } // the head follows you
      float beat = sin(uT * (17.0 + 5.0 * seed.y) + seed.x * 30.0), glide = smoothstep(3.5, 6.5, t) * step(0.4, fract(uT * 0.35 + seed.x));
      if (aP > 0.5 && aP < 2.5) { float s = aP < 1.5 ? -1.0 : 1.0, x = abs(p.x) - 0.04, a = mix(mix(0.25, 0.95, beat * 0.5 + 0.5) - 0.35 + 0.25 * beat, 0.12, glide), b = a - 0.5 * (1.0 - glide) * cos(uT * (17.0 + 5.0 * seed.y) + seed.x * 30.0);
        vec3 f = vec3(s * (0.04 + min(x, 0.26) * cos(a) + max(0.0, x - 0.26) * cos(b)), 0.2 + min(x, 0.26) * sin(a) + max(0.0, x - 0.26) * sin(b), p.z);
        vec3 rest = vec3(s * (0.075 + 0.02 * sin(p.z * 9.0)), 0.20 - x * 0.12 - max(0.0, p.z) * 0.3, 0.02 + p.z * 0.5 + x * 0.5); p = mix(rest, f, air); }
      p *= 1.15; p.y -= 0.10;
      // up in a clap of wings and away over the roofs. The ones from the gate stay: they make for the tower and circle it, across the moon, for as long as you are outside
      bool over = at.w > 0.5 && seed.y < 0.55; float w = (seed.x - 0.5) * 1.1; // half of those on the drive come low over your heads
      vec3 now = way(t, home, over), v = way(t + 0.05, home, over) - now; float ring = at.w < 0.5 ? smoothstep(1.2, 4.2, t) : 0.0;
      float face = mix(home, atan(-v.x, -v.z), air), pitch = 0.55 * air * exp(-t * 0.35), roll = mix(w * air * sin(t * 1.4 + seed.y * 5.0), 0.45 + 0.2 * sin(t * 0.9 + seed.y * 6.0), ring); p *= 1.0 + ring;
      p.xy = r2(roll) * p.xy; p.yz = r2(pitch) * p.yz; p.xz = r2(-face) * p.xz;
      vec3 q = p + (t > 0.0 ? now : perch); vW = q; vC = aP > 3.5 ? vec3(0.9, 0.95, 1.1) : vec3(0.004, 0.005, 0.010) + vec3(0.006, 0.010, 0.022) * max(0.0, position.y * 3.0 - 0.35); if (aP < 3.5) vC += air * (1.0 - 0.9 * smoothstep(0.2, 0.7, ring)) * (vec3(0.028, 0.046, 0.095) * (aP > 0.5 && aP < 2.5 ? 1.5 : 0.7) + vec3(0.10, 0.045, 0.012) * smoothstep(5.0, 1.0, distance(q.xz, vec2(0.0, 23.0)) * 0.5 + max(0.0, q.y - 3.0))); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`,
  fragmentShader: `uniform float uFlash; varying vec3 vC; varying vec3 vW; void main(){ vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); float rim = max(0.0, dot(n, normalize(vec3(-0.42, 0.62, -0.66)))); gl_FragColor = vec4(vC + vec3(0.030, 0.052, 0.105) * rim * rim * rim + uFlash * 0.05, 1.0); }` });

/** Light lying on the snow round every lantern: one drawn thing. aL.w = which lantern. */
function pools(list, lit) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(p => [p[0], 0.03, p[2], 0])), 4)); g.setAttribute('lit', lit); g.instanceCount = list.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uT: shared.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `attribute vec4 at; attribute float lit; varying vec2 vP; varying vec2 vX; varying float vL; void main(){ vL = lit; vP = position.xz * 2.9; vec3 p = at.xyz + vec3(vP.x, 0.0, vP.y); vX = p.xz; gl_Position = lit < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uT; varying vec2 vP; varying vec2 vX; varying float vL; void main(){ float d = length(vP), a = atan(vP.y, vP.x); float k = 1.0 / (0.55 + d * d * 1.35) * smoothstep(2.9, 1.2, d);
      float bars = 1.0 - 0.45 * smoothstep(0.90, 1.0, abs(cos(a * 2.0 + 0.6 + 0.03 * sin(uT * 1.7)))) * smoothstep(0.12, 0.5, d); // the four posts of the lantern throw their shadows
      float grain = 0.88 + 0.12 * sin(vX.x * 7.0 + sin(vX.y * 5.0) * 1.7) * sin(vX.y * 9.0 + vX.x * 2.0);
      gl_FragColor = vec4(vec3(1.0, 0.50, 0.17) * k * bars * grain * vL * 0.62, 1.0); }` }));
  m.frustumCulled = false; m.renderOrder = 6; return m;
}

export default {
  yd_lanterns(P) {
    const iron = { color: [0.42, 0.44, 0.56] }, list = LANTERNS.flatMap(([z, w, h], i) => [-1, 1].map(s => [s * w + 0.06 * Math.sin(i * 3 + s), h, z + s * 0.22, s, i])), lit = new THREE.InstancedBufferAttribute(new Float32Array(list.length), 1).setUsage(THREE.DynamicDrawUsage), glass = [];
    inWorld(P, B => list.forEach(([x, h, z, s, i], n) => {
      const hx = x - s * 0.30, top = h - 0.02, o = 0.03 * Math.sin(n * 2.3); // a shepherd's crook, no two alike, bowing over the path
      B.tube('iron', [[x + s * 0.03, -0.1, z, 0.02], [x + o, h * 0.4, z, 0.018], [x - o, h * 0.82, z, 0.017], [x - s * 0.02, h + 0.12, z, 0.016], [x - s * 0.12, h + 0.26, z, 0.015], [x - s * 0.25, h + 0.24, z, 0.013], [hx, h + 0.1, z, 0.011], [x - s * 0.24, h + 0.04, z, 0.007]], 5, iron); B.tube('iron', [[x + s * 0.1, h * 0.62, z, 0.004], [x + s * 0.05, h * 0.7, z, 0.012], [x, h * 0.62, z, 0.012]], 4, iron);
      drift(B, x, -0.02, z, 0.6, 0.5, 0.13, { nu: 9, nv: 3 });
      const y = top - 0.02; B.tube('iron', [[hx, h + 0.12, z, 0.005], [hx, y + 0.0, z, 0.005]], 3, iron); // chain
      B.lathe('brass', hx, y - 0.36, z, [[0.0, -0.03], [0.05, -0.02], [0.105, 0], [0.105, 0.025], [0.08, 0.035]], 6, { color: [0.6, 0.55, 0.5] }); B.lathe('brass', hx, y - 0.12, z, [[0.13, 0], [0.12, 0.02], [0.055, 0.09], [0.05, 0.12], [0, 0.135]], 6, { color: [0.6, 0.55, 0.5] }); B.pillow('snow', hx, y - 0.045, z, 0.17, 0.05, 0.17, { e: 0.9, nu: 8, nv: 4 });
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.78; B.tube('brass', [[hx + Math.sin(a) * 0.088, y - 0.33, z + Math.cos(a) * 0.088, 0.008], [hx + Math.sin(a) * 0.105, y - 0.12, z + Math.cos(a) * 0.105, 0.008]], 3, { color: [0.5, 0.45, 0.42] }); }
      glass.push([n, hx, y - 0.23, z, P.part('glass' + n, [hx, y - 0.23, z], b => b.lathe('glowA', 0, -0.1, 0, [[0.074, 0], [0.09, 0.2]], 6, { color: p => { const k = 0.35 + 0.9 * Math.exp(-(((p[1] + 0.03) / 0.07) ** 2)); return [2.2 * k, 1.15 * k, 0.38 * k]; } }))]);
    }));
    const pool = pools(glass.map(g => [g[1], 0, g[3]]), lit); P.stage(pool);
    const on = list.map(() => 0), wake = list.map(() => 0);
    P.update(S => {
      let z = 99; for (const p of Object.values(S.players)) if (p.st !== 'away' && Math.abs(p.x) < 14) z = Math.min(z, p.z);
      const film = S.lanterns !== undefined ? S.lanterns * (LANTERNS.length + 0.001) : null, off = S.light?.('yard') === 'dawn' || S.flags.morning;
      list.forEach(([, , , s, i], n) => {
        const want = off ? 0 : film !== null ? +(film > i + (s > 0 ? 0.25 : 0)) : S.cine || S.menu ? 0 : +(z < LANTERNS[i][0] + AHEAD);
        if (want && !off && film === null || film !== null) wake[n] = want ? wake[n] + S.dt : 0; else if (off) wake[n] = 0; else if (wake[n]) wake[n] += S.dt; // once lit it stays lit
        const t = wake[n] - (film === null ? (s > 0 ? 0.55 : 0.12) : 0), to = S.snap && want ? 1 : t <= 0 ? 0 : t < 0.12 ? 0.5 : t < 0.24 ? 0.12 : t < 0.5 ? 1.35 : 1; // it catches, nearly dies, flares, burns
        on[n] = S.snap ? to : on[n] + (to - on[n]) * Math.min(1, S.dt * 14); if (S.snap && want) wake[n] = 9;
        const f = on[n] * (S.reduceFlash ? 1 : 0.93 + 0.05 * Math.sin(S.t * 7.3 + n * 2.1) + 0.03 * Math.sin(S.t * 13.1 + n)), [, x, y, zz, g] = glass[n]; lit.array[n] = f; g.tint(Math.max(f, 0.012), Math.max(f, 0.016), Math.max(f, 0.05));
        if (f > 0.02) { S.glow(x, y, zz, 1.15, 0.42 * f, 0.20 * f, 0.055 * f); S.hint(x, y + 0.05, zz, 0xff9a45, 3.2 * f, 4.6); }
        if (!S.snap && want && t > 0 && t <= S.dt) { S.sfx('lantern_catch', x, y, zz, { rate: 1 - i * 0.055 + (s > 0 ? 0.03 : 0), vol: film !== null ? 0.6 : 1 }); for (let k = 0; k < 5; k++) S.emit(x, y, zz, { vx: (Math.random() - 0.5) * 0.5, vy: 0.5 + Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.5, life: 0.7, size: 0.03, grow: 0, alpha: 0.9, color: [2.2, 1.0, 0.3] }); }
      }); lit.needsUpdate = true;
    });
  },

  /** Crows on the gate, the walls and the porch. Their heads follow you. The slam of the gate sends the first ones up, your boots on the drive the rest. */
  yd_crows(P) {
    const go = new THREE.Vector2(0, 0), m = new THREE.Mesh(crowGeometry(PERCH.length), crowMaterial({ value: go })); m.frustumCulled = false; P.stage(m);
    P.update(S => {
      const past = S.flags.morning || !/^a0_/.test(S.state.step || 'a0_') && !S.cine && !S.menu; let z = 99; for (const p of Object.values(S.players)) if (p.st !== 'away') z = Math.min(z, p.z);
      const a = S.flags.gate_shut, b = !S.cine && !S.menu && z < 27.6; m.visible = !past;
      if (S.snap) { go.x = a ? 99 : 0; go.y = b ? 99 : 0; } else { if (m.visible && a && !go.x) S.sfx('crows_up', 0, 4.5, 36, { vol: 0.55 }); if (m.visible && b && !go.y) S.sfx('crows_up', 0, 4.5, 20); go.x = a ? go.x + S.dt : 0; go.y = b || go.y ? go.y + S.dt : 0; }
    });
  },
};
