// The last dance: the humming books, the gallery clocks, goodnight.
import { P, key, panel, nearP, flag, cool, is, sayLater, again } from './lib.js';

export const BOOKS = ['escapements', 'songs', 'nurse', 'mornings'];
export const library = {
  id: 'library',
  init(api) { api.state.puz.library = { slots: [null, null, null, null], wrong: 0 }; },
  prompts(api, pid, out) { if (!api.state.flags.library_done) P(api, pid, out, 'library', 'shelf', 'li_shelf', 'Shelve the books', { icon: 'book', pri: 3 }); },
  use(api, pid, pr) { if (pr === 'library:shelf' && !api.state.flags.library_done) panel(api, pid, 'library'); },
  puz(api, pid, a) { // {slot:0..3, book|null}
    const z = api.state.puz.library, q = api.anchors.li_shelf; if (api.state.flags.library_done || !Number.isInteger(a?.slot) || a.slot < 0 || a.slot > 3 || !nearP(api, pid, q, 4)) return;
    if (a.book !== null && !(BOOKS.includes(a.book) && api.has('book_' + a.book))) return;
    if (z.slots[a.slot]) { api.give('book_' + z.slots[a.slot]); z.slots[a.slot] = null; }
    if (!a.book) return; api.take('book_' + a.book); z.slots[a.slot] = a.book; api.sfx('book', q.x, q.y + 1, q.z);
    if (z.slots.some(s => !s)) return;
    if (BOOKS.every((b, i) => z.slots[i] === b)) { flag(api, 'library_done'); api.say('heckle_right'); api.stat(pid, 'solves', 1); return; }
    z.wrong++; api.say('heckle_' + (((z.wrong - 1) % 4) + 1)); api.stat(pid, 'wrong', 1); z.slots.forEach((b, i) => { api.give('book_' + b); z.slots[i] = null; }); api.sfx('books_fall', q.x, q.y + 1, q.z);
  },
  solve(api) {
    const it = api.state.puz.items, z = api.state.puz.library, out = [];
    for (const b of BOOKS) { const i = 'book_' + b; if (it[i]) out.push(...(b === 'songs' && api.state.doors.d_easthall.locked ? [{ go: { x: 6.2, y: 5, z: 14.5 }, hold: 'core:key:d_easthall', secs: 0.8 }] : [{ go: it[i], use: 'items:' + i }])); }
    if (out.length) return out; const s = z.slots.findIndex((b, i) => b !== BOOKS[i]); return s < 0 ? [] : [{ go: 'li_shelf', puz: 'library', a: { slot: s, book: BOOKS[s] } }];
  },
};

export const HOURS = [8, 12, 4, 7], CLOCKS = ['ga_clock_1', 'ga_clock_2', 'ga_clock_3', 'ga_clock_4'];
const HOURS2 = [7, 8, 4, 12];
export const hoursOf = s => (again(s) ? HOURS2 : HOURS);
// With friends the gallery clocks have no hands. They strike in the library instead, so somebody has to stand in there alone and call the
// hours through the wall. After HANDS_S the hands come back. A lone player always has hands.
export const HANDS_S = 110, WORD = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'], NTH = ['first', 'second', 'third', 'last'];
export const handless = s => s.step === 'a5_clocks' && s.stepT < HANDS_S && Object.values(s.players).filter(p => p.st !== 'away').length > 1;
export const gallery = {
  id: 'gallery',
  init(api) { api.state.puz.gallery = { h: [3, 3, 3, 3] }; },
  prompts(api, pid, out) { if (!api.state.flags.gallery_done && api.state.flags.library_done) CLOCKS.forEach((a, i) => P(api, pid, out, 'gallery', i, a, handless(api.state) ? `Turn the ${NTH[i]} clock (no hands)` : `Turn the clock (${api.state.puz.gallery.h[i]} o'clock)`, { icon: 'clock', pri: 2 })); },
  use(api, pid, pr) { const i = +key('gallery', pr); if (CLOCKS[i] && !api.state.flags.gallery_done) this.turn(api, pid, i, 1); },
  turn(api, pid, i, d) {
    const z = api.state.puz.gallery, q = api.anchors[CLOCKS[i]], HOURS = hoursOf(api.state), line = 'clock_' + [8, 12, 4, 7].indexOf(HOURS[i]), ears = handless(api.state) ? api.present().filter(p => api.state.players[p].room === 'library') : null; z.h[i] = ((z.h[i] - 1 + d + 12) % 12) + 1; api.sfx('clock_turn', q.x, q.y + 1, q.z);
    if (ears) { const l = api.anchors.li_riddle; for (const p of ears) { api.sfx('chime', l.x, l.y + 3, l.z, { to: p }); api.say('clock_far', { to: p, vars: { h: WORD[z.h[i]], n: NTH[i] } }); } if (!ears.length && cool(api, 'nohands', 15)) api.say('clock_nohands'); }
    if (z.h[i] === HOURS[i] && !z.said?.[i] && !HOURS.every((h, j) => z.h[j] === h)) { (z.said ??= {})[i] = 1; if (ears) for (const p of ears) api.say(line, { to: p }); else { api.sfx('chime', q.x, q.y + 1, q.z); api.say(line); } }
    if (HOURS.every((h, j) => z.h[j] === h)) { flag(api, 'gallery_done'); z.h = [3, 3, 3, 3]; api.say('clocks_done'); api.sfx('clocks_spin', 9, 1.5, -10); api.stat(pid, 'solves', 1); }
  },
  solve(api) { const z = api.state.puz.gallery, HOURS = hoursOf(api.state); return CLOCKS.map((a, i) => ({ go: a, use: 'gallery:' + i })).filter((_, i) => z.h[i] !== HOURS[i]); },
};

// Everyone says goodnight to Latch, once each, standing near him.
export const goodnight = {
  id: 'goodnight',
  init(api) { api.state.puz.goodnight = { said: {} }; },
  spot: api => api.state.foes.latch ?? api.anchors.ba_latch,
  emote(api, pid, k) {
    if (k !== 'goodnight' || !is(api, 'a5_night') || api.state.flags.goodnights || !nearP(api, pid, goodnight.spot(api), 8)) return; const z = api.state.puz.goodnight; if (z.said[pid]) return;
    z.said[pid] = 1; api.say('a5_latch_goodnight'); api.sfx('bow', 20, 1, -10); const ps = api.present(); api.say('goodnight_count', { vars: { n: ps.filter(q => z.said[q]).length, of: ps.length } });
  },
  step(api) { if (is(api, 'a5_night') && !api.state.flags.goodnights && api.all('goodnight', p => api.state.puz.goodnight.said[p])) { flag(api, 'goodnights'); flag(api, 'verses', 4); api.badge('proper_goodnight'); sayLater(api, [2, 'case_latch_onemore']); } },
  solve(api) { return api.state.flags.goodnights ? [{ go: 'ba_latch', wait: 1 }] : [{ go: goodnight.spot(api), emote: 'goodnight', who: 'all' }]; },
};
