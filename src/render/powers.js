// The picture of what only one of the four can do (rules: shared/powers.js, sim/features/powers.js).
//   Milo: small bare damp footprints that somebody is making right now, a few steps ahead of him. Only his phone draws them, and only his flashlight shows them. In the maze a dog has been there instead.
//   Sage: things worth reading or taking glint from across the room, on her phone only.
//   Everybody: the small things they can throw, and the line and the ring while they aim.
//   Dex:  the heavy things: where they stand, in his arms, in the air, and in pieces.
import * as THREE from 'three';
import { HEAVY, SMALL, POWER, heavyOf, flight, lead, mouthOf, aimed } from '../shared/powers.js';
import { ANCHORS } from '../shared/anchors.js';
import { RAMPS } from '../shared/mapdata.js';
import { NOTE_AT } from '../sim/features/items.js';
import { nextDoor } from './world/dark/guide.js';
import { Builder, loft, blob, torus, tube, V, bodyMaterial, cached } from './characters/core.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const MARBLE = { color: '#a39c8c', tile: 'glaze', rough: 0.42 }, STONE = { color: '#8f938e', tile: 'plain', rough: 0.95 }, IRON = { color: '#3b3d44', tile: 'brushed', metal: 0.7, rough: 0.5 }, BRASS = { color: '#b98a3c', tile: 'brushed', metal: 0.85, rough: 0.32 };
const MAKE = {
  bust(b) { // a gentleman with a very high opinion of himself
    b.add(loft([{ y: 0, rx: 0.12 }, { y: 0.025, rx: 0.125 }, { y: 0.045, rx: 0.07 }, { y: 0.07, rx: 0.06 }], { seg: 18 }), MARBLE); b.add(blob(0.18, 0.085, 0.1, { w: 18, h: 10, deform: p => [p[0], p[1] * (1 - 0.35 * Math.abs(p[0]) / 0.18), p[2]] }), { ...MARBLE, p: [0, 0.135, 0] });
    b.add(loft([{ y: 0.17, rx: 0.062 }, { y: 0.23, rx: 0.05 }], { seg: 12 }), MARBLE); b.add(blob(0.083, 0.115, 0.098, { w: 18, h: 14, deform: p => { const j = clamp((-p[1] - 0.02) / 0.09, 0, 1); return [p[0] * (1 - 0.32 * j), p[1], p[2]]; } }), { ...MARBLE, p: [0, 0.315, -0.01] });
    b.add(blob(0.015, 0.032, 0.026, { w: 8, h: 8 }), { ...MARBLE, p: [0, 0.312, -0.108], r: [0.2, 0, 0] }); for (const s of [-1, 1]) { b.add(blob(0.022, 0.012, 0.012, { w: 8, h: 6 }), { ...MARBLE, color: '#6f6a5e', p: [s * 0.034, 0.333, -0.092] }); b.add(blob(0.03, 0.009, 0.014, { w: 8, h: 5 }), { ...MARBLE, p: [s * 0.034, 0.353, -0.096], r: [0, 0, s * 0.18] }); b.add(blob(0.034, 0.011, 0.015, { w: 9, h: 6 }), { ...MARBLE, color: '#8f8877', p: [s * 0.026, 0.277, -0.094], r: [0, 0, -s * 0.35] }); b.add(blob(0.012, 0.026, 0.018, { w: 7, h: 6 }), { ...MARBLE, p: [s * 0.083, 0.315, 0] }); }
    for (let i = 0; i < 15; i++) { const a = i * 2.4, e = 0.35 + (i / 15) * 1.1; b.add(blob(0.034, 0.028, 0.034, { w: 8, h: 6 }), { ...MARBLE, color: '#948d7d', p: [Math.sin(a) * Math.cos(e) * 0.082, 0.335 + Math.sin(e) * 0.09, Math.cos(a) * Math.cos(e) * 0.085 + 0.022] }); }
  },
  urn(b) {
    b.add(loft([{ y: 0, rx: 0.12 }, { y: 0.03, rx: 0.12 }, { y: 0.05, rx: 0.06 }, { y: 0.085, rx: 0.055 }, { y: 0.13, rx: 0.13 }, { y: 0.21, rx: 0.175 }, { y: 0.29, rx: 0.165 }, { y: 0.34, rx: 0.12 }, { y: 0.365, rx: 0.125 }, { y: 0.39, rx: 0.165 }, { y: 0.4, rx: 0.13 }], { seg: 22 }), STONE);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.add(blob(0.018, 0.055, 0.012, { w: 6, h: 8 }), { ...STONE, color: '#a3a79f', p: [Math.sin(a) * 0.158, 0.185, Math.cos(a) * 0.158], r: [-0.45 * Math.cos(a), 0, 0.45 * Math.sin(a)] }); } for (const s of [-1, 1]) b.add(torus(0.055, 0.015, 14, 7), { ...STONE, p: [s * 0.18, 0.3, 0] }); b.add(blob(0.06, 0.012, 0.05, { w: 9, h: 5 }), { ...STONE, color: '#52613f', p: [0.09, 0.23, -0.14], r: [0.9, 0.5, 0.3] });
  },
  pot(b) {
    b.add(loft([{ y: 0.02, rx: 0.12 }, { y: 0.06, rx: 0.175 }, { y: 0.15, rx: 0.2 }, { y: 0.25, rx: 0.175 }, { y: 0.285, rx: 0.17 }, { y: 0.3, rx: 0.192 }, { y: 0.315, rx: 0.185 }], { seg: 24, capB: false }), IRON); b.add(loft([{ y: 0.302, rx: 0.186 }, { y: 0.33, rx: 0.14 }, { y: 0.35, rx: 0.03 }], { seg: 22 }), { ...IRON, color: '#4a4d55', p: [0.012, 0, 0], r: [0.03, 0, -0.05] }); b.add(blob(0.026, 0.022, 0.026, { w: 10, h: 7 }), { ...BRASS, p: [0.03, 0.368, 0] });
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; b.add(blob(0.022, 0.035, 0.022, { w: 7, h: 6 }), { ...IRON, p: [Math.sin(a) * 0.115, 0.025, Math.cos(a) * 0.115] }); } for (const s of [-1, 1]) b.add(torus(0.045, 0.013, 14, 7), { ...IRON, p: [s * 0.208, 0.2, 0] });
  },
  weight(b) { // it fell off the great clock, and nobody has dared to hang it up again
    b.add(loft([{ y: 0, rx: 0.1 }, { y: 0.015, rx: 0.125 }, { y: 0.03, rx: 0.115 }, { y: 0.29, rx: 0.115 }, { y: 0.305, rx: 0.125 }, { y: 0.325, rx: 0.1 }, { y: 0.36, rx: 0.03 }], { seg: 22 }), BRASS); for (const y of [0.075, 0.245]) b.add(torus(0.118, 0.009, 24, 6), { ...BRASS, color: '#dcb25c', p: [0, y, 0], r: [Math.PI / 2, 0, 0] }); b.add(torus(0.04, 0.012, 16, 7), { ...IRON, p: [0, 0.395, 0] });
  },
  // small enough for one hand. Each lies the way it was dropped
  book(b) { const P = { color: '#d8cba8', tile: 'plain', rough: 0.95 }, C = { color: '#7a2f2a', tile: 'leather', rough: 0.7 }; b.add(blob(0.1, 0.02, 0.135, { e1: 8, e2: 8, w: 24, h: 8 }), { ...P, p: [0.004, 0.026, 0] }); for (const y of [0.005, 0.048]) b.add(blob(0.108, 0.005, 0.145, { e1: 8, e2: 8, w: 24, h: 6 }), { ...C, p: [0, y, 0] }); b.add(blob(0.008, 0.027, 0.145, { e1: 5, e2: 6, w: 12, h: 8 }), { ...C, p: [-0.104, 0.026, 0] }); for (const z of [-0.08, 0.08]) b.add(blob(0.01, 0.028, 0.006, { e1: 5, e2: 5, w: 10, h: 6 }), { ...BRASS, p: [-0.105, 0.026, z] }); },
  cup(b) { const C = { color: '#dfe3e6', tile: 'glaze', rough: 0.25 }, B = { ...C, color: '#4f74a8' }; b.add(loft([{ y: 0.004, rx: 0.028 }, { y: 0.012, rx: 0.026 }, { y: 0.03, rx: 0.045 }, { y: 0.075, rx: 0.054 }, { y: 0.095, rx: 0.06 }, { y: 0.094, rx: 0.056 }, { y: 0.03, rx: 0.04 }, { y: 0.02, rx: 0.004 }], { seg: 20, capB: false }), C); b.add(torus(0.0585, 0.003, 20, 6), { ...B, p: [0, 0.094, 0], r: [Math.PI / 2, 0, 0] }); b.add(torus(0.05, 0.003, 20, 6), { ...B, p: [0, 0.052, 0], r: [Math.PI / 2, 0, 0] }); b.add(torus(0.024, 0.006, 14, 6), { ...C, p: [0.07, 0.054, 0] }); },
  tin(b) { const G = { color: '#2f6b57', tile: 'brushed', metal: 0.45, rough: 0.45 }, L = { ...G, color: '#d9b65a' }; b.add(loft([{ y: 0, rx: 0.082 }, { y: 0.006, rx: 0.086 }, { y: 0.1, rx: 0.086 }, { y: 0.104, rx: 0.09 }, { y: 0.13, rx: 0.09 }, { y: 0.136, rx: 0.084 }, { y: 0.138, rx: 0.01 }], { seg: 24 }), G); for (const y of [0.02, 0.09, 0.118]) b.add(torus(0.0885, 0.004, 24, 6), { ...L, p: [0, y, 0], r: [Math.PI / 2, 0, 0] }); },
  ball(b) { const W = { color: '#8d5a33', tile: 'glaze', rough: 0.4 }; b.add(blob(0.062, 0.062, 0.062, { w: 20, h: 14 }), { ...W, p: [0, 0.062, 0] }); b.add(torus(0.0595, 0.006, 24, 6), { ...W, color: '#b3332c', p: [0, 0.062, 0], r: [0.5, 0.3, 0] }); },
  candlestick(b) { const up = { p: [0, 0.055, 0.13], r: [-Math.PI / 2, 0, 0] }; b.add(loft([{ y: 0, rx: 0.052 }, { y: 0.012, rx: 0.055 }, { y: 0.024, rx: 0.03 }, { y: 0.05, rx: 0.013 }, { y: 0.08, rx: 0.024 }, { y: 0.11, rx: 0.012 }, { y: 0.17, rx: 0.015 }, { y: 0.19, rx: 0.036 }, { y: 0.2, rx: 0.036 }, { y: 0.204, rx: 0.018 }, { y: 0.225, rx: 0.018 }], { seg: 18 }), { ...BRASS, ...up }); b.add(loft([{ y: 0.222, rx: 0.0135 }, { y: 0.285, rx: 0.013 }, { y: 0.292, rx: 0.006 }], { seg: 12 }), { color: '#e8dfc6', tile: 'plain', rough: 0.6, ...up }); },
  boot(b) { const L = { color: '#4a3323', tile: 'leather', rough: 0.6 }, S = { color: '#1c1712', tile: 'rubber', rough: 0.9 }; b.add(blob(0.043, 0.012, 0.115, { e1: 4, e2: 2.6, w: 20, h: 6 }), { ...S, p: [0, 0.012, -0.03] }); b.add(blob(0.04, 0.036, 0.075, { e1: 2.4, e2: 2.2, w: 18, h: 12 }), { ...L, p: [0, 0.048, -0.065] }); b.add(loft([{ y: 0.02, rx: 0.041, rz: 0.05 }, { y: 0.08, rx: 0.04, rz: 0.05 }, { y: 0.15, rx: 0.043, rz: 0.048 }, { y: 0.195, rx: 0.048, rz: 0.052 }, { y: 0.193, rx: 0.042, rz: 0.046 }, { y: 0.1, rx: 0.034, rz: 0.04 }], { seg: 18, capB: false }), { ...L, p: [0, 0, 0.035] }); for (let i = 0; i < 4; i++) b.add(tube([V(-0.024, 0.082 + i * 0.025, -0.012 + i * 0.002), V(0, 0.088 + i * 0.025, -0.019 + i * 0.002), V(0.024, 0.082 + i * 0.025, -0.012 + i * 0.002)], 0.0035, { seg: 4, sides: 5 }), { color: '#c9b48a', tile: 'plain', rough: 0.9 }); },
};
const geo = kind => cached('heavy:' + kind, () => { const b = new Builder([['heavy', null, 0, 0, 0]]); MAKE[kind](b); return b.build(); });
const HIGH = { pa_portrait: 2.75 }; // where the thing itself hangs, when its button is lower
const BIT = { bust: 0xd9d2c2, urn: 0x8f938e, pot: 0x3b3d44, weight: 0xb98a3c, book: 0xd8cba8, cup: 0xdfe3e6, tin: 0x2f6b57, ball: 0x8d5a33, candlestick: 0xb98a3c, boot: 0x4a3323 };

const N = 40, STRIDE = 0.44, HOLD = 5.5, GONE = 1.6;
function printMesh() {
  const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', a);
  const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'attribute vec2 aP; varying vec2 vU; varying vec2 vP; void main(){ vU = uv; vP = aP; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
    // uv.y runs from heel (0) to toes (1). A child's bare foot: heel, a narrow waist on the inside, the ball, five toes. Or a paw.
    fragmentShader: `varying vec2 vU; varying vec2 vP; float e(vec2 p, vec2 c, vec2 r){ return smoothstep(1.12, 0.78, length((p - c) / r)); }
      void main(){ vec2 p = vU; float a;
        if (vP.y < 0.5) { a = max(e(p, vec2(0.5, 0.17), vec2(0.17, 0.15)), e(p, vec2(0.58, 0.38), vec2(0.12, 0.24))); a = max(a, e(p, vec2(0.5, 0.62), vec2(0.24, 0.15)));
          a = max(a, e(p, vec2(0.33, 0.87), vec2(0.085, 0.085))); a = max(a, e(p, vec2(0.47, 0.885), vec2(0.055, 0.06))); a = max(a, e(p, vec2(0.58, 0.865), vec2(0.05, 0.055))); a = max(a, e(p, vec2(0.675, 0.835), vec2(0.045, 0.05))); a = max(a, e(p, vec2(0.755, 0.79), vec2(0.04, 0.045))); }
        else { a = max(e(p, vec2(0.5, 0.33), vec2(0.23, 0.18)), max(e(p, vec2(0.2, 0.6), vec2(0.09, 0.13)), e(p, vec2(0.8, 0.6), vec2(0.09, 0.13)))); a = max(a, max(e(p, vec2(0.39, 0.77), vec2(0.09, 0.14)), e(p, vec2(0.61, 0.77), vec2(0.09, 0.14)))); }
        float wet = 0.75 + 0.25 * sin(p.x * 31.0 + p.y * 17.0); vec3 c = vP.y < 0.5 ? mix(vec3(0.03, 0.05, 0.09), vec3(0.62, 0.78, 0.92) * wet, smoothstep(0.35, 0.95, a)) : vec3(0.02, 0.03, 0.07); gl_FragColor = vec4(c, a * vP.x); }` }), N);
  m.count = 0; m.frustumCulled = false; m.renderOrder = 3; m.name = 'powers:prints'; return m;
}

export function createPowers({ scene, rig, fx, renderer }) {
  const mat = bodyMaterial({ side: THREE.DoubleSide }), things = {}, dummy = new THREE.Object3D(), F = new THREE.Vector3(), U = new THREE.Vector3(), R = new THREE.Vector3(), prints = printMesh(); scene.add(prints);
  for (const h of [...Object.values(HEAVY), ...Object.values(SMALL)]) { const m = new THREE.Mesh(geo(h.kind), mat); m.castShadow = true; m.visible = false; m.name = 'powers:' + h.id; m.rotation.order = 'YXZ'; scene.add(m); things[h.id] = { m, h, was: null, t: 0, turn: (h.x * 7.3 + h.z * 3.1) % TAU }; }
  const bits = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.055), new THREE.MeshStandardMaterial({ roughness: 0.8 }), 28), B = Array.from({ length: 28 }, () => ({ life: 0 })); bits.count = 0; bits.frustumCulled = false; bits.castShadow = false; bits.name = 'powers:bits'; scene.add(bits); let nb = 0; const tint = new THREE.Color();
  // ---- Milo
  const steps = []; let walk = null, rest = 0, look = 0, goal = null, side = 1;

  function goalOf(state, me, nav) { // the way there: points on the floor, and whether it is a dog
    if (me.room === 'maze') { // she is not allowed out here. Somebody with four feet has been about
      const o = state.objective; let q = o && o.x !== undefined && o.room === 'maze' && !o.find ? o : null; if (!q) q = Object.values(state.players).filter(p => p !== me && p.st !== 'away' && p.room === 'maze' && Math.hypot(p.x - me.x, p.z - me.z) > 9).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0];
      const path = q && Math.hypot(q.x - me.x, q.z - me.z) > 4 && nav.path(me, { x: q.x, y: 0, z: q.z }, state, { through: () => true }); return path?.length ? { path, paw: 1, speed: 3 } : null;
    }
    const to = lead(state, me); if (!to) return null; const run = to.run, d = run ? null : to.rooms?.includes(me.room) ? null : nextDoor(me, { x: to.x, y: to.y, z: to.z, room: to.room, rooms: to.rooms }, state.doors);
    if (!run && !d && !to.rooms?.includes(me.room)) return null; const foot = d ? { x: d.x, y: d.y, z: d.z } : { x: to.x, y: to.y, z: to.z }; if (Math.hypot(foot.x - me.x, foot.z - me.z) < 1 && !d) return null;
    const path = nav.path(me, foot, state, { through: () => true }); if (!path) return null; const on = [...path];
    if (d && state.doors[d.id]?.open) { const s = d.axis === 'x' ? [0, Math.sign(d.z - me.z) || 1] : [Math.sign(d.x - me.x) || 1, 0], next = d.a === me.room ? d.b : d.a; if (!['glasshouse', 'maze', 'yard', 'tower'].includes(next)) on.push({ x: d.x + s[0] * 1.5, y: d.y, z: d.z + s[1] * 1.5 }); } // she has already gone through
    return { path: on, paw: 0, speed: run ? 5.4 : 2.3 };
  }
  function trail(view, state, me, dt, t, camera, nav) {
    const on = me.char === 'milo' && me.torch && me.st === 'ok' && nav && !view.shot && !view.cine && !state.scene && !state.lobby;
    look -= dt; if (on && look <= 0) { look = 1.1; goal = goalOf(state, me, nav); } if (!on) { goal = null; look = 0; }
    if (goal && !walk && (rest -= dt) <= 0) { // she sets off again from just in front of him
      const L = [...goal.path]; while (L.length > 1 && Math.hypot(L[0].x - me.x, L[0].z - me.z) < 1.4) L.shift(); const pts = [{ x: me.x, y: me.y, z: me.z }, ...L]; walk = { pts, i: 0, x: me.x, z: me.z, gone: 0, next: 1.1, paw: goal.paw, speed: goal.speed };
    }
    if (walk) {
      let left = walk.speed * dt; if (walk.gone < 1.1) left = 1.2; if (!goal) walk = null;
      while (walk && left > 0) {
        const q = walk.pts[walk.i + 1]; if (!q || walk.gone > 10 || Math.hypot(walk.x - me.x, walk.z - me.z) > 10.5) { rest = walk.speed > 4 ? 0.25 : 1.6; walk = null; break; }
        const dx = q.x - walk.x, dz = q.z - walk.z, d = Math.hypot(dx, dz); if (d < 0.02) { walk.i++; continue; } const m = Math.min(left, d, 0.1); walk.x += dx / d * m; walk.z += dz / d * m; walk.gone += m; left -= m;
        if (walk.gone >= walk.next) { walk.next += walk.paw ? 0.3 : STRIDE; side = -side; const yaw = Math.atan2(-dx, -dz), off = walk.paw ? 0.08 : 0.085, x = walk.x + Math.cos(yaw) * off * side, z = walk.z - Math.sin(yaw) * off * side, y = nav.groundAt(x, (q.y ?? me.y) + 0.5, z); if (Number.isFinite(y)) { if (steps.length >= N) steps.shift(); steps.push({ x, z, y: y + (RAMPS.some(r => x >= r.b[0] && x <= r.b[2] && z >= r.b[1] && z <= r.b[3] && y > r.y0 + 0.1 && y < r.y1 - 0.1) ? 0.09 : 0.012), yaw: yaw + side * -0.09, side, paw: walk.paw, t: 0, a: 0 }); } }
      }
    }
    if (!steps.length && !prints.count) return; F.set(0, 0, -1).applyQuaternion(camera.quaternion).setY(0).normalize(); const attr = prints.geometry.attributes.aP; let n = 0;
    for (let i = steps.length - 1; i >= 0; i--) { const s = steps[i]; s.t += dt; if (s.t > HOLD + GONE) steps.splice(i, 1); }
    for (const s of steps) {
      R.set(s.x - camera.position.x, s.y - camera.position.y, s.z - camera.position.z); R.y = 0; const d = R.length(), c = R.dot(F) / (d || 1), lit = on ? smooth(0.72, 0.88, c) * (1 - smooth(9.5, 12, d)) : 0; s.a += (lit - s.a) * Math.min(1, dt * 7);
      const k = s.a * smooth(0, 0.18, s.t) * (1 - smooth(HOLD, HOLD + GONE, s.t)); if (k < 0.01) continue;
      dummy.position.set(s.x, s.y, s.z); dummy.rotation.set(0, s.yaw, 0); dummy.scale.set((s.paw ? 0.15 : 0.19) * s.side, 1, s.paw ? 0.16 : 0.31); dummy.updateMatrix(); prints.setMatrixAt(n, dummy.matrix); attr.setXY(n++, k * (s.paw ? 0.85 : 0.9), s.paw ? 1 : 0);
    }
    prints.count = n; if (n) { prints.instanceMatrix.needsUpdate = true; attr.needsUpdate = true; }
  }
  // ---- Sage
  const G = 8, glints = [], gPos = new THREE.BufferAttribute(new Float32Array(G * 3), 3).setUsage(THREE.DynamicDrawUsage), gA = new THREE.BufferAttribute(new Float32Array(G * 2), 2).setUsage(THREE.DynamicDrawUsage), gGeo = new THREE.BufferGeometry(), gU = { uTime: { value: 0 }, uH: { value: 400 } }; let gt = 0;
  gGeo.setAttribute('position', gPos); gGeo.setAttribute('aG', gA);
  // A slow cold star, like light catching a lens: one flash every two seconds, each in its own time.
  const stars = new THREE.Points(gGeo, new THREE.ShaderMaterial({ uniforms: gU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec2 aG; uniform float uTime; uniform float uH; varying float vA; void main(){ float t = fract(uTime * 0.5 + aG.y); vA = aG.x * smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.1, 0.6, t)); vec4 v = modelViewMatrix * vec4(position, 1.0); v.xyz *= 1.0 - 0.35 / max(1.0, -v.z); gl_PointSize = uH * (0.07 + 0.42 / max(2.0, -v.z)) * (0.55 + 0.45 * vA); gl_Position = projectionMatrix * v; }',
    fragmentShader: 'varying float vA; void main(){ vec2 p = abs(gl_PointCoord - 0.5) * 2.0; float a = max(0.0, 1.0 - (p.x * 11.0 + p.y * 1.05)) + max(0.0, 1.0 - (p.y * 11.0 + p.x * 1.05)) + 0.55 * pow(max(0.0, 1.0 - length(p) * 1.6), 3.0); gl_FragColor = vec4(vec3(1.7, 2.2, 2.7) * a * vA, 1.0); }' }));
  stars.frustumCulled = false; stars.renderOrder = 13; stars.visible = false; stars.name = 'powers:glints'; scene.add(stars);
  function glint(view, state, me, dt, nav, time) {
    if (me.char !== 'sage' || me.st !== 'ok' || state.scene || view.shot) { glints.length = 0; gt = 0; stars.visible = false; return; }
    if ((gt -= dt) <= 0) {
      gt = 0.35; const old = new Map(glints.map(g => [g.key, g])); glints.length = 0;
      const seen = (id, key) => { const a = ANCHORS[id]; if (!a || a.room !== me.room || glints.length >= G) return; const d = Math.hypot(a.x - me.x, a.z - me.z), eye = { x: me.x, y: me.y, z: me.z }; if (d < POWER.glint && d > 1.4 && Math.abs(a.y - me.y) < 3 && (!nav || nav.sees(eye, mouthOf(a, 0.3), state) || nav.sees(eye, mouthOf(a, 0.9), state))) glints.push({ x: a.x, y: a.y + (HIGH[id] ?? a.h ?? 1.1), z: a.z, key, a: old.get(key)?.a ?? 0 }); };
      for (const id in NOTE_AT) if (!state.found?.includes(id)) seen(NOTE_AT[id], id); for (const [id, at] of Object.entries(state.puz?.items || {})) if (!id.startsWith('joke_') && (id !== 'cyl_blank' || state.flags.film_done)) seen(at, id);
    }
    gU.uTime.value = time; gU.uH.value = renderer?.domElement.height || 400; glints.forEach((g, i) => { g.a = Math.min(1, g.a + dt * 1.5); gPos.setXYZ(i, g.x, g.y, g.z); let h = 0; for (const c of g.key) h = (h * 31 + c.charCodeAt(0)) % 997; gA.setXY(i, g.a, h / 997); }); gGeo.setDrawRange(0, glints.length); gPos.needsUpdate = gA.needsUpdate = true; stars.visible = glints.length > 0;
  }
  // ---- Aiming: a line of chalk dots where it will fly, and a ring where it will land. Both turn gold when there is somebody in the way
  const D = 16, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95, depthWrite: false, fog: false, toneMapped: false }), D); dots.count = 0; dots.frustumCulled = false; dots.renderOrder = 14; dots.name = 'powers:arc'; scene.add(dots);
  const ringGeo = new THREE.RingGeometry(0.3, 0.37, 40); ringGeo.rotateX(-Math.PI / 2); const target = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false, toneMapped: false })); target.visible = false; target.frustumCulled = false; target.renderOrder = 14; target.name = 'powers:ring'; scene.add(target);
  const CHALK = new THREE.Color('#e8eef6'), GOLD = new THREE.Color('#ffc24a'); let low = 0, beatT = 0, arc = null;
  function aim(view, state, me, dt, nav) {
    const a = view.input?.aim; arc = null; if (!a || !nav || me.st !== 'ok' || view.shot || view.cine) { dots.count = 0; target.visible = false; return; }
    const q = a.own || view.input, f = arc = aimed(nav, state, a.k, me, q.yaw, q.pitch, state.foes || {}); beatT += dt; const c = f.hit ? GOLD : CHALK, from = Math.min(0.12, f.T * 0.3); let n = 0;
    for (let i = 0; i < D; i++) { const u = (i + (beatT * 2.2) % 1) / D, p = flight(f, from + (f.T - from) * u); dummy.position.set(p[0], p[1], p[2]); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar((0.018 + 0.022 * u) * Math.min(1, u * 8, (1 - u) * 8 + 0.3)); dummy.updateMatrix(); dots.setMatrixAt(n, dummy.matrix); dots.setColorAt(n++, c); }
    dots.count = n; dots.instanceMatrix.needsUpdate = true; dots.instanceColor.needsUpdate = true;
    const e = flight(f, f.T), foe = f.hit && state.foes[f.hit], g = nav.groundAt(e[0], e[1] + 0.3, e[2]); target.visible = true; const flat = f.wall && Number.isFinite(g) && e[1] - g > 0.4; target.rotation.set(0, 0, 0); if (flat) { const y = Math.round(Math.atan2(-f.v[0], -f.v[2]) / (Math.PI / 2)) * Math.PI / 2; target.rotation.set(Math.PI / 2, y, 0, 'YXZ'); } // walls are square to the house
    target.position.set(foe ? foe.x : e[0], foe ? foe.y + 0.05 : !flat && Number.isFinite(g) ? g + 0.03 : e[1], foe ? foe.z : e[2]); target.material.color.copy(c); target.scale.setScalar((foe ? 2.1 : 1) * (view.reduceMotion ? 1 : 1 + 0.06 * Math.sin(beatT * 7)));
  }
  // ---- Dex
  function smash(kind, p, n = 14) { for (let i = 0; i < n; i++) { const b = B[nb++ % B.length], a = i * 2.4, v = 1.2 + (i % 5) * 0.5; Object.assign(b, { life: 9, x: p[0], y: p[1], z: p[2], vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: 1.5 + (i % 4) * 0.7, r: a, s: 0.5 + (i % 4) * 0.35, c: BIT[kind], floor: null }); } for (let i = 0; i < 6; i++) fx?.emit?.(p[0], p[1] + 0.1, p[2], { vx: Math.sin(i * 1.1) * 0.7, vy: 0.4, vz: Math.cos(i * 1.1) * 0.7, life: 1.1, size: 0.16, grow: 0.5, alpha: 0.24 }); }
  function small(m, kind, p, pid, own, view, camera) { // in the hand without the flashlight
    if (own) { F.set(0, 0, -1).applyQuaternion(camera.quaternion); U.set(0, 1, 0).applyQuaternion(camera.quaternion); R.set(1, 0, 0).applyQuaternion(camera.quaternion); const bob = Math.sin(performance.now() * 0.009) * 0.007 * Math.min(1, (p.speed || 0) / 3), up = view.input?.aim ? 0.05 : 0; m.position.copy(camera.position).addScaledVector(F, 0.49).addScaledVector(R, -0.165).addScaledVector(U, -0.245 + up + bob); m.quaternion.copy(camera.quaternion); m.rotateX(0.5); m.rotateY(kind === 'boot' ? 2.3 : 0.6); return; }
    const y = p.face ?? p.yaw ?? 0, w = view.palms?.[pid], near = w && Math.hypot(w.x - p.x, w.z - p.z) < 1.2; if (near) m.position.set(w.x - Math.sin(y) * 0.03, w.y - 0.07, w.z - Math.cos(y) * 0.03); else m.position.set(p.x - Math.cos(y) * 0.3, p.y + 0.75, p.z + Math.sin(y) * 0.3); m.rotation.set(0.2, y, 0);
  }
  function heavy(view, state, me, dt, visible, camera, nav) {
    low += ((view.input?.aim ? 0.17 : 0) - low) * Math.min(1, dt * 9); const pw = state.puz?.powers, // out of the way of the ring
      list = { ...pw?.heavy, ...pw?.small };
    for (const id in things) {
      const T = things[id], { m, h } = T, e = list[id], s = e?.s || 'home'; if (T.was !== s) { if (s === 'air') T.t = 0; if (s === 'gone' && T.was === 'air' && T.e) smash(h.kind, flight(T.e, Math.min(T.e.T, T.t + 0.1)), SMALL[id] ? 5 : 14); T.was = s; } if (s === 'air') T.e = e;
      if (s === 'gone') { m.visible = false; continue; }
      if (s === 'home') { m.visible = visible.has(h.room) && !view.menu; if (m.visible) { m.position.set(h.x, h.y, h.z); m.rotation.set(0, T.turn, 0); } continue; }
      if (s === 'air') { T.t = Math.min(e.T, T.t + dt); const q = flight(e, T.t); m.visible = true; m.position.set(q[0], q[1] - 0.18, q[2]); m.rotation.set(-T.t * 7, Math.atan2(-e.v[0], -e.v[2]), T.t * 1.7); continue; }
      const p = state.players[e.by]; m.visible = !!p && (heavyOf(p) === id || p.small === id && p.st !== 'hidden') && (p === me || visible.has(p.room)); if (!m.visible) continue;
      if (SMALL[id]) { small(m, h.kind, p, e.by, p === me && rig.firstPerson, view, camera); continue; }
      if (p === me && rig.firstPerson) { F.set(0, 0, -1).applyQuaternion(camera.quaternion); U.set(0, 1, 0).applyQuaternion(camera.quaternion); const bob = Math.sin(performance.now() * 0.009) * 0.008 * Math.min(1, (p.speed || 0) / 3); m.position.copy(camera.position).addScaledVector(F, 0.62).addScaledVector(U, -0.56 - (view.heldLow = low) + bob); m.quaternion.copy(camera.quaternion); }
      else { const y = p.face ?? p.yaw ?? 0; m.position.set(p.x - Math.sin(y) * 0.36, p.y + 0.86, p.z - Math.cos(y) * 0.36); m.rotation.set(0.08, y, 0); }
    }
    let n = 0; for (const b of B) { if (b.life <= 0) continue; b.life -= dt; if (b.floor === null) { const g = nav?.groundAt(b.x, b.y + 0.3, b.z); b.floor = Number.isFinite(g) ? g + 0.03 : b.y; } b.vy -= 9 * dt; b.y += b.vy * dt; if (b.y < b.floor) { b.y = b.floor; b.vy = Math.abs(b.vy) > 1 ? -b.vy * 0.3 : 0; b.vx *= 0.4; b.vz *= 0.4; } b.x += b.vx * dt; b.z += b.vz * dt; b.r += (Math.abs(b.vx) + Math.abs(b.vz)) * dt * 5; dummy.position.set(b.x, b.y, b.z); dummy.rotation.set(b.r, b.r * 0.7, 0); dummy.scale.setScalar(b.s * Math.min(1, b.life)); dummy.updateMatrix(); bits.setMatrixAt(n, dummy.matrix); bits.setColorAt(n++, tint.setHex(b.c)); }
    bits.count = n; if (n) { bits.instanceMatrix.needsUpdate = true; bits.instanceColor.needsUpdate = true; }
  }
  return {
    update(view, dt, ctx) { const state = view.state || {}, me = state.players?.[view.me], nav = view.nav; if (!me) { prints.count = 0; bits.count = 0; dots.count = 0; target.visible = false; for (const id in things) things[id].m.visible = false; return; } heavy(view, state, me, dt, ctx.visible, ctx.camera, nav); trail(view, state, me, dt, ctx.time, ctx.camera, nav); glint(view, state, me, dt, nav, ctx.time); aim(view, state, me, dt, nav); },
    get steps() { return steps; }, get glints() { return glints; }, get arc() { return arc; },
  };
}
