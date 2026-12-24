// node tests/features/resume.mjs : a night can be put down at any moment and gone on with from the last night-light, by the same party or another, to the end.
import assert from 'node:assert/strict'; import { party, STEPS, solve } from './bots.js'; import { createSim } from '../../src/sim/index.js'; import { stateAt } from '../../src/sim/chapters.js'; import { resumeState, canResume } from '../../src/sim/resume.js'; import { NIGHTLIGHTS } from '../../src/shared/mapdata.js'; import { ANCHORS } from '../../src/shared/anchors.js';
const names = ['milo', 'sage', 'dex', 'ivy'], copy = o => JSON.parse(JSON.stringify(o)), main = STEPS.filter(x => !x.side).map(x => x.id), quiet = console.warn; let bad = 0, n = 0, woke = 0; const warned = []; console.warn = (...a) => warned.push(a.map(x => x?.stack || x).join(' '));
const seen = s => { for (const p of Object.values(s.state.players)) p.seen = s.state.t; };
async function check(label, state, { build = 'same', to = 1, end = true } = {}) {
  n++; const step = state.step; try {
    warned.length = 0; const save = { state: copy(state), build: 'same' }; assert(canResume(save), 'can be resumed'); const st = await resumeState(save, build); if (build === 'same') assert.equal(warned.length, 0, 'taken as it was: ' + warned[0]); assert.deepEqual(save.state, copy(state), 'the kept night is not touched');
    assert.deepEqual(st.players, {}); assert(st.lobby); assert(!st.scene && !st.chase && !st.boss, 'nothing is going on'); assert.equal(st.night, state.night ?? state.seed);
    if (build === 'same') { for (const k of ['satchel', 'found', 'deaths', 'wipes']) assert.deepEqual(st[k], state[k], k); assert.equal(st.cp, st.flags.morning ? 'n_foyer' : state.cp); }
    const s = createSim({ state: copy(st) }); s.strict = true; for (let i = 0; i < to; i++) s.addPlayer('p' + i, { slot: i, char: names[i] }); for (let i = 0; i < 900; i++) s.step(); s.intent('p0', { t: 'start' }); const S = s.state, cp = NIGHTLIGHTS.find(l => l.id === S.cp);
    assert(!S.lobby && !S.resumed); for (const p of Object.values(S.players)) { if (S.step === 'a1_hide') { assert(S.scene?.k === 'title' && p.room === 'foyer', 'she sees them again, and then they hide'); continue; } assert.equal(p.st, 'ok'); const bed = cp.beds && ANCHORS[cp.beds[p.slot % 4]], at = bed ? { x: bed.out[0], y: bed.y, z: bed.out[1] } : cp; assert(Math.hypot(p.x - at.x, p.z - at.z) < (bed ? 0.1 : 2.6) && Math.abs(p.y - at.y) < 0.6, bed ? 'beside their own bed' : 'at the night-light'); if (cp.id === 'n_foyer') { assert.equal(p.room, 'guestroom'); woke++; } } if (state.players.p0) assert.equal(S.players.p0.stats.finds, state.players.p0.stats.finds);
    for (let i = 0; i < 160; i++) { seen(s); s.step(); s.drain(); } assert.deepEqual(s.errors, []); if (!S.scene) assert(S.objective?.text || S.step === 'a7_dawn', 'an objective');
    if (end) { const b = party(to, 9, { state: st }).play(); assert.equal(b.log.at(-1)[0], 'end'); assert(b.log[0][0] === step || build !== 'same', `began at ${b.log[0][0]}`); }
  } catch (e) { bad++; console.log('FAIL', label, step, e.stack.split('\n').slice(0, 4).join(' ')); }
}
const t0 = Date.now();
// put down in the middle of every step, and in every scene
for (const [k, seed] of [[1, 11], [3, 12]]) { const b = party(k, seed), did = {}; let sc = null; while (b.s.state.step !== 'end') { b.once(); const S = b.s.state; if (!S.cp || S.act > 7) continue; const c = did[S.step] = (did[S.step] || 0) + 1; if (S.scene && S.scene.k !== sc) { sc = S.scene.k; await check(`${k}p in scene ${sc}`, S, { to: 1 }); } else if (c === 1 || c === 9) await check(`${k}p round ${c}`, S, { to: c === 1 ? k : 2 }); } }
console.log(`${n} moments without anybody hunting, ${bad} bad, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
// put down while something is after them
for (const step of main.filter(x => /hunt|sneak|chase|boss|nettle|carry|latch|night|fold|p1|p2|p3|p4/.test(x))) for (const secs of [3, 12, 30]) {
  let st; try { st = await stateAt(step, {}, 5); } catch (e) { bad++; console.log('FAIL', step, e.message); continue; } const s = createSim({ state: st }); for (let i = 0; i < 2; i++) s.addPlayer('p' + i, { slot: i, char: names[i] }); s.intent('p0', { t: 'start' });
  for (let i = 0; i < secs * 20; i++) { seen(s); if (i % 20 === 0 && !s.state.scene) { const g = solve(s.api)[0]?.go, a = typeof g === 'string' ? s.api.anchors[g] : g; if (a) for (const p of ['p0', 'p1']) if (s.state.players[p]?.st === 'ok') s.api.tp(p, a.x, a.y ?? 0, a.z); } s.step(); s.drain(); }
  const S = s.state; await check(`${step} after ${secs} s (${[S.chase && 'chase ' + S.chase.id, S.boss && 'boss ' + S.boss.id, S.scene && 'scene ' + S.scene.k, ...Object.values(S.foes).map(f => f.kind), ...Object.values(S.players).map(p => p.st)].filter(Boolean).join(', ')})`, S);
}
// kept by another version of the game
{ const b = party(2, 21), did = new Set(); while (b.s.state.step !== 'end') { b.once(); const S = b.s.state; if (S.cp && S.act < 8 && !S.scene && !did.has(S.step) && did.add(S.step)) await check('older version', S, { build: 'newer', end: did.size % 6 === 0 }); } const S = copy((await stateAt('a3_dolls', {}, 4))); S.step = 'a3_gone'; const r = await resumeState({ state: S, build: 'x' }, 'same').catch(e => e); if (r.step !== 'a3_up') { bad++; console.log('FAIL a step that is gone', r.step ?? r); } }
if (!woke) { bad++; console.log('FAIL no night was resumed in the guest room'); }
console.warn = quiet; console.log(bad ? `${bad} of ${n} failed` : `resume ok, ${n} moments, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(bad ? 1 : 0);
