// THE SECOND TIME. A fight can take you more than once in a night, and a face you have just seen does not work twice. Same puppets, same length
// (1.5 s, the face on you by 0.5, lights out by 1.3), another idea each. index.js shows version 0 first and then takes turns.
import { key, pulse } from './stage.js';
const PI = Math.PI, sides = h => [[h.hl, -1], [h.hr, 1]];

export const AGAIN = {
  // Suet. The big pot comes down over your head. He bends, and looks in to see if it is done.
  catch_suet: { dur: 1.5, hero: ['heroSuet'], sfx: [[0, 'scare_pot_clang'], [0.34, 'scare_suet'], [0.8, 'scare_suet_roar'], [1.14, 'scare_pot_clang']], frame(t, s) {
    const h = s.hero('heroSuet'), p = s.aspect < 1; h.set({ mouth: false, open: 0, lid: key(t, [0.3, 1], [0.42, 0, 'o'], [0.6, 0], [0.64, 1, 'l'], [0.68, 0, 'l']), wide: key(t, [0.4, 1], [0.78, 1.05], [0.86, 1.3, 'b']), look: t < 0.56 ? [-0.55, 0.1] : t < 0.7 ? [0.5, 0.1] : [0.02 * Math.sin(t * 70), 0] });
    s.view.pitch = key(t, [0, 0], [0.1, 0.55, 'o'], [1.1, 0.45]); s.view.roll = key(t, [0, 0], [0.12, 0.2, 'o'], [1.1, -0.1]); s.view.fov = key(t, [0, 0], [0.4, -4], [0.84, 16, 'o'], [1.1, 24]); s.view.y = key(t, [0, 0], [0.12, -0.35, 'o']); s.lens(s.camera);
    s.face(h, { x: key(t, [0.28, 1.1], [0.46, 0.06, 'o'], [0.8, 0]), y: key(t, [0.28, 0.9], [0.46, 0, 'o']), s: key(t, [0.28, 0.8], [0.5, 1.15, 'o'], [0.78, 1.3], [0.88, 1.75, 'b'], [1.12, 2.3, 'i']), dy: 0.12, roll: key(t, [0.28, 1.3], [0.48, 0.5, 'o'], [0.78, 0.35], [0.88, 0.1, 'o']) });
    s.light({ p0: [0.1, 0.35, -0.08], c0: [3.4, 1.8, 0.8], p1: [-0.5, -0.4, -0.05], c1: [0.6, 0.7, 1.1], rim: [0.7, 0.35, 0.12], far: 1.2, gain: key(t, [0.28, 0.2], [0.44, 1.15, 'o'], [0.84, 1.6], [1.1, 1.2]) });
    s.room(key(t, [0, 0.3], [0.1, 0.05]), [0.012, 0.004, 0]); s.iris(key(t, [0, 2.8], [0.1, 0.95, 'i'], [0.14, 1.08, 'o'], [0.8, 1.0], [0.9, 1.25, 'o'], [1.12, 0.1, 'i']), [0.32, 0.17, 0.06]); s.black(t > 1.13 ? 1 : 0);
    s.shake([[0.1, 2.4, 0.2, 1, 0.06], [0.84, 1.3, 1, 0.4, 0.26], [1.13, 1.2, 0, 1]], h);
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

  // Latch. You look at the floor for him. He is on the ceiling.
  catch_latch: { dur: 1.5, hero: ['heroLatch'], sfx: [[0, 'scare_latch_sink'], [0.34, 'scare_latch'], [0.62, 'scare_latch_grab']], frame(t, s) {
    const h = s.hero('heroLatch'), p = s.aspect < 1, up = key(t, [0.68, 0], [1.2, 1, 's']);
    h.set({ open: key(t, [0.36, 0], [0.5, 0.4, 'o'], [0.62, 0.45], [0.72, 1.05, 'b'], [1.1, 1.05], [1.25, 0.1]), grin: key(t, [0.3, 0.1], [0.42, 1, 'o'], [1.2, 0.95], [1.28, 0]), eye: key(t, [0.22, 0], [0.32, 1.6, 'o'], [1.2, 1], [1.32, 0]) * (0.92 + 0.08 * Math.sin(t * 90)), body: t > 0.26 && t < 1.22 ? 1 : 0 });
    s.view.pitch = key(t, [0, 0], [0.12, -0.55, 'o'], [0.24, -0.5], [0.38, 0.95, 'o'], [1.2, 1.1]); s.view.y = 1.2 * up; s.view.roll = key(t, [0.38, 0], [0.7, -0.2], [1.2, 0.6]); s.view.fov = key(t, [0, 0], [0.4, 10, 'o'], [1.2, 34]); s.lens(s.camera);
    s.face(h, { x: 0.02 * Math.sin(t * 9), y: key(t, [0.24, 1.3], [0.42, 0.04, 'o'], [1.2, 0]), dy: -0.2, s: key(t, [0.24, 0.9], [0.44, p ? 1.05 : 1.45, 'o'], [0.62, p ? 1.12 : 1.55], [0.72, p ? 1.2 : 1.9, 'b'], [1.2, 1.1]), roll: PI + key(t, [0.24, -0.4], [0.46, 0.1, 'o'], [1.2, -0.4]) });
    for (const [q, d] of sides(h)) s.prop(q, { arm: true, x: d * key(t, [0.4, 0.9], [0.56, 0.8, 'o'], [0.74, p ? 0.8 : 0.62, 'o'], [1.2, 0.5]), y: key(t, [0.4, 1.8], [0.58, 0.45, 'o'], [0.72, 0.1, 'i'], [1.2, 0.5]), z: key(t, [0.4, 0.5], [0.74, 0.3]), roll: PI + d * 0.4, yaw: d * 0.3, curl: key(t, [0.5, 0], [0.64, 0.05], [0.74, 0.55, 'o'], [1.2, 0.62]), s: 0.72 });
    s.light({ p0: [0, 0.05, -0.12], c0: [1.5, 0.75, 0.22], p1: [-0.5, 0.6, -0.05], c1: [0.35, 0.14, 0.95], rim: [0.32, 0.13, 0.85], amb: [0.03, 0.015, 0.06], far: 1.1, gain: key(t, [0.24, 0.3], [0.42, 1.5, 'o'], [1.1, 0.7]) });
    s.room(key(t, [0, 0.35], [0.3, 0.16], [0.44, 0.07], [1, 0]), [0.006, 0, 0.016]); s.iris(key(t, [0.7, 2.6], [1.24, 0.5, 's'], [1.25, 9]), [0.22, 0.05, 0.6]); s.black(t > 1.36 ? 1 : 0);
    s.shake([[0.38, 1.2, 0.2, 1, 0.08], [0.72, 1.5, 1, -0.6, 0.14], [0.95, 0.6, 1, 1, 0.2]], h);
  } },

  // Thorne. You hear them first. The blades open round your head, and by the light between them he looks for a good place to cut.
  catch_thorne: { dur: 1.5, hero: ['heroThorne'], sfx: [[0, 'scare_briar_grab'], [0.3, 'scare_lantern_open'], [0.36, 'scare_thorne'], [1.1, 'scare_shears']], frame(t, s) {
    const h = s.hero('heroThorne'), p = s.aspect < 1;
    h.set({ open: key(t, [0.3, 0.05], [0.4, 0.5, 'b'], [0.8, 0.7], [1.1, 1.15]), burn: key(t, [0.26, 0], [0.34, 2, 'o'], [0.44, 1.1], [1.1, 1]) * (0.9 + 0.1 * Math.sin(t * 77)) });
    s.view.fov = key(t, [0, 0], [0.3, -6], [0.38, 10, 'o'], [1.08, 24]); s.view.roll = key(t, [0, 0], [0.3, -0.12], [0.4, 0.14, 'o'], [1.08, 0]); s.lens(s.camera);
    if (t > 0.26) s.face(h, { x: key(t, [0.26, 0.1], [0.4, -0.05], [0.74, 0.08], [1.08, 0]), y: key(t, [0.26, 0.15], [0.42, 0.02, 'o']), s: key(t, [0.26, 0.5], [0.4, 0.78, 'o'], [0.9, 0.9], [1.08, 1.08]), roll: key(t, [0.26, 0.5], [0.42, 0.34, 'o'], [0.62, 0.34], [0.72, -0.34, 'o'], [1.0, -0.2]), yaw: 0 });
    h.sh.shear(key(t, [0, 0], [0.22, 0.85, 'o'], [1.0, 0.95], [1.09, 0, 'i'])); s.prop(h.sh, { x: 0, y: key(t, [0, -2.6], [0.2, p ? -1.15 : -1.3, 'o'], [0.95, -1.2], [1.08, -0.95, 'i']), z: 0.33, s: 0.66 });
    s.light({ p0: [0, 0, -0.18], c0: [3.2, 1.45, 0.45], p1: [0.5, 0.6, -0.1], c1: [0.35, 0.55, 1.2], rim: [0.35, 0.5, 1.05], amb: [0.04, 0.05, 0.09], far: 0.9, gain: key(t, [0, 0.5], [0.26, 0.45], [0.34, 2.2, 'o'], [0.6, 1.25]) });
    s.room(key(t, [0, 0.3], [0.2, 0.1], [0.4, 0.05]), [0.04 * key(t, [0.28, 0], [0.36, 1]), 0.014, 0.002]); s.white(key(t, [0.31, 0], [0.33, 0.5, 'l'], [0.36, 0]), [5, 3.6, 1.9]); s.black(t > 1.095 ? 1 : 0);
    s.shake([[0.04, 0.6, 1, 0.3, 0.1], [0.33, 1.5, 0.3, 1, 0.16], [1.09, 1.6, 1, 0]], h);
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
