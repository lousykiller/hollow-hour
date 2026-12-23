// The house as a floor plan, for the map panel. Everything comes from mapdata.js, so it can never disagree with the walls.
// PLAN = [{ id, name, y, box:[x0,z0,x1,z1], rooms:[{ id, name, b:[x0,z0,x1,z1], act, outdoor }], doors:[{ id, a, b, kind, x0, z0, x1, z1 }], stairs:[{ id, room, b, to }] }], cellar first. x grows to the right, z grows down the page (the front door is at the bottom).
import { ROOMS, DOORS, RAMPS } from './mapdata.js';

const FLOORS = [['cellar', 'The Cellar', -5], ['ground', 'Ground floor', 0], ['upstairs', 'Upstairs', 5], ['tower', 'The top of the house', null]];
const TALL = { foyer: ['ground', 'upstairs'], servstair: ['ground', 'upstairs'], cellarstair: ['cellar', 'ground'] }; // rooms you can stand in on two floors
const near = y => y < -2.5 ? 'cellar' : y < 2.5 ? 'ground' : y < 8 ? 'upstairs' : 'tower';

/** Floor ids a room is drawn on. */
export const floorsOf = id => TALL[id] || [near(ROOMS[id].y)];
/** Floor id for somebody standing in `room` at height y. */
export const floorAt = (room, y) => { const f = floorsOf(room); return f.length < 2 ? f[0] : f.includes(near(y + 0.1)) ? near(y + 0.1) : f[0]; };

export const PLAN = FLOORS.map(([id, name, y]) => {
  const rooms = Object.entries(ROOMS).filter(([r]) => floorsOf(r).includes(id)).map(([r, q]) => ({ id: r, name: q.name, b: q.b, act: q.act, outdoor: !!q.outdoor }));
  const doors = DOORS.filter(d => near(d.y) === id).map(d => { const h = d.w / 2, X = d.axis === 'x'; return { id: d.id, a: d.a, b: d.b, kind: d.kind, x0: d.x - (X ? h : 0), z0: d.z - (X ? 0 : h), x1: d.x + (X ? h : 0), z1: d.z + (X ? 0 : h) }; });
  const stairs = RAMPS.filter(r => near(r.y0) === id || near(r.y1) === id).map(r => ({ id: r.id, room: r.room, b: r.b, to: near(r.y0) === id ? near(r.y1) : near(r.y0) }));
  const inside = rooms.filter(r => !r.outdoor), use = inside.length ? inside : rooms, m = (i, f) => f(...use.map(r => r.b[i]));
  return { id, name, y, box: [m(0, Math.min), m(1, Math.min), m(2, Math.max), m(3, Math.max)], rooms, doors, stairs };
}).filter(f => f.rooms.length);
