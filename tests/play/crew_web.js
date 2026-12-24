// "With bots" in Settings, Chapters: the test bots take the empty seats of a game played alone, so that one person can see what a party of four sees.
// For testing only. They run on this phone, inside the same simulation, as three more players: same prompts, same intents, same rules.
import { rig } from '../foes/bots.js'; import { crew } from './crew.js';
const CAST = ['milo', 'sage', 'dex', 'ivy'], ID = 'bot';

/** Wraps a host simulation whose settings say { bots: n }. Everything else about it stays as it was. */
export function withBots(sim, seed = (Math.random() * 1e6) | 0) {
  const s = sim.state, n = Math.min(3, s.settings.bots | 0); if (!n) return sim;
  const ids = Array.from({ length: n }, (_, i) => ID + i), { step, drain, removePlayer } = sim; let g = null, team = null;
  const human = () => Object.entries(s.players).find(([id]) => !ids.includes(id));
  const seats = () => { // in the lobby they take the characters nobody has picked
    const free = CAST.filter(c => c !== human()[1].char); ids.forEach((id, i) => { const p = s.players[id]; if (!p || p.st === 'away') sim.addPlayer(id, { slot: i + 1, char: p?.char || free[i], name: 'Bot ' + (i + 1) }); else if (s.lobby) p.char = free[i]; }); // never a pick of their own: the person may take any of the four
  };
  const wake = () => { g = rig(n, seed, 0.6, { sim, ids, chars: ids.map(id => s.players[id].char) }); for (const b of g.bots) { const p = s.players[b.pid]; b.m.teleport({ x: p.x, y: p.y, z: p.z, yaw: p.yaw, n: p.tpN }); } team = crew(g); };
  sim.removePlayer = id => { if (!ids.includes(id)) removePlayer(id); }; // the session only knows real phones
  sim.drain = () => { const list = drain(); g?.hear(list); return list; };
  sim.step = dt => {
    if (human()) {
      seats(); if (!s.lobby) {
        if (!g) wake(); const d = s.scene?.data; if (d) for (const id of ids) { if (d.wait && !d.here?.[id]) sim.intent(id, { t: 'here' }); if (d.skip?.[human()[0]] && !d.skip[id]) sim.intent(id, { t: 'skip' }); }
        team.tick(); g.move(team.brain);
      }
    }
    step(dt);
  };
  return sim;
}
