// The wardrobe opens. You have been looking for her all night, and she is not going to make a thing of it.
import { cueAt } from '../../../shared/scenes.js';

const ONE = cueAt('wren_found', 'a3_wren_found_1'), HUG = cueAt('wren_found', 'a3_wren_found_2');
export default function found(c) {
  const who = c.data.pid, W = { x: -22.1, z: -3.4 }, first = c.state.players[who], out = Math.min(1, Math.max(0.1, (first ? first.x : -19.8) - 1.7 - W.x)); // she stops short of whoever opened the door
  return {
    free: true, room: 'piproom', seen: [[-19.4, 6.5, -3.0], [-22, 6.1, -3.4], 58],
    cast: { wren: { y: 5, path: [[0, W.x, W.z, 270], [0.9, W.x, W.z, 270], [2.0, W.x + out, W.z, 270], [HUG + 0.5, W.x + out, W.z, 270], [HUG + 1.3, W.x + out + 0.35, W.z, 270]], acts: [[0, { look: 'you', face: 'scared', anim: 'cold' }], [ONE - 0.1, { look: 'you', face: 'neutral' }], [ONE + 2.9, { look: 'floor', face: 'sad' }], [HUG - 0.1, { look: 'you', face: 'smile' }]] } },
    tick(T, dt, cam, view) {
      const p = view.state.players[who] || view.state.players[view.me], h = c.marks.you ||= [0, 0, 0], q = p ? [p.x, p.y + 1.5, p.z] : [-19.6, 6.5, -3.2]; for (let i = 0; i < 3; i++) h[i] = q[i];
      const f = c.marks.floor ||= [0, 0, 0]; f[0] = W.x + 2; f[1] = 5.2; f[2] = W.z + 0.8; c.light(W.x + 1.6, 6.9, W.z, 0xffc98a, 2.4, 4.5);
    },
  };
}
