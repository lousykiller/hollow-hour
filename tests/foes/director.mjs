// node tests/foes/director.mjs : rooms only change while nobody is in them; the texts are few, true, and each goes to one player.
import assert from 'node:assert/strict'; import { rig, STEP } from './bots.js'; import { DIR } from '../../src/sim/foes/director.js'; import { roomOf } from '../../src/sim/foes/util.js';
const make = (n, step) => { const g = rig(n, 5), s = g.s; s.step = step; s.cp = 'n_west'; s.flags.power_on = 1; for (const d of Object.values(s.doors)) { d.open = 1; d.locked = 0; } g.put({ x: 0, y: 0, z: 8 }); return g; };
const run = (g, max, brain, each) => { for (let t = 0; t < max; t += STEP) { g.step(brain); each?.(); } };
const texts = g => g.ev.filter(e => e.t === 'text');
{ const g = make(2, 'a2_x'), s = g.s; let last = {}, n = 0, t = 0;
  run(g, 260, b => { const to = Math.floor(t / 37) % 2 ? { x: -15, y: 0, z: 12 } : { x: 0, y: 0, z: 8 }; return g.walk(b, to, { stop: 1 }); }, () => { t += STEP; for (const r in s.shift) if (s.shift[r] !== (last[r] || 0)) { n++; assert.equal(s.shift[r], (last[r] || 0) + 1); for (const p of Object.values(s.players)) assert.notEqual(roomOf(g.sim.api, p), r, 'nobody inside ' + r); } last = { ...s.shift }; });
  assert.ok(n >= 2 && Object.keys(s.shift).length >= 2, "rooms change: " + JSON.stringify(s.shift)); assert.equal(texts(g).length, 0, 'no texts before act 3'); console.log('ok   rooms', n, JSON.stringify(s.shift)); }
{ const g = make(3, 'a3_x'), s = g.s; s.flags.wren_found = 1; run(g, 900, () => ({})); const T = texts(g); assert.ok(T.length >= 1 && T.length <= DIR.texts, 'count ' + T.length);
  assert.equal(new Set(T.map(e => e.id)).size, T.length); assert.equal(new Set(T.map(e => e.to)).size, T.length, 'one each'); for (const e of T) assert.ok(s.players[e.to]); assert.ok(!T.some(e => e.id === 'tx_wren_4'), 'not true yet in act 3');
  if (!s.catches.some(c => c.by === 'hush')) assert.ok(!T.some(e => e.id === 'tx_wren_3'), 'she did not put anyone to bed'); JSON.parse(JSON.stringify(s)); console.log('ok   texts', T.map(e => e.id + '>' + e.to).join(' ')); }
{ const g = make(2, 'a3_x'); run(g, 300, () => ({})); const f = g.s.flags.wren_found || g.s.npcs.wren; if (!f) assert.equal(texts(g).length, 0); console.log('ok   none before Wren is found'); }
console.log('director ok');
