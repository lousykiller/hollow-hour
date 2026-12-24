// Lights out: the dollhouse, the music box, the wardrobe fort.
import { P, key, panel, nearP, shuffle, songOf, flag, holding, hands, is, fling, cool, danger, aloud, part, turnOf, refuse, handOut } from './lib.js';
import { ROOMS } from '../../shared/mapdata.js';
import { KEYS, playSong, songProgress, nextNote } from './act1.js';

import { dollsOf } from '../../shared/deal.js';   // where each doll belongs tonight
export const DOLL_ROOMS = ['foyer', 'parlor', 'dining', 'kitchen', 'westhall', 'nursery', 'piproom', 'odette', 'library', 'ballroom', 'clock'];
// The dollhouse calls you out. With friends, once the dolls are home, candles show in the windows of rooms nobody is in. Only the
// dollhouse shows which. One of you stays and looks, one of you goes there ALONE and waits CANDLE_S. Everybody takes a turn (three at
// most). After ALONE_S without a candle, anybody will do and nobody has to look. A lone player skips it.
export const CANDLE_S = 4, ALONE_S = 45, WINDOWS = [['dining', 'parlor'], ['piproom', 'westhall']]; // never the kitchen: She does not go in there, so it would be the easy one
// Whoever stands at the dollhouse can guide the others: tap a room and a candle shows them the way to it, tap a friend and they hear "Hide".
// state.puz.dollhouse.call = { r: room, by: pid, t } until somebody else gets there, or CALL_S.
export const CALL_S = 40, WARN_S = 4;
const mid = r => { const b = ROOMS[r].b; return { x: (b[0] + b[2]) / 2, y: ROOMS[r].y, z: (b[1] + b[3]) / 2 }; };
const linked = api => Object.values(api.state.players).filter(p => p.st !== 'away').length;   // napping friends still count
export const windows = {
  start(api) { const z = api.state.puz.dollhouse, n = linked(api), [far, near] = WINDOWS.map(l => shuffle(api, l)); if (n < 2) return windows.end(api); z.win = { left: n > 2 ? [far[0], far[1], near[0]] : [far[0], near[0]], n: Math.min(3, n), ok: 0, been: [], at: {}, last: api.t }; api.say('dh_windows'); },
  lit: (s, w = s.puz.dollhouse.win) => (!w || s.flags.dollhouse_done ? [] : w.left.slice(0, w.n > 2 && w.ok === 0 ? 2 : 1)),
  easy: (s, w = s.puz.dollhouse.win) => s.t - w.last > ALONE_S,
  step(api, dt) {
    const s = api.state, w = s.puz.dollhouse.win; if (!w || s.flags.dollhouse_done) return; const ps = api.present(); if (linked(api) < 2) return windows.end(api); if (!ps.length) return;
    const easy = windows.easy(s), looking = ps.some(p => nearP(api, p, 'nu_dollhouse', 4));
    for (const r of windows.lit(s)) {
      const inn = ps.filter(p => s.players[p].room === r), p = inn.length === 1 || easy ? inn.find(q => easy || !w.been.includes(q)) : null, a = w.at[r];
      if (!p || !(looking || easy) || s.players[p].hold) { delete w.at[r]; continue; }
      if (a?.p !== p) { w.at[r] = { p, t: 0 }; api.sfx('tiny_creak', undefined, undefined, undefined, { to: p }); api.say('dh_wait', { to: p }); continue; }
      a.t += dt; const q = s.players[p]; if (aloud(q)) { a.say = 1; if (!w.heard?.includes(p)) { (w.heard ??= []).push(p); api.sfx('whisper', undefined, undefined, undefined, { to: p }); api.say('dh_heard', { to: p }); } } else a.say = 0;
      if (a.t < CANDLE_S) continue;
      delete w.at[r]; w.left = w.left.filter(v => v !== r); w.been.push(p); w.ok++; w.last = api.t; w.who = p; api.sfx('candle', q.x, q.y + 1, q.z); api.sfx('breath', undefined, undefined, undefined, { to: p }); api.say('dh_behind', { to: p }); if (w.left.length) api.say('dh_next', { vars: { name: q.name || q.char } });
      if (!w.left.length) { windows.end(api); return; }
    }
  },
  end(api) { const q = api.anchors.nu_dollhouse; flag(api, 'dollhouse_done'); api.sfx('chime', q.x, q.y + 1, q.z); api.emit({ t: 'scare', k: 'fifth_doll', x: q.x, y: q.y, z: q.z }); },
  solve(api) { // one stays, the rest go; pid says who, because it matters
    const s = api.state, w = s.puz.dollhouse.win, ps = api.present(), lit = windows.lit(s), go = ps.filter(p => !w.been.includes(p)); const run = (go.length ? go : ps).slice(0, Math.min(lit.length, ps.length - 1));
    return ps.map(p => { const i = run.indexOf(p); return i < 0 ? { pid: p, go: 'nu_dollhouse' } : { pid: p, go: mid(lit[i]) }; });
  },
};
export const dollhouse = {
  id: 'dollhouse',
  init(api) { api.state.puz.dollhouse = { dolls: { pip: null, nettle: null, odette: null, alistair: null }, win: null, face: 0, falls: 0, duck: 0, pokeT: {} }; },
  step(api, dt) {
    windows.step(api, dt); const s = api.state, z = s.puz.dollhouse, c = z.call;
    for (const p in z.warned ?? {}) { const w = z.warned[p], q = s.players[p]; if (!q || s.t - w.t > 60) delete z.warned[p]; else if (s.t - w.t > 5 && danger(api, q, 13) >= 13) { delete z.warned[p]; if (nearP(api, w.by, 'nu_dollhouse', 4)) api.say('a3_watch_clear', { who: w.by, to: p }); } }   // and when she has gone by
    if (!c) return;
    if (s.t - c.t > CALL_S || api.present().some(p => p !== c.by && s.players[p].room === c.r)) delete s.puz.dollhouse.call;
  },
  prompts(api, pid, out) { P(api, pid, out, 'dollhouse', 'look', 'nu_dollhouse', 'Look inside', { icon: 'house', pri: 2 }); },
  use(api, pid, pr) { if (pr === 'dollhouse:look') panel(api, pid, 'dollhouse'); },
  puz(api, pid, a) { // {doll, room|null} | {face:1} | {call:room} | {warn:pid} | {poke:pid} | {duck:1}
    const z = api.state.puz.dollhouse, q = api.anchors.nu_dollhouse; if (!a || !nearP(api, pid, q, 4)) return;
    if (a.face) { if (!z.face) { z.face = 1; api.sfx('tiny_creak', q.x, q.y + 1, q.z); } return; }
    if (a.call) { // light the way to a room
      if (!DOLL_ROOMS.includes(a.call) || a.call === 'clock' || linked(api) < 2 || !cool(api, 'dh_call_' + pid, 0.5)) return; if (z.call?.r === a.call) { delete z.call; return; }
      const m = mid(a.call); z.call = { r: a.call, by: pid, t: api.t }; api.sfx('candle', m.x, m.y + 1, m.z); for (const p of api.present()) if (p !== pid) { api.sfx('tiny_creak', undefined, undefined, undefined, { to: p }); if (!(z.told ??= {})[p]) { z.told[p] = 1; api.say('dh_call', { to: p }); } } return;
    }
    if (a.warn) { const p = api.state.players[a.warn]; if ((p?.st === 'ok' || p?.st === 'hidden') && a.warn !== pid && cool(api, 'dh_warn_' + a.warn, WARN_S)) { api.sfx('whisper', undefined, undefined, undefined, { to: a.warn }); api.say('a3_watch_hide', { who: pid, to: a.warn }); (z.warned ??= {})[a.warn] = { by: pid, t: api.t }; } return; }
    if (a.poke) return dollhouse.poke(api, pid, a.poke);
    if (a.duck) { if (z.duck || !api.take('duck')) return; z.duck = 1; flag(api, 'big_duck'); api.sfx('squeak', q.x, q.y + 1, q.z); api.say('g_bigduck'); api.shake(0.8); api.badge('big_duck'); api.stat(pid, 'gags', 1); return; }
    if (api.state.flags.dollhouse_done || z.win || !(a.doll in dollsOf(api.state))) return;
    if (a.room !== null && (!DOLL_ROOMS.includes(a.room) || (a.room === 'clock' && !z.face))) return;
    if (z.dolls[a.doll] === null) { if (a.room === null || !api.take('doll_' + a.doll)) return; } else if (a.room === null) api.give('doll_' + a.doll);
    z.dolls[a.doll] = a.room; api.sfx('doll', q.x, q.y + 1, q.z); if (a.room && a.room !== dollsOf(api.state)[a.doll]) api.stat(pid, 'wrong', 1);
    const DOLLS = dollsOf(api.state), v = Object.keys(DOLLS); if (v.some(d => z.dolls[d] === null)) return;
    if (v.every(d => z.dolls[d] === DOLLS[d])) { api.stat(pid, 'solves', 1); windows.start(api); return; }
    z.falls++; api.say('dolls_wrong'); for (const d of v) { api.give('doll_' + d); z.dolls[d] = null; }
  },
  poke(api, pid, who) { // flick a friend's doll and the friend goes flying
    const p = api.state.players[who], z = api.state.puz.dollhouse; if (!p || p.st !== 'ok' || p.carry || api.state.chase || api.state.boss || api.t < (api.state.flags.quiet ?? 0) || api.t - (z.pokeT[who] ?? -99) < 8 || danger(api, p, 10) < 10) return;   // never with something hunting beside them
    const mine = (z.finger ??= {})[pid] = (z.finger[pid] ?? []).filter(t => api.t - t < 60); if (mine.length >= 3) { if (cool(api, 'finger', 20)) api.say('g_finger', { to: pid }); return; } mine.push(api.t);
    z.pokeT[who] = api.t; fling(api, who, Math.sin(p.yaw) * -4, 4.5, Math.cos(p.yaw) * -4, 1.2, 'poke'); api.sfx('boing', p.x, p.y + 1, p.z); api.say('g_poke', { vars: { name: p.name || p.char } }); api.stat(pid, 'pokes', 1);
  },
  solve(api) {
    const it = api.state.puz.items, z = api.state.puz.dollhouse, out = []; if (z.win) return windows.solve(api);
    const DOLLS = dollsOf(api.state); for (const d in DOLLS) { const i = 'doll_' + d; if (it[i]) out.push({ go: it[i], use: 'items:' + i }); }
    if (out.length) return out;
    if (!z.face) return [{ go: 'nu_dollhouse', puz: 'dollhouse', a: { face: 1 } }];
    const d = Object.keys(DOLLS).find(k => z.dolls[k] !== DOLLS[k]); return d ? [{ go: 'nu_dollhouse', puz: 'dollhouse', a: { doll: d, room: DOLLS[d] } }] : [];
  },
};

export const WIND = { 0: 'nu_key_1', 1: 'nu_key_2', 2: 'nu_key_3' }, WIND_S = [4, 6, 8.5, 11]; // seconds a key takes, by party size: more hands, stiffer springs
// With friends each of the winders has a key, and the one left over looks at Nanny. state.puz.musicbox.by = { key: pid }
export const musicbox = {
  id: 'musicbox',
  others: (z, i) => ({ ...z.by, [i]: null }),
  may: (s, i, pid) => part(s, 'keys', musicbox.others(s.puz.musicbox, i), 3, pid, 1),
  init(api) { api.state.puz.musicbox = { by: {}, prog: [0, 0, 0], wound: 0, played: [], ok: 0, slips: 0 }; },
  prompts(api, pid, out) {
    if (!is(api, 'a3_nettle')) return; const z = api.state.puz.musicbox; if (z.ok) return;
    for (const i in WIND) if (z.prog[i] < 1) { if (musicbox.may(api.state, i, pid)) P(api, pid, out, 'musicbox', 'wind' + i, WIND[i], 'Wind the key', { hold: 99, icon: 'key', pri: 3, p: z.prog[i] }); else P(api, pid, out, 'musicbox', 'wind' + i, WIND[i], turnOf(api.state, z.by, pid), { icon: 'key', pri: 3 }); }
    P(api, pid, out, 'musicbox', 'play', 'nu_musicbox', z.wound < 3 ? `Music box (${z.wound} of 3 wound)` : 'Play the music box', { icon: 'note', pri: 2 });
  },
  use(api, pid, pr) { const z = api.state.puz.musicbox, w = +(/wind(\d)$/.exec(pr)?.[1] ?? -1); if (w in WIND && z.prog[w] < 1 && !musicbox.may(api.state, w, pid)) return refuse(api, 'keys', z.by ?? {}, pid); if (pr === 'musicbox:play' && z.wound >= 3) { z.open = 1; panel(api, pid, 'musicbox'); } },
  step(api, dt) {
    const z = api.state.puz.musicbox; if (!is(api, 'a3_nettle') || z.ok) return;
    for (const i in WIND) if (z.prog[i] < 1 && hands(api, 'musicbox:wind' + i)) { (z.by ??= {})[i] = holding(api, 'musicbox:wind' + i)[0]; z.prog[i] = Math.min(1, z.prog[i] + dt * hands(api, 'musicbox:wind' + i) / WIND_S[Math.min(3, Math.max(0, api.present().length - 1))]); if (z.prog[i] >= 1) { const q = api.anchors[WIND[i]]; api.sfx('wound', q.x, q.y + 1, q.z); } }
    z.wound = z.prog.filter(v => v >= 1).length;
  },
  puz(api, pid, a) { // {k}
    const z = api.state.puz.musicbox, q = api.anchors.nu_musicbox; if (z.wound < 3 || z.ok || !KEYS.includes(a?.k) || !nearP(api, pid, q, 4)) return;
    api.emit({ t: 'note_on', i: 'musicbox', k: a.k, pid, x: q.x, y: q.y + 1, z: q.z }); const SONG = songOf(api.state), before = songProgress(z, SONG), ok = playSong(z, a.k, SONG);
    if (ok) { z.ok = 1; api.stat(pid, 'solves', 1); } else if (before > 0 && songProgress(z, SONG) <= before) { z.slips++; api.stat(pid, 'wrong', 1); }
  },
  solve(api) {
    const z = api.state.puz.musicbox; if (z.ok) return [{ go: 'nu_musicbox', wait: 1 }];
    const w = [0, 1, 2].filter(i => z.prog[i] < 1).map(i => ({ part: i, go: WIND[i], hold: 'musicbox:wind' + i, secs: 99 }));
    return w.length ? handOut(api, 'keys', z.by ?? {}, 3, w, 1) : [{ go: 'nu_musicbox', puz: 'musicbox', a: { k: nextNote(z, songOf(api.state)) } }];
  },
};

export const wren = {
  id: 'wren',
  prompts(api, pid, out) { if (!api.state.flags.wren_found && api.state.act === 3) P(api, pid, out, 'wren', 'open', 'pr_wardrobe', 'Open the wardrobe', { icon: 'door', pri: 3 }); },
  use(api, pid, pr) {
    if (pr !== 'wren:open' || api.state.flags.wren_found) return;
    if (!is(api, 'a3_wren')) { api.say('wardrobe_wait', { to: pid }); const q = api.anchors.pr_wardrobe; api.sfx('door_locked', q.x, q.y + 1, q.z); return; }
    flag(api, 'wren_found'); api.give('cyl_2'); api.toast('cyl_2'); api.scene('wren_found', 14, { pid });
  },
  solve: () => [{ go: 'pr_wardrobe', use: 'wren:open' }],
};
