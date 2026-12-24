// The game itself. Runs on one phone, the host's; fixed 20 steps a second.
import { buildWorld } from '../shared/world.js';
import * as MAP from '../shared/mapdata.js';
import { COLLIDERS } from '../shared/props.js';
import { ANCHORS } from '../shared/anchors.js';
import { newState } from './state.js';
import { makeApi } from './api.js';
import { applyPose, stepPlayers } from './players.js';
import { getPrompts } from './prompts.js';
import { FEATURES } from './features/index.js';
import { grip, handOf } from '../shared/hands.js';
import { FOES } from './foes/index.js';
import * as QUEST from './quest.js';

export { getPrompts };
export const STEP = 0.05;
let sharedWorld = null;
export const getWorld = () => sharedWorld || (sharedWorld = buildWorld(MAP, COLLIDERS));
const CHARS = new Set(['milo', 'sage', 'dex', 'ivy']);
const EMOTES = new Set(['wave', 'dance', 'scream', 'point', 'sit', 'come', 'goodnight', 'pet', 'laugh', 'shh']);

export function createSim({ seed = 1, state = null, world = getWorld(), settings } = {}) {
  const fresh = !state; state = state || newState(seed, settings); if (fresh && settings?.lobby) { state.lobby = 1; delete state.settings.lobby; } const mods = [...FEATURES, ...FOES], byId = Object.fromEntries(mods.map(m => [m.id, m]));
  const guard = (m, k, ...a) => { try { return m[k]?.(...a); } catch (e) { sim.errors.push(`${m.id}.${k}: ${e.stack || e}`); if (sim.errors.length > 50) sim.errors.shift(); if (sim.strict) throw e; } };
  const api = makeApi(state, world, { broadcast: ev => { for (const m of mods) guard(m, 'event', api, ev); }, goto: s => QUEST.goto(api, s) });
  const HITS = mods.filter(m => m.struck); api.struck = (foe, o) => HITS.length ? HITS.some(m => guard(m, 'struck', api, foe, o)) : null; // something thrown has touched a foe: true when somebody saw to it, null when nobody ever does. o = { pid, k: 'light' | 'heavy', x, y, z }
  const run = (kind, pid, id, extra) => { const [f, ...k] = id.split(':'); if (f === 'core') return core(kind, pid, k[0], k.slice(1).join(':')); const m = byId[f]; if (m) guard(m, kind, api, pid, id, extra); };
  function core(kind, pid, what, arg) {
    const p = state.players[pid]; if (kind === 'hold') return;
    if (what === 'door') state.doors[arg].open ? api.closeDoor(arg) : api.openDoor(arg);
    else if (what === 'key') { const item = state.doors[arg].locked; api.unlock(arg); api.openDoor(arg); api.broadcast({ t: 'unlocked', door: arg, item, pid }); }
    else if (what === 'locked') { const d = world.doorById[arg]; api.sfx('door_locked', d.x, d.y + 1, d.z); api.emit({ t: 'locked', to: pid, door: arg, why: state.doors[arg].locked }); }
    else if (what === 'slam') api.slam(arg, pid);
    else if (what === 'wake') api.wake(arg, pid);
    else if (what === 'hide') { const a = ANCHORS[arg]; p.back = [p.x, p.y, p.z]; api.setSt(pid, 'hidden', { hide: arg }); api.tp(pid, a.x, a.y, a.z, a.look ? Math.atan2(a.x - a.look[0], a.z - a.look[1]) : a.ry * Math.PI / 180); api.sfx('door_creak', a.x, a.y + 1, a.z, { vol: 0.4 }); api.broadcast({ t: 'hide', pid, at: arg }); }
    else if (what === 'unhide') { api.setSt(pid, 'ok'); if (p.back) api.tp(pid, ...p.back, p.yaw); }
  }
  const start = () => { delete state.lobby;
    if (state.settings.explore) { state.step = 'none'; state.objective = null; for (const id in state.doors) state.doors[id].locked = 0; }
    for (const p of Object.values(state.players)) api.tp(Object.keys(state.players).find(k => state.players[k] === p), ...['x', 'y', 'z', 'yaw'].map(k => api.cpSpot(p.slot)[k])); api.emit({ t: 'started' }); const back = state.resumed; delete state.resumed; if (back === 1 && state.step !== 'a1_hide') { state.puz.later = []; } else if (back || state.settings.chapter && state.act) { state.puz.later = []; QUEST.goto(api, state.step); } else if (!state.settings.explore) api.broadcast({ t: 'start' }); };
  const sim = {
    state, api, world, errors: [], strict: false,
    addPlayer: (pid, info) => api.addPlayer(pid, info), removePlayer: pid => api.removePlayer(pid),
    pose(pid, q) { applyPose(api, pid, q); },
    intent(pid, i) {
      const p = state.players[pid]; if (!p || !i || typeof i !== 'object' || p.st === 'away') return; p.seen = state.t;
      if (state.lobby) { if (i.t === 'char' && CHARS.has(i.k)) { if (typeof i.name === 'string') p.name = i.name.replace(/[^\p{L}\p{N} .'-]/gu, '').slice(0, 24); p.char = i.k; const same = Object.values(state.players).filter(q => q !== p && q.char === i.k).map(q => q.variant); p.variant = [0, 1, 2, 3].find(v => !same.includes(v)); } else if (i.t === 'ready') p.ready = i.on ? 1 : 0; else if (i.t === 'start') start(); else if (i.t === 'emote' && EMOTES.has(i.k)) { p.emote = i.k; p.emoteT = state.t; } return; }
      if (i.t === 'use' || (i.t === 'hold' && i.on)) {
        const id = String(i.id).slice(0, 80), q = getPrompts(state, world, pid, { slack: 0.8 }).find(r => r.id === id); if (!q) return;
        if (i.t === 'hold' || q.hold > 0) { if (p.hold?.id !== id) { p.hold = { id, t: 0 }; if (Number.isFinite(i.hand)) p.hand = i.hand; else delete p.hand; } } else { p.hold = null; run('use', pid, id, i.aim); }
      } else if (i.t === 'hold') { p.hold = null; }
      else if (i.t === 'puz') { const m = byId[String(i.id).split(':')[0]]; if (m && p.st === 'ok' && !state.scene) guard(m, 'puz', api, pid, i.a, i.id); }
      else if (i.t === 'emote' && EMOTES.has(i.k) && p.st === 'ok' && state.t - p.emoteT > 0.6) { p.emote = i.k; p.emoteT = state.t; if (i.k === 'scream') { p.stats.loud += 3; api.noise(p.x, p.y, p.z, 14, pid); } for (const m of mods) guard(m, 'emote', api, pid, i.k); }
      else if (i.t === 'say') { api.emit({ t: 'chat', pid, k: String(i.k).slice(0, 24) }); }
      else if (i.t === 'hit') { for (const m of mods) guard(m, 'hit', api, pid, String(i.k).slice(0, 24)); }
      else if (i.t === 'breath') p.quiet = i.on && p.st === 'hidden' && (p.breath ?? 1) > 0.15 ? 1 : 0;
      else if (i.t === 'mash') { if (p.hold?.id === i.id && String(i.id).startsWith('core:brace:')) api.mash(p.hold.id.slice(11)); }
      else if (i.t === 'skip' || i.t === 'here') { for (const m of mods) guard(m, i.t, api, pid, i); } // cutscenes
      else if (i.t === 'hint') { for (const m of mods) guard(m, 'hint', api, pid); }
      else if (i.t === 'carry') { if (!i.on) p.carry = null; }
    },
    step(dt = STEP) {
      state.t += dt; api.dt = dt;
      if (state.lobby) { for (const p of Object.values(state.players)) if (p.emote && state.t - p.emoteT > 4) p.emote = null; return; }
      state.stepT += dt;
      stepPlayers(api, dt);
      for (const [pid, p] of Object.entries(state.players)) if (p.hold) {
        const q = getPrompts(state, world, pid, { slack: 0.8 }).find(r => r.id === p.hold.id); if (!q || p.st !== 'ok') { p.hold = null; continue; }
        const id = p.hold.id, g = handOf(id), n = p.hold.n || 0, w = grip(p, dt); p.hold.t += q.hold < 90 ? dt * Math.max(0, w) : dt;
        if (g?.tick && Math.floor(p.hold.n / g.per) > Math.floor(n / g.per)) api.sfx(g.tick, q.x, q.y, q.z);
        run('hold', pid, id, p.hold.t); if (p.hold && q.hold < 90 && p.hold.t >= q.hold) { p.hold = null; run('use', pid, id); }
      }
      if (state.scene && state.t - state.scene.t0 >= state.scene.dur) api.endScene();
      for (const m of mods) guard(m, 'step', api, dt);
      guard({ id: 'quest', step: QUEST.step }, 'step', api, dt);
      api.noises.length = 0;
    },
    drain: () => api.drain(),
  };
  if (fresh) { guard({ id: 'quest', init: QUEST.init }, 'init', api); for (const m of mods) guard(m, 'init', api); } else state.epoch++;
  return sim;
}
