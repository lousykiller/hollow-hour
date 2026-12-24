// Where every piece of furniture stands and what it blocks. Pure data, no THREE. Used by movement, monster paths, camera, light bake and rendering.
//
// COLLIDERS[i] = { b:[x0,y0,z0,x1,y1,z1], room, id, type, low, see, flag }            what blocks people, one entry per box. Read by shared/world.js
// FURNITURE[i] = { id, type, room, x, y, z, ry, w, h, d, solid, low, see, hide, o }   what to draw. ry in degrees: 0 faces -Z, 90 -X, 180 +Z, 270 +X
//   low  true: a person can vault it with JUMP (tops out under 1.0 m)
//   see  true: does not block line of sight or light much (tables, chairs, railings)
//   flag set: the box only counts while state.flags[flag] is falsy (something that moves away or breaks)
//   on set: the opposite, the box only counts while state.flags[on] is set (the front gate)
import { ROOMS } from './mapdata.js';
import { SIZES } from './props/sizes.js';
import front from './props/front.js';        // yard, foyer, parlor, dining
import service from './props/service.js';    // kitchen, stairs, cellar
import upstairs from './props/upstairs.js';  // west hall, nursery, Pip's room, east hall, Odette, the Den
import guest from './props/guest.js';        // the guest room, where the caught wake
import grand from './props/grand.js';        // library, gallery, ballroom, workshop, tower
import garden from './props/garden.js';      // glasshouse, maze
import lived from './props/lived.js';        // what the family, the years and lost visitors left behind, every room
import boards from './props/boards.js';      // names over the doors people have to find
import items from './props/items.js';        // small stands, papers and pet things, every room

const T = 0.15, GAP = 0.02;
const raw = [];
/** Placement helpers handed to each room file. Coordinates are world metres. */
function placer(room) {
  const r = ROOMS[room], [x0, z0, x1, z1] = r.b, base = r.low ?? r.y;
  const put = (type, x, z, ry = 0, o = {}) => {
    const S = SIZES[type]; if (!S) throw new Error('no size for prop ' + type);
    const [w, h, d, tags = ''] = S, p = { id: o.id || null, type, room, x, y: o.y ?? base, z, ry, w: o.w ?? w, h: o.h ?? h, d: o.d ?? d };
    p.solid = o.col ?? !tags.includes('ghost'); p.low = o.low ?? (tags.includes('low') && p.h < 1); p.see = o.see ?? tags.includes('see'); p.hide = tags.includes('hide');
    if (o.flag) p.flag = o.flag; if (o.on) p.on = o.on;
    p.o = o; raw.push(p); return p;
  };
  const dep = (type, o) => (o?.d ?? SIZES[type][2]) / 2 + T + GAP;
  return { put, room: r,
    /** against a wall, facing into the room; the number is the position along that wall */
    N: (type, x, o) => put(type, x, z0 + dep(type, o), 180, o), S: (type, x, o) => put(type, x, z1 - dep(type, o), 0, o),
    W: (type, z, o) => put(type, x0 + dep(type, o), z, 270, o), E: (type, z, o) => put(type, x1 - dep(type, o), z, 90, o) };
}
for (const file of [front, service, upstairs, guest, grand, garden, items, lived, boards]) for (const [room, fn] of Object.entries(file)) fn(placer(room));

const seen = new Map();
export const FURNITURE = raw.map(p => { if (!p.id) { const n = (seen.get(p.room + p.type) || 0) + 1; seen.set(p.room + p.type, n); p.id = `${p.room}_${p.type}_${n}`; } return p; });

function boxes(p) {
  const a = p.ry * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), out = [], mk = (lx, lz, w, d) => {
    const x = p.x + lx * c + lz * s, z = p.z - lx * s + lz * c, hx = (Math.abs(c) * w + Math.abs(s) * d) / 2, hz = (Math.abs(s) * w + Math.abs(c) * d) / 2;
    const yy = p.o.cy ?? 0; out.push([x - hx, p.y + yy, z - hz, x + hx, p.y + yy + p.h, z + hz]);
  };
  const cols = Array.isArray(p.solid) ? p.solid : [[0, 0, p.w, p.d]]; // custom: [[localX, localZ, w, d], ...]
  const skew = Math.abs(Math.sin(2 * a)) > 0.05;
  for (const [lx, lz, w, d] of cols) {
    if (!skew) { mk(lx, lz, w, d); continue; }
    const nx = Math.max(1, Math.round(w / 0.4)), nz = Math.max(1, Math.round(d / 0.4)); // turned pieces become small steps
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) mk(lx - w / 2 + (i + 0.5) * w / nx, lz - d / 2 + (j + 0.5) * d / nz, w / nx * 0.85, d / nz * 0.85);
  }
  return out;
}
const R3 = v => Math.round(v * 1000) / 1000;
export const COLLIDERS = FURNITURE.filter(p => p.solid).flatMap(p => boxes(p).map(b => ({ b: b.map(R3), room: p.room, id: p.id, type: p.type, low: p.low, see: p.see, ...(p.flag ? { flag: p.flag } : {}), ...(p.on ? { on: p.on } : {}) })));
export const PROP = Object.fromEntries(FURNITURE.map(p => [p.id, p]));
