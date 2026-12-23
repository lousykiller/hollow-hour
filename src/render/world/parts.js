// Moving pieces. Every part of every prop in the house lives in one BatchedMesh per material, so a hundred moving things cost a handful of draws.
import * as THREE from 'three';

export function createParts(matlib) {
  const byMat = new Map(), nodes = [], _m = new THREE.Matrix4(), _w = new THREE.Color(1, 1, 1);
  let meshes = [];
  return {
    nodes,
    /** A node is a plain Object3D: set position, rotation, scale, visible. node.tint(r,g,b) multiplies its colour (above 1 glows). */
    node(room, parent) {
      const n = new THREE.Object3D(); n.rotation.order = 'YXZ'; n.room = room; n.room2 = null; n.slots = []; n.flames = []; n.halos = []; n.shown = false; n.dirty = true;
      n.tint = (r, g, b) => { for (const s of n.slots) s.mesh?.setColorAt(s.id, _w.setRGB(r, g, b)); return n; };
      if (parent) parent.add(n); nodes.push(n); return n;
    },
    geometry(node, mat, geometry) { const s = { geometry, node, mesh: null, id: -1 }; node.slots.push(s); if (!byMat.has(mat)) byMat.set(mat, []); byMat.get(mat).push(s); },
    finish(group) {
      for (const [mat, list] of byMat) {
        const nv = list.reduce((a, s) => a + s.geometry.attributes.position.count, 0), ni = list.reduce((a, s) => a + s.geometry.index.count, 0);
        const b = new THREE.BatchedMesh(list.length, nv, ni, matlib.get(mat, true)); b.name = 'parts:' + mat; b.frustumCulled = false; b.sortObjects = false; b.receiveShadow = true; b.castShadow = mat === 'solid' || mat === 'gloss'; if (mat === 'glass') b.renderOrder = 4; if (mat === 'decal') b.renderOrder = 1;
        for (const s of list) { s.mesh = b; s.id = b.addInstance(b.addGeometry(s.geometry)); b.setVisibleAt(s.id, false); b.setColorAt(s.id, _w.setRGB(1, 1, 1)); s.geometry.dispose(); s.geometry = null; }
        meshes.push(b); group.add(b);
      }
      return meshes;
    },
    /** Push this frame's transforms. sprites gets the flames and halos that ride on parts. */
    update(visible, sprites) {
      for (const n of nodes) {
        let on = visible.has(n.room) || n.room2 && visible.has(n.room2); if (on) for (let q = n; q; q = q.parent) if (!q.visible) { on = false; break; }
        if (on !== n.shown) { n.shown = on; for (const s of n.slots) s.mesh.setVisibleAt(s.id, on); }
        if (!on) continue;
        n.updateMatrix(); if (n.parent) _m.multiplyMatrices(n.parent.matrixWorld, n.matrix); else _m.copy(n.matrix);
        if (n.dirty || !_m.equals(n.matrixWorld)) { n.dirty = false; n.matrixWorld.copy(_m); for (const s of n.slots) s.mesh.setMatrixAt(s.id, _m); }
        const e = n.matrixWorld.elements, at = (f, fn) => fn(e[0] * f.x + e[4] * f.y + e[8] * f.z + e[12], e[1] * f.x + e[5] * f.y + e[9] * f.z + e[13], e[2] * f.x + e[6] * f.y + e[10] * f.z + e[14]);
        for (const f of n.flames) at(f, (x, y, z) => sprites.flame(x, y, z, f.size)); for (const f of n.halos) at(f, (x, y, z) => sprites.add(x, y, z, f.size, ...f.c));
      }
      for (const b of meshes) { let any = false; for (const s of byMat.get(b.name.slice(6))) if (s.node.shown) { any = true; break; } b.visible = any; }
    },
    count: () => ({ parts: nodes.length, batches: meshes.length }),
  };
}
