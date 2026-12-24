// Shared helpers for hunters. Pure over the plain-JSON state. Keys starting with _ are host bookkeeping: still JSON (a new host
// needs them) but never drawn.
import { GRAB } from '../../shared/foes.js'; import { grab } from './grab.js';
import { DOORS, NIGHTLIGHTS } from '../../shared/mapdata.js';
import { inGap } from '../../shared/powers.js';
import { EARS, NOTICE, ONCE, spare, rate, creepRate, listens } from '../../shared/hearing.js';
import { SCRIPT } from '../../shared/script.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const near = (a, b, r) => Math.abs(a.y - b.y) < 1.8 && dist(a, b) < r;
export const wrap = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
export const yawTo = (a, b) => Math.atan2(a.x - b.x, a.z - b.z); // forward = (-sin yaw, -cos yaw)
export const turn = (f, yaw, rate, dt) => { f.yaw = wrap(f.yaw + clamp(wrap(yaw - f.yaw), -rate * dt, rate * dt)); };
export const pt = a => ({ x: a[0], y: a[1], z: a[2] });

export const ids = s => Object.keys(s.players);
export const list = s => ids(s).map(pid => { const p = s.players[pid]; if (p.pid !== pid) p.pid = pid; return p; });
export const upright = s => list(s).filter(p => p.st === 'ok');
export const awake = s => list(s).filter(p => p.st === 'ok' || p.st === 'hidden');
/** AFTER IT, QUIET. For this long after a fight or a chase is over nothing new begins: no footstep, no shape, no Hush. They have earned it, and the next fright is worth more for it. */
export const RELIEF = 20; export const relief = s => Math.max(0, (s._rel || 0) - s.t);
export const size = s => clamp(list(s).filter(p => p.st !== 'away').length, 1, 4);
export const by = (s, arr) => arr[size(s) - 1];
export const nearest = (f, ps) => { let b = null, bd = 1e9; for (const p of ps) { const d = dist(f, p) + Math.abs(f.y - p.y) * 2.5; if (d < bd) { bd = d; b = p; } } return b; };
export const roomOf = (api, o) => api.world.roomAt(o.x, o.y + 0.3, o.z);

// Doors: what a foe may walk through (it opens anything not locked), and what light and sight pass through right now.
export const passable = s => id => !s.doors[id]?.locked; // foes deal with any door that is not locked
export const clear = (api, a, b, ha = 1.6, hb = 1.2) => api.world.ray(a.x, a.y + ha, a.z, b.x, b.y + hb, b.z, api.state, { low: false }) >= 0.99;
/** did this hidden player make any sound this tick: out of breath, or (voice mode) a real one */
export const heardIn = (api, p) => api.noises.some(n => n.pid === p.pid && n.r > 0);
export const canCatch = (api, p) => (p.st === 'ok' || p.st === 'hidden' && !inGap(p)) && !(p.safe > api.t); // nobody is ever caught inside one of Ivy's gaps

export function setMode(f, mode) { if (f.mode !== mode) { f.mode = mode; f.modeT = 0; } }
export function spawn(s, id, kind, at, mode = 'idle', extra) { return s.foes[id] = { kind, x: at.x, y: at.y, z: at.z, yaw: (at.ry || 0) * Math.PI / 180, mode, modeT: 0, tgt: null, vis: 1, ...extra }; }
export const drop = (s, ...idsToDrop) => { for (const id of idsToDrop) delete s.foes[id]; };
export const dropAll = (s, prefix) => { for (const id of Object.keys(s.foes)) if (id.startsWith(prefix)) delete s.foes[id]; };
// Night-lights are safe ground once they are lit, and they are lit in order as checkpoints are reached.
export const lampOn = (s, n) => NIGHTLIGHTS.indexOf(n) <= NIGHTLIGHTS.findIndex(q => q.id === s.cp);
export const inLamp = (s, o, pad = 0) => NIGHTLIGHTS.find(n => lampOn(s, n) && near(o, n, n.r + pad));

export function lit(api, p, o, half, range, h = 1.4) { // is player p aiming a lit torch at o
  if (p.st !== 'ok' || !p.torch) return false; const d = dist(p, o); if (d > range || Math.abs(o.y - p.y) > 3) return false;
  return Math.abs(wrap(yawTo(p, o) - p.yaw)) < half + Math.atan2(0.35, Math.max(d, 0.6)) && clear(api, p, o, 1.5, h);
}
export function sees(api, p, o, half, range) { // is o on player p's screen, near the middle, with a clear line
  if (p.st !== 'ok') return false; const d = dist(p, o); if (d > range || Math.abs(o.y - p.y) > 3) return false;
  return Math.abs(wrap(yawTo(p, o) - p.yaw)) < half + Math.atan2(0.3, Math.max(d, 0.6)) && clear(api, p, o, 1.5, 1.3);
}
export const cast = (api, f, len = 14) => { const x = f.x - Math.sin(f.yaw) * len, z = f.z - Math.cos(f.yaw) * len; return len * clamp(api.world.ray(f.x, f.y + 0.9, f.z, x, f.y + 0.9, z, api.state, { low: false }), 0, 1); };

function doorAhead(api, f, nx, nz) {
  for (const d of DOORS) { if (Math.abs(d.y - f.y) > 1.6 || !api.world.doorBlocks(api.state, d.id)) continue;
    const ax = d.axis === 'x', side = ax ? Math.abs(nx - d.x) : Math.abs(nz - d.z), a = ax ? f.z - d.z : f.x - d.x, b = ax ? nz - d.z : nx - d.x;
    if (side < d.w / 2 + 0.35 && (Math.abs(b) < 0.7 && Math.abs(b) <= Math.abs(a) || a * b < 0)) return d; }
  return null;
}
// Walk toward `to`. Returns 'door' while a closed door is being forced, 'there' on arrival, 'stuck' if there is no way, else 'go'.
export function go(api, f, to, speed, dt, o = {}) {
  const s = api.state; f._rp = (f._rp ?? 0) - dt;
  const moved = !f._to || Math.hypot(f._to.x - to.x, f._to.z - to.z) > 0.5 || Math.abs(f._to.y - to.y) > 1;
  if (!f._path || (f._rp <= 0 && moved) || f._rp < -3) {
    const p = api.world.path({ x: f.x, y: f.y, z: f.z }, { x: to.x, y: to.y, z: to.z }, s, { through: passable(s), ...o.path });
    f._path = p && p.length ? p.map(q => ({ x: q.x, y: q.y, z: q.z })) : null; f._pi = 0; f._rp = o.every || 0.35; f._to = { x: to.x, y: to.y, z: to.z };
    if (!f._path) return 'stuck';
  }
  let left = speed * dt;
  while (left > 1e-5) {
    const q = f._path[f._pi]; if (!q) return 'there';
    if (dist(q, f) < 0.06) { f._pi++; continue; }
    const r = stepTo(api, f, q, left, dt, o); if (r.door) return 'door'; left -= r.m;
  }
  return f._path[f._pi] ? 'go' : 'there';
}
// Move straight at q by at most `left` metres, stopping to break doors.
export function stepTo(api, f, q, left, dt, o = {}) {
  const dx = q.x - f.x, dz = q.z - f.z, d = Math.hypot(dx, dz); if (d < 1e-4) { f.y = q.y; return { m: left }; }
  const m = Math.min(left, d), nx = f.x + dx / d * m, nz = f.z + dz / d * m, door = o.ghost ? null : doorAhead(api, f, nx, nz);
  turn(f, Math.atan2(-dx, -dz), o.turn || 9, dt);
  if (door) { f._door = door.id; if (api.pound(door.id, dt)) { f._door = null; f._burst = 0.35; } return { door: door.id, m: 0 }; }
  f._door = null; f.x = nx; f.z = nz; const g = api.world.groundAt(nx, f.y + 0.6, nz);
  if (Number.isFinite(g) && Math.abs(g - f.y) < 1.2) f.y = g; else f.y += clamp(q.y - f.y, -m, m);
  return { m };
}
// One shove the client applies to its own body.
export function knock(api, p, from, power, up = 2, stun = 0.4) { const d = Math.max(0.15, dist(from, p)); api.emit({ t: 'knock', to: p.pid, vx: (p.x - from.x) / d * power, vz: (p.z - from.z) / d * power, vy: up, stun }); }

// The loudest thing f can hear this tick, or null. Noise radii are metres; walls are ignored on purpose (the house carries sound).
export function hear(api, f, gain = 1, pick) {
  let b = null, bs = 0;
  const add = (n, r) => { const v = r * gain - Math.hypot(n.x - f.x, n.z - f.z) - Math.abs(n.y - f.y) * 1.5; if (v > bs && (!pick || pick(n))) { bs = v; b = { x: n.x, y: n.y, z: n.z, pid: n.pid || null, v }; } };
  for (const n of api.noises) add(n, n.r); // players' own noise is already in this list
  return b;
}
/** This player has been heard, by the foe's kind, or by the 'house' when it only brings her back. Their screen shows it (ui/ear.js). */
export function heardYou(api, k, pid) { const p = api.state.players[pid]; if (p && !(p.heard?.k === k && api.t - p.heard.t < 2)) p.heard = { k, t: api.t }; }
/** SUSPICION (shared/hearing.js). Call once a step while f is listening. Returns { heard, notice }: heard = where the sound is that has gone on too long or was too loud, as hear() gives it;
 *  notice = the player it has begun to listen for, or null. The numbers live on f.sus and drain by themselves. keep: how suspicious it stays of somebody after it has acted on them. */
export function suspect(api, f, dt, { keep = 1 } = {}) {
  const s = api.state, E = EARS[f.kind], S = f.sus ||= {}, add = {}; let heard = null, notice = null;
  for (const n of api.noises) { const p = n.pid && s.players[n.pid]; if (p) { const r = rate(f.kind, f, n, n.r, listens(s, f, p)); if (r) add[n.pid] = (add[n.pid] || 0) + r * (n.going ? dt : ONCE); } else { const v = spare(f, n, n.r, E.gain); if (v > 0 && !(heard?.v > v)) heard = { x: n.x, y: n.y, z: n.z, pid: null, v }; } } // a sound that is nobody's is simply heard
  if (E.creep) for (const p of upright(s)) if (!add[p.pid] && p.sneak && p.anim === 'sneak' && listens(s, f, p)) { const r = creepRate(f.kind, f, p); if (r) add[p.pid] = r * dt; }
  for (const pid of new Set([...Object.keys(S), ...Object.keys(add)])) {
    const v = clamp((S[pid] || 0) + (add[pid] || -dt / E.calm), 0, 1), p = s.players[pid]; if (!p || v <= 0) { delete S[pid]; continue; } S[pid] = Math.round(v * 1000) / 1000;
    if (v >= 1 && add[pid]) { const q = { x: p.x, y: p.y, z: p.z, pid, v: 20 - dist(f, p) }; if (!(heard?.v > q.v)) heard = q; } else if (v >= NOTICE && (!notice || v > S[notice.pid])) notice = p.pid ? p : { ...p, pid };
  }
  if (heard?.pid) { heardYou(api, f.kind, heard.pid); S[heard.pid] = keep; } return { heard, notice };
}
// Foes react to gags: one pause per gag. Returns true while pausing.
export function gagged(api, f, dt, kinds) {
  const g = api.state.flags.gag; if (g && f._gag !== g.t && api.t - g.t < 1.5 && kinds.includes(g.k) && near(f, g, 14)) { f._gag = g.t; f._gagT = 2.2; }
  if (f._gagT > 0) { f._gagT -= dt; return true; } return false;
}

// Catch rule. A reach takes `reachT`; it lands only if the runner's latest pose is close to where the hunter was a moment ago
// (their latency), with a clear line both when it starts and when it ends.
export function trail(f, t) { (f._tr ||= []).push([t, f.x, f.y, f.z]); while (f._tr.length > 12) f._tr.shift(); }
export function rewound(f, p, t) { const lag = Math.min(0.3, (p.rtt || 0) / 2000 + 0.12); let b = null; for (const q of f._tr || []) if (q[0] <= t - lag) b = q; return b ? { x: b[1], y: b[2], z: b[3] } : f; }
export function tryReach(api, f, ps, reach, reachT, dt) { // returns the caught player or null; f._rch holds the attempt
  if (f._rch) { const p = api.state.players[f._rch.pid]; f._rch.t += dt; if (!p || p.st !== 'ok') { f._rch = null; return null; }
    if (f._rch.t < reachT) return null; f._rch = null; f._rcd = 0.7; const h = rewound(f, p, api.t); return Math.abs(h.y - p.y) < 1.6 && dist(h, p) < reach + 0.15 && clear(api, f, p, 1.3, 1) ? p : null; }
  if ((f._rcd = Math.max(0, (f._rcd || 0) - dt)) > 0) return null;
  for (const p of ps) if (p.st === 'ok' && canCatch(api, p) && Math.abs(p.y - f.y) < 1.4 && dist(f, p) < reach + 0.35 && clear(api, f, p, 1.3, 1)) { f._rch = { pid: p.pid, t: 0 }; return null; }
  return null;
}
// EVERY FOE TEACHES FIRST. Before anybody in this house can take you there is one safe beat that shows how it works (docs/FOES.md, First lessons).
// The foe plays the beat itself at the start of its first scene and sets flags.lesson_<id>, so a chapter jump can never leave it out. Until then it can only throw you.
const NEED = { suet: 'suet', nettle: 'nettle', thorne: 'thorne', latch: 'latch', longhand: 'longhand' };
export const knows = (s, id) => !!s.flags['lesson_' + id];
export const learn = (s, id) => { s.flags['lesson_' + id] = 1; };
/** A teaching line: once a night, and only if it has been written. */
export function teach(api, id, who, sec = 0) { const T = api.state.taught ||= {}; if (T[id] || !SCRIPT[id]) return false; T[id] = 1; later(api, sec, id, who); return true; }
// A SECOND CHANCE. With one or two of you there is nobody to come and wake you, so once in every chase, hunt or fight one of you tears loose:
// the hand closes, the face is there, and then you are out of it and running, and whatever had you needs a moment. The next time it keeps whoever it has.
// Not where hands take you from behind (GRAB.who, in a chase): there it is the grab instead.
const SMALL = 2, LOOSE = 2.4, TUCK_S = 6.4;
export function tearLoose(api, f, p, kind) {
  const s = api.state, C = s.chase || s.boss; if (!C || Math.min(C.n0 ?? 4, size(s)) > SMALL || p.st !== 'ok' || kind === 'longhand') return false; if (C.loose && !(C.id === 'c5' && size(s) === 2 && C.loose !== p.pid && !C.loose2)) return false; if (C.loose) C.loose2 = 1; else C.loose = p.pid; // in the maze a pair has one each: there is no last door to run for
  api.emit({ t: 'scare', k: 'catch_' + kind, slip: 0.62, to: p.pid, x: p.x, y: p.y, z: p.z }); p.safe = api.t + LOOSE + 0.6; const q = f && dist(f, p) > 0.05 ? f : { x: p.x + Math.sin(p.yaw) * -1, z: p.z + Math.cos(p.yaw) * -1 }; knock(api, p, q, 4.5, 2, 0.2); api.stat(p.pid, 'loose', 1);
  if (f) { f._rch = null; f._tap = null; f._gagT = LOOSE; f._wait = Math.max(f._wait || 0, LOOSE); setMode(f, 'still'); } if (s.boss?.id === 'latch') s.boss.stop = LOOSE; if (s.chase) { s.chase.paused = Math.max(s.chase.paused || 0, LOOSE); if (kind === 'arms') s.chase.h = Math.max(0, s.chase.h - 5); }
  return true;
}
// Everyone's way of being caught goes through here: play it, then hand the body to the lead's down rules.
export function caught(api, f, p, kind) {
  if (!canCatch(api, p)) return; if (NEED[kind] && !knows(api.state, NEED[kind]) && !api.state.chase) { // a chase shows itself first: that is what its dread is for
    if (f) blow(api, p, f, kind, 5, 2); return; }
  if (grab(api, f, p, kind) || !(api.state.chase && !api.state.boss && GRAB.who.includes(kind)) && tearLoose(api, f, p, kind)) return true;
  return taken(api, f, p, kind);
}
/** It has you, and that is that. */
export function taken(api, f, p, kind) {
  const tuck = kind === 'hush' && !p.tucked; if (tuck) { p.tucked = 1; p.tuck = TUCK_S; } // the first time, they see what it was for (render/scares/tuck.js): everything after it waits that much longer
  api.emit({ t: 'scare', k: 'catch_' + kind, to: p.pid, x: p.x, y: p.y, z: p.z, ...(tuck ? { tuck: 1 } : {}) });
  if (f) { setMode(f, 'grab'); f.modeT = 0; f.tgt = p.pid; f._rch = null; }
  if (kind === 'hush' && (api.state.flags.hush_catches = (api.state.flags.hush_catches || 0) + 1) === 2) later(api, 8, 'clue_ankle');
  api.down(p.pid, kind);
}
// A blow throws you; the second one inside 14 s puts you down.
/** NEARLY. One or two players are seldom caught late in the night, and then nothing is frightening. So once in every round it comes within a hand's breadth of one of them, and it costs nothing. */
export const few = s => Math.min((s.chase || s.boss)?.n0 ?? 4, size(s)) <= SMALL;
export function nearly(api, from, p, kind) { api.emit({ t: 'scare', k: 'near_miss', by: kind, near: 1, to: p.pid, x: from.x, y: (from.y ?? p.y) + 1.2, z: from.z }); api.stat(p.pid, 'near', 1); }
/** a spot this far ahead of somebody, the way they are facing: where it lands, they were about to be */
export const ahead = (p, d) => ({ x: p.x - Math.sin(p.yaw) * d, z: p.z - Math.cos(p.yaw) * d });
export function blow(api, p, from, kind, power = 7, soft = 0) { // soft 1: it hurts but never finishes anyone; soft 2: it only throws
  const s = api.state, h = (s.hurt ||= {})[p.pid] ||= { n: 0, t: -99 }; if (p.st !== 'ok' || p.safe > api.t || api.t - Math.max(h.t, h.s || -99) < 1.3) return false;
  if (soft > 1) h.s = api.t; else { h.n = api.t - h.t > 14 || soft ? 1 : h.n + 1; h.t = api.t; } if (h.n >= 2) { h.n = 0; caught(api, null, p, kind); return true; }
  api.emit({ t: 'scare', k: 'hit', to: p.pid, x: from.x, y: from.y ?? p.y, z: from.z }); knock(api, p, from, power, 4, 0.8); return true;
}
// The cases (docs/CASES.md). After the last boss stage a resident waits, harmless, until the party has chosen what they need.
export const caseOf = (s, id) => s.puz.case?.[id] || null;
export const released = (s, id, old) => s.puz.case ? !!s.puz.case[id]?.done : !!old;
// Play the release: lines = [[seconds, id, who]]. True once it is over.
export function release(api, f, dt, lines, secs) { if (f._rel === undefined) { f._rel = 0; for (const [d, id, who] of lines) later(api, d, id, who); api.music('calm'); } f._rel += dt; return f._rel >= secs; }
// Say something a little later. The queue is state, so a new host still says it.
/** Playing alone: a pet watches with you in short spells. `flags.pet_busy` tells sim/features/pets.js to leave that one to us. If you are holding him, or sent him in to bite, he is yours. */
export function petWatch(api, id, at, f, on, B) {
  const s = api.state, d = s.npcs[id] ||= { kind: id, mode: 'idle' }; if (!B.petIn) { B.petIn = 1; d.on = null; d.after = null; } if (d.on || d.after) { s.flags.pet_busy = 0; return false; }
  s.flags.pet_busy = id; Object.assign(d, { x: at[0], y: at[1], z: at[2], vis: 1, mode: id === 'roadie' ? (on ? 'growl' : 'shiver') : on ? 'stare' : 'groom' }); d.yaw = yawTo(d, f); d.look = on ? { x: f.x, y: f.y + 1.2, z: f.z } : null;
  if (on !== !!B.pet) { B.pet = on ? 1 : 0; api.sfx(id === 'roadie' ? (on ? 'tiny_growl' : 'dog_whine') : on ? 'meow' : 'purr', at[0], at[1] + 0.3, at[2]); } return on;
}
export const petFree = s => { const d = s.npcs[s.flags.pet_busy]; if (d) { d.look = null; d.mode = 'idle'; } s.flags.pet_busy = 0; };
export const later = (api, sec, id, who) => { (api.state.lines ||= []).push({ at: api.t + sec, id, who }); };
export function stepLines(api) { const q = api.state.lines; if (!q?.length) return; const l = q.find(l => l.at <= api.t); if (!l || !api.quiet() && api.t - l.at < (api.state.taught?.[l.id] ? 20 : 5)) return; // a lesson waits its turn; anything else is stale after five seconds
  q.splice(q.indexOf(l), 1); if (api.quiet()) api.say(l.id, { who: l.who }); }

// Never the same night twice. Every game starts from its own seed, so a game begun again after ten minutes already plays them differently; a night
// that was finished also differs from the one before it, scare by scare, and no two scares keep step. hush_spot opens every hunt, so it also turns within a night.
export const ALTS = { coats_fall: 2, hush_balcony: 3, window_face: 3, cold_door: 3, hand_shoulder: 3, fingers_door: 3, hush_spot: 3, cook_there: 2, brass_hand: 2, portrait_shut: 2, mirror_late: 2, wardrobe_pip: 2 };
export function version(s, k) { const n = ALTS[k]; if (!n) return 0; const night = s.settings.again | 0; let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0; const N = s.alt ||= {}, turn = k === 'hush_spot' ? (N[k] = (N[k] ?? -1) + 1) : 0; return (night * (n > 2 ? 1 + h % (n - 1) : 1) + turn + (s.seed ? (Math.imul(s.seed ^ h, 2654435761) >>> 9) % n : 0)) % n; }
export const scare = (api, e) => api.emit({ t: 'scare', ...e, ...(ALTS[e.k] && e.v === undefined ? { v: version(api.state, e.k) } : {}) });
/** Their entrance (render/cine/stage/meet.js): the first time this resident is met, once a night. true while it plays, and nothing may happen until it is over. */
export function meet(api, id) {
  const s = api.state, k = 'meet_' + id; if (s.scene) return s.scene.k === k; if (s.flags[k]) return false;
  s.flags[k] = 1; api.scene(k); return true;
}
