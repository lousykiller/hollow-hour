// The boy in the walls. Optional. Three blank walls, one secret knock, then the dumbwaiter to his den. Closes when act 6 begins.
import { P, key, nearP, flag, act, cool, find, sayLater, walkTo, nearest, linkedN } from './lib.js';

export const SPOTS = ['ge_1', 'ge_2', 'ge_3'], SPOT_ACT = [2, 3, 5];
// Shave and a haircut: when each knock lands, in beats.
export const RHYTHM = [0, 1, 1.5, 2, 3];
export const trailOpen = api => act(api) >= 2 && act(api) <= 5;
export const wallOpen = (api, i) => trailOpen(api) && act(api) >= SPOT_ACT[i] && !api.state.puz.gerald.k[i] && !(+i === 0 && !api.state.flags.power_on);
export function knockOk(taps, slack = 0.23) { // taps: ms of each knock. Any speed is fine, the shape is what counts.
  if (!Array.isArray(taps) || taps.length !== 5 || taps.some((t, i) => !Number.isFinite(t) || (i && t <= taps[i - 1]))) return false;
  const beat = (taps[4] - taps[0]) / 3; if (beat < 120 || beat > 1500) return false; return RHYTHM.every((b, i) => Math.abs((taps[i] - taps[0]) / beat - b) <= slack);
}
export const gerald = {
  id: 'gerald',
  init(api) { api.state.puz.gerald = { k: [0, 0, 0], miss: 0, met: 0 }; },
  prompts(api, pid, out) {
    const z = api.state.puz.gerald, A = api.anchors; if (!z) return;
    SPOTS.forEach((a, i) => { if (wallOpen(api, i)) P(api, pid, out, 'gerald', 'k' + i, a, 'Knock', { icon: 'knock', pri: 2, r: 1.8 }); });
    if (!api.state.flags.power_on) return;
    if (z.k.every(Boolean) && trailOpen(api) && A.de_dumb) P(api, pid, out, 'gerald', 'lift', 'ki_dumb', 'Climb in the dumbwaiter', { icon: 'lift', pri: 2 });
    if (A.de_dumb) { P(api, pid, out, 'gerald', 'back', 'de_dumb', 'Back down to the kitchen', { icon: 'lift' }); if (z.met && (api.has('duck') || api.state.puz.dollhouse.duck) && !api.state.puz.kind.gerald) P(api, pid, out, 'gerald', 'duck', 'de_gerald', api.has('duck') ? 'Give Gerald his duck' : 'Tell Gerald about the giant duck', { icon: 'duck', pri: 5 }); }
  },
  use(api, pid, pr) {
    const k = key('gerald', pr), z = api.state.puz.gerald, A = api.anchors; if (!k) return;
    if (k[0] === 'k' && wallOpen(api, k[1])) { api.emit({ t: 'puzzle', k: 'gerald', open: 1, spot: +k[1], to: pid }); return; }
    if (k === 'lift') {
      if (!z.k.every(Boolean) || !trailOpen(api) || !A.de_dumb) return;
      const s = api.state.players[pid].slot; api.sfx('dumbwaiter', A.ki_dumb.x, 1, A.ki_dumb.z); api.tp(pid, A.de_dumb.x - 0.8 - (s % 2) * 0.8, A.de_dumb.y, A.de_dumb.z + (s >> 1) * 0.8, Math.PI); api.emit({ t: 'fade', to: pid });
      if (!z.met) { z.met = 1; z.wait = api.t; flag(api, 'gerald_found'); api.badge('found_gerald'); api.stat(pid, 'solves', 1); api.broadcast({ t: 'gerald_met', pid });
        api.state.npcs.gerald = { kind: 'gerald', x: A.de_gerald.x, y: A.de_gerald.y, z: A.de_gerald.z, yaw: 0, mode: 'wave' };
        z.talk = 1e9; }
    }
    if (k === 'back') { api.tp(pid, A.ki_dumb.x + 1, 0, A.ki_dumb.z, -Math.PI / 2); api.emit({ t: 'fade', to: pid }); }
    if (k === 'duck' && z.met) { const had = api.take('duck'); if (!had && !api.state.puz.dollhouse.duck) return; api.state.puz.kind.gerald = 1; api.say(had ? 'kind_gerald' : 'kind_gerald_big'); api.stat(pid, 'kind', 1); }
  },
  puz(api, pid, a) { // {spot, taps:[ms x5]}
    const z = api.state.puz.gerald, i = a?.spot; if (!(i in SPOTS) || !wallOpen(api, i) || !nearP(api, pid, SPOTS[i], 3)) return; const q = api.anchors[SPOTS[i]];
    if (!knockOk(a.taps, 0.23 + z.miss * 0.06)) { z.miss++; api.say('knock_wrong'); api.stat(pid, 'wrong', 1); return; } // kinder every miss
    z.k[i] = 1; const n = z.k.filter(Boolean).length; api.sfx('two_bits', q.x, q.y + 1, q.z); api.say(n === 1 ? 'ge_knock_first' : 'knock_right'); find(api, pid, 'ge_note_' + n); api.emit({ t: 'note', id: 'ge_note_' + n });
    if (n === 1) z.more = { t: api.t + 6, pid };   // and then, when nobody is waiting for it, a second one
    if (n === 3) { api.say('lift_works'); api.sfx('ding', api.anchors.ki_dumb.x, 1, api.anchors.ki_dumb.z); }
  },
  /** He counts people through the wall. The number is only written down while it is true: four of you came in, and nobody has found Wren yet. */
  count(api) {
    const z = api.state.puz.gerald; if (!z.more || api.t < z.more.t || api.state.chase || api.state.scene) return;
    const id = linkedN(api) === 4 && !api.state.flags.wren_found ? 'ge_note_five' : 'ge_note_more', q = api.anchors[SPOTS[z.k.indexOf(1)]]; find(api, z.more.pid, id); api.sfx('page', q.x, q.y + 0.4, q.z); api.emit({ t: 'note', id }); z.more = null;
  },
  meet(api) { // he starts when everybody is up here, or after 20 s, and never while something is chasing the others
    const z = api.state.puz.gerald; if (!z.wait || api.state.chase) return; const up = api.present().filter(p => api.state.players[p].room === 'den'); if (!up.length || (up.length < api.present().length && api.t - z.wait < 20)) return;
    const kid = api.state.flags.onemore_seen, T = kid ? 63 : 50; z.wait = 0; flag(api, 'quiet', api.t + T); z.talk = api.t + T;
    sayLater(api, [1.5, 'ge_meet_1'], [5.5, 'ge_meet_2'], [10, 'ge_meet_3'], [16.5, 'ge_year_1'], [20.5, 'ge_year_2'], [24.5, 'ge_year_3'], [36.5, 'ge_bowls'], [44.5, 'ge_join'], ...(kid ? [[50.5, 'ge_onemore']] : []));   // the gap after ge_year_3 is the point
  },
  follow(api, dt) { // he comes along, a little behind, once he has asked
    const n = api.state.npcs.gerald, z = api.state.puz.gerald; if (!n || api.t < z.talk || api.state.flags.gerald_busy) return;
    const [who, d] = nearest(api, n); if (!who || d < 3) { n.mode = 'idle'; return; } n.mode = d > 7 ? 'run' : 'walk'; walkTo(api, n, api.state.players[who], d > 7 ? 5.2 : 3.4, dt);
    if (act(api) < 6 && cool(api, 'ge_chat', 45)) api.say('ge_chat');
  },
  step(api, dt) { gerald.count(api); gerald.meet(api); gerald.follow(api, dt); // anyone still up there when the trail closes comes down
    const A = api.anchors; if (A.de_dumb && act(api) === 6) for (const [pid, p] of Object.entries(api.state.players)) if (p.room === 'den') api.tp(pid, A.ki_dumb.x + 1, 0, A.ki_dumb.z, 0);
  },
};
