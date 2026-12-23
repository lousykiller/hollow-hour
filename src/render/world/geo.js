// Geometry accumulator: faces go into buckets keyed by (room, material) and become one merged mesh each.
import * as THREE from 'three';
import { groupOf, idOf, bothSides } from './matnames.js';

export class Builder {
  constructor(cell = 0.5) { this.cell = cell; this.buckets = new Map(); this.room = 'foyer'; this.ri = 0; this.uvScale = {}; this.m = null; this.own = -1; }
  /** Run fn with everything it draws moved by t = {x,y,z, rx,ry,rz (degrees), s (scale, number or [x,y,z])}. Nests. Textures stay glued to the object. */
  at(t, fn) {
    const keep = this.m, D = Math.PI / 180, s = t.s ?? 1;
    const m = new THREE.Matrix4().compose(new THREE.Vector3(t.x || 0, t.y || 0, t.z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler((t.rx || 0) * D, (t.ry || 0) * D, (t.rz || 0) * D, 'YXZ')), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
    this.m = keep ? keep.clone().multiply(m) : m; this.m.nm = new THREE.Matrix3().getNormalMatrix(this.m); try { fn(this); } finally { this.m = keep; }
    return this;
  }
  /** Where a local point ends up in the world. */
  world(x, y, z) { if (!this.m) return [x, y, z]; const v = new THREE.Vector3(x, y, z).applyMatrix4(this.m); return [v.x, v.y, v.z]; }
  setRoom(id, index) { this.room = id; this.ri = index; return this; }
  bucket(mat) {
    const k = this.room + '|' + mat; let b = this.buckets.get(k);
    if (!b) this.buckets.set(k, b = { room: this.room, mat, pos: [], nrm: [], uv: [], col: [], ri: [], own: [], idx: [] });
    return b;
  }
  vert(b, p, n, u, v, c) {
    if (this.m) { const e = this.m.elements, q = this.m.nm.elements, [x, y, z] = p, [i, j, k] = n;
      p = [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
      n = norm([q[0] * i + q[3] * j + q[6] * k, q[1] * i + q[4] * j + q[7] * k, q[2] * i + q[5] * j + q[8] * k]) || n; }
    b.own.push(this.own); b.pos.push(p[0], p[1], p[2]); b.nrm.push(n[0], n[1], n[2]); b.uv.push(u, v); b.col.push(c[0], c[1], c[2]); b.ri.push(this.ri); return b.ri.length - 1; }
  tileOf(mat) { return this.uvScale[mat] || 1; }
  worldUV(mat, p, n) {
    const s = 1 / this.tileOf(mat), ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]);
    if (ay >= ax && ay >= az) return [p[0] * s, -p[2] * s];
    if (ax >= az) return [(n[0] > 0 ? -p[2] : p[2]) * s, p[1] * s];
    return [(n[2] > 0 ? p[0] : -p[0]) * s, p[1] * s];
  }
  /** Parametric surface f(u,v)->[x,y,z] (u,v in 0..1); front face is cross(du,dv). o: {nu,nv,color,uv(u,v),smooth} */
  surf(mat, f, nu, nv, o = {}) {
    const b = this.bucket(mat), col = o.color || WHITE, start = b.ri.length, P = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv));
    const at = (i, j) => P[j * (nu + 1) + i];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = at(Math.max(0, i - 1), j), c = at(Math.min(nu, i + 1), j), d = at(i, Math.max(0, j - 1)), e = at(i, Math.min(nv, j + 1));
      let n = norm(cross(sub(c, a), sub(e, d)));
      if (!n) { // degenerate edge (cone tips, lathe poles): take the neighbouring row
        const jj = j === 0 ? 1 : j - 1; n = norm(cross(sub(at(Math.min(nu, i + 1), jj), at(Math.max(0, i - 1), jj)), sub(e, d))) || [0, 1, 0];
      }
      const p = at(i, j), t = o.uv ? o.uv(i / nu, j / nv) : this.worldUV(mat, p, n);
      this.vert(b, p, n, t[0], t[1], typeof col === 'function' ? col(p) : col);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = start + j * (nu + 1) + i, c = a + 1, d = a + nu + 1, e = d + 1; b.idx.push(a, c, e, a, e, d);
    }
  }
  /** Flat quad: corner p, edge vectors eu, ev; normal = eu x ev. o: {color, cell, uvRect:[u0,v0,u1,v1]} */
  quad(mat, p, eu, ev, o = {}) {
    const cell = o.cell || this.cell, nu = Math.max(1, Math.min(48, Math.ceil(len(eu) / cell - 0.01))), nv = Math.max(1, Math.min(48, Math.ceil(len(ev) / cell - 0.01)));
    const r = o.uvRect;
    this.surf(mat, (u, v) => [p[0] + eu[0] * u + ev[0] * v, p[1] + eu[1] * u + ev[1] * v, p[2] + eu[2] * u + ev[2] * v], nu, nv,
      { color: o.color, uv: r ? (u, v) => [r[0] + (r[2] - r[0]) * u, r[1] + (r[3] - r[1]) * v] : o.uv });
  }
  /** Axis-aligned box. o.skip: string of faces to omit among 'x X y Y z Z' (lower = min side). */
  box(mat, x0, y0, z0, x1, y1, z1, o = {}) {
    const s = o.skip || '', dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, q = { color: o.color, cell: o.cell || 1.2 };
    if (!s.includes('x')) this.quad(mat, [x0, y0, z0], [0, 0, dz], [0, dy, 0], q);
    if (!s.includes('X')) this.quad(mat, [x1, y0, z1], [0, 0, -dz], [0, dy, 0], q);
    if (!s.includes('y')) this.quad(mat, [x0, y0, z0], [dx, 0, 0], [0, 0, dz], q);
    if (!s.includes('Y')) this.quad(mat, [x0, y1, z1], [dx, 0, 0], [0, 0, -dz], q);
    if (!s.includes('z')) this.quad(mat, [x1, y0, z0], [-dx, 0, 0], [0, dy, 0], q);
    if (!s.includes('Z')) this.quad(mat, [x0, y0, z1], [dx, 0, 0], [0, dy, 0], q);
  }
  /** Surface of revolution round a vertical axis. profile [[r,y],...] bottom to top. */
  lathe(mat, cx, cy, cz, profile, seg, o = {}) {
    for (let k = 0; k < profile.length - 1; k++) {
      const [r0, y0] = profile[k], [r1, y1] = profile[k + 1];
      this.surf(mat, (u, v) => { const a = u * Math.PI * 2, r = r0 + (r1 - r0) * v; return [cx + Math.sin(a) * r, cy + y0 + (y1 - y0) * v, cz + Math.cos(a) * r]; }, seg, 1, o);
    }
  }
  /** Round tube along a polyline, radius may vary: pts [[x,y,z,r]] */
  tube(mat, pts, seg, o = {}) {
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], c = pts[k + 1], d = norm(sub(c, a)) || [0, 1, 0];
      const s = norm(cross(d, Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])), t = cross(d, s);
      this.surf(mat, (u, v) => { const g = u * Math.PI * 2, r = a[3] + (c[3] - a[3]) * v, cs = Math.cos(g) * r, sn = Math.sin(g) * r;
        return [a[0] + (c[0] - a[0]) * v + s[0] * cs + t[0] * sn, a[1] + (c[1] - a[1]) * v + s[1] * cs + t[1] * sn, a[2] + (c[2] - a[2]) * v + s[2] * cs + t[2] * sn]; }, seg, 1, o);
    }
  }
  /** One packed geometry per room and draw group (matnames.js). pick(bucket) limits which buckets go in. */
  geometries(pick = null) {
    const sets = new Map();
    for (const b of this.buckets.values()) { if (pick && !pick(b)) continue; const g = groupOf(b.mat), k = b.room + '|' + g; if (!sets.has(k)) sets.set(k, { room: b.room, mat: g, list: [] }); sets.get(k).list.push(b); }
    return [...sets.values()].map(({ room, mat, list }) => {
      const n = list.reduce((a, b) => a + b.ri.length * (bothSides(b.mat) ? 2 : 1), 0), m = list.reduce((a, b) => a + b.idx.length * (bothSides(b.mat) ? 2 : 1), 0);
      const pos = new Float32Array(n * 3), nrm = new Int8Array(n * 4), uv = new Float32Array(n * 2), col = new Uint8Array(n * 4), am = new Uint8Array(n * 4), own = new Int16Array(n), idx = n > 65535 ? new Uint32Array(m) : new Uint16Array(m);
      let v = 0, t = 0, owned = false;
      for (const b of list) { const id = idOf(b.mat);
        for (const side of bothSides(b.mat) ? [1, -1] : [1]) { const start = v;
          for (let i = 0; i < b.ri.length; i++, v++) {
            const a = i * 3, o = v * 3, q = v * 4; pos[o] = b.pos[a]; pos[o + 1] = b.pos[a + 1]; pos[o + 2] = b.pos[a + 2]; for (let c = 0; c < 3; c++) { nrm[q + c] = Math.round(b.nrm[a + c] * 127 * side); col[q + c] = Math.min(255, Math.sqrt(Math.max(0, b.col[a + c]) / 4) * 255 + 0.5); }
            col[q + 3] = 255; uv[v * 2] = b.uv[i * 2]; uv[v * 2 + 1] = b.uv[i * 2 + 1]; am[q] = id; am[q + 1] = b.ri[i]; own[v] = b.own[i]; if (b.own[i] !== -1) owned = true;
          }
          for (let i = 0; i < b.idx.length; i += 3, t += 3) { idx[t] = start + b.idx[i]; idx[t + 1] = start + b.idx[i + (side > 0 ? 1 : 2)]; idx[t + 2] = start + b.idx[i + (side > 0 ? 2 : 1)]; }
        } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      g.setAttribute('aCol', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(am, 4)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); g.computeBoundingBox();
      if (owned) g.userData.own = own; // which prop each vertex belongs to, for the light bake
      return { room, mat, geometry: g };
    });
  }
}
export const WHITE = [1, 1, 1];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.hypot(a[0], a[1], a[2]);
export const norm = a => { const l = len(a); return l < 1e-7 ? null : [a[0] / l, a[1] / l, a[2] / l]; };

/** A wall frame: s runs left to right seen from inside, y up, d into the room. */
export class Wall {
  constructor(o, T, L) { this.o = o; this.T = T; this.L = L; this.N = [-T[2], 0, T[0]]; }
  p(s, y, d = 0) { const { o, T, N } = this; return [o[0] + T[0] * s + N[0] * d, o[1] + y, o[2] + T[2] * s + N[2] * d]; }
  /** Flat panel between curves yb(s) and yt(s) at depth d, facing into the room. */
  patch(B, mat, s0, s1, yb, yt, d = 0, o = {}) {
    const fb = typeof yb === 'function' ? yb : () => yb, ft = typeof yt === 'function' ? yt : () => yt;
    const nu = o.nu || Math.max(1, Math.ceil((s1 - s0) / B.cell - 0.01)), h = o.nv || Math.max(1, Math.ceil((ft((s0 + s1) / 2) - fb((s0 + s1) / 2)) / B.cell - 0.01));
    B.surf(mat, (u, v) => { const s = s0 + (s1 - s0) * u, a = fb(s), b = ft(s); return this.p(s, a + (b - a) * v, d); }, nu, Math.min(40, h), o);
  }
  /** Box in wall coordinates. Faces: front (+d), both ends, top, bottom. */
  box(B, mat, s0, s1, y0, y1, d0, d1, o = {}) {
    const a = this.p(s0, y0, d0), b = this.p(s1, y1, d1), skip = o.skip || '';
    let sk = skip;
    // never draw the face against the wall
    sk += this.N[0] > 0.5 ? 'x' : this.N[0] < -0.5 ? 'X' : this.N[2] > 0.5 ? 'z' : 'Z';
    B.box(mat, Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2]), { ...o, skip: sk });
  }
  /** Extrude a profile [[d,y],...] (bottom to top) from s0 to s1: skirting, rails, cornices. */
  mould(B, mat, s0, s1, y, profile, o = {}) {
    for (let k = 0; k < profile.length - 1; k++) {
      const [d0, y0] = profile[k], [d1, y1] = profile[k + 1];
      B.surf(mat, (u, v) => this.p(s0 + (s1 - s0) * u, y + y0 + (y1 - y0) * v, d0 + (d1 - d0) * v), Math.max(1, Math.ceil((s1 - s0) / 1.2)), 1, o);
    }
  }
}
