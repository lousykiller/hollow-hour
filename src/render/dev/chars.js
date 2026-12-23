// Turntable viewer lit like the game: dark, one warm key, cool rim, a flashlight.
//   show(kind, anim, t, angle, opts)   sheet(kinds, anims, opts)   counts(kinds)
import { createEyes } from '../characters/eyes.js';
import * as THREE from 'three';
import { createCharacter, countTris } from '../characters/index.js';
import { loadKid } from '../characters/kids/real.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);
const labels = document.createElement('div'); labels.style.cssText = 'position:fixed;inset:0;pointer-events:none;font:11px sans-serif;color:#9ab'; document.body.appendChild(labels);

function makeScene(bright) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bright ? 0x3a3a48 : 0x11121c);
  scene.add(new THREE.HemisphereLight(0x39405e, 0x140f0c, 0.55));
  const key = new THREE.DirectionalLight(0xffc48a, 1.0); key.position.set(2.5, 4, -3); scene.add(key);
  const rim = new THREE.DirectionalLight(0x6f92ff, 1.6); rim.position.set(-3, 2.5, 3.5); scene.add(rim);
  const torch = new THREE.SpotLight(0xfff0d0, 14, 18, 0.55, 0.6, 1.6); scene.add(torch, torch.target);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: 0x2a2024, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  return { scene, torch, floor };
}
const DUR = { walk: 2.2, run: 4.2, sneak: 1.0 };
const BIG = { hush: 1, suet: 1, nettle: 1, latch: 1, keeper: 1, waltzer: 1, arm: 1, face: 1, thorne: 1, beast: 1 };
function actor(kind, anim, t, opts) {
  const c = createCharacter(kind, { variant: opts.variant || 0, quality: opts.quality ?? 2, old: opts.old });
  if (opts.hide) c.root.traverse(m => { if (m.isSkinnedMesh && opts.hide.includes(m.name)) m.visible = false; }); // look under the hair
  if (opts.hat) c.setHat(opts.hat); if (opts.lod) c.root.traverse(m => { if (m.geometry?.userData.ranges) { m.userData.lvl = opts.lod; return; } const l = m.geometry?.userData.lower; if (l) m.geometry = l[opts.lod - 1](); }); // 1 = across the room, 2 = far away
  const base = { x: 0, y: 0, z: 0, yaw: 0, anim, mode: anim, speed: DUR[anim] || 0, lit: opts.lit ?? 0.8, ...opts.s };
  if (['wave', 'dance', 'scream', 'point', 'sit', 'come', 'pet'].includes(anim)) base.emote = anim;
  if (opts.face) c.setFace(opts.face);
  c.update(0.016, { ...base, anim: 'idle', emote: null, mode: anim }); // settle, then play forward
  const steps = Math.max(1, Math.round(t * 30));
  c.time = opts.seedTime ?? 1.0;
  for (let i = 0; i < steps; i++) c.update(1 / 30, { ...base, modeT: i / 30 });
  return c;
}
function frame(cam, c, angle, opts, aspect) {
  const h = opts.fh ?? c.height * (BIG[c.kind] ? 1.15 : 1.22);
  const cy = opts.cy ?? c.height * 0.5;
  const fov = 24, d = (h / 2) / Math.tan(fov * Math.PI / 360);
  const dist = d * Math.max(1, 0.85 / aspect);
  cam.fov = fov; cam.aspect = aspect; cam.position.set(Math.sin(angle) * dist, cy + dist * (opts.tilt ?? 0.12), -Math.cos(angle) * dist);
  cam.lookAt(0, cy, 0); cam.updateProjectionMatrix();
}
const cam = new THREE.PerspectiveCamera(24, 1, 0.05, 100);
let live = [];
function clear() { for (const c of live) c.dispose(); live = []; labels.innerHTML = ''; }
function renderCell(c, angle, x, y, w, h, opts) {
  const { scene, torch, floor } = makeScene(opts.bright);
  scene.add(c.root); for (const [k, m, x, z, yaw, mo] of opts.mates || []) { const q = actor(k, m, opts.t ?? 2, { s: { x, z, yaw, look: { x: 0, y: 0.6, z: 0 }, ...mo } }); live.push(q); scene.add(q.root); } floor.scale.setScalar(Math.max(0.7, c.height * 0.55));
  frame(cam, c, angle, opts, w / h);
  torch.position.copy(cam.position).add(new THREE.Vector3(0.6, -0.2, 0)); torch.target.position.set(0, c.height * 0.55, 0); torch.intensity = opts.torch ?? (c.height > 4 ? 60 : 9);
  if (c.height > 4) { torch.distance = 60; torch.decay = 1.2; }
  renderer.setViewport(x, innerHeight - y - h, w, h); renderer.setScissor(x, innerHeight - y - h, w, h); renderer.setScissorTest(true);
  renderer.render(scene, cam);
}
window.real = (...k) => Promise.all(k.map(loadKid)); // the sculpted ones
window.show = (kind, anim = 'idle', t = 1, angle = 0.45, opts = {}) => {
  clear(); const c = actor(kind, anim, t, opts); live.push(c);
  renderCell(c, angle, 0, 0, innerWidth, innerHeight, opts);
  return countTris(c.root);
};
// cells: array of [kind, anim, t, angle, opts]
window.grid = (cells, cols) => {
  clear(); cols = cols || Math.ceil(Math.sqrt(cells.length * 2)); const rows = Math.ceil(cells.length / cols);
  const w = Math.floor(innerWidth / cols), h = Math.floor(innerHeight / rows);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight); renderer.setClearColor(0x000000); renderer.clear();
  cells.forEach(([kind, anim = 'idle', t = 1, angle = 0.45, opts = {}], i) => {
    const c = actor(kind, anim, t, opts); live.push(c);
    renderCell(c, angle, (i % cols) * w, Math.floor(i / cols) * h, w - 2, h - 2, opts);
    const l = document.createElement('div'); l.textContent = opts.label ?? `${kind} ${anim}`; l.style.cssText = `position:absolute;left:${(i % cols) * w + 4}px;top:${Math.floor(i / cols) * h + 3}px`; labels.appendChild(l);
  });
  return cells.length;
};
/** through their own eyes: cells of [kind, stance, opts]; stances are the names in eyes.js */
window.own = (cells, cols = 4) => {
  clear(); const w = Math.floor(innerWidth / cols), h = Math.floor(innerHeight / Math.ceil(cells.length / cols)), eyes = createEyes(); renderer.setScissorTest(false); renderer.setClearColor(0x000000); renderer.clear();
  cells.forEach(([kind, anim, opts = {}], i) => {
    const c = actor(kind, 'idle', 0.3, opts); live.push(c); const { scene, torch } = makeScene(opts.bright); scene.add(c.root); torch.intensity = opts.lamp ?? 1.2; eyes.reset(); scene.add(eyes.collar);
    cam.fov = 75 / Math.max(1, w / h / 1.6); cam.aspect = w / h; cam.position.set(0, 1.5, 0); cam.rotation.set(opts.pitch || 0, 0, 0, 'YXZ'); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); torch.position.set(0.2, 1.5, -0.2); torch.target.position.set(0, 1.2, -4);
    for (let k = 0; k < 50; k++) { c.update(1 / 30, { x: 0, y: 0, z: 0, yaw: 0, anim: opts.anim || 'idle', mode: opts.anim || 'idle', speed: 0, lit: opts.lit ?? 0.5, torch: !!opts.torch, look: null }); eyes.pose(c, cam, 1 / 30, { anim, torch: !!opts.torch, fear: opts.fear || 0, speed: opts.speed || 0, by: anim.startsWith('taken_') ? anim.slice(6) : undefined, t: k / 15 }); }
    renderer.setViewport((i % cols) * w, innerHeight - (Math.floor(i / cols) + 1) * h, w - 2, h - 2); renderer.setScissor((i % cols) * w, innerHeight - (Math.floor(i / cols) + 1) * h, w - 2, h - 2); renderer.setScissorTest(true); renderer.render(scene, cam); scene.remove(eyes.collar);
    const l = document.createElement('div'); l.textContent = `${kind} ${anim}`; l.style.cssText = `position:absolute;left:${(i % cols) * w + 4}px;top:${Math.floor(i / cols) * h + 3}px`; labels.appendChild(l);
  });
  return cells.length;
};
window.sheet = (kinds, anims = ['idle'], opts = {}) => window.grid(kinds.flatMap(k => anims.map(a => [k, a, opts.t ?? 1, opts.angle ?? 0.45, opts])), anims.length > 1 ? anims.length : undefined);
window.turn = (kind, opts = {}) => window.grid([0, 0.75, Math.PI / 2, 2.4, Math.PI].map(a => [kind, opts.anim || 'idle', 1, a, opts]), 5);
window.counts = (kinds, quality = 2) => kinds.map(k => { const c = createCharacter(k, { quality }); const r = countTris(c.root); c.dispose(); return `${k}:${r.tris}t/${r.draws}d`; }).join('  ');
window.READY = true;
