// Milo, Sage, Dex and Ivy: the four you can be. Same update() and anchors as every other person in the house, so catches, replays, cutscenes and
// the menu need to know nothing about how they are made. They look like puppets but move on every frame, smoothly (Rama, after playing it on a phone).
import * as THREE from 'three';
import { clamp, lerp, smooth, Rig, Builder, Poser, skinned, cached, bodyMaterial, tess } from '../core.js';
import { Character } from '../base.js';
import { attachHats } from '../hats.js';
import { KIDS, KID_KINDS, WREN } from './look.js';
import { AX, TA, defs, sculpt, mouthPatch } from './bench.js';
import { KidFace } from './face.js';
import { createPlaits } from './plaits.js'; import { realKid, loadKid, loadKids, realDefs, realM, realBody, RealFace } from './real.js';
import { ACTORS, REACH, UPRIGHT, arm, fist, lug, strideOf, legOf, FLOW, SET_OFF, go, leap, stand } from './acting.js';
import { HELD, grabbed, breakfree, ram, downing, downed, haul, hauled } from './grab.js';
import { laugh } from './laugh.js';
import milo from './milo.js';
import sage from './sage.js';
import dex from './dex.js';
import { gear } from './gear.js';
import ivy from './ivy.js';

export { KIDS, KID_KINDS, loadKid, loadKids, realKid };
const BUILD = { milo, sage, dex, ivy }, PI = Math.PI, TAU = PI * 2;
const SHAPES = {}, shapeOf = kind => (SHAPES[kind] ||= (() => { const K = { kind, ...KIDS[kind] }, S = sculpt(K), D = defs(K, S); if (kind === 'milo') D.push(['phonesNeck', 'chest', 0, K.M.neck, 0], ['phonesEars', 'head', 0, K.M.hc, 0]); return { K, S, D }; })());
const REAL = {}, realShape = (kind, R) => (REAL[kind] ||= (() => { const K = { kind, ...(KIDS[kind] || WREN), M: realM(R), real: 1 }; return { K, S: null, D: realDefs(R, kind) }; })());
const SCREAM = new Set(['scream', 'dragged', 'thrown', 'fall']), NOLOOK = new Set(['asleep', 'ragdoll', 'dragged', 'wakeGasp', 'brace']), TORCH = new Set(['idle', 'walk', 'run', 'sneak', 'jump', 'fall', 'land']), CLAW = new Set(['scream', 'dragged', 'thrown', 'fall', 'ragdoll', 'stumble', 'held']);

/** kit = { pose, autoFace, clearArm, sleepers } from humans.js: every shared animation still works here */
export function createKid(kind, { variant = 0, quality = 2, headphones: phonesAt = 'neck', old = false } = {}, { pose, autoFace, clearArm, sleepers }) {
  const R = !old && realKid(kind), { K: K0, S, D } = R ? realShape(kind, R) : shapeOf(kind), q = [0.62, 0.8, 1][quality] ?? 1, K = variant ? { ...K0, top: '#' + new THREE.Color(K0.top).offsetHSL([0, 0.52, 0.3, 0.74][variant % 4], 0, 0).getHexString() } : K0, { M, H } = K, A = ACTORS[kind];
  const rig = new Rig(D), c = new Character(M.height); c.kind = kind; c.variant = variant; c.phase = 0; c.age = 0;
  const body = R && realBody(R, rig, K); if (body) for (const m of Object.values(body.mats)) c.use(m);
  const mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: K.rim, rimAmt: 0.75, softSkin: 1, suck: true, lined: true }));
  const make = (key, q, k = 1) => cached(`k:${kind}:${variant}:${R ? 'real' : ''}${key}`, () => { const b = new Builder(D); tess(k, () => (R ? gear(b, K, R) : BUILD[kind](b, K, S, q))); return b.build(); }), geo = make(quality, q);
  geo.userData.lower ||= [() => make('mid', 0.62, 0.55), () => make('far', 0.62, 0.36)]; c.body.add(skinned(geo, rig, mat)); // scares/lod.js swaps these in with distance: 20k triangles close up, about 7k across a room, 5k beyond
  if (body) for (const m of Object.values(body.meshes)) c.body.add(m);
  const B = rig.by, dy = M.hc - M.head, face = new KidFace(K, R ? new THREE.BufferGeometry() : cached('kface' + kind, () => mouthPatch(K, S))), skin = body && new RealFace(kind, body.meshes); if (!R) { face.mesh.position.set(0, dy, 0); B.head.add(face.mesh); } c.faces.push(face); c.use(face.material);
  c.anchor('head', B.head, 0, dy, 0); c.anchor('face', B.head, 0, dy, R ? -0.12 : -H.rz); c.anchor('neck', B.neck, 0, 0.02, 0); c.anchor('chest', B.chest); c.anchor('ankle', B.ftR, 0, 0.02, 0); c.anchor('ankleL', B.ftL, 0, 0.02, 0);
  c.anchor('hand', B.haR, 0, -0.06 * M.hand, -0.01); c.anchor('torch', B.torch, AX[0] * 0.14, AX[1] * 0.14, AX[2] * 0.14); for (const s of ['L', 'R']) { c.anchor('wrist' + s, B['ha' + s]); c.anchor('elbow' + s, B['el' + s]); }
  for (const s of ['L', 'R']) { const b = B['sh' + s].userData.base; c.anchor('shoulder' + s, B.chest, b.x * 0.94, b.y + 0.05, b.z); } // where she takes hold of them
  const STAND = { ahead: 0 }, AT = {}; let still = false, mid = 0, adj = 0; const G = { ph: 0, e: 0, s: 0 }, P = new Poser(rig, 14), legs = legOf(P); P.glide = true; c.poser = P; c.rig = rig; attachHats(c, B.head, dy + K.hatY, K.hat, 1.14);
  const suck = [mat.userData.u.uSuck, face.material.userData.u.uSuck], reach = M.hip / 0.617; // the shared poses were made on shorter legs
  const UP = new Float32Array(P.t.length); let fearT = 9, afraid = false, lid = 0.1, low = 0, iris = 1, stood = 1, sway = 0, sv = 0, bob = 0, bv = 0, lastYaw = 0, lastSp = 0, zz = null, heave = 0, heaveT = 9, air = 0, went = false, foot = 0, nerve = 0, sat = 0, rise = 0, bend = 0, aloft = 0, dip = 0, dipV = 0, turning = 0, lean = 0, push = 0, pushV = 0, slope = 0, step = 0, gv = 0, seed = Math.random() * 1.2, was = null; const brow = [0, 0, 0];

  /** Where they go, and what that does to a body: turning takes a moment, corners are leaned into, setting off tips them forward and stopping rocks them back, a kerb is stepped up and not jumped to. */
  function travel(dt, s) {
    const x = s.x || 0, y = s.y || 0, z = s.z || 0, yaw = s.yaw || 0; c.time += dt; if (!c.placed || !was || Math.hypot(x - was.x, y - was.y, z - was.z) > 1.5) { c.yaw = yaw; c.placed = true; turning = lean = push = pushV = slope = step = 0; was = { x, y, z, v: 0 }; }
    else if (dt > 0) {
      const w = 15, off = Math.atan2(Math.sin(c.yaw - yaw), Math.cos(c.yaw - yaw)), tmp = (turning + w * off) * dt, q = Math.exp(-w * dt); turning = (turning - w * tmp) * q; c.yaw = yaw + (off + tmp) * q; // no corner is taken in one frame
      const ds = Math.hypot(x - was.x, z - was.z), dy = y - was.y, v = Math.min(6, ds / dt), kerb = Math.abs(dy) > ds * 1.1 + 0.012 && Math.abs(dy) < 0.4 && !AIRBORNE.has(s.anim); if (kerb) step -= dy; step *= Math.exp(-13 * dt);
      slope += ((ds > 0.004 && !kerb && !AIRBORNE.has(s.anim) ? clamp(dy / ds, -0.9, 0.9) : 0) - slope) * (1 - Math.exp(-11 * dt));
      const a = clamp((v - was.v) / dt, -30, 30); was.v += (v - was.v) * (1 - Math.exp(-12 * dt)); pushV += (clamp(a * 0.012, A.stand ? -0.085 : -0.16, 0.2) - push) * 130 * dt - pushV * 17 * dt; push = clamp(push + pushV * dt, -0.2, 0.25);
      lean += (clamp(turning * was.v * 0.022, -0.2, 0.2) - lean) * (1 - Math.exp(-9 * dt)); was.x = x; was.y = y; was.z = z;
    }
    c.root.position.set(x, y + step, z); c.root.rotation.y = c.yaw;
  }

  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); c.age += dt; travel(dt, s); let anim = s.emote || s.anim || 'idle'; const up = s.anim === 'jump' || s.anim === 'fall'; if (s.mode === 'asleep') anim = 'asleep'; const film = anim === 'selfie'; if (film) anim = (s.speed || 0) > 0.35 ? 'walk' : 'idle'; /* one arm out to the lens, the rest stands or walks */ c.tick(anim, dt);
    FLOW.slope = slope; FLOW.lean = lean; FLOW.push = push; P.omega = up || anim === 'grabbed' || anim === 'breakfree' || anim === 'ram' ? 22 : 14 + 4 * bend; bend = anim === 'sneak' ? 1 : Math.max(0, bend - dt * 2.5); /* no kick on the way down or up */ const held = HELD.has(anim), loose = anim === 'breakfree'; if (up) aloft += dt; else if (aloft) { dipV = Math.min(1.7, 0.7 + aloft); aloft = 0; } dipV += (-dip * 170 - dipV * 20) * dt; dip = Math.max(0, dip + dipV * dt); FLOW.dip = dip; /* knees give when they land */ const sp = s.speed ?? (anim === 'run' ? 4.2 : anim === 'walk' ? 2.2 : anim === 'sneak' ? 1 : 0), going = anim === 'walk' || anim === 'run' || anim === 'sneak' || loose; gv += (sp - gv) * (1 - Math.exp(-(sp > gv ? 9 - 3 * bend : 6) * dt)); // the legs hear about a change of speed a moment after the body
    const stride = going || anim === 'carry' ? strideOf(loose ? 'run' : anim, gv, legs, A.gait) : 1.5 * M.hip / 0.74;
    if (going && !went) c.phase = SET_OFF + PI * (foot = still && Math.abs(STAND.ahead) > 0.03 ? STAND.ahead > 0 ? 0 : 1 : foot ^ 1); /* the foot that is further back goes first, or else the other one than last time */ went = going || anim === 'carry' || anim === 'carried';
    if (going || anim === 'carry' || anim === 'carried') c.phase += dt * Math.min(clamp(sp, loose ? 4 : 0.6, 6) / stride, 1.65 / legs) * TAU;
    c.danceVariant = s.dance ?? (variant + Math.floor(c.animT / 7)) % 4; c.light(s, dt); zz = sleepers(c, anim === 'asleep', zz, M.height / 1.66);
    const d = dt, ease = per => 1 - Math.exp(-per * d); // the same speed at any frame rate

    // ---- the body
    let giggle = null; P.begin(); const t = c.time, frightened = anim === 'scared' || (s.scared && anim === 'idle'), torch = s.torch && TORCH.has(anim); let mood = 0; const hips = P.i('hips');
    if (held) mood = loose ? breakfree(P, kind, c.phase, c.animT, t, s, gv) : anim === 'grabbed' ? grabbed(P, kind, c.animT, t, d, s, G) : anim === 'ram' ? ram(P, kind, c.animT, t) : anim === 'downing' ? downing(P, kind, c.animT, t) : anim === 'downed' ? downed(P, kind, t, d, s, G) : anim === 'haul' ? haul(P, kind, c.animT, t, d, s, G) : hauled(P, kind, t, d, s, G);
    else if (anim === 'laugh') giggle = laugh(P, kind, c.animT, t, s.talk || 0, (a, out, e, p) => { arm(P, 'R', a, 0.12, out, e, s.torch ? TA + p - a - e : 0); s.torch ? (fist(P, 'R', 1.12, 1.2, 1.2), P.rot('tmR', -0.42, 0.8, 0)) : fist(P, 'R', 0.5); });
    else if (frightened) A.scared(P, t, s); else if (anim === 'idle') { const at = Math.max(0, c.animT - rise); mood = A.idle(P, at + seed, at, s); } /* from the moment they stop: nobody pulls up with their arms already folded */ else if (going) { nerve += ((s.scared ? 1 : 0) - nerve) * ease(5); A[anim](P, c.phase, t, s, gv, nerve); } else if (anim === 'jump' || anim === 'fall') leap(P, anim === 'fall', c.animT, foot, kind);
    else { pose(c, P, anim, t, c.animT, s); P.t[hips + 3] *= reach * 0.97; P.t[hips + 4] *= reach; P.t[hips + 5] *= reach * 0.97; for (const S_ of ['L', 'R']) CLAW.has(anim) ? fist(P, S_, 0.12 + 0.12 * Math.sin(t * 9 + (S_ === 'L' ? 1 : 0)), 0.75, -0.1) : fist(P, S_, anim === 'brace' || anim === 'dance' ? 0.9 : anim === 'cold' ? 0.7 : 0.35); if (anim === 'carry' && sp > 0.35) { for (const n of ['hips', 'thL', 'thR', 'knL', 'knR', 'ftL', 'ftR']) { const i = P.i(n); P.t.fill(0, i, i + 6); } go(P, c.phase, 'walk', gv); } const r = REACH[kind][anim]; if (r) { clearArm(P, 'R'); clearHand(P, 'R'); arm(P, 'R', ...r); fist(P, 'R', r[6]); } }
    if (UPRIGHT.has(anim) && !frightened && anim !== 'sneak') A.posture(P); if (anim === 'sneak') sat = rise = 2.6; else if (anim !== 'idle') sat = rise = 0; else if (sat > 0) { sat -= d; const k = smooth(0, 1.2, sat); if (k > 0 && !frightened) { UP.set(P.t); P.begin(); A.sneak(P, c.phase, t, s, -1, nerve); for (let i = 0; i < UP.length; i++) P.t[i] = lerp(UP[i], P.t[i], k); mood = 0; } } // they stop low, and listen, and only then straighten up
    if (s.scared && anim === 'walk') { for (const S_ of ['L', 'R']) clearArm(P, S_); A.wary(P, c.phase, t); }
    const fear = frightened || !!s.scared; if (fear && !afraid && c.age > 0.3) fearT = 0; afraid = fear; fearT += d; if (fearT < 0.7 && !held) A.flinch(P, smooth(0, 0.1, fearT) * smooth(0.7, 0.2, fearT)); // the jump before the fear
    heave = s.heavy ? (heaveT = 9, 0) : heaveT < 1.1 ? (heaveT += d) / 0.62 : 0; const lugs = (s.heavy || heave) && (going || anim === 'idle' || anim === 'scared' || anim === 'jump'); // s.heavy: something big in both arms. c.heave() when it is thrown
    if (lugs) { for (const S_ of ['L', 'R']) { clearArm(P, S_); clearHand(P, S_); } for (const n of going ? ['spine', 'head'] : ['spine', 'head', 'chest', 'neck', 'thL', 'thR', 'knL', 'knR', 'ftL', 'ftR']) { const i = P.i(n); P.t[i] = P.t[i + 1] = P.t[i + 2] = 0; } lug(P, t, c.phase, going, heave); }
    if (torch && !lugs) { clearArm(P, 'R'); clearHand(P, 'R'); const p = s.pitch || 0, sn = frightened ? 0 : smooth(0, 1.2, sat), T = sn * (-P.t[hips] - P.t[P.i('spine')] - P.t[P.i('chest')]), run = Math.sin(c.phase) * (anim === 'run' ? 0.2 : anim === 'sneak' ? 0.08 : 0), jit = frightened || s.scared ? Math.sin(t * 43) * 0.035 : 0, a = 0.34 + p * 0.7 + T * 0.7 + run, e = 1.12; arm(P, 'R', a + jit, 0.06 - (sn * 0.7 || (going ? 0.7 : 0)) * P.t[P.i('chest') + 1], 0.1, e, PI / 2 - (PI / 2 - TA) + p - a - e + run * 0.5 + T * 0.75, jit); fist(P, 'R', 1.12, 1.2, 1.2); P.rot('tmR', -0.42, 0.8, 0); }
    if (film && !lugs) { clearArm(P, 'R'); clearHand(P, 'R'); arm(P, 'R', 1.55 + Math.sin(t * 1.7) * 0.03, 0.1, 0.42, 0.22, -0.2, 0.1); fist(P, 'R', 0.75, 0.9, 0.8); P.rot('chest', 0, 0.12, 0); P.rot('neck', 0, -0.06, 0); }
    if (!going && UPRIGHT.has(anim)) { P.rot('spine', -push * 0.5, 0, 0); P.rot('head', push * 0.3); if (dip > 0.001) for (const S_ of ['L', 'R']) { const a = dip * 5; P.rot('th' + S_, a); P.rot('kn' + S_, -a * 2); P.rot('ft' + S_, a); } }
    P.scale('torch', s.torch && anim !== 'asleep' && (!held || loose) ? 1 : 0.001); if (B.phonesNeck) { const ears = (s.headphones ?? phonesAt) === 'ears'; P.scale('phonesEars', ears ? 1 : 0.001); P.scale('phonesNeck', ears ? 0.001 : 1); }
    if (still && anim === 'idle') P.mov('hips', 0, 0, mid * 0.65); // his weight is over his feet, wherever they came down
    if (c.hat) P.scale('hairA', 0.45); // squashed under it

    if (R && (!held || loose)) for (const [S_, k] of [['L', -1], ['R', 1]]) { P.rot('sh' + S_, 0, 0, -k * 0.1); if (!going) P.rot('th' + S_, 0, 0, -k * 0.035); const i = P.i('sh' + S_) + 4; P.t[i] = Math.min(P.t[i], 0.02 + P.t[i] * 0.25); } // no puppet shoulders in the way any more
    // ---- where they look
    let ex = 0, ey = 0; if (!NOLOOK.has(anim) && !held) { const la = c.lookAngles(s, M.hc); if (la) { const y = clamp(la[0], -1.2, 1.2), p = clamp(la[1], -0.6, 0.6); P.rot('neck', p * 0.3, y * 0.3, 0); P.rot('head', p * 0.5, y * 0.5, 0); ex = clamp(-la[0] * 0.8, -1, 1); ey = clamp(la[1] * 1.6, -1, 1); } else if (s.pitch) { P.rot('neck', clamp(s.pitch, -0.8, 0.8) * 0.25); P.rot('head', clamp(s.pitch, -0.8, 0.8) * 0.4); } }
    if (s.emoteHead) P.rot('head', ...s.emoteHead); if (going) { const y = clamp(turning * 0.05, -0.3, 0.3); P.rot('neck', 0, y * 0.4, 0); P.rot('head', 0, y * 0.6, 0); } // eyes go round the corner first

    // ---- the face
    const auto = SCREAM.has(anim) && (anim !== 'fall' || c.animT > 0.6) ? 'scream' : frightened ? 'scared' : held ? mood : autoFace[anim] || (s.scared ? 'scared' : mood || 'neutral'), talk = anim === 'wakeGasp' && c.animT > 0.3 && c.animT < 2.2 ? 0.9 : s.talk || 0;
    const E = face.update(d, auto, talk, ex, ey), e = face.expr, wide = e === 'scared' || e === 'scream', shut = giggle?.squeeze > 0.05 ? lerp(E.lid, 0.8, giggle.squeeze) : face.blink > 0.05 ? 1 : E.lid + (e === 'asleep' || wide ? 0 : H.lid || 0), snap = ease(face.blink > 0 ? 70 : shut < lid ? 24 : 12);
    lid += (Math.min(1, shut) - lid) * snap; low += ((E.low || 0) - low) * ease(14); iris += (E.iris - iris) * ease(wide ? 18 : 5); for (let i = 0; i < 3; i++) brow[i] += (E.brow[i] - brow[i]) * ease(16);
    const jit = wide ? 0.05 * Math.sin(t * 47) : 0; for (const [s_, k] of [['L', -1], ['R', 1]]) {
      P.rot('eye' + s_, face.ly * 0.42 + jit, -clamp(face.lx, -0.66, 0.66) * 0.5 + k * 0.03, 0); P.scale('iris' + s_, iris); P.rot('lid' + s_, -Math.min(1, lid + (k > 0 ? H.lidUneven || 0 : 0) * (lid < 0.7 ? 1 : 0)) * 1.05, 0, e === 'sad' || wide ? k * -0.12 : e === 'grit' ? k * 0.2 : 0); P.rot('low' + s_, low * 0.42, 0, 0);
      const cock = k < 0 ? E.cock || 0 : 0, inner = brow[0] * 0.75, z = -k * inner + k * brow[1] * 0.5; P.rot('brow' + s_, 0, 0, z + (cock ? 0.1 : 0)); P.mov('brow' + s_, 0, brow[2] + cock + (talk > 0.1 ? 0.004 * face.open : 0), -Math.max(0, brow[2]) * 0.25);
    }
    if (skin) skin.update(d, giggle ? 'laugh' : e, clamp((lid + 0.3) / 1.3, 0, 1), giggle ? giggle.open : face.open_ ?? face.open, face.ly, t); suck[0].value = suck[1].value = face.jaw;

    // ---- hair, hood and hems arrive a moment later
    const turn = Math.atan2(Math.sin(c.yaw - lastYaw), Math.cos(c.yaw - lastYaw)); lastYaw = c.yaw; sv += (-sway * 60 - sv * 7) * d + turn * 2; sway = clamp(sway + sv * d, -0.4, 0.4);
    const kick = sp - lastSp; lastSp = sp; bv += (-bob * 70 - bv * 6) * d + kick * 0.35 + (going ? Math.cos(c.phase * 2) * sp * 0.05 : 0); bob = clamp(bob + bv * d, -0.35, 0.35); const drag = Math.min(1, sp / 4.2);
    P.rot('hairA', 0.1 * drag + bob * 0.7, 0, sway * 0.55); P.rot('hairB', 0.55 * drag + bob, 0, sway * 0.9); P.rot('cloth', -0.1 * drag + bob * 0.5, 0, sway * 0.6); if (going) P.rot('coat', bob * 0.5, 0, sway * 0.4);
    P.apply(d, (anim === 'dance' ? 'dance' + c.danceVariant : anim === 'carry' && sp > 0.35 ? 'carry+w' : anim) + (lugs ? '+h' : torch ? '+t' : film ? '+s' : '') + (frightened ? '!' : ''));
    const feet = A.stand && anim === 'idle' && !frightened && !lugs && sat <= 0 && dip < 0.001;
    air += ((going || held || (anim === 'carry' && sp > 0.35) || AIRY.has(anim) ? 1 : 0) - air) * ease(14);
    { stood += ((OFF.has(anim) ? 0 : 1) - stood) * ease(14); if (!R) stood = air * (OFF.has(anim) ? 0 : 1); if (feet) { adj *= Math.exp(-9 * d); B.hips.position.y += adj; P.out[hips + 4] += adj; AT.vx = d > 0 ? (c.root.position.x - AT.x) / d : 0; AT.vz = d > 0 ? (c.root.position.z - AT.z) / d : 0; AT.x = c.root.position.x; AT.y = c.root.position.y; AT.z = c.root.position.z; AT.yaw = c.yaw; mid += (stand(P, STAND, d, AT, A.stand, !still) - mid) * ease(5); STAND.ahead = STAND.L.fore - STAND.R.fore; } else if (stood > 0.01) { const g = -soles(B, M.ank, FLOW.slope); B.hips.position.y += adj = clamp(g, -0.14 * (1 - air), 0.3) * stood; } still = feet; if (!feet) { mid *= Math.exp(-8 * d); AT.x = c.root.position.x; AT.z = c.root.position.z; } }
  };
  if (R?.H.plait) { const plaits = createPlaits(rig, R.H.plait), up = c.update; c.update = (d, s) => { up(d, s); plaits(Math.min(d, 0.1), c.root.getWorldPosition(v1).y); }; }
  if (body) { const top = [body.meshes.skin, body.meshes.hair, body.meshes.brow].filter(Boolean), up = c.update; c.throat = R.H.marks.throat[1]; c.headless = () => { for (const m of top) m.visible = false; }; c.update = (d, s) => { for (const m of top) m.visible = true; up(d, s); }; } // through their own eyes there is no head and no neck; every update puts them back
  c.heave = () => { heaveT = 0; }; c.update(0, {}); return c;
}
// The shared poses were drawn on other legs, so a real kid's hips are set by their own feet: the lower sole is on the floor.
const AIRBORNE = new Set(['jump', 'fall', 'thrown', 'land']), OFF = new Set(['sit', 'asleep', 'ragdoll', 'dragged', 'thrown', 'fall', 'held', 'carried', 'wakeGasp', 'jump']), AIRY = new Set(['run', 'dance', 'land']), m1 = new THREE.Matrix4(), v1 = new THREE.Vector3();
function soles(B, ank, slope) {
  let low = 9; B.hips.updateMatrix(); for (const S of ['L', 'R']) { m1.copy(B.hips.matrix); for (const n of ['th', 'kn', 'ft']) { B[n + S].updateMatrix(); m1.multiply(B[n + S].matrix); } for (const z of [0.05, -0.15]) { v1.set(0, -ank, z).applyMatrix4(m1); low = Math.min(low, v1.y + v1.z * slope); } }
  return low;
}
const clearHand = (P, S) => { for (const n of ['fi', 'fj', 'tm']) { const i = P.i(n + S); P.t[i] = P.t[i + 1] = P.t[i + 2] = 0; } };
