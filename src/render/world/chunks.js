// Cuts each room's big merged meshes into nearby pieces, so what the camera or a doorway cannot see is not drawn. Pieces share one vertex buffer.
import * as THREE from 'three';

const TARGET = 5200; // triangles in a piece; smaller means less waste and more draw calls

// A number as a whole number that sorts the same way, so that place and triangle fit in one key: 32 bits of place, 21 of triangle.
const IDS = 2 ** 21, F = new Float32Array(1), B = new Uint32Array(F.buffer), rank = v => { F[0] = v + 0; return B[0] < 0x80000000 ? B[0] + 0x80000000 : 0xffffffff - B[0]; };

/** mesh -> one or more meshes over the same vertices, each with its own box. pad = how far the crooked bend may move a point (m). */
export function chunkMesh(mesh, pad, target = TARGET) {
  const g = mesh.geometry, ix = g.index?.array, p = g.attributes.position.array; if (!ix) return [mesh];
  // Everything is sorted in place in three lists. A copy per cut, and a sort with a function of ours, left 400 MB behind in two seconds in Safari's engine.
  const n = ix.length / 3, mid = new Float32Array(n * 3), order = new Uint32Array(n), keys = new Float64Array(n);
  for (let i = 0; i < n; i++) { order[i] = i; for (let k = 0; k < 3; k++) mid[i * 3 + k] = (p[ix[i * 3] * 3 + k] + p[ix[i * 3 + 1] * 3 + k] + p[ix[i * 3 + 2] * 3 + k]) / 3; }
  const pieces = [], split = (from, to) => {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let j = from; j < to; j++) for (let k = 0; k < 3; k++) { const v = mid[order[j] * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
    const size = hi.map((v, k) => (v - lo[k]) * (k === 1 ? 0.6 : 1)), axis = size.indexOf(Math.max(...size));
    if (to - from <= target || size[axis] < 1.2) { pieces.push(order.subarray(from, to).sort()); return; } // back in the drawing order the room was built in
    for (let j = from; j < to; j++) keys[j] = rank(mid[order[j] * 3 + axis]) * IDS + order[j];
    keys.subarray(from, to).sort(); for (let j = from; j < to; j++) order[j] = keys[j] % IDS;
    const half = from + ((to - from) >> 1); split(from, half); split(half, to);
  };
  split(0, n);
  return pieces.map((list, i) => {
    const geo = new THREE.BufferGeometry(), idx = new ix.constructor(list.length * 3), box = new THREE.Box3(), v = new THREE.Vector3();
    list.forEach((t, j) => { for (let k = 0; k < 3; k++) { const q = ix[t * 3 + k]; idx[j * 3 + k] = q; box.expandByPoint(v.fromArray(p, q * 3)); } });
    for (const [name, a] of Object.entries(g.attributes)) geo.setAttribute(name, a); geo.setIndex(new THREE.BufferAttribute(idx, 1));
    box.expandByScalar(pad); geo.boundingBox = box; geo.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(geo, mesh.material); m.matrixAutoUpdate = false; m.name = mesh.name + (pieces.length > 1 ? '#' + i : ''); m.userData = mesh.userData; m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.renderOrder = mesh.renderOrder; return m;
  });
}

/** A frustum narrowed to a rectangle of the screen [x0, y0, x1, y1] in -1..1: what can be seen through a doorway. */
export function narrow(frustum, viewProjection, r) {
  const e = viewProjection.elements, row = i => [e[i], e[i + 4], e[i + 8], e[i + 12]], x = row(0), y = row(1), z = row(2), w = row(3), set = (i, a, s, k) => frustum.planes[i].setComponents(s * a[0] + k * w[0], s * a[1] + k * w[1], s * a[2] + k * w[2], s * a[3] + k * w[3]).normalize();
  set(0, x, 1, -r[0]); set(1, x, -1, r[2]); set(2, y, 1, -r[1]); set(3, y, -1, r[3]); set(4, z, 1, 1); set(5, z, -1, 1); return frustum;
}

/** For attribute.onUpload: the graphics side has it now, so our copy goes. One function for everybody: one made on the spot would hold on to whatever was in reach where it was made. */
export function letGo() { this.array = new this.array.constructor(0); }
