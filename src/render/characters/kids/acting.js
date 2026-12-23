// How each of them stands, walks, runs, waits and is afraid. Anything not here comes from poseHuman, with their own posture laid on top.
// Same conventions as humans.js: + on a shoulder or thigh swings it forward, + on an elbow folds it, out = away from the body on either side.
import { lerp, smooth } from '../core.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max;

export function arm(P, S, rx, ry, out, el, hand = 0, side = 0) { const k = S === 'L' ? -1 : 1; P.rot('sh' + S, rx, ry * k, out * k); P.rot('el' + S, el); P.rot('ha' + S, hand, 0, side * k); }
export function leg(P, S, th, kn, ft = 0, out = 0) { const k = S === 'L' ? -1 : 1; P.rot('th' + S, th, 0, out * k); P.rot('kn' + S, kn); P.rot('ft' + S, ft); }
const shrug = (P, y) => { P.mov('shL', 0, y, 0); P.mov('shR', 0, y, 0); };
/** close a hand: c = knuckles, d = middle joints, t = thumb */
export function fist(P, S, c, d = c, t = c * 0.5) { const k = S === 'L' ? -1 : 1; P.rot('fi' + S, 0, 0, -k * c); P.rot('fj' + S, 0, 0, -k * d); P.rot('tm' + S, t * 0.35, 0, -k * t); }
// up = how far the foot is off the floor, rounded at the bottom so that a knee never snaps
const gait = (P, ph, A, K, o = {}) => { const s = sin(ph), c = cos(ph); for (const [S, d] of [['L', 1], ['R', -1]]) { const w = s * d, up = (c * d + Math.sqrt(c * c + 0.07)) / 2, th = w * A + (o.th || 0), kn = -up * K - (o.kn ?? 0.08); leg(P, S, th, kn, -(th + kn) * (o.ft ?? 0.55), o.out || 0); } return [s, c]; };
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
  walk(P, ph) { const [s, c] = gait(P, ph, 0.62, 1.15, { kn: 0.12 }); P.mov('hips', s * 0.014, abs(c) * 0.05 - 0.032, 0); P.rot('hips', 0, s * 0.16, -s * 0.06); P.rot('chest', 0, -s * 0.24, s * 0.08); P.rot('head', abs(c) * 0.1 - 0.03, s * 0.08, -s * 0.07); for (const [S, d] of [['L', 1], ['R', -1]]) { arm(P, S, -s * d * 0.75, 0, 0.12, 0.3 + max(0, -s * d) * 0.5, sin(ph * 1 + d) * 0.25); fist(P, S, 0.35); } },
  run(P, ph, t) { const [s, c] = gait(P, ph, 1.12, 1.8, { th: 0.22 }); P.mov('hips', 0, abs(c) * 0.1 - 0.04, 0); P.rot('hips', 0, s * 0.2, 0); P.rot('spine', 0.02 + s * 0.05); P.rot('chest', 0.05, -s * 0.2, s * 0.12); P.rot('head', 0.12, sin(t * 5) * 0.25, s * 0.14); // all arms
    for (const [S, d] of [['L', 1], ['R', -1]]) { const a = ph * 1 + (d > 0 ? 0 : PI); arm(P, S, 1.5 + sin(a) * 0.9, 0, 0.75 + cos(a) * 0.55, 0.55 + sin(a * 2) * 0.35, sin(a * 2 + d) * 0.6); fist(P, S, -0.12, 0.05, 0); } },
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
    const br = sin(t * 1.9), push = pulse(t, 13, 3, 4.7), watch = pulse(t, 13, 8, 10.6, 0.4); P.mov('chest', 0, br * 0.003, 0); P.rot('hips', 0, 0.1, 0); P.rot('chest', br * 0.012, -0.1 - 0.1 * watch, 0);
    leg(P, 'L', 0.02, -0.03, 0.01, 0.0); leg(P, 'R', 0.12, -0.24, 0.12, 0.05);
    arm(P, 'L', lerp(-0.15, 0.58, watch), lerp(1.09, 1.09, watch), lerp(0.5, 0.5, watch), lerp(1.63, 2.1, watch), lerp(0.74, 0.2, watch), lerp(-0.57, -0.3, watch)); fist(P, 'L', 0.95, 1.0, 0.7); // holding her cardigan shut
    arm(P, 'R', lerp(0.02, 1.28, push), lerp(0, 0.49, push), lerp(0.05, -0.1, push), lerp(0.14, 1.81, push), 0.12 * push, -0.55 * push); fist(P, 'R', lerp(0.32, 0.08, push), lerp(0.5, 0.2, push), lerp(0.35, 0.6, push));
    P.rot('head', -0.3 * watch - 0.05 * push, sin(t * 0.43) * 0.22 * (1 - watch) - 0.35 * watch, 0.05 * sin(t * 0.3)); P.rot('specs', 0.1 * smooth(8, 3, t % 13) * 0 + 0.12 * (1 - push) * smooth(0, 3, t % 13) * (t % 13 < 4 ? 1 : 0)); return 0;
  },
  walk(P, ph) { const [s, c] = gait(P, ph, 0.56, 0.85, { kn: 0.04 }); P.mov('hips', 0, abs(c) * 0.02 - 0.014, 0); P.rot('hips', 0, s * 0.1, 0); P.rot('chest', 0, -s * 0.1, 0); arm(P, 'L', 0.2, 0.55, 0.02, 1.05); fist(P, 'L', 1.1); arm(P, 'R', s * 0.42, 0, 0.04, 0.22 + max(0, s) * 0.2); fist(P, 'R', 0.3); P.rot('coat', -0.05 - abs(s) * 0.1); }, // one hand on the strap
  run(P, ph) { const [s, c] = gait(P, ph, 1.05, 2.0, { th: 0.34 }); P.mov('hips', 0, abs(c) * 0.075 - 0.03, 0); P.rot('hips', 0, s * 0.12, 0); P.rot('spine', -0.2); P.rot('chest', 0, -s * 0.2, 0); P.rot('head', 0.12); for (const [S, d] of [['L', 1], ['R', -1]]) { arm(P, S, -s * d * 1.15, 0, 0.04, 1.62); fist(P, S, 0.05, 0.05, 0.1); } P.rot('coat', -0.5 - abs(c) * 0.12); P.rot('specs', 0.12 * abs(c), 0, 0.1 * s); }, // knees up, hands like blades: she looked up how
  wary(P, ph, t) { const f = t * 1.4, n = Math.floor(f) % 4, m = (n + 3) % 4, e = smooth(0, 0.4, f % 1), y = lerp([-1, 0, 1, 0][m], [-1, 0, 1, 0][n], e); P.rot('head', 0.04, 0.55 * y, 0); P.rot('chest', 0, 0.12 * y, 0); P.rot('spine', 0.05); arm(P, 'R', 0.6 - 0.4 * abs(sin(ph)), 0.2, 0.08, 0.95); fist(P, 'R', lerp(m, n, e) * 0.2, 1.0); shrug(P, 0.018); }, // left, ahead, right, ahead. Counting doors
  flinch(P, k) { P.rot('spine', 0.12 * k); P.rot('head', 0.12 * k, 0.25 * k, 0); shrug(P, 0.035 * k); P.mov('hips', 0, 0.012 * k, 0.05 * k); P.rot('specs', 0.3 * k, 0, 0.12 * k); arm(P, 'L', 0.3 * k, 0, 0.4 * k, -0.2 * k); }, // stiff as a ruler; only the glasses jump
  scared(P, t) { // flat against a wall that is not there; glasses crooked, a fist at her throat, one hand out to stop everybody
    const j = sin(t * 38) * 0.012; arm(P, 'R', 0.07 + j, 1.07, 0.03, 2.31, 0.39, -0.7); fist(P, 'R', 1.1, 1.1, 0.4); arm(P, 'L', 0.75 - j, -0.2, 0.42, 0.55, 0.9); fist(P, 'L', -0.1, 0.05, -0.2);
    P.rot('spine', 0.16 + j); P.rot('chest', 0.06, 0.14, 0); P.rot('head', -0.12, sin(t * 1.7) * 0.4, j * 2); shrug(P, 0.03); P.mov('hips', j * 0.3, -0.02, 0.05); leg(P, 'L', 0.16, -0.3, 0.14, 0); leg(P, 'R', -0.06, -0.16, 0.22, 0.02); P.rot('specs', 0.1, 0, 0.17);
  },
};
const DEX = {
  posture(P) { P.rot('spine', 0.07); P.rot('chest', 0.1); P.rot('neck', -0.05); P.rot('head', -0.1); for (const [S, k] of [['L', -1], ['R', 1]]) P.rot('sh' + S, 0, 0, k * 0.1); }, // chest first, elbows out
  idle(P, t, at, s) { // folds his arms. Checks behind him when he thinks nobody is looking
    const br = sin(t * 1.7), cross = pulse(t, 12, 2.5, 9, 0.5) * (s.torch ? 0 : 1), back = pulse(t, 12, 6, 7.3, 0.18), roll = pulse(t, 12, 10, 11.6); P.mov('chest', 0, br * 0.004, 0); P.rot('chest', br * 0.02 + 0.04 * cross, 0.25 * back, 0); P.rot('hips', 0, 0, 0.03); P.mov('hips', 0.018, -0.006, 0);
    leg(P, 'L', 0.02, -0.05, 0.03, 0.13); leg(P, 'R', 0.1, -0.2, 0.1, 0.15);
    arm(P, 'L', lerp(-0.43, 0.42, cross), lerp(0.68, 1.1, cross), lerp(0.17, 0.14, cross), lerp(1.09, 1.66, cross), -0.37 * (1 - cross), -0.23 * (1 - cross)); arm(P, 'R', lerp(-0.43, 0.56, cross), lerp(0.68, 1.1, cross), lerp(0.17, 0.14, cross), lerp(1.09, 1.56, cross), -0.37 * (1 - cross), -0.23 * (1 - cross)); for (const S of ['L', 'R']) fist(P, S, lerp(0.25, 0.6, cross), lerp(0.4, 0.6, cross), lerp(-0.3, 0.3, cross)); // thumbs hooked in his pockets
    P.rot('head', 0.06 * cross, 1.15 * back + 0.1 * sin(t * 0.5) * (1 - back), 0.32 * roll * sin(t * 4)); shrug(P, 0.02 * roll); return back > 0.4 ? 'scared' : s.torch ? 0 : 'smug';
  },
  walk(P, ph) { const [s, c] = gait(P, ph, 0.55, 0.9, { out: 0.12 }); P.mov('hips', s * 0.03, abs(c) * 0.03 - 0.02, 0); P.rot('hips', 0, s * 0.12, -s * 0.07); P.rot('chest', 0, -s * 0.26, s * 0.13); P.rot('head', 0, s * 0.12, -s * 0.05); for (const [S, d] of [['L', 1], ['R', -1]]) { arm(P, S, -s * d * 0.5, 0.25, 0.2, 0.5 + max(0, -s * d) * 0.25); fist(P, S, 0.8); } }, // a swagger
  run(P, ph) { const [s, c] = gait(P, ph, 1.0, 1.75, { th: 0.3, out: 0.06 }); P.mov('hips', 0, abs(c) * 0.08 - 0.05, 0); P.rot('hips', 0, s * 0.16, 0); P.rot('spine', -0.34); P.rot('chest', -0.05, -s * 0.34, s * 0.06); P.rot('head', 0.42, s * 0.1, 0); for (const [S, d] of [['L', 1], ['R', -1]]) { arm(P, S, -s * d * 1.05 + 0.1, 0.2, 0.12, 1.5); fist(P, S, 1.25); } P.mov('collar', 0, 0.02, 0); },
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
    const br = sin(t * 1.4), tilt = pulse(t, 12, 3, 9, 1.4), sway = sin(t * 0.5); P.rot('hips', 0, 0, sway * 0.02); P.rot('chest', br * 0.014, 0, -sway * 0.02);
    leg(P, 'L', 0.02, -0.03, 0.02, -0.03); leg(P, 'R', 0.02, -0.03, 0.02, -0.03); for (const S of ['L', 'R']) { arm(P, S, 0.06, 0.88, 0.31 + br * 0.006, 1.0, -0.15, S === 'L' ? -0.31 : -0.57); fist(P, S, 0.95, 1.05, 0.6); } P.rot('ftL', 0, 0.22, 0); P.rot('ftR', 0, -0.22, 0); // toes in
    P.rot('head', -0.04 * tilt, sin(t * 0.33) * 0.1 * (1 - tilt), 0.36 * tilt); return 0;
  },
  walk(P, ph) { const [s, c] = gait(P, ph, 0.4, 0.5, { kn: 0.03 }); P.mov('hips', 0, abs(c) * 0.007 - 0.005, 0); P.rot('hips', 0, s * 0.05, 0); P.rot('chest', 0, -s * 0.05, 0); for (const [S, d] of [['L', 1], ['R', -1]]) { arm(P, S, 0.05 - s * d * 0.1, 0, 0.02, 0.12); fist(P, S, 0.3); } P.rot('coat', -0.05 * abs(s)); }, // glides. Nothing above the knee moves
  run(P, ph) { const [s, c] = gait(P, ph, 1.05, 1.9, { th: 0.3 }); P.mov('hips', 0, abs(c) * 0.06 - 0.03, 0); P.rot('hips', 0, s * 0.1, 0); P.rot('spine', -0.42); P.rot('chest', -0.1, -s * 0.06, 0); P.rot('head', 0.5); for (const [S, d] of [['L', 1], ['R', -1]]) { arm(P, S, -1.15 + s * d * 0.08, 0, 0.42, 0.1, -0.25); fist(P, S, 0.05); } P.rot('coat', -0.2); }, // arms streaming out behind
  wary(P, ph, t) { P.mov('hips', 0, -0.04, 0); P.rot('spine', -0.16); P.rot('chest', -0.12); P.rot('head', 0.2, sin(t * 0.9) * 0.35, 0.08); shrug(P, 0.03); for (const S of ['L', 'R']) { arm(P, S, 0.34, 0.85, -0.04, 1.75); fist(P, S, 0.8); leg(P, S, 0.14, -0.28, 0.1); } }, // sleeves together, as small as she goes
  flinch(P, k) { P.mov('hips', 0, -0.07 * k, 0.02 * k); P.rot('spine', -0.22 * k); P.rot('head', -0.2 * k, 0, 0.12 * k); shrug(P, 0.05 * k); for (const S of ['L', 'R']) leg(P, S, 0.4 * k, -0.7 * k, 0.3 * k); }, // folds up like paper, without a sound
  scared(P, t) { // both sleeves over her mouth. She does not shake; she stops
    const j = sin(t * 41) * 0.005; arm(P, 'R', 0.37, 1.05, -0.12, 2.3, 0.21, -0.05); arm(P, 'L', 0.39, 0.9, -0.12, 2.31, 0.3, -0.24); fist(P, 'R', 0.7); fist(P, 'L', 0.7); P.rot('spine', -0.05 + j); P.rot('chest', -0.06); P.rot('neck', 0.02); P.rot('head', -0.06, sin(t * 0.7) * 0.12, j); shrug(P, 0.024); P.mov('hips', 0, -0.03, 0.01); leg(P, 'L', 0.2, -0.4, 0.2, -0.05); leg(P, 'R', 0.2, -0.4, 0.2, -0.05); P.rot('ftL', 0, 0.3, 0); P.rot('ftR', 0, -0.3, 0);
  },
};
/** both arms round something heavy, held against the chest: h = 1 while it is held, u = how far into the throw (0 at rest, 1 let go) */
export function lug(P, t, ph, going, u = 0) {
  const dip = smooth(0, 0.3, u) * smooth(0.55, 0.35, u), up = smooth(0.35, 0.7, u), end = smooth(1.6, 1, u), br = sin(t * 2.6) * 0.012; // down, up and out, and the arms stay there a moment, surprised
  for (const [S, k] of [['L', -1], ['R', 1]]) { arm(P, S, lerp(0.12, 1.27, up) - 0.25 * dip + br, lerp(0.42, 1.1, up), lerp(0.04, 0, up), lerp(0.84, 0.13, up) + 0.25 * dip, lerp(0.15, 0, up), lerp(0.17, 0.45, up)); fist(P, S, lerp(0.35, -0.15, up), 0.35 * (1 - up), 0.15); P.mov('sh' + S, 0, -0.012 + 0.03 * up, -0.02); }
  P.rot('spine', 0.17 - 0.42 * dip - 0.3 * up * end); P.rot('chest', 0.08, going ? sin(ph) * 0.1 : 0, going ? sin(ph) * 0.05 : 0); P.rot('head', -0.12 + 0.2 * dip, 0, 0); P.mov('hips', 0, -0.035 - 0.07 * dip, 0.03);
  if (!going) { leg(P, 'L', 0.24 + 0.3 * dip, -0.36 - 0.5 * dip, 0.12 + 0.2 * dip, 0.1); leg(P, 'R', 0.1 + 0.3 * dip, -0.36 - 0.5 * dip, 0.26 + 0.2 * dip, 0.1); }
}
export const ACTORS = { milo: MILO, sage: SAGE, dex: DEX, ivy: IVY };
// the shared poses put a hand near a face; these four have four different faces to reach. [shoulder x y out, elbow, wrist, side, how closed the hand is]
export const REACH = {
  milo: { radio: [0.7, 0.19, -0.14, 2.15, 0.25, -0.17, 0.95], phone: [0.41, 0.11, -0.15, 1.16, 0.48, -0.58, 0.8] }, sage: { radio: [0.52, 0.27, -0.15, 2.32, 0.27, -0.11, 0.95], phone: [0.11, 0.16, -0.16, 1.28, 0.61, -0.66, 0.8] },
  dex: { radio: [0.64, 0.87, -0.15, 1.95, 0.09, 0.5, 0.95], phone: [0.17, 0.78, -0.16, 0.7, 0.88, -0.42, 0.8] }, ivy: { radio: [0.25, 0.54, -0.15, 2.3, 0.26, -0.02, 0.95], phone: [0.01, 0.48, -0.15, 0.94, 1, -0.7, 0.8] },
};
export const UPRIGHT = new Set(['idle', 'walk', 'run', 'scared', 'interact', 'hold', 'wave', 'point', 'come', 'radio', 'phone', 'cold', 'dance', 'sneak']); // their posture shows in these
