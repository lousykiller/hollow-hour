// Put to rest, they stay where they came to rest, for the rest of the night: the cook by the soup, Nanny in her nursery, the butler sitting down at his door. Until now they vanished with the next chapter,
// and players heard the cook thank them for his spoon in an empty kitchen (Rama, 2026-12-26). A resident at rest is no hunter any more, so they move from state.foes to state.npcs, and nothing that listens for hunters
// (doors, pets, the red edge, throws) has to know. It is worked out new every tick, so it is the same after a reload, a lost chase or a jump to a chapter. In the tower they come to help (aid_*), so by then the house is empty.
import { AFTER } from '../../shared/scenes.js';
import { drop, yawTo } from './util.js';
const RAD = Math.PI / 180;
export const HOME = {
  suet: { while: /^a2_/, mode: 'unmasked', at(A) { const t = A.ki_soup, q = { x: t.x - 1.6, y: 0, z: t.z - 1.2 }; return { ...q, yaw: yawTo(q, t) }; } },
  nettle: { while: /^a3_nettle$/, mode: 'rest', at: () => ({ x: AFTER.nettle.foe[0], y: AFTER.nettle.y, z: AFTER.nettle.foe[1], yaw: AFTER.nettle.yaw * RAD }) },
  latch: { while: /^a5_(latch|night)$/, mode: 'sit', at: A => ({ x: A.ba_door.x, y: 0, z: A.ba_door.z + 1.2, yaw: Math.PI }) },
};
export default {
  id: 'home',
  step(api) {
    const s = api.state;
    for (const id in HOME) {
      const H = HOME[id], n = s.npcs[id];
      if (!s.flags[id + '_rest'] || !(s.act <= 6) || H.while.test(s.step || '')) { if (n?.home) delete s.npcs[id]; continue; } // still theirs to play: sim/foes/<id>.js
      const f = s.foes[id]; if (f) drop(s, id); if (n) continue;
      const q = f ? { x: f.x, y: f.y, z: f.z, yaw: f.yaw } : H.at(api.anchors); s.npcs[id] = { kind: id, ...q, mode: H.mode, home: 1 };
    }
  },
};
