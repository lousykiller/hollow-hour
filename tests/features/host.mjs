// node tests/features/host.mjs : the ghost by the lamp. Whole nights with one to four players: where he is lit, that he is never lit in a chase, a cutscene
// or near anything that hunts, that he never moves while lit, that the welcome has him in the hall, that act 4 on has only his voice, and that a jump to any chapter works.
import assert from 'node:assert/strict'; import { party, STEPS, W } from './bots.js'; import { chapterState } from '../../src/sim/chapters.js'; import { createSim } from '../../src/sim/index.js'; import { SPOTS, HOST, SINK } from '../../src/sim/features/host.js';
const show = process.argv.includes('-v'); let runs = 0; const seen = {}, bodies = {};
function watch(b, tag) {
  const s = b.s.state, tick = b.tick.bind(b); let was = null, last = 0, from = s.t, late = 0; // he notices a chase or the opening door one tick later
  const look = () => { const n = s.npcs.host, on = n && !n.off ? n : null;
    late = on && (s.scene || s.chase || s.boss || ['come', 'look', 'near', 'fly'].includes(s.visit?.ph)) ? late + 1 : 0;
    if (on) { assert(late < 3, `${tag}: lit in a scene, a chase or her visit, ${s.step}`); assert(s.act >= 1 && s.act <= 3, `${tag}: lit in act ${s.act}`);
      for (const [id, f] of Object.entries(s.foes)) assert(f._visit || f.vis === 0 || f.x === undefined || s.flags[(f.kind || id) + '_rest'] || Math.hypot(f.x - n.x, f.z - n.z) >= HOST.hunt - 1 || Math.abs((f.y || 0) - n.y) >= 3, `${tag}: ${id} can see him in ${s.step}`);
      const at = [n.x, n.z]; if (!was) { assert(s.t - last > 0.9, `${tag}: back too soon`); from = s.t; const r = W.roomAt(n.x, n.y + 0.3, n.z); assert(SPOTS[r]?.some(q => q[0] === n.x && q[1] === n.z), `${tag}: not one of his places, ${r}`); if (show) console.log(tag, s.step.padEnd(9), r.padEnd(8), n.stage, s.voice?.id); (bodies[s.step] ||= new Set()).add(r + ':' + n.stage); } else assert.deepEqual(at, was, `${tag}: he walked`); was = at; }
    else if (was) { was = null; last = s.t; (seen[s.step] ||= []).push(+(s.t - from).toFixed(1)); } };
  b.tick = (...a) => { const r = tick(...a); look(); return r; }; return b;
}
for (const n of [1, 2, 3, 4]) for (const seed of [3, 8]) { const b = watch(party(n, seed * 31 + n), `${n}p/${seed}`); b.play(); assert.equal(b.s.state.step, 'end'); assert(!b.s.state.npcs.host); assert.deepEqual(b.s.errors, []); runs++; }
// The welcome at a walking pace, with her in it: lit for the bow, listening while he warns them, dark before the door opens, back when she has gone.
for (const n of [1, 4]) {
  const b = watch(party(n, 60 + n, { foes: 1 }), `slow ${n}p`), s = b.s.state; b.play('a1_hide'); while (s.scene) b.tick(); const log = [], note = k => { if (log.at(-1)?.[1] !== k) log.push([+(s.t - t0).toFixed(1), k]); }, t0 = s.t, lit = () => s.npcs.host && !s.npcs.host.off;
  for (const p of b.live()) b.s.api.tp(p, -0.5 + +p[1] * 0.4, 0, 9, 0);
  const dim = []; for (let i = 0; i < 2600 && s.step !== 'a1_cards'; i++) { b.tick(); if (lit() && s.voice.id === SINK.line) dim.push([+(s.t - s.voice.at).toFixed(1), s.npcs.host.glow]); note(`${s.step}${s.visit ? ':' + s.visit.ph : ''} ${lit() ? s.npcs.host.mode + (s.npcs.host.look ? ' looks' : '') : 'dark'}`); if (s.step === 'a1_plan' && s.stepT > 32 && s.puz.items.floor_plan) b.act('p0', { go: 'fo_plan', use: 'items:floor_plan' }); }
  assert(dim.some(d => d[1] === 1 && d[0] > 0 && d[0] < 2.6) && dim.some(d => d[1] < 0.5) && dim.at(-1)[1] === 1, 'his lamp sinks for her name, and comes back: ' + JSON.stringify(dim.slice(0, 3)));
  const has = k => log.some(l => l[1] === k); if (show) console.log(log.map(l => l.join(' ')).join('\n'));
  for (const k of ['a1_hide:warn dark', 'a1_hide:come dark', 'a1_hide:look dark', 'a1_hide:gone dark', 'a1_hide:gone idle', 'a1_plan idle', 'a1_plan idle looks']) assert(has(k), `slow ${n}p: missing "${k}" in ${JSON.stringify(log)}`);
  for (let i = 0; i < 300; i++) b.tick(); assert(lit(), 'still in the hall while they are'); for (const p of b.live()) b.s.api.tp(p, -10, 0, 1.5, 0); const r = []; for (let i = 0; i < 700; i++) { b.tick(); if (lit()) r.push(W.roomAt(s.npcs.host.x, 0.3, s.npcs.host.z)); } assert(r.includes('dining') && !lit(), 'a word at the table, then gone');
}
{ const b = watch(party(2, 12), 'after Suet'), s = b.s.state; b.play('a3_up'); while (s.scene) b.tick(); for (const p of b.live()) b.s.api.tp(p, -13, 0, -13, 0); const at = []; for (let i = 0; i < 1300; i++) { b.tick(); const h = s.npcs.host; if (h && !h.off) at.push(h.stage + ' ' + s.voice.id); } const all = [...new Set(at)]; if (show) console.log('after Suet', all.join(', '), at.length / 20 + ' s'); assert(all.includes('gutter a2_voice_after') && all.includes('gutter host_fade_1') && !s.npcs.host); }
// Started from the chapter list: he is where that part of the story has him, and there is nothing left over from before.
for (const [k, room, stage, to] of [['a1', 'foyer', 'whole', [0, 0, 8]], ['a2', 'kitchen', 'whole', [-13, 0, -11]], ['a3', 'servstair', 'outline', [-8.25, 0, -20.5]], ['a4', null, null, [-9, 5, 5]], ['a5'], ['a6']]) for (const n of [1, 4]) {
  const st = await chapterState(k, { nofoes: 1 }, 70 + n), q = createSim({ seed: 3, state: st, settings: { lobby: 1, chapter: k } }); q.strict = true; for (let i = 0; i < n; i++) q.addPlayer('q' + i, { slot: i, char: 'ivy' }); q.intent('q0', { t: 'start' }); q.state.settings.nofoes = 1;
  const at = new Set(); for (let i = 0; i < (k === 'a1' ? 2400 : 900); i++) { // chapter one opens with the clock and the title scene
    for (const p of Object.values(q.state.players)) p.seen = q.state.t; if (i === 60 && to) for (const p in q.state.players) q.api.tp(p, ...to, 0); q.step(); q.state.foes = {}; const h = q.state.npcs.host; if (h && !h.off) at.add(W.roomAt(h.x, h.y + 0.3, h.z) + ':' + h.stage); }
  if (show) console.log('chapter', k, n + 'p', [...at].join(' ') || 'dark', q.state.step); if (room) assert(at.has(room + ':' + stage), `chapter ${k}: ${[...at]}`); else assert(!at.size, `chapter ${k}: lit`); assert.deepEqual(q.errors, []);
}
for (const k of ['a1_plan', 'a1_cards']) assert([...(bodies[k] || [])].some(x => x === 'foyer:whole'), 'nobody in the hall in ' + k);
console.log('lit in', Object.fromEntries(Object.entries(bodies).map(([k, v]) => [k, [...v].join(' ')]))); console.log('for (s)', Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, v.slice(0, 6).join(' ')])));
console.log(runs + ' nights, host ok');
