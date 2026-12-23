// node tests/foes/understudy.mjs : the copy comes only for those who cannot see the real one, says only what was said, and leaves when found out.
import assert from 'node:assert/strict'; import { rig, STEP } from './bots.js';
const make = n => { const g = rig(n, 5), s = g.s; s.step = 'a3_keys'; s.cp = 'n_west'; s.flags.power_on = 1; for (const d of Object.values(s.doors)) { d.open = 1; d.locked = 0; } g.put({ x: 0, y: 0, z: 8 }); return g; };
const run = (g, max, brain, until) => { let t = 0; for (; t < max && !until?.(); t += STEP) g.step(brain); return t; };
{ const g = make(3), s = g.s; g.sim.api.emit; s.under = { n: 0, cd: 1, apart: {} }; run(g, 2, () => ({})); g.intent(g.bots[2], { t: 'say', k: 'here' });
  const away = b => b.i === 2 ? g.walk(b, { x: -15, y: 0, z: 12 }, { stop: 1 }) : {}; run(g, 60, away, () => s.foes.understudy); const f = s.foes.understudy; assert.ok(f, 'it comes'); assert.equal(f.who, 'p2'); assert.ok(!f.only.includes('p2')); console.log('ok   comes', f.x.toFixed(1), f.z.toFixed(1), f.only.join());
  run(g, 24, away); const w = g.ev.filter(e => e.us || e.id === 'us_voice_count'); assert.ok(w.every(e => e.to && e.to !== 'p2')); assert.ok(w.some(e => e.k === 'here')); assert.ok(w.some(e => e.id === 'us_voice_count')); console.log('ok   says', w.map(e => e.k || e.id).join());
  run(g, 40, b => b.i === 2 ? g.walk(b, { x: 0, y: 0, z: 8 }, { stop: 1 }) : {}, () => !s.foes.understudy); assert.ok(!s.foes.understudy, 'gone when the real one is back'); assert.ok(g.ev.some(e => e.k === 'understudy_up')); console.log('ok   drawn up');
  s.under.cd = 0; run(g, 20, () => ({})); assert.ok(!s.foes.understudy, 'never with everybody together'); console.log('ok   not together'); JSON.parse(JSON.stringify(s)); }
{ const g = make(1), s = g.s, me = s.players.p0; s.under = { n: 0, cd: 1, apart: {} }; run(g, 30, () => ({}), () => s.foes.understudy); const f = s.foes.understudy; assert.ok(f, 'alone, it comes from the gate'); assert.notEqual(f.char, me.char); assert.deepEqual(f.only, ['p0']);
  run(g, 9, (b, p) => ({ yaw: g.face(b, f) })); assert.ok(g.ev.some(e => e.id === 'in_gate' && e.who === f.char)); assert.ok(g.ev.some(e => e.id === 'us_outside')); JSON.parse(JSON.stringify(s));
  run(g, 20, b => g.walk(b, f), () => !s.foes.understudy); assert.ok(!s.foes.understudy, 'touch it and it is drawn up'); assert.ok(g.ev.some(e => e.k === 'understudy_up')); console.log('ok   alone', f.char); }
console.log('understudy ok');
