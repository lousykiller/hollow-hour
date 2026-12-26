// Two plaits that really hang: each is a chain of three pieces with weight, tied to the head, lying on the coat. Nothing here is animated by hand; they swing because she moves.
import * as THREE from 'three';
const V = () => new THREE.Vector3(), STEP = 1 / 60, G = 14, THICK = 0.017, WIDE = 0.72, q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), a = V(), b = V(), mid = V(), was = V(), m = new THREE.Matrix4();
// what they may not go through: [bone, centre x y z from the joint, half sizes, 1 = the coat, a barrel with round shoulders and not an egg]
const EGGS = [['chest', 0, 0.0, -0.008, 0.165, 0.33, 0.110, 1], ['head', 0, 0.085, -0.028, 0.092, 0.1, 0.1, 0]];
export function createPlaits(rig, tips) {
  const B = rig.by, rows = ['L', 'R'].map(s => { const j = ['pa' + s, 'pb' + s, 'pc' + s].map(n => B[n]), at = [...['pa' + s, 'pb' + s, 'pc' + s].map(n => rig.rest[n].clone()), new THREE.Vector3(...tips[s])]; return { j, off: at.map(p => p.clone().sub(rig.rest.head)), dir: [0, 1, 2].map(i => at[i + 1].clone().sub(at[i]).normalize()), len: [0, 1, 2].map(i => at[i + 1].distanceTo(at[i])), p: at.map(V), o: at.map(V), h: at.map(V) }; });
  const eggs = EGGS.map(([n, x, y, z, rx, ry, rz, barrel]) => ({ barrel, b: B[n], c: new THREE.Vector3(x, y, z), r: new THREE.Vector3(rx, ry, rz).addScalar(THICK), m: new THREE.Matrix4(), i: new THREE.Matrix4() })); let first = true, left = 0; const last = V();
  /** out of the coat and the head, and never under the floor */
  function clear(p, floor) { for (const e of eggs) { a.copy(p).applyMatrix4(e.i).sub(e.c); b.copy(a).divide(e.r); let hit = false;
    if (e.barrel) { const d = Math.hypot(b.x, b.z), lim = Math.sqrt(Math.max(0, 1 - b.y ** 4)); if (d < lim && Math.abs(b.y) < 1) { hit = true; if (b.y > 0.9) b.y = Math.pow(1 - d * d, 0.25); else { if (b.z > -0.05 && b.z < 0.05 && Math.abs(b.x) < 0.3) b.z = -0.3; const k = lim / Math.hypot(b.x, b.z); b.x *= k; b.z *= k; } } }
    else { const d = b.length(); if (d < 1 && d > 1e-4) { hit = true; b.divideScalar(d); } }
    if (hit) p.copy(b.multiply(e.r).add(e.c)).applyMatrix4(e.m); } if (p.y < floor + THICK) p.y = floor + THICK; }
  function step(floor, scale, k, up) { // k: how far through this frame's movement the head is
    for (const R of rows) {
      for (let i = 1; i < 4; i++) { const p = R.p[i], o = R.o[i]; a.copy(p).sub(o).sub(R.air).multiplyScalar(0.93).add(R.air); o.copy(p); p.add(a); p.y -= G * scale * STEP * STEP; p.lerp(b.copy(R.h[i]), [0, 0.05, 0.02, 0.01][i]); }
      R.o[0].copy(R.p[0]); R.p[0].lerpVectors(R.from, R.h[0], k);
      for (let n = 0; n < 6; n++) { for (let i = 0; i < 2; i++) { const p = R.p[i], q = R.p[i + 2], want = (R.len[i] + R.len[i + 1]) * scale * 0.94; a.copy(q).sub(p); const d = a.length() || 1e-5; if (d < want) { a.multiplyScalar((want - d) / d); if (i) { p.addScaledVector(a, -0.4); q.addScaledVector(a, 0.6); } else q.add(a); } } // a plait bends, it does not fold
        if (up) for (let i = 0; i < 3; i++) { const p = R.p[i], q = R.p[i + 1], w = Math.hypot(q.x - p.x, q.z - p.z), most = R.len[i] * scale * WIDE; if (w > most) { q.x = p.x + (q.x - p.x) * most / w; q.z = p.z + (q.z - p.z) * most / w; } const low = p.y - R.len[i] * scale * 0.68; if (q.y > low) q.y += (low - q.y) * 0.5; } // and while she is upright it never stands out from her, however hard she sets off
        for (let i = 1; i < 4; i++) clear(R.p[i], floor); for (let i = 0; i < 3; i++) { mid.lerpVectors(R.p[i], R.p[i + 1], 0.5); was.copy(mid); clear(mid, floor); was.subVectors(mid, was); if (i) R.p[i].add(was); R.p[i + 1].add(was); } for (let i = 0; i < 3; i++) { const p = R.p[i], q = R.p[i + 1], want = R.len[i] * scale; a.copy(q).sub(p); const d = a.length() || 1e-5; a.multiplyScalar((want - d) / d); if (i) { p.addScaledVector(a, -0.5); q.addScaledVector(a, 0.5); } else q.add(a); } }
    }
  }
  return function plaits(dt, floor) {
    B.head.updateWorldMatrix(true, false); B.chest.updateWorldMatrix(false, false); const H = B.head.matrixWorld, scale = H.getMaxScaleOnAxis(); for (const e of eggs) { e.m.copy(e.b.matrixWorld); e.i.copy(e.m).invert(); }
    for (const R of rows) R.off.forEach((v, i) => R.h[i].copy(v).applyMatrix4(H)); a.setFromMatrixPosition(H); const far = first || a.distanceTo(last) > 0.6 * scale; last.copy(a);
    if (far) { for (const R of rows) for (let i = 0; i < 4; i++) { R.p[i].copy(R.h[i]); R.o[i].copy(R.h[i]); } first = false; left = 0; }
    for (const R of rows) { (R.from ||= V()).copy(R.p[0]); R.air ||= V(); } left = Math.min(left + dt, STEP * 6); const n = far ? 45 : Math.floor(left / STEP + 1e-6); if (!far) left -= n * STEP; // somewhere new: they have been hanging there a while
    for (const R of rows) if (far) R.air.set(0, 0, 0); else if (n) R.air.subVectors(R.h[0], R.from).multiplyScalar(0.85 / n); // the air goes along with her: a steady run does not blow them out sideways, only a start, a stop, a turn and each step swing them
    for (let i = 1; i <= n; i++) step(floor, scale, far ? 1 : i / n, H.elements[5] / scale > 0.7);
    m.extractRotation(H); q0.setFromRotationMatrix(m);
    for (const R of rows) { q1.copy(q0); // each piece is turned from where it hangs at rest to where it is now
      if (!n) for (let i = 1; i < 4; i++) R.p[i].add(a.copy(R.h[0]).sub(R.p[0])); if (!n) R.p[0].copy(R.h[0]);
      for (let i = 0; i < 3; i++) { a.copy(R.dir[i]).applyQuaternion(q1); b.copy(R.p[i + 1]).sub(i ? R.p[i] : R.h[0]).normalize(); q2.setFromUnitVectors(a, b).multiply(q1); R.j[i].quaternion.copy(q1).invert().multiply(q2); q1.copy(q2); } }
  };
}
