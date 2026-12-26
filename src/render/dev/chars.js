// Turntable viewer lit like the game: dark, one warm key, cool rim, a flashlight.
//   show(kind, anim, t, angle, opts)   sheet(kinds, anims, opts)   counts(kinds)
import { createEyes } from '../characters/eyes.js';
import * as THREE from 'three';
import { createCharacter, countTris } from '../characters/index.js';
import { loadKid } from '../characters/kids/real.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(innerWidth, innerHeight); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement); window.renderer = renderer; window.createHeight = k => { const c = createCharacter(k, { quality: 1 }), h = c.height; c.dispose(); return h; };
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
  for (let i = 0; i < steps; i++) { if (opts.thrown && i === steps - Math.round(opts.thrown * 30)) { base.heavy = 0; c.heave(); } c.update(1 / 30, { ...base, modeT: i / 30 }); }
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
  if (opts.box) { const b = new THREE.Mesh(new THREE.SphereGeometry(opts.box[3], 20, 14), new THREE.MeshStandardMaterial({ color: 0x8f938e })); b.position.set(...opts.box); scene.add(b); }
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
/** What of their own neckline can they see? The highest point of it in the picture: -1 is the bottom edge, so anything above -1 is a look down their own collar. */
window.neckline = (kind, anim, { pitch = 0, eye = 1.52, aspect = 2, fov = 75, sneak = false, torch = false } = {}) => {
  clear(); const c = actor(kind, 'idle', 0.3, {}), eyes = createEyes(), v = new THREE.Vector3(), pts = []; let top = -9; live.push(c); const y0 = c.rig.rest.neck.y - (c.headless ? 0.06 : 0);
  c.root.traverse(m => { if (!m.isSkinnedMesh || c.headless && m.name !== 'cloth') return; const P = m.geometry.attributes.position; if (P.array.length) for (let i = 0; i < P.count; i++) if (P.getY(i) > y0 && P.getY(i) < y0 + 0.16 && Math.abs(P.getX(i)) < 0.1 && P.getZ(i) < 0.02) pts.push([m, i]); });
  cam.fov = fov; cam.aspect = aspect; cam.position.set(0, eye, 0); cam.rotation.set(pitch, 0, 0, 'YXZ'); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  for (let k = 0; k < 45; k++) { c.update(1 / 30, { x: 0, y: 0, z: 0, yaw: 0, anim, mode: anim, speed: anim === 'run' ? 5.6 : anim === 'walk' ? 2.8 : 0, sneak, lit: 0.5, torch, look: null }); eyes.pose(c, cam, 1 / 30, { anim: sneak ? 'sneak' : anim, torch, fear: 0, speed: 0 }); if (k < 15 || k % 3) continue;
    c.root.updateMatrixWorld(true); for (const [m, i] of pts) { m.getVertexPosition(i, v); m.localToWorld(v).applyMatrix4(cam.matrixWorldInverse); if (v.z < -0.03) top = Math.max(top, v.applyMatrix4(cam.projectionMatrix).y); } }
  return pts.length ? +top.toFixed(3) : null;
};
window.sheet = (kinds, anims = ['idle'], opts = {}) => window.grid(kinds.flatMap(k => anims.map(a => [k, a, opts.t ?? 1, opts.angle ?? 0.45, opts])), anims.length > 1 ? anims.length : undefined);
window.turn = (kind, opts = {}) => window.grid([0, 0.75, Math.PI / 2, 2.4, Math.PI].map(a => [kind, opts.anim || 'idle', 1, a, opts]), 5);
/** Which arm angles put a palm somewhere? fit('dex', 'idle', 'R', [x, y, z] in the world, fingers, palm (directions), opts) -> the numbers for arm() in kids/acting.js */
window.fit = (kind, anim, S, at, fd, pd, opts = {}) => {
  const c = actor(kind, anim, opts.t ?? 1.5, opts), B = c.rig.by, k = S === 'L' ? -1 : 1, V = (...a) => new THREE.Vector3(...a), T = V(...at), F = V(...fd).normalize(), N = V(...pd).normalize(), q = new THREE.Quaternion(); c.root.updateMatrixWorld(true);
  const set = x => { B['sh' + S].rotation.set(x[0], x[1] * k, x[2] * k); B['el' + S].rotation.set(x[3], 0, 0); B['ha' + S].rotation.set(x[4], 0, x[5] * k); B['sh' + S].updateMatrixWorld(true); }, palm = () => V(0, -0.075, -0.01).applyMatrix4(B['ha' + S].matrixWorld);
  const cost = x => { set(x); B['ha' + S].getWorldQuaternion(q); const f = V(0, -1, 0).applyQuaternion(q), n = V(-k, 0, 0).applyQuaternion(q); return palm().distanceToSquared(T) * 600 + (1 - f.dot(F)) * 0.5 + (1 - n.dot(N)) * 0.4 + Math.max(0, x[3] - 2.3) ** 2 * 30 + Math.max(0, 0.1 - x[3]) ** 2 * 30 + Math.max(0, Math.abs(x[4]) - 0.9) ** 2 * 20 + Math.max(0, Math.abs(x[5]) - 0.6) ** 2 * 20 + Math.max(0, x[1] - (opts.twist ?? 1.4)) ** 2 * 20 + Math.max(0, -0.8 - x[1]) ** 2 * 20 + Math.max(0, -0.1 - x[2]) ** 2 * 30 + x[2] ** 2 * 0.03; };
  let best, bc = 1e9; for (let r = 0; r < 24; r++) { let s = r * 1.7, x = [0.5 + Math.sin(s), Math.sin(s * 2.1) * 0.7, 0.3 + Math.sin(s * 3) * 0.4, 1.4 + Math.sin(s * 1.3) * 0.6, 0, 0], v = cost(x), st = 0.4; while (st > 0.004) { let m = false; for (let i = 0; i < 6; i++) for (const d of [st, -st]) { const y = [...x]; y[i] += d; const e = cost(y); if (e < v) { v = e; x = y; m = true; } } if (!m) st *= 0.6; } if (v < bc) { bc = v; best = x; } }
  set(best); const miss = palm().distanceTo(T); c.dispose(); best[2] += 0.1; return `${kind} ${anim} ${S} ${best.map(v => v.toFixed(2)).join(', ')} miss ${miss.toFixed(3)} cost ${bc.toFixed(2)}`; // 0.1: what kids/index.js takes off for the slimmer shoulders
};
window.counts = (kinds, quality = 2) => kinds.map(k => { const c = createCharacter(k, { quality }); const r = countTris(c.root); c.dispose(); return `${k}:${r.tris}t/${r.draws}d`; }).join('  ');
window.READY = true;
