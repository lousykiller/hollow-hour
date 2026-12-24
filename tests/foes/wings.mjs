// node tests/foes/wings.mjs : a room won back from its resident is safe for the rest of the night. The Hush never sets foot in it, never takes anybody who stands in it, does not cut through it, and still visits the rest of the house;
// the Long Hand does not come up in it. Before the resident is at rest the same rooms are as dangerous as ever.
import assert from 'node:assert/strict'; import { rig, STEP, ANCHORS } from './bots.js'; import { WINGS, freed } from '../../src/shared/wings.js'; import { ROOMS } from '../../src/shared/mapdata.js';
for (const who in WINGS) for (const r of WINGS[who]) { assert.ok(ROOMS[r], r); assert.equal(freed({ flags: {} }, r), null); assert.equal(freed({ flags: { [who + '_rest']: 1, carry_done: 1 } }, r), who); }
assert.equal(freed({ flags: { nettle_rest: 1 } }, 'piproom'), null, "Pip's room waits for Wren"); assert.equal(freed({ flags: { suet_rest: 1 } }, 'cellar'), null); assert.equal(freed(null, 'kitchen'), null);
function night({ spots, flags, seed, T = 260, hide = null }) { // a player who stands in the open in one place, making a noise now and then
  const g = rig(1, seed), s = g.s, A = spots; s.cp = 'n_foyer'; s.step = 'a5_wind'; Object.assign(s.flags, { hunt1_done: 1, lesson_hide: 1, lesson_longhand: 1, lesson_guests: 1, ...flags }); s.guests_b = { cd: 1e4, was: {}, n: {} }; if (!hide) s.hand_b = { cd: 1e4, in: {} }; for (const d of Object.values(s.doors)) d.locked = 0; g.put(A);
  const been = {}; let hands = 0, next = 20, visits = 0, was = 0;
  for (let t = 0; t < T && !s.catches.length; t += STEP) { g.step((b, p) => { if (hide && p.st === 'ok') g.intent(b, { t: 'use', id: 'core:hide:' + hide }); return {}; }); if (!hide && t > next) { next = t + 30; g.intent(g.bots[0], { t: 'emote', k: 'scream' }); }
    const h = s.foes.hush; if (h?.vis) { been[g.sim.api.world.roomAt(h.x, h.y + 0.3, h.z)] = 1; if (!was) visits++; } was = h?.vis; if (s.hand) hands = 1; }
  return { caught: s.catches.length, been, visits, hands };
}
let cold = 0, warm = 0, out = 0, hc = 0, hw = 0; const N = 8, D = { x: -9, y: 0, z: 0 }, rest = { suet_rest: 1, nettle_rest: 1, carry_done: 1, thorne_rest: 1, latch_rest: 1 };
for (let seed = 1; seed <= N; seed++) {
  const a = night({ spots: D, flags: {}, seed }), b = night({ spots: D, flags: rest, seed }); cold += a.caught; warm += b.caught; out += Object.keys(b.been).filter(r => r !== 'null').length; assert.ok(b.visits > 0, 'she still comes');
  for (const w in WINGS) for (const r of WINGS[w]) assert.ok(!b.been[r], `seed ${seed}: she was in ${r}`);
}
for (let seed = 1; seed <= 3; seed++) { const at = ANCHORS.nu_hide, q = { x: at.x, y: at.y, z: at.z }; hc += night({ spots: q, flags: {}, seed, hide: 'nu_hide', T: 150 }).hands; hw += night({ spots: q, flags: rest, seed, hide: 'nu_hide', T: 150 }).hands; }
console.log(`standing in the dining room: taken ${cold} of ${N} nights before, ${warm} after. Rooms she still walks: ${(out / N).toFixed(1)}. The hand came up ${hc} of 3 before, ${hw} after`);
assert.ok(cold >= 3); assert.equal(warm, 0); assert.ok(out / N > 1.5); assert.ok(hc > 0); assert.equal(hw, 0); console.log('wings ok');
