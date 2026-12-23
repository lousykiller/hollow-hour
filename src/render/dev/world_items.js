// Every loose item laid out in rows on a table. node tools/page.mjs src/render/dev/world_items.js .shots/items.png --eval "window.table(0)" --eval "window.table(1,{torch:true,lights:'dim'})"
// table(row, {lights, torch, per, dist, up, turn}) shows one row of `per` things; turn = degrees. all() lists the ids in order.
import * as THREE from 'three';
import './rooms.js';
import { ITEMS_PLACED } from '../../shared/props/items.js';
const ids = [...new Map(ITEMS_PLACED.filter(f => f.w < 0.9 && !f.o.armour).map(f => [JSON.stringify([f.type, { ...f.o, home: 0 }]), f.id])).values()];
let top = null;
window.all = () => ids;
window.table = (row = 0, o = {}) => {
  const world = window.render.world, per = o.per ?? 6, some = (o.ids || ids.slice(row * per, row * per + per)), X = 20, Z = -9, H = 0.9, wide = o.wide ?? 0.36, dist = o.dist ?? 1.25, up = o.up ?? 1.5;
  const cam = { torch: false, lights: 'on', ...o, x: X, z: Z + dist, y: up - 1.52, zoom: 0, steps: 1, puz: {} }, pitch = Math.atan2(H + 0.12 - up, dist);
  if (!top) { top = new THREE.Mesh(new THREE.BoxGeometry(4, 0.05, 0.7), new THREE.MeshStandardMaterial({ color: 0x4a3428, roughness: 0.8 })); top.position.set(X, H - 0.025, Z); window.render.scene?.add(top); let q = world.prop(ids[0]).parts.all; while (q.parent) q = q.parent; if (!top.parent) world.group.add(top); }
  window.setView('ballroom', 0, pitch, cam); // things settle where the game puts them
  for (const p of ITEMS_PLACED) { const n = world.prop(p.id)?.parts.all; if (!n) continue; const i = some.indexOf(p.id); n.visible = i >= 0; if (i < 0) continue; const room = n => { n.room = 'ballroom'; n.room2 = null; n.dirty = true; n.children.forEach(room); }; room(n.parent); n.parent.matrix.compose(new THREE.Vector3(X + (i - (some.length - 1) / 2) * wide, H, Z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI + (o.turn ?? 18) * Math.PI / 180), new THREE.Vector3(1, 1, 1)); }
  window.setView('ballroom', 0, pitch, { ...cam, noSnap: true });
  return some.join(' ');
};
