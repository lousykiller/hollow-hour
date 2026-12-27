// createWorldView: the mansion, its grounds, furniture, light, weather and particles. Reads everything it needs from view.state; knows nothing about people, camera rules or the final image.
import * as THREE from 'three';
import { createTextures } from './textures.js';
import { createMatLib } from './matlib.js';
import { createPaint } from './paint.js';
import { makeLit, shared } from './materials.js';
import { buildMansion, thriftyShadow } from './mansion.js';
import { chunkMesh, narrow, letGo } from './chunks.js';
import { bake } from './bake.js';
import { createPast, PAST_ROOM } from './past.js';
import { createRoomLights, createDynamicLights, buildSprites } from './lights.js';
import { createSight } from './dark/sight.js';
import { createHerald } from './dark/herald.js';
import { createGuide } from './dark/guide.js';
import { createDoorLight } from './doorlight.js';
import { createFx } from './fx.js';
import { inkScale } from '../style.js';
import { createSky } from './sky.js';
import { YARD_MOON, TOWER_MOON } from './exterior.js';
import { dialTexture } from './dial.js';
import { ANCHORS } from '../../shared/anchors.js';

// how much each room leans; tall rooms and rooms you can climb in lean less
const BENDS = { westhall: 0.09, easthall: 0.1, gallery: 0.09, foyer: 0.06, yard: 0.07, tower: 0.03, ballroom: 0.1, maze: 0.14, cellar: 0.12, servstair: 0.03, cellarstair: 0.03 };

/** opts: { renderer, scene, quality 0|1|2, map, syncBake, only:[rooms] (dev) } */
export function createWorldView({ renderer, scene, quality = 2, small = false, map, syncBake = false, only = null }) {
  const { ROOMS, DOORS } = map, aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures = createTextures({ renderer, scale: small || quality === 0 ? 0.5 : 1, anisotropy: aniso }), paint = createPaint({ size: small || quality === 0 ? 1024 : 2048, anisotropy: aniso }); paint.fine = createPaint({ size: small || quality === 0 ? 1024 : 2048, anisotropy: aniso, wide: 1024, tall: 1280 });
  const matlib = createMatLib(textures, { lambert: quality === 0, paint });
  const group = new THREE.Group(); group.name = 'world'; scene.add(group);
  const mansion = buildMansion(map, matlib, paint, { only }); group.add(mansion.group);
  // clock faces
  const dialTex = dialTexture();
  for (const d of mansion.dials) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(d.R, 48), d.glow ? new THREE.MeshBasicMaterial({ map: dialTex, color: new THREE.Color(1.5, 1.2, 0.8) }) : makeLit(new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.5, emissive: 0xffffff, emissiveMap: dialTex, emissiveIntensity: d.room === 'foyer' ? 0.2 : 0.07 }), { sheen: 0.3 }));
    m.position.set(d.x, d.y, d.z); m.lookAt(d.x + d.n[0], d.y + d.n[1], d.z + d.n[2]); mansion.rooms[d.room].add(m);
  }
  for (const a of mansion.animated) mansion.rooms[a.room].add(a.obj);
  const sprites = buildSprites(mansion); group.add(sprites.mesh);
  const fx = createFx(group, mansion), roomLights = createRoomLights(mansion.ids, ROOMS), dyn = createDynamicLights(group, { shadowSize: quality >= 2 ? 1024 : 512 }), sky = createSky(), sight = createSight(ROOMS, mansion.ids, { plain: quality === 0 }), herald = createHerald(group), guide = createGuide(); group.add(sky.mesh);

  for (const [id, r] of Object.entries(ROOMS)) shared.uRoomB.value[mansion.index[id]]?.set(r.low ?? r.y, BENDS[id] ?? 0.17);
  shared.uRoomB.value[PAST_ROOM].copy(shared.uRoomB.value[mansion.index.ballroom]);
  const doorLight = createDoorLight(group, mansion.doors, mansion.index, ROOMS);
  const past = mansion.past && createPast(mansion.past.group, mansion.past.plane);

  // boxes the camera must stay out of: walls and fittings from the shell, plus furniture taller than a person's chest
  const solids = {}; for (const id of mansion.ids) solids[id] = [...(mansion.solids[id] || []), ...(mansion.furniture[id] || []).filter(b => b[4] - (ROOMS[id].low ?? ROOMS[id].y) > 1.35 && Math.min(b[3] - b[0], b[5] - b[2]) > 0.2)];
  const progress = [], entries = Object.entries(ROOMS); let time = 0, visible = new Set(['yard', 'foyer']), lastBreath = 0, first = true;

  function roomAt(x, y, z) {
    let best = null;
    for (const [id, r] of entries) if (x >= r.b[0] && x <= r.b[2] && z >= r.b[1] && z <= r.b[3] && y >= (r.low ?? r.y) - 0.5 && y < r.y + r.h) { best = id; if (!r.outdoor) break; }
    return best;
  }
  const frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), box = new THREE.Box3();
  const corner = new THREE.Vector4(), pieces = {}, openings = new Map();
  /** Screen rectangle of a doorway [x0, y0, x1, y1] in -1..1, or null when part of it is behind the eye. */
  function screenRect(b) {
    const r = [9, 9, -9, -9];
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z, 1).applyMatrix4(pm);
      if (corner.w < 0.05) return null;
      const x = corner.x / corner.w, y = corner.y / corner.w; r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y);
    }
    return r;
  }
  /** Which rooms can be seen: flood through open doors, each door only as wide as the doors before it let you see. */
  function cull(camera, start) {
    camera.updateMatrixWorld(); frustum.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const FULL = [-1, -1, 1, 1], seen = new Map([...start].map(r => [r, FULL])), queue = [...start].map(r => [r, 0, FULL]), away = new Map();
    for (let guard = 0; queue.length && guard < 80; guard++) {
      const [id, depth, view] = queue.shift(); if (depth >= 5) continue;
      for (const d of DOORS) {
        if (d.a !== id && d.b !== id) continue;
        const other = d.a === id ? d.b : d.a; if (start.has(other)) continue;
        if (d.kind !== 'arch' && mansion.doors[d.id].open < 0.02) continue;
        const hw = d.w / 2;
        box.min.set(d.axis === 'x' ? d.x - hw : d.x - 0.2, d.y, d.axis === 'x' ? d.z - 0.2 : d.z - hw);
        box.max.set(d.axis === 'x' ? d.x + hw : d.x + 0.2, d.y + d.h, d.axis === 'x' ? d.z + 0.2 : d.z + hw);
        const dist = box.distanceToPoint(camera.position); let r = view;
        if (dist > 1.2) {
          if (dist > 32 || !frustum.intersectsBox(box)) continue;
          const q = screenRect(box);
          if (q) { r = [Math.max(q[0], view[0]), Math.max(q[1], view[1]), Math.min(q[2], view[2]), Math.min(q[3], view[3])]; if (r[2] - r[0] < 0.004 || r[3] - r[1] < 0.004) continue; }
        }
        away.set(other, Math.min(away.get(other) ?? 99, dist));
        const had = seen.get(other);
        if (had) { if (r[0] >= had[0] - 0.01 && r[1] >= had[1] - 0.01 && r[2] <= had[2] + 0.01 && r[3] <= had[3] + 0.01) continue; r = [Math.min(r[0], had[0]), Math.min(r[1], had[1]), Math.max(r[2], had[2]), Math.max(r[3], had[3])]; }
        seen.set(other, r); queue.push([other, depth + 1, r]);
      }
    }
    // rooms seen through a doorway: only the pieces inside that opening
    openings.clear();
    for (const [id, r] of seen) {
      const part = !start.has(id) && (r[0] > -0.98 || r[1] > -0.98 || r[2] < 0.98 || r[3] < 0.98) ? narrow(new THREE.Frustum(), pm, r) : null; if (part) openings.set(id, part);
      const sliver = part && (sight.black(id, away.get(id)) || r[2] - r[0] < 0.16 || r[3] - r[1] < 0.2 || (r[2] - r[0]) * (r[3] - r[1]) < 0.09); // a narrow glimpse far off: walls and light, no furniture
      for (const c of pieces[id] || []) c.castShadow = c.casts && (!part || start.size > 1), c.visible = !part || !(sliver && c.name.includes(':props')) && part.intersectsBox(c.geometry.boundingBox);
    }
    return new Set(seen.keys());
  }

  /** Before the camera moves: doors follow the state. */
  function tick(view, dt) {
    const snap = first || !!view.snap; time += dt;
    for (const [id, d] of Object.entries(mansion.doors)) if (d.leaf) { const q = view.state?.doors?.[id]; if (q?.at !== undefined) d.pose(q.at); else { d.set(q?.open ? 1 : 0, snap); d.update(dt); } }
  }

  /** After the camera is placed. o: { cam:{yaw,pitch}, me, firstPerson, free(x,y,z), during(ctx) } */
  // a torch knocked out of a hand, or snatched up again, swings through the air: its light travels, and never jumps from one frame to the next
  const swings = {}, WAY = ['x', 'y', 'z', 'dx', 'dy', 'dz', 'len'];
  function swing(pid, t, down, dt, snap) {
    const q = swings[pid] ||= { k: 1, down, now: {} }; if (snap || q.at === undefined || time - q.at > 0.3) q.k = 1; else if (q.down !== down) { q.k = 0; q.from = { ...q.now }; }
    q.down = down; q.at = time; if (q.k < 1) { q.k = Math.min(1, q.k + dt / 0.32); const f = q.k * q.k * (3 - 2 * q.k); for (const i of WAY) t[i] = q.from[i] + (t[i] - q.from[i]) * f; const L = Math.hypot(t.dx, t.dy, t.dz) || 1; t.dx /= L; t.dy /= L; t.dz /= L; }
    for (const i of WAY) q.now[i] = t[i];
  }
  function update(view, dt, camera, o) {
    const state = view.state || {}, players = state.players || {}, { me, cam } = o, snap = first || !!view.snap;
    const here = roomAt(camera.position.x, camera.position.y, camera.position.z) || me.room || 'foyer';
    const mem = state.scene?.k?.startsWith('replay_') ? state.scene : null, memSpot = mem && (mem.x !== undefined ? mem : mem.d || mem.data);
    for (let i = 0; i < 5; i++) shared.uWin.value[i] = view.windows?.[i] ?? -1; // cutscenes: [left wing, right wing, ground floor, upstairs, clock tower], each 0 (dark) to 1 (lit)
    roomLights.update(state.lights, dt, time, { reduceFlash: view.reduceFlash, held: view.bolt, snap, from: [me.x, me.z, me.y], memory: memSpot && roomAt(memSpot.x, memSpot.y + 0.5, memSpot.z), home: sight.home });
    sight.update(dt, time, { view, state, me, here, camera, snap, lights: state.lights, reduceFlash: view.reduceFlash });
    const start = new Set([here]), mine = roomAt(me.x, me.y + 0.5, me.z); if (mine) start.add(mine);
    visible = cull(camera, start);
    for (const id of mansion.ids) mansion.rooms[id].visible = visible.has(id);

    const open = visible.has('yard') || visible.has('tower') || visible.has('maze') || visible.has('glasshouse');
    sky.mesh.visible = open; sky.mesh.position.copy(camera.position); sky.set(visible.has('tower') ? TOWER_MOON : YARD_MOON, shared.uRoomW.value[mansion.index[visible.has('tower') ? 'tower' : here === 'maze' || here === 'glasshouse' ? here : 'yard']].z);

    // torches
    let local = null; const others = [];
    for (const [pid, p] of Object.entries(players)) {
      const isMe = p === me;
      if (p.st === 'grabbed' || p.st === 'asleep' && state.chase) { // it fell out of their hand, and lies on the floor shining up at them: whoever has them is lit from below, and a friend sees where they went down
        const a = p.face ?? p.yaw ?? 0, up = p.st === 'grabbed', r = up ? 1.5 : 1.1, b = a + (up ? -0.5 : 0.7), x = p.x - Math.sin(b) * r, z = p.z - Math.cos(b) * r, y = p.y + 0.07, dx = p.x + Math.sin(a) * 0.25 - x, dy = up ? 1.45 : 0.42, dz = p.z + Math.cos(a) * 0.25 - z, L = Math.hypot(dx, dy, dz), t = { x, y, z, dx: dx / L, dy: dy / L, dz: dz / L, len: 5 };
        swing(pid, t, 1, dt, snap); if (isMe) local = t; else if (others.length < 3 && (!p.room || visible.has(p.room))) others.push(t);
      } else if (p.st !== 'hidden' && p.torch) {
        const yaw = isMe ? cam.yaw : p.yaw || 0, pitch = isMe ? cam.pitch : p.pitch || 0;
        const d = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
        const tip = !isMe && view.tips?.[pid], near = tip && Math.hypot(tip.x - p.x, tip.z - p.z) < 1 ? tip : null; // the hand the light is really in
        const f = isMe && o.firstPerson ? 0.62 : 0.2, x = near ? near.x : p.x + Math.cos(yaw) * 0.22 + d[0] * f, y = near ? near.y : p.y + 1.25 + d[1] * f, z = near ? near.z : p.z - Math.sin(yaw) * 0.22 + d[2] * f; // from your own eyes it starts past your hand
        const t = { x, y, z, dx: d[0], dy: d[1], dz: d[2], len: Math.max(1, Math.min(7, rayLen(o.free, x, y, z, d))) };
        swing(pid, t, 0, dt, snap); if (isMe) local = t; else if (others.length < 3 && (!p.room || visible.has(p.room))) others.push(t);
      }
      if (p.y < 0.5) { const r = roomAt(p.x, p.y + 0.5, p.z); if (r === 'yard' || r === 'maze') fx.footstep(pid, p.x, p.y, p.z, p.yaw || 0); }
    }
    dyn.torches(local, others, dt, snap, { power: sight.torch * (me.lamp ?? 1) * (1 - (o.seat || 0)), reach: (view.gentle ? 13 : 9.5) + 4.5 * sight.outside, fear: view.fear || 0, t: time, still: !!view.reduceMotion || !!view.shot, cold: sight.cold });
    sprites.begin();
    for (const t of others) { // a friend's flashlight glares only when it points at you, so it never hides their face from the side
      const ex = camera.position.x - t.x, ey = camera.position.y - t.y, ez = camera.position.z - t.z, at = Math.max(0, (ex * t.dx + ey * t.dy + ez * t.dz) / (Math.hypot(ex, ey, ez) || 1)), g = 0.12 + 0.88 * at ** 6;
      sprites.add(t.x + t.dx * 0.15, t.y + t.dy * 0.15, t.z + t.dz * 0.15, 0.22 + 0.4 * g, 0.9 * g, 0.75 * g, 0.5 * g);
    }

    // breath in cold rooms
    if (time - lastBreath > 2.8) {
      lastBreath = time;
      for (const p of Object.values(players)) if (mansion.cold.has(p.room) && p.st === 'ok' && !(p === me && o.firstPerson)) {
        const yaw = p.yaw || 0; for (let i = 0; i < 3; i++) fx.emit(p.x - Math.sin(yaw) * (0.3 + i * 0.06), p.y + 1.45, p.z - Math.cos(yaw) * (0.3 + i * 0.06), { vx: -Math.sin(yaw) * 0.25, vz: -Math.cos(yaw) * 0.25, vy: 0.08, life: 1.3 + i * 0.2, size: 0.1, grow: 0.22, alpha: 0.16 });
      }
    }
    // ghosts glow and trail wisps
    for (const set of [state.foes, state.npcs]) for (const [id, f] of Object.entries(set || {})) {
      if (f.vis === false || f.vis === 0 || f.x === undefined) continue;
      const kind = f.kind || id, warm = /pip/i.test(kind); if (kind === 'host') { const k = (f.glow ?? 1) * ({ whole: 1, gutter: 0.6 + 0.25 * Math.sin(time * 9) * Math.sin(time * 5.3), outline: 0.4 }[f.stage] ?? 1); if (k > 0.05) { dyn.hint(f.x, f.y + 1.5, f.z, 0xffa040, 9 * k, 6); sprites.add(f.x, f.y + 0.06, f.z, 2.2, 0.12 * k, 0.07 * k, 0.02 * k); } continue; } // lamplight on the floor and on whoever stands near him
      if (!warm && !/hush|odette/i.test(kind)) continue;
      dyn.hint(f.x, f.y + 1.2, f.z, warm ? 0xffb46a : 0x6f9cff, warm ? 5 : 3, 6);
      if (Math.random() < dt * 8) fx.emit(f.x + (Math.random() - 0.5) * 0.7, f.y + 0.2 + Math.random() * 1.6, f.z + (Math.random() - 0.5) * 0.7, { vy: 0.15, life: 2, size: 0.12, grow: 0.1, alpha: 0.22, color: warm ? [1, 0.75, 0.45] : [0.4, 0.55, 0.9] });
    }

    const ctx = { dt, sight, seat: o.seat || 0, lightState: id => roomLights.state(id), glow: (x, y, z, s, r, g, b) => sprites.add(x, y, z, s, r, g, b), pointHint: (x, y, z, c, i, r, last) => dyn.hint(x, y, z, c, last ? i * sight.gloom(x, y, z) : i, r, last), fx };
    for (const a of mansion.animated) if (visible.has(a.room)) a.fn(time, ctx);
    { const f = sight.far(here); if (f) dyn.hint(...f, true); }
    guide.update(dt, time, { state, me, pid: view.me, here, snap, nav: view.nav, gloom: sight.gloom, sprites, dyn, eye: camera.position, off: !!view.menu || !!view.cine || !!view.shot }); // where to go next
    // gold motes rise around a memory
    if (memSpot) { dyn.hint(memSpot.x, memSpot.y + 1.6, memSpot.z, 0xffc267, 6, 7); if (Math.random() < dt * 14) fx.emit(memSpot.x + (Math.random() - 0.5) * 4, memSpot.y + Math.random() * 1.2, memSpot.z + (Math.random() - 0.5) * 4, { vy: 0.35, life: 2.6, size: 0.05, grow: -0.005, alpha: 0.8, color: [1.6, 1.1, 0.4] }); }
    // props
    const S = { state, puz: state.puz || {}, flags: state.flags || {}, items: state.puz?.items || {}, t: time, dt, snap, players, me, pid: view.me, here, reduceFlash: !!view.reduceFlash, cine: !!view.cine, menu: !!view.menu, lanterns: view.lanterns, sfx: (k, x, y, z, more) => world.onSfx?.(k, { x, y, z, ...more }), light: ctx.lightState, glow: ctx.glow, hint: ctx.pointHint, emit: fx.emit, shared };
    // Not while you watch: S.sees(x, y, z, r) is true when this player could be looking at that spot. Things change only while it is false (P.unseen in props/index.js).
    S.sees = (x, y, z, r) => openings.get(u0.room)?.intersectsSphere(_eye.set(_v3.set(x, y, z), r)) ?? frustum.intersectsSphere(_eye.set(_v3.set(x, y, z), r));
    for (const u of mansion.updaters) if (visible.has(u.room)) { u0 = u; S.fresh = !lastVisible.has(u.room); S.shift = state.shift?.[u.room] || 0; S.dist = Math.hypot(me.x - u.x, me.y - u.y, me.z - u.z); S.near = m => { for (const p of Object.values(players)) if (Math.hypot(p.x - u.x, p.z - u.z) < m && Math.abs(p.y - u.y) < 3) return p; return null; }; u.fn(S); }
    lastVisible = visible; mansion.parts.update(visible, sprites, openings);
    past?.update(dt, camera, me, here, snap, players, time);
    o.during?.({ time, visible, camera, here, ...ctx });
    sprites.end();
    dyn.flush(camera.position);
    fx.sparkle(view.interact || view.prompts);
    const size = renderer.getDrawingBufferSize(_v2); inkScale(size.y);
    herald.update(dt, { foes: state.foes, me, room: ROOMS[here], here, snap, viewHeight: size.y, fov: camera.fov, quality });
    doorLight.update(dt, { state, me, way: view.way ?? state.guide?.door ?? guide.next, snap, visible, dawn: id => state.lights?.[id] === 'dawn' }); // the light under each door
    fx.update(dt, { outdoor: visible.has('yard') || visible.has('maze'), indoorDust: !ROOMS[here]?.outdoor, viewWidth: size.x, viewHeight: size.y, fov: camera.fov, quality, ground: me.y, dawn: state.lights?.yard === 'dawn', calm: here === 'maze' || here === 'glasshouse' ? sight.home('maze') : 0 });
    first = false;
    return { here };
  }
  const _v2 = new THREE.Vector2(), _v3 = new THREE.Vector3(), _eye = new THREE.Sphere(); let lastVisible = new Set(), u0 = null;
  function rayLen(free, x, y, z, d) { let t = 0.3; while (t < 7 && free(x + d[0] * t, y + d[1] * t, z + d[2] * t)) t += 0.3; return t + 0.3; }

  const ready = (async () => {
    const say = (f, what) => progress.forEach(fn => fn(f, what));
    const tx = await textures.generate(f => say(f * 0.6, 'textures'));
    const b = await bake(mansion, map, f => say(0.6 + f * 0.4, 'light'), { sync: syncBake });
    // cut the merged rooms into pieces now that every vertex knows its light
    let cutAt = performance.now();
    for (const m of [...mansion.meshes]) {
      if (!syncBake && performance.now() - cutAt > 14) { await new Promise(r => setTimeout(r, 0)); cutAt = performance.now(); }
      const r = ROOMS[m.userData.room], home = mansion.rooms[m.userData.room]; if (m.parent !== home || m.isBatchedMesh) continue;
      home.remove(m); const low = r.low ?? r.y, pad = 0.15 + (BENDS[m.userData.room] ?? 0.17) * 1.2 + (r.outdoor ? 0.8 : 0);
      for (const c of chunkMesh(m, pad, m.name === 'foyer:solid:props' ? 6800 : undefined)) { if (c.castShadow) thriftyShadow(c, r); c.casts = c.castShadow; home.add(c); (pieces[m.userData.room] ||= []).push(c); }
    }
    // the uncut rooms and the shapes that only lent their light are done with
    for (const m of mansion.meshes) delete m.userData.bakeFrom; mansion.meshes.length = 0;
    // The GPU keeps its own copy of the house. Ours goes as soon as a mesh has been drawn once (about 60 MB); a lost context reloads the page (main.js).
    const drop = a => { if (a && !a.isInstancedBufferAttribute && a.usage === THREE.StaticDrawUsage) a.onUpload(letGo); };
    for (const list of Object.values(pieces)) for (const m of list) { for (const a of Object.values(m.geometry.attributes)) drop(a); if (m.geometry.index?.array) drop(m.geometry.index); }
    group.traverse(m => { if (m.isBatchedMesh && m.name.startsWith('parts:')) { for (const a of Object.values(m.geometry.attributes)) drop(a); drop(m.geometry.index); } });
    paint.seal(renderer); paint.fine.seal(renderer);
    await tx.packing; say(1, 'ready');
    return { bakeMs: b.ms, vertices: b.vertices, worstTextureSlice: tx.worstSlice, missing: mansion.missing, paint: +paint.used.toFixed(2), fine: +paint.fine.used.toFixed(2), filled: +paint.filled.toFixed(2) };
  })();

  const world = {
    onSfx: null, // (k, {x, y, z, vol, rate}) => play it: props that make a sound of their own (S.sfx)
    group, ready, matlib, paint, mansion, sight, fx, past, makeLit, solids, doors: mansion.doors, tick, update, roomAt,
    onProgress(fn) { progress.push(fn); },
    get visible() { return visible; },
    /** One piece of furniture: { id, type, room, x, y, z, ry, parts:{name: node}, sockets:{name:[x,y,z]} } */
    prop: id => mansion.props[id],
    /** World position of a puzzle or story anchor, at the height of whatever it sits on. */
    socket(id) { const a = ANCHORS[id]; return a && { x: a.x, y: a.y + (a.h || 0), z: a.z, ry: a.ry, room: a.room }; },
    lightning() { roomLights.bolt(); },
    dawn: id => shared.uRoomW.value[mansion.index[id] ?? 0].z,
    stats() {
      const px = q => q.texture.image.width * q.texture.image.height * 4 * 1.33, tex = px(paint) + px(paint.fine) + textures.bytes();
      let geo = 0; const had = new Set(); group.traverse(q => { const g = q.geometry; if (g) for (const a of [...Object.values(g.attributes), g.index]) if (a && !had.has(a)) { had.add(a); geo += a.array.byteLength; } });
      return { textureMB: +(tex / 1048576).toFixed(1), geometryMB: +(geo / 1048576).toFixed(1), ...mansion.parts.count(), missing: mansion.missing.length };
    },
    dispose() { textures.dispose(); paint.dispose(); paint.fine.dispose(); matlib.dispose(); scene.remove(group); },
  };
  return world;
}
