// The one set of tools every feature and foe gets. See docs/TEAM.md. Holds references only, never game state.
import { ANCHORS } from '../shared/anchors.js';
import { NIGHTLIGHTS, SPAWN } from '../shared/mapdata.js';
import { LINE_S } from '../shared/line_s.js';
import { SCRIPT } from '../shared/script.js';
import { SCENES, sceneOf, castOf } from '../shared/scenes.js';
import { doorsApi } from './doors.js';
import { playersApi } from './players.js';

export const PRESENT_S = 3, STRAGGLER_S = 20;

export function makeApi(state, world, hooks) {
  const out = [];
  const api = {
    state, world, anchors: ANCHORS, noises: [], dt: 0.05,
    get t() { return state.t; },
    rng() { state.rng = (state.rng + 0x6D2B79F5) >>> 0; let r = state.rng; r = Math.imul(r ^ (r >>> 15), 1 | r); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; },
    emit(ev) { out.push(ev); },
    // One voice at a time. state.talk = when the line being said ends. now: this cannot wait, so whoever is talking stops. A remark (bark) that would come late is not made at all.
    say(id, { to, who, vars, now } = {}) {
      const r = Math.floor(api.rng() * 1000); if (!to) { const wait = now ? 0 : Math.min(10, Math.max(0, (state.talk || 0) - state.t)); if (wait > (/^bark_/.test(id) ? 3 : 6) && SCRIPT[id]?.tag === 'bark') return false; state.talk = +(state.t + wait + (LINE_S[id] ?? 2.5) + 0.35).toFixed(2); if (SCRIPT[id]?.who === 'voice') { const { was, ...v } = state.voice || {}; state.voice = { id, at: +(state.t + wait).toFixed(2), end: state.talk, ...(v.end > state.t && !now ? { was: v } : {}) }; } }
      out.push({ t: 'say', id, ...(to ? { to } : {}), ...(who ? { who } : {}), ...(vars ? { vars } : {}), ...(now ? { now: 1 } : {}), r }); return true;
    },
    quiet: () => !(state.talk > state.t),
    sfx(k, x, y, z, o) { out.push({ t: 'sfx', k, ...(x === undefined ? {} : { x, y, z }), ...o }); },
    shake(a = 0.5) { out.push({ t: 'shake', a }); },
    music(k) { if (state.flags.music !== k) { state.flags.music = k; } },           // state, not an event, so late joiners hear it
    toast(id, o) { out.push({ t: 'toast', id, ...o }); },
    give(item) { if (!api.has(item)) { state.satchel.push(item); out.push({ t: 'got', item }); } },
    take(item) { const i = state.satchel.indexOf(item); if (i < 0) return false; state.satchel.splice(i, 1); return true; },
    has: item => state.satchel.includes(item),
    light(room, mode) { state.lights[room] = mode; },
    lightsAll(mode) { for (const id in state.lights) state.lights[id] = mode; },
    /** going: this is one tick of a sound that goes on (feet, a voice). Anything else is a single sudden sound, and the ear on that player's screen jumps at it (p.loud). */
    noise(x, y, z, r, pid = null, going = 0) { if (!(r > 0)) return; api.noises.push({ x, y, z, r, pid, going }); const p = !going && state.players[pid]; if (p && !(p.loud?.t === state.t && p.loud.r > r)) p.loud = { r: Math.round(r * 10) / 10, t: state.t }; },
    checkpoint(id) { if (state.cp === id) return; state.cp = id; out.push({ t: 'checkpoint', id }); },
    cpSpot(slot = 0) {
      const n = NIGHTLIGHTS.find(q => q.id === state.cp); if (!n) return { x: SPAWN.x + slot - 1.5, y: 0, z: SPAWN.z, yaw: 0 };
      const bed = n.beds && ANCHORS[n.beds[slot % n.beds.length]]; if (bed) { const d = world.doorById[n.ajar], [x, z] = bed.out; return { x, y: bed.y, z, yaw: Math.atan2(x - d.x, z - d.z), bed: bed.id }; } // you sit up facing the door she left open
      const b = world.ROOMS[n.room].b, a = Math.atan2(-((b[0] + b[2]) / 2 - n.x), -((b[1] + b[3]) / 2 - n.z)) + (slot - 1.5) * 0.44; // fan toward the middle of the room
      const p = { x: n.x - Math.sin(a) * 0.95, y: n.y, z: n.z - Math.cos(a) * 0.95, vy: 0, ground: true }; world.pushOut(p, () => false); return { x: p.x, y: n.y, z: p.z, yaw: a };
    },
    scene(k, dur, data = {}) { if (SCENES[k]?.tell) data = { ...data, cast: castOf(state.players) }; const s = sceneOf(k, data); if (s) { dur = s.dur; data = { ...data, ...(s.wait ? { wait: 1 } : {}) }; } state.scene = { k, t0: state.t, dur, data, ...(s?.free ? { free: 1 } : {}) }; if (!s?.free) for (const p of Object.values(state.players)) if (p.st !== 'away') { api.leave(p); p.st = 'scene'; p.hold = null; p.hide = null; } out.push({ t: 'scene', k, dur, data }); },
    endScene() { const s = state.scene; if (!s) return; state.scene = null; for (const p of Object.values(state.players)) if (p.st === 'scene') p.st = 'ok'; api.broadcast({ t: 'sceneEnd', k: s.k }); },
    badge(k, pid) { const f = state.flags; f.badges = f.badges || {}; const who = pid || 'all'; (f.badges[k] = f.badges[k] || []); if (!f.badges[k].includes(who)) { f.badges[k].push(who); out.push({ t: 'badge', k, ...(pid ? { to: pid } : {}) }); } },
    stat(pid, key, add = 1) { const p = state.players[pid]; if (p) p.stats[key] = (p.stats[key] || 0) + add; },
    present: () => Object.keys(state.players).filter(pid => { const p = state.players[pid]; return p.st === 'ok' && state.t - p.seen < PRESENT_S; }),
    /** True once every present player passes test(pid), or 20 s after the first one did. */
    all(gate, test) {
      const ps = api.present(), yes = ps.filter(test); if (!yes.length) { delete state.gates[gate]; return false; }
      if (yes.length === ps.length) { delete state.gates[gate]; return true; }
      if (state.gates[gate] === undefined) state.gates[gate] = state.t;
      if (state.t - state.gates[gate] >= STRAGGLER_S) { delete state.gates[gate]; return true; } return false;
    },
    near(pid, anchor, r = 2.2) { const p = state.players[pid], a = typeof anchor === 'string' ? ANCHORS[anchor] : anchor; return !!p && !!a && Math.hypot(p.x - a.x, p.z - a.z) <= r && Math.abs(p.y - a.y) < 2; },
    /** Tell every feature and foe something happened, e.g. {t:'wipe'}. */
    broadcast(ev) { hooks.broadcast(ev); },
    goto(step) { hooks.goto(step); }, step: () => state.step,
    drain() { return out.splice(0); },
  };
  Object.assign(api, doorsApi(api), playersApi(api));
  return api;
}
