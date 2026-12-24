// Authored chases with a fixed route (c1 to c4). The hunter runs the route line and never shortcuts; close in, it goes for you.
// state.chase = {id, ph:'armed'|'dread'|'run', t, leg, prog, gap, heat, pr:{pid: metres along the route}, h: hunter metres, ...}
import { CHASES, CHASE, BRACE, HUSH, GRAB } from '../../shared/foes.js';
import { list, awake, upright, near, dist, clamp, clear, spawn, drop, dropAll, setMode, stepTo, tryReach, trail, caught, taken, canCatch, knock, size, by, roomOf, yawTo, turn, wrap, inLamp, go, scare, sees, petFree, few, nearly } from './util.js'; import { taste } from './habits.js'; import { listenAt, atHide, stopEar } from './listen.js'; import { atGap } from './hush.js'; import { holding } from './grab.js'; import { POWER, inGap, mouthOf } from '../../shared/powers.js';

const lines = {}; // derived from anchors, never state
function line(api, id) {
  if (lines[id]) return lines[id]; const pts = CHASES[id].route.map(a => api.anchors[a]), at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y, pts[i].z - pts[i - 1].z));
  return lines[id] = { pts, at, len: at[at.length - 1] };
}
export function pointAt(L, m) { m = clamp(m, 0, L.len); let i = 0; while (i < L.at.length - 2 && L.at[i + 1] < m) i++; const k = (m - L.at[i]) / Math.max(1e-6, L.at[i + 1] - L.at[i]), a = L.pts[i], b = L.pts[i + 1]; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, i }; }
// Where along the route is p? Only looks near where they were, so crossing points do not confuse it.
export function project(L, p, from, back = 6, ahead = 14) {
  let best = from, bd = 1e9; for (let i = 0; i < L.pts.length - 1; i++) { if (L.at[i + 1] < from - back || L.at[i] > from + ahead) continue;
    const a = L.pts[i], b = L.pts[i + 1], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l2 = dx * dx + dy * dy + dz * dz || 1;
    const lo = clamp((from - back - L.at[i]) / Math.sqrt(l2), 0, 1), hi = clamp((from + ahead - L.at[i]) / Math.sqrt(l2), 0, 1), k = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy + (p.z - a.z) * dz) / l2, lo, hi);
    const d = Math.hypot(p.x - a.x - dx * k, (p.y - a.y - dy * k) * 2, p.z - a.z - dz * k), m = L.at[i] + k * Math.sqrt(l2); if (d < bd - 0.05) { bd = d; best = m; } }
  return { m: best, off: bd };
}
// Before the hunter wakes, state.arm = {id, tries} waits for someone to enter the start zone. state.chase exists only while it is on,
// because doors read it to offer Slam and Brace.
function arm(api, id, tries = 0) { const s = api.state, C = CHASES[id]; s.arm = { id, tries }; s.chase = null; drop(s, C.foe); dropAll(s, 'arm_'); if (C.atEnd) delete s.flags[C.atEnd]; for (const p of list(s)) if (p.carry === 'wren') p.carry = null; if (s.npcs.wren && C.carry) s.npcs.wren.on = null; }
function stop(api) { petFree(api.state); const s = api.state, id = s.chase?.id || s.arm?.id, C = CHASES[id]; if (s.arm?.lamp) { api.light(s.arm.lamp[0], s.arm.lamp[1]); s.arm.lamp = null; } if (s.chase?.was) for (const k in s.chase.was) api.light(k, s.chase.was[k]); if (C) { for (const [d] of C.lock || []) api.unlock(d, true); for (const d in C.bars) if (s.doors[d].locked === 'stuck') { api.unlock(d, true); api.openDoor(d, true); } if (C.shut) api.unlock(C.shut, true); if (C.safe) { delete s.doors[C.safe].at; if (s.doors[C.safe].locked === 'held') api.unlock(C.safe, true); } drop(s, C.foe); dropAll(s, 'arm_'); } s.chase = null; s.arm = null; }
function fire(api, b) {
  const s = api.state, c = s.chase; if (b.scene) api.emit({ t: 'scene', k: b.scene }); if (b.lights) { c.was ||= { ...s.lights }; for (const id in s.lights) if (!b.rooms || b.rooms.includes(id)) api.light(id, b.lights); } if (b.sfx) { const f = b.at && s.foes[CHASES[c.id].foe]; api.sfx(b.sfx, f?.x, f ? f.y + 1.2 : undefined, f?.z); } if (b.flag) s.flags[b.flag] = 1;
  if (b.stop) c.paused = Math.max(c.paused, b.stop); if (b.dog) { c.paused = Math.max(c.paused, b.dog); c.dog = { t: 0 }; }
  if (b.say) { const who = b.who === '@carrier' ? list(s).find(p => p.carry === 'wren')?.pid : b.who; if (who) api.say(b.say, { who, now: 1 }); }
  if (b.scare) { const f = s.foes[CHASES[c.id].foe] || api.anchors[CHASES[c.id].start]; scare(api, { k: b.scare, x: f.x, y: f.y, z: f.z }); }
}
export function finish(api) {
  const s = api.state, c = s.chase, C = CHASES[c.id], L = line(api, c.id), end = L.pts[L.pts.length - 1]; const f = C.keep && s.foes[C.foe]; stop(api); if (f) { s.foes[C.foe] = f; f.tgt = null; f._rch = null; f._path = null; setMode(f, 'listen'); } s.flags[C.done] = 1; api.music('safe'); let i = 0;
  for (const p of list(s)) { if (p.carry === 'wren') p.carry = null; if (p.st === 'away') continue; if (p.st === 'asleep') api.wake(p.pid); if ((c.out[p.pid] || C.safe && p.room !== end.room) && p.st === 'ok') { const k = i++; api.tp(p.pid, end.x + (k % 2 ? 0.5 : -0.5), end.y, end.z + (k > 1 ? 0.5 : -0.5), 0); } }
  if (s.npcs.wren) s.npcs.wren.on = null;
}

// Everybody is in, the door is thrown shut, and he comes through it unless they hold it. `chase.brace` = { t, k: blows so far, p: how far it has given (1 = he is in), jolt }.
// He hits it three times and then once more. A shoulder against it is enough; nobody there for two of them and he is in. Tapping while it buckles pushes it back.
// It ends in one second of silence with the door shut: the scene (over_cook_run) begins there.
function brace(api, c, C, dt) {
  const s = api.state, d = api.world.doorById[C.safe], D = s.doors[C.safe], f = s.foes[C.foe], out = { x: d.x - 1.35, y: d.y, z: d.z };
  if (!c.brace) { c.brace = { t: 0, k: 0, p: 0, jolt: 0 }; c.paused = 0; c.dog = null; petFree(s); D.open = 0; D.locked = 'held'; api.sfx('door_slam', d.x, d.y + 1.2, d.z); api.shake(0.4); if (f) { Object.assign(f, out, { vis: 1, tgt: null, _rch: null, _path: null }); f.ear = null; f.yaw = yawTo(f, d); } }
  const B = c.brace; B.t += dt; if (B.in) { if (f) setMode(f, 'chase'); if (B.t - B.in > BRACE.in) api.wipe('chase'); return; }
  const who = list(s).filter(p => p.st === 'ok' && p.hold?.id === 'chase:brace'), n = who.reduce((v, p) => v + (p.char === 'dex' ? POWER.brace : 1), 0), need = c.np > 2 ? 2 : 1, next = BRACE.at[B.k], wind = next !== undefined && B.t > next - BRACE.wind;
  if (n) B.p = Math.max(0, B.p - BRACE.back * dt); B.jolt = Math.max(0, B.jolt - dt * 4); D.at = +Math.min(0.24, B.p * 0.13 + B.jolt * (0.04 + B.p * 0.1)).toFixed(3);
  c.gap = wind || B.jolt > 0 ? 0.8 : 2.2; c.heat = 1; if (f) { const a = wind ? (B.t - next + BRACE.wind) / BRACE.wind : 0, back = a < 0.7 ? a * 0.9 : 0.63 * (1 - (a - 0.7) / 0.3) * 1.4; f.x = out.x - Math.max(0, back); setMode(f, wind || B.jolt > 0.3 ? 'bash' : 'listen'); } // a step back, and then all of him at once
  if (wind && B.w !== B.k) { B.w = B.k; api.sfx('suet_grunt', out.x, d.y + 1.6, d.z); }
  if (next !== undefined && B.t >= next) { B.k++; B.jolt = 1; B.p += n >= need ? BRACE.held : n ? BRACE.half : BRACE.none; api.sfx(B.p > 0.5 ? 'door_buckle' : 'door_pound', d.x, d.y + 1.2, d.z); api.shake(0.55);
    if (B.p >= 1) { B.in = B.t; delete D.at; api.unlock(C.safe, true); api.openDoor(C.safe, true); api.sfx('door_burst', d.x, d.y + 1.2, d.z); api.sfx('suet_roar', d.x, d.y + 2, d.z); api.shake(0.9); for (const p of who) { p.hold = null; api.emit({ t: 'stumble', to: p.pid }); } const p = upright(s).filter(q => q.room === 'guestroom').sort((a, b) => dist(a, d) - dist(b, d))[0]; if (f) Object.assign(f, { x: d.x + 0.5, z: d.z }); if (p) taken(api, f, p, C.foe); return; }
    if (B.k === BRACE.at.length) { c.ph = 'armed'; api.music('silence'); } } // and nothing more. No music either
  if (B.k === BRACE.at.length) { c.gap = 9; c.heat = 0.2; } if (B.t >= BRACE.at.at(-1) + BRACE.quiet) { delete D.at; D.locked = 0; finish(api); }
}

// Woken up, and the hunt has not begun again. She has not gone anywhere: every now and then the house says so, from the way you have to go.
const ABOUT = ['hush_step', 'lullaby_groan', 'door_creak', 'hush_glide', 'steps_after'];
function about(api, s, L, dt) {
  const A = s.arm, ps = upright(s); if (A.lamp && api.t > A.lamp[2]) { api.light(A.lamp[0], A.lamp[1]); A.lamp = null; } if (!A.tries || !ps.length) return; A.q = (A.q ?? 7 + api.rng() * 6) - dt; if (A.q > 0) return; A.q = 17 + api.rng() * 14; A.n = (A.n ?? Math.floor(api.rng() * ABOUT.length)) + 1;
  const p = ps[Math.floor(api.rng() * ps.length)], w = L.pts[0], d = Math.max(1, dist(p, w)), k = Math.min(1, 9 / d); api.sfx(ABOUT[A.n % ABOUT.length], +(p.x + (w.x - p.x) * k).toFixed(1), p.y + (A.n % 3 ? 1.2 : 3.6), +(p.z + (w.z - p.z) * k).toFixed(1)); if (A.n % 2 && p.room && !A.lamp && s.lights[p.room] === 'on') { A.lamp = [p.room, 'on', api.t + 1.4]; api.light(p.room, 'flicker'); }
}

export default {
  id: 'chase',
  step(api, dt) {
    const s = api.state, id = Object.keys(CHASES).find(k => CHASES[k].step === s.step), C = CHASES[id];
    { const L = CHASES[s.chase?.id]; if (L?.endFlag && s.flags[L.endFlag] && !s.flags[L.done] && s.chase.ph === 'run') return finish(api); } // the key turned in the very moment somebody was taken: it still counts
    if (s.foes.bar_hush && s.step !== 'a6_fold') dropAll(s, 'bar_');
    if (!id || s.flags[C.done]) { if (s.arm || s.chase?.ph && CHASES[s.chase.id]) stop(api); return; }
    if (s.scene) return;
    if (!CHASES[s.chase?.id]) { if (s.arm?.id !== id) arm(api, id); const L = line(api, id), w0 = L.pts[0], ps = upright(s); let w = s.npcs.wren; for (const p of ps) if (p._sofa && ['walk', 'run', 'sneak'].includes(p.anim)) delete p._sofa;
      if (C.carry) { w ||= s.npcs.wren = { kind: 'wren' }; if (!w.on) Object.assign(w, { x: w0.x, y: w0.y, z: w0.z, yaw: Math.PI, mode: 'sit', on: null }); }
      const ready = C.carry && size(s) > 1 ? !!w.on : ps.some(p => near(p, w0, C.startR)); if (!ready) { if (C.foe === 'hush') about(api, s, L, dt); return; }
      if (s.arm.lamp) { api.light(s.arm.lamp[0], s.arm.lamp[1]); s.arm.lamp = null; }
      s.chase = { id, ph: 'dread', t: 0, leg: 0, prog: 0, gap: 99, heat: 0, pr: {}, h: 0, beats: {}, paused: 0, pd: {}, out: {}, tries: s.arm.tries, np: size(s), in: Object.fromEntries(list(s).filter(p => p.st !== 'away').map(p => [p.pid, p._sofa ? 2 : 1])) }; if (ps.some(p => !p._sofa)) for (const p of list(s)) if (p._sofa && p.st !== 'away') s.chase.out[p.pid] = 1; /* a phone on the sofa sits the next try out: the others are chased as many as they are */
      for (const [d] of C.lock || []) api.lock(d, 'jammed'); for (const d in C.bars) { api.closeDoor(d, true); s.doors[d].locked = 'stuck'; } if (C.shut) { api.closeDoor(C.shut); api.lock(C.shut, 'jammed'); } if (C.safe) { api.unlock(C.safe, true); api.openDoor(C.safe, true); }
      if (C.foe !== 'arms') spawn(s, C.foe, C.foe, C.hs.x === undefined ? api.anchors[C.hs] : C.hs, C.foe === 'hush' ? 'still' : 'listen'); if (C.first) s.foes[C.foe].vis = 0; api.music('dread'); return;
    }
    const c = s.chase, L = line(api, id), ps = upright(s); c.t += dt; if (c.brace) return brace(api, c, C, dt); if (C.carry) carry(api, c, C, L, dt);
    for (const p of list(s)) if (p.st === 'waking') c.out[p.pid] = 1; // sent back to bed: out of this one, and brought along at the end
    if (c.out[s.npcs.wren?.on]) delete c.out[s.npcs.wren.on]; // unless they come back for Wren
    crew(api, c);
    const f = s.foes[C.foe], beatKey = (b, i) => { if (!c.beats[i]) { c.beats[i] = 1; fire(api, b); } };
    if (c.ph === 'dread') {
      c.heat = clamp(c.t / C.dread, 0, 1) * 0.5; C.beats.forEach((b, i) => b.d !== undefined && c.t >= b.d && beatKey(b, i));
      if (f && ps.length) { const p = ps.reduce((a, b) => dist(a, f) < dist(b, f) ? a : b); f.tgt = p.pid; turn(f, yawTo(f, p), 2, dt); }
      if (C.first && f) { const F = C.first, again = c.tries > 0; // she is never something you can stand and look at
        if (!c.dark) { f.vis = !again && c.t > F.hear ? 1 : 0; if (f.vis && (c.seen || ps.some(p => sees(api, p, f, 0.75, 14)))) c.seen = (c.seen || 0) + dt; if (c.seen > F.seen || c.t > (again ? 0.9 : F.wait)) { c.dark = c.t; f.vis = 0; C.beats.forEach((b, i) => b.dark && beatKey(b, i)); } } }
      if (C.first ? c.dark && c.t - c.dark >= C.first.gone : c.t >= C.dread) { if (f) f.vis = 1; c.ph = 'run'; c.t = 0; api.music('chase'); if (f) setMode(f, 'chase'); for (const p of ps) c.pr[p.pid] = project(L, p, 0, 0, 12).m; c.h = C.foe === 'arms' ? -C.head : f ? -dist(f, L.pts[0]) : 0; }
      return;
    }
    // ---- running
    c.nx ||= {};
    for (const p of list(s)) if (p.st !== 'ok' || p.hold || c.t < 1 || Math.hypot(p.x - (p._ax ?? 1e9), p.z - (p._az ?? 0)) > 0.3) { if (p.st === 'ok' && c.t >= 1) delete p._sofa; p._afk = 0; p._ax = p.x; p._az = p.z; } else if ((p._afk += dt) > GRAB.afk) p._sofa = 1; // somebody who put the phone down can help nobody
    for (const p of list(s)) { if (c.pr[p.pid] === undefined) c.pr[p.pid] = Math.max(0, c.h); if (p.st !== 'ok') continue; const q = project(L, p, c.pr[p.pid]); if (q.off < 5) c.pr[p.pid] = q.m; }
    for (const id in c.pr) { const p = s.players[id]; let i = c.nx[id] || 1; while (p && i < L.at.length - 1 && (near(p, L.pts[i], 2.4) && c.pr[id] > L.at[i] - 4 || c.pr[id] > L.at[i] + 3)) i++; c.nx[id] = i; } // the next corner for each of them: the words, the guiding flame
    const hid = list(s).filter(p => p.st === 'hidden' && !c.out[p.pid]), run = upright(s).filter(p => !c.out[p.pid]); if (C.foe === 'arms') run.push(...hid); let lead = 0, last = 1e9; for (const p of run) { lead = Math.max(lead, c.pr[p.pid]); last = Math.min(last, c.pr[p.pid]); }
    if (f && (f.mode === 'hold' || holding(s))) { c.heat = 1; c.gap = 0.5; return; } // it has somebody, and everything waits for how that ends: grab.js
    if (!hid.length && (!run.length || run.every(p => p._afk > GRAB.afk) && list(s).some(p => p.st === 'asleep' && !c.out[p.pid]))) { c.heat = 1; api.wipe('chase'); return; } // nobody left on their feet, whether they lie here or in bed
    c.prog = Math.max(c.prog, lead / L.len); c.leg = pointAt(L, lead).i; if (last < 1e9) c.gap = Math.max(0, last - c.h); c.heat = clamp(1.05 - c.gap / 16, 0.35, 1);
    C.beats.forEach((b, i) => { if ((b.t !== undefined && c.t >= b.t) || (b.p !== undefined && c.prog >= b.p && (!b.dog || c.gap < 7 || c.prog > 0.9))) beatKey(b, i); }); // the small wolf steps in when she is close enough for it to matter
    for (const [d, , until] of C.lock || []) if (until < 90 && c.leg >= until - 1 && lead >= L.at[until] - 2 && s.doors[d]?.locked) { api.unlock(d); api.openDoor(d); }
    // the end
    const end = L.pts[L.pts.length - 1], there = p => near(p, end, 3.2) && (!C.safe || p.room === end.room), all = run.length && run.every(there) && (!C.carry || !s.npcs.wren || near(s.npcs.wren, end, 3.6));
    // everybody else is there, and it has long gone past the one who stood still (or put the phone down): do not wait for them
    const lag = run.filter(p => !there(p)); if (lag.length && lag.length < run.length && lag.every(p => c.pr[p.pid] < c.h - 3 && s.npcs.wren?.on !== p.pid)) { if ((c.lagT = (c.lagT || 0) + dt) > 4) { c.lagT = 0; for (const p of lag) c.out[p.pid] = 1; } } else c.lagT = 0;
    if (C.atEnd && lead > L.len - 3 && !s.flags[C.atEnd]) { s.flags[C.atEnd] = 1; }
    if (C.endFlag ? s.flags[C.endFlag] : C.gate ? c.gate >= 1 && all && !(c.t - c.held < HELD) : all) { C.beats.forEach((b, i) => b.end && beatKey(b, i)); return C.brace ? brace(api, c, C, 0) : finish(api); }
    const slow = of(c, C.pace) /* the same on every try: nothing gets easier because you lost (Rama, 2026-12-24) */ * (c.loose && id !== 'c1' && !(id === 'c3' && c.np === 1) ? CHASE.stung : 1); // you got away from it once, and it did not like that
    if (c.dog && f) { stroke(api, c, f, L, dt); if (c.paused > 0) return; }
    if (c.paused > 0) { c.paused -= dt; if (f && !(f._reel > 0)) setMode(f, C.foe === 'suet' ? 'stunned' : 'still'); if (C.foe !== 'arms') return; }
    // Never more than a room behind, whoever you are: out of sight it covers ground faster than you can; at your heels it is only as fast as `pace` says.
    // While somebody has a shoulder to a door it comes on slowly, looking at them. That is the worst part, and it is what gives them the time.
    const near1 = CHASE.close * slow * lerpT(of(c, CHASE.away), 1, c.t / CHASE.awayT), work = run.some(p => p.hold) || C.atEnd && s.flags[C.atEnd];
    const pace = (near1 + (CHASE.far - near1) * Math.pow(clamp((c.gap - CHASE.closeGap) / (CHASE.farGap - CHASE.closeGap), 0, 1), CHASE.bend) + clamp((c.gap - CHASE.farGap) * 0.25, 0, CHASE.rush)) * (work && c.gap < CHASE.farGap ? CHASE.savour : 1);
    if (C.foe === 'arms') return front(api, c, C, L, run, pace, dt);
    if (c.off > 0) return emerge(api, f, c, L, run.length ? run : hid, dt);
    if (seek(api, f, c, L, run, hid, pace, dt) || fumble(api, f, c, C, L, run, pace, dt)) return;
    hunt(api, f, c, C, L, run, pace, dt);
  },
  prompts(api, pid, out) {
    const s = api.state, c = s.chase, me = s.players[pid], id = c?.id || s.arm?.id, C = CHASES[id]; if (!C || !me || me.st !== 'ok') return; const w = s.npcs.wren;
    if (C.carry && w && !w.on && !me.carry && (c?.np ?? size(s)) > 1 && near(me, w, 2)) out.push({ id: 'chase:carry', x: w.x, y: w.y + 0.9, z: w.z, label: 'Carry Wren', hold: 0.6, icon: 'carry' });
    if (c) for (const d in C.bars) if (s.doors[d].locked === 'stuck') { const q = api.world.doorById[d]; if (near(me, q, 2.2)) out.push({ id: 'chase:bar:' + d, x: q.x, y: q.y + 1.3, z: q.z, label: 'Shoulder it!', hold: of(c, C.bars[d]), icon: 'brace', pri: 3 }); }
    if (c?.brace && !c.brace.in && c.brace.k < BRACE.at.length) { const q = api.world.doorById[C.safe]; if (me.room === 'guestroom') out.push({ id: 'chase:brace', x: q.x + 0.2, y: q.y + 1.35, z: q.z, r: BRACE.r, label: 'Brace the door!', hold: 99, icon: 'brace', pri: 5, p: Math.min(1, c.brace.p) }); }
    if (c && C.gate && s.flags[C.atEnd] && !(c.gate >= 1)) { const e = api.anchors.ss_lift; if (near(me, e, 2.4)) out.push({ id: 'chase:gate', x: e.x, y: e.y + 1.2, z: e.z, label: 'Pull the gate', hold: of(c, C.gate), icon: 'hold' }); }
  },
  use(api, pid, id) {
    const s = api.state, c = s.chase; if (id === 'chase:carry' && s.npcs.wren && !s.npcs.wren.on) { s.npcs.wren.on = pid; s.players[pid].carry = 'wren'; } if (id === 'chase:gate' && c) c.gate = 1;
    if (id.startsWith('chase:bar:') && c) { const d = id.slice(10); api.unlock(d, true); api.openDoor(d); api.sfx('door_burst', ...['x', 'y', 'z'].map(k => api.world.doorById[d][k])); api.shake(0.5); }
  },
  hold(api, pid, id, t) { // friends on the same door or gate make it quicker
    const s = api.state; if (!id.startsWith('chase:bar') && id !== 'chase:gate') return; const p = s.players[pid], h = list(s).filter(q => q.hold?.id === id); p.hold.t += 0.05 * (0.5 * (h.length - 1) + (h.some(q => q.char === 'dex') ? POWER.shoulder - 1 : 0)); if (id !== 'chase:gate' && Math.floor(t / 0.6) !== Math.floor((t - 0.05) / 0.6)) api.sfx('door_pound', p.x, p.y + 1, p.z);
  },
  mash(api, pid) { const B = api.state.chase?.brace; if (B && !B.in && api.state.players[pid]?.hold?.id === 'chase:brace') B.p = Math.max(0, B.p - BRACE.mash); },
  event(api, ev) { if (ev.t !== 'wipe') return; const s = api.state, id = CHASES[s.chase?.id] ? s.chase.id : s.arm?.id; if (id) { const t = s.chase ? s.chase.tries + 1 : s.arm.tries; stop(api); arm(api, id, t); } },
};

// Who is running. Somebody who joins halfway, or comes back after the line dropped and finds it has gone past them, sits this one out like a friend who
// was sent back to bed, and is brought along at the end. When somebody leaves, the ones left get a moment, and one more chance to tear loose.
function crew(api, c) {
  const s = api.state; c.in ||= Object.fromEntries(list(s).map(p => [p.pid, 1])); c.gone ||= {}; let n = 0;
  for (const p of list(s)) { if (p.st === 'away') { c.gone[p.pid] = 1; continue; } if (!c.in[p.pid]) { c.in[p.pid] = 2; c.out[p.pid] = 1; } if (c.gone[p.pid]) { delete c.gone[p.pid]; if (c.ph === 'run' && (c.pr[p.pid] ?? 0) < c.h + 3) c.out[p.pid] = 1; } if (c.in[p.pid] === 1) n++; }
  n = Math.max(1, n); if (n < c.np && c.ph === 'run') { c.loose = null; c.grabs = {}; c.paused = Math.max(c.paused || 0, 2.5); } c.np = n;
}
const of = (c, a) => a[clamp(c.np || 1, 1, a.length) - 1];
const lerpT = (a, b, t) => a + (b - a) * clamp(t, 0, 1); // four of you do not get through a door as fast as one: it is slower off the mark, and at full pace after `awayT`
function carry(api, c, C, L, dt) {
  const s = api.state, w = s.npcs.wren; if (!C.carry || !w) return;
  if (w.on) { const p = s.players[w.on]; if (!p || p.st !== 'ok' || p.carry !== 'wren') { if (p?.carry === 'wren') p.carry = null; w.on = null; w.mode = 'sit'; } else { w.x = p.x; w.y = p.y; w.z = p.z; w.yaw = p.yaw; w.mode = 'carried'; } }
  else if (c.np === 1) { const p = upright(s).find(q => !c.out[q.pid]); if (!p) return; c.w = clamp((c.w || 0) + Math.min(4.6 * dt, Math.max(0, c.pr[p.pid] - 0.9 - (c.w || 0))), 0, L.len); const q = pointAt(L, c.w); w.yaw = Math.atan2(w.x - q.x, w.z - q.z) || w.yaw; w.x = q.x; w.y = q.y; w.z = q.z; w.mode = 'limp'; }
  else if (c.ph === 'run') { if (c.w === undefined || c.wOn) c.w = project(L, w, Math.max(0, c.h), 4, 60).m; c.w = Math.min(L.len, c.w + 1.5 * dt); const q = pointAt(L, c.w); w.yaw = Math.atan2(w.x - q.x, w.z - q.z) || w.yaw; w.x = q.x; w.y = q.y; w.z = q.z; w.mode = 'limp'; } // put down: she hobbles on by herself
  c.wOn = !!w.on;
}
// Hiding in the middle of a chase: it comes closer while it can hear you breathe, and opens the door (listen.js). Hold your breath and it goes back the way it came for a while.
// It costs more breath every time: in a place it knows, and each time it has been fooled in this chase.
function seek(api, f, c, L, run, hid, pace, dt) {
  const s = api.state, open = hid.filter(p => canCatch(api, p) && !inLamp(s, p)); if (c.fool > 0 && f.mode !== 'grab') { // fooled: she goes back the way she came for a moment
    c.fool -= dt; trail(f, api.t); if (!run.some(q => dist(q, f) < 3)) { const q = pointAt(L, Math.max(0, c.back - 9)); f.tgt = null; setMode(f, go(api, f, q, pace * 0.5, dt) === 'there' ? 'listen' : f.kind === 'suet' ? 'walk' : 'glide'); const m = project(L, f, Math.max(0, c.h), 12, 4); if (m.off < 3) c.h = m.m; c.gap = 12; c.heat = 0.5; return true; } c.fool = 0; }
  const den = f.mode === 'grab' ? null : hid.filter(inGap).sort((a, b) => dist(a, f) - dist(b, f))[0]; // a gap: she looks in, covers her face and counts, and goes back the way she came. Suet only sniffs at it
  if (den && (!run.length || dist(den, f) < 6 && Math.abs(den.y - f.y) < 2 && run.every(q => dist(q, f) > dist(den, f) + 1)) && !(c.gaps?.[den.pid] > api.t)) {
    const m = mouthOf(api.anchors[den.hide], POWER.stand); trail(f, api.t); c.gap = dist(den, f); c.heat = clamp(1.05 - c.gap / 16, 0.35, 1);
    if (!c.den && dist(f, m) > 0.35) { if (go(api, f, { ...m, y: f.y }, pace * 0.8, dt) !== 'stuck') { setMode(f, 'chase'); return true; } }
    if (!c.den) { c.den = 0.001; f._gap = den.hide; setMode(f, f.kind === 'hush' ? 'peer' : 'listen'); f.kind === 'hush' ? atGap(api, f, den.pid) : api.sfx('suet_sniff', f.x, f.y + 1.8, f.z); }
    c.den += dt; turn(f, yawTo(f, den), 6, dt); if (f.kind === 'hush' && c.den > POWER.peer) setMode(f, 'count');
    if (c.den > POWER.peer + 1.5) { c.den = 0; (c.gaps ||= {})[den.pid] = api.t + 14; c.fool = 6; c.back = c.h; api.sfx(f.kind === 'hush' ? 'hush_leave' : 'suet_grunt', f.x, f.y, f.z); }
    return true;
  }
  c.den = 0;
  if (!open.length || f.mode === 'grab') { if (f.ear) stopEar(f); return false; }
  const p = open.reduce((a, b) => dist(b, f) < dist(a, f) ? b : a), rest = run.reduce((m, q) => Math.min(m, dist(q, f)), 99); if (run.length && (dist(p, f) > 6 || Math.abs(p.y - f.y) > 2 || rest < dist(p, f) - 1)) { if (f.ear) stopEar(f); return false; }
  trail(f, api.t); f.tgt = p.pid; c.gap = dist(p, f); c.heat = clamp(1.05 - c.gap / 16, 0.35, 1);
  if (!atHide(f, p) && f.ear !== p.pid) { const r = go(api, f, p, pace * 0.8, dt); if (r === 'stuck') { c.stuckT = (c.stuckT || 0) + dt; if (c.stuckT > 5) { c.stuckT = 0; caught(api, f, p, f.kind); } } setMode(f, r === 'door' ? (f.kind === 'suet' ? 'bash' : 'reach') : 'chase'); }
  else { const N = c.fooled ||= {}, r = listenAt(api, f, p, dt, N[p.pid] || 0); if (r === 'taken') caught(api, f, p, f.kind); else if (r === 'fooled') { N[p.pid] = (N[p.pid] || 0) + 1; c.fool = 6; c.back = c.h; } }
  const q = project(L, f, Math.max(0, c.h), 6, 40); if (q.off < 4) c.h = q.m; return true;
}
// The smallest wolf in the house gets between them. She stops. She puts one finger on his head. She could have had them all.
function stroke(api, c, f, L, dt) {
  const s = api.state, D = c.dog; D.t += dt; const d = s.npcs.roadie ||= { kind: 'roadie', mode: 'idle' };
  if (!D.at) { const far = pointAt(L, c.h + 7), y = yawTo(f, far); D.at = { x: f.x - Math.sin(y) * 1.12, z: f.z - Math.cos(y) * 1.12 }; Object.assign(d, { on: null, after: null, vis: 1, x: far.x, y: far.y ?? f.y, z: far.z }); s.flags.pet_busy = 'roadie'; api.sfx('tiny_howl', d.x, f.y + 0.3, d.z); }
  c.paused -= dt; turn(f, yawTo(f, D.at), 5, dt); d.y = f.y; const to = dist(d, D.at), T = D.t;
  if (to > 0.05) { const m = Math.min(to, 8 * dt); d.yaw = yawTo(d, D.at); d.x += (D.at.x - d.x) / to * m; d.z += (D.at.z - d.z) / to * m; d.mode = 'charge'; } else { d.yaw = yawTo(d, f); d.mode = T < 2 ? 'growl' : 'sit'; d.look = { x: f.x, y: f.y + 1, z: f.z }; }
  setMode(f, T > 1.1 && c.paused > 0.55 ? 'stroke' : 'still'); if (T > 2.1 && !D.said) { D.said = 1; api.say('c3_wren_dog', { who: 'wren' }); api.sfx('hush_hum', f.x, f.y + 1, f.z); }
  if (c.paused <= 0) { c.dog = null; petFree(s); }
}
/** how long it has got nowhere at all, and nobody has got away from it either. Somebody stands where it cannot come: in a lamp, behind the furniture, far off the way */
function standing(c, f, dt) { const o = c.stood; if (!o || Math.hypot(f.x - o.x, f.z - o.z) > 0.6 || Math.abs(f.y - o.y) > 1) c.stood = { x: f.x, y: f.y, z: f.z, t: 0 }; else o.t += dt; return c.stood.t; }
const STOOD = { off: 2, lamp: 6, last: 9 }; // it leaves the way to come for you; it has had enough of your lamp; it gets you all the same
// She has put one of them down. She is not there any more, and for as long as that lasts a friend can get to them. Then she is, behind whoever is closest,
// far enough off that somebody quick is just done in time.
function vanish(api, f, c) { c.off = GRAB.gone; f.vis = 0; f.tgt = null; f._rch = null; f._path = null; c.astray = 0; c.stood = null; api.sfx('hush_leave', f.x, f.y + 1, f.z); api.music('silence'); }
function emerge(api, f, c, L, ps, dt) {
  const s = api.state; c.gap = 14; c.heat = 0.55; if ((c.off -= dt) > 0) return; const p = [...ps].sort((a, b) => dist(a, f) + Math.abs(a.y - f.y) * 2 - dist(b, f) - Math.abs(b.y - f.y) * 2)[0]; if (!p) { c.off = 0.1; return; }
  const m = c.pr[p.pid], spots = [m - GRAB.off, m - GRAB.off - 3, m + GRAB.off + 1, m - GRAB.off + 3, m - 7].filter(q => q > 0 && q < L.len).map(q => [q, pointAt(L, q)]), out = q => ps.every(o => dist(o, q) > 6.5 && (Math.abs(o.y - q.y) > 2 || !clear(api, o, q, 1.5, 1.8))), [h, q] = spots.find(([, q]) => out(q)) || spots.find(([, q]) => ps.every(o => dist(o, q) > 6.5)) || spots[0] || [0, L.pts[0]];
  c.off = 0; c.h = h; Object.assign(f, { x: q.x, y: q.y, z: q.z, vis: 1, tgt: p.pid }); f.yaw = yawTo(f, p); setMode(f, 'chase'); api.music('chase'); api.sfx('hush_glide', f.x, f.y + 1, f.z);
}
// Somebody's hands are on a door that will not open. It has time. It comes up behind them slowly, stops, and tilts its head; and only when it has seen enough does it reach out.
function fumble(api, f, c, C, L, run, pace, dt) {
  const s = api.state, end = L.pts[L.pts.length - 1], doors = Object.keys(C.bars || {}).filter(d => s.doors[d].locked === 'stuck').map(d => [d, api.world.doorById[d]]); if (C.endFlag && s.flags[C.atEnd] && !s.flags[C.endFlag]) doors.push(['end', end]);
  const at = doors.find(([, q]) => run.some(p => near(p, q, 2.8))); if (!at || run.some(p => !near(p, at[1], 6)) || f.mode === 'grab') return false; const M = c.fum ||= {}, left = of(c, at[0] === 'end' ? CHASE.fumbleEnd : CHASE.fumble) - (M[at[0]] || 0), p = run.reduce((a, b) => dist(b, f) < dist(a, f) ? b : a); if (left <= 0 || dist(p, f) > CHASE.arm + 0.4 || Math.abs(p.y - f.y) > 1.5) return false;
  M[at[0]] = (M[at[0]] || 0) + dt; trail(f, api.t); f.tgt = p.pid; f._rch = null; c.stood = null; c.gap = dist(p, f); c.heat = 1; setMode(f, f.kind === 'suet' ? 'idle' : 'still'); turn(f, yawTo(f, p), 3, dt); return true;
}
function hunt(api, f, c, C, L, run, pace, dt) {
  const s = api.state; trail(f, api.t); if (C.foe === 'hush') { const open = run.filter(p => !inLamp(s, p)); if (open.length) run = open; else if (run.some(p => dist(p, f) < 4)) { setMode(f, 'still'); turn(f, yawTo(f, run[0]), 3, dt); if (standing(c, f, dt) > STOOD.lamp) { c.stood = null; c.fool = 6; c.back = Math.max(0, c.h); api.sfx('hush_leave', f.x, f.y, f.z); } return; } } if (f.mode === 'grab') { if (f.modeT < 1.5) return; setMode(f, 'chase'); if (c.close && C.foe === 'hush') return vanish(api, f, c); }
  for (const [i, sec, fx] of C.pause || []) if (!c.pd[i] && c.h >= L.at[i] - 0.5) { c.pd[i] = 1; c.paused = sec; api.emit({ t: 'fx', k: 'crash', x: f.x, y: f.y, z: f.z }); api.sfx(fx, f.x, f.y + 1, f.z); api.shake(0.4); return; }
  if (C.vault && !c.pd.v && c.vaulted && near(f, api.anchors[C.vault], 1.6)) { c.pd.v = 1; c.paused = 1.2; return; }
  if (C.vault && run.some(p => p.anim === 'vault' && near(p, api.anchors[C.vault], 2))) c.vaulted = 1;
  // light stalls the Hush, once in a while
  if (C.foe === 'hush') { c.lit = Math.max(0, (c.lit || 0) - dt); if (!c.lit && run.some(p => p.torch && dist(p, f) < HUSH.lightR && Math.abs(wrap(yawTo(p, f) - p.yaw)) < HUSH.lightCone && clear(api, p, f, 1.5, 1.8))) { c.lit = HUSH.stallCd; c.paused = 1.2; api.sfx('hush_flinch', f.x, f.y + 2, f.z); return; } }
  const got = tryReach(api, f, run, HUSH.reach, HUSH.reachT, dt); if (got) { caught(api, f, got, C.foe); return; }
  // close and in plain view: straight at them. Otherwise run the line.
  // It has just put somebody down: now it wants whoever is closest, whatever their habits, and it turns round for whoever comes back for them.
  if (c.close && (c.closeT = (c.closeT || 0) + dt) > GRAB.after) { c.close = null; c.closeT = 0; } const want = p => dist(p, f) + Math.abs(p.y - f.y) * 2 - (c.close ? 0 : taste(s, p));
  const prey = run.reduce((a, p) => !a || want(p) < want(a) ? p : a, null), back = prey && c.h > 0 && c.pr[prey.pid] < c.h - 3 && dist(prey, f) < GRAB.turn && Math.abs(prey.y - f.y) < 2;
  f.tgt = prey?.pid || null; let r; const idle = standing(c, f, dt), open = prey && Math.abs(prey.y - f.y) < 1 && dist(prey, f) < 4.5 && clear(api, f, prey, 1, 1);
  if (prey && idle > STOOD.last) { c.stood = null; c.astray = 0; caught(api, f, prey, C.foe); return; }
  if (prey && (idle > STOOD.off || back) && !open) c.astray = 1; if (c.astray && (!prey || open || c.pr[prey.pid] > c.h + 3)) c.astray = 0;
  if (c.astray) { const was = c.stood, g = go(api, f, prey, pace, dt); if (g === 'stuck') c.stood = was; r = { door: g === 'door' ? f._door : null }; const q = project(L, f, Math.max(0, c.h), 12, 8); if (q.off < 2) c.h = back ? q.m : Math.max(c.h, q.m); } // they left the way, and stand somewhere else. So does it
  else if (open) { if (dist(prey, f) > 0.55) r = stepTo(api, f, prey, Math.min(pace * dt, dist(prey, f) - 0.5), dt); const q = project(L, f, Math.max(0, c.h), 3, 8); if (q.off < 3) c.h = Math.max(c.h, q.m); }
  else { if (c.h < 0) { const q = L.pts[0]; r = stepTo(api, f, q, pace * dt, dt); if (!r.door) c.h = Math.min(0, -dist(f, q)); if (dist(f, q) < 0.2) c.h = 0.01; }
    else { const cap = Math.max(...run.map(p => c.pr[p.pid]), c.h), q = pointAt(L, Math.min(cap, c.h + 0.9)); r = stepTo(api, f, q, pace * dt, dt); if (!r.door && dist(f, pointAt(L, c.h)) < 1.6) c.h = Math.min(cap, c.h + pace * dt); } }
  setMode(f, r?.door ? (f.kind === 'suet' ? 'bash' : 'reach') : f._rch ? 'reach' : 'chase');
}
// The House Folds: a collapse front instead of a body, and brass arms that burst out ahead of it.
// The end of the last chase. Everyone is through, and She steps in behind you, her back to the brass, a hand on each wall. It gets no further than her.
const SHH = 1.8, HELD = 4.9; // the lift waits until she has said both
function holdBack(api, c, L) {
  const s = api.state, q = pointAt(L, L.len - 4.2); c.held = c.t; dropAll(s, 'arm_');
  spawn(s, 'bar_hush', 'hush', q, 'bar', { yaw: 0, soft: 1 }); [[-0.75, 2.1], [0.8, 2.5], [0.1, 3.6]].forEach(([x, m], i) => { const a = pointAt(L, L.len - 4.2 - m); spawn(s, 'bar_arm' + i, 'arm', { x: a.x + x, y: a.y, z: a.z }, 'rise', { yaw: 0 }); });
  api.sfx('brass_burst', q.x, q.y + 1, q.z); api.shake(0.4); api.say('c4_odette_shh', { who: 'odette', now: 1 }); // the same breath as on the balcony, and now it is plain who it was for
}
function front(api, c, C, L, run, pace, dt) {
  const s = api.state; if (c.gate === undefined && s.flags[C.atEnd]) c.gate = 0;
  const bar = Object.keys(C.bars).find(d => s.doors[d].locked === 'stuck' && run.some(p => near(p, api.world.doorById[d], 2.8))), M = c.fum ||= {}, wait = bar && Math.min(...run.map(p => c.pr[p.pid])) - c.h < CHASE.arm && (M[bar] || 0) < of(c, CHASE.fumble); if (wait) M[bar] = (M[bar] || 0) + dt; // the floor holds a moment at your heels while your shoulder is on a door
  const stop = L.len - 4.5; c.h = Math.min(stop, c.h + pace * dt * (c.paused > 0 || wait ? 0 : 1)); const q = pointAt(L, Math.max(0, c.h));
  s.foes.arms = { kind: 'arms', x: q.x, y: q.y, z: q.z, yaw: 0, mode: 'sweep', modeT: c.t, tgt: null, vis: 0, front: +c.h.toFixed(2) };
  for (const p of run) if (c.pr[p.pid] < c.h - 0.4 && c.h < stop) { caught(api, null, p, 'arms'); if (s.chase !== c) return; }
  if (c.gate !== undefined && c.held === undefined && run.every(p => c.pr[p.pid] > L.len - 4)) holdBack(api, c, L); if (c.held !== undefined) { if (!c.go && c.t - c.held > SHH) { c.go = 1; api.say('c4_odette_go', { who: 'odette', now: 1 }); } return; }
  c.armCd = (c.armCd ?? 1.2) - dt; if (c.armCd <= 0 && !bar && run.length && c.h < stop - 6) { // one arm at a time, 4 to 6 m ahead of someone, off to one side
    c.armCd = 1.5 + api.rng(); const p = run[Math.floor(api.rng() * run.length)], m = c.pr[p.pid] + 4 + api.rng() * 2, a = pointAt(L, m), b = pointAt(L, m + 0.5), yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z)), side = api.rng() < 0.5 ? 1 : -1; c.arms = (c.arms || 0) + 1;
    spawn(s, 'arm_' + c.arms % 5, 'arm', { x: a.x + Math.cos(yaw) * side * 1.1, y: a.y, z: a.z - Math.sin(yaw) * side * 1.1 }, 'rise', { yaw: yaw + side * Math.PI / 2 }); api.emit({ t: 'fx', k: 'burst_floor', x: a.x, y: a.y, z: a.z }); api.sfx('brass_burst', a.x, a.y, a.z); }
  if (!c.near && few(s) && !bar && run.length && Math.max(...run.map(p => c.pr[p.pid])) > L.len * 0.42) { const p = run.reduce((a, b) => c.pr[b.pid] < c.pr[a.pid] ? b : a), m = c.pr[p.pid] + 2.9, a = pointAt(L, m), b = pointAt(L, m + 0.5), yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z)); if (m < stop) { c.near = 1; // one comes up right beside the last of them, and its fingers shut on nothing
    spawn(s, 'arm_near', 'arm', { x: a.x + Math.cos(yaw) * 1.1, y: a.y, z: a.z - Math.sin(yaw) * 1.1 }, 'rise', { yaw: yaw + Math.PI / 2, _hit: 1, _near: p.pid }); api.emit({ t: 'fx', k: 'burst_floor', x: a.x, y: a.y, z: a.z }); api.sfx('brass_burst', a.x, a.y, a.z); } }
  for (const [id, a] of Object.entries(s.foes)) if (id.startsWith('arm_')) { if (a._near && a.mode === 'slam' && a.modeT > 0.1) { const p = s.players[a._near]; a._near = null; if (p?.st === 'ok') { nearly(api, a, p, 'arms'); api.shake(0.35); } } if (a.mode === 'rise' && a.modeT > 0.6) { setMode(a, 'slam'); } else if (a.mode === 'slam' && a.modeT > 0.35 && !a._hit) { a._hit = 1; api.shake(0.35); const hx = a.x - Math.sin(a.yaw) * 1.2, hz = a.z - Math.cos(a.yaw) * 1.2; for (const p of run) if (Math.abs(p.y - a.y) < 1 && Math.hypot(p.x - hx, p.z - hz) < 0.8) { knock(api, p, a, 3.5, 2, 0.5); api.emit({ t: 'scare', k: 'hit', to: p.pid, x: a.x, y: a.y, z: a.z }); } } else if (a.mode === 'slam' && a.modeT > 1.4) setMode(a, 'retract'); else if (a.mode === 'retract' && a.modeT > 0.8) delete s.foes[id]; }
  for (const [i, g] of C.gaps.entries()) { const gp = { x: g[0], y: g[1], z: g[2] }; for (const p of run) if (Math.abs(p.z - gp.z) < 0.55 && Math.abs(p.x - gp.x) < 2 && p.y - gp.y < 0.22 && p.y > gp.y - 0.6 && !(c.pd['g' + i + p.pid] > api.t)) { c.pd['g' + i + p.pid] = api.t + 2; knock(api, p, { x: p.x, z: gp.z - Math.sign(p.z - gp.z || 1) }, 2, 2.5, 0.7); api.sfx('board_snap', p.x, p.y, p.z); } }
}
