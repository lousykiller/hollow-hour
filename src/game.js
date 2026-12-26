// One running game on one phone: takes input, moves you, feeds the host, and hands a smoothed picture to render, sound and UI.
import { SMALL_HOW } from './shared/powers.js';
import { createPresence } from './audio/presence.js';
import { createVoice } from './audio/voice.js';
import { createSession } from './net/session.js';
import { OnlineTransport } from './net/transport.js';
import { createInterp } from './net/interp.js';
import { createSim, getWorld, getPrompts } from './sim/index.js'; import { withBots } from '../tests/play/crew_web.js';
import { createMover } from './shared/mover.js';
import { ANCHORS } from './shared/anchors.js';
import { MACHINE } from './shared/film.js';
import { peril, hunted, calm } from './shared/peril.js';
import { SCRIPT, SPEAKERS } from './shared/script.js';
import * as TEXT from './shared/text/index.js';
import { keepNight } from './nights.js';

/** Which version of the game this is. Everyone in a party plays the host's version: tools/deploy.sh keeps the last few. */
export const BUILD = typeof __BUILD__ === 'string' ? __BUILD__ : 'dev';
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

/** Looks a line up: story script first, then puzzle text, then the id itself. */
export function line(id, ev = {}) {
  const e = SCRIPT[id] || TEXT.get(id); const raw = e?.text ?? (ev.text || ''), v = Array.isArray(raw) ? (ev.r || 0) % raw.length : 0, text = Array.isArray(raw) ? raw[v] : raw;
  const vars = ev.vars || {}; const who = ev.who || e?.who || 'house';
  return { id, v, who, now: ev.now, char: ev.char, name: SPEAKERS[who] ?? '', dur: e?.dur, tag: e?.tag, text: text.replace(/\{(\w+)\}/g, (_, k) => { const v = vars[k]; return typeof v === 'number' ? NUM[v] ?? String(v) : v ?? ''; }), missing: !e };
}

const leads = id => id === 'cases:hand' || id === 'cases:hand2';   // nobody runs with her
export function createGame({ render, actors, ui, panels, audio, me, room = null, create = false, solo = false, resume = null, gives = false, transport: given, settings = {}, onStatus, onRoster, onBuild, note = () => {} }) {
  let mover = createMover(me.char); const world = getWorld(), interp = createInterp();
  let state = null, tpN = -1, prompts = [], heldId = null, lastHeard = -1, closed = false, fear = 0, halo = 0, saveT = 0, stepAcc = 0, myNoise = 0, charNow = me.char, hitT = {}, others = {}, voAct = null, stuckT = 0;
  const transport = given !== undefined ? given : solo ? null : new OnlineTransport({ room });
  const session = createSession({ transport, me, create: create || solo, gives,
    createHostSim: s => { const sim = createSim({ seed: (Math.random() * 2 ** 32) >>> 0, state: s || resume, settings: { lobby: 1, ...settings } }); game.sim = withBots(sim); return sim; },
    onState: s => { state = s; if (s.t !== lastHeard) { lastHeard = s.t; interp.pushState(s, performance.now()); } }, onEvent: e => onEvent(e), onRoster, onStatus, build: BUILD, onBuild,
    silence: s => s?.lobby || (s?.stepT ?? 99) < 25 ? 12000 : 4000 }); // phones stall while the house loads: be patient then
  const mine = () => state?.players[session.pid];
  const gentle = () => ui.settings?.scares === 'gentle';
  const voice = createVoice(i => session.sendIntent(i)); let told = false, taught = false;
  const send = i => { if (i.t === 'breath') voice.button(i.on); session.sendIntent(i); };

  function onEvent(e) {
    note(e.t === 'say' || e.t === 'toast' || e.t === 'text' ? e.id : e.k ? `${e.t}:${e.k}` : e.t);
    switch (e.t) {
      case 'say': { const sp = state?.players[e.who]; const l = line(e.id, sp ? { ...e, who: sp.char, char: sp.char } : e); if (sp) l.name = (sp.name || '').trim() || SPEAKERS[sp.char]; if ((l.who === 'wren' && state && !state.flags.wren_found && state.act < 4 && !/mimic/.test(e.id)) || (l.who === 'pip' && state?.act === 1)) l.radio = 1; /* over the walkie: nobody has met them yet */ if (e.now) l.now = 1; if (e.us) l.at = { x: e.x, y: e.y, z: e.z }; ui.say(l); break; }
      case 'sfx': audio.sfx(e.k, { x: e.x, y: e.y, z: e.z, vol: e.vol, rate: e.rate, occluded: behind(e) }); break;
      case 'shake': render.shake(e.a); break;
      case 'scare': { if (!e.soft) voice.scare(); const soft = e.soft || actors.isSoft?.(e.k), own = actors.ownsSound?.(e.k), lead = gentle() || soft ? 0 : e.lead; // the house goes quiet, then the picture and the hit land together
        const wait = (own ? soft ? 0 : audio.silence(lead) : audio.sfx(e.sfx || 'scare_' + e.k, { x: e.x, y: e.y, z: e.z, lead })) || 0; setTimeout(() => { if (closed) return; actors.playScare?.(e.k, { ...e, gentle: gentle(), reduceFlash: ui.settings?.reduceFlash }); if (soft) return; render.playScare(e.k, { gentle: gentle() }); navigator.vibrate?.(gentle() ? 40 : [80, 40, 200]); }, wait * 1000); break; }
      case 'stumble': mover.stumble = 0.6; audio.sfx('stumble'); break;
      case 'knock': mover.knock(e); break;
      case 'flash': render.flash(); break;
      case 'toast': { const l = line(e.id, e); ui.toast({ text: l.text, icon: e.icon }); break; }
      case 'text': { const l = line(e.id, e); ui.event({ t: 'text', name: SPEAKERS[e.from] || 'Wren', text: l.text }); navigator.vibrate?.([60, 90, 60]); break; }
      case 'got': audio.sfx('pickup'); break;
      case 'checkpoint': audio.sfx('hint'); break;
      case 'badge': { const l = line('badge_' + e.k); audio.sfx('badge'); ui.event({ ...e, text: l.missing ? undefined : l.text }); break; }
      case 'locked': break;
      case 'took': if (!taught) { taught = true; ui.toast({ text: SMALL_HOW, icon: 'throw' }); } break;
      default:
    }
    if (e.t === 'chat' || e.t === 'emote') ui.event?.(e, state); panels?.event?.(e, state); actors.event?.(e, state);
  }

  // Lines of sight for sound: a wall, a floor or a shut door between you and a noise muffles it.
  const behind = e => e.x !== undefined && !!state && (Math.abs((e.y ?? mover.y) - mover.y) > 2.8 || Math.hypot(e.x - mover.x, e.z - mover.z) > 1.5 && !world.sees(mover, { x: e.x, y: Math.max(e.y ?? mover.y, mover.y), z: e.z }, state));
  function update(dt, { mic: micNoise = 0, micOn = false } = {}) {
    if (closed || !state) return null;
    const p = mine(); if (!p) return null; const now = performance.now(), inp = ui.input;
    if (p.char !== charNow) { charNow = p.char; const m = createMover(p.char); m.teleport(mover); mover = m; }
    if (p.tpN !== tpN) { tpN = p.tpN; mover.teleport({ x: p.x, y: p.y, z: p.z, yaw: p.yaw, n: p.tpN }); inp.yaw = p.yaw; inp.pitch = 0; render.snap?.(); }
    const frozen = p.st !== 'ok' || !!state.scene && !state.scene.free || !!state.lobby || !!panels?.isOpen?.();
    if (p.snag > 0) inp.jump = false;
    if (p.st === 'grabbed') { inp.yaw = p.face; inp.pitch = 0; mover.face = p.face; mover.stam = Math.max(mover.stam, 0.6); mover.winded = 0; } // it has you from behind: when you get loose, straight ahead is away from it
    const loose = p.st === 'ok' && p.freeT > 0 && state.t < p.freeT + 0.45 && Math.hypot(inp.mx, inp.mz) < 0.35; // the first steps are your legs, not your thumb
    const n = Math.max(1, Math.ceil(dt / 0.034)); for (let i = 0; i < n; i++) { mover.update({ mx: loose ? 0 : inp.mx, mz: loose ? 1 : -inp.mz, yaw: inp.yaw, pitch: inp.pitch, jump: inp.jump, sprint: loose || inp.sprint && !leads(p.hold?.id), sneak: inp.sneak, brisk: !hunted(state, session.pid), calm: calm(state, session.pid), torch: inp.torch }, dt / n, world, state, { frozen, tucked: p.st === 'hidden', carrying: !!p.carry, arena: !!state.boss, slow: p.snag > 0 ? 0 : (state.flags.slow?.[session.pid] ?? 1) * (inp.back || inp.aim?.own ? 0.72 : 1) }); if (mover.jumped) audio.sfx('jump'); if (mover.landed > 3) audio.sfx('land', { vol: Math.min(1, mover.landed / 8) }); inp.jump = false; stuckT = !frozen && !p.snag && mover.ground && Math.hypot(inp.mx, inp.mz) > 0.6 && mover.speed < 0.5 ? stuckT + dt / n : 0; }
    if (!state.lobby) { const q = mover.pose(); const said = voice.step(dt, micNoise, micOn, state, p, mover, ANCHORS.ws_jars); if (said > q.noise) q.noise = Math.round(said * 100) / 100; if (micOn && !told && p.st === 'hidden') { told = true; ui.toast({ text: 'Real voice is on. When she stops to listen, do not make a sound.', icon: 'ear' }); } if (inp.aim?.own) { q.yaw = Math.round(inp.aim.own.yaw * 100) / 100; q.pitch = Math.round(inp.aim.own.pitch * 100) / 100; } else if (inp.back) q.yaw = Math.round((q.yaw + Math.PI) * 100) / 100; if (Number.isFinite(inp.hand)) q.hand = Math.round(inp.hand * 1000) / 1000; myNoise = q.noise; session.sendPose(q); } // what you look at behind you counts as looked at, and your light goes there
    // things only this phone can judge fairly (sweeping hands, steam): foes expose them as pure functions of synced time
    for (const h of actors.hazards?.(state, mover) || []) if (!(hitT[h.k] > now)) { hitT[h.k] = now + 1200; send({ t: 'hit', k: h.k }); }

    prompts = frozen && p.st !== 'hidden' ? [] : getPrompts(state, world, session.pid).slice(0, 3);
    if (heldId && !prompts.some(q => q.id === heldId)) { send({ t: 'hold', id: heldId, on: false }); heldId = null; }
    const work = heldId && prompts.find(q => q.id === heldId); if (work && Number.isFinite(work.x) && mover.speed < 0.4) { const a = Math.atan2(-(work.x - mover.x), -(work.z - mover.z)), b = mover.face ?? mover.yaw; mover.face = b + Math.atan2(Math.sin(a - b), Math.cos(a - b)) * Math.min(1, dt * 9); } // you turn to what your hands are on
    if (heldId?.startsWith('core:wake:') && state.chase) { const q = state.players[heldId.slice(10)]; if (q) { const dx = mover.x - q.x, dz = mover.z - q.z, d = Math.hypot(dx, dz) || 1, k = (1 - d) / d * Math.min(1, dt * 7); if (Math.abs(1 - d) > 0.02) world.moveBody(mover, dx * k, dz * k, dt, state); } } // an arm's length apart, to get hold of them

    if (inp.aim && !inp.aim.own && mover.speed < 0.4) { const b = mover.face ?? mover.yaw; mover.face = b + Math.atan2(Math.sin(inp.yaw - b), Math.cos(inp.yaw - b)) * Math.min(1, dt * 12); } // and to where you mean to throw

    // smoothed copy of everyone else
    const V = { ...state, players: {}, foes: {}, npcs: {} };
    for (const g of ['players', 'foes', 'npcs']) for (const [id, e] of Object.entries(state[g])) { const s = g === 'players' && id === session.pid ? null : interp.sample(g + ':' + id, now); V[g][id] = s ? { ...e, ...s } : e; }
    V.players[session.pid] = { ...p, noise: myNoise, sneak: mover.sneak ? 1 : 0, x: mover.x, y: mover.y, z: mover.z, yaw: mover.yaw, face: p.st === 'grabbed' || p.st === 'asleep' ? p.face ?? mover.yaw : mover.face ?? mover.yaw, pitch: mover.pitch, anim: p.st === 'ok' ? mover.anim : p.anim, speed: mover.speed, torch: p.st === 'ok' && mover.torch || p.st === 'grabbed' || p.st === 'asleep' && state.chase ? 1 : 0, stam: mover.stam, batt: mover.batt };
    sounds(V, p, dt);
    if (now - saveT > 5000 && !state.lobby && state.act < 8) { saveT = now; keepNight({ room, solo, char: p.char, pid: session.pid, build: BUILD, state }); } // every phone, not only the host's: next time it may be another one that opens the house
    return { stuck: stuckT > 1.6, state: V, me: session.pid, prompts, held: heldId, hostT: state.t, input: inp, fear, peril: halo < 0.004 ? 0 : halo, isHost: session.isHost, nav: world, roster: session.roster, status: session.status, room,
      sleep: p.st === 'asleep' ? (state.chase ? 0.3 : 0.85) : 0, fade: p.st === 'waking' ? 1 : 0, reduceMotion: ui.settings?.reduceMotion, reduceFlash: ui.settings?.reduceFlash, brightness: ui.settings?.brightness, gentle: gentle() };
  }

  // your own heart, in your hand: lub-dub on phones that can buzz, faster and harder as it gets close
  let pulseT = 0; function pulse(x, dt) { if (x < 0.35 || gentle() || document.hidden) { pulseT = 0; return; } if ((pulseT -= dt) > 0) return; pulseT = 60 / (52 + x * 85); navigator.vibrate?.([Math.round(10 + x * 22), 110, Math.round(6 + x * 14)]); }
  const presence = createPresence(audio, { muffled: behind });
  const foot = (room, y) => room === 'yard' || room === 'maze' ? 'step_snow' : ['kitchen', 'cellar', 'cellarstair', 'tower', 'glasshouse'].includes(room) ? 'step_stone' : ['westhall', 'easthall', 'nursery', 'piproom', 'odette', 'parlor'].includes(room) ? 'step_carpet' : 'step_wood';
  function sounds(V, p, dt) {
    audio.listener(mover.x, mover.y + 1.5, mover.z, mover.yaw);
    for (const [id, q] of Object.entries(V.players)) {
      const o = others[id] || (others[id] = { x: q.x, z: q.z, d: 0, v: 0 }), d = Math.hypot(q.x - o.x, q.z - o.z); o.v += ((dt > 0 ? d / dt : 0) - o.v) * Math.min(1, dt * 8); o.x = q.x; o.z = q.z; if (d > 2 || q.st !== 'ok') continue;
      o.d += d; const stride = q.anim === 'run' ? 1.5 : q.anim === 'sneak' ? 0.9 : o.v > 3.45 ? 1.2 : 0.97; /* half of what strideOf says in kids/acting.js */ if (o.d > stride && q.anim !== 'jump' && q.anim !== 'fall') { o.d = 0; audio.sfx(foot(world.roomAt(q.x, q.y + 0.2, q.z)), { x: q.x, y: q.y, z: q.z, vol: (q.anim === 'run' ? 0.62 : q.anim === 'sneak' ? 0.13 : 0.4) * (id === session.pid ? 1 : 1.3) }); }
    }
    const reel = V.puz?.film; if (reel?.turn && V.step === 'a6_film' && !V.scene) audio.loop('projector', 'film', { x: MACHINE.x, y: 1.3, z: MACHINE.z, vol: reel.run ? 0.55 : 0.4 }); else audio.stopLoop('film');
    presence.update(V, session.pid, dt); presence.house(dt, mover, p.st === 'ok' && !state.chase && !state.boss && !state.scene && !Object.values(V.foes).some(f => f.vis !== 0 && f.vis !== false && Math.hypot(f.x - mover.x, f.z - mover.z) < 12) && world.roomAt(mover.x, mover.y + 0.2, mover.z) !== 'yard');
    // dread rises with whatever is hunting nearby
    let near = 99; for (const f of Object.values(V.foes)) if (f.vis !== 0 && f.vis !== false && f.x !== undefined && Math.abs(f.y - mover.y) < 3) { const d = Math.hypot(f.x - mover.x, f.z - mover.z); if (['chase', 'charge', 'reach', 'hunt', 'lunge'].includes(f.mode)) near = Math.min(near, d); else near = Math.min(near, d * 2 + 4); }
    const want = Math.max(0, Math.min(1, 1 - (near - 1.5) / 14)); fear += (want - fear) * Math.min(1, dt * 2.5); const red = peril(V, session.pid, mover); halo += (red - halo) * Math.min(1, dt * (red > halo ? 9 : 5)); // the red edge: shared/peril.js
    const beat = p.st === 'ok' || p.st === 'hidden' ? Math.max(fear, (state.chase?.ph === 'run' ? state.chase.heat || 0 : 0), ...Object.values(V.foes).map(f => f.tgt === session.pid ? (f.aware || 0) * 0.7 : 0)) : 0; audio.heartbeat(beat); pulse(beat, dt); if (state.chase) audio.closeness(Math.max(want * 0.6, state.chase.heat ?? want));
    if (state.act !== voAct) { voAct = state.act; audio.preloadVoices?.(`a${voAct}_`); }
    audio.follow(state, world.roomAt(mover.x, mover.y + 0.2, mover.z), fear);
    audio.ambience(world.roomAt(mover.x, mover.y + 0.2, mover.z) || 'foyer', { light: state.lights[p.room] });
  }

  const game = {
    session, world, get mover() { return mover; }, send, line, sim: null, get state() { return state; }, get prompts() { return prompts; }, update,
    press(id, hand, aim) { const q = prompts.find(r => r.id === id); if (!q) return; if (q.panel && panels) panels.open(q.panel); if (q.hold > 0) { heldId = id; send({ t: 'hold', id, on: true, ...(Number.isFinite(hand) ? { hand: Math.round(hand * 1000) / 1000 } : {}) }); } else send({ t: 'use', id, ...(aim ? { aim: [...aim, mover.x, mover.z].map(v => Math.round(v * 1000) / 1000) } : {}) }); },
    release() { if (heldId) { send({ t: 'hold', id: heldId, on: false }); heldId = null; } },
    leave() { closed = true; presence.clear(); session.leave(); audio.music(null); audio.heartbeat(0); },
  };
  return game;
}
