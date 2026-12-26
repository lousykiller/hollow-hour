// Wren's plaits: they hang when she stands, never stand out sideways, never shake, and never turn into nonsense. node tests/shared/plaits.mjs
import * as THREE from 'three'; import assert from 'node:assert'; import { createPlaits } from '../../src/render/characters/kids/plaits.js';
const root = new THREE.Object3D(), by = {}, rest = {}, add = (n, up, x, y, z) => { const b = by[n] = new THREE.Object3D(); rest[n] = new THREE.Vector3(x, y, z); b.position.copy(rest[n]).sub(up ? rest[up] : new THREE.Vector3()); (up ? by[up] : root).add(b); };
add('chest', null, 0, 1.02, 0); add('head', 'chest', 0, 1.28, 0); const tips = {};
for (const [s, k] of [['L', 1], ['R', -1]]) { add('pa' + s, 'head', 0.1 * k, 1.27, -0.03); add('pb' + s, 'pa' + s, 0.13 * k, 1.17, -0.08); add('pc' + s, 'pb' + s, 0.12 * k, 1.08, -0.12); tips[s] = [0.115 * k, 0.97, -0.13]; }
const run = createPlaits({ by, rest }, tips), end = s => { root.updateMatrixWorld(true); return by['pc' + s].localToWorld(new THREE.Vector3(...tips[s]).sub(rest['pc' + s])); };
const go = (dt, n, move, see) => { for (let i = 0; i < n; i++) { move?.(i * dt, dt); run(dt, 0); see?.(end('L'), end('R')); } };
const low = p => assert(p.y < root.position.y + 1.12 && [p.x, p.y, p.z].every(Number.isFinite), 'a plait stands out: ' + p.toArray());
for (const dt of [1 / 60, 1 / 30, 1 / 15, 1 / 144]) {
  root.position.set(0, 0, 0); go(dt, Math.ceil(3 / dt)); let was, most = 0; go(dt, 60, null, (l, r) => { low(l); low(r); if (was) most = Math.max(most, was.distanceTo(l)); was = l; }); assert(most < 0.0008, 'shakes at rest: ' + most);
  let swing = 0; go(dt, Math.ceil(4 / dt), (t, d) => { root.position.z -= 4.5 * d * Math.min(1, t * 4); root.position.y = Math.abs(Math.sin(t * 9)) * 0.05; root.rotation.y = Math.sin(t * 3) * 0.6; }, (l, r) => { low(l); low(r); swing = Math.max(swing, l.distanceTo(was)); was = l; }); assert(swing > 0.005, 'does not swing');
  root.rotation.y = 0; root.position.set(20, 0, 5); go(dt, 1, null, (l, r) => { low(l); low(r); }); console.log('dt', dt.toFixed(3), 'still', most.toFixed(5), 'ok'); }
console.log('plaits ok');
