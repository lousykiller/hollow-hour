// node tests/features/chapters.mjs : every chapter in the test list starts where it says, with what you would be carrying, and can be played to the end from there.
import assert from 'node:assert/strict'; import { chapterState, CHAPTERS } from '../../src/sim/chapters.js'; import { party, STEPS } from './bots.js'; import { createSim } from '../../src/sim/index.js';
const names = ['milo', 'sage', 'dex', 'ivy']; let bad = 0;
const begin = (st, n, k) => { const s = createSim({ seed: 3, state: st, settings: { lobby: 1, chapter: k } }); s.strict = true; for (let i = 0; i < n; i++) s.addPlayer('q' + i, { slot: i, char: names[i] }); return s; };
for (const c of CHAPTERS) for (const n of [1, 3]) try {
  const t0 = performance.now(), st = await chapterState(c.k, {}, 40 + n), ms = Math.round(performance.now() - t0); assert(!/"p0"/.test(JSON.stringify(st)), 'the made-up player is still in there');
  // with everything that hunts you, standing still for a while: the right place, awake, an objective, and no errors
  const s = begin(st && structuredClone(st), n, c.k); s.step(); assert(s.state.lobby, 'waits in the lobby'); for (let i = 0; i < 2400; i++) s.step(); // two minutes of choosing characters
  s.intent('q0', { t: 'start' }); const ev = []; for (let i = 0; i < 60; i++) { for (const p of Object.values(s.state.players)) p.seen = s.state.t; s.step(); ev.push(...s.drain()); }
  const S = s.state; assert.equal(S.step, c.step); assert.equal(S.act, c.act); assert(!S.lobby); if (c.k === 'a1') { assert.equal(S.scene?.k, 'title', 'chapter one opens with the clock'); s.api.endScene(); s.step(); }
  if (c.act) { assert(!S.scene, 'no scene'); assert(S.objective?.text, 'an objective'); assert(Object.values(S.players).every(p => p.st === 'ok'), 'everyone awake'); }
  assert.equal(new Set(Object.values(S.players).map(p => p.room)).size, 1); const room = S.players.q0.room; for (let i = 0; i < 600; i++) { for (const p of Object.values(S.players)) p.seen = S.t; s.step(); } assert.deepEqual(s.errors, []);
  // and on to the end, by the quest's own answers
  const b = party(n, 40 + n, { state: st || undefined }).play(); const from = STEPS.filter(x => !x.side).map(x => x.id); assert.deepEqual(b.log.map(l => l[0]), from.slice(from.indexOf(c.step)), 'steps out of order');
  console.log('ok  ', c.k, n + 'p', c.step.padEnd(9), room.padEnd(9), `built in ${ms} ms`, 'foes after 30 s:', Object.values(S.foes).map(f => f.kind).join(' ') || '-', '|', S.satchel.join(' '));
} catch (e) { bad++; console.log('FAIL', c.k, n + 'p', e.stack.split('\n').slice(0, 3).join(' ')); }
console.log(bad ? bad + ' failed' : 'all chapters ok'); process.exit(bad ? 1 : 0);
