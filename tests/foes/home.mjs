// node tests/foes/home.mjs : a resident who has been put to rest is still there. In every chapter after their own, after a lost chase, after a reload, and for as long as somebody can give them their keepsake; never as a hunter, and not in the tower.
import assert from 'node:assert/strict'; import { rig, STEP, ANCHORS } from './bots.js'; import { HOME } from '../../src/sim/foes/home.js'; import { KIND } from '../../src/sim/features/secrets.js'; import { createSim } from '../../src/sim/index.js';
const LATER = { suet: ['a3_up', 'a3_nettle', 'a3_carry', 'a4_panes', 'a5_books', 'a5_night', 'a6_film'], nettle: ['a3_wren', 'a4_ice', 'a5_books', 'a6_film'], latch: ['a5_wind', 'a6_clock', 'a6_film'] }, OWN = { suet: 'a2_soup', nettle: 'a3_nettle', latch: 'a5_night' }, D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const set = (s, step) => { s.step = step; s.act = +step[1]; };
for (const id in HOME) for (const step of LATER[id]) {
  const g = rig(1, 3), s = g.s; for (const d of Object.values(s.doors)) d.locked = 0; Object.assign(s.flags, { hunt1_done: 1, [id + '_rest']: 1 }); s.cp = 'n_foyer'; set(s, step); g.put({ x: 0, y: 0, z: 3 }); for (let i = 0; i < 3; i++) g.step(() => ({}));
  const n = s.npcs[id]; assert.ok(n && n.vis !== 0 && n.mode === HOME[id].mode, `${id} is not there in ${step}`); assert.ok(!s.foes[id], `${id} is still a hunter in ${step}`);
  const a = KIND[id].at(g.sim.api), at = typeof a === 'string' ? ANCHORS[a] : a; assert.ok(at && D(at, n) < 2.6 && Math.abs(at.y - n.y) < 1, `${id}: the button for the keepsake is ${at && D(at, n).toFixed(1)} m from them`);
  g.sim.api.wipe('hush'); g.step(() => ({})); assert.ok(s.npcs[id], `${id} went with a lost chase`);
  const again = createSim({ seed: 1, state: JSON.parse(JSON.stringify(s)) }); delete again.state.npcs[id]; again.step(STEP); assert.ok(again.state.npcs[id], `${id} is gone after a reload`);
  set(s, 'a7_p1'); g.step(() => ({})); assert.ok(!s.npcs[id], `${id} is still downstairs when they help in the tower`);
}
{ // the moment the chapter turns: the same place, no gap of a single tick
  const g = rig(1, 3), s = g.s; for (const d of Object.values(s.doors)) d.locked = 0; Object.assign(s.flags, { hunt1_done: 1, lesson_suet: 1, cook_done: 1, power_on: 1, over_suet: 1, suet_calm: 1, soup_eaten: 1, suet_hits: 3 }); s.puz.case.suet.done = 1; s.cp = 'n_kitchen'; set(s, 'a2_soup'); g.put(ANCHORS.ki_soup);
  let was = null, seen = 0, left = 0; for (let t = 0; t < 90; t += STEP) { g.step(() => ({})); const b = s.foes.suet || s.npcs.suet; assert.ok(b || !was, `gone at ${s.step}`); if (b && was) assert.ok(D(b, was) < 0.3, 'he jumped'); was = b; if (s.act === 3) { seen += STEP; if (s.npcs.suet) left = 1; if (seen > 10) break; } }
  assert.ok(left && s.act === 3, 'the chapter turned with him in the room: ' + s.step); }
console.log('home ok');
