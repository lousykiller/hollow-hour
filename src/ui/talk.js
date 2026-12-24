// Subtitles, toasts, title cards, the quick chat wheel, and the black between dying and waking.
import { h, setText, setCls, svg, clamp } from './dom.js';
import { icon, dial } from './icons.js';
import { SPEAKERS, PHRASES, EMOTES, ACTS, ORDINAL, WAKE_LINES } from './text.js';

export function createTalk({ root, audio, emit, settings, hud }) {
  // ---- subtitles
  const who = h('b'), body = h('p'), line = h('div.hh-sub', { 'data-solid': true }, who, body), live = h('div.hh-live', { 'aria-live': 'polite' });
  let q = [], cur = null, clock = 0; const LATE = 10; // a line that has waited longer than this is about something that is over
  function say(a, text, o = {}) {
    const l = typeof a === 'object' && a ? { ...a } : { who: a, text, ...o };
    if (!l.text) return 0; if (/^name_/.test(l.id || '')) { nameCard(String(l.text), l.dur); return l.dur || 3; }
    l.text = String(l.text).slice(0, 260); l.who = String(l.who || 'house');
    if (l.now) { q = []; if (cur) { cur = null; if (!l.keep) audio?.hushVoices?.(); } }
    l.born = clock;
    q.push(l); if (q.length > 4) q.splice(0, q.length - 4);
    if (!cur && cardT <= 0) next(); return cur?.dur ?? 0;
  }
  function next() {
    do cur = q.shift() || null; while (cur && clock - cur.born > LATE); setCls(line, 'on', !!cur); hud.relayout(); if (!cur) return;
    const sp = SPEAKERS[cur.who] || [cur.name || 'Someone', '#e9d9b0'];
    setText(who, String(cur.name || sp[0]).slice(0, 24)); who.hidden = !who.textContent; line.style.setProperty('--c', sp[1]);
    const silent = cur.quiet || ['card', 'chalk', 'note'].includes(cur.tag), spoken = silent ? 0 : audio?.speak?.(cur, cur.at || {}) || 0, n = cur.text.length;
    cur.said = spoken ? spoken + 0.3 : 0; cur.type = clamp(spoken ? spoken - 0.35 : n * 0.035, 0.25, 7.5); cur.dur = Math.max(cur.dur || 0, cur.type + 1 + n * 0.018, 1.8); if (cur.ends) cur.dur = cur.ends; /* the picture needs the space */ cur.t = 0; cur.shown = -1;
    // words stay whole and in place while letters ink in
    cur.spans = []; body.replaceChildren(); for (const w of cur.text.split(/(\s+)/)) { if (!w.trim()) { body.append(' '); continue; } const s = h('span'); for (const c of w) { const i = h('i', c); cur.spans.push(i); s.append(i); } body.append(s); }
    live.textContent = (who.textContent ? who.textContent + ': ' : '') + cur.text; line.classList.toggle('shout', /^[^a-z]{4,}$/.test(cur.text) || /[A-Z]{4,}!/.test(cur.text));
  }
  function updateSubs(dt) {
    clock += dt;
    setCls(line, 'wait', cardT > 0); if (cardT > 0) return; // a title card has the stage
    if (!cur) { if (q.length) next(); return; } cur.t += dt;
    const n = settings().reduceMotion ? cur.spans.length : Math.floor(cur.t / cur.type * cur.spans.length);
    for (let i = Math.max(0, cur.shown); i < n && i < cur.spans.length; i++) cur.spans[i].className = 'on';
    cur.shown = n; if (cur.t >= (q.length && cur.said && n >= cur.spans.length ? cur.said : cur.dur)) next();
  }

  // ---- toasts
  const toasts = h('div.hh-toasts'), tl = [], held = [], busy = () => root.classList.contains('gaining') || root.classList.contains('filming'); // held: what came while a title card was up, or a film was on
  function toast(a, ico) {
    const t = typeof a === 'object' && a ? a : { text: a, icon: ico }; if (!t.text) return; if (cardT > 0 || outT > 0 || busy()) { held.push(t); if (held.length > 4) held.splice(Math.max(0, held.findIndex(x => !x.badge)), 1); return; } // one thing at a time: after the title card, and after the paper that says what you won
    const e = h(`div.hh-toast${t.badge ? '.badge' : ''}`, { 'data-solid': true, role: 'status' }, t.badge ? h('i.wax', icon(t.icon || 'seal')) : icon(t.icon || 'seal'), h('span', t.badge && h('small', 'New badge'), String(t.text).slice(0, 120)));
    toasts.append(e); tl.push({ el: e, of: t, t: 0, dur: t.dur || (t.badge ? 4.5 : 3.4) }); while (tl.length > 2) tl.shift().el.remove(); hud.relayout();
  }
  function updateToasts(dt) { if (tl.length && root.classList.contains('filming')) { for (const t of tl.splice(0)) { t.el.remove(); if (t.t < t.dur * 0.6) held.unshift(t.of); } hud.relayout(); } /* a film has started over it: keep it for afterwards */ for (let i = tl.length - 1; i >= 0; i--) { const t = tl[i]; t.t += dt; if (t.t > t.dur - 0.3) setCls(t.el, 'bye', true); if (t.t > t.dur) { t.el.remove(); tl.splice(i, 1); hud.relayout(); } } }

  // ---- a text on your phone. Only you got it
  const phone = h('div.hh-text', { role: 'status' }, h('i.pic', icon('cell')), h('span', h('b'), h('small', 'now'), h('p'))); let phT = 0;
  function text({ name = 'Wren', text: t, dur = 6.5 }) { if (!t) return; setText(phone.querySelector('b'), name); setText(phone.querySelector('p'), t); phone.classList.remove('on'); void phone.offsetWidth; phone.classList.add('on'); phT = dur; live.textContent = name + ' texted: ' + t; }

  // ---- title cards
  const card = h('div.hh-card', { role: 'status' }); let cardT = 0, outT = 0; // outT: it is fading
  function titleCard({ act, title, sub, kicker, dur = 4.2 } = {}) {
    const a = ACTS[act] || []; const t = title || a[0] || 'The Hollow Hour';
    card.replaceChildren(h('i.rule'), h('small', kicker ?? (act !== undefined ? ORDINAL[act] : '')), h('h1', t), h('p', sub ?? a[1] ?? ''), h('i.rule'));
    card.classList.remove('on'); void card.offsetWidth; card.classList.add('on'); cardT = dur; outT = 0; setCls(root, 'carded', true); if (cur) { cur = null; q = q.filter(l => l.tag !== 'bark'); setCls(line, 'on', false); } // the card has the stage: what was being said stops being written
  }

  // ---- a name, big, over whatever is happening: THE HUSH, and later ODETTE. Whoever is talking goes on talking
  const named = h('div.hh-name', { role: 'status' }, h('b')); let nmT = 0;
  function nameCard(text, dur = 3) { named.firstChild.replaceChildren(...text.split(' ').flatMap((w, i) => [...(i ? [' '] : []), h('span', w)])); named.classList.remove('on'); void named.offsetWidth; named.classList.add('on'); nmT = dur; live.textContent = text; }

  // ---- blackout and waking
  const tally = n => { n = clamp(n | 0, 1, 25); let s = ''; for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), k = i % 5, x = 14 + g * 62 + k * 10, w = Math.sin(i * 7.3) * 2.2; s += k < 4 ? `<path style="--i:${i}" d="M${x + w} ${10 + w}l${-w} 38"/>` : `<path style="--i:${i}" d="M${14 + g * 62 - 7} 40L${14 + g * 62 + 38} 16"/>`; } const W = Math.ceil(n / 5) * 62; return svg(`<svg class="tally" viewBox="0 0 ${W} 58" style="--n:${n};aspect-ratio:${W}/58">${s}</svg>`); };
  const black = h('div.hh-black', h('i.lid.top'), h('i.lid.bot'), h('div.wall')), wall = black.lastChild; let bT = 0, bMode = null;
  function blackout({ text } = {}) { bMode = 'out'; bT = 0; black.className = 'hh-black on'; wall.replaceChildren(text ? h('p', String(text)) : ''); }
  function wake({ deaths = 1, text } = {}) {
    bMode = 'wake'; bT = 0; const n = Math.max(1, deaths | 0);
    wall.replaceChildren(tally(n), h('p', text || WAKE_LINES[(n - 1) % WAKE_LINES.length]), h('small', n === 1 ? 'You wake up tucked in. Someone took your shoes off.' : `Woken ${n} times tonight.`));
    black.className = 'hh-black on wake';
  }
  function endBlack() { if (!bMode) return; const was = bMode; bMode = null; black.className = 'hh-black'; if (was === 'wake') emit('awake'); }

  // ---- quick chat and emotes
  const wheelOpen = () => !wheel.hidden;
  const pick = (ev, k) => { closeWheel(); emit(ev, { k }); audio?.sfx?.('ui_tap'); };
  const wheel = h('div.hh-wheel', { hidden: true, onpointerdown: e => { if (e.target === wheel) closeWheel(); } },
    h('div.sheet', { 'data-solid': true }, h('div.ringed', dial({ fine: true }), ...EMOTES.map(([k, n], i) => h('button', { style: `--i:${i}`, 'aria-label': n, onclick: () => pick('emote', k) }, icon(k), h('b', n))), h('button.mid', { 'aria-label': 'Close', onclick: () => closeWheel() }, icon('close'))),
      h('div.phrases', ...PHRASES.map(([k, t]) => h('button', { onclick: () => pick('say', k) }, t)))));
  function openWheel() { wheel.hidden = false; audio?.sfx?.('ui_open'); }
  function closeWheel() { wheel.hidden = true; }

  root.append(named, line, toasts, phone, wheel, card, black, live);
  return {
    say, toast, text, titleCard, blackout, wake, endBlack, openWheel, closeWheel, wheelOpen,
    /** Drop what is being said, now: a cutscene was skipped. */
    hush() { q = []; cur = null; setCls(line, 'on', false); hud.relayout(); },
    clear() { q = []; cur = null; setCls(line, 'on', false); while (tl.length) tl.pop().el.remove(); endBlack(); card.classList.remove('on'); nmT = 0; named.classList.remove('on'); phT = 0; phone.classList.remove('on'); closeWheel(); },
    get black() { return bMode; },
    update(dt) {
      if (nmT > 0 && (nmT -= dt) <= 0) named.classList.remove('on');
      updateSubs(dt); updateToasts(dt); if (phT > 0 && (phT -= dt) <= 0) phone.classList.remove('on');
      if (cardT > 0) { cardT -= dt; if (cardT <= 0) { card.classList.remove('on'); outT = 0.6; } } else if (outT > 0) { if ((outT -= dt) <= 0) setCls(root, 'carded', false); } else if (held.length && tl.length < 2 && !busy()) toast(held.shift());
      if (bMode === 'wake') { bT += dt; if (bT > 4.4) endBlack(); }
    },
  };
}
