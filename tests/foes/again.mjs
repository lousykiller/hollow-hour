// node tests/foes/again.mjs : nothing gets easier because a party lost (Rama, 2026-12-24). The same players in the same chase, once on the first try and once on the fourth: the hunter does exactly the same.
import assert from 'node:assert/strict'; import { rig, runner, STEP, ANCHORS } from './bots.js'; import { CHASES } from '../../src/shared/foes.js'; import { BOSSES } from './brains.js';
function run(id, n, tries, T = 34) {
  const C = CHASES[id], g = rig(n, 5), s = g.s; s.cp = { c1: 'n_foyer', c2: 'n_kitchen', c3: 'n_west', c4: 'n_workshop' }[id]; s.step = C.step; for (const d of Object.values(s.doors)) d.locked = 0; g.put(ANCHORS[C.start]); const go = runner(g, C.route.map(a => ANCHORS[a]), {}), out = [];
  for (let t = 0; t < T; t += STEP) { if (s.chase && s.chase.tries !== undefined) s.chase.tries = tries; g.step((b, p) => s.chase ? go(b, p) : g.walk(b, ANCHORS[C.start], { stop: 1 })); const f = s.foes[C.foe], P = g.sim.api.state.players.p0; out.push([s.chase?.ph, f && [f.x, f.z, f.mode], s.chase?.gap, P.x, P.z]); if (s.wipes) break; }
  return JSON.stringify(out);
}
for (const id of ['c2', 'c3', 'c4']) for (const n of [1, 2]) assert.ok(run(id, n, 0) === run(id, n, 3), `${id} with ${n} is not the same on the fourth try`);
function maze(lost) {
  const F = BOSSES.thorne, g = rig(1, 5), s = g.s; for (const d of Object.values(s.doors)) d.locked = 0; Object.assign(s.flags, F.flags, { thorne_met: 1, ...(lost && { c5_lost: 1 }) }); s.cp = F.cp; s.step = 'a4_chase'; s.act = 4; g.put(ANCHORS.mz_sundial); const out = [];
  for (let t = 0; t < 25; t += STEP) { g.step((b, p) => F.brain(g, b, p)); const f = s.foes.thorne; out.push([f?.x, f?.z, f?.mode, s.puz.lamps.lit.join('')]); } return { s, g, out: JSON.stringify(out) };
}
assert.ok(maze(0).out === maze(1).out, 'Thorne is not the same after a loss');
{ const { s, g } = maze(0); s.puz.lamps.lit = [1, 1, 1, 0]; if (s.chase) { g.sim.api.wipe('thorne'); assert.deepEqual(s.puz.lamps.lit, [1, 1, 1, 1], 'Wren has them burning again'); assert.equal(s.flags.c5_wren, 0);
  const go = to => { let t = 0; for (; t < 90 && !s.chase; t += STEP) g.step((b, p) => g.walk(b, ANCHORS[to], { stop: 0.6 })); return t; }; g.put(ANCHORS.n_glass ?? ANCHORS.mz_in); for (let t = 0; t < 12; t += STEP) g.step(() => ({})); assert.ok(!s.chase && !s.catches.at(-1)?.late, 'nothing hunts before they are back at the sundial');
  g.put(ANCHORS.mz_in); go('mz_sundial'); assert.ok(s.chase?.id === 'c5' && !s.puz.lamps.lit.every(Boolean), 'and there it goes dark, as it did the first time'); } else assert.fail('no chase to lose'); }
// The pause in the maze comes in every try: at the second flame, or at the next one if two were already burning.
{ const F = BOSSES.thorne, g = rig(1, 5), s = g.s; for (const d of Object.values(s.doors)) d.locked = 0; Object.assign(s.flags, F.flags, { thorne_met: 1, lesson_thorne: 1 }); s.cp = F.cp; s.step = 'a4_lamps'; s.act = 4; const p = s.players.p0;
  const at = lit => { s.puz.lamps.lit = lit; s.puz.lamps.outs = 9; let n = 0, was = 0; for (let t = 0; t < 14; t += STEP) { p.safe = s.t + 2; g.put(ANCHORS.mz_in); g.step(() => ({})); const r = s.boss?.rest || 0; if (r && !was) n++; was = r; } return n; };
  assert.deepEqual([at([1, 0, 0, 0]), at([1, 1, 0, 0]), at([1, 1, 1, 0])], [0, 1, 0], 'one pause in the first try, at the second flame');
  s.puz.lamps.lit = [1, 1, 0, 0]; p.safe = 0; g.sim.api.wipe('thorne'); assert.ok(!s.boss, 'the try is over');
  assert.deepEqual([at([1, 1, 0, 0]), at([1, 1, 1, 0])], [0, 1], 'back with two burning, it comes at the third');
  g.sim.api.wipe('thorne'); assert.equal(at([1, 1, 1, 0]), 0, 'back with one to go there is nothing left to pause between'); }
console.log('again ok');
