// It is over, and this is why. A short scene each time the party gets through something big: what stopped it, and then the friends, still there.
import { AFTER, KITCHEN_AT, MEET_AT, SAFE_AT, TABLE_AT, WREN_AT } from '../../../shared/scenes.js';
import { clamp, mix, smooth } from '../kit.js';

const CALM = { torch: 1, beam: 0 };
/** Where an actor's marks for looking live. */
const marker = c => (id, p) => { const h = c.marks[id] ||= [0, 0, 0]; h[0] = p[0]; h[1] = p[1]; h[2] = p[2]; };
const tall = c => c.render.camera.aspect < 1.2;
/** A door thrown shut: how far open it is, there at t. */
const shut = (T, t) => T < t ? 1 - clamp((T - t + 0.2) / 0.2) ** 2 : 0;
const fades = END => T => T < 0.2 ? 1 - T / 0.2 : T > END - 0.35 ? smooth(END - 0.35, END - 0.05, T) : 0;

/** The last shot. One of them (k) lets their head hang and breathes out. The others look round at them, and they look up. n: how many there are. */
const rest = (at, i, n, k) => i === k % n ? [[at.rest, { ...CALM, face: 'neutral', look: 'down' }], [at.rest + 0.9, { ...CALM, face: 'smile', look: 'mid' }]] : [[at.rest, { ...CALM, face: 'neutral', look: 'mid' }], [at.rest + 0.35 + i * 0.15, { ...CALM, face: 'smile', look: 'at' + k % n }], [at.rest + 1.5 + i * 0.1, { ...CALM, face: 'smile', look: 'mid' }]];
const restMarks = (mark, [x, z, yaw], y) => { const a = yaw * Math.PI / 180, p = (d, h) => [x - Math.sin(a) * d, y + h, z - Math.cos(a) * d]; mark('mid', p(2.2, 1.35)); mark('down', p(0.9, 0.1)); };
/** Where they stand for it: close together. at: [x, z, which way they look]. */
const huddle = ([x, z, yaw], i, n) => { const a = yaw * Math.PI / 180, l = (i - (n - 1) / 2) * 0.74, d = n > 2 && i % 2 ? 0.38 : 0; return [x + Math.cos(a) * l + Math.sin(a) * d, z - Math.sin(a) * l + Math.cos(a) * d, yaw + (n > 1 ? l * 20 : 12)]; };
const together = (path, at, H, i, n) => [...path, [at.rest, ...path.at(-1).slice(1)], [at.rest, ...huddle(H, i, n)]];
const restShot = (c, [x, z, yaw], y, key, more) => { const at = c.at, n = c.party.length, far = n > 2 ? tall(c) ? 3.7 : 3 : 2.4, a = yaw * Math.PI / 180, p = d => [x - Math.sin(a) * d, y + 1.5, z - Math.cos(a) * d]; return { t: at.rest, pos: [p(far), p(far - 0.25)], look: [x, y + 1.2, z], fov: 44, hand: 0.3, key: () => [key, [x, y + 1.1, z]], ...more }; };
const who = p => ({ kind: p.char, variant: p.variant, wear: p.wear });

// ---- the guest room: through the door, and it shuts in the face of whatever was behind them
const SPOT = [[9.45, 12.95], [9.35, 15.2], [8.5, 12.95]], LAMP = [10.1, 0.7, 13.6], DOOR = [7, 1.3, 14.1];
const COOK = at => ({ kind: 'suet', path: [[at.slam - 1.75, -3.6, 13.9], [at.slam, 5.3, 14.1], [at.slam + 0.3, 5.75, 14.1, -90], [at.goes, 5.75, 14.1, -90], [at.goes + 1.3, 5.6, 13.9, 60], [at.goes + 4.6, 0.2, 10.2]], acts: [[at.slam - 1.75, { mode: 'chase', lit: 0.5 }], [at.slam + 0.3, { mode: 'charge', lit: 0.5 }], [at.slam + 1.6, { mode: 'listen', look: 'door', lit: 0.7 }], [at.goes, { mode: 'walk', lit: 0.6 }]] });
// she does not pound on it. She stands there with her head on one side, tells the door to be quiet, and goes
const HUSH = at => ({ kind: 'hush', path: [[0, -4.4, 13.9], [at.slam, 3.9, 14.1], [at.slam + 0.7, 4.1, 14.1], [at.hall, 5.7, 14.1, -90], [at.goes, 5.7, 14.1, -90], [at.goes + 1.5, 5.4, 13.8, 50], [at.goes + 4.6, -1.5, 9.6]], acts: [[0, { mode: 'chase', lit: 0.7 }], [at.slam + 0.2, { mode: 'listen', look: 'door', lit: 0.8 }], [at.shh, { mode: 'patrol', raise: 1.3, look: 'door', lit: 0.8 }], [at.goes, { mode: 'still', lit: 0.7 }]] });
const guestRoom = (foe, wren) => c => {
  const at = c.at, END = c.dur, mark = marker(c), S = c.party.slice(0, 4), n = S.length, cast = {}, last = n - 1, hands = wren && n > 1, held = at.slam < 0, B = Math.min(0, at.slam - 1.75); // hands: the first one in has Wren on their back. held: they came in, and kept him out, with their own hands (sim/foes/chase.js); the scene begins when he stops pushing. B: when they ran in
  S.forEach((p, i) => {
    const [x, z] = SPOT[i] || SPOT[0], [ex, ez] = SAFE_AT[i === last ? 3 : i], t0 = B + (3.4 + i * 1.5) / 4.6, two = held && n > 1, holds = i === last || two && i === last - 1, Z = two ? i === last ? 14.45 : 13.75 : 14.05, X = held ? two && i !== last ? 7.85 : 7.58 : 7.95; // the last one through turns round and puts a shoulder to it
    const path = holds ? [[B, 5.6 - i * 1.5, 14.1], [t0 - 0.3, 7.7, 14.1], [t0 + 0.1, 8.25, 14.1], [at.slam - 0.02, X, Z, 90], [at.goes, X, Z, 90], [at.goes + 0.8, 8.3, Z - 0.05, 60], [at.safe - 0.3, 8.3, Z - 0.05, 60], [at.safe - 0.3, ex, ez, i === last ? -50 : [-160, 20, 130][i]]] : [[B, 5.6 - i * 1.5, 14.1], [t0 - 0.35, 7.5, 14.1], [t0 + 0.55, x, z], [t0 + 1.4, x, z, 95 + (z - 14) * 10], [at.hall + 1, x, z, 95], [at.hall + 1, ex, ez, [-160, 20, 130][i]]];
    cast['p' + i] = { ...who(p), path, acts: [[B, { ...CALM, face: 'scared', ...(hands && !i ? { anim: 'carry' } : {}) }], ...(holds ? [[at.slam - 0.1, { ...CALM, face: 'grit', anim: 'brace', look: 'door' }], [at.goes, { ...CALM, face: 'scared', look: 'door' }]] : [[t0 + (hands && !i ? 1.2 : 0.6), { ...CALM, face: 'scared', look: 'door', anim: hands && !i ? 'carry' : i === 0 ? 'scared' : undefined }], [at.hall + 1, { ...CALM, face: 'scared', look: 'door' }]]), [at.safe + 0.5 + i * 0.25, { ...CALM, face: 'neutral', look: wren ? 'wren' : 'lamp' }], [at.safe + 1.4 + i * 0.2, { ...CALM, face: 'smile', look: wren ? 'wren' : n > 1 ? 'at' + (i + 1) % n : 'lamp' }]] };
  });
  cast.foe = foe(at);
  if (wren) cast.wren = { path: [...(hands ? cast.p0.path.slice(0, 5) : [[0, 7.4, 14.1], [1.2, 9.3, 13.0], [1.7, 9.3, 13.0, 95], [at.hall + 1, 9.3, 13.0, 95]]), [at.hall + 1, ...WREN_AT, 60]], acts: [[0, { anim: hands ? 'carried' : undefined, face: 'scared' }], [at.hall + 1, { anim: 'sit', face: 'scared', look: 'door' }], [at.safe + 0.9, { anim: 'sit', face: 'smile', look: 'at0' }]] };
  const side = tall(c) || n < 3, shots = [
    held ? { t: 0, pos: [[7.5, 1.4, 11.7], [7.45, 1.34, 12.15]], look: tall(c) ? [[7.75, 1.15, 14.2], [7.7, 1.2, 14.2]] : [[8.15, 1.15, 14.2], [8.05, 1.2, 14.2]], fov: [46, 38], hand: 0.5, room: 'guestroom', key: () => [[8.6, 2.1, 12.3], [7.9, 1.2, 14.1]] } // his weight has come off it. Nobody lets go
    : { t: 0, pos: [[11.35, 1.45, 14.0], [10.9, 1.4, 14.05]], look: [[6.6, 1.25, 14.05], [6.9, 1.3, 14.08]], fov: [54, 44], hand: 1.1, room: 'guestroom', key: () => [[9.7, 1.9, 13.2], [6.8, 1.2, 14.1]] },
    { t: at.hall, pos: [[0.7, 1.6, 15.6], [1.0, 1.55, 15.5]], look: (u, T) => { const k = smooth(at.goes + 0.6, at.safe, T); return [mix(6.0, 3.6, k), 1.4, mix(13.9, 12.4, k)]; }, fov: 38, hand: 0.5, key: () => [[2.6, 2.8, 12.4], [5.9, 1.4, 14.0]] },
    { t: at.safe, pos: [[7.4, 1.65, 12.1], [7.55, 1.6, 12.2]], look: side ? [[9.4, 1.05, 14.5], [9.4, 1.05, 14.5]] : [[10.0, 1.0, 13.9], [9.9, 1.0, 13.9]], fov: [54, 48], hand: 0.4, room: 'guestroom', key: () => [[7.9, 2.3, 12.4], [10.0, 0.9, 14.2]] },
  ];
  return {
    cast, shots, room: 'foyer',
    state(T, V) { const hit = (at.pounds || []).reduce((m, t) => T > t ? Math.max(m, Math.exp(-(T - t) * 9)) : m, 0); V.doors.d_guest = { ...V.doors.d_guest, at: shut(T, at.slam) || 0.03 * hit, open: 0 }; V.lights.foyer = 'off'; V.lights.guestroom = 'dim'; },
    tick(T) { mark('door', DOOR); mark('lamp', LAMP); if (wren) mark('wren', c.head('wren')); S.forEach((p, i) => mark('at' + i, c.head('p' + i))); c.light(...LAMP, 0xffb062, 3.2, 6); if (T < at.slam) c.light(6.2, 1.6, 14.1, wren ? 0xa8c4ff : 0xffa050, 1.2, 4); else if (T > at.hall && T < at.safe) c.light(6.7, 0.15, 14.1, 0xffb062, 2.2, 3); },
    fade: held ? T => T > 1 ? fades(END)(T) : 0 : fades(END), fear: T => 0.8 * (1 - smooth(at.goes, at.safe, T)),
  };
};
export const overCookRun = guestRoom(COOK), overCarry = guestRoom(HUSH, true);

// ---- the first chase: into the kitchen, and the door swings to in front of her. Safe. And then somebody behind them puts down a knife
const HALL = [-14, 1.3, -8], INTO = KITCHEN_AT.slice(0, 3), STOVE = [-14.2, 1.3, -17];
export function overFirst(c) {
  const at = c.at, END = c.dur, mark = marker(c), S = c.party.slice(0, 4), last = S.length - 1, cast = {};
  S.forEach((p, i) => {
    const [x, z] = INTO[i] || INTO[0], t0 = (2.6 + i * 1.5) / 4.6, holds = i === last, turn = at.knife + 0.25 + i * 0.12;
    const path = holds ? [[0, -14, -6.4 + i * 1.5], [t0, -14, -8.9], [t0 + 0.3, -14.05, -9.5], [at.slam - 0.02, -14.05, -9.0, 180], [turn, -14.05, -9.0, 180], [turn + 0.7, -14.05, -9.3, 15]] : [[0, -14, -6.4 + i * 1.5], [t0, -14, -8.8], ...(x < -15.4 ? [[t0 + 0.28, -14.45, -10.1], [t0 + 0.52, -15.3, -10.1]] : []) /* round the end of the open door, not through it */, [t0 + 0.7, x, z], [t0 + 1.25, x, z, x < -14 ? -165 : 165], [turn, x, z, x < -14 ? -165 : 165], [turn + 0.7, x, z, x < -14 ? -20 : 20]];
    cast['p' + i] = { ...who(p), path, acts: [[0, { ...CALM, face: 'scared' }], ...(holds ? [[at.slam - 0.1, { ...CALM, face: 'grit', anim: 'brace', look: 'door' }], [at.quiet, { ...CALM, face: 'scared', look: 'door' }]] : [[t0 + 0.8, { ...CALM, face: 'scared', look: 'door' }]]), [at.quiet + 0.3 + i * 0.15, { ...CALM, face: 'neutral', look: 'door' }], [turn, { ...CALM, face: 'scared', look: 'stove' }]] };
  });
  cast.her = { kind: 'hush', to: at.slam + 0.4, path: [[0, -13.9, 1.6], [at.slam, -14, -6.2]], acts: [[0, { mode: 'chase', lit: 0.9 }]] };
  const [cx, cz] = MEET_AT.suet; cast.cook = { kind: 'suet', from: at.see, path: [[0, cx, cz, 10], [at.round, cx, cz, 10], [at.round + 1.0, cx, cz, 185]], acts: [[0, { mode: 'idle', lit: 0.6 }], [at.hears, { mode: 'listen', lit: 0.7 }], [at.round + 0.3, { mode: 'listen', tell: 0.6, look: 'lens', lit: 0.85 }]] };
  const shots = [
    { t: 0, pos: [[-13.9, 1.5, -12.7], [-13.95, 1.45, -12.4]], look: [[-14, 1.3, -8], [-14, 1.25, -8]], fov: [54, 44], hand: 1, key: () => [[-13.2, 2.2, -11.6], [-14, 1.2, -8.2]] },
    { t: at.quiet, pos: [[-13.0, 1.7, -14.9], [-12.7, 1.9, -17.2]], look: [[-14.1, 1.15, -9.4], [-14.0, 1.25, -9.6]], fov: [44, 40], hand: 0.4, key: () => [[-13.2, 2.4, -12.4], [-14.1, 1.1, -9.3]] },
    // what they are looking at: his back, by the light of the stove. Forward, slowly, and then he has stopped chopping
    { t: at.see, pos: (u, T) => { const k = 0.35 * smooth(at.see, at.him, T) + 0.65 * smooth(at.round - 0.5, at.round + 1.6, T); return [mix(-13.7, -13.85, k), mix(1.6, 1.85, k), mix(-11.3, -13.3, k)]; }, look: (u, T) => [-14, mix(1.5, 1.8, smooth(at.round - 0.4, at.round + 1.2, T)), -16], fov: (u, T) => mix(46, 38, smooth(at.round - 0.5, at.round + 1.6, T)), hand: 0.7, key: () => [[-12.6, 2.6, -13.2], [-14, 1.5, -16]] },
  ];
  return {
    cast, shots, room: 'kitchen',
    state(T, V) { V.doors.d_kitchen = { ...V.doors.d_kitchen, at: shut(T, at.slam), open: 0 }; V.lights.dining = 'off'; V.lights.kitchen = 'dim'; },
    tick(T, dt, cam) { mark('door', HALL); mark('stove', STOVE); if (cam) mark('lens', cam.shot.pos); if (T < at.slam) c.light(-14, 2, -6.4, 0xa8c4ff, 1.6, 5); if (T > at.knife) c.light(-13.4, 1.0, -14.6, 0xff7a30, 2.6 * smooth(at.knife, at.knife + 0.5, T) * (0.8 + 0.2 * Math.sin(T * 9) * Math.sin(T * 5.3)), 9); }, // a stove door, somewhere behind us
    fade: fades(END), fear: T => 0.8 * (1 - smooth(at.slam, at.quiet, T)) + 0.6 * smooth(at.knife, at.knife + 0.6, T),
  };
}

// ---- Nanny Nettle. The rule was: do not look away. So they look away
const { foe: DOLL, us: FEW } = AFTER.nettle;
export function overNettle(c) {
  const at = c.at, END = c.dur, mark = marker(c), S = c.party.slice(0, 4), cast = {}, H = [-14.9, 7.5, 90];
  S.forEach((p, i) => { const [x, z] = FEW[i], yaw = Math.atan2(x - DOLL[0], z - DOLL[1]) * 180 / Math.PI, t = at.away + i * 0.35;
    cast['p' + i] = { ...who(p), y: 5, path: together([[0, x, z, yaw]], at, H, i, S.length), acts: [[0, { ...CALM, face: 'scared', look: 'doll' }], [t, { ...CALM, face: i === 0 ? 'asleep' : 'scared', look: 'floor' + i }], [at.back + i * 0.3, { ...CALM, face: 'scared', look: 'doll' }], [at.back + 1.1 + i * 0.25, { ...CALM, face: 'neutral', look: 'doll' }], ...rest(at, i, S.length, 0)] }; });
  cast.doll = { kind: 'nettle', y: 5, path: [[0, ...DOLL, -95], [at.bow + 2.4, ...DOLL, -95], [at.bow + 3.6, ...DOLL, 12]], acts: [[0, { mode: 'watched', look: 'at0' }], [at.bow, { mode: 'curtsy' }], [at.bow + 2.4, { mode: 'idle', look: 'chair' }]] };
  const shots = [
    { t: 0, pos: [[-16.9, 6.45, 6.0], [-17.15, 6.5, 6.1]], look: [[-18.6, 6.45, 6.4], [-18.6, 6.5, 6.4]], fov: [40, 34], hand: 0.3, key: () => [[-16.6, 7.2, 5.0], [-18.6, 6.3, 6.4]] },
    { t: at.away - 0.5, pos: [[-20.3, 6.8, 4.9], [-19.9, 6.7, 5.0]], look: [[-15.4, 6.0, 7.3], [-15.4, 6.0, 7.3]], fov: [44, 40], hand: 0.4, key: () => [[-18.8, 7.4, 4.8], [-16, 6.0, 6.4]] },
    { t: at.bow - 0.3, pos: [[-14.0, 6.7, 4.0], [-14.4, 6.6, 4.0]], look: tall(c) ? [[-18.3, 5.95, 6.2], [-18.8, 5.95, 4.95]] : [[-17.6, 5.95, 6.4], [-18.0, 5.95, 5.9]], fov: [52, 46], hand: 0.3, key: () => [[-15.6, 7.7, 4.4], [-18.6, 6.0, 6.2]] },
    restShot(c, H, 5, [-17.2, 7.4, 6.4]),
  ];
  return {
    cast, shots, room: 'nursery',
    state(T, V) { V.lights.nursery = T < at.bow ? 'dim' : 'on'; },
    tick(T, dt, cam) { restMarks(mark, H, 5); mark('doll', c.head('doll')); mark('chair', [-19.2, 5.8, 3.9]); S.forEach((p, i) => { mark('at' + i, c.head('p' + i)); mark('floor' + i, [FEW[i][0] + 1.2, 5, FEW[i][1] + 1]); }); if (T > at.bow) c.light(-17.4, 8.2, 6.4, 0xffc27a, 3 * smooth(at.bow, at.bow + 0.5, T), 10); },
    dark: T => 0.4 * (1 - smooth(at.bow, at.bow + 0.6, T)), fade: fades(END), fear: T => 0.5 * (1 - smooth(at.back, at.bow, T)),
  };
}

// ---- Mr. Thorne. He walked into the light, and now it is only an old man looking for somebody in the snow
const DIAL = [-14.5, -53.5], { foe: MAN, us: RING } = AFTER.thorne;
export function overThorne(c) {
  const at = c.at, END = c.dur, mark = marker(c), S = c.party.slice(0, 4), cast = {}, H = [-15.2, -51.7, -42];
  S.forEach((p, i) => { const [x, z] = RING[i], yaw = Math.atan2(x - MAN[0], z - MAN[1]) * 180 / Math.PI;
    cast['p' + i] = { ...who(p), path: together([[0, x - 0.4, z + 0.5, yaw], [at.drop, x - 0.4, z + 0.5, yaw], [at.drop + 0.6, x - 0.7, z + 0.9, yaw], [at.goes + 0.6 + i * 0.2, x - 0.7, z + 0.9, yaw], [at.goes + 1.8 + i * 0.2, x, z, yaw]], at, H, i, S.length), acts: [[0, { ...CALM, face: 'scared', look: 'man' }], [at.goes + 1.2 + i * 0.3, { ...CALM, face: 'neutral', look: 'man' }], ...rest(at, i, S.length, 1)] }; });
  cast.man = { kind: 'thorne', to: at.rest, path: [[0, -11.6, -54.6, 120], [at.goes, -11.6, -54.6, 120], [at.goes + 2.2, ...MAN, 146], [at.goes + 3.8, ...MAN, 300]], acts: [[0, { mode: 'puzzled', look: 'at0' }], [at.drop + 0.6, { mode: 'listen', look: 'at0' }], [at.goes, { mode: 'walk' }], [at.goes + 2.6, { mode: 'listen', look: 'far' }]] };
  const shots = [
    { t: 0, pos: [[-14.2, 1.5, -52.0], [-13.9, 1.55, -52.3]], look: [[-11.6, 1.95, -54.6], [-11.6, 2.0, -54.6]], fov: [52, 46], hand: 0.4, key: () => [[-13.4, 2.6, -53.6], [-11.6, 1.5, -54.6]] },
    { t: at.goes - 0.4, pos: [[-18.6, 2.0, -52.2], [-18.2, 1.85, -52.2]], look: [[-13.4, 1.35, -53.0], [-13.4, 1.4, -52.5]], fov: [54, 48], hand: 0.4, key: () => [[-17.4, 3.4, -53.4], [-13.4, 1.4, -52.8]] },
    restShot(c, H, 0, [-13.2, 2.6, -52.6]),
  ];
  return {
    cast, shots, room: 'maze',
    state(T, V) { const z = V.puz?.lamps; if (z) V.puz = { ...V.puz, lamps: { ...z, lit: [1, 1, 1, 1] } }; },
    tick(T, dt, cam) { restMarks(mark, H, 0); mark('man', c.head('man')); mark('far', [-30, 2, -60]); S.forEach((p, i) => mark('at' + i, c.head('p' + i))); c.light(DIAL[0], 2.4, DIAL[1], 0xffb062, 8, 11); if (T > at.rest) c.light(-13.9, 2.1, -52.6, 0xffa850, 5, 7); },
    fade: fades(END), fear: T => 0.4 * (1 - smooth(at.goes, at.goes + 1.5, T)),
  };
}

// ---- Mr. Latch. The music runs down, the other dancers are only coats, and he goes and waits by the door like a man whose guests are late
const FLOOR = [20, -10], { foe: POST } = AFTER.latch, LIGHTS = [[18.6, -6.9], [17.0, -8.0], [20.1, -6.2], [16.2, -9.4]];
export function overLatch(c) {
  const at = c.at, END = c.dur, mark = marker(c), S = c.party.slice(0, 4), cast = {}, H = [18, -9.9, 0];
  S.forEach((p, i) => { const [x, z] = LIGHTS[i], yaw = Math.atan2(x - FLOOR[0], z - FLOOR[1]) * 180 / Math.PI;
    cast['p' + i] = { ...who(p), path: together([[0, x, z, yaw], [at.goes + 0.8 + i * 0.25, x, z, yaw], [at.goes + 2.6 + i * 0.25, x, z - 2.4, 0]], at, H, i, S.length), acts: [[0, { torch: 1, face: 'scared', look: 'man' }], [at.lamps + 0.6 + i * 0.2, { ...CALM, face: 'neutral', look: 'man' }], ...rest(at, i, S.length, 2)] }; });
  cast.man = { kind: 'latch', path: [[0, ...FLOOR, 180], [at.goes, ...FLOOR, 180], [at.goes + 3.7, ...POST, 0], [at.goes + 3.7, ...POST, 180]], acts: [[0, { mode: 'pinned', light: 0.8 }], [at.lamps - 0.1, { mode: 'bow' }], [at.goes, { mode: 'waltz' }], [at.goes + 3.7, { mode: 'sit' }]] };
  const shots = [
    { t: 0, pos: [[19.5, 1.6, -6.7], [19.6, 1.65, -7.1]], look: [[20, 1.95, -10], [20, 2.0, -10]], fov: [52, 45], hand: 0.4, key: () => [[21.6, 2.5, -7.8], [20, 1.4, -10]] },
    { t: at.lamps - 0.1, pos: [[15.6, 2.4, -3.0], [16.2, 2.2, -3.6]], look: (u, T) => { const h = c.head('man'); return [mix(20, h[0], 0.7), 1.3, mix(-10, h[2], 0.7)]; }, fov: [50, 40], hand: 0.4, key: () => [[17.6, 3.6, -5.4], [20, 1.2, -9.6]] },
    { t: at.goes + 3.7, pos: [[18.2, 1.6, -14.7], [18.35, 1.5, -15.0]], look: [[20, 1.25, -18.4], [20, 1.25, -18.4]], fov: [48, 42], hand: 0.3, key: () => [[18.6, 2.6, -15.6], [20, 1.2, -18.4]] },
    restShot(c, H, 0, [19.6, 2.6, -12.6]),
  ];
  return {
    cast, shots, room: 'ballroom',
    state(T, V) { V.lights.ballroom = T < at.lamps ? 'dim' : 'on'; },
    tick(T, dt, cam) { restMarks(mark, H, 0); mark('man', c.head('man')); S.forEach((p, i) => mark('at' + i, c.head('p' + i))); if (T > at.lamps) { const w = 3.5 * smooth(at.lamps, at.lamps + 0.5, T); c.light(20, 5, -10, 0xffc27a, w, 14); c.light(20, 3.4, -17, 0xffc27a, w * 0.8, 8); } },
    dark: T => 0.4 * (1 - smooth(at.lamps, at.lamps + 0.6, T)), fade: fades(END), fear: T => 0.4 * (1 - smooth(at.lamps, at.goes, T)),
  };
}

// ---- the cook has been put away three times. He gets up, and it turns out he only wanted somebody at his table
const COLD = [-14.5, -17.5], SEAT = [-12.2, -10.6], SOUP = [-10.6, 0.9, -9.4], ASIDE = [[-17.0, -13.4], [-17.5, -12.2], [-16.5, -12.3], [-17.9, -13.4]], ROUND = TABLE_AT;
export function overCook(c) {
  const at = c.at, END = c.dur, mark = marker(c), S = c.party.slice(0, 4), cast = {}, H = [-14.6, -10.4, -90];
  S.forEach((p, i) => {
    const [x, z] = ASIDE[i], [x2, z2] = ROUND[i];
    cast['p' + i] = { ...who(p), path: together([[0, x + 0.7, z - 0.9, -20], [at.up + 0.2 + i * 0.1, x + 0.7, z - 0.9, -20], [at.up + 1.0 + i * 0.1, x, z, -40], [at.sits - 0.6 + i * 0.2, x, z, -110], [at.sits + 0.9 + i * 0.2, x2, z2], [at.sits + 1.4 + i * 0.2, x2, z2, -75]], at, H, i, S.length),
      acts: [[0, { ...CALM, face: 'scared', look: 'cook' }], [at.up + 0.1, { ...CALM, face: 'scared', look: 'cook' }], [at.sits + 1.0 + i * 0.3, { ...CALM, face: 'neutral', look: 'cook' }], ...rest(at, i, S.length, 3)] };
  });
  cast.cook = { kind: 'suet', to: at.rest, path: [[0, ...COLD, 180], [at.up, ...COLD, 180], [mix(at.up, at.sits - 0.5, 0.35), -12.1, -15.9], [mix(at.up, at.sits - 0.5, 0.77), -11.8, -12.4], [at.sits - 0.5, ...SEAT], [at.sits, ...SEAT, -127]], acts: [[0, { mode: 'stunned', cleaver: false, lit: 0.8 }], [at.up, { mode: 'walk', cleaver: false }], [at.sits - 0.4, { mode: 'sit', cleaver: false, look: 'soup' }]] };
  const shots = [
    { t: 0, pos: [[-13.5, 0.75, -13.9], [-13.8, 0.85, -14.6]], look: [[-14.5, 0.95, -17.5], [-14.5, 1.0, -17.5]], fov: [46, 38], hand: 0.4, key: () => [[-12.8, 2.2, -14.6], [-14.5, 0.9, -17.5]] },
    { t: at.up - 0.15, pos: [[-17.6, 1.9, -9.0], [-17.2, 1.7, -9.1]], look: (u, T) => { const h = c.head('cook'); return [mix(h[0], -14.4, 0.35), 1.15, mix(h[2], -13, 0.3)]; }, fov: [54, 48], hand: 0.5, key: () => [[-16.6, 3.0, -9.2], [-13.8, 1.0, -13.6]] },
    { t: at.sits + 0.1, pos: [[-9.95, 1.25, -8.7], [-10.15, 1.2, -8.9]], look: [[-12.7, 1.3, -10.6], [-12.6, 1.3, -10.55]], fov: [62, 56], hand: 0.3, key: () => [[-10.4, 2.3, -9.8], [-12.6, 1.0, -10.6]], room: 'kitchen' },
    restShot(c, H, 0, [-12.2, 2.4, -9.4], { room: 'kitchen' }),
  ];
  return {
    cast, shots, room: 'kitchen',
    state(T, V) { V.lights.kitchen = T < at.lamps ? 'dim' : 'on'; },
    tick(T, dt, cam) { restMarks(mark, H, 0); mark('soup', SOUP); S.forEach((p, i) => mark('at' + i, c.head('p' + i))); if (T < at.up) c.light(-14.5, 0.7, -16.6, 0xff7a30, 1.4, 4); else { const w = smooth(at.lamps, at.lamps + 0.4, T); c.light(-13.2, 3.2, -11.2, 0xffc27a, 4 * w, 10); c.light(-16.5, 3.2, -14.5, 0xffc27a, 4 * w, 10); } },
    dark: T => 0.4 * (1 - smooth(at.lamps, at.lamps + 0.5, T)), // the first room of the night with no dark in it
    fade: fades(END), fear: T => 0.5 * (1 - smooth(at.up, at.sits, T)),
  };
}
