// node tests/foes/habits.mjs : the house only says what is true. Each remark must come when it is true, once, and never otherwise.
import assert from 'node:assert/strict'; import { rig, STEP, ANCHORS as A, W } from './bots.js'; import { SCRIPT } from '../../src/shared/script.js'; import { startled, knownHide, taste } from '../../src/sim/foes/habits.js';
for (const k of ['vn_hide', 'vn_lag', 'vn_first', 'vn_look']) for (const c of ['milo', 'sage', 'dex', 'ivy']) SCRIPT[`${k}_${c}`] ||= { who: 'voice', text: k }; for (const k of ['vn_dark', 'vn_jump', 'vn_still']) SCRIPT[k] ||= { who: 'voice', text: k };
const make = (n, step = 'a1_cards', nofoes = 0) => { const g = rig(n, 4), s = g.s; s.settings.nofoes = 0; s.step = step; s.cp = 'n_foyer'; for (const d of Object.values(s.doors)) { d.open = 1; d.locked = 0; } g.put(A.fo_hush_a ? { x: 0, y: 0, z: 8 } : A.c1_4); return g; };
const run = (g, secs, brain) => { for (let t = 0; t < secs; t += STEP) g.step(brain); }, said = g => g.ev.filter(e => e.t === 'say' && /^vn_/.test(e.id)), ids = g => said(g).map(e => e.id);
{ // nothing happens, nothing is said
  const g = make(2); run(g, 40, () => ({})); assert.deepEqual(ids(g).filter(i => i !== 'vn_still'), [], 'silent when nothing is true'); console.log('ok   silent'); }
{ // one stays behind, the other goes ahead
  const g = make(2); run(g, 60, b => b.i ? g.walk(b, A.pa_hide, { stop: 1.5 }) : {}); assert.ok(ids(g).includes('vn_lag_milo') || ids(g).includes('vn_first_sage'), ids(g).join()); assert.ok(!ids(g).includes('vn_lag_sage')); assert.ok(taste(g.s, g.s.players.p0) > taste(g.s, g.s.players.p1)); console.log('ok   lag', ids(g).join()); }
{ // the lamp goes out by choice
  const g = make(1); run(g, 8, () => ({})); assert.equal(ids(g).length, 0); g.bots[0].torch = false; run(g, 9, () => ({})); assert.equal(ids(g).length, 0); run(g, 3, () => ({})); assert.deepEqual(ids(g), ['vn_dark']); run(g, 200, () => ({})); assert.equal(ids(g).filter(i => i === 'vn_dark').length, 1); console.log('ok   dark'); }
{ // a fright, and a jump; a fright, and nothing
  const g = make(1); run(g, 2, () => ({})); startled(g.s); run(g, 3, () => ({})); assert.equal(ids(g).length, 0); startled(g.s); let j = 0; run(g, 1.2, b => ({ jump: j++ === 3 })); assert.deepEqual(ids(g), ['vn_jump']); console.log('ok   jump'); }
{ // the same cupboard twice
  const g = make(1); for (let i = 0; i < 2; i++) { g.put({ ...A.fo_hide, x: A.fo_hide.x - 1 }); run(g, 1, () => ({})); g.s.foes.latch = { kind: 'latch', x: A.fo_hide.x - 9, y: 0, z: A.fo_hide.z - 9, mode: 'walk', vis: 1 }; g.intent(g.bots[0], { t: 'use', id: 'core:hide:fo_hide' }); delete g.s.foes.latch; run(g, 3, () => ({})); assert.equal(g.s.players.p0.st, 'hidden'); assert.equal(knownHide(g.s, g.s.players.p0), i + 1); if (!i) assert.equal(ids(g).length, 0); g.intent(g.bots[0], { t: 'use', id: 'core:unhide' }); run(g, 1, () => ({})); } assert.deepEqual(ids(g), ['vn_hide_milo']); console.log('ok   hide'); }
console.log('habits ok');
