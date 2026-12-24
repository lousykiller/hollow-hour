// node tests/foes/fury.mjs : the cook, hurt, charges two or three times running. One player alone, standing anywhere in the kitchen, must be able to
// live through all of it. Every spot is tried with simple answers: step off his line, run for the far end, creep away, stand quite still.
import { rig, STEP, ANCHORS as A, W } from './bots.js'; import { BOSSES } from './brains.js'; import { BELL_TARGET } from '../../src/shared/foes.js'; import assert from 'node:assert/strict';
const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), F = BOSSES.suet, REACT = 0.4, open = () => true;
const side = (b, f, sg) => { const dx = -Math.sin(f.yaw), dz = -Math.cos(f.yaw); return { mx: 0, mz: 1, yaw: Math.atan2(-dz * sg, dx * sg), sprint: true }; };
const off = (b, f) => { const dx = -Math.sin(f.yaw), dz = -Math.cos(f.yaw); return (b.m.x - f.x) * dz - (b.m.z - f.z) * dx; };
const WAYS = { near: (b, f) => side(b, f, off(b, f) >= 0 ? 1 : -1), other: (b, f) => side(b, f, off(b, f) >= 0 ? -1 : 1), still: () => ({ yaw: 0 }), creep: (b, f, g) => ({ ...g.walk(b, far(f), { sneak: true }) }), run: (b, f, g) => g.walk(b, far(f), { sprint: true }) };
const far = f => ['ki_pat_1', 'ki_pat_2', 'ki_pat_3', 'ki_pat_4'].map(k => A[k]).sort((a, b) => D(b, f) - D(a, f))[0];
function trial(at, from, prog, way, seed) {
  const g = rig(1, seed), s = g.s; for (const d of Object.values(s.doors)) d.locked = 0; Object.assign(s.flags, F.flags, { suet_hits: prog, lesson_suet: 1 }); s.cp = F.cp; s.step = F.step; s.act = 2; g.put(at); for (let i = 0; i < 4 && !s.foes.suet; i++) g.step(() => ({}));
  const f = s.foes.suet; f._br = 0; const c = A[BELL_TARGET[from]]; g.step(() => ({})); const q = W.path(at, c, s, {})?.at(-2) || c; Object.assign(f, { x: q.x, y: 0, z: q.z, _tr: [], _path: null, _tell: 0, tell: 0, _quiet: 0, _why: from }); f.mode = 'shrug'; f.modeT = 0; f._fury = prog + 1; let seen = 0, caught = 0, n = 0, m = '';
  for (let t = 0; t < 25; t += STEP) { g.step(b => { const hot = f._tell > 0 || f.mode === 'charge'; seen = hot ? seen + STEP : 0; return hot && seen > REACT ? WAYS[way](b, f, g) : { yaw: b.m.yaw }; }); if (f.mode === 'charge' && m !== 'charge') n++; m = f.mode; if (g.ev.some(e => e.t === 'scare' && e.k === 'catch_suet')) { caught = 1; break; } if (n >= prog + 1 && f.mode !== 'charge') break; }
  return { caught, n };
}
const spots = []; for (let x = -19; x <= -9.5; x += 1) for (let z = -20; z <= -7.5; z += 1) if (W.roomAt(x, 0.3, z) === 'kitchen' && W.path({ x, y: 0, z }, A.ki_pat_1, rig(1).s, {})) spots.push({ x, y: 0, z });
const tot = {}, dead = []; let runs = 0, few = 9, unlucky = 0; // a place is a trap when all four answers fail on two different nights; once is his dice (about 1 night in 50 from the worst corners)
for (const [prog, from] of [[1, 'stove'], [2, 'dresser'], [1, 'dresser'], [2, 'stove']]) for (const at of spots) { if (D(at, A[BELL_TARGET[from]]) < 2.2) continue; let alive = 0; runs++; for (const w in WAYS) { const r = trial(at, from, prog, w, runs); few = Math.min(few, r.n || (r.caught ? 9 : 0)); if (!r.caught) { alive++; tot[w] = (tot[w] || 0) + 1; } } if (!alive && Object.keys(WAYS).some(w => !trial(at, from, prog, w, runs + 1000).caught)) unlucky++; else if (!alive) dead.push(`${from} ${at.x},${at.z}`); }
console.log(runs, 'starts, lived by', Object.entries(tot).map(([k, v]) => k + ' ' + Math.round(100 * v / runs) + '%').join(', '), '| no way out:', dead.length, dead.slice(0, 12).join(' ; '), '| only unlucky:', unlucky, '| fewest charges', few);
assert(spots.length > 20 && few > 0, 'the test did not test'); assert(unlucky <= runs / 100, 'too many unlucky starts: ' + unlucky); assert.equal(dead.length, 0, 'the cook left one player alone no way out'); console.log('fury ok');
