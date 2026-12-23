// The Long Hand, for the film in act 6: a white evening glove and a black sleeve, over the brass arm that was inside them all along.
// dress(arm) puts them on the 'arm' from keeper.js. The glove has bones of its own, so it follows the hand until somebody pulls it off.
import * as THREE from 'three';
import { V, lerp, smooth, loft, blob, tube, sphere, torus, surface, Rig, Builder, skinned, skinnedShare, cached, bodyMaterial } from './core.js';
import { ARM_DEFS, AL1, AL2, AS, FZ, handM, handBones } from './keeper.js';
const PI = Math.PI, TAU = PI * 2, W = -AL1 - AL2, LEN = [[0.46, 0.4], [0.54, 0.46], [0.52, 0.44], [0.42, 0.36]];
const DEFS = [['root', null, 0, 0, 0], ['ha', 'root', 0, 0, W], ...handBones('R', 1, handM(W), 'ha')];

function sleeveGeo() {
  const b = new Builder(ARM_DEFS), skin = (x, y, z) => ['sh', 'el', smooth(-AL1 + 0.16, -AL1 - 0.16, z)], R = (v) => lerp(0.4, 0.37, v) - 0.1 * smooth(0.72, 1, v);
  b.add(surface(20, 60, (u, v) => { const a = u * TAU, d = lerp(-0.35, AL1 + AL2 - 0.1, v), r = R(v) * (1 + 0.05 * Math.sin(v * 70 + Math.sin(a * 2) * 1.2) + 0.03 * Math.sin(a * 5 + v * 9)); return [Math.sin(a) * r, Math.cos(a) * r, -d]; }, { flip: true }), { color: '#343947', tile: 'wool', rough: 1, skin, paint: (x, y, z, c) => c.multiplyScalar(0.55 + 0.7 * (0.5 + 0.5 * Math.sin(z * 26))) });
  b.add(surface(20, 3, (u, v) => { const a = u * TAU, r = lerp(0.255, 0.235, v); return [Math.sin(a) * r, Math.cos(a) * r, -(AL1 + AL2 - 0.16 + v * 0.12)]; }, { flip: true }), { color: '#d8d2c4', rough: 0.7, bone: 'el' }); // the shirt cuff
  b.add(sphere(0.03, 8, 6), { bone: 'el', color: '#c9a24a', metal: 0.9, rough: 0.3, p: [0.25, 0.05, W + 0.1] });
  return b.build();
}
function gloveGeo() { // built the way the hand is: wrist at 0, fingers toward -Y, palm faces -X, thumb at -Z
  const b = new Builder(DEFS), m = handM(W), white = { color: '#e9e5da', rough: 0.95 }, put = (g, o) => b.add(g.applyMatrix4(m), { ...white, paint: grime, ...o });
  const grime = (x, y, z, c) => c.multiplyScalar(0.96 - 0.16 * (0.5 + 0.5 * Math.sin(x * 21 + z * 13) * Math.sin(z * 17 - y * 19)) - 0.22 * smooth(W - 0.75, W - 1.05, z));
  put(loft([{ y: 0.2, rx: 0.42, rz: 0.44 }, { y: 0.16, rx: 0.44, rz: 0.46 }, { y: -0.04, rx: 0.4, rz: 0.43 }, { y: -0.16, rx: 0.37, rz: 0.5 }], { seg: 18, sub: 2, capA: false, capB: false }), { bone: 'ha' });
  put(blob(0.37, 0.5, 0.62, { e1: 3, e2: 3, w: 20, h: 14 }).translate(0.06, -0.44, 0), { bone: 'ha' });
  for (const z of [-0.26, 0, 0.26]) put(tube([[0.42, -0.1, z * 0.8], [0.45, -0.4, z], [0.38, -0.74, z * 1.1]], [0.018, 0.022, 0.012], { seg: 8, sides: 4 }), { bone: 'ha', color: '#8d8777', paint: undefined });
  FZ.forEach((z, i) => { const [l1, l2] = LEN[i], A = `fR${i}a`, B = `fR${i}b`, y1 = -0.74 - l1;
    put(blob(0.2, 0.18, 0.17, { w: 12, h: 8 }).translate(0.05, -0.78, z), { bone: A });
    put(loft([{ y: -0.74, x: 0.02, z, rx: 0.175 }, { y: -0.74 - l1 * 0.5, z: z * 1.03, rx: 0.16 }, { y: y1, z: z * 1.07, rx: 0.15 }], { seg: 12, sub: 2, capA: false, capB: false }), { bone: A });
    put(blob(0.155, 0.15, 0.15, { w: 12, h: 8 }).translate(0, y1, z * 1.07), { bone: B });
    put(loft([{ y: y1, z: z * 1.07, rx: 0.15 }, { y: y1 - l2 * 0.6, x: -0.015, z: z * 1.1, rx: 0.14 }, { y: y1 - l2 * 1.04, x: -0.04, z: z * 1.12, rx: 0.085 }], { seg: 12, sub: 2, capA: false }), { bone: B }); });
  const t0 = V(-0.08, -0.26, -0.5), t1 = V(-0.2, -0.62, -0.74), t2 = V(-0.35, -1.0, -0.74);
  put(tube([t0.clone().setY(-0.12), t0, t0.clone().lerp(t1, 0.5), t1], [0.2, 0.22, 0.2, 0.165], { seg: 5, sides: 12 }), { bone: 'tRa' }); put(blob(0.165, 0.165, 0.165, { w: 10, h: 8 }).translate(...t1.toArray()), { bone: 'tRb' });
  put(tube([t1, t1.clone().lerp(t2, 0.6), t2], [0.165, 0.15, 0.08], { seg: 4, sides: 12 }), { bone: 'tRb' });
  return b.build();
}
const M = new THREE.Matrix4(), I = new THREE.Matrix4(), P0 = V(), Q0 = new THREE.Quaternion(), S0 = V(), FLAT = new THREE.Quaternion(), HANG = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -PI / 2);
/** arm: a body made by createArm. into: where the glove lives, at the replay's own origin. */
export function dress(arm, into) {
  const lead = arm.body.children.find(o => o.isSkinnedMesh), m1 = bodyMaterial({ side: THREE.DoubleSide, rim: 0x86a8e8, rimAmt: 0.5 }), m2 = bodyMaterial({ side: THREE.DoubleSide, rim: 0x86a8e8, rimAmt: 0.5 }), sleeve = skinnedShare(cached('longsleeve', sleeveGeo), lead, m1), rig = new Rig(DEFS), glove = skinned(cached('longglove', gloveGeo), rig, m2);
  sleeve.frustumCulled = glove.frustumCulled = false; arm.body.add(sleeve); into.add(glove); const ha = rig.by.ha, fingers = DEFS.slice(2).map(d => d[0]);
  return {
    /** off 0: on the hand. 1: hanging from `at` (a point in `into`). fall 0..1: let go, and flat on the floor by then. */
    update(lit, off = 0, at = null, fall = 0, t = 0) {
      const vis = arm.root.visible; sleeve.visible = vis; glove.visible = vis || off > 0; for (const m of [m1, m2]) { m.userData.u.uLit.value = lit; m.userData.u.uTime.value = arm.time; }
      if (vis) { arm.root.updateWorldMatrix(true, true); glove.updateWorldMatrix(true, false); M.copy(I.copy(glove.matrixWorld).invert()).multiply(arm.rig.by.ha.matrixWorld).decompose(P0, Q0, S0); } else { P0.copy(ha.position); Q0.copy(ha.quaternion); }
      if (off < 1 && vis) { ha.position.copy(P0); ha.quaternion.copy(Q0); ha.scale.copy(S0); for (const n of fingers) { rig.by[n].quaternion.copy(arm.rig.by[n].quaternion); } }
      if (off > 0 && at) { const sway = 0.16 * Math.sin(t * 5.2) * (1 - fall); ha.position.lerp(at, off); ha.quaternion.slerp(Q0.copy(HANG).multiply(FLAT.setFromAxisAngle(V(0, 1, 0), sway)), off); ha.scale.set(lerp(1, 0.72, off), lerp(1, 0.34, off), lerp(1, 0.72, off));
        for (const n of fingers) { const e = n.startsWith('f') ? -0.14 - 0.08 * +n[2] : -0.1; rig.by[n].quaternion.slerp(FLAT.setFromAxisAngle(V(1, 0, 0), e + sway * 0.7), off); }
        if (fall > 0) { ha.position.y = lerp(ha.position.y, 0.07, fall * fall); ha.quaternion.slerp(FLAT.setFromAxisAngle(V(0, 1, 0), 0.9), smooth(0.3, 1, fall)); } }
    },
    dispose() { sleeve.removeFromParent(); glove.removeFromParent(); m1.dispose(); m2.dispose(); },
  };
}
