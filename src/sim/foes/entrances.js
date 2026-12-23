// THE ANIMALS ARRIVE. One each, and neither before the first act is over.
// WILLOW (act 2, straight after the first hunt). Everybody is breathing again. By the night-light two eyes open in the dark, look round, blink, and there is a cat. Sets flags.willow_met.
// ROADIE (act 3, the west hall). A terrible growl, and by the night-light the shadow of a wolf fills the whole end wall. Then he steps out.
// Plays once, for whoever comes down the hall. Sets flags.roadie_met; before that there is no Roadie. The picture is `wolf_shadow` in render/scares/moments.js.
import { NIGHTLIGHTS } from '../../shared/mapdata.js';
import { SCRIPT } from '../../shared/script.js';
import { upright, dist, sees, scare, later, yawTo } from './util.js';
import { startled } from './habits.js';
export const WOLF = { growl: 1.5, snarl: 1.9, out: 3.5, line: 4.6, end: 5.4 }; // seconds after the shadow starts to rise
export const LOW = { x: -9.35, y: 0, z: -7.1, eyes: 0.3, line: 1.6, show: 1.9, end: 3.4 };
function willow(api, dt) { // on the shelf over the night-light, between two china cats that were always there; on the floor beside it in a house without the shelf
  const s = api.state, C = s.cat, Q = api.anchors.di_shelf, CAT = Q ? { ...LOW, x: Q.x - 0.27, y: Q.h, z: Q.z } : LOW; if (!C) { if (s.flags.willow_met || !/^a2_(sneak|fuses)$/.test(s.step || '') || s.stepT < 4 || s.scene || s.chase || s.boss) return; const p = upright(s).find(p => dist(p, CAT) < 6 && Math.abs(p.y) < 1 && (sees(api, p, CAT, 0.6, 6) || dist(p, CAT) < 2.4)); if (!p) return;
    const d0 = yawTo(CAT, p); s.cat = { t: 0 }; s.npcs.willow = Object.assign(s.npcs.willow || { kind: 'willow' }, { x: CAT.x, y: CAT.y, z: CAT.z, yaw: d0, mode: 'stare', vis: 0, high: CAT.y > 1 ? 1 : 0 }); s.flags.pet_busy = 'willow'; scare(api, { k: 'cat_eyes', soft: 1, x: CAT.x - Math.sin(d0) * 0.2, y: CAT.y + 0.385, z: CAT.z - Math.cos(d0) * 0.2 }); return; }
  const a = C.t, d = s.npcs.willow, at = q => a < q && C.t >= q; C.t += dt; if (at(CAT.show)) { s.flags.willow_met = 1; d.vis = 1; api.sfx('meow', d.x, d.y + 0.4, d.z); } if (at(CAT.line) && SCRIPT.host_cat) later(api, 0, 'host_cat', 'voice'); if (at(2.6)) d.mode = 'groom'; if (C.t >= CAT.end) { s.cat = null; s.flags.pet_busy = 0; }
}
export default {
  id: 'entrances',
  step(api, dt) {
    willow(api, dt);
    const s = api.state, W = s.wolf, L = NIGHTLIGHTS.find(n => n.id === 'n_west');
    if (!W) { if (!/^a3_(up|dolls)$/.test(s.step || '') || s.flags.roadie_met || s.scene || s.chase || s.boss || s.visit || s.foes.hush && dist(s.foes.hush, L) < 14) return;
      const p = upright(s).find(p => p.room === 'westhall' && dist(p, L) < 17 && (dist(p, L) < 4.5 || dist(p, L) < 13 && sees(api, p, { x: -9, y: 5, z: 14 }, 0.55, 18))); if (!p) return;
      s.wolf = { t: 0 }; s.npcs.roadie = Object.assign(s.npcs.roadie || { kind: 'roadie' }, { x: L.x - 0.35, y: 5, z: L.z + 0.55, yaw: 0, mode: 'growl', vis: 0, on: null, shiver: 0 }); s.flags.pet_busy = 'roadie'; api.music('silence'); api.sfx('growl', -9, 6.5, 15); scare(api, { k: 'wolf_shadow', soft: 1, x: L.x, y: 5, z: L.z }); return; }
    const a = W.t, d = s.npcs.roadie, at = q => a < q && W.t >= q; W.t += dt;
    if (at(WOLF.growl)) api.sfx('growl', -9, 6.5, 15); if (at(WOLF.snarl)) { api.sfx('scare_sting_low', -9, 6.5, 15); api.shake(0.25); startled(s); }
    if (at(WOLF.out)) { s.flags.roadie_met = 1; d.vis = 1; api.sfx('tiny_bark', d.x, 5.3, d.z); }
    if (W.t > WOLF.out) { const z = L.z - 1.5, m = Math.min(Math.abs(d.z - z), 1.1 * dt), p = upright(s).sort((x, y) => dist(x, d) - dist(y, d))[0]; if (m > 1e-3) { d.z -= m; d.x += (-8.6 - d.x) * Math.min(1, dt * 2); d.yaw = 0; d.mode = 'walk'; } else { d.mode = 'sit'; if (p) d.yaw = yawTo(d, p); } }
    if (at(WOLF.line) && SCRIPT.new_roadie) later(api, 0, 'new_roadie', 'wren');
    if (W.t >= WOLF.end) { s.wolf = null; s.flags.pet_busy = 0; d.mode = 'idle'; api.music('calm'); }
  },
};
