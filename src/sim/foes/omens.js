// NEVER QUITE ALONE. In acts 2 to 6 the house is not allowed to go quiet for long: when nothing has been near anybody for a minute or so, something
// far off lets them know it is still there. Only ever a sound, only from out of sight, never on top of somebody speaking, and never a sound of
// somebody who is at rest. It costs nobody anything. A new act opens with one early, so that it does not open on nothing.
import { awake as up, dist, relief } from './util.js'; import { freed } from '../../shared/wings.js';
const awake = s => up(s).filter(p => !freed(s, p.room)); // not to somebody in a room that has been won back
export const OMEN = { gap: [50, 30], open: [10, 6], far: [9, 13], near: 14 };
const HUSH = [['hush_hum', 0], ['hush_step', 4.5]];
const SAY = { 2: s => s.flags.suet_rest ? HUSH : [['pot_clang', 0], ['suet_sniff', 0], ...HUSH], 3: s => s.flags.nettle_rest ? HUSH : [['nettle_creak', 0], ['ratchet_stop', 0], ['hush_step', 4.5]], 4: s => s.flags.thorne_rest ? [['hush_hum', 0]] : [['shears_snip', 0, 3], ['hedge_rustle', 0], ['shears_snip', 0, 2]], 5: s => s.flags.latch_rest ? HUSH : [['latch_ahem', 0], ['hush_step', 4.5], ['glass_tap', 0, 3]], 6: () => [['clock_turn', 4.5], ['keeper_windup', 9]] };
export default {
  id: 'omens',
  step(api, dt) {
    const s = api.state, set = SAY[s.act]; if (!set || s.scene) return; const O = api._omen ||= { act: null, t: 0, i: 0, n: 0 }, ps = awake(s); if (!ps.length) return;
    if (O.act !== s.act) { O.act = s.act; O.t = OMEN.open[0] + api.rng() * OMEN.open[1]; O.n = 0; }
    if (O.n > 0) { if ((O.d -= dt) <= 0) { O.n--; O.d = 0.55; api.sfx(O.k, O.x, O.y, O.z); } return; }
    if (relief(s) || s.chase || s.boss || s.visit || Object.values(s.foes).some(f => f.vis && f.kind !== 'sheet' && !/rest|unmasked|sit/.test(f.mode) && ps.some(p => dist(p, f) < OMEN.near && Math.abs(p.y - f.y) < 3))) { O.t = Math.max(O.t, relief(s) ? 12 : OMEN.gap[0]); return; }
    if ((O.t -= dt) > 0 || !api.quiet()) return; O.t = OMEN.gap[0] + api.rng() * OMEN.gap[1];
    const L = set(s), [k, up, n = 1] = L[O.i++ % L.length], p = ps[Math.floor(api.rng() * ps.length)], a = p.yaw + (api.rng() - 0.5) * 2.4, r = OMEN.far[0] + api.rng() * (OMEN.far[1] - OMEN.far[0]); // behind them, more often than not
    Object.assign(O, { k, n, d: 0, x: p.x + Math.sin(a) * r, y: p.y + 1 + up, z: p.z + Math.cos(a) * r });
  },
};
