// Boot: title, lobby, loading, one game at a time, credits. Everything heavy starts only when it is needed.
import { Vector3 } from 'three';
import { createUI } from './ui/index.js';
import { createAudio } from './audio/index.js';
import { createRender } from './render/index.js';
import { createActors } from './render/actors.js';
import { loadKids } from './render/characters/kids/index.js'; import { loadHush } from './render/characters/hush_cloth.js'; import { loadSuet } from './render/characters/suet_cloth.js'; import { loadNettle } from './render/characters/nettle_cloth.js'; import { loadPip } from './render/characters/pip_cloth.js';
import { createMenuScene } from './front/scene.js';
import { createCinema } from './render/cine/index.js';
import { thrifty } from './audio/score.js';
import { createGuard } from './guard.js';
import { createMic } from './audio/mic.js';
import { createReport } from './ui/report.js';
import { createPanels } from './ui/panels/index.js';
import { memory } from './ui/panels/badges.js';
import { CHAPTERS, chapterState } from './sim/chapters.js';
import { ACTS, NET } from './ui/text.js';
import { createGame, BUILD, line } from './game.js';
import { loadNights, loadCrash, endNight } from './nights.js';
import { canResume, resumeState } from './sim/resume.js';
import { genRoomCode, normalizeRoomCode } from './net/code.js';
import { OnlineTransport } from './net/transport.js';

const q = new URLSearchParams(location.search), canvas = document.getElementById('view');
let walls; const audio = createAudio({ after: Promise.race([new Promise(r => { walls = r; }), new Promise(r => setTimeout(r, 25000))]) }), ui = createUI(document.getElementById('ui'), { audio, chapters: CHAPTERS });
audio.loadVoices();
const testBrokers = location.hostname === '127.0.0.1' && q.get('brokers')?.split(','); // tests only
const QUALITY = { auto: 'auto', low: 0, medium: 1, high: 2 };
const guard = createGuard(undefined, BUILD); if (guard.light) thrifty();
let render = null, actors = null, cinema = null, panels = null, game = null, ready = false, mode = 'title', last = 0, room = null, solo = false, scene = null, lastAct = null, me = loadMe(), started = false, credits = null, wasChase = 0, lock = null;

function loadMe() { try { const m = JSON.parse(localStorage.getItem('hh.me')); if (m?.char) return m; } catch { /* first visit */ } return { char: ['milo', 'sage', 'dex', 'ivy'][Math.floor(Math.random() * 4)], name: '' }; }
function saveMe() { try { localStorage.setItem('hh.me', JSON.stringify(me)); } catch { /* private mode */ } }

// ---- the 3D world is built once, behind the title or the loading clock
let building = null, progress = 0; const boot = {}, breath = () => new Promise(r => setTimeout(r, 0)); // boot: when each part was done, for the phone report
// pictures of the puppets for the posters, taken by tools/photos.mjs and shipped with the game: taking them on the phone froze it for seconds
const photos = fetch('photos.json').then(r => r.ok ? r.json() : null).catch(() => null);
function build() {
  return building ||= (async () => {
    await new Promise(r => setTimeout(r, 30)); // let the screen paint first
    const { getWorld } = await import('./sim/index.js');
    guard.busy(true); guard.say('building the house'); render = createRender(canvas, { light: guard.light, idle: idle(), quality: q.has('q') ? +q.get('q') : guard.light ? 'auto' : QUALITY[ui.settings.quality] ?? 'auto', world: getWorld() });
    loadKids({ small: render.quality < 2, none: guard.light > 2 }); loadHush({ small: render.quality < 2, none: guard.light > 2 || q.get('hush') === 'old' }); loadSuet({ small: render.quality < 2, none: guard.light > 2 || q.get('suet') === 'old' }); loadNettle({ small: render.quality < 2, none: guard.light > 2 || q.get('nettle') === 'old' }); loadPip({ small: render.quality < 2, none: guard.light > 2 || q.get('pip') === 'old' }); // the four, the Hush's clothes, the cook's, the nanny's and Pip's, fetched while the house is being built. ?hush=old, ?suet=old, ?nettle=old: their earlier look, to compare
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (document.visibilityState === 'hidden') { lostHidden = true; return; } if (performance.now() - backAt > 10000) guard.lost(); again(); }); // phones take the picture from a page that is away, and often only say so once it is back: that is no crash
    canvas.addEventListener('webglcontextrestored', () => { if (lostHidden) again(); });
    render.onProgress(p => { progress = p; if (ui.screen === 'loading') ui.show('loading', { progress: p * 0.98 }); });
    boot.house = performance.now(); guard.say('pictures and light'); await render.ready; boot.light = performance.now(); walls(); guard.say('first drawing'); await render.warm(); boot.shaders = performance.now(); guard.say('building the people');
    actors = createActors(render, { onSfx: (k, o) => audio.sfx(k, { x: o?.x, y: o?.y, z: o?.z, lead: 0 }) }); render.world.onSfx = (k, o) => audio.sfx(k, o); await actors.ready; boot.people = performance.now();
    cinema = createCinema({ render, actors, audio, ui, line, send: i => game?.send(i), host: document.querySelector('.hh') || document.body }); createMenuScene(render); await breath(); render.update({ snap: true, state: {} }, 0.016); boot.first = performance.now();
    ready = true; progress = 1; ui.front.ready(await photos); if (mode === 'lobby' && ui.screen === 'lobby') ui.show('lobby', lobbyData());
  })().catch(e => { console.error(e); building = null; ui.show('closed', { title: 'The house would not open', text: 'This phone could not draw the 3D world. Close other tabs, then try again.' }); throw e; });
}

function leave() { mic.stop(); ui.listening(false); game?.leave(); game = null; panels?.close(); actors?.clear?.(); cinema?.close(); cinema?.screen.clear(); mode = 'title'; room = null; started = false; scene = null; lastAct = null; credits = null; ui.block(false); lock?.release?.().catch(() => {}); lock = null; if (location.hash) history.replaceState(null, '', location.pathname + location.search); }
// Phones allow no sound before a touch, so the first title waits for one (front/index.js), and the music gets going before the heavy building starts.
async function warm() { await ui.front.touched; for (let i = 0; i < 40 && (i < 5 || audio.stats().unlocked && !audio.score.playing()); i++) await new Promise(r => setTimeout(r, 100)); build().catch(() => {}); }
function title() { leave(); if (location.hash) history.replaceState(null, '', location.pathname + location.search); audio.music('title'); ui.show('title', { gate: !q.has('q') || q.has('gate'), nights: loadNights().filter(canResume).map(s => ({ id: s.id, act: s.state.act, solo: !!s.solo, at: s.at, code: s.room })) }); }
// who I am in this party: nobody, until the house has heard my tap
const mine = () => { const p = game?.state?.players[game.session.pid]; return p?.pick ? p.char : null; };
const picks = () => game?.state ? Object.values(game.state.players).map(p => p.st === 'away' ? '' : p.pick + p.char + p.name).join() : ''; let picked = '';
const lobbyData = () => ({ code: room, solo, status: game?.session.status, isHost: !!game?.session.isHost, roster: (game?.session.roster || []).map(e => { const p = game.state?.players[e.pid]; return { ...e, char: p?.pick ? p.char : null, name: p?.name || e.name, me: e.pid === game.session.pid, host: e.id === game.session.hostId }; }), char: mine(), busy: !ready, chapter: testing(), resumed: game?.state?.resumed ? game.state.act : resumed });
const testing = () => { const c = CHAPTERS.find(c => c.k === (game?.state?.settings?.chapter ?? chapter)); return c ? ACTS[c.act][0] : null; }; // a chapter from the test list, on every phone in the party
const url = () => location.origin + location.pathname + '#' + room;

// A new version can go live in the middle of a party. A friend who joins or reloads gets the host's version, so the two never mix.
const UNNAMED = 'mxzowmzr'; // the last version that did not tell its name
function sameBuild(b) {
  b ||= UNNAMED; let gone = null; try { gone = sessionStorage.getItem('hh.gone'); } catch { /* blocked */ }
  if (b === BUILD || b === gone || q.get('b') === b || !/^[a-z0-9]{6,12}$/.test(b)) return;
  saveMe(); const to = new URLSearchParams(location.search); to.set('b', b); const code = room; game?.leave(); location.replace(location.pathname + '?' + to + '#' + code);
}
function home() { if (!q.has('b')) return title(); leave(); q.delete('b'); const rest = q.toString(); location.replace(location.pathname + (rest ? '?' + rest : '')); } // back to the newest version

let lostHidden = false, backAt = -1e5; document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') backAt = performance.now(); });
function again() { game?.leave(); location.reload(); } // the picture is gone for good: open the page again, in the same party
let chapter = null, resumed = null; // the act a kept night goes on in
function start({ create = false, code = null, isSolo = false, resume = null, jump = null, from = null, bots = 0, again = null }) {
  leave(); solo = isSolo; room = isSolo ? null : code || genRoomCode(); mode = 'lobby'; picked = ''; chapter = jump; resumed = again; if (jump && jump !== 'a0' || again !== null) lastAct = -1; if (resume?.char) me.char = resume.char;
  history.replaceState(null, '', location.pathname + location.search + (isSolo ? '' : '#' + room));
  if (!code) build().catch(() => {}); // a friend joins first and builds after: a phone busy with the house hears nobody
  const R = { update() {}, shake: a => render?.shake(a), flash: () => render?.flash(), playScare: (k, o) => render?.playScare(k, o), snap: () => { snap = true; } };
  const A = { playScare: (k, e) => actors?.playScare(k, e), event: (e, s) => { actors?.event?.(e, s); render?.world?.event?.(e, s); }, hazards: (s, m) => actors?.hazards?.(s, m), isSoft: k => actors?.isSoft?.(k), ownsSound: k => actors?.ownsSound?.(k) };
  const P = { open: id => panels?.open(id), isOpen: () => panels?.isOpen?.(), event: (e, s) => panels?.event?.(e, s) };
  const g = game = createGame({ settings: q.has('explore') ? { explore: 1 } : { ...memory(), ...(jump ? { chapter: jump } : {}), ...(bots ? { bots } : {}) }, render: R, actors: A, ui, panels: P, audio, note: guard.note, me: { ...me, key: resume?.pid }, onBuild: sameBuild, room, create: create || isSolo, solo: isSolo, ...(testBrokers && !isSolo ? { transport: new OnlineTransport({ room, brokers: testBrokers, iceServers: [] }) } : {}), resume: resume?.state || from, gives: again !== null, onStatus: s => { if (game === g) status(s); }, onRoster: r => { if (game === g && mode === 'lobby' && ui.screen !== 'join' && !(ui.screen === 'create' && r.filter(e => e.on).length < 2)) ui.show('lobby', lobbyData()); } });
  if (isSolo) ui.show('lobby', lobbyData()); else if (create) ui.show('create', { code: room, url: url(), chapter: testing(), resumed }); else ui.show('connecting', { code: room });
}

// The page died while somebody was playing: put them back where they were, not at the menu. In a party the others may still be there, so the room is asked first. A place that kills the page every time is left alone.
let carried = false;
function carryOn(code = null) {
  const s = guard.left && guard.n < 4 && !carried && loadCrash(); if (!s || code && s.room !== code) return false;
  carried = true; start({ create: true, isSolo: !!s.solo, code: s.room, resume: s, jump: s.state.settings?.chapter || null }); setTimeout(() => ui.toast('This phone had to close the game. You are back where you were.', 'candle'), 1500); return true;
}
let was = null, ranBy = null, snap = false, caught = false;
const v3 = new Vector3();
function project(x, y, z) { const c = render.camera; v3.set(x, y, z).applyMatrix4(c.matrixWorldInverse); const behind = v3.z > -0.05; v3.applyMatrix4(c.projectionMatrix); return { x: (v3.x + 1) / 2 * (wide || canvas.clientWidth), y: (1 - v3.y) / 2 * (tall || canvas.clientHeight), behind }; }
function status(s) {
  if (s === 'noroom' && carryOn(room)) return;
  if (s === 'noroom') { ui.show('noroom', { code: room }); game?.leave(); game = null; mode = 'title'; }
  else if (s === 'full') { ui.show('full', { code: room }); game = null; mode = 'title'; }
  else if (s === 'migrating') { ranBy = game?.session.hostId; if (mode === 'play') ui.show('reconnecting'); }
  else if (s === 'client' || s === 'host') {
    build().catch(() => {});
    if (was === 'migrating' && mode === 'play') { const h = game?.session.roster.find(e => e.id === game.session.hostId); ui.show('hostchanged', h?.id === ranBy ? { same: 1 } : h && h.pid !== game.session.pid ? { name: h.name } : {}); }
    if (mode === 'lobby' && s === 'client') ui.show('lobby', lobbyData());
  }
  was = s;
}

ui.on('create', () => start({ create: true }));
ui.on('join', ({ code }) => start({ code: normalizeRoomCode(code) }));
ui.on('solo', () => start({ isSolo: true }));
ui.on('resume', async ({ id }) => {
  const s = loadNights().find(n => n.id === id); if (!s) return title();
  try { const from = await resumeState(s, BUILD); if (s.char) me.char = s.char; start({ create: true, isSolo: !!s.solo, code: s.room, from, again: from.act }); game.send({ t: 'char', k: me.char, name: me.name }); /* the one who goes on is who they were */ } catch (e) { console.error(e); ui.toast('That night would not open again. Start a new game.', 'warn'); }
});
ui.on('pick', ({ char, name }) => { me = { char, name }; saveMe(); game?.send({ t: 'char', k: char, name }); });
ui.on('chapter', async ({ k, solo, bots = 0 }) => { try { const from = await chapterState(k, memory()); if (from) from.settings.bots = bots; start({ create: true, isSolo: solo, jump: k, from, bots }); } catch (e) { console.error(e); ui.toast('That chapter would not open. Try it once more.', 'warn'); } });
ui.on('start', () => { game?.send({ t: 'ready', on: true }); game?.send({ t: 'start' }); game?.session.claim(); game?.session.flush(); });
ui.on('leave', home); ui.on('title', home); ui.on('again', home); ui.on('retry', () => { const c = room || normalizeRoomCode(location.hash.slice(1)); c ? start({ code: c }) : title(); });
ui.on('use', ({ id }) => game?.press(id)); ui.on('hold', ({ id, on, hand }) => on ? game?.press(id, hand) : game?.release(id));
ui.on('slam', ({ id, aim }) => game?.press(id, undefined, aim)); ui.on('brace', ({ id, on }) => on ? game?.press(id) : game?.release(id)); ui.on('mash', ({ id }) => game?.send({ t: 'mash', id }));
ui.on('breath', ({ on }) => game?.send({ t: 'breath', on })); ui.on('emote', ({ k }) => game?.send({ t: 'emote', k })); ui.on('say', ({ k }) => game?.send({ t: 'say', k })); ui.on('hint', () => game?.send({ t: 'hint' }));
const mic = createMic({ gameLevel: () => audio.level?.() ?? -100, onState: s => {
  ui.listening(s === 'listening'); if (s === 'listening') ui.toast('Real voice is on. Stay quiet for three seconds while it learns the room.', 'ear');
  if (s === 'refused') { ui.setSetting('realVoice', false); ui.toast('No microphone, so real voice is off. The game plays as before.', 'ear'); }
} });
ui.on('settings', s => { if (mode === 'play') s.realVoice ? mic.start() : (mic.stop(), ui.listening(false)); });
ui.on('settings', s => { if (render && QUALITY[s.quality] !== undefined && s.quality !== 'auto') render.setQuality(QUALITY[s.quality]); });

async function enter() { // the host opened the door
  mode = 'loading'; ui.show('loading', { progress }); try { await build(); } catch { return; }
  // the house is dark: the flashlight starts on
  if (mode !== 'loading') return; panels ||= createPanels(document.querySelector('.hh') || document.body, { send: i => game?.send(i), audio, ui }); ui.show('hud'); ui.input.torch = true; mode = 'play'; started = true;
  if (ui.settings.realVoice) mic.start();
  try { lock = await navigator.wakeLock?.request('screen'); } catch { /* not allowed */ }
}

// how fast this phone shows pictures when there is nothing to draw: 30 a second in Low Power Mode
const rests = [], idle = () => rests.length > 20 ? rests.sort((a, b) => a - b)[rests.length >> 1] : 16.7;
let asked = null;
function frame(t) {
  if (mode === 'lobby' && game && asked !== game && game.session?.unanswered) { asked = game; ui.show('connecting', { busy: false, error: NET.slow }); } // most likely a typing mistake: say so early, and go on knocking
  requestAnimationFrame(frame); const began = performance.now(), dt = Math.min(0.1, (t - last) / 1000 || 0.016); if (!building && last && rests.length < 240 && !document.hidden) rests.push(t - last); last = t;
  let view = null;
  if (game) {
    if (mode === 'lobby' && game.state && !game.state.lobby) enter();
    else if (mode === 'lobby' && ui.screen === 'lobby' && picks() !== picked) { picked = picks(); ui.show('lobby', lobbyData()); } // somebody chose, on any phone
    if (mode === 'play') {
      view = game.update(dt, { mic: mic.update(dt), micOn: mic.ready });
      if (view) {
        const s = view.state, p = s.players[view.me];
        view.project = (x, y, z) => project(x, y, z); view.snap = snap; snap = false; view.chase = s.chase?.ph === 'run' ? s.chase : null;
        ui.block(!!panels.isOpen()); panels.update(view); view.focus = panels.focus?.() || null;
        if (s.act !== lastAct) { if (lastAct !== null) ui.show('card', { act: s.act }); lastAct = s.act; }
        if (p.st !== wasSt && !(p.st === 'waking' && actors.wakeHeld?.(view))) { if (p.st === 'waking') { ui.show('wake', { deaths: p.deaths }); audio.sfx('blanket'); } wasSt = p.st; }
        if ((s.scene?.k === 'credits' || s.step === 'credits') && !credits) { credits = true; if (!s.settings.chapter) endNight(s); ui.show('credits', { minutes: s.t / 60, deaths: Object.values(s.players).reduce((n, q) => n + (q.deaths || 0), 0), keepsakes: s.flags.keepsakes?.length || 0, awards: s.flags.awards || [] }); }
      }
    }
  }
  if (render && (canvas.clientWidth !== wide || canvas.clientHeight !== tall)) { wide = canvas.clientWidth; tall = canvas.clientHeight; render.resize(); } // asked every frame: iPhones do not always say when they have been turned
  if (render && ready && !view) { view = ui.front.view(dt); if (view?.flash) render.flash(); menu = !!view; } else if (menu) { menu = false; actors.clear?.(); }
  if (render && ready && view) { const v = view.menu ? view : cinema.update(view, dt); actors.update(v, dt, render.camera, render.visibleRooms); v.fade = Math.max(v.fade || 0, actors.blackout || 0); render.update(v, dt); const b = !!actors.busy; if (b !== caught) ui.caught(caught = b); } // a cutscene swaps in its own cast and camera
  if (ready) { const s = mode === 'play' && game?.state; guard.say(s ? `${s.step}${s.chase ? ' chase' : ''}${s.boss ? ' boss' : ''}${s.scene ? ' scene ' + s.scene.k : ''} in ${s.players[game.session.pid]?.room || '?'}` : mode); }
  ui.update(view && !view.menu ? view : {}, dt); pic += (Math.min(1000, t - lastPic) - pic) * 0.05; report.frame((t - lastPic) / 1000, performance.now() - began); lastPic = t;
}
// Nothing about speed is ever drawn over the game. The numbers wait in Settings, behind "Copy phone report".
guard.holds = () => { if (!render || !ready) return ''; const m = render.renderer.info, q = render.stats(); return `held ${m.memory.textures} pictures ${m.memory.geometries} shapes ${m.programs.length} programs ${Math.round(audio.held() / 1e6)} MB sound, ${q.draws} draws${render.slim ? ', packed' : ''}, ${pic.toFixed(0)} ms a picture`; };
const report = createReport(() => ready ? render : null, boot, guard); let lastPic = 0, pic = 16; ui.setReport(report.text);
let wasSt = 'ok', menu = false, wide = 0, tall = 0;
document.addEventListener('visibilitychange', async () => { if (document.visibilityState === 'visible' && mode === 'play') { audio.unlock?.(); try { lock = await navigator.wakeLock?.request('screen'); } catch { /* fine */ } } });
// snagged by a hedge: any tap tears at it
document.addEventListener('pointerdown', () => { if (mode === 'play' && game?.state?.players[game.session.pid]?.snag > 0) { const p = game.prompts.find(r => /tear/i.test(r.label)); if (p) game.press(p.id); } }, true);
for (const e of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(e, x => x.preventDefault());

const invited = normalizeRoomCode(location.hash.slice(1));
if (invited) { start({ code: invited }); if (guard.left) setTimeout(() => ui.toast('This phone had to close the game. Taking you back to your friends.', 'candle'), 1500); } else if (!carryOn()) { title(); warm(); }
requestAnimationFrame(frame);
window.__hh = { build: BUILD, guard, get game() { return game; }, get render() { return render; }, get cinema() { return cinema; }, get mode() { return mode; }, get ready() { return ready; }, boot, ui, audio, start };
