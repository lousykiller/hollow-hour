// THE STRINGS COME DOWN. Every boss ends like this, and by no clock: he is beaten and standing still, the threads somebody else has been
// moving him by are let down within reach, and the party pulls them out of the dark, one each. Alone you pull them one after the other.
// Nothing can hurt anybody meanwhile and nothing can go wrong. Whoever has pulled theirs helps with the next one, so a friend who has
// put the phone down holds nobody up. What he promised still hangs over him afterwards, by finer threads: that is what his case is for.
// state.boss.pull = { t, n, q: [0..1 per string], who: {pid: which string is in their hands}, end }. Drawn by render/characters/strings.js.
import { PULL } from '../../shared/foes.js';
import * as lib from '../features/lib.js';
import { list, size, clamp } from './util.js';

const effort = (api, pid) => lib['effort']?.(api, pid) ?? 1;   // how well the thumb is pulling, 0 to about 1.3; a plain hold is 1
const ID = 'pull:string';
/** Call every step once he is beaten. True when the last string is down: only then does his fight end. */
export function pulled(api, f, dt) {
  const s = api.state, B = s.boss; if (!B) return true;
  let P = B.pull; if (!P) { const n = Math.max(PULL.least, size(s)); P = B.pull = { t: -PULL.lead, n, q: Array(n).fill(0), who: {}, end: 0 }; api.music('silence'); for (const p of list(s)) { p.snag = 0; if (p.st === 'asleep') api.wake(p.pid); } }
  const was = P.t; P.t += dt; f.tgt = null; f.tell = 0; f._rch = null; f._see = null; B.hit = null; if (P.t < 0) return false;
  if (was < 0) { api.sfx('strings_up', f.x, f.y + 3, f.z); api.sfx('hush_glide', f.x, f.y + 3, f.z, { vol: 0.5 }); }
  if (P.end) { P.end += dt; return P.end > PULL.rest; }
  const on = list(s).filter(p => p.st === 'ok' && p.hold?.id === ID); for (const pid in P.who) if (!on.some(p => p.pid === pid)) delete P.who[pid];
  for (const p of on) { let i = P.who[p.pid]; if (i === undefined || P.q[i] >= 1) i = P.who[p.pid] = pick(P, p.pid); if (i < 0) continue;
    P.q[i] = Math.min(1, P.q[i] + dt * effort(api, p.pid) / (size(s) === 1 ? PULL.alone : PULL.each));
    if ((p._pl = (p._pl || 0) - dt) <= 0) { p._pl = PULL.heave; api.sfx('hand_strain', f.x, f.y + 2.5, f.z, { vol: 0.5 }); }
    if (P.q[i] >= 1) { delete P.who[p.pid]; p._pl = 0; api.stat(p.pid, 'strings', 1); api.sfx('scare_thread_snap', f.x, f.y + 2, f.z); api.shake(0.3); api.emit({ t: 'fx', k: 'string', x: f.x, y: f.y + 2, z: f.z, i }); } }
  if (P.q.every(v => v >= 1)) { P.end = dt; P.who = {}; api.sfx('scare_strings_fold', f.x, f.y + 2, f.z); api.sfx('body_thud', f.x, f.y, f.z); api.shake(0.5); }
  return false;
}
// the one they had begun; else one that nobody has, begun ones first; else they lend a hand with the one that is furthest from done
function pick(P, pid) { const held = Object.entries(P.who).filter(([k]) => k !== pid).map(([, i]) => i), left = P.q.map((v, i) => i).filter(i => P.q[i] < 1), free = left.filter(i => !held.includes(i)); return free.length ? free.sort((a, b) => P.q[b] - P.q[a])[0] : left.length ? left.sort((a, b) => P.q[a] - P.q[b])[0] : -1; }
export default {
  id: 'pull', step() {},
  prompts(api, pid, out) {
    const s = api.state, P = s.boss?.pull, f = P && s.foes[s.boss.id], p = s.players[pid]; if (!f || P.t < 0 || P.end || p.carry || Math.abs(p.y - f.y) > 3) return;
    const i = P.who[pid] ?? pick(P, pid); if (i < 0) return; const alone = Object.entries(P.who).some(([k, j]) => k !== pid && j === i);
    out.push({ id: ID, x: f.x, y: f.y + 1.9, z: f.z, label: alone ? 'Help pull' : 'Pull the string', icon: 'pull', hold: 99, always: 1, pri: 9, p: clamp(P.q[i], 0, 1) });
  },
};
