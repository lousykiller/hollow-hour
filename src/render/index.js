// createRender(canvas, {quality:'auto'|0|1|2, world}) -> the whole picture. See docs/TECH.md.
import * as THREE from 'three';
import * as mapdata from '../shared/mapdata.js';
import { createTextures } from './world/textures.js';
import { createMatLib } from './world/matlib.js';
import { makeLit, shared } from './world/materials.js';
import { buildMansion, CLOCK_SOCKETS, T } from './world/mansion.js';
import { bake, LAMPS } from './world/bake.js';
import { createRoomLights, createDynamicLights, buildSprites } from './world/lights.js';
import { createFx } from './world/fx.js';
import { createSky } from './world/sky.js';
import { createPost } from './post.js';
import { createRig } from './camera.js';
import { YARD_MOON, TOWER_MOON } from './world/exterior.js';
import { dialTexture } from './world/dial.js';

export { makeLit, shared, LAMPS, CLOCK_SOCKETS };

export function createRender(canvas, opts = {}) {
  const auto = opts.quality === undefined || opts.quality === 'auto';
  const mobile = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent), weak = (navigator.deviceMemory || 4) <= 2 || (navigator.hardwareConcurrency || 4) <= 2;
  let tier = auto ? (weak ? 0 : mobile ? 1 : 2) : +opts.quality;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  renderer.info.autoReset = false; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02030a);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.07, 220); camera.rotation.order = 'YXZ';

  const textures = createTextures({ scale: tier === 0 ? 0.5 : 1, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) });
  const matlib = createMatLib(textures, { lambert: tier === 0 });
  const mansion = buildMansion(mapdata, opts.world, matlib); scene.add(mansion.group);
  // clock faces
  const dialTex = dialTexture();
  for (const d of mansion.dials) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(d.R, 48), d.glow ? new THREE.MeshBasicMaterial({ map: dialTex, color: new THREE.Color(1.5, 1.2, 0.8) }) : makeLit(new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.5, emissive: 0xffffff, emissiveMap: dialTex, emissiveIntensity: 0.05 }), { sheen: 0.3 }));
    m.position.set(d.x, d.y, d.z); m.lookAt(d.x + d.n[0], d.y + d.n[1], d.z + d.n[2]); mansion.rooms[d.room].add(m);
  }
  for (const a of mansion.animated) mansion.rooms[a.room].add(a.obj);
  const sprites = buildSprites(mansion); scene.add(sprites.mesh);
  const fx = createFx(scene, mansion);
  const roomLights = createRoomLights(mansion.ids);
  const dyn = createDynamicLights(scene, { shadowSize: tier >= 2 ? 1024 : 512 });
  const sky = createSky(); scene.add(sky.mesh);
  const post = createPost(renderer);
  const rig = createRig(mapdata, mansion);

  const extras = [], hooks = [], progress = [];
  let time = 0, frameAvg = 16, goodT = 0, badT = 0, scale = 1, visible = new Set(['yard', 'foyer']), firstFrame = true, fear = 0, flashFear = 0, lastBreath = 0, info = { draws: 0, triangles: 0 };

  function resize() {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    const pr = (tier === 0 ? Math.min(dpr, 1) * 0.8 : tier === 1 ? Math.min(dpr, 1.35) : Math.min(dpr, 2)) * scale;
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    post.setSize(Math.round(w * pr), Math.round(h * pr), tier);
  }
  resize();

  function roomAt(x, y, z) {
    let best = null;
    for (const [id, r] of Object.entries(mapdata.ROOMS)) if (x >= r.b[0] && x <= r.b[2] && z >= r.b[1] && z <= r.b[3] && y >= (r.low ?? r.y) - 0.5 && y < r.y + r.h) { best = id; if (!r.outdoor) break; }
    return best;
  }
  const frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), box = new THREE.Box3();
  function cull(startRooms) {
    camera.updateMatrixWorld(); frustum.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const seen = new Set(startRooms), queue = [...startRooms].map(r => [r, 0]);
    while (queue.length) {
      const [id, depth] = queue.shift(); if (depth >= 3) continue;
      for (const d of mapdata.DOORS) {
        if (d.a !== id && d.b !== id) continue;
        const other = d.a === id ? d.b : d.a; if (seen.has(other)) continue;
        const door = mansion.doors[d.id]; if (d.kind !== 'arch' && door.open < 0.02) continue;
        const hw = d.w / 2;
        box.min.set(d.axis === 'x' ? d.x - hw : d.x - 0.2, d.y, d.axis === 'x' ? d.z - 0.2 : d.z - hw);
        box.max.set(d.axis === 'x' ? d.x + hw : d.x + 0.2, d.y + d.h, d.axis === 'x' ? d.z + 0.2 : d.z + hw);
        const dist = box.distanceToPoint(camera.position);
        if (dist > 32 || (dist > 1.2 && !frustum.intersectsBox(box))) continue;
        seen.add(other); queue.push([other, depth + 1]);
      }
    }
    return seen;
  }

  const _v = new THREE.Vector3();
  function update(view = {}, dt = 0.016) {
    const state = view.state || {}, input = view.input || {}, players = state.players || {};
    const me = players[view.me] || Object.values(players)[0] || { ...mapdata.SPAWN, st: 'ok' };
    time += dt; const snap = firstFrame || !!view.snap;
    // doors
    for (const [id, d] of Object.entries(mansion.doors)) if (d.group) { d.set(state.doors?.[id]?.open ? 1 : 0, snap); d.update(dt); }
    const cam = rig.update(camera, me, input, dt, { reduceMotion: view.reduceMotion, snap });
    const here = roomAt(camera.position.x, camera.position.y, camera.position.z) || me.room || 'foyer';
    roomLights.update(state.lights, dt, time, { reduceFlash: view.reduceFlash, snap });

    const start = new Set([here]); const mine = roomAt(me.x, me.y + 0.5, me.z); if (mine) start.add(mine);
    visible = cull(start);
    for (const id of mansion.ids) mansion.rooms[id].visible = visible.has(id);
    for (const [id, d] of Object.entries(mansion.doors)) if (d.group) d.group.visible = visible.has(d.def.a) || visible.has(d.def.b);
    for (const e of extras) if (e.room) e.obj.visible = visible.has(e.room);

    // sky
    const open = visible.has('yard') || visible.has('tower'), dawn = shared.uRoomW.value[mansion.index[visible.has('tower') ? 'tower' : 'yard']].z;
    sky.mesh.visible = open; sky.mesh.position.copy(camera.position); sky.set(visible.has('tower') ? TOWER_MOON : YARD_MOON, dawn);

    // torches
    let local = null; const others = [];
    for (const [pid, p] of Object.entries(players)) {
      const isMe = p === me;
      if (p.st !== 'hidden' && p.torch) {
        const yaw = isMe ? cam.yaw : p.yaw || 0, pitch = isMe ? cam.pitch : p.pitch || 0;
        const d = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
        const x = p.x + Math.cos(yaw) * 0.22 + d[0] * 0.2, y = p.y + 1.25 + d[1] * 0.2, z = p.z - Math.sin(yaw) * 0.22 + d[2] * 0.2;
        const t = { x, y, z, dx: d[0], dy: d[1], dz: d[2], len: Math.max(1, Math.min(7, rayLen(x, y, z, d))) };
        if (isMe) local = t; else if (others.length < 3 && (!p.room || visible.has(p.room))) others.push(t);
      }
      if (p.y < 0.5 && roomAt(p.x, p.y + 0.5, p.z) === 'yard') fx.footstep(pid, p.x, p.y, p.z, p.yaw || 0);
    }
    dyn.torches(local, others);
    sprites.begin();
    for (const t of others) sprites.add(t.x + t.dx * 0.15, t.y + t.dy * 0.15, t.z + t.dz * 0.15, 0.7, 0.9, 0.75, 0.5);

    // breath in cold rooms
    if (time - lastBreath > 2.8) {
      lastBreath = time;
      for (const p of Object.values(players)) if (mansion.cold.has(p.room) && p.st === 'ok' && !(p === me && rig.firstPerson)) {
        const yaw = p.yaw || 0; for (let i = 0; i < 3; i++) fx.emit(p.x - Math.sin(yaw) * (0.3 + i * 0.06), p.y + 1.45, p.z - Math.cos(yaw) * (0.3 + i * 0.06), { vx: -Math.sin(yaw) * 0.25, vz: -Math.cos(yaw) * 0.25, vy: 0.08, life: 1.3 + i * 0.2, size: 0.1, grow: 0.22, alpha: 0.16 });
      }
    }
    // ghosts glow and trail wisps
    for (const set of [state.foes, state.npcs]) for (const [id, f] of Object.entries(set || {})) {
      if (f.vis === false || f.vis === 0 || f.x === undefined) continue;
      const kind = f.kind || id, warm = /pip/i.test(kind), lit = warm || /hush|odette|biscuit/i.test(kind);
      if (!lit) continue;
      dyn.hint(f.x, f.y + 1.2, f.z, warm ? 0xffb46a : /biscuit/i.test(kind) ? 0xffd9a0 : 0x6f9cff, warm ? 5 : 3, 6);
      if (Math.random() < dt * 8) fx.emit(f.x + (Math.random() - 0.5) * 0.7, f.y + 0.2 + Math.random() * 1.6, f.z + (Math.random() - 0.5) * 0.7, { vy: 0.15, life: 2, size: 0.12, grow: 0.1, alpha: 0.22, color: warm ? [1, 0.75, 0.45] : [0.4, 0.55, 0.9] });
    }
    if (here === 'kitchen' && Math.random() < dt * 5) fx.emit(-18.2 + Math.random() * 0.3, 1.5, -13.6 + (Math.random() - 0.5), { vy: 0.45, life: 2.4, size: 0.2, grow: 0.3, alpha: 0.1, color: [0.7, 0.7, 0.72] });
    if (here === 'cellar' && Math.random() < dt * 3) fx.emit(-17, -3.4, -7.2, { vy: 0.2, vz: 0.5, life: 1.8, size: 0.15, grow: 0.5, alpha: 0.12 });

    // animated set pieces in visible rooms
    const ctx = { dt, lightState: id => roomLights.state(id), glow: (x, y, z, s, r, g, b) => sprites.add(x, y, z, s, r, g, b), pointHint: (x, y, z, c, i) => dyn.hint(x, y, z, c, i), fx };
    for (const a of mansion.animated) if (visible.has(a.room)) a.fn(time, ctx);
    for (const h of hooks) h(view, dt, { time, visible, camera, here, ...ctx });
    sprites.end();
    dyn.flush(camera.position);
    fx.sparkle(view.interact || view.prompts);
    const size = renderer.getDrawingBufferSize(_v2);
    fx.update(dt, { outdoor: visible.has('yard'), indoorDust: !mapdata.ROOMS[here]?.outdoor, viewHeight: size.y, fov: camera.fov, quality: tier });

    // post uniforms
    flashFear = Math.max(0, flashFear - dt * 0.9);
    fear += ((view.fear || 0) - fear) * Math.min(1, dt * 3);
    post.uniforms.uFear.value = Math.min(1, fear + flashFear);
    post.uniforms.uSleep.value = view.sleep ?? (me.st === 'asleep' ? 0.8 : 0);
    post.uniforms.uDawn.value = shared.uRoomW.value[mansion.index[here] ?? 0].z;
    post.uniforms.uFade.value = view.fade || 0;

    renderer.info.reset();
    post.render(scene, camera);
    info = { draws: renderer.info.render.calls, triangles: renderer.info.render.triangles };
    firstFrame = false;
    if (auto && !view.snap) adapt(dt);
  }
  const _v2 = new THREE.Vector2();
  function rayLen(x, y, z, d) { let t = 0.3; while (t < 7 && rig.free(x + d[0] * t, y + d[1] * t, z + d[2] * t)) t += 0.3; return t + 0.3; }

  function adapt(dt) {
    if (dt > 0.2) return;
    frameAvg += (dt * 1000 - frameAvg) * 0.05;
    badT = frameAvg > 26 ? badT + dt : 0; goodT = frameAvg < 17.5 ? goodT + dt : 0;
    if (badT > 2.5) { badT = 0; if (scale > 0.75) scale -= 0.12; else if (tier > 0) { tier--; scale = 1; } resize(); }
    else if (goodT > 8) { goodT = 0; if (scale < 1) { scale = Math.min(1, scale + 0.12); resize(); } else if (tier < 2 && !mobile) { tier++; resize(); } }
  }

  const ready = (async () => {
    const say = (f, what) => progress.forEach(fn => fn(f, what));
    const tx = await textures.generate(f => say(f * 0.6, 'textures'));
    const b = await bake(mansion, mapdata, opts.world, f => say(0.6 + f * 0.4, 'light'), { sync: opts.syncBake });
    say(1, 'ready');
    return { bakeMs: b.ms, vertices: b.vertices, worstTextureSlice: tx.worstSlice };
  })();

  return {
    camera, scene, renderer, matlib, mansion, ready, update, resize, makeLit, fx, rig,
    onProgress(fn) { progress.push(fn); },
    /** add a dynamic object (character, prop group); pass room to cull it with that room */
    add(obj, { room, update: fn } = {}) { scene.add(obj); extras.push({ obj, room }); if (fn) hooks.push(fn); return obj; },
    onFrame(fn) { hooks.push(fn); },
    isRoomVisible: id => visible.has(id),
    get visibleRooms() { return visible; },
    /** 0..1: how opaque the local player's model should be (0 in first person) */
    get playerFade() { return rig.fade; },
    roomAt,
    shake(a = 0.6) { rig.shake(a); },
    flash() { roomLights.bolt(); },
    playScare(k, o = {}) {
      const strength = o.gentle ? 0.35 : 1;
      rig.shake(0.7 * strength); flashFear = Math.max(flashFear, 0.9 * strength);
      if (k === 'window' || k === 'lightning' || k === 'face') roomLights.bolt();
    },
    get quality() { return tier; },
    setQuality(q) { tier = q; scale = 1; resize(); },
    stats() {
      let tex = 0; for (const s of Object.values(textures.sets)) tex += s.n * s.n * 4 * 1.33 * 2 + (s.n / 2) ** 2 * 4 * 1.33;
      let geo = 0; scene.traverse(o => { const g = o.geometry; if (!g) return; for (const a of Object.values(g.attributes)) geo += a.array.byteLength; geo += g.index?.array.byteLength || 0; });
      return { draws: info.draws, triangles: info.triangles, memory: { textureMB: +(tex / 1048576).toFixed(1), geometryMB: +(geo / 1048576).toFixed(1), targetMB: +(post.bytes() / 1048576).toFixed(1), geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }, tier, visible: [...visible] };
    },
    dispose() { post.dispose(); textures.dispose(); matlib.dispose(); renderer.dispose(); },
  };
}
