// The house shuts. The door slams behind the party, the lamps go, and the second hand of the great clock tries three times to get past 3:07.
// Then the friends, frightened and laughing; one laugh too many; and one long move with no cut in it, from their faces up to the balcony and in on her.
import { sceneOf } from '../../../shared/scenes.js';
import { strain } from '../../../shared/clocktry.js';
import { clamp, mix, mix3, smooth } from '../kit.js';

const SLAM = 1.5, POP = 2.3, FACE = [0, 7.2, 0.6], HER = [0, 13.75], EYES = 7.55; // HER: in the middle, the tallest window right behind her
// how they stand once the clock is done with them: close together, as anybody would. x, z for one to four friends
const HUDDLE = [[[0, 10.6]], [[0.4, 10.6], [-0.38, 10.68]], [[0.76, 10.62], [0, 10.8], [-0.74, 10.58]], [[1.1, 10.66], [0.38, 10.8], [-0.36, 10.6], [-1.06, 10.86]]]; // the first can reach the second one's sleeve with a left hand

export default function title(c) {
  const TRIES = sceneOf('title').tries, DIAL = TRIES[0] - 0.9, BELL = TRIES.at(-1) + 1.6; // DIAL: up to the clock. BELL: it has been dragged back for good
  const A = c.at, { meet: MEET, laugh: LAUGH, stop: STOP, who: WHO, asks: ASKS, rise: RISE, bolt: BOLT, dont: DONT, shh: SHH } = A, END = c.dur;
  const S = c.party.slice(0, 4), cast = {}, n = S.length, H = HUDDLE[n - 1], tall = () => c.render.camera.aspect < 1.2, says = A.say; // tall: an upright phone stands further off, to get all four in
  S.forEach((p, i) => {
    const x = (i - (n - 1) / 2) * 1.05, z = 10.6 + (i % 2) * 0.45, turn = 180 - (i - (n - 1) / 2) * 14, [hx, hz] = H[i], stop = STOP[i] ?? LAUGH + 2, side = hx < 0 || (hx === 0 && n > 1) ? 1 : -1, back = RISE + 0.5 + i * 0.55, others = S.map((q, j) => 'at' + j).filter(q => q !== 'at' + i);
    const acts = [[0, { look: 'clock', face: 'neutral', torch: 1, beam: 0 }], [SLAM + 0.05 + i * 0.06, { look: 'door', face: 'scared', anim: 'scream', torch: 1, beam: 0 }], [SLAM + 0.75, { look: 'door', face: 'scared', torch: 1, beam: 0 }], [POP + 0.4, { look: 'clock', face: 'scared', torch: 1, beam: 0 }]];
    const on = (t, o) => acts.push([t, { torch: 1, beam: 0, ...o }]);
    // the talk: whoever speaks looks about, and the rest look at them. The first friend has got hold of the second one's sleeve
    on(MEET, { look: i ? 'at0' : 'front', face: 'scared' });
    says.forEach((t, k) => {
      if (k === i) { on(t - 0.15, { look: 'front', face: 'neutral' }); on(t + 1.5, { look: others[k % others.length] || 'side', face: 'neutral' }); }
      else if (k === 1 && i === 0) on(t - 0.7, { look: 'at1', face: 'scared', anim: 'tug' });
      else on(t + 0.1 + i * 0.13, { look: 'at' + k, face: i % 2 ? 'scared' : 'neutral' });
    });
    on(LAUGH + i * 0.22, { look: others[(i + 1) % others.length] || 'front', face: 'smile', anim: 'laugh' });
    on(stop - 0.15, { look: 'front', face: 'neutral' }); // his laugh is over. Whose is that?
    if (n > 1) on(LAUGH + 3.05 + i * 0.21, { look: others[i % others.length], face: 'scared' });
    if (i === ASKS) on(WHO - 0.1, { look: n > 1 ? others[0] : 'front', face: 'scared' });
    on(WHO + 1.35 + i * 0.16, { look: 'above', face: 'scared' }); // and every face comes up
    on(back, { look: 'her', face: 'scared' });
    cast['p' + i] = { kind: p.char, variant: p.variant, wear: p.wear, acts,
      path: [[0, x * 0.9, z + 1.1, 0], [1.1, x, z, 0], [SLAM + 0.1, x, z, 0], [SLAM + 0.45, x, z, turn], [POP + 0.5, x, z, turn], [POP + 1.1, x, z, 0], [MEET - 0.05, x, z, 0], [MEET - 0.05, hx, hz, -side * 12], [RISE, hx, hz, -side * 12], [back, hx, hz, -side * 12], [back + 1.3, hx, hz, side * 172]] };
  });
  // nobody is up there, until the lightning. Then she was there the whole time. One long finger comes up
  cast.her = { kind: 'hush', voice: 'hush', from: BOLT, y: 5, path: [[0, ...HER, 0]], acts: [[0, { mode: 'still', lit: 0.3, look: 'low', pitch: -0.3 }], [DONT + 0.4, { mode: 'still', lit: 0.55, look: 'low', pitch: -0.3 }], [SHH - 1.1, { mode: 'patrol', raise: 1.3, lit: 0.8, look: 'low', pitch: -0.3 }]] };

  // the one long shot. Near them, then back and up over their heads, then in on her
  const near = [[0, 1.3, 8.3], [0, 1.28, 7.95], [0, 1.28, 7.5], [0, 1.3, 7.15]][n - 1], faces = [0, 1.32, 10.8], far = [0, 3.2, 3.3], hall = [0, 4.45, 13], face = [0, tall() ? EYES : EYES - 0.33, HER[1]];
  const one = {
    t: MEET, hand: 0.55, room: 'foyer', ease: 'line',
    pos: (u, T) => {
      const s = smooth(MEET, RISE + 0.6, T), back = tall() ? 1.5 : 0, p = [mix(-0.75, 0.35, s) * (n > 1 ? 1 : 0.6), near[1], near[2] - back + 0.35 * s], r = go(RISE, BOLT - 0.8, T), q = in_(T);
      const up = [mix(p[0], far[0], r), mix(p[1], far[1], r ** 1.5), mix(p[2], far[2], r)], end = [0.12, 7.05, tall() ? 10.7 : 11.95];
      return [mix(up[0], end[0], q), mix(up[1], end[1], q ** 1.6), mix(up[2], end[2], q)];
    },
    look: (u, T) => { const r = smooth(RISE + 1.6, BOLT - 0.5, T), q = go(BOLT + 0.35, BOLT + 2.0, T); return mix3(mix3(faces, hall, r), face, q); },
    fov: (u, T) => mix(mix(tall() ? 40 : 33, 49, go(RISE, BOLT - 0.8, T)), 29, in_(T)) + 9 * bump(BOLT + 0.45, BOLT + 2.35, T),
    roll: (u, T) => 0.05 * go(BOLT + 0.6, BOLT + 2.5, T) - 0.05 * smooth(DONT + 0.6, SHH - 0.4, T),
    key: (u, T) => T < RISE + 2.2 ? [[-1.5, 2.3, 7.2], [0.1, 1.2, 10.8], 0.55 * (1 - smooth(RISE, RISE + 2.2, T))] : T > BOLT + 1.2 ? [[0.55, 6.75, 10.6], [0, 7.3, 13.75], 0.5 * smooth(BOLT + 1.2, SHH - 0.5, T)] : null,
  };
  const shots = [
    { t: 0, pos: [[0.7, 1.1, 5.9], [0.4, 1.25, 6.7]], look: [[0, 1.35, 13], [0, 1.35, 13]], fov: [44, 40], hand: 0.8, key: () => [[-2.6, 3.0, 5.5], [0, 1.2, 11]] }, // their faces, the open door behind them
    { t: POP - 0.15, pos: [[0.5, 0.45, 14.2], [0.3, 0.6, 13.4]], look: [[0, 3.4, 0], [0, 5.0, 0]], fov: [62, 58], hand: 0.8 },
    { t: DIAL, pos: (u, T) => mix3([0, 5.7, 8.4], [0, 6.9, 6.1], smooth(DIAL, BELL + 0.6, T)).map((v, k) => v + (k === 2 ? 0.7 * smooth(BELL + 0.8, MEET + 1, T) : 0)), // in while it tries, and slowly away from it when it has failed
      look: (u, T) => { const k = smooth(DIAL, BELL + 0.6, T); return tall() ? [0.14, mix(6.7, 6.9, k), 0.6] : [mix(0.1, 1.25, smooth(DIAL + 3, BELL + 0.6, T)), mix(7.05, 7.3, k), 0.6]; }, fov: (u, T) => mix(38, 32, smooth(DIAL, BELL + 0.6, T)), hand: 0.25, key: () => [[1.8, 4.2, 6], FACE] },
    one,
  ];
  return {
    cast, shots, room: 'foyer',
    state(T, V) { V.doors.d_front = { ...V.doors.d_front, open: T < SLAM - 0.12 ? mix(1, 0.75, smooth(0.1, SLAM, T)) : 0 }; V.lights.foyer = T < POP ? 'dim' : 'off'; V.clocktry = tryAt(T); },
    tick(T, dt, cam) {
      mark('door', [0, 1.6, 16]); mark('clock', FACE); mark('front', [0.2, 1.7, 5]); mark('side', [2.4, 1.6, 8.6]); mark('above', [0.3, 6.5, 6.5]); mark('low', [0, 1.8, 8.5]); if (T < BOLT) mark('her', [0, EYES, HER[1]]);
      H.forEach(([x, z], i) => mark('at' + i, [mix(x, 0, 0.45), 1.4, z - 1.9])); // looking at a friend, but never so far round that the camera loses the face
      if (T < SLAM) c.light(0, 2.2, 14.6, 0x9db8ff, 3.5 * (1 - smooth(SLAM - 0.3, SLAM, T)), 9); // the snow outside, going
      else c.light(0, 2.0, 9.6, 0xffd9a8, 1.6, 5); // their own flashlights
      if (T > DIAL - 0.1 && T < MEET) c.light(0, 7.2, 2.6, 0xffe2b0, 3, 6);
      const b = bolt(T); if (b > 0.02) c.light(0, 8.2, 15.4, 0xbcd2ff, 9 * b, 12);
    },
    bolt,
    fade: T => T < 0.25 ? 1 - T / 0.25 : T > END - 0.35 ? smooth(END - 0.35, END - 0.05, T) : 0,
    fear: T => T > BOLT ? 0.7 : 0.35 * smooth(RISE, BOLT, T),
    screen: T => ({ title: T > BELL && T < MEET - 0.9 ? { text: c.text('a0_title'), t: T - BELL, slam: 1 } : null }),
  };
  /** The one lightning of the night. It hangs in the glass, and goes out slowly while the camera goes in. */
  function bolt(T) { return T < BOLT ? 0 : mix(mix(1, 0.8, smooth(BOLT, BOLT + 0.8, T)), 0.1, smooth(BOLT + 2.4, SHH + 0.6, T)); }
  function go(a, b, T) { const x = clamp((T - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); }
  /** In on her. Half a second to see that somebody is there; then the camera goes at her, eight metres in under two seconds. It creeps while he whispers, and her Shhhhh pulls it the last bit in. */
  function in_(T) { return 0.87 * go(BOLT + 0.45, BOLT + 2.4, T) + 0.06 * smooth(BOLT + 2.0, SHH - 0.2, T) + 0.07 * go(SHH - 0.25, SHH + 0.75, T); }
  function bump(a, b, T) { const x = clamp((T - a) / (b - a)); return Math.sin(Math.PI * x) ** 2; }
  /** The hand at T: whichever try is on, each a little harder than the last. What hangs in the hall shivers only for the third. */
  function tryAt(T) { const i = TRIES.findLastIndex(t => T >= t); if (i < 0) return { pull: 0, shake: 0, shiver: 0 }; const q = strain(T - TRIES[i]), k = 0.72 + 0.14 * i; return { pull: q.pull * k, shake: q.shake * k, shiver: i === TRIES.length - 1 ? q.shiver : 0 }; }
  function mark(id, p) { const h = c.marks[id] ||= [0, 0, 0]; h[0] = p[0]; h[1] = p[1]; h[2] = p[2]; }
}
