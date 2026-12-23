// Every full screen: title, code, lobby, loading, settings, pause, notices, awards. Paper, ink and one candle.
import { h, setText, setCls, setVar, clamp } from './dom.js';
import { icon, dial } from './icons.js';
import { portrait } from './portraits.js';
import { mansion, clockO, burn, wax } from './art.js';
import { CHARS, CHAR_IDS, NICKS, TIPS, NET, NOTICES } from './text.js';
import { SLOT_COLOURS, nameOf } from './hud.js';

export const CODE_LETTERS = 'BCDFGHJKMNPRSTVWXZ';
const cleanCode = s => String(s ?? '').toUpperCase().replace(/[^A-Z]/g, '').split('').filter(c => CODE_LETTERS.includes(c)).join('').slice(0, 4);

export function createScreens({ root, emit, act, audio, settings, setSetting, toast }) {
  const base = h('div.hh-screens'), over = h('div.hh-over', { hidden: true });
  const tapped = (fn, k = 'ui_tap') => e => { audio?.sfx?.(k); fn(e); };
  const btn = (label, fn, { cls = '', ico, sub } = {}) => h(`button.hh-btn${cls ? '.' + cls : ''}`, { onclick: tapped(fn) }, ico && icon(ico), h('span', label, sub && h('small', sub)));
  const backB = (fn, label = 'Back') => h('button.hh-back', { 'aria-label': label, onclick: tapped(fn, 'ui_back') }, icon('back'));
  const paper = (cls, ...kids) => h(`section.hh-paper${cls}`, ...kids);
  const logo = () => h('h1.hh-logo', { 'aria-label': 'The Hollow Hour' }, h('span.the', h('i'), 'The', h('i')), h('span', 'Hollow'), h('span', 'H', clockO(), 'ur'));
  const spin = () => h('i.hh-spin', dial());
  let live = null, name = null, overName = null, data = {};

  // ---- share
  const shareUrl = d => d.url || (d.code ? location.origin + location.pathname + '#' + d.code : location.href);
  async function share(d) {
    const url = shareUrl(d), text = `It is 3:07 AM and we need you in the house. Code: ${d.code || ''}`;
    emit('invite', { url, code: d.code });
    try { if (navigator.share) { await navigator.share({ title: 'The Hollow Hour', text, url }); return; } } catch (e) { if (e?.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('Link copied. Paste it to your friends.', 'copy'); } catch { toast(`Tell your friends the code ${d.code || ''}`, 'users'); }
  }
  const codeTiles = c => h('div.hh-code', { 'aria-label': 'Party code ' + (c || '').split('').join(' ') }, ...(c || '    ').slice(0, 4).split('').map(x => h('b', x)));
  const shareB = (d, cls = 'primary') => btn('Send the link', () => share(d), { cls, ico: 'share' });

  // ---- screens
  const V = {
    title(d) {
      const o = d.canContinue ? btn('Continue', () => emit('continue'), { ico: 'candle', sub: d.continueText }) : null;
      const el = h('div.hh-title', mansion(), h('i.vig'), logo(), h('p.tag', 'It has been 3:07 AM for a hundred years.'),
        paper('.rsvp.burnt', burn(), h('h2', 'R.S.V.P.'), btn('Play with friends', () => emit('create'), { cls: 'primary', ico: 'users' }), h('div.two', btn('Join code', () => go('join', {}), { ico: 'door' }), btn('Play solo', () => emit('solo'), { ico: 'torch' })), o, h('p.turn', icon('rotate'), 'Turn your phone sideways for a bigger view')),
        h('button.hh-small.gear', { 'aria-label': 'Settings', onclick: tapped(() => openOver('settings', {})) }, icon('gear')));
      setCls(el, 'cont', !!o); return el;
    },
    join(d) {
      let code = cleanCode(d.code); const cells = [0, 1, 2, 3].map(() => h('b')), msg = h('p.msg', { role: 'status' });
      const go4 = btn('Open the door', () => submit(), { cls: 'primary', ico: 'door' });
      const draw = () => { cells.forEach((c, i) => { setText(c, code[i] || ''); setCls(c, 'cur', i === code.length); }); go4.disabled = code.length < 4 || !!data.busy; };
      const submit = () => { if (code.length === 4) { emit('join', { code }); } };
      const type = c => { if (code.length < 4 && CODE_LETTERS.includes(c)) { code += c; audio?.sfx?.('ui_tap'); setText(msg, ''); draw(); } };
      const del = () => { code = code.slice(0, -1); draw(); };
      const el = h('div.hh-page.join', backB(() => emit('title')), paper('.slip', h('h2', 'Got an invitation?'), h('p', 'Type the four letters your friend sent you.'), h('div.hh-code', { 'aria-label': 'Code' }, ...cells), msg, go4),
        h('div.keys', { role: 'group', 'aria-label': 'Letters' }, ...CODE_LETTERS.split('').map(c => h('button', { onpointerdown: e => { e.preventDefault(); type(c); }, onkeydown: e => { if (e.key === 'Enter') type(c); } }, c)), h('button.del', { 'aria-label': 'Delete', onclick: del }, icon('back'), 'Delete')));
      el._key = c => { if (c === 'Backspace') del(); else if (c === 'Enter') submit(); else if (/^Key[A-Z]$/.test(c)) type(c.slice(3)); else return false; return true; };
      el._set = x => { setText(msg, x.error || (x.busy ? NET.connecting : '')); setCls(msg, 'bad', !!x.error); if (x.code) code = cleanCode(x.code); draw(); };
      el._paste = t => { const c = cleanCode(t.includes('#') ? t.split('#').pop() : t); if (c.length === 4) { code = c; draw(); } };
      el._set(d); return el;
    },
    create(d) {
      const st = h('p.net'), tiles = h('div'), share1 = shareB(d), next = btn('Pick a character', () => go('lobby', data));
      const el = h('div.hh-page.create', backB(() => emit('leave')), paper('.slip.wide.burnt', burn(), h('h2', 'You are the host'), h('p', 'Up to three friends can join you. Send the link, or read them the code.'), tiles, st, h('div.two', share1, next)));
      let shown = null;
      el._set = x => { if (shown !== x.code) { shown = x.code; tiles.replaceChildren(x.code ? codeTiles(x.code) : spin()); } share1.disabled = next.disabled = !x.code; st.replaceChildren(h('i.lamp', { 'data-s': x.code ? 'on' : 'wait' }), x.statusText || (x.code ? NET.host : NET.opening)); };
      el._set(d); return el;
    },
    lobby(d) {
      const cards = h('div.cards'), seats = h('div.seats'), st = h('p.net'), start = h('button.hh-btn.primary.start', { onclick: tapped(() => emit('start')) }, wax(), h('span'));
      const code = h('button.codechip', { onclick: tapped(() => share(data)), 'aria-label': 'Send the link' }, icon('share'), h('span', h('small', 'Send code'), h('b')));
      let nick = 0; const nickB = h('button.nick', { onclick: tapped(() => { nick = (nick + 1) % NICKS.length; send(); }) }, icon('card'), h('span', h('small', 'Tap for a nickname'), h('b')));
      let mine = d.char || null; const nm = () => (NICKS[nick] ? NICKS[nick] + ' ' : '') + CHARS[mine || 'milo'].name;
      const send = () => { data.char = mine; emit('pick', { char: mine || 'milo', name: nm() }); el._set(data); };
      const C = {}; for (const id of CHAR_IDS) { const c = CHARS[id], tags = h('div.tags'); C[id] = { tags, el: h('button.char', { style: `--c:${c.colour}`, 'aria-label': `${c.name}. ${c.perk}. ${c.bio}`, onclick: tapped(() => { mine = id; send(); }) }, h('i.pic', portrait(id)), tags, h('span.txt', h('b', c.name), h('em', icon(c.icon), c.perk), h('small', c.bio))) }; cards.append(C[id].el); }
      const el = h('div.hh-page.lobby', h('header', backB(() => emit('leave'), 'Leave'), h('div.head', h('h2', d.solo ? 'Who are you tonight?' : 'The guest list'), st), !d.solo && code, nickB), cards, h('footer', seats, start));
      el._set = x => {
        const me = (x.roster || []).find(p => p.me); if (!mine && me?.char) mine = me.char; if (x.char) mine = x.char;
        const list = (x.roster || []).filter(p => p.on !== false).slice(0, 4); if (me && !x._nick) { const pre = String(me.name || '').split(' ')[0], k = NICKS.indexOf(pre); if (k > 0) nick = k; x._nick = true; }
        setText(code.querySelector('b'), x.code || '....');
        setText(nickB.querySelector('b'), nm());
        for (const id of CHAR_IDS) { setCls(C[id].el, 'mine', mine === id); C[id].el.setAttribute('aria-pressed', mine === id); C[id].tags.replaceChildren(...list.filter(p => p.char === id && !p.me).map(p => h('i', { style: `--c:${SLOT_COLOURS[p.slot] || SLOT_COLOURS[0]}` }, nameOf(p)))); }
        seats.replaceChildren(...(x.solo ? [] : [0, 1, 2, 3].map(i => { const p = list[i]; return p ? h('div.seat', { style: `--c:${SLOT_COLOURS[p.slot ?? i]}` }, h('i.cameo', portrait(p.char)), h('span', h('b', p.me ? 'You' : nameOf(p)), h('small', p.host ? 'Host' : p.conn === 'relay' ? 'Slow line' : 'Here'))) : h('div.seat.free', h('i.cameo', icon('users')), h('span', h('small', 'Empty chair'))); })));
        const host = x.solo || x.isHost; start.disabled = !host || !mine || !!x.busy; setText(start.lastChild, x.busy ? 'Opening...' : !mine ? 'Pick someone' : host ? (x.solo || list.length > 1 ? 'Go inside' : 'Go in alone') : `Waiting for ${nameOf(list.find(p => p.host))}`);
        st.replaceChildren(h('i.lamp', { 'data-s': x.status === 'connecting' || x.status === 'migrating' ? 'wait' : x.status === 'offline' ? 'off' : 'on' }), x.statusText || (x.solo ? 'Just you and the house.' : x.status && x.status !== 'host' ? NET[x.status] || '' : list.length > 1 ? `${list.length} of 4 are here.` : NET.host));
      };
      el._set(d); return el;
    },
    loading(d) {
      const pct = h('b'), tip = h('p.tip'), what = h('p.what'), hand = h('i.hand'), hr = h('i.hand.hour'); let i = Math.floor(Math.random() * TIPS.length), t = 0;
      const el = h('div.hh-page.loading', h('div.face', dial({ fine: true }), hr, hand, h('i.hub')), h('div.side', pct, what, h('div.bar', h('i')), tip)); const fill = el.querySelector('.bar i');
      const put = () => setText(tip, TIPS[i % TIPS.length]); put(); let p = 0, goal = 0;
      el._set = x => { goal = clamp(+x.progress || 0, 0, 1); setText(what, x.text || (goal < 0.35 ? 'Lighting the lamps' : goal < 0.7 ? 'Winding the clock' : goal < 1 ? 'Unlocking the front door' : 'Do come in')); };
      el._tick = dt => { p += (goal - p) * Math.min(1, dt * 6); if (goal - p < 0.004) p = goal; setText(pct, Math.round(p * 100) + '%'); setVar(fill, 'transform', `scaleX(${p.toFixed(3)})`); const m = p * 187; setVar(hand, 'transform', `rotate(${(m * 6).toFixed(1)}deg)`); setVar(hr, 'transform', `rotate(${(m / 2).toFixed(1)}deg)`); t += dt; if (t > 5) { t = 0; i++; put(); } };
      el._set(d); el._tick(0); return el;
    },
    notice(d) {
      const n = NOTICES[d.kind] || NOTICES.closed;
      return h('div.hh-page.notice', paper('.slip', h('div.mark', n.busy ? spin() : wax()), h('h2', d.title || n.title), h('p', d.text || n.text), h('div.stack', ...n.acts.map(([k, l], i) => btn(l, () => k === 'join' ? go('join', { code: d.code }) : k === 'title' ? emit('title') : emit(k), { cls: i ? '' : 'primary' })))));
    },
    credits(d) {
      const aw = (d.awards || []).slice(0, 12), mins = d.minutes ? `${Math.round(d.minutes)} minutes in the house` : null, meta = [mins, d.deaths !== undefined && `${d.deaths | 0} wake-ups`, d.keepsakes !== undefined && `${d.keepsakes | 0} of 12 keepsakes`].filter(Boolean);
      return h('div.hh-page.credits', h('header', h('div.head', h('small', '3:08 AM'), h('h2', 'Good morning'), meta.length > 0 && h('p.net', meta.join('  \u00b7  ')))),
        h('div.scroll', { 'data-scroll': true }, h('div.awards', ...aw.map(a => h('article', h('i.cameo', portrait(a.char)), h('div', h('small', nameOf(a)), h('b', String(a.title || '').slice(0, 40)), h('p', String(a.line || '').slice(0, 120)))))),
          h('div.roll', ...(d.credits || [['The Hollow Hour', 'A small game about promises'], ['Starring', 'You, and whoever screamed loudest'], ['Fonts', 'Federo by Cyreal. Alegreya Sans by Huerta Tipografica.'], ['No dogs were harmed', 'Biscuit is a good boy']]).map(([a, b]) => h('p', h('small', a), h('span', b))))),
        h('footer', btn('Play again', () => emit('again'), { cls: 'primary', ico: 'wake' }), btn('Back to the start', () => emit('title'), {})));
    },
    // ---- sheets over the game
    pause(d) {
      return sheet('The house does not pause', '.pause', h('p', d.solo ? 'It is only you in here, so we did stop the clocks. More than usual.' : 'Your friends are still playing. Find a quiet corner first.'), !d.solo && d.code && h('div.partycode', h('small', 'Party code'), codeTiles(d.code)),
        h('div.stack', btn('Keep playing', closeOver, { cls: 'primary', ico: 'torch' }), !d.solo && btn('Invite friends', () => share(data.code ? data : d), { ico: 'share' }), btn('Settings', () => openOver('settings', { from: 'pause', d }), { ico: 'gear' }), btn('Leave', () => openOver('leave', d), { ico: 'leave' })));
    },
    leave(d) { return sheet('Leave the house?', '.ask', h('p', d.solo ? 'Your place is saved. The house will remember you.' : 'Your friends can carry on without you. You can come back with the same code.'), h('div.stack', btn('Stay', closeOver, { cls: 'primary' }), btn('Leave', () => { closeOver(); emit('leave'); }, { ico: 'leave' }))); },
    satchel(d) { const it = d.items || []; return sheet('Satchel', '.satchel', h('p', it.length ? 'Shared by everyone, so nobody can run off with the key.' : 'Empty. Go and find something.'), h('div.items', { 'data-scroll': true }, ...it.map(g => h('div', d.iconOf(g.id), h('span', g.name, g.n > 1 && h('em', ' x' + g.n)))))); },
    settings(d) {
      const S = settings(), seg = (k, label, opts, note) => h('div.set', h('label', label, note && h('small', note)), h('div.seg', { role: 'radiogroup', 'aria-label': label }, ...opts.map(([v, t]) => { const b = h('button', { role: 'radio', onclick: tapped(() => { setSetting(k, v); for (const x of b.parentNode.children) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); } }) }, t); b.classList.toggle('on', S[k] === v); b.setAttribute('aria-checked', S[k] === v); return b; })));
      const sw = (k, label, note) => seg(k, label, [[false, 'Off'], [true, 'On']], note);
      const sl = (k, label, min, max, fmt) => { const out = h('output', fmt(S[k])), i = h('input', { type: 'range', min, max, step: 0.05, value: S[k], 'aria-label': label, oninput: () => { setSetting(k, +i.value); setText(out, fmt(+i.value)); paint(); } }), paint = () => i.style.setProperty('--f', (i.value - min) / (max - min)); paint(); return h('div.set', h('label', label), h('div.slide', i, out)); };
      const pc = v => Math.round(v * 100) + '%';
      const s = sheet('Settings', '.settings', h('div.sets', { 'data-scroll': true },
        sl('master', 'Volume', 0, 1, pc), sl('music', 'Music', 0, 1, pc),
        seg('scares', 'Scares', [['full', 'Full'], ['gentle', 'Gentle']], 'Gentle: no loud stings, no faces in your face'),
        seg('view', 'Camera', [['first', 'Your eyes'], ['third', 'Behind you']], 'The eye button swaps it any time'),
        sl('sensitivity', 'Look speed', 0.3, 2, v => v.toFixed(1) + 'x'),
        sw('reduceFlash', 'Reduce flashing'), sw('reduceMotion', 'Reduce motion', 'Less shake and sway'),
        sw('lefty', 'Left-handed', 'Swaps the stick and the buttons'),
        seg('subs', 'Subtitles', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']]),
        seg('quality', 'Picture', [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Med'], ['high', 'High']], 'Low is cooler and smoother')));
      s._back = () => d.from === 'pause' ? openOver('pause', d.d || {}) : closeOver(); return s;
    },
  };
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
    act('changed');
  }
  function openOver(n, d = {}) { const fresh = !overName; overName = n; over.hidden = false; over.replaceChildren(V[n](d)); act('changed'); if (fresh) emit('menu', { open: true, sheet: n }); }
  function closeOver() { if (!overName) return; const was = overName; overName = null; over.hidden = true; over.replaceChildren(); act('changed'); emit('menu', { open: false, sheet: was }); }
  const onPaste = e => { if (live?._paste) live._paste(e.clipboardData?.getData('text') || ''); };
  addEventListener('paste', onPaste);
  root.append(base, over);
  return {
    go, openOver, closeOver, share, get name() { return name; }, get over() { return overName; },
    key(code) { if (overName) { if (code === 'Escape') { (over.firstChild._back || closeOver)(); return true; } return false; } return live?._key?.(code) || false; },
    update(dt) { live?._tick?.(dt); },
    dispose() { removeEventListener('paste', onPaste); },
  };
}
