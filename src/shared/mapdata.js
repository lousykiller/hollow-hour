// The single source of truth for the mansion's space. Pure data. Metres. North is -Z.
// Rooms: b = [x0, z0, x1, z1]; y = floor; h = ceiling height above the floor.
export const ROOMS = {
  yard:        { name: 'The Drive',        b: [-14, 16, 14, 44],  y: 0,  h: 30,  style: 'yard', outdoor: true, act: 0 },
  foyer:       { name: 'Foyer',            b: [-7, 0, 7, 16],     y: 0,  h: 9.8, style: 'grand', act: 1 },
  parlor:      { name: 'Parlor',           b: [-19, 4, -7, 16],   y: 0,  h: 4.6, style: 'parlor', act: 1 },
  dining:      { name: 'Dining Room',      b: [-19, -8, -7, 4],   y: 0,  h: 4.6, style: 'dining', act: 1 },
  kitchen:     { name: 'Kitchen',          b: [-19, -20, -9.5, -8], y: 0, h: 4.6, style: 'kitchen', act: 2 },
  servstair:   { name: 'Servant Stair',    b: [-9.5, -22, -7, -9], y: 0, h: 9.4, style: 'service', act: 3 },
  cellarstair: { name: 'Cellar Stair',     b: [-22, -20, -19, -8], y: 0, h: 4.6, low: -5, style: 'service', act: 2 },
  cellar:      { name: 'Cellar',           b: [-22, -8, -8, 8],   y: -5, h: 4.2, style: 'cellar', act: 2 },
  westhall:    { name: 'West Hall',        b: [-11, -9, -7, 16],  y: 5,  h: 4.4, style: 'hall', act: 3 },
  nursery:     { name: 'Nursery',          b: [-23, 2, -11, 16],  y: 5,  h: 4.4, style: 'nursery', act: 3 },
  piproom:     { name: "Pip's Room",       b: [-23, -9, -11, 2],  y: 5,  h: 4.4, style: 'piproom', act: 3 },
  den:         { name: 'The Den',          b: [-21, 4, -13, 14],  y: 10, h: 3.0, style: 'den', act: 5 },
  easthall:    { name: 'East Hall',        b: [7, 0, 11, 16],     y: 5,  h: 4.4, style: 'hall', act: 5 },
  odette:      { name: "Odette's Room",    b: [11, 0, 23, 16],    y: 5,  h: 4.4, style: 'odette', act: 5 },
  guestroom:   { name: 'Guest Room',       b: [7, 11, 13, 16],    y: 0,  h: 4.0, style: 'guest', act: 1 }, // stands inside the library's front corner. It has to come first in this list, so that a spot in here is never taken for the library
  library:     { name: 'Library',          b: [7, 0, 21, 16],     y: 0,  h: 4.6, style: 'library', act: 5, cut: [7, 11, 13, 16] }, // cut = the corner that belongs to another room
  gallery:     { name: 'Gallery',          b: [7, -20, 11, 0],    y: 0,  h: 4.6, style: 'gallery', act: 5 },
  ballroom:    { name: 'Ballroom',         b: [11, -20, 29, 0],   y: 0,  h: 8.5, style: 'ballroom', act: 5 },
  workshop:    { name: 'The Workshop',     b: [-7, -14, 7, 0],    y: 0,  h: 4.6, style: 'workshop', act: 6 },
  glasshouse:  { name: 'The Glasshouse',   b: [-23, -34, -9.5, -20], y: 0, h: 6.5, style: 'glasshouse', act: 4 },
  maze:        { name: 'The Hedge Maze',   b: [-34, -73, 5, -34], y: 0,  h: 30,  style: 'maze', outdoor: true, act: 4 },
  tower:       { name: 'The Clock Tower',  b: [-11, -30, 11, -8], y: 20, h: 14,  style: 'tower', act: 7 },
};

// Doors sit on a shared wall. axis 'x' = wall runs along x (door at constant z). w = clear width.
export const DOORS = [
  { id: 'd_front',    a: 'yard',    b: 'foyer',       axis: 'x', x: 0,     z: 16,  y: 0, w: 2.6, h: 3.4, kind: 'double' },
  { id: 'd_parlor',   a: 'foyer',   b: 'parlor',      axis: 'z', x: -7,    z: 14.5, y: 0, w: 1.8, h: 2.8, kind: 'panel' },
  { id: 'd_dining',   a: 'foyer',   b: 'dining',      axis: 'z', x: -7,    z: 2,   y: 0, w: 1.8, h: 2.8, kind: 'panel' },
  { id: 'd_pardin',   a: 'parlor',  b: 'dining',      axis: 'x', x: -13,   z: 4,   y: 0, w: 2.2, h: 3.0, kind: 'arch' },
  { id: 'd_kitchen',  a: 'dining',  b: 'kitchen',     axis: 'x', x: -14,   z: -8,  y: 0, w: 1.8, h: 2.8, kind: 'swing' },
  { id: 'd_serv',     a: 'kitchen', b: 'servstair',   axis: 'z', x: -9.5,  z: -19, y: 0, w: 1.5, h: 2.6, kind: 'plain' },
  { id: 'd_cstair',   a: 'kitchen', b: 'cellarstair', axis: 'z', x: -19,   z: -19, y: 0, w: 1.5, h: 2.6, kind: 'plain' },
  { id: 'd_cellar',   a: 'cellarstair', b: 'cellar',  axis: 'x', x: -20.5, z: -8,  y: -5, w: 1.8, h: 2.8, kind: 'arch' },
  { id: 'd_servtop',  a: 'servstair', b: 'westhall',  axis: 'x', x: -8.25, z: -9,  y: 5, w: 1.6, h: 2.8, kind: 'plain' },
  { id: 'd_westhall', a: 'foyer',   b: 'westhall',    axis: 'z', x: -7,    z: 14.5, y: 5, w: 1.8, h: 2.8, kind: 'panel' },
  { id: 'd_nursery',  a: 'westhall', b: 'nursery',    axis: 'z', x: -11,   z: 9,   y: 5, w: 1.8, h: 2.8, kind: 'panel' },
  { id: 'd_piproom',  a: 'westhall', b: 'piproom',    axis: 'z', x: -11,   z: -4,  y: 5, w: 1.8, h: 2.8, kind: 'panel' },
  { id: 'd_nurpip',   a: 'nursery', b: 'piproom',     axis: 'x', x: -17,   z: 2,   y: 5, w: 1.8, h: 2.8, kind: 'panel' },
  { id: 'd_easthall', a: 'foyer',   b: 'easthall',    axis: 'z', x: 7,     z: 14.5, y: 5, w: 1.8, h: 2.8, kind: 'panel' },
  { id: 'd_odette',   a: 'easthall', b: 'odette',     axis: 'z', x: 11,    z: 8,   y: 5, w: 1.8, h: 2.8, kind: 'panel' },
  { id: 'd_guest',    a: 'foyer',   b: 'guestroom',   axis: 'z', x: 7,     z: 14.1, y: 0, w: 1.6, h: 2.8, kind: 'panel' },
  { id: 'd_library',  a: 'foyer',   b: 'library',     axis: 'z', x: 7,     z: 2,   y: 0, w: 1.8, h: 2.8, kind: 'panel' },
  { id: 'd_bookcase', a: 'library', b: 'gallery',     axis: 'x', x: 9,     z: 0,   y: 0, w: 1.8, h: 2.8, kind: 'bookcase' },
  { id: 'd_ball1',    a: 'gallery', b: 'ballroom',    axis: 'z', x: 11,    z: -5,  y: 0, w: 2.4, h: 3.2, kind: 'double' },
  { id: 'd_ball2',    a: 'gallery', b: 'ballroom',    axis: 'z', x: 11,    z: -16, y: 0, w: 2.4, h: 3.2, kind: 'double' },
  { id: 'd_glass',    a: 'kitchen', b: 'glasshouse',  axis: 'x', x: -17,   z: -20, y: 0, w: 1.6, h: 2.6, kind: 'plain' },
  { id: 'd_maze',     a: 'glasshouse', b: 'maze',     axis: 'x', x: -14.5, z: -34, y: 0, w: 2.2, h: 3.0, kind: 'glass' },
  { id: 'd_clock',    a: 'foyer',   b: 'workshop',    axis: 'x', x: 0,     z: 0,   y: 0, w: 2.0, h: 3.0, kind: 'clock' },
];

// Sloped floors. Height goes from y0 (at z0) to y1 (at z1). b as rooms.
export const RAMPS = [
  { id: 'r_foyerW', room: 'foyer',       b: [-7, 4, -4.5, 13],      y0: 0,  y1: 5,  kind: 'grand' },
  { id: 'r_foyerE', room: 'foyer',       b: [4.5, 4, 7, 13],        y0: 0,  y1: 5,  kind: 'grand' },
  { id: 'r_serv',   room: 'servstair',   b: [-9.5, -18, -7, -9.5],  y0: 0,  y1: 5,  kind: 'plain' },
  { id: 'r_cellar', room: 'cellarstair', b: [-22, -17.5, -19, -8.5], y0: 0, y1: -5, kind: 'stone' },
];

// Extra raised floors inside rooms.
export const PLATFORMS = [
  { id: 'p_balcony', room: 'foyer',       b: [-7, 13, 7, 16],        y: 5,  t: 0.4 },
  { id: 'p_servtop', room: 'servstair',   b: [-9.5, -9.5, -7, -9],   y: 5,  t: 0.3 },
  { id: 'p_cellbot', room: 'cellarstair', b: [-22, -8.5, -19, -8],   y: -5, t: 0.3 },
  { id: 'p_porch',   room: 'yard',        b: [-4, 16, 4, 19],        y: 0.0, t: 0.2 },
];

// Railings: waist-high blockers players cannot jump over. [x0,z0,x1,z1,yBase] or slope along a ramp.
export const RAILS = [
  { b: [-4.5, 13, 4.5, 13], y: 5 },
  { b: [-4.5, 4, -4.5, 13], ramp: 'r_foyerW' },
  { b: [4.5, 4, 4.5, 13], ramp: 'r_foyerE' },
];

export const SPAWN = { room: 'yard', x: 0, y: 0, z: 40, yaw: 0 }; // yaw 0 looks toward -Z
// Night-lights: checkpoints. The Hush will not step within r metres of one.
// beds: whoever is caught wakes in these (anchors of type 'bed'), and `ajar` is the door she leaves open behind her. Without beds they wake standing round the light.
// n_foyer is the guest room by the front door. Its id is older than the room and is in every saved night, so it stays.
const GUEST = { beds: ['gu_bed_0', 'gu_bed_1', 'gu_bed_2', 'gu_bed_3'], ajar: 'd_guest' };
export const NIGHTLIGHTS = [
  { id: 'n_foyer',   room: 'guestroom', x: 10.1, y: 0,  z: 13.6, r: 3.4, ...GUEST }, // r covers the room and its doorway
  { id: 'n_kitchen', room: 'dining',   x: -8.2,  y: 0,  z: -6.6, r: 2.5 },
  { id: 'n_west',    room: 'westhall', x: -7.5,  y: 5,  z: 11.5, r: 1.8 },
  { id: 'n_glass',   room: 'glasshouse', x: -10.6, y: 0, z: -21.4, r: 2.5 },
  { id: 'n_library', room: 'library',  x: 12.4,  y: 0,  z: 9.9, r: 2.5, ...GUEST }, // the only beds near it are next door
  { id: 'n_workshop', room: 'workshop', x: 6,    y: 0,  z: -1.2, r: 2.5 },
  { id: 'n_tower',   room: 'tower',    x: 0,     y: 20, z: -9.2, r: 2.0 },
];

// Lifts move the party between places as a scene plus teleport.
export const LIFTS = [{ id: 'ss_lift', from: 'servstair', to: 'tower', b: [-9.3, -22, -7.2, -20] },
  { id: 'ki_dumb', from: 'kitchen', to: 'den', b: [-19, -10.8, -18.2, -9.6] }];

// The hedge maze: 13 x 13 cells of 3 m, fixed layout (never seeded: players may learn it), with loops so nobody is trapped.
// Hedges are centre lines [x0,z0,x1,z1], 0.7 m thick, 2.7 m tall, solid.
export const MAZE = (() => {
  const N = 13, S = 3, [X0, Z0] = ROOMS.maze.b; let r = 3071926;
  const rnd = () => { r = (r + 0x6D2B79F5) | 0; let t = Math.imul(r ^ (r >>> 15), 1 | r); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const open = new Set(), key = (a, b) => (a < b ? a + '|' + b : b + '|' + a), id = (i, j) => j * N + i;
  const nb = (i, j) => [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N);
  const plaza = (i, j) => i >= 5 && i <= 7 && j >= 5 && j <= 7;
  const seen = new Set([id(6, 12)]), st = [[6, 12]];
  while (st.length) { const [i, j] = st[st.length - 1]; const o = nb(i, j).filter(([a, b]) => !seen.has(id(a, b)) && !plaza(a, b)); if (!o.length) { st.pop(); continue; } const [a, b] = o[(rnd() * o.length) | 0]; seen.add(id(a, b)); open.add(key(id(i, j), id(a, b))); st.push([a, b]); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (plaza(i, j)) { nb(i, j).forEach(([a, b]) => plaza(a, b) && open.add(key(id(i, j), id(a, b)))); continue; } const ex = nb(i, j).filter(([a, b]) => open.has(key(id(i, j), id(a, b)))); if (ex.length === 1 && rnd() < 0.6) { const o = nb(i, j).filter(([a, b]) => !plaza(a, b) && !open.has(key(id(i, j), id(a, b)))); if (o.length) { const [a, b] = o[(rnd() * o.length) | 0]; open.add(key(id(i, j), id(a, b))); } } }
  open.add(key(id(5, 6), id(4, 6))); open.add(key(id(7, 6), id(8, 6))); open.add(key(id(6, 5), id(6, 4)));
  const H = []; const x = i => X0 + i * S, z = j => Z0 + j * S;
  for (let j = 0; j <= N; j++) { let run = null; for (let i = 0; i <= N; i++) { const wall = i < N && !(j === N && i === 6) && (j === 0 || j === N || !open.has(key(id(i, j - 1), id(i, j)))); if (wall && run === null) run = i; if (!wall && run !== null) { H.push([x(run), z(j), x(i), z(j)]); run = null; } } }
  for (let i = 0; i <= N; i++) { let run = null; for (let j = 0; j <= N; j++) { const wall = j < N && (i === 0 || i === N || !open.has(key(id(i - 1, j), id(i, j)))); if (wall && run === null) run = j; if (!wall && run !== null) { H.push([x(i), z(run), x(i), z(j)]); run = null; } } }
  const cell = (i, j) => ({ x: x(i) + S / 2, z: z(j) + S / 2 });
  return { N, S, hedges: H, cell, isOpen: (i, j, a, b) => open.has(key(id(i, j), id(a, b))), centre: cell(6, 6), entrance: cell(6, 12) };
})();
