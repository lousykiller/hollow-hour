// node tests/foes/sheet.mjs : the twelfth figure in the East Hall. It never moves while anybody is looking, it comes close, it falls once, it hurts nobody.
import { rig } from './bots.js'; import { sees } from '../../src/sim/foes/util.js'; import { SHEET } from '../../src/shared/foes.js';
let bad = 0; const say = (ok, name, x = '') => { if (!ok) bad++; console.log((ok ? 'ok  ' : 'BAD ') + name, x); };
function night(n, look, secs = 60) { // look(t, bot, player, figure) -> what the player does
  const g = rig(n, 5), s = g.s; s.step = 'a5_books'; s.act = 5; s.cp = 'n_library'; s.flags.hunt1_done = 1; for (const k of ['hush', 'suet', 'nettle', 'latch', 'thorne', 'guests', 'longhand']) s.flags['lesson_' + k] = 1; g.put({ x: 9, y: 5, z: 12.5 });
  const o = { moved: 0, seenMove: 0, fell: 0, close: 99 }; let was = null; for (let t = 0; t < secs; t += 0.05) { s.step = 'a5_books'; if (s.foes.hush) { s.foes.hush.vis = 0; s.foes.hush._rest = 60; } if (s.guests_b) s.guests_b.cd = 99; const f0 = s.foes.sheet, watched = f0 && Object.values(s.players).some(p => sees(g.sim.api, p, f0, 0.6, 18));
    was = f0 && [f0.x, f0.z, f0.mode]; g.step((b, p) => look(t, b, p, f0) || {}); const f = s.foes.sheet; if (f && was) { const m = Math.hypot(f.x - was[0], f.z - was[1]); o.moved += m; if (watched && m > 0.002) o.seenMove += m; if (f.mode === 'fall' && was[2] !== 'fall') { o.fell++; o.at = +t.toFixed(1); } o.close = Math.min(o.close, ...Object.values(s.players).map(p => Math.hypot(p.x - f.x, p.z - f.z))); } }
  o.naps = s.catches.length; o.left = !!s.foes.sheet; o.done = !!s.flags.sheet_done; for (const k of ['moved', 'seenMove', 'close']) o[k] = +o[k].toFixed(2); return o; }
const to = (g, f) => Math.atan2(-(f.x - g.x), -(f.z - g.z)), away = (p, f) => f ? to(p, f) + Math.PI : 0 + Math.PI;
let r = night(1, (t, b, p, f) => ({ yaw: t % 6 < 4 ? away(p, f) : f ? to(p, f) : 0 })); say(r.fell === 1 && !r.naps && r.moved > 6 && r.seenMove < 0.1, 'looking away and back', JSON.stringify(r));
r = night(1, (t, b, p, f) => ({ yaw: t < 5 ? Math.PI : f ? to(p, f) : 0 })); say(!r.fell && r.moved < 3.6 && r.seenMove < 0.1, 'back turned for 5 s, then watched all the time: it stands where it was caught', JSON.stringify(r));
r = night(1, (t, b, p, f) => t < 8 ? { yaw: Math.PI } : f && f.mode !== 'fall' ? { yaw: to(p, f), mz: 1 } : { yaw: 0 }); say(r.fell === 1 && !r.naps, 'walk up to it', JSON.stringify(r));
r = night(4, (t, b, p, f) => ({ yaw: t % 5 < 3.5 ? away(p, f) : f ? to(p, f) : 0 })); say(r.fell === 1 && !r.naps && r.seenMove < 0.1, 'four of them', JSON.stringify(r));
console.log(bad ? bad + ' failed' : 'sheet ok'); process.exit(bad ? 1 : 0);
