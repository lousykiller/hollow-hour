// node tests/foes/brace.mjs : the guest room door at the end of the run from the cook. Held, it holds; left alone, he comes in and the run is lost; and it ends in silence with the door shut.
import assert from 'node:assert/strict'; import { rig, STEP, ANCHORS } from './bots.js'; import { CHASES, BRACE, signOf } from '../../src/shared/foes.js'; import { DOORS } from '../../src/shared/mapdata.js';
const DOOR = DOORS.find(d => d.id === 'd_guest');
function run(n, how, char) { // how(i, brace) -> does player i hold now
  const C = CHASES.c2, g = rig(n, 3), s = g.s; s.cp = 'n_kitchen'; s.step = C.step; s.act = 2; for (const d of Object.values(s.doors)) d.locked = 0; g.put(ANCHORS.c2_s); for (let t = 0; t < 8 && s.chase?.ph !== 'run'; t += STEP) g.step(() => ({}));
  if (char) for (const p of Object.values(s.players)) p.char = char; g.put(ANCHORS.c2_end); s.chase.h = 60; let t = 0, words = '', max = 0, crack = 0, quiet = 0, shut = 1; const blows = []; let k = 0;
  for (; t < 25 && !s.flags.cook_done && !s.wipes; t += STEP) { const B = s.chase?.brace; g.step((b, p) => { if (!B) return {}; const on = how(b.i, B), d = g.prompts(b).find(q => q.id === 'chase:brace'); if (on && d && p.hold?.id !== d.id) g.intent(b, { t: 'hold', id: d.id, on: true }); if (!on && p.hold) g.intent(b, { t: 'hold', id: p.hold.id, on: false }); if (on === 2 && d && g.R() < 0.2) g.intent(b, { t: 'mash', id: d.id }); return on && !d ? g.walk(b, DOOR, { stop: 1.2 }) : {}; });
    if (B) { if (s.chase?.ph === 'run') words = signOf(s.chase, 'p0'); max = Math.max(max, B.p); crack = Math.max(crack, s.doors.d_guest.at || 0); if (B.k > k) { k = B.k; blows.push(+B.t.toFixed(1)); } if (s.chase?.ph === 'armed') quiet += STEP; if (!B.in && s.doors.d_guest.open) shut = 0; } }
  return { ok: !!s.flags.cook_done, lost: s.wipes, t: +t.toFixed(1), max: +max.toFixed(2), crack, quiet: +quiet.toFixed(1), shut, blows, words, s, music: s.flags.music };
}
for (const n of [1, 2, 3, 4]) { const all = run(n, () => 1, 'ivy'), none = run(n, () => 0, 'ivy'), late = run(n, (i, B) => B.t > 3.5, 'ivy');
  console.log(n + 'p held', all.ok, all.t, 's gave', all.max, 'crack', all.crack, 'blows', all.blows.join(' '), 'quiet', all.quiet, '| late', late.ok, late.max, '| nobody', none.lost ? 'lost after ' + none.t : 'ok?');
  assert.ok(all.ok && all.shut && all.max < 1 && all.max > 0.55 && all.quiet > 1 && all.t < 13, 'held, it holds, and it is close'); assert.equal(all.blows.length, BRACE.at.length); assert.equal(all.words, 'HOLD THE DOOR!'); assert.ok(late.ok, 'missing the first one is not the end'); assert.ok(none.lost === 1 && !none.ok, 'nobody at the door: he is in');
  assert.ok(!all.s.doors.d_guest.locked && !all.s.doors.d_guest.open && all.s.doors.d_guest.at === undefined && !none.s.doors.d_guest.at, 'the door is a door again'); assert.ok(run(n, () => 2, 'ivy').max < all.max, 'tapping pushes it back'); }
assert.ok(run(4, i => i < 1, 'ivy').max > run(4, i => i < 2, 'ivy').max, 'four players need two at the door'); assert.ok(run(4, i => i < 1, 'dex').max < 1, 'or Dex');
console.log('brace ok');
