// node tests/foes/fights.mjs [seeds] [suet|nettle|latch|thorne|keeper|meal|hush] [-v players] : average players fight every boss.
// One process per fight and party size. Prints time, how often anyone was taken, how often everyone was, and what went wrong.
import { fork } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import assert from 'node:assert/strict';
import { rig, STEP } from './bots.js'; import { BOSSES, tear } from './brains.js'; import { createSim } from '../../src/sim/index.js';
const FIGHTS = { ...BOSSES,
  ...Object.fromEntries([['suet', 'suet_calm', s => {}], ['nettle', 'nettle_calm', s => { const z = s.puz.musicbox; z.ok = 0; z.prog[0] = 0; z.wound = 2; z.played = []; }], ['thorne', 'thorne_calm', s => { s.puz.lamps.lit[0] = 0; s.puz.lamps.prog[0] = 0; }], ['latch', 'latch_pinned', s => {}]].map(([id, calm, undo]) => ['case_' + id, { of: id, calm, undo }])) };
// The whole case: win, wait, choose wrong, fight one more stage, win again, choose right, rest.
function kase(id, n, k) {
  const C = FIGHTS[id], F = FIGHTS[C.of], g = rig(n, k), s = g.s, rest = C.of + '_rest', log = {}; for (const d of Object.values(s.doors)) d.locked = 0; Object.assign(s.flags, F.flags); s.cp = F.cp; s.step = F.step; s.act = +F.step[1]; (s.puz.case ||= {})[C.of] ||= { truth: 0, replay: 0, wrong: 0, done: 0 }; if (C.of === 'latch') s.flags.latch_met = 1; if (C.of === 'nettle') s.flags.nettle_met = 1; for (const d of F.open || []) s.doors[d].open = 1; g.put(F.start);
  const run = (until, max, brain) => { let t = 0; for (; t < max && !until(); t += STEP) g.step(brain); return t < max ? t : -1; }, play = (b, p) => F.brain(g, b, p), idle = (b, p) => (p.snag > 0 ? tear(g, b, p) : { yaw: 0 }), calm = () => !!s.flags[C.calm];
  log.fight = run(calm, 400, play); if (log.fight < 0) return { ok: 0, t: 0, downs: 0, wipes: 0, blows: 0, step: s.step, ph: 'first', prog: s.boss?.prog, seen: {} }; const c0 = s.catches.length; run(() => false, 14, idle); const still = s.catches.length === c0 && !s.boss && !!s.foes[C.of] && !s.flags[rest];
  s.puz.case[C.of].wrong = 1; delete s.flags[C.calm]; C.undo(s); log.again = run(calm, 300, play); run(() => false, 3, idle); s.puz.case[C.of].done = 1; log.rest = run(() => s.flags[rest], 40, idle); return { ok: still && log.again > 3 && log.rest > 0 ? 1 : 0, t: log.again, downs: s.catches.length, wipes: s.wipes, blows: 0, step: s.step, ph: still ? 'again ' + log.again : 'not still', prog: log.rest, seen: {} };
}
function fight(id, n, k, log) {
  if (FIGHTS[id].of) return kase(id, n, k);
  const F = FIGHTS[id], g = rig(n, k), s = g.s; for (const d of Object.values(s.doors)) d.locked = 0; Object.assign(s.flags, F.flags); s.cp = F.cp; s.step = F.step; s.stepT = 0; s.act = +F.step[1]; for (const d of F.open || []) s.doors[d].open = 1; g.put(F.start); if (F.quit) g.quit = 1; const o = { t: 0, downs: 0, wipes: 0, blows: 0, ok: 0, trap: [] }; let t = 0; const seen = {};
  for (; t < (F.limit || 300) && !F.done(s); t += STEP) { g.step((b, p) => F.brain(g, b, p)); if (Math.round(t * 20) === 700) { const c = JSON.stringify(s, (k, v) => { assert(typeof v !== 'number' || Number.isFinite(v) || k === 'pokeT', 'bad number in ' + k); return v; }); createSim({ state: JSON.parse(c) }).step(STEP); for (const f of Object.values(s.foes)) for (const q of ['x', 'y', 'z', 'yaw']) assert(Number.isFinite(f[q]), id + ' ' + f.kind + ' ' + q); }
    if (log && Math.round(t * 20) % 20 === 0) console.log(t.toFixed(0), s.step, 'ph', s.boss?.ph, 'prog', +(s.boss?.prog ?? 0).toFixed?.(2), Object.entries(s.foes).filter(([, f]) => f.vis && !f.fake && f.kind !== 'beast').map(([, f]) => `${f.kind}/${f.mode} ${f.x.toFixed(1)},${f.z.toFixed(1)}`).slice(0, 5).join(' '), '|', Object.values(s.players).map(p => `${p.st}${p.snag > 0 ? '*' : ''} ${p.x.toFixed(1)},${p.z.toFixed(1)}${p.hold ? ' [' + p.hold.id + ']' : ''}`).join(' ')); }
  for (const e of g.ev) if (e.t === 'scare') { seen[e.k] = (seen[e.k] || 0) + 1; if (e.k === 'hit') o.blows++; } return { ...o, t, downs: s.catches.length, wipes: s.wipes, ok: F.done(s) ? 1 : 0, seen, step: s.step, prog: s.boss?.prog, ph: s.boss?.ph, hunts: s.hunts || 0 };
}
const args = process.argv.slice(2), SEEDS = +args[0] || 6, only = args.find(a => FIGHTS[a]);
if (process.send) { const [id, n] = args.slice(-2), r = []; for (let k = 1; k <= SEEDS; k++) { try { r.push(fight(id, +n, k)); } catch (e) { r.push({ err: e.stack.split('\n').slice(0, 3).join(' | ') }); } } process.send(r); }
else if (args.includes('-v')) console.log(fight(only, +args.at(-1) || 1, SEEDS, true));
else {
  const list = Object.keys(FIGHTS).filter(id => !only || id === only).flatMap(id => [1, 2, 4].map(n => [id, n])); let bad = 0, run = 0, next = 0; const out = [];
  await new Promise(end => { const go = () => { if (out.length === list.length) return end(); while (run < 4 && next < list.length) { const [id, n] = list[next++]; run++; fork(fileURLToPath(import.meta.url), [String(SEEDS), id, String(n)]).on('message', r => { run--; out.push([id, n, r]); go(); }); } }; go(); });
  out.sort((a, b) => list.findIndex(q => q[0] === a[0] && q[1] === a[1]) - list.findIndex(q => q[0] === b[0] && q[1] === b[1]));
  for (const [id, n, all] of out) { const r = all.filter(q => !q.err), avg = k => r.reduce((a, q) => a + q[k], 0) / Math.max(1, r.length), won = r.filter(q => q.ok); for (const q of all) if (q.err) { console.log('  CRASH', q.err); bad++; } const S = {}; for (const q of r) for (const k in q.seen) S[k] = (S[k] || 0) + q.seen[k];
    console.log(`${id.padEnd(6)} ${n}p  won ${won.length}/${all.length}  time ${(won.reduce((a, q) => a + q.t, 0) / Math.max(1, won.length)).toFixed(0)} s  taken ${avg('downs').toFixed(1)}  wipes ${avg('wipes').toFixed(1)}  hits ${avg('blows').toFixed(1)}${id === 'hush' ? '  hunts ' + avg('hunts').toFixed(1) : ''}${won.length < r.length ? '  stuck at ' + r.filter(q => !q.ok).map(q => `${q.step}/${q.ph}/${q.prog}`).join(' ') : ''}  ${Object.entries(S).filter(([k]) => k !== 'hit').map(([k, c]) => k + ' ' + (c / r.length).toFixed(1)).join(', ')}`); if (won.length < r.length) bad++; }
  process.exit(bad ? 1 : 0);
}
