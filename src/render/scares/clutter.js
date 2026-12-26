// The stacks in the cellar aisles (sim/foes/cellar.js): towers of bottles, jars and pans with a dish between the floors, as somebody lonely might build them. They sway when a body is close, and come down
// piece by piece, away from whoever touched them. One instanced mesh for each kind of piece and one material for all: six draws, only below stairs, and nothing is worked out while nothing moves.
import { THREE } from './kit.js'; import { bodyMaterial } from '../characters/core.js'; import { make } from './mess.js'; import { CLUTTER } from '../../shared/foes.js';
const FLOOR = -5, GREEN = { color: '#3f6b4c', rough: 0.22, metal: 0.15 }, LABEL = { color: '#efe3c2', rough: 0.9 }, CORK = { color: '#b98a55', rough: 0.9 }, PLUM = { color: '#8a3b46', rough: 0.25, metal: 0.1 }, CLOTH = { color: '#e6d7b4', rough: 0.95 }, COPPER = { color: '#b06a3c', tile: 'brushed', metal: 0.75, rough: 0.36 }, IRON = { color: '#8b909e', tile: 'brushed', metal: 0.7, rough: 0.42 }, TIN = { color: '#a9afba', tile: 'brushed', metal: 0.75, rough: 0.34 }, WOOD = { color: '#8a6238', tile: 'stripe', rough: 0.85 };
const turned = (pts, seg) => new THREE.LatheGeometry(pts.map(([y, r]) => new THREE.Vector2(r, y)), seg); // few faces on purpose: there are 124 pieces, on a phone
const GEO = {
  bottle: () => make('bottle', add => { add(turned([[0, 0.044], [0.17, 0.046], [0.215, 0.018], [0.29, 0.016]], 7), GREEN); add(turned([[0.05, 0.049], [0.135, 0.05]], 7), LABEL); add(turned([[0.285, 0.014], [0.312, 0.014], [0.313, 0]], 5), CORK); }),
  jar: () => make('jar', add => { add(turned([[0, 0.058], [0.012, 0.062], [0.115, 0.062], [0.138, 0.046]], 8), PLUM); add(turned([[0.136, 0.07], [0.158, 0.054], [0.168, 0]], 8), CLOTH); add(turned([[0.035, 0.065], [0.09, 0.065]], 8), LABEL); }),
  crate: () => make('crate', add => { for (const y of [0.075, 0.24]) for (const [x, z, w, d] of [[0, 0.17, 0.44, 0.02], [0, -0.17, 0.44, 0.02], [0.21, 0, 0.02, 0.32], [-0.21, 0, 0.02, 0.32]]) add(new THREE.BoxGeometry(w, 0.13, d), { ...WOOD, p: [x, y, z] }); add(new THREE.BoxGeometry(0.44, 0.02, 0.35), { ...WOOD, p: [0, 0.32, 0] }); }),
  dish: () => make('plate', add => add(turned([[0.004, 0], [0.004, 0.11], [0.03, 0.19], [0.036, 0.192], [0.014, 0.112], [0.012, 0]], 12), TIN)),
  pan: () => make('pancheap', add => { add(turned([[0.004, 0], [0.004, 0.15], [0.06, 0.2], [0.066, 0.192], [0.018, 0.15], [0.016, 0]], 11), IRON); add(new THREE.BoxGeometry(0.3, 0.018, 0.032), { ...IRON, p: [0.33, 0.07, 0] }); }),
  pot: () => make('potup', add => { add(turned([[0, 0], [0, 0.12], [0.015, 0.135], [0.17, 0.14], [0.186, 0.152], [0.186, 0.13], [0.03, 0.12], [0.026, 0]], 11), COPPER); for (const k of [-1, 1]) add(new THREE.BoxGeometry(0.05, 0.018, 0.09), { ...COPPER, p: [k * 0.165, 0.135, 0] }); }),
};
const ring = (kind, n, r, y, off = 0) => Array.from({ length: n }, (_, i) => { const a = off + i / n * Math.PI * 2; return { kind, x: Math.sin(a) * r, y, z: Math.cos(a) * r, yaw: a * 3 }; }), one = (kind, y, yaw = 0, x = 0, z = 0) => ({ kind, x, y, z, yaw });
/** What each stack is made of, from the floor up. */
const PLAN = {
  bottles: [...ring('bottle', 5, 0.19, 0), one('dish', 0.312, 0.5), ...ring('bottle', 3, 0.115, 0.335, 0.6), one('dish', 0.647, 2.4), one('bottle', 0.67, 0, 0.01, 0.02)],
  jars: [one('crate', 0, 0.2), ...ring('jar', 5, 0.14, 0.33), one('dish', 0.5, 1.1), ...ring('jar', 3, 0.085, 0.522, 0.4), one('dish', 0.692, 3.4), one('jar', 0.714, 0, -0.02, 0.01)],
  pans: [one('crate', 0, 1.4), one('pot', 0.33, 0.4), one('pan', 0.52, 1.9), one('pot', 0.535, 2.6, 0.02, 0.01), one('pan', 0.725, 4.4, -0.015), one('dish', 0.75, 0.7), one('pot', 0.78, 5, 0.02)],
};
const LIE = { bottle: 0.046, jar: 0.062, pan: 0.004, pot: 0.14, dish: 0.004, crate: 0 }, AISLE = [[-6.3, -4], [-3, 0], [1, 4], [5, 7.2]];
const h = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
export function createClutter(scene) {
  let im = null, seen = new Map(), first = true, still = false; const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), one1 = new THREE.Vector3(1, 1, 1);
  function build() { const n = {}; for (const [k] of CLUTTER.at) for (const o of PLAN[k]) n[o.kind] = (n[o.kind] || 0) + 1; const mat = bodyMaterial({ side: THREE.DoubleSide }); im = {}; for (const k in n) { const m = im[k] = new THREE.InstancedMesh(GEO[k](), mat, n[k]); m.name = 'clutter:' + k; m.frustumCulled = false; m.visible = false; scene.add(m); } im.mat = mat; }
  const each = fn => { if (im) for (const k in im) if (k !== 'mat') fn(im[k], k); };
  return {
    /** eye: the camera. The stacks are only drawn for somebody on the cellar stairs or below. */
    step(s, dt, lit, tint, eye) {
      const L = s.clutter; if (!L?.length) { if (im) { each(m => { scene.remove(m); m.dispose(); }); im.mat.dispose(); im = null; } seen.clear(); first = true; still = false; return; } // the night has moved on: the phone gets it back
      if (!im) { build(); still = false; } const show = eye.y < 1.2 && eye.x < -7 && eye.z > -20.5; each(m => { m.visible = show; }); const U = im.mat.userData.u; if (U?.uLit) U.uLit.value = Math.max(lit, 0.8); if (U?.uTint && tint) U.uTint.value.copy(tint);
      let move = false; for (const o of L) { let v = seen.get(o.i); if (!v) { seen.set(o.i, v = { t: o.d ? (first ? 9 : 0) : -1, w: 0, k: 0 }); move = true; } if (o.d && v.t < 0) v.t = 0; if (!o.d && v.t >= 0) { v.t = -1; move = true; } if (v.t >= 0 && v.t < 2) { v.t += dt; move = true; }
        if (v.t < 0) { let d = 9; for (const id in s.players) { const b = s.players[id]; if (b.y < -4) d = Math.min(d, Math.hypot(b.x - o.x, b.z - o.z)); } const w = d < 1 ? (1 - d) * 2 : 0; v.w += (w - v.w) * Math.min(1, dt * 5); if (v.w > 0.01) { v.k += dt * 7; move = true; } } }
      first = false; if (!move && still) return; still = !move; const n = {};
      for (const o of L) { const v = seen.get(o.i), P = PLAN[o.k], sway = v.t < 0 ? v.w * 0.07 * Math.sin(v.k) : 0, band = AISLE.find(b => o.z > b[0] - 1 && o.z < b[1] + 1) || [-8, 8], base = h(o.i, 3) * 6.28;
        P.forEach((c, j) => { const co = Math.cos(base), si = Math.sin(base), x0 = o.x + c.x * co + c.z * si, z0 = o.z - c.x * si + c.z * co; let x = x0 + sway * c.y, y = c.y, z = z0 + sway * c.y * 0.6, yaw = c.yaw + base, rx = 0, rz = -sway * 0.8;
          if (v.t >= 0) { const T = 0.42 + c.y * 0.45 + h(o.i, j) * 0.15, u = Math.min(1, v.t / T), a = o.a + (h(j, o.i) - 0.5) * 2.4, far = c.kind === 'crate' ? 0.06 : 0.28 + c.y * 0.75 + h(j, 9 + o.i) * 0.35, k = 1 - (1 - u) ** 2, flat = c.kind === 'bottle' || c.kind === 'jar' || c.kind === 'pot'; // o.a: straight away from whoever touched it
            x = x0 - Math.sin(a) * far * k; z = Math.max(band[0], Math.min(band[1], z0 - Math.cos(a) * far * k)); const end = LIE[c.kind]; y = u < 0.7 ? end + (c.y - end) * (1 - (u / 0.7) ** 2) + 0.12 * Math.sin(u / 0.7 * Math.PI) : end + 0.1 * Math.sin((u - 0.7) / 0.3 * Math.PI) * (c.y > 0 ? 1 : 0.3);
            yaw += k * (h(j, 5) - 0.5) * 7; rx = flat ? Math.PI / 2 * Math.min(1, u * 1.6) : (1 - u) * u * 5; rz = (1 - k) * u * 3; }
          const m = im[c.kind], i = n[c.kind] = (n[c.kind] ?? -1) + 1; q.setFromEuler(e.set(rx, yaw, rz)); p.set(x, FLOOR + y, z); m.setMatrixAt(i, mx.compose(p, q, one1)); }); }
      each(m => { m.instanceMatrix.needsUpdate = true; });
    },
    clear() { seen.clear(); first = true; still = false; each(m => { m.visible = false; }); }, dispose() { each(m => { scene.remove(m); m.dispose(); }); im?.mat.dispose(); im = null; },
    get draws() { let n = 0; each(m => { n += m.visible ? 1 : 0; }); return n; },
  };
}
