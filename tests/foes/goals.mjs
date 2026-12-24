// node tests/foes/goals.mjs : the goal line during every big fight. It says what stops them, counts, and a card at the end says they are stopped.
import assert from 'node:assert/strict'; import { rig, STEP } from './bots.js'; import { BOSSES } from './brains.js';
const WANT = { suet: ['a2_boss a2_boss_1 a2_boss_2 a2_boss_in a2_boss_3', 'cook'], nettle: ['a3_nettle a3_nettle_wind a3_nettle_wind_last a3_nettle_play', 'nanny'], thorne: ['a4_lamps a4_lamps_last a4_sundial a4_chase_lamps a4_chase', 'gardener'], latch: ['a5_latch a5_latch_more a5_latch_more_last', 'butler'], keeper: ['a7_p1 a7_p1_more a7_p1_more_last a7_p2 a7_p2_more a7_p3', null] };
for (const id in WANT) for (const n of [1, 3]) {
  const F = BOSSES[id], g = rig(n, 3), s = g.s, ids = [], [want, card] = WANT[id], v = process.argv.includes('-v'); for (const d of Object.values(s.doors)) d.locked = 0; Object.assign(s.flags, F.flags); s.cp = F.cp; s.step = F.step; s.stepT = 0; s.act = +F.step[1]; for (const d of F.open || []) s.doors[d].open = 1; g.put(F.start);
  let t = 0, o = ''; const log = () => { const q = s.objective; if (q && q.text !== o) { o = q.text; ids.push(q.id); assert(!/[{}]|\bundefined/.test(o), o); assert(o.length < 75, 'too long: ' + o); if (v) console.log(' ', t.toFixed(0), q.id, '|', o); } };
  for (; t < 400 && !F.done(s); t += STEP) { g.step((b, p) => F.brain(g, b, p)); log(); } assert(F.done(s), id + ' was never beaten'); for (const T = t + 30; t < T; t += STEP) { g.step(() => ({ yaw: 0 })); log(); }
  for (const w of want.split(' ')) if (!(w === 'a2_boss' && s.puz.bells.bad)) assert(ids.includes(w) || n > 1 && w === 'a7_p1', `${id} ${n}p: never said ${w}: ${[...new Set(ids)].join(' ')}`);
  assert(ids.includes('pull_strings')); if (card) assert(g.ev.some(e => e.t === 'gain' && e.k === card), `${id} ${n}p: no card at the end`); console.log(`${id} ${n}p ok, ${t.toFixed(0)} s, ${ids.length} goals`);
}
