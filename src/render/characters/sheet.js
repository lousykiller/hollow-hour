// THE TWELFTH. Eleven figures stand under dust sheets on the little stage at the end of the East Hall. This one stands in front of them.
// kind 'sheet'. Modes: stand (perfectly still), fall (whatever was holding it up is gone). Forward is -Z. There is nothing under the hem, not even feet.
import * as THREE from 'three';
import { clamp, smooth, surface, blob, Rig, Builder, skinned, cached, bodyMaterial } from './core.js';
import { Character } from './base.js';
const TAU = Math.PI * 2, H = 1.6, DEFS = [['root', null, 0, 0, 0], ['mid', 'root', 0, 0.75, 0], ['top', 'mid', 0, 0.5, 0]];
const PROF = [[0, 0.37], [0.12, 0.335], [0.45, 0.285], [0.85, 0.25], [1.12, 0.235], [1.24, 0.2], [1.31, 0.128], [1.36, 0.112], [1.42, 0.126], [1.5, 0.124], [1.57, 0.084], [1.6, 0.002]];
const wide = y => { let i = 0; while (i < PROF.length - 2 && y > PROF[i + 1][0]) i++; const [a, r] = PROF[i], [b, q] = PROF[i + 1], k = clamp((y - a) / (b - a), 0, 1); return r + (q - r) * k * k * (3 - 2 * k); };
function geo() {
  const b = new Builder(DEFS), fold = (a, y) => { const k = clamp(1.36 - y, 0, 1.36) / 1.36; return 1 + k * (0.12 * Math.sin(a * 7 + 0.8 * Math.sin(a * 2)) + 0.05 * Math.sin(a * 13 + 1 + y * 2)); };
  const skin = (x, y) => y < 0.75 ? ['root', 'mid', smooth(0.1, 0.75, y)] : ['mid', 'top', smooth(0.95, 1.3, y)];
  b.add(surface(64, 46, (u, v) => { const a = u * TAU, y = 0.008 + v * (H - 0.008), r = wide(y) * fold(a, y), q = smooth(0.55, 1.12, y) * (1 - smooth(1.22, 1.36, y)), sh = 1 + 0.24 * q; return [Math.sin(a) * r * sh, y + (v < 0.03 ? 0.02 * Math.sin(a * 5) + 0.02 : 0), Math.cos(a) * r * (0.92 - 0.1 * q) - 0.05 * smooth(1.25, 1.55, y)]; }, { flip: true }),
    { color: '#c9c8cc', tile: 'weave', rough: 1, skin, paint: (x, y, z, c) => { const a = Math.atan2(x, z); c.multiplyScalar((0.68 + 0.32 * smooth(0, 0.5, y)) * (1 - 0.3 * smooth(0.2, 1, -Math.sin(a * 7 + 0.8 * Math.sin(a * 2))) * clamp(1.3 - y, 0, 1))); // two places where the cloth has gone damp, about where eyes would be, and a third
      const d = (px, py, w, h) => z < 0 && y > 1.2 ? Math.exp(-(((x - px) / w) ** 2) - (((y - py) / h) ** 2)) : 0; c.multiplyScalar(1 - 0.72 * Math.max(d(-0.045, 1.47, 0.02, 0.026), d(0.045, 1.47, 0.02, 0.026)) - 0.45 * d(0, 1.395, 0.026, 0.014)); if (y < 0.1) c.multiplyScalar(0.7); } });
  b.add(blob(0.34, 0.004, 0.32, { w: 20, h: 6 }), { color: '#050507', rough: 1, bone: 'root', p: [0, 0.006, 0] });
  return b.build();
}
export function createSheet() {
  const c = new Character(H); c.kind = 'sheet'; const rig = new Rig(DEFS), mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: 0x86a8e8, rimAmt: 0.5 })), m = skinned(cached('sheet', geo), rig, mat); m.frustumCulled = false; c.body.add(m); c.anchor('head', rig.by.top, 0, 0.2, 0); c.rig = rig;
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); c.place(dt, s); const mode = s.mode || 'stand'; c.tick(mode, dt); const t = mode === 'fall' ? s.modeT ?? c.animT : 0;
    // held up for a moment by nothing, then the head goes, then the rest of it, and the air comes out along the floor
    const head = smooth(0.08, 0.3, t), down = smooth(0.16, 0.62, t) ** 1.5, puff = Math.sin(smooth(0.3, 1.1, t) * Math.PI);
    rig.by.top.position.y = 0.5 - 0.34 * head; rig.by.top.rotation.x = 0.13 + 0.5 * head; rig.by.top.scale.setScalar(1 - 0.35 * head); rig.by.mid.rotation.set(0.05 + 0.2 * down, 0.5 * down, 0.12 * Math.sin(t * 9) * down * (1 - down));
    c.body.scale.set(1 + 0.75 * down + 0.12 * puff, 1 - 0.945 * down, 1 + 0.6 * down + 0.12 * puff); c.light(s, dt);
  };
  c.update(0, {}); c.placed = false; return c;
}
export const SHEET_KINDS = { sheet: createSheet };
