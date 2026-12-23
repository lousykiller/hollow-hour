// playScare(k, opts), and the last word on the camera. See the bottom of the file for the hook render/index.js needs.
import { THREE, clamp } from './kit.js';
import { createStage, key } from './stage.js';
import { CATCHES, gentleCatch } from './catches.js';

export function createScares(scene, { onSfx, ctx = {} } = {}) {
  const stage = createStage(scene); let cur = null, me = null;
  const eye = new THREE.Vector3(), e = new THREE.Euler(0, 0, 0, 'YXZ'), off = new THREE.Vector3();
  const sfx = (k, o) => { o?.onSfx ? o.onSfx(k, o) : onSfx?.(k, o); };
  function draw(def, t, o, camera) {
    stage.camera = camera; stage.begin(camera, { ...o, t });
    const baseFov = camera.aspect < 1 ? 78 : 62; camera.fov = baseFov;
    if (def.world) { def.frame(t, stage, o); } else if (o.gentle && def.hero) gentleCatch(def, t, stage); else def.frame(t, stage, o);
    const w = stage.view, m = o.gentle ? 0.2 : stage.amt;
    // from wherever the follow camera was, straight into your own eyes
    if (!def.keep) { const p = o.at || me; if (p) eye.set(p.x, p.y + 1.5, p.z); else eye.copy(camera.position); e.setFromQuaternion(camera.quaternion); camera.position.copy(eye); }
    else e.setFromQuaternion(camera.quaternion);
    off.set(w.x * m, 0, w.z * m).applyEuler(new THREE.Euler(0, e.y, 0)); camera.position.add(off); camera.position.y += w.y * m; if (me && !def.keep) camera.position.y = Math.max(me.y + 0.22, camera.position.y);
    e.set(clamp(e.x * (def.keep ? 1 : 0.4) + w.pitch * m, -1.5, 1.5), e.y + w.yaw * m, w.roll * m); camera.quaternion.setFromEuler(e); camera.rotation.order = 'YXZ';
    camera.fov = baseFov + w.fov; camera.near = stage.cast.length ? 0.025 : 0.07; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); stage.end(camera);
  }
  const api = {
    stage, kinds: Object.keys(CATCHES),
    get active() { return cur; }, get busy() { return !!cur && !!cur.def.hero; },
    play(k, o = {}) { const def = CATCHES[k]; if (!def) return false; cur = { k, def, o, t: 0, fired: 0 }; return true; },
    setMe(p) { me = p; },
    camera(camera, dt) {
      if (!cur) return false; const c = cur;
      for (const [at, k] of c.def.sfx || []) if (at >= c.fired && at <= c.t && !(c.o.gentle && !c.def.soft)) sfx(k, c.o); c.fired = c.t + 1e-6;
      draw(c.def, c.t, c.o, camera); c.t += dt;
      if (c.t > c.def.dur + dt) { cur = null; stage.off(); camera.near = 0.07; camera.fov = camera.aspect < 1 ? 78 : 62; camera.updateProjectionMatrix(); } return true;
    },
    /** dev and tests: one frame of scare k at time t */
    at(k, t, o, camera) { draw(CATCHES[k], t, o || {}, camera); },
    dispose() { stage.dispose(); },
  };
  return api;
}
