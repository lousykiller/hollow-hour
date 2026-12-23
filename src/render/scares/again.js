// THE SECOND TIME. A fight can take you more than once in a night, and a face you have just seen does not work twice. Same puppets, same length
// (1.5 s, the face on you by 0.5, lights out by 1.3), another idea each. index.js shows version 0 first and then takes turns.
import { key, pulse } from './stage.js';
const PI = Math.PI, sides = h => [[h.hl, -1], [h.hr, 1]];

export const AGAIN = {
  // Suet. You are on the block. He is all there above you, one hand each side of your head, and then only one, because he needs the other.
  catch_suet: { dur: 1.5, hero: ['heroSuet'], sfx: [[0, 'scare_pot_clang'], [0.1, 'scare_suet'], [0.62, 'scare_suet_roar'], [1.13, 'scare_pot_clang']], frame(t, s) {
    const h = s.hero('heroSuet'), p = s.aspect < 1, up = key(t, [0.34, 0], [0.62, 1, 'o']), fall = key(t, [0.98, 0], [1.12, 1, 'i']);
    h.set({ mouth: true, open: key(t, [0.5, 0], [0.72, 0.5, 'b'], [1.1, 0.62]), lid: key(t, [0.44, 0], [0.47, 1, 'l'], [0.51, 0, 'l']), wide: 1.1, look: [0.03 * Math.sin(t * 60), -0.35] });
    s.view.pitch = key(t, [0, 0], [0.12, 0.95, 'o'], [1.1, 0.85]); s.view.y = key(t, [0, 0], [0.12, -0.6, 'o']); s.view.roll = key(t, [0, 0], [0.12, -0.16, 'o'], [1.1, 0.1]); s.view.fov = key(t, [0, 0], [0.14, 12, 'o'], [1.1, 22]); s.lens(s.camera);
    s.face(h, { x: key(t, [0.04, 0.3], [0.2, 0.0, 'o'], [0.98, 0.04], [1.12, -0.1]), y: key(t, [0.04, 1.2], [0.22, p ? 0.1 : 0.16, 'o'], [1.12, 0.02]), s: key(t, [0.04, 0.2], [0.22, p ? 0.5 : 0.42, 'o'], [0.98, p ? 0.56 : 0.5], [1.12, 0.8, 'i']), dy: -0.95, pitch: key(t, [0.04, 0.9], [0.24, 0.42, 'o'], [0.62, 0.2], [1.12, 0.55, 'i']), roll: key(t, [0.04, 0.5], [0.24, 0.06, 'o'], [0.62, -0.10, 'o'], [1.12, 0.12, 'i']) });
    s.prop(h.hl, { arm: true, x: key(t, [0, -1.7], [0.12, p ? -1.05 : -0.92, 'o'], [1.1, p ? -1.0 : -0.86]), y: -0.5, z: 0.27, roll: 0.5, yaw: -0.4, curl: key(t, [0, 0.05], [0.13, 0.4, 'o']), s: 0.62 });
    s.prop(h.hr, { arm: true, x: key(t, [0, 1.7], [0.16, p ? 1.05 : 0.92, 'o'], [0.32, 0.95], [0.6, p ? 0.86 : 0.86, 'o'], [0.98, 0.92], [1.12, 0.2, 'i']), y: key(t, [0, -0.5], [0.3, -0.5], [0.6, p ? 0.18 : -0.02, 'o'], [0.98, p ? 0.24 : 0.06], [1.12, -0.9, 'i']), z: 0.36, roll: -0.5 + 0.5 * up + 0.7 * fall, yaw: 0.4 * (1 - up), curl: key(t, [0, 0.05], [0.17, 0.4, 'o'], [0.34, 0.2], [0.5, 0.95, 'o']), s: 0.62 });
    if (up > 0.02) s.prop(h.cl, { x: key(t, [0.34, 1.2], [0.6, 0.86, 'o'], [0.98, 0.92], [1.12, 0.1, 'i']), y: key(t, [0.34, -1.6], [0.6, p ? 0.16 : -0.06, 'o'], [0.98, p ? 0.22 : 0.02], [1.12, -1.0, 'i']), z: key(t, [0.34, 0.4], [0.98, 0.38], [1.12, 0.22, 'i']), roll: key(t, [0.34, -0.8], [0.62, 0.5, 'o'], [0.98, 0.32], [1.12, 0.9, 'i']), pitch: key(t, [0.98, 0.1], [1.12, 0.7, 'i']), s: 0.42 });
    s.light({ p0: [0.25, 0.4, -0.12], c0: [2.6, 1.7, 0.9], p1: [-0.5, -0.4, -0.05], c1: [0.6, 0.7, 1.1], rim: [0.7, 0.35, 0.12], far: 1.8, gain: key(t, [0, 0.4], [0.18, 1.2, 'o'], [0.62, 1.5], [1.1, 1.3]) });
    s.room(key(t, [0, 0.3], [0.12, 0.06]), [0.016, 0.005, 0.001]); s.white(pulse(t, 1.105, 0.034), [3.4, 3.6, 4]); s.black(t > 1.138 ? 1 : 0);
    s.shake([[0.1, 2.0, 0.2, 1, 0.05], [0.6, 0.9, 1, 0.4, 0.2], [1.12, 1.6, 0, 1]], h);
  } },

  // Nettle. Two china hands over your eyes. Guess who.
  catch_nettle: { dur: 1.5, hero: ['heroNettle'], sfx: [[0, 'scare_china_snap'], [0.4, 'scare_nettle'], [0.72, 'scare_china_crack'], [0.8, 'scare_china_burst'], [1.12, 'scare_china_snap']], frame(t, s) {
    const h = s.hero('heroNettle'), p = s.aspect < 1, gone = key(t, [0.34, 0], [0.5, 1, 'o']);
    h.set({ split: key(t, [0.68, 0], [0.74, 0.14, 'l'], [0.79, 0.16], [0.86, 0.5, 'b'], [1.02, 0.56], [1.12, 0.03, 'i']), glow: key(t, [0.6, 0.1], [0.86, 1]) + 0.2 * Math.sin(t * 60), look: t < 0.6 ? [0, 0.1] : [0.05 * Math.sin(t * 50), 0] });
    s.view.fov = key(t, [0, 0], [0.6, -6], [0.84, 16, 'o'], [1.12, 34, 'i']); s.view.roll = key(t, [0, 0], [0.4, 0.06], [0.84, -0.1, 'o']); s.lens(s.camera);
    s.face(h, { x: 0, y: key(t, [0.3, 0.12], [0.5, 0]), s: key(t, [0.3, 0.55], [0.52, 0.8, 'o'], [0.78, 0.92], [0.86, 0.86], [1.12, 1.9, 'i']), roll: key(t, [0.3, PI], [0.66, PI], [0.72, 0, 'o'], [1, 0.05]), yaw: 0 }); // she is upside down. Then she is not
    for (const [q, d] of sides(h)) s.prop(q, { arm: true, x: d * key(t, [0, 1.5], [0.08, 0.3, 'o'], [0.34, 0.32], [0.5, p ? 1.2 : 0.95, 'o'], [0.84, p ? 1.3 : 1.05], [1.12, 0.4, 'i']), y: key(t, [0, -0.5], [0.08, -0.12, 'o'], [0.5, -0.3], [1.12, -0.1]) + d * 0.06, z: 0.2 + 0.12 * gone, roll: -d * (0.85 - 0.3 * gone), yaw: d * 0.2, curl: key(t, [0, 0.1], [0.1, 0.18, 'o'], [0.34, 0.12], [0.5, 0.45], [1.12, 0.62]), s: 0.84 });
    s.light({ p0: [0.05, -0.42, -0.1], c0: t < 0.72 ? [2.4, 2.4, 2.6] : [3, 1.5, 0.7], c1: [0.6, 0.8, 1.7], rim: [0.35, 0.45, 0.95], gain: key(t, [0, 1.6], [0.12, 0.6], [0.34, 0.5], [0.5, 1.1, 'o'], [0.8, 1.7], [1, 1.2]) });
    s.room(key(t, [0, 0.3], [0.08, 0.0, 'o'], [0.5, 0.04])); s.black(t > 1.125 ? 1 : 0); s.shake([[0.06, 0.8, 1, 0.2, 0.03], [0.69, 0.8, 1, 0, 0.03], [0.8, 1.9, 0.3, 1, 0.28], [1.12, 1.2, 1, 0]], h);
  } },

  // Latch. He is not in front of you. You are already in the cloakroom, and that was the door. Somebody bends down to see if you are comfortable.
  catch_latch: { dur: 1.5, hero: ['heroLocker'], sfx: [[0, 'scare_latch_sink'], [0.2, 'scare_latch_grab'], [0.58, 'scare_latch'], [1.16, 'scare_latch_grab']], frame(t, s) {
    const h = s.hero('heroLocker'), p = s.aspect < 1, peek = key(t, [0.5, 0], [0.6, 1, 'o'], [1.14, 1], [1.2, 0.2, 'i']);
    h.set({ shut: key(t, [0, 0], [0.22, 1, 'i'], [0.26, 0.95, 'o'], [0.32, 1]), peek, look: t < 0.68 ? [0.5, 0.2] : t < 0.8 ? [-0.5, -0.05] : [0.02 * Math.sin(t * 66), 0.02], lamp: key(t, [0, s.noFlash ? 0.25 : 0.8], [0.2, s.noFlash ? 0.25 : 0.9], [0.32, 1.25], [1.16, 1.25], [1.22, 0, 'i']) * (0.93 + 0.07 * Math.sin(t * 70)), sway: t * 9 });
    s.view.z = key(t, [0, 0], [0.2, 0.5, 'o']); s.view.roll = key(t, [0, 0], [0.22, 0.12, 'o'], [1.2, -0.05]); s.view.fov = key(t, [0, 14], [0.24, 0, 'o'], [0.8, -4], [1.18, -14]); s.lens(s.camera);
    s.face(h, { x: 0, y: key(t, [0, 0.1], [0.3, 0.05]), s: key(t, [0, 0.42], [0.24, 0.5, 'o'], [0.5, 0.62], [0.62, p ? 1.2 : 1.35, 'o'], [0.82, p ? 1.35 : 1.6], [0.9, p ? 1.9 : 2.3, 'b'], [1.2, p ? 2.1 : 2.6]), dy: -0.08, roll: key(t, [0, 0.12], [0.3, -0.03], [1.2, 0.05]) });
    s.light({ p0: [0, -0.05, -0.5], c0: [2.2, 1.2, 0.4], p1: [-0.4, 0.5, -0.05], c1: [0.42, 0.2, 1.0], rim: [0.34, 0.14, 0.85], amb: [0.05, 0.03, 0.09], far: 1.5, gain: key(t, [0, 1.8], [0.24, 0.8], [0.6, 1.05], [1.16, 0.9], [1.22, 0.1, 'i']) });
    s.room(key(t, [0, 0.35], [0.22, 0]), [0.006, 0, 0.016]); s.black(t > 1.26 ? 1 : 0); s.shake([[0.22, 2.0, 1, 0.3, 0.05], [0.6, 1.0, 0.2, 1, 0.06], [0.9, 1.2, 1, 0.4, 0.16], [1.18, 1.0, 1, 0]], h);
  } },

  // Thorne. His lamp goes out. It comes back on three times, and each time he is nearer and the blades are round more of your neck.
  catch_thorne: { dur: 1.5, hero: ['heroThorne'], sfx: [[0, 'scare_briar_grab'], [0.3, 'scare_lantern_open'], [0.8, 'scare_thorne'], [1.12, 'scare_shears']], frame(t, s) {
    const h = s.hero('heroThorne'), p = s.aspect < 1, beat = t < 0.18 ? 0 : t < 0.5 ? 1 : t < 0.82 ? 2 : 3, q = t - [0, 0.18, 0.5, 0.82][beat], on = beat === 3 ? 1 : beat ? key(q, [0, 0], [0.05, 1, 'o'], [0.15, 0.9], [0.21, 0, 'i']) : 0;
    h.set({ open: beat === 3 ? key(q, [0, 0.2], [0.08, 0.7, 'b'], [0.28, 1.0]) : 0, burn: on * (beat === 3 ? 1.15 : 0.9) * (0.9 + 0.1 * Math.sin(t * 77)) });
    s.view.fov = key(t, [0, 0], [0.16, 8, 'o'], [0.8, -4], [0.88, 14, 'o'], [1.1, 24]); s.view.roll = key(t, [0, 0], [0.18, 0.2, 'o'], [1.1, 0]); s.view.pitch = key(t, [0, 0], [0.16, 0.2, 'o'], [0.84, 0]); s.lens(s.camera);
    if (beat && on > 0.02) s.face(h, { ...[0, { x: p ? 0.2 : 0.42, y: 0.32, s: 0.2, roll: 0.1 }, { x: p ? -0.15 : -0.3, y: 0.12, s: p ? 0.42 : 0.46, roll: -0.7 }, { x: 0.02 * Math.sin(t * 50), y: 0, s: key(q, [0, 0.6], [0.08, 0.82, 'b'], [0.28, 0.92]), roll: 0.12 }][beat] });
    h.sh.shear(key(t, [0, 1.25], [0.5, 1.0], [0.82, 0.8], [1.02, 0.75], [1.1, 0, 'i'])); s.prop(h.sh, { x: 0, y: key(t, [0, -2.8], [0.3, -1.75, 'o'], [0.82, -1.4], [1.1, -0.95, 'i']), z: 0.33, s: 0.66 });
    s.light({ p0: [0, 0, -0.18], c0: [3.2, 1.45, 0.45], p1: [0.5, 0.6, -0.1], c1: [0.35, 0.55, 1.2], rim: [0.35, 0.5, 1.05], amb: [0.03, 0.04, 0.08], far: 1.6, gain: 0.12 + (beat === 3 ? 1.3 : 1.1) * on });
    s.room(key(t, [0, 0.3], [0.16, 0.03]), [0.03 * on, 0.011 * on, 0.002]); s.black(t > 1.105 ? 1 : 0);
    s.shake([[0.04, 0.8, 1, 0.3, 0.08], [0.83, 1.7, 0.3, 1, 0.16], [1.1, 1.6, 1, 0]], h);
  } },

  // The Keeper. A brass hand from behind you shuts over your face, a finger at a time. He leans in to the last gap, with the good eye.
  catch_keeper: { dur: 1.5, hero: ['heroKeeper'], sfx: [[0, 'scare_brass_grab'], [0.44, 'scare_keeper'], [0.86, 'scare_brass_shut'], [1.16, 'scare_keeper_fist']], frame(t, s) {
    const h = s.hero('heroKeeper'), p = s.aspect < 1;
    h.set({ open: key(t, [0.4, 0.1], [0.56, 0.9, 'o'], [0.86, 0.6], [1.1, 1]), glow: 0.6 + 0.35 * Math.sin(t * 55), look: [0.03 * Math.sin(t * 61), 0.02], tick: Math.floor(t * 24) * 0.35 });
    s.view.yaw = key(t, [0, 0], [0.1, 0.5, 'o'], [0.4, 0.35], [0.5, 0, 'o']); s.view.roll = key(t, [0, 0], [0.12, -0.25, 'o'], [0.86, 0.1], [1.14, 0.3]); s.view.fov = key(t, [0, 0], [0.44, 0], [0.56, 12, 'o'], [1.14, -6]); s.view.z = key(t, [0, 0], [0.12, 0.25, 'o'], [1.1, 0.4]); s.lens(s.camera);
    s.face(h, { x: key(t, [0.34, 1.4], [0.52, 0.0, 'o'], [1.1, 0.12]), y: key(t, [0.34, -0.3], [0.52, 0, 'o'], [1.1, 0.02]), s: key(t, [0.34, 0.7], [0.54, 0.95, 'o'], [0.84, 1.05], [1.14, 1.55, 's']), roll: key(t, [0.34, -0.7], [0.54, 0.16, 'o'], [1.1, 0.02]), yaw: key(t, [0.34, -0.7], [0.54, 0.05, 'o']) });
    for (const [q, d] of sides(h)) { const late = d < 0 ? 0 : 0.12; s.prop(q, { arm: true, x: d * key(t, [late, 1.8], [late + 0.14, p ? 1.1 : 0.7, 'o'], [0.4, p ? 1.35 : 0.7], [0.8, p ? 1.3 : 0.66], [1.14, p ? 0.5 : 0.3, 'i']), y: (p ? -0.3 : -0.22) + d * 0.22, z: key(t, [0, 0.3], [0.8, 0.28], [1.14, 0.24]), roll: -d * 0.9, yaw: d * 0.25, curl: key(t, [late, 0], [late + 0.18, 0.2, 'o'], [0.5, 0.12], [0.8, 0.2], [0.9, 0.36, 'o'], [1.0, 0.42], [1.14, 0.7, 'i']), s: 0.7 }); }
    s.light({ p0: [-0.2, -0.4, -0.12], c0: [3.1, 2.0, 1.1], p1: [0.5, 0.3, -0.05], c1: [1.5, 1.05, 0.4], rim: [0.4, 0.5, 1.0], gain: key(t, [0, 1.8], [0.2, 0.9], [0.44, 0.9], [0.54, 1.5, 'o'], [1.1, 1]) });
    s.room(key(t, [0, 0.35], [0.4, 0.2], [0.6, 0.06])); s.edge(key(t, [0, 0], [0.5, 0.4], [1.1, 0.9])); s.black(t > 1.15 ? 1 : 0); s.shake([[0.1, 1.5, 1, 0.2, 0.05], [0.52, 1.4, 0.4, 1, 0.16], [0.88, 1.0, 1, 0, 0.03], [1.15, 1.6, 0.3, 1]], h);
  } },
};
