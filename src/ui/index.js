// The whole interface: touch controls, HUD, talk and screens. See the bottom of this file for the event list.
import { h, emitter } from './dom.js';
import { icon, iconFor } from './icons.js';
import { createInput } from './input.js';
import { hunted } from '../shared/peril.js';
import { createHud, nameOf } from './hud.js';
import { createTalk } from './talk.js';
import { createScreens } from './screens.js';
import { loadSettings, saveSettings } from './settings.js';
export { h, icon, iconFor }; export { portrait } from './portraits.js'; export { CHARS } from './text.js';

// A little paper grain, made once, shared by every sheet.
function grain() {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), d = g.createImageData(96, 96); let s = 9;
    for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 255; d.data[i] = 70; d.data[i + 1] = 45; d.data[i + 2] = 20; d.data[i + 3] = v > 215 ? 15 : v > 120 ? 6 : 0; }
    g.putImageData(d, 0, 0); return `url(${c.toDataURL()})`;
  } catch { return 'none'; }
}

/**
 * createUI(root, {audio, chapters: [{k, act, name}]}) -> { input, on, update(view,dt), show(screen,data), toast, say, dispose, ... }
 * With chapters, a list for testing appears on the title, in the pause menu and in Settings; it emits 'chapter' {k, solo}.
 * view: { state, me, prompts, project(x,y,z)->{x,y,behind}, input, fear, chase?, clock?, reduceMotion, reduceFlash }
 */
export function createUI(host, { audio = null, chapters = [] } = {}) {
  const bus = emitter(), root = h('div.hh'), pad = h('div.hh-pad'); host.append(root); root.append(pad);
  let S = loadSettings(), blocked = false, turned = false, tip = false, lastSt = 'ok', dead = false;
  root.style.setProperty('--grain', grain());
  const settings = () => S, emit = bus.emit;
  const sfx = (k, o) => audio?.sfx?.(k, o);

  let high = root.clientHeight || innerHeight; new ResizeObserver(() => { high = root.clientHeight || high; }).observe(root); const radius = () => high < 360 ? 50 : 54; // remembered: asking the page for its size in the middle of drawing makes the phone lay everything out again
  const inp = createInput({ pad, root, opts: settings, onKey, onMode: k => { root.classList.toggle('kbm', k); hud.relayout(); }, radius });
  const hud = createHud({ root, settings, emit, inp, audio, act, radius }); root.append(hud.el);
  const talk = createTalk({ root, audio, emit, settings, hud });
  let report = null;
  const screens = createScreens({ root, emit, act, audio, settings, setSetting, toast: talk.toast, chapters, fit: () => resize(), report: () => report?.() || '' });

  function applySettings() {
    const c = root.classList; c.toggle('lefty', S.lefty); c.toggle('calm', S.reduceMotion); c.toggle('noflash', S.reduceFlash);
    root.dataset.subs = S.subs; audio?.setVolume?.(S.master, S.music); audio?.setGentle?.(S.scares === 'gentle'); hud.relayout();
  }
  function setSetting(k, v) { if (!(k in S) || S[k] === v) return; S = { ...S, [k]: v }; if (k === 'view') inp.setView(v); saveSettings(S); applySettings(); emit('settings', { ...S }); }

  const playing = () => !screens.name && !screens.over && !blocked && !talk.black;
  function sync() { inp.enable(playing() && !dead && lastSt !== 'scene' && lastSt !== 'held', lastSt === 'asleep'); if (!playing()) hud.release(); root.classList.toggle('busy', !playing()); hud.relayout(); }
  function act(k) {
    if (k === 'changed') { sync(); return; }
    if (k === 'view') { const v = inp.input.zoom < 0.7 ? 'third' : 'first'; if (S.view === v) inp.setView(v); setSetting('view', v); return; }
    if (k === 'pause') { sfx('ui_open'); screens.openOver('pause', party); }
    else if (k === 'wheel') talk.wheelOpen() ? talk.closeWheel() : talk.openWheel();
    else if (k === 'satchel') { sfx('ui_open'); screens.openOver('satchel', { items: hud.items, iconOf: id => icon(iconFor(id)) }); }
  }
  function onKey(code, down) {
    if ((code === 'KeyE' || code === 'Space') && !screens.over && !screens.name && hud.grab.key(down)) return true;
    if (code === 'KeyQ') { inp.input.back = down && playing(); return down; }
    if (!down) { if (code === 'KeyE') hud.keyUse(false); return false; }
    if (screens.over || screens.name) return screens.key(code);
    if (talk.wheelOpen()) { if (code === 'Escape' || code === 'KeyT') { talk.closeWheel(); return true; } return false; }
    if (!inp.enabled) return false;
    if (code === 'KeyE') { if (!eDown) { eDown = true; hud.keyUse(true); } return true; }
    if (code === 'Escape' || code === 'KeyP') { act('pause'); return true; }
    if (code === 'KeyT') { act('wheel'); return true; }
    if (code === 'KeyH') { emit('hint'); return true; }
    if (code === 'KeyB') { act('satchel'); return true; }
    return false;
  }
  let eDown = false; const eUp = e => { if (e.code === 'KeyE') eDown = false; }; addEventListener('keyup', eUp);

  let party = {};   // last known {code, url, solo}, for the pause sheet and the link
  const OVER = { pause: 1, settings: 1, leave: 1, chapters: 1, full_how: 1 }, NOTICE = { full: 1, noroom: 1, offline: 1, closed: 1, lost: 1 };
  /** Screens: title create join lobby loading hud credits. Sheets: pause settings leave wheel. Moments: card blackout wake. Trouble: connecting reconnecting hostchanged full noroom offline closed lost. */
  function show(screen, data = {}) {
    for (const k of ['code', 'url', 'solo']) if (data[k] !== undefined) party[k] = data[k];
    if (screen === 'title') { party = {}; talk.clear(); }
    if (screen === 'hud' || !screen) { const was = screens.name; screens.closeOver(); screens.go(null); if (was && root.classList.contains('tall') && !turned && matchMedia('(pointer: coarse)').matches) { turned = true; tip = true; } }
    else if (OVER[screen]) screens.openOver(screen, { ...party, ...data });
    else if (screen === 'invite') screens.share({ ...party, ...data });
    else if (screen === 'wheel') talk.openWheel();
    else if (screen === 'card') talk.titleCard(data);
    else if (screen === 'blackout') talk.blackout(data);
    else if (screen === 'wake') talk.wake(data);
    else if (screen === 'reconnecting') screens.openOver('notice', { ...data, kind: 'reconnecting' });
    else if (screen === 'hostchanged') { if (screens.over === 'notice') screens.closeOver(); if (!data.same) talk.toast(data.name ? `${nameOf(data)}'s phone is running the house now. Carry on.` : 'Another phone is running the house now. Carry on.', 'crown'); }
    else if (screen === 'connecting') screens.go('join', { busy: true, error: null, ...data });
    else if (NOTICE[screen]) { screens.closeOver(); screens.go('notice', { ...data, kind: screen }); }
    else { if (screen !== screens.name) screens.closeOver(); screens.go(screen, data); }
    sync();
  }
  /** Feed a sim event straight in. Returns true when the interface used it. */
  function event(ev) {
    switch (ev?.t) {
      case 'say': if (ev.k && ev.pid) hud.bubble(ev.pid, { say: ev.k }); else talk.say(ev); return true;
      case 'text': talk.text(ev); return true;
      case 'chat': hud.bubble(ev.pid ?? ev.who, { say: ev.k, at: ev.us ? { x: ev.x, y: ev.y, z: ev.z } : null }); return true;
      case 'emote': hud.bubble(ev.pid ?? ev.who, { emote: ev.k }); return true;
      case 'toast': talk.toast(ev); return true;
      case 'badge': talk.toast({ badge: true, text: ev.text || ev.name || String(ev.k).replace(/_/g, ' '), icon: ev.icon }); return true;
      default: return false;
    }
  }

  // ---- size
  function resize() {
    const w = root.clientWidth, hh = root.clientHeight; if (!w) return;
    const c = root.classList; c.toggle('tall', hh > w); c.toggle('short', hh <= 360 && w > hh); c.toggle('low', hh <= 400 && w > hh); c.toggle('big', Math.min(w, hh) >= 600); c.toggle('narrow', w < 380);
    hud.relayout();
  }
  root.addEventListener('scroll', () => { root.scrollLeft = root.scrollTop = 0; });
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null; ro?.observe(root); addEventListener('orientationchange', resize);
  document.fonts?.ready?.then(() => hud.relayout());
  const wakeAudio = () => { audio?.unlock?.(); removeEventListener('pointerup', wakeAudio, true); removeEventListener('keydown', wakeAudio, true); };
  addEventListener('pointerup', wakeAudio, true); addEventListener('keydown', wakeAudio, true);

  applySettings(); resize(); sync();
  const ui = {
    input: inp.input, on: bus.on, show, event,
    /** A catch or a jump scare has the whole picture: nothing sits on top of it. */
    /** the little ear glows while the microphone is on */
    listening: on => root.classList.toggle('mic', on),
    caught: on => root.classList.toggle('caught', on),
    say: (who, text, o) => talk.say(who, text, o), toast: (text, ico) => talk.toast(text, ico),
    hush: () => talk.hush(), bubble: (pid, o) => hud.bubble(pid, o),
    /** A puzzle panel is open: hide the controls, keep subtitles and toasts. */
    block(on) { on = !!on; if (on !== blocked) { blocked = on; root.classList.toggle('blocked', on); sync(); } },
    /** The title and lobby backdrop: front.view(dt) is a picture for render, front.ready() once the house is built. */
    front: screens.front,
    get settings() { return { ...S }; }, setSetting, setReport(f) { report = f; },
    get screen() { return screens.name || 'hud'; }, get sheet() { return screens.over; }, get mouse() { return inp.kbm; },
    update(view, dt = 1 / 60) {
      dt = Math.min(0.1, dt); screens.update(dt); talk.update(dt);
      const st = (typeof view?.me === 'object' ? view.me : view?.state?.players?.[view?.me])?.st || 'ok', b = !!talk.black;
      if (st !== lastSt || b !== wasBlack) { lastSt = st; wasBlack = b; sync(); }
      const sc = view?.state?.scene; if (tip && view?.state && !screens.name && (!sc || sc.free || sc.k === 'intro' && !sc.data?.wait && view.hostT - sc.t0 > 13)) { tip = false; if (root.classList.contains('tall')) talk.toast('Turn your phone sideways for a bigger view. Or do not. Both work.', 'rotate'); } // never before Wren's video, which is upright
      const me = typeof view?.me === 'object' ? view.me : view?.state?.players?.[view?.me];
      if (view?.state && !view.menu) inp.hunted(hunted(view.state, typeof view.me === 'object' ? view.me.pid : view.me));
      inp.update(dt, { winded: (me?.stam ?? 1) <= 0.02 });
      if (view?.state && !screens.name) hud.update(view, dt);
    },
    dispose() { dead = true; inp.dispose(); screens.dispose(); ro?.disconnect(); removeEventListener('keyup', eUp); removeEventListener('orientationchange', resize); removeEventListener('pointerup', wakeAudio, true); removeEventListener('keydown', wakeAudio, true); bus.clear(); root.remove(); },
  };
  let wasBlack = false;
  return ui;
}

/* Events, ui.on(name, fn); ui.on('*', (name, data) => ...) hears all.
   use {id}   hold {id,on}   slam {id} (the round thumb button)   mash {id}   breath {on}
   emote {k}  say {k}  hint {}  menu {open,sheet}  awake {}  settings {...all}  invite {url,code}
   create {}  join {code}  solo {}  continue {}  pick {char,name}  start {}  leave {}  title {}  retry {}  again {}            */
/* What the HUD reads, beyond TECH.md:
   doors (icon 'brace' or 'slam', core:door, core:key, chase:gate) share one plate over the thumb buttons, throw, crawl and hit are the round one, 'vault' turns JUMP into VAULT, 'wake' glows. prompt.p (0..1) is shared progress; for a brace it is strain, and past 0.55 the button says MASH.
   chase.gap in metres drives the red edge. me.stam, me.batt 0..1. me.noise in metres. me.breath 0..1 while hidden. stT is state.t when the status began (time spent also works).
   project() returns CSS px and behind:true for points behind the camera. Subtitles call audio.speak themselves (a line with no recording is a silent caption); main plays every other story sound, including the gasp on 'wake'. */
