// Simulated players for foe tests. They move with the real mover, send real intents, react late and make mistakes.
import { createSim, getWorld, getPrompts, STEP } from '../../src/sim/index.js'; import { createMover } from '../../src/shared/mover.js'; import { ANCHORS } from '../../src/shared/anchors.js'; import { handOf } from '../../src/shared/hands.js';
export { STEP, ANCHORS, getWorld };
export const W = getWorld();
const CH = ['milo', 'sage', 'dex', 'ivy'];
/** given: { sim, ids, chars } joins a simulation that already runs (the real game) instead of making one; then the game drains the events and passes them to hear(). */
export function rig(n, seed = 1, skill = 0.6, given = null) {
  let sim = given?.sim || createSim({ seed }), s = sim.state; if (!given) sim.strict = true; const ev = []; let r = (seed * 7919) >>> 0; const R = () => { r = (r + 0x6D2B79F5) >>> 0; let t = r; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  if (!given) for (const id in s.doors) if (!s.doors[id].locked) s.doors[id].open = 0; const bots = [];
  for (let i = 0; i < n; i++) { const pid = given?.ids[i] || 'p' + i, char = given?.chars[i] || CH[i]; if (!given) sim.addPlayer(pid, { slot: i, char }); bots.push({ pid, i, m: createMover(char), think: 0, wait: 0, path: null, skill, torch: true, mem: {}, out: {} }); }
  const g = { get sim() { return sim; }, get s() { return s; },
    // the host's phone dies: another phone carries on from the state it had
    swap(clean = q => q) { sim = createSim({ state: clean(JSON.parse(JSON.stringify(s))) }); sim.strict = true; s = sim.state; },
    bots, R, ev, log: [], put(at, spread = 0.7) { bots.forEach((b, i) => sim.api.tp(b.pid, at.x + (i % 2 ? spread : 0), at.y, at.z + (i > 1 ? spread : 0), 0)); g.flush(); },
    flush() { g.hear(sim.drain()); }, hear(list) { for (const e of list) { if (!given) { e.at = s.t; ev.push(e); } for (const b of bots) { if (e.to !== b.pid) continue; if (e.t === 'tp') { b.m.teleport(e); b.path = null; } else if (e.t === 'knock') b.m.knock(e); else if (e.t === 'stumble') b.m.stumble = 0.8; } } },
    intent(b, i) { sim.intent(b.pid, g.hands && i.t === 'hold' && i.on && handOf(i.id) ? { ...i, hand: b.mem.hand || 0 } : i); }, me: b => s.players[b.pid], prompts: b => getPrompts(s, W, b.pid), dist: (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
    // walk toward a point along a real path, opening doors on the way. Returns input.
    walk(b, to, o = {}) {
      const p = g.me(b), m = b.m; b.think -= STEP; if (b.think <= 0 || !b.goal || Math.hypot(b.goal.x - to.x, b.goal.z - to.z) > 0.7) { b.path = W.path(m, to, s, { through: id => !s.doors[id].locked || s.doors[id].locked === 'stuck', avoid: o.avoid }); b.think = 0.8; b.goal = { x: to.x, z: to.z }; b.k = 0; }
      const L = b.path; if (!L) return { mx: 0, mz: 1, yaw: Math.atan2(-(to.x - m.x), -(to.z - m.z)) }; while (b.k < L.length - 1 && Math.hypot(L[b.k].x - m.x, L[b.k].z - m.z) < 0.25) b.k++; const q = L[b.k] || to; if (b.k >= L.length - 1 && Math.hypot(q.x - m.x, q.z - m.z) < (o.stop ?? 0.4)) return { there: true };
      for (const d of W.DOORS) if (!s.doors[d.id].open && !s.doors[d.id].locked && d.kind !== 'arch' && Math.hypot(d.x - m.x, d.z - m.z) < 1.6 && Math.abs(d.y - m.y) < 1.2 && L.slice(b.k, b.k + 4).some(z => Math.hypot(z.x - d.x, z.z - d.z) < 1.3) && s.t - (b.mem[d.id] || -9) > 0.6) { b.mem[d.id] = s.t; g.intent(b, { t: 'use', id: 'core:door:' + d.id }); }
      return { mx: 0, mz: 1, yaw: Math.atan2(-(q.x - m.x), -(q.z - m.z)), sprint: !!o.sprint, sneak: !!o.sneak, jump: !!o.jump };
    },
    face: (b, at) => Math.atan2(b.m.x - at.x, b.m.z - at.z),
    /** In its hands: a moment to understand, then a thumb as fast as this one is. Five to seven taps a second is what people do. */
    tap(b, p) { b.m.stam = Math.max(b.m.stam, 0.6); b.m.winded = 0; b.tapT ??= 0.25 + R() * 0.45 * (1.4 - b.skill); if ((b.tapT -= STEP) <= 0) { g.intent(b, { t: 'mash', id: 'grab' }); b.tapT += 1 / (3.6 + 3.2 * b.skill + R() * 1.4); } },
    /** A friend is held: some run in and knock it off them. A friend is down: some go and get them up, when it is not standing right there. */
    help(b, p) {
      const c = s.chase; if (!c || s.boss || c.out?.[b.pid]) return null; const held = Object.entries(s.players).find(([id, o]) => id !== b.pid && o.st === 'grabbed' && o.grab.n > 1), H = b.mem;
      if (held) { const o = held[1], f = s.foes[o.grab.by]; H.heldT = (H.heldT || 0) + STEP; if (H.heldT === STEP) H.brave = R() < 0.45 + 0.45 * b.skill && g.dist(o, p) < 16; if (H.heldT < 0.7 || !H.brave || !f) return null; const q = g.prompts(b).find(q => q.id === 'grab:knock'); if (q) { g.intent(b, { t: 'use', id: q.id }); return {}; } return g.walk(b, f, { sprint: true, stop: 0.3 }); } H.heldT = 0;
      const f = Object.values(s.foes).find(q => q.vis !== 0 && q.tgt !== undefined && (q.kind === 'hush' || q.kind === 'suet')), down = Object.entries(s.players).filter(([id, o]) => id !== b.pid && o.st === 'asleep' && Math.abs(o.y - p.y) < 2 && g.dist(o, p) < 18).sort((x, y) => g.dist(x[1], p) - g.dist(y[1], p))[0]; if (!down || !f) return null;
      const id = 'core:wake:' + down[0], o = down[1], k = down[0] + ':' + (o.stats.naps); if (H.downK !== k) { H.downK = k; H.goes = R() < 0.35 + 0.5 * b.skill; } const safe = g.dist(f, o) > (p.hold?.id === id ? 4 : 6.5) && g.dist(f, p) > 4; if (!H.goes || !safe || Object.entries(s.players).some(([q, z]) => q !== b.pid && z.hold?.id === id)) { if (p.hold?.id === id) g.intent(b, { t: 'hold', id, on: false }); return null; }
      if (g.dist(o, p) < 1.7) { if (p.hold?.id !== id) g.intent(b, { t: 'hold', id, on: true }); return {}; } return g.walk(b, o, { sprint: true, stop: 1 });
    },
    /** every bot thinks and walks one step; the simulation itself is not advanced */
    move(brain) {
      for (const b of bots) { const p = g.me(b); if (!p || p.st === 'away') continue; let inp = p.st === 'ok' ? g.help(b, p) || brain(b, p) || {} : {}; if (p.st === 'grabbed') g.tap(b, p); else b.tapT = null; if (b.wait > 0) { b.wait -= STEP; inp = { ...inp, mz: 0, mx: 0 }; } if (inp.yaw === undefined) inp.yaw = b.m.yaw; inp.torch = b.torch;
        if (s.boss && !s.chase && ['suet', 'nettle', 'latch', 'keeper'].includes(s.boss.id)) inp.sprint = false; /* no sprint in these fights (Rama, 2026-12-24) */ const open = id => !!s.doors[id]?.open; b.m.update(inp, STEP, W, open, { frozen: p.st !== 'ok', carrying: p.carry === 'wren', arena: !!s.boss, slow: p.snag > 0 ? 0 : 1 }); const q = b.m.pose(), h = g.hands && p.hold && handOf(p.hold.id); if (!h) b.mem.h0 = s.t; if (h?.pace) { const M = b.mem; if ((M.ht = (M.ht || 0) - STEP) <= 0) { M.ht = 0.4 + R() * 0.9; M.hs = R() < 0.14 ? 0 : 0.7 + R() * 0.9; } M.hand = (M.hand || 0) + (s.t - (M.h0 ?? s.t) < 0.5 ? 0 : M.hs) * h.pace * STEP; q.hand = M.hand; } sim.pose(b.pid, q); p.seen = s.t; } },
    step(brain) { g.move(brain); sim.step(STEP); g.flush(); },
  };
  return g;
}
// How an average teenager runs a chase: late start, a few stumbles in judgement, sprint while there is breath, slam doors half the time.
/** how long they look for the button at a door: 0 for a bot, two or three seconds for a real thumb. FUMBLE=2.5 node tests/foes/chases.mjs */
export const FUMBLE = +globalThis.process?.env?.FUMBLE || 0;
export function runner(g, route, opt = {}) {
  const pts = route.map(a => ANCHORS[a] || a);
  return (b, p) => {
    const s = g.s, c = s.chase, sk = b.skill; if (!c || !c.pr) return { yaw: b.m.yaw }; const key = c.id + ':' + (c.tries || 0); if (b.key !== key) { b.key = key; b.leg = 1; b.react = b.react0 = 0.3 + g.R() * 1.6 * (1.3 - sk); } if (c.brace) { // the door at the end of c2: a moment to see what is wanted, and then a shoulder to it
      if (c.brace.t < 0.6 + b.react0) return { yaw: b.m.yaw }; const d = g.prompts(b).find(q => q.id === 'chase:brace'); if (d && p.hold?.id !== d.id) g.intent(b, { t: 'hold', id: d.id, on: true }); else if (d && d.p > 0.55 && g.R() < STEP * 4) g.intent(b, { t: 'mash', id: d.id }); return d ? {} : g.walk(b, W.doorById.d_guest, { stop: 1.2, sprint: true }); }
    if (c.ph !== 'run') return { yaw: b.m.yaw }; if ((b.react -= STEP) > 0) return {};
    const f = Object.values(s.foes).find(q => q.tgt !== undefined && q.vis), gap = f ? g.dist(f, p) : c.gap; let q = pts[b.leg];
    if (b.leg < pts.length - 1 && g.dist(q, b.m) < 1.0 && Math.abs(q.y - b.m.y) < 1) { b.leg++; q = pts[b.leg]; const e = 1.1 - sk; if (g.R() < 0.22 * e) b.wait = 0.3 + g.R() * 1.3; if (g.R() < 0.07 * e) { b.lost = 0.8 + g.R() * 1.6; }
      for (const d of g.prompts(b)) if (d.id.startsWith('core:slam:') && g.R() < sk * 0.7) { b.slam = d.id; break; } }
    const bar = g.prompts(b).find(d => d.id.startsWith('chase:bar')); if (bar) { if ((b.fum = b.fumId === bar.id ? b.fum + STEP : 0, b.fumId = bar.id, b.fum) < FUMBLE) return {}; if (p.hold?.id !== bar.id) g.intent(b, { t: 'hold', id: bar.id, on: true }); return {}; }
    if (b.lost > 0) { b.lost -= STEP; return { ...g.walk(b, pts[Math.max(0, b.leg - 2)]), sprint: false }; }
    if (b.slam) { const d = W.doorById[b.slam.slice(10)], past = g.dist(d, b.m); if (past > 0.9 && past < 2.3) { g.intent(b, { t: 'use', id: b.slam }); b.slam = null; b.wait = 0.25; } else if (past > 2.6) b.slam = null; }
    const last = b.leg === pts.length - 1, w = g.walk(b, q, { stop: 0.5 }); if (last && w.there) { opt.atEnd?.(b, p); return {}; }
    return { ...w, sprint: b.m.stam > 0.15 && (gap < 12 || g.R() < 0.6 + sk * 0.3) };
  };
}
