// node tests/foes/chases.mjs [seeds] [c1|c2|c3|c4|c5] : average players run every authored chase, one to four of them, one process per chase and party
// size. Prints how often someone is caught on the first try, how often everyone is, and how long it takes.
import { fork } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { rig, runner, FUMBLE, STEP, ANCHORS } from './bots.js'; import { CHASES } from '../../src/shared/foes.js'; import { BOSSES } from './brains.js'; import { MAZE } from '../../src/shared/mapdata.js';
const args = process.argv.slice(2), verbose = args.includes('-v'), SEEDS = +args[0] || 12, only = args.find(a => /^c\d$/.test(a)), LIMIT = 240;
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, med = a => a.sort((x, y) => x - y)[a.length >> 1] || 0;

// first grabs, second grabs, how many a friend ended, how many went down and how many were got up again
const count = (g, out) => { const e = g.ev; out.g1 = e.filter(q => q.t === 'grab' && q.n === 1).length; out.g2 = e.filter(q => q.t === 'grab' && q.n > 1).length; out.saved = e.filter(q => q.t === 'free' && q.by).length; out.down = e.filter(q => q.t === 'caught').length; out.up = e.filter(q => q.t === 'woke' && q.by).length; out.held = e.filter(q => q.t === 'grab' && q.n === 1).map(q => { const z = e.find(x => x.t === 'free' && x.pid === q.pid && x.at > q.at); return z && z.at - q.at < 3.1 ? z.at - q.at : 3; }); };

// c5 has no route: the lanterns are out, and Thorne is between you and them until all four burn. Legs are how many burn.
function maze(n, k) {
  const F = BOSSES.thorne, g = rig(n, k), s = g.s; for (const d of Object.values(s.doors)) d.locked = 0; Object.assign(s.flags, F.flags, { thorne_met: 1 }); s.cp = F.cp; s.step = 'a4_chase'; s.stepT = 0; s.act = 4; g.put(ANCHORS.mz_sundial);
  for (const b of g.bots.slice(1)) if (g.R() < 0.6) { const q = MAZE.cell(3 + Math.floor(g.R() * 7), 3 + Math.floor(g.R() * 7)); g.sim.api.tp(b.pid, q.x, 0, q.z, 0); } // one lifts the key, the others are wherever they were looking
  g.flush();
  const out = { first: 0, total: 0, at: [], gaps: [] }; let nc = 0, w = 0, lit = 0; for (let t = 0; t < LIMIT && !F.done(s); t += STEP) { g.step((b, p) => F.brain(g, b, p)); const c = s.chase; if (c?.ph === 'run') { out.total += STEP; if (c.gap < 90) out.gaps.push(c.gap); } if (s.catches.length > nc) { if (s.wipes <= 1) out.first = 1; nc = s.catches.length; out.at.push(lit); } lit = s.boss?.prog ?? lit; w = s.wipes; }
  out.torn = g.ev.some(e => e.t === 'scare' && e.slip) ? 1 : 0; count(g, out); out.wiped = w ? 1 : 0; out.tries = 1 + w; out.done = F.done(s) ? 1 : 0; out.run = w ? null : out.total; out.gap = med(out.gaps); delete out.gaps; return out;
}
function trial(id, n, k, log) {
  if (id === 'c5') return maze(n, k);
  const C = CHASES[id], g = rig(n, k), s = g.s; s.cp = { c1: 'n_foyer', c2: 'n_kitchen', c3: 'n_west', c4: 'n_workshop' }[id]; s.step = C.step;
  for (const d of ['d_pardin', 'd_parlor', 'd_dining', 'd_nurpip', 'd_nursery', 'd_piproom', 'd_westhall', 'd_clock']) s.doors[d].open = 1; for (const d of Object.values(s.doors)) d.locked = 0; if (id === 'c1') s.doors.d_kitchen.locked = 'kitchen_key';
  g.put(ANCHORS[C.start]); const out = { first: 0, wiped: 0, tries: 1, run: 0, total: 0, at: [], gaps: [], done: 0 }; let nc = 0, lc = null, key = 0, on = false, t = 0, t0 = null;
  const pts = C.route.map(a => ANCHORS[a]); if (id === 'c1') pts[pts.length - 1] = { ...pts[pts.length - 1], z: -6.9 }; // the key hold is worked from in front of the door
  const run = runner(g, pts, { atEnd(b, p) { on = true; if (id === 'c4' && !p.hold) g.intent(b, { t: 'hold', id: 'chase:gate', on: true }); } });
  const brain = (b, p) => { const w = s.npcs.wren, c = s.chase;
    if (id === 'c3' && n > 1 && w && !w.on && (!c || c.ph === 'run' && Object.values(s.players).every(o => o === p || o.st !== 'ok' || g.dist(o, w) >= g.dist(p, w)))) { if (g.dist(w, p) < 1.6) { if (!p.hold) g.intent(b, { t: 'hold', id: 'chase:carry', on: true }); return {}; } return g.walk(b, w, { sprint: !!c }); }
    return c ? run(b, p) : g.walk(b, ANCHORS[C.start], { stop: 1 }); };
  for (; t < LIMIT && !s.flags[C.done]; t += STEP) { on = false; g.step(brain); const c = s.chase; if (c?.ph === 'run') { out.total += STEP; if (t0 === null) t0 = s.t; if (c.gap < 90) out.gaps.push(c.gap); } if (!on || !c) key = c ? key : 0; else if ((key += STEP) >= (n > 1 ? 3.8 : 2.9) + FUMBLE) s.flags.kitchen_open = 1;
    if (s.catches.length && s.wipes <= 1) out.first = 1; if (s.catches.length > nc) { nc = s.catches.length; if (lc) out.at.push(lc); } lc = c?.ph === 'run' ? c.leg : lc; if (log && Math.round(t * 20) % 20 === 0) console.log(t.toFixed(0), c?.ph || '-', 'leg', c?.leg, 'gap', c?.gap?.toFixed(1), Object.values(s.foes).filter(f => f.vis).map(f => `${f.kind}/${f.mode} ${f.x.toFixed(1)},${f.y.toFixed(1)},${f.z.toFixed(1)}`).join(' '), '|', Object.values(s.players).map(p => `${p.st} ${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`).join(' ')); }
  out.torn = g.ev.some(e => e.t === 'scare' && e.slip) ? 1 : 0; count(g, out); out.wiped = s.wipes ? 1 : 0; out.tries = 1 + s.wipes; out.done = s.flags[C.done] ? 1 : 0; out.run = out.wiped ? null : s.t - t0; out.gap = med(out.gaps); delete out.gaps; return out;
}
if (process.send) { const [id, n] = args.slice(-2); const r = []; for (let k = 1; k <= SEEDS; k++) r.push(trial(id, +n, k)); process.send(r); }
else if (verbose) trial(only, +args.at(-1) || 1, SEEDS, true);
else {
  const jobs = [...Object.keys(CHASES), 'c5'].filter(id => !only || id === only).flatMap(id => [1, 2, 3, 4].map(n => new Promise(ok => fork(fileURLToPath(import.meta.url), [String(SEEDS), id, String(n)]).on('message', r => ok([id, n, r]))))); let bad = 0;
  for (const j of jobs) { const [id, n, r] = await j, pc = v => (100 * avg(v)).toFixed(0).padStart(3) + '%', runs = r.filter(q => q.run).map(q => q.run); if (r.some(q => !q.done)) bad++;
    console.log(`${id} ${n}p  caught ${pc(r.map(q => q.first))}  tore loose ${pc(r.map(q => q.torn))}  either ${pc(r.map(q => q.first || q.torn ? 1 : 0))}  wiped ${pc(r.map(q => q.wiped))}  3+ tries ${pc(r.map(q => q.tries >= 3 ? 1 : 0))}  a game: grab ${avg(r.map(q => q.g1)).toFixed(1)} (${avg(r.flatMap(q => q.held)).toFixed(1)} s) second ${avg(r.map(q => q.g2)).toFixed(1)} saved ${avg(r.map(q => q.saved)).toFixed(1)} down ${avg(r.map(q => q.down)).toFixed(1)} up ${avg(r.map(q => q.up)).toFixed(1)}  clean run ${avg(runs).toFixed(0)} s  running in all ${avg(r.map(q => q.total)).toFixed(0)} s  gap ${avg(r.map(q => q.gap)).toFixed(1)} m  unfinished ${r.filter(q => !q.done).length}  legs ${Object.entries(r.flatMap(q => q.at).reduce((a, l) => (a[l] = (a[l] || 0) + 1, a), {})).map(([l, c]) => l + ':' + c).join(' ')}`); }
  process.exit(bad ? 1 : 0);
}
