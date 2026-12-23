// The four residents' cases (docs/CASES.md). Find their truth, bring it to them, watch their 3:07, then choose what they need.
// puz.case[id] = { truth, replay, wrong, ready, done, order }. The foes set the calm flag; a wrong pick clears it and they fight one more stage.
import { P, key, panel, nearP, flag, is, find, sayLater, walkTo, okP, cool, dist } from './lib.js';

export const REPLAY_S = 9, WATCH_S = 5;
export const CASE = {
  suet: { steps: ['a2_boss', 'a2_soup'], calm: 'suet_calm', rest: 'suet_rest', truth: 'ki_tray', from: api => api.state.flags.suet_calm || api.state.boss?.cold || api.state.puz.case.suet.wrong, spot: 'ki_soup', who: 'ki_soup', picks: ['feast', 'empty', 'tray'], right: 'tray', note: ['case_suet_note'], take: "Take Pip's tray", set: 'Set the tray down' },
  nettle: { steps: ['a3_nettle'], calm: 'nettle_calm', rest: 'nettle_rest', truth: 'nu_rocker', spot: 'nu_rocker', who: 'nu_nettle', picks: ['dark', 'eye', 'watch'], right: 'watch', note: ['case_nettle_book'], take: 'Look under the cushion', set: 'Read the last page here' },
  thorne: { steps: ['a4_lamps', 'a4_sundial', 'a4_chase'], calm: 'thorne_calm', rest: 'thorne_rest', truth: 'mz_bag', spot: 'mz_sundial', who: 'mz_sundial', picks: ['shears', 'lost', 'note'], right: 'note', note: ['case_thorne_note', 'case_thorne_note_2'], take: 'Pull the bag out of the hedge', set: "Open the doctor's bag" },
  latch: { steps: ['a5_latch', 'a5_night'], calm: 'latch_pinned', rest: 'latch_rest', truth: 'ba_list', spot: 'ba_door', who: 'ba_latch', picks: ['door', 'ticket', 'pip'], right: 'pip', note: ['case_latch_list'], take: 'Take the guest list', set: 'Read the last name aloud' },
};
export const CASE_IDS = Object.keys(CASE);
const Z = (api, id) => api.state.puz.case[id];
export const caseNow = api => CASE_IDS.find(id => CASE[id].steps.includes(api.state.step)) ?? null;
const calm = (api, id) => !!api.state.flags[CASE[id].calm];
const quiet = api => api.state.chase?.ph !== 'run' && !api.state.scene;
const where = (api, id) => { const f = api.state.foes[id], a = api.anchors[CASE[id].who]; return f && calm(api, id) && f.vis !== 0 && f.x !== undefined ? { x: f.x, y: f.y, z: f.z, h: 1.3 } : a; };
const at = q => ({ x: q.x, y: q.y ?? 0, z: q.z });
const canTake = (api, id) => { const c = CASE[id]; return !Z(api, id).truth && !Z(api, id).done && (c.from ? !!c.from(api) : c.steps.includes(api.state.step)); };
const canReplay = (api, id) => Z(api, id).truth && !Z(api, id).replay && quiet(api) && (calm(api, id) || !api.state.boss);
const canChoose = (api, id) => { const z = Z(api, id); return calm(api, id) && z.truth && z.replay && !z.ready && !z.done && (id !== 'latch' || !!api.state.flags.goodnights); };

/** What the party is doing right now in this case. Drives objectives, hints and solve(). */
export function phase(api, id = caseNow(api)) {
  if (!id) return null; const z = Z(api, id);
  if (z.done) return 'rest'; if (!calm(api, id)) return z.wrong ? 'again' : 'fight'; if (!z.truth) return 'truth'; if (!z.replay) return 'replay';
  if (id === 'latch' && !api.state.flags.goodnights) return 'goodnight'; return z.ready ? 'release' : z.wrong > 1 ? 'choose2' : 'choose';
}
export const cases = {
  id: 'cases',
  init(api) {
    api.state.puz.case = {};
    for (const id of CASE_IDS) { const p = CASE[id].picks, k = Math.floor(api.rng() * 3); api.state.puz.case[id] = { truth: 0, replay: 0, wrong: 0, ready: 0, done: 0, order: [p[k], p[(k + 1) % 3], p[(k + 2) % 3]] }; }
  },
  prompts(api, pid, out) {
    const id = caseNow(api); if (!id) return; const c = CASE[id], z = Z(api, id);
    if (canTake(api, id)) P(api, pid, out, 'cases', 'truth', c.truth, c.take, { icon: 'star', pri: 5, hold: 1 });
    if (canReplay(api, id)) P(api, pid, out, 'cases', 'replay', c.spot, c.set, { icon: 'eye', pri: 6 });
    if (canChoose(api, id)) P(api, pid, out, 'cases', 'choose', where(api, id), 'What do they need?', { icon: 'heart', pri: 7, r: 2.8 });
    if (z.ready && !z.done && id === 'nettle') P(api, pid, out, 'cases', 'watch', 'nu_rocker', 'Take the watch', { icon: 'eye', pri: 7, hold: WATCH_S });
    if (z.ready && !z.done && id === 'latch') { const n = api.state.npcs.pip; if (n && !z.hand) P(api, pid, out, 'cases', 'hand', { x: n.x, y: n.y, z: n.z, h: 0.9 }, "Take Pip's hand", { icon: 'hand', pri: 7 }); }
  },
  use(api, pid, pr) {
    const k = key('cases', pr), id = caseNow(api); if (!k || !id) return; const c = CASE[id], z = Z(api, id), a = api.anchors[c.truth];
    if (k === 'truth' && canTake(api, id)) { z.truth = 1; api.give('truth_' + id); api.toast('truth_' + id); api.sfx('pickup_gold', a.x, a.y + 1, a.z); api.stat(pid, 'solves', 1); find(api, pid, 'note_case_' + id); api.emit({ t: 'note', id: 'note_case_' + id }); c.note.forEach((n, i) => sayLater(api, [0.5 + i * 5, n])); }
    if (k === 'replay' && canReplay(api, id)) { const s = api.anchors[c.spot]; z.replay = 1; api.sfx('gold_replay', s.x, s.y + 1, s.z); api.scene('replay_' + id, REPLAY_S, { id, x: s.x, y: s.y, z: s.z }); }
    if (k === 'choose' && canChoose(api, id)) api.emit({ t: 'puzzle', k: 'case', open: 1, case: id, to: pid });
    if (k === 'watch' && z.ready && !z.done) { api.say('case_nettle_promise'); cases.solved(api, id, pid); }
    if (k === 'hand' && z.ready && !z.done && !z.hand && api.state.npcs.pip) { z.hand = pid; api.sfx('small_gasp', a.x, 1, a.z); api.state.npcs.pip.on = pid; }
  },
  puz(api, pid, a) { // {pick}
    const id = caseNow(api); if (!id || !canChoose(api, id) || !CASE[id].picks.includes(a?.pick) || !nearP(api, pid, where(api, id), 6)) return; const c = CASE[id], z = Z(api, id);
    api.emit({ t: 'puzzle', k: 'case', open: 0, case: id, pick: a.pick }); // closes the panel for everyone, and shows what was chosen
    if (a.pick !== c.right) return cases.wrong(api, id, a.pick, pid);
    z.ready = 1; api.stat(pid, 'solves', 1); api.sfx('chime', api.anchors[c.spot].x, api.anchors[c.spot].y + 1, api.anchors[c.spot].z);
    if (id === 'nettle') { api.say('case_nettle_watch'); pip(api, -17.4, 5, 0.9, Math.PI); }
    if (id === 'thorne') { sayLater(api, [0.2, 'case_thorne_note'], [4.5, 'case_thorne_home_1'], [9, 'case_thorne_home_2']); cases.solved(api, id, pid); }
    if (id === 'latch') pip(api, 24.4, 0, -1.9, 0);
  },
  wrong(api, id, pick, pid) {
    const z = Z(api, id); z.wrong++; delete api.state.flags[CASE[id].calm]; api.stat(pid, 'wrong', 1); api.say(`case_${id}_wrong_${pick}`); api.shake(0.5); api.sfx('sting_wrong');
    const m = api.state.puz.musicbox, l = api.state.puz.lamps;
    if (id === 'nettle') { m.ok = 0; m.played.length = 0; const i = Math.floor(api.rng() * 3); m.prog[i] = 0; m.wound = 2; }
    if (id === 'thorne') { const i = Math.floor(api.rng() * 4); l.lit[i] = 0; l.prog[i] = 0; api.sfx('lanterns_die'); }
    if (id === 'latch' && pick === 'ticket') coat.take(api, pid);
  },
  solved(api, id, pid) { const z = Z(api, id); if (z.done) return; z.done = 1; z.t = api.t; api.take('truth_' + id); api.stat(pid, 'solves', 1); if (CASE_IDS.every(i => Z(api, i).done && !Z(api, i).wrong)) api.badge('bedside_manner'); },
  step(api, dt) {
    const S = api.state; if (S.scene?.k?.startsWith('replay_')) S.scene.t = api.t - S.scene.t0;
    for (const id of CASE_IDS) { const z = Z(api, id); if (z.done && !z.told && S.flags[CASE[id].rest]) { z.told = 1; if (id === 'latch') S.puz.coat.over = 1; sayLater(api, [22, 'case_voice_' + id]); } }
    if (Z(api, 'nettle').ready && S.step === 'a3_wren' && S.npcs.pip?.case) delete S.npcs.pip;
    const L = Z(api, 'latch'), n = S.npcs.pip; if (!L.ready || !n?.case) return;
    if (L.done) { if (S.act > 5) delete S.npcs.pip; return; }
    if (L.hand && !okP(api, L.hand)) { L.hand = null; n.on = null; n.mode = 'wait'; }     // fell asleep or left: she waits where she is, anyone may take over
    if (!L.hand) return; const h = S.players[L.hand], to = where(api, 'latch');
    if (dist(n, h) > 1.1) { n.mode = 'walk'; walkTo(api, n, h, 3, dt); } else n.mode = 'wait';
    if (dist(n, to) < 3.2) { cases.solved(api, 'latch', L.hand); L.hand = null; n.on = null; n.mode = 'curtsy'; sayLater(api, [0.4, 'case_latch_pip_1'], [6, 'case_latch_pip_2'], [11.5, 'case_latch_pip_3'], [18, 'case_latch_pip_4']); }
  },
  solve(api, id = caseNow(api)) {
    const c = CASE[id], z = Z(api, id), ph = phase(api, id);
    if (ph === 'truth') return [{ go: c.truth, hold: 'cases:truth', secs: 1 }];
    if (ph === 'replay') return [{ go: c.spot, use: 'cases:replay' }];
    if (ph === 'choose' || ph === 'choose2') return [{ go: at(where(api, id)), puz: 'cases', a: { pick: c.right } }];
    if (ph === 'release' && id === 'suet') return [{ go: 'ki_soup', hold: 'soup:eat', secs: 4 }];
    if (ph === 'release' && id === 'nettle') return [{ go: 'nu_rocker', hold: 'cases:watch', secs: WATCH_S }];
    if (ph === 'release' && id === 'latch') { const n = api.state.npcs.pip; return z.hand || !n ? [{ go: at(where(api, id)), wait: 1, who: z.hand ? 'all' : undefined }] : [{ go: { x: n.x, y: n.y, z: n.z }, use: 'cases:hand' }]; }
    return [{ go: c.who, wait: 1 }];
  },
};
function pip(api, x, y, z, yaw) { api.state.npcs.pip = { kind: 'pip', x, y, z, yaw, mode: 'wait', case: 1 }; }

// Suet's empty bowl: keep time with the spoon so he hears you eating. He seats people (foes.suet.seat = pid) and reads puz.bowl.
export const BEAT = [0.3, 1.3];
export const bowl = {
  id: 'bowl',
  init(api) { api.state.puz.bowl = { pid: null, ok: 0, t: 0, n: 0 }; },
  prompts(api, pid, out) { const f = api.state.foes.suet, p = api.state.players[pid]; if (f?.seat === pid) out.push({ id: 'bowl:tap', x: p.x, y: p.y + 1, z: p.z, label: 'Pretend to eat', icon: 'soup', hold: 0, pri: 20, r: 3, always: 1 }); },
  use(api, pid, pr) { const z = api.state.puz.bowl; if (pr !== 'bowl:tap' || z.pid !== pid) return; const gap = api.t - z.t; if (gap < 0.15) return; z.good = gap >= BEAT[0] && gap <= BEAT[1] ? 1 : z.n === 0 ? 1 : 0; z.t = api.t; z.n++; const p = api.state.players[pid]; api.sfx('spoon', p.x, p.y + 0.8, p.z); },
  step(api) {
    const z = api.state.puz.bowl, s = api.state.foes.suet?.seat ?? null;
    if (s !== z.pid) { Object.assign(z, { pid: s, ok: s ? 1 : 0, good: 1, t: api.t, n: 0 }); if (s) sayLater(api, [2.5, 'case_suet_empty']); }
    if (s) z.ok = z.good && api.t - z.t <= BEAT[1] + (z.n ? 0 : 1.2) ? 1 : 0; // a moment to work out what is going on
  },
};

// Latch takes shadows at the ballroom door (foes.latch.took = [pid]). They hang in the coat check until somebody finds the right one.
export const HOOKS = ['ba_hook_1', 'ba_hook_2', 'ba_hook_3', 'ba_hook_4'], TICKETS = [88, 143, 199, 200];
export const coat = {
  id: 'coat',
  init(api) { api.state.puz.coat = { hooks: [null, null, null, null], ticket: {}, seen: [], wave: null, over: 0 }; },
  take(api, pid) { // used by the bow at the door, and by giving him your ticket back
    const z = api.state.puz.coat, p = api.state.players[pid], free = [0, 1, 2, 3].filter(i => !z.hooks[i]); if (!p || p.noshadow || z.over || !free.length) return; const own = p.shadowOf ?? pid;
    p.noshadow = 1; p.shadowOf = null; z.hooks[free[Math.floor(api.rng() * free.length)]] = own; z.ticket[pid] = TICKETS[p.slot % 4]; api.emit({ t: 'ticket', n: z.ticket[pid], to: pid }); sayLater(api, [3, 'case_latch_shadow']);
  },
  prompts(api, pid, out) {
    const z = api.state.puz.coat, p = api.state.players[pid]; if (z.over || p.room !== 'ballroom') return;
    if (p.noshadow) HOOKS.forEach((a, i) => { if (z.hooks[i]) P(api, pid, out, 'coat', i, a, 'Take this shadow', { icon: 'hand', hold: 1.2, pri: 3, r: 1.6 }); });
    else if (p.shadowOf) HOOKS.forEach((a, i) => { if (!z.hooks[i]) P(api, pid, out, 'coat', 'back' + i, a, 'Hang it back up', { icon: 'hand', pri: 3, r: 1.6 }); });
  },
  use(api, pid, pr) {
    const k = key('coat', pr), z = api.state.puz.coat, p = api.state.players[pid]; if (!k || z.over) return;
    if (k.startsWith('back')) { const i = +k.slice(4); if (!p.shadowOf || !(i in HOOKS) || z.hooks[i]) return; z.hooks[i] = p.shadowOf; p.shadowOf = null; p.noshadow = 1; return; }
    const i = +k, own = z.hooks[i]; if (!own || !p.noshadow) return; z.hooks[i] = null; p.noshadow = 0; delete z.ticket[pid]; const q = api.anchors[HOOKS[i]]; api.sfx('cloth', q.x, 1.4, q.z);
    if (own === pid) { p.shadowOf = null; api.stat(pid, 'solves', 1); } else { p.shadowOf = own; api.say('case_latch_wrongshadow'); api.stat(pid, 'gags', 1); }
  },
  emote(api, pid, k) { const i = api.state.puz.coat.hooks.indexOf(pid); if (i >= 0) api.state.puz.coat.wave = { i, k, t: api.t }; }, // yours copies you, half a second late
  step(api) {
    const z = api.state.puz.coat, S = api.state;
    for (const pid of S.foes.latch?.took ?? []) if (!z.seen.includes(pid)) { z.seen.push(pid); coat.take(api, pid); }
    if ((z.over || S.act > 5) && !z.swept) { z.swept = 1; z.over = 1; z.hooks.fill(null); z.ticket = {}; for (const p of Object.values(S.players)) { p.noshadow = 0; p.shadowOf = null; } } // he gives every one of them back
  },
};

// The guest book by the front door, and two quiet things that happen upstairs and in the workshop.
export const guestbook = {
  id: 'guestbook',
  init(api) { api.state.puz.book = { read: 0, bed: {}, jars: 0 }; },
  prompts(api, pid, out) {
    P(api, pid, out, 'guestbook', 'read', 'fo_book', is(api, 'a7_dawn') ? 'Sign out' : 'Read the guest book', { icon: 'book', pri: is(api, 'a7_dawn') ? 4 : 1 });
    if (!api.state.puz.book.jars) P(api, pid, out, 'guestbook', 'jars', 'ws_jars', 'Look at the jars', { icon: 'eye' });
    if (api.state.act === 5 && !api.state.puz.book.bed[pid]) P(api, pid, out, 'guestbook', 'bed', 'od_bed', 'Sit on the bed', { icon: 'chair', hold: 3 });
  },
  use(api, pid, pr) {
    const k = key('guestbook', pr), z = api.state.puz.book;
    if (k === 'read') { if (is(api, 'a7_dawn')) { api.emit({ t: 'signout', pid }); api.sfx('pen'); (z.out ??= {})[pid] = 1; } panel(api, pid, 'guestbook'); if (!z.read) { z.read = 1; find(api, pid, 'note_book'); api.say('gb_first'); } }
    if (k === 'jars' && !z.jars) { z.jars = 1; api.say('case_jars'); }
    if (k === 'bed' && !z.bed[pid]) { z.bed[pid] = 1; const q = api.anchors.od_bed; api.emit({ t: 'fx', k: 'bed_sink', x: q.x, y: q.y, z: q.z, to: pid }); api.sfx('mattress', q.x, q.y + 0.6, q.z); sayLater(api, [2.5, 'case_odette_bed']); }
  },
};
/** What the guest book may show. Pure over state. Each line is a text id. */
export function bookPages(state) {
  const act = state.act, met = { suet: act >= 2, nettle: act >= 3, thorne: act >= 4, latch: act >= 5 };
  return CASE_IDS.filter(id => met[id]).map(id => { const z = state.puz.case[id]; return { id, lines: ['gb_' + id + '_promise', ...(z.replay ? ['gb_' + id + '_wrong'] : []), ...(z.replay && (z.wrong > 1 || z.ready || z.done) ? ['gb_' + id + '_need'] : [])], departed: state.flags[CASE[id].rest] ? 1 : 0 }; });
}
