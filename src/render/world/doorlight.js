// Light under the doors, so the house itself says where you can go.
//  - A door you can open spills cool light on the floor and through its keyhole, and a thread of it round the frame. A locked one is dark. The way forward is warm and brighter.
//  - Whoever stands behind it blocks the light: two feet. A friend, or not. In a restless house (state.shift) there are sometimes feet with nobody above them.
//  - The Hush takes this light like any other (hhGloom). One draw for the whole house.
import * as THREE from 'three';
import { shared, DARK, MAX_ROOMS } from './materials.js';
import { darkV } from './dark/glsl.js';

const COOL = [0.2, 0.36, 0.86], WARM = [1.7, 0.92, 0.3], REACH = 1.5, FAR = 5.2; // metres of light on the floor: any door, and the way forward

export function createDoorLight(scene, doors, index, ROOMS) {
  const list = []; // two faces for each door leaf
  for (const o of Object.values(doors)) { if (!o.leaf || o.def.kind === 'bookcase') continue; const d = o.def;
    for (const s of [-1, 1]) { const nx = d.axis === 'z' ? s : 0, nz = d.axis === 'z' ? 0 : s, inA = (r => d.x + nx * 0.5 > r.b[0] && d.x + nx * 0.5 < r.b[2] && d.z + nz * 0.5 > r.b[1] && d.z + nz * 0.5 < r.b[3])(ROOMS[d.a]);
      list.push({ o, d, nx, nz, room: inA ? d.a : d.b, other: inA ? d.b : d.a, lit: [0, 0, 0], feet: 9, r: REACH }); } }
  const n = list.length, g = new THREE.InstancedBufferGeometry(); g.setIndex([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7]);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0, -1, 0, 1, 1, 0, 1, -1, 1, 1, 1, 1, 1]), 3)); // z 0: on the floor, z 1: on the door
  const put = (name, size, f) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size); list.forEach((q, i) => a.set(f(q), i * size)); g.setAttribute(name, a); return a; };
  put('iPos', 4, q => [q.d.x, q.d.y, q.d.z, index[q.room]]); put('iDir', 4, q => [q.nx, q.nz, q.d.w, q.d.h]); put('iKey', 1, q => [/double|clock/.test(q.d.kind) ? 9 : (q.d.axis === 'z' ? -q.nx : q.nz) * (q.d.w / 2 - 0.13)]);
  const iC = put('iC', 4, () => [0, 0, 0, 9]); iC.setUsage(THREE.DynamicDrawUsage); const iR = put('iR', 1, () => [REACH]); iR.setUsage(THREE.DynamicDrawUsage); g.instanceCount = n;
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...DARK }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: `${darkV(MAX_ROOMS)}attribute vec4 iPos, iDir, iC; attribute float iKey, iR; varying vec3 vQ, vC; varying float vF, vH, vKey, vR;
      void main(){ vec3 nrm = vec3(iDir.x, 0.0, iDir.y), side = vec3(iDir.y, 0.0, -iDir.x); float hw = iDir.z * 0.5; vec3 p = iPos.xyz; vC = iC.rgb * hhGloom(iPos.xyz + nrm * 0.5); vF = iC.a; vH = hw; vKey = iKey; vR = iR;
        if (position.z < 0.5) { float w = hw + position.y * iR * 0.5; p += side * position.x * w + nrm * (0.05 + position.y * iR) + vec3(0.0, 0.012, 0.0); vQ = vec3(position.x * w, position.y, 0.0); }
        else { p += side * position.x * hw + nrm * 0.075 + vec3(0.0, position.y * iDir.w, 0.0); vQ = vec3(position.x * hw, position.y * iDir.w, 1.0); vR = iDir.w; }
        gl_Position = dot(vC, vec3(1.0)) < 0.003 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying vec3 vQ, vC; varying float vF, vH, vKey, vR; float feet(float x, float soft){ return vF > 5.0 ? 1.0 : 1.0 - 0.94 * (smoothstep(0.065 + soft, 0.045 - soft * 0.3, abs(x - vF - 0.12)) + smoothstep(0.065 + soft, 0.045 - soft * 0.3, abs(x - vF + 0.12))); }
      void main(){ float a; if (vQ.z < 0.5) { float m = vQ.y * vR, x = vQ.x / (vH + m * 0.5) * vH, e = smoothstep(vH, vH - 0.12 - 0.5 * vQ.y, abs(x)); a = e * (0.75 * exp(-m * 9.3) + 0.34 * pow(1.0 - vQ.y, 2.2)) * feet(x, 0.02 + min(m, 2.5) * 0.05); } // fans out from the gap
        else { float gap = smoothstep(0.045, 0.02, vQ.y) * 2.4 * feet(vQ.x, 0.01), kx = vKey < 5.0 ? abs(vQ.x - vKey) : abs(abs(vQ.x) - 0.13), ky = vQ.y - 1.0; // the crack and the keyhole
          float hole = max(smoothstep(0.020, 0.012, length(vec2(kx, ky))), smoothstep(0.012, 0.006, kx - 0.006 * smoothstep(0.0, -0.05, ky)) * step(-0.055, ky) * step(ky, 0.0)); a = gap * smoothstep(vH, vH - 0.03, abs(vQ.x)) + hole * 2.2 + 0.25 * exp(-(kx * kx + ky * ky) * 160.0);
          float rim = min(vH - abs(vQ.x), vR - vQ.y); a += (0.55 * smoothstep(0.035, 0.012, rim) + 0.09 * exp(-rim * 14.0)) * (1.0 - 0.35 * vQ.y / vR); } // and a thread of it round the frame, so a door you can open has a shape in the dark
        if (a < 0.004) discard; gl_FragColor = vec4(vC * a, 1.0); }` }));
  mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.name = 'doorlight'; scene.add(mesh);
  const hash = v => { const s = Math.sin(v * 127.1) * 43758.5; return s - Math.floor(s); };
  /** Where feet stand behind a door face, in metres along it, or 9 for nobody. */
  function feetAt(q, bodies, me, t, shift) {
    const { d, nx, nz } = q; let best = 9, near = 1.5;
    for (const b of bodies) { if (b === me || b.x === undefined || b.vis === false || b.vis === 0 || Math.abs((b.y || 0) - d.y) > 1) continue; const dx = b.x - d.x, dz = b.z - d.z, back = -(dx * nx + dz * nz), along = dx * nz - dz * nx; if (back > 0 && back < near && Math.abs(along) < d.w / 2 + 0.1) { near = back; best = along; } }
    if (best < 9 || shift < 2) return best;
    const i = list.indexOf(q) >> 1, k = t / 47 + hash(i + 3) * 9, w = Math.floor(k), s = (k - w) * 47; // nobody is there. They step up, stand, and go
    if (hash(w * 13.7 + i) > 0.3 || s > 9 || Math.hypot(me.x - d.x, me.z - d.z) < 2.6) return 9; const e = Math.min(1, s / 1.6), out = Math.max(0, (s - 7) / 2); return (hash(w + i) - 0.5) * 0.4 + (1 - e * (2 - e)) * -1.6 + out * out * 1.8;
  }
  return { mesh, list,
    /** way: the door the players should take next: its id, a list of ids, or a spot { x, y, z } in the doorway. */
    update(dt, { state, me, way, snap, dawn, visible }) {
      const spot = way?.x !== undefined, ways = !way ? [] : spot ? list.filter(q => Math.abs(q.d.y - way.y) < 2.8 && Math.hypot(q.d.x - way.x, q.d.z - way.z) < 1).map(q => q.d.id) : [].concat(way), bodies = [...Object.values(state.players || {}), ...Object.values(state.foes || {}), ...Object.values(state.npcs || {})]; let any = false;
      list.forEach((q, i) => {
        const { d, o } = q, s = state.doors?.[d.id], go = ways.includes(d.id), shut = 1 - Math.min(1, o.open * 6), can = s && !s.locked, on = shut * (dawn(q.room) ? 0 : go ? 1.05 + 0.2 * Math.sin(shared.uTime.value * 1.9) : can ? 0.75 : 0), c = go ? WARM : COOL, k = snap ? 1 : Math.min(1, dt * 3);
        for (let j = 0; j < 3; j++) q.lit[j] += (c[j] * on - q.lit[j]) * k;
        q.r += ((go ? FAR : REACH) - q.r) * k; iR.array[i] = q.r;
        const see = visible.has(q.room); any ||= see && q.lit[2] > 0.01; q.feet = see && on > 0 ? feetAt(q, bodies, me, shared.uTime.value, state.shift?.[q.room] || 0) : 9;
        iC.array.set(see ? q.lit : [0, 0, 0], i * 4); iC.array[i * 4 + 3] = Math.abs(q.feet) > d.w / 2 + 0.2 ? 9 : q.feet;
      });
      iC.needsUpdate = iR.needsUpdate = true; mesh.visible = any;
    },
  };
}
