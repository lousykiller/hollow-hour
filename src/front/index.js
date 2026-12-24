// The front of the house: title, join, host, who you are, and loading. Owns the van, the ice, the live 3D stage behind them, and what happens if you just sit there.
import { h, setText, setCls, clamp } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { full } from '../ui/full.js';
import { portrait, setFaces } from '../ui/portraits.js';
import { CHARS, CHAR_IDS, NICKS, TIPS, NET, ORDINAL, nightLine } from '../ui/text.js';
import { SLOT_COLOURS } from '../ui/hud.js';
import { createStage } from './stage.js';
import { createGlass, polaroid } from './glass.js';
import { logo } from './logo.js';
import { POSTER, WAITING } from './text.js';
import STILLS from './stills.json';

export const CODE_LETTERS = 'BCDFGHJKMNPRSTVWXZ';
export const cleanCode = s => String(s ?? '').toUpperCase().replace(/[^A-Z]/g, '').split('').filter(c => CODE_LETTERS.includes(c)).join('').slice(0, 4);
const MODES = { title: 'title', join: 'join', create: 'create', lobby: 'line', loading: 'loading' };

export function createFront({ root, base, emit, audio, settings, share, go, openOver, data, chapters = [], fit = () => {} }) {
  const sfx = (k, o) => audio?.sfx?.(k, o), gentle = () => settings().scares === 'gentle', calm = () => !!settings().reduceMotion;
  const glass = createGlass({ calm }), stage = createStage({ gentle, still: calm, noflash: () => !!settings().reduceFlash, onBeat, seed: 1 + (Date.now() % 9973) });
  root.insertBefore(glass.el, base);
  const tapped = (fn, k = 'ui_tap') => e => { sfx(k); fn(e); };
  const word = (label, fn, { cls = '', sub, ico } = {}) => h(`button.fr-word${cls ? '.' + cls : ''}`, { onclick: tapped(fn) }, ico && icon(ico), h('span', label, sub && h('small', sub)));
  const back = (fn, label = 'Back') => h('button.fr-back', { 'aria-label': label, onclick: tapped(fn, 'ui_back') }, icon('back'));
  // full screen, from every opening screen. A press here is also what a browser needs to allow it
  const fullB = small => { if (full.app) return null; const t = h('span', 'Full screen'), b = h(small ? 'button.fr-back.full' : 'button.fr-full', { 'aria-label': 'Full screen', onclick: tapped(() => full.toggle(() => openOver('full_how', { code: data().code }))) }, icon('full'), !small && t); full.watch(on => { setText(t, on ? 'Exit full screen' : 'Full screen'); b.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen'); return b.isConnected || !b._was ? (b._was = b.isConnected, true) : false; }); return b; };
  const before = x => x.chapter ? `Testing ${x.chapter}. ` : x.resumed > 0 ? `Back in ${ORDINAL[x.resumed]}. ` : '';
  const plate = code => h('div.fr-plate', { 'aria-label': 'Party code ' + (code || '').split('').join(' ') }, ...(code || '    ').slice(0, 4).split('').map(x => h('b', x)));
  let mode = null, live = null, mark = null, touch, awake = false; const touched = new Promise(r => { touch = r; }); let blackT = 0, shots = {}, covered = false, win = { x: 0, y: 0 }, laid = '';
  const photo = id => shots[id] ? h('img', { src: shots[id], alt: '', draggable: 'false' }) : portrait(id);

  // ---- what the house does while you wait
  function onBeat(k, d = {}) {
    if (!mode) return;
    if (k === 'lightning' || k === 'gate' || k === 'wren') { glass.flash(settings().reduceFlash ? 0.12 : mode === 'join' || mode === 'create' ? 0.22 : 0.5); mark?.stare(1.4); setTimeout(() => sfx('thunder', { vol: 0.8 }), k === 'gate' ? 150 : 500); if (k === 'gate') sfx('hum', { vol: 0.5 }); }
    else if (k === 'lunge') { glass.flash(settings().reduceFlash ? 0.1 : 0.6); if (!gentle()) { sfx('scare_hush', { vol: 0.8 }); navigator.vibrate?.([60, 40, 120]); } mark?.stare(3); }
    else if (k === 'notice') sfx('hum', { vol: 0.35 });
    else if (k === 'windows') sfx('lights_pop', { vol: 0.5 });
    else if (k === 'door') { sfx('door_creak', { vol: 0.6 }); setTimeout(() => mode && sfx('door_slam', { vol: 0.6 }), 4300); }
    else if (k === 'knock') { sfx('window_tap', { vol: 0.6 }); setTimeout(() => { if (mode === 'title') { glass.knock(); sfx('window_tap', { vol: 0.4 }); } }, 1500); }
  }

  // ---- before anything else: a small hand on the outside of the iced glass. Put yours on it. (Phones allow no sound until somebody touches the page.)
  function rouse() { if (!awake) { awake = true; touch(); } }
  function gate(el) {
    const rest = [...el.children]; let gone = false; rest.forEach(e => { e.inert = true; }); el.classList.add('asleep'); glass.hold(true);
    const wake = e => {
      if (gone) return; gone = true; audio?.unlock?.(); const r = root.getBoundingClientRect(), W = r.width, H = r.height; glass.hold(false); glass.hand(win.x, win.y, 1.7, 0.1); if (e.clientX) glass.hand(e.clientX - r.left, e.clientY - r.top);
      sfx('heartbeat', { vol: 0.9 }); navigator.vibrate?.(40); b.classList.add('off');
      // and something answers, all over the glass
      if (!gentle()) [[0.22, 0.3], [0.8, 0.24], [0.68, 0.56]].forEach(([x, y], i) => setTimeout(() => { if (mode !== 'title') return; glass.hand(W * x, H * y, 1.15, i % 2 ? 0.5 : -0.4); sfx('door_pound', { vol: 0.45 + i * 0.12 }); if (!calm()) glass.jolt(); if (!settings().reduceFlash) glass.flash(0.1 + i * 0.05); }, 420 + i * 170));
      setTimeout(() => { rest.forEach(x => { x.inert = false; }); el.classList.remove('asleep'); mark?.stare(2); b.remove(); }, gentle() ? 500 : 1000); rouse();
    };
    const b = h('button.fr-wake', { 'aria-label': 'Put your hand on the glass to begin', onpointerup: wake, onclick: wake }, h('p', 'Put your hand on mine.'), h('small', 'Sound on. Headphones are worse.')); return b;
  }

  const V = {
    title(d) {
      mark = logo(); const snapshot = polaroid(() => sfx('ui_open')), nights = d.nights || [], join = () => word('Join code', () => go('join', {})), menu = h('nav.menu');
      // a night is waiting: go on with it, or start again from the van. Nothing is lost by starting again
      const waiting = () => { menu.replaceChildren(word('Resume game', () => nights.length > 1 ? openOver('nights', { nights }) : emit('resume', { id: nights[0].id }), { cls: 'lead.with', sub: nightLine(nights[0]) }), h('div.pair', word('New game', () => fresh()), join())); };
      const fresh = () => { menu.replaceChildren(word('Play with friends', () => emit('create'), { cls: 'lead' }), h('div.pair', nights.length ? null : join(), word('Play solo', () => emit('solo')), nights.length ? word('Back', () => waiting()) : null)); };
      const el = h('div.fr.fr-title', h('div.lock', mark, h('p.tag', 'It has been 3:07 AM for a hundred years.')),
        menu,
        h('button.fr-back.gear', { 'aria-label': 'Settings', onclick: tapped(() => openOver('settings', {})) }, icon('gear')), fullB(), snapshot, chapters.length > 0 && h('button.fr-test', { onclick: tapped(() => openOver('chapters', {}), 'ui_open') }, h('span', 'Chapters', h('small', 'For testing'))));
      if (d.gate && !awake) el.append(gate(el)); else rouse();
      // upright, the dashboard is as tall as the menu, and the tower clock hangs in the gap under the logo
      nights.length ? waiting() : fresh(); const lock = el.firstChild; let was = '';
      el._place = () => { const W = root.clientWidth, H = root.clientHeight, foot = lock.offsetTop + lock.offsetHeight, top = menu.offsetTop, key = [W, H, foot, top].join(); if (key === was) return; was = key; const dash = Math.round((H - top + 24) / 0.9); root.style.setProperty('--dash', dash + 'px'); stage.sky(W < H ? [foot + 12 + H * 0.042, Math.max(foot + H * 0.2, H - dash * 0.9 - 58)] : null); };
      el._photos = () => snapshot._show(shots); el._photos(); el._tick = dt => { el._place(); mark.tick(dt); snapshot._tick(dt); }; return el;
    },
    join(d) {
      let code = cleanCode(d.code); const cells = [0, 1, 2, 3].map(() => h('b')), msg = h('p.msg', { role: 'status' });
      const open = word('Open the door', () => submit(), { cls: 'solid' });
      const draw = () => { cells.forEach((c, i) => { setText(c, code[i] || ''); setCls(c, 'cur', i === code.length); }); open.disabled = code.length < 4 || !!data().busy; };
      const submit = () => { if (code.length === 4) emit('join', { code }); };
      const type = c => { if (code.length < 4 && CODE_LETTERS.includes(c)) { code += c; sfx('window_tap', { vol: 0.5 }); setText(msg, ''); draw(); } };
      const del = () => { code = code.slice(0, -1); draw(); };
      const el = h('div.fr.fr-join', back(() => emit('title')), fullB(true), h('section', h('h2', 'Got an invitation?'), h('p', 'Write the four letters your friend sent you.'), h('div.scrawl', { 'aria-label': 'Code' }, ...cells), msg, open),
        h('div.keys', { role: 'group', 'aria-label': 'Letters' }, ...CODE_LETTERS.split('').map(c => h('button', { onpointerdown: e => { e.preventDefault(); type(c); }, onkeydown: e => { if (e.key === 'Enter') type(c); } }, c)), h('button.del', { 'aria-label': 'Delete', onclick: del }, icon('back'), 'Delete')));
      el._key = c => { if (c === 'Backspace') del(); else if (c === 'Enter') submit(); else if (/^Key[A-Z]$/.test(c)) type(c.slice(3)); else return false; return true; };
      el._set = x => { setText(msg, x.error || (x.busy ? NET.connecting : '')); setCls(msg, 'bad', !!x.error); if (x.code) code = cleanCode(x.code); draw(); };
      el._paste = t => { const c = cleanCode(t.includes('#') ? t.split('#').pop() : t); if (c.length === 4) { code = c; draw(); } };
      el._set(d); return el;
    },
    create(d) {
      const st = h('p.net'), tiles = h('div.hold'), send = word('Send the link', () => share(data()), { cls: 'solid', ico: 'share' }), next = word('Pick a character', () => go('lobby', data()), { cls: 'line' });
      const el = h('div.fr.fr-create', back(() => emit('leave')), fullB(true), h('section', h('h2', 'You are the host'), h('p', 'Up to three friends can join you. Send the link, or read them the code.'), tiles, st, h('div.pair', send, next)));
      let shown; el._set = x => { if (shown !== x.code) { shown = x.code; tiles.replaceChildren(plate(x.code)); setCls(tiles, 'wait', !x.code); } send.disabled = next.disabled = !x.code; st.replaceChildren(h('i.lamp', { 'data-s': x.code ? 'on' : 'wait' }), before(x) + (x.statusText || (x.code ? NET.host : NET.opening))); };
      el._set(d); return el;
    },
    lobby(d) {
      let nick = 0, mine = null, want = null, wantT = 0, seen = null, held = {}, here = 0, full = false, gone = false; const nm = () => (NICKS[nick] ? NICKS[nick] + ' ' : '') + CHARS[mine || 'milo'].name;
      const send = () => { want = mine; wantT = performance.now(); emit('pick', { char: mine, name: nm() }); if (!data().roster?.length) data().char = mine; el._set(data()); };
      const who = p => p.me ? 'You' : p.host ? 'Host' : `Friend ${(p.slot ?? 1) + 1}`, no = id => { seen = id; stage.refuse(id); sfx('ui_back'); sfx('window_tap', { vol: 0.5 }); navigator.vibrate?.(30); }; // somebody else is already them
      const st = h('p.net'), start = word('Go inside', () => { if (gone) return; gone = true; glass.black(true, 0.5); blackT = 4; sfx('gasp', { vol: 0.4 }); emit('start'); setTimeout(() => { gone = false; }, 1500); }, { cls: 'solid.start' }), startT = start.querySelector('span');
      const chip = h('button.chip', { onclick: tapped(() => share(data())), 'aria-label': 'Send the link' }, h('small', 'Send code'), h('b'), icon('share'));
      const nickB = h('button.nick', { onclick: tapped(() => { nick = (nick + 1) % NICKS.length; if (seen === 'wren') seen = null; send(); }) }, h('small', 'Tap for a nickname'), h('b'));
      const row = h('div.line'), C = {};
      for (const id of [...CHAR_IDS, 'wren']) { const w = id === 'wren', c = w ? { name: 'Wren', colour: '#f2c62a' } : CHARS[id], tags = h('div.tags'), f = h('i.face', portrait(id));
        const b = h(w ? 'button.gap' : 'button.char', { style: `--c:${c.colour}`, 'aria-label': w ? 'Wren. Missing.' : `${c.name}. ${c.perk}. ${c.bio}`, onclick: e => { if (w) { seen = 'wren'; sfx('sting_soft', { vol: 0.5 }); el._set(data()); return; } if (held[id]) { no(id); el._set(data()); return; } sfx('torch_on'); seen = null; mine = id; el._again = true; send(); } }, f, tags, h('b', c.name)); C[id] = { el: b, tags }; row.append(b); }
      const pic = h('i.pic'), P = { head: h('b.miss', 'MISSING'), name: h('b.who'), facts: h('dl'), note: h('p.note'), perk: h('p.perk') }, poster = h('section.poster', { 'aria-live': 'polite' }, h('i.tape'), P.head, h('div.mid', pic, h('div', P.name, P.facts)), P.note, P.perk); let up = null;
      const pin = id => { if (up === id) return; const first = up === null; up = id; const c = CHARS[id], p = POSTER[id]; pic.replaceChildren(photo(id)); setText(P.name, `${c?.full || p.full}, ${p.age}`); P.facts.replaceChildren(h('dt', 'Last seen'), h('dd', p.seen), h('dt', 'Wearing'), h('dd', p.wearing)); setText(P.note, c?.bio || p.bio); P.perk.replaceChildren(...(c ? [icon(c.icon), h('span', h('b', c.perk), c.perkText)] : [])); P.perk.hidden = !c; setCls(poster, 'wren', !c); if (!first && !calm()) { poster.style.animation = 'none'; poster.offsetWidth; poster.style.animation = ''; } };
      const el = h('div.fr.fr-lobby', h('header', back(() => emit('leave'), 'Leave'), h('div.head', h('h2', 'Who is going in?'), st), !d.solo && chip, fullB(true)), row, h('aside', poster, h('div.go', nickB, start)));
      el._set = x => {
        const list = (x.roster || []).filter(p => p.on !== false).slice(0, 4), me = list.find(p => p.me); held = {}; for (const p of list) if (!p.me && CHARS[p.char]) held[p.char] = p;
        // the house decides who is who. My tap counts at once, until it has answered; if a friend was quicker, theirs stands
        const real = CHARS[x.char] ? x.char : CHARS[me?.char] ? me.char : null; if (want && held[want]) { no(want); want = null; } else if (want && (want === real || performance.now() - wantT > 4000)) want = null; mine = want || real; if (me && !x._nick) { const k = NICKS.indexOf(String(me.name || '').split(' ')[0]); if (k > 0) nick = k; x._nick = true; }
        if (list.length > here && here) { sfx('door_pound', { vol: 0.5 }); stage.jolt(); } here = list.length; const all = list.length > 1 && list.every(p => CHARS[p.char]); if (all && !full) stage.beat('notice'); full = all;
        setText(chip.querySelector('b'), x.code || '....'); setText(nickB.querySelector('b'), nm()); stage.pick(mine, el._again); el._again = false; const up = seen || mine || 'wren'; pin(up); setText(P.head, held[up] ? 'TAKEN' : 'MISSING'); setCls(nickB.parentNode, 'bare', !mine); nickB.disabled = !mine;
        for (const id of CHAR_IDS) { setCls(C[id].el, 'mine', mine === id); C[id].el.setAttribute('aria-pressed', mine === id); const p = held[id]; setCls(C[id].el, 'theirs', !!p); C[id].el.setAttribute('aria-label', `${CHARS[id].name}. ${p ? who(p) + ' is playing them.' : `${CHARS[id].perk}. ${CHARS[id].bio}`}`); C[id].tags.replaceChildren(...(p ? [h('i', { style: `--c:${SLOT_COLOURS[p.slot] || SLOT_COLOURS[0]}` }, who(p))] : [])); }
        const host = x.solo || x.isHost, late = list.filter(p => !p.me && !CHARS[p.char]).map(who); start.disabled = !host || !mine || !!x.busy; setText(startT, !mine ? 'Pick someone' : x.busy && host ? 'Opening...' : host ? (x.solo || list.length > 1 ? 'Go inside' : 'Go in alone') : 'Waiting for the host');
        st.replaceChildren(h('i.lamp', { 'data-s': x.status === 'connecting' || x.status === 'migrating' ? 'wait' : x.status === 'offline' ? 'off' : 'on' }), before(x) + (x.statusText || (x.solo ? 'Just you and the house.' : x.status && x.status !== 'host' ? NET[x.status] || '' : list.length > 1 ? late.length > 1 ? `${late.length} friends are choosing.` : late.length ? `${late[0]} is choosing.` : `${list.length} of 4 are here.` : 'Waiting for your friends.')));
      };
      // the buttons sit on the real people
      let key = '', size = '', top = 0; const head = el.querySelector('header'), aside = el.querySelector('aside');
      el._place = () => {
        const W = root.clientWidth, H = root.clientHeight, o = root.getBoundingClientRect(), a = aside.getBoundingClientRect(), hd = head.getBoundingClientRect(), flat = W > H, was = [W, H, hd.left, hd.right, hd.bottom, a.left, a.bottom].map(Math.round).join(); let y = aside.offsetTop + poster.offsetTop;
        // measured again whenever anything has moved: iPhones report the notch a moment after the turn. A longer poster may lift people, a shorter one never drops them
        const least = head.offsetTop + head.offsetHeight + (flat ? 2 : 235), low = flat && d.solo ? 4 : least;
        if (was !== size || (!flat && y < top - 3) || (flat && y < low && !el.classList.contains('tight'))) {
          if (was !== size) { setCls(el, 'tight', false); y = aside.offsetTop + poster.offsetTop; } if (!el.classList.contains('tight')) { if (y < low) { setCls(el, 'tight', true); y = aside.offsetTop + poster.offsetTop; } }
          if (size && was !== size) stage.cut(); size = was; top = y; stage.room(flat ? [hd.left - o.left - 4, a.left - o.left - 10, H - Math.max(64, o.bottom - a.bottom + 54), hd.bottom - o.top + 30] : [hd.left - o.left, hd.right - o.left, Math.min(H * 0.55, y - 58), hd.bottom - o.top + 48]);
        }
        const spots = stage.spots(W, H), k = W + ',' + H + JSON.stringify(spots); if (k === key) return; key = k; for (const id in C) { const s = spots[id], e = C[id].el.style; e.left = s.x + 'px'; e.top = s.y + 'px'; e.width = s.w + 'px'; e.height = s.h + 'px'; } };
      el._photos = () => { const k = up; up = null; pin(k); }; el._tick = el._place; el._set(d); return el;
    },
    loading(d) {
      const led = h('b.led'), what = h('p.what'), tip = h('p.tip'), bar = h('i'); let i = Math.floor(Math.random() * TIPS.length), t = 0, p = 0, goal = 0;
      const el = h('div.fr.fr-loading', h('div.wind', led, h('div.bar', bar), what, tip)); const put = () => setText(tip, TIPS[i % TIPS.length]); put();
      el._set = x => { goal = clamp(+x.progress || 0, 0, 1); setText(what, x.text || WAITING[Math.min(4, goal * 4.01 | 0)]); };
      el._tick = dt => { p += (goal - p) * Math.min(1, dt * 6); if (goal - p < 0.004) p = goal; const m = Math.round(p * 187); setText(led, `${(m / 60 | 0) || 12}:${String(m % 60).padStart(2, '0')}`); bar.style.transform = `scaleX(${p.toFixed(3)})`; t += dt; if (t > 5) { t = 0; i++; put(); } };
      el._set(d); el._tick(0); return el;
    },
  };

  // wiping the glass, and turning your head
  const at = e => { const r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width, r.height]; }; let held = false;
  base.addEventListener('pointerdown', e => { if (!mode) return; held = true; const [x, y] = at(e); if (e.target.closest?.('button')) { if (mode === 'title') glass.hand(x, y); } else glass.wipe(x, y, true); });
  base.addEventListener('pointermove', e => { if (!mode) return; const [x, y, w, hh] = at(e), nx = clamp(x / w * 2 - 1, -1, 1), ny = clamp(y / hh * 2 - 1, -1, 1); stage.pointer(nx, ny); glass.parallax(nx, ny); mark?.look(nx, ny); if (held && !e.target.closest?.('button')) glass.wipe(x, y); });
  for (const k of ['pointerup', 'pointercancel', 'pointerleave']) base.addEventListener(k, e => { held = false; if (e.pointerType !== 'mouse' && mode) { stage.pointer(0, 0); glass.parallax(0, 0); } });

  // Behind the ice there is always something: the live drive, or until the house is built a photograph of it, lying exactly where the live one will be. The ice opens over the lit window
  function lay() {
    const w = root.clientWidth, H = root.clientHeight; if (!w || mode === 'loading') return; const shape = w / H < 1.1 ? 'tall' : 'wide', title = stage.marks(w, H), line = mode === 'line', k = [mode, w, H, glass.isReady, ...title.map(p => [p.x, p.y].map(Math.round)), ...(line ? stage.ends(w, H).map(p => [p.x, p.y].map(Math.round)) : [])].join(); if (k === laid) return; laid = k; win = title[0];
    if (!glass.isReady) { const n = (line ? 'line-' : 'title-') + shape; glass.picture(n, STILLS[n], ...(line ? stage.ends(w, H) : title)); }
    const r = Math.round(clamp(Math.hypot(w, H) * 0.15, 78, 230)); glass.hole(win.x, win.y - (shape === 'tall' ? r * 0.35 : 0), r, win); root.style.setProperty('--hx', clamp(win.x, 172, w - 172).toFixed(0) + 'px'); root.style.setProperty('--hy', win.y.toFixed(0) + 'px');
  }

  // The phone was turned: page, people and camera all change in this one frame. Letting the camera glide there left everybody off the screen
  let had = ''; const picture = dt => { const w = root.clientWidth || 844, hh = root.clientHeight || 390, k = w + 'x' + hh; if (k !== had) { had = k; fit(); live?._place?.(); stage.cut(); } return stage.view(dt, { w, h: hh }); };

  return {
    views: V, glass, stage, /** settles at the first touch, when sound is allowed */ touched, get shots() { return shots; },
    /** screens.go tells us which page is up; null means the game (or nothing) is. */
    shown(name, el) {
      const was = mode; mode = MODES[name] || null; if ((was === 'join' || was === 'create') && mode) stage.unwatched(); live = mode ? el : null; root.classList.toggle('front', !!mode); if (name !== 'title') mark = null;
      if (!mode) { glass.mode('off'); glass.black(false); return; }
      if (name !== 'loading' && was !== name) glass.black(false); glass.mode(mode); stage.set(mode === 'line' ? 'line' : 'title'); live?._place?.(); lay();
      if (was === null && name !== 'loading') { audio?.ambience?.('yard', 'dim'); stage.cut(); }
    },
    /** The house is built: the ice may melt. */
    ready(photos) { shots = photos || {}; setFaces(shots.faces); live?._photos?.(); glass.melt(); },
    /** The picture behind the page, or null when no page needs one. */
    view(dt) { return mode && mode !== 'loading' && glass.isReady ? picture(dt) : null; },
    update(dt) { if (!mode) return; const o = !!root.querySelector('.hh-over:not([hidden])'); if (covered && !o) stage.unwatched(); covered = o; lay(); glass.update(dt); if (blackT > 0 && (blackT -= dt) <= 0 && mode === 'line') glass.black(false); },
  };
}
