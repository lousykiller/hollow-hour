// The spine of the story: one step at a time, in order. Each step says when it is done, what changes, and how to finish it.
// solve(api) -> [{go: anchorId|{x,y,z}, use|hold+secs|puz+a|emote|release, who:'all'?, wait?}] : what players could do right now. Used by the quiet help and by the test bots.
import { ROOMS } from '../shared/mapdata.js';
import { OBJECTIVES, HINTS } from '../shared/text/puzzles.js';
import { places, piano, kdoor } from './features/act1.js';
import { fuses, bells, wallOf, readerOf } from './features/act2.js';
import { herCatches } from './features/scenes.js';
import { dollhouse, musicbox, wren } from './features/act3.js';
import { frontdoor, panes, lamps } from './features/act4.js';
import { library, gallery, goodnight, wind } from './features/act5.js';
import { cylinders, film, gift, greatbells, letgo } from './features/act6.js';
import { cases, phase, caseNow } from './features/cases.js';
import { plan } from './features/plan.js';
import { CHASES } from '../shared/foes.js';
import { VAN_SPOT } from '../shared/scenes.js';
import { viaDoors, sayLater, cool, doorPos, flag, linkedN, verse } from './features/lib.js';
import { hintsFor, clocksOf } from '../shared/deal.js';

const F = api => api.state.flags, P = api => Object.values(api.state.players);
const anyIn = (api, ...rooms) => P(api).some(p => p.st === 'ok' && rooms.includes(p.room));
const porch = p => p.room === 'yard' && p.z < 20.5 && Math.abs(p.x) < 5;
// Breakfast ends when everybody has walked out, or LEAVE_S after the first one did. One keen friend must not end it for the rest.
export const LEAVE_S = 90;
export const HIDE_S = 20;
function leaving(api) {
  const S = api.state, ps = api.present(), out = ps.filter(id => porch(S.players[id])); if (!out.length) { delete S.flags.leave_t; return false; }
  if (!S.flags.leave_t) { S.flags.leave_t = api.t; if (out.length < ps.length && cool(api, 'porch_wait', 25)) api.say('porch_wait', { vars: { name: S.players[out[0]].name || S.players[out[0]].char } }); }
  return out.length === ps.length || api.t - S.flags.leave_t > LEAVE_S;
}
const wait = go => () => [{ go, wait: 1 }];
const all = go => () => [{ go, who: 'all' }];
const open = (api, ...ids) => ids.forEach(id => { api.unlock(id, true); api.openDoor(id); });

export const STEPS = [
  { id: 'a0_van', lines: [], during(api) { const p = P(api).find(p => p.char === 'milo'); if (p && p.z < 34 && !F(api).bigfoot) { F(api).bigfoot = true; api.say('in_van_2', { who: p.pid }); } }, done: api => P(api).some(p => p.z < 29.5), solve: all('yd_porch') },
  { id: 'a0_porch', lines: [[3, 'a0_wren_cold']], during: api => { if (!F(api).still_snow && P(api).some(p => p.st === 'ok' && p.room === 'yard' && Math.hypot(p.x, p.z - 18) < 8)) { flag(api, 'still_snow'); api.say('a0_snow'); } }, done: api => api.all('porch', id => porch(api.state.players[id]) || api.state.players[id].room === 'foyer'), solve: all('yd_porch'), exit: api => open(api, 'd_front') },
  { id: 'a0_enter', done: api => api.all('enter', id => { const p = api.state.players[id]; return p.room === 'foyer' && p.z < 14.6; }), solve: all('fo_mid'),
    exit(api) { api.lock('d_front', 'story'); api.checkpoint('n_foyer'); } },

  // The door slams, and she has seen them. The title scene belongs to this step, so that a jump here or a resumed night has a reason to hide as well.
  // Then she walks through the hall and they learn to hide. That part lives in sim/foes and sets lesson_hide. If it never starts, the story does not wait for it.
  { id: 'a1_hide', enter(api) { api.state.puz.hideT = 0; api.state.visit = api.state.lesson = null; P(api).forEach((p, i) => { if (p.st !== 'away' && p.room !== 'foyer') { const s = api.anchors['sp_foyer_' + (p.slot % 4)]; api.tp(Object.keys(api.state.players)[i], s.x, s.y, s.z, 0); } }); api.scene('title'); }, during(api) { const S = api.state; if (!S.scene && !S.lesson && !S.visit && anyIn(api, 'foyer')) S.puz.hideT += api.dt || 0.05; },
    done: api => F(api).lesson_hide || !api.state.scene && (api.state.puz.hideT > HIDE_S || api.state.stepT > 180), solve: () => [{ go: 'fo_mid', wait: 1 }], exit(api) { delete api.state.lesson; flag(api, 'lesson_hide'); } },
  // The welcome: the host, the floor plan, and why the house is like this.
  { id: 'a1_plan', enter: plan.welcome, done: plan.done, solve: api => (api.state.puz.items.floor_plan ? [{ go: 'fo_plan', use: 'items:floor_plan' }] : [{ go: 'fo_mid', wait: 1 }]) },
  { id: 'a1_cards', enter(api) { sayLater(api, [4, 'a1_voice_wren'], [8.5, 'a1_sage_children']); },
    during(api) { if (!F(api).cards_told && anyIn(api, 'dining')) { flag(api, 'cards_told'); const w = Math.max(1, ...api.state.puz.later.map(l => l.at - api.t + 3.5)); sayLater(api, [w, 'a1_voice_table', null, 'a1_cards'], [w + 5, 'host_cards', null, 'a1_cards']); } },
    done: api => F(api).places_done, solve: places.solve, exit: api => { api.give('tuning_key'); api.toast('tuning_key'); sayLater(api, [2, 'a1_voice_table_done']); } },
  { id: 'a1_piano', enter(api) { const it = api.state.puz.items; if (it.k_welly === 'k_welly') { it.k_welly = 'k_welly_in'; sayLater(api, [40, 'boot_in']); } }, lines: [[14, 'a1_wren_kid'], [34, 'a1_wren_hush']], done: api => F(api).piano_done, solve: piano.solve },
  { id: 'a1_door', done: api => F(api).key_jam, solve: kdoor.solve },
  { id: 'a1_hunt', done: api => F(api).kitchen_open && (F(api).hunt1_done || !api.state.chase), solve: kdoor.solve, exit(api) { api.checkpoint('n_kitchen'); if (!P(api).some(p => p.stats.naps)) api.badge('stayed_in_the_light'); if (F(api).hunt1_done) api.scene('over_first'); else sayLater(api, [3, 'c1_safe']); /* the scene says it */ } },

  { id: 'a2_sneak', lines: [[17, 'a2_voice_cook'], [26, 'extra_plate']], done: api => P(api).some(p => p.st === 'ok' && (p.room === 'cellar' || (p.room === 'cellarstair' && p.y < -1))), solve: all('ce_valve') },
  { id: 'a2_fuses', done: api => { const z = api.state.puz.fuses; return z.K && z.G && z.U; }, solve: fuses.solve },
  { id: 'a2_valve', done: api => F(api).power_on, back: api => { const z = api.state.puz.fuses; return !(z.K && z.G && z.U) && !F(api).power_on && 'a2_fuses'; }, solve: fuses.solve, exit: api => api.scene('power') },
  { id: 'a2_chase', done: api => F(api).cook_done, solve: wait('c2_end'), exit: api => api.scene('over_cook_run') },
  { id: 'a2_boss', lines: [[1.6, 'a2_back_key']] /* why anybody would go back in there */, done: api => F(api).suet_calm, solve: bells.solve,
    exit(api) { if (F(api).over_suet) return; flag(api, 'over_suet'); const f = api.state.foes.suet, t = api.anchors.ki_soup; if (f) Object.assign(f, { x: t.x - 1.6, y: 0, z: t.z - 1.2, yaw: Math.atan2(-1.6, -1.2), mode: 'sit', modeT: 0, _said: 1, _stun: 0 }); api.scene('over_cook'); } }, // beaten: the scene walks him to his table, so he is there when it ends. A second time (a wrong supper) he does it by himself,
  { id: 'a2_soup', lines: [[6, 'new_case']], done: api => F(api).soup_eaten && F(api).suet_rest, back: api => !F(api).suet_calm && !F(api).soup_eaten && 'a2_boss', solve: api => cases.solve(api, 'suet'), exit: api => sayLater(api, [1, verse(api.state, 1)], [9, 'a2_voice_after'], [16, 'host_fade_1']) },

  { id: 'a3_up', lines: [[14, 'a3_voice_up'], [22, 'a3_wren_knock']], done: api => anyIn(api, 'westhall'), solve: api => viaDoors(api, 'd_serv').concat(viaDoors(api, 'd_servtop')).slice(0, 1).concat([{ go: 'wh_doll_6', who: 'all' }]).slice(0, 1), exit: api => { open(api, 'd_piproom'); api.checkpoint('n_west'); } },
  { id: 'a3_dolls', lines: [[70, 'pet_chalk_roadie']], done: api => F(api).dollhouse_done, solve: dollhouse.solve, exit: api => sayLater(api, [2.5, 'a3_doll_five']) },
  { id: 'a3_nettle', lines: [[5, 'new_blink']], done: api => F(api).nettle_rest, solve: api => (F(api).nettle_calm ? cases.solve(api, 'nettle') : musicbox.solve(api)), exit: api => { api.badge('didnt_blink'); flag(api, 'verses', 3); sayLater(api, [2, verse(api.state, 2)], [11, 'host_fade_2']); } },
  { id: 'a3_wren', done: api => F(api).wren_found, solve: wren.solve },
  { id: 'a3_carry', done: api => F(api).carry_done, solve: wait('c3_end'), exit(api) { api.badge('carried_home'); api.scene('over_carry'); } },

  { id: 'a4_ice', enter: api => { api.unlock('d_westhall', true); }, done: api => F(api).front_tried, solve: frontdoor.solve, exit(api) { sayLater(api, [2, 'a4_door_iced'], [6, 'a4_voice_gate']); open(api, 'd_glass'); } },
  { id: 'a4_panes', lines: [[14, 'a4_voice_last'], [24, 'a4_ivy_flower']], done: api => F(api).flower_open, solve: panes.solve, during(api) { if (api.state.cp !== 'n_glass' && anyIn(api, 'glasshouse')) api.checkpoint('n_glass'); } },
  { id: 'a4_maze', done: api => anyIn(api, 'maze'), solve: api => (api.state.puz.items.garden_key ? [{ go: 'gh_flower', use: 'items:garden_key' }] : [...viaDoors(api, 'd_maze'), { go: 'mz_in', who: 'all' }].slice(0, 1)) },
  { id: 'a4_lamps', lines: [[4, 'a4_pip_garden'], [14, 'a4_sage_quiet'], [20, 'new_tracks']], done: api => api.state.puz.lamps.lit.every(Boolean), solve: lamps.solve, exit(api) { api.state.puz.items.library_key = 'mz_sundial'; } },
  { id: 'a4_sundial', done: api => F(api).sundial_taken, solve: () => [{ go: 'mz_sundial', use: 'items:library_key' }], exit: api => lamps.out(api) },
  { id: 'a4_chase', done: api => F(api).thorne_rest, solve: api => (F(api).thorne_calm ? cases.solve(api, 'thorne') : lamps.solve(api)) },

  { id: 'a5_open', done: api => !api.state.doors.d_library.locked && anyIn(api, 'library'), solve: api => [...viaDoors(api, 'd_library'), { go: 'li_riddle', who: 'all' }].slice(0, 1), exit: api => api.checkpoint('n_library') },
  { id: 'a5_books', lines: [[20, 'a5_voice_odette'], [45, 'a5_pip_chair'], [70, 'a5_pip_willow']], done: api => F(api).library_done, solve: library.solve, exit: api => open(api, 'd_bookcase') },
  { id: 'a5_clocks', lines: [[8, 'a5_voice_further']], enter: api => sayLater(api, [24, 'a5_pip_laugh']), /* every night, however fast the clocks go: it is what the laugh on the balcony was */ done: api => F(api).gallery_done, solve: gallery.solve, exit: api => open(api, 'd_ball1', 'd_ball2') },
  { id: 'a5_latch', lines: [[3, 'new_mirror'], [30, 'a5_pip_morning']], done: api => F(api).latch_pinned, solve: wait('ba_latch') },
  { id: 'a5_night', lines: [[2, 'new_goodnight']], done: api => F(api).goodnights && F(api).latch_rest, back: api => !F(api).latch_pinned && !api.state.puz.case.latch.done && 'a5_latch', solve: api => (phase(api, 'latch') === 'goodnight' ? goodnight.solve(api) : cases.solve(api, 'latch')), exit(api) { api.give('cyl_3'); api.toast('cyl_3'); sayLater(api, [2, verse(api.state, 3)]); } },

  // The great clock will not open until the house is wound, and that takes three clocks at once.
  { id: 'a5_wind', lines: [[29, 'a5_wind_pip']], done: api => F(api).house_wound, solve: wind.solve },

  { id: 'a6_clock', done: api => F(api).cylinders_in, solve: cylinders.solve, exit: api => { open(api, 'd_clock'); sayLater(api, [2, 'a6_clock_open']); } },
  { id: 'a6_film', during(api) { if (api.state.cp !== 'n_workshop' && anyIn(api, 'workshop')) api.checkpoint('n_workshop'); }, done: api => F(api).film_done && !api.state.scene, solve: film.solve, exit(api) { const c = herCatches(api.state); api.scene(c.length ? 'truth' : 'truth_free', 0, { c }); } },
  { id: 'a6_give', done: api => F(api).hush_voice, solve: gift.solve, exit: api => api.scene(F(api).gerald_found ? 'odette_ger' : 'odette', 0, { pid: F(api).giver }) },
  { id: 'a6_fold', done: api => F(api).fold_done, solve: wait('c4_end'), exit(api) { for (const [id, p] of Object.entries(api.state.players)) if (p.st !== 'away') { if (p.st !== 'scene') api.setSt(id, 'ok'); const s = api.anchors['sp_tower_' + (p.slot % 4)]; api.tp(id, s.x, s.y, s.z, -Math.PI / 2); } api.state.chase = null; api.checkpoint('n_tower'); api.scene('lift'); } },

  { id: 'a7_p1', lines: [[4, 'new_bell']], done: api => F(api).keeper_p1, solve: api => (api.t - api.state.puz.greatbells.t > 6 ? [['moon', 'star', 'bird', 'door'].find(k => k !== api.state.boss?.lastBell)].map(k => ({ go: 'to_bell_' + k, use: 'greatbells:' + k })) : [{ go: 'to_hush', wait: 1 }]) },
  { id: 'a7_p2', lines: [[2, 'new_faces']], done: api => F(api).keeper_p2, solve: wait('to_regulator') },
  { id: 'a7_p3', lines: [[2, 'new_glass']], done: api => F(api).keeper_p3, solve: wait('to_hush') },
  { id: 'a7_p4', done: api => api.state.puz.greatbells.ok, solve: greatbells.solve },
  { id: 'a7_letgo', done: api => F(api).let_go && (F(api).keeper_rest || api.t - (F(api).let_go_t ??= api.t) > 25) && !api.state.scene, solve: letgo.solve, exit: api => { flag(api, 'dawn'); api.scene('years'); } }, // a hundred years of days and nights
  { id: 'end_minute', side: 1, enter: api => { api.scene('minute'); }, done: () => false, solve: letgo.solve },
  { id: 'a7_dawn', enter(api) { /* the party is moved when the years stop */ }, done: api => F(api).morning && !api.state.scene && leaving(api), solve: api => [{ go: 'yd_porch', who: 'all' }] },
  { id: 'end', enter(api) { api.broadcast({ t: 'end' }); const S = api.state; flag(api, 'ending', S.flags.gerald_found ? 'home' : 'morning'); api.scene(S.flags.gerald_found ? 'home' : 'van');
    S.flags.awards = S.puz.awards.list.map(a => ({ ...a, char: S.players[a.pid]?.char, name: S.players[a.pid]?.name, line: a.text })); S.flags.keepsakes = S.found.filter(f => f.startsWith('k_')); },
    during(api) { const F = api.state.flags; if (F.epilogue && api.t - F.epilogue > 14 && !F.credits && !api.state.scene) { flag(api, 'credits'); api.scene('credits', 3600); } }, done: () => false, solve: () => [] },
];
const BY = Object.fromEntries(STEPS.map((s, i) => [s.id, { ...s, i }]));
// Inside a resident's case the goal changes several times in one step, so hints and objectives follow the case.
export function goal(api) { const id = caseNow(api), ph = id && phase(api, id); return id && !['fight', 'goodnight'].includes(ph) ? `case_${id}_${ph}` : api.state.step; }
/** How much the house helps: 3 at first, 0 at the end. The goal line, the map mark, the guiding light and the guide's voice all read state.guide, so they fade together. */
export const guideFor = act => act < 2 ? 3 : act < 4 ? 2 : act < 6 ? 1 : 0;
export const HINT_AT = [35, 80, 130]; // seconds in a step before each hint may be asked for

// Caught, and awake again at the night-light: nothing is hunting until they go back to where it began, so "RUN." would be a lie.
// Returns the way back there, or null.
export function wayBack(api) {
  const S = api.state, C = CHASES[S.arm?.id];
  if (C && C.step === S.step && S.arm.tries > 0 && !S.chase) return api.anchors[C.start];
  if (S.step === 'a4_chase' && S.flags.c5_lost && !S.flags.thorne_calm) return api.anchors[P(api).some(p => p.st !== 'away' && p.room === 'maze') ? 'mz_sundial' : 'mz_in'];   // it begins again where it began, at the sundial
  return null;
}
// One step can hold several small jobs. Each gets its own plain goal: where to go, and what is wrong there. {n} = how many are left.
// Returns [text id, where, {n, find}] or null for the step's own goal. find 1 = we show the room and nothing more, find 2 = the search is the puzzle, so no place at all for SEEK_S, then the room.
// Finding the way is free and solving is theirs: only a door, a stair, a run or the thing with the riddle on it is ever pointed at exactly.
export const SEEK_S = 45;
const WAY = /^(a0_|a1_plan|a1_hide|a1_door|a1_hunt|a2_sneak|a2_chase|a3_up|a3_wren|a3_carry|a4_ice|a4_sundial|a5_open|a6_clock|a6_fold|a7_dawn)/;
const left = (api, ids) => ids.filter(i => api.state.puz.items[i]);
const seek = (api, id, items) => { const l = left(api, items); return l.length ? [id + (l.length === 1 ? '_last' : ''), api.state.puz.items[l[0]], { n: l.length, find: 2 }] : null; };
const ASK_S = 15;   // seconds into the cook's fight. suet_shown is set once he has shown it himself (sim/foes/suet.js); without it the words come by the clock
const some = (id, n) => id + (n === 1 ? '_last' : ''), dark = api => api.state.puz.lamps.lit.filter(v => !v).length;
const tower = (api, id) => { const B = api.state.boss, n = B?.id === 'keeper' ? B.goal - B.prog : 0; return !(B?.prog > 0) ? null : n > 0 ? [some(id + '_more', n), 'to_hush', { n, find: 1 }] : ['beaten', null]; };
const JOBS = {
  a1_hide: api => (api.state.visit?.ph === 'gone' ? ['a1_hide_gone', null] : linkedN(api) < 2 ? ['a1_hide_one', null] : ['a1_hide', null]),
  a1_plan: api => (api.state.puz.plan.got ? ['a1_plan_got', null] : null),
  a1_cards: api => (!api.state.puz.plan.rooms.dining ? ['a1_cards_go', 'di_table'] : seek(api, 'a1_cards_find', ['card_alistair', 'card_odette', 'card_nettle', 'card_pip']) ?? ['a1_cards', 'di_table']),
  a1_piano: api => (seek(api, 'a1_piano_find', ['sheet_a', 'sheet_b']) ?? ['a1_piano', 'pa_piano', { find: 1 }]),
  a1_hunt: api => (kdoor.ready(api) && !F(api).kitchen_open ? ['a1_hunt_door', doorPos('d_kitchen')] : null),
  a2_fuses: api => seek(api, 'a2_fuses', ['fuse_copper', 'fuse_glass', 'fuse_iron']) ?? [!wallOf(api.state) ? 'a2_fuses_set' : readerOf(api.state) ? 'a2_fuses_read' : 'a2_fuses_wall', 'ce_fusebox'],
  a2_valve: api => (api.state.puz.fuses.steam > 0 && linkedN(api) < 2 ? ['a2_valve_up', 'ce_fusebox'] : null),
  // The big fights (Rama's rule): the idea is said plainly at the start, what stops this one, and then how far they have got. What to use, and where it is, they find themselves.
  a2_boss(api) {
    const S = api.state, z = S.puz.bells, hits = F(api).suet_hits || 0, f = S.foes.suet;
    if (!z.n && !anyIn(api, 'kitchen')) return [anyIn(api, 'dining') ? 'a2_boss_near' : 'a2_boss_go', doorPos('d_kitchen')]; if (hits > 3) return ['beaten', null]; if (f?._out2) return ['a2_boss_in', null];
    return [z.bad ? 'a2_boss_bad' : hits ? 'a2_boss_' + hits : S.flags.suet_shown || z.n || S.boss?.t > ASK_S ? 'a2_boss_ask' : 'a2_boss', 'ki_soup', { find: 1 }];
  },
  a3_nettle: api => { const n = 3 - api.state.puz.musicbox.wound; return n > 2 ? null : n > 0 ? [some('a3_nettle_wind', n), 'nu_musicbox', { n, find: 1 }] : ['a3_nettle_play', 'nu_musicbox']; },
  a4_lamps: api => { const n = dark(api); return [some('a4_lamps', n), 'mz_sundial', { n, find: 1 }]; },
  a4_chase: api => { const n = dark(api); return n ? [some('a4_chase_lamps', n), 'mz_sundial', { n, find: 1 }] : null; },
  a5_latch: api => { const B = api.state.boss, n = B?.id === 'latch' ? B.goal - B.prog : 0; return !(B?.prog > 0) ? null : n > 0 ? [some('a5_latch_more', n), 'ba_latch', { n, find: 1 }] : ['beaten', null]; },
  a7_p1: api => tower(api, 'a7_p1'), a7_p2: api => (api.state.boss?.reg > 0 ? ['a7_p2_more', 'to_hush', { find: 1 }] : null), a7_p3: api => tower(api, 'a7_p3'),
  a3_dolls: api => (api.state.puz.dollhouse.win ? ['a3_dolls_lit', null] : seek(api, 'a3_dolls_find', ['doll_pip', 'doll_nettle', 'doll_odette', 'doll_alistair']) ?? ['a3_dolls', 'nu_dollhouse']),
  a4_maze: api => (api.state.puz.items.garden_key ? ['a4_maze', 'gh_flower', { find: 1 }] : ['a4_maze', 'mz_in']),
  a5_wind: api => (api.state.puz.wind.read ? ['a5_wind', clocksOf(api.state)[api.state.puz.wind.left.findIndex(v => v <= 0)] ?? null, { find: 2 }] : ['a5_wind_go', 'fo_cyl']),
  a5_books: api => seek(api, 'a5_books_find', ['book_escapements', 'book_songs', 'book_nurse', 'book_mornings']) ?? ['a5_books', 'li_shelf'],
};
export function setObjective(api) {
  const S = api.state, old = S.objective, L = S.lesson, back = wayBack(api); let id, at, n = 0, find = 0, text;
  if (L) { id = 'lesson_' + L.id; at = L.at; text = L.text ?? (linkedN(api) < 2 && OBJECTIVES[id + '_one'] || OBJECTIVES[id]); }                              // somebody is teaching something: that is the only goal. at may be {pid: anchorId}
  else if (/^h\d/.test(S.chase?.id ?? '')) { id = 'hunted'; at = null; }                                        // she is after somebody between set pieces
  else if (S.boss?.pull?.t > 0) { id = 'pull_strings'; at = null; }                                            // beaten: nothing hunts now, and this is the only thing to do (sim/foes/pull.js)
  else if (S.boss?.won) { id = S.boss.id === 'nettle' ? 'beaten_her' : 'beaten'; at = null; }
  else if (back) { id = S.step + '_back'; at = back; }
  else { id = goal(api); const j = id === S.step ? JOBS[id]?.(api) : null, g = solve(api)[0]; at = g && (!g.pid || g.share) ? g.go : null; find = WAY.test(id) ? 0 : 1; if (j) { [id, at] = j; n = j[2]?.n ?? 0; find = j[2]?.find ?? 0; } }
  text ??= id === 'a2_chase' && S.flags.cook_done ? null : OBJECTIVES[id]; if (!text) { S.objective = null; return; } text = text.replace('{n}', n);
  const each = at && typeof at === 'object' && at.x === undefined ? at : null, a = each ? null : typeof at === 'string' ? api.anchors[at] : at, same = old?.id === id && old.text === text;
  const room = a ? a.room ?? api.world.roomAt(a.x, (a.y ?? 0) + 0.3, a.z) ?? null : null, c = find && ROOMS[room]?.b;   // the middle of the room, so that nothing gives the spot away
  S.objective = { id, text, t: same ? old.t : api.t, ...(find ? { find } : {}), ...(S.puz.hint.mark ? { mark: 1 } : {}), ...(each ? { each } : {}), ...(a && !(find === 2 && !S.puz.hint.mark && (!same || api.t - old.t < SEEK_S)) ? { x: c ? (c[0] + c[2]) / 2 : a.x, y: a.y ?? 0, z: c ? (c[1] + c[3]) / 2 : a.z, room } : {}) };
}
export function goto(api, id) {
  const s = BY[id]; if (!s) return; const S = api.state; S.step = id; S.stepT = 0; S.act = id === 'end' ? 8 : id === 'end_minute' ? 7 : +id[1]; S.guide = guideFor(S.act); S.puz.hint = { n: 0, shown: [], k: goal(api), t: 0, mark: 0, stall: 0 };
  if (s.lines) sayLater(api, ...s.lines.filter(([, k]) => !k.startsWith('new_') || !S.flags[k] && (S.flags[k] = 1)).map(([d, k]) => [d, k, null, id])); s.enter?.(api); api.broadcast({ t: 'step', id }); setObjective(api);
}
export const solve = api => BY[api.state.step]?.solve(api) ?? [];

export function init(api) {
  api.state.puz.hint = { n: 0, shown: [], k: 'a0_van', t: 0, mark: 0, stall: 0 }; api.state.puz.later = []; api.state.puz.cool ??= {};
  api.state.act = 0; api.state.guide = guideFor(0); sayLater(api, ...STEPS[0].lines);
}
// Someone who dropped out and came back must never be shut out of the place the party has moved on to.
function strays(api) {
  const a = api.state.act; if (a < 1 || !api.state.cp || api.state.flags.morning || api.state.scene) return;
  for (const [id, p] of Object.entries(api.state.players)) if (p.st === 'ok' && (p.room === 'yard' || (a < 7) === (p.room === 'tower'))) { const s = api.cpSpot(p.slot); api.tp(id, s.x, s.y, s.z, s.yaw); }
}
export function step(api) {
  const S = api.state;
  if (S.puz.later.length && !S.scene) { // each waits for the one before it, and nobody tells a story while they run for their lives
    if (S.chase?.ph === 'run') { for (const l of S.puz.later) if (l.st !== S.step) l.at += api.dt || 0.05; }
    S.puz.later = S.puz.later.filter(l => l.at > api.t || api.t - l.at < 25 && (!l.st || l.st === S.step)); const due = S.puz.later.filter(l => l.at <= api.t).sort((a, b) => a.at - b.at)[0];
    if (due && api.quiet()) { S.puz.later.splice(S.puz.later.indexOf(due), 1); api.say(due.id, due.o); }
  }
  const s = BY[S.step]; if (!s) return; strays(api); s.during?.(api);
  const b = s.back?.(api); if (b) { goto(api, b); return; }
  if (s.done(api)) { s.exit?.(api); if (S.step === s.id) { let n = s.i + 1; while (STEPS[n].side) n++; goto(api, STEPS[n].id); } return; }
  const k = goal(api); if (S.puz.hint.k !== k) { S.puz.hint = { n: 0, shown: [], k, t: S.stepT, mark: 0, stall: 0 }; setObjective(api); }
  const now = (S.lesson ? 'L' + S.lesson.id : '') + (S.chase?.id ?? '') + (S.chase?.ph ?? '');
  if (S.puz.hint.now !== now || Math.floor(S.stepT) !== Math.floor(S.stepT - (api.dt || 0.05))) { S.puz.hint.now = now; setObjective(api); stall(api, k); }
}
// A stuck party gets help unasked. Act 1: the host's one line or the first hint, then a plainer hint, then a mark on the room. Later only the mark, much later: by then it is Pip's animals who help, quietly (features/pets.js).
// Never the answer, and never before a stall. hint.since = when they last got anywhere.
export const STALL_S = [40, 90], HOST = { a1_cards: 'host_stuck_cards' };
function stall(api, k) {
  const S = api.state, H = S.puz.hint; if (S.act < 1 || S.act > 7) return; const g = solve(api)[0], at = JSON.stringify([S.objective?.text, g?.go, g?.use, g?.a]);
  if (H.at !== at || S.lesson || S.scene || S.chase || S.arm || H.last === undefined) { H.at = at; H.last = H.since = S.stepT; if (H.mark) { H.mark = 0; } return; }
  if (S.stepT - H.last < STALL_S[S.act < 2 ? 0 : 1]) return; H.last = S.stepT; H.stall++;
  if (S.act < 2 && H.stall === 1 && HOST[k]) api.say(HOST[k]); else if (S.act < 2 && H.stall < 3 && HINTS[k]) { if (H.n < 2) hint(api, null); } else if (H.stall > 1) H.mark = 1;
}
// Quest hooks other features need: the hint button, and the moment the years stop.
export function hint(api, pid) {
  const h = api.state.puz.hint, t = hintsFor(h.k, api.state, HINTS[h.k]); if (!t) return; const T = api.state.stepT - h.t, may = pid ? HINT_AT.filter(v => T >= v).length : 3;
  if (pid) api.stat(pid, 'hints', 1); if (h.n >= Math.min(may, t.length)) { api.emit({ t: 'hint', n: h.n, of: t.length, text: h.shown.at(-1) ?? null, next: HINT_AT[h.n] ? Math.max(0, Math.ceil(HINT_AT[h.n] - T)) : 0, to: pid }); if (h.n < t.length) api.say('hint_wait', { to: pid }); return; }
  h.shown.push(t[h.n]); h.n++; api.emit({ t: 'hint', n: h.n, of: t.length, text: h.shown.at(-1) });
}
/** The picture is over and everybody is still standing by the van. A last look round, the plates, and then the credits. */
function epilogue(api, home) {
  const S = api.state, n = S.puz.awards.plates, N = S.npcs; flag(api, 'epilogue', api.t); delete S.flags.gate_shut; if (!home) flag(api, 'attic_out');
  for (const [id, p] of Object.entries(S.players)) if (p.st !== 'away') { const [x, z] = VAN_SPOT[p.slot % 4]; api.tp(id, x, 0, z, home ? Math.PI : 0); } // looking at the two of them, or back at the house
  const put = (kind, x, y, z, yaw, mode) => { N[kind] = { kind, x, y, z, yaw, mode, living: 1, stay: 1 }; }; put('willow', 3.45, 2.84, 41.45, 1.4, 'sit'); put('roadie', 1.98, 1.36, 41.05, 1.6, 'sit'); put('benny', 2.0, 1.36, 41.9, 1.6, 'sit'); put('wren', -1.25, 0, 39.85, home ? Math.PI : 0, 'idle');
  if (home) { flag(api, 'gerald_busy'); put('gerald', -0.95, 0, 43.28, Math.PI, 'idle'); put('donna', -0.9, 0, 43.82, 0, 'idle'); }
  sayLater(api, [1.5, n >= 10 ? 'end_all' : n ? 'end_some' : 'end_0', { vars: { n: ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] } }]); if (S.flags.pizza) sayLater(api, [7.5, 'end_pizza']); api.emit({ t: 'end', awards: S.puz.awards });
}
export function sceneEnd(api, k) {
  if (k === 'minute') { sayLater(api, [0.8, 'end_stay_retry', 0, 'end_minute'], [8, 'end_stay_wren', 0, 'end_minute']); return; }
  if (k === 'home' || k === 'van') { epilogue(api, k === 'home'); return; }
  if (k === 'years') { api.scene('morning'); return; } if (k !== 'morning') return; // time has caught up, and now somebody has to say goodbye
  const S = api.state; flag(api, 'morning'); api.lightsAll('dawn'); S.foes = {}; for (const id in S.doors) { S.doors[id].locked = 0; S.doors[id].open = 1; } for (const k of ['benny', 'willow', 'roadie', 'pip', 'wren', 'onemore']) delete S.npcs[k];
  for (const [id, p] of Object.entries(S.players)) if (p.st !== 'away') { api.setSt(id, 'ok'); p.wear ??= null; const a = api.anchors['sp_foyer_' + (p.slot % 4)]; api.tp(id, a.x, a.y, a.z, Math.PI / 2); }   // facing breakfast, with the open door beside them
  const v = api.anchors.yd_van; S.npcs.willow = { kind: 'willow', x: v.x, y: v.y, z: v.z, yaw: 0, mode: 'sit', living: 1, stay: 1, high: 1 }; S.npcs.roadie = { kind: 'roadie', x: v.x - 1.6, y: v.y, z: v.z - 1.2, yaw: 0, mode: 'idle', living: 1, stay: 1, on: null, shiver: 0 }; S.npcs.benny = { kind: 'benny', x: 2.0, y: 1.36, z: 41.9, yaw: 1.6, mode: 'loaf', living: 1, stay: 1 };
  sayLater(api, [5, 'ep_latch_door'], [12, 'ep_wren_dare'], [16, 'ep_dex'], [19, 'ep_wren_five']);
}
