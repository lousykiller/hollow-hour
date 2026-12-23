// One old catch, seen from outside: the brass hand takes the ankle, and the Hush gets her hands under the child's arms and lifts.
// frame(record, {t, v}) is driven by time alone, about 5 s long, and can stand inside any scene. v is which of the four catches it was
// (hush4.js): she drops in front of you, or runs after you down the corridor, or comes down to the floor by your torch, or stands behind you.
// record.by 'longhand': the hand has its white glove and its sleeve on. {bare: 1}: this time the glove comes off in her hand, and it stays a moment longer.
import { THREE, V, clamp, lerp, smooth, PI } from './kit.js';
import { key } from './stage.js';
import { dress } from '../characters/whiteglove.js';

export const REPLAY = 5, BARE = 1.4; // seconds long, and how much longer when the glove comes off
const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), A = V(), B = V(), C = V(), D = V(), E = V(), E2 = V(), a2 = V(), b2 = V(), DOWN = V(0, -1, 0);
/** puts a wrist of hers at a world point, fingers along dir, whatever the pose was doing. k 0..1 */
function place(h, S, at, dir, pole, k) {
  const R = h.rig?.by; if (!R || k <= 0) return; const sh = R['sh' + S], el = R['el' + S], ha = R['ha' + S], sl = R['sl' + S]; h.root.updateWorldMatrix(true, true);
  sh.getWorldPosition(A); el.getWorldPosition(E); ha.getWorldPosition(B); const L1 = A.distanceTo(E), L2 = E.distanceTo(B); C.copy(B).lerp(at, k).sub(A); const d = clamp(C.length(), 0.2, (L1 + L2) * 0.998); C.normalize();
  const c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1); D.copy(pole).addScaledVector(C, -pole.dot(C)).normalize(); const elbow = V().copy(A).addScaledVector(C, L1 * c).addScaledVector(D, L1 * Math.sqrt(1 - c * c)), wrist = V().copy(A).addScaledVector(C, d);
  const turn = (b, child, to) => { b.parent.getWorldQuaternion(q0).invert(); q1.setFromUnitVectors(V().copy(child).normalize(), V().copy(to).applyQuaternion(q0).normalize()); b.quaternion.slerp(q1, Math.min(1, k * 1.4)); b.updateWorldMatrix(false, true); };
  turn(sh, el.position, D.copy(elbow).sub(A)); turn(el, ha.position, D.copy(wrist).sub(elbow)); turn(ha, DOWN, dir);
  if (sl) { el.getWorldPosition(D).sub(E); h.root.parent.getWorldQuaternion(q0).invert(); q1.copy(h.root.quaternion).invert().multiply(q0); D.applyQuaternion(q1); sl.matrix.elements[12] += D.x; sl.matrix.elements[13] += D.y; sl.matrix.elements[14] += D.z; sl.matrixWorldNeedsUpdate = true; }
}
export function createReplay(W) {
  let S = null, idle = 0; const a = V(), b = V(), c = V();
  function close() { if (!S) return; S.glove?.dispose(); for (const q of [S.kid, S.arm, S.hush]) q.dispose(); W.scene.remove(S.g); S.glow.material.dispose(); if (S.torch) S.torch.traverse(o => o.isMesh && (o.geometry.dispose(), o.material.dispose())); S = null; }
  function open(rec, o) {
    close(); const g = new THREE.Group(); W.scene.add(g); g.position.set(rec.x, rec.y || 0, rec.z); g.rotation.y = o.yaw ?? rec.yaw ?? 0; const v = (((o.v ?? rec.v ?? 0) % 4) + 4) % 4;
    S = { rec, g, v, t: 0, back: v === 3 ? -1 : 1, kid: W.make(o.kind || rec.char || 'milo', { variant: o.variant || 0, scene: g }), arm: W.make('arm', { scene: g }), hush: W.make('hush', { scene: g }), glow: W.disc(1.7, 0xffb060), broke: false, p: V(), h: V(0, 1, 0), hz: 0, bare: rec.by === 'longhand' && !!o.bare, free: rec.by === 'longhand' && o.bare ? 3 + BARE : 3 };  if (rec.by === 'longhand') S.glove = dress(S.arm, g); g.add(S.glow); S.glow.rotation.x = -PI / 2; if (o.wear) S.kid.setHat?.(o.wear);
    if (v === 2) { const T = S.torch = new THREE.Group(), body = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.24, 8), new THREE.MeshStandardMaterial({ color: 0x4a5260, roughness: 0.5 })), end = new THREE.Mesh(new THREE.CircleGeometry(0.038, 10), new THREE.MeshBasicMaterial({ color: 0xfff2c8 })), fan = new THREE.Mesh(new THREE.CircleGeometry(2.4, 10, -0.24, 0.48), new THREE.MeshBasicMaterial({ color: 0xffd89a, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })); body.rotation.z = -PI / 2; end.position.x = 0.121; end.rotation.y = PI / 2; fan.rotation.x = -PI / 2; fan.position.set(0.1, -0.03, 0); T.add(body, end, fan); g.add(T); }
    step(0);
  }
  function step(dt) {
    S.t += dt; const t = S.t, k = S.kid, v = S.v, back = S.back, far = v === 1 ? 1 : 0, FREE = S.free;
    // the hand: up through the boards, slowly, then not slowly
    const am = t < 0.95 ? 'rise' : t < FREE ? 'grab' : 'retract'; S.arm.root.visible = t > 0.2 && t < FREE + 0.95; if (t > 0.2) S.arm.update(am === 'rise' ? dt * 0.55 : dt, { x: 0.05, y: 0, z: back * (1.75 + 0.5 * far * smooth(1.2, 1.7, t)), yaw: back > 0 ? 0 : PI, mode: am, lit: 0.9 });
    // the child. While he has the ankle, the ankle is where the fist is; she raises the other end
    const lift = smooth(2.0, 2.75, t), up = smooth(FREE, FREE + 0.65, t), tug = t > 1.95 && t < FREE ? 0.02 * Math.sin(t * 31) : 0; let s;
    if (t < 1.18) s = { x: 0, y: 0, z: 0, yaw: v === 3 ? 0 : 0.25 * Math.sin(t * 2.2), anim: t < 0.55 ? 'idle' : 'scared', scared: t > 0.4, look: t < 0.55 ? { x: -1.4, y: 1.2, z: -2 } : { x: 1.2, y: 1.4, z: 0.6 * back } };
    else if (t < FREE) s = v === 3 ? { x: S.p.x, y: S.p.y, z: S.p.z, yaw: 0, anim: 'held', scared: true } : { x: S.p.x, y: S.p.y, z: S.p.z, yaw: 0, anim: 'dragged' };
    else s = { x: lerp(S.p.x, S.h.x, up), y: lerp(S.p.y, S.h.y, up), z: lerp(S.p.z, S.h.z, up), yaw: v === 3 ? lerp(0, PI, up) : 0, anim: 'held' };
    k.setFace?.(t > FREE + 0.7 ? 'asleep' : null); k.update(dt, { ...s, lit: 0.95 }); const tip = v === 3 ? 0.42 * smooth(1.18, 1.6, t) * (1 - up) : 0.85 * lift * (1 - up); k.root.rotation.x = tip;
    if (t >= 1.05 && t < FREE) { S.g.updateWorldMatrix(true, true); S.arm.anchors.hand.getWorldPosition(a); k.anchors.ankle.getWorldPosition(b); S.g.worldToLocal(a); S.g.worldToLocal(b); const w = smooth(1.12, 1.3, t) * 0.6; S.p.x += clamp(a.x - b.x, -1, 1) * w; S.p.z += clamp(a.z - b.z, -1, 1) * w; if (t > 1.6) S.p.y += clamp(a.y - b.y, -0.5, 0.5) * w * 0.6; k.root.position.set(S.p.x, S.p.y, S.p.z); k.root.updateWorldMatrix(true, true); }
    // her. Where she comes from depends on the night; what she does with her hands does not
    const first = v === 1 || v === 3 ? 0.0 : 1.2, q = key(t, [1.2, 0], [1.8, 1, 'o']), kneel = t > 1.7 && t < FREE + 0.12; S.hush.root.visible = t > first;
    if (t > first) {
      const near = S.p.z - 1.45 + 0.28 * lift, z0 = { 0: -1.0, 1: -1.35, 2: -2.6, 3: 0.62 }[v], z = v === 3 ? lerp(z0, S.p.z + 0.98, smooth(1.2, 1.7, t)) : lerp(z0, near, q), y = v === 0 ? lerp(1.7, 0, q) : 0; if (t < FREE) S.hz = z;
      const mode = kneel ? 'grab' : t >= FREE ? 'carry' : v === 1 ? (t < 1.15 ? 'reach' : 'chase') : v === 3 ? 'still' : 'reach', yaw = v === 3 ? 0 : PI;
      S.hush.update(dt, { x: v === 2 ? lerp(-1.4, 0, q) : 0, y: y + 0.12 * smooth(FREE + 0.6, FREE + 2, t), z: S.hz, yaw, mode, lit: 0.85, speed: q > 0 && q < 1 && v !== 3 ? 2.4 : 0, look: { x: S.p.x, y: 0.7, z: S.p.z } });
      if (kneel) S.hush.root.traverse(o => { const u = o.isMesh && o.material.userData?.u; if (u?.uSuck) u.uSuck.value = 0; }); // nobody was screaming, from here
      if (v === 3 && t < 1.7) { const w = 1 - smooth(1.25, 1.7, t); k.anchors.head.getWorldPosition(c); for (const [n, d] of [['R', 1], ['L', -1]]) place(S.hush, n, S.g.localToWorld(S.g.worldToLocal(a.copy(c)).add(V(d * 0.24, 0.0, -0.17))).clone(), V(-d, 0.1, -0.12).transformDirection(S.g.matrixWorld), V(d, -0.6, 0.4).transformDirection(S.g.matrixWorld), w); }
      const hold = smooth(1.7, 2.0, t) * (1 - smooth(FREE + 0.35, FREE + 0.7, t));
      if (hold > 0) { k.anchors.chest.getWorldPosition(c); S.g.worldToLocal(c); const dz = v === 3 ? 0.12 : -0.14; for (const [n, d] of [['R', v === 3 ? 1 : -1], ['L', v === 3 ? -1 : 1]]) place(S.hush, n, S.g.localToWorld(a.set(c.x + d * 0.17, c.y - 0.07 + tug, c.z + dz)).clone(), V(-d * 0.25, 0.25, v === 3 ? -1 : 1).transformDirection(S.g.matrixWorld), V(d, -0.7, 0).transformDirection(S.g.matrixWorld), hold); }
      if (S.bare && t > 2.0) strip(t, d1 => S.g.localToWorld(d1).clone());
      S.hush.anchors.arms.getWorldPosition(a); S.g.worldToLocal(a); S.h.set(a.x, a.y - 1.3, a.z + (v === 3 ? -0.1 : 0.1));
    }
    S.glove?.update(0.95, S.off || 0, S.at, S.fall || 0, t);
    if (S.torch) { const r = smooth(1.15, 2.0, t); S.torch.visible = true; S.torch.position.set(lerp(0.3, 0.9, r), t < 1.15 ? 0.75 : Math.max(0.045, 0.75 - 6 * (t - 1.15) ** 2 * 1.6), lerp(-0.15, -0.55, r)); S.torch.rotation.set(0, lerp(PI / 2, PI * 3, r), 0); S.torch.children[2].visible = t > 1.5; }
    if (t > FREE && !S.broke) { S.broke = true; S.arm.anchors.hand.getWorldPosition(a); W.bits.burst({ n: 16, x: a.x, y: a.y + 0.1, z: a.z, r: 0.1, h: 0.2, colors: ['#d8a03c', '#8a5a1c', '#ffd070'], size: 0.035, speed: 2, up: 2.6, floor: S.rec.y || 0 }); }
    S.glow.material.opacity = 0.55 * smooth(2.0, FREE + 0.4, t); S.glow.position.set(S.h.x * up, 0.02, lerp(S.p.z - 0.7, S.hz + 0.3 * -back, up));
  }
  /** She has him by the glove as well. One hand leaves the child, takes hold of the cuff, and pulls; and there is the brass */
  function strip(t, W3) {
    const F = S.free, go = smooth(2.0, 2.4, t) * (1 - smooth(F + 0.05, F + 0.45, t)), pull = smooth(2.5, 2.9, t); S.at ||= V();
    if (pull < 1) { S.arm.rig.by.ha.getWorldPosition(E2); S.g.worldToLocal(E2); if (pull <= 0) S.from = E2.clone(); }
    if (go > 0 && S.from) { const to = a2.copy(S.from).add(V(0, 0.12, 0)).lerp(b2.set(S.from.x - 0.62, 1.15, S.from.z - 0.75), pull); place(S.hush, 'L', W3(to), V(-0.1, -1, 0.35).transformDirection(S.g.matrixWorld), V(-1, -0.2, 0).transformDirection(S.g.matrixWorld), go); }
    S.hush.rig.by.haL.getWorldPosition(E2); S.g.worldToLocal(E2); S.off = pull; if (t < F + 0.12) S.at.copy(E2).add(V(0, -0.1, 0)); S.fall = smooth(F + 0.12, F + 0.75, t);
  }
  return {
    get open() { return !!S; }, dur: REPLAY,
    /** record is one of state.catches; o: {t, v: which of the four, kind: whose body, variant, wear, yaw} */
    frame(rec, o = {}) {
      const end = REPLAY + (rec.by === 'longhand' && o.bare ? BARE : 0), t = clamp(o.t || 0, 0, end); idle = 0; if (o.t > end + 0.05) { close(); return false; }
      if (!S || S.rec !== rec && (S.rec.t !== rec.t || S.rec.pid !== rec.pid || S.rec.x !== rec.x) || t < S.t - 0.02) open(rec, o);
      let d = t - S.t; if (d > 0) { const n = Math.ceil(d / 0.034); for (let i = 0; i < n; i++) step(d / n); } return true;
    },
    sweep(dt) { if (S && (idle += dt) > 0.4) close(); }, close, dispose: close,
  };
}
