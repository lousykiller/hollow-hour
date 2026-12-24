// THE YEARS. After 3:08 a hundred years come back at once: the sun wheels over the tower one day at a time, then faster and faster,
// until day and night run together into one river of light, and then it all lands on a single still gold morning.
// Pure sums, no drawing: yearsAt(p) says what the sky, light, ivy, snow and brass look like at progress p 0..1. tower.js shows it.
//
// SAFETY, do not loosen: brightness never swings more than 3 times a second. It swings fully only below about one day a second, the swing has
// faded to nothing before the days reach 2.2 a second (hard shadows blur and fade by 1.1, and the minute hand never spins faster than 1.3 turns a second), and past that nothing flickers at all: the sun is drawn as a smooth band.
// With reduced flashing on, the whole scene is one single slow day. tests: the numbers are checked by safe() below.
import { LEAD, RUSH } from '../../shared/scenes.js';
const TAU = Math.PI * 2, clamp = v => Math.max(0, Math.min(1, v));
export const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a + (b - a) * k, mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

export const START = -0.2618;      // where the sun is at 3:07, in days: under the floor, straight opposite the moon in the great face
const REST = 0.241, REST_TILT = 0.24; // where it stops: low, a little east of the middle of the great face
const F0 = 0.15, F1 = 3.2, RUN = 0.56, SLOW = 0.3;  // days a second at the start and at full speed, and the moment full speed is reached
/** Direction of something on the daily arc. a: angle in radians, 0 rising in the east, PI setting in the west. tilt: sine of its highest point. */
export const arc = (a, tilt) => [Math.cos(a), Math.sin(a) * tilt, -Math.sin(a) * Math.sqrt(1 - tilt * tilt)];
//                winter            spring             summer            autumn
const SEASON = [[0.86, 0.96, 1.2], [0.94, 1.06, 0.88], [1.1, 1.0, 0.8], [1.2, 0.9, 0.66]];
const LEAVES = [[0.5, 0.5, 0.4], [0.95, 1.35, 0.6], [0.7, 1.05, 0.55], [2.3, 0.75, 0.3]];
const pick = (list, y) => { const i = Math.floor(y), f = sm(0.25, 1, y - i); return mix3(list[i & 3], list[(i + 1) & 3], f); };

/** p: 0..1 through the scene, dur: its length in seconds, calm: reduced flashing. */
export function yearsAt(p, dur = 26, calm = false) {
  p = clamp(p); const land = sm(0.84, 0.92, p), settle = sm(0.82, 0.93, p);
  let days, rate, blur, flat, low = 0; // low: days as the beams on the floor keep them, never more than SLOW a second
  if (calm) { days = mix(START, 1 + REST, sm(0, 0.94, p)); rate = 0; blur = 0; flat = 0; } // one slow sweep and home
  else {
    const t = Math.min(p, RUN) * dur, k = Math.log(F1 / F0) / (RUN * dur); rate = F0 * Math.exp(k * t); days = START + (rate - F0) / k; const tc = Math.log(SLOW / F0) / k; low = t < tc ? days : START + (SLOW - F0) / k + (t - tc) * SLOW;
    if (p > RUN) days += (p - RUN) * dur * F1;
    blur = sm(1.1, 2.2, rate) * (1 - land); flat = sm(0.55, 2.1, rate); // flat: how far bright and dark have already met in the middle
    if (p > 0.83) days = REST;
  }
  const a = (days - Math.floor(days)) * TAU, up = Math.sin(a), tilt = calm ? mix(mix(0.29, 0.4, sm(0, 0.3, p)), REST_TILT, sm(0.6, 0.94, p)) : mix(mix(0.29, 0.38, sm(0, 0.16, p)) + 0.09 * Math.sin(p * 40) * sm(0.42, 0.55, p), REST_TILT, settle);
  const gold = calm ? sm(0.7, 0.95, p) : settle, one = sm(-0.14, 0.4, up), day = mix(mix(one, 0.56, flat), 1, gold), sunUp = sm(-0.02, 0.16, up);
  // while the days run together the shadows keep moving, slowly: one long soft sweep instead of a hundred
  const run = blur > 0.8 || p > RUN, ls = calm ? up : Math.sin((low - Math.floor(low)) * TAU), la = run ? mix(0.3, REST * TAU, sm(RUN - 0.1, 0.83, p)) : calm ? a : (low - Math.floor(low)) * TAU;
  const year = calm ? 1.1 * p : p < 0.55 ? p / 0.55 * 3.6 : 3.6 + sm(0.55, 0.88, p) * 13.6, tint = mix3(pick(SEASON, year), [1.06, 1, 0.92], gold);
  const wave = calm ? sm(0.15, 0.6, p) : p < 0.61 ? sm(0.1, 0.42, p) : sm(0.63, 0.8, p), drop = calm ? 0 : p < 0.61 ? sm(0.5, 0.6, p) * 1 : sm(0.85, 0.95, p) * 0.72;
  const warm = mix(mix(1 - sm(0.12, 0.5, up * tilt), 0.55, flat), 1, gold), sunCol = mix3([1.0, 0.95, 0.86], [1.0, 0.6, 0.27], warm);
  const k = run ? 0.32 * sm(0.8, 1, p > 0.83 ? 1 : blur) : calm ? sunUp : sm(-0.02, 0.3, ls) * (1 - sm(0.3, 0.6, rate) * 0.45) * (1 - sm(0, 0.8, blur)), kk = mix(k, 1.45, gold);
  return { p, days, rate, blur, day, gold, tint, year, a, tilt, sun: arc(a, tilt), moon: arc(a + Math.PI, Math.max(0.2, tilt)),
    light: arc(la, mix(Math.max(tilt, 0.42), REST_TILT + 0.05, gold)), lightCol: sunCol.map(c => c * kk * 7.5), soft: calm ? 0.25 : (0.3 * sm(0, 0.05, p) + 0.7 * sm(0.2, 0.6, rate)) * (1 - land), moonK: calm ? sm(-0.02, 0.3, -up) * (1 - gold) : sm(-0.02, 0.35, -ls) * (1 - sm(0.2, 0.45, rate)) * (1 - gold),
    trail: [mix(0, REST * TAU - 0.03, land), mix(Math.PI, REST * TAU + 0.03, land)], spin: days * TAU, cloud: days * 1.3,
    snow: 1 - sm(0.12, 0.34, p), frost: 1 - sm(0.05, 0.3, p) * 0.9, grow: wave, drop, leaf: pick(LEAVES, calm ? 1.6 : Math.min(year, p > 0.61 ? 6.2 + sm(0.8, 0.9, p) * 0.4 : 9)), age: sm(0.3, 0.86, p), dust: sm(0.42, 0.8, p) * (1 - sm(0.97, 1, p) * 0.2), candle: 1 - sm(0.02, 0.2, p) * 0.75,
    hour: calm ? mix(3.13, 6.13, p) : 3.13 + dur * (Math.min(p, 0.125) ** 2 * 5.2 + Math.max(0, Math.min(p, 0.9) - 0.125) * 1.3), still: gold };
}
/** Largest number of brightness swings in any one second (a swing = a change of more than `min` of full range and back). Used by the check in tools. */
export function swings(lum, fps, min = 0.05) {
  const turns = []; let ext = lum[0], dir = 0; lum.forEach((v, i) => { if (dir >= 0 && v > ext || dir <= 0 && v < ext) { ext = v; if (!dir) dir = 1; } else if (Math.abs(v - ext) > min) { turns.push(i); dir = v > ext ? 1 : -1; ext = v; } });
  let most = 0; for (let i = 0; i < turns.length; i++) { let n = 0; while (i + n < turns.length && turns[i + n] - turns[i] < fps) n++; most = Math.max(most, n); } return most / 2;
}
/** The scene as the state holds it ('years' in the sim): { p, dur, at } while it plays, p 1 for the morning after it, null before. at: seconds since the scene began; p waits at 0 for the first LEAD of them. */
export function yearsOf(state) {
  const s = state.scene, dev = state.puz?.dev_years; if (dev !== undefined) return { p: clamp(dev), dur: 26, at: state.puz.dev_at }; // look.mjs: setView('tower', 0, 0.2, { puz: { dev_years: 0.4 } })
  if (s?.k === 'years') return { p: clamp((state.t - s.t0 - LEAD) / RUSH), dur: RUSH, at: state.t - s.t0 };
  return state.flags?.morning || state.flags?.dawn && (!s || s.k === 'morning') ? { p: 1, dur: 26 } : null;
}
