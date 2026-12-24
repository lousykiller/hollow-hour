// Everything on screen while you play. Reads view, writes DOM only on change.
import { h, clamp, setText, setCls, setVar, setPos } from './dom.js';
import { icon, dial, ring, iconFor } from './icons.js';
import { portrait } from './portraits.js';
import { place } from './place.js';
import { CHARS, PHRASE, EMOTES, itemName } from './text.js';
import { ROOMS } from '../shared/mapdata.js';
import { signOf, GRAB } from '../shared/foes.js';
import { useful } from '../shared/bag.js';
import { handOf, createThumb } from '../shared/hands.js';
import { createGrip } from './grip.js';
import { createGrab, them } from './grab.js';
import { pitchTo } from '../shared/powers.js';

/** how long somebody lies there: in a chase until the hunt is lost (GRAB.down), else twenty seconds */
const lie = s => s.chase ? GRAB.down : SLEEP;
const SLEEP = 20, MAX_PROMPTS = 2, HEAD = 2.05;
export const SLOT_COLOURS = ['#f0b148', '#7fc6a6', '#ee8d74', '#bfa3ea'];
const CTX = ['throw', 'crawl', 'hit'], TAP = { throw: 'THROW', crawl: 'CRAWL ON', hit: 'HIT' };            // prompt icons that live on the big thumb button, not in the world
const EMOTE_NAMES = Object.fromEntries(EMOTES);
const short = (s, n = 18) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '.' : s; };
export const nameOf = p => short(p?.name || CHARS[p?.char]?.name || 'Friend');
const charOf = p => CHARS[p?.char] || p?.more !== undefined ? p.char : 'milo';
export const colourOf = p => SLOT_COLOURS[p?.slot] || SLOT_COLOURS[0];

/** Seconds left before a sleeper is lost. stT is what is left, as the sim counts it, or the time it began. */
export function sleepLeft(p, t, max = SLEEP) {
  if (typeof p.left === 'number') return clamp(p.left, 0, max);
  const st = p.stT ?? 0, since = t - st;
  return clamp(st <= max ? st : max - (since >= 0 && since <= max + 5 ? since : max), 0, max); // the sim counts stT down
}
function proj(view, x, y, z) {
  const r = view.project?.(x, y, z); if (!r) return null;
  const px = r.x ?? r[0], py = r.y ?? r[1];
  if (!Number.isFinite(px) || !Number.isFinite(py)) return null;
  return { x: px, y: py, behind: !!(r.behind || r.on === false || r.visible === false || r.z > 1) };
}

// One button in the world at a time. A second only when it matters too, and is about something else.
export const worth = list => list.filter((p, i) => !i || p.pri >= 2 && p.id.split(':')[0] !== list[0].id.split(':')[0]).slice(0, MAX_PROMPTS);

export function createHud({ root, settings, emit, inp, audio, act }) {
  const S = settings, el = h('div.hh-hud');
  const solid = (sel, p, ...k) => h(sel, { 'data-solid': true, ...p }, ...k);
  const snd = (k, o) => audio?.sfx?.(k, o);

  let jobNow = 'sneak';
  // ---- effects under everything
  const fx = h('div.hh-fx', h('i.fear'), h('i.dread'), h('i.pullglow')), [fear, dread, pullglow] = fx.children;
  // ---- stick
  const stickEl = h('div.hh-stick', dial(), h('i.sneakring'), h('i.knob')), knob = stickEl.lastChild;
  const stickHome = h('div.hh-stickhome', { 'data-solid': true, 'data-ghost': true });
  // ---- round buttons
  const round = (cls, name, ico, label, key, r, hands) => solid(`button.hh-round.${cls}`, { 'aria-label': name }, dial({ hands }), r && ring(), icon(ico), h('b', label), h('kbd', key));
  const jumpB = round('jump', 'Jump', 'up', 'JUMP', 'Space'), sprintB = round('sprint', 'Sneak', 'sneak', 'SNEAK', 'Shift', true), torchB = round('torch', 'Flashlight', 'torch', 'LIGHT', 'F', true), backB = round('back', 'Look behind you', 'back', 'BEHIND', 'Q'), ctxB = round('ctx', 'Throw', 'throw', 'THROW', 'E', true);
  // Doors have one place of their own, a big plate over the thumb buttons, and only ever say the one thing that helps now.
  const doorB = solid('button.hh-door', { 'aria-label': 'Door' }, h('i.fill'), h('i.pic'), h('b'), h('small', 'hold'), h('kbd', 'E'));
  const pad = h('div.hh-cluster', jumpB, sprintB, torchB, backB, ctxB, doorB);
  // ---- top
  const small = (cls, name, ico, fn) => solid(`button.hh-small.${cls}`, { 'aria-label': name, onpointerdown: e => e.stopPropagation(), onclick: fn }, icon(ico));
  const menuB = small('menu', 'Menu', 'menu', () => act('pause')), chatB = small('chat', 'Quick chat and emotes', 'chat', () => act('wheel'));
  const clock = solid('div.hh-clock', { 'aria-label': 'Phone clock' }, h('i.cam'), h('span', h('b', '3'), h('b.colon', ':'), h('b', '07')), h('small', 'AM')), clockT = clock.children[1];
  const topL = h('div.hh-topl', menuB, clock), topR = h('div.hh-topr', chatB);
  const objText = h('span'), objective = solid('div.hh-objective', { role: 'status' }, objText);
  const strip = solid('div.hh-strip');
  // ---- bottom
  const ear = h('div.hh-ear', { 'aria-hidden': true }, icon('ear'), h('i'), h('i'), h('i')), slots = h('div.slots');
  const bag = h('button.hh-bag', { 'aria-label': 'Satchel', onclick: () => act('satchel') }, slots), bar = solid('div.hh-bar', {}, ear, bag);
  const world = h('div.hh-world'), bubblesEl = h('div.hh-bubbles');
  // A task for the hands: while it is held, the button becomes the thing itself, under the thumb. grip.js draws it, shared/hands.js reads the thumb.
  const grip = createGrip({ root, inp, snd, done: q => letGo(q) });
  const grab = createGrab({ root, emit, S, snd });
  // ---- asleep
  const zRing = ring(), zNum = h('b'), zHead = h('h2', 'You fell asleep'), zWho = h('p'), zBtn = solid('button.hh-btn.primary', { onclick: () => emit('say', { k: 'help' }) }, icon('chat'), 'Shout for help');
  const asleepEl = h('div.hh-asleep', h('i.lid.top'), h('i.lid.bot'), h('div.box', solid('div.count', {}, zRing, zNum), solid('div.words', {}, zHead, zWho), zBtn));
  const safe = h('i.hh-safe'); el.append(safe, fx, stickHome, stickEl, bubblesEl, world, grip.el, grab.el, strip, topL, topR, objective, bar, pad, asleepEl);

  // ---- buttons
  let ctx = null, vaultId = null, breathOn = false;
  inp.button(jumpB, { steer: true, press() { inp.jump(); } });
  inp.button(sprintB, { steer: true, press() { inp.sprint.press(); }, release(c, ms) { inp.sprint.release(c, ms); } });
  inp.button(backB, { steer: false, press() { inp.input.back = true; }, release() { inp.input.back = false; } });
  inp.through(bag, () => act('satchel')); // it lies above the stick, where a thumb may come down to walk
  inp.button(torchB, { press() { inp.toggleTorch(); } });
  const ctxDown = () => {
    if (!ctx) return; const c = ctx;
    if (c.kind === 'breath') { breathOn = true; emit('breath', { on: true }); return; }
    if (c.aim && !S().simpleHands) { c.down = performance.now(); if (!inp.input.aim) startAim(c); else c.go = true; return; }
    if (TAP[c.kind]) { emit('slam', { id: c.id }); return; }
  };
  // AIM. Hold, slide to aim, let go to throw. Or tap once to aim with your thumb free, and tap again to throw. When there is somebody to throw it at (at) it starts on them; with tap: 1 a single tap throws.
  const startAim = c => {
    const a = inp.input.aim = { k: c.aim, id: c.id, own: null }, me = c.me;
    if (c.at && me) { const dx = c.at.x - me.x, dz = c.at.z - me.z, d = Math.max(0.5, Math.hypot(dx, dz)); a.own = { yaw: Math.atan2(-dx, -dz), pitch: pitchTo(c.aim, d, c.at.y - me.y) }; }
  };
  const throwIt = () => { const i = inp.input, a = i.aim, q = a.own || i; emit('slam', { id: a.id, aim: [q.yaw, q.pitch] }); i.aim = null; if (ctx) ctx.go = false; };
  const aimUp = cancelled => {
    const c = ctx; if (!c?.aim || !c.down || !inp.input.aim) return; const ms = performance.now() - c.down; c.down = 0;
    if (cancelled) { inp.input.aim = null; c.go = false; } else if (c.go || c.tap || ms > 260) throwIt();
  };
  const ctxUp = cancelled => { aimUp(cancelled === true); if (breathOn) { breathOn = false; emit('breath', { on: false }); } };
  const ctxDrop = () => { if (breathOn) { breathOn = false; emit('breath', { on: false }); } inp.input.aim = null; ctx = null; };
  inp.button(ctxB, { press: ctxDown, release: ctxUp });
  // The door plate. A thumb that slams and stays down goes on to brace.
  let dr = null, drDown = false, drOff = 0, drT = 0;
  const drHold = on => { if (!dr || dr.on === on) return; dr.on = on; drT = 0; emit('hold', { id: dr.id, on }); };
  const drPress = () => {
    drDown = true; if (!dr) return; doorB.classList.remove('hit'); void doorB.offsetWidth; doorB.classList.add('hit');
    if (!dr.hold) { emit('use', { id: dr.id }); snd('ui_tap'); return; }
    if (dr.mash) emit('mash', { id: dr.id }); drOff = 0; drHold(true);
  };
  const drUp = () => { drDown = false; if (dr?.on) { if (dr.mash) drOff = 0.45; else drHold(false); } };
  const isDoor = p => p.id === 'grab:knock' || p.icon === 'brace' || p.icon === 'slam' || /^core:(door|key):|^chase:gate/.test(p.id);
  const doorWord = p => p.id === 'grab:knock' ? p.label.toUpperCase() + '!' : p.icon === 'slam' ? 'SLAM!' : p.id.startsWith('core:key') ? 'UNLOCK' : p.id.startsWith('chase:bar') ? 'PUSH!' : p.id.startsWith('chase:gate') ? 'PULL!' : p.icon === 'brace' ? (dr?.mash ? 'MASH!' : dr?.on ? 'HOLD IT!' : 'BRACE') : p.label.toUpperCase();
  function drawDoor(p, me, dt) {
    if (p?.id !== dr?.id) { const was = dr; if (was?.on) drHold(false); dr = p ? { id: p.id, hold: +p.hold || (p.icon === 'brace' ? 99 : 0), on: false, mash: false } : null; drOff = 0; if (p) { doorB.querySelector('.pic').replaceChildren(icon(p.icon === 'hold' ? 'hold' : p.icon)); if (drDown && p.icon === 'brace' && was?.id.startsWith('core:slam')) drHold(true); } if (!was !== !p) dirty = 0; setCls(doorB, 'on', p); }
    if (!p) return;
    const brace = dr.hold >= 90, k = brace ? clamp(p.p ?? 0, 0, 1) : 0; dr.mash = brace && k > 0.55; if (dr.on) drT += dt;
    const w = doorWord(p); if (dr.w !== w) { dr.w = w; setText(doorB.querySelector('b'), w); doorB.setAttribute('aria-label', w); }
    setCls(doorB, 'hold', dr.hold && !dr.mash); setCls(doorB, 'now', p.icon !== 'door' || view0?.chase); setCls(doorB, 'shake', dr.on && brace); setCls(doorB, 'held', dr.on);
    setVar(doorB, '--p', brace ? (1 - k).toFixed(3) : dr.hold ? clamp(Math.max(drT, me?.hold?.id === p.id ? +me.hold.t || 0 : 0) / dr.hold, 0, 1).toFixed(3) : 0);
    if (drOff > 0 && !drDown && (drOff -= dt) <= 0) drHold(false);
  }
  let view0 = null, doorFirst = false;
  inp.button(doorB, { steer: true, press: drPress, release: drUp });

  // ---- prompts
  const pills = new Map();
  let primary = null;
  function pill(p) {
    let q = pills.get(p.id); if (q) return q;
    const r = ring(), label = h('span'), key = h('kbd', 'E'), b = h('button.hh-prompt', { 'data-solid': true }, h('i.disc', r, h('i.pic')), label, key), pin = h('i.hh-pin');
    q = { id: p.id, el: b, ring: r, label, pic: b.querySelector('.pic'), pin, held: false, t: 0, x: null, y: 0, w: 0, hold: 0 };
    inp.button(b, { steer: true, press: e => press(q, e), release: () => { if (grip.ends(q)) letGo(q); }, move: (x, y) => grip.move(q, x, y) });
    world.append(pin, b); pills.set(p.id, q); return q;
  }
  function press(q, e) {
    if (q.held) return;
    if (!q.hold) { emit('use', { id: q.id }); snd('ui_tap'); q.el.classList.remove('hit'); void q.el.offsetWidth; q.el.classList.add('hit'); return; }
    q.held = true; q.t = 0; const g = handOf(q.id), own = g && e && !S().simpleHands; if (own) grip.take(q, g, e.clientX, e.clientY, createThumb(g.k), e.pointerId); emit('hold', { id: q.id, on: true, ...(own ? { hand: inp.input.hand } : {}) });
  }
  function letGo(q) { if (!q.held) return; q.held = false; q.t = 0; grip.drop(q); emit('hold', { id: q.id, on: false }); }
  function drawPrompts(list, view, me, area, solids, dt) {
    const seen = new Set(); let n = 0;
    const busy = grip.busy; setCls(root, 'gripping', !!busy && !busy.id.startsWith('film:')); setCls(root, 'heaving', !!busy && !!view0?.chase && busy.id.startsWith('core:wake:'));   // hands full: nothing else to press
    for (const p of busy ? list.filter(p => p.id === busy.id) : worth(list)) {
      n++;
      const q = pill(p); seen.add(p.id); q.hold = +p.hold || 0;
      const pal = p.id.startsWith('core:wake:') && view.state.players?.[p.id.slice(10)], lab = pal ? `Get ${nameOf(pal)} up` : short(p.label, 26); if (q.lab !== lab) { q.lab = lab; setText(q.label, lab); q.el.setAttribute('aria-label', lab); q.w = 0; }
      if (q.ico !== p.icon) { q.ico = p.icon; q.pic.replaceChildren(icon(p.icon || (q.hold ? 'hold' : 'use'))); }
      setCls(q.el, 'hold', q.hold); setCls(q.el, 'urgent', p.icon === 'wake'); setCls(q.el, 'first', n === 1);
      if (!q.w) { setCls(q.el, 'mini', false); q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }
      if (q.held) q.t += dt;
      const srv = me?.hold?.id === p.id ? +me.hold.t || 0 : 0;
      const f = typeof p.p === 'number' ? clamp(p.p, 0, 1) : q.hold ? clamp((grip.on(q) ? srv : Math.max(q.held ? q.t : 0, srv)) / q.hold, 0, 1) : 0;   // a hand task shows the work done, as the host counts it, never the seconds the thumb is down
      setVar(q.ring, '--p', f.toFixed(3)); setCls(q.el, 'held', q.held);
      let a = proj(view, p.x, p.y, p.z), off = false;
      if (!a || a.behind) { const b = bearing(view, me, p); a = { x: b < 0 ? area.x : area.x + area.w, y: area.y + area.h * 0.55 }; off = true; }
      let w = q.w, at = place(a.x - w / 2, a.y - q.h / 2, w, q.h, area, solids);
      if (!at) at = place(a.x - 26, a.y - q.h / 2, w = q.h, q.h, area, solids); // crowded: shrink to its picture
      if (at && q.held && p.id.startsWith('film:')) { const lo = { x: area.x + area.w / 2 - q.h / 2, y: area.y + area.h - q.h }; at = lo; w = q.h; } setCls(q.el, 'mini', at && w !== q.w); // the film is the thing to look at
      if (at && p.id === 'core:unhide') at = { x: area.x, y: area.y + area.h - q.h }; // never in front of what you are hiding from
      if (!at) { q.el.style.visibility = 'hidden'; continue; }
      q.el.style.visibility = '';
      const k = q.x === null || view.reduceMotion ? 1 : 1 - Math.exp(-dt * 26); q.x = q.x === null ? at.x : q.x + (at.x - q.x) * k; q.y = k === 1 ? at.y : q.y + (at.y - q.y) * k;
      if (Math.abs(q.x - at.x) + Math.abs(q.y - at.y) < 0.6) { q.x = at.x; q.y = at.y; }
      setPos(q.el, q.x, q.y); if (grip.on(q)) { q.el.style.visibility = 'hidden'; setCls(q.pin, 'on', false); solids.push(grip.draw(f, me?.hold, area, dt, S().reduceMotion, root.classList.contains('at-film'))); continue; }
      const far = !off && Math.hypot(at.x + w / 2 - a.x, at.y + q.h / 2 - a.y) > 34 && a.x > area.x && a.x < area.x + area.w && a.y > area.y && a.y < area.y + area.h;
      setCls(q.pin, 'on', far); if (far) setPos(q.pin, a.x, a.y);
      solids.push({ x: at.x, y: at.y, w, h: q.h });
    }
    primary = list.length ? pills.get(list[0].id) : null;
    for (const [id, q] of pills) if (!seen.has(id)) { letGo(q); q.el.remove(); q.pin.remove(); pills.delete(id); }
  }

  // ---- friends
  const rows = new Map(), arrows = new Map(), bubbles = [];
  const bearing = (view, me, p) => { const yaw = view.input?.yaw ?? inp.input.yaw, dx = p.x - (me?.x ?? 0), dz = p.z - (me?.z ?? 0); return Math.atan2(dx * Math.cos(yaw) - dz * Math.sin(yaw), -dx * Math.sin(yaw) - dz * Math.cos(yaw)); };
  function face(q, p) { if (p.call) { if (!q.k) { q.k = 'call'; q.face.replaceChildren(icon('candle')); } return; } const c = charOf(p), z = p.st === 'asleep', k = c + z; if (q.k !== k) { q.k = k; q.face.replaceChildren(portrait(c, { asleep: z })); } setVar(q.el, '--c', p.more === undefined ? colourOf(p) : '#8d8f8a'); }
  // One more of you. No name until somebody says it, and only while it really is near (sim/foes/onemore.js)
  function extra(state, meId) { const f = state.foes?.onemore; return (state.fifth || 0) > (state.t || 0) || f?.by?.includes(meId) ? [['onemore', { char: 'onemore', more: state.flags?.onemore_named ? 'One More' : '', st: 'ok', slot: 9 }]] : []; }
  function drawStrip(state, meId) {
    const others = Object.entries(state.players || {}).filter(([id]) => id !== meId).sort((a, b) => (a[1].slot ?? 9) - (b[1].slot ?? 9)).slice(0, 3);
    const seen = new Set(), all = [...others, ...extra(state, meId)];
    for (const [id, p] of all) {
      seen.add(id); let q = rows.get(id);
      if (!q) { const f = h('i.face'), r = ring(), nm = h('b'), st = h('small'), e = h('div.row', h('i.cameo', f, r), h('span', nm, st)); q = { el: e, face: f, ring: r, name: nm, stat: st, says: 0 }; rows.set(id, q); strip.append(e); }
      face(q, p); setText(q.name, p.more ?? nameOf(p));
      const z = p.st === 'asleep', left = z ? sleepLeft(p, state.t || 0, lie(state)) : 0;
      setText(q.stat, q.says > 0 ? q.line : z ? p.upBy ? 'Getting up' : `${state.chase ? 'Down' : 'Asleep'} ${Math.ceil(left)} s` : p.st === 'hidden' ? 'Hidden' : p.st === 'away' ? 'Away' : p.st === 'held' || p.st === 'grabbed' ? 'Grabbed!' : '');
      setCls(q.el, 'asleep', z); setCls(q.el, 'hidden', p.st === 'hidden'); setCls(q.el, 'away', p.st === 'away'); setCls(q.el, 'says', q.says > 0); setCls(q.el, 'held', p.st === 'held' || p.st === 'grabbed');
      setVar(q.ring, '--p', z ? (left / lie(state)).toFixed(2) : 0);
    }
    for (const [id, q] of rows) if (!seen.has(id)) { q.el.remove(); rows.delete(id); dirty = 0; }
    if (strip._n !== all.length) { strip._n = all.length; setCls(strip, 'none', !all.length); dirty = 0; }
    return others;
  }
  function drawArrows(others, view, me, area, solids, wakePrompt) {
    const seen = new Set(), t = view.state.t || 0; let pull = false;
    // Somebody at the dollhouse is showing us a room.
    const call = view.state.puz?.dollhouse?.call, R = call && call.by !== view.me && me?.room !== call.r && !view.state.chase && ROOMS[call.r], extra = R ? [['call', { call: 1, st: 'ok', x: (R.b[0] + R.b[2]) / 2, y: R.y + 0.6, z: (R.b[1] + R.b[3]) / 2, name: R.name }]] : [];
    for (const [id, p] of [...others, ...extra]) {
      if (p.st === 'away' || !me || me.st === 'asleep') continue;
      const down = p.st === 'asleep', dist = Math.hypot(p.x - me.x, p.z - me.z), a = proj(view, p.x, p.y + (down ? 0.9 : 1.4), p.z);
      const m = 10, on = a && !a.behind && a.x > area.x + m && a.x < area.x + area.w - m && a.y > area.y + m && a.y < area.y + area.h - m;
      if (p.call ? false : down ? wakePrompt : on || dist < 5) continue;
      seen.add(id); let q = arrows.get(id);
      if (!q || q.down !== down) {
        q?.el.remove(); const f = h('i.face'), pt = h('i.pt'), tx = h('b'), sec = h('em');
        q = { el: h(down ? 'div.hh-pull' : p.call ? 'div.hh-arrow.call' : 'div.hh-arrow', { 'data-solid': true }, pt, h('i.cameo', f), (down || p.call) && h('span', tx, sec)), face: f, pt, tx, sec, down, w: 0 }; arrows.set(id, q); world.append(q.el);
      }
      face(q, p);
      if (down) { pull = true; const s = `${view.state.chase ? 'HELP' : 'WAKE'} ${nameOf(p).split(' ').pop().toUpperCase()}`; if (q.tx._t !== s) q.w = 0; setText(q.tx, s); setText(q.sec, `${Math.ceil(sleepLeft(p, t, lie(view.state)))} s`); }
      if (p.call && q.tx._t !== p.name) { q.w = 0; setText(q.tx, p.name); }
      if (!q.w) { q.w = q.el.offsetWidth; q.h = q.el.offsetHeight; }
      const ang = bearing(view, me, p), cx = area.x + area.w / 2, cy = area.y + area.h / 2; let x, y;
      if (on) { x = a.x; y = a.y - q.h; } else { const sx = Math.sin(ang), sy = -Math.cos(ang), k = Math.min(area.w / 2 / Math.max(1e-3, Math.abs(sx)), area.h / 2 / Math.max(1e-3, Math.abs(sy))); x = cx + sx * k; y = cy + sy * k; }
      const at = place(x - q.w / 2, y - q.h / 2, q.w, q.h, area, solids); q.el.style.visibility = at ? '' : 'hidden'; if (!at) continue;
      setPos(q.el, at.x, at.y);
      const aim = on ? Math.PI : ang, ax = Math.sin(aim), ay = -Math.cos(aim), rr = down ? Math.min(q.w / 2 / Math.max(1e-3, Math.abs(ax)), q.h / 2 / Math.max(1e-3, Math.abs(ay))) : 20;
      setVar(q.pt, 'transform', `translate(${(ax * rr).toFixed(0)}px,${(ay * rr).toFixed(0)}px) rotate(${aim.toFixed(2)}rad)`); solids.push({ x: at.x, y: at.y, w: q.w, h: q.h });
      if (down && !on) setVar(pullglow, '--gx', Math.sin(ang) >= 0 ? '100%' : '0%');
    }
    for (const [id, q] of arrows) if (!seen.has(id)) { q.el.remove(); arrows.delete(id); }
    setCls(pullglow, 'on', pull);
  }

  // ---- speech bubbles: only phrases and emotes we ship, never raw text from a peer
  function bubble(pid, { say, emote, at } = {}) {
    const text = say && PHRASE[say], em = emote && EMOTE_NAMES[emote]; if (!text && !em) return;
    for (const b of bubbles) if (b.pid === pid) b.t = 99;
    const e = h('div.hh-bubble', em && icon(emote), h('span', text || em)); if (say === 'run' || say === 'behind' || say === 'help' || emote === 'scream') e.classList.add('loud');
    bubblesEl.append(e); bubbles.push({ pid, el: e, t: 0, w: 0, at });
    const r = rows.get(pid); if (r) { r.says = 3; r.line = text || em; }
  }
  const lastEmote = new Map();
  function drawBubbles(state, view, area, solids, dt) {
    for (const [id, p] of Object.entries(state.players || {})) { const k = p.emote && (p.emote.k || p.emote); if (k !== lastEmote.get(id)) { lastEmote.set(id, k); if (k) bubble(id, { emote: String(k) }); } }
    for (const r of rows.values()) if (r.says > 0) r.says -= dt;
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i], p = state.players?.[b.pid] && (b.at || state.players[b.pid]); // at: something that is not your friend, saying it from somewhere else b.t += dt;
      if (b.t > 3.2 || !p) { b.el.remove(); bubbles.splice(i, 1); continue; }
      const a = proj(view, p.x, p.y + HEAD, p.z); if (!b.w) { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; }
      const on = a && !a.behind && a.x > area.x - 20 && a.x < area.x + area.w + 20 && a.y > area.y - 20 && a.y < area.y + area.h + 40;
      const at = on && place(a.x - b.w / 2, a.y - b.h - 8, b.w, b.h, area, solids, 3);
      b.el.style.visibility = at ? '' : 'hidden'; if (!at) continue;
      setPos(b.el, at.x, at.y); setCls(b.el, 'bye', b.t > 2.9); solids.push({ x: at.x, y: at.y, w: b.w, h: b.h });
    }
  }

  // ---- objective: announce big, then settle into the top line
  let objId = null, announce = 0, runT = 0, ran = null;
  function drawObjective(o, chase, dt, act = 0, meId = null, sos = null) {
    // It has one of you. That comes before the way to go, in every act, for as long as it lasts.
    if (sos || objText._sos) { const t = sos || ''; if (objText._sos !== t) { objText._sos = t; setCls(objective, 'chase', true); setCls(objective, 'none', !t); setCls(objective, 'announce', false); setText(objText, t || (chase ? signOf(chase, meId) : o?.text) || ''); objective.classList.remove('turn'); void objective.offsetWidth; objective.classList.add('turn'); dirty = 0; } if (sos) return; }
    const id = o ? (o.id ?? o.text) + '|' + o.text : null;
    if (id !== objId) { objId = id; if (!chase) setText(objText, o?.text || ''); announce = o ? 3 : 0; dirty = 0; if (o) { objective.classList.remove('announce'); void objective.offsetWidth; } }
    const clear = chase || !root.classList.contains('carded'); if (announce > 0 && clear) { /* the title card first, then what to do */ announce -= dt; if (announce <= 0) dirty = 0; }
    // While you are learning (to the end of act 2) a chase keeps saying where to run. Later it says RUN once and the top of the screen goes empty.
    // How far behind you she is, is for your ears and the camera.
    const teach = (act <= 2 || chase?.tries > 0 || chase?.id === 'c5') && o?.text, /* lost it once: say the way. In the maze there is no way, only what to do */ sign = chase && teach && signOf(chase, meId) || o?.text; if (chase && teach) { if (runT <= 0 || objText.textContent !== sign) { setText(objText, sign); objective.classList.remove('turn'); void objective.offsetWidth; objective.classList.add('turn'); } runT = 1; }
    if (!!chase !== !!ran) { ran = chase; runT = chase ? 2.2 : 0; setText(objText, chase && !teach ? 'RUN.' : o?.text || ''); if (!chase) announce = 0; } if (runT > 0) runT -= dt;
    setCls(objective, 'none', chase ? runT <= 0 : !o); setCls(objective, 'announce', announce > 0 && !chase && clear); setCls(objective, 'chase', chase && runT > 0);
  }

  // ---- satchel
  let bagKey = null, bagN = 0, groups = [];
  function drawBag(state) {
    const all = state.satchel || [], items = useful(state), rest = all.length > items.length, key = items.join() + (rest ? '|' : ''); if (key === bagKey) return; const grew = all.length > bagN; bagKey = key; bagN = all.length; dirty = 0;
    const kinds = L => { const m = new Map(); for (const id of L) { const n = itemName(id); m.has(n) ? m.get(n).n++ : m.set(n, { name: n, id, n: 1 }); } return [...m.values()]; };
    groups = kinds(all); const now = kinds(items), show = now.length > 5 ? now.slice(-4) : now;
    slots.replaceChildren(...show.map(g => h('i.slot', { title: g.name }, icon(iconFor(g.id)), g.n > 1 && h('em', String(g.n)))), ...(now.length > 5 ? [h('i.slot.more', '+' + (now.length - 4))] : []), ...(rest && !items.length ? [h('i.slot.rest', { title: 'Satchel' }, icon('bag'))] : []));
    setCls(bag, 'empty', !all.length); if (grew) { bag.classList.remove('hit'); void bag.offsetWidth; bag.classList.add('hit'); }
  }

  // ---- geometry cache
  let dirty = 0, rects = [], area = { x: 0, y: 0, w: 1, h: 1 };
  function measure() {
    const b = root.getBoundingClientRect(), cs = getComputedStyle(safe), n = k => parseFloat(cs[k]) || 0;
    area = { x: n('paddingLeft'), y: n('paddingTop') }; area.w = b.width - area.x - n('paddingRight'); area.h = b.height - area.y - n('paddingBottom');
    rects = [];
    for (const e of root.querySelectorAll('[data-solid]')) {
      if (world.contains(e)) continue;
      const cs2 = getComputedStyle(e); if (cs2.visibility === 'hidden' || cs2.display === 'none') continue;
      const r = e.getBoundingClientRect(); if (r.width && r.height) rects.push({ x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height });
    }
    dirty = 0.35;
  }

  let clockKey = '', beat = 0, stamShow = 0, wasSolo = null;
  function update(view, dt) {
    const state = view.state || {}, meId = typeof view.me === 'string' ? view.me : view.me?.pid ?? view.me?.id, me = (typeof view.me === 'object' ? view.me : state.players?.[meId]) || null;
    const st = me?.st || 'ok', chase = view.chase ?? (view.chase === undefined && state.chase?.ph !== 'dread' ? state.chase : null), asleep = st === 'asleep', scene = st === 'scene' || st === 'held';
    setCls(root, 'st-asleep', asleep); setCls(root, 'taking', asleep && !!view.taking); setCls(root, 'st-scene', scene); setCls(root, 'st-hidden', st === 'hidden'); setCls(root, 'at-film', !!me?.hold?.id?.startsWith('film:') && !!state.puz?.film?.run); setCls(root, 'chasing', !!chase && !asleep);
    if (el._st !== st) { el._st = st; dirty = 0; }

    // controls
    const i = inp.input, s = inp.stick, r = root.clientHeight < 360 ? 50 : 54;
    setCls(stickEl, 'on', s.on);
    if (s.on) { setPos(stickEl, s.x, s.y); const l = Math.hypot(s.dx, s.dy), k = l > r ? r / l : 1; setPos(knob, s.dx * k, s.dy * k); } else { stickEl._p = null; stickEl.style.transform = ''; setPos(knob, 0, 0); }
    setCls(stickEl, 'sneak', i.sneak); setCls(torchB, 'lit', i.torch); setCls(sprintB, 'lit', i.sprint || inp.latched || inp.soft);
    if (inp.sprint.mode !== jobNow) { jobNow = inp.sprint.mode; const run = jobNow === 'run'; sprintB.querySelector('b').textContent = run ? 'SPRINT' : 'SNEAK'; sprintB.setAttribute('aria-label', run ? 'Sprint' : 'Sneak'); sprintB.querySelector('.ico')?.replaceWith(icon(run ? 'sprint' : 'sneak')); setCls(sprintB, 'run', run); }
    const stam = clamp(me?.stam ?? 1, 0, 1), batt = clamp(me?.batt ?? 1, 0, 1);
    stamShow = stam < 0.985 || i.sprint ? 1.2 : Math.max(0, stamShow - dt);
    setCls(sprintB, 'using', stamShow > 0); setCls(sprintB, 'low', stam < 0.25); setVar(sprintB, '--p', stam.toFixed(2)); setVar(torchB, '--p', batt.toFixed(2)); setCls(torchB, 'low', batt < 0.2);

    // doors, then the big thumb button
    const all = (!asleep && !scene && view.prompts) || [], cp = all.find(p => CTX.includes(p.icon) && !isDoor(p) && !p.id.startsWith('powers:in:')), vault = all.find(p => p.icon === 'vault');
    view0 = view; const doorNow = all.find(isDoor); drawDoor(doorNow, me, dt); doorFirst = !!doorNow && all.find(p => !CTX.includes(p.icon) && p.icon !== 'vault') === doorNow; // for the E key
    let want = cp ? { kind: cp.icon, id: cp.id, p: cp.p, label: cp.label, aim: cp.aim } : st === 'hidden' ? { kind: 'breath', id: 'breath', p: me?.breath } : null;
    if (want?.id !== ctx?.id || want?.kind !== ctx?.kind) { const was = ctx; ctxDrop(); if (want) { ctx = { ...want }; ctxB.querySelector('.ico').replaceWith(icon(want.kind)); } if (!was !== !want) dirty = 0; }
    const heardBy = st === 'hidden' && Object.values(state.foes || {}).some(f => f.ear === meId); // something has stopped at the door to listen
    if (ctx?.aim) { ctx.at = cp.at; ctx.tap = cp.tap; ctx.me = me; }
    if (ctx) {
      setText(ctxB.querySelector('b'), ctx.kind === 'breath' ? (heardBy && me?.quiet ? 'HOLD IT!' : 'HOLD BREATH') : ctx.aim && inp.input.aim ? (ctx.down && !ctx.go ? 'LET GO' : 'THROW') : ctx.aim && !ctx.tap && !S().simpleHands ? 'AIM' : ctx.kind === 'hit' ? ctx.label.toUpperCase() : TAP[ctx.kind]);
      setVar(ctxB, '--p', want.p ?? 1); setCls(ctxB, 'calm', ctx.kind === 'breath'); setCls(ctxB, 'aiming', ctx.aim && inp.input.aim); setCls(ctxB, 'now', ctx.kind === 'breath' && heardBy && !me?.quiet);
    }
    setCls(ctxB, 'on', !!ctx); setCls(jumpB, 'vault', !!vault); { const eyes = !ctx && (i.zoom < 0.7 || root.classList.contains('at-film')); setCls(backB, 'on', eyes); if (!eyes && inp.input.back && !inp.kbm) inp.input.back = false; } // through your own eyes, or with your hands on the film: in third person you see behind you anyway, and it cost somebody a chase setCls(backB, 'lit', i.back); setCls(jumpB, 'nudge', !!view.stuck && !vault);
    if (vaultId !== (vault?.id ?? null)) { vaultId = vault?.id ?? null; setText(jumpB.querySelector('b'), vault ? 'VAULT' : 'JUMP'); }

    // top line
    const ck = String(view.clock || (state.act >= 7 || state.flags?.dawn ? '3:08' : '3:07')).slice(0, 5);
    if (ck !== clockKey) { const first = !clockKey; clockKey = ck; const [hh, mm] = ck.split(':'); setText(clockT.children[0], hh); setText(clockT.children[2], mm || ''); if (!first) { clock.classList.remove('tick'); void clock.offsetWidth; clock.classList.add('tick'); } }
    const got = st === 'ok' && Object.entries(state.players || {}).find(([id, p]) => id !== meId && p.st === 'grabbed')?.[1], who = got && them(got.grab?.by);
    drawObjective(state.objective, asleep ? null : chase, dt, state.act, meId, got ? `${who.s} has ${nameOf(got)}! Knock ${who.o} off!` : null);
    const others = drawStrip(state, meId); drawBag(state);
    const noise = scene || asleep ? 0 : +me?.noise || 0, lvl = noise <= 0.2 ? 0 : noise < 4 ? 1 : noise < 9 ? 2 : 3;
    if (ear._l !== lvl) { ear._l = lvl; ear.dataset.l = lvl; }

    // dread
    const d = asleep || scene ? 0 : clamp(+view.peril || 0, 0, 1); // a red edge that grows inward as it closes on you, and only on you
    const flat = view.reduceFlash || view.reduceMotion || S().reduceFlash || S().reduceMotion;
    beat += dt * (1.4 + d * 2.4); const pulse = flat ? 0.75 : 0.62 + 0.38 * Math.max(0, Math.sin(beat * Math.PI * 2)) ** 2;
    setVar(dread, 'opacity', (d > 0 ? Math.min(1, 0.3 + d) * pulse * (view.gentle ? 0.5 : 1) : 0).toFixed(2)); setVar(dread, 'transform', `scale(${(1.72 - 0.72 * d).toFixed(3)})`); setVar(fear, 'opacity', clamp((view.fear || 0) * 0.9 + (st === 'hidden' ? 0.6 : 0), 0, 1).toFixed(2));

    grab.update(me);
    // asleep
    if (!asleep) setCls(root, 'st-down', false); else {
      const max = lie(state), left = sleepLeft(me, state.t || 0, max), up = others.filter(([, p]) => p.st === 'ok' || p.st === 'hidden');
      setText(zNum, String(Math.ceil(left))); setVar(zRing, '--p', (left / max).toFixed(3));
      const down = !!state.chase, by = me.upBy && state.players?.[me.upBy]; setCls(root, 'st-down', down); setText(zHead, by ? `${nameOf(by)} has you!` : down ? 'You are down' : 'You fell asleep');
      let line = 'Hold on. Somebody heard you.';
      if (others.length) { const near = up.map(([, p]) => [Math.hypot(p.x - me.x, p.z - me.z), p]).sort((a, b) => a[0] - b[0])[0]; line = by ? 'Up you come.' : near ? `${nameOf(near[1])} is ${Math.max(1, Math.round(near[0]))} m away and can ${down ? 'get you up' : 'wake you'}.` : 'Everyone is asleep. That is not ideal.'; }
      setText(zWho, line); const solo = !others.length; if (solo !== wasSolo) { wasSolo = solo; zBtn.hidden = solo; }
    }

    // floating things
    dirty -= dt; if (dirty <= 0) measure();
    const solids = rects.slice(); if (s.on) solids.push({ x: s.x - r - 8, y: s.y - r - 8, w: r * 2 + 16, h: r * 2 + 16 });
    const list = all.filter(p => p !== vault && !isDoor(p) && (!CTX.includes(p.icon) || p.id.startsWith('powers:in:')));
    drawPrompts(list, view, me, area, solids, dt);
    drawArrows(others, view, me, area, solids, list.some(p => p.icon === 'wake'));
    drawBubbles(state, view, area, solids, dt);
  }
  return {
    el, update, bubble, objective, get items() { return groups; }, get ctx() { return ctx; }, get door() { return dr; }, grab,
    relayout() { dirty = 0; for (const q of pills.values()) q.w = 0; for (const q of arrows.values()) q.w = 0; for (const b of bubbles) b.w = 0; },
    keyUse(on) {
      if (!on) { ctxUp(); drUp(); for (const q of pills.values()) letGo(q); } else if (ctx && ctx.kind !== 'breath') ctxDown(); else if (dr && (!primary || view0?.chase || doorFirst)) drPress(); else if (primary) press(primary); else ctxDown();
    },
    release() { ctxDrop(); drDown = false; drHold(false); for (const q of pills.values()) letGo(q); },
  };
}
