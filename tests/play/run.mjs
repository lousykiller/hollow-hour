// node tests/play/run.mjs [-n players] [-s seed] [-v] [-drop] [-w: choose wrong first in every case] [-simple: hold buttons, no turning or pulling] [-t wallSeconds]   : the whole story on foot, with the real monsters.
// Average players: real mover, real prompts, late reactions, thinking time. How they think is in crew.js.
// With no -n it runs 1, 2 and 4 players side by side. Prints minutes per act, naps, wipes, and where a run gets stuck.
import { fork } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { rig, STEP } from '../foes/bots.js'; import { crew } from './crew.js'; import { solve } from '../../src/sim/quest.js';
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i < 0 ? d : A[i + 1]; };
const WRONG = A.includes('-w');
const CLEAN = q => q;
const V = A.includes('-v'), WALL = +arg('-t', 55) * 1000;

export function play(n, seed, o = {}) {
  const g = Object.assign(rig(n, seed, 0.6), { hands: !A.includes('-simple') }), t0 = Date.now(), R = g.R; let last = '', stepAt = 0, drops = 0;
  let s = g.s, dropAt = 60 + R() * 60, back = null;
  for (const id in s.doors) if (s.doors[id].locked) s.doors[id].open = 0; const res = { n, seed, naps: 0, wipes: 0, acts: {}, chases: {} };
  const team = crew(g, { wrong: WRONG }), brain = team.brain;
  while (s.step !== 'end') {
    if (s.step !== last) { if (V) console.log((s.t / 60).toFixed(1).padStart(5), s.step, 'naps', s.catches.length, 'wipes', s.wipes); last = s.step; stepAt = s.t; }
    const act = s.act; res.acts[act] = (res.acts[act] || 0) + STEP; if (s.chase) res.chases[s.chase.id] = (res.chases[s.chase.id] || 0) + STEP;
    team.tick();
    if (o.drop) { // phones die: somebody leaves for a while, and every other time it was the host's phone
      if (!back && s.t > dropAt && !s.scene) { const b = g.bots[Math.floor(R() * n)]; back = { b, at: s.t + 15 + R() * 40 }; g.sim.removePlayer(b.pid); if (++drops % 2 || n === 1) { g.swap(CLEAN); s = g.s; team.reset(); } }
      else if (back && s.t > back.at) { const { b } = back; g.sim.addPlayer(b.pid, { slot: b.i, char: b.m.char || ['milo', 'sage', 'dex', 'ivy'][b.i], name: 'Bot' }); const p = s.players[b.pid]; b.m.teleport(p); b.path = null; back = null; dropAt = s.t + 60 + R() * 90; } }
    g.step(brain);
    if (s.t - stepAt > (o.limit || 420)) { res.stuck = s.step; res.where = { solve: solve(g.sim.api).slice(0, 3), pl: Object.values(s.players).map(p => [p.st, p.room, +p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1), p.hold?.id || '', p.hide ? 'hid' : '']), foes: Object.entries(s.foes).filter(([, f]) => f.vis).map(([k, f]) => `${k}/${f.mode}@${f.x.toFixed(1)},${f.z.toFixed(1)}`).slice(0, 6), boss: s.boss && { ph: s.boss.ph, prog: s.boss.prog, t: Math.round(s.boss.t) }, chase: s.chase?.ph, pr: g.prompts(g.bots[0]).map(x => x.id).slice(0, 6), scene: s.scene?.k }; break; }
    if (Date.now() - t0 > WALL) { res.stuck = s.step; res.where = 'out of wall time'; break; }
  }
  res.naps = s.catches.length; res.wipes = s.wipes; res.min = +(s.t / 60).toFixed(1); res.wall = Math.round((Date.now() - t0) / 1000); for (const k in res.acts) res.acts[k] = +(res.acts[k] / 60).toFixed(1); for (const k in res.chases) res.chases[k] = Math.round(res.chases[k]); res.ending = s.flags.ending; if (o.drop) res.drops = drops; return res;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const show = r => console.log(`${r.stuck ? 'STUCK ' : 'DONE  '} ${r.n}p seed ${r.seed}  ${r.min} min (ran ${r.wall}s)  naps ${r.naps} wipes ${r.wipes}  acts ${JSON.stringify(r.acts)}  chases ${JSON.stringify(r.chases)}  ${r.ending || ''}${r.drops ? '  left and came back ' + r.drops + ' times' : ''}${r.stuck ? '\n   at ' + r.stuck + ' ' + JSON.stringify(r.where) : ''}`);
  if (arg('-n')) { const r = play(+arg('-n'), +arg('-s', 1), { drop: A.includes('-drop') }); if (process.send) process.send(r); else show(r); if (r.stuck) process.exitCode = 1; }
  else for (const p of [1, 2, 4].map(n => new Promise(ok => fork(fileURLToPath(import.meta.url), ['-n', n, '-s', arg('-s', 1), '-t', arg('-t', 55), ...(A.includes('-drop') ? ['-drop'] : []), ...(WRONG ? ['-w'] : [])]).on('message', ok)))) { const r = await p; show(r); if (r.stuck) process.exitCode = 1; }
}
