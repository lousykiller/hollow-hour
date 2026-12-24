// The house shuts. The door slams behind the party, the lamps go, and the second hand of the great clock tries three times to get past 3:07.
import { cueAt, SCENES } from '../../../shared/scenes.js';
import { strain } from '../../../shared/clocktry.js';
import { mix, smooth } from '../kit.js';

const at = id => cueAt('title', id), SLAM = at('door_slam'), POP = at('lights_pop'), TRIES = SCENES.title.tries, DIAL = TRIES[0] - 0.9, BELL = TRIES.at(-1) + 1.6, END = SCENES.title.dur, BACK = 13.0, SEEN = at('small_gasp') - 0.7, SHH = at('hush_shh'), GONE = SHH + 2.9; // DIAL: up to the clock. BELL: it has been dragged back for good. // BACK: somebody on the balcony
const FACE = [0, 7.2, 0.6], HER = [0.9, 13.75];

export default function title(c) {
  const S = c.party, cast = {}, n = S.length, back = () => c.render.camera.aspect > 1.2 ? 0 : 1.2; // an upright phone stands further off, to get all four in
  S.forEach((p, i) => {
    const x = (i - (n - 1) / 2) * 1.05, z = 10.6 + (i % 2) * 0.45, turn = 180 - (i - (n - 1) / 2) * 14;
    cast['p' + i] = { kind: p.char, variant: p.variant, wear: p.wear, path: [[0, x * 0.9, z + 1.1, 0], [1.1, x, z, 0], [SLAM + 0.1, x, z, 0], [SLAM + 0.45, x, z, turn], [POP + 0.5, x, z, turn], [POP + 1.1, x, z, 0], [SEEN + 0.1 + i * 0.42, x, z, 0], [SEEN + 0.75 + i * 0.42, x, z, i % 2 ? 160 : -160]],
      acts: [[0, { look: 'clock', face: 'neutral', torch: 1, beam: 0 }], [SLAM + 0.05 + i * 0.06, { look: 'door', face: 'scared', anim: 'scream', torch: 1, beam: 0 }], [SLAM + 0.75, { look: 'door', face: 'scared', torch: 1, beam: 0 }], [POP + 0.4, { look: 'clock', face: 'scared', torch: 1, beam: 0 }], [SEEN + i * 0.42, { look: 'her', face: 'scared', torch: 1, beam: 0 }]] };
  });
  // she was up there the whole time. One long finger comes up. When we look again, she is not
  cast.her = { kind: 'hush', voice: 'hush', from: BACK - 0.05, to: GONE, y: 5, path: [[0, ...HER, 0]], acts: [[0, { mode: 'still', lit: 0.55, look: 'mid', pitch: -0.3 }], [SHH - 1.0, { mode: 'patrol', raise: 1.3, lit: 0.8, look: 'mid', pitch: -0.3 }]] };
  const shots = [
    { t: 0, pos: [[0.7, 1.1, 5.9], [0.4, 1.25, 6.7]], look: [[0, 1.35, 13], [0, 1.35, 13]], fov: [44, 40], hand: 0.8, key: () => [[-2.6, 3.0, 5.5], [0, 1.2, 11]] }, // their faces, the open door behind them
    { t: POP - 0.15, pos: [[0.5, 0.45, 14.2], [0.3, 0.6, 13.4]], look: [[0, 3.4, 0], [0, 5.0, 0]], fov: [62, 58], hand: 0.8 },
    { t: DIAL, pos: [[0, 5.7, 8.4], [0, 6.9, 6.1]], look: u => c.render.camera.aspect > 1.2 ? [mix(0.1, 1.25, smooth(0.35, 1, u)), mix(7.05, 7.3, u), 0.6] : [0.14, mix(6.7, 6.9, u), 0.6], fov: [38, 32], hand: 0.25, ease: 'io', key: () => [[1.8, 4.2, 6], FACE] },
    { t: BACK, pos: u => [mix(-0.5, -0.4, u), 0.78, mix(6.6, 6.9, u) - back()], look: [[0.1, 3.5, 13], [0.15, 3.75, 13]], fov: [60, 54], hand: 0.6, key: () => [[0.2, 1.5, 7.4], [1.0, 6.6, 13.6]] }, // they look at the clock. Nobody looks up
    { t: SEEN + 0.9, pos: [[-0.3, 1.9, 7.4], [0.75, 6.95, 10.9]], look: [[0.5, 5.2, 13.75], [HER[0], 7.1, 13.75]], fov: [52, 36], hand: 0.4, ease: 'io', key: () => [[0.1, 5.6, 11.2], [0.9, 6.9, 13.7]] }, // and up to her
    { t: SHH + 0.5, pos: [[0.75, 6.95, 10.9], [0.8, 6.95, 11.4]], look: [[HER[0], 7.1, 13.75], [HER[0], 7.17, 13.75]], fov: [36, 32], hand: 0.4, key: () => [[0.1, 5.6, 11.2], [0.9, 6.9, 13.7]] },
    { t: GONE, pos: u => [mix(-0.5, -0.4, u), 0.78, mix(6.8, 7.1, u) - back()], look: [[0.1, 3.5, 13], [0.15, 3.65, 13]], fov: [60, 56], hand: 0.8, key: () => [[0.2, 1.5, 7.4], [1.0, 6.6, 13.6]] }, // the four of them, and nobody up there
  ];
  return {
    cast, shots, room: 'foyer',
    state(T, V) { V.doors.d_front = { ...V.doors.d_front, open: T < SLAM - 0.12 ? mix(1, 0.75, smooth(0.1, SLAM, T)) : 0 }; V.lights.foyer = T < POP ? 'dim' : 'off'; V.clocktry = tryAt(T); },
    tick(T, dt, cam) {
      mark('door', [0, 1.6, 16]); mark('clock', FACE); mark('mid', [0, 1.2, 10]); { const h = c.head('her'); mark('her', T > BACK ? h : [HER[0], 6.9, HER[1]]); }
      if (T < SLAM) c.light(0, 2.2, 14.6, 0x9db8ff, 3.5 * (1 - smooth(SLAM - 0.3, SLAM, T)), 9); // the snow outside, going
      else c.light(0, 2.0, 9.6, 0xffd9a8, 1.6, 5); // their own flashlights
      if (T > DIAL - 0.1) c.light(0, 7.2, 2.6, 0xffe2b0, 3, 6);
    },
    fade: T => T < 0.25 ? 1 - T / 0.25 : T > END - 0.45 ? smooth(END - 0.45, END - 0.05, T) : 0,
    fear: T => T > BACK ? 0.7 : 0,
    screen: T => ({ title: T > BELL && T < BACK - 0.05 ? { text: c.text('a0_title'), t: T - BELL, slam: 1 } : null }),
  };
  /** The hand at T: whichever try is on, each a little harder than the last. What hangs in the hall shivers only for the third. */
  function tryAt(T) { const i = TRIES.findLastIndex(t => T >= t); if (i < 0) return { pull: 0, shake: 0, shiver: 0 }; const q = strain(T - TRIES[i]), k = 0.72 + 0.14 * i; return { pull: q.pull * k, shake: q.shake * k, shiver: i === TRIES.length - 1 ? q.shiver : 0 }; }
  function mark(id, p) { const h = c.marks[id] ||= [0, 0, 0]; h[0] = p[0]; h[1] = p[1]; h[2] = p[2]; }
}
