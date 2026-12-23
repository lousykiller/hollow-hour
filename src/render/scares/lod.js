// Cheaper versions of a character for when it is far away. Vertices that share a small cell, a bone and a facing collapse to one;
// only the index buffer is new, so a level costs a few milliseconds once and almost no memory.
import { THREE } from './kit.js';

const cache = new WeakMap(), JOBS = [];
export function simplify(g, cell, rough = false) {
  const P = g.attributes.position.array, N = g.attributes.normal?.array, B = g.attributes.skinIndex?.array, W = g.attributes.skinWeight?.array, C = g.attributes.color?.array, I = g.index?.array, n = g.attributes.position.count; if (!I) return g;
  const map = new Map(), rep = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const b = B ? (W[i * 4] >= W[i * 4 + 1] ? B[i * 4] : B[i * 4 + 1]) : 0, f = !N ? 0 : rough ? (N[i * 3 + 2] > 0 ? 1 : 0) + (N[i * 3] > 0 ? 2 : 0) : (N[i * 3] > 0.35 ? 1 : N[i * 3] < -0.35 ? 2 : 0) + (N[i * 3 + 1] > 0.5 ? 3 : N[i * 3 + 1] < -0.5 ? 6 : 0) + (N[i * 3 + 2] > 0 ? 9 : 0), q = rough ? 2 : 4, c = C ? (Math.sqrt(C[i * 3]) * q | 0) * 36 + (Math.sqrt(C[i * 3 + 1]) * q | 0) * 6 + (Math.sqrt(C[i * 3 + 2]) * q | 0) : 0;
    const k = Math.round(P[i * 3] / cell) + ',' + Math.round(P[i * 3 + 1] / cell) + ',' + Math.round(P[i * 3 + 2] / cell) + ',' + b + ',' + f + ',' + c, r = map.get(k); if (r === undefined) { map.set(k, i); rep[i] = i; } else rep[i] = r;
  }
  const out = [], end = Math.min(I.length, g.drawRange.count); for (let i = 0; i < end; i += 3) { const a = rep[I[i]], b = rep[I[i + 1]], c = rep[I[i + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); }
  const q = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) q.setAttribute(k, a); q.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(out), 1) : new THREE.BufferAttribute(new Uint16Array(out), 1)); q.boundingSphere = g.boundingSphere; q.boundingBox = g.boundingBox; return q;
}
// The shadow pass draws the far version. Its triangles sit behind the real ones in the same index buffer, so a caster costs no extra mesh or draw.
function shadowTail(g, low) {
  const a = g.index.array, b = low.index.array, all = new a.constructor(a.length + b.length); all.set(a); all.set(b, a.length); g.setIndex(new THREE.BufferAttribute(all, 1)); g.setDrawRange(0, a.length); g.userData.tail = [a.length, b.length];
}
export const shadowBefore = (r, o, c, sc, g) => { const t = g.userData.tail; if (t) g.setDrawRange(t[0], t[1]); }, shadowAfter = (r, o, c, sc, g) => { const t = g.userData.tail; if (t) g.setDrawRange(...(g.userData.ranges?.[0] || [0, t[0]])); };
/** [full, middle, far] for a geometry, or null while it waits its turn. */
export function levels(g, size) {
  const v = cache.get(g); if (v) return v.length === 3 ? v : null; cache.set(g, [g]);
  JOBS.push(() => { const own = g.userData.lower, m = own ? own[0]() : simplify(g, size * 0.015), f = own ? own[1]() : simplify(g, size * 0.03, true); if (g.index?.count > 2400) { const s = simplify(own ? g : f, size * 0.045, true); shadowTail(g, s); if (m.index.count) shadowTail(m, own ? simplify(m, size * 0.045, true) : s); } cache.set(g, [g, m, f]); for (const q of [m, f]) cache.set(q, cache.get(g)); }); return null;
}
/** at most one level set per call; true if it did anything */
export const lodStep = () => { const j = JOBS.shift(); if (j) j(); return !!j; };
