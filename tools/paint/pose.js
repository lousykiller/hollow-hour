// The page behind pose.mjs: stands a character the way its picture stands and hands over every triangle, in the pose, with its place on the sheet.
import * as THREE from 'three';
import { createCharacter } from '../../src/render/characters/index.js';
globalThis.BAKE = 1;
window.pose = (kind, mode, time) => {
  const c = createCharacter(kind, { quality: 2 }), sc = new THREE.Scene(); if (time) c.time = time; sc.add(c.root); for (let i = 0; i < 40; i++) c.update(1 / 30, { x: 0, y: 0, z: 0, yaw: 0, anim: mode, mode, speed: 0, lit: 1, modeT: i / 30 }); c.root.updateMatrixWorld(true);
  const out = [], v = new THREE.Vector3(); c.root.traverse(o => { if (!o.isMesh || !o.visible || !o.geometry.index || o.material.transparent) return; for (let p = o; p; p = p.parent) if (!p.visible) return;
    const g = o.geometry, n = g.attributes.position.count, P = new Array(n * 3); for (let i = 0; i < n; i++) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
    out.push({ paint: !!o.material.userData.opts?.real, face: !!o.material.userData.opts?.softAll, pos: P, uv: Array.from(g.attributes.uv.array), idx: Array.from(g.index.array) }); });
  return { height: c.height, meshes: out };
};
window.READY = true;
