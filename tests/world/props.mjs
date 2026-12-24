// Furniture sanity: inside its room, doors clear, every anchor reachable, chase routes open. node tests/world/props.mjs [out.json for the plan drawing]
import { ROOMS, DOORS, RAMPS, MAZE, NIGHTLIGHTS } from '../../src/shared/mapdata.js'; import { ANCHORS } from '../../src/shared/anchors.js'; import { FURNITURE as PROPS, COLLIDERS } from '../../src/shared/props.js';
import { writeFileSync } from 'node:fs';
let bad = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a); };
for (const p of PROPS) if (p.type !== '_block' && p.type !== '_post') { const [x0, z0, x1, z1] = ROOMS[p.room].b; if (p.x < x0 || p.x > x1 || p.z < z0 || p.z > z1) fail('outside room', p.id); }
{ const ids = new Set(); for (const p of PROPS) { if (ids.has(p.id)) fail('duplicate id', p.id); ids.add(p.id); } }
// one occupancy grid per floor level
const G = 0.1, RAD = 0.3, X0 = -36, Z0 = -75, NX = 660, NZ = 1200, levels = [0, 5, -5, 20, 10], grids = {};
const lvl = r => r.low ?? r.y;
for (const L of levels) {
  const g = new Uint8Array(NX * NZ).fill(1), fill = (x0, z0, x1, z1, v, high) => { for (let k = Math.max(0, Math.ceil((z0 - Z0) / G)); k <= Math.min(NZ - 1, Math.floor((z1 - Z0) / G)); k++) for (let i = Math.max(0, Math.ceil((x0 - X0) / G)); i <= Math.min(NX - 1, Math.floor((x1 - X0) / G)); i++) g[i + k * NX] = v; };
  for (const [id, r] of Object.entries(ROOMS)) { const [a, b, c, d] = r.b; if (lvl(r) === L && r.low === undefined) fill(a + 0.15 + RAD, b + 0.15 + RAD, c - 0.15 - RAD, d - 0.15 - RAD, 0); }
  if (L === 0) { fill(-21.55, -19.55, -19.45, -17.5, 0); } if (L === -5) fill(-21.55, -8.5, -19.45, -8, 0);
  if (L === 5) { fill(-6.55, 13.3, 6.55, 15.55, 0); fill(-9.05, -9.6, -7.45, -9, 0); }
  for (const c of COLLIDERS) { const [x0, y0, z0, x1, y1, z1] = c.b; if (y1 > L + 0.25 && y0 < L + 1.5) fill(x0 - RAD, z0 - RAD, x1 + RAD, z1 + RAD, 1); }
  if (L === 0) for (const [x0, z0, x1, z1] of MAZE.hedges) fill(Math.min(x0, x1) - 0.35 - RAD, Math.min(z0, z1) - 0.35 - RAD, Math.max(x0, x1) + 0.35 + RAD, Math.max(z0, z1) + 0.35 + RAD, 1);
  if (L === 0) for (const s of [-1, 1]) fill(Math.min(s * 4.5, s * 7) - RAD, 4 - RAD, Math.max(s * 4.5, s * 7) + RAD, 13 + RAD, 1);
  if (L === 0) { fill(-6.5, 3.3, -4.95, 4.5, 0); fill(4.95, 3.3, 6.5, 4.5, 0); }
  for (const d of DOORS) if (d.y === L) { const h = d.w / 2 - RAD; d.axis === 'x' ? fill(d.x - h, d.z - 0.6, d.x + h, d.z + 0.6, 0) : fill(d.x - 0.6, d.z - h, d.x + 0.6, d.z + h, 0);
    for (const c of COLLIDERS) { const [x0, y0, z0, x1, y1, z1] = c.b, hw = d.w / 2 - 0.05, D = 1.0; if (y1 < L + 0.2 || y0 > L + 1.8) continue; const [a, b, e, f] = d.axis === 'x' ? [d.x - hw, d.z - D, d.x + hw, d.z + D] : [d.x - D, d.z - hw, d.x + D, d.z + hw]; if (x1 > a && x0 < e && z1 > b && z0 < f) fail('door', d.id, 'blocked by', c.id); } }
  grids[L] = g;
}
const cell = (x, z) => Math.round((x - X0) / G) + Math.round((z - Z0) / G) * NX;
const seeds = { 0: [[0, 38], [0, 10], [-13, 3], [-8.2, -19.2], [9, -4], [0, -4]], 5: [[-9, 8], [9, 9], [0, 13.6]], '-5': [[-20.5, -6.4]], 20: [[-4, -21]], 10: [[-16, 9]] }, reach = {};
const N8 = [1, -1, NX, -NX];
for (const L of levels) { const seen = new Uint8Array(NX * NZ), q = []; for (const [x, z] of seeds[L]) { const c = cell(x, z); if (grids[L][c]) fail('seed blocked', L, x, z); else if (!seen[c]) { seen[c] = 1; q.push(c); } } for (let h = 0; h < q.length; h++) for (const d of N8) { const n = q[h] + d; if (n >= 0 && n < NX * NZ && !seen[n] && !grids[L][n]) { seen[n] = 1; q.push(n); } } reach[L] = seen; }
const near = (L, x, z, r) => { const n = Math.ceil(r / G); let best = 9; for (let k = -n; k <= n; k++) for (let i = -n; i <= n; i++) { const c = cell(x + i * G, z + k * G); if (reach[L][c]) best = Math.min(best, Math.hypot(i, k) * G); } return best; };
const onRamp = a => RAMPS.some(r => r.room === a.room && a.x >= r.b[0] - 0.1 && a.x <= r.b[2] + 0.1 && a.z >= r.b[1] - 0.2 && a.z <= r.b[3] + 0.6);
for (const a of [...Object.values(ANCHORS), ...NIGHTLIGHTS]) {
  if (['mark'].includes(a.type) || onRamp(a) || !levels.includes(a.y)) continue;
  if (a.solid) continue; // the Keeper himself: nobody can stand where he does
  const lim = ['spawn', 'wp', 'npc', 'foe', 'zone'].includes(a.type) ? 0.25 : 1.5, d = near(a.y, a.x, a.z, 2); if (d > lim) fail('anchor', a.id, a.type, 'nearest free spot', d > 8 ? 'over 2 m' : d.toFixed(1) + ' m');
}
// whoever hides looks out of the hiding place, never into the wall behind it
for (const a of Object.values(ANCHORS).filter(a => a.type === 'hide')) { const yaw = a.look ? Math.atan2(a.x - a.look[0], a.z - a.look[1]) : a.ry * Math.PI / 180, x = a.x - Math.sin(yaw) * 1.6, z = a.z - Math.cos(yaw) * 1.6, [x0, z0, x1, z1] = ROOMS[a.room].b; if (x < x0 || x > x1 || z < z0 || z > z1) fail('hide', a.id, 'faces a wall'); }
// chase legs: walking distance close to the straight line
function walk(L, a, b) { const g = grids[L], s = cell(a.x, a.z), t = cell(b.x, b.z), D = new Map([[s, 0]]), q = [s]; for (let h = 0; h < q.length; h++) { const c = q[h]; if (Math.hypot((c % NX) - (t % NX), ((c / NX) | 0) - ((t / NX) | 0)) < 3) return D.get(c) * G; for (const [d, w] of [[1, 1], [-1, 1], [NX, 1], [-NX, 1], [NX + 1, 1.41], [NX - 1, 1.41], [1 - NX, 1.41], [-1 - NX, 1.41]]) { const n = c + d; if (n < 0 || n >= NX * NZ || g[n] || D.has(n)) continue; D.set(n, D.get(c) + w); q.push(n); } } return Infinity; }
for (const k of ['c1', 'c2', 'c3', 'c4']) { const ids = [k + '_s', ...Array.from({ length: 12 }, (_, i) => `${k}_${i + 1}`), k + '_end'].filter(i => ANCHORS[i]); for (let i = 0; i < ids.length - 1; i++) { const a = ANCHORS[ids[i]], b = ANCHORS[ids[i + 1]]; if (a.y !== b.y || onRamp(a) && onRamp(b)) continue; const st = Math.hypot(a.x - b.x, a.z - b.z), w = walk(a.y, a, b); if (w > st * 1.7 + 1.5) fail('chase', ids[i], '->', ids[i + 1], 'straight', st.toFixed(1), 'walk', w === Infinity ? 'none' : w.toFixed(1)); } }
// sealed pockets: every spot the game's own navigation calls standable must connect to the rest of its floor
{ const { buildWorld } = await import('../../src/shared/world.js'), MAP = await import('../../src/shared/mapdata.js');
  const N = buildWorld(MAP, COLLIDERS).warmNav(), comp = new Int32Array(N.nodes.length).fill(-1), sets = [];
  for (const s of N.nodes) { if (comp[s.id] >= 0 || N.near(s.i, s.j, s.y) !== s) continue; /* the game drops tiny pockets itself */ const c = sets.length, q = [s]; comp[s.id] = c; for (let h = 0; h < q.length; h++) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const m = N.near(q[h].i + i, q[h].j + j, q[h].y); if (m && comp[m.id] < 0) { comp[m.id] = c; q.push(m); } } sets.push(q); }
  sets.sort((a, b) => b.length - a.length); const main = new Set([sets[0], sets.find(s => s[0].y === 20), sets.find(s => s[0].y === 10)].filter(Boolean));
  const spot = n => [n.i, n.j, n.y.toFixed(1)].join(), ok = new Set([...main].flatMap(s => s.map(spot))); // shared room edges are stored twice: same spot, not a pocket
  for (const s of sets) if (!main.has(s) && !s.every(n => ok.has(spot(n)))) fail('sealed pocket', s.length, 'cells at', s[0].x.toFixed(1), s[0].y.toFixed(1), s[0].z.toFixed(1)); }
console.log(bad ? bad + ' problems' : 'props ok', PROPS.length, 'props', COLLIDERS.length, 'colliders');
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify({ ROOMS, DOORS, RAMPS, props: PROPS, COLLIDERS, hedges: MAZE.hedges, anchors: Object.values(ANCHORS), night: NIGHTLIGHTS }));
process.exit(bad ? 1 : 0);
