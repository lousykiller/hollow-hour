// Through your own eyes: the same puppet, seen by the one who lives in it. The head is folded away, the hands follow the view,
// and ink creeps in from the edge of the picture on the side where something is hunting you.
import * as THREE from 'three';
import { V, clamp, lerp, smooth } from './core.js';
import { TA } from './kids/bench.js';

const TAU = Math.PI * 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// where a hand wants to be, in the view: right, up, forward; then roll about its own length and how far the fingers tip up
const HANDS = {
  low: { L: [-0.34, -0.62, 0.1, 0, 0], R: [0.34, -0.62, 0.1, 0, 0] },
  torch: { R: [0.215, -0.145, 0.36, 0, 0.05] },
  run: { L: [-0.27, -0.27, 0.34, 0.5, 0.5], R: [0.27, -0.27, 0.34, 0.5, 0.5] },
  sneak: { L: [-0.2, -0.2, 0.42, 1.2, 1.0], R: [0.3, -0.36, 0.3, 0.6, 0.5] },
  fear: { L: [-0.17, -0.17, 0.34, 0.9, 1.15], R: [0.17, -0.18, 0.34, 0.9, 1.15] },
  hold: { L: [-0.13, -0.2, 0.42, 0.7, 0.25], R: [0.13, -0.2, 0.42, 0.7, 0.25] },
  brace: { L: [-0.2, -0.04, 0.4, 1.5, 1.35], R: [0.2, -0.04, 0.4, 1.5, 1.35] },
  hidden: { L: [-0.32, -0.355, 0.36, 1.1, 0.85], R: [0.33, -0.345, 0.36, 1.1, 0.9] }, // only fingertips, low on the inside of the door: nothing may stand between you and what is out there
  heavy: { L: [-0.2, -0.33, 0.52, -0.1, 0.2], R: [0.2, -0.33, 0.52, -0.1, 0.2] }, // one on each side of it
  cup: { L: [-0.19, -0.19, 0.42, 0.75, 0.2] }, // something small in the other hand, ready to go
  heave: { L: [-0.17, -0.11, 0.5, 0.35, 0.7], R: [0.17, -0.11, 0.5, 0.35, 0.7] }, // and away it goes
  gasp: { L: [-0.14, -0.13, 0.3, -1.4, 0.7], R: [0.14, -0.13, 0.3, -1.4, 0.7] }, // are these still my hands?
  // being kept: each of them does something else to your hands
  taken_hush: { L: [-0.13, -0.2, 0.36, 0.25, 0.1], R: [0.13, -0.2, 0.36, 0.25, 0.1] }, // laid neatly on the quilt
  taken_suet: { L: [-0.24, -0.2, 0.42, 0.2, 0.05], R: [0.18, -0.13, 0.36, -0.7, 0.25] }, // one beside the plate, one with the spoon
  taken_nettle: { L: [-0.15, -0.09, 0.32, -1.4, 0.95], R: [0.15, -0.07, 0.32, -1.4, 0.95] }, // held up: they do not feel like yours
  taken_thorne: { L: [-0.27, 0.0, 0.4, 1.1, 1.0], R: [0.27, 0.06, 0.4, 1.1, 1.2] }, // trained outwards, like something on a wall
  taken_latch: { L: [-0.36, -0.02, 0.4, 0.9, 0.5], R: [0.13, -0.12, 0.4, 0.3, 0.2] }, // one is held out, one is on a shoulder
  arms: { L: [-0.1, -0.27, 0.3, -0.9, 0.1], R: [0.1, -0.27, 0.3, -0.9, 0.1] },
};
// how far each stance closes the fingers: knuckles, middle joints, thumb; and how much they fidget
const GRIP = { low: [0.4, 0.45, 0.2, 0], run: [1.15, 1.2, 0.5, 0], sneak: [0.12, 0.4, -0.1, 0.05], fear: [-0.12, 0.62, -0.25, 0.1], hold: [0.75, 0.7, 0.4, 0], brace: [-0.28, 0.12, -0.4, 0.02], hidden: [0.2, 0.25, 0.1, 0.03], gasp: [0.05, 0.3, -0.2, 0.3], arms: [0.6, 0.6, 0.3, 0], heavy: [0.3, 0.35, 0.1, 0.01], heave: [-0.15, 0.1, -0.2, 0], cup: [0.7, 0.75, 0.6, 0.01], torch: [1.12, 1.2, 1.25, 0],
  taken_hush: [0.12, 0.2, 0, 0], taken_suet: [0.6, 0.6, 0.3, 0.02], taken_nettle: [-0.1, 0.12, -0.2, 0.02], taken_thorne: [-0.15, 0.3, -0.3, 0.1], taken_latch: [0.3, 0.35, 0.1, 0] };
const TAKEN = ['hush', 'suet', 'nettle', 'thorne', 'latch'];
const STANCE = { ...Object.fromEntries(TAKEN.map(k => ['taken_' + k, 'taken_' + k])), run: 'run', sneak: 'sneak', scared: 'fear', hold: 'hold', pet: 'hold', brace: 'brace', hidden: 'hidden', wakeGasp: 'gasp', carry: 'arms', heavy: 'heavy', heave: 'heave', dance: 'run', scream: 'fear' };

// what has to stay under the picture when you look down, from the chest bone: up, forward. The front of the neckline, because nobody can see
// down their own collar, and the front of the chest, which fills the screen from this close and is nothing to look at. Legs and shoes are left
const BELOW = { milo: [[0.3, 0.1], [0.245, 0.15], [0.08, 0.19]], sage: [[0.28, 0.07], [0.225, 0.105], [0.08, 0.19]], dex: [[0.305, 0.112], [0.205, 0.17], [0.08, 0.235], [-0.1, 0.2]], ivy: [[0.262, 0.095], [0.235, 0.106], [0.06, 0.17]], built: [[0.14, 0.15], [0.1, 0.15], [0.05, 0.145], [0, 0.15], [-0.12, 0.17]] };

export function createEyes() {
  const at = {}, q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), pq = new THREE.Quaternion(), ps = V(), F = V(), U = V(), R = V(), w = V(), sh = V(), el = V(), pole = V(), a = V(), b = V(), m = new THREE.Matrix4(), X = V(), Y = V(), Z = V();
  let t = 0, beat = 0, last = null;
  const collar = new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 6, 0, TAU, 0, Math.PI / 2).scale(1, 0.35, 0.9), new THREE.MeshBasicMaterial({ color: 0x05060c })); collar.visible = false; collar.name = 'own-neck'; // the shadow under your chin; without it you can see down inside yourself
  const reset = () => { last = null; collar.visible = false; for (const k in at) delete at[k]; };
  // turn a bone so that its rest direction points along `dir` (world) and its own -Z leans towards `up`
  function aim(bone, rest, dir, up) {
    bone.parent.matrixWorld.decompose(ps, pq, a); pq.normalize();
    Y.copy(dir).negate().normalize(); Z.copy(up).negate(); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z); q.setFromRotationMatrix(m.makeBasis(X, Y, Z));
    if (rest) q.multiply(q2.setFromUnitVectors(rest, b.set(0, -1, 0))); // the arm hangs a little outwards at rest
    bone.quaternion.copy(pq.invert().multiply(q)); bone.updateMatrixWorld(true);
  }
  const restDir = (rig, x, y) => V().copy(rig.rest[y]).sub(rig.rest[x]).normalize();
  /** after c.update: o = { anim, torch, fear 0..1, speed, busy } */
  function pose(c, camera, dt, o) {
    const B = c.rig?.by; if (!B?.shL || !B.head) return; t += dt; const k = Math.min(1, dt * 11), fear = clamp(o.fear, 0, 1);
    collar.visible = true; B.head.parent.updateWorldMatrix(true, false);
    camera.updateMatrixWorld(); q.setFromRotationMatrix(camera.matrixWorld); F.set(0, 0, -1).applyQuaternion(q); U.set(0, 1, 0).applyQuaternion(q); R.set(1, 0, 0).applyQuaternion(q);
    // stand a step behind your own eyes, or you look down into your collar
    const flat = Math.hypot(F.x, F.z) || 1; let back = 0.13; const stand = () => { c.root.position.x = camera.position.x - F.x / flat * back; c.root.position.z = camera.position.z - F.z / flat * back; c.root.updateMatrixWorld(true); }; stand();
    if (!o.by) { // and looking down, a little further: as far as it takes to leave neck and chest under the bottom edge of the picture
      const chest = c.headless ? B.neck.parent : B.head.parent, low = clamp(-Math.asin(clamp(F.y, -1, 1)) + (camera.fov || 75) * Math.PI / 360 + 0.06 - Math.PI / 2, -1.2, 0.8); let more = 0;
      for (const [y, z] of c.headless ? BELOW[c.kind] || BELOW.dex : BELOW.built) { chest.localToWorld(w.set(0, y, -z)).sub(camera.position); const f = (w.x * F.x + w.z * F.z) / flat; more = Math.max(more, w.y < 0 ? f - w.y * Math.tan(low) + 0.015 : f + 0.07); }
      if (more > 0) { back += Math.min(more, 0.5); stand(); }
    }
    const on = c.headless ? B.neck.parent : B.head.parent; if (c.headless) { c.headless(); on.updateWorldMatrix(true, false); const T = c.throat; collar.position.set(T[0], T[1] - (c.kind === 'dex' ? 0.035 : 0.004), T[2] - (c.kind === 'dex' ? 0.02 : 0.01)); collar.scale.set(Math.min(T[3], 0.092) / 0.066, 0.3, T[4] * (c.kind === 'dex' ? 1.4 : 1.2) / 0.06); } // a sculpted neck is long: put it away and close the collar
    else { collar.position.copy(B.head.position); collar.position.y -= 0.055; collar.position.z -= 0.04; collar.scale.setScalar(1); }
    on.localToWorld(collar.position); on.getWorldQuaternion(collar.quaternion); B.head.scale.setScalar(0.0001); if (B.phonesEars) B.phonesEars.scale.setScalar(0.0001);
    const base = HANDS[STANCE[o.anim]] || HANDS.low; beat += dt * (o.speed > 0.4 ? clamp(o.speed, 1, 6) * 2.6 : 1.3);
    if (last === null) last = 1;
    const F0 = F.clone(), U0 = U.clone(), R0 = R.clone(), scale = c.body.scale.y || 1;
    for (const [S, d] of [['L', -1], ['R', 1]]) {
      const lit = S === 'R' && o.torch, cup = S === 'L' && o.small && !o.by, scared = !lit && !cup && !o.by && fear > 0.45 && base === HANDS.low, G = cup ? HANDS.cup.L : lit ? HANDS.torch.R : scared ? HANDS.fear[S] : base[S], h = at[S] ||= [...HANDS.low[S]];
      for (let i = 0; i < 5; i++) h[i] += (G[i] - h[i]) * (o.by ? k * 0.35 : k);
      if (o.by === 'nettle' && o.t > 1.5) h[3] = -1.4 + 2.9 * smooth(0, 1, (o.t - 1.5) / 1.4) * (d > 0 ? 1 : 0.92); // turned over for you
      const run = o.anim === 'run' ? 1 : 0, ph = beat + (d > 0 ? Math.PI : 0), sh1 = fear * 0.011 + (o.anim === 'wakeGasp' ? 0.006 : 0), jx = (Math.sin(t * 47 + d) + 0.5 * Math.sin(t * 71 + d * 3)) * sh1 * 0.7, jy = (Math.sin(t * 53 + d * 2) + 0.5 * Math.sin(t * 83)) * sh1 * 0.7; // a fine tremble
      const px = h[0] + jx + run * 0.02 * Math.sin(ph), py = h[1] + (o.anim === 'hidden' && B['fj' + S] ? (0.15 - c.rig.rest['ha' + S].distanceTo(c.rig.rest['fj' + S])) * 1.5 : 0) + jy + (run ? 0.06 * Math.sin(ph) * (lit ? 0.5 : 1) : 0.006 * Math.sin(beat)) + (o.speed > 0.4 && !run ? 0.012 * Math.abs(Math.sin(beat)) : 0), pf = h[2] + (run ? 0.09 * Math.cos(ph) * (lit ? 0.4 : 1) : 0);
      w.copy(camera.position).addScaledVector(R0, px).addScaledVector(U0, py - (o.down || 0)).addScaledVector(F0, pf);
      // two bones; the shoulder may slide, because nobody can see it from in here
      const rs = c.rig.rest, l1 = rs['sh' + S].distanceTo(rs['el' + S]) * scale, l2 = rs['el' + S].distanceTo(rs['ha' + S]) * scale, s1 = B['sh' + S], e1 = B['el' + S], h1 = B['ha' + S]; s1.position.copy(c.rig.rest['sh' + S]).sub(c.rig.rest.chest); s1.updateMatrixWorld(true); s1.getWorldPosition(sh);
      a.copy(w).sub(sh); let L = a.length(); const max = (l1 + l2) * 0.97; if (L > max) { sh.addScaledVector(a.normalize(), L - max); s1.parent.worldToLocal(b.copy(sh)); s1.position.copy(b); s1.updateMatrixWorld(true); a.copy(w).sub(sh); L = a.length(); }
      a.normalize(); pole.set(0, -1, 0).addScaledVector(R0, d * 0.55).addScaledVector(F0, -0.2); pole.addScaledVector(a, -pole.dot(a)).normalize();
      const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), sa = Math.sqrt(1 - ca * ca); el.copy(sh).addScaledVector(a, l1 * ca).addScaledVector(pole, l1 * sa);
      aim(s1, restDir(c.rig, 'sh' + S, 'el' + S), Z.copy(el).sub(sh).normalize().clone(), F0); e1.getWorldPosition(el); aim(e1, restDir(c.rig, 'el' + S, 'ha' + S), w.clone().sub(el).normalize(), U0);
      const tip = h[4], dir = F0.clone().multiplyScalar(Math.cos(tip)).addScaledVector(U0, Math.sin(tip)), up = U0.clone().multiplyScalar(Math.cos(tip)).addScaledVector(F0, -Math.sin(tip)).applyAxisAngle(dir, h[3] * -d);
      if (lit && B.fiR) { // the torch lies across the palm: turn the hand until the light points where you look, tipped up enough to see the barrel
        const T = F0.clone().addScaledVector(R0, -0.2 + jx * 6).addScaledVector(U0, 0.3 + jy * 6).normalize(), N = U0.clone().addScaledVector(R0, 0.25); N.addScaledVector(T, -N.dot(T)).normalize();
        dir.copy(T).multiplyScalar(Math.sin(TA)).addScaledVector(N, -Math.cos(TA)); up.copy(T).multiplyScalar(Math.cos(TA)).addScaledVector(N, Math.sin(TA));
      } else if (lit) dir.addScaledVector(R0, -0.12 + jx * 6).addScaledVector(U0, 0.05 + jy * 6).normalize();
      aim(h1, null, dir, up);
      if (B['fi' + S]) { const g = GRIP[cup ? 'cup' : lit ? 'torch' : scared ? 'fear' : STANCE[o.anim] || 'low'], fid = g[3] * Math.sin(t * (scared ? 31 : 4) + d); B['fi' + S].rotation.set(0, 0, -d * (g[0] + fid)); B['fj' + S].rotation.set(0, 0, -d * (g[1] - fid * 0.5)); B['tm' + S].rotation.set(lit ? 0 : g[2] * 0.35, lit ? 0.8 * d : 0, -d * g[2]); }
    }
    if (B.torch && B.fiR) B.torch.scale.setScalar(o.torch ? 1 : 0.0001); else if (B.torch) { if (o.torch) { B.torch.position.y -= 0.055; B.torch.scale.setScalar(1.12); } else B.torch.scale.setScalar(0.0001); } // pushed out of the fist, so that you see what you hold
  }

  // ------------------------------------------------------------ ink at the edge
  const mat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uA: { value: 0 }, uB: { value: 0 }, uT: { value: 0 }, uAsp: { value: 2 } },
    vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 v; uniform float uA, uB, uT, uAsp;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ // uB: 0 ahead, +-pi/2 beside you, pi behind. uA: how close
        vec2 d = vec2(sin(uB), -max(0.0, -cos(uB))); d /= max(length(d), 0.001);
        float side = dot(v, d), across = dot(v, vec2(-d.y, d.x)) * mix(1.0, uAsp, abs(d.y));
        float k = across*8.0 + 0.5*n(vec2(side*6.0, uT*0.9)), id = floor(k), fx = abs(fract(k) - 0.5)*2.0, len = h(vec2(id, 3.0))*0.75 + 0.25*sin(uT*1.7 + id*2.3); // long ink fingers, each with its own reach
        float bed = 0.07 + 0.05*n(vec2(across*5.0, uT)), reach = uA * (1.0 - 0.45*abs(across)) * (bed + 0.62*max(0.0, len)*pow(1.0 - fx, 0.75));
        float e = 1.0 - side, ink = smoothstep(reach + 0.012, reach - 0.012, e);
        float hatch = smoothstep(0.55, 0.75, abs(fract((v.x*uAsp*0.62 + v.y*0.785)*26.0 + 0.3*n(v*9.0)) - 0.5)*2.0) * smoothstep(reach*2.1 + 0.05, reach, e) * uA;
        float al = max(ink, hatch*0.75); if (al < 0.01) discard; gl_FragColor = vec4(0.004, 0.005, 0.012, al*0.96); }` });
  const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), mat); quad.frustumCulled = false; quad.renderOrder = 9999; quad.visible = false; quad.name = 'edge-ink';
  let amt = 0, ang = 0, ink = 0;
  /** threats: [{x, z, w}] on your floor that are after somebody; w = how much it means you */
  function edge(camera, yaw, threats, dt, asp) {
    let best = 0, dir = ang; for (const f of threats) { const dx = f.x - camera.position.x, dz = f.z - camera.position.z, d = Math.hypot(dx, dz), a0 = wrap(yaw - Math.atan2(-dx, -dz)), out = smooth(0.75, 1.15, Math.abs(a0)), v = out * smooth(13, 2.5, d) * f.w; if (v > best) { best = v; dir = a0; } }
    amt += (best - amt) * Math.min(1, dt * (best > amt ? 3.2 : 5)); if (best > 0.02) ang = amt < 0.06 ? dir : ang + wrap(dir - ang) * Math.min(1, dt * 6);
    quad.visible = amt > 0.02; const u = mat.uniforms; u.uA.value = amt; u.uB.value = ang; u.uT.value = Math.floor((ink += dt) * 8) / 8; u.uAsp.value = asp; return amt;
  }
  return { pose, reset, edge, quad, collar, get amount() { return amt; }, get side() { return Math.sin(ang); }, dispose() { quad.geometry.dispose(); mat.dispose(); quad.removeFromParent(); collar.geometry.dispose(); collar.material.dispose(); collar.removeFromParent(); } };
}
