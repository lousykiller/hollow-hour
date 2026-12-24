// The truth, and 3:08: cylinders, projector, the gift, the great bells, letting go.
import { P, key, flag, holding, effort, is, songOf, cool, linkedN, holder } from './lib.js';
import { lit } from '../foes/util.js';
import { FILM_S, filmAt } from '../../shared/film.js';
/** The great pendulum swings from the winding of the house until the machine has its voices. Then it stops by itself. */
export const swinging = s => !!s.flags.house_wound && !s.flags.cylinders_in;

// Three voices, and a pendulum that knocks the arm out of the groove. Somebody holds it still while the others set the voices; alone it only takes longer.
export const SET_S = 1.2, SWING_S = 3.2;
export const cylinders = {
  id: 'cylinders',
  init(api) { api.state.puz.cylinders = { in: [] }; },
  mine(api, pid) { // everybody gets a different voice, and keeps it until it is set
    const have = [1, 2, 3].filter(n => api.has('cyl_' + n)), now = +key('cylinders', api.state.players[pid].hold?.id ?? '');
    return have.includes(now) ? now : have.find(n => !holder(api, 'cylinders:' + n, pid));
  },
  prompts(api, pid, out) {
    if (!is(api, 'a6_clock')) return; const n = cylinders.mine(api, pid), still = !swinging(api.state) || holder(api, 'cylinders:pend');
    if (n) P(api, pid, out, 'cylinders', n, 'fo_cyl', 'Set a voice in the clock', { hold: still ? SET_S : SWING_S, icon: 'cyl', pri: 4 });
    if (swinging(api.state) && linkedN(api) > 1 && (!still || holder(api, 'cylinders:pend') === pid)) P(api, pid, out, 'cylinders', 'pend', 'fo_pend', 'Hold the pendulum', { hold: 99, icon: 'hand', pri: 4, p: 1 });
  },
  step(api) { if (is(api, 'a6_clock') && swinging(api.state) && !holder(api, 'cylinders:pend') && cool(api, 'pend', 1.5)) api.sfx('hold_tick', 0, 4.4, 0.6); },
  hold(api, pid, pr, t) { if (+key('cylinders', pr) && t > 0.8 && swinging(api.state) && linkedN(api) > 1 && !holder(api, 'cylinders:pend') && !api.state.puz.cylinders.told) { api.state.puz.cylinders.told = 1; api.say('clock_swing'); } },
  use(api, pid, pr) {
    const n = +key('cylinders', pr), z = api.state.puz.cylinders; if (!n || !is(api, 'a6_clock') || !api.take('cyl_' + n)) return;
    z.in.push(n); api.sfx('cylinder', 2.4, 1.4, 0.5); api.emit({ t: 'voice', n }); if (z.in.length === 3) { flag(api, 'cylinders_in'); api.stat(pid, 'solves', 1); api.sfx('clock_open', 0, 2, 0); api.sfx('clunk', 0, 4, 0.4); api.shake(0.6); }
  },
  solve(api) {
    const ps = api.present(), left = [1, 2, 3].filter(k => api.has('cyl_' + k)), set = n => ({ go: 'fo_cyl', hold: 'cylinders:' + n, secs: SET_S }); if (ps.length < 2 || !swinging(api.state)) return left.slice(0, 1).map(set);
    const pend = ps.find(q => holder(api, 'cylinders:pend') === q) ?? ps[0], free = left.filter(n => !holder(api, 'cylinders:' + n)), out = [{ pid: pend, go: 'fo_pend', hold: 'cylinders:pend', secs: 99 }];
    for (const pid of ps) { if (pid === pend) continue; const now = +key('cylinders', api.state.players[pid].hold?.id ?? ''), n = left.includes(now) ? now : free.shift(); if (n) out.push({ pid, ...set(n) }); }
    return out;
  },
};

// The crank turns the reels, and then the old lamp has to catch. Alone it does that by itself. With friends it wants waking: somebody shines a flashlight into the machine,
// and if nobody thinks of it the lamp gives in after a while. No picture until it burns; from then on it stays lit, the room goes dark, and everybody can watch.
// Three or four: somebody pulls the sheet straight at each side. Without them it is slower and hangs crooked, and never stops.
// state.puz.film = { p, turn, run, light, sheet }: turn = the crank is moving, run = the picture is, light = the lamp has caught, sheet 0 to 1 (render draws them).
export const FILM_MIN = 0.625, CATCH_S = 7, SIDES = { left: 'ws_sheet_l', right: 'ws_sheet_r' };
export const film = {
  id: 'film',
  init(api) { api.state.puz.film = { p: 0, turn: 0, run: 0, light: 0, sheet: 1 }; },
  lamp: (api, not) => api.present().find(q => !not.includes(q) && lit(api, api.state.players[q], api.anchors.ws_projector, 0.25, 3.4)),
  prompts(api, pid, out) {
    if (!is(api, 'a6_film')) return; const z = api.state.puz.film, o = { hold: 99, pri: 4, p: z.p };
    P(api, pid, out, 'film', 'crank', 'ws_projector', 'Crank the projector', { ...o, icon: 'turn' });
    if (linkedN(api) > 2 && z.p > 0) for (const k in SIDES) { const h = holder(api, 'film:' + k, pid); if (!h) P(api, pid, out, 'film', k, SIDES[k], 'Pull the sheet', { ...o, icon: 'hand' }); }
  },
  /** The room goes dark for the picture and comes back when it stops. A hand that slips for a moment does not bring the lamps up. */
  dark(api, on, dt) {
    const z = api.state.puz.film; z.gap = on ? 0 : (z.gap ?? 9) + dt;
    if (on && z.was === undefined) { z.was = api.state.lights.workshop || 'on'; api.light('workshop', 'film'); } else if (!on && z.was !== undefined && (z.gap > 1.4 || !is(api, 'a6_film'))) { api.light('workshop', z.was); delete z.was; }
  },
  step(api, dt) {
    const z = api.state.puz.film, at = api.anchors.ws_projector; if (!is(api, 'a6_film')) { if (z?.was !== undefined) film.dark(api, false, dt); return; }
    const crank = holding(api, 'film:crank'), w = crank.length ? effort(api, crank[0]) : 0, on = w > 0.2 ? 1 : 0, back = w < -0.2 && z.light && z.p > (z.mark || 0), n = api.present().length, ends = Object.keys(SIDES).flatMap(k => holding(api, 'film:' + k)).filter(p => effort(api, p) > 0.1), needEnds = Math.max(0, Math.min(2, n - 2));
    if (on && !z.light && z.p < 1) { z.wait = (z.wait || 0) + dt; const by = n > 1 && film.lamp(api, [...crank, ...ends]);
      if (z.wait > (n < 2 ? 1 : by ? 0.6 : CATCH_S)) { z.light = 1; z.by = by || null; api.sfx('torch_on', at.x, 1.3, at.z); } else if (n > 1 && z.wait > 2 && !z.film_dark && api.quiet()) { z.film_dark = 1; api.say('film_dark'); } }
    const run = (on || back) && z.light ? 1 : 0; z.turn = on || back ? w : 0; z.sheet = needEnds ? Math.min(1, ends.length / needEnds) : 1;
    if (z.run && !run && z.p < 1) { api.sfx('film_sag', 0, 1.5, at.z); if (cool(api, 'film', 12)) api.say('film_stop'); } z.run = run; film.dark(api, !!run, dt); if (!run) return;
    if (back) { z.p = Math.max(z.mark || 0, z.p + dt / FILM_S * w); return; }   // turned the wrong way, the film runs backwards, though never past what has been said
    const b = z.p; z.p = Math.min(1, z.p + dt / FILM_S * w * Math.max(FILM_MIN, (1 + Math.min(needEnds, ends.length)) / (1 + needEnds)));
    z.miss = z.sheet >= 1 ? 0 : (z.miss || 0) + dt; if (z.miss > 4 && !z.film_sheet && api.quiet()) { z.film_sheet = 1; api.say('film_sheet'); }
    if (b < filmAt(0.76) && z.p >= filmAt(0.76)) { z.mark = filmAt(0.76); api.say('a6_film_2'); } // the first two cards, COUNT TO A HUNDRED and FOR PIP, are painted on the film itself
    if (b < filmAt(0.35) && z.p >= filmAt(0.35)) { z.mark = filmAt(0.35); for (const p of api.present()) api.say('film_frame_' + (api.state.players[p].slot % 4 + 1), { to: p }); }
    if (z.p > filmAt(0.55) && ends.length && !z.breath) { z.breath = 1; api.say('film_breath', { to: ends[0] }); }   // only the one with a hand on the sheet can tell
    if (z.p > filmAt(0.55) && z.by && !z.shadow) { z.shadow = 1; api.say('film_shadow', { to: z.by }); }
    if (z.p >= 1) { flag(api, 'film_done'); z.run = z.turn = 0; }
  },
  solve(api) {
    const ps = api.present(), z = api.state.puz.film; if (ps.length < 2) return [{ go: 'ws_projector', hold: 'film:crank', secs: 99 }];
    const jobs = [{ go: 'ws_projector', hold: 'film:crank', secs: 99 }, z.light ? { go: { x: 1.4, y: 0, z: -5.4 } } : { go: { x: -0.6, y: 0, z: -4.6 }, shine: 'ws_projector' }, ...(z.p > 0 ? Object.keys(SIDES).map(k => ({ go: SIDES[k], hold: 'film:' + k, secs: 99 })) : [])];
    return ps.slice(0, jobs.length).map((pid, i) => ({ pid, ...jobs[i] }));
  },
};

// She comes no nearer while anybody in the room is moving. One of you holds it out, and everybody else keeps still. Nobody has to be good at it for long.
export const GIVE_S = 4, GIVE_ALONE_S = 2, GIVE_KIND_S = 25;
const MOVING = new Set(['walk', 'run', 'sneak', 'jump', 'fall']);
export const gift = {
  id: 'gift',
  init(api) { api.state.puz.gift = { p: 0, t: 0 }; },
  prompts(api, pid, out) { if (is(api, 'a6_give') && api.has('cyl_blank') && !holder(api, 'gift:give', pid)) P(api, pid, out, 'gift', 'give', 'ws_hush', 'Hold out the cylinder', { hold: 99, icon: 'cyl', pri: 6, r: 2.6, p: api.state.puz.gift?.p ?? 0 }); },
  step(api, dt) {
    if (!is(api, 'a6_give')) return; const s = api.state, z = (s.puz.gift ??= { p: 0, t: 0 }), pid = holding(api, 'gift:give')[0]; if (!pid || !api.has('cyl_blank')) { z.p = Math.max(0, z.p - dt / 6); return; }
    z.t += dt; const here = api.present().filter(q => s.players[q].room === 'workshop'), restless = z.t < GIVE_KIND_S ? here.filter(q => q !== pid && MOVING.has(s.players[q].anim)) : [];
    const f = s.foes.hush, q0 = api.anchors.ws_hush; if (f && Math.hypot(f.x - q0.x, f.z - q0.z) < 2.4) f.z += (q0.z + (restless.length ? 1.65 : 1.2) - f.z) * Math.min(1, dt * 2.5);   // she leans away, and comes back
    if (restless.length) { z.p = Math.max(0, z.p - dt / 10); if (cool(api, 'give_still', 9)) for (const q of restless) api.say('give_still', { to: q }); return; }
    z.p = Math.min(1, z.p + dt / (here.length > 1 ? GIVE_S : GIVE_ALONE_S)); if (z.p < 1 || !api.take('cyl_blank')) return;
    s.players[pid].hold = null; flag(api, 'hush_voice'); flag(api, 'verses', 5); flag(api, 'giver', pid); api.stat(pid, 'solves', 1);
  },
  solve(api) {
    if (api.has('cyl_blank')) return api.present().map((pid, i) => ({ pid, go: i ? 'ws_m_' + i : 'ws_hush', ...(i ? { wait: 1 } : { hold: 'gift:give', secs: 99 }) }));
    return api.state.puz.items.cyl_blank ? [{ go: 'ws_blank', use: 'items:cyl_blank' }] : [];
  },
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
    const SONG = songOf(api.state);
    if (k === SONG[z.prog]) { if (++z.prog === 5) { z.prog = 0; z.rounds++; api.emit({ t: 'songround', n: z.rounds }); api.stat(pid, 'solves', 1); if (z.rounds >= greatbells.need(api)) z.ok = 1; } }
    else if (gap >= 0.4) { z.prog = k === SONG[0] ? 1 : 0; api.stat(pid, 'wrong', 1); }   // two bells at once is a fumble, not a mistake
  },
  solve(api) { const z = api.state.puz.greatbells, SONG = songOf(api.state); return z.ok || !api.state.flags.keeper_dark ? [{ go: 'to_hush', wait: 1 }] : [{ go: GREAT[SONG[z.prog]], use: 'greatbells:' + SONG[z.prog] }]; },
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
