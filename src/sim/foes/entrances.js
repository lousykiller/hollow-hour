// THE ANIMALS ARRIVE. One each, none before the first act is over, and each arrival is the moment that animal joins (sim/features/pets.js reads the flags).
// BENNY (act 2, straight after the first hunt). Everybody is breathing again. A shelf of loaves, and one of them has ears. Sets flags.benny_met.
// ROADIE (act 3, the west hall). A terrible growl, and by the night-light the shadow of a wolf fills the whole end wall. Then he steps out. Sets flags.roadie_met.
// The picture is `wolf_shadow` in render/scares/moments.js.
// WILLOW (act 4, back through the kitchen). Three china cats have been on that shelf since act 2. The middle one opens its eyes. Sets flags.willow_met.
// THE SHARK (act 4, the maze, once, only if Benny is the one who is out). Something swims under the snow, straight at somebody, and stops at their feet. Ears.
import { NIGHTLIGHTS } from '../../shared/mapdata.js';
import { SCRIPT } from '../../shared/script.js';
import { upright, dist, sees, scare, later, yawTo, relief } from './util.js';
import { startled } from './habits.js';
export const WOLF = { growl: 1.5, snarl: 1.9, out: 3.5, line: 4.6, end: 5.4 }; // seconds after the shadow starts to rise
export const LOW = { x: -9.35, y: 0, z: -7.1, eyes: 0.3, line: 1.6, show: 1.9, end: 3.4 };
function willow(api, dt) { // on the shelf over the night-light, between two china cats that were always there; on the floor beside it in a house without the shelf
  const s = api.state, C = s.cat, Q = api.anchors.ki_shelf, CAT = Q ? { ...LOW, x: Q.x - 0.27, y: Q.h, z: Q.z } : LOW; if (!C) { if (s.flags.willow_met || relief(s) || !/^a4_(ice|panes)$/.test(s.step || '') || s.stepT < 4 || s.scene || s.chase || s.boss || s.flags.pet_busy) return; const p = upright(s).find(p => dist(p, CAT) < 6 && Math.abs(p.y) < 1 && (sees(api, p, CAT, 0.6, 6) || dist(p, CAT) < 2.4)); if (!p) return;
    const d0 = yawTo(CAT, p); s.cat = { t: 0 }; s.npcs.willow = Object.assign(s.npcs.willow || { kind: 'willow' }, { x: CAT.x, y: CAT.y, z: CAT.z, yaw: d0, mode: 'stare', vis: 0, high: CAT.y > 1 ? 1 : 0 }); s.flags.pet_busy = 'willow'; s.flags.willow_shelf = 1; scare(api, { k: 'cat_eyes', soft: 1, x: CAT.x - Math.sin(d0) * 0.2, y: CAT.y + 0.385, z: CAT.z - Math.cos(d0) * 0.2 }); return; }
  const a = C.t, d = s.npcs.willow, at = q => a < q && C.t >= q; C.t += dt; if (at(CAT.show)) { s.flags.willow_met = 1; d.vis = 1; api.sfx('meow', d.x, d.y + 0.4, d.z); } if (at(CAT.line) && SCRIPT.host_cat) { later(api, 0, 'host_cat', 'voice'); if (SCRIPT.host_cat_2) later(api, 3.4, 'host_cat_2', 'voice'); } if (at(2.6)) d.mode = 'groom'; if (C.t >= CAT.end) { s.cat = null; s.flags.pet_busy = 0; }
}
export const LOAF = { near: 6.6, ear: 0.5, ear2: 1.35, head: 2.0, line: 1.6, hop: 3.6, land: 4.15, met: 4.2, end: 6.2 };
function loaf(api, dt) { // he is there from the first second of act 2, and he is bread
  const s = api.state, Q = api.anchors.ki_loaf, f = Q ? (Q.ry || 0) * Math.PI / 180 : 0, P = Q ? { x: Q.x, y: Q.h || 0.95, z: Q.z } : { x: LOW.x, y: 0, z: LOW.z }; let B = s.loaf;
  if (!B) { if (s.flags.benny_met || !/^a2_(sneak|fuses)$/.test(s.step || '') || s.flags.pet_busy) return; s.loaf = { t: 0, on: 0 }; s.flags.pet_busy = 'benny'; s.npcs.benny = Object.assign(s.npcs.benny || { kind: 'benny' }, { ...P, yaw: Q ? f + Math.PI / 2 : 2.4, mode: 'loaf', vis: 1, look: null, up: 0 }); return; }
  const d = s.npcs.benny, a = B.t, at = q => a < q && B.t >= q; if (!d || !/^a2_(sneak|fuses|valve)$/.test(s.step || '') && !B.on) { s.loaf = null; s.flags.pet_busy = 0; s.flags.benny_met = 1; if (d) { d.mode = 'sit'; d.up = 0; d.y = 0; } return; } // nobody looked. He came along anyway
  if (!B.on) { if (s.stepT < 4 || s.scene || s.chase || s.boss) return; const m = { x: P.x, y: P.y - 0.9, z: P.z }; if (upright(s).some(p => Math.abs(p.y) < 1 && (dist(p, m) < 2 || dist(p, m) < LOAF.near && sees(api, p, m, 0.6, 7)))) B.on = 1; return; }
  B.t += dt; const t = B.t, L = LOAF; d.up = t >= L.land ? 0 : t < L.ear ? 0 : t < L.ear2 ? 0.05 + 0.12 * Math.min(1, (t - L.ear) / 0.25) : t < L.head ? 0.3 + 0.12 * Math.min(1, (t - L.ear2) / 0.25) : Math.min(1, 0.5 + (t - L.head) * 0.5);
  if (at(L.ear)) api.sfx('cloth', d.x, d.y + 0.3, d.z); if (at(L.head + 0.4)) api.sfx('dog_pant', d.x, d.y + 0.3, d.z); if (at(L.line) && SCRIPT.new_benny) later(api, 0, 'new_benny', SCRIPT.new_benny.who);
  const p = upright(s).filter(q => Math.abs(q.y) < 1.5).sort((x, y) => dist(x, d) - dist(y, d))[0]; d.look = t > L.head && p ? { x: p.x, y: p.y + 1.3, z: p.z } : null;
  if (at(L.hop)) { const k = Q ? 0.95 : 0.3; B.to = { x: P.x - Math.sin(f) * k, z: P.z - Math.cos(f) * k }; d.mode = 'hop'; } if (B.to && t < L.land) { const u = (t - L.hop) / (L.land - L.hop); d.x = P.x + (B.to.x - P.x) * u; d.z = P.z + (B.to.z - P.z) * u; d.y = Math.max(0, P.y * (1 - u * u) + 0.9 * u * (1 - u)); if (p) d.yaw += Math.atan2(Math.sin(yawTo(d, p) - d.yaw), Math.cos(yawTo(d, p) - d.yaw)) * Math.min(1, dt * 7); }
  if (at(L.land)) { d.y = 0; d.mode = 'shake'; d.up = 0; api.sfx('dog_happy', d.x, 0.4, d.z); } if (at(L.met)) s.flags.benny_met = 1; if (at(L.land + 1.1)) d.mode = 'sit'; if (t >= L.end) { d.look = undefined; s.loaf = null; s.flags.pet_busy = 0; }
}
export const SHARK = { from: 11, speed: 4.6, stop: 1.75, out: 2.9, count: 4.2, end: 7 };
function shark(api, dt) {
  const s = api.state, B = s.shark; if (!B) {
    if (s.flags.shark_done || !s.flags.benny_met || s.puz.pets && s.puz.pets.out !== 'benny' || s.flags.pet_busy || !/^a4_(lamps|sundial)$/.test(s.step || '') || !s.flags.lesson_thorne || s.stepT < 50 || relief(s) || s.scene || s.chase || api.t < (s.benny_at || 0)) return; const T = s.foes.thorne, o = s.npcs.benny; if (o && upright(s).some(p => dist(p, o) < 3 || dist(p, o) < 16 && sees(api, p, o, 0.8, 16))) return; const p = upright(s).find(p => p.room === 'maze' && !(p.snag > 0) && (!T || dist(T, p) > 15)); if (!p) return; s.benny_at = api.t + 2;
    // out of the dark at the far end of whatever they are looking down
    let best = null; for (let i = -2; i <= 2; i++) { const y = p.yaw + i * 0.3, m = api.world.ray(p.x, 0.6, p.z, p.x - Math.sin(y) * SHARK.from, 0.6, p.z - Math.cos(y) * SHARK.from, s, { low: false }) * SHARK.from - 0.6, v = m - Math.abs(i) * 0.4; if (m > 5 && (!best || v > best.v)) best = { v, x: p.x - Math.sin(y) * m, z: p.z - Math.cos(y) * m }; } if (!best) return;
    s.shark = { t: 0, ph: 0, pid: p.pid }; s.npcs.benny = Object.assign(s.npcs.benny || { kind: 'benny' }, { x: best.x, y: 0, z: best.z, yaw: yawTo(best, p), mode: 'swim', vis: 1, look: null }); s.flags.pet_busy = 'benny'; api.music('silence'); api.sfx('snow_tunnel', best.x, 0.3, best.z); return; }
  const d = s.npcs.benny, a = B.t, at = q => B.ph && a < q && B.t >= q; let p = s.players[B.pid]; if (p?.st !== 'ok') p = upright(s).find(q => q.room === 'maze'); B.t += dt; const quit = () => { s.shark = null; s.flags.pet_busy = 0; }; if (!p || !d) return quit();
  if (!B.ph) { const D = dist(d, p), y = yawTo(d, p), v = Math.min(SHARK.speed, 1.2 + B.t * 4) * dt; d.yaw = y + Math.sin(B.t * 5) * 0.12 * Math.min(1, D / 4); if (D > SHARK.stop && B.t < 8) { const m = Math.min(v, D - SHARK.stop + 0.001); d.x -= Math.sin(y) * m; d.z -= Math.cos(y) * m; if (Math.floor(B.t * 3) !== Math.floor(a * 3)) api.sfx('hedge_rustle', d.x, 0.2, d.z); return; } B.ph = 1; B.t = 0; d.mode = 'popup'; startled(s); api.shake(0.12); return; }
  d.yaw = yawTo(d, p); if (at(1.9)) api.sfx('dog_happy', d.x, 0.4, d.z); if (at(SHARK.out)) { s.flags.shark_done = 1; api.music('calm'); } if (at(SHARK.out + 0.35)) { d.mode = 'shake'; api.sfx('dog_shake', d.x, 0.4, d.z); }
  if (B.t > SHARK.count + 0.2) { const ps = upright(s).filter(q => dist(q, d) < 9), q = ps[Math.min(ps.length - 1, Math.floor((B.t - SHARK.count) * 1.35))]; if (q) { d.mode = 'count'; d.look = { x: q.x, y: (q.y || 0) + 1.2, z: q.z }; } } if (at(SHARK.end - 0.8)) api.sfx('bark', d.x, 0.5, d.z);
  if (B.t >= SHARK.end) { d.look = undefined; d.mode = 'sit'; quit(); }
}
export default {
  id: 'entrances',
  step(api, dt) {
    loaf(api, dt); willow(api, dt); shark(api, dt);
    const s = api.state, W = s.wolf, L = NIGHTLIGHTS.find(n => n.id === 'n_west');
    if (!W) { if (!/^a3_(up|dolls)$/.test(s.step || '') || s.flags.roadie_met || relief(s) || s.scene || s.chase || s.boss || s.visit || s.foes.hush && dist(s.foes.hush, L) < 14) return;
      const p = upright(s).find(p => p.room === 'westhall' && dist(p, L) < 17 && (dist(p, L) < 4.5 || dist(p, L) < 13 && sees(api, p, { x: -9, y: 5, z: 14 }, 0.55, 18))); if (!p) return;
      s.wolf = { t: 0 }; s.npcs.roadie = Object.assign(s.npcs.roadie || { kind: 'roadie' }, { x: L.x - 0.35, y: 5, z: L.z + 0.55, yaw: 0, mode: 'growl', vis: 0, on: null, shiver: 0 }); s.flags.pet_busy = 'roadie'; api.music('silence'); api.sfx('growl', -9, 6.5, 15); scare(api, { k: 'wolf_shadow', soft: 1, x: L.x, y: 5, z: L.z }); return; }
    const a = W.t, d = s.npcs.roadie, at = q => a < q && W.t >= q; W.t += dt;
    if (at(WOLF.growl)) api.sfx('growl', -9, 6.5, 15); if (at(WOLF.snarl)) { api.sfx('scare_sting_low', -9, 6.5, 15); api.shake(0.25); startled(s); }
    if (at(WOLF.out)) { s.flags.roadie_met = 1; d.vis = 1; api.sfx('tiny_bark', d.x, 5.3, d.z); }
    if (W.t > WOLF.out) { const z = L.z - 1.5, m = Math.min(Math.abs(d.z - z), 1.1 * dt), p = upright(s).sort((x, y) => dist(x, d) - dist(y, d))[0]; if (m > 1e-3) { d.z -= m; d.x += (-8.6 - d.x) * Math.min(1, dt * 2); d.yaw = 0; d.mode = 'walk'; } else { d.mode = 'sit'; if (p) d.yaw = yawTo(d, p); } }
    if (at(WOLF.line) && SCRIPT.new_roadie) { later(api, 0, 'new_roadie', 'wren'); if (SCRIPT.new_roadie_2) later(api, 5, 'new_roadie_2', 'wren'); }
    if (W.t >= WOLF.end) { s.wolf = null; s.flags.pet_busy = 0; d.mode = 'idle'; api.music('calm'); }
  },
};
