// The few 3D things only the menu has: the one lit window, Wren's red boot and her tracks, and a darker night. Hidden the moment a game is running.
import * as THREE from 'three';
import { makeLit, shared } from '../render/index.js';
import { bend } from '../render/style.js';
import { BOOT } from './stage.js';

/** One upstairs window with somebody in it. Drawn once on a canvas: warm glass, bars, and a figure that is there or not. */
function pane(figure) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'), q = g.createRadialGradient(64, 150, 10, 64, 140, 150);
  q.addColorStop(0, '#ffd27a'); q.addColorStop(0.5, '#e08a2c'); q.addColorStop(1, '#5a2408'); g.beginPath(); g.moveTo(0, 256); g.lineTo(0, 64); g.arc(64, 64, 64, Math.PI, 0); g.lineTo(128, 256); g.closePath(); g.clip(); g.fillStyle = q; g.fillRect(0, 0, 128, 256);
  g.fillStyle = 'rgba(70,20,6,.75)'; for (const s of [0, 1]) { g.beginPath(); g.moveTo(s * 128, 0); g.quadraticCurveTo(s ? 92 : 36, 120, s ? 112 : 16, 256); g.lineTo(s * 128, 256); g.fill(); }
  if (figure) { g.fillStyle = '#080306'; g.beginPath(); g.moveTo(34, 256); g.bezierCurveTo(38, 170, 44, 140, 54, 118); g.bezierCurveTo(44, 84, 50, 58, 66, 57); g.bezierCurveTo(82, 58, 88, 84, 77, 118); g.bezierCurveTo(88, 140, 95, 172, 100, 256); g.fill(); }
  g.fillStyle = '#0a0608'; g.fillRect(61, 0, 6, 256); g.fillRect(0, 88, 128, 6); g.fillRect(0, 168, 128, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function dark() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 64, 128); q.addColorStop(0, '#1c2c4c'); q.addColorStop(0.5, '#0a1122'); q.addColorStop(1, '#060a14'); g.beginPath(); g.moveTo(0, 128); g.lineTo(0, 32); g.arc(32, 32, 32, Math.PI, 0); g.lineTo(64, 128); g.closePath(); g.fillStyle = q; g.fill();
  g.fillStyle = '#04060c'; g.fillRect(30, 0, 4, 128); g.fillRect(0, 44, 64, 3); g.fillRect(0, 84, 64, 3); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function boot() {
  const g = new THREE.Group(), m = makeLit(new THREE.MeshStandardMaterial({ color: 0xc0151c, roughness: 0.35 }), { sheen: 0.4 }), sole = makeLit(new THREE.MeshStandardMaterial({ color: 0x2a0d0c, roughness: 0.8 }), {});
  const leg = new THREE.Mesh(new THREE.LatheGeometry([[0.062, 0], [0.066, 0.1], [0.078, 0.24], [0.084, 0.25], [0.08, 0.262], [0.07, 0.24]].map(p => new THREE.Vector2(...p)), 18), m); leg.position.set(0, 0.07, 0.02); leg.scale.set(1.15, 1, 1.2);
  const toe = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), m); toe.scale.set(0.085, 0.075, 0.15); toe.position.set(0, 0.072, -0.07); const under = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.03, 20), sole); under.scale.set(0.092, 1, 0.165); under.position.set(0, 0.015, -0.055);
  g.add(leg, toe, under); g.traverse(o => { o.castShadow = o.receiveShadow = true; }); g.rotation.set(0, 2.5, 1.32); g.scale.setScalar(1.05); return g;
}
export function createMenuScene(render) {
  const group = new THREE.Group(); group.visible = false; render.scene.add(group);
  const plain = pane(false), who = pane(true), win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.85), new THREE.MeshBasicMaterial({ map: plain, transparent: true })); win.position.set(4.2, 7.38, 16.36); group.add(win);
  // everything else is dark: blinds over the house's own lit windows, until the night they all come on at once
  // the house leans, so every pane is bent the way its wall is
  const yard = render.world.mansion.index.yard, room = shared.uRoomB.value[yard].toArray(), P = [], U = [], I = [];
  const quad = (x, y, w, h, z) => [[-1, 0, 0], [1, 0, 0], [-1, 0.5, 0], [1, 0.5, 0], [-1, 1, 0], [1, 1, 0]].map(([u, v]) => { const p = [x + u * w / 2, y + v * h, z], b = bend([p[0], p[1], 16], room); return p.map((q, i) => q + b[i]); });
  const cover = (x, y, w, h) => { const n = P.length / 3; for (const p of quad(x, y, w, h, 16.31)) P.push(...p); U.push(0, 0, 1, 0, 0, 0.5, 1, 0.5, 0, 1, 1, 1); I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4, n + 3, n + 5, n + 4); };
  for (const s of [-1, 1]) { cover(s * 4.4, 0.9, 1.34, 2.84); cover(s * 4.2, 6, 1.4, 2.74); cover(s * 6.9, 6, 1.4, 2.74); for (let i = 0; i < 4; i++) { const x = (s < 0 ? -21 : 8.6) + 1.7 + i * 3; cover(x, 0.9, 1.32, 2.72); cover(x, 5.4, 1.32, 2.62); } } cover(0, 6, 2.5, 3.34);
  const sheet = new THREE.BufferGeometry(); sheet.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sheet.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); sheet.setIndex(I); const blind = new THREE.Mesh(sheet, new THREE.MeshBasicMaterial({ map: dark(), transparent: true })); group.add(blind);
  { const a = win.geometry.attributes.position, o = win.position; for (let i = 0; i < a.count; i++) { const p = [a.getX(i) + o.x, a.getY(i) + o.y, 16], b = bend(p, room); a.setXYZ(i, a.getX(i) + b[0], a.getY(i) + b[1], b[2]); } } const lean = bend([4.2, 7.4, 16], room);
  const b = boot(); b.position.set(BOOT[0], 0.1, BOOT[1]); group.add(b);
  // her tracks: the boot, a bare sock, the boot... from here to the gate and through it
  const step = new THREE.CircleGeometry(1, 14), ink = new THREE.MeshBasicMaterial({ color: 0x0a1226, transparent: true, opacity: 0.55, depthWrite: false }), N = 26, prints = new THREE.InstancedMesh(step, ink, N), d = new THREE.Object3D();
  for (let i = 0; i < N; i++) { const z = BOOT[1] - 0.4 - i * 0.62, x = BOOT[0] + Math.sin(i * 0.35) * 0.18 + i * 0.075 + (i % 2 ? 0.13 : -0.13); d.position.set(x, 0.022, z); d.rotation.set(-Math.PI / 2, 0, 0.05); d.scale.set(i % 2 ? 0.055 : 0.07, i % 2 ? 0.115 : 0.14, 1); d.updateMatrix(); prints.setMatrixAt(i, d.matrix); } prints.renderOrder = 1; group.add(prints);
  // what changes while nobody watches: 1 the light has gone downstairs, 2 a second set of prints comes back out, 3 the boot stands up, 4 somebody stays at the window
  const back = new THREE.InstancedMesh(step, ink, 22); for (let i = 0; i < 22; i++) { const u = i / 21, x = 0.4 + (-3.1 - 0.4) * u + (i % 2 ? 0.14 : -0.14); d.position.set(x, 0.024, 33 + u * 9.4); d.rotation.set(-Math.PI / 2, 0, -0.35); d.scale.set(0.085, 0.17, 1); d.updateMatrix(); back.setMatrixAt(i, d.matrix); } back.renderOrder = 1; back.visible = false; group.add(back);
  const shut = win.clone(); shut.material = blind.material; shut.position.z += 0.01; shut.scale.set(1.04, 1.03, 1); group.add(shut);
  render.onFrame((view, dt, ctx) => {
    const m = view.menu; group.visible = !!m; if (!m) return;
    const w = shared.uRoomW.value[yard]; w.x = m.base; w.y = 0;
    blind.visible = !m.all; const low = m.drift >= 1 && !m.all; shut.visible = low; back.visible = m.drift >= 2; b.rotation.set(0, m.drift >= 3 ? 3.4 : 2.5, m.drift >= 3 ? 0 : 1.32); b.position.y = m.drift >= 3 ? 0 : 0.1; win.position.set(low ? 4.4 : 4.2, low ? 2.32 : 7.38, low ? 16.4 : 16.36); win.visible = m.window > 0.02; win.material.color.setScalar(m.window * 2.1); win.material.map = m.figure ? who : plain;
    if (win.visible) ctx.glow(4.2 + (low ? 0.2 : lean[0]), low ? 2.3 : 7.4 + lean[1], 16.6 + (low ? 0 : lean[2]), 5.5, 0.5 * m.window, 0.24 * m.window, 0.07 * m.window);
  });
  return { group };
}
