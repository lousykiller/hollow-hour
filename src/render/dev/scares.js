// Dark-room viewer for scares and actors.  play(k, t, opts)   strip(k, [t...], opts)
import * as THREE from 'three';
import { createScares } from '../scares/index.js';
import { createPost } from '../post.js';
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.setSize(innerWidth, innerHeight); document.body.appendChild(renderer.domElement); renderer.info.autoReset = false;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x02030a); const cam = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.07, 200); cam.rotation.order = 'YXZ'; const post = createPost(renderer); post.setSize(innerWidth, innerHeight, 1);
// a stand-in corridor
{ const mat = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; scene.add(b); return b; };
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#3a2430'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4a303c'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 14, 256); g.strokeStyle = '#6a4a4e'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 64 + 32, y * 64 + 32, 12, 0, 7); g.stroke(); }
  const wt = new THREE.CanvasTexture(c); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(8, 2); const wall = new THREE.MeshStandardMaterial({ map: wt, roughness: 0.9 });
  box(10, 0.1, 30, 0, -0.05, -8, mat(0x2a1c16, 0.6)); box(10, 0.1, 30, 0, 4.05, -8, mat(0x1a1418)); box(0.1, 4, 30, -3, 2, -8, wall); box(0.1, 4, 30, 3, 2, -8, wall); box(10, 4, 0.1, 0, 2, -14, wall); box(10, 4, 0.1, 0, 2, 5, wall); box(2.2, 0.02, 20, 0, 0.01, -5, mat(0x5a1420));
  for (let i = 0; i < 4; i++) { box(0.14, 1.1, 1.2, -2.9, 0.55, -2 - i * 3.2, mat(0x3a2414, 0.5)); box(0.06, 1.2, 0.9, 2.93, 2, -2 - i * 3.2, mat(0x8a6428, 0.4)); }
  scene.add(new THREE.HemisphereLight(0x39406a, 0x140f0c, 0.35)); const p = new THREE.PointLight(0xffa860, 5, 9, 1.6); p.position.set(-2.3, 2.5, -5); scene.add(p); const s = new THREE.SpotLight(0xffe9c4, 15, 17, 0.46, 0.55, 1.15); s.position.set(0.2, 1.3, 0); s.target.position.set(0, 1, -5); scene.add(s, s.target); }
const me = { x: 0, y: 0, z: 0, yaw: 0, st: 'ok' }; const scares = createScares(scene, {}); scares.setMe(me); window.SC = scares;
function base() { cam.near = 0.07; cam.position.set(0.45, 1.75, 2.6); cam.rotation.set(-0.08, 0, 0, 'YXZ'); cam.fov = cam.aspect < 1 ? 78 : 62; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
window.play = (k, t = 0.3, o = {}) => { base(); renderer.info.reset(); scares.at(k, t, o, cam); post.uniforms.uFear.value = o.fear ?? Math.max(0, 0.9 - t * 0.9); post.render(scene, cam); return { draws: renderer.info.render.calls, tris: renderer.info.render.triangles }; };
window.READY = true;
