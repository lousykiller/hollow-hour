// node tests/foes/lessons.mjs [-v] : before any foe can take somebody it shows once, safely, how it works. Whatever the players do in it
// (watch, hug the thing, or turn their backs), nobody is taken, it ends, and it sets flags.lesson_<id>.
import { rig } from './bots.js'; const V = process.argv.includes('-v'), only = process.argv.slice(2).find(a => a !== '-v'); let bad = 0;
const L = {
  suet: { step: 'a2_sneak', start: { x: -10.5, y: 0, z: -9 }, max: 60, foe: 'suet' },
  nettle: { step: 'a3_nettle', start: { x: -15, y: 5, z: 7 }, max: 25, foe: 'nettle', flags: { nettle_met: 1 } },
  latch: { step: 'a5_latch', start: { x: 15, y: 0, z: -7 }, max: 30, foe: 'latch', flags: { latch_met: 1 } },
  thorne: { step: 'a4_lamps', start: 'mz_in', max: 60, foe: 'thorne', walk: { x: -14.5, y: 0, z: -40 } },
  hand: { step: 'a7_p1', start: { x: 0, y: 20, z: -13 }, max: 25, foe: 'keeper' }, grip: { step: 'a7_p3', start: { x: 0, y: 20, z: -13 }, max: 30, foe: 'keeper' },
};
for (const id in L) if (!only || only === id) for (const how of ['watch', 'hug', 'away']) for (const n of [1, 3]) {
  const C = L[id], g = rig(n, n + 3), s = g.s; for (const d of Object.values(s.doors)) d.locked = 0; Object.assign(s.flags, C.flags); s.step = C.step; s.act = +C.step[1]; s.stepT = 30; g.put(typeof C.start === 'string' ? g.sim.api.anchors[C.start] : C.start); let t = 0, lines = [], near = 99, last = '', log = [];
  for (; t < C.max && !s.flags['lesson_' + id]; t += 0.05) { const f = s.foes[C.foe]; g.step((b, p) => { if (id === 'thorne' && t < 4) return g.walk(b, { x: b.m.x, y: 0, z: b.m.z - 3 }, { stop: 0.2 }); if (!f || !f.vis) return { yaw: 0 }; const yaw = g.face(b, f); return how === 'watch' ? { yaw } : how === 'away' ? { yaw: yaw + Math.PI } : { yaw, mz: g.dist(p, f) > 0.4 ? 1 : 0 }; });
    if (f?.vis) { near = Math.min(near, ...Object.values(s.players).map(p => g.dist(p, f))); if (f.mode !== last) { last = f.mode; log.push(t.toFixed(1) + ' ' + last); } } }
  const ok = s.flags['lesson_' + id] && !s.catches.length; if (!ok) bad++; for (const e of g.ev) if (e.t === 'line' && /teach|new_/.test(e.id)) lines.push(e.id);
  console.log(ok ? 'ok  ' : 'BAD ', id.padEnd(7), n + 'p', how.padEnd(6), 'learned at', t.toFixed(1), 's  nearest', near.toFixed(1), 'm  taken', s.catches.length, V ? log.join(', ') : '', [...new Set(lines)].join(' '));
}
console.log(bad ? 'failed' : 'lessons ok'); process.exit(bad ? 1 : 0);
