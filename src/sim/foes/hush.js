// THE HUSH between set pieces: she patrols, listens, notices, hunts, loses you, searches, and rests. Secretly she is carrying
// children out, so: she never steps into a night-light, never enters Odette's Room, never enters a room where someone is asleep,
// and light makes her hurry, never angry.
import { HUSH, PATROL, BARRED } from '../../shared/foes.js';
import { heardIn, list, awake, upright, near, dist, clamp, clear, spawn, drop, setMode, go, tryReach, trail, caught, by, roomOf, yawTo, turn, wrap, hear, inLamp, lit, gagged, pt, canCatch, passable, yawTo as face, scare } from './util.js'; import { knownHide, lastHide, taste } from './habits.js'; import { POWER, inGap, mouthOf } from '../../shared/powers.js';

// Steps where she stays away: fights, chases, scenes, and everything from the twist on.
const QUIET = /^(a0_|a1_cards|a1_piano|a1_door|a1_hunt|a2_chase|a2_boss|a2_soup|a3_nettle|a3_wren|a3_carry|a4_|a5_latch|a5_night|a6_|a7_)/;
const mine = s => /^h\d/.test(s.chase?.id || '');
export const roams = s => !!s.flags.hunt1_done && !QUIET.test(s.step || '') && !s.boss && (!s.chase || mine(s)) && !s.arm && !s.scene && !s.flags.hush_voice;

const barred = (api, room) => !room || BARRED.includes(room) || list(api.state).some(p => p.st === 'asleep' && roomOf(api, p) === room);
function stops(api) { // patrol points in rooms she may use right now, reached by unlocked doors
  const s = api.state, out = []; for (const r of PATROL) if (!barred(api, r.room)) for (const a of r.at) out.push({ room: r.room, ...pt(a) }); return out;
}
// Pick somewhere to appear: near a player, out of every player's sight.
function arrive(api, f) {
  const s = api.state, ps = awake(s); if (!ps.length) return false; const p = ps[Math.floor(api.rng() * ps.length)];
  const c = stops(api).filter(q => ps.every(o => Math.abs(o.y - q.y) > 2 || dist(o, q) > 9 && !clear(api, o, q, 1.5, 1.8))).sort((a, b) => dist(a, p) + Math.abs(a.y - p.y) * 2 - dist(b, p) - Math.abs(b.y - p.y) * 2);
  const q = c[Math.floor(api.rng() * Math.min(3, c.length))]; if (!q) return false; const w = api.world.path(q, p, s, { through: passable(s) }); if (!w || !w.length) return false;
  Object.assign(f, { x: q.x, y: q.y, z: q.z, vis: 1, aware: 0, _path: null, _tr: [] }); setMode(f, 'glide'); return true;
}
/** She has found a gap with somebody in it: only they see her fingers come in, and stop just short. */
export const atGap = (api, f, pid) => { const a = api.anchors[f._gap], m = mouthOf(a, 0.3); api.emit({ t: 'scare', k: 'nook_hand', soft: 1, to: pid, x: m.x, y: m.y, z: m.z, ry: a.ry }); api.sfx('scare_hand_creep', m.x, m.y + 0.6, m.z); };
const over = s => { if (mine(s)) s.chase = null; };
function rest(api, f, sec) { over(api.state); setMode(f, 'idle'); f.vis = 0; f.tgt = null; f.aware = 0; f.hurry = 0; f._rest = sec; f._path = null; f._rch = null; api.music('calm'); }

export default {
  id: 'hush',
  step(api, dt) {
    const s = api.state; let f = s.foes.hush;
    if (!roams(s)) { if (f && f._roam) { over(s); drop(s, 'hush'); } return; }
    if (!f) { f = spawn(s, 'hush', 'hush', { x: 0, y: 5, z: 14.5 }, 'idle', { _roam: 1, vis: 0, aware: 0, _rest: 20 }); return; }
    if (!f._roam) return;
    if (f._rest > 0) { f._rest -= dt * (awake(s).length ? 1 : 0); s.foes_near = f._rest < 6 ? { in: Math.max(0, Math.round(f._rest)) } : null; /* a dog can tell */ if (f._rest <= 0 && !arrive(api, f)) f._rest = 4; return; }
    trail(f, api.t); const ps = upright(s), mode = f.mode;
    if (mode === 'grab') { if (f.modeT > 1.6) rest(api, f, by(s, HUSH.rest)); return; }
    if (mode === 'peer' || mode === 'count') return this.gap(api, f, ps, dt);
    if (mode === 'still') { if (f.modeT > 2) setMode(f, 'glide'); return; }
    // gags: she lifts the lampshade, looks, puts it back. Piano: she stops to listen.
    if (gagged(api, f, dt, ['lampshade', 'piano', 'toilet'])) { setMode(f, 'listen'); return; }
    // light: a two second stall, then she hurries
    f._lit = Math.max(0, (f._lit || 0) - dt); f._hur = Math.max(0, (f._hur || 0) - dt); f.hurry = f._hur > 0 ? 1 : 0;
    if (mode === 'flinch') { if (f.modeT > HUSH.stall) { f._hur = HUSH.hurryT; f._lit = HUSH.stallCd; if (f.aware >= 1) { const c = s.players[f.tgt]; setMode(f, 'chase'); if (!s.chase && c) { scare(api, { k: 'hush_spot', x: f.x, y: f.y, z: f.z, to: c.pid }); api.sfx('hush_spot', f.x, f.y + 2, f.z); api.music('hunt'); f._pre = HUSH.spotT; } this.start(s, f); } else setMode(f, 'listen'); } return; }
    if (!f._lit) { const p = ps.find(q => lit(api, q, f, HUSH.lightCone, HUSH.lightR, 1.8)); if (p) { f.tgt = p.pid; f.aware = 1; f._see = { x: p.x, y: p.y, z: p.z }; f._seenT = 0; f._rch = null; setMode(f, 'flinch'); api.sfx('hush_flinch', f.x, f.y + 2, f.z); return; } }
    // senses
    let best = null, bv = 0; for (const p of ps) { if (!canCatch(api, p)) continue; const d = dist(f, p), r = p.torch ? HUSH.sightTorch : HUSH.sight * (p.sneak ? 0.7 : 1); if (d > r || Math.abs(p.y - f.y) > 2.2) continue; if (d > 1.8 && Math.abs(wrap(yawTo(f, p) - f.yaw)) > HUSH.cone / 2 + (mode === 'chase' ? 1 : 0)) continue; if (!clear(api, f, p, 2, 1.2)) continue; const v = 1.4 - d / r + taste(s, p) * 0.12; if (v > bv) { bv = v; best = p; } }
    const heard = hear(api, f, 1), out = p => inLamp(s, p) || barred(api, roomOf(api, p));
    if ((mode === 'chase' || mode === 'reach') && mine(s)) return this.hunt(api, f, ps, best, dt, out);
    if (best) { f.tgt = best.pid; f.aware = Math.min(1, f.aware + dt * (0.5 + bv * 1.3)); f._see = { x: best.x, y: best.y, z: best.z }; turn(f, face(f, best), 3, dt);
      if (f.aware >= 1) { setMode(f, "chase"); this.start(s, f); f._pre = HUSH.spotT; scare(api, { k: 'hush_spot', x: f.x, y: f.y, z: f.z, to: best.pid }); api.sfx('hush_spot', f.x, f.y + 2, f.z); api.music('hunt'); api.stat?.(best.pid, 'spotted', 1); }
      else if (f.aware > 0.35) { setMode(f, 'listen'); } if (f.aware > 0.35) return; }
    else f.aware = Math.max(0, f.aware - dt * 0.25);
    if (heard && !barred(api, api.world.roomAt(heard.x, heard.y + 0.3, heard.z))) { if (!f._go || f._go.why !== 'noise' || dist(f._go, heard) > 2) { f._go = { x: heard.x, y: heard.y, z: heard.z, why: 'noise' }; setMode(f, 'listen'); f._ear = 1.1; api.sfx('hush_hear', f.x, f.y + 2, f.z); } f._srch = Math.max(f._srch || 0, 5); }
    if (f._ear > 0) { f._ear -= dt; if (f._go) turn(f, face(f, f._go), 3, dt); return; }
    if (f._pause > 0) { f._pause -= dt; setMode(f, 'listen'); f.yaw = wrap(f.yaw + Math.sin(api.t * 0.9) * dt * 0.8); return; }
    // walk the rounds
    f._srch = Math.max(0, (f._srch || 0) - dt); f._shift = (f._shift ?? 70) - dt;
    if (!f._go) { if (f._shift <= 0 && !ps.some(p => clear(api, p, f, 1.5, 1.8) && dist(p, f) < 16)) { f._shift = 70; return rest(api, f, by(s, HUSH.rest) * 0.6); }
      const hot = f._see && f._srch > 0 ? f._see : ps[Math.floor(api.rng() * ps.length)] || f, c = stops(api).filter(q => dist(q, f) > 1.5).sort((a, b) => dist(a, hot) + Math.abs(a.y - hot.y) * 3 - dist(b, hot) - Math.abs(b.y - hot.y) * 3); const q = c[Math.floor(api.rng() * Math.min(f._srch > 0 ? 2 : 5, c.length))]; if (!q) return; f._go = { x: q.x, y: q.y, z: q.z, why: 'round' }; }
    const r = this.walk(api, f, f._go, f._srch > 0 ? HUSH.search : HUSH.patrol, dt); setMode(f, r === 'door' ? 'reach' : 'glide');
    if (r === 'there' || r === 'stuck' || r === 'halt') { f._go = null; f._pause = 1.5 + api.rng() * 2.5; }
  },
  haunt(api, f, p) { // she lost you: she looks first where you like to hide
    const s = api.state, a = p && api.anchors[lastHide(s, p.pid)]; return a && Math.abs(a.y - f.y) < 2 && dist(a, f) < 16 && !barred(api, roomOf(api, a)) ? { x: a.x, y: a.y, z: a.z, why: 'hide', at: a.id } : null;
  },
  start(s, f) { if (!s.chase) { s.hunts = (s.hunts || 0) + 1; s.chase = { id: 'h' + s.hunts, leg: 0, gap: 9, heat: 0.7, t: 0 }; f._t = 0; } f._seenT = 0; },
  catch(api, f, p) { over(api.state); return caught(api, f, p, 'hush'); }, // an ordinary hunt: friends get their 20 s to wake you
  walk(api, f, to, speed, dt) { // halts at night-lights and thresholds she will not cross
    const s = api.state, x = f.x, y = f.y, z = f.z, r = go(api, f, to, speed, dt), L = inLamp(s, f), now = roomOf(api, f);
    if ((L && !inLamp(s, { x, y, z })) || (barred(api, now) && !barred(api, roomOf(api, { x, y, z })))) { f.x = x; f.y = y; f.z = z; f._path = null; return 'halt'; } return r;
  },
  hunt(api, f, ps, best, dt, out) {
    const s = api.state, c = s.chase; f._t += dt; if (c) { const q = s.players[f.tgt]; c.t += dt; c.gap = q ? dist(q, f) : 20; c.heat = clamp(1.05 - c.gap / 16, 0.4, 1); } if (f._pre > 0) { f._pre -= dt; const p = s.players[f.tgt]; if (p) turn(f, face(f, p), 8, dt); return; }
    let p = s.players[f.tgt]; if (best && (!p || p.st !== 'ok' || dist(best, f) < dist(p, f) - 2)) { f.tgt = best.pid; p = best; }
    if (best && best.pid === f.tgt) { f._see = { x: p.x, y: p.y, z: p.z }; f._seenT = 0; } else { f._seenT += dt; if (p && p.st === 'ok' && (p.noise > 0 && dist(p, f) < p.noise || f._seenT < 1.2)) f._see = { x: p.x, y: p.y, z: p.z }; }
    const safe = p && p.st === 'ok' && out(p), quit = f._t > HUSH.chaseMax || f._seenT > HUSH.lose || !p || (p.st !== 'ok' && p.st !== 'hidden');
    if (quit || safe && f._halt > 3) { f._halt = 0; f.aware = 0.3; f._srch = HUSH.searchT; f._go = this.haunt(api, f, p); setMode(f, 'listen'); f._pause = 1.5; over(s); f._shift = HUSH.searchT; api.music('calm'); if (safe) { rest(api, f, by(s, HUSH.rest)); api.sfx('hush_leave', f.x, f.y, f.z); } return; }
    const got = tryReach(api, f, ps.filter(q => !out(q)), HUSH.reach, HUSH.reachT, dt); if (got) return this.catch(api, f, got);
    if (inGap(p) && dist(f, p) < 2.4) { f._gap = p.hide; f._rch = null; setMode(f, 'peer'); atGap(api, f, p.pid); return; }
    // hiding works only if she did not see you climb in
    if (p.st === 'hidden') { if (dist(f, p) < 1.6) { if (f._hid === undefined) f._hid = f._seenT < 0.7 ? 1 : 0; if (f._hid) { f._hid = undefined; return this.catch(api, f, p); } f._peek = (f._peek || 0) + dt; setMode(f, 'listen'); if (f._peek > 0.5 && heardIn(api, p) || f._peek > 3.2 && knownHide(s, p) > 2) { f._peek = 0; f._hid = undefined; return this.catch(api, f, p); } if (f._peek > HUSH.hideLeave) { f._peek = 0; f._hid = undefined; rest(api, f, by(s, HUSH.rest)); } return; } }
    else { f._hid = undefined; f._peek = 0; }
    const band = dist(f, p) < 2.2 ? 0.9 : dist(f, p) > 9 ? 1.12 : 1, r = this.walk(api, f, f._see, (f.hurry ? HUSH.hurry : HUSH.chase) * band * (s.settings.nightmare ? 1.08 : 1), dt);
    if (r === 'halt') { f._halt = (f._halt || 0) + dt; setMode(f, 'still'); f.mode = 'chase'; if (f._halt > 3 && !safe) { f._halt = 0; f._seenT = 99; } return; }
    f._halt = safe ? (f._halt || 0) + dt : 0;
    if (r === 'there' && f._seenT > 1) f._seenT += dt * 3;
    setMode(f, r === 'door' || f._rch ? 'reach' : 'chase');
  },
  // A gap she cannot fit into. She looks in. Then she covers her face and counts, as she always did, and goes away. Whoever is in there is safe, and so is everybody else while she counts.
  gap(api, f, ps, dt) {
    const s = api.state, a = api.anchors[f._gap], m = mouthOf(a, POWER.stand); f.x += (m.x - f.x) * Math.min(1, dt * 5); f.z += (m.z - f.z) * Math.min(1, dt * 5); turn(f, face(f, a), 6, dt); if (s.chase) { s.chase.gap = 1.5; s.chase.heat = 1; }
    if (f.mode === 'peer') { const p = ps.find(q => canCatch(api, q) && near(q, m, 1.3)); if (p) { f.tgt = p.pid; f._see = { x: p.x, y: p.y, z: p.z }; setMode(f, 'chase'); this.start(s, f); f._pre = 0.5; return; } if (f.modeT > POWER.peer) { setMode(f, 'count'); over(s); api.music('calm'); } return; }
    if (f.modeT > POWER.count) { api.sfx('hush_leave', f.x, f.y, f.z); rest(api, f, by(s, HUSH.rest)); }
  },
  event(api, ev) { const f = api.state.foes.hush; if (ev.t === 'wipe' && f && f._roam) rest(api, f, 25); },
};
