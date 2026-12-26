// Laughing because you are frightened: it comes in bursts, with a gasp in between, and nobody's is like anybody else's.
// BEATS are the bursts in each one's own recording (title_laugh_<kind>): [seconds, how hard]. The body goes with those, so that what you see is what you hear.
import { clamp, lerp, smooth } from '../core.js';
import { arm, fist, leg } from './acting.js';
import { reach, spot } from './grab.js';
const sin = Math.sin, max = Math.max, exp = Math.exp;
const BEATS = {
  dex: [[0.18, 1], [0.58, 0.7], [1.4, 1], [1.61, 0.7], [1.88, 0.25]],
  milo: [[0.18, 1], [0.35, 0.85], [0.6, 0.55], [0.79, 0.45], [1.05, 0.4], [1.24, 0.38], [1.42, 0.34], [1.66, 0.28], [1.9, 0.2]], // after the fourth there is no sound left in him, and he goes on
  sage: [[0.07, 0.4], [0.66, 1], [0.84, 0.95], [1.07, 0.6], [1.34, 0.5], [1.54, 0.35]],
  ivy: [[0.04, 0.3], [0.32, 0.85], [1.5, 1], [1.76, 0.7], [1.97, 0.55]],
};
const GASP = { dex: [0.85, 1.36], milo: [2.0, 2.4], sage: [0.24, 0.62], ivy: [0.62, 1.42] }; // when the breath goes in
const MOUTH = [-0.05, -0.062, -0.17]; // where her wrist goes for her knuckles to be over her mouth, from the base of her head
const kick = q => (q < -0.03 ? 0 : q < 0.06 ? smooth(-0.03, 0.06, q) : (q -= 0.06, (1 + q * 14) * exp(-q * 14))); // a burst: at once, and gone in a quarter of a second
/** sets the body; returns { open the mouth, squeeze the eyes, 0..1 }. lamp(a, out, el, pitch) puts the right arm down with the light in it, if there is one */
export function laugh(P, kind, at, t, talk, lamp) { if (kind === 'wren') kind = 'ivy';
  const q = at % 3.4, B = BEATS[kind]; let b = 0, late = 0, head = 0; for (const [s, k] of B) { b = max(b, k * kick(q - s)); late = max(late, k * kick(q - s - 0.045)); head = max(head, k * kick(q - s - 0.09)); } // the belly first, then the shoulders, then the head
  const [g0, g1] = GASP[kind], air = smooth(g0, g1, q) * smooth(g1 + 0.12, g1, q), end = B.at(-1)[0], m = smooth(0, 0.16, q) * lerp(1, 0.35, smooth(end + 0.05, end + 0.5, q)), jit = sin(t * 31) * 0.006 * m; // m: how far gone they are
  let out = { open: max(talk, b * 0.95, air * 0.4), squeeze: clamp(late * 0.9 * m, 0, 1) };
  leg(P, 'L', 0.05, -0.1 - 0.05 * b, 0.05, 0.03); leg(P, 'R', 0.05, -0.1 - 0.05 * b, 0.05, 0.03); P.mov('hips', 0, -0.006 - 0.008 * b, 0.01 * m);
  const shrug = (y, tip = 0) => { P.mov('shL', 0, y + tip, 0); P.mov('shR', 0, y - tip, 0); };
  if (kind === 'dex') { // two big ones at the ceiling, a breath, and two more down at the floor
    const back = smooth(0.02, 0.2, q) * lerp(1, 0.75, smooth(0.3, 0.5, q)) * smooth(1.25, 0.7, q), down = smooth(1.3, 1.5, q) * lerp(1, 0.45, smooth(1.9, 2.4, q)); P.rot('spine', 0.07 * back - 0.2 * down - 0.05 * b, 0, 0); P.rot('chest', 0.12 * back - 0.12 * down + 0.07 * air - 0.05 * late, 0.06 * m, 0); P.rot('neck', 0.1 * back - 0.05 * down, 0, 0); P.rot('head', 0.2 * back + 0.02 * down - 0.13 * head + 0.05 * air, 0.1 * down, 0.05 * back); shrug(0.026 * late + 0.016 * air);
    arm(P, 'L', 0.1, 0.4, 0.2, 1.2); const p = spot(P, ['hips', 'spine', 'chest'], 0.0, 0.0, -0.26); reach(P, 'L', p.x, p.y - 0.02 * b, p.z, -1, -0.5, 0.2, m); fist(P, 'L', 0.15, 0.25, 0.1); lamp(0.05 + 0.1 * late, 0.2, 0.55, -0.9);
  } else if (kind === 'milo') { // folds up and cannot stop. Most of it makes no sound at all
    const fold = smooth(0.1, 0.75, q) * lerp(1, 0.55, smooth(1.9, 2.5, q)), rock = sin(t * 3.1); P.rot('hips', -0.1 * fold, 0, 0); P.rot('spine', -0.24 * fold - 0.07 * b, 0, 0.05 * rock * m); P.rot('chest', -0.16 * fold - 0.06 * late + 0.12 * air, 0, 0.04 * rock * m); P.rot('neck', 0.08 * fold, 0, 0); P.rot('head', 0.36 * fold - 0.15 * head + 0.14 * air, 0.12 * rock * m, 0.13 * m * sin(t * 2.3 + 1)); shrug(0.03 * late + 0.012 * m, 0.006 * rock);
    arm(P, 'L', 0.2, 0.8, 0.1, 1.6); const p = spot(P, ['hips', 'spine'], 0.05, 0.1, -0.2); reach(P, 'L', p.x, p.y, p.z, -1, -0.4, 0.3, m); fist(P, 'L', 0.35, 0.45, 0.2); lamp(0.35 * fold, 0.12, 0.5, -1.05); P.mov('hips', 0, -0.02 * fold, 0.04 * fold); out.squeeze = max(out.squeeze * 0.9, 0.2 * fold * m);
  } else if (kind === 'sage') { // holds it in, holds it in, and then it gets out; shakes her head at herself
    const hold = smooth(0.08, 0.3, q) * smooth(0.8, 0.58, q), gone = smooth(0.54, 0.84, q) * lerp(1, 0.4, smooth(1.6, 2.2, q)); P.rot('spine', 0.05 * hold - 0.12 * gone - 0.05 * b, 0, 0); P.rot('chest', 0.05 * hold - 0.06 * gone - 0.05 * late, 0, 0.03 * gone * sin(t * 2.7)); P.rot('neck', -0.05 * gone, 0, 0); P.rot('head', -0.05 * hold - 0.08 * gone - 0.09 * head, 0.2 * gone * sin((q - 0.7) * 7.5), 0.07 * gone); shrug(0.022 * late + 0.02 * hold);
    arm(P, 'L', 0.2, 0.8, 0.1, 1.9); const p = spot(P, ['hips', 'spine', 'chest'], 0.0, 0.06, -0.15); reach(P, 'L', p.x, p.y, p.z, -0.8, -0.9, 0.1, m); fist(P, 'L', 0.1, 0.2, 0.05); lamp(0.12, 0.08, 0.6, -0.95); out.open *= 1 - 0.8 * hold; out.squeeze = max(out.squeeze, 0.35 * hold); P.rot('specs', 0.1 * late, 0, 0.02 * late);
  } else { // into her sleeve. What you see is her shoulders
    const hide = smooth(0.02, 0.26, q) * lerp(1, 0.8, smooth(2.1, 2.6, q)); P.rot('spine', -0.13 * hide - 0.04 * b, 0, 0); P.rot('chest', -0.12 * hide - 0.05 * late + 0.1 * air, 0, 0); P.rot('neck', -0.06 * hide, 0, 0); P.rot('head', -0.06 * hide - 0.08 * head + 0.1 * air, 0.1 * hide, -0.12 * hide); shrug(0.02 * hide + 0.034 * late);
    arm(P, 'L', lerp(0.1, 0.39, hide) + 0.02 * late, 0.9 * hide, lerp(0.1, -0.12, hide), lerp(0.4, 2.31, hide), 0.3 * hide, -0.24 * hide); const p = spot(P, ['hips', 'spine', 'chest', 'neck', 'head'], MOUTH[0], MOUTH[1], MOUTH[2]); reach(P, 'L', p.x, p.y, p.z, -0.9, -0.8, -0.2, smooth(0.3, 1, hide)); fist(P, 'L', 0.7); lamp(0.15, 0.06, 0.75, -0.9); out.squeeze = max(out.squeeze, 0.25 * hide);
  }
  P.rot('chest', jit, 0, 0); return out;
}
