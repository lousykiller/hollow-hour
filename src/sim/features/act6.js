// The truth, and 3:08: cylinders, projector, the gift, the great bells, letting go.
import { P, key, flag, holding, is, nearP, SONG, cool } from './lib.js';

export const cylinders = {
  id: 'cylinders',
  init(api) { api.state.puz.cylinders = { in: [] }; },
  prompts(api, pid, out) { if (is(api, 'a6_clock')) for (const n of [1, 2, 3]) if (api.has('cyl_' + n)) { P(api, pid, out, 'cylinders', n, 'fo_cyl', 'Set a voice in the clock', { hold: 1, icon: 'cyl', pri: 4 }); break; } },
  use(api, pid, pr) {
    const n = +key('cylinders', pr), z = api.state.puz.cylinders; if (!n || !is(api, 'a6_clock') || !api.take('cyl_' + n)) return;
    z.in.push(n); api.sfx('cylinder', 2.4, 1.4, 0.5); api.emit({ t: 'voice', n }); if (z.in.length === 3) { flag(api, 'cylinders_in'); api.stat(pid, 'solves', 1); api.sfx('clock_open', 0, 2, 0); api.shake(0.6); }
  },
  solve(api) { const n = [1, 2, 3].find(k => api.has('cyl_' + k)); return n ? [{ go: 'fo_cyl', hold: 'cylinders:' + n, secs: 1 }] : []; },
};

export const FILM_S = 20;
export const film = {
  id: 'film',
  init(api) { api.state.puz.film = { p: 0, run: 0 }; },
  prompts(api, pid, out) { if (is(api, 'a6_film')) P(api, pid, out, 'film', 'crank', 'ws_projector', 'Crank the projector', { hold: 99, icon: 'turn', pri: 4, p: api.state.puz.film.p }); },
  step(api, dt) {
    const z = api.state.puz.film; if (!is(api, 'a6_film')) return; const on = holding(api, 'film:crank').length ? 1 : 0;
    if (z.run && !on && z.p < 1) { api.sfx('film_sag', 0, 1.5, -6.5); if (cool(api, 'film', 12)) api.say('film_stop'); } z.run = on;
    if (on) { const b = z.p; z.p = Math.min(1, z.p + dt / FILM_S); for (const [at, id] of [[0.1, 'a6_film_1'], [0.75, 'a6_film_2']]) if (b < at && z.p >= at) api.say(id); if (b < 0.45 && z.p >= 0.45) for (const p of api.present()) api.say('film_frame_' + (api.state.players[p].slot % 4 + 1), { to: p }); if (z.p >= 1) { flag(api, 'film_done'); z.run = 0; } }
  },
  solve: () => [{ go: 'ws_projector', hold: 'film:crank', secs: 99 }],
};

export const gift = {
  id: 'gift',
  prompts(api, pid, out) { if (is(api, 'a6_give') && api.has('cyl_blank')) P(api, pid, out, 'gift', 'give', 'ws_hush', 'Hold out the cylinder', { hold: 2, icon: 'cyl', pri: 6, r: 2.6 }); },
  use(api, pid, pr) { if (pr === 'gift:give' && is(api, 'a6_give') && api.take('cyl_blank')) { flag(api, 'hush_voice'); flag(api, 'verses', 5); flag(api, 'giver', pid); api.stat(pid, 'solves', 1); } },
  solve(api) { return api.has('cyl_blank') ? [{ go: 'ws_hush', hold: 'gift:give', secs: 2 }] : api.state.puz.items.cyl_blank ? [{ go: 'ws_blank', use: 'items:cyl_blank' }] : []; },
};

export const GREAT = { moon: 'to_bell_moon', star: 'to_bell_star', bird: 'to_bell_bird', door: 'to_bell_door' };
export const greatbells = {
  id: 'greatbells',
  init(api) { api.state.puz.greatbells = { last: null, n: 0, t: 0, prog: 0, rounds: 0, ok: 0 }; },
  need: api => Math.max(1, Math.min(3, api.present().length)),
  prompts(api, pid, out) { if (api.state.act === 7 && !is(api, 'a7_dawn')) for (const k in GREAT) P(api, pid, out, 'greatbells', k, GREAT[k], 'Ring the ' + k + ' bell', { icon: k, h: 1.6, pri: 2, r: 2.6 }); },
  use(api, pid, pr) {
    const k = key('greatbells', pr), z = api.state.puz.greatbells, q = api.anchors[GREAT[k]]; if (!q) return;
    if (z.last === k && api.t - z.t < 0.5) return; const gap = api.t - z.t; z.last = k; z.n++; z.t = api.t; z.by = pid; api.sfx('greatbell', q.x, q.y + 3, q.z, { note: k, rate: { moon: 1, star: 1.189, bird: 1.335, door: 0.891 }[k] }); api.noise(q.x, q.y, q.z, 30, pid);
    if (!is(api, 'a7_p4') || !api.state.flags.keeper_dark || z.ok) return;
    if (k === SONG[z.prog]) { if (++z.prog === 5) { z.prog = 0; z.rounds++; api.emit({ t: 'songround', n: z.rounds }); api.stat(pid, 'solves', 1); if (z.rounds >= greatbells.need(api)) z.ok = 1; } }
    else if (gap >= 0.4) { z.prog = k === 'moon' ? 1 : 0; api.stat(pid, 'wrong', 1); }   // two bells at once is a fumble, not a mistake
  },
  solve(api) { const z = api.state.puz.greatbells; return z.ok || !api.state.flags.keeper_dark ? [{ go: 'to_hush', wait: 1 }] : [{ go: GREAT[SONG[z.prog]], use: 'greatbells:' + SONG[z.prog] }]; },
};

// Hold the minute hand together, then let go together. He is holding the other side.
// Anyone who keeps holding for STAY_S after the words change has chosen to stay: the wrong ending, and a way back from it.
export const HOLD_S = 4, STAY_S = 20, LONE_S = 15;
export const letgo = {
  id: 'letgo',
  init(api) { api.state.puz.letgo = { phase: 'hold', t: 0, tries: 0, first: 0, goT: 0, hands: [] }; },
  window: api => 1.4 + 0.4 * api.state.puz.letgo.tries,       // forgiving, and kinder every time
  prompts(api, pid, out) {
    const z = api.state.puz.letgo; if (is(api, 'end_minute')) { P(api, pid, out, 'letgo', 'again', 'to_hand', 'Try again', { hold: 1, icon: 'clock', pri: 9, r: 3.2 }); return; }
    if (!is(api, 'a7_letgo') || api.state.flags.let_go) return;
    P(api, pid, out, 'letgo', 'hand', 'to_hand', z.phase === 'hold' ? 'Hold on' : api.t - z.goT > 5 ? 'STAY FOREVER?' : 'LET GO', { hold: 99, icon: 'clock', pri: 9, r: 3.2, p: z.phase === 'hold' ? Math.min(1, z.t / HOLD_S) : 1 });
  },
  use(api, pid, pr) { if (pr === 'letgo:again' && is(api, 'end_minute')) { Object.assign(api.state.puz.letgo, { phase: 'hold', t: 0, first: 0, hands: [] }); api.goto('a7_letgo'); } },
  step(api, dt) {
    if (!is(api, 'a7_letgo') || api.state.flags.let_go) return; const z = api.state.puz.letgo, h = holding(api, 'letgo:hand');
    if (z.phase === 'hold') {
      const all = h.length > 0 && api.present().every(p => h.includes(p)); z.lone = h.length && !all ? (z.lone || 0) + dt : 0;   // somebody put their phone down: after LONE_S the rest go without them
      z.t = all || z.lone > LONE_S ? z.t + dt : Math.max(0, z.t - dt * 2);
      if (z.t >= HOLD_S) { z.phase = 'go'; z.first = 0; z.goT = api.t; z.hands = h; api.emit({ t: 'letgo' }); api.sfx('hand_strain', 0, 21, -27.5); }
      return;
    }
    const still = z.hands.filter(p => h.includes(p)); if (!z.first && still.length < z.hands.length) z.first = api.t;
    if (still.length && api.t - z.goT > STAY_S) { flag(api, 'stayed', still[0]); api.badge('one_more_minute'); api.goto('end_minute'); return; }
    if (still.length) return;
    if (api.t - z.first <= letgo.window(api)) { flag(api, 'let_go'); api.badge('three_oh_eight'); return; }
    z.phase = 'hold'; z.t = 0; z.tries++; api.say('letgo_late'); api.shake(0.5);
  },
  solve(api) {
    if (is(api, 'end_minute')) return [{ go: 'to_hand', hold: 'letgo:again', secs: 1 }];
    return api.state.flags.let_go ? [{ go: 'to_hand', wait: 1 }] : api.state.puz.letgo.phase === 'go' ? [{ go: 'to_hand', release: 1, who: 'all' }] : [{ go: 'to_hand', hold: 'letgo:hand', secs: 99, who: 'all' }];
  },
};
