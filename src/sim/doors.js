// Doors: open, lock, slam, brace, burst.
import { DOORS, ROOMS } from '../shared/mapdata.js';
import { POWER } from '../shared/powers.js';
import { hunted } from './features/lib.js';
const SLAM = { solo: 6, base: 3, each: 2, max: 9 };
const passive = d => d.kind === 'arch' || d.kind === 'bookcase' || d.kind === 'clock';

export function doorsApi(api) {
  const { state, world } = api, D = world.doorById;
  const mid = id => { const d = D[id]; return [d.x, d.y + 1.2, d.z]; };
  const self = {
    lock(id, why = 'story') { state.doors[id].locked = why; self.closeDoor(id, true); },
    unlock(id, quiet) { const s = state.doors[id]; if (!s.locked) return; s.locked = 0; if (!quiet) api.sfx('unlock', ...mid(id)); },
    openDoor(id, quiet) { const s = state.doors[id]; if (s.open) return; s.open = 1; delete s.hp; if (!quiet) api.sfx(D[id].kind === 'bookcase' ? 'bookcase' : 'door_open', ...mid(id)); },
    closeDoor(id, quiet) { const s = state.doors[id]; if (!s.open || D[id].kind === 'arch') return; s.open = 0; if (!quiet) api.sfx('door_creak', ...mid(id)); },
    /** Slam in a chaser's face. Works once per chase per door. */
    slam(id, pid) {
      const s = state.doors[id], d = D[id]; if (!s.open || passive(d)) return false;
      for (const f of Object.values(state.foes)) if (f.x !== undefined && Math.hypot(f.x - d.x, f.z - d.z) < 0.7 && Math.abs(f.y - d.y) < 2) return false; // already in the doorway
      s.open = 0; s.slam = state.t; api.sfx('door_slam', ...mid(id)); api.noise(d.x, d.y, d.z, 14, pid); if (pid) api.stat(pid, 'slams'); return true;
    },
    /** Frantic tapping while the door buckles buys up to 1.5 s more. */
    mash(id) { const s = state.doors[id]; if (s?.hp > 0 && (s.mash || 0) < 1.5) { s.hp = Math.max(0, s.hp - 0.1); s.mash = (s.mash || 0) + 0.1; } },
    bracers: id => Object.values(state.players).reduce((n, p) => n + (p.st === 'ok' && p.hold?.id === 'core:brace:' + id ? p.char === 'dex' ? POWER.brace : 1 : 0), 0), // Dex counts as two
    /** A foe pounds on a closed door for dt. True when it gives way. */
    pound(id, dt) {
      const s = state.doors[id], d = D[id]; if (s.open) return true; if (s.locked) return false;
      if (s.burst && state.chase && s.burst === state.chase.id) { self.openDoor(id); return true; }      // a door braces once per chase
      const solo = api.present().length <= 1, n = self.bracers(id), hold = s.slam === undefined ? 0.6 : solo ? state.players[api.present()[0]]?.char === 'dex' ? POWER.solo : SLAM.solo : Math.min(SLAM.max, SLAM.base + SLAM.each * n);
      s.max = hold; const before = Math.floor((s.hp || 0) / 0.7); s.hp = (s.hp || 0) + dt;
      if (Math.floor(s.hp / 0.7) !== before) { api.sfx(s.hp > hold * 0.6 ? 'door_buckle' : 'door_pound', ...mid(id)); api.shake(0.25); }
      if (s.hp < hold) return false;
      for (const [pid, p] of Object.entries(state.players)) if (p.hold?.id === 'core:brace:' + id) { p.hold = null; api.emit({ t: 'stumble', to: pid }); }
      s.open = 1; s.burst = state.chase?.id || 1; delete s.hp; delete s.slam; delete s.mash; api.sfx('door_burst', ...mid(id)); api.shake(0.7); return true;
    },
  };
  return self;
}

/** Prompts for doors. During a chase an open door offers SLAM and a closed one BRACE. */
export function doorPrompts(state, world, pid, out) {
  const p = state.players[pid];
  for (const d of DOORS) {
    if (passive(d) || Math.abs(p.y - d.y) > 1.5) continue; const s = state.doors[d.id], dist = Math.hypot(p.x - d.x, p.z - d.z); if (dist > 3) continue;
    const at = { x: d.x, y: d.y + 1.35, z: d.z, r: 2.4 };
    if (s.locked) { if (s.locked !== 'story' && state.satchel.includes(s.locked)) out.push({ id: 'core:key:' + d.id, ...at, label: 'Unlock', icon: 'key', hold: 0.8 }); else if (!state.chase) out.push({ id: 'core:locked:' + d.id, ...at, label: ROOMS[p.room === d.a ? d.b : d.a].name + ': locked', icon: 'lock', hold: 0 }); continue; }
    if (state.chase) { if (s.open) out.push({ id: 'core:slam:' + d.id, ...at, label: 'Slam', icon: 'slam', hold: 0, pri: 1 }); else { if (s.slam !== undefined || s.hp) out.push({ id: 'core:brace:' + d.id, ...at, label: 'Brace', icon: 'brace', hold: 99, pri: 1, p: s.hp ? Math.min(1, s.hp / (s.max || SLAM.solo)) : 0 }); out.push({ id: 'core:door:' + d.id, ...at, label: 'Open', icon: 'door', hold: 0 }); } continue; }
    if (s.open && !hunted(state, p)) continue;   // nobody needs a button to close a door behind them
    out.push({ id: 'core:door:' + d.id, ...at, label: s.open ? 'Close' : 'Open', icon: 'door', hold: 0, pri: s.open ? -1 : 0 });
  }
}
