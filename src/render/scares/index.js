// playScare(k, opts), and the last word on the camera. The hook render/index.js or main needs is at the bottom of this file.
import { THREE, clamp, rig } from './kit.js';
import { createStage, key } from './stage.js';
import { CATCHES, gentleCatch } from './catches.js';
import { CAM, WORLD, QUIET, SOFT, snagFrame, TOYS } from './moments.js';
import { HUSH } from './hush4.js'; import { TUCK } from './tuck.js';
import { NIGHTS } from './nights.js'; import { AGAIN } from './again.js';
import { createPuffs, createBits } from './fx.js';
import { createReplay } from './replay.js';
import { createCharacter } from '../characters/index.js';
import { haloTexture } from '../characters/core.js';
import { ROOMS } from '../../shared/mapdata.js';

export { SOFT };
const DEFS = { ...CAM, ...CATCHES, tuck: TUCK }, defOf = (k, o) => k === 'catch_hush' ? HUSH[(((o.v ?? o.seed ?? 0) % 4) + 4) % 4] : (o.again === 1 && AGAIN[k]) || (NIGHTS[k]?.[o.v]?.cam ?? DEFS[k]), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/** ctx (all optional): renderer, view() -> last view, foe(id) -> live foe record, make(kind, opts) -> character, puffs, bits, waltz(on), flash(), mark(id, {look, face, freeze}) */
export function createScares(scene, { onSfx, ctx = {} } = {}) {
  const stage = createStage(scene), extras = {}, actors = {}; let cur = null, me = null, last = 0, spots = 0, turn = 0, times = {}; const place = o => { if (o.k === 'toy_eyes' && !o.placed) [o.x, o.y, o.z] = TOYS[((o.n || 1) - 1) % TOYS.length]; return o; }; // the event says who, not which toy
  const own = { puffs: ctx.puffs ? null : createPuffs(scene), bits: ctx.bits ? null : createBits(scene, 60) };
  stage.extra = (id, make) => { const o = extras[id] ||= make(); o.rotation.order = 'ZYX'; return o; };
  stage.actor = kind => { // a whole character standing on the stage in front of the lens
    if (!actors[kind]) { const c = actors[kind] = createCharacter(kind, { quality: 2 }); c.root.traverse(o => { o.frustumCulled = false; if (o.isMesh || o.isSprite) { o.renderOrder += 1001; o.castShadow = false; } }); c.st = 0; c.pose = (s, t) => { const dt = t < c.st ? 0.1 : t - c.st; c.st = t; c.update(Math.min(0.1, dt), s); }; }
    if (actors[kind].root.parent !== stage.root) stage.root.add(actors[kind].root); return actors[kind];
  };
  const eye = new THREE.Vector3(), e = new THREE.Euler(0, 0, 0, 'YXZ'), flat = new THREE.Euler(), off = new THREE.Vector3(), W0 = [];
  const sfx = (k, o) => { o?.onSfx ? o.onSfx(k, o) : onSfx?.(k, o); };

  // ---------------------------------------------------------------- the lens
  const baseFov = camera => camera.aspect < 1 ? 78 : 62;
  function apply(camera, keep, m) { // stage.view offsets -> camera
    const w = stage.view; e.setFromQuaternion(camera.quaternion);
    if (!keep) camera.position.copy(eye);
    off.set(w.x * m, 0, w.z * m).applyEuler(flat.set(0, e.y, 0)); camera.position.add(off); camera.position.y += w.y * m; if (me && !keep) camera.position.y = Math.max(me.y + 0.22, camera.position.y);
    e.set(clamp(e.x * (keep ? 1 : 0.4) + w.pitch * m, -1.5, 1.5), e.y + w.yaw * m, w.roll * m); camera.quaternion.setFromEuler(e); camera.rotation.order = 'YXZ';
    camera.fov = baseFov(camera) + w.fov * (m < 1 ? 0.35 : 1); camera.near = stage.cast.length ? 0.025 : 0.07; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); stage.end(camera);
  }
  function draw(def, t, o, camera) {
    if (o.x !== undefined) { e.setFromQuaternion(camera.quaternion); o = { ...o, rel: wrap(Math.atan2(camera.position.x - o.x, camera.position.z - o.z) - e.y) }; }
    if (!def.keep) { const p = o.at || me; if (p) eye.set(p.x, p.y + 1.5, p.z); else eye.copy(camera.position); }
    stage.third = !!me && Math.hypot(camera.position.x - me.x, camera.position.z - me.z) > 0.9; stage.look0 = { x: e.setFromQuaternion(camera.quaternion).x, y: e.y }; stage.foe = ctx.foe; stage.me = me; stage.camera = camera; stage.begin(camera, { ...o, t, keepRig: def.keep && W.rigged }); camera.fov = baseFov(camera);
    if (o.gentle && CATCHES[o.k]) gentleCatch(def, t, stage); else def.frame(t, stage, o);
    if (o.gentle && def.keep) { stage.view.yaw *= 0.2; stage.veil.material.uniforms.uEdge.value *= 0.6; }
    apply(camera, def.keep, o.gentle ? (def.soft ? 0.7 : 0.2) : stage.amt);
  }
  // the hedge has you: a layer of its own, under any real scare
  const snag = { on: false, k: 0, want: 0, t: 0, tear: 0, jolt: 0, o: {} };
  function drawSnag(camera, dt) {
    const g = snag; g.t += dt; if (g.want < g.k - 0.03) { g.jolt = 1; } g.k += (g.want - g.k) * Math.min(1, dt * 14); g.jolt = Math.max(0, g.jolt - dt * 5);
    if (!g.on) { g.tear += dt / 0.35; if (g.tear >= 1) { Object.assign(g, { k: 0, t: 0, tear: 0, want: 0 }); return false; } }
    stage.camera = camera; stage.begin(camera, { ...g.o, t: g.t }); snagFrame(stage, g.t, g.o.gentle ? g.k * 0.5 : g.k, g.tear, g.jolt); apply(camera, true, g.o.gentle ? 0.3 : stage.amt); return true;
  }
  const clean = camera => { stage.off(); camera.near = 0.07; camera.fov = baseFov(camera); camera.updateProjectionMatrix(); };

  // ---------------------------------------------------------------- the room
  const W = { scene, eye: new THREE.Vector3(0, 1.5, 0), get renderer() { return ctx.renderer; },
    foe: id => ctx.foe?.(id) || null, film: () => ctx.film?.(), foes: k => ctx.foes?.(k) || [], puffs: ctx.puffs || own.puffs, bits: ctx.bits || own.bits, busy: () => !!cur && !cur.def.keep, hero: n => stage.hero(n),
    make(kind, { variant = 0, scene: into = scene } = {}) { const c = ctx.make?.(kind, { variant }) || createCharacter(kind, { variant, quality: ctx.quality?.() ?? 2 }); into.add(c.root); c.root.visible = true; const d = c.dispose.bind(c); c.dispose = () => { c.root.removeFromParent(); d(); }; return c; },
    yawTo: o => Math.atan2(o.x - W.eye.x, o.z - W.eye.z), flash: () => { if (!W.o?.reduceFlash && !W.o?.gentle) ctx.flash?.(); }, waltz: on => ctx.waltz?.(on),
    look: (id, v) => ctx.mark?.(id, 'look', v), light: (id, v) => ctx.mark?.(id, 'lit', v), face: (id, v) => ctx.mark?.(id, 'face', v), freeze: (id, v) => ctx.mark?.(id, 'freeze', v),
    pose: (id, f) => ctx.mark?.(id, 'pose', f), hide: (id, v) => ctx.mark?.(id, 'hide', v), party: () => ctx.party?.() || 1, mates: () => ctx.mates?.() || [], door: id => ctx.door?.(id) || null, lean: id => ctx.lean?.(id) || [ROOMS[id]?.low ?? ROOMS[id]?.y ?? 0, 0.17], sfx: (k, at) => sfx(k, { ...W.o, ...at }), get stage() { return stage; },
    meNow: () => me, meChar: () => me && { kind: me.char || 'milo', variant: me.variant || 0 }, wear: () => me?.wear,
    disc(r, color) { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: haloTexture(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.renderOrder = 3; return m; },
    /** a pane that shows its own little scene: a mirror, or (paint) a portrait */
    glass(w, h, paint) {
      const rt = new THREE.WebGLRenderTarget(320, Math.round(320 * h / w), { samples: 4 }), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(); sc.background = new THREE.Color(paint ? 0x1a120c : 0x05070d);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, uniforms: { uT: { value: rt.texture }, uA: { value: 1 }, uP: { value: paint ? 1 : 0 } },
        vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform sampler2D uT; uniform float uA, uP; varying vec2 vU; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
          void main(){ vec2 q = vU * 2.0 - 1.0; vec3 c;
            if (uP > 0.5) { vec2 b = vec2(n(vU * vec2(46.0, 90.0)), n(vU.yx * vec2(60.0, 50.0) + 7.0)) - 0.5; c = texture2D(uT, vU + b * 0.012).rgb; float l = dot(c, vec3(0.3, 0.6, 0.1)); c = mix(vec3(l), c, 0.75) * vec3(1.05, 0.86, 0.6) + vec3(0.03, 0.022, 0.012) * (1.0 - dot(q, q) * 0.5); float cr = abs(n(vU * 26.0) - 0.5) + 0.5 * abs(n(vU * 61.0) - 0.5); c *= 0.86 + 0.14 * smoothstep(0.0, 0.05, cr); c *= 1.0 - 0.45 * dot(q, q) * 0.5; c *= 0.85; gl_FragColor = vec4(c, uA); }
            else { c = texture2D(uT, vec2(1.0 - vU.x, vU.y)).rgb * vec3(0.72, 0.8, 0.95); float s = n(vU * 5.0) * n(vU * 23.0); c = c * (0.75 + 0.25 * s) + vec3(0.012, 0.018, 0.03) * (1.0 + 2.0 * s); float e = pow(abs(q.x), 5.0) + pow(abs(q.y), 5.0); gl_FragColor = vec4(c, uA * smoothstep(1.02, 0.86, e)); } }` }));
      m.renderOrder = 3; scene.add(m);
      return { mesh: m, scene: sc, cam, render(r) { const o = r.getRenderTarget(), sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.clear(); r.render(sc, cam); r.setRenderTarget(o); r.shadowMap.autoUpdate = sh; }, dispose() { scene.remove(m); rt.dispose(); m.material.dispose(); m.geometry.dispose(); } };
    } };
  let world = [];
  function startWorld(k, o) { const make = NIGHTS[k]?.[o.v]?.world ?? WORLD[k]; if (!make) return; W.o = o; const old = world.find(q => q.k === k); if (old) { old.it.dispose(); world = world.filter(q => q !== old); } const it = make(W, o); if (it) world.push({ k, it, t: 0, o }); }
  function stepWorld(dt, camera) { W.eye.copy(camera.position); for (const q of world) { W.o = q.o; if (!q.it.update(q.t, dt, camera)) { q.it.dispose(); q.dead = 1; } q.t += dt; } if (world.some(q => q.dead)) world = world.filter(q => !q.dead); }

  const api = {
    stage, W, kinds: Object.keys({ ...DEFS, ...WORLD }), get active() { return cur; }, get busy() { return !!cur && !cur.def.keep; }, ownsSound: k => !!DEFS[k]?.sfx?.length, get worldCount() { return world.length; },
    /** 0..1: how black the picture is right now. Hold view.fade at this until the wake scene takes over and nothing peeks through. */
    get blackout() { return cur ? stage.veil.material.uniforms.uBlack.value : 0; },
    play(k, o = {}) {
      const amt = typeof o.k === 'number' ? o.k : o.amount ?? 1; o = place({ ...o, k }); if (k === 'hush_spot') o.again ??= spots++ > 0;
      if (k === 'snag' && !o.release) { if (!snag.on) Object.assign(snag, { t: 0, tear: 0, k: 0 }); snag.on = true; snag.want = amt; snag.o = o; return true; }
      if (k === 'snag_free' || k === 'snag') { if (snag.on) { snag.on = false; sfx('scare_briar_tear', o); } return true; }
      if (k === 'catch_hush' && o.slip) o.v = 0; // torn loose in half a second: it has to be her face
      else if (k === 'catch_hush') { o.v ??= o.seed ?? turn; turn = (o.v + 1) % 4; }
      if (AGAIN[k] && o.again === undefined) { const n = times[k] = (times[k] ?? -1) + 1; o.again = n % 2; } // the same face twice in one night is only a face
      startWorld(k, o); const def = defOf(k, o); if (!def) return !!WORLD[k] || QUIET.has(k);
      const pri = d => d.hero ? 4 : d.pri || 0; if (cur && pri(cur.def) > pri(def)) return true; // never step on a catch
      cur = { k, def, o, t: 0, fired: 0 }; return true;
    },
    /** a friend shook you awake in the middle of it */
    cut(k) { if (cur?.k === k) { const f = !!last; cur = null; if (f) last = 1; } },
    /** how hard the hedge holds, 0..1; null lets go */
    setSnag(k, o = {}) { if (k > 0) { if (!snag.on) api.play('snag', o); snag.want = k; } else if (snag.on) api.play('snag_free', snag.o); },
    setMe(p) { me = p; },
    /** call last each frame: moves the room's moments on, then takes the camera if something has you. True while it does. */
    camera(camera, dt) {
      own.puffs?.begin(); stepWorld(dt, camera); own.puffs?.end(); own.bits?.update(dt); api.replay.sweep(dt);
      if (cur) {
        const c = cur; for (const [at, k] of c.def.sfx || []) if (at >= c.fired && at <= c.t && !(c.o.gentle && !c.def.soft)) sfx(k, c.o); c.fired = c.t + 1e-6;
        draw(c.def, c.t, c.o, camera); c.t += dt; last = 1; if (c.o.slip && c.t > c.o.slip) { cur = null; clean(camera); sfx('scare_briar_tear', c.o); api.play('hit', { ...c.o, slip: 0 }); return true; } // torn loose: it had you, and now it has not
        if (c.t > c.def.dur + dt) { cur = null; clean(camera); if (c.o.tuck) api.play('tuck', { ...c.o, tuck: 0, v: undefined }); } return true;
      }
      if ((snag.on || snag.t > 0) && drawSnag(camera, dt)) { last = 1; return true; }
      if (last) { last = 0; clean(camera); } return false;
    },
    /** dev and tests: one frame of scare k at time t, stepped from the start if it lives in the room */
    at(k, t, o = {}, camera) {
      o = place({ ...o, k }); if (k === 'snag') { stage.camera = camera; stage.begin(camera, { ...o, t }); snagFrame(stage, t, o.amount ?? 1, o.tear || 0, o.jolt || 0); apply(camera, true, stage.amt); return; }
      while (world.length) world.pop().it.dispose(); W.eye.copy(camera.position); startWorld(k, o); const n = Math.max(1, Math.ceil(t * 30)); for (let i = 0; i <= n && world.length; i++) { own.puffs?.begin(); stepWorld(t / n, camera); own.puffs?.end(); own.bits?.update(t / n); }
      const def = defOf(k, o); if (def && t <= def.dur) draw(def, t, o, camera); else clean(camera);
    },
    replay: createReplay(W),
    /** build what can be built early: one thing per call, false when there is nothing left */
    warm: (() => { const jobs = ['heroHush', 'heroGear', 'heroSuet', 'heroNettle', 'heroKeeper', 'heroLatch', 'heroThorne', 'heroLocker'].map(n => () => stage.hero(n)); return () => { const j = jobs.shift(); if (j) j(); return jobs.length > 0; }; })(),
    clear(camera) { cur = null; spots = 0; turn = 0; times = {}; Object.assign(snag, { on: false, k: 0, t: 0, tear: 0, want: 0 }); while (world.length) world.pop().it.dispose(); if (camera) clean(camera); else stage.off(); },
    dispose() { api.clear(); api.replay.dispose(); for (const c of Object.values(actors)) c.dispose(); own.puffs?.dispose(); own.bits?.dispose(); stage.dispose(); },
  };
  return api;
}

/* How this reaches the camera: see the end of characters/actors.js. camera(camera, dt) must be the last thing that touches the camera in a frame. */
