// THE HEARING LESSON (Rama: explain the sound indicator in the beginning). On the way to the place cards the Hush hums behind a wall. Somebody walks: she grows suspicious, by the
// very rule that holds all night (shared/hearing.js), the humming stops dead, and the ear on that player's screen fills. They creep, and it goes on. Nobody can be caught: there is only a sound.
// When everybody has crept for a moment her humming goes away into the house and the host is pleased. If the time runs out it goes away all the same and he says nothing: he never lies.
//   state.ears = { ph: 'hum'|'say'|'try'|'go', t, she: { kind: 'hush', wall: 1, x, y, z, mode, sus }, d: [dx, dz], ok: { pid: seconds crept } }, only while it plays. flags.lesson_ears after it.
// The hiding lesson (foes/visit.js) comes first and is left as it is. A jump to a later chapter never plays this.
import { is, flag } from './lib.js'; import { suspect } from '../foes/util.js'; import { LINE_S } from '../../shared/line_s.js'; import { NOTICE } from '../../shared/hearing.js';
export const EARLESSON = { from: 3, soon: 6, hum: 2.8, creep: 1.6, max: 40, off: 2.6, beyond: 0.8, speed: 5, still: 1.2, knock: 8, away: 1.5 };
const L = EARLESSON;

/** Which wall she is behind: the one they are looking at, or nearly, if it is not far. */
function wallFor(api, p) {
  const b = api.world.ROOMS[p.room]?.b; if (!b) return null; const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw);
  return [[-1, 0, p.x - b[0]], [1, 0, b[2] - p.x], [0, -1, p.z - b[1]], [0, 1, b[3] - p.z]].map(([x, z, d]) => ({ x, z, d, w: (1 - (x * fx + z * fz)) * 6 + d })).sort((a, b) => a.w - b.w)[0];
}
const lead = (s, ids) => ids.find(pid => !((s.ears.ok[pid] || 0) >= L.creep)) ?? ids[0];
const spot = (api, p, d) => { const b = api.world.ROOMS[p.room]?.b, w = !b ? L.off : d[0] < 0 ? p.x - b[0] : d[0] > 0 ? b[2] - p.x : d[1] < 0 ? p.z - b[1] : b[3] - p.z, k = Math.min(L.off, Math.max(0, w) + L.beyond); return { x: p.x + d[0] * k, y: p.y, z: p.z + d[1] * k }; };

export const ears = {
  id: 'ears',
  step(api, dt) {
    const s = api.state; let e = s.ears; const over = !is(api, 'a1_cards') || s.scene || s.chase || s.flags.lesson_ears;
    if (over) { if (e) s.ears = null; return; }
    const ids = api.present().filter(pid => s.players[pid].room && s.players[pid].room !== 'yard'); if (!ids.length) return;
    if (!e) { // when nobody is talking, and nobody is about to
      if (s.stepT < L.from || !api.quiet() || s.puz.later?.some(l => l.at - s.t < L.soon)) return; const p = s.players[ids[0]], w = wallFor(api, p); if (!w) return;
      e = s.ears = { ph: 'hum', t: 0, d: [w.x, w.z], ok: {}, she: { kind: 'hush', wall: 1, ...spot(api, p, [w.x, w.z]), mode: 'glide', sus: {} } }; return;
    }
    e.t += dt; const f = e.she, p = s.players[lead(s, ids)], q = spot(api, p, e.d), d = Math.hypot(q.x - f.x, q.z - f.z), k = Math.min(1, L.speed * dt / Math.max(d, 1e-4)); f.x += (q.x - f.x) * k; f.z += (q.z - f.z) * k; f.y = q.y; // she keeps up with them, on the other side
    if (e.ph === 'hum') { if (e.t < L.hum) return; e.ph = 'say'; e.t = 0; api.say('host_ears', { who: 'voice' }); return; }
    if (e.ph === 'go') { if (e.t > L.away) { s.ears = null; flag(api, 'lesson_ears'); } return; }
    const { heard, notice } = suspect(api, f, dt, { keep: NOTICE });
    if (heard) { e.hush = L.still; if (!(e.knock > s.t)) { e.knock = s.t + L.knock; api.sfx('body_thud', f.x, f.y + 1.2, f.z, { vol: 0.45 }); } } else if (notice) e.hush = Math.max(e.hush || 0, 0.3); else e.hush = Math.max(0, (e.hush || 0) - dt); // a hand flat on the other side of the wall
    const mode = e.hush > 0 ? 'listen' : 'glide'; if (mode === 'listen' && f.mode !== 'listen') api.sfx('hush_hear', f.x, f.y + 1.5, f.z, { vol: 0.5 }); f.mode = mode;
    for (const pid of ids) { const o = s.players[pid]; if (o.sneak && o.anim === 'sneak' && !((f.sus[pid] || 0) >= NOTICE)) e.ok[pid] = Math.round(Math.min(L.creep, (e.ok[pid] || 0) + dt) * 100) / 100; }
    if (e.ph === 'say') { if (e.t > LINE_S.host_ears + 0.4) { e.ph = 'try'; e.t = 0; } return; }
    const all = ids.every(pid => e.ok[pid] >= L.creep); if (!all && e.t < L.max || all && f.mode === 'listen') return;
    e.ph = 'go'; e.t = 0; f.mode = 'glide'; f.sus = {}; if (all) api.say('host_ears_done', { who: 'voice' }); // humming again first, and then farther and farther off: a dead stop would mean she had heard somebody
  },
};
