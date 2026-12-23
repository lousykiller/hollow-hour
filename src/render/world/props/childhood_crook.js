// Nothing in these rooms is straight. Everything was carved by hand: narrow at the foot, wide at the head, leaning, a little twisted.
import * as THREE from 'three';
/**
 * crook(P, o, draw) bends every vertex drawn by draw(), standing or moving, by one smooth rule, so nothing comes apart.
 * o: {taper, lean, twist (degrees), wob, fixed: pivots stay put because the model sets their positions itself}.
 * P.part(..., {rigid: true}) moves with the bend but keeps its own shape (small things on shelves).
 */
export function crook(P, o, draw) {
  const main = P.B, H = Math.max(0.3, P.h || 1), M0 = main.m || new THREE.Matrix4(), I0 = M0.clone().invert(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), D = Math.PI / 180;
  const q = Math.sin(P.pos[0] * 12.9 + P.pos[2] * 78.2) * 43758.5, r1 = (q - Math.floor(q)) * 2 - 1, r2 = Math.sin(q * 1.7), r3 = Math.cos(q * 2.3), wob = o.wob ?? 0.009;
  const taper = o.taper ?? 0.13, lean = (o.lean ?? 0.05) * (Math.abs(r1) < 0.35 ? Math.sign(r1 || 1) * 0.35 : r1), twist = (o.twist ?? 4) * r2 * D;
  const bend = p => {
    let t = Math.max(0, p.y / H); if (t > 1) t = 1 + (t - 1) * 0.35; const s = 1 + taper * (t * t - 0.55 * Math.sin(Math.min(1, t) * Math.PI)), c = Math.cos(twist * t), k = Math.sin(twist * t), x = p.x * s, z = p.z * (1 + (s - 1) * 0.6), w = wob * Math.min(1, t * 3), l = lean * H * t * t;
    return p.set(x * c + z * k + l + w * Math.sin(p.y * 7 + p.z * 5 + r3 * 9), p.y + w * 0.8 * Math.sin(p.x * 6 + r1 * 7), z * c - x * k + l * 0.4 * r3 + w * Math.sin(p.y * 5.3 + p.x * 4 + r2 * 9));
  };
  // make builder b bend what it draws. to: its coordinates -> the prop's own space; from: the way back
  const hook = (b, to, from) => { const vert = b.vert; b.vert = function (bucket, p, n, U, V, c) {
    const m = this.m; v.set(...p); if (m) { v.applyMatrix4(m); const e = m.nm.elements, [i, j, k] = n, x = e[0] * i + e[3] * j + e[6] * k, y = e[1] * i + e[4] * j + e[7] * k, z = e[2] * i + e[5] * j + e[8] * k, l = Math.hypot(x, y, z) || 1; n = [x / l, y / l, z / l]; }
    bend(v.applyMatrix4(to)).applyMatrix4(from); this.m = null; const out = vert.call(this, bucket, v.toArray(), n, U, V, c); this.m = m; return out; }; };
  const part = P.part, frames = [I0]; hook(main, I0, M0);
  main.world = (x, y, z) => { const w = new THREE.Vector3(x, y, z); if (main.m) w.applyMatrix4(main.m); return bend(w.applyMatrix4(I0)).applyMatrix4(M0).toArray(); };
  P.part = (name, pivot, fn, k = {}) => {
    const F = frames.at(-1).clone(); if (frames.length === 1 && main.m) F.multiply(main.m); // a part inside a part hangs straight from its parent
    const at = o.fixed || k.fixed ? new THREE.Vector3(...pivot) : bend(new THREE.Vector3(...pivot).applyMatrix4(F)).applyMatrix4(F.clone().invert());
    const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler((k.rx || 0) * D, (k.ry || 0) * D, (k.rz || 0) * D, 'YXZ')), to = F.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...pivot), turn, one)), from = F.clone().multiply(new THREE.Matrix4().compose(at, turn, one)).invert();
    return part(name, at.toArray(), (b, n) => { if (!k.rigid) hook(b, to, from); frames.push(to); try { fn(b, n); } finally { frames.pop(); } }, k);
  };
  try { draw(P); } finally { delete main.vert; delete main.world; P.part = part; }
}
