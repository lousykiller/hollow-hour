// THE HOUSE LEARNS YOU. What each player tends to do, kept from the first minute, and what the house does with it:
// she goes for whoever lags behind, she remembers where you like to hide, and the Voice remarks on it (lines vn_*, docs/STORY.md).
// state.habits = { p: {pid: {first, lag, run, looks, hides:{anchor: times}, last, ...}}, seen: {room: 1}, order: [pid of who was first into each new room], said: {line: t}, t, boo }
// A remark is only ever made while it is true.
import { SCRIPT } from '../../shared/script.js';
import { list, awake, upright, dist, clamp, size, wrap, roomOf } from './util.js';

const act = s => +(/^a(\d)/.exec(s.step || '')?.[1] ?? -1);
export const habitsOf = s => s.habits ||= { p: {}, seen: {}, order: [], said: {}, t: -999, boo: null };
export const habit = (s, pid) => habitsOf(s).p[pid] ||= { first: 0, lag: 0, run: 0, looks: 0, hides: {}, last: null, far: 0, still: 0, on: 0, off: 0, y: null, back: 0 };
/** how often this player has used the hiding place they are in now */
export const knownHide = (s, p) => p.hide ? habit(s, p.pid).hides[p.hide] || 0 : 0;
/** the hiding place this player would run to: the last one, if they have used it before */
export const lastHide = (s, pid) => s.habits?.p[pid]?.last || null;
/** who she would rather have: metres she is willing to walk further for somebody who always trails behind */
export const taste = (s, p) => 2.2 * (s.habits?.p[p.pid]?.lag || 0);
/** a fright happened, to one player or to all of them */
export const startled = (s, to = null) => { const H = habitsOf(s); H.boo = { t: s.t, to, y: {} }; for (const p of list(s)) H.boo.y[p.pid] = [p.yaw, p.y]; };

const GAP = 140; // seconds between two remarks
function remark(api, id, p, why) { // named lines go to everybody, the rest only to the one it is true for
  const s = api.state, H = habitsOf(s), key = SCRIPT[`${id}_${p.char}`] ? `${id}_${p.char}` : id; if (!SCRIPT[key] || H.said[key] !== undefined || s.t - H.t < (why === 'now' ? 45 : GAP)) return false;
  H.said[key] = Math.round(s.t); H.t = s.t; api.say(key, { who: 'voice', ...(key === id && size(s) > 1 ? { to: p.pid } : {}) }); return true;
}

export default {
  id: 'habits',
  init(api) { habitsOf(api.state); },
  step(api, dt) {
    const s = api.state, H = habitsOf(s), a = act(s); if (a < 1 || s.scene) return; const ps = awake(s), many = ps.length > 1;
    for (const p of ps) {
      const h = habit(s, p.pid), room = roomOf(api, p), run = p.anim === 'run' ? 1 : 0, moving = run || p.anim === 'walk' || p.anim === 'sneak'; h.run += (run - h.run) * Math.min(1, dt / 40);
      if (room && !H.seen[room]) { H.seen[room] = 1; if (many) { H.order.push(p.pid); if (H.order.length > 6) H.order.shift(); h.first++; } }
      // behind: far from every friend, and not because they went ahead
      const d = many ? Math.min(...ps.filter(q => q !== p).map(q => dist(p, q) + Math.abs(p.y - q.y) * 2)) : 0, trailing = d > 10 && H.order[H.order.length - 1] !== p.pid;
      h.far = trailing && p.st === 'ok' ? h.far + dt : 0; if (many) h.lag = clamp(h.lag + (trailing ? dt / 45 : d < 5 ? -dt / 90 : 0), 0, 1);
      // looking over a shoulder: turned right round and back again within three seconds, on the move
      if (h.y === null) h.y = p.yaw; const off = Math.abs(wrap(p.yaw - h.y)); if (h.back) { h.back += dt; if (off < 0.8) { if (h.back < 3.2) h.looks++; h.back = 0; } else if (h.back > 3.2) { h.back = 0; h.y = p.yaw; } } else { if (off > 2.2) h.back = 0.01; else h.y = wrap(h.y + wrap(p.yaw - h.y) * Math.min(1, dt * 1.6)); }
      h.still = moving || p.st !== 'ok' ? 0 : h.still + dt; if (p.torch) { h.on = Math.min(9, h.on + dt); h.off = 0; } else if (p.st === 'ok') { h.off += dt; if (h.off > 25) h.on = 0; } else h.off = 0;
    }
    if (H.boo && s.t - H.boo.t > 1.4) H.boo = null;
    if (a > 5 || s.boss || s.arm || s.chase && s.chase.ph) return; // he keeps quiet when it matters
    const L = H.order.slice(-3);
    for (const p of upright(s)) { const h = habit(s, p.pid);
      if (H.boo && (!H.boo.to || H.boo.to === p.pid) && H.boo.y[p.pid] && s.t - H.boo.t > 0.25 && (Math.abs(wrap(p.yaw - H.boo.y[p.pid][0])) > 1.3 || p.y - H.boo.y[p.pid][1] > 0.35)) { const b = H.boo; H.boo = null; if (b && !s.foes.hush?.tgt && remark(api, 'vn_jump', p, 'now')) return; }
      if (s.foes.hush?.vis && s.foes.hush.tgt) continue;
      if (h.far > 20 && remark(api, 'vn_lag', p)) return;
      if (many && L.length === 3 && L.every(q => q === p.pid) && remark(api, 'vn_first', p)) return;
      if (h.on > 5 && h.off > 10 && (p.batt ?? 1) > 0.1 && remark(api, 'vn_dark', p)) return;
      if (a >= 2 && h.looks >= 5 && remark(api, 'vn_look', p)) return;
      if (a >= 2 && h.still > 25 && remark(api, 'vn_still', p)) return;
    }
  },
  event(api, ev) {
    if (ev.t !== 'hide') return; const s = api.state, p = s.players[ev.pid]; if (!p) return; const h = habit(s, ev.pid); h.hides[ev.at] = (h.hides[ev.at] || 0) + 1; h.last = ev.at;
    if (h.hides[ev.at] === 2 && act(s) <= 5) remark(api, 'vn_hide', { ...p, pid: ev.pid }, 'now'); // the warning: the next time she knows it too
  },
};
