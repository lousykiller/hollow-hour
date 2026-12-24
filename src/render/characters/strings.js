// STRINGS. Everybody bound by a promise hangs from fine threads that rise into the dark: the residents, the Hush, Pip, the Keeper.
// You only see them where a torch falls on them. When a promise is let go the threads go slack, fall, and lie on the floor.
// One draw call for the whole house: a strip of eleven points per thread, moved in the vertex shader.
import * as THREE from 'three';
import { clamp, smooth } from './core.js';

const MAX = 72, N = 14, TAU = Math.PI * 2, FALL = 26; // threads, points along each, seconds until the fallen ones have faded
const JOINTS = ['haL', 'haR', 'elL', 'elR', 'head', 'shL', 'shR'];
/** which joints each of them hangs by. Latch has his rods at the wrists already; Pip is small and has only one. */
export const HUNG = { hush: ['haL', 'haR', 'elL', 'elR', 'head'], suet: ['haL', 'haR', 'elL', 'elR', 'pot'], nettle: ['haL', 'haR', 'elL', 'elR', 'head'], latch: ['elL', 'elR', 'head'], thorne: ['haL', 'haR', 'elL', 'elR', 'head'], keeper: ['shL', 'shR', 'head', 'bellL', 'bellR'], pip: ['chest'], onemore: ['haL', 'haR', 'elL', 'elR', 'head'], player: ['haL', 'haR', 'elL', 'elR', 'neck'] };

export function createStrings(scene) {
  const g = new THREE.InstancedBufferGeometry(), P = new Float32Array(N * 2 * 3), I = [];
  for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) { P[(i * 2 + k) * 3] = i / (N - 1); P[(i * 2 + k) * 3 + 1] = k ? 1 : -1; if (i < N - 1 && !k) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I);
  const A = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3), B = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3), C = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); // C: seconds since it was let go (-1: taut), seed, floor, strength
  for (const a of [A, B, C]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', A); g.setAttribute('iB', B); g.setAttribute('iC', C);
  const u = { uT: { value: 0 }, uRes: { value: new THREE.Vector2(844, 390) }, uTp: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uTd: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(0, 0, -1)) } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 iA, iB; attribute vec4 iC; uniform float uT; uniform vec2 uRes; uniform vec4 uTp[4]; uniform vec3 uTd[4]; varying float vL, vS, vK;
      vec3 at(float v){ float t = max(iC.x, 0.0), s = iC.y; vec3 p = mix(iA, iB, v);
        p.xz += vec2(sin(uT*0.9 + s*9.0 + v*3.0), cos(uT*0.7 + s*5.0 + v*2.0)) * 0.018 * sin(v*3.14159);   // they are never quite still
        if (iC.x >= 0.0) { float k = smoothstep(0.0, 1.1, t), a = s*6.283; p.y = max(iC.z + 0.012, p.y - (4.9*t*t + 0.35*sin(t*7.0 + v*9.0)*exp(-t*1.5)) * smoothstep(0.0, 0.2, v)); vec2 o = vec2(cos(a), sin(a)); p.xz = mix(p.xz, iA.xz + o*(0.12 + 0.5*v) + 0.17*vec2(sin(v*13.0 + a), cos(v*11.0 + a)), k*smoothstep(0.0, 0.25, v)); }
        return p; }
      void main(){ float v = position.x; vec3 p = at(v), q = at(min(v + 0.04, 1.0)), r = at(max(v - 0.04, 0.0));
        vec4 c = projectionMatrix*viewMatrix*vec4(p, 1.0), d = projectionMatrix*viewMatrix*vec4(q, 1.0), e = projectionMatrix*viewMatrix*vec4(r, 1.0);
        vec2 dir = (d.xy/max(d.w, 0.05) - e.xy/max(e.w, 0.05))*uRes; vec2 n = normalize(vec2(-dir.y, dir.x) + 1e-5);
        float own = step(2.0, iC.w), px = clamp(4.2/max(c.w, 0.4), 0.75, 1.9)*max(1.0, uRes.y/800.0)*(1.0 + own*1.1); c.xy += n*position.y*px/uRes*c.w; vS = position.y;
        float L = 0.0; for (int i = 0; i < 4; i++) { vec3 w = p - uTp[i].xyz; float l = length(w); L = max(L, uTp[i].w * smoothstep(0.80, 0.965, dot(w/max(l, 0.01), uTd[i])) * smoothstep(17.0, 3.0, l)); }
        L = max(L, own*(iC.w - 2.0));   // the ones they pull by hand can be seen without a torch
        float shine = 0.55 + 0.45*pow(0.5 + 0.5*sin(v*34.0 - uT*1.1 + iC.y*20.0), 6.0);
        vL = L * shine * mix(iC.w, 1.0, own) * (iC.x < 0.0 ? smoothstep(1.0, 0.45, v) : smoothstep(${FALL.toFixed(1)}, ${(FALL - 8).toFixed(1)}, iC.x)); vK = v; gl_Position = c; }`,
    fragmentShader: `varying float vL, vS, vK; void main(){ float a = vL * smoothstep(1.0, 0.35, abs(vS)); if (a < 0.012) discard; gl_FragColor = vec4(vec3(0.86, 0.91, 1.0)*(0.55 + 0.75*vL), a*0.72); }` });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.name = 'strings'; mesh.visible = false; scene.add(mesh);
  const v = new THREE.Vector3(), cut = new Map(); let n = 0, T = 0, now = 0;
  return {
    mesh,
    /** torches: [{x,y,z,yaw,pitch}], yours first */
    begin(dt, torches, width, height) { T += dt; now = T; n = 0; u.uT.value = T; u.uRes.value.set(width || 844, height || 390); for (let i = 0; i < 4; i++) { const t = torches[i]; if (!t) { u.uTp.value[i].w = 0; continue; } const c = Math.cos(t.pitch || 0); u.uTp.value[i].set(t.x, t.y, t.z, 1); u.uTd.value[i].set(-Math.sin(t.yaw) * c, Math.sin(t.pitch || 0), -Math.cos(t.yaw) * c); } },
    /** once per hanging character and frame, after its pose. loose: their promise has been let go. up: where the threads go, metres above */
    add(c, id, kind, { loose = false, floor = 0, up = 7, k = 1, to = null } = {}) {
      const J = HUNG[kind], by = c.rig?.by; if (!J || !by) return;
      let t = -1; if (loose) { const q = cut.get(id); if (q === undefined) { cut.set(id, null); return; } if (q === null) return; if (q.hung) { q.hung = 0; q.at = now; } t = now - q.at; if (t > FALL) { cut.set(id, null); return; } } else { const q = cut.get(id); if (q) q.hung = 1; else cut.set(id, { hung: 1, at: 0 }); }
      for (let i = 0; i < J.length && n < MAX; i++) { const b = by[J[i]] || by[J[i].replace('pot', 'head')]; if (!b) continue; b.getWorldPosition(v); if (J[i] === 'head' || J[i] === 'pot') v.y += 0.12; const s = ((i * 0.37 + id.length * 0.13 + id.charCodeAt(id.length - 1) * 0.071) % 1); A.setXYZ(n, v.x, v.y, v.z); const x = to ? to.x : c.root.position.x, z = to ? to.z : c.root.position.z, m = to ? 0.82 : 0.35; B.setXYZ(n, v.x + (x - v.x) * m, (to ? to.y : v.y + up), v.z + (z - v.z) * m); C.setXYZW(n, t, s, floor, k); n++; }
    },
    /** one more thread, from a up to b, that shows by itself: glow 0 to 1. fell: seconds since it was pulled down, or -1 */
    line(ax, ay, az, bx, by, bz, { glow = 1, seed = 0, floor = 0, fell = -1 } = {}) { if (n >= MAX || fell > FALL) return; A.setXYZ(n, ax, ay, az); B.setXYZ(n, bx, by, bz); C.setXYZW(n, fell, seed, floor, 2 + glow); n++; },
    end() { g.instanceCount = n; mesh.visible = n > 0; if (n) for (const a of [A, B, C]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } },
    clear() { cut.clear(); n = 0; mesh.visible = false; }, get count() { return n; }, dispose() { g.dispose(); mat.dispose(); mesh.removeFromParent(); },
  };
}
