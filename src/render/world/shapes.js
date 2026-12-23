// More shapes on the Builder, for furniture and props. Importing this file adds them to Builder.prototype.
// All follow geo.js: (materialName, ..., {color:[r,g,b] or p=>[r,g,b], ...}). Colours multiply the texture and may go above 1.
import * as THREE from 'three';
import { Builder, WHITE, sub, cross, norm } from './geo.js';
const TAU = Math.PI * 2, P = Builder.prototype;

/** Box with cut edges that catch the light. Use it instead of box() for anything seen close up. r = edge width. */
P.bevel = function (mat, x0, y0, z0, x1, y1, z1, r = 0.015, o = {}) {
  r = Math.min(r, (x1 - x0) * 0.45, (y1 - y0) * 0.45, (z1 - z0) * 0.45);
  const lo = [x0, y0, z0], hi = [x1, y1, z1], b = this.bucket(mat), c = o.color || WHITE, skip = o.skip || '';
  const poly = (pts, n) => { // convex polygon, wound to face n
    const f = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])); if (f[0] * n[0] + f[1] * n[1] + f[2] * n[2] < 0) pts.reverse();
    const st = b.ri.length; for (const p of pts) { const t = this.worldUV(mat, p, n); this.vert(b, p, n, t[0], t[1], typeof c === 'function' ? c(p) : c); }
    for (let i = 1; i < pts.length - 1; i++) b.idx.push(st, st + i, st + i + 1);
  };
  const S = Math.SQRT1_2, ax = 'xyz', pt = (a, va, b2, vb, c2, vc) => { const p = [0, 0, 0]; p[a] = va; p[b2] = vb; p[c2] = vc; return p; };
  for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, v = (a + 2) % 3;
    for (const s of [0, 1]) { if (skip.includes(s ? ax[a].toUpperCase() : ax[a])) continue; const A = s ? hi[a] : lo[a], n = [0, 0, 0]; n[a] = s ? 1 : -1;
      poly([pt(a, A, u, lo[u] + r, v, lo[v] + r), pt(a, A, u, hi[u] - r, v, lo[v] + r), pt(a, A, u, hi[u] - r, v, hi[v] - r), pt(a, A, u, lo[u] + r, v, hi[v] - r)], n); }
    for (const su of [0, 1]) for (const sv of [0, 1]) { // the edge running along axis a
      if (skip.includes(su ? ax[u].toUpperCase() : ax[u]) || skip.includes(sv ? ax[v].toUpperCase() : ax[v])) continue;
      const U = su ? hi[u] : lo[u], V = sv ? hi[v] : lo[v], iu = su ? U - r : U + r, iv = sv ? V - r : V + r, n = [0, 0, 0]; n[u] = su ? S : -S; n[v] = sv ? S : -S;
      poly([pt(a, lo[a] + r, u, U, v, iv), pt(a, hi[a] - r, u, U, v, iv), pt(a, hi[a] - r, u, iu, v, V), pt(a, lo[a] + r, u, iu, v, V)], n); } }
};
/** Rounded cushion, stone, sack or head: a box with soft sides. e 0.3 boxy, 1 ellipsoid. Centre c, size [w,h,d]. o.f(p) may push points around. */
P.pillow = function (mat, cx, cy, cz, w, h, d, o = {}) {
  const e = o.e ?? 0.5, nu = o.nu || 12, nv = o.nv || 7, pw = (v, k) => Math.sign(v) * Math.abs(v) ** k;
  this.surf(mat, (u, v) => { const a = u * TAU, b = (v - 0.5) * Math.PI, cb = pw(Math.cos(b), e); const p = [cx + w / 2 * cb * pw(Math.sin(a), e), cy + h / 2 * pw(Math.sin(b), e), cz + d / 2 * cb * pw(Math.cos(a), e)]; return o.f ? o.f(p) : p; }, nu, nv, o);
};
/** Flat shape cut from board: outline [[x,y],...] pushed from z0 to z1. Give {round:true} for smooth sides. holes: [[[x,y],...],...] */
P.cut = function (mat, outline, z0, z1, o = {}) {
  const v2 = l => l.map(p => new THREE.Vector2(p[0], p[1])), out = v2(outline), holes = (o.holes || []).map(v2); if (THREE.ShapeUtils.isClockWise(out)) out.reverse(); for (const h of holes) if (!THREE.ShapeUtils.isClockWise(h)) h.reverse();
  const tris = THREE.ShapeUtils.triangulateShape(out, holes), all = [out, ...holes].flat(), b = this.bucket(mat), c = o.color || WHITE, col = p => typeof c === 'function' ? c(p) : c;
  for (const [z, n] of [[z1, [0, 0, 1]], [z0, [0, 0, -1]]]) { if (z === z0 && o.back === false) continue; const st = b.ri.length;
    for (const q of all) { const p = [q.x, q.y, z], t = o.uv ? o.uv(q.x, q.y) : this.worldUV(mat, p, n); this.vert(b, p, n, t[0], t[1], col(p)); } for (const [i, j, k] of tris) n[2] > 0 ? b.idx.push(st + i, st + j, st + k) : b.idx.push(st + i, st + k, st + j); }
  if (o.sides !== false) for (const ring of [out, ...holes]) for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length], nrm = (a, e) => { const l = Math.hypot(e.x - a.x, e.y - a.y) || 1; return [(e.y - a.y) / l, -(e.x - a.x) / l, 0]; };
    let n0 = nrm(p, q), n1 = n0; if (o.round) { n0 = norm([0, 1, 2].map(k => n0[k] + nrm(ring[(i + ring.length - 1) % ring.length], p)[k])) || n0; n1 = norm([0, 1, 2].map(k => n1[k] + nrm(q, ring[(i + 2) % ring.length])[k])) || n1; }
    const st = b.ri.length; for (const [e, z, n] of [[p, z0, n0], [q, z0, n1], [q, z1, n1], [p, z1, n0]]) { const w = [e.x, e.y, z], t = this.worldUV(mat, w, n); this.vert(b, w, n, t[0], t[1], col(w)); } b.idx.push(st, st + 1, st + 2, st, st + 2, st + 3); }
};
/** Turned wooden or brass post between two heights. kind: 'plain' | 'baluster' | 'bulb' | 'taper' | 'bun' */
const TURN = { plain: [[1, 0], [1, 1]], taper: [[0.55, 0], [0.7, 0.05], [0.55, 0.1], [1, 0.95], [1, 1]], baluster: [[1, 0], [0.6, 0.06], [1, 0.12], [0.45, 0.2], [0.9, 0.42], [0.5, 0.75], [0.9, 0.85], [0.55, 0.92], [1, 1]],
  bulb: [[0.7, 0], [1, 0.08], [0.5, 0.16], [0.42, 0.45], [1, 0.62], [1.1, 0.72], [0.5, 0.84], [0.95, 0.9], [0.95, 1]], bun: [[0.5, 0], [1, 0.35], [1, 0.6], [0.6, 1]] };
P.post = function (mat, x, y0, y1, z, r, kind = 'taper', o = {}) { this.lathe(mat, x, y0, z, TURN[kind].map(([k, t]) => [r * k, (y1 - y0) * t]), o.seg || 8, o); };
/** Four legs under a w by d top. */
P.legs = function (mat, w, d, y0, y1, r, kind = 'taper', o = {}) { const i = o.inset ?? r * 1.6; for (const x of [-w / 2 + i, w / 2 - i]) for (const z of [-d / 2 + i, d / 2 - i]) this.post(mat, x, y0, y1, z, r, kind, o); };
/** Cloth thrown over things: height field h(x,z) over a w by d rectangle; edges fall to the height of drop(x,z) if given. */
P.cloth = function (mat, x0, z0, x1, z1, h, o = {}) { this.surf(mat, (u, v) => { const x = x0 + (x1 - x0) * u, z = z1 + (z0 - z1) * v; return [x, h(x, z), z]; }, o.nu || 14, o.nv || 14, o); };
/** Picture on a flat card facing -Z at (cx,cy,z). rect comes from P.paint. o.curl bends paper, o.flip faces +Z. */
P.card = function (mat, rect, cx, cy, z, w, h, o = {}) {
  const s = o.flip ? 1 : -1, c = o.curl || 0;
  this.surf(mat, (u, v) => [cx + s * (u - 0.5) * w, cy + (v - 0.5) * h, z + s * c * ((u - 0.5) ** 2 * 4 + (v - 0.5) ** 2 * 2)], c ? 5 : 1, c ? 5 : 1, { color: o.color, uv: (u, v) => [rect[0] + (rect[2] - rect[0]) * u, rect[1] + (rect[3] - rect[1]) * v] });
};
/** Picture lying flat, face up, top edge toward -Z. */
P.flatCard = function (mat, rect, cx, y, cz, w, d, o = {}) { this.surf(mat, (u, v) => [cx + (u - 0.5) * w, y, cz - (v - 0.5) * d], 1, 1, { color: o.color, uv: (u, v) => [rect[0] + (rect[2] - rect[0]) * u, rect[1] + (rect[3] - rect[1]) * v] }); };
