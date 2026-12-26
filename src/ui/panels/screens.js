// The puzzle screens. Each is make(ctx, data) -> { title, at, el, side?, cls?, w?, sig(state), draw(state) }. State only ever changes through ctx.send.
import { h, svg, setText, setCls, setVar } from '../dom.js';
import { MARGIN } from '../../shared/powers.js';
import { icon } from '../icons.js';
import { portrait } from '../portraits.js';
import { badgeShelf } from './badges.js';
import { nameOf, colourOf } from '../hud.js';
import { SCRIPT } from '../../shared/script.js';
import { CASES, ITEMS, KEEPSAKES, PETS, LINES } from '../../shared/text/puzzles.js';
import { ANCHORS } from '../../shared/anchors.js';
import { told, riddle } from '../../shared/deal.js';
import { SEATS, KEYS, reads } from '../../sim/features/act1.js';
import { linesFor } from '../../sim/features/act5.js';
import { wallOf, readerOf } from '../../sim/features/act2.js';
import { crewOf, part, patient } from '../../sim/features/crew.js';
import { DOLL_ROOMS, windows, CANDLE_S } from '../../sim/features/act3.js';
import { planPanel } from './plan.js';
import { KIDS } from '../../sim/features/jars.js';
import { RHYTHM } from '../../sim/features/gerald.js';
import { bookPages } from '../../sim/features/cases.js';
import { calm, songOf } from '../../sim/features/lib.js';
import { ROOMS } from '../../shared/mapdata.js';
import { TABLE, SEAT_AT, PIANO, HOUSE, HOUSE_W, HOUSE_H, RECT, DOLLART, KID, JAR, LID } from './objects.js';

const first = t => (Array.isArray(t) ? t[0] : t) ?? '';
/** Some clues are written anew every game. The panels hand us the night as it is. */
let night = null; export const tonight = s => { night = s; };
export const words = id => (night && told(id, night)) || first(SCRIPT[id]?.text ?? LINES[id]?.text);
export const titleOf = id => LINES[id]?.title ?? (/^ge_note_(five|more)$/.test(id) ? 'Another note, pushed through after it' : id.startsWith('ge_note') ? 'A note pushed through the wall' : 'A note');
// Sage's pencil line in the margin: on her phone only, an observation and never the answer (shared/powers.js).
const margin = (ctx, s, id) => (MARGIN[id] && s.players[ctx.me()]?.char === 'sage' ? h('span.hp-pencil', MARGIN[id]) : null);
const clue = (ctx, s, id) => (s.found.includes(id) ? h('p.hp-clue', h('b', titleOf(id)), ...say(ctx, s, id), margin(ctx, s, id)) : null);
const face1 = (s, p) => h('i.hp-ask1', { title: nameOf(s.players[p]) }, portrait(s.players[p].char));
/** The words of a note as this phone can read them. The riddle is cut up between friends: the lines that are not yours show who has them. */
const say = (ctx, s, id) => {
  if (id !== 'note_riddle') return [words(id)]; const me = ctx.me(), mine = linesFor(s, me), all = riddle(s); if (mine.length > 3) return [words(id)];
  return all.map((t, i) => (mine.includes(i) ? h('span.hp-rid', t) : h('span.hp-rid.blot', h('small', 'Ask'), ...crewOf(s).filter(p => p !== me && linesFor(s, p).includes(i)).slice(0, 1).map(p => face1(s, p)))));
};
/** Under a puzzle that wants everybody: who still has a part to do. Nothing alone. */
const rota = (s, k, by, words0) => { const crew = crewOf(s), did = Object.values(by ?? {}), left = crew.filter(p => !did.includes(p)); return crew.length < 2 || !left.length || patient(s, k) ? null : h('p.hp-rota', h('small', words0), ...left.map(p => face1(s, p))); };
const nameItem = id => ITEMS[id]?.name ?? id;
/** Choose a thing, then choose where it goes, or drag it there. Tapping a full place takes the thing back. Places carry data-spot. */
function carry(ctx, { prefix, put, take }) {
  let sel = null, moved = 0; const tray = h('div.hp-tray');
  const c = { tray, get sel() { return sel; }, redraw: null,
    spot(id, full) { if (full) { ctx.sfx('ui_tap'); take(id); } else if (sel) { const v = sel; sel = null; ctx.sfx('place'); put(id, v); } else ctx.sfx('ui_back'); c.redraw?.(); },
    draw(s, chip) { const have = s.satchel.filter(i => i.startsWith(prefix)).map(i => i.slice(prefix.length)); if (!have.includes(sel)) sel = have.length === 1 ? have[0] : null; tray.replaceChildren(...have.map(k => { const b = chip(k); setCls(b, 'on', k === sel); b.addEventListener('pointerdown', e => drag(e, k, b)); b.addEventListener('click', () => { if (performance.now() - moved < 250) return; sel = sel === k ? null : k; ctx.sfx('ui_tap'); c.redraw?.(); }); return b; }), ...(have.length ? [] : [h('p.hp-tip', 'Nothing in the satchel fits here. Keep looking.')])); } };
  function drag(e, k, b) {
    const id = e.pointerId, x0 = e.clientX, y0 = e.clientY; let g = null;
    const move = v => { if (v.pointerId !== id) return; if (!g) { if (Math.hypot(v.clientX - x0, v.clientY - y0) < 9) return; g = b.cloneNode(true); g.classList.add('hp-ghost'); b.closest('.hp')?.append(g); sel = k; ctx.sfx('pickup'); c.redraw?.(); } g.style.translate = `${v.clientX}px ${v.clientY}px`; };
    const up = v => { if (v.pointerId !== id) return; removeEventListener('pointermove', move, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); if (!g) return; g.remove(); moved = performance.now(); const at = v.type === 'pointerup' && document.elementFromPoint(v.clientX, v.clientY)?.closest('[data-spot]'); if (at && !at._full) c.spot(at.dataset.spot, false); };
    addEventListener('pointermove', move, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }
  return c;
}

// ---- the dining table
const WHO = { alistair: 'Father', odette: 'Mother', pip: 'Pip', nettle: 'Nanny' };
const SEAT_NAME = { n: 'Head of the table', s: 'Foot of the table', w: 'Wall side', e: 'Foyer side' };
function places(ctx, d) {
  const slots = {}, c = carry(ctx, { prefix: 'card_', put: (seat, card) => ctx.send({ seat, card }), take: seat => ctx.send({ seat, card: null }) }); let was = null;
  for (const k in SEATS) slots[k] = h('button.hp-spot', { 'data-spot': k, style: `left:${SEAT_AT[k][0]}%;top:${SEAT_AT[k][1]}%`, onclick: () => c.spot(k, slots[k]._full) });
  const el = h('div.hp-scene', { style: '--ar:1.882' }, svg(TABLE()), ...Object.values(slots)), side = h('div.hp-side');
  const p = { title: 'Set the table', hero: 1, at: 'di_table', reach: 6.5, el, side, sig: s => [s.puz.places, s.satchel, s.found.length, crewOf(s)],
    draw(s) {
      const z = s.puz.places.seats; c.draw(s, k => h('button.hp-chip.hp-card3', WHO[k])); const now = Object.values(z).filter(Boolean).length, lit = !!s.puz.places.lit;
      for (const k in slots) { const v = z[k], b = slots[k]; b._full = !!v; b.replaceChildren(v ? h('b.hp-tent', WHO[v]) : h('span', SEAT_NAME[k])); setCls(b, 'full', !!v); setCls(b, 'want', !v && !!c.sel); }
      if (was !== null && now === 4 && was < 4 && !lit) { el.classList.remove('gutter'); void el.offsetWidth; el.classList.add('gutter'); } was = now; setCls(el, 'lit', lit);
      side.replaceChildren(h('h3', 'Place cards'), c.tray, rota(s, 'places', s.puz.places.by, 'Still to set a card') ?? '', clue(ctx, s, 'note_portrait') ?? h('p.hp-tip', 'Somebody in this house painted a family supper once.')); if (s.flags.places_done) ctx.closeSoon(2400);
    } }; c.redraw = () => p.draw(ctx.state()); return p;
}

// ---- piano and music box
function keyboard(ctx, inst, id) {
  const keys = KEYS.map(k => { const b = h('button.hp-key', { 'aria-label': k }, icon(k)); const up = () => b.classList.remove('down'); b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('down'); ctx.note(k, inst); ctx.send({ k }); setTimeout(up, 160); }); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ctx.note(k, inst); ctx.send({ k }); } }); return b; });
  const press = k => { const b = keys[KEYS.indexOf(k)]; if (!b) return; b.classList.add('down', 'ghost'); setTimeout(() => b.classList.remove('down', 'ghost'), 260); };
  const played = h('div.hp-played', { 'aria-label': 'The last five notes' }, ...[0, 1, 2, 3, 4].map(() => h('i')));
  return { row: h('div.hp-keys', ...keys), played, press, event(e, inst0) { if (e.t === 'note_on' && e.i === inst0 && e.pid !== ctx.me()) press(e.k); }, draw(z) { [...played.children].forEach((n, i) => { const k = z.played[i]; if (n._k !== k) { n._k = k; n.replaceChildren(...(k ? [icon(k)] : [])); } setCls(n, 'on', !!k); }); }, num: n => { const b = keys[n]; if (b) b.dispatchEvent(new PointerEvent('pointerdown', { cancelable: true })); } };
}
/** The torn pages as this phone can read them. A note that is not yours shows who to ask. */
function pages(ctx, s) {
  const mine = reads(s, ctx.me()), song = songOf(s), out = [];
  for (const [k, from, to] of [['a', 0, 3], ['b', 3, 5]]) if (s.satchel.includes('sheet_' + k)) out.push(h(`div.hp-scrap.${k}`, ...(k === 'a' ? [h('small', 'For Pip')] : []),
    ...song.slice(from, to).map((n, i) => { if (mine.includes(from + i)) return icon(n); const p = crewOf(s).find(q => reads(s, q).includes(from + i)); return p ? h('i.hp-ask1.note', { title: nameOf(s.players[p]) }, portrait(s.players[p].char)) : icon(n); }), ...(k === 'b' ? [h('small', 'fine')] : [])));
  return out;
}
function piano(ctx) {
  const lid = h('div.hp-lid', svg(LID())), self = h('div.hp-self');
  const K = keyboard(ctx, 'piano'), top = h('div.hp-scraps'), el = h('div.hp-scene.hp-piano', { style: '--ar:2.054' }, svg(PIANO()), h('div.hp-gloss', self, lid), top, K.played, K.row); let done = null, off = [];
  return { title: 'The parlor piano', hero: 1, at: 'pa_piano', el, num: K.num, off: () => off.forEach(clearTimeout), sig: s => [s.puz.piano, s.satchel.length, s.flags.piano_done, reads(s, ctx.me()), crewOf(s)], event: e => K.event(e, 'piano'),
    live(s) { const z = s.puz.piano, t = s.t - z.lidT, on = z.lid === ctx.me() && t < 9; setCls(lid, 'on', on); setCls(lid, 'near', on && t > 3.4); setCls(lid, 'gone', on && t > 7.4); if (on && t > 3.4 && !lid._s) { lid._s = 1; ctx.sfx('breath'); } },
    draw(s) {
      K.draw(s.puz.piano); const pg = pages(ctx, s); top.replaceChildren(...(pg.length ? pg : [h('p.hp-tip', 'No music on the stand.')])); if (!self.firstChild) self.append(portrait(s.players[ctx.me()]?.char));
      // It has the tune now. It plays it back without you.
      if (s.flags.piano_done && done === false) { setCls(el, 'haunt', true); off = songOf(s).map((k, i) => setTimeout(() => { K.press(k); ctx.note(k, 'piano', { vol: 0.5 }); }, 1100 + i * 430)); ctx.closeSoon(3700); } done = !!s.flags.piano_done;
    } };
}
function musicbox(ctx) {
  const K = keyboard(ctx, 'musicbox'), hint = h('div'), el = h('div.hp-music', { style: 'display:grid;gap:10px;justify-items:center;width:100%' }, K.played, K.row, hint);
  return { title: 'The music box', hero: 1, event: e => K.event(e, 'musicbox'), at: 'nu_musicbox', el, w: '620px', num: K.num, sig: s => [s.puz.musicbox, s.found.length], danger: 1, draw(s) { K.draw(s.puz.musicbox); hint.replaceChildren(...[clue(ctx, s, 'note_stars') ?? h('p.hp-tip', 'It wants the song you already know.')]); if (s.puz.musicbox.ok) ctx.closeSoon(700); } };
}

// ---- fuse box
function fuses(ctx) {
  const slots = {}, c = carry(ctx, { prefix: 'fuse_', put: (slot, fuse) => ctx.send({ slot, fuse }), take: slot => ctx.send({ slot, fuse: null }) }), g = h('div.hp-gauge', h('i'));
  for (const k of ['K', 'G', 'U']) slots[k] = h('button.hp-slot', { 'data-spot': k, 'aria-label': 'Slot ' + k, onclick: () => c.spot(k, slots[k]._full) });
  const side = h('div.hp-side'), p = { title: 'The fuse box', hero: 1, at: 'ce_fusebox', el: h('div.hp-fuses', ...Object.values(slots)), side, sig: s => [s.puz.fuses, s.satchel, crewOf(s)],
    draw(s) {
      const wall = wallOf(s), r = readerOf(s), lid = wall ? h('p.hp-clue', h('b', 'Painted on the lid'), 'Notice moved. One to read it, one to fit. Never both.') : h('p.hp-clue', h('b', 'Painted on the lid'), words('note_fusebox').replace(/"/g, ''), margin(ctx, s, 'note_fusebox'));
      const z = s.puz.fuses; c.draw(s, k => h('button.hp-chip', h(`i.hp-fuse.${k}`), k[0].toUpperCase() + k.slice(1)));
      for (const k in slots) { const b = slots[k]; b._full = !!z[k]; b.replaceChildren(h('b', k), z[k] ? h(`i.hp-fuse.${z[k]}`) : h('span', 'empty')); setCls(b, 'want', !z[k] && !!c.sel); }
      setVar(g, '--p', Math.min(1, z.steam / 14).toFixed(2)); const n = [z.K, z.G, z.U].filter(Boolean).length;
      side.replaceChildren(lid, h('h3', 'Fuses'), c.tray, (n < 3 && r === ctx.me() && !patient(s, 'fuses') && h('p.hp-tip', 'You have read the notice. Say what goes where, and somebody else fits it.')) || (n < 3 && rota(s, 'fuses', { ...z.by, read: r }, r || !wall ? 'Still to fit a fuse' : 'Still to read or to fit')) || '', h('h3', z.steam > 0 ? 'Steam: rising' : 'Steam: none'), g, ...(n === 3 ? [h('p.hp-tip', crewOf(s).length > 1 ? 'All three are in. Somebody hold the valve, somebody throw the lever.' : 'All three are in. The lever needs steam. Turn the valve, let go, and run back here.')] : [])); if (s.flags.power_on) ctx.closeSoon();
    } }; c.redraw = () => p.draw(ctx.state()); return p;
}

// ---- dollhouse
const DOLL = { pip: 'Pip', nettle: 'Nanny', odette: 'Mother', alistair: 'Father' };
const ROOM = { nursery: 'Nursery', piproom: "Pip's Room", westhall: 'West Hall', odette: "Mother's", parlor: 'Parlor', dining: 'Dining', foyer: 'Foyer', kitchen: 'Kitchen', library: 'Library', ballroom: 'Ballroom' };
const HUNT = ['hush', 'suet', 'nettle', 'thorne', 'latch', 'keeper'];
const roomAt = f => Object.keys(ROOM).find(k => { const r = ROOMS[k], b = r.b; return f.x >= b[0] && f.x <= b[2] && f.z >= b[1] && f.z <= b[3] && Math.abs(f.y - r.y) < 3.2; });
const puppet = (art, cls = '') => h('i.hp-pup' + cls, svg(art));
function dollhouse(ctx) {
  const pals = s => Object.entries(s.players).filter(([id, q]) => q.st !== 'away' && id !== ctx.me()), out = s => HUNT.some(k => { const f = s.foes?.[k]; return f && f.vis !== 0 && !calm(f); }) || !!s.foes_near;
  const c = carry(ctx, { prefix: 'doll_', put: (room, k) => ctx.send({ doll: k, room }), take: room => { const z = ctx.state().puz.dollhouse.dolls, k = Object.keys(z).find(d => z[d] === room); if (k) ctx.send({ doll: k, room: null }); } }), B = {}, side = h('div.hp-side'), pups = h('div.hp-pups'), P = {}; let done = null, fin = 0, mark = null, gasp = null, look = 0, off = [];
  const pct = k => { const [x, y, w, q] = RECT[k]; return `left:${x / HOUSE_W * 100}%;top:${y / HOUSE_H * 100}%;width:${w / HOUSE_W * 100}%;height:${q / HOUSE_H * 100}%`; };
  for (const k in ROOM) B[k] = h('button.hp-room', { 'data-spot': k, style: pct(k), onclick: () => { if (!c.sel && !B[k]._full && pals(ctx.state()).length) { ctx.sfx('ui_tap'); ctx.send({ call: k }); } else c.spot(k, B[k]._full); } }, h('span', ROOM[k]), h('i.hp-cand', icon('candle')));
  B.clock = h('button.hp-clockface', { 'data-spot': 'clock', style: pct('clock'), 'aria-label': 'The little clock', onclick: () => { const z = ctx.state().puz.dollhouse; if (!z.face) { ctx.sfx('tiny_creak'); ctx.send({ face: 1 }); } else c.spot('clock', B.clock._full); } });
  const pic = svg(HOUSE()), el = h('div.hp-scene.hp-house', { style: '--ar:1.939' }, pic, ...Object.keys(ROOM).map(k => B[k]), B.clock, pups), lamps = Object.fromEntries([...pic.querySelectorAll('.room')].map(g => [g.dataset.r, g]));
  /** Stand a puppet in a room, u across (0 to 1). Walks if the room is the same, blinks over if not. */
  function stand(id, make, room, u, size = 0.62) {
    let q = P[id]; if (!room) { if (q) q.el.style.visibility = 'hidden'; return; } if (!q) { q = P[id] = { el: make() }; pups.append(q.el); }
    const [x, y, w, r] = RECT[room], at = room === 'clock', left = (x + w * (0.12 + 0.76 * u)) / HOUSE_W * 100, top = (y + r - (at ? 6 : 13)) / HOUSE_H * 100, e = q.el; e.style.visibility = ''; setCls(e, 'jump', q.room !== room);
    if (q.room !== room || Math.abs(left - q.left) > 0.35) { setCls(e, 'walk', q.room === room); clearTimeout(q.t); q.t = setTimeout(() => setCls(e, 'walk', false), 420); e.style.left = left + '%'; e.style.top = top + '%'; e.style.setProperty('--h', (at ? 0.42 : size) * 138 / HOUSE_H * 100 + '%'); q.left = left; q.room = room; }
  }
  const U = { pip: 0.5, nettle: 0.72, odette: 0.55, alistair: 0.5 };
  const p = { title: 'The dollhouse', hero: 1, at: 'nu_dollhouse', el, side, off: () => off.forEach(clearTimeout), sig: s => [{ ...s.puz.dollhouse, win: s.puz.dollhouse.win?.left }, s.satchel, s.found.length, s.flags.dollhouse_done, Object.values(s.players).map(q => q.st), out(s)],
    live(s) { // everybody in the house, where they are right now. Including what should not be.
      const t = performance.now(); if (t < look) return; look = t + 160; const seen = new Set();
      for (const [id, q] of Object.entries(s.players)) { const r = q.st !== 'away' && roomAt(q); if (r) seen.add(r); const b = r && ROOMS[r].b; stand('p' + id, () => { const e = puppet(KID(colourOf(q)), '.kid'); e.append(h('i', portrait(q.char))); return e; }, r, b ? (q.x - b[0]) / (b[2] - b[0]) : 0, 0.56); if (P['p' + id]) { setCls(P['p' + id].el, 'asleep', q.st !== 'ok'); setCls(P['p' + id].el, 'me', id === (mark ?? ctx.me())); } }
      for (const k of HUNT) { const f = s.foes?.[k], r = f && f.vis !== 0 && !calm(f) && roomAt(f), b = r && ROOMS[r].b; stand('f' + k, () => puppet(DOLLART.five(), '.five'), r, b ? (f.x - b[0]) / (b[2] - b[0]) : 0, 0.78); if (r) seen.add('!' + r); }
      const nr = s.foes_near?.x !== undefined && roomAt({ y: 0, ...s.foes_near }), cl = s.puz.dollhouse.call?.r;   // the room she is about to step into, a few seconds early
      for (const k in lamps) { setCls(lamps[k], 'on', seen.has(k)); setCls(lamps[k], 'bad', seen.has('!' + k)); setCls(lamps[k], 'soon', nr === k && !seen.has('!' + k)); if (B[k]) setCls(B[k], 'called', cl === k); }
      // A candle in a window means go there alone. Whoever is watching the dollhouse sees what is in the room with them.
      const w = s.puz.dollhouse.win, lit = windows.lit(s); setCls(el, 'calling', lit.length > 0); for (const k in ROOM) { setCls(B[k], 'cand', lit.includes(k)); setCls(B[k], 'lean', !!s.puz.dollhouse.win?.at[k]?.say); setCls(lamps[k], 'cand', lit.includes(k)); } if (w && !done) { const r = Object.keys(w.at)[0], a = r && w.at[r], q = a && s.players[a.p], b = r && ROOMS[r].b, u = q ? (q.x - b[0]) / (b[2] - b[0]) : 0, side = u > 0.5 ? -1 : 1; if (a && a.p !== gasp) ctx.sfx('sting_soft'); gasp = a?.p ?? null; stand('pale', () => puppet(DOLLART.five(), '.five.pale'), q ? r : null, q ? Math.min(1, Math.max(0, u + side * (0.62 - 0.44 * Math.floor(a.t / CANDLE_S * 4) / 4))) : 0, 0.8); }
    },
    draw(s) {
      const z = s.puz.dollhouse, now = !!s.flags.dollhouse_done; c.draw(s, k => h('button.hp-chip.hp-dollchip', puppet(DOLLART[k](), '.still'), DOLL[k]));
      for (const k of DOLL_ROOMS) { const b = B[k], inn = Object.keys(z.dolls).filter(d => z.dolls[d] === k); b._full = inn.length > 0 && !c.sel; setCls(b, 'want', !!c.sel && (k !== 'clock' || !!z.face)); }
      for (const d in DOLL) stand('d' + d, () => puppet(DOLLART[d]()), z.dolls[d], U[d]);
      setCls(B.clock, 'open', !!z.face); B.clock.replaceChildren(z.face ? '' : icon('clock')); setCls(el, 'duck', !!z.duck);
      if (now && done === false) finale(s); done = now;
      const L = pals(s), hot = out(s);
      side.replaceChildren(...(z.win && !now ? [h('p.hp-tip', 'A candle in a window. Send somebody there, alone.')] : now ? [] : [h('h3', 'Dolls'), c.tray]), ...['note_watch', 'note_diary', 'note_order', 'note_photo'].map(n => (now || z.win ? null : clue(ctx, s, n))).filter(Boolean),
        // Somebody can stay here and guide the others. With her about, a friend's face warns them. With nobody about, it is a finger.
        ...(L.length ? [h('h3', hot ? 'She is out. Tap a friend to warn them' : 'There is a tiny you in here'), h('div.hp-row' + (hot ? '.hot' : ''), ...L.map(([id, q]) => h('button.hp-flick', { style: `--c2:${colourOf(q)}`, 'aria-label': (hot ? 'Warn ' : 'Flick ') + nameOf(q), onclick: () => { if (hot) ctx.sfx('ui_tap'); ctx.send(hot ? { warn: id } : { poke: id }); } }, portrait(q.char)))), h('p.hp-tip', 'Tap a room to light the way there.')] : now ? [h('p.hp-tip', 'Everybody in the house is in here too. Everybody.')] : []),
        s.satchel.includes('duck') && !z.duck ? h('button.hp-chip', { onclick: () => ctx.send({ duck: 1 }) }, icon('duck'), 'Put the duck in') : '');
    } };
  /** The lamps go out one room at a time. The nursery comes back on, and there are five. */
  function finale(s) {
    fin = 1; const at = (ms, fn) => off.push(setTimeout(fn, ms)), dark = Object.keys(ROOM).reverse(); el.classList.add('final'); if (P.five) P.five.el.style.visibility = 'hidden';
    dark.forEach((k, i) => at(500 + i * 130, () => { lamps[k].classList.add('out'); ctx.sfx('tiny_creak'); }));
    const who = s.puz.dollhouse.win?.who, pal = s.players[who], me = pal && pal.st === 'ok' && roomAt(pal) ? pal : s.players[ctx.me()], r = (me && roomAt(me)) || 'nursery', b = ROOMS[r].b, u = me ? Math.min(0.86, Math.max(0, (me.x - b[0]) / (b[2] - b[0]))) : 0.5;
    mark = me === pal ? who : null; at(2500, () => { stand('five', () => puppet(DOLLART.five(), '.five'), r, u > 0.55 ? u - 0.24 : u + 0.24, 0.9); lamps[r].classList.remove('out'); lamps[r].classList.add('bad'); el.classList.add('five'); ctx.sfx('sting_mid'); });
    at(4300, () => { P.five.el.classList.add('turn'); ctx.sfx('whisper'); }); at(5200, () => { lamps[r].classList.add('out'); el.classList.add('gone'); ctx.sfx('breath'); }); ctx.closeSoon(5700);
  }
  c.redraw = () => p.draw(ctx.state()); return p;
}

// ---- library
const BOOK = { escapements: ['On Escapements', 'A. Vane', '#27414f'], songs: ['Songs for a Small Hour', 'O. Vane', '#4d6b57'], nurse: ['The Watchful Nurse', 'N. Nettle', '#6a3340'], mornings: ['My Favourite Mornings', 'P. Vane, aged 8', '#a3702a'] };
function library(ctx) {
  const c = carry(ctx, { prefix: 'book_', put: (slot, book) => ctx.send({ slot: +slot, book }), take: slot => ctx.send({ slot: +slot, book: null }) }), B = [0, 1, 2, 3].map(i => h('button.hp-slot', { 'data-spot': i, onclick: () => c.spot(String(i), B[i]._full) })), side = h('div.hp-side');
  const p = { title: 'Four empty places', hero: 1, at: 'li_shelf', el: h('div.hp-shelf', ...B), side, sig: s => [s.puz.library, s.satchel, s.found.length, linesFor(s, ctx.me()), crewOf(s)],
    draw(s) {
      const z = s.puz.library; c.draw(s, k => h('button.hp-chip.book', { style: `--b:${BOOK[k][2]}` }, BOOK[k][0]));
      B.forEach((b, i) => { const k = z.slots[i]; b._full = !!k; b.replaceChildren(...(k ? [h('span', BOOK[k][0]), h('span', { style: 'font-weight:500' }, BOOK[k][1])] : [h('span', ['First', 'Second', 'Third', 'Last'][i])])); setCls(b, 'full', !!k); if (k) setVar(b, '--b', BOOK[k][2]); setCls(b, 'want', !k && !!c.sel); });
      side.replaceChildren(h('h3', 'Books that hum'), c.tray, rota(s, 'library', s.puz.library.by, 'Still to shelve a book') ?? '', clue(ctx, s, 'note_riddle') ?? h('p.hp-tip', 'There is a riddle carved somewhere in this room.')); if (s.flags.library_done) ctx.closeSoon();
    } }; c.redraw = () => p.draw(ctx.state()); return p;
}

// ---- the wall Gerald lives in
function gerald(ctx, d) {
  let taps = [], idle = 0; const pips = h('div.hp-pips'), tip = h('p.hp-tip'), clear = () => { taps = []; show(); };
  const show = () => { const s = ctx.state(), help = (s?.puz.gerald.miss ?? 0) > 0, T = taps.length > 1 ? Math.max(taps.at(-1) - taps[0], taps.length > 4 ? 1 : 1200) : 1200; pips.replaceChildren(...(help ? RHYTHM.map(r => h('i.ghost', { style: `left:${5 + r * 30}%` })) : []), ...taps.map(t => h('i.on', { style: `left:${5 + Math.min(1, (t - taps[0]) / T) * 90}%` }))); };
  const knock = () => { const t = performance.now(); taps.push(t); ctx.sfx('knock'); wall.classList.add('hit'); setTimeout(() => wall.classList.remove('hit'), 70); show(); clearTimeout(idle); if (taps.length === 5) { const T = taps.map(v => Math.round(v - taps[0])); taps = taps.slice(); ctx.send({ spot: d.spot, taps: T }); idle = setTimeout(clear, 1100); } else idle = setTimeout(clear, 2200); };
  const wall = h('button.hp-wall', { 'aria-label': 'Knock on the wall' }, icon('knock')); wall.addEventListener('pointerdown', e => { e.preventDefault(); knock(); }); wall.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); knock(); } });
  const demo = h('button.hp-chip', { onclick: () => RHYTHM.forEach(r => setTimeout(() => ctx.sfx('knock'), r * 330)) }, icon('ear'), 'Hear it');
  const side = h('div.hp-side'); return { title: 'A blank wall', hero: 1, at: 'ge_' + (d.spot + 1), el: h('div', { style: 'display:grid;gap:10px;justify-items:center;width:100%' }, wall, pips), side, w: '600px', off: () => clearTimeout(idle), sig: s => [s.puz.gerald],
    draw(s) { const m = s.puz.gerald.miss; setText(tip, m === 0 ? 'It sounds hollow. Somebody is holding their breath in there. What knock does everybody know?' : m === 1 ? 'Five knocks. Shave and a haircut...' : 'Shave and a haircut, two bits. The circles show when each knock falls.'); side.replaceChildren(tip, ...(m > 1 ? [demo] : [])); show(); if (s.puz.gerald.k[d.spot]) ctx.closeSoon(500); } };
}

// ---- telephone
function phone(ctx) {
  let n = '', timer = 0, busy = 0; const line = h('div.hp-rid', { role: 'status' }), ring = h('div.hp-ring');
  const call = () => { clearTimeout(timer); if (!n) return; ctx.send({ n }); ctx.sfx('click'); n = ''; timer = setTimeout(() => setText(line, ''), 1500); };
  const dial = k => { if (performance.now() < busy || n.length > 6) return; clearTimeout(timer); const steps = k === 0 ? 10 : k, ms = 160 + steps * 22; busy = performance.now() + ms; n += k; setText(line, n); ring.classList.remove('back'); ring.style.transform = `rotate(${steps * 27 + 20}deg)`; ctx.sfx('dial'); setTimeout(() => { ring.classList.add('back'); ring.style.transform = ''; }, 170); timer = setTimeout(call, 12000); };   // long enough to look back at the flyer. There is a Call button too
  ring.append(...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((k, i) => { const a = (-60 - i * 30) * Math.PI / 180; return h('button.hp-num', { style: `--x:${Math.cos(a).toFixed(3)};--y:${Math.sin(a).toFixed(3)}`, onclick: () => dial(k) }, String(k)); }));
  const side = h('div.hp-side'); return { title: 'The telephone', hero: 1, at: 'fo_phone', el: h('div.hp-dial', ring, h('i.hp-stop')), side, w: '560px', off: () => clearTimeout(timer), num: i => dial((i + 1) % 10), sig: s => [s.found.length],
    draw(s) { side.replaceChildren(line, h('button.hh-btn.primary', { onclick: call }, icon('phone'), 'Call'), h('button.hp-chip', { onclick: () => { n = ''; setText(line, ''); clearTimeout(timer); } }, icon('close'), 'Start again'), clue(ctx, s, 'note_flyer') ?? h('p.hp-tip', 'It has a dial tone. In 1926 it probably had fewer ghosts on the line.')); } };
}

// ---- the jars
function jars(ctx) {
  const J = {}, row = h('div.hp-jars'), dead = Object.keys(KIDS).map((k, i) => h('button.hp-jar.dead', { 'aria-label': `${k}, ${KIDS[k]}`, onclick: () => ctx.send({ tap: 'kid:' + k }) }, svg(JAR('#3a3a44', i + 5)), h('b', k.toUpperCase(), h('small', String(KIDS[k]))))), ger = h('button.hp-jar.ger', { style: '--b:2.4s', onclick: () => ctx.send({ tap: 'gerald' }) }, svg(JAR('#8c6a34', 4)), h('b', 'GERALD', h('small', '1986'))); dead.splice(7, 0, ger); let woke = 0;
  return { title: 'The jars', hero: 1, at: 'ws_jars', el: h('div.hp-cabinet', h('div.hp-jars.old', ...dead), row, h('p.hp-tip', 'Tap a friend. Then scream at yours.')), live(s) { const on = s.puz.jars.all && s.t - s.puz.jars.all > 3.6 && s.t - s.puz.jars.all < 5.4; if (on !== woke) { woke = on; for (const d of dead) if (d !== ger) setCls(d, 'woke', on); if (on) ctx.sfx('heartbeat'); } }, sig: s => [s.puz.jars.fear, s.puz.jars.shook, s.flags.gerald_found, Object.values(s.players).map(p => [p.name, p.st])],
    draw(s) {
      const z = s.puz.jars; ger.style.setProperty('--b', s.flags.gerald_found ? '.6s' : '2.4s');
      for (const [id, p] of Object.entries(s.players)) {
        let j = J[id]; if (p.st === 'away') { if (j) j.el.hidden = true; continue; } if (!j) { const c = colourOf(p), t = h('b'); j = J[id] = { t, shook: z.shook[id], el: h('button.hp-jar', { onclick: () => ctx.send({ tap: id }) }, svg(JAR(c, p.slot)), t) }; row.append(j.el); }
        const f = z.fear[id] ?? 0; j.el.hidden = false; setText(j.t, nameOf(p)); setVar(j.el, '--b', (1.35 - 1.02 * Math.min(1, f * 1.15)).toFixed(1) + 's'); setVar(j.el, '--f', (0.35 + f * 0.65).toFixed(1)); setCls(j.el, 'wild', f > 0.6);
        if (z.shook[id] !== j.shook) { j.shook = z.shook[id]; j.el.classList.remove('shook'); void j.el.offsetWidth; j.el.classList.add('shook'); }
      }
    } };
}

// ---- what does this person need?
function choice(ctx, d) {
  const id = d.case, T = CASES[id], btns = {}, who = {}, tip = h('p.hp-tip'), z0 = ctx.state().puz.case[id];
  for (const k of z0.order) btns[k] = h('button.hh-btn', { onclick: () => { ctx.sfx('ui_tap'); ctx.send({ pick: k }, 'cases'); } }, h('span', T.picks[k]), who[k] = h('i.hp-votes'));
  let open = false; const note = h('div'), look = h('button.hp-chip.hp-look', { onclick: () => { open = !open; ctx.sfx('ui_tap'); p.draw(ctx.state()); } }, icon('book'), 'What did we find?'), p = { title: T.ask, hero: 1, cls: 'hp-choice', at: null, el: h('div.hp-picks', h('div.hp-ask', h('h2', T.ask), look), note, ...z0.order.map(k => btns[k]), tip), sig: s => [s.puz.case[id]],
    draw(s) { const n0 = clue(ctx, s, 'note_case_' + id); look.hidden = !n0; setCls(look, 'on', open); note.replaceChildren(...(open && n0 ? [n0] : [])); const z = s.puz.case[id], v = z.votes ?? {}, n = Object.keys(v).length; for (const k in who) { const ps = Object.keys(v).filter(p => v[p] === k); who[k].replaceChildren(...ps.map(p => portrait(s.players[p]?.char))); setCls(btns[k], 'mine', v[ctx.me()] === k); } const many = Object.values(s.players).filter(p => p.st !== 'away').length > 1; tip.hidden = !many; setText(tip, z.tie ? 'It is a tie. Somebody change their mind.' : v[ctx.me()] ? 'Waiting for the others.' : n ? 'Your friends have chosen. What do you think?' : 'Everyone here gets a say.'); if (z.done || z.ready) ctx.closeSoon(); },
    event(e) { if (e.t === 'puzzle' && e.k === 'case' && !e.open) { for (const k in btns) { btns[k].disabled = true; setCls(btns[k], k === e.pick ? 'picked' : 'gone', true); } ctx.closeSoon(800); } } }; return p;
}

// ---- notes, guest book, casebook
const NAME = { suet: 'Mr. Suet, cook', nettle: 'Nanny Nettle', thorne: 'Thorne, gardener', latch: 'Mr. Latch, butler', onemore: 'One More' };
function guestPages(s) {
  const pages = bookPages(s), out = s.puz.book.out ?? {}, ps = Object.entries(s.players), sign = words('gb_signout').replace(/^DEPARTED, /, '');
  const L = s.settings.last, who = L?.chars?.length ? L.chars.map(c => c[0].toUpperCase() + c.slice(1)).join(', ') : 'You';
  return [...(L ? [h('div.hp-case', h('b', words('gb_again')), h('span', `${who}. Arrived 11:40. Departed at first light.`), h('span', words(L.home ? 'gb_again_home' : 'gb_again_morning')))] : []), h('div.hp-guests', h('small', 'ARRIVED'), h('small', 'DEPARTED'), ...pages.flatMap(p => [h('span', NAME[p.id]), h('span.out', p.departed ? (p.id === 'onemore' ? '3:08' : '3:07') : '')]), ...(s.flags.gerald_found ? [h('span', 'Gerald, by the wall'), h('span.out', '')] : []), ...ps.flatMap(([id, q]) => [h('span.wet', nameOf(q)), h('span.out', out[id] ? sign : '')])),
    ...pages.map(p => h('div.hp-case', ...p.lines.map((l, i) => (i ? h('span', words(l)) : h('b', words(l))))))];
}
function guestbook(ctx) {
  const list = h('div.hp-list', { 'data-scroll': true }); return { title: 'The guest book', at: 'fo_book', el: list, w: '600px', sig: s => [s.puz.case, s.flags, s.puz.book, s.act], draw(s) { list.replaceChildren(...guestPages(s)); } };
}
const sheet = (ctx, s, id) => (id === 'note_sheet' ? h('div.hp-scraps.hp-loose', ...pages(ctx, s)) : null);
function note(ctx, d) { const el = h('div', h('p.hp-note', words(d.id)), margin(ctx, ctx.state(), d.id)); return { title: titleOf(d.id), at: null, el, w: '560px', sig: s => [d.id === 'note_sheet' && reads(s, ctx.me()), d.id === 'note_riddle' && linesFor(s, ctx.me()), crewOf(s)], draw(s) { if (d.id === 'note_fusebox') el.replaceChildren(h('p.hp-note', words(d.id)), margin(ctx, s, d.id) ?? '', h('p.hp-tip', 'Read it out loud to whoever is at the fuse box.')); if (d.id === 'note_riddle') el.replaceChildren(h('p.hp-note', ...say(ctx, s, d.id)), margin(ctx, s, d.id) ?? ''); if (d.id === 'note_sheet') el.replaceChildren(sheet(ctx, s, d.id), h('p.hp-note', words(d.id)), margin(ctx, s, d.id)); } }; }
function casebook(ctx, d) {
  let tab = d.tab ?? 'notes'; const list = h('div.hp-list', { 'data-scroll': true }), tabs = h('div.hp-tabs', { role: 'tablist' });
  const T = { notes: 'Notes', guests: 'Guests', keeps: 'Finds', pets: 'Pets', hints: 'Hints', badges: 'Badges' };
  const p = { title: 'Casebook', at: null, el: h('div', { style: 'display:grid;gap:8px;width:100%' }, tabs, list), w: '700px', sig: s => [s.found, s.puz.hint, s.puz.case, s.puz.ducks.got.length, s.puz.pets?.have, s.puz.pets?.out, tab],
    draw(s) {
      tabs.replaceChildren(...Object.keys(T).map(k => h(`button${k === tab ? '.on' : ''}`, { role: 'tab', onclick: () => { tab = k; ctx.sfx('ui_tap'); p.draw(ctx.state()); list.scrollTop = 0; } }, T[k])));
      if (tab === 'notes') { const n = s.found.filter(i => !i.startsWith('k_')).reverse(); list.replaceChildren(...(n.length ? n.map((i, j) => { const e = h('details', h('summary', icon('sheet'), titleOf(i)), sheet(ctx, s, i), h('p', words(i)), margin(ctx, s, i)); if (j < 2) e.open = true; return e; }) : [h('p.hp-tip', 'Nothing yet. Anything you read in the house is kept here for everybody.')])); }
      if (tab === 'guests') list.replaceChildren(...guestPages(s));
      if (tab === 'keeps') list.replaceChildren(h('div.hp-keeps', ...Object.keys(KEEPSAKES).map(k => (s.found.includes(k) ? h('div', h('b', KEEPSAKES[k].name), KEEPSAKES[k].text) : h('div.no', h('b', 'Not found'), 'Somebody lost something.')))), h('p.hp-tip', `Ducks: ${s.puz.ducks.got.length} of 8.`));
      if (tab === 'pets') { const z = s.puz.pets, have = z?.have ?? []; list.replaceChildren(h('p.hp-tip', have.length ? PETS.tip : PETS.none), ...have.map(k => h(`button.hp-pet${z.out === k ? '.on' : ''}`, { onclick: () => { ctx.sfx('ui_tap'); ctx.send({ out: z.out === k ? null : k }, 'pets'); } }, icon('paw'), h('span', h('b', PETS[k].name), PETS[k].text), z.out === k && h('small', PETS.out)))); }
      if (tab === 'badges') list.replaceChildren(badgeShelf());
      if (tab === 'hints') list.replaceChildren(...(s.puz.hint.shown.length ? s.puz.hint.shown.map(t => h('p.hp-clue', t)) : [h('p.hp-tip', 'The longer you are stuck, the more this page will tell you.')]), h('button.hp-chip', { onclick: () => ctx.hint() }, icon('candle'), 'Ask for a hint'));
    } }; return p;
}
export const PANELS = { places, piano, musicbox, fuses, dollhouse, library, gerald, phone, jars, case: choice, guestbook, note, casebook, plan: planPanel };
export const spotOf = id => ANCHORS[id];
