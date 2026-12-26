// Caught from behind, fighting it, tearing loose; or going down, lying there, and a friend hauling them up. The one who catches them is somebody else's file (characters/ and scares/).
//   grabbed   s.effort 0..1 how hard they fight, s.slip 0..1 how nearly they are out     breakfree  0.6 s, and it ends in a full run
//   ram       0.6 s, a friend throws themselves at whatever has you
//   downing   0.9 s from her hands to the floor     downed  s.near 1: a friend is close, and a hand goes up     haul / hauled  s.beat 0..1 up to each heave, s.up 0..1
import * as THREE from 'three';
import { clamp, lerp, smooth } from '../core.js';
import { arm, fist, leg, plant, legOf, ACTORS } from './acting.js';
const sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min, PI = Math.PI, TAU = PI * 2;
export const HELD = new Set(['grabbed', 'breakfree', 'downing', 'downed', 'haul', 'hauled', 'ram']);
/** How each of them fights: tw twist, el elbows thrown back, claw hands at her fingers, kick feet, low how deep they sink, out how far they lean out of her hands, hz how quick, wide the stance */
const WAY = {
  wren: { tw: 0.3, el: 0.4, claw: 0.6, kick: 0.9, low: 0.12, out: 0.35, hz: 1.2, wide: 0.08 },
  milo: { tw: 0.42, el: 0.75, claw: 0.35, kick: 1.3, low: 0.06, out: 0.34, hz: 1.35, wide: 0.12 }, // all of him at once, in no order
  sage: { tw: 0.26, el: 0.25, claw: 1, kick: 0.55, low: 0.05, out: 0.3, hz: 1, wide: 0.09 }, // finger by finger
  dex: { tw: 0.34, el: 1, claw: 0.1, kick: 0.5, low: 0.14, out: 0.52, hz: 0.85, wide: 0.2 }, // drives, like at the sled in practice
  ivy: { tw: 0.3, el: 0.15, claw: 0.6, kick: 0.8, low: 0.24, out: 0.4, hz: 1.15, wide: 0.08 }, // makes herself small and heavy, to slide out from under
};

// ------------------------------------------------------------------------------------------------ a hand on a spot
const M = new THREE.Matrix4(), N = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), v = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(), el = new THREE.Vector3(), pole = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), p3 = new THREE.Vector3();
/** the frame of a bone as the pose has it so far, measured from where they stand */
function frame(P, names, out) { out.identity(); for (const n of names) { const b = P.rig.by[n], i = P.i(n), t = P.t, o = b.userData.base; Q.setFromEuler(E.set(t[i], t[i + 1], t[i + 2], b.rotation.order)); out.multiply(N.compose(p3.set(o.x + t[i + 3], o.y + t[i + 4], o.z + t[i + 5]), Q, one)); } return out; }
/** wrist to x, y, z (from where they stand); the elbow points towards (ex, ey, ez). k below 1 leaves the arm partly where it was */
export function reach(P, S, x, y, z, ex = 0, ey = -1, ez = 0.3, k = 1) {
  const by = P.rig.by, sb = by['sh' + S], eb = by['el' + S].userData.base, hb = by['ha' + S].userData.base, i = P.i('sh' + S), j = P.i('el' + S), T = P.t; frame(P, ['hips', 'spine', 'chest'], M);
  const inv = N.copy(M).invert(); v.set(x, y, z).applyMatrix4(inv); v.x -= sb.userData.base.x + T[i + 3]; v.y -= sb.userData.base.y + T[i + 4]; v.z -= sb.userData.base.z + T[i + 5]; pole.set(ex, ey, ez).transformDirection(inv);
  const a = Math.hypot(eb.y, eb.z), b = Math.hypot(hb.y, hb.z), d = clamp(Math.hypot(v.length()), Math.abs(a - b) + 0.03, (a + b) * 0.985), rest = Math.atan2(-hb.z, -hb.y) - Math.atan2(-eb.z, -eb.y), bend = PI - Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1)), e = bend - rest;
  el.copy(eb); u.copy(hb).applyAxisAngle(w.set(1, 0, 0), e).add(eb); v.normalize(); Q.setFromUnitVectors(u.clone().normalize(), v); // the whole arm along the line to the spot
  el.applyQuaternion(Q); el.addScaledVector(v, -el.dot(v)).normalize(); pole.addScaledVector(v, -pole.dot(v)).normalize(); Q2.setFromAxisAngle(v, Math.atan2(w.crossVectors(el, pole).dot(v), el.dot(pole))); Q.premultiply(Q2); // and the elbow round that line
  E.setFromQuaternion(Q, sb.rotation.order); const off = (q, was) => Math.atan2(sin(q - was), cos(q - was)), held = (P.held ||= {})[S] ||= { x: 0, y: 0, z: 0, n: -9 }, now = P.frame - held.n === 1 ? held : sb.rotation, far = (x, y, z) => Math.abs(off(x, now.x)) + Math.abs(off(y, now.y)) + Math.abs(off(z, now.z)), to = (n, q, at) => { const a = at + off(T[n], at); T[n] = a + (at + off(q, at) - a) * k; };
  if (far(PI - E.x, E.y + PI, E.z + PI) < far(E.x, E.y, E.z)) E.set(PI - E.x, E.y + PI, E.z + PI, E.order); /* the same turn can be said in two ways: always the one nearest to a frame ago (or to where the arm is, when it only starts to reach), or it changes its mind on the way and the hand jumps */ to(i, E.x, now.x); to(i + 1, E.y, now.y); to(i + 2, E.z, now.z); held.x = now.x + off(E.x, now.x); held.y = now.y + off(E.y, now.y); held.z = now.z + off(E.z, now.z); held.n = P.frame; T[j] = lerp(T[j], e, k); T[j + 1] *= 1 - k; T[j + 2] *= 1 - k;
}
const ankle = P => { const b = P.rig.by; return b.hips.userData.base.y + b.thL.userData.base.y + b.knL.userData.base.y + b.ftL.userData.base.y; };
/** a point on a bone (from its own base, in the frame it hangs in), from where they stand */
export const spot = (P, names, x, y, z) => v.set(x, y, z).applyMatrix4(frame(P, names, M));

// ------------------------------------------------------------------------------------------------ in her hands
/** G keeps what must run on smoothly: G.ph the rhythm of the fight, G.e and G.s effort and slip, eased */
export function grabbed(P, kind, at, t, dt, s, G) {
  const W = WAY[kind]; if (at < dt * 1.5) { G.e = 0; G.s = 0.15; } const ease = r => 1 - Math.exp(-r * dt); G.e += (clamp(s.effort ?? 0.5, 0, 1) - G.e) * ease(9); G.s += (clamp(s.slip ?? 0.3, 0, 1) - G.s) * ease(7); G.ph += dt * TAU * W.hz * (0.75 + 1.25 * G.e);
  const e = G.e, o = G.s, k = legOf(P) / 0.83, ank = ankle(P), yank = smooth(0, 0.13, at) * smooth(0.55, 0.16, at), hold = smooth(0.12, 0.5, at), a = sin(G.ph), b = sin(G.ph * 0.5 + 0.6), hard = 0.35 + 0.65 * e, jit = sin(t * 37) * 0.012 * (0.4 + e);
  // pulled back against her, or leaning out with everything they have
  const lean = (lerp(-0.16, W.out, o) + 0.09 * e * a * a) * hold - 0.34 * yank, back = lerp(0.12, -0.16, o) * hold + 0.2 * yank, low = (W.low + 0.05 + 0.05 * e * (0.5 + 0.5 * a)) * hold + 0.05 * yank;
  P.mov('hips', (b * 0.05 * hard + a * 0.02) * hold, -low * k, back * k); P.rot('hips', -lean * 0.55, a * W.tw * 0.35 * hard * hold, b * 0.07 * hard);
  P.rot('spine', -lean * 0.35 + 0.16 * yank, a * W.tw * 0.45 * hard * hold, -b * 0.08 * hard + jit); P.rot('chest', 0.1 + 0.2 * yank - 0.12 * e * hold, a * W.tw * 0.6 * hard * hold, jit); // shoulders held, everything under them turning
  const look = smooth(0.2, 0.7, sin(t * 1.3 + 1)) * (1 - 0.6 * e); P.rot('neck', lean * 0.3 - 0.12 * yank, -a * W.tw * 0.3 * hard, 0); P.rot('head', lean * 0.35 + 0.05 - 0.5 * yank * smooth(0.14, 0.02, at) + 0.4 * yank * smooth(0.06, 0.2, at) - 0.1 * e, -a * W.tw * 0.75 * hard + 0.6 * look * hold, b * 0.13 * hard); // the head arrives last
  for (const [S, d] of [['L', -1], ['R', 1]]) { // feet dig, slip and dig again
    const q = G.ph * 0.5 * (kind === 'milo' ? 1.5 : 1) + (d > 0 ? PI : 0), up = max(0, sin(q)) ** 2 * W.kick * hard * hold, fore = d < 0 ? -0.24 : 0.2; plant(P, S, d * (0.075 + W.wide * 0.6) * k, ank + 0.17 * up * k, (lerp(fore, fore + 0.12, o) - 0.16 * cos(q) * hard * hold + 0.1 * yank) * k, d < 0 ? 0.22 * (1 - o) + 0.2 * up : -0.35 * o - 0.45 * up, -d * 0.15);
  }
  P.mov('shL', 0, 0.022 + 0.02 * yank, 0); P.mov('shR', 0, 0.022 + 0.02 * yank, 0); // she has them by the shoulders
  for (const [S, d] of [['L', -1], ['R', 1]]) {
    const f = a * d, throwBack = max(0, f) * W.el * hard, open = yank; // flung out by the jerk, then one hand at her fingers while the other elbow goes back into her
    arm(P, S, lerp(1.05 - 1.75 * throwBack, 1.35, open), 0.1, 0.32 + 0.3 * throwBack + 0.35 * open, lerp(1.35 + 0.35 * throwBack, 0.45, open), 0.1); fist(P, S, lerp(0.2 + 0.8 * throwBack, -0.25, open), lerp(0.5 + 0.5 * throwBack, 0.05, open), 0.2);
    const c = clamp((0.25 + W.claw) * (1 - throwBack * 1.4) * hold * (1 - open), 0, 1); if (c > 0.02) { const far = kind === 'sage' ? 1 : max(0, b * d), q = spot(P, ['hips', 'spine', 'chest'], P.rig.by['sh' + S].userData.base.x * lerp(0.95, -0.55, far * 0.6), P.rig.by['sh' + S].userData.base.y + 0.0, -0.13), x = q.x, y = q.y + a * 0.02 * hard, z = q.z; reach(P, S, x, y, z, d * 0.8, -0.7, -0.35, c); }
  }
  return e > 0.45 ? 'grit' : 'scream';
}

/** out of her hands: a lunge, one bad step, a look back, and away. The legs under it are already running */
export function breakfree(P, kind, ph, at, t, s, v0) {
  const W = WAY[kind], A = ACTORS[kind]; A.run(P, ph, t, s, max(4.4, v0)); A.posture(P); const tear = smooth(0, 0.15, at) * smooth(0.4, 0.17, at), trip = smooth(0.1, 0.2, at) * smooth(0.46, 0.26, at), look = smooth(0.2, 0.32, at) * smooth(0.62, 0.46, at), side = kind === 'milo' || kind === 'dex' ? 1 : -1;
  P.rot('spine', -0.34 * tear - 0.2 * trip, 0.2 * tear * side, 0.1 * trip * side); P.rot('chest', -0.1 * tear, 0.3 * look * side, 0); P.rot('neck', 0.14 * tear + 0.1 * trip, 0.4 * look * side, 0); P.rot('head', 0.25 * tear + 0.12 * trip, 0.75 * look * side, 0);
  for (const [S, d] of [['L', -1], ['R', 1]]) { const f = d * side; P.rot('sh' + S, -1.1 * tear + (f < 0 ? 0.7 : -0.3) * trip, 0, d * (0.35 * tear + 0.45 * trip)); P.rot('el' + S, -0.9 * tear - 0.5 * trip); fist(P, S, -0.5 * tear - 0.4 * trip, -0.4 * tear - 0.3 * trip); }
  return look > 0.4 ? 'scared' : at < 0.3 ? 'grit' : 'scared';
}

/** a friend goes into her with everything they have: both hands and the whole body behind them, stopped dead by the hit, and one step back out of it. Dex goes in with the shoulder */
export function ram(P, kind, at, t) {
  const k = legOf(P) / 0.83, ank = ankle(P), dex = kind === 'dex', go = smooth(0, 0.1, at) * smooth(0.6, 0.3, at), hit = smooth(0.05, 0.12, at) * smooth(0.3, 0.14, at), off = smooth(0.26, 0.42, at) * smooth(0.62, 0.48, at), y = P.rig.by.hips.userData.base.y;
  P.mov('hips', 0, (-0.13 * go - 0.03 * off) * k, (-0.3 * go + 0.05 * hit + 0.06 * off) * k); P.rot('hips', -0.34 * go + 0.1 * off, dex ? 0.5 * go : 0.12 * go, 0); P.rot('spine', -0.3 * go + 0.14 * hit + 0.12 * off, dex ? 0.3 * go : 0, 0); P.rot('chest', -0.14 * go + 0.1 * hit, dex ? 0.24 * go : -0.08 * go, dex ? -0.12 * go : 0); P.rot('neck', 0.2 * go, dex ? -0.45 * go : 0, 0); P.rot('head', 0.42 * go - 0.2 * hit, dex ? -0.55 * go : 0.1 * go, 0.06 * hit);
  plant(P, 'L', -0.12 * k, ank, lerp(-0.06, -0.5, go) * k, 0.1 * go, 0.12); plant(P, 'R', 0.13 * k, ank + 0.02 * go, lerp(0.08, 0.42, go) * k, -0.6 * go, -0.15);
  for (const [S, d] of [['L', -1], ['R', 1]]) { arm(P, S, 0.35 + 0.5 * off, 0.1, 0.2 + 0.3 * off, 0.7); const lead = dex && d > 0; if (go > 0.02) reach(P, S, lead ? 0.1 : d * 0.13, (y + (lead ? 0.34 : 0.42) * k), (lead ? -0.36 : -0.3 - 0.46 * (1 - 0.18 * hit)) * k - 0.2 * go, d * 0.8, -0.6, 0.3, go * (lead ? 0.7 : 1)); fist(P, S, lead ? 0.9 : lerp(0.35, -0.15, go), lead ? 0.9 : lerp(0.4, 0.1, go), 0); }
  return at < 0.42 ? 'grit' : 'scared';
}

// ------------------------------------------------------------------------------------------------ on the floor, and up again
/** f 0 down on one hip, propped on a hand; 1 standing. hand: the free hand goes up for somebody (0..1). Everything in between is the way up */
function rise(P, kind, f, t, hand, pull) {
  const k = legOf(P) / 0.83, ank = ankle(P), hip = P.rig.by.hips.userData.base.y, mid = smooth(0, 0.55, f), top = smooth(0.4, 1, f), sit = 1 - f, br = sin(t * 2.7) * sit;
  const hy = lerp(lerp(0.135, 0.42 * hip, mid), hip - 0.03, top), hz = lerp(lerp(0.12, 0.2, mid), 0, top) * k; P.mov('hips', -0.07 * (1 - mid) * k, hy - hip, hz);
  P.rot('hips', lerp(lerp(0.34, -0.3, mid), 0, top) - 0.1 * pull * sit, lerp(0.42, 0, mid), lerp(0.2, 0, mid)); P.rot('spine', lerp(lerp(-0.1, -0.26, mid), -0.04, top) + 0.02 * br, -0.12 * (1 - mid), -0.16 * (1 - mid)); P.rot('chest', lerp(-0.16, 0, top) + 0.03 * br - 0.12 * pull * sit, -0.12 * (1 - mid), -0.08 * (1 - mid));
  P.rot('neck', lerp(-0.12, 0.14, mid) * (1 - top) + 0.12 * hand * sit, -0.1 * (1 - mid), 0); P.rot('head', lerp(lerp(-0.34, 0.4, mid), 0, top) + 0.5 * hand * (1 - mid), (-0.12 + 0.06 * sin(t * 0.7)) * (1 - mid), 0.12 * (1 - mid) * (1 - hand)); // head hangs, until somebody comes
  plant(P, 'R', lerp(0.13, 0.1, top) * k, ank, lerp(lerp(-0.42, -0.14, mid), -0.02, top) * k, 0, lerp(-0.25, -0.1, mid)); // one knee up, the other leg folded along the floor
  plant(P, 'L', lerp(lerp(-0.28, -0.12, mid), -0.1, top) * k, ank + 0.02 * (1 - mid) + 0.06 * sin(mid * PI) * (1 - top), lerp(lerp(-0.62, 0.12, mid), 0.02, top) * k, lerp(lerp(0.25, -0.75, mid), 0, top), lerp(0.7, 0.1, mid));
  const g = kind === 'ivy' ? 0.9 : 1; arm(P, 'L', 0.1, 0.1, 0.2, 0.35); fist(P, 'L', lerp(-0.25, 0.4, mid), lerp(0.05, 0.5, mid), 0); if (mid < 1) reach(P, 'L', -0.36 * k * g, 0.07, hz + 0.16 * k, -0.6, 0.2, 1, 1 - smooth(0.05, 0.5, f)); P.rot('haL', 0.95 * (1 - mid)); // the hand on the floor
  arm(P, 'R', lerp(0.35, 0.05, top), 0.5 * sit, 0.12, lerp(1.5, 0.3, top)); fist(P, 'R', 0.3, 0.45, 0.2); return hz;
}
/** knees go, a hand finds the floor, and they stay there */
export function downing(P, kind, at, t) { const f = 1 - smooth(0.05, 0.75, at), hit = smooth(0.5, 0.62, at) * smooth(0.95, 0.66, at); rise(P, kind, f, t, 0, 0); P.rot('head', -0.3 * hit, 0, 0); P.rot('chest', -0.16 * hit, 0, 0.05 * hit); for (const S of ['L', 'R']) P.rot('sh' + S, 0.5 * smooth(0, 0.12, at) * smooth(0.5, 0.2, at), 0, (S === 'L' ? -1 : 1) * 0.5 * smooth(0, 0.12, at) * smooth(0.5, 0.2, at)); return 'grit'; }
export function downed(P, kind, t, dt, s, G) {
  G.n = (G.n || 0) + ((s.near ? 1 : 0) - (G.n || 0)) * (1 - Math.exp(-6 * dt)); const n = G.n, wave = sin(t * 5.2) * 0.05 * n; rise(P, kind, 0, t, n, 0);
  if (n < 0.98) { const q = spot(P, ['hips', 'spine'], 0.06, 0.1, -0.17); reach(P, 'R', q.x, q.y, q.z, 0.9, -0.6, 0.2, 0.85 * (1 - n)); } // the other holds their ribs
  if (n > 0.02) { reach(P, 'R', 0.17 + wave, 0.98 * legOf(P) / 0.83, -0.32, 0.6, -0.8, 0.3, n); fist(P, 'R', -0.45 * n, -0.35 * n, -0.2 * n); } return n > 0.5 ? 'sad' : 'scared';
}
/** how far apart the two stand, face to face */
export const APART = 1;
/** where the two hands meet: s.up says how high */
const meet = (up, pull) => [lerp(0.62, 0.98, smooth(0, 0.9, up)) + 0.05 * pull, lerp(-0.34, -0.5, smooth(0, 0.6, up))];
/** the beat runs 0 to 1 and starts again: the pull that comes with it swells and lets go, it never drops */
const tug = (G, want, dt) => (G.p = lerp(G.p || 0, want, 1 - Math.exp(-11 * dt)));
/** halfway up they are nearest: each leans out to the left of the arm that pulls, so that two heads (and one cloud of hair) pass beside each other */
const aside = (P, f) => { const q = smooth(0.12, 0.45, f) * smooth(1, 0.6, f); P.mov('hips', -0.035 * q, 0, 0.03 * q); P.rot('hips', 0.05 * q, 0, 0.07 * q); P.rot('spine', 0.05 * q, 0, 0.13 * q); P.rot('chest', 0.03 * q, 0, 0.08 * q); P.rot('head', 0, 0, -0.14 * q); P.rot('elL', 0.4 * q); };
/** the one who gets hauled. The pull comes on the beat; between beats they sag a little */
export function hauled(P, kind, t, dt, s, G) {
  const up = clamp(s.up || 0, 0, 1), beat = clamp(s.beat || 0, 0, 1), pull = tug(G, smooth(0.5, 0.85, beat) * (up < 1 ? 1 : 0), dt); G.u = lerp(G.u ?? up, up, 1 - Math.exp(-9 * dt)); const f = clamp(G.u + 0.05 * pull, 0, 1); rise(P, kind, f, t, 1, pull); aside(P, f);
  const [y, z] = meet(f, pull); reach(P, 'R', 0.05, y, z, 0.6, -0.8, 0.4, 1 - smooth(0.93, 1, f)); fist(P, 'R', 0.9, 0.9, 0.7); return pull > 0.3 ? 'grit' : f > 0.8 ? 'neutral' : 'scared';
}
/** the friend: down on one knee to get hold, then back and up, a heave to each beat */
export function haul(P, kind, at, t, dt, s, G) {
  const k = legOf(P) / 0.83, ank = ankle(P), hip = P.rig.by.hips.userData.base.y, up = clamp(s.up || 0, 0, 1), beat = clamp(s.beat || 0, 0, 1); G.u = lerp(G.u ?? up, up, 1 - Math.exp(-9 * dt)); const f = G.u, pull = tug(G, smooth(0.5, 0.85, beat) * (up < 1 ? 1 : 0), dt), low = 1 - smooth(0.1, 0.95, f), dig = low * (1 - 0.35 * pull);
  P.mov('hips', 0.02 * sin(t * 3), lerp(-0.04, -0.46 * hip, dig), (-0.06 * low + 0.045 * pull) * k); P.rot('hips', lerp(-0.06, -0.47, dig) + 0.09 * pull, 0.06, 0); P.rot('spine', lerp(-0.04, -0.36, dig) + 0.05 * pull, 0.05 * pull, 0); P.rot('chest', -0.1 * dig + 0.05 * pull, 0, 0); /* no further back than the arm is long, or the hands come apart */ P.rot('neck', 0.12 * dig, 0, 0); P.rot('head', 0.3 * dig - 0.18 * pull, 0.07 * sin(t * 1.1), 0.05 * pull); aside(P, f);
  plant(P, 'L', -0.12 * k, ank, -0.2 * k, 0.1 * pull, 0.12); plant(P, 'R', 0.13 * k, ank, lerp(0.16, 0.34, dig) * k, lerp(-0.1, -0.62, dig), -0.15);
  const [y, z0] = meet(clamp(f + 0.05 * pull, 0, 1), pull), z = -APART - z0, go = smooth(0, 0.25, at) * (1 - smooth(0.93, 1, f)); arm(P, 'L', 0.4, 0.2, 0.15, 0.8); arm(P, 'R', 0.4, 0.2, 0.15, 0.8); reach(P, 'R', -0.05, y, z, 0.7, -0.7, 0.4, go); reach(P, 'L', -0.09, y - 0.07, z + 0.09, -0.8, -0.6, 0.4, go); for (const S of ['L', 'R']) fist(P, S, 0.95, 0.95, 0.7); return pull > 0.3 ? 'grit' : 'neutral';
}
