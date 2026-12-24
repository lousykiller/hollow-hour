// Puzzle screens: one paper sheet at a time over the game. createPanels(root, {send, audio, ui}) -> { open, close, isOpen, update(view), event(ev) }.
import { h, setCls } from '../dom.js';
import { icon } from '../icons.js';
import { PANELS, spotOf, titleOf, tonight, words } from './screens.js';
import { KEEPSAKES } from '../../shared/text/puzzles.js';
import { CSS } from './css.js';
import { earn, finished } from './badges.js';
import { createDread } from './dread.js';
import { createGain } from './gain.js';
// Semitones from the first note of the song (the audio engine's note 0), one per picture.
const SEMI = { sun: -4, door: -2, moon: 0, ship: 1, star: 3, bird: 5, crown: 7 };

const FIRST_ICON = { nightlight: 'candle', note: 'book', keepsake: 'star', song: 'note', cylinder: 'cylinder', case: 'sheet', guestroom: 'door', breath: 'hide', pets: 'paw' };

export function createPanels(root, { send, audio, ui } = {}) {
  if (!document.getElementById('hp-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'hp-css', textContent: CSS }));
  let view = null, cur = null, k = null, sig = '', openT = 0, soon = 0, seen = null;
  const dread = createDread(audio), layer = h('div.hp', { hidden: true }), fade = h('div.hp-fade'), book = h('button.hh-small.hp-book', { 'aria-label': 'Casebook', 'data-solid': true, onpointerdown: e => e.stopPropagation(), onclick: () => { audio?.sfx?.('ui_open'); open('casebook', book.classList.contains('nudge') ? { tab: 'hints' } : {}); } }, icon('book'));
  const hud = root.querySelector('.hh-hud') ?? root, mapB = h('button.hh-small.hp-map', { 'aria-label': 'Floor plan', 'data-solid': true, hidden: true, onpointerdown: e => e.stopPropagation(), onclick: () => openMap() }, icon('map'));
  function openMap() { if (mapB.hidden || !open('plan')) return false; audio?.sfx?.('ui_open'); mapB.classList.remove('new'); return true; }
  hud.append(book, mapB); const gain = createGain(root.querySelector('.hh') ?? root, words); let was = 0; root.append(fade, layer);
  const state = () => view?.state, note = (n, inst, at) => audio?.note?.(0, inst, { cents: SEMI[n] * 100, ...at });
  const ctx = { state, me: () => view?.me, sfx: s => audio?.sfx?.(s), note, send: (a, id = k) => send?.({ t: 'puz', id, a }), hint: () => send?.({ t: 'hint' }), closeSoon: (ms = 650) => { if (!soon) { const c = cur; soon = setTimeout(() => { if (cur === c) close(); }, ms); } } };

  function open(id, data = {}) {
    if (!PANELS[id] || !view || view.state.players[view.me]?.st !== 'ok' || view.state.scene) return false;
    if (cur) drop(); k = id; clearTimeout(soon); soon = 0; cur = PANELS[id](ctx, { ...data }); openT = performance.now(); sig = '';
    // A hero is a close-up of the thing itself with the dark room behind it. The rest are papers you hold.
    const shut = h('button.hh-back.hp-x', { 'aria-label': 'Close', onclick: () => { audio?.sfx?.('ui_back'); close(); } }, icon('close')), kind = cur.hero ? 'section.hp-hero' : 'section.hh-paper.hp-card'; setCls(layer, 'dark', !!cur.hero); dread.open();
    layer.replaceChildren(dread.behind, h(kind + (cur.cls ? '.' + cur.cls : ''), { role: 'dialog', 'aria-label': cur.title, style: cur.w && !cur.hero ? '--w:' + cur.w : '' }, cur.hero ? shut : h('header', h('h2', cur.title), shut), h('div.hp-body', h('div.hp-main', cur.el), cur.side)), dread.edge);
    layer.hidden = false; setCls(root.closest('.hh') ?? root.querySelector('.hh') ?? root, 'mapped', cur.cls === 'hp-plan'); ui?.block?.(true); draw(); return true;
  }
  const held = [], hunted = () => { const s = view?.state; return !!s && (!!s.chase || !!s.boss || s.objective?.id === 'hunted'); }; // paper waits until they look up, and until nobody is running
  const tell = t => { if (cur || hunted()) held.push(t); else ui?.toast?.(t); };
  function drop() { cur?.off?.(); cur = null; clearTimeout(soon); soon = 0; }
  function close() { if (!cur) return; drop(); layer.hidden = true; layer.replaceChildren(); ui?.block?.(false); if (!hunted()) for (const t of held.splice(0)) ui?.toast?.(t); }
  function draw() { if (!cur) return; const s = JSON.stringify(cur.sig(view.state)); if (s !== sig) { sig = s; cur.draw(view.state); } }
  layer.addEventListener('click', e => { if ((e.target === layer || e.target.matches('.hp-hero,.hp-hero .hp-body')) && performance.now() - openT > 350) close(); });
  addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat && !/INPUT|TEXTAREA/.test(e.target?.tagName) && (cur ? k === 'plan' : !root.classList.contains('busy'))) { cur ? close() : openMap(); return; } if (!cur || e.repeat) return; if (e.code === 'Escape' || e.code === 'KeyE' && !['piano', 'musicbox'].includes(k)) { e.stopPropagation(); close(); } else if (/^Digit\d$/.test(e.code)) cur.num?.(+e.code[5] - 1 < 0 ? 9 : +e.code[5] - 1); }, true);

  return {
    open, close, isOpen: () => !!cur, /** The anchor of the thing you are leaning in to, or null. For the camera. */ focus: () => (cur?.hero && cur.at && spotOf(cur.at)) || null,
    update(v) {
      view = v; const s = v.state; tonight(s); const p = s.players[v.me], n = s.found.length; if (!p) return; if (seen === null || cur && k === 'casebook') seen = n; setCls(book, 'new', n > seen); setCls(book, 'nudge', s.puz.hint.stall > 0 && !cur); mapB.hidden = !s.puz.plan?.got; { const now = performance.now(); gain.update(cur ? 0 : Math.min(0.2, (now - was) / 1000), p.st !== 'ok' || !!s.scene || !!s.chase || !!s.boss); was = now; }
      if (held.length && !cur && !hunted()) for (const t of held.splice(0)) ui?.toast?.(t);
      if (!cur) return; const a = cur.at && spotOf(cur.at);
      // Never trap somebody in a menu: being caught, a scene, the start of a run, or being carried off all close it.
      if (p.st !== 'ok' || s.scene || s.chase?.ph === 'run' || a && Math.hypot(p.x - a.x, p.z - a.z) > (cur.reach ?? 4.5)) { close(); return; } draw(); cur.live?.(s); dread.update(s, v.me, !!cur.hero);
    },
    event(e) {
      cur?.event?.(e);
      if (e.t === 'plan') { mapB.classList.add('new'); } else if (e.t === 'gain') gain.show(e.k); else if (e.t === 'first') { const t = { text: words('first_' + e.k), icon: FIRST_ICON[e.k], dur: 5.5 }; tell(t); }
      if (e.t === 'puzzle' && e.open) { const { t, k: id, open: _, to, ...data } = e; open(id, data); }
      else if (e.t === 'note') { if (e.to) open('note', { id: e.id }); else tell({ text: 'Casebook: ' + titleOf(e.id), icon: 'sheet' }); }
      else if (e.t === 'keepsake') tell({ text: 'Found: ' + (KEEPSAKES[e.k]?.name ?? 'something odd'), icon: 'star' });
      else if (e.t === 'duckfound') ui?.toast?.(e.n === e.of ? 'That is every duck. You monster.' : `Duck ${e.n} of ${e.of}`, 'duck');
      else if (e.t === 'ticket') ui?.toast?.(`Coat check, ticket ${e.n}. He has taken your shadow.`, 'card');
      else if (e.t === 'badge') earn(e.k);
      else if (e.t === 'end') { if (!view?.state.settings.chapter && finished(!!view?.state.flags.gerald_found, Object.values(view?.state.players ?? {}).map(p => p.char))) ui?.toast?.('New badge: Second Helping', 'seal'); }
      else if (e.t === 'hint' && e.text) ui?.toast?.(e.text, 'candle');
      else if (e.t === 'letgo') ui?.toast?.('LET GO', 'hand');
      else if (e.t === 'note_on' && e.pid !== view?.me) note(e.k, e.i, { x: e.x, y: e.y, z: e.z });
      else if (e.t === 'fade') { fade.classList.remove('on'); void fade.offsetWidth; fade.classList.add('on'); }
    },
  };
}
