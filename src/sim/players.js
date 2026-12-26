// Joining, leaving, going down, waking, hiding, checkpoints.
import { ANCHORS } from '../shared/anchors.js';
import { NIGHTLIGHTS } from '../shared/mapdata.js';
import { newPlayer, KIDS } from './state.js';
import { hunted } from './features/lib.js';
import { GRAB } from '../shared/foes.js'; import { BEAT } from '../shared/hands.js';
import { RHYMES } from '../shared/rhymes.js';
export const RULES = { sleep: 20,  soloWake: 8, black: 3.5, keepAway: 120, maxSpeed: 8 };
const HIDES = Object.values(ANCHORS).filter(a => a.type === 'hide' && !a.small); // the small ones are Ivy's: features/powers.js

export function playersApi(api) {
  const { state, world } = api;
  const others = pid => Object.entries(state.players).filter(([id, p]) => id !== pid && (p.st === 'ok' || p.st === 'hidden' || p.st === 'grabbed')).map(([id]) => id);
  // One of each: nobody plays a friend somebody else is playing. In the lobby only a tap makes one yours (pick); outside it everybody is somebody.
  const taken = (pid, k, gone) => Object.entries(state.players).some(([id, p]) => id !== pid && p.char === k && (p.pick || !state.lobby) && (gone || p.st !== 'away'));
  const spare = (pid, want) => { const ks = [want, ...KIDS]; return ks.find(k => KIDS.includes(k) && !taken(pid, k, true)) || ks.find(k => KIDS.includes(k) && !taken(pid, k)) || 'milo'; }; // somebody who only lost the line keeps theirs while there is a choice
  const settle = (pid, p, want) => { const k = spare(pid, want); if (k !== want || !p.name) p.name = k[0].toUpperCase() + k.slice(1); p.char = k; p.pick = 1; };
  const self = {
    /** pid would like to be k. False if a friend already is. */
    pick(pid, k) { const p = state.players[pid]; if (!p || !KIDS.includes(k) || taken(pid, k)) return false; p.char = k; p.pick = 1; return true; },
    /** The door opens: whoever never chose is one of those left over. */
    settleAll() { for (const [pid, p] of Object.entries(state.players).sort((a, b) => a[1].slot - b[1].slot)) if (!p.pick && p.st !== 'away') settle(pid, p, p.char); },
    addPlayer(pid, info = {}) {
      const old = state.players[pid]; if (old) {
        if (old.st === 'away') { if (state.lobby) { if (taken(pid, old.char)) old.pick = 0; } else if (!old.pick || taken(pid, old.char)) settle(pid, old, old.char); old.st = state.scene && !state.scene.free ? 'scene' : 'ok'; old.stT = 0; }
        if (!old.pick && KIDS.includes(info.char)) old.char = info.char; if (info.name && !old.name) old.name = info.name; old.seen = state.t; return old;
      }
      const used = new Set(Object.values(state.players).map(p => p.slot)); let slot = info.slot ?? 0; while (used.has(slot)) slot++;
      const p = newPlayer(slot, info, api.cpSpot(slot)); if (!state.lobby) settle(pid, p, p.char); p.seen = state.t; if (state.past?.[pid]) Object.assign(p.stats, state.past[pid]); if (state.scene && !state.scene.free) p.st = 'scene';
      state.players[pid] = p; self.tp(pid, p.x, p.y, p.z, p.yaw); api.emit({ t: 'joined', pid }); return p;
    },
    removePlayer(pid) { const p = state.players[pid]; if (!p) return; p.st = 'away'; p.stT = RULES.keepAway; p.hold = null; p.hide = null; p.carry = null; api.emit({ t: 'left', pid }); },
    tp(pid, x, y, z, yaw = 0) { const p = state.players[pid]; if (!p) return; p.tpN++; Object.assign(p, { x, y, z, yaw, face: yaw, room: world.roomAt(x, y + 0.2, z) }); api.emit({ t: 'tp', to: pid, x, y, z, yaw, n: p.tpN }); },
    /** Out of a hiding place in any way at all: caught in it, a scene, a friend's hand. Whoever stands up again stands in front of it, never inside the furniture (stepPlayers). */
    leave(p) { if (p.st === 'hidden' && p.back) p.nook = [p.x, p.y, p.z, ...p.back]; },
    setSt(pid, st, data) { const p = state.players[pid]; if (!p) return; if (st !== 'hidden') self.leave(p); p.st = st; p.hold = null; if (st !== 'hidden') p.hide = null; Object.assign(p, data); },
    /** Caught. In a chase, or with hard:true, you go straight back to the last night-light. */
    down(pid, by = 'hush', { hard = false } = {}) {
      const p = state.players[pid]; if (!p || (p.st !== 'ok' && p.st !== 'hidden')) return false;
      state.catches.push({ pid, by, room: p.room, x: p.x, y: p.y, z: p.z, t: Math.round(state.t) }); if (state.catches.length > 60) state.catches.shift();
      state.deaths++; api.stat(pid, 'naps'); self.setSt(pid, 'asleep', { stT: RULES.sleep, by, carry: null, up: 0, upBy: null }); api.emit({ t: 'caught', pid, by });
      if (!others(pid).length) { if (hard || state.chase || Object.keys(state.players).length > 1 || state.flags['solo_' + state.cp]) self.wipe(by); else p.stT = RULES.soloWake + (p.tuck ? 3 : 0); }
      else if (hard || state.chase) p.stT = state.chase ? GRAB.down : 0.5; // in a chase you lie there until a friend gets you up, or it is over
      return true;
    },
    wake(pid, byPid) { const p = state.players[pid]; if (!p || p.st !== 'asleep') return; self.setSt(pid, 'ok'); p.tuck = 0; p.safe = state.t + 3; api.sfx('wake', p.x, p.y + 1, p.z); api.emit({ t: 'woke', pid, by: byPid || null }); if (byPid) api.stat(byPid, 'wakes'); },
    /** Back to the last night-light, tucked in. */
    toCheckpoint(pid) { const p = state.players[pid]; self.setSt(pid, 'waking', { stT: RULES.black + (p.tuck || 0) }); p.torch = 0; const s = api.cpSpot(p.slot), ajar = NIGHTLIGHTS.find(n => n.id === state.cp)?.ajar; if (ajar) state.doors[ajar].open = 1; self.tp(pid, s.x, s.y, s.z, s.yaw); api.emit({ t: 'blackout', to: pid, deaths: state.deaths, dur: RULES.black + (p.tuck || 0) }); p.tuck = 0; },
    /** Everyone is down: rewind the current step, keep all progress. */
    wipe(by) {
      state.wipes++; for (const [pid, p] of Object.entries(state.players)) if (p.st !== 'away') self.toCheckpoint(pid);
      for (const s of Object.values(state.doors)) { delete s.hp; delete s.slam; delete s.mash; delete s.burst; }
      state.gates = {}; api.broadcast({ t: 'wipe', by });
    },
  };
  return self;
}

/** Host-side pose check. Drops stale and impossible poses. */
export function applyPose(api, pid, q) {
  const { state, world } = api, p = state.players[pid]; if (!p || !q || typeof q !== 'object') return; p.seen = state.t; if (Number.isFinite(q.rtt)) p.rtt = Math.max(0, Math.min(1000, q.rtt));
  if (Number.isFinite(q.hand) && Math.abs(q.hand) < 1e6 && p.hand !== undefined) p.hand = q.hand; // the thumb on a hand task: shared/hands.js
  if (p.st === 'hidden') p.noise = Math.max(0, Math.min(14, +q.noise || 0)); // only a real voice makes a sound in a wardrobe
  if (p.st !== 'ok' || (q.n | 0) < p.tpN) return;
  for (const k of ['x', 'y', 'z', 'yaw', 'pitch']) if (!Number.isFinite(q[k])) return;
  const gap = Math.max(0.05, state.t - (p.poseT ?? state.t - 1)), d = Math.hypot(q.x - p.x, q.z - p.z);
  if (d > RULES.maxSpeed * gap + 2.5) { api.tp(pid, p.x, p.y, p.z, p.yaw); p.poseT = state.t; return; }
  p.poseT = state.t; p.x = q.x; p.y = q.y; p.z = q.z; p.yaw = q.yaw; p.face = Number.isFinite(q.face) ? q.face : q.yaw; p.pitch = q.pitch; p.anim = String(q.anim || 'idle').slice(0, 12); p.torch = q.torch ? 1 : 0; p.sneak = q.sneak ? 1 : 0;
  p.noise = Math.max(0, Math.min(14, +q.noise || 0)); p.stam = +q.stam || 0; p.batt = +q.batt || 0; const room = world.roomAt(p.x, p.y + 0.2, p.z); if (room) p.room = room;
}

export function stepPlayers(api, dt) {
  const { state } = api;
  for (const [pid, p] of Object.entries(state.players)) {
    if (p.emote && state.t - p.emoteT > 4) p.emote = null;
    if ((p.st === 'ok' || p.st === 'hidden') && p.noise > 0) { api.noise(p.x, p.y, p.z, p.noise, pid, 1); if (p.noise >= 14) p.stats.loud += dt; }
    // Holding your breath in a hiding place: hunters listen for p.quiet. Seven seconds, then you gasp.
    if (p.st === 'hidden' && p.quiet && p.noise > 3) { p.quiet = 0; api.sfx('gasp', p.x, p.y + 1, p.z); }   // you cannot hold your breath and talk
    if (p.st === 'hidden' && p.quiet) { p.breath = (p.breath ?? 1) - dt / 7; if (p.breath <= 0) { p.breath = 0; p.quiet = 0; api.noise(p.x, p.y, p.z, 7, pid); api.sfx('gasp', p.x, p.y + 1, p.z); } }
    else { if (p.st !== 'hidden') p.quiet = 0; if ((p.breath ?? 1) < 1) p.breath = Math.min(1, p.breath + dt / 5); }
    if (p.nook && p.st === 'ok') { const [x, y, z, ...out] = p.nook; delete p.nook; if (Math.hypot(p.x - x, p.z - z) < 0.6 && Math.abs(p.y - y) < 1) api.tp(pid, ...out, p.yaw); }
    if (p.st === 'waking') { p.stT -= dt; if (p.stT <= 0) { p.st = 'ok'; p.safe = state.t + 2; api.emit({ t: 'gasp', to: pid, deaths: state.deaths }); } }
    else if (p.st === 'asleep') {
      if (p.tuck) p.tuck = Math.max(0, p.tuck - dt);
      const by = Object.entries(state.players).find(([, q]) => q.hold?.id === 'core:wake:' + pid), n = (by?.[1].char === 'dex' ? GRAB.beatsDex : GRAB.beats) * BEAT.every;
      if (by) { p.up = Math.round(Math.min(n, by[1].hold.t) * 100) / 100; p.upOf = n; p.upBy = by[0]; const q = by[1], a = Math.atan2(p.x - q.x, p.z - q.z) - (p.face ?? p.yaw); p.face = Math.round(((p.face ?? p.yaw) + Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 8)) * 100) / 100; /* face to face, to be pulled up */ } else { p.stT -= dt; p.upBy = null; if (p.up) p.up = Math.max(0, p.up - dt * GRAB.sink); } // what a friend has already done is not lost at once
      if (p.stT <= 0) { const alone = !Object.entries(state.players).some(([id, q]) => id !== pid && q.st !== 'away'); if (alone && !state.chase) { state.flags['solo_' + state.cp] = 1; api.wake(pid, null); api.sfx('gasp', p.x, p.y + 1, p.z); } else api.toCheckpoint(pid); }
    } else if (p.st === 'away') { p.stT -= dt; if (p.stT <= 0) delete state.players[pid]; }
  }
  const live = Object.values(state.players).filter(p => p.st !== 'away'); if (live.length && live.every(p => p.st === 'asleep') && live.length > 1) api.wipe('all');
}

export function playerPrompts(state, world, pid, out) {
  const p = state.players[pid];
  for (const [id, q] of Object.entries(state.players)) if (id !== pid && q.st === 'asleep' && Math.hypot(q.x - p.x, q.z - p.z) < 2.4 && Math.abs(q.y - p.y) < 1.5) out.push({ id: 'core:wake:' + id, x: q.x, y: q.y + 0.7, z: q.z, r: 2.4, label: 'Get them up', icon: 'wake', hold: (p.char === 'dex' ? GRAB.beatsDex : GRAB.beats) * BEAT.every, pri: 3, pid: id, from: q.up || 0 });
  const dawn = state.step === 'a7_dawn' && state.flags.morning, chased = hunted(state, p); // on the last morning one cupboard has an answer in it
  if (chased || dawn) for (const a of HIDES) if ((chased || RHYMES[a.id]?.after) && (!a.needs || state.flags[a.needs]) && Math.abs(a.y - p.y) < 1.5 && Math.hypot(a.x - p.x, a.z - p.z) < 2 && !Object.values(state.players).some(q => q.hide === a.id)) out.push({ id: 'core:hide:' + a.id, x: a.x, y: a.y + 1.1, z: a.z, r: 1.8, label: chased ? 'Hide' : 'Look inside', icon: chased ? 'hide' : 'eye', hold: 0, pri: state.chase ? 0 : -1 });
}
