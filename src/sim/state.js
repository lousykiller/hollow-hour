// The whole game as one plain-JSON object. Nothing about the game may live anywhere else.
import { DOORS, ROOMS } from '../shared/mapdata.js';

export function newState(seed = 1, settings = {}) {
  const doors = {}; for (const d of DOORS) doors[d.id] = { open: d.kind === 'arch' ? 1 : 0, locked: 0 };
  const lights = {}; for (const id in ROOMS) lights[id] = 'dim';
  return { v: 1, epoch: 0, seed: seed >>> 0, rng: (seed ^ 0x9e3779b9) >>> 0, t: 0, act: 0, step: 'a0_van', stepT: 0, objective: null, settings: { nightmare: 0, gentle: 0, ...settings },
    players: {}, satchel: [], doors, lights, puz: {}, foes: {}, npcs: {}, flags: {}, found: [], cp: null, deaths: 0, wipes: 0, catches: [], gates: {}, chase: null, boss: null, scene: null };
}
export const KIDS = ['milo', 'sage', 'dex', 'ivy'];
export function newPlayer(slot, info, spawn) {
  return { slot, char: info.char || 'milo', pick: 0, variant: 0, name: info.name || '', x: spawn.x, y: spawn.y, z: spawn.z, yaw: spawn.yaw || 0, face: spawn.yaw || 0, pitch: 0, room: null, anim: 'idle', torch: 0, sneak: 0, noise: 0, stam: 1, batt: 1,
    st: 'ok', stT: 0, hold: null, hide: null, carry: null, wear: null, emote: null, emoteT: 0, tpN: 0, rtt: 0, seen: 0, stats: { naps: 0, wakes: 0, loud: 0, pets: 0, falls: 0 } };
}
