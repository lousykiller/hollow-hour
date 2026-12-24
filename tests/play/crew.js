// What a simulated player thinks. Drives the bots of a rig (tests/foes/bots.js) through the whole story: who does which job, how they run a chase, fight and hide.
// Used by tests/play/run.mjs on a bare simulation, and by tests/play/crew_web.js inside the real game (Settings, Chapters, "With bots").
import { runner, STEP, ANCHORS, W } from '../foes/bots.js'; import { FIGHTS, BOSSES, tear } from '../foes/brains.js'; import { solve } from '../../src/sim/quest.js'; import { CHASES } from '../../src/shared/foes.js';
const wrongFirst = (s, a) => { const z = Object.values(s.puz.case).find(z => z.order.includes(a.pick)); return z.wrong ? a : { pick: z.order.find(k => k !== a.pick) }; };
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), spot = g => (typeof g === 'string' ? ANCHORS[g] : g);

// A goal inside a shut doorway is worked from the side you can reach.
const reach = (g, b, q) => { if (b.mem.rq && near(b.mem.rq, q) < 0.05 && b.mem.rt > g.s.t) return b.mem.rs; const s = g.s, th = { through: id => !s.doors[id].locked || s.doors[id].locked === 'stuck' }; let to = q; for (const [dx, dz] of [[0, 0], [0, 0.9], [0, -0.9], [0.9, 0], [-0.9, 0]]) { const t = { x: q.x + dx, y: q.y, z: q.z + dz }; if (W.path(b.m, t, s, th)) { to = t; break; } } b.mem.rq = q; b.mem.rt = g.s.t + 3; return b.mem.rs = to; };
export function crew(g, { wrong: WRONG = false } = {}) {
  const R = g.R; let s = g.s, last = '', jobs = new Map(), plan = 0, think = 0, run = {}, fights = {};
  const grabWren = (b, p) => { const w = s.npcs.wren; if ((s.chase || s.arm)?.id !== 'c3' || g.bots.length < 2 && Object.keys(s.players).length < 2 || !w || w.on || !Object.values(s.players).every(q => q === p || q.st !== 'ok' || g.dist(q, w) >= g.dist(p, w))) return null; if (g.dist(w, p) < 1.6) { if (!p.hold) g.intent(b, { t: 'hold', id: 'chase:carry', on: true }); return {}; } return g.walk(b, w, { sprint: true }); };
  const brain = (b, p) => {
    if (s.scene) return { yaw: b.m.yaw };
    if (s.foes.suet?.seat === b.pid) { if ((b.mem.spoon = (b.mem.spoon || 0) - STEP) <= 0) { b.mem.spoon = 0.55 + R() * 0.4; g.intent(b, { t: 'use', id: 'bowl:tap' }); } return { yaw: b.m.yaw }; }
    if (p.snag > 0) return tear(g, b, p);
    const mate = Object.entries(s.players).find(([id, q]) => id !== b.pid && q.st === 'asleep'); 
    const C = s.chase && CHASES[s.chase.id];
    if (C?.route) { const pts = C.route.map(a => ANCHORS[a]); if (s.chase.id === 'c1') pts[pts.length - 1] = { ...pts.at(-1), z: -6.9 };
      const c = grabWren(b, p); if (c) return c;
      run[s.chase.id] ??= runner(g, pts, { atEnd(bb, pp) { const q = s.chase?.id === 'c4' ? { hold: 'chase:gate' } : solve(g.sim.api)[0]; const id = q?.use || q?.hold; if (id && pp.hold?.id !== id) g.intent(bb, q.use ? { t: 'use', id } : { t: 'hold', id, on: true }); } });
      return run[s.chase.id](b, p); }
    const Q = !s.chase && s.arm && CHASES[s.arm.id]; if (Q?.route && Q.step === s.step && think <= 0) return grabWren(b, p) || g.walk(b, ANCHORS[Q.start], { stop: 1 });
    if (mate && FIGHTS[s.step] === undefined || mate && b.i % 2) { const q = mate[1], id = 'core:wake:' + mate[0]; if (near(q, p) < 1.7 && Math.abs(q.y - p.y) < 1.5) { if (p.hold?.id !== id) g.intent(b, { t: 'hold', id, on: true }); return {}; } const w = g.walk(b, q, { sprint: true }); if (w.mz) return w; }
    if (s.step !== 'a2_sneak') fights[s.step] ??= FIGHTS[s.step]?.(g); const K = Object.values(BOSSES).find(q => q.step === s.step || s.step.startsWith('a7_p') && q.step === 'a7_p1' || /a4_(sundial|chase)/.test(s.step) && q.step === 'a4_lamps'); const f = K && !K.done(s) && fights[s.step]?.(b, p); if (f) return f;
    if (['a2_sneak', 'a2_fuses'].includes(s.step) || s.step === 'a2_boss') { const c = s.foes.suet; if (c?.vis && g.dist(c, p) < 7) b.mem.sneak = 2; } b.mem.sneak = Math.max(0, (b.mem.sneak || 0) - STEP);
    const h = Object.values(s.foes).find(q => q.vis && ['hush', 'thorne', 'suet'].includes(q.kind) && ['chase', 'reach', 'charge', 'storm', 'track', 'hold', 'reel'].includes(q.mode) && near(q, p) < 5 && Math.abs(q.y - p.y) < 2.5);
    if (h && (b.mem.flee = (b.mem.flee || 0) + STEP) > 0.4) { const hide = g.prompts(b).find(q => /hide/.test(q.id)); if (hide && h.kind === 'hush') { g.intent(b, { t: 'use', id: hide.id }); return {}; } if (!b.mem.to || b.mem.toT < s.t || near(b.mem.to, p) < 1.5) { const all = Object.values(ANCHORS).filter(a => Math.abs(a.y - p.y) < 1 && near(a, p) > 6 && near(a, p) < 16 && near(a, h) > near(a, p) + 1); b.mem.to = all[Math.floor(R() * all.length)]; b.mem.toT = s.t + 4; } if (b.mem.to) { const w = g.walk(b, b.mem.to, { sprint: true }); if (w.mz) return w; } } else if (!h) b.mem.flee = 0;
    const j = jobs.get(b.pid); if (!j) return b.mem.sneak ? { sneak: true } : {}; const q = spot(j.go); if (think > 0) return {};
    const to = reach(g, b, q), w = g.walk(b, to, { sprint: near(q, p) > 9 && !b.mem.sneak, sneak: b.mem.sneak > 0, stop: j.wait ? 0.9 : 0.55 }); const can = near(q, p) < 2.6 && Math.abs(q.y - p.y) < 1.6 && (j.puz || (j.use || j.hold) && g.prompts(b).some(r => r.id === (j.use || j.hold))); if (!can && !w.there && (near(to, p) > 1.1 || Math.abs(q.y - p.y) > 1.6)) return w;
    if (j.wait) return { yaw: g.face(b, q) }; if ((b.mem.act = (b.mem.act || 0) - STEP) > 0) return { yaw: g.face(b, q) }; const id = j.use || j.hold;
    if (j.hold && p.hold?.id === j.hold) return j.lead ? { ...g.walk(b, j.lead, { stop: 0.9 }), sprint: false } : j.look ? { yaw: g.face(b, j.look) } : {}; if (id && !g.prompts(b).some(r => r.id === id)) return near(q, p) > 0.3 ? { ...w, yaw: g.face(b, q), mz: 1, sneak: true } : { yaw: b.m.yaw + 0.4 };
    b.mem.act = j.hold ? 0.4 : 0.9 + R() * 1.4; if (j.use) g.intent(b, { t: 'use', id }); else if (j.hold) g.intent(b, { t: 'hold', id, on: true }); else if (j.puz) g.intent(b, { t: 'puz', id: j.puz, a: WRONG && j.puz === 'cases' ? wrongFirst(s, j.a) : j.a }); else if (j.emote) g.intent(b, { t: 'emote', k: j.emote }); else if (j.release) g.intent(b, { t: 'hold', on: false }); return { yaw: g.face(b, q) };
  };
  /** Once before every step of the simulation. */
  const tick = () => {
    s = g.s; if (s.step !== last) { last = s.step; think = 3 + R() * 7; jobs.clear(); }
    if (think > 0) think -= STEP;
    if ((plan -= STEP) <= 0) { plan = 0.4; const G = solve(g.sim.api), ok = g.bots.filter(b => g.me(b).st === 'ok'); const old = jobs; jobs = new Map(); if (G.length) { if (G[0].who === 'all') for (const b of ok) jobs.set(b.pid, G[0]); else if (G[0].pid) { const own = pid => g.bots.some(b => b.pid === pid); if (G.every(x => own(x.pid))) for (const x of G) jobs.set(x.pid, x); else { // a person is playing too, and may only be watching: whoever has a hand on a job keeps it, then the bots take the jobs from the top
        const free = new Set(ok), give = (b, x) => { free.delete(b); jobs.set(b.pid, { ...x, pid: b.pid }); }, rest = G.filter(x => { const b = x.hold && ok.find(b => free.has(b) && g.me(b).hold?.id === x.hold); if (b) give(b, x); return !b; });
        for (const x of rest) { const b = ok.find(b => free.has(b) && b.pid === x.pid) ?? [...free][0]; if (b) give(b, x); }
      } } else { const free = ok.filter((b, i) => i || ok.length < 2 || s.step !== 'a3_nettle' || s.boss?.id !== 'nettle'), key = x => x.use || x.hold || x.puz || JSON.stringify(x.go); for (const x of G.slice(0, free.length)) { let i = free.findIndex(b => { const y = old.get(b.pid); return y && key(y) === key(x); }); if (i < 0) i = free.reduce((a, b, k) => (near(b.m, spot(x.go)) < near(free[a].m, spot(x.go)) ? k : a), 0); jobs.set(free[i].pid, x); free.splice(i, 1); } for (const b of free) jobs.set(b.pid, { go: G[0].go, wait: 1 }); } }
      for (const b of ok) { const p = g.me(b), j = jobs.get(b.pid); if (p.hold && j && j.hold !== p.hold.id && !/^(core:wake|chase:|keeper:)/.test(p.hold.id)) g.intent(b, { t: 'hold', on: false }); } }
    for (const b of g.bots) { const p = g.me(b); if (p.st !== 'hidden') { b.mem.hid = 0; continue; } const f = Object.values(s.foes).find(q => q.kind === 'hush' && q.vis); if ((b.mem.hid += STEP) > 6 && (!f || near(f, p) > 7) || b.mem.hid > 30) { b.mem.hid = 0; g.intent(b, { t: 'use', id: 'core:unhide' }); } }
  };
  return { brain, tick, /** another phone took over: forget everything that belonged to the old state */ reset() { s = g.s; run = {}; fights = {}; jobs.clear(); } };
}
