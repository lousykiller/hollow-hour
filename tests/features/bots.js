// Headless party that finishes the story by doing exactly what quest.solve() says, through real prompts and intents.
// Bots hop instead of walking, but only along a path that exists with the doors as they stand, so a locked-in clue fails the run.
import { createSim, getWorld, getPrompts, STEP } from '../../src/sim/index.js';
import { solve, STEPS } from '../../src/sim/quest.js';
import { ANCHORS } from '../../src/shared/anchors.js';
const W = getWorld();
// What the monsters thread's fights and chases set when they end.
export const FOE_FLAGS = { a1_hunt: ['hunt1_done'], a2_chase: ['cook_done'], a2_boss: ['suet_calm'], a2_soup: ['suet_rest'], a3_nettle: ['nettle_rest'], a3_carry: ['carry_done'], a4_chase: ['thorne_rest'], a5_latch: ['latch_pinned'], a5_night: ['latch_rest'], a6_fold: ['fold_done'], a7_p1: ['keeper_p1'], a7_p2: ['keeper_p2'], a7_p3: ['keeper_p3'], a7_p4: ['keeper_dark'], a7_letgo: ['keeper_rest'] };
const READY = { a2_soup: s => s.flags.soup_eaten, a3_nettle: s => s.puz.musicbox.ok, a4_chase: s => s.puz.lamps.lit.every(Boolean), a5_night: s => s.flags.goodnights, a7_letgo: s => s.flags.let_go, a2_boss: s => s.puz.bells.n > 0 };

export function party(n, seed, o = {}) {
  const s = createSim({ seed, settings: { ...(o.foes ? {} : { nofoes: 1 }), ...o.settings } }); s.strict = true; for (let i = 0; i < n; i++) s.addPlayer('p' + i, { slot: i, char: ['milo', 'sage', 'dex', 'ivy'][i], name: 'Bot' + i });
  const b = { s, events: [], log: [['a0_van', 0]], n };
  b.live = () => Object.keys(b.s.state.players).filter(p => b.s.state.players[p].st !== 'away');
  b.tick = (k = 1) => { for (let i = 0; i < k; i++) { for (const p of b.live()) if (!o.idle?.includes(p)) b.s.state.players[p].seen = b.s.state.t; b.s.step(STEP); if (b.log.at(-1)?.[0] !== b.s.state.step) b.log.push([b.s.state.step, Math.round(b.s.state.t)]); b.events.push(...b.s.drain()); } };
  b.wait = t => b.tick(Math.ceil(t / STEP));
  b.pos = g => (typeof g === 'string' ? ANCHORS[g] : g);
  b.go = (pid, g) => {
    const q = b.pos(g), p = b.s.state.players[pid]; if (!q) throw new Error('no such place ' + g); if (Math.hypot(p.x - q.x, p.z - q.z) < 0.8 && Math.abs(p.y - q.y) < 1) return;
    let path = null; for (const [dx, dz] of typeof g === 'string' ? [[0, 0]] : [[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]]) if ((path = W.path(p, { x: q.x + dx, y: q.y, z: q.z + dz }, id => !!b.s.state.doors[id]?.open, { through: id => !b.s.state.doors[id]?.locked }))) break; // a locked door is approached from the side you are on
    if (!path) throw new Error(`${b.s.state.step}: no way from ${p.room} to ${typeof g === 'string' ? g : JSON.stringify(g)}`);
    const e = path.at(-1) ?? q; b.s.api.tp(pid, e.x, e.y ?? q.y, e.z, Math.atan2(-(q.x - e.x), -(q.z - e.z)));
  };
  b.act = (pid, g) => {
    b.go(pid, g.go); const it = (t, x) => b.s.intent(pid, { t, ...x });
    if (g.use || g.hold) { const id = g.use || g.hold; if (!getPrompts(b.s.state, W, pid, { slack: 0.8 }).some(r => r.id === id)) throw new Error(`${b.s.state.step}: no prompt ${id}; saw ${getPrompts(b.s.state, W, pid).map(r => r.id)}`); }
    if (g.use) it('use', { id: g.use }); else if (g.hold) it('hold', { id: g.hold, on: true }); else if (g.puz) it('puz', { id: g.puz, a: g.a }); else if (g.emote) it('emote', { k: g.emote }); else if (g.release) it('hold', { on: false });
  };
  b.play = (until = 'end') => {
    let last = '', t0 = 0;
    while (b.s.state.step !== until) {
      const st = b.s.state.step; if (st !== last) { last = st; t0 = b.s.state.t; if (o.onStep) { o.onStep(b, st); b.tick(); continue; } }
      if (b.s.state.t - t0 > 240) throw new Error(`stuck in ${st}: ${JSON.stringify(solve(b.s.api))}`);
      if (b.s.state.scene) { b.tick(5); continue; }
      const f = FOE_FLAGS[st]; if (f && !o.foes && b.s.state.stepT > 6 && (READY[st]?.(b.s.state) ?? true)) for (const x of f) b.s.state.flags[x] ??= 1;
      const g = solve(b.s.api), ps = b.live().filter(p => b.s.state.players[p].st === 'ok' && !o.idle?.includes(p));
      if (!g.length) { b.tick(4); continue; }
      const jobs = new Map(); if (g[0].who === 'all') for (const p of ps) jobs.set(p, g[0]); else g.slice(0, ps.length).forEach((x, i) => { if (!x.wait) jobs.set(ps[i], x); });
      for (const [p, x] of jobs) { const q = b.s.state.players[p]; if (b.s.state.step !== st || b.s.state.scene) break; if (x.hold && q.hold?.id === x.hold) continue; if (x.emote && q.emote === x.emote && b.s.state.t - q.emoteT < 2) continue; b.act(p, x); }
      for (const p of ps) if (!jobs.has(p) && b.s.state.players[p].hold) b.s.intent(p, { t: 'hold', on: false });
      b.tick(st === 'a7_p4' ? 12 : 6);
    }
    return b;
  };
  return b;
}
export { STEPS, ANCHORS, W, getPrompts, solve, STEP };
