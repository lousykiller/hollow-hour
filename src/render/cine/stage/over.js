// It is over, and this is why. A short scene each time the party gets through something big: what stopped it, and then the friends, still there.
import { SAFE_AT, TABLE_AT } from '../../../shared/scenes.js';
import { clamp, mix, smooth } from '../kit.js';

const CALM = { torch: 1, beam: 0 };
/** Where an actor's marks for looking live. */
const marker = c => (id, p) => { const h = c.marks[id] ||= [0, 0, 0]; h[0] = p[0]; h[1] = p[1]; h[2] = p[2]; };
const fades = END => T => T < 0.2 ? 1 - T / 0.2 : T > END - 0.35 ? smooth(END - 0.35, END - 0.05, T) : 0;

// ---- the guest room: through the door, and it shuts in his face
const SPOT = [[9.25, 12.95], [9.35, 15.2], [10.3, 12.65]], LAMP = [10.1, 0.7, 13.6], DOOR = [7, 1.3, 14.1];
export function overCookRun(c) {
  const at = c.at, END = c.dur, mark = marker(c), S = c.party.slice(0, 4), n = S.length, cast = {}, last = n - 1;
  S.forEach((p, i) => {
    const [x, z] = SPOT[i] || SPOT[0], [ex, ez] = SAFE_AT[i === last ? 3 : i], t0 = (3.4 + i * 1.5) / 4.6, holds = i === last; // the last one through turns round and puts a shoulder to it
    const path = holds ? [[0, 5.6 - i * 1.5, 14.1], [t0 - 0.3, 7.7, 14.1], [t0 + 0.1, 8.25, 14.1], [at.slam - 0.02, 7.95, 14.05, 90], [at.goes, 7.95, 14.05, 90], [at.goes + 0.8, 8.3, 14.0, 60], [at.safe - 0.3, 8.3, 14.0, 60], [at.safe - 0.3, ex, ez, -50]] : [[0, 5.6 - i * 1.5, 14.1], [t0 - 0.35, 7.5, 14.1], [t0 + 0.55, x, z], [t0 + 1.1, x, z, 95 + (z - 14) * 10], [at.hall + 1, x, z, 95], [at.hall + 1, ex, ez, [-160, 20, 130][i]]];
    cast['p' + i] = { kind: p.char, variant: p.variant, wear: p.wear, path, acts: [[0, { ...CALM, face: 'scared' }], ...(holds ? [[at.slam - 0.1, { ...CALM, face: 'grit', anim: 'brace', look: 'door' }], [at.goes, { ...CALM, face: 'scared', look: 'door' }]] : [[t0 + 0.6, { ...CALM, face: 'scared', look: 'door', anim: i === 0 ? 'scared' : undefined }]]), [at.safe + 0.5 + i * 0.25, { ...CALM, face: 'neutral', look: 'lamp' }], [at.safe + 1.4 + i * 0.2, { ...CALM, face: 'smile', look: n > 1 ? 'at' + (i + 1) % n : 'lamp' }]] };
  });
  cast.cook = { kind: 'suet', path: [[0, -3.6, 13.9], [at.slam, 5.3, 14.1], [at.slam + 0.3, 5.75, 14.1, -90], [at.goes, 5.75, 14.1, -90], [at.goes + 1.3, 5.6, 13.9, 60], [at.goes + 4.6, 0.2, 10.2]], acts: [[0, { mode: 'chase', lit: 0.5 }], [at.slam + 0.3, { mode: 'charge', lit: 0.5 }], [at.slam + 1.6, { mode: 'listen', look: 'door', lit: 0.7 }], [at.goes, { mode: 'walk', lit: 0.6 }]] };
  const shots = [
    { t: 0, pos: [[11.35, 1.45, 14.0], [10.9, 1.4, 14.05]], look: [[6.6, 1.25, 14.05], [6.9, 1.3, 14.08]], fov: [54, 44], hand: 1.1, room: 'guestroom', key: () => [[9.7, 1.9, 13.2], [6.8, 1.2, 14.1]] },
    { t: at.hall, pos: [[0.7, 1.6, 15.6], [1.0, 1.55, 15.5]], look: (u, T) => { const k = smooth(at.goes + 0.6, at.safe, T); return [mix(6.0, 3.6, k), 1.4, mix(13.9, 12.4, k)]; }, fov: 38, hand: 0.5, key: () => [[2.6, 2.8, 12.4], [5.9, 1.4, 14.0]] },
    { t: at.safe, pos: [[7.4, 1.65, 12.1], [7.55, 1.6, 12.2]], look: c.render.camera.aspect < 1.2 || n < 3 ? [[9.4, 1.05, 14.5], [9.4, 1.05, 14.5]] : [[10.0, 1.0, 13.9], [9.9, 1.0, 13.9]], fov: [54, 48], hand: 0.4, room: 'guestroom', key: () => [[7.9, 2.3, 12.4], [10.0, 0.9, 14.2]] },
  ];
  return {
    cast, shots, room: 'foyer',
    state(T, V) { const hit = at.pounds.reduce((m, t) => T > t ? Math.max(m, Math.exp(-(T - t) * 9)) : m, 0); V.doors.d_guest = { ...V.doors.d_guest, at: T < at.slam ? 1 - clamp((T - at.slam + 0.2) / 0.2) ** 2 : 0.03 * hit, open: 0 }; V.lights.foyer = 'off'; V.lights.guestroom = 'dim'; },
    tick(T) { mark('door', DOOR); mark('lamp', LAMP); S.forEach((p, i) => mark('at' + i, c.head('p' + i))); c.light(...LAMP, 0xffb062, 3.2, 6); if (T < at.slam) c.light(6.2, 1.6, 14.1, 0xffa050, 1.2, 4); else if (T > at.hall && T < at.safe) c.light(6.7, 0.15, 14.1, 0xffb062, 2.2, 3); },
    fade: fades(END), fear: T => 0.8 * (1 - smooth(at.goes, at.safe, T)),
  };
}

// ---- the cook has been put away three times. He gets up, and it turns out he only wanted somebody at his table
const COLD = [-14.5, -17.5], SEAT = [-12.2, -10.6], SOUP = [-10.6, 0.9, -9.4], ASIDE = [[-17.0, -13.4], [-17.5, -12.2], [-16.5, -12.3], [-17.9, -13.4]], ROUND = TABLE_AT;
export function overCook(c) {
  const at = c.at, END = c.dur, mark = marker(c), S = c.party.slice(0, 4), cast = {};
  S.forEach((p, i) => {
    const [x, z] = ASIDE[i], [x2, z2] = ROUND[i];
    cast['p' + i] = { kind: p.char, variant: p.variant, wear: p.wear, path: [[0, x + 0.7, z - 0.9, -20], [at.up + 0.2 + i * 0.1, x + 0.7, z - 0.9, -20], [at.up + 1.0 + i * 0.1, x, z, -40], [at.sits - 0.6 + i * 0.2, x, z, -110], [at.sits + 0.9 + i * 0.2, x2, z2], [at.sits + 1.4 + i * 0.2, x2, z2, -75]],
      acts: [[0, { ...CALM, face: 'scared', look: 'cook' }], [at.up + 0.1, { ...CALM, face: 'scared', look: 'cook' }], [at.sits + 1.0 + i * 0.3, { ...CALM, face: 'neutral', look: 'cook' }], [END - 1.8 + i * 0.2, { ...CALM, face: i % 2 ? 'smile' : 'neutral', look: 'cook' }]] };
  });
  cast.cook = { kind: 'suet', path: [[0, ...COLD, 180], [at.up, ...COLD, 180], [mix(at.up, at.sits - 0.5, 0.35), -12.1, -15.9], [mix(at.up, at.sits - 0.5, 0.77), -11.8, -12.4], [at.sits - 0.5, ...SEAT], [at.sits, ...SEAT, -127]], acts: [[0, { mode: 'stunned', cleaver: false, lit: 0.8 }], [at.up, { mode: 'walk', cleaver: false }], [at.sits - 0.4, { mode: 'sit', cleaver: false, look: 'soup' }]] };
  const shots = [
    { t: 0, pos: [[-13.5, 0.75, -13.9], [-13.8, 0.85, -14.6]], look: [[-14.5, 0.95, -17.5], [-14.5, 1.0, -17.5]], fov: [46, 38], hand: 0.4, key: () => [[-12.8, 2.2, -14.6], [-14.5, 0.9, -17.5]] },
    { t: at.up - 0.15, pos: [[-17.6, 1.9, -9.0], [-17.2, 1.7, -9.1]], look: (u, T) => { const h = c.head('cook'); return [mix(h[0], -14.4, 0.35), 1.15, mix(h[2], -13, 0.3)]; }, fov: [54, 48], hand: 0.5, key: () => [[-16.6, 3.0, -9.2], [-13.8, 1.0, -13.6]] },
    { t: at.sits + 0.1, pos: [[-9.95, 1.25, -8.7], [-10.15, 1.2, -8.9]], look: [[-12.7, 1.3, -10.6], [-12.6, 1.3, -10.55]], fov: [62, 56], hand: 0.3, key: () => [[-10.4, 2.3, -9.8], [-12.6, 1.0, -10.6]], room: 'kitchen' },
  ];
  return {
    cast, shots, room: 'kitchen',
    state(T, V) { V.lights.kitchen = T < at.lamps ? 'dim' : 'on'; },
    tick(T) { mark('soup', SOUP); if (T < at.up) c.light(-14.5, 0.7, -16.6, 0xff7a30, 1.4, 4); else { const w = smooth(at.lamps, at.lamps + 0.4, T); c.light(-13.2, 3.2, -11.2, 0xffc27a, 4 * w, 10); c.light(-16.5, 3.2, -14.5, 0xffc27a, 4 * w, 10); } },
    dark: T => 0.4 * (1 - smooth(at.lamps, at.lamps + 0.5, T)), // the first room of the night with no dark in it
    fade: fades(END), fear: T => 0.5 * (1 - smooth(at.up, at.sits, T)),
  };
}
