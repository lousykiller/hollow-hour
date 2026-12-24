// The four residents' cases (docs/CASES.md). Find their truth, bring it to them, watch their 3:07, then choose what they need.
// puz.case[id] = { truth, replay, wrong, ready, done, order, votes, lies }. The foes set the calm flag; a wrong pick clears it and they fight one more stage.
import { P, key, panel, nearP, flag, is, find, sayLater, walkTo, okP, cool, dist, holding, aloud } from './lib.js';

export const REPLAY_S = 9, WATCH_S = 5, READ_S = 5, VOTE_S = 12, VOTE_R = 8, HAND2_S = 9;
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
const voters = (api, id) => api.present().filter(p => nearP(api, p, where(api, id), VOTE_R));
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
    for (const id of CASE_IDS) { const p = CASE[id].picks, k = Math.floor(api.rng() * 3); api.state.puz.case[id] = { truth: 0, replay: 0, wrong: 0, ready: 0, done: 0, votes: {}, vt: null, tie: 0, p: 0, order: [p[k], p[(k + 1) % 3], p[(k + 2) % 3]] }; }
  },
  prompts(api, pid, out) {
    const id = caseNow(api); if (!id) return; const c = CASE[id], z = Z(api, id);
    if (canTake(api, id)) P(api, pid, out, 'cases', 'truth', c.truth, c.take, { icon: 'star', pri: 5, hold: 1 });
    if (canReplay(api, id)) P(api, pid, out, 'cases', 'replay', c.spot, c.set, { icon: 'eye', pri: 6 });
    if (canChoose(api, id)) P(api, pid, out, 'cases', 'choose', where(api, id), 'What do they need?', { icon: 'heart', pri: 7, r: 2.8 });
    if (z.ready && !z.done && id === 'nettle') P(api, pid, out, 'cases', 'watch', 'nu_rocker', 'Take the watch', { icon: 'eye', pri: 7, hold: 99, p: z.p });
    if (z.ready && !z.done && id === 'thorne') { const w = where(api, id); P(api, pid, out, 'cases', 'read', w, 'Read it to him', { icon: 'sheet', pri: 7, hold: 99, r: 3, p: z.p }); if (Object.values(api.state.players).filter(p => p.st === 'ok').length > 1) if (Object.values(api.state.players).some(p => p.hold?.id === 'cases:read')) P(api, pid, out, 'cases', 'light', w, 'Hold a light up for them', { icon: 'flame', pri: 6, hold: 99, r: 3, p: z.p }); }
    if (z.ready && !z.done && id === 'latch') { const n = api.state.npcs.pip, o = { icon: 'hand', pri: 7, hold: 99, r: 3, p: 1 }; if (n && (!z.hand || z.hand === pid)) P(api, pid, out, 'cases', 'hand', { x: n.x, y: n.y, z: n.z, h: 0.9 }, "Take Pip's hand", o); else if (n && z.ask && (!z.took || z.two === pid) && (!z.hand2 || z.hand2 === pid)) P(api, pid, out, 'cases', 'hand2', { x: n.x, y: n.y, z: n.z, h: 0.9 }, 'Take her other hand', o); }
  },
  use(api, pid, pr) {
    const k = key('cases', pr), id = caseNow(api); if (!k || !id) return; const c = CASE[id], z = Z(api, id), a = api.anchors[c.truth];
    if (k === 'truth' && canTake(api, id)) { z.truth = 1; api.give('truth_' + id); api.toast('truth_' + id); api.sfx('pickup_gold', a.x, a.y + 1, a.z); api.stat(pid, 'solves', 1); find(api, pid, 'note_case_' + id); api.emit({ t: 'note', id: 'note_case_' + id }); c.note.forEach((n, i) => sayLater(api, [0.5 + i * 5, n])); }
    if (k === 'replay' && canReplay(api, id)) { const s = api.anchors[c.spot]; z.replay = 1; api.sfx('gold_replay', s.x, s.y + 1, s.z); api.scene('replay_' + id, REPLAY_S, { id, x: s.x, y: s.y, z: s.z }); }
    if (k === 'choose' && canChoose(api, id)) for (const p of voters(api, id)) api.emit({ t: 'puzzle', k: 'case', open: 1, case: id, to: p });   // everybody standing here decides together
  },
  puz(api, pid, a) { // {pick}: one vote each, and you may change your mind
    const id = caseNow(api); if (!id || !canChoose(api, id) || !CASE[id].picks.includes(a?.pick) || !nearP(api, pid, where(api, id), VOTE_R)) return; const z = Z(api, id); z.votes[pid] = a.pick; z.vt ??= api.t; cases.tally(api, id);
  },
  // Everyone near has voted, or the time is up. A tie gets one telling off and ten more seconds; after that the house picks.
  tally(api, id) {
    const z = Z(api, id), vs = voters(api, id); for (const p in z.votes) if (!vs.includes(p)) delete z.votes[p]; const ps = Object.keys(z.votes); if (!ps.length) { z.vt = null; z.tie = 0; return; }
    const late = api.t - z.vt >= VOTE_S; if (ps.length < vs.length && !late) return;
    const n = {}; for (const p of ps) n[z.votes[p]] = (n[z.votes[p]] || 0) + 1; const top = Math.max(...Object.values(n)), best = z.order.filter(k => n[k] === top);
    if (best.length > 1 && !z.tie) { z.tie = 1; z.vt = api.t - VOTE_S + 10; api.say(`case_${id}_tie`); api.sfx('sting_wrong'); api.shake(0.3); return; } if (best.length > 1 && !late) return;
    const pick = best[best.length > 1 ? Math.floor(api.rng() * best.length) : 0], pid = ps.find(p => z.votes[p] === pick); Object.assign(z, { votes: {}, vt: null, tie: 0 }); cases.decide(api, id, pick, pid);
  },
  decide(api, id, pick, pid) {
    const c = CASE[id], z = Z(api, id), a = { pick };
    api.emit({ t: 'puzzle', k: 'case', open: 0, case: id, pick: a.pick }); // closes the panel for everyone, and shows what was chosen
    if (a.pick !== c.right) return cases.wrong(api, id, a.pick, pid);
    z.ready = 1; api.stat(pid, 'solves', 1); api.sfx('chime', api.anchors[c.spot].x, api.anchors[c.spot].y + 1, api.anchors[c.spot].z);
    if (id === 'nettle') { api.say('case_nettle_watch'); pip(api, -17.4, 5, 0.9, Math.PI); }
    if (id === 'thorne') { sayLater(api, [0.4, 'case_thorne_read']); }
    if (id === 'latch') pip(api, 24.4, 0, -1.9, 0);
  },
  wrong(api, id, pick, pid) {
    const z = Z(api, id); z.wrong++; (z.lies ??= []).includes(pick) || z.lies.push(pick); delete api.state.flags[CASE[id].calm]; api.stat(pid, 'wrong', 1); api.say(`case_${id}_wrong_${pick}`); api.shake(0.5); api.sfx('sting_wrong');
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
    const now = caseNow(api), c = now && Z(api, now); if (c && canChoose(api, now)) cases.tally(api, now); if (c?.ready && !c.done) { if (now === 'nettle') cases.watching(api, dt); if (now === 'thorne') cases.reading(api, dt); }
    const L = Z(api, 'latch'), n = S.npcs.pip; if (!L.ready || !n?.case) return;
    if (L.done) { if (S.act > 5) delete S.npcs.pip; return; }
    // Her hand is there for as long as a thumb stays on it, the same way as on the minute hand at the very end. Let go, fall asleep or leave, and she waits where she is; anyone may take over.
    const on = holding(api, 'cases:hand')[0] ?? null, on2 = holding(api, 'cases:hand2').find(q => q !== on) ?? null;
    if (on !== (L.hand ?? null)) { L.hand = n.on = on; n.mode = 'wait'; if (on) { L.from ??= { x: n.x, y: n.y, z: n.z }; if (cool(api, 'hand_gasp', 6)) api.sfx('small_gasp', n.x, 1, n.z); } }
    if (on2 !== (L.hand2 ?? null)) { L.hand2 = n.on2 = on2; if (on2) { L.two = on2; if (cool(api, 'hand_gasp', 6)) api.sfx('small_gasp', n.x, 1, n.z); } }
    if (!L.hand) return; const h = S.players[L.hand], to = where(api, 'latch');
    // It is a big floor. A little way out she stops and wants somebody on her other side, but only if somebody is there, and she does not insist.
    if (!L.ask && L.from && dist(n, L.from) > 2.2 && dist(n, to) > 4.5 && api.present().some(q => q !== L.hand && S.players[q].room === 'ballroom' && dist(S.players[q], n) < 14)) { L.ask = api.t; api.say('case_latch_other', { who: 'pip' }); }
    if (L.ask && !L.took && (L.hand2 || api.t - L.ask > HAND2_S)) L.took = 1; if (L.ask && !L.took) { n.mode = 'wait'; return; }
    const gap = Math.hypot(h.x - n.x, h.z - n.z); if (gap > 3.6) { n.mode = 'walk'; walkTo(api, n, h, 3.8, dt); } else if (gap > 0.95) {   // at arm's length, right behind you
      n.mode = 'walk'; n._p = null; const k = Math.min(gap - 0.8, 3.9 * dt) / gap; n.x += (h.x - n.x) * k; n.z += (h.z - n.z) * k; n.yaw = Math.atan2(n.x - h.x, n.z - h.z); } else n.mode = 'wait';
    if (dist(n, to) < 3.2) { const led = [L.hand, L.hand2]; cases.solved(api, 'latch', L.hand); for (const q of led) if (q) S.players[q].hold = null; L.hand = L.hand2 = null; n.on = n.on2 = null; n.mode = 'curtsy'; sayLater(api, [0.4, 'case_latch_pip_1'], [6, 'case_latch_pip_2'], [11.5, 'case_latch_pip_3'], [18, 'case_latch_pip_4']); }
  },
  // Taking the watch means watching. Look away from Pip and it starts to slip; something behind you would like you to.
  watching(api, dt) {
    const z = Z(api, 'nettle'), n = api.state.npcs.pip, pid = holding(api, 'cases:watch')[0], p = pid && api.state.players[pid]; if (!p || !n) { z.p = Math.max(0, z.p - dt / WATCH_S); return; }
    const dx = n.x - p.x, dz = n.z - p.z, on = (-Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz) / (Math.hypot(dx, dz) || 1) > 0.8, was = z.p;
    if (!on) { if (z.p > 0 && cool(api, 'watch_slip', 6)) api.say('case_nettle_slip'); z.p = Math.max(0, z.p - dt * 2 / WATCH_S); return; }
    z.p = Math.min(1, z.p + dt / WATCH_S); if (was < 0.35 && z.p >= 0.35 && cool(api, 'watch_behind', 30)) { api.say('case_nettle_behind', { to: pid }); api.sfx('small_gasp', p.x + dx * -0.3, p.y + 1, p.z + dz * -0.3); }
    if (z.p >= 1) { api.say('case_nettle_promise'); cases.solved(api, 'nettle', pid); }
  },
  // He cannot see the page in the dark. One reads, one holds a light; alone, you manage both.
  reading(api, dt) {
    const z = Z(api, 'thorne'), r = holding(api, 'cases:read')[0], lit = api.present().length < 2 || holding(api, 'cases:light').length; if (!r) return;
    if (!lit) { if (cool(api, 'read_dark', 9)) api.say('case_thorne_dark'); return; } if (!z.p) api.say('case_thorne_note'); z.p = Math.min(1, z.p + dt / READ_S);
    if (z.p >= 1) { sayLater(api, [0.5, 'case_thorne_home_1'], [5, 'case_thorne_home_2']); cases.solved(api, 'thorne', r); for (const p of holding(api, 'cases:light')) api.stat(p, 'solves', 1); }
  },
  solve(api, id = caseNow(api)) {
    const c = CASE[id], z = Z(api, id), ph = phase(api, id), w = where(api, id), at = { x: w.x, y: w.y, z: w.z };   // where the resident is standing now, not where they started
    if (ph === 'truth') return [{ go: c.truth, hold: 'cases:truth', secs: 1 }];
    if (ph === 'replay') return [{ go: c.spot, use: 'cases:replay' }];
    if (ph === 'choose' || ph === 'choose2') return [{ go: at, puz: 'cases', a: { pick: c.right }, who: 'all' }];
    if (ph === 'release' && id === 'suet') return [{ go: 'ki_soup', hold: 'soup:eat', secs: 99, who: 'all' }];
    if (ph === 'release' && id === 'nettle') return [{ go: 'nu_rocker', hold: 'cases:watch', secs: 99, look: api.state.npcs.pip ? { x: api.state.npcs.pip.x, z: api.state.npcs.pip.z } : null }];
    if (ph === 'release' && id === 'thorne') return [{ go: at, hold: 'cases:read', secs: 99 }, ...(api.present().length > 1 ? [{ go: at, hold: 'cases:light', secs: 99 }] : [])];
    if (ph === 'release' && id === 'latch') { const n = api.state.npcs.pip, two = n && z.ask && !z.took && api.present().find(q => q !== z.hand); if (!n) return [{ go: at, wait: 1 }];
      const by = { x: n.x, y: n.y, z: n.z }, ps = api.present(), one = z.hand ?? ps.reduce((a, q) => dist(api.state.players[q], n) < dist(api.state.players[a], n) ? q : a, ps[0]), other = two || z.hand2, lead = z.ask && !z.took ? undefined : at;   // lead: keep hold, and walk there with her
      return ps.map(pid => pid === one ? { pid, go: by, hold: 'cases:hand', secs: 99, lead } : pid === other ? { pid, go: by, hold: 'cases:hand2', secs: 99, lead } : { pid, go: at, wait: 1 }); }
    return [{ go: at, wait: 1 }];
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
    const z = api.state.puz.bowl ??= { pid: null, ok: 0, t: 0, n: 0 }, s = api.state.foes.suet?.seat ?? null; // the cook clears the table by clearing this
    if (s !== z.pid) { Object.assign(z, { pid: s, ok: s ? 1 : 0, good: 1, t: api.t, n: 0 }); if (s) sayLater(api, [2.5, 'case_suet_empty']); }
    if (s && aloud(api.state.players[s] ?? {})) { z.good = 0; if (cool(api, 'bowl_laugh', 8)) api.say('bowl_laugh', { to: s }); }   // somebody at this table is trying to make you laugh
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

// The guest book by the front door, and a quiet thing that happens upstairs.
export const guestbook = {
  id: 'guestbook',
  init(api) { api.state.puz.book = { read: 0, bed: {} }; },
  prompts(api, pid, out) {
    if (api.state.act > 1) P(api, pid, out, 'guestbook', 'read', 'fo_book', is(api, 'a7_dawn') ? 'Sign out' : 'Read the guest book', { icon: 'book', pri: is(api, 'a7_dawn') ? 4 : 1 });
  },
  use(api, pid, pr) {
    const k = key('guestbook', pr), z = api.state.puz.book;
    if (k === 'read') { if (is(api, 'a7_dawn')) { api.emit({ t: 'signout', pid }); api.sfx('pen'); (z.out ??= {})[pid] = 1; } panel(api, pid, 'guestbook'); if (!z.read) { z.read = 1; find(api, pid, 'note_book'); api.say('gb_first'); } }
  },
  step(api) { // stand by the bed for a while
    const z = api.state.puz.book; if (api.state.act !== 5 || api.state.scene || api.state.chase) return;
    for (const pid of api.present()) { const p = api.state.players[pid]; if (z.bed[pid] || !nearP(api, pid, 'od_bed', 2) || p.anim !== 'idle') { if (z.still?.pid === pid) z.still = null; continue; } if (!z.still) z.still = { pid, t: api.t }; if (z.still.pid !== pid || api.t - z.still.t < 3) continue; z.still = null; z.bed[pid] = 1; const q = api.anchors.od_bed; api.emit({ t: 'fx', k: 'bed_sink', x: q.x, y: q.y, z: q.z, to: pid }); api.sfx('mattress', q.x, q.y + 0.6, q.z); sayLater(api, [2.5, 'case_odette_bed']); }
  },
};
/** What the guest book may show. Pure over state. Each line is a text id. */
export function bookPages(state) {
  const act = state.act, met = { suet: act >= 2, nettle: act >= 3, thorne: act >= 4, latch: act >= 5 };
  const out = CASE_IDS.filter(id => met[id]).map(id => { const z = state.puz.case[id]; return { id, lines: ['gb_' + id + '_promise', ...(z.replay ? ['gb_' + id + '_wrong'] : []), ...(z.replay && (z.wrong > 1 || z.ready || z.done) ? ['gb_' + id + '_need'] : []), ...(z.lies ?? []).map(k => `gb_${id}_${k}`)], departed: state.flags[CASE[id].rest] ? 1 : 0 }; });
  // The toy signed in too, once somebody has said what it is called. What it needs is plain after the film, and it goes when everybody goes.
  const f = state.flags; if (f.onemore_named) out.push({ id: 'onemore', lines: ['gb_onemore_promise', ...(f.film_done ? ['gb_onemore_wrong', 'gb_onemore_need'] : [])], departed: f.dawn ? 1 : 0 });
  return out;
}
