// node tests/foes/cellar.mjs : the quiet cellar. Stacks leave a way past and keep clear of everything that is needed; one crash brings the cook to the top of the stairs, two bring him down;
// whoever keeps still is not found, whoever walks about is; he goes back up; a ring at the hatch drowns out a crash and calls him back; the run out of the cellar still works.
import { rig, ANCHORS as A } from './bots.js'; import { CLUTTER as C, SUET } from '../../src/shared/foes.js'; import { earshot } from '../../src/shared/hearing.js';
let bad = 0; const ok = (v, ...t) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', ...t); };
const D = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
{ // the floor plan
  const W = rig(1, 1).sim.world, s = rig(1, 1).s, keep = [...Object.entries(A).filter(([k]) => /^ce_(fuse|valve|hide|notice)/.test(k)), ['notice', { x: -21, z: 0.35 }]]; let least = 99, who = '';
  for (const [k, ...at] of C.at) for (const [x, z] of at) { for (const [id, a] of keep) if (D(a, { x, z }) < least) { least = D(a, { x, z }); who = id + ' ' + k + ' ' + x; } const o = { x, y: -5, z }; W.pushOut(o, () => true, 0.3, 1.2); if (D(o, { x, z }) > 0.02) ok(false, 'a stack inside the furniture', k, x, z); }
  ok(least >= 1.55, 'nearest stack to something needed:', least.toFixed(2), 'm', who);
  let blocked = 0; const from = { x: -20.5, y: -5, z: -7 }; for (let m = 0; m < 2 ** 6; m++) { const avoid = C.at.map(([, ...at], i) => { const [x, z] = at[m >> i % 6 & 1]; return { x, y: -5, z, r: C.r + 0.12 }; }); for (const id of ['ce_fusebox', 'ce_valve', 'ce_hide', ...Object.keys(A).filter(k => /^ce_fuse_\d/.test(k))]) if (!W.path(from, A[id], s, { avoid })) blocked++; }
  ok(!blocked, 'always a way past,', blocked, 'blocked');
}
const start = (n, seed, at = { x: -12.6, y: -5, z: 6.2 }) => { const g = rig(n, seed), s = g.s; s.act = 2; s.step = 'a2_fuses'; for (const f of ['lesson_suet', 'suet_met', 'kitchen_open', 'hunt1_done']) s.flags[f] = 1; for (const d of Object.values(s.doors)) d.locked = 0; g.put(at, 0.6); return g; };
const run = (g, secs, brain, each) => { for (let t = 0; t < secs; t += 0.05) { g.s.step = 'a2_fuses'; g.step(brain); if (each?.(t)) return t; } return secs; };
const knock = g => { const q = g.s.clutter.find(q => !q.d && Math.abs(q.z - 6) < 1 && q.x > -13) || g.s.clutter.find(q => !q.d); g.sim.api.tp('p0', q.x + 0.3, -5, q.z, 0); g.flush(); };
const freeze = () => ({});
for (const seed of [1, 2, 3]) {
  const g = start(1, seed), s = g.s; run(g, 1, freeze); ok(s.clutter?.length === C.at.length && s.clutter.every(q => !q.d), 'seed', seed, 'stacks', s.clutter?.length); const said = () => g.ev.filter(e => e.t === 'say').map(e => e.id);
  knock(g); let top = 0; run(g, 14, freeze, () => { const f = s.foes.suet; if (f._go?.there) top = 1; return false; }); ok(top && !s.foes.suet.low && said().includes('cellar_once'), 'one crash: he listens at the top of the stairs', said().filter(k => /cellar|hears/.test(k)).join(' '));
  const n0 = s.catches.length; knock(g); run(g, 0.2, freeze); g.sim.api.tp('p0', -8.9, -5, 5.2, 0); g.flush(); let tl = 0, near = 99; const t1 = run(g, 60, freeze, t => { const f = s.foes.suet; if (f.low) near = Math.min(near, D(f, s.players.p0)); return f.y < -4.9 && (tl = t); }); ok(t1 < 40, 'two: he is down after', t1.toFixed(0), 's');
  const t2 = run(g, 160, freeze, t => { const f = s.foes.suet; if (f.low) near = Math.min(near, D(f, s.players.p0)); return !f.low; }); ok(t2 < 110 && s.catches.length === n0, 'stood still:', 'nearest', near.toFixed(1), 'm, gone again after', t2.toFixed(0), 's, catches', s.catches.length - n0); run(g, 6, freeze); ok(said().includes('cellar_gone'), 'and they are told');
  knock(g); const t3 = run(g, 60, freeze, () => s.foes.suet.low); ok(t3 < 40, 'from then on one is enough', t3.toFixed(0));
  let ear = 0; const t4 = run(g, 90, (b) => g.walk(b, Math.floor(s.t / 6) % 2 ? A.c2_1 : A.c2_2), () => { if (earshot(s, 'p0', 5).near) ear = 1; return s.catches.length > n0; }); ok(t4 < 90 && ear, 'walking about: caught after', t4.toFixed(0), 's, and the ear on the screen knew');
}
for (const seed of [4, 5, 6]) { // he walks right past somebody who stands against the wall and does not breathe a word
  const g = start(1, seed), s = g.s; run(g, 1, freeze); knock(g); run(g, 6, freeze); const q = s.clutter[10]; q.d = 0; g.sim.api.tp('p0', q.x + 0.3, -5, q.z, 0); g.flush(); run(g, 0.2, freeze); g.sim.api.tp('p0', -8.6, -5, 4.3, 0); g.flush(); let near = 99, up = 0; run(g, 130, freeze, () => { const f = s.foes.suet; if (f.low) near = Math.min(near, D(f, s.players.p0)); else if (near < 99) up = 1; return up; });
  ok(near < 2.4 && up && !s.catches.length, 'he passes at', near.toFixed(1), 'm and does not find them');
}
{ // the first guest he finds is only sat down for supper: he comes up the stairs after them
  const g = start(1, 7), s = g.s; s.flags.suet_met = 0; run(g, 1, freeze); knock(g); run(g, 4, freeze); s.clutter[10].d = 0; knock(g); const t = run(g, 150, b => g.walk(b, Math.floor(s.t / 6) % 2 ? A.c2_1 : A.c2_2), () => s.foes.suet.seat); ok(t < 150 && s.players.p0.y > -0.5, 'supper after', t.toFixed(0), 's'); s.puz.bowl = { pid: 'p0', ok: 1, t: 0 }; run(g, 24, () => { s.puz.bowl = { pid: 'p0', ok: 1, t: 0 }; return { yaw: 0 }; }, () => !s.foes.suet.low && D(s.foes.suet, SUET.behind) < 0.5); ok(D(s.foes.suet, SUET.behind) < 0.6 && s.foes.suet.seat, 'and he comes up and stands behind the chair'); run(g, 20, () => { s.puz.bowl = { pid: 'p0', ok: 1, t: 0 }; return { yaw: 0 }; }, () => !s.foes.suet.seat); ok(!s.foes.suet.seat && !s.catches.length, 'until supper is over');
}
{ // the hatch
  const g = start(2, 4), s = g.s; run(g, 1, freeze); g.sim.api.tp('p1', A.di_hatch.x, 0, A.di_hatch.z, 0); g.flush(); const ring = b => b.i ? (g.me(b).hold?.id !== 'hatch:ring' && g.intent(b, { t: 'hold', id: 'hatch:ring', on: true }), { yaw: g.face(b, { x: -16.9, z: -9.9 }) }) : {};
  run(g, 2, ring); knock(g); run(g, 1, ring); ok(!s.flags.clatter, 'ringing the hatch drowns out a crash'); run(g, 30, freeze); knock(g); run(g, 4, freeze); knock(g); const t = run(g, 60, freeze, () => s.foes.suet.low && s.foes.suet.y < -4); ok(t < 60, 'he is below', t.toFixed(0)); const u = run(g, 60, ring, () => !s.foes.suet.low); ok(u < 30, 'a ring at the hatch calls him back up after', u.toFixed(0), 's');
}
{ // the lights go on while he is down there: his other entrance takes over
  const g = start(1, 5), s = g.s; run(g, 1, freeze); knock(g); run(g, 4, freeze); knock(g); run(g, 40, freeze, () => s.foes.suet.y < -4.9); s.step = 'a2_chase'; s.flags.power_on = 1; g.step(freeze); ok(!s.foes.suet?._k && s.clutter.length, 'the run begins without the searching cook, and the stacks still stand'); s.step = 'a2_rest'; g.step(freeze);
}
console.log(bad ? 'failed' : 'cellar ok'); process.exit(bad ? 1 : 0);
