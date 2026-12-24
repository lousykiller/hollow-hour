// The first time they meet one of the residents. You hear them, the camera goes looking, it finds them, it goes in once, and they say one thing.
// Nobody from the party is in the picture: this is what they are looking at. Nothing here may show how that resident is beaten.
import { MEET_AT } from '../../../shared/scenes.js';
import { mix, smooth } from '../kit.js';

const dips = END => T => T < 0.35 ? 1 - T / 0.35 : T > END - 0.35 ? smooth(END - 0.35, END - 0.05, T) : 0;
/** Where an actor's marks for looking live. 'lens' is the camera: whoever looks at it looks at you. */
const lens = (c, cam) => { const h = c.marks.lens ||= [0, 0, 0], p = cam?.shot.pos; if (p) { h[0] = p[0]; h[1] = p[1]; h[2] = p[2]; } };
const at3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

// ---- Nanny Nettle. A room full of dolls. The camera goes along them, and past one that is bigger than the rest. When it comes back, that one is looking
export function meetNettle(c) {
  const at = c.at, END = c.dur, [x, z] = MEET_AT.nettle, EYE = [-18.5, 6.4, 8.7], FACE = [x, 6.55, z], NEAR = [x, 6.78, z + 0.08], back = [[0, x, z, 95], [at.turn, x, z, 95]];
  const push = T => smooth(at.back + 0.3, at.say + 1.8, T), look = (u, T) => { // along the cots, past her, to the corner; and back, much faster
    const a = at3([-18.7, 5.7, 12.0], FACE, smooth(0, at.pass, T)), b = at3(a, [-20.4, 6.0, 3.0], smooth(at.pass - 1.1, at.turn, T)); return at3(at3(b, FACE, smooth(at.back, at.back + 0.85, T)), NEAR, push(T)); };
  return {
    cast: { doll: { kind: 'nettle', y: 5, path: [...back, [at.turn, x, z, -70], [END, x, z, -70]], acts: [[0, { mode: 'idle' }], [at.turn, { mode: 'watched', pose: 3, look: 'lens' }]] } },
    shots: [{ t: 0, pos: (u, T) => at3(EYE, [-19.75, 6.55, 8.25], push(T)), look, fov: (u, T) => mix(36, 32, push(T)), hand: 0.5, room: 'nursery', key: (u, T) => [[EYE[0] + 0.5, 7.2, EYE[2] - 0.5], look(u, T)] }],
    room: 'nursery',
    state(T, V) { V.lights.nursery = 'dim'; },
    tick(T, dt, cam) { lens(c, cam); },
    fade: dips(END), fear: T => 0.3 + 0.4 * smooth(at.back, at.say, T),
  };
}

// ---- Mr. Thorne. Small footprints in the snow. Somebody very tall is bent over the last of them, reading
export function meetThorne(c) {
  const at = c.at, END = c.dur, [x, z] = MEET_AT.thorne, N = 11, prints = Array.from({ length: N }, (_, i) => [x + 0.25 * Math.sin(i * 0.6), z + 5.2 - i * 0.55, 0, 'old', Math.PI]);
  let since;
  const LOW = [x + 0.2, 1.0, z + 4.3], NEAR = [x + 0.5, 0.75, z + 3.6], TALL = [x + 0.3, 1.75, z + 2.7];
  return {
    cast: { man: { kind: 'thorne', path: [[0, x - 0.1, z - 0.9, 180], [at.stop, x, z, 180], [END, x, z, 180]], acts: [[0, { mode: 'track', sniff: 1 }], [at.stop, { mode: 'listen', look: 'lens' }]] } },
    shots: [{ t: 0, pos: (u, T) => at3(at3(LOW, NEAR, smooth(0, at.found, T)), TALL, smooth(at.stop + 0.1, at.say + 1.4, T)), look: (u, T) => at3(at3([x + 0.1, 0.0, z + 3.1], [x, 0.9, z], smooth(0.5, at.found, T)), [x, 2.35, z], smooth(at.stop - 0.1, at.say, T)), fov: (u, T) => mix(50, 38, smooth(at.stop, at.say + 1.4, T)), hand: 0.5, key: (u, T) => [[x + 1.4, 1.9, z + 4.6], [x, mix(0.5, 1.6, smooth(at.stop, at.say, T)), z]] }],
    room: 'maze', crowd: true, // the prints
    state(T, V) { since ??= (V.t || 0) - 1; V.tracks = prints.map(p => [p[0], p[1], since, p[3], p[4]]); },
    tick(T, dt, cam) { lens(c, cam); },
    fade: dips(END), fear: T => 0.3 + 0.4 * smooth(at.stop, at.say, T),
  };
}

// ---- Mr. Latch. Music, and somebody dancing. There is nobody in his arms, and nobody in his coat's face either
export function meetLatch(c) {
  const at = c.at, END = c.dur, [x, z] = MEET_AT.latch, HIGH = [x - 2.2, 6.6, z + 7.6], DOWN = [x - 1.2, 2.0, z + 5.6], CLOSE = [x - 0.35, 1.85, z + 2.3];
  const turns = [[0, x + 1.3, z - 1.2, 0], [0.9, x - 0.4, z - 1.9, 100], [1.8, x - 1.4, z - 0.6, 200], [2.7, x - 0.4, z + 0.3, 290], [at.stop, x, z, 360]];
  return {
    cast: { man: { kind: 'latch', path: [...turns, [at.turn, x, z, 0], [at.turn + 0.5, x, z, 170], [END, x, z, 170]], acts: [[0, { mode: 'waltz' }], [at.stop, { mode: 'idle' }], [at.turn, { mode: 'idle', look: 'lens' }], [at.say + 0.2, { mode: 'bow', look: 'lens' }]] } },
    shots: [{ t: 0, pos: (u, T) => at3(at3(HIGH, DOWN, smooth(0, at.stop + 0.3, T)), CLOSE, smooth(at.turn, at.say + 1.2, T)), look: (u, T) => { const h = c.head('man'); return at3([x - 3.5, 1.2, z + 1], [mix(x, h[0], 0.5), mix(1.75, h[1] - 0.3, smooth(at.turn, at.say + 1, T)), mix(z, h[2], 0.5)], smooth(0, at.stop, T)); }, fov: (u, T) => mix(48, 38, smooth(at.turn, at.say + 1.2, T)), hand: 0.4, key: (u, T) => [[x - 2.4, 3.2, z + 4.4], [x, 1.4, z]] }],
    room: 'ballroom', crowd: true, // the coats that dance round him, and stop when he does
    state(T, V) { V.lights.ballroom = 'dim'; V.boss = { id: 'latch', pins: 0, stop: T > at.stop ? 1 : 0 }; },
    tick(T, dt, cam) { lens(c, cam); c.light(x, 5.4, z, 0xa8c4ff, 1.6, 9); },
    fade: dips(END), fear: T => 0.2 + 0.5 * smooth(at.stop, at.say, T),
  };
}
