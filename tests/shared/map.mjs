import { ROOMS, DOORS, MAZE } from '../../src/shared/mapdata.js'; import { ANCHORS } from '../../src/shared/anchors.js';
let bad = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a); };
for (const d of DOORS) for (const k of ['a', 'b']) { const [x0, z0, x1, z1] = ROOMS[d[k]].b, h = d.w / 2; const ok = d.axis === 'x' ? (d.z === z0 || d.z === z1) && d.x - h >= x0 && d.x + h <= x1 : (d.x === x0 || d.x === x1) && d.z - h >= z0 && d.z + h <= z1; if (!ok) fail('door', d.id, k); }
const ids = Object.keys(ROOMS); for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const a = ROOMS[ids[i]], b = ROOMS[ids[j]]; if (Math.min(a.b[2], b.b[2]) - Math.max(a.b[0], b.b[0]) > 0 && Math.min(a.b[3], b.b[3]) - Math.max(a.b[1], b.b[1]) > 0 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.low ?? a.y, b.low ?? b.y) > 0.01) fail('overlap', ids[i], ids[j]); }
for (const a of Object.values(ANCHORS)) { const [x0, z0, x1, z1] = ROOMS[a.room].b; if (a.x < x0 || a.x > x1 || a.z < z0 || a.z > z1) fail('anchor', a.id); }
const D = new Map([['6,12', 0]]), q = [[6, 12]]; while (q.length) { const [i, j] = q.shift(); for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a < 13 && b < 13 && MAZE.isOpen(i, j, a, b) && !D.has(a + ',' + b)) { D.set(a + ',' + b, D.get(i + ',' + j) + 1); q.push([a, b]); } }
if (D.size !== 169) fail('maze reachable', D.size);
console.log(bad ? bad + ' problems' : 'map ok', Object.keys(ANCHORS).length, 'anchors; maze steps to centre', D.get('6,6'), 'lamps', ['2,9', '10,10', '2,2', '10,2'].map(k => D.get(k)).join(','), 'hedges', MAZE.hedges.length);
if (process.argv[2]) for (let j = 0; j < 13; j++) { let l = '', m = ''; for (let i = 0; i < 13; i++) { l += (i === 6 && j === 6 ? '*' : ' ') + ' ' + (i < 12 && MAZE.isOpen(i, j, i + 1, j) ? ' ' : '|'); m += (j < 12 && MAZE.isOpen(i, j, i, j + 1) ? '  ' : '--') + '+'; } console.log(l + '\n' + m); }
process.exit(bad ? 1 : 0);
