// How each of them stands, walks, runs, waits and is afraid. Anything not here comes from poseHuman, with their own posture laid on top.
// Same conventions as humans.js: + on a shoulder or thigh swings it forward, + on an elbow folds it, out = away from the body on either side.
import * as THREE from 'three';
import { clamp, lerp, smooth } from '../core.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max;

export function arm(P, S, rx, ry, out, el, hand = 0, side = 0) { const k = S === 'L' ? -1 : 1; P.rot('sh' + S, rx, ry * k, out * k); P.rot('el' + S, el); P.rot('ha' + S, hand, 0, side * k); }
export function leg(P, S, th, kn, ft = 0, out = 0) { const k = S === 'L' ? -1 : 1; P.rot('th' + S, th, 0, out * k); P.rot('kn' + S, kn); P.rot('ft' + S, ft); }
const shrug = (P, y) => { P.mov('shL', 0, y, 0); P.mov('shR', 0, y, 0); };
/** close a hand: c = knuckles, d = middle joints, t = thumb */
export function fist(P, S, c, d = c, t = c * 0.5) { const k = S === 'L' ? -1 : 1; P.rot('fi' + S, 0, 0, -k * c); P.rot('fj' + S, 0, 0, -k * d); P.rot('tm' + S, t * 0.35, 0, -k * t); }
// ---- going somewhere. The feet are put on the floor and stay where they are put; the hips ride over them and the knees follow. With nothing after them people go 3.1 metres a second,
// a brisk walk, and jog at 4.1 when it is a long way. With something after them it is 3.6 or a run. The residents (puppet.js) use WALK and JOG; the four have a gait of their own.
const mix3 = (v, w, j) => w + (j - w) * smooth(2.1, 3.3, v), LEG = 0.83; // Dex's own legs; the others take steps to match theirs
/** metres in two steps, at this speed, for legs this long. The sounds of the steps in game.js count the same metres. */
export const strideOf = (anim, v, leg, g) => (anim === 'walk' && g ? lerp(lerp(g.long[0], g.long[1], smooth(0.4, 3.1, v)), g.long[2], smooth(...g.at, v)) : anim === 'run' ? 3.05 : anim === 'sneak' ? lerp(0.95, 1.26, smooth(0.8, 1.8, v)) : mix3(v, lerp(0.85, 1.4, smooth(0.5, 2, v)), 2.4)) * (1 - abs(FLOW.slope) * 0.3) * leg / LEG;
export const legOf = P => { const b = P.rig.by; return Math.hypot(b.knL.userData.base.y, b.knL.userData.base.z) + Math.hypot(b.ftL.userData.base.y, b.ftL.userData.base.z); };
const E1 = new THREE.Euler(0, 0, 0, 'YXZ'), M1 = new THREE.Matrix4(), H1 = new THREE.Vector3(), T1 = new THREE.Vector3();
// D share of the time a foot is down, front how much of that is ahead of the hips, lift of the foot on its way, strike and push = how far the toes point up and down, w half the
// width between the feet, toe turned out, drop = hips lower than standing, bob over the standing foot, late = the foot lands this long after the thigh is furthest forward
const WALK = { D: 0.58, front: 0.43, lift: 0.05, tuck: 0.05, strike: 0.28, push: 0.8, w: 0.062, toe: 0.1, drop: 0.055, bob: 0.014, roll: 0.035, yaw: 0.1, sway: 0.022, late: 0 };
const JOG = { D: 0.36, front: 0.31, lift: 0.13, tuck: 0.2, strike: 0.1, push: 0.95, w: 0.042, toe: 0.06, drop: 0.05, bob: -0.026, roll: 0.03, yaw: 0.12, sway: 0.01, late: 0.3 };
const RUN = { D: 0.29, front: 0.27, lift: 0.2, tuck: 0.34, strike: 0, push: 1.1, w: 0.03, toe: 0.03, drop: 0.065, bob: -0.036, roll: 0.03, yaw: 0.16, sway: 0.005, late: 0.45 };
const CREEP = { D: 0.66, front: 0.5, lift: 0.07, tuck: 0.05, strike: 0.06, push: 0.42, w: 0.058, toe: 0.1, drop: 0.12, bob: 0.01, roll: 0.03, yaw: 0.1, sway: 0.036, late: 0 }; // low, and set down whole
/** Somebody who walks, all the way up to a very brisk 3 metres a second: long steps on nearly straight legs, the hips riding up and over each of them, and only past that an easy lope.
    long = metres in two steps standing still, at 3 metres a second, and loping. at = between which speeds the walk turns into the lope. slow, fast = the walk at 1.4 and at 3 */
const STRUT = { long: [0.95, 1.95, 2.45], at: [3.15, 3.75],
  slow: { D: 0.62, front: 0.44, lift: 0.03, tuck: 0.06, strike: 0.34, push: 0.95, w: 0.07, toe: 0.12, drop: 0.01, bob: 0.02, roll: 0.05, yaw: 0.1, sway: 0.03, late: 0 },
  fast: { D: 0.54, front: 0.45, lift: 0.04, tuck: 0.12, strike: 0.36, push: 1.1, w: 0.055, toe: 0.09, drop: 0.036, bob: 0.024, roll: 0.055, yaw: 0.17, sway: 0.02, late: 0 },
  lope: { D: 0.38, front: 0.33, lift: 0.09, tuck: 0.19, strike: 0.14, push: 1.0, w: 0.05, toe: 0.07, drop: 0.035, bob: -0.024, roll: 0.045, yaw: 0.15, sway: 0.014, late: 0.3 } };
const herm = (a, b, m, n, s) => { const q = s * s, c = q * s; return a * (2 * c - 3 * q + 1) + b * (3 * q - 2 * c) + m * (c - 2 * q + s) + n * (c - q); }; // from a to b, leaving at speed m and arriving at speed n
/** a foot on a spot: the ankle at x, y, z from where they stand, the toes up by p and turned by yaw. The hips must be set first; hip and knee follow */
export function plant(P, S, x, y, z, p = 0, yaw = 0) { const [th, tz, kn, fx, fy, fz] = reachFor(P, P.t, S, x, y, z, p, yaw); P.rot('th' + S, th, 0, tz); P.rot('kn' + S, kn); P.rot('ft' + S, fx, fy, fz); }
/** the same, for hips that are where the numbers in t say they are: what thigh, knee and foot must do, and nothing is changed */
function reachFor(P, t, S, x, y, z, p, yaw) {
  const by = P.rig.by, h0 = by.hips.userData.base, hi = P.i('hips'), tb = by['th' + S].userData.base, kb = by['kn' + S].userData.base, fb = by['ft' + S].userData.base, rx = t[hi], ry = t[hi + 1], rz = t[hi + 2];
  M1.makeRotationFromEuler(E1.set(rx, ry, rz)).transpose(); T1.set(x, y, z).sub(H1.set(h0.x + t[hi + 3], h0.y + t[hi + 4], t[hi + 5])).applyMatrix4(M1).sub(tb);
  const a = Math.hypot(kb.y, kb.z), b = Math.hypot(fb.y, fb.z), dn = Math.hypot(T1.x, T1.y), out = Math.atan2(T1.x, max(-T1.y, 0.08)), l0 = Math.hypot(dn, T1.z), top = a + b, l = Math.max(abs(a - b) * 1.05, l0 < top * 0.95 ? l0 : top * (0.95 + 0.047 * (1 - Math.exp((0.95 - l0 / top) / 0.047)))), at = Math.atan2(-T1.z, dn); // a leg is never quite straight, so a knee never snaps
  const A = Math.acos(clamp((a * a + l * l - b * b) / (2 * a * l), -1, 1)), B = Math.acos(clamp((b * b + l * l - a * a) / (2 * b * l), -1, 1)), th = at + A - Math.atan2(-kb.z, -kb.y), kn = at - B - Math.atan2(-fb.z, -fb.y) - th;
  return [th, out - Math.atan2(kb.x, -kb.y), kn, p - th - kn - rx, yaw - ry, -out - rz];
}
/** Standing still on two feet that are really there. Where they stop, the foot in front stays where it came down and the other one is brought up to it with a last small step; if they are turned
    or nudged while they stand, they step round. F is remembered from frame to frame, at = { x, y, z, yaw } where they are and v how fast that still moves, w = { w, toe, z } how they like to stand.
    Works on the finished pose, so it holds whatever the rest of the body is doing. Returns how far the middle of the feet is in front of them, for the hips to follow */
export function stand(P, F, dt, at, w, fresh) {
  const by = P.rig.by, b = n => by[n].userData.base, sn = sin(at.yaw), cs = cos(at.yaw), ank = h => b('hips').y + b('thL').y + b('knL').y + b('ftL').y + h, wx = (x, z) => at.x + cs * x + sn * z, wz = (x, z) => at.z - sn * x + cs * z, turn = a => Math.atan2(sin(a), cos(a));
  for (const [S, d] of [['L', -1], ['R', 1]]) { let f = F[S]; if (!f || fresh) { const m = by['ft' + S].matrixWorld, q = H1.setFromMatrixPosition(m), e = E1.setFromRotationMatrix(m); f = F[S] = { x: q.x, z: q.z, y: max(0, q.y - at.y - ank(0)), yaw: e.y, p: e.x, u: 1 }; } f.gx = wx(d * w.w, w.z * d + (b('th' + S).z + b('kn' + S).z + b('ft' + S).z)); f.gz = wz(d * w.w, w.z * d + (b('th' + S).z + b('kn' + S).z + b('ft' + S).z)); f.gy = at.yaw - d * w.toe;
    const ex = f.gx - f.x, ez = f.gz - f.z; f.side = (cs * ex - sn * ez) / 0.07; f.fore = (sn * ex + cs * ez) / 0.15; f.far = Math.hypot(ex, ez); f.off = Math.hypot(f.side, f.fore, turn(f.gy - f.yaw) / 0.55); if (f.far > 0.9) Object.assign(f, { x: f.gx, z: f.gz, yaw: f.gy, y: 0, p: 0, u: 1 }); }
  const L = F.L, R = F.R; if (L.u >= 1 && R.u >= 1) { const f = fresh ? (abs(L.y - R.y) > 0.03 ? (L.y > R.y ? L : R) : L.fore < R.fore ? L : R) : L.off > R.off ? L : R; if (f.off > 1 || f.y > 0.03) { f.u = 0; f.from = [f.x, f.z, f.yaw, f.y, f.p]; f.long = clamp(0.24 + f.far * 0.3, 0.26, 0.42); } } // fresh: the one in the air, or else the one behind
  for (const f of [L, R]) if (f.u < 1) { f.u = Math.min(1, f.u + dt / f.long); const q = smooth(0, 1, f.u), [x, z, yaw, y, p] = f.from; f.x = lerp(x, f.gx + at.vx * 0.05, q); f.z = lerp(z, f.gz + at.vz * 0.05, q); f.yaw = yaw + turn(f.gy - yaw) * q; f.y = y * (1 - q) + sin(PI * Math.pow(f.u, 0.8)) * (0.025 + f.far * 0.09); f.p = p * (1 - smooth(0, 0.7, f.u)); } else { const e = Math.exp(-16 * dt); f.y *= e; f.p *= e; }
  let mid = 0; for (const S of ['L', 'R']) { const f = F[S], x = f.x - at.x, z = f.z - at.z, lx = cs * x - sn * z, lz = sn * x + cs * z, r = reachFor(P, P.out, S, lx, ank(f.y), lz, f.p, turn(f.yaw - at.yaw)); mid += lz / 2; const i = P.i('th' + S), k = P.i('kn' + S), n = P.i('ft' + S), o = P.out; o[i] = r[0]; o[i + 1] = 0; o[i + 2] = r[1]; o[k] = r[2]; o[k + 1] = o[k + 2] = 0; o[n] = r[3]; o[n + 1] = r[4]; o[n + 2] = r[5]; for (const [nm, j] of [['th', i], ['kn', k], ['ft', n]]) { const bn = by[nm + S], q = bn.userData.base; bn.rotation.set(o[j], o[j + 1], o[j + 2]); bn.position.set(q.x, q.y, q.z); } }
  return mid;
}
/** what the body under them is doing, set before every pose: slope of the floor ahead (+ up), lean into a corner (+ to the left), push off and pull up (+ forward) */
export const FLOW = { slope: 0, lean: 0, push: 0, dip: 0 };
/** where in the step to begin: one foot under the body, the other just leaving the floor */
export const SET_OFF = PI * 0.96;
/** sets hips and legs, and returns [left leg forward -1..1, left foot carrying -1..1, 0 walking to 1 jogging, where in the step: 0 is over the left foot] */
export function go(P, ph, anim, v, o = {}) {
  const by = P.rig.by, h0 = by.hips.userData.base, leg0 = legOf(P), g = anim === 'walk' && o.gait, L = strideOf(anim, v, leg0, g), k = leg0 / LEG, j = g ? smooth(...g.at, v) : anim === 'walk' ? smooth(2.1, 3.3, v) : 1, G = {}; for (const n in WALK) { G[n] = g ? lerp(lerp(g.slow[n], g.fast[n], smooth(1.2, 3.1, v)), g.lope[n], j) : anim === 'run' ? RUN[n] : anim === 'sneak' ? CREEP[n] : lerp(WALK[n], JOG[n], j); if (o[n] !== undefined) G[n] += o[n]; } const tip = o.tip || 0; // tip: how far the hips themselves fold forward; they go back as they do, so nobody topples
  const slow = anim === 'walk' ? smooth(0.3, 1.6, v) : 1, U = ph / (PI * 2) - 0.25 - G.late / (PI * 2), over = o.still ? 0 : cos((U - G.D / 2) * PI * 2), s = sin(ph) * slow; // over: 1 on the left foot, -1 on the right
  const hx = -over * G.sway * k - FLOW.lean * leg0 * 0.8, hy = (cos((U - G.D / 2) * PI * 4) * G.bob - G.drop) * k - abs(FLOW.slope) * 0.06 - FLOW.dip, hz = -FLOW.push * leg0 * 0.5 + tip * 0.16 * k; P.mov('hips', hx, hy, hz); P.rot('hips', -FLOW.push - tip, o.still ? 0 : -s * G.yaw, FLOW.lean - over * G.roll);
  if (o.still) { const f = s < 0 ? -1 : 1; for (const [S, d] of [['L', -1], ['R', 1]]) { const b = n => by[n + S].userData.base; plant(P, S, d * (G.w + 0.035) * k, h0.y + b('th').y + b('kn').y + b('ft').y + (d === f ? 0.012 : 0), d * f * 0.15 * k + b('th').z + b('kn').z + b('ft').z, d === f ? -0.16 : 0, -d * (G.toe + 0.12)); } return [0, 0, 1, PI / 4]; } // stopped, one foot in front of the other
  for (const [S, d] of [['L', -1], ['R', 1]]) {
    const tb = by['th' + S].userData.base, kb = by['kn' + S].userData.base, fb = by['ft' + S].userData.base, ank = h0.y + tb.y + kb.y + fb.y, u = (((U + (d > 0 ? 0.5 : 0)) % 1) + 1) % 1, D = G.D, go = L * D; let z, y = 0, p;
    // where the sole goes: rolls over the heel, lies flat, comes up over the ball of the foot, swings
    const roll = (q, z0) => { const r = q > 0 ? 0.05 : -0.1, c = cos(q), n = sin(q); p = q; z = z0 + r - r * c + ank * n; y = ank * c + r * n - ank; }, down = w => roll(w < 0.25 ? G.strike * smooth(0.25, 0, w) : w > 0.45 ? -G.push * Math.pow((w - 0.45) / 0.55, 2) : 0, go * (w - G.front)); // the ankle, turned about heel or ball
    if (u < D) down(u / D); else {
      const w = (u - D) / (1 - D), e = 0.02, q = (1 - D) / D / e; down(1 - e); const z0 = z, y0 = y, p0 = p; down(1); const z1 = z, y1 = y, p1 = p; down(0); // it leaves the floor at the speed it had, and is already coming back when it lands
      z = herm(z1, z, (z1 - z0) * q * 0.45, L * (1 - D) * 0.35, w); y = herm(y1, y, (y1 - y0) * q * 0.7, -0.06 * k, w) + 16 * w * w * (1 - w) * (1 - w) * G.lift * k + 6.75 * w * (1 - w) * (1 - w) * w * 2 * G.tuck * k; p = herm(p1, p, (p1 - p0) * q * 0.35, 0, w);
    }
    plant(P, S, d * G.w * k, y + ank - z * FLOW.slope, z + (tb.z + kb.z + fb.z), p + Math.atan(FLOW.slope) * 0.8, -d * G.toe);
  }
  return [s, over, j, (U - G.D / 2) * PI * 2];
}
/** arms that swing against the legs: r how far, el how much the elbow is bent, out from the body, and turned in across it */
const swing = (P, s, r, el, out, inn, o = {}) => { for (const [S, d] of [['L', 1], ['R', -1]]) { const f = -s * d; arm(P, S, (o.back ?? -0.08) + f * r * (f < 0 ? 1 : 0.8), inn, out, el + f * (o.pump ?? 0.18), o.hand || 0); } }; // elbows go further back than hands go forward
/** shoulders turn against the hips, the chest leans into it, and the head stays level over all of it */
const ride = (P, s, over, twist, lean, sway = 0.02) => { lean += FLOW.slope * 0.22; P.rot('head', 0, 0, -FLOW.lean * 0.7); P.rot('spine', -lean * 0.55, s * twist * 0.6, over * sway); P.rot('chest', -lean * 0.45, s * twist, over * sway); P.rot('neck', lean * 0.35, -s * twist * 0.5); P.rot('head', lean * 0.55, -s * twist * 0.8, -over * sway); };
/** a back that is not a board: every landing goes up through it and arrives late, first the waist, then the shoulders, then the head. k how much; tilt how far the shoulders dip towards the standing foot */
const supple = (P, s, a, k, tilt) => {
  const land = late => cos(2 * (a - late)), over = late => cos(a - late); P.rot('spine', -0.035 * k * land(0.35), 0, tilt * 0.5 * over(0.15)); P.rot('chest', -0.03 * k * land(0.6), 0, tilt * over(0.35)); P.rot('neck', 0.02 * k * land(0.7), 0, -tilt * 0.6 * over(0.5)); P.rot('head', 0.03 * k * land(0.95), 0, -tilt * 0.7 * over(0.6)); P.mov('chest', 0.012 * k * over(0.3), 0, 0);
  for (const [S, d] of [['L', 1], ['R', -1]]) P.mov('sh' + S, 0, -0.011 * k * land(0.75) - 0.006 * k * d * over(0.4), s * d * 0.016 * k); // shoulders ride up and settle, and go along with their arm
};
/** one arm that swings from the shoulder, the forearm following and the hand after that. r how far, el how bent */
const loose = (P, S, ph, r, el, out, inn, back = -0.06, pump = 0.2, hand = 0) => { const d = S === 'L' ? 1 : -1, f = q => -sin(ph - q) * d, a = f(0.1); arm(P, S, back + a * r * (a < 0 ? 1 : 0.8), inn * smooth(-0.9, 0.7, a), out + 0.03 * cos(2 * ph) + 0.16 * max(0, -a) * Math.min(1, r * 1.4) * (0.35 + 0.65 * smooth(0.4, 1.1, el)), /* across in front, clear of the clothes behind */ el + f(0.55) * pump, hand - f(1) * 0.14); };
/** looking about the way people do: the eyes settle on a thing, stay, and go to the next one. Returns -1..1 */
const glance = (t, rate, spots) => { const f = t * rate, n = Math.floor(f), at = i => spots[((i % spots.length) + spots.length) % spots.length]; return lerp(at(n - 1), at(n), smooth(0, 0.3, f - n)); };
/** Sneaking, for all four, and each in their own way (o). The bend is shared out: ankles, knees, hips, waist, shoulders. The head stays level and looks where they are going, the chest turns
    against the hips, the weight goes all the way onto one foot before the other one leaves, and the arms hang from shoulders that are leaning over, so they hang forward.
    v below 0: stopped, still down there, listening. f: how frightened, 0..1. What it returns is how far their chest leans, for whoever has to hold something steady */
const stalk = (P, ph, t, v, f, o) => {
  const [s, over, , a] = go(P, ph, 'sneak', v, v < 0 ? { ...o, still: true } : o), tip = o.tip, low = o.lean + FLOW.slope * 0.22 + 0.06 * f, T = tip + low, y = glance(t, lerp(0.55, 1.15, f), o.spots) * lerp(0.4, 0.55, f), shake = f * (sin(t * 37) + sin(t * 23)) * 0.006;
  P.rot('spine', -low * o.curl, s * o.twist * 0.45, over * 0.02); P.rot('chest', -low * (1 - o.curl) + shake, s * o.twist * 0.75 + y * 0.12, over * 0.02);
  P.rot('neck', T * 0.42, -s * o.twist * 0.35 + y * 0.3, -over * 0.015); P.rot('head', T * 0.5 - 0.02, -s * o.twist * 0.55 + y * 0.65, -over * 0.02 - FLOW.lean * 0.7 + y * 0.08); supple(P, s, a, o.soft, o.dip); shrug(P, 0.008 + 0.022 * f); if (v < 0) { const b = sin(t * 1.9); P.rot('chest', 0.022 * b); P.rot('head', -0.016 * b); shrug(P, 0.004 * b); P.rot('spine', 0, y * 0.1, sin(t * 0.8) * 0.025); } return [s, over, a, T];
};
const pulse = (t, every, from, to, edge = 0.35) => { const q = t % every; return smooth(from, from + edge, q) * smooth(to, to - edge, q); };

// ------------------------------------------------------------------------------------------------ one actor each
const MILO = {
  posture(P) { P.rot('spine', -0.13); P.rot('chest', -0.12); P.rot('neck', -0.2); P.rot('head', 0.4, 0, 0.06); P.mov('hips', 0, 0, -0.015); }, // a question mark
  idle(P, t, at, s) { // never still: weight from foot to foot, a beat only he can hear
    const w = sin(t * 0.8), b = sin(t * 6.4), nod = pulse(t, 11, 5, 9.6, 0.5), look = pulse(t, 7, 1, 2.6);
    P.mov('hips', w * 0.035, -0.018 - abs(w) * 0.008 - abs(b) * 0.012 * nod, 0); P.rot('hips', 0, w * 0.06, -w * 0.07); P.rot('spine', 0, 0, w * 0.1); P.rot('chest', 0, -w * 0.05, w * 0.03);
    leg(P, 'L', 0.05 + max(0, w) * 0.2, -0.12 - max(0, w) * 0.36, 0.06 + max(0, w) * 0.16, 0.05 + w * 0.05); leg(P, 'R', 0.05 + max(0, -w) * 0.2, -0.12 - max(0, -w) * 0.36, 0.06 + max(0, -w) * 0.16, 0.05 - w * 0.05);
    const pk = [-0.44, 0.8, 0.64, 1.93, -0.33, -0.6], r = s.torch ? 0 : nod; arm(P, 'L', ...pk); arm(P, 'R', ...pk.map((v, i) => lerp(v, [0.65, -0.05, 0.35, 1.9, 0.1, 0][i], r))); // both hands in the front pocket, or one on the beat
    P.rot('head', abs(b) * -0.12 * nod, sin(t * 0.6) * 0.16 + 0.75 * look, sin(t * 3.2) * 0.09 * nod); fist(P, 'L', 0.15, 0.2, 0.5); fist(P, 'R', 0.15 + 0.75 * nod, 0.2 + 0.7 * nod, 0.5); return s.torch ? 0 : nod > 0.5 ? 'smile' : 0;
  },
  gait: STRUT, walk(P, ph, t, st, v) { const [s, o, j, a] = go(P, ph, 'walk', v, { gait: STRUT, bob: 0.004, lift: 0.02 }); ride(P, s, o, 0.16, lerp(0.06, 0.18, j), 0.03); supple(P, s, a, 1.2, 0.07); P.rot('head', 0.05 * cos(ph * 2), 0, 0.04 * s); for (const S of ['L', 'R']) { loose(P, S, ph, lerp(0.42, 0.55, j), lerp(0.4, 0.95, j), 0.14, 0.14, 0.16, 0.26, 0.1); fist(P, S, 0.4, 0.55, 0.3); } }, // loose, with a bounce in it
  sneak(P, ph, t, st, v, f = 0) { const g = f * abs(sin(t * 9)) * (0.4 + 0.6 * max(0, sin(t * 1.7))), [s, o, , T] = stalk(P, ph, t, v, f, { tip: 0.26, lean: 0.24, curl: 0.45, twist: 0.13, soft: 1, dip: 0.06, lift: 0.03, strike: -0.12, bob: 0.004, spots: [0, 1, 0.2, -1, 0, 0, -0.6] }); P.rot('chest', 0.05 * g); P.rot('head', 0.1 - 0.1 * g, 0, 0.05 * s);
    for (const S of ['L', 'R']) { loose(P, S, ph, 0.32, 1.1 + 0.2 * f, 0.15, 0.24, T - 0.24 + 0.1 * f, 0.24, -0.12); fist(P, S, 0.42, 0.6, 0.3); } }, // long legs picked up with care, hands along for the ride
  run(P, ph, t, st, v) { const [s, o] = go(P, ph, 'run', v, { lift: 0.05 }); ride(P, s, o, 0.18, 0.26, 0.04); P.rot('head', 0.04, sin(t * 2.3) * 0.16, s * 0.05); // elbows and knees everywhere, and he keeps looking about
    for (const [S, d] of [['L', 1], ['R', -1]]) { const f = -s * d, a = ph + (d > 0 ? PI : 0); arm(P, S, 0.12 + f * 0.95, 0.12, 0.26 + cos(a) * 0.12, 1.15 + f * 0.35, sin(a + 0.8) * 0.3); fist(P, S, 0.1, 0.2, 0); } },
  wary(P, ph, t) { const g = abs(sin(t * 9)) * (0.4 + 0.6 * max(0, sin(t * 1.7))); P.rot('chest', 0.1 * g, 0, 0); P.rot('head', 0.16 - 0.2 * g, sin(t * 2.6) * 0.3, 0.1); shrug(P, 0.03 + 0.012 * g); for (const S of ['L', 'R']) { arm(P, S, 0.5, 0.1, 0.24, 1.0, -0.3); fist(P, S, -0.2, 0.1, -0.2); } }, // giggling, and he cannot stop
  flinch(P, k) { P.rot('spine', 0.35 * k); P.rot('head', 0.3 * k, 0, 0.3 * k); shrug(P, 0.06 * k); P.mov('hips', 0, 0.05 * k, 0.07 * k); for (const S of ['L', 'R']) { arm(P, S, 0.5 * k, 0, 0.5 * k, 0.2 * k); fist(P, S, -0.4 * k); } }, // all of him leaves the ground
  scared(P, t) { // the grin sets, the hands go up between him and it
    const j = sin(t * 34) * 0.02 + sin(t * 23) * 0.014; arm(P, 'R', 0.2 + j, 0, 0.85, 2.11, 0.15, 0.6); arm(P, 'L', -0.25 - j, -0.2, 0.53, 2.2, 0.5, 0.65); fist(P, 'R', -0.15, 0.08, -0.2); fist(P, 'L', -0.15, 0.08, -0.2);
    P.rot('spine', 0.34 + j); P.rot('chest', 0.12, 0.12, 0); P.rot('neck', 0.1); P.rot('head', -0.36, sin(t * 2.3) * 0.2, 0.14 + j * 2); shrug(P, 0.04); P.mov('hips', j * 0.4, -0.05, 0.06); leg(P, 'L', 0.55, -0.62, 0.1, 0); leg(P, 'R', -0.02, -0.5, 0.44, 0.04);
  },
};
const SAGE = {
  posture(P) { P.rot('spine', 0.035); P.rot('chest', 0.03); P.rot('neck', 0.02); P.rot('head', -0.09); },
  idle(P, t, at, s) { // still, counting something. Pushes her glasses up; checks a watch that has stopped
    const br = sin(t * 1.9), push = pulse(t, 13, 3, 4.7), watch = pulse(t, 13, 8, 10.6, 0.4); P.mov('chest', 0, br * 0.004, 0); P.rot('hips', 0, 0.1, 0); P.rot('chest', br * 0.022, -0.1 - 0.1 * watch, 0); { const w = sin(t * 0.7), u = sin(t * 0.7 - 0.6), y = sin(t * 0.46 + 1); P.rot('spine', 0.012 * u, y * 0.05, w * 0.045); P.rot('chest', 0, y * 0.05, u * -0.03); P.rot('neck', 0, 0, -w * 0.02); shrug(P, br * 0.004); } /* a slow shift from hip to hip */
    leg(P, 'L', 0.02, -0.03, 0.01, 0.0); leg(P, 'R', 0.12, -0.24, 0.12, 0.05);
    arm(P, 'L', lerp(-0.15, 0.58, watch), lerp(1.09, 1.09, watch), lerp(0.5, 0.5, watch), lerp(1.63, 2.1, watch), lerp(0.74, 0.2, watch), lerp(-0.57, -0.3, watch)); fist(P, 'L', 0.95, 1.0, 0.7); // holding her cardigan shut
    arm(P, 'R', lerp(0.02, 1.28, push), lerp(0, 0.49, push), lerp(0.05, -0.1, push), lerp(0.14, 1.81, push), 0.12 * push, -0.55 * push); fist(P, 'R', lerp(0.32, 0.08, push), lerp(0.5, 0.2, push), lerp(0.35, 0.6, push));
    P.rot('head', -0.3 * watch - 0.05 * push, sin(t * 0.43) * 0.22 * (1 - watch) - 0.35 * watch, 0.05 * sin(t * 0.3)); P.rot('specs', 0.1 * smooth(8, 3, t % 13) * 0 + 0.12 * (1 - push) * smooth(0, 3, t % 13) * (t % 13 < 4 ? 1 : 0)); return 0;
  },
  gait: STRUT, walk(P, ph, t, st, v) { const [s, o, j, a] = go(P, ph, 'walk', v, { gait: STRUT, w: -0.012, bob: -0.006, sway: 0.004, roll: 0.02 }); ride(P, s, o, lerp(0.13, 0.17, j), 0.07 + 0.08 * j, 0); supple(P, s, a, 1, 0.085); loose(P, 'L', ph, lerp(0.34, 0.42, j), lerp(0.45, 1.15, j), 0.07, 0.24); loose(P, 'R', ph, lerp(0.44, 0.54, j), lerp(0.3, 0.95, j), 0.07, 0.14); fist(P, 'L', 0.7, 0.9, 0.5); fist(P, 'R', 0.6, 0.8, 0.45); P.rot('coat', -0.06 - 0.05 * abs(s)); }, // tall and easy, long arms
  sneak(P, ph, t, st, v, f = 0) { const [s, , , T] = stalk(P, ph, t, v, f, { tip: 0.2, lean: 0.3, curl: 0.5, twist: 0.14, soft: 0.9, dip: 0.05, w: -0.012, drop: -0.01, sway: -0.008, spots: [-1, 0, 1, 0] });
    loose(P, 'L', ph, 0.18, 1.35 + 0.15 * f, 0.1, 0.5, T - 0.12, 0.12); fist(P, 'L', 0.9, 1.0, 0.6); loose(P, 'R', ph, 0.32, 0.85 + 0.3 * f, 0.1, 0.12, T - 0.08, 0.2, -0.25); fist(P, 'R', 0.15, 0.3, 0.1); P.rot('coat', 0.14 - 0.05 * abs(s)); }, // no more bent than she has to be. One hand keeps her cardigan from catching on things
  run(P, ph, t, st, v) { const [s, o, , a] = go(P, ph, 'run', v, { lift: 0.03, tuck: 0.03 }); ride(P, s, o, 0.21, 0.22, 0); supple(P, s, a, 1.1, 0.06); for (const S of ['L', 'R']) loose(P, S, ph, 0.85, 1.5, 0.07, 0.1, 0, 0.24); for (const S of ['L', 'R']) fist(P, S, 0.05, 0.05, 0.1); P.rot('coat', -0.4 - abs(s) * 0.12); P.rot('specs', 0.08 * abs(cos(ph)), 0, 0.06 * s); }, // knees up, hands like blades: she looked up how
  wary(P, ph, t) { const f = t * 1.4, n = Math.floor(f) % 4, m = (n + 3) % 4, e = smooth(0, 0.4, f % 1), y = lerp([-1, 0, 1, 0][m], [-1, 0, 1, 0][n], e); P.rot('head', 0.04, 0.55 * y, 0); P.rot('chest', 0, 0.12 * y, 0); P.rot('spine', 0.05); loose(P, 'L', ph, 0.28, 0.95, 0.08, 0.3, 0.05, 0.14); fist(P, 'L', 0.9); arm(P, 'R', 0.6 - 0.4 * abs(sin(ph)), 0.2, 0.08, 0.95); fist(P, 'R', lerp(m, n, e) * 0.2, 1.0); shrug(P, 0.018); }, // left, ahead, right, ahead. Counting doors
  flinch(P, k) { P.rot('spine', 0.12 * k); P.rot('head', 0.12 * k, 0.25 * k, 0); shrug(P, 0.035 * k); P.mov('hips', 0, 0.012 * k, 0.05 * k); P.rot('specs', 0.3 * k, 0, 0.12 * k); arm(P, 'L', 0.3 * k, 0, 0.4 * k, -0.2 * k); }, // stiff as a ruler; only the glasses jump
  scared(P, t) { // flat against a wall that is not there; glasses crooked, a fist at her throat, one hand out to stop everybody
    const j = sin(t * 38) * 0.012; arm(P, 'R', 0.07 + j, 1.07, 0.03, 2.31, 0.39, -0.7); fist(P, 'R', 1.1, 1.1, 0.4); arm(P, 'L', 0.75 - j, -0.2, 0.42, 0.55, 0.9); fist(P, 'L', -0.1, 0.05, -0.2);
    P.rot('spine', 0.16 + j); P.rot('chest', 0.06, 0.14, 0); P.rot('head', -0.12, sin(t * 1.7) * 0.4, j * 2); shrug(P, 0.03); P.mov('hips', j * 0.3, -0.02, 0.05); leg(P, 'L', 0.16, -0.3, 0.14, 0); leg(P, 'R', -0.06, -0.16, 0.22, 0.02); P.rot('specs', 0.1, 0, 0.17);
  },
};
const DEX = {
  stand: { w: 0.135, toe: 0.2, z: 0.02 },
  posture(P) { P.rot('spine', 0.07); P.rot('chest', 0.1); P.rot('neck', -0.05); P.rot('head', -0.1); for (const [S, k] of [['L', -1], ['R', 1]]) P.rot('sh' + S, 0, 0, k * 0.1); }, // chest first, elbows out
  idle(P, t, at, s) { // folds his arms. Checks behind him when he thinks nobody is looking
    const br = sin(t * 1.7), cross = pulse(t, 12, 2.5, 9, 0.5) * (s.torch ? 0 : 1) * smooth(1.6, 2.4, at), back = pulse(t, 12, 6, 7.3, 0.18), roll = pulse(t, 12, 10, 11.6), hang = smooth(1.7, 0.7, at), swing = Math.exp(-2.6 * at) * cos(at * 6.2), side = glance(t, 0.19, [1, 1, -0.8, 0.5, -1, -0.3]), late = glance(t - 0.18, 0.19, [1, 1, -0.8, 0.5, -1, -0.3]); // his weight goes onto one leg, stays there, and goes back; the shoulders find out a moment later
    P.mov('chest', 0, br * 0.005, 0); P.rot('spine', -0.05 + 0.01 * br - 0.05 * swing, sin(t * 0.41) * 0.03, -late * 0.045); P.rot('chest', br * 0.026 + 0.04 * cross, 0.25 * back + sin(t * 0.41 - 0.5) * 0.04, -late * 0.02); P.rot('neck', -br * 0.01, 0, late * 0.02); P.rot('head', -br * 0.012 + 0.03 * swing, 0, late * 0.012); shrug(P, br * 0.004); P.rot('hips', 0, side * 0.05, side * 0.05); P.mov('hips', side * 0.034, -0.02 - 0.004 * abs(side), 0);
    leg(P, 'L', 0.02, -0.05, 0.03, 0.13); leg(P, 'R', 0.1, -0.2, 0.1, 0.15); // only a start: stand() puts the feet down
    arm(P, 'L', lerp(-0.43, 0.42, cross), lerp(0.68, 1.1, cross), lerp(0.17, 0.14, cross), lerp(1.09, 1.66, cross), -0.37 * (1 - cross), -0.23 * (1 - cross)); arm(P, 'R', lerp(-0.43, 0.56, cross), lerp(0.68, 1.1, cross), lerp(0.17, 0.14, cross), lerp(1.09, 1.56, cross), -0.37 * (1 - cross), -0.23 * (1 - cross)); for (const S of ['L', 'R']) fist(P, S, lerp(0.25, 0.6, cross), lerp(0.4, 0.6, cross), lerp(-0.3, 0.3, cross)); // thumbs hooked in his pockets
    if (hang > 0) for (const [S, d] of [['L', 1], ['R', -1]]) { const n = ['sh', 'el', 'ha'].map(q => P.i(q + S)), was = n.map(i => [P.t[i], P.t[i + 1], P.t[i + 2]]); for (const i of n) P.t[i] = P.t[i + 1] = P.t[i + 2] = 0; arm(P, S, -0.08 + d * 0.3 * swing, 0.14, 0.12, 0.26 + 0.08 * swing, 0.05); n.forEach((i, j) => { for (let k = 0; k < 3; k++) P.t[i + k] = lerp(was[j][k], P.t[i + k], hang); }); } // he has just stopped: the arms swing out before they find his pockets
    P.rot('head', 0.06 * cross, 1.15 * back + 0.1 * sin(t * 0.5) * (1 - back), 0.32 * roll * sin(t * 4)); shrug(P, 0.02 * roll); return back > 0.4 ? 'scared' : s.torch ? 0 : 'smug';
  },
  gait: STRUT,
  walk(P, ph, t, st, v) { // a big easy walk: heel first, hips rolling under him, chest coming round against them, arms hanging and swinging because the shoulders do
    const [s, o, j, a] = go(P, ph, 'walk', v, { gait: STRUT }), q = smooth(1.2, 3, v), m = 1 + 0.07 * sin(t * 0.83) + 0.05 * sin(t * 1.9 + 1), look = glance(t, 0.3, [0, 0.5, 0, -0.7, 0.2]) * (1 - j); // no two steps quite the same
    ride(P, s, o, lerp(lerp(0.15, 0.2, q), 0.17, j) * m, lerp(lerp(0.05, 0.13, q), 0.2, j), 0.03); supple(P, s, a, lerp(1.1, 1.3, j), 0.075); P.rot('neck', 0, look * 0.12, 0); P.rot('head', -0.02, look * 0.2, look * 0.03);
    for (const [S, d] of [['L', 1], ['R', -1]]) { loose(P, S, ph, lerp(lerp(0.36, 0.56, q), 0.5, j) * m * (1 + d * 0.06), lerp(lerp(0.22, 0.4, q), 0.95, j), 0.1, lerp(0.16, 0.24, j), 0.02, lerp(0.2, 0.26, q), 0.05); fist(P, S, lerp(0.42, 0.85, j), lerp(0.6, 1, j), lerp(0.4, 1, j)); }
  },
  sneak(P, ph, t, st, v, f = 0) { const [, , , T] = stalk(P, ph, t, v, f, { tip: 0.4, lean: 0.16, curl: 0.5, twist: 0.15, soft: 0.7, dip: 0.05, w: 0.03, drop: 0.025, sway: 0.008, roll: 0.01, spots: [0, 0.8, 0, -1, -0.3] });
    for (const S of ['L', 'R']) { loose(P, S, ph, 0.3, 0.8 + 0.25 * f, 0.2, 0.15, T - 0.14, 0.22); fist(P, S, 0.5 + 0.3 * f, 0.6 + 0.3 * f, 0.4); } }, // a lineman who has been told to be quiet: flat back, low hips, all that weight put down slowly
  run(P, ph, t, st, v) { const [s, o, , a] = go(P, ph, 'run', v, { w: 0.012 }); ride(P, s, o, 0.22, 0.4, 0.02); supple(P, s, a, 1.3, 0.07); for (const S of ['L', 'R']) { loose(P, S, ph, 0.88, 1.3, 0.1, 0.22, -0.08, 0.2); fist(P, S, 1.1, 1.15, 1.1); } P.mov('collar', 0, 0.02, 0); }, // head down, straight through whatever it is
  wary(P, ph, t) { P.rot('spine', 0.1); P.rot('chest', 0.12); P.rot('head', -0.08, sin(t * 3.1) * 0.5, 0); shrug(P, 0.02); for (const [S, k] of [['L', -1], ['R', 1]]) { arm(P, S, 0.12, -0.15, 0.36, 0.3 + 0.08 * k * sin(ph)); fist(P, S, 0.7); } P.mov('collar', 0, 0.02, 0); }, // twice the size, for the benefit of whatever is watching
  flinch(P, k) { P.rot('chest', 0.24 * k); shrug(P, 0.06 * k); P.mov('head', 0, -0.03 * k, 0); P.mov('hips', 0, -0.05 * k, 0.09 * k); for (const S of ['L', 'R']) { arm(P, S, 0.25 * k, -0.2 * k, 0.75 * k, 0.3 * k); fist(P, S, -0.2 * k); } leg(P, 'L', 0.35 * k, -0.4 * k); }, // squares up first, thinks second
  scared(P, t) { // the tortoise. All that shows is hair and eyes
    const j = sin(t * 36) * 0.014; P.mov('head', 0, -0.088, 0.012); P.mov('neck', 0, -0.03, 0); P.mov('collar', 0, -0.055, 0); P.scale('collar', 1.55); shrug(P, 0.065); arm(P, 'R', 0.16 + j, 1.15, -0.1, 1.65, 0.65, -0.68); arm(P, 'L', -0.36 - j, 0.68, 0, 2.27, 0.24, -0.68); fist(P, 'R', 1.2); fist(P, 'L', 1.2);
    P.rot('spine', -0.12 + j); P.rot('chest', -0.12); P.rot('head', 0.1, sin(t * 2.1) * 0.42, j); P.mov('hips', j * 0.4, -0.075, 0.03); leg(P, 'L', 0.42, -0.72, 0.3, -0.03); leg(P, 'R', 0.3, -0.62, 0.32, -0.03);
  },
};
const IVY = {
  posture(P) { P.rot('chest', -0.03); P.rot('neck', -0.05); P.rot('head', 0.05); },
  idle(P, t, at, s) { // so still that when her head tips over, slowly, and stays there, you notice
    const br = sin(t * 1.4), tilt = pulse(t, 12, 3, 9, 1.4), sway = sin(t * 0.5); P.rot('hips', 0, 0, sway * 0.02); P.rot('chest', br * 0.024, sin(t * 0.37) * 0.05, -sin(t * 0.5 - 0.6) * 0.04); P.rot('spine', 0, sin(t * 0.37 + 0.4) * 0.04, sway * 0.035); shrug(P, br * 0.004);
    leg(P, 'L', 0.02, -0.03, 0.02, -0.03); leg(P, 'R', 0.02, -0.03, 0.02, -0.03); for (const S of ['L', 'R']) { arm(P, S, 0.06, 0.88, 0.31 + br * 0.006, 1.0, -0.15, S === 'L' ? -0.31 : -0.57); fist(P, S, 0.95, 1.05, 0.6); } P.rot('ftL', 0, 0.22, 0); P.rot('ftR', 0, -0.22, 0); // toes in
    P.rot('head', -0.04 * tilt, sin(t * 0.33) * 0.1 * (1 - tilt), 0.36 * tilt); return 0;
  },
  gait: STRUT, walk(P, ph, t, st, v) { const [s, o, j, a] = go(P, ph, 'walk', v, { gait: STRUT, w: -0.018, bob: lerp(-0.008, 0.012, smooth(2.1, 3.3, v)), lift: -0.02, tuck: -0.04 * smooth(2.1, 3.3, v), sway: -0.002, toe: -0.06, drop: 0, roll: 0.015 }); ride(P, s, o, lerp(0.11, 0.15, j), 0.1 + 0.05 * j, 0); supple(P, s, a, 0.8, 0.075); for (const S of ['L', 'R']) loose(P, S, ph, lerp(0.3, 0.42, j), lerp(0.35, 0.85, j), 0.1, 0.24, 0, 0.18); for (const S of ['L', 'R']) fist(P, S, 0.65, 0.85, 0.5); P.rot('coat', -0.05 * abs(s)); }, // hardly a sound, hardly a bounce
  sneak(P, ph, t, st, v, f = 0) { const [, , , T] = stalk(P, ph, t, v, f, { tip: 0.22, lean: 0.34, curl: 0.4, twist: 0.12, soft: 0.6, dip: 0.04, w: -0.012, lift: -0.02, strike: -0.16, drop: 0.015, bob: -0.007, sway: -0.01, toe: -0.05, spots: [0, 0, 1, 0, -1] });
    for (const S of ['L', 'R']) { loose(P, S, ph, 0.2, 1.25 + 0.25 * f, 0.08, 0.4, T - 0.14 + 0.06 * f, 0.16); fist(P, S, 0.45, 0.65, 0.25); } P.rot('coat', 0.16); }, // small, low, and never a wasted move. She could do this all day
  run(P, ph, t, st, v) { const [s, o, , a] = go(P, ph, 'run', v, { w: -0.008, bob: 0.004 }); ride(P, s, o, 0.18, 0.38, 0); supple(P, s, a, 1, 0.04); for (const S of ['L', 'R']) loose(P, S, ph, 0.68, 1.35, 0.1, 0.3, -0.08, 0.2); for (const S of ['L', 'R']) fist(P, S, 0.7); P.rot('coat', -0.2); }, // small and quick, elbows in, chin down
  wary(P, ph, t) { P.rot('spine', -0.16); P.rot('chest', -0.12); P.rot('head', 0.2, sin(t * 0.9) * 0.35, 0.08); shrug(P, 0.03); for (const S of ['L', 'R']) { arm(P, S, 0.34, 0.85, -0.04, 1.75); fist(P, S, 0.8); } }, // sleeves together, as small as she goes
  flinch(P, k) { P.mov('hips', 0, -0.07 * k, 0.02 * k); P.rot('spine', -0.22 * k); P.rot('head', -0.2 * k, 0, 0.12 * k); shrug(P, 0.05 * k); for (const S of ['L', 'R']) leg(P, S, 0.4 * k, -0.7 * k, 0.3 * k); }, // folds up like paper, without a sound
  scared(P, t) { // both sleeves over her mouth. She does not shake; she stops
    const j = sin(t * 41) * 0.005; arm(P, 'R', 0.37, 1.05, -0.12, 2.3, 0.21, -0.05); arm(P, 'L', 0.39, 0.9, -0.12, 2.31, 0.3, -0.24); fist(P, 'R', 0.7); fist(P, 'L', 0.7); P.rot('spine', -0.05 + j); P.rot('chest', -0.06); P.rot('neck', 0.02); P.rot('head', -0.06, sin(t * 0.7) * 0.12, j); shrug(P, 0.024); P.mov('hips', 0, -0.03, 0.01); leg(P, 'L', 0.2, -0.4, 0.2, -0.05); leg(P, 'R', 0.2, -0.4, 0.2, -0.05); P.rot('ftL', 0, 0.3, 0); P.rot('ftR', 0, -0.3, 0);
  },
};
/** off the ground: up on one knee and the other arm, then both feet reach for the floor and the arms come out to meet it */
export function leap(P, falling, at, odd, kind) {
  const k = falling ? smooth(0, 0.22, at) : 0, long = falling ? smooth(0.45, 0.8, at) : 0, big = kind === 'milo' ? 1.25 : kind === 'ivy' ? 0.75 : 1, [A, B] = odd ? ['L', 'R'] : ['R', 'L'], w = sin(at * 17) * long;
  leg(P, A, lerp(1.0, 0.5, k), lerp(-1.25, -0.6, k), lerp(-0.1, -0.05, k), 0.03); leg(P, B, lerp(-0.12, 0.2, k), lerp(-0.35, -0.42, k), lerp(-0.55, -0.12, k), 0.04);
  arm(P, B, lerp(0.95, 0.5, k) * big + w * 0.3, 0.1, lerp(0.14, 0.6, k) * big, lerp(1.15, 0.7, k), -0.2 * k); arm(P, A, lerp(-0.55, 0.15, k) * big - w * 0.3, 0.05, lerp(0.22, 0.65, k) * big, lerp(0.7, 0.75, k), -0.2 * k); for (const S of ['L', 'R']) fist(P, S, lerp(0.6, 0.05, k), lerp(0.7, 0.2, k));
  P.rot('hips', -0.08, 0, 0); P.rot('spine', lerp(-0.06, -0.14, k)); P.rot('chest', -0.04, (odd ? 1 : -1) * 0.14 * (1 - k), 0); P.rot('head', lerp(0.12, -0.1, k)); // looks up, then at where they will land
}
/** both arms round something heavy, held against the chest: h = 1 while it is held, u = how far into the throw (0 at rest, 1 let go) */
export function lug(P, t, ph, going, u = 0) {
  const dip = smooth(0, 0.3, u) * smooth(0.55, 0.35, u), up = smooth(0.35, 0.7, u), end = smooth(1.6, 1, u), br = sin(t * 2.6) * 0.012; // down, up and out, and the arms stay there a moment, surprised
  for (const [S, k] of [['L', -1], ['R', 1]]) { arm(P, S, lerp(0.12, 1.27, up) - 0.25 * dip + br, lerp(0.42, 1.1, up), lerp(0.04, 0, up), lerp(0.84, 0.13, up) + 0.25 * dip, lerp(0.15, 0, up), lerp(0.17, 0.45, up)); fist(P, S, lerp(0.35, -0.15, up), 0.35 * (1 - up), 0.15); P.mov('sh' + S, 0, -0.012 + 0.03 * up, -0.02); }
  P.rot('spine', 0.17 - 0.42 * dip - 0.3 * up * end); P.rot('chest', 0.08, going ? sin(ph) * 0.1 : 0, going ? sin(ph) * 0.05 : 0); P.rot('head', -0.12 + 0.2 * dip, 0, 0); P.mov('hips', 0, -0.035 - 0.07 * dip, 0.03);
  if (!going) { leg(P, 'L', 0.24 + 0.3 * dip, -0.36 - 0.5 * dip, 0.12 + 0.2 * dip, 0.1); leg(P, 'R', 0.1 + 0.3 * dip, -0.36 - 0.5 * dip, 0.26 + 0.2 * dip, 0.1); }
}
const WREN = { ...SAGE,
  posture(P) { P.rot('chest', 0.02); P.rot('head', -0.02, 0, 0.03); },
  idle(P, t) { // up on her toes and down again, hands never quite still: she is the one who would go in first
    const br = sin(t * 1.8), w = sin(t * 0.7), up = pulse(t, 9, 4, 6, 0.4); P.mov('chest', 0, br * 0.003, 0); P.rot('chest', br * 0.02, w * 0.05, 0); P.mov('hips', w * 0.014, 0.018 * up, 0); P.rot('hips', 0, 0, -w * 0.03); P.rot('spine', 0, 0, w * 0.04);
    leg(P, 'L', 0.03, -0.06, 0.03 - 0.3 * up, 0.02); leg(P, 'R', 0.03, -0.06, 0.03 - 0.3 * up, 0.02);
    for (const [S, k] of [['L', 1], ['R', -1]]) { arm(P, S, 0.06 + 0.05 * sin(t * 0.9 + k), 0.12, 0.06, 0.34 + 0.05 * br); fist(P, S, 0.35, 0.5, 0.3); }
    P.rot('head', 0, sin(t * 0.5) * 0.14, 0.05 * w); return 0;
  },
  flinch(P, k) { P.rot('spine', 0.16 * k); P.rot('head', 0.14 * k, 0, 0.1 * k); shrug(P, 0.05 * k); P.mov('hips', 0, 0.02 * k, 0.05 * k); for (const S of ['L', 'R']) arm(P, S, 0.3 * k, 0, 0.35 * k, 0.5 * k); },
};
export const ACTORS = { milo: MILO, sage: SAGE, dex: DEX, ivy: IVY, wren: WREN };
// the shared poses put a hand near a face; these four have four different faces to reach. [shoulder x y out, elbow, wrist, side, how closed the hand is]
export const REACH = {
  milo: { radio: [0.7, 0.19, -0.14, 2.15, 0.25, -0.17, 0.95], phone: [0.41, 0.11, -0.15, 1.16, 0.48, -0.58, 0.8] }, sage: { radio: [0.52, 0.27, -0.15, 2.32, 0.27, -0.11, 0.95], phone: [0.11, 0.16, -0.16, 1.28, 0.61, -0.66, 0.8] },
  wren: { radio: [0.50, 0.36, -0.12, 2.18, 0.20, -0.10, 0.95], phone: [0.11, 0.16, -0.16, 1.28, 0.61, -0.66, 0.8] }, dex: { radio: [0.64, 0.87, -0.15, 1.95, 0.09, 0.5, 0.95], phone: [0.17, 0.78, -0.16, 0.7, 0.88, -0.42, 0.8] }, ivy: { radio: [0.25, 0.54, -0.15, 2.3, 0.26, -0.02, 0.95], phone: [0.01, 0.48, -0.15, 0.94, 1, -0.7, 0.8] },
};
export const UPRIGHT = new Set(['idle', 'walk', 'run', 'scared', 'interact', 'hold', 'wave', 'point', 'come', 'radio', 'phone', 'cold', 'dance', 'sneak']); // their posture shows in these
