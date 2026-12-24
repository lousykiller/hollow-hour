// node tests/features/ears.mjs : the hearing lesson in act 1. Parties of one to four who creep, stomp about or do as they like: it always ends, nobody is hurt, the host is only pleased when they
// did creep, the humming stops when somebody walks and goes on when they creep, and she is never gone in the middle of listening. A jump to a later chapter has none of it.
import assert from 'node:assert/strict'; import { rig, W } from '../foes/bots.js'; import { EARLESSON } from '../../src/sim/features/ears.js'; import { earshot } from '../../src/shared/hearing.js'; import { stateAt } from '../../src/sim/chapters.js';
const start = JSON.stringify(await stateAt('a1_cards', {}, 4)); let n0 = 0;
for (const n of [1, 2, 4]) for (const how of ['creep', 'stomp', 'learn', 'one']) {
  if (how === 'one' && n === 1) continue; const g = rig(n, n * 7), s = g.s; const from = JSON.parse(start); Object.assign(s, { step: 'a1_cards', act: 1, stepT: 0, scene: null, cp: 'n_foyer', lobby: 0 }); s.flags = { ...from.flags }; delete s.flags.lesson_ears; s.puz.later = []; s.puz.plan.got = 1; s.puz.plan.rooms = { foyer: 1 };
  g.put({ x: 0, y: 0, z: 9 }, 0.8); const out = { stops: 0, hums: 0, heard: 0, start: 0, end: 0 }; let was = null, mode = null;
  for (let t = 0; t < 90; t += 0.05) {
    g.step((b, p) => { const e = s.ears, turn = Math.floor(t / 1.7 + b.i) % 4, yaw = turn * Math.PI / 2, sneak = how === 'creep' || how === 'learn' && (e?.ph === 'try' && e.t > 4) || how === 'one' && b.i > 0; return e || t > 2 ? { mx: 0, mz: 1, yaw, sneak } : {}; });
    const e = s.ears; if (e && !out.start) out.start = t; if (e) { if (e.she.mode !== mode) { if (mode === 'glide') out.stops++; if (mode === 'listen') out.hums++; mode = e.she.mode; } for (const b of g.bots) if ((e.she.sus[b.pid] || 0) > 0.5) assert(earshot(s, b.pid, 0).sus > 0.5, 'the ear shows it'); }
    if (was && !e) { out.end = t; assert(was === 'glide', 'she left in the middle of listening'); break; } was = e?.she.mode;
  }
  g.step(() => ({})); const said = g.ev.filter(e => e.t === 'say').map(e => e.id), done = said.includes('host_ears_done'); out.heard = Object.values(s.players).filter(p => p.heard?.k === 'hush').length;
  assert(said.includes('host_ears') && s.flags.lesson_ears && out.end, `${n}p ${how}: it plays and ends ` + JSON.stringify(out)); assert(!s.catches.length && !s.foes.hush); assert(out.end - out.start < 60, 'over in a minute');
  if (how === 'creep') assert(done && !out.stops && !out.heard); if (how === 'learn') assert(done && out.stops && out.heard); if (how === 'stomp' || how === 'one') assert(!done && out.stops, 'he never lies'); 
  for (let i = 0; i < 200; i++) g.step(() => ({})); assert(!s.ears, 'once'); console.log(`ok  ${n}p ${how.padEnd(6)}`, JSON.stringify(out), said.join(' ')); n0++;
}
for (const st of ['a2_sneak', 'a3_up']) { const s = await stateAt(st, {}, 3); assert(!s.ears); }
console.log(n0, 'parties, ears ok');
