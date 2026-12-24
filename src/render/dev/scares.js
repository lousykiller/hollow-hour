// Dark-room viewer for scares and actors.  play(k, t, opts)   strip(k, [t...], opts)
import * as THREE from 'three';
import { createScares } from '../scares/index.js';
import { createPost } from '../post.js';
import { createTaken } from '../scares/taken.js';
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.setSize(innerWidth, innerHeight); document.body.appendChild(renderer.domElement); renderer.info.autoReset = false;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02030a); const cam = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.07, 200); cam.rotation.order = 'YXZ'; const post = createPost(renderer); post.setSize(innerWidth, innerHeight, 1);
// a stand-in corridor
{ const mat = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; scene.add(b); return b; };
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#3a2430'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4a303c'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 14, 256); g.strokeStyle = '#6a4a4e'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 64 + 32, y * 64 + 32, 12, 0, 7); g.stroke(); }
  const wt = new THREE.CanvasTexture(c); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(8, 2); const wall = new THREE.MeshStandardMaterial({ map: wt, roughness: 0.9 });
  box(10, 0.1, 30, 0, -0.05, -8, mat(0x2a1c16, 0.6)); box(10, 0.1, 30, 0, 4.05, -8, mat(0x1a1418)); box(0.1, 4, 30, -3, 2, -8, wall); box(0.1, 4, 30, 3, 2, -8, wall); box(10, 4, 0.1, 0, 2, -14, wall); box(10, 4, 0.1, 0, 2, 5, wall); box(2.2, 0.02, 20, 0, 0.01, -5, mat(0x5a1420));
  for (let i = 0; i < 4; i++) { box(0.14, 1.1, 1.2, -2.9, 0.55, -2 - i * 3.2, mat(0x3a2414, 0.5)); box(0.06, 1.2, 0.9, 2.93, 2, -2 - i * 3.2, mat(0x8a6428, 0.4)); }
  scene.add(new THREE.HemisphereLight(0x39406a, 0x140f0c, 0.35)); const p = new THREE.PointLight(0xffa860, 5, 9, 1.6); p.position.set(-2.3, 2.5, -5); scene.add(p); const s = new THREE.SpotLight(0xffe9c4, 15, 17, 0.46, 0.55, 1.15); s.position.set(0.2, 1.3, 0); s.target.position.set(0, 1, -5); scene.add(s, s.target); }
const me = { x: 0, y: 0, z: 0, yaw: 0, st: 'ok', char: 'milo' }; const scares = createScares(scene, { ctx: { renderer } }); scares.setMe(me); window.SC = scares;
function base() { cam.near = 0.07; cam.position.set(0.45, 1.75, 2.6); cam.rotation.set(-0.08, 0, 0, 'YXZ'); cam.fov = cam.aspect < 1 ? 78 : 62; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
window.play = (k, t = 0.3, o = {}) => { base(); renderer.info.reset(); scares.at(k, t, o, cam); post.uniforms.uFear.value = o.fear ?? Math.max(0, 0.9 - t * 0.9); post.render(scene, cam); return { draws: renderer.info.render.calls, tris: renderer.info.render.triangles }; };
// one hero on the lens, held still: hero('heroHush', {open: 1, snap: 4}, {face: {yaw: .3}, light: {...}})
window.hero = (name, set = {}, o = {}) => { base(); const S = scares.stage, h = S.hero(name); S.camera = cam; S.begin(cam, { t: o.t || 1 }); h.set(set); S.lens(cam); S.face(h, { s: 0.9, ...o.face }); if (o.light) S.light(o.light); S.room(0.05); for (const q of o.props || []) S.prop(h[q[0]], q[1]); S.end(cam); return shot(o); };
const shot = o => { renderer.info.reset(); post.uniforms.uFear.value = o?.fear ?? 0; post.render(scene, cam); return { draws: renderer.info.render.calls, tris: renderer.info.render.triangles }; };
const look = (x, y, z, tx, ty, tz, fov) => { cam.near = 0.07; cam.position.set(x, y, z); cam.lookAt(tx, ty, tz); if (fov) cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
window.look = look;
// a past catch from outside
let RV; window.replay = (t, o = {}) => { base(); scares.W.bits.clear(); look(...(o.cam || [2.7, 1.3, o.v === 3 ? 0.1 : -1.7, 0, 0.85, o.v === 3 ? 0.1 : -1.1]), o.fov || 74); if (o.fresh ?? RV !== o.v) scares.replay.close(); RV = o.v; scares.replay.frame({ pid: 'a', by: 'hush', x: 0, y: 0, z: 0, t: 1, char: o.kind || 'milo' }, { t, v: o.v }); scares.W.bits.update(0.03); return shot(o); };
// asleep, by each resident: taken(by, kind, t, wake) ; wake = seconds since they were woken
const lamp = new THREE.PointLight(0xffe2c0, 14, 9, 1.4); lamp.position.set(1.4, 2.6, -1.2); lamp.visible = false; scene.add(lamp);
window.taken = (by, kind, t = 3, wake = -1, o = {}) => { for (const c of window.TK || []) { TKK.close(c); c.dispose(); } window.TKK ||= createTaken(scares.W); base(); const c = scares.W.make(kind); window.TK = [c]; const s = { x: 0, y: 0, z: 0, yaw: o.yaw ?? 0.35, lit: 0.8 };
  for (let q = 0; q < t; q += 0.033) TKK.step(c, by, 0.033, s); if (wake >= 0) for (let q = 0; q < wake; q += 0.033) { c.update(0.033, { ...s, anim: 'scared' }); TKK.after(c, 0.033, s); scares.W.bits.update(0.033); }
  scene.updateMatrixWorld(true); look(...(o.cam || [0.5, 1.25, -2.5, 0, 0.75, 0]), 42); const r = shot(o); if (wake >= 0) scares.W.bits.clear(); return r; };
// a scare in the real mansion: house(k, t, {x,y,z, cam:[x,y,z, tx,ty,tz], me:{x,y,z,yaw}, lights:{room:mode}})
let H = null;
window.house = async (k, t, o = {}) => {
  if (!H) { const { createRender } = await import('../index.js'), { getWorld } = await import('../../sim/index.js'); const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%'; document.body.appendChild(cv); const r = createRender(cv, { quality: 1, world: getWorld() }); await r.ready; H = { r, s: createScares(r.scene, { ctx: { renderer: r.renderer, flash: () => r.flash() } }) }; H.r.onFrame((v, dt, c) => H.fn?.(c)); window.HR = H; }
  const c = o.cam, me = { x: o.me?.x ?? c[0], y: o.me?.y ?? Math.floor(c[1] / 5) * 5, z: o.me?.z ?? c[2], yaw: o.me?.yaw ?? 0, face: o.me?.yaw ?? 0, st: 'ok', char: o.char || 'milo', torch: o.torch ?? 0, anim: 'idle' }; H.s.setMe(me); const lights = {}; for (const id of H.r.mansion.ids) lights[id] = o.lights || 'dim';
  const doors = {}; for (const d of o.open || []) doors[d] = { open: 1 }; const aim = Math.atan2(c[0] - c[3], c[2] - c[5]), pit = Math.atan2(c[4] - c[1], Math.hypot(c[0] - c[3], c[2] - c[5]));
  const view = { me: 'a', state: { players: { a: { ...me, x: c[0], y: c[1] - 1.52, z: c[2] } }, foes: {}, npcs: {}, lights, doors }, input: { yaw: aim, pitch: pit, zoom: 0 }, snap: true, reduceMotion: true };
  H.fn = null; for (let i = 0; i < 3; i++) H.r.update(view, 0.05); H.fn = q => { if (k) H.s.at(k, t, o, q.camera); }; H.r.update(view, 0.016); H.fn = null; const i = H.r.stats(); return { draws: i.draws, tris: i.triangles };
};
// the actor layer with a made-up state, in the real mansion: party({players, npcs, foes, boss, tracks, flags, act}, {cam, t, lights, ...view fields})
const world = async () => { if (!H) await house(null, 0, { cam: [0, 1.6, 10, 0, 1.6, 0] }); return H; };
let AC = null;
window.party = async (st, o = {}) => {
  await world(); const { createActors } = await import('../characters/actors.js'); if (!AC) { AC = window.AC = createActors(H.r.scene, { quality: o.quality ?? 1, render: H.r, onSfx: k => (window.SFX ||= []).push(k) }); if (o.ready) await AC.ready; }
  if (!o.keep) AC.clear(); const c = o.cam || [0, 1.7, 4, 0, 1.1, 0], aim = Math.atan2(c[0] - c[3], c[2] - c[5]), pit = Math.atan2(c[4] - c[1], Math.hypot(c[0] - c[3], c[2] - c[5])), lights = {}; for (const id of H.r.mansion.ids) lights[id] = o.lights || 'on'; Object.assign(lights, st.lights || {});
  const S = { t: 100, act: 2, npcs: {}, foes: {}, flags: {}, doors: {}, ...st, lights }, cv = { me: 'cam', state: { players: { cam: { x: c[0], y: c[1] - 1.52, z: c[2], yaw: aim, pitch: pit, st: 'ok', char: 'milo', anim: 'idle', torch: o.torch ? 1 : 0, batt: 1 } }, foes: S.foes, npcs: S.npcs, lights, doors: S.doors, act: S.act, flags: S.flags, lesson: S.lesson, mood: S.mood }, input: { yaw: aim, pitch: pit, zoom: 0 }, snap: true, reduceMotion: true };
  const v = { me: o.me || 'nobody', playerFade: o.fade ?? 1, ...o, state: S }; for (let i = 0; i < 2; i++) H.r.update(cv, 0.05); const t = o.t ?? 1, dt = 1 / 30; let ms = 0, mx = 0, n = 0; if (o.scare) AC.playScare(...o.scare);
  for (let q = 0; q < t; q += dt) { S.t += dt; o.step?.(S, q, dt); if (o.ev && !S.ev && q >= o.ev[1]) { S.ev = 1; AC.event(o.ev[0]); } const a = performance.now(); AC.update(v, dt, H.r.camera, H.r.visibleRooms); const d = performance.now() - a; if (q > 0.4) { ms += d; n++; mx = Math.max(mx, d); } if (o.live) H.r.update(cv, dt); }
  H.r.update(cv, 0.001); const i = H.r.stats(), a = AC.stats(); return { frame: { draws: i.draws, tris: i.triangles }, shown: a.shown, full: a.full, draws: a.draws, tris: a.triangles, ms: +(ms / n).toFixed(2), max: +mx.toFixed(1) };
};
window.stats = () => ({ ...AC?.stats(), scene: H?.r.stats() });
window.READY = true;
