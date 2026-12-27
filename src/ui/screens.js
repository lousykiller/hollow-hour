// Full screens and sheets: settings, pause, notices, awards. The title, code, lobby and loading pages are in ../front.
import { h, setText, setCls } from './dom.js';
import { icon, dial } from './icons.js';
import { portrait } from './portraits.js';
import { wax } from './art.js';
import { NOTICES, ACTS, PLACES, ORDINAL, nightLine, nightWhen } from './text.js';
import { HAS } from './settings.js';
import { nameOf } from './hud.js';
import { full } from './full.js';
import { createFront } from '../front/index.js';
export { CODE_LETTERS } from '../front/index.js';


export function createScreens({ root, emit, act, audio, settings, setSetting, toast, chapters = [], fit, report = () => '' }) {
  const base = h('div.hh-screens'), over = h('div.hh-over', { hidden: true });
  const tapped = (fn, k = 'ui_tap') => e => { audio?.sfx?.(k); fn(e); };
  const btn = (label, fn, { cls = '', ico, sub } = {}) => h(`button.hh-btn${cls ? '.' + cls : ''}`, { onclick: tapped(fn) }, ico && icon(ico), h('span', label, sub && h('small', sub)));
  const paper = (cls, ...kids) => h(`section.hh-paper${cls}`, ...kids);
  const spin = () => h('i.hh-spin', dial());
  let live = null, name = null, overName = null, data = {}, alone = true;

  // ---- share
  const shareUrl = d => d.url || (d.code ? location.origin + location.pathname + '#' + d.code : location.href);
  async function share(d) {
    const url = shareUrl(d), text = `It is 3:07 AM and we need you in the house. Code: ${d.code || ''}`;
    emit('invite', { url, code: d.code });
    try { if (navigator.share) { await navigator.share({ title: 'The Hollow Hour', text, url }); return; } } catch (e) { if (e?.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('Link copied. Paste it to your friends.', 'copy'); } catch { toast(`Tell your friends the code ${d.code || ''}`, 'users'); }
  }
  const codeTiles = c => h('div.hh-code', { 'aria-label': 'Party code ' + (c || '').split('').join(' ') }, ...(c || '    ').slice(0, 4).split('').map(x => h('b', x)));

  /** Three doors in the dark, drawn with the same exposure as the game's last pass (render/post.js), so the slider can be set against something real. */
  function darkCheck(row, get) {
    const shade = (light, b) => { const x = light * 1.35 * (0.7 + 0.6 * b), a = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14); return Math.round(255 * Math.pow(Math.max(0, a), 1 / 2.2)); };
    const doors = [0.06, 0.013, 0.0012].map(l => { const el = h('i'); el.light = l; return el; }), paint = () => { for (const d of doors) { const v = shade(d.light, get()); d.style.background = `rgb(${Math.round(v * 0.8)},${Math.round(v * 0.9)},${Math.min(255, Math.round(v * 1.15))})`; } };
    row.addEventListener('input', paint); paint(); return h('div.darkcheck', row, h('div.doors', { role: 'img', 'aria-label': 'Three doors in the dark: clear, faint and hidden' }, ...doors), h('small', 'Slide until the middle door is only just there, and the last one is not.'));
  }
  // ---- screens
  const V = {
    notice(d) {
      const n = NOTICES[d.kind] || NOTICES.closed;
      const page = h('div.hh-page.notice', paper('.slip', h('div.mark', n.busy ? spin() : wax()), h('h2', d.title || n.title), h('p', d.text || n.text), h('div.stack', ...n.acts.map(([k, l], i) => btn(l, () => k === 'join' ? go('join', { code: d.code }) : k === 'title' ? emit('title') : emit(k), { cls: i ? '' : 'primary' })))));
      if (n.late) { const s = page.querySelector('.stack'); s.style.visibility = 'hidden'; setTimeout(() => { s.style.visibility = ''; }, n.late * 1000); } // a way out only once waiting has not helped: as the only button on the page it was pressed at once
      return page;
    },
    credits(d) {
      const aw = (d.awards || []).slice(0, 12), mins = d.minutes ? `${Math.round(d.minutes)} minutes in the house` : null, meta = [mins, d.deaths !== undefined && `${d.deaths | 0} wake-ups`, d.keepsakes !== undefined && `${d.keepsakes | 0} of 12 keepsakes`].filter(Boolean);
      return h('div.hh-page.credits', h('header', h('div.head', h('small', '3:08 AM'), h('h2', 'Good morning'), meta.length > 0 && h('p.net', meta.join('  \u00b7  ')))),
        h('div.scroll', { 'data-scroll': true }, h('div.awards', ...aw.map(a => h('article', h('i.cameo', portrait(a.char)), h('div', h('small', nameOf(a)), h('b', String(a.title || '').slice(0, 40)), h('p', String(a.line || '').slice(0, 120)))))),
          h('div.roll', ...(d.credits || [['The Hollow Hour', 'A small game about promises'], ['Starring', 'You, and whoever screamed loudest'], ['Fonts', 'Federo by Cyreal. Alegreya Sans by Huerta Tipografica.'], ['No pets were harmed', 'Roadie would like that in writing']]).map(([a, b]) => h('p', h('small', a), h('span', b))))),
        h('footer', btn('Play again', () => emit('again'), { cls: 'primary', ico: 'wake' }), btn('Back to the start', () => emit('title'), {})));
    },
    // ---- sheets over the game
    pause(d) {
      return sheet('The house does not pause', '.pause', h('p', d.solo ? 'It is only you in here, so we did stop the clocks. More than usual.' : 'Your friends are still playing. Find a quiet corner first.'), !d.solo && d.code && h('div.partycode', h('small', 'Party code'), codeTiles(d.code)),
        h('div.stack', btn('Keep playing', closeOver, { cls: 'primary', ico: 'torch' }), !d.solo && btn('Invite friends', () => share(data.code ? data : d), { ico: 'share' }), btn('Settings', () => openOver('settings', { from: 'pause', d }), { ico: 'gear' }), d.solo && chapters.length > 0 && btn('Chapters', () => openOver('chapters', { from: 'pause', d }), { ico: 'book', sub: 'For testing' }), btn('Leave', () => openOver('leave', d), { ico: 'leave' })));
    },
    leave(d) { return sheet('Leave the house?', '.ask', h('p', d.solo ? 'Your place is saved. Resume game, on the first screen, brings you back to the last night-light.' : 'Your friends can carry on without you. Come back tonight with the same code, or another night with Resume game.'), h('div.stack', btn('Stay', closeOver, { cls: 'primary' }), btn('Leave', () => { closeOver(); emit('leave'); }, { ico: 'leave' }))); },
    satchel(d) { const it = d.items || []; return sheet('Satchel', '.satchel', h('p', it.length ? 'Shared by everyone, so nobody can run off with the key.' : 'Empty. Go and find something.'), h('div.items', { 'data-scroll': true }, ...it.map(g => h('div', d.iconOf(g.id), h('span', g.name, g.n > 1 && h('em', ' x' + g.n)))))); },
    settings(d) {
      const S = settings(), seg = (k, label, opts, note) => h('div.set', h('label', label, note && h('small', note)), h('div.seg', { role: 'radiogroup', 'aria-label': label }, ...opts.map(([v, t]) => { const b = h('button', { role: 'radio', onclick: tapped(() => { setSetting(k, v); for (const x of b.parentNode.children) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); } }) }, t); b.classList.toggle('on', S[k] === v); b.setAttribute('aria-checked', S[k] === v); return b; })));
      const sw = (k, label, note) => seg(k, label, [[false, 'Off'], [true, 'On']], note);
      const sl = (k, label, min, max, fmt) => { const out = h('output', fmt(S[k])), i = h('input', { type: 'range', min, max, step: 0.05, value: S[k], 'aria-label': label, oninput: () => { setSetting(k, +i.value); setText(out, fmt(+i.value)); paint(); } }), paint = () => i.style.setProperty('--f', (i.value - min) / (max - min)); paint(); return h('div.set', h('label', label), h('div.slide', i, out)); };
      const pc = v => Math.round(v * 100) + '%';
      const fullRow = d => { const b = h('button', { onclick: tapped(() => full.toggle(() => openOver('full_how', { from: 'settings', d, code: d.code || d.d?.code }))) }); full.watch(on => { setText(b, on ? 'Exit full screen' : 'Full screen'); return b.isConnected || !b._was ? (b._was = b.isConnected, true) : false; }); return h('div.set', h('label', 'Screen', h('small', 'Hides the browser bars')), h('div.seg', b)); };
      const s = sheet('Settings', '.settings', h('div.sets', { 'data-scroll': true },
        !full.app && fullRow(d),
        sl('master', 'Volume', 0, 1, pc), sl('music', 'Music', 0, 1, pc),
        darkCheck(sl('brightness', 'Brightness', 0, 1, pc), () => settings().brightness),
        seg('scares', 'Scares', [['full', 'Full'], ['gentle', 'Gentle']], 'Gentle: no loud stings, no faces in your face'),
        seg('view', 'Camera', [['first', 'Eyes'], ['third', 'Behind']]),
        sl('sensitivity', 'Look speed', 0.3, 2, v => v.toFixed(1) + 'x'),
        sw('reduceFlash', 'Reduce flashing'), sw('reduceMotion', 'Reduce motion', 'Less shake and sway'),
        sw('lefty', 'Left-handed', 'Swaps the stick and the buttons'),
        sw('simpleHands', 'Simple hands', 'Just hold the button. No turning or pulling'),
        HAS.realVoice && sw('realVoice', 'Real voice', 'The phone listens for how loud you are, on your phone only. Nothing is recorded or sent.'),
        seg('subs', 'Subtitles', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']]),
        seg('quality', 'Picture', [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Med'], ['high', 'High']], 'Low is cooler and smoother'),
        h('div.set', h('label', 'Phone report', h('small', 'How smoothly the game runs here, as text to paste to whoever is fixing it')), btn('Copy', async () => { const t = report(); try { await navigator.clipboard.writeText(t); toast('Phone report copied.', 'copy'); } catch { try { await navigator.share({ text: t }); } catch { /* they closed it */ } } }, { ico: 'copy' })),
        chapters.length > 0 && h('div.set', h('label', 'Chapters', h('small', 'For testing. Spoils the story.')), h('div.seg', h('button', { onclick: tapped(() => openOver('chapters', { from: 'settings', d }), 'ui_open') }, 'Jump to a chapter')))));
      s._back = () => d.from === 'pause' ? openOver('pause', d.d || {}) : closeOver(); return s;
    },
  };
  // For testing: start at any act with everything before it done. Not part of the game, so it says so at the top.
  // for phones where a button cannot do it
  V.full_how = d => {
    const touch = matchMedia('(pointer: coarse)').matches, code = d.code || data.code, s = sheet('Full screen', '.fullhow', h('p', touch ? 'An iPhone hides the browser bars only when the game has its own icon.' : 'This browser would not do it. Try its own full screen key or menu.'),
      touch && h('ol', h('li', 'Tap ', h('b', 'Share'), ' ', icon('share'), ', the square with the arrow. On newer iPhones it is behind the ', h('b', '...'), ' button by the address.'), h('li', 'Scroll down and tap ', h('b', 'Add to Home Screen'), ', then ', h('b', 'Add'), '. If it asks, leave ', h('b', 'Open as Web App'), ' on.'), h('li', 'Open ', h('b', 'Hollow Hour'), ' from your Home Screen.')),
      touch && h('p.code', code ? h('span', 'To get back to this party there, tap ', h('b', 'Join code'), ' and write ', h('b.big', code), '.') : h('span', 'An invite link still opens in the browser. In the icon version, tap ', h('b', 'Join code'), ' and write the four letters instead.')),
      touch && h('p.fine', 'No Add to Home Screen there? Open this page in Safari first.'));
    s._back = () => d.from === 'settings' ? openOver('settings', d.d || {}) : closeOver(); return s;
  };
  V.nights = d => { const s = sheet('Which night?', '.chapters.nights', h('p', 'You wake by the last night-light you reached. Everything you solved stays solved.'),
    h('div.list', { 'data-scroll': true }, ...d.nights.map(n => h('button.chapter', { onclick: tapped(() => { closeOver(); emit('resume', { id: n.id }); }, 'door_creak') }, icon(n.solo ? 'candle' : 'users'), h('span', h('b', nightLine(n)), h('small', nightWhen(n.at))))))); s._back = closeOver; return s; };
  V.chapters = d => {
    const inGame = !name, who = h('div.seg', { role: 'radiogroup', 'aria-label': 'Who is playing' }), pick = v => { alone = v; [...who.children].forEach((b, i) => { const on = [true, 'bots', false][i] === v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); };
    who.append(...[['Alone', true], ['With bots', 'bots'], ['With friends', false]].map(([t, v]) => h('button', { role: 'radio', onclick: tapped(() => pick(v)) }, t))); pick(alone);
    const s = sheet('Jump to a chapter', '.chapters', h('p.warn', icon('warn'), h('span', 'For testing. This spoils the story.', inGame && ' It also leaves the game you are in.')), who,
      h('div.list', { 'data-scroll': true }, ...chapters.map(c => h('button.chapter', { onclick: tapped(() => { closeOver(); emit('chapter', { k: c.k, solo: !!alone, bots: alone === 'bots' ? 3 : 0 }); }, 'door_creak') }, h('i', { 'aria-hidden': 'true' }, String(c.act)), h('span', h('small', c.note ? ORDINAL[c.act] : PLACES[c.act] || ''), h('b', c.name || ACTS[c.act]?.[0] || c.k), c.note && h('small', c.note))))));
    s._back = () => d.from === 'settings' ? openOver('settings', d.d || {}) : d.from === 'pause' ? openOver('pause', d.d || {}) : closeOver(); return s;
  };
  root.append(base, over);
  const front = createFront({ root, base, emit, audio, settings, share: d => share(d), go: (n, d) => go(n, d), openOver: (n, d) => openOver(n, d), data: () => data, chapters, fit }); Object.assign(V, front.views);
  function sheet(title, cls, ...kids) {
    const el = h('div.hh-sheet', { onclick: e => { if (e.target === el) back(); } }, paper(cls, h('header', h('h2', title), h('button.hh-small.x', { 'aria-label': 'Close', onclick: tapped(() => back(), 'ui_back') }, icon('close'))), ...kids)), back = () => (el._back || closeOver)();
    return el;
  }
  function go(n, d = {}) {
    if (n === 'create' && name === 'lobby') return; // the host already moved on
    if (n === name && live?._set) { Object.assign(data, d); live._set(data); return; }
    if (n === 'lobby' && name !== 'lobby' && name !== 'create') data = {};
    data = n === 'lobby' ? { ...data, ...d } : { ...d }; name = n; base.replaceChildren(); live = null; base.hidden = !n; root.classList.toggle('on-screen', !!n);
    if (n) { live = V[n](data); live.classList.add('hh-in'); base.append(live); }
    front.shown(n, live); act('changed');
  }
  function openOver(n, d = {}) { const fresh = !overName; overName = n; over.hidden = false; over.replaceChildren(V[n](d)); act('changed'); if (fresh) emit('menu', { open: true, sheet: n }); }
  function closeOver() { if (!overName) return; const was = overName; overName = null; over.hidden = true; over.replaceChildren(); act('changed'); emit('menu', { open: false, sheet: was }); }
  const onPaste = e => { if (live?._paste) live._paste(e.clipboardData?.getData('text') || ''); };
  addEventListener('paste', onPaste);
  return {
    front, go, openOver, closeOver, share, get name() { return name; }, get over() { return overName; },
    key(code) { if (overName) { if (code === 'Escape') { (over.firstChild._back || closeOver)(); return true; } return false; } return live?._key?.(code) || false; },
    update(dt) { live?._tick?.(dt); front.update(dt); },
    dispose() { removeEventListener('paste', onPaste); },
  };
}
