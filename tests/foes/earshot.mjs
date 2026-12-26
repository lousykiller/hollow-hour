// node tests/foes/earshot.mjs : how long can you be heard before it comes? One player beside a hunter that is held in place, at several distances: walking, Ivy walking, running, creeping.
// `rule` is what shared/hearing.js says, `foe` is what the hunter in the game does. They must agree, and so must the ear on the screen (earshot): it may not call a sound safe that is being heard.
import assert from 'node:assert/strict'; import { rig, W } from './bots.js'; import { suspect } from '../../src/sim/foes/util.js'; import { earshot, NOTICE } from '../../src/shared/hearing.js';
const AT = { hush: { step: 'a3_up', act: 3, x: 0, y: 0, z: 1.5 }, suet: { step: 'a2_sneak', act: 2, x: -14, y: 0, z: -20 } }, R = { walk: 5, ivy: 3, run: 14, creep: 0 }, DS = [1.2, 2.5, 3.5, 4.5, 6, 8, 12];
function setup(kind, d, how) {
  const g = rig(1, 5), s = g.s, F = AT[kind]; Object.assign(s.flags, { hunt1_done: 1, lesson_suet: 1, suet_met: 1 }); s.step = F.step; s.act = F.act;
  s.foes[kind] = { kind, x: F.x, y: F.y, z: F.z, yaw: 0, mode: kind === 'hush' ? 'glide' : 'idle', modeT: 0, tgt: null, vis: 1, ...(kind === 'hush' ? { aware: 0, _roam: 1, _rest: 0, _stay: 90, _tr: [], _been: {}, _step: s.step } : { _k: 1, tell: 0, _pat: 0, _quiet: 0, _lis: 50 }) };
  const hold = (on = true) => { const p = s.players.p0, f = s.foes[kind]; Object.assign(p, { st: 'ok', x: F.x, y: F.y, z: F.z + d, seen: s.t, noise: on ? R[how] : 0, sneak: on && how === 'creep' ? 1 : 0, anim: on ? how === 'creep' ? 'sneak' : how === 'run' ? 'run' : 'walk' : 'idle', torch: 0 }); p.room = W.roomAt(p.x, p.y + 0.2, p.z); s.step = F.step; s.scene = null; if (f) Object.assign(f, { x: F.x, y: F.y, z: F.z, yaw: 0 }); return f; };
  return { g, s, hold };
}
function rule(kind, d, how) { // the rule alone
  const { g, s, hold } = setup(kind, d, how), api = g.sim.api; let near = false, turned = -1;
  for (let k = 1; k <= 240; k++) { const f = hold(); s.t += 0.05; api.noises.length = 0; if (R[how]) api.noise(s.players.p0.x, 0, s.players.p0.z, R[how], 'p0', 1); const e = earshot(s, 'p0', R[how]); near ||= e.near; const q = suspect(api, f, 0.05); if (q.notice && turned < 0) turned = k * 0.05; if (q.heard) { assert(near, `${kind} ${how} ${d}: heard, and the ear said nothing`); assert(s.players.p0.heard?.k === kind); return [k * 0.05, turned]; } }
  if (R[how]) assert(!near, `${kind} ${how} ${d}: the ear says it is heard, and it never is`); return [Infinity, turned];
}
function foe(kind, d, how) { const { g, s, hold } = setup(kind, d, how); for (let k = 1; k <= 240; k++) { hold(); g.sim.step(0.05); g.flush(); const q = s.foes[kind]; if (q && (kind === 'hush' ? q._go?.why === 'noise' : q._tell > 0 || q.mode === 'charge')) return k * 0.05; } return Infinity; }
const show = t => (t === Infinity ? 'never' : t.toFixed(2) + ' s').padStart(7), T = {};
console.log('seconds until it comes'.padEnd(24) + DS.map(d => (d + ' m').padStart(7)).join(' '));
for (const kind of ['hush', 'suet']) for (const how in R) { const a = DS.map(d => rule(kind, d, how)); T[kind + how] = a.map(x => x[0]); console.log(`${kind} ${how}`.padEnd(24) + a.map(x => show(x[0])).join(' '));
  if (kind === 'hush') DS.forEach((d, i) => { if (d < 1.9) return; /* that near she sees you, whatever way she is facing */ const f = foe(kind, d, how); assert(f === a[i][0] || Math.abs(f - a[i][0]) < 0.2, `${kind} ${how} ${d} m: rule ${a[i][0]}, in the game ${f}`); if (a[i][0] > 0.5 && a[i][0] < 99) assert(a[i][1] > 0 && a[i][1] < a[i][0] * 0.6, 'it turns its head well before it comes'); }); }
const [, h25] = T.hushwalk, [, s25] = T.suetwalk; assert(h25 > 1.6 && h25 < 2.3, 'about two seconds of walking for the Hush'); assert(s25 > 0.7 && s25 < 1.1, 'about one for the cook'); assert(T.hushcreep.every(t => t === Infinity)); assert(T.suetcreep[0] > 2 && T.suetcreep[1] === Infinity); assert(T.hushrun.slice(0, 4).every(t => t < 0.45) && T.suetrun.slice(0, 4).every(t => t < 0.3));
{ // stop in time and it calms down; a pan at once for the cook, two for her
  const { g, s, hold } = setup('hush', 2.5, 'walk'), api = g.sim.api, go = (on, n, r = 0) => { let h = false; for (let k = 0; k < n; k++) { const f = hold(on); s.t += 0.05; api.noises.length = 0; const p = s.players.p0; if (on) api.noise(p.x, 0, p.z, 5, 'p0', 1); if (r && !k) api.noise(p.x, 0, p.z, r, 'p0'); h ||= !!suspect(api, f, 0.05).heard; } return h; };
  assert(!go(true, 30)); assert(s.foes.hush.sus.p0 > NOTICE); assert(!go(false, 65)); assert(!s.foes.hush.sus.p0, 'forgotten'); assert(!go(false, 2, 8)); assert(s.players.p0.loud.r === 8); assert(go(false, 2, 8), 'the second pan');
  const c = setup('suet', 3, 'walk'), f = c.hold(false); c.s.t += 0.05; c.g.sim.api.noises.length = 0; c.g.sim.api.noise(-14, 0, -17, 8, 'p0'); assert(suspect(c.g.sim.api, f, 0.05).heard, 'one pan is enough for the cook');
}
console.log('earshot ok');
