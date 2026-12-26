// Collision, line of sight and pathfinding for the whole mansion. Pure: no THREE, no DOM. Same code on every phone and in Node.
// Yaw in radians: forward is (-sin yaw, 0, -cos yaw). A body's y is its feet.
import * as MAP from './mapdata.js';

export const BODY = { r: 0.35, h: 1.7, step: 0.3 };
const WALL = 0.15, CELL = 2, NAV = 0.4, EPS = 1e-4;
const openNone = () => false, openAll = () => true;
/** doorsOpen may be a function, an {id:true} map, or the state itself. */
export function doorTest(d) {
  if (!d) return openNone; if (typeof d === 'function') return d; if (!d.doors) return id => !!d[id];
  const f = id => !!d.doors[id]?.open; f.flags = d.flags; return f;
}
const gone = (s, isOpen) => (s.door && isOpen(s.door)) || (s.flag && !!isOpen.flags?.[s.flag]) || (s.on && !isOpen.flags?.[s.on]);

export function buildWorld(map = MAP, COLLIDERS = []) {
  const { ROOMS, DOORS, RAMPS, PLATFORMS, RAILS, MAZE } = map;
  const solids = [], sight = [], doorById = Object.fromEntries(DOORS.map(d => [d.id, d]));
  const box = (x0, y0, z0, x1, y1, z1, extra) => { const s = { x0: Math.min(x0, x1), y0, z0: Math.min(z0, z1), x1: Math.max(x0, x1), y1, z1: Math.max(z0, z1), ...extra }; solids.push(s); return s; };

  // Walls, with openings for doors.
  for (const [id, r] of Object.entries(ROOMS)) {
    const [x0, z0, x1, z1] = r.b, lo = r.low ?? r.y, hi = r.y + Math.min(r.h, r.outdoor ? 6 : 99);
    for (let [axis, at, a, b] of [['x', z0, x0, x1], ['x', z1, x0, x1], ['z', x0, z0, z1], ['z', x1, z0, z1]]) {
      if (r.cut) { const [c, d] = axis === 'x' ? [0, 2] : [1, 3]; if (r.cut[axis === 'x' ? 1 : 0] === at || r.cut[axis === 'x' ? 3 : 2] === at) { if (r.cut[c] === a) a = r.cut[d]; else if (r.cut[d] === b) b = r.cut[c]; } } // that stretch is the other room's wall
      const ds = DOORS.filter(d => (d.a === id || d.b === id) && d.axis === axis && (axis === 'x' ? d.z : d.x) === at)
        .map(d => ({ d, c: axis === 'x' ? d.x : d.z }));
      const put = (s, e, y0, y1) => { if (e - s > 0.01 && y1 - y0 > 0.01) axis === 'x' ? box(s, y0, at - WALL, e, y1, at + WALL, { wall: id }) : box(at - WALL, y0, s, at + WALL, y1, e, { wall: id }); };
      const cuts = [...new Set([a - WALL, b + WALL, ...ds.flatMap(q => [q.c - q.d.w / 2, q.c + q.d.w / 2])])].sort((p, q) => p - q); let solid = a - WALL; // solid = where the unbroken wall began
      for (let i = 0; i < cuts.length - 1; i++) { // a tall room can have doors above each other, and not quite in line
        const s = cuts[i], e = cuts[i + 1], col = ds.filter(q => q.c - q.d.w / 2 < e - 1e-6 && q.c + q.d.w / 2 > s + 1e-6).map(q => q.d).sort((p, q) => p.y - q.y); if (!col.length) continue;
        put(solid, s, lo, hi); solid = e; let y = lo; for (const d of col) { put(s, e, y, d.y); y = d.y + d.h; } put(s, e, y, hi);
      }
      put(solid, b + WALL, lo, hi);
    }
    if (!r.outdoor) sight.push({ x0, z0, x1, z1, y0: r.y + r.h, y1: r.y + r.h + 0.2 });
    if (r.low === undefined) sight.push({ x0, z0, x1, z1, y0: r.y - 0.3, y1: r.y });
  }
  for (const d of DOORS) if (d.kind !== 'arch') { const h = d.w / 2, t = 0.1; d.axis === 'x' ? box(d.x - h, d.y, d.z - t, d.x + h, d.y + d.h, d.z + t, { door: d.id }) : box(d.x - t, d.y, d.z - h, d.x + t, d.y + d.h, d.z + h, { door: d.id }); }
  const rampH = (r, z) => r.y0 + (r.y1 - r.y0) * Math.min(1, Math.max(0, (z - r.b[1]) / (r.b[3] - r.b[1])));
  for (const k of RAILS) {
    const [x0, z0, x1, z1] = k.b;
    if (!k.ramp) { box(x0, k.y, z0 - 0.06, x1, k.y + 3, z1 + 0.06, { rail: 1 }); continue; }
    const r = RAMPS.find(q => q.id === k.ramp); for (let z = z0; z < z1; z += 0.5) box(x0 - 0.06, rampH(r, z) - 0.6, z, x1 + 0.06, rampH(r, z + 0.5) + 3, z + 0.5, { rail: 1 });
  }
  for (const [x0, z0, x1, z1] of MAZE?.hedges || []) box(x0 - 0.35, 0, z0 - 0.35, x1 + 0.35, 2.7, z1 + 0.35, { hedge: 1 });
  // Furniture: src/shared/props.js COLLIDERS. low = can be stood on or vaulted, see = does not block sight, flag = gone once state.flags[flag] is set, on = only there while state.flags[on] is set.
  for (const c of COLLIDERS) box(c.b[0], c.b[1], c.b[2], c.b[3], c.b[4], c.b[5], { prop: c.id || c.type, low: !!c.low, see: !!c.see, ...(c.flag ? { flag: c.flag } : {}), ...(c.on ? { on: c.on } : {}) });
  for (const p of PLATFORMS) if (p.t >= 0.3) sight.push({ x0: p.b[0], z0: p.b[1], x1: p.b[2], z1: p.b[3], y0: p.y - p.t, y1: p.y });

  // Uniform grid over XZ.
  const grid = new Map(), gk = (i, j) => i * 4096 + j, gi = v => Math.floor(v / CELL) + 1024;
  const insert = s => { for (let i = gi(s.x0 - 0.5); i <= gi(s.x1 + 0.5); i++) for (let j = gi(s.z0 - 0.5); j <= gi(s.z1 + 0.5); j++) { const k = gk(i, j); let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(s); } };
  solids.forEach(insert);
  const NONE = []; const at = (x, z) => grid.get(gk(gi(x), gi(z))) || NONE;

  const roomIds = Object.keys(ROOMS);
  function roomAt(x, y, z) {
    let out = null;
    for (const id of roomIds) { const r = ROOMS[id]; if (x < r.b[0] || x > r.b[2] || z < r.b[1] || z > r.b[3] || y < (r.low ?? r.y) - 0.5 || y >= r.y + r.h) continue; if (!r.outdoor) return id; out = id; }
    return out;
  }
  const inB = (b, x, z) => x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3];
  /** Every standable height at a point, lowest first. */
  function heights(x, z) {
    const out = [];
    for (const id of roomIds) { const r = ROOMS[id]; if (!inB(r.b, x, z)) continue; if (r.low !== undefined) { const rm = RAMPS.find(q => q.room === id); if (z <= rm.b[1]) out.push(r.y); } else out.push(r.y); }
    for (const p of PLATFORMS) if (inB(p.b, x, z)) out.push(p.y);
    for (const r of RAMPS) if (inB(r.b, x, z)) { const h = rampH(r, z); for (let i = out.length - 1; i >= 0; i--) if (out[i] < h && out[i] >= Math.min(r.y0, r.y1) - 0.01 && r.y1 > r.y0) out.splice(i, 1); out.push(h); }
    return out.sort((a, b) => a - b).filter((h, i) => h !== out[i - 1]); // a cut corner belongs to two rooms
  }
  /** Highest floor at or below y + step. Low furniture counts as floor when you are above it. */
  function groundAt(x, y, z) {
    let best = -Infinity;
    for (const h of heights(x, z)) if (h <= y + BODY.step + EPS && h > best) best = h;
    for (const s of at(x, z)) if (s.low && x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1 && s.y1 <= y + BODY.step + EPS && s.y1 > best) best = s.y1;
    return best;
  }
  /** Under a staircase is solid. */
  const underStair = (x, y, z) => { for (const r of RAMPS) if (r.y1 > r.y0 && inB(r.b, x, z) && y >= r.y0 - 1) { const h = rampH(r, z); if (h > y + 0.55 && y < h) return true; } return false; };

  function pushOut(b, isOpen, r = BODY.r, h = BODY.h) {
    let hit = null;
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      for (const s of at(b.x, b.z)) {
        if (gone(s, isOpen)) continue;
        if (b.y + BODY.step >= s.y1 || b.y + h <= s.y0) continue;
        const cx = Math.max(s.x0, Math.min(b.x, s.x1)), cz = Math.max(s.z0, Math.min(b.z, s.z1)); let dx = b.x - cx, dz = b.z - cz; const d2 = dx * dx + dz * dz;
        if (d2 >= r * r - EPS) continue;
        if (d2 > 1e-9) { const d = Math.sqrt(d2), k = (r - d) / d; b.x += dx * k; b.z += dz * k; }
        else { const e = [b.x - s.x0, s.x1 - b.x, b.z - s.z0, s.z1 - b.z], m = Math.min(...e), i = e.indexOf(m); if (i === 0) b.x = s.x0 - r; else if (i === 1) b.x = s.x1 + r; else if (i === 2) b.z = s.z0 - r; else b.z = s.z1 + r; }
        moved = true; hit = s;
      }
      if (!moved) break;
    }
    return hit;
  }
  /** Moves body {x,y,z,vy,ground} by dx,dz with gravity. Returns what it bumped, or null. */
  function moveBody(b, dx, dz, dt, doorsOpen, { r = BODY.r, h = BODY.h, gravity = 18 } = {}) {
    const isOpen = doorTest(doorsOpen), n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.12)); let hit = null;
    for (let i = 0; i < n; i++) {
      const ox = b.x, oz = b.z; b.x += dx / n; b.z += dz / n;
      hit = pushOut(b, isOpen, r, h) || hit;
      const bad = () => underStair(b.x, b.y, b.z) || groundAt(b.x, b.y, b.z) === -Infinity;
      if (bad()) { const nx = b.x, nz = b.z; b.z = oz; if (bad()) { b.x = ox; b.z = nz; if (bad()) b.z = oz; } hit = hit || { edge: 1 }; }
      if (b.ground) { const g = groundAt(b.x, b.y, b.z); if (g > -Infinity && Math.abs(g - b.y) <= BODY.step) b.y = g; }
    }
    b.vy = (b.vy || 0) - gravity * dt; b.y += b.vy * dt;
    const g = groundAt(b.x, Math.max(b.y, b.y - b.vy * dt), b.z);
    if (b.y <= g + EPS) { b.landed = b.ground ? 0 : -b.vy; b.y = g; b.vy = 0; b.ground = true; } else { b.landed = 0; b.ground = b.y - g < 0.05 && b.vy <= 0; }
    return hit;
  }

  function slab(s, ox, oy, oz, dx, dy, dz) {
    let t0 = 0, t1 = 1;
    for (let k = 0; k < 3; k++) { // x, y, z in turn, with no lists made: this runs thousands of times a second
      const o = k ? k > 1 ? oz : oy : ox, d = k ? k > 1 ? dz : dy : dx, a = k ? k > 1 ? s.z0 : s.y0 : s.x0, b = k ? k > 1 ? s.z1 : s.y1 : s.x1;
      if (Math.abs(d) < 1e-9) { if (o < a || o > b) return 2; continue; }
      let p = (a - o) / d, q = (b - o) / d; if (p > q) { const w = p; p = q; q = w; } if (p > t0) t0 = p; if (q < t1) t1 = q; if (t0 > t1) return 2;
    }
    return t0;
  }
  /** First hit along the segment as 0..1, or 1 when clear. */
  function ray(x0, y0, z0, x1, y1, z1, doorsOpen, { low = true } = {}) {
    const isOpen = doorTest(doorsOpen), dx = x1 - x0, dy = y1 - y0, dz = z1 - z0; let best = 1;
    const seen = new Set(), n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (CELL * 0.45)));
    for (let i = 0; i <= n; i++) {
      const t = i / n; if (t > best + 1 / n) break;
      const k = gk(gi(x0 + dx * t), gi(z0 + dz * t)); if (seen.has(k)) continue; seen.add(k);
      for (const s of grid.get(k) || NONE) { if (s.rail || gone(s, isOpen) || (!low && (s.low || s.see))) continue; const h = slab(s, x0, y0, z0, dx, dy, dz); if (h < best) best = h; }
    }
    for (const s of sight) { const h = slab(s, x0, y0, z0, dx, dy, dz); if (h < best) best = h; }
    return best;
  }
  /** Can someone at a see someone at b? Eyes at +1.5, target chest at +1.1. */
  const sees = (a, b, doorsOpen) => ray(a.x, a.y + 1.5, a.z, b.x, b.y + 1.1, b.z, doorsOpen, { low: false }) >= 0.999;

  // ---- navigation: a height-aware grid, built on first use
  let nav = null;
  function buildNav() {
    const nodes = [], cols = new Map(), ck = (i, j) => (i + 512) * 2048 + (j + 512), done = new Set();
    for (const id of roomIds) {
      const [x0, z0, x1, z1] = ROOMS[id].b;
      for (let i = Math.ceil(x0 / NAV); i * NAV <= x1; i++) for (let j = Math.ceil(z0 / NAV); j * NAV <= z1; j++) {
        const k = ck(i, j); if (done.has(k)) continue; done.add(k);
        const x = i * NAV, z = j * NAV;
        for (const y of heights(x, z)) {
          if (underStair(x, y, z)) continue; let door = null, flag = null, ok = true, tight = 0;
          for (const s of at(x, z)) {
            if (s.on || y + BODY.step >= s.y1 || y + BODY.h <= s.y0) continue;
            const cx = Math.max(s.x0, Math.min(x, s.x1)), cz = Math.max(s.z0, Math.min(z, s.z1)), d = Math.hypot(x - cx, z - cz);
            if (d < 0.33) { if (s.door) door = s.door; else if (s.flag) flag = s.flag; else { ok = false; break; } } else if (d < 0.6 && !s.door) tight = 1;
          }
          if (!ok) continue; const n = { i, j, x, y, z, door, flag, tight, id: nodes.length }; nodes.push(n); let c = cols.get(k); if (!c) cols.set(k, c = []); c.push(n);
        }
      }
    }
    const near = (i, j, y) => { const c = cols.get(ck(i, j)); if (!c) return null; let b = null, bd = 0.42; for (const n of c) { const d = Math.abs(n.y - y); if (d < bd) { bd = d; b = n; } } return b; };
    // The nearest node on this side of the wall. A point inside furniture sees nothing, so it settles for the plain nearest one.
    const nearest = p => { const ci = Math.round(p.x / NAV), cj = Math.round(p.z / NAV); let first = null, last = 5; for (let R = 0; R <= last; R++) { const c = []; for (let i = ci - R; i <= ci + R; i++) for (let j = cj - R; j <= cj + R; j++) { if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== R) continue; for (const n of cols.get(ck(i, j)) || NONE) if (Math.abs(n.y - p.y) < 1.2) c.push([Math.hypot(n.x - p.x, n.z - p.z) + Math.abs(n.y - p.y) * 3, n]); } c.sort((a, b) => a[0] - b[0]); if (!first && c.length) { first = c[0][1]; last = Math.min(5, R + 1); } for (const [, n] of c.slice(0, 6)) if (R === 0 || n.door || ray(p.x, p.y + 1, p.z, n.x, n.y + 1, n.z, openAll) > 0.98) return n; } return first; };
    // Pockets behind furniture that no path leaves: a body can squeeze in and out, but nobody should ever be sent there or lost there.
    const mark = new Int32Array(nodes.length).fill(-1); for (const s of nodes) { if (mark[s.id] >= 0) continue; const isle = [s]; mark[s.id] = s.id; for (let k = 0; k < isle.length; k++) for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = near(isle[k].i + di, isle[k].j + dj, isle[k].y); if (m && mark[m.id] < 0) { mark[m.id] = s.id; isle.push(m); } } if (isle.length < 60) for (const n of isle) { const c = cols.get(ck(n.i, n.j)); c.splice(c.indexOf(n), 1); } }
    return { nodes, near, nearest };
  }
  const getNav = () => nav || (nav = buildNav());
  /**
   * Path for a body from a to b ({x,y,z}); [] when already there, null when impossible.
   * doorsOpen: closed doors block unless opts.through(id) says the walker can deal with them.
   * opts.avoid: [{x,y,z,r}] circles that may not be entered. Result points carry .door when they pass one.
   */
  function path(a, b, doorsOpen, { avoid = NONE, through = null, max = 60000 } = {}) {
    const N = getNav(), isOpen = doorTest(doorsOpen), S = N.nearest(a), G = N.nearest(b); if (!S || !G) return null; if (S === G) return [{ x: b.x, y: b.y, z: b.z }];
    const pass = n => (!n.flag || !!isOpen.flags?.[n.flag]) && (!n.door || isOpen(n.door) || (through && through(n.door))) && !avoid.some(c => Math.abs(c.y - n.y) < 2 && Math.hypot(c.x - n.x, c.z - n.z) < c.r);
    const g = new Float32Array(N.nodes.length).fill(Infinity), from = new Int32Array(N.nodes.length).fill(-1), shut = new Uint8Array(N.nodes.length);
    const H = n => Math.hypot(n.x - G.x, n.z - G.z) + Math.abs(n.y - G.y), heap = [], f = [];
    const push = (id, v) => { let i = heap.length; heap.push(id); f.push(v); while (i) { const p = (i - 1) >> 1; if (f[p] <= v) break; heap[i] = heap[p]; f[i] = f[p]; i = p; } heap[i] = id; f[i] = v; };
    const pop = () => { const top = heap[0], id = heap.pop(), v = f.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && f[c + 1] < f[c]) c++; if (f[c] >= v) break; heap[i] = heap[c]; f[i] = f[c]; i = c; } heap[i] = id; f[i] = v; } return top; };
    g[S.id] = 0; push(S.id, H(S)); let steps = 0, found = false;
    while (heap.length && steps++ < max) {
      const cid = pop(); if (shut[cid]) continue; shut[cid] = 1; const n = N.nodes[cid]; if (n === G) { found = true; break; }
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue; const m = N.near(n.i + di, n.j + dj, n.y); if (!m || shut[m.id] || !pass(m)) continue;
        if (di && dj) { const p = N.near(n.i + di, n.j, n.y), q = N.near(n.i, n.j + dj, n.y); if (!p || !q) continue; }
        const c = g[cid] + (di && dj ? 1.414 : 1) * NAV * (1 + m.tight * 0.5) + (m.door && !isOpen(m.door) ? 1.5 : 0); if (c < g[m.id]) { g[m.id] = c; from[m.id] = cid; push(m.id, c + H(m)); }
      }
    }
    if (!found) return null;
    const raw = []; for (let i = G.id; i !== -1; i = from[i]) raw.push(N.nodes[i]); raw.reverse();
    // string pulling over the grid
    const clear = (p, q) => { const d = Math.max(Math.abs(p.i - q.i), Math.abs(p.j - q.j)) * 2; let y = p.y; for (let s = 1; s <= d; s++) { const m = N.near(Math.round(p.i + (q.i - p.i) * s / d), Math.round(p.j + (q.j - p.j) * s / d), y); if (!m || !pass(m) || m.tight) return false; y = m.y; } return true; };
    const out = []; let k = 0;
    while (k < raw.length - 1) { let j = Math.min(raw.length - 1, k + 40); while (j > k + 1 && !(Math.abs(raw[j].y - raw[k].y) < 0.05 && !raw.slice(k + 1, j + 1).some(n => n.door) && clear(raw[k], raw[j]))) j--; out.push({ x: raw[j].x, y: raw[j].y, z: raw[j].z, ...(raw[j].door ? { door: raw[j].door } : {}) }); k = j; }
    out[out.length - 1] = { x: b.x, y: G.y, z: b.z };
    return out;
  }
  const pathLength = p => { let d = 0; for (let i = 1; i < p.length; i++) d += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y, p[i].z - p[i - 1].z); return d; };
  const doorBlocks = (state, id) => { const d = doorById[id]; return !!d && d.kind !== 'arch' && !state.doors[id]?.open; };
  return { map, ROOMS, DOORS, doorById, solids, roomAt, groundAt, heights, moveBody, pushOut, ray, sees, path, pathLength, doorBlocks, warmNav: getNav };
}
