// The carver's hand for everything below stairs: tapers, leans and tilts a finished model, and mutes its colours. Heights stay true, so things on shelves stay on them.
import * as THREE from 'three';

// Per material: a dry, inky palette. Gold belongs to time and memory, so metalwork here is tarnished; timber loses its orange.
const GRADE = { brass: [0.5, 0.5, 0.56], wood: [0.6, 0.76, 0.86], leather: [0.85, 0.85, 0.85] };
const hash = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 8) % 2001) / 1000 - 1; };

/**
 * carve(model, k) -> model. k: { base, top: width at floor and at full height (1 = as drawn); deep: extra depth at the top, back stays on the wall;
 * lean: metres sideways at the top; nod: metres toward the room at the top; tilt: how far the top slopes; bow: belly in the middle; h: height if not P.h }
 */
export function carve(model, k = {}) {
  return P => {
    const s = hash(P.id), H = k.h || P.h, K = P.d / 2, base = k.base ?? 1, top = k.top ?? 1, deep = k.deep || 0, lean = (k.lean || 0) * (Math.abs(s) * 0.5 + 0.5) * (s < 0 ? -1 : 1), nod = k.nod || 0, tilt = (k.tilt || 0) * (hash(P.id + 't') < 0 ? -1 : 1), bow = k.bow || 0;
    const warp = ([x, y, z]) => { const t = Math.max(0, y / H), q = Math.min(t, 1.2); return [x * (base + (top - base) * q + bow * Math.sin(Math.PI * Math.min(1, t))) + lean * q, y + tilt * x * q * q, K - (K - z) * (1 + deep * (q - 0.35)) - nod * q]; };
    const inv = P.B.m ? P.B.m.clone().invert() : new THREE.Matrix4(), v = new THREE.Vector3(), part = P.part, flame = P.flame, lamp = P.lamp, halo = P.halo;
    // every vertex goes: builder space -> prop space (A) -> warp -> back, less what the whole part already moved (off)
    const hookUp = (B, A, off) => {
      const vert = B.vert, back = A.clone().invert(), at = p => { v.set(...p).applyMatrix4(A); const w = warp([v.x, v.y, v.z]); v.set(w[0] - off[0], w[1] - off[1], w[2] - off[2]).applyMatrix4(back); return [v.x, v.y, v.z]; };
      B.vert = function (b, p, n, u, w, c) {
        const g = GRADE[b.mat], i = vert.call(this, b, p, n, u, w, g ? [c[0] * g[0], c[1] * g[1], c[2] * g[2]] : c) * 3, P0 = [b.pos.a[i], b.pos.a[i + 1], b.pos.a[i + 2]], N = [b.nrm.a[i], b.nrm.a[i + 1], b.nrm.a[i + 2]], q = at(P0);
        const a = Math.abs(N[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], e = 0.02, t1 = [N[1] * a[2] - N[2] * a[1], N[2] * a[0] - N[0] * a[2], N[0] * a[1] - N[1] * a[0]], t2 = [N[1] * t1[2] - N[2] * t1[1], N[2] * t1[0] - N[0] * t1[2], N[0] * t1[1] - N[1] * t1[0]];
        const d = t => at([P0[0] + t[0] * e, P0[1] + t[1] * e, P0[2] + t[2] * e]).map((o, j) => o - q[j]), f = d(t1), r = d(t2), m = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]], l = Math.hypot(...m) || 1;
        for (let j = 0; j < 3; j++) { b.pos.a[i + j] = q[j]; b.nrm.a[i + j] = m[j] / l; } return i / 3;
      };
      B.warpAt = at; return () => { if (B.vert !== vert) delete B.vert; delete B.warpAt; };
    };
    const local = (x, y, z) => { const B = P.B; if (!B.warpAt) return [x, y, z]; const q = B.warpAt(B.world(x, y, z)); if (!B.m) return q; v.set(...q).applyMatrix4(B.m.clone().invert()); return [v.x, v.y, v.z]; };
    let space = inv;
    P.flame = (x, y, z, ...r) => flame.call(P, ...local(x, y, z), ...r); P.halo = (x, y, z, ...r) => halo.call(P, ...local(x, y, z), ...r); P.lamp = (x, y, z, ...r) => lamp.call(P, ...local(x, y, z), ...r);
    P.part = (name, pivot, fn, o = {}) => {
      const outer = P.B, keep = space, D = Math.PI / 180, own = new THREE.Matrix4().compose(new THREE.Vector3(...pivot), new THREE.Quaternion().setFromEuler(new THREE.Euler((o.rx || 0) * D, (o.ry || 0) * D, (o.rz || 0) * D, 'YXZ')), new THREE.Vector3(1, 1, 1));
      const A = keep.clone(); if (outer.m) A.multiply(outer.m); A.multiply(own); const o0 = [A.elements[12], A.elements[13], A.elements[14]], w0 = warp(o0), off = w0.map((a, i) => a - o0[i]);
      const moved = local(...pivot);
      return part.call(P, name, moved, (b, n) => { const undo = hookUp(b, A, off); space = A; try { fn(b, n); } finally { space = keep; undo(); } }, o);
    };
    const undo = hookUp(P.B, inv, [0, 0, 0]);
    try { model(P); } finally { undo(); Object.assign(P, { part, flame, lamp, halo }); }
  };
}
/** Same colours, no carving: for things that must stay true (mist, stains, the child-sized settings he keeps spotless). */
export const plain = model => carve(model, {});
