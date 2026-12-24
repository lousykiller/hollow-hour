// node tests/foes/near.mjs : one or two players get their near misses late in the night, never more than one a round, and a near miss costs nothing. Three or four never see one.
import assert from 'node:assert/strict'; import { rig, STEP } from './bots.js'; import { BOSSES } from './brains.js';
const MOST = { latch: 4, keeper: 3 };
for (const id of ['latch', 'keeper']) for (const n of [1, 2, 3, 4]) {
  let sum = 0; for (let k = 1; k <= 4; k++) { const F = BOSSES[id], g = rig(n, k), s = g.s; for (const d of Object.values(s.doors)) d.locked = 0; Object.assign(s.flags, F.flags); s.cp = F.cp; s.step = F.step; s.act = +F.step[1]; for (const d of F.open || []) s.doors[d].open = 1; g.put(F.start); const per = {}; let tries = 0, was = 0;
    for (let t = 0; t < 300 && !F.done(s); t += STEP) { const at = g.ev.length; g.step((b, p) => F.brain(g, b, p)); if (s.wipes > was) { was = s.wipes; tries++; }
      for (const e of g.ev.slice(at)) if (e.t === 'scare' && e.k === 'near_miss') { sum++; const p = s.players[e.to], key = tries + ':' + (id === 'latch' ? s.boss?.pins : s.boss?.ph); per[key] = (per[key] || 0) + 1; assert.equal(per[key], 1, `${id} ${n}p: two near misses in round ${key}`); assert.equal(p.st, 'ok', `${id} ${n}p: a near miss took ${e.to}`); assert.ok(!g.ev.slice(at).some(q => q.t === 'scare' && q.to === e.to && /^(hit|catch_)/.test(q.k)), `${id} ${n}p: a near miss hurt`); assert.ok(Math.hypot(e.x - p.x, e.z - p.z) < 5, `${id}: that was not near (${Math.hypot(e.x - p.x, e.z - p.z).toFixed(1)} m)`); } } assert.ok(F.done(s), id + ' not finished'); }
  if (n > 2) assert.equal(sum, 0, `${id} ${n}p: near misses are for small parties`); else assert.ok(sum >= 3 && sum <= 4 * MOST[id] * 1.5, `${id} ${n}p: ${sum} in four fights`); console.log('ok  ', id, n + 'p', (sum / 4).toFixed(1), 'a fight');
}
console.log('near ok');
