// What the cook's crashes leave on the kitchen floor (sim/foes/mess.js): pans, pots, tin dishes and lumps of ice. One instanced mesh for each kind, made once and before the fight,
// so a crash costs four numbers a piece and nothing new on a phone. A piece flies out of the crash, bounces once and spins to rest; kicked, it slides.
import { THREE } from './kit.js'; import { Builder, bodyMaterial, cached, loft, blob, tube } from '../characters/core.js'; import { MESS } from '../../shared/foes.js';
const IRON = { color: '#8b909e', tile: 'brushed', metal: 0.7, rough: 0.42 }, COPPER = { color: '#b06a3c', tile: 'brushed', metal: 0.75, rough: 0.36 }, TIN = { color: '#a9afba', tile: 'brushed', metal: 0.75, rough: 0.34 }, ICE = { color: '#bfe0f0', rough: 0.14, metal: 0.1 };
export const make = (key, fn) => cached('mess:' + key, () => { const b = new Builder([['m', null, 0, 0, 0]]); fn((g, o) => b.add(g, o)); return b.build(); });
const GEO = {
  pan: () => make('pan', add => { add(loft([{ y: 0.004, rx: 0.002 }, { y: 0.004, rx: 0.15 }, { y: 0.012, rx: 0.165 }, { y: 0.06, rx: 0.2 }, { y: 0.066, rx: 0.192 }, { y: 0.02, rx: 0.155 }, { y: 0.016, rx: 0.002 }], { seg: 18 }), IRON); add(tube([[0.18, 0.055, 0], [0.3, 0.08, 0], [0.46, 0.085, 0]].map(p => new THREE.Vector3(...p)), 0.018, { seg: 6, sides: 6 }), IRON); }),
  pot: () => make('pot', add => { add(loft([{ y: 0.004, rx: 0.002 }, { y: 0.004, rx: 0.14 }, { y: 0.02, rx: 0.155 }, { y: 0.17, rx: 0.16 }, { y: 0.18, rx: 0.172 }, { y: 0.186, rx: 0.15 }, { y: 0.03, rx: 0.14 }, { y: 0.026, rx: 0.002 }], { seg: 18 }), { ...COPPER, p: [0, 0.16, 0], r: [Math.PI / 2 - 0.08, 0, 0] }); for (const k of [-1, 1]) add(new THREE.TorusGeometry(0.045, 0.012, 5, 10), { ...COPPER, p: [k * 0.185, 0.16, 0.12], r: [0, Math.PI / 2, 0] }); }), // lying on its side, mouth to the room
  dish: () => make('dish', add => { add(loft([{ y: 0.004, rx: 0.002 }, { y: 0.004, rx: 0.11 }, { y: 0.03, rx: 0.19 }, { y: 0.036, rx: 0.192 }, { y: 0.014, rx: 0.112 }, { y: 0.012, rx: 0.002 }], { seg: 20 }), TIN); add(blob(0.028, 0.008, 0.045, { w: 8, h: 6 }), { ...TIN, p: [0.23, 0.02, 0.1] }); add(tube([[0.23, 0.02, 0.06], [0.24, 0.022, -0.1]].map(p => new THREE.Vector3(...p)), 0.008, { seg: 3, sides: 5 }), TIN); }), // and its spoon
  ice: () => make('ice', add => { for (const [x, z, s, r] of [[0, 0, 0.15, 0.4], [0.17, 0.1, 0.095, 1.3], [-0.15, 0.13, 0.08, 2.2], [0.05, -0.19, 0.07, 0.9]]) add(new THREE.BoxGeometry(s * 1.5, s, s * 1.2, 1, 1, 1).toNonIndexed(), { ...ICE, p: [x, s * 0.46, z], r: [0.1 * r, r, 0.12] }); }),
};
const FLY = 0.62;
export function createMess(scene) {
  const im = {}, live = new Map(), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1); let had = false, first = true, warm = 4; // warm: drawn for a few frames at no size while they are still in the guest room, so that the first crash has no new shader to build
  function build() { for (const k in GEO) { const m = im[k] = new THREE.InstancedMesh(GEO[k](), bodyMaterial({ side: THREE.DoubleSide }), MESS.max); m.name = 'mess:' + k; m.frustumCulled = false; m.count = 0; m.visible = false; scene.add(m); } }
  return {
    step(s, dt, lit, tint) {
      const L = s.mess; if (!L?.length && s.step !== 'a2_boss') { if (had) { for (const k in im) im[k].visible = false; live.clear(); had = false; } first = true; return; }
      if (!im.pan) build(); had = true; const f = Object.values(s.foes || {}).find(o => o.kind === 'suet'), n = { pan: 0, pot: 0, dish: 0, ice: 0 }, ids = new Set();
      for (const o of L || []) { ids.add(o.i); let v = live.get(o.i); if (!v) live.set(o.i, v = first || !f ? { x: o.x, z: o.z, a: o.a, t: 9 } : { x: f.x, z: f.z, x0: f.x, z0: f.z, a: o.a + 5 + (o.i % 3) * 2, t: -(o.i % 4) * 0.03 });
        v.t += dt; const u = Math.min(1, Math.max(0, v.t / FLY)); let y = 0, roll = 0;
        if (u < 1) { const c = 1 - (1 - u) ** 2; v.x = v.x0 + (o.x - v.x0) * c; v.z = v.z0 + (o.z - v.z0) * c; y = u < 0.6 ? 1.1 * (1 - (u / 0.6) ** 2) + 0.9 * u * (1 - u / 0.6) : 0.22 * Math.sin((u - 0.6) / 0.4 * Math.PI); roll = (1 - u) * 5; v.a = o.a + (1 - c) * 7; }
        else { const k = 1 - Math.exp(-7 * dt); v.x += (o.x - v.x) * k; v.z += (o.z - v.z) * k; v.a += (o.a - v.a) * k; } // kicked
        const m = im[o.k]; if (!m || n[o.k] >= MESS.max) continue; m.setMatrixAt(n[o.k]++, mx.compose(p.set(v.x, y, v.z), q.setFromEuler(e.set(roll, v.a, roll * 0.4)), one)); }
      for (const id of live.keys()) if (!ids.has(id)) live.delete(id); first = false;
      for (const k in im) { const m = im[k], U = m.material.userData.u; if (warm > 0 && !n[k]) m.setMatrixAt(0, mx.makeScale(0, 0, 0)); m.count = n[k] || +(warm > 0); m.visible = m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = true; if (U?.uLit) U.uLit.value = Math.max(lit, 0.8); if (U?.uTint && tint) U.uTint.value.copy(tint); } warm--;
    },
    clear() { live.clear(); for (const k in im) im[k].visible = false; had = false; first = true; }, dispose() { for (const k in im) { scene.remove(im[k]); im[k].material.dispose(); im[k].dispose(); } },
    get draws() { return Object.values(im).filter(m => m.visible).length; },
  };
}
