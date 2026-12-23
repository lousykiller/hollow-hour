// Lights out: the dollhouse, the music box, the wardrobe fort.
import { P, key, panel, nearP, SONG, flag, holding, is, fling, cool, danger } from './lib.js';
import { KEYS, playSong, songProgress, nextNote } from './act1.js';

export const DOLLS = { pip: 'piproom', nettle: 'nursery', odette: 'odette', alistair: 'clock' };
export const DOLL_ROOMS = ['foyer', 'parlor', 'dining', 'kitchen', 'westhall', 'nursery', 'piproom', 'odette', 'library', 'ballroom', 'clock'];
export const dollhouse = {
  id: 'dollhouse',
  init(api) { api.state.puz.dollhouse = { dolls: { pip: null, nettle: null, odette: null, alistair: null }, face: 0, falls: 0, duck: 0, shakeT: -99, pokeT: {} }; },
  prompts(api, pid, out) { P(api, pid, out, 'dollhouse', 'look', 'nu_dollhouse', 'Look inside', { icon: 'house', pri: 2 }); },
  use(api, pid, pr) { if (pr === 'dollhouse:look') panel(api, pid, 'dollhouse'); },
  puz(api, pid, a) { // {doll, room|null} | {face:1} | {poke:pid} | {shake:1} | {duck:1}
    const z = api.state.puz.dollhouse, q = api.anchors.nu_dollhouse; if (!a || !nearP(api, pid, q, 4)) return;
    if (a.face) { if (!z.face) { z.face = 1; api.sfx('tiny_creak', q.x, q.y + 1, q.z); } return; }
    if (a.poke) return dollhouse.poke(api, pid, a.poke);
    if (a.shake) { if (api.t - z.shakeT < 8 || api.state.chase) return; z.shakeT = api.t; api.shake(0.6); api.sfx('house_groan'); api.say('g_shake'); api.emit({ t: 'dust' }); api.stat(pid, 'pokes', 1); return; }
    if (a.duck) { if (z.duck || !api.take('duck')) return; z.duck = 1; flag(api, 'big_duck'); api.sfx('squeak', q.x, q.y + 1, q.z); api.say('g_bigduck'); api.shake(0.8); api.badge('big_duck'); api.stat(pid, 'gags', 1); return; }
    if (api.state.flags.dollhouse_done || !(a.doll in DOLLS)) return;
    if (a.room !== null && (!DOLL_ROOMS.includes(a.room) || (a.room === 'clock' && !z.face))) return;
    if (z.dolls[a.doll] === null) { if (a.room === null || !api.take('doll_' + a.doll)) return; } else if (a.room === null) api.give('doll_' + a.doll);
    z.dolls[a.doll] = a.room; api.sfx('doll', q.x, q.y + 1, q.z); if (a.room && a.room !== DOLLS[a.doll]) api.stat(pid, 'wrong', 1);
    const v = Object.keys(DOLLS); if (v.some(d => z.dolls[d] === null)) return;
    if (v.every(d => z.dolls[d] === DOLLS[d])) { flag(api, 'dollhouse_done'); api.stat(pid, 'solves', 1); api.sfx('chime', q.x, q.y + 1, q.z); api.emit({ t: 'scare', k: 'fifth_doll', x: q.x, y: q.y, z: q.z }); return; }
    z.falls++; api.say('dolls_wrong'); for (const d of v) { api.give('doll_' + d); z.dolls[d] = null; }
  },
  poke(api, pid, who) { // flick a friend's doll and the friend goes flying
    const p = api.state.players[who], z = api.state.puz.dollhouse; if (!p || p.st !== 'ok' || p.carry || api.state.chase || api.state.boss || api.t < (api.state.flags.quiet ?? 0) || api.t - (z.pokeT[who] ?? -99) < 8 || danger(api, p, 10) < 10) return;   // never with something hunting beside them
    const mine = (z.finger ??= {})[pid] = (z.finger[pid] ?? []).filter(t => api.t - t < 60); if (mine.length >= 3) { if (cool(api, 'finger', 20)) api.say('g_finger', { to: pid }); return; } mine.push(api.t);
    z.pokeT[who] = api.t; fling(api, who, Math.sin(p.yaw) * -4, 4.5, Math.cos(p.yaw) * -4, 1.2, 'poke'); api.sfx('boing', p.x, p.y + 1, p.z); api.say('g_poke', { vars: { name: p.name || p.char } }); api.stat(pid, 'pokes', 1);
  },
  solve(api) {
    const it = api.state.puz.items, z = api.state.puz.dollhouse, out = [];
    for (const d in DOLLS) { const i = 'doll_' + d; if (it[i]) out.push({ go: it[i], use: 'items:' + i }); }
    if (out.length) return out;
    if (!z.face) return [{ go: 'nu_dollhouse', puz: 'dollhouse', a: { face: 1 } }];
    const d = Object.keys(DOLLS).find(k => z.dolls[k] !== DOLLS[k]); return d ? [{ go: 'nu_dollhouse', puz: 'dollhouse', a: { doll: d, room: DOLLS[d] } }] : [];
  },
};

export const WIND = { 0: 'nu_key_1', 1: 'nu_key_2', 2: 'nu_key_3' }, WIND_S = 4;
export const musicbox = {
  id: 'musicbox',
  init(api) { api.state.puz.musicbox = { prog: [0, 0, 0], wound: 0, played: [], ok: 0, slips: 0 }; },
  prompts(api, pid, out) {
    if (!is(api, 'a3_nettle')) return; const z = api.state.puz.musicbox; if (z.ok) return;
    for (const i in WIND) if (z.prog[i] < 1) P(api, pid, out, 'musicbox', 'wind' + i, WIND[i], 'Wind the key', { hold: 99, icon: 'key', pri: 3, p: z.prog[i] });
    P(api, pid, out, 'musicbox', 'play', 'nu_musicbox', z.wound < 3 ? `Music box (${z.wound} of 3 wound)` : 'Play the music box', { icon: 'note', pri: 2 });
  },
  use(api, pid, pr) { if (pr === 'musicbox:play' && api.state.puz.musicbox.wound >= 3) panel(api, pid, 'musicbox'); },
  step(api, dt) {
    const z = api.state.puz.musicbox; if (!is(api, 'a3_nettle') || z.ok) return;
    for (const i in WIND) if (z.prog[i] < 1 && holding(api, 'musicbox:wind' + i).length) { z.prog[i] = Math.min(1, z.prog[i] + dt / WIND_S); if (z.prog[i] >= 1) { const q = api.anchors[WIND[i]]; api.sfx('wound', q.x, q.y + 1, q.z); } }
    z.wound = z.prog.filter(v => v >= 1).length;
  },
  puz(api, pid, a) { // {k}
    const z = api.state.puz.musicbox, q = api.anchors.nu_musicbox; if (z.wound < 3 || z.ok || !KEYS.includes(a?.k) || !nearP(api, pid, q, 4)) return;
    api.emit({ t: 'note_on', i: 'musicbox', k: a.k, pid, x: q.x, y: q.y + 1, z: q.z }); const before = songProgress(z), ok = playSong(z, a.k);
    if (ok) { z.ok = 1; api.stat(pid, 'solves', 1); } else if (before > 0 && songProgress(z) <= before) { z.slips++; api.stat(pid, 'wrong', 1); }
  },
  solve(api) {
    const z = api.state.puz.musicbox; if (z.ok) return [{ go: 'nu_musicbox', wait: 1 }];
    const w = [0, 1, 2].filter(i => z.prog[i] < 1).map(i => ({ go: WIND[i], hold: 'musicbox:wind' + i, secs: 99 }));
    return w.length ? w : [{ go: 'nu_musicbox', puz: 'musicbox', a: { k: nextNote(z) } }];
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
