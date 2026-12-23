// createRender(canvas, {quality:'auto'|0|1|2, world}) -> the whole picture. See docs/TECH.md.
import * as THREE from 'three';
import { filmSeat } from '../shared/film.js';
import * as mapdata from '../shared/mapdata.js';
import { makeLit, shared } from './world/materials.js';
import { CLOCK_SOCKETS } from './world/mansion.js';
import { LAMPS } from './world/bake.js';
import { createWorldView } from './world/index.js';
import { createPost } from './post.js';
import { createRig } from './camera.js';
import { createPowers } from './powers.js';

export { makeLit, shared, LAMPS, CLOCK_SOCKETS };

export function createRender(canvas, opts = {}) {
  const auto = opts.quality === undefined || opts.quality === 'auto';
  const mobile = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent), weak = (navigator.deviceMemory || 4) <= 2 || (navigator.hardwareConcurrency || 4) <= 2;
  const light = opts.light || 0; let tier = light ? 0 : auto ? (weak ? 0 : mobile ? 1 : 2) : +opts.quality;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  renderer.info.autoReset = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02030a);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.07, 220); camera.rotation.order = 'YXZ';

  const world = createWorldView({ renderer, scene, quality: tier, map: mapdata, syncBake: opts.syncBake, only: opts.only }), { mansion, matlib, fx, roomAt } = world;
  const post = createPost(renderer);
  const rig = createRig(mapdata, { solids: world.solids, doors: world.doors });

  const extras = [], hooks = [];
  const powers = createPowers({ scene, rig, fx, renderer }); hooks.push((view, dt, ctx) => powers.update(view, dt, ctx));
  let frameAvg = 16, goodT = 0, badT = 0, scale = light > 1 ? 0.75 : 1, firstFrame = true, fear = 0, flashFear = 0, info = { draws: 0, triangles: 0 };

  function resize() {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    const pr = (tier === 0 ? Math.min(dpr, 1) * (light === 1 ? 1 : 0.8) : tier === 1 ? Math.min(dpr, 1.35) : Math.min(dpr, 2)) * scale;
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    post.setSize(Math.round(w * pr), Math.round(h * pr), tier);
  }
  resize();

  function update(view = {}, dt = 0.016) {
    const state = view.state || {}, input = view.input || {}, players = state.players || {};
    const me = players[view.me] || Object.values(players)[0] || { ...mapdata.SPAWN, st: 'ok' };
    const snap = firstFrame || !!view.snap;
    world.tick(view, dt); // doors first, so the camera knows what is open
    const cam = view.shot ? rig.film(camera, view.shot, me, dt, view) : rig.update(camera, me, input, dt, { reduceMotion: view.reduceMotion, gentle: view.gentle, snap, focus: view.focus, hurry: !!view.chase, seat: me.hold?.id?.startsWith('film:') && state.puz?.film?.run ? filmSeat(camera.aspect) : null }); if (view.shot) rig.seat = 0;
    const { here } = world.update(view, dt, camera, { cam, me, firstPerson: rig.firstPerson, seat: rig.seat, free: rig.free, during: ctx => {
      for (const e of extras) if (e.room) e.obj.visible = ctx.visible.has(e.room);
      for (const h of hooks) h(view, dt, ctx);
    } });

    // post uniforms
    flashFear = Math.max(0, flashFear - dt * 0.9);
    fear += ((view.fear || 0) - fear) * Math.min(1, dt * 3);
    post.uniforms.uFear.value = Math.min(1, fear + flashFear);
    post.uniforms.uSleep.value = view.sleep ?? (me.st === 'asleep' ? 0.8 : 0);
    post.uniforms.uDawn.value = world.dawn(here); post.uniforms.uScratch.value.set(...world.sight.scratch);
    post.uniforms.uFade.value = view.fade || 0; post.uniforms.uExposure.value = (view.exposure ?? 1.35) * (view.menu ? 1 : 0.7 + 0.6 * (view.brightness ?? 0.5));

    renderer.info.reset();
    post.render(scene, camera);
    info = { draws: renderer.info.render.calls, triangles: renderer.info.render.triangles };
    firstFrame = false;
    if (auto && !view.snap) adapt(dt);
  }
  function adapt(dt) {
    if (dt > 0.2) return;
    frameAvg += (dt * 1000 - frameAvg) * 0.05;
    badT = frameAvg > 26 ? badT + dt : 0; goodT = frameAvg < 17.5 ? goodT + dt : 0;
    if (badT > 2.5) { badT = 0; if (scale > 0.75) scale -= 0.12; else if (tier > 0) { tier--; scale = 1; } resize(); }
    else if (goodT > 8) { goodT = 0; if (scale < 1) { scale = Math.min(1, scale + 0.12); resize(); } else if (tier < 2 && !mobile) { tier++; resize(); } }
  }

  /** Build every shader in the house without freezing the page. The key of a shader includes where it draws to, so the real target is set while they are asked for. */
  async function warm() {
    world.tick({ state: {} }, 0.016); world.update({ state: {}, snap: true }, 0.016, camera, { cam: null, me: { ...mapdata.SPAWN, st: 'ok' }, firstPerson: false, free: rig.free, during() {} });
    post.aim(); let p; try { p = renderer.compileAsync(scene, camera); } finally { renderer.setRenderTarget(null); }
    await Promise.race([p, new Promise(r => setTimeout(r, 12000))]);
  }

  return {
    /** Build an object's shaders in the background, before it is wanted. */
    prepare(o) { post.aim(); try { renderer.compileAsync(o, camera, scene).catch(() => {}); } finally { renderer.setRenderTarget(null); } },
    warm, camera, scene, renderer, world, matlib, mansion, powers, ready: world.ready, update, resize, makeLit, fx, rig,
    onProgress: world.onProgress,
    /** add a dynamic object (character, prop group); pass room to cull it with that room */
    add(obj, { room, update: fn } = {}) { scene.add(obj); extras.push({ obj, room }); if (fn) hooks.push(fn); return obj; },
    onFrame(fn) { hooks.push(fn); },
    isRoomVisible: id => world.visible.has(id),
    get visibleRooms() { return world.visible; },
    /** 0..1: how opaque the local player's model should be (0 in first person) */
    get playerFade() { return rig.fade; },
    /** 0..1: how far the local player's eyes have gone to the film */
    get seat() { return rig.seat; },
    roomAt,
    shake(a = 0.6) { rig.shake(a); },
    flash() { world.lightning(); },
    playScare(k, o = {}) {
      const strength = o.gentle ? 0.35 : 1;
      rig.shake(0.7 * strength); flashFear = Math.max(flashFear, 0.9 * strength);
      if (k === 'window' || k === 'lightning' || k === 'face') world.lightning();
    },
    get quality() { return tier; }, light,
    setQuality(q) { tier = q; scale = 1; resize(); },
    stats() {
      return { draws: info.draws, triangles: info.triangles, memory: { ...world.stats(), targetMB: +(post.bytes() / 1048576).toFixed(1), geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }, tier, visible: [...world.visible] };
    },
    dispose() { post.dispose(); world.dispose(); renderer.dispose(); },
  };
}
