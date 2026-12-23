// node tests/foes/chases.mjs [seeds] : average players run every authored chase. Prints catch, wipe and time figures.
import { rig, runner, STEP, ANCHORS } from './bots.js'; import { CHASES } from '../../src/shared/foes.js';
const SEEDS = +process.argv[2] || 24, only = process.argv[3]; let bad = 0; const verbose = process.argv.includes('-v');
for (const [id, C] of Object.entries(CHASES)) { if (only && only !== '-v' && only !== id) continue; for (const n of [1, 2, 4]) {
  let caught = 0, wiped = 0, fail = 0, t1 = [], runs = [], gaps = [];
  for (let k = 1; k <= SEEDS; k++) {
    const g = rig(n, k), s = g.s; s.cp = { c1: 'n_foyer', c2: 'n_kitchen', c3: 'n_west', c4: 'n_workshop' }[id]; s.step = C.step; for (const d of ['d_pardin', 'd_parlor', 'd_dining', 'd_nurpip', 'd_nursery', 'd_piproom', 'd_westhall', 'd_clock']) s.doors[d].open = 1; if (id === 'c1') s.doors.d_kitchen.locked = 'kitchen_key';
    g.put(ANCHORS[C.start]); let key = 0, t0 = null, first = true, t = 0; const run = runner(g, C.route, { atEnd(b, p) { if (id === 'c1') key += STEP; if (id === 'c4' && !p.hold) g.intent(b, { t: 'hold', id: 'chase:gate', on: true }); } });
    const brain = (b, p) => { if (!s.chase) { if (id === 'c3' && n > 1) { const w = s.npcs.wren; if (w && !w.on) { if (g.dist(w, p) < 1.6) { if (!p.hold) g.intent(b, { t: 'hold', id: 'chase:carry', on: true }); return {}; } return g.walk(b, w); } } return g.walk(b, ANCHORS[C.start], { stop: 1 }); }
      const w = s.npcs.wren; if (id === 'c3' && n > 1 && s.chase.ph === 'run' && w && !w.on && g.dist(w, p) < 5) { if (g.dist(w, p) < 1.7) { if (!p.hold) g.intent(b, { t: 'hold', id: 'chase:carry', on: true }); return {}; } return g.walk(b, w, { sprint: true }); }
      return run(b, p); };
    for (; t < 300 && !s.flags[C.done]; t += STEP) { g.step(brain); if (s.chase?.ph === 'run' && t0 === null) t0 = s.t; if (key > 4) s.flags.kitchen_open = 1; if (s.chase?.ph === 'run' && s.chase.gap < 90) gaps.push(s.chase.gap); if (verbose && k === 1 && n === 1 && Math.round(t * 20) % 40 === 0) console.log(t.toFixed(1), s.chase?.ph, 'leg', s.chase?.leg, 'gap', s.chase?.gap?.toFixed(1), 'h', s.chase?.h?.toFixed(1), Object.values(s.foes).filter(f => f.vis).map(f => `${f.kind}/${f.mode} ${f.x.toFixed(1)},${f.y.toFixed(1)},${f.z.toFixed(1)}`).join(' '), '| me', Object.values(s.players).map(p => `${p.st} ${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`).join(' ')); }
    if (s.catches.length) caught++; if (s.wipes) wiped++; if (!s.flags[C.done]) { fail++; } else { runs.push(t); if (!s.wipes) t1.push(s.t - t0); }
  }
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, pc = v => (100 * v / SEEDS).toFixed(0).padStart(3) + '%'; gaps.sort((a, b) => a - b);
  console.log(`${id} ${n}p  caught ${pc(caught)}  wiped ${pc(wiped)}  clean run ${avg(t1).toFixed(0)} s  with retries ${avg(runs).toFixed(0)} s (max ${Math.max(0, ...runs).toFixed(0)})  gap median ${(gaps[gaps.length >> 1] || 0).toFixed(1)} m  unfinished ${fail}`); if (fail) bad++;
} }
process.exit(bad ? 1 : 0);
