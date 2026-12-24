// Goodnight: the place cards, the piano, the kitchen door.
import { P, key, panel, nearP, songOf, verse, flag, doorPos, find, stepT, is, sayLater, cool, part, refuse, awake, share, handOut, linkedN, holder } from './lib.js';
import { dealt } from '../../shared/deal.js';

export const SEATS = { n: 'di_seat_1', s: 'di_seat_2', w: 'di_seat_3', e: 'di_seat_4' };
export const placesOf = s => dealt(s).places;
// Everybody at the table sets a place: one card each for four of you, two each for two. state.puz.places.by = { seat: pid }.
export const places = {
  id: 'places',
  init(api) { api.state.puz.places = { seats: { n: null, s: null, w: null, e: null }, by: {} }; },
  prompts(api, pid, out) {
    if (api.state.flags.places_done) return; const s = api.state.puz.places.seats, any = api.state.satchel.some(i => i.startsWith('card_'));
    for (const k in SEATS) if (s[k] || any) P(api, pid, out, 'places', k, SEATS[k], s[k] ? 'Change this card' : 'Set a place card', { icon: 'card', pri: 3 });
  },
  use(api, pid, pr) { const k = key('places', pr); if (k in SEATS) api.emit({ t: 'puzzle', k: 'places', open: 1, seat: k, to: pid }); },
  puz(api, pid, a) { // {seat, card|null}
    const z = api.state.puz.places; if (api.state.flags.places_done || !(a?.seat in SEATS) || !nearP(api, pid, 'di_table', 6)) return;
    const PLACES = placesOf(api.state), old = z.seats[a.seat], q = api.anchors[SEATS[a.seat]];
    if (a.card !== null && !(Object.values(PLACES).includes(a.card) && api.has('card_' + a.card))) return; const by = { ...z.by, [a.seat]: null }; awake(api, pid);
    if (a.card && !part(api.state, 'places', by, 4, pid)) return refuse(api, 'places', by, pid); z.by = by; if (a.card) by[a.seat] = pid;
    if (old) { api.give('card_' + old); z.seats[a.seat] = null; }
    const hers = Object.keys(PLACES).find(k => PLACES[k] === 'odette');   // nobody sits there but her mother
    if (a.card && a.seat === hers && a.card !== 'odette' && !api.state.flags.cards_hers) { flag(api, 'cards_hers'); api.say('host_cards_wrong'); }
    if (a.card) { flag(api, 'card_first'); api.take('card_' + a.card); z.seats[a.seat] = a.card; api.sfx('card', q.x, q.y + 1, q.z); }
    const full = Object.keys(PLACES).every(k => z.seats[k]); z.lit = 0;   // the candles only judge a full table
    if (Object.keys(PLACES).every(k => z.seats[k] === PLACES[k])) { z.lit = 1; flag(api, 'places_done'); api.say('cards_done'); api.sfx('candle', q.x, q.y + 1, q.z); api.sfx('chime', q.x, q.y + 1, q.z); api.stat(pid, 'solves', 1); }
    else if (full && a.card) { api.stat(pid, 'wrong', 1); api.sfx('steam', q.x, q.y + 1, q.z); if (cool(api, 'cards_wrong', 4)) api.say('cards_wrong'); }
  },
  solve(api) {
    const PLACES = placesOf(api.state), it = api.state.puz.items, z = api.state.puz.places.seats, out = [];
    for (const k in PLACES) { const c = 'card_' + PLACES[k]; if (it[c]) out.push({ go: it[c], use: 'items:' + c }); else if (api.has(c)) out.push({ part: k, go: SEATS[k], puz: 'places', a: { seat: k, card: PLACES[k] } }); }
    for (const k in z) if (z[k] && z[k] !== PLACES[k]) out.push({ go: SEATS[k], puz: 'places', a: { seat: k, card: null } });
    return handOut(api, 'places', api.state.puz.places.by ?? {}, 4, out);
  },
};

// Seven keys, one octave. Each has a picture.
export const KEYS = ['sun', 'door', 'moon', 'ship', 'star', 'bird', 'crown']; // C D E F G A B
export function playSong(z, k, SONG) { // rolling match, so a slip never needs a reset button
  z.played.push(k); if (z.played.length > 5) z.played.shift();
  return z.played.length === 5 && SONG.every((s, i) => z.played[i] === s);
}
// With friends, each phone can read only its own notes of the torn page, so everybody has to say theirs out loud. Returns which of the five this phone can read.
// Alone you read them all. If nobody has managed it SHARE_S after the piano was tuned, or after a lot of slips, the ink settles for everybody.
export const SHARE_S = 120;
export function reads(s, pid) { const z = s.puz.piano; return s.flags.piano_done || z.slips >= 12 || (z.tuned && s.t - z.tunedT > SHARE_S) ? [0, 1, 2, 3, 4] : share(s, 'piano', 5, pid); }
export const songProgress = (z, SONG) => { for (let n = Math.min(5, z.played.length); n > 0; n--) if (SONG.slice(0, n).every((s, i) => z.played[z.played.length - n + i] === s)) return n; return 0; };
export const nextNote = (z, SONG) => SONG[songProgress(z, SONG) % 5];

export const piano = {
  id: 'piano',
  init(api) { api.state.puz.piano = { tuned: 0, tunedT: 0, played: [], slips: 0, n: 0, lid: null, lidT: 0 }; },
  prompts(api, pid, out) { P(api, pid, out, 'piano', 'play', 'pa_piano', api.state.puz.piano.tuned || !api.has('tuning_key') ? 'Play' : 'Tune the piano', { icon: 'note', hold: !api.state.puz.piano.tuned && api.has('tuning_key') ? 1.5 : 0, pri: 1 }); },
  use(api, pid, pr) {
    if (pr !== 'piano:play') return; const z = api.state.puz.piano, q = api.anchors.pa_piano;
    if (!z.tuned) { if (!api.has('tuning_key')) { api.sfx('thunk', q.x, q.y + 1, q.z); api.say('need_tuning', { to: pid }); return; } api.take('tuning_key'); z.tuned = 1; z.tunedT = api.t; api.sfx('tune', q.x, q.y + 1, q.z); }
    panel(api, pid, 'piano');
  },
  puz(api, pid, a) { // {k}
    const z = api.state.puz.piano, q = api.anchors.pa_piano; awake(api, pid); if (!z.tuned || !KEYS.includes(a?.k) || !nearP(api, pid, q, 4)) return;
    api.emit({ t: 'note_on', i: 'piano', k: a.k, pid, x: q.x, y: q.y + 1, z: q.z }); api.noise(q.x, q.y, q.z, 9, pid);
    const hush = api.state.foes.hush; if (hush) api.state.flags.hush_listens = api.t; // she stops for her own song
    if (!api.state.flags.piano_done && ++z.n >= 3 && !z.lid) { z.lid = pid; z.lidT = api.t; }   // one player, once: somebody else is in the polish of the lid. Only their phone shows it.
    if (z.n >= 3 && !api.state.flags.host_piano) { flag(api, 'host_piano'); sayLater(api, [1.5, 'host_piano', null, 'a1_piano']); }
    const SONG = songOf(api.state), before = songProgress(z, SONG), right = playSong(z, a.k, SONG); if (api.state.flags.piano_done) return;
    if (!right && songProgress(z, SONG) <= before && before > 0) { z.slips++; api.stat(pid, 'wrong', 1); if (z.slips % 6 === 0) api.say('piano_wrong'); }
    if (right) {
      if (!(api.has('sheet_a') && api.has('sheet_b'))) { api.say('need_sheets', { to: pid }); z.played.length = 0; return; }
      if (!z.slips) api.badge('perfect_pitch'); z.played.length = 0; flag(api, 'piano_done'); flag(api, 'verses', 1); api.give('kitchen_key'); api.toast('kitchen_key'); api.stat(pid, 'solves', 1); sayLater(api, [0.5, verse(api.state, 0)], [7, 'a1_voice_song']);
    }
  },
  step(api) { if (!api.state.flags.sheet_whole && api.has('sheet_a') && api.has('sheet_b')) { flag(api, 'sheet_whole'); find(api, null, 'note_sheet'); api.emit({ t: 'note', id: 'note_sheet' }); } },
  solve(api) {
    const it = api.state.puz.items, z = api.state.puz.piano, out = [];
    for (const s of ['sheet_a', 'sheet_b']) if (it[s]) out.push({ go: it[s], use: 'items:' + s });
    if (out.length) return out;
    if (!z.tuned) return [{ go: 'pa_piano', hold: 'piano:play', secs: 1.5 }];
    return [{ go: 'pa_piano', puz: 'piano', a: { k: nextNote(z, songOf(api.state)) } }];
  },
};

// First try jams and starts the hunt. After the run, force it while she closes in. What is turned stays turned: let go, or be caught, and the next hand goes on from there.
// Somebody on their own has nobody to slam a door for them, so for them it is shorter. flags.key_f: how far it has turned, 0 to 1.
const JAM = 0.5, STUCK_S = [0.5, 0.8], TURN_S = [1.8, 2.4], PLAIN_S = 0.6, NEARLY = 0.9;   // [alone, with friends]. A plain button cannot be hurried, so it takes PLAIN_S more
export const kdoor = {
  id: 'kdoor',
  need: (api, pid) => TURN_S[linkedN(api) > 1 ? 1 : 0] + (api.state.players[pid].hand !== undefined ? 0 : PLAIN_S),
  prompts(api, pid, out) {
    const l = api.state.doors.d_kitchen; if (!l?.locked) return; const p = { ...doorPos('d_kitchen'), h: 1.2 };
    if (is(api, 'a1_hunt')) { if (kdoor.ready(api)) P(api, pid, out, 'kdoor', 'force', p, 'FORCE THE KEY', { hold: kdoor.need(api, pid), icon: 'key', pri: 9, p: api.state.flags.key_f || 0 }); return; }
    P(api, pid, out, 'kdoor', 'try', p, api.has('kitchen_key') ? 'Unlock the kitchen' : 'Kitchen: locked', { icon: api.has('kitchen_key') ? 'key' : 'lock', pri: 3 });
  },
  /** Halfway round it sticks, once, for as long as you can hold your breath. */
  hold(api, pid, pr) {
    if (pr !== 'kdoor:force') return; const h = api.state.players[pid].hold, f = api.state.flags, d = doorPos('d_kitchen'), N = kdoor.need(api, pid); if (!h.on) { h.on = 1; h.t = Math.max(h.t, (f.key_f || 0) * N); }
    if (!f.key_stuck && h.t >= N * JAM) { flag(api, 'key_stuck', api.t); api.sfx('rattle', d.x, 1, d.z); api.sfx('clunk', d.x, 1, d.z); h.stuck = 1; }
    if (h.stuck) { if (api.t - f.key_stuck < STUCK_S[linkedN(api) > 1 ? 1 : 0]) h.t = N * JAM; else { h.stuck = 0; if (api.state.players[pid].hand !== undefined) h.w = h.m = 0; } }   // and round again
    f.key_f = Math.max(f.key_f || 0, Math.floor(Math.min(0.99, h.t / N) * 100) / 100);
  },
  /** The thumb came up a breath too soon: it was as good as round. */
  step(api) { const f = api.state.flags; if (f.key_f >= NEARLY && !f.kitchen_open && is(api, 'a1_hunt') && kdoor.ready(api) && !holder(api, 'kdoor:force')) { const pid = api.present().find(p => nearP(api, p, doorPos('d_kitchen'), 3.2)); if (pid) kdoor.use(api, pid, 'kdoor:force'); } },
  ready: api => !!api.state.flags.c1_door || (!api.state.chase && stepT(api) > 4),
  use(api, pid, pr) {
    const k = key('kdoor', pr), d = doorPos('d_kitchen');
    if (k === 'try') { api.sfx('rattle', d.x, 1, d.z); if (api.has('kitchen_key') && is(api, 'a1_door')) { flag(api, 'key_jam'); api.say('door_jam'); } }
    if (k === 'force' && is(api, 'a1_hunt') && kdoor.ready(api)) { flag(api, 'kitchen_open'); api.unlock('d_kitchen'); api.openDoor('d_kitchen'); api.sfx('unlock', d.x, 1, d.z); api.stat(pid, 'solves', 1); }
  },
  solve(api) {
    if (is(api, 'a1_door')) return [{ go: doorPos('d_kitchen'), use: 'kdoor:try' }];
    return kdoor.ready(api) && !api.state.flags.kitchen_open ? [{ go: doorPos('d_kitchen'), hold: 'kdoor:force', secs: 4 }] : [{ go: 'c1_end', wait: 1 }];
  },
};
