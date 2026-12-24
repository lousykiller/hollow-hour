// Supper: fuses, steam, bells, soup.
import { P, key, panel, nearP, flag, holding, hands, effort, fling, sayLater, is, cool, linkedN } from './lib.js';
import { cases } from './cases.js';
import { dealt, FIRST } from '../../shared/deal.js';
import { HANDS } from '../../shared/hands.js';

export const fusesOf = s => dealt(s).fuses;
const FUSES = FIRST.fuses;   // which slots and metals there are, not which goes where
export const LATCH = 14, ALONE = 30; // seconds of steam left after everybody let go. Somebody on their own has to turn, let go and run, so theirs lasts longer
// With friends the steam is gone almost at once, so one of you stays with the boiler while the other goes to the box. After PATIENCE seconds it is kind again.
const RUSH = 10, PATIENCE = 70;
const full = api => (linkedN(api) > 1 ? LATCH : ALONE);
export const OPEN_TURNS = HANDS['fuses:valve'].open;
export const fuses = {
  id: 'fuses',
  init(api) { api.state.puz.fuses = { K: null, G: null, U: null, steam: 0, pops: 0 }; },
  prompts(api, pid, out) {
    if (api.state.flags.power_on) return; const z = api.state.puz.fuses;
    P(api, pid, out, 'fuses', 'box', 'ce_fusebox', 'Open the fuse box', { icon: 'fuse', pri: 2 });
    P(api, pid, out, 'fuses', 'valve', 'ce_valve', api.state.players[pid].hold?.free ? 'It is open. Let go and run!' : 'Turn the valve', { hold: 99, icon: 'wheel', p: Math.min(1, z.steam / full(api)) });
    if (z.K && z.G && z.U) P(api, pid, out, 'fuses', 'lever', 'ce_fusebox', 'Throw the lever', { hold: 0.6, icon: 'bolt', pri: 5, h: 1.6 });
  },
  use(api, pid, pr) {
    const k = key('fuses', pr), z = api.state.puz.fuses, q = api.anchors.ce_fusebox; if (!k || api.state.flags.power_on) return;
    if (k === 'box') panel(api, pid, 'fuses');
    if (k === 'lever' && z.K && z.G && z.U) {
      if (z.steam <= 0) { api.say('need_steam', { to: pid }); api.sfx('clunk', q.x, q.y + 1, q.z); return; }
      if (Object.keys(FUSES).every(s => z[s] === fusesOf(api.state)[s])) { flag(api, 'power_on'); api.lightsAll('on'); api.sfx('power', q.x, q.y + 1, q.z); api.stat(pid, 'solves', 1); return; }
      for (const s in FUSES) { api.give('fuse_' + z[s]); z[s] = null; } z.pops++; api.say('fuse_wrong'); api.sfx('bang', q.x, q.y + 1, q.z); api.shake(0.5); api.noise(q.x, q.y, q.z, 25, pid); api.stat(pid, 'wrong', 1); fling(api, pid, 0, 4, -5, 1.2, 'blast');
    }
  },
  puz(api, pid, a) { // {slot, fuse|null}
    const z = api.state.puz.fuses; if (api.state.flags.power_on || !(a?.slot in FUSES) || !nearP(api, pid, 'ce_fusebox', 4)) return;
    if (a.fuse !== null && !(Object.values(FUSES).includes(a.fuse) && api.has('fuse_' + a.fuse))) return;
    if (z[a.slot]) { api.give('fuse_' + z[a.slot]); z[a.slot] = null; }
    if (a.fuse) { api.take('fuse_' + a.fuse); z[a.slot] = a.fuse; const q = api.anchors.ce_fusebox; api.sfx('click', q.x, q.y + 1, q.z); }
  },
  step(api, dt) {
    if (api.state.flags.power_on) return; const z = api.state.puz.fuses;
    const on = holding(api, 'fuses:valve').filter(p => (api.state.players[p].hold.n ?? 0) >= OPEN_TURNS);   // it has to be turned open, and then held. The tapping is only for the one at the boiler
    for (const p of on) if (linkedN(api) < 2) api.state.players[p].hold.free = 1; else delete api.state.players[p].hold.free;   // alone: the screen says let go
    if (on.length) { const v = api.anchors.ce_valve; z.held = (z.held ?? 0) + dt; if (z.held > 2.5 && !z.tap && api.present().length > 1) { z.tap = 1; api.sfx('glass_tap', v.x, v.y + 1.2, v.z, { to: on[0] }); api.say('valve_tap', { to: on[0] }); } if (z.steam <= 0) api.sfx('steam', v.x, v.y + 1, v.z); z.steam = full(api); }
    else if (z.steam > 0) z.steam = Math.max(0, z.steam - dt * (api.present().length > 1 && api.state.stepT < PATIENCE ? RUSH : 1));
  },
  solve(api) {
    const FUSES = fusesOf(api.state), it = api.state.puz.items, z = api.state.puz.fuses, out = [];
    for (const s in FUSES) { const f = 'fuse_' + FUSES[s]; if (it[f]) out.push({ go: it[f], use: 'items:' + f }); else if (api.has(f)) out.push({ go: 'ce_fusebox', puz: 'fuses', a: { slot: s, fuse: FUSES[s] } }); }
    for (const s in FUSES) if (z[s] && z[s] !== FUSES[s]) out.push({ go: 'ce_fusebox', puz: 'fuses', a: { slot: s, fuse: null } });
    if (out.length) return out;
    if (api.present().length > 1) return [{ go: 'ce_valve', hold: 'fuses:valve', secs: 99 }, ...(z.steam > 0 ? [{ go: 'ce_fusebox', hold: 'fuses:lever', secs: 0.6 }] : [])];
    return z.steam > 2 ? [{ go: 'ce_fusebox', hold: 'fuses:lever', secs: 0.6 }] : [{ go: 'ce_valve', hold: 'fuses:valve', secs: 3 }];
  },
};

// The serving hatch between the dining room and the kitchen. Ring and he comes to it, and while he listens there he hears little else, so
// the others can slip past behind him. Nobody has to: he can always be sneaked past. Two or three good pulls (RING_S) and he comes and stays LINGER seconds, hands on
// the sill, whether or not anybody is still there: long enough for somebody on their own to walk round and through the kitchen. Then he hands out a plate, slams it, and
// goes back to his rounds. state.puz.hatch = { until, t, off, on }. foes/suet.js reads until.
export const RING_S = 3, LINGER = [26, 18], HATCH_REST = 6;
const PASSING = ['a2_sneak', 'a2_fuses', 'a2_valve'];
export const hatch = {
  id: 'hatch',
  init(api) { api.state.puz.hatch = { until: 0, t: 0, off: 0, on: 0 }; },
  prompts(api, pid, out) { const z = api.state.puz.hatch; if (z && is(api, ...PASSING) && !api.state.flags.power_on && !z.on && api.t > z.off) P(api, pid, out, 'hatch', 'ring', 'di_hatch', 'Ring for the cook', { hold: 99, icon: 'bell', pri: 2, p: Math.min(1, z.t / RING_S) }); },
  step(api, dt) {
    const z = (api.state.puz.hatch ??= { until: 0, t: 0, off: 0, on: 0 }), q = api.anchors.di_hatch; if (!is(api, ...PASSING)) { z.t = z.until = z.on = 0; return; }
    if (z.on) { if (api.t < z.until) return; z.on = 0; z.off = api.t + HATCH_REST; api.sfx('slam', q.x, q.y + 1.2, q.z); for (const p of api.present()) if (nearP(api, p, q, 5)) api.say(z.fed ? 'hatch_again' : 'hatch_plate', { to: p }); z.fed = 1; return; }
    const by = api.t > z.off && holding(api, 'hatch:ring').find(p => effort(api, p) > 0.2); if (!by) { z.t = Math.max(0, z.t - dt / 2); return; }
    z.t += dt; z.until = api.t + 1.5; if (z.t < RING_S) return;   // he is on his way at the first pull
    z.t = 0; z.on = 1; z.until = api.t + LINGER[linkedN(api) > 1 ? 1 : 0]; for (const p of holding(api, 'hatch:ring')) api.state.players[p].hold = null; api.sfx('servant_bell', q.x, q.y + 1.8, q.z); api.say('a2_suet_bell', { who: 'suet' }); api.say('hatch_come', { to: by }); api.stat(by, 'gags', 1);
  },
};

export const BELLS = { stove: 'ki_bell_1', dresser: 'ki_bell_2', cold: 'ki_bell_3' };
export const BELL_ORDER = ['stove', 'dresser', 'cold'];
export const bells = {
  id: 'bells',
  init(api) { api.state.puz.bells = { last: null, n: 0, t: 0 }; },
  prompts(api, pid, out) { for (const k in BELLS) P(api, pid, out, 'bells', k, BELLS[k], 'Ring: ' + { stove: 'STOVE', dresser: 'DRESSER', cold: 'COLD ROOM' }[k], { icon: 'bell', h: 1.5 }); },
  use(api, pid, pr) {
    const k = key('bells', pr); if (!BELLS[k]) return; const z = api.state.puz.bells, q = api.anchors[BELLS[k]]; if (api.t - z.t < 0.5) return;
    z.last = k; z.n++; z.t = api.t; z.by = pid; api.sfx('bell', q.x, q.y + 2, q.z); api.noise(q.x, q.y, q.z, 22, pid);
  },
  // Did the bell send him into the right thing? state.puz.bells.bad = the last crash was the wrong one: then the goal line says where to look.
  step(api) {
    const s = api.state, z = s.puz.bells, f = s.foes.suet, n = s.flags.suet_hits || 0; if (f?.mode === 'charge' && BELLS[f._why]) z.was ??= n; else if (z.was !== undefined) { if (f?.mode === 'stunned') z.bad = n > z.was ? 0 : 1; delete z.was; }
  },
  solve(api) {
    const k = api.state.boss?.need ?? 'stove';
    return api.t - api.state.puz.bells.t > 5 ? [{ go: BELLS[k], use: 'bells:' + k }] : [{ go: 'ki_soup', wait: 1 }];
  },
};

export const SUPPER_S = 4, SUPPER_MIN = 0.4;
export const soup = {
  id: 'soup', // one supper, and everybody at the table finishes it together: quick with every spoon, slow with one
  init(api) { api.state.puz.soup = { p: 0, t: 0 }; },
  open: api => !!(api.state.flags.suet_calm && api.state.puz.case.suet.ready && !api.state.flags.soup_eaten), // only once the right plate is in front of him
  prompts(api, pid, out) { if (soup.open(api)) P(api, pid, out, 'soup', 'eat', 'ki_soup', "Finish Pip's supper", { hold: 99, icon: 'soup', pri: 5, p: api.state.puz.soup?.p ?? 0 }); },
  step(api, dt) {
    if (!soup.open(api)) return; const z = (api.state.puz.soup ??= { p: 0, t: 0 }), at = holding(api, 'soup:eat'); if (!at.length) return; const share = hands(api, 'soup:eat', 4) / linkedN(api), pid = at[0]; if (!share) return;
    z.p = Math.min(1, z.p + dt / SUPPER_S * Math.max(SUPPER_MIN * Math.min(1, share * linkedN(api)), share)); if (at.length < linkedN(api) && (z.t += dt) > 2 && !z.told) { z.told = 1; api.say('supper_share', { to: pid }); } if (z.p < 1) return;
    for (const q of at) api.state.players[q].hold = null; flag(api, 'soup_eaten'); flag(api, 'verses', 2); api.give('cyl_1'); api.give('nursery_key'); api.toast('cyl_1'); api.toast('nursery_key'); api.badge('clean_plate'); cases.solved(api, 'suet', pid);
    sayLater(api, [0.3, 'case_suet_read'], [6.5, 'case_suet_pip'], [10.5, 'case_suet_turn']);
  },
};
// The bell marked PIP rings once, alone, as the party leaves.
export const pipbell = { id: 'pipbell', step(api) { if (api.state.flags.suet_rest && !api.state.flags.pip_rang && Object.values(api.state.players).some(p => p.room === 'servstair')) { flag(api, 'pip_rang'); api.sfx('bell_small', -15.6, 2.2, -8.4); api.say('bell_pip'); } } };
