// Interface viewer: createUI over a dark room with a made-up view. window.demo(name) sets a state, window.DEMOS lists them.
//   node tools/page.mjs src/render/dev/ui.js .shots/ui.png --size 844x390 --eval "demo('chase')"
import css from '../../style.css' with { type: 'text' };
import css2 from '../../front/front.css' with { type: 'text' };
import f4 from '../../../public/fonts/anton-latin-400-normal.woff2' with { type: 'bytes' };
import f5 from '../../../public/fonts/covered-by-your-grace-latin-400-normal.woff2' with { type: 'bytes' };
import f6 from '../../../public/fonts/special-elite-subset-400.woff2' with { type: 'bytes' };
import f1 from '../../../public/fonts/federo-latin-400-normal.woff2' with { type: 'bytes' };
import f2 from '../../../public/fonts/alegreya-sans-latin-500-normal.woff2' with { type: 'bytes' };
import f3 from '../../../public/fonts/alegreya-sans-latin-800-normal.woff2' with { type: 'bytes' };
import { createUI } from '../../ui/index.js';

for (const [fam, w, b] of [['Federo', '400', f1], ['Alegreya Sans', '500', f2], ['Alegreya Sans', '800', f3], ['Anton', '400', f4], ['Covered By Your Grace', '400', f5], ['Special Elite', '400', f6]]) { const f = new FontFace(fam, b, { weight: w }); document.fonts.add(f); f.load(); }
document.head.append(Object.assign(document.createElement('style'), { textContent: (css + css2).replace(/@font-face\{[^}]*\}/g, '') }));
const app = document.createElement('div'); app.id = 'app'; const cv = document.createElement('canvas'); cv.id = 'view'; const host = document.createElement('div'); host.id = 'ui'; app.append(cv, host); document.body.append(app);

// ---- a hallway, near enough
function room() {
  const w = cv.width = innerWidth, h = cv.height = innerHeight, g = cv.getContext('2d'), X = w / 2, Y = h * 0.44, u = Math.max(w, h * 1.4) / 2;
  if (window.BG) { const i = window.BG, k = Math.max(w / i.width, h / i.height); g.drawImage(i, (w - i.width * k) / 2, (h - i.height * k) / 2, i.width * k, i.height * k); return; }
  g.fillStyle = '#0b0d14'; g.fillRect(0, 0, w, h);
  const q = (a, b, c, d, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.fill(); };
  const n = 0.13; const P = (sx, sy, k) => [X + sx * u * k, Y + sy * u * 0.62 * k];
  for (let i = 9; i >= 0; i--) { const a = n + (1.3 - n) * ((i + 1) / 10) ** 2.4, b = n + (1.3 - n) * (i / 10) ** 2.4, l = 0.22 + 0.7 * (i % 3 === 1), c = (r, gg, bb) => `rgb(${r * l | 0},${gg * l | 0},${bb * l | 0})`;
    q(P(-1, -1, a), P(-1, -1, b), P(-1, 1, b), P(-1, 1, a), c(96, 26, 26)); q(P(1, -1, a), P(1, -1, b), P(1, 1, b), P(1, 1, a), c(84, 22, 24)); q(P(-1, 1, a), P(1, 1, a), P(1, 1, b), P(-1, 1, b), c(70, 42, 26)); q(P(-0.4, 1, a), P(0.4, 1, a), P(0.4, 1, b), P(-0.4, 1, b), c(130, 24, 30)); q(P(-1, -1, a), P(1, -1, a), P(1, -1, b), P(-1, -1, b), c(48, 40, 34)); }
  g.fillStyle = '#2a1a10'; g.fillRect(...P(-1, -1, n), 2 * u * n, 1.24 * u * n);
  for (const s of [-1, 1]) for (const k of [0.3, 0.75]) { const [x, y] = P(s, -0.35, k), r = g.createRadialGradient(x, y, 1, x, y, 150 * k); r.addColorStop(0, 'rgba(255,200,110,.85)'); r.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }
}

const audio = { log: [], speak: l => { audio.log.push([l.who, l.text]); return Math.min(7.5, l.text.length * 0.045 + 0.3); }, sfx: k => audio.log.push(k), unlock() { audio.unlocked = true; }, setVolume() {}, setGentle() {} };
let ui, view, last = performance.now(), frozen = false;
const events = window.EVENTS = [];
const P = (slot, char, name, x, z, o = {}) => ({ slot, char, name, x, y: 0, z, yaw: 0, pitch: 0, st: 'ok', stT: 0, stam: 1, batt: 0.8, noise: 0, torch: 0, hold: null, emote: null, ...o });
function project(x, y, z) {
  const me = view.state.players.a, { yaw, pitch } = ui.input, W = innerWidth, H = innerHeight, back = 3.2;
  const f = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], r = [Math.cos(yaw), 0, -Math.sin(yaw)], up = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const c = [me.x - f[0] * back, me.y + 1.65 - f[1] * back, me.z - f[2] * back], d = [x - c[0], y - c[1], z - c[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const k = dot(d, f), t = Math.tan((W < H ? 78 : 62) * Math.PI / 360); return { x: W / 2 + dot(d, r) / Math.max(0.05, k) / t * H / 2, y: H / 2 - dot(d, up) / Math.max(0.05, k) / t * H / 2, behind: k < 0.1 };
}
const state = () => ({ t: 100, act: 1, objective: { id: 'a1_cards', text: 'Set the table as the portrait shows.' }, flags: {}, satchel: [], chase: null,
  players: { a: P(0, 'milo', 'Milo', 0, 8), b: P(1, 'sage', 'Sage', 1.6, 4.5), c: P(2, 'dex', 'Loud Dex', -2, 3), d: P(3, 'ivy', 'Ivy', 9, 12) } });
const only = n => { for (const k of ['b', 'c', 'd'].slice(n)) delete view.state.players[k]; };
const PR = { card: { id: 'pc_1', x: -0.8, y: 1, z: 4, label: 'Take the card', icon: 'card', hold: 0 }, piano: { id: 'pa_piano', x: 1.5, y: 1.1, z: 3.6, label: 'Play the piano', icon: 'music', hold: 0 }, valve: { pri: 2, id: 'ce_valve', x: 0.3, y: 1.4, z: 3.8, label: 'Hold the valve', icon: 'crank', hold: 4 }, wake: { id: 'wake_b', x: 0.6, y: 0.5, z: 5, label: 'WAKE SAGE', icon: 'wake', hold: 3 } };
const ITEMS = ['kitchen_key', 'place_card_1', 'place_card_2', 'place_card_3', 'sheet_a', 'sheet_b', 'fuse_1'];
const NIGHTS = [{ id: '1', act: 3, solo: false, at: 1.7665e12 }, { id: '2', act: 5, solo: true, at: 1.7664e12 }, { id: '3', act: 7, solo: false, at: 1.7663e12 }];
const ROSTER = [{ pid: 'a', slot: 0, char: 'milo', name: 'Milo', me: true, host: true, on: true }, { pid: 'b', slot: 1, char: 'sage', name: 'Professor Sage', on: true }, { pid: 'c', slot: 2, char: 'dex', name: 'Suspicious Dex', on: true, conn: 'relay' }, { pid: 'd', slot: 3, char: 'ivy', name: 'Ivy', on: true }];
const LONG = 'I laughed when she went in. I keep hearing it. Also, does anybody else think the wallpaper is looking at us?';
const settle = () => { step(3.2); };                    // let the objective announcement finish
const hud = f => () => { ui.show('hud'); view.state.satchel = ITEMS.slice(0, 5); settle(); f?.(); };
const chase = gap => { view.state.objective = { id: 'run', text: 'RUN. The kitchen door!' }; view.state.chase = { id: 'c1', leg: 2, gap }; view.state.players.a.stam = 0.35; view.state.players.a.noise = 14; };

const hush = (z, o = {}) => ({ kind: 'hush', _roam: 1, vis: 1, mode: 'glide', x: 0, y: 0, z, yaw: 0, ...o });
const earAs = (me, foe, o = {}) => () => { Object.assign(view.state.players.a, { room: 'foyer', anim: me.sneak ? 'sneak' : 'walk' }, me); if (foe) view.state.foes = { hush: foe }; Object.assign(view.state, o); step(0.5); if (me.heardNow) { view.state.players.a.heard = { k: 'hush', t: view.state.t }; step(0.25); } };
const D = {
  ear_still: hud(earAs({ noise: 0 })), ear_sneak: hud(earAs({ noise: 0, sneak: 1 })), ear_walk: hud(earAs({ noise: 5 })), ear_run: hud(earAs({ noise: 14 })), ear_near: hud(earAs({ noise: 5 }, hush(11, { mode: 'listen', sus: { a: 0.55 } }))), ear_heard: hud(earAs({ noise: 5, heardNow: 1 }, hush(11, { sus: { a: 1 } }))),
  ear_learn: hud(earAs({ noise: 5 }, null, { ears: { ph: 'try', ok: {}, she: { ...hush(10.6), wall: 1, sus: { a: 0.3 } } } })), ear_learnt: hud(earAs({ noise: 0, sneak: 1 }, null, { ears: { ph: 'try', ok: { a: 1.6 }, she: { ...hush(10.6), wall: 1, sus: {} } } })), ear_first: () => { ui.show('hud'); settle(); earAs({ noise: 5 }, null, { ears: { ph: 'say', ok: {}, she: { ...hush(10.6), wall: 1, sus: { a: 0.6 } } } })(); },
  title_gate: () => ui.show('title', { gate: true }), title: () => ui.show('title'), title_resume: () => ui.show('title', { nights: NIGHTS.slice(0, 1) }), title_new: () => { ui.show('title', { nights: NIGHTS }); [...document.querySelectorAll('.menu button')].find(b => /New game/.test(b.textContent)).click(); }, nights: () => { ui.show('title', { nights: NIGHTS }); ui.show('nights', { nights: NIGHTS }); },
  join: () => ui.show('join', { code: 'BR' }), join_busy: () => ui.show('connecting', { code: 'BRKT' }), join_error: () => ui.show('join', { code: 'BRKT', error: 'Nobody answered at BRKT. Check the letters.' }),
  create_wait: () => ui.show('create', {}), create: () => ui.show('create', { code: 'BRKT', url: 'https://example.test/#BRKT' }),
  lobby: () => ui.show('lobby', { code: 'BRKT', isHost: true, char: 'milo', status: 'host', roster: ROSTER.slice(0, 1) }), lobby_full: () => ui.show('lobby', { code: 'BRKT', isHost: true, char: 'milo', status: 'host', roster: ROSTER }),
  lobby_pick: () => ui.show('lobby', { code: 'BRKT', isHost: true, char: null, status: 'host', roster: ROSTER.map((p, i) => i === 1 || i === 3 ? p : { ...p, char: null, name: '' }) }),
  lobby_guest: () => ui.show('lobby', { code: 'BRKT', isHost: false, char: 'sage', status: 'client', roster: ROSTER.slice(0, 2).map(p => ({ ...p, me: p.pid === 'b' })) }), lobby_solo: () => ui.show('lobby', { solo: true, char: 'dex', roster: [] }),
  loading: () => { ui.show('loading', { progress: 0.1 }); ui.show('loading', { progress: 0.62 }); step(1.5); },
  hud: hud(), hud_quiet: () => { ui.show('hud'); only(0); view.state.objective = null; step(0.1); }, announce: () => { ui.show('hud'); step(1.2); }, announce_long: () => { view.state.objective = { id: 'x', text: 'Find the dancer with no reflection. Light him together.' }; ui.show('hud'); step(1.2); }, hud_long: () => { view.state.objective = { id: 'x', text: "Shelve the humming books in the family's order. Quietly, please." }; ui.show('hud'); settle(); },
  prompts: hud(() => { view.prompts = [PR.card, PR.piano, PR.valve]; }), prompts_corner: hud(() => { view.prompts = [{ ...PR.card, x: 3.1, y: -0.1, z: 5.6 }, { ...PR.piano, x: 2.6, y: 0.2, z: 5.6 }, { ...PR.valve, x: -3, y: 0, z: 5.6 }]; }),
  holding: hud(() => { view.prompts = [PR.valve]; view.state.players.a.hold = { id: 'ce_valve', t: 2.4 }; }),
  friend_down: hud(() => { Object.assign(view.state.players.d, { st: 'asleep', stT: 92 }); Object.assign(view.state.players.b, { st: 'hidden' }); Object.assign(view.state.players.c, { st: 'away' }); }), friend_wake: hud(() => { Object.assign(view.state.players.b, { st: 'asleep', stT: 88, x: 0.6, z: 5 }); view.prompts = [PR.wake]; }),
  chase: hud(() => chase(7)), chase_close: hud(() => { chase(1.2); ui.say('voice', 'Run, children! Not the front door. Never the front door.'); step(9); ui.say('voice', 'Run, children! Not the front door. Never the front door.'); step(2.6); }),
  brace: hud(() => { chase(3); view.prompts = [{ id: 'd_parlor', x: 0, y: 1, z: 7, label: 'Brace', icon: 'brace', p: 0.2 }]; }), mash: hud(() => { chase(1); view.prompts = [{ id: 'd_parlor', x: 0, y: 1, z: 7, label: 'Brace', icon: 'brace', p: 0.8 }, PR.card]; ui.say('dex', 'For the record, that scream was the house.'); step(3); }), slam: hud(() => { chase(6); view.prompts = [{ id: 'd_parlor', x: 0, y: 1, z: 7, label: 'Slam the door', icon: 'slam' }]; }),
  vault: hud(() => { chase(5); view.prompts = [{ id: 'va_sofa', x: 0, y: 1, z: 6, label: 'Vault', icon: 'vault' }]; }), hidden: hud(() => { view.state.players.a.st = 'hidden'; view.state.players.a.breath = 0.6; view.prompts = [{ id: 'unhide', x: 0, y: 1.2, z: 7, label: 'Climb out', icon: 'hide', hold: 0 }]; }),
  subtitle: hud(() => { ui.say('milo', LONG); step(6); }), subtitle_prompts: hud(() => { ui.say('milo', LONG); step(6); view.prompts = [PR.card, PR.piano, PR.valve]; view.state.players.a.noise = 5; }), subtitle_typing: hud(() => { ui.say('wren', 'Took you long enough. No hugging. Okay, one.'); step(1); }),
  toasts: hud(() => { ui.toast('Roadie has the key. Roadie knows he has the key.', 'paw'); ui.event({ t: 'badge', k: 'clean_plate', text: 'Clean Plate' }); }),
  bubbles: hud(() => { ui.bubble('b', { say: 'behind' }); ui.bubble('c', { emote: 'dance' }); ui.bubble('a', { say: 'quiet' }); step(0.2); }), wheel: hud(() => ui.show('wheel')),
  asleep: hud(() => { Object.assign(view.state.players.a, { st: 'asleep', stT: 93 }); step(1.4); }), asleep_solo: hud(() => { only(0); Object.assign(view.state.players.a, { st: 'asleep', stT: 96 }); step(1.4); }),
  scene: hud(() => { view.state.players.a.st = 'scene'; ui.say('pip', 'Papa says morning is when I go away. I think morning is just morning.'); step(2); }), panel: hud(() => { ui.block(true); ui.say('sage', 'Left page first. The star comes twice.'); step(1.4); }),
  grab: hud(() => { chase(0.5); Object.assign(view.state.players.a, { st: 'grabbed', grab: { by: 'hush', n: 1, t: 0.5, slip: 0.45, eff: 0.6, left: 1, alone: 0 } }); }), grab_last: hud(() => { chase(0.5); Object.assign(view.state.players.a, { st: 'grabbed', grab: { by: 'hush', n: 2, t: 1.5, slip: 0.2, eff: 0.6, left: 0.6, alone: 0 } }); }), grab_friend: hud(() => { chase(3); Object.assign(view.state.players.b, { st: 'grabbed', x: 0, z: 6, grab: { by: 'hush', n: 2, t: 1, slip: 0.2, eff: 0.5, left: 0.7 } }); view.prompts = [{ id: 'grab:knock', x: 0, y: 1.3, z: 6, label: 'Knock her off', icon: 'hit', hold: 0 }]; }),
  down: hud(() => { chase(6); Object.assign(view.state.players.a, { st: 'asleep', stT: 24 }); step(1.4); }), down_up: hud(() => { chase(6); Object.assign(view.state.players.a, { st: 'asleep', stT: 18, up: 1, upBy: 'b' }); step(1.4); }), friend_downed: hud(() => { chase(6); Object.assign(view.state.players.d, { st: 'asleep', stT: 21 }); }),
  heave: hud(() => { chase(6); Object.assign(view.state.players.b, { st: 'asleep', stT: 21, x: 0.6, z: 5 }); view.prompts = [{ id: 'core:wake:b', x: 0.6, y: 0.7, z: 5, label: 'Get them up', icon: 'wake', hold: 3.2 }]; }),
  blackout: hud(() => ui.show('blackout', { text: 'She caught you.' })), waking: hud(() => { ui.show('wake', { deaths: 7 }); frozen = true; setTimeout(() => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = 2650; } }, 60); }), waking_first: hud(() => { ui.show('wake', { deaths: 1 }); }),
  card: hud(() => { ui.show('card', { act: 1 }); }), card_end: hud(() => { view.state.act = 7; ui.show('card', { act: 7 }); }),
  pause: hud(() => { ui.show('pause', { code: 'BRKT' }); }), pause_solo: hud(() => ui.show('pause', { solo: true })), settings: hud(() => ui.show('settings')), full_how: () => { ui.show('title'); ui.show('full_how'); }, full_code: hud(() => ui.show('full_how', { code: 'BRKT' })), chapters: hud(() => ui.show('chapters')), chapters_title: () => { ui.show('title'); ui.show('chapters'); }, leave: hud(() => ui.show('leave')), satchel: hud(() => { view.state.satchel = ITEMS; step(0.1); document.querySelector('.hh-bag').click(); }),
  reconnecting: hud(() => ui.show('reconnecting')), hostchanged: hud(() => ui.show('hostchanged', { name: 'Sage' })), full: () => ui.show('full'), noroom: () => ui.show('noroom', { code: 'BRKT' }), offline: () => ui.show('offline'), closed: () => ui.show('closed'), lost: () => ui.show('lost'),
  credits: () => ui.show('credits', { minutes: 47, deaths: 11, keepsakes: 7, awards: [{ char: 'milo', name: 'Milo', title: 'Loudest', line: 'Heard in three counties.' }, { char: 'ivy', name: 'Ivy', title: 'Most Naps', line: 'Very well rested.' }, { char: 'dex', name: 'Loud Dex', title: 'Bravest', line: 'Stood directly behind someone else.' }, { char: 'sage', name: 'Sage', title: "Dog's Favourite", line: 'The dog has asked us to say this.' }, { char: 'dex', name: 'Loud Dex', title: 'Pinfall Champion', line: 'Took the stairs in one go.' }] }),
  lefty: hud(() => { ui.setSetting('lefty', true); view.prompts = [PR.card, PR.piano]; view.state.players.b.st = 'asleep'; view.state.players.b.stT = 90; }), big_subs: hud(() => { ui.setSetting('subs', 'l'); ui.say('milo', LONG); step(6); view.prompts = [PR.card, PR.piano, PR.valve]; }), keyboard: hud(() => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' })); view.prompts = [PR.valve, PR.card]; }),
  everything: hud(() => { chase(4); view.state.satchel = [...ITEMS, 'doll_1', 'cylinder_1']; view.prompts = [PR.card, PR.piano, PR.valve, { id: 'd_x', icon: 'brace', label: 'Brace', p: 0.3, x: 0, y: 1, z: 7 }]; Object.assign(view.state.players.d, { st: 'asleep', stT: 92 }); Object.assign(view.state.players.b, { x: -12, z: 14 }); ui.say('milo', LONG); step(6); ui.toast('Pancake physics discovered. Nobody was hurt.', 'seal'); ui.bubble('c', { say: 'behind' }); step(0.2); }),
};
function step(s) { while (s > 0) { view.state.t += 0; ui.update(view, Math.min(0.05, s)); s -= 0.05; } }
function reset() {
  frozen = false; ui?.dispose(); try { localStorage.removeItem('hh-settings'); } catch { /* about:blank */ }
  view = { state: state(), me: 'a', prompts: [], project, fear: 0, hostT: 0, quality: 1 };
  ui = window.ui = createUI(host, { audio, chapters: [0, 1, 2, 3, 4, 5, 6, 7].map(act => ({ k: 'act' + act, act })) }); view.input = ui.input; window.view = view; events.length = 0; ui.on('*', (k, d) => events.push([k, JSON.parse(JSON.stringify(d))]));
  if (window.INSETS) insets(...window.INSETS);
}
const insets = window.insets = (l, t, r, b) => { window.INSETS = [l, t, r, b]; const s = document.querySelector('.hh').style; s.setProperty('--sl', l + 'px'); s.setProperty('--st', t + 'px'); s.setProperty('--sr', r + 'px'); s.setProperty('--sb', b + 'px'); ui?.setSetting('music', 0.71); ui?.setSetting('music', 0.7); };
window.demo = name => { reset(); room(); D[name](); step(0.4); return undefined; };
window.DEMOS = Object.keys(D); window.step = step; window.project = project;
addEventListener('resize', room);
(function loop(t) { const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; if (ui && !frozen && !window.PAUSED) ui.update(view, dt); requestAnimationFrame(loop); })(last);
Promise.all([...document.fonts].map(f => f.loaded)).then(() => { demo('hud'); window.READY = true; });
