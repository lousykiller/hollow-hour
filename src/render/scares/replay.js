// One old catch, seen from outside: the brass hand takes the ankle, and the Hush takes the child back from it.
// frame(record, {t}) is driven by time alone, about 4.2 s long, and can stand inside any scene.
import { THREE, V, clamp, lerp, smooth, PI } from './kit.js';
import { key } from './stage.js';

export const REPLAY = 4.2;
export function createReplay(W) {
  let S = null, idle = 0; const a = new THREE.Vector3(), b = new THREE.Vector3();
  function close() { if (!S) return; for (const c of [S.kid, S.arm, S.hush]) c.dispose(); W.scene.remove(S.g, S.glow); S.glow.material.dispose(); S = null; }
  function open(rec, o) {
    close(); const g = new THREE.Group(); W.scene.add(g); g.position.set(rec.x, rec.y || 0, rec.z); g.rotation.y = o.yaw ?? rec.yaw ?? 0;
    S = { rec, g, t: 0, kid: W.make(o.kind || rec.char || 'milo', { variant: o.variant || 0, scene: g }), arm: W.make('arm', { scene: g }), hush: W.make('hush', { scene: g }), glow: W.disc(1.7, 0xffb060), grab: null, broke: false }; g.add(S.glow); S.glow.rotation.x = -PI / 2; if (o.wear) S.kid.setHat?.(o.wear); step(0);
  }
  function step(dt) {
    S.t += dt; const t = S.t, k = S.kid, L = o => o;
    // the hand: up through the boards behind them, slowly, then not slowly
    const am = t < 0.95 ? 'rise' : t < 2.12 ? 'grab' : 'retract'; S.arm.root.visible = t > 0.2 && t < 3.1; if (t > 0.2) S.arm.update(am === 'rise' ? dt * 0.55 : dt, L({ x: 0.05, y: 0, z: 1.75, yaw: 0, mode: am, lit: 0.9 }));
    // the child
    const up = smooth(2.08, 2.75, t); let s;
    if (t < 1.18) s = { x: 0, y: 0, z: 0, yaw: 0.25 * Math.sin(t * 2.2), anim: t < 0.55 ? 'idle' : 'scared', scared: t > 0.4, look: t < 0.55 ? { x: -1.4, y: 1.2, z: -2 } : { x: 1.2, y: 1.4, z: 0.6 } };
    else if (t < 2.14) { // the ankle stays in the fist: place the body so they meet
      s = { x: S.p.x, y: 0, z: S.p.z, yaw: 0, anim: 'dragged' };
    } else s = { x: lerp(S.p.x, S.h.x, up), y: lerp(0, S.h.y, up), z: lerp(S.p.z, S.h.z, up), yaw: lerp(0, PI * 0.5, up), anim: up < 0.12 ? 'dragged' : 'held' };
    if (!S.p) S.p = V(0, 0, 0); if (!S.h) S.h = V(0, 1, 0);
    k.setFace?.(t > 2.9 ? 'asleep' : null); k.update(dt, { ...s, lit: 0.95 });
    if (t >= 1.05 && t < 2.14) { S.g.updateWorldMatrix(true, true); S.arm.anchors.hand.getWorldPosition(a); k.anchors.ankle.getWorldPosition(b); S.g.worldToLocal(a); S.g.worldToLocal(b); const w = smooth(1.12, 1.3, t); S.p.x += clamp(a.x - b.x, -1, 1) * w * 0.6; S.p.z += clamp(a.z - b.z, -1, 1) * w * 0.6; }
    // her: out of the dark above, down on one side, and up again with them
    S.hush.root.visible = t > 1.25; if (t > 1.25) { const q = key(t, [1.25, 0], [1.75, 1, 'o']); S.hush.update(dt, { x: lerp(-2.6, -0.95, q), y: lerp(1.6, 0, q) + 0.12 * smooth(2.8, 4.2, t), z: lerp(-1.4, 0.35, q), yaw: -PI / 2, mode: t < 2.05 ? 'reach' : 'carry', lit: 0.85, speed: q < 1 ? 2 : 0, look: t < 2.05 ? null : { x: -0.3, y: 1.6, z: 0.35 } });
      S.hush.anchors.arms.getWorldPosition(a); S.g.worldToLocal(a); S.h.set(a.x + 0.16, a.y - 1.32, a.z); }
    if (t > 2.12 && !S.broke) { S.broke = true; S.g.localToWorld(a.set(0.05, 0.4, 1.2)); W.bits.burst({ n: 16, x: a.x, y: a.y, z: a.z, r: 0.1, h: 0.2, colors: ['#d8a03c', '#8a5a1c', '#ffd070'], size: 0.035, speed: 2, up: 2.6, floor: S.rec.y || 0 }); }
    S.glow.material.opacity = 0.55 * smooth(2.2, 3.2, t); S.glow.position.set(-0.3, 0.02, 0.35);
  }
  return {
    get open() { return !!S; }, dur: REPLAY,
    /** record is one of state.catches; o: {t, kind: whose body, variant, wear, yaw} */
    frame(rec, o = {}) {
      const t = clamp(o.t || 0, 0, REPLAY); idle = 0; if (o.t > REPLAY + 0.05) { close(); return false; }
      if (!S || S.rec !== rec && (S.rec.t !== rec.t || S.rec.pid !== rec.pid) || t < S.t - 0.02) open(rec, o);
      let d = t - S.t; if (d > 0) { const n = Math.ceil(d / 0.034); for (let i = 0; i < n; i++) step(d / n); } return true;
    },
    sweep(dt) { if (S && (idle += dt) > 0.4) close(); }, close, dispose: close,
  };
}
