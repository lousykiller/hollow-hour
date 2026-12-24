// THE HUSH between set pieces: she patrols, listens, notices, hunts, loses you, searches, and rests. Secretly she is carrying
// children out, so: she never steps into a night-light, never enters Odette's Room, never enters a room where someone is asleep,
// and light makes her hurry, never angry.
// SHE NEVER CAMPS (the second playtest). She comes, walks a few rooms, and goes; then the house is empty of her for a while. A visit ends when
// its time is up, when she has been near one of you too long with nothing to see or hear, or when a hunt is over. Leaving is something you can
// see and hear: she turns her back and glides off, and is gone once nobody is looking. `f._bye` is that walk. Things that happen in the house
// bring her back early (`cue`): a loud noise, or a puzzle solved. She goes to look at the place it came from.
import { HUSH, PATROL, BARRED, GRAB } from '../../shared/foes.js'; import { NIGHTLIGHTS, DOORS } from '../../shared/mapdata.js';
import { list, awake, upright, near, dist, clamp, clear, spawn, drop, setMode, go, tryReach, trail, caught, by, roomOf, yawTo, turn, wrap, inLamp, lit, lampOn, teach, gagged, suspect, heardYou, pt, canCatch, passable, yawTo as face, scare, relief } from './util.js'; import { lastHide, taste } from './habits.js'; import { grab } from './grab.js'; import { listenAt, breathing, atHide, stopEar } from './listen.js'; import { POWER, inGap, mouthOf } from '../../shared/powers.js'; import { freed } from '../../shared/wings.js';

// Steps where she stays away: fights, chases, scenes, and everything from the twist on.
const QUIET = /^(a0_|a1_cards|a1_piano|a1_door|a1_hunt|a2_chase|a2_boss|a2_soup|a3_nettle|a3_wren|a3_carry|a4_|a5_latch|a5_night|a6_|a7_)/;
const mine = s => /^h\d/.test(s.chase?.id || '');
export const roams = s => !!s.flags.hunt1_done && !QUIET.test(s.step || '') && !s.boss && (!s.chase || mine(s)) && !s.arm && !s.scene && !s.flags.hush_voice;

const barred = (api, room) => !room || BARRED.includes(room) || !!freed(api.state, room) || list(api.state).some(p => p.st === 'asleep' && roomOf(api, p) === room);
const lamps = (s, f) => { const L = NIGHTLIGHTS.filter(n => lampOn(s, n) && !near(f, n, n.r + 0.4)); return L.map(n => ({ x: n.x, y: n.y, z: n.z, r: n.r + 0.25 })); };
// She does not cut through a room that has been won back, unless she is in it or you are: then she comes as far as the door.
const edges = (api, f, to) => { const s = api.state, here = roomOf(api, f), there = api.world.roomAt(to.x, to.y + 0.3, to.z); return DOORS.filter(d => [d.a, d.b].some(r => r !== here && r !== there && freed(s, r))).map(d => ({ x: d.x, y: d.y, z: d.z, r: d.w / 2 + 0.25 })); };
const unseen = (api, q) => awake(api.state).every(o => Math.abs(o.y - q.y) > 2 || dist(o, q) > 9 && !clear(api, o, q, 1.5, 1.8));
// Her way there, round the night-lights, or null if it leads through a room she will not cross. A stop she cannot reach is one she would stand and stare toward.
function way(api, f, q) { const s = api.state, w = api.world.path(f, q, s, { through: passable(s), avoid: [...lamps(s, f), ...edges(api, f, q)] }); if (!w?.length) return null; const h = roomOf(api, f); return w.every(o => { const r = roomOf(api, o); return !r || r === h || !barred(api, r); }) ? w : null; }
// One of them is at the dollhouse, telling the others where she is. She is out more than usual then, in the rooms they must walk to, and never at the watcher's door.
const watched = s => s.step === 'a3_dolls' && !!s.puz.dollhouse?.win, WATCH = { dining: 1, parlor: 1, piproom: 1, westhall: 1 };
const shut = (api, room) => !!room && barred(api, room); // a doorway or the space under the stairs is in no room at all. She used to stop dead at those, for minutes
function stops(api) { // patrol points in rooms she may use right now, reached by unlocked doors
  const s = api.state, out = []; for (const r of PATROL) if (!barred(api, r.room) && !(r.room === 'nursery' && watched(s))) for (const a of r.at) out.push({ room: r.room, ...pt(a) }); return out;
}
// Pick somewhere to appear: near a player, out of every player's sight. The place is chosen a few seconds early, so the dollhouse can show it.
function place(api, f) {
  const s = api.state, ps = awake(s); if (!ps.length) return null; const lone = ps.filter(o => !ps.some(q => q !== o && near(o, q, 12))), from = lone.length && api.rng() < 0.7 ? lone : ps, p = f._lure || from[Math.floor(api.rng() * from.length)]; // she likes the one who is on their own
  const c = stops(api).filter(q => unseen(api, q)).sort((a, b) => dist(a, p) + Math.abs(a.y - p.y) * 2 - dist(b, p) - Math.abs(b.y - p.y) * 2);
  const q = c[Math.floor(api.rng() * Math.min(3, c.length))]; return q && way(api, { ...f, ...q }, p.pid && stops(api).sort((a, b) => dist(a, p) - dist(b, p))[0] || q) ? q : null;
}
function arrive(api, f) {
  const s = api.state, q = f._at && unseen(api, f._at) ? f._at : place(api, f); f._at = null; if (!q) return false; const L = f._lure, w = watched(s);
  Object.assign(f, { x: q.x, y: q.y, z: q.z, vis: 1, aware: 0, _hn: 0, _path: null, _tr: [], _stay: (HUSH.stay[0] + api.rng() * HUSH.stay[1]) * (w ? 1.6 : 1), _been: {}, _near: 0, _bye: null, _srch: 0, _pause: 0, _see: null, _ear: 0, _spot: null, _lure: null, sus: {},
    _go: L && !barred(api, api.world.roomAt(L.x, L.y + 0.3, L.z)) && way(api, { ...f, ...q }, L) ? { ...L, why: 'noise' } : null }); setMode(f, 'glide'); return true;
}
/** She has found a gap with somebody in it: only they see her fingers come in, and stop just short. */
export const atGap = (api, f, pid) => { const a = api.anchors[f._gap], m = mouthOf(a, 0.3); api.emit({ t: 'scare', k: 'nook_hand', soft: 1, to: pid, x: m.x, y: m.y, z: m.z, ry: a.ry }); api.sfx('scare_hand_creep', m.x, m.y + 0.6, m.z); };
/** She sees you, and she lets you see her. The closer you are, the longer she only stands there: that is your head start. */
const pause = (f, p) => { const k = clamp((HUSH.near - dist(f, p)) / 5, 0, 1); f._slow = 0.8 - 0.2 * k; return HUSH.spotT + 2 * k; };
const over = s => { if (mine(s)) s.chase = null; };
function rest(api, f, sec) { over(api.state); setMode(f, 'idle'); f.vis = 0; if (watched(api.state)) sec = Math.min(sec, 16); f.tgt = null; f.aware = 0; f.hurry = 0; f._rest = sec; f._off = 0; f._bye = null; f._go = null; f._path = null; f._rch = null; api.music('calm'); }
// She has had enough of this place. She turns away and goes, and she is not to be called back by a breath in a wardrobe.
function bye(api, f, sec) {
  over(api.state); f._bye = { t: 0, sec: sec * (0.8 + api.rng() * 0.45), x: f.x, z: f.z, still: 0 }; f.tgt = null; f.aware = 0; f._rch = null; f._path = null; f._pause = 0; f._ear = 0; f._hid = undefined; stopEar(f); f._halt = 0; f._hur = 0; f.hurry = 0; f.sus = {}; api.music('calm'); api.sfx('hush_leave', f.x, f.y + 2, f.z);
  const ps = awake(api.state), far = q => Math.min(30, ...ps.map(o => dist(o, q) + Math.abs(o.y - q.y) * 3)), c = stops(api).filter(q => dist(q, f) > 3).sort((a, b) => far(b) + (unseen(api, b) ? 8 : 0) - dist(b, f) * 0.5 - far(a) - (unseen(api, a) ? 8 : 0) + dist(a, f) * 0.5);
  f._go = null; for (const q of c.slice(0, 6)) if (way(api, f, q)) { f._go = { x: q.x, y: q.y, z: q.z, why: 'bye' }; break; } setMode(f, 'glide');
}
// Fooled at a hiding place: there is nobody in there after all. She turns round and goes to look somewhere else, another cupboard if there is one, and then she has had enough.
function elsewhere(api, f, p) {
  over(api.state); api.music('calm'); const Q = [...Object.values(api.anchors).filter(a => a.type === 'hide' && !a.small && a.id !== p.hide), ...stops(api)].filter(q => Math.abs(q.y - f.y) < 2 && dist(q, f) > 5 && dist(q, f) < 20 && !barred(api, roomOf(api, q)) && !awake(api.state).some(o => dist(o, q) < 3)).sort((a, b) => dist(a, f) - dist(b, f));
  Object.assign(f, { aware: 0, _rch: null, _path: null, _hid: undefined, _pause: 0, _ear: 0, _see: null, _spot: null, _near: 0, _halt: 0, _srch: HUSH.elsewhere, _stay: 0, _go: null, tgt: null }); for (const q of Q.slice(0, 4)) if (way(api, f, q)) { f._go = { x: q.x, y: q.y, z: q.z, why: 'hide' }; break; } if (!f._go) return bye(api, f, by(api.state, HUSH.rest)); setMode(f, 'glide');
}
/** Something happened that she would want to look at. It only shortens a rest that has already lasted a while. */
export function cue(api, at, sec = HUSH.cueIn) { const f = api.state.foes.hush; if (!f?._roam || !(f._rest > sec) || (f._off || 0) < HUSH.cueAfter) return false; f._rest = sec; f._at = null; f._lure = { x: at.x, y: at.y, z: at.z }; return true; }

// They say her name, so that everybody learns it. When she starts to hunt somebody, and in a whisper when her humming comes near and nobody is hunted.
const SHOUT = 170, NEAR = { r: 12, gap: 260, most: 3, first: 40 };
function shout(api, p) { const s = api.state; if (!p || p.st !== 'ok' || s.t < (s.flags.hush_shout || 0)) return; if (api.say('bark_hush_' + p.char, { who: p.pid }) !== false) s.flags.hush_shout = Math.round(s.t + SHOUT); }
function whisper(api, f) { const s = api.state, M = s.hush_near ||= { n: 0, at: s.t + NEAR.first }; if (M.n >= NEAR.most || s.t < M.at || f.mode !== 'glide' || f._bye || f.aware > 0 || s.chase || !api.quiet()) return; const p = upright(s).filter(q => near(q, f, NEAR.r) && Math.abs(q.y - f.y) < 2 && !clear(api, q, f, 1.5, 1.8)).sort((a, b) => dist(a, f) - dist(b, f))[0]; if (p && api.say('hush_near', { who: p.pid }) !== false) { M.n++; M.at = s.t + NEAR.gap; } }

export default {
  id: 'hush',
  step(api, dt) {
    const s = api.state; let f = s.foes.hush;
    if (!roams(s)) { if (f && f._roam) { over(s); drop(s, 'hush'); } return; }
    if (!f) { f = spawn(s, 'hush', 'hush', { x: 0, y: 5, z: 14.5 }, 'idle', { _roam: 1, vis: 0, aware: 0, _rest: 14 + api.rng() * 18 }); return; }
    if (!f._roam) return;
    if (f._step !== s.step) { if (f._step) { const p = awake(s)[0]; if (p) cue(api, p, HUSH.cueIn * 2); } f._step = s.step; } // a puzzle gave way: a moment to enjoy it, then she comes to see
    if (f._rest > 0) { f._off = (f._off || 0) + dt; f._rest = Math.max(f._rest, relief(s)); const n = f._rest > HUSH.cueIn && api.noises.reduce((b, q) => (q.pid && q.r >= HUSH.loud && (!b || q.r > b.r) ? q : b), null); if (n && cue(api, n)) heardYou(api, 'house', n.pid);
      f._rest -= dt * (awake(s).length ? 1 : 0); if (f._rest < 6) f._at ||= place(api, f); s.foes_near = f._rest < 6 ? { in: Math.max(0, Math.round(f._rest)), ...(f._at && { x: f._at.x, y: f._at.y, z: f._at.z }) } : null; /* a dog can tell, and so can the dollhouse */ if (f._rest <= 0 && !arrive(api, f)) f._rest = 4; return; }
    trail(f, api.t); const ps = upright(s), mode = f.mode;
    whisper(api, f);
    if (mode === 'hold' || mode === 'reel') { if (mine(s) && mode === 'hold') { s.chase.heat = 1; s.chase.gap = 0.5; } return; } // grab.js has her
    if (mode === 'grab') { if (f.modeT < 1.6) return; if (!mine(s)) return rest(api, f, by(s, HUSH.rest)); const q = ps.filter(p => canCatch(api, p) && near(p, f, GRAB.turn) && !inLamp(s, p) && !barred(api, roomOf(api, p))).sort((a, b) => dist(a, f) - dist(b, f))[0]; if (!q) return rest(api, f, by(s, HUSH.rest)); // one of them is down. The closest of the others is next, if there is one near enough
      f.tgt = q.pid; f.aware = 1; f._see = { x: q.x, y: q.y, z: q.z }; f._seenT = 0; f._t = Math.min(f._t || 0, 12); f._pre = 0; f._path = null; f._rch = null; setMode(f, 'chase'); return; }
    if (mode === 'peer' || mode === 'count') return this.gap(api, f, ps, dt);
    if (mode === 'still') { if (f.modeT > 2) setMode(f, 'glide'); return; }
    if (f._bye) return this.leave(api, f, ps, dt);
    // gags: she lifts the lampshade, looks, puts it back. Piano: she stops to listen.
    if (gagged(api, f, dt, ['lampshade', 'piano', 'toilet'])) { setMode(f, 'listen'); return; }
    // light: a two second stall, then she hurries
    f._lit = Math.max(0, (f._lit || 0) - dt); f._hur = Math.max(0, (f._hur || 0) - dt); f.hurry = f._hur > 0 ? 1 : 0;
    if (mode === 'flinch') { if (mine(s)) f._t += dt; if (f.modeT > HUSH.stall) { f._hur = HUSH.hurryT; f._lit = HUSH.stallCd; const c = s.players[f.tgt]; if (c && !s.chase && (inLamp(s, c) || barred(api, roomOf(api, c)))) return bye(api, f, by(s, HUSH.rest)); /* a light in her face, from somewhere she will not go: that is enough for one night */ if (f.aware >= 1) { setMode(f, 'chase'); if (!s.chase && c) { scare(api, { k: 'hush_spot', x: f.x, y: f.y, z: f.z, to: c.pid }); api.sfx('hush_spot', f.x, f.y + 2, f.z); api.music('hunt'); f._pre = pause(f, c); } this.start(api, f); } else setMode(f, 'listen'); } return; }
    if (!f._lit) { const p = ps.find(q => lit(api, q, f, HUSH.lightCone, HUSH.lightR, 1.8)); if (p) { f.tgt = p.pid; f.aware = 1; f._see = { x: p.x, y: p.y, z: p.z }; f._seenT = 0; f._rch = null; setMode(f, 'flinch'); api.sfx('hush_flinch', f.x, f.y + 2, f.z); return; } }
    // senses
    let best = null, bv = 0; for (const p of ps) { if (!canCatch(api, p)) continue; const d = dist(f, p), r = p.torch ? HUSH.sightTorch : HUSH.sight * (p.sneak ? 0.7 : 1); if (d > r || Math.abs(p.y - f.y) > 2.2) continue; if (d > 1.8 && Math.abs(wrap(yawTo(f, p) - f.yaw)) > HUSH.cone / 2 + (mode === 'chase' ? 1 : 0)) continue; if (!clear(api, f, p, 2, 1.2)) continue; const v = 1.4 - d / r + taste(s, p) * 0.12; if (v > bv) { bv = v; best = p; } }
    const { heard, notice } = suspect(api, f, dt), out = p => inLamp(s, p) || barred(api, roomOf(api, p));
    if ((mode === 'chase' || mode === 'reach') && mine(s)) return this.hunt(api, f, ps, best, dt, out);
    if (best) { f.tgt = best.pid; f.aware = Math.min(out(best) ? 0.9 : 1, f.aware + dt * (0.5 + bv * 1.3)); f._see = { x: best.x, y: best.y, z: best.z }; turn(f, face(f, best), 3, dt);
      if (out(best)) { if ((f._eyed = (f._eyed || 0) + dt) > HUSH.eyed) { f._eyed = 0; return bye(api, f, by(s, HUSH.rest)); } } else f._eyed = 0; // you are where she will not go. She looks at you for a while from the dark, and leaves
      if (f.aware >= 1) { setMode(f, "chase"); this.start(api, f); f._pre = pause(f, best); scare(api, { k: 'hush_spot', x: f.x, y: f.y, z: f.z, to: best.pid }); api.sfx('hush_spot', f.x, f.y + 2, f.z); api.music('hunt'); api.stat?.(best.pid, 'spotted', 1); }
      else if (f.aware > 0.35) { setMode(f, 'listen'); } if (f.aware > 0.35) return; }
    else f.aware = Math.max(0, f.aware - dt * 0.25);
    // somebody is breathing in there
    const br = !best && breathing(api, f); if (br && !barred(api, roomOf(api, br))) { if (f.ear !== br.pid) api.music('silence'); f._spot = null; const r = listenAt(api, f, br, dt); if (r === 'taken') this.catch(api, f, br); else if (r === 'fooled') elsewhere(api, f, br); return; } if (f.ear) { stopEar(f); api.music('calm'); }
    if (heard && !barred(api, api.world.roomAt(heard.x, heard.y + 0.3, heard.z))) { if (!f._go || f._go.why !== 'noise' || dist(f._go, heard) > 2) { f._go = { x: heard.x, y: heard.y, z: heard.z, why: 'noise' }; setMode(f, 'listen'); f._ear = 1.1; api.sfx('hush_hear', f.x, f.y + 2, f.z); } f._srch = Math.max(f._srch || 0, 5); }
    // her visit runs out, whatever she is doing: walking, listening or stopped in a doorway
    f._srch = Math.max(0, (f._srch || 0) - dt); f._stay = (f._stay ?? 45) - dt; const by1 = awake(s).some(p => near(p, f, 10)); f._near = by1 ? (f._near || 0) + dt : Math.max(0, (f._near || 0) - dt * 0.5);
    if (!f._spot || dist(f._spot, f) > 1.2) f._spot = { x: f.x, z: f.z, t: 0 }; else f._spot.t += dt;
    if (!(f._srch > 0) && (f._stay <= 0 || f._near > HUSH.loiter) || f._spot.t > HUSH.idle) return bye(api, f, by(s, HUSH.rest) * 0.9);
    // a sound that has not gone on long enough yet: she stops, and the humming stops with her, and her head comes round. Quiet now, and she goes on
    if (notice && f._go?.why !== 'noise') { if (f._hark !== notice.pid) { f._hark = notice.pid; api.sfx('hush_hear', f.x, f.y + 2, f.z, { vol: 0.5 }); } turn(f, face(f, notice), 2.4, dt); setMode(f, 'listen'); return; } f._hark = null;
    if (f._ear > 0) { f._ear -= dt; if (f._go) turn(f, face(f, f._go), 3, dt); return; }
    if (f._pause > 0) { f._pause -= dt; setMode(f, 'listen'); f.yaw = wrap(f.yaw + Math.sin(api.t * 0.9) * dt * 0.8); return; }
    // walk the rounds: a few rooms, never the same one twice, then away
    if (!f._go) { const hot = f._srch > 0 && f._see, B = f._been ||= {}, all = awake(s), want = q => (hot ? dist(q, hot) + Math.abs(q.y - hot.y) * 3 : Math.abs(Math.min(...all.map(p => dist(p, q) + Math.abs(p.y - q.y) * 2.5)) - 9) + dist(q, f) * 0.3 + (B[q.room] ? 14 : 0) - (watched(s) && WATCH[q.room] ? 12 : 0)) + api.rng() * 6;
      const c = stops(api).filter(q => dist(q, f) > 1.5 || Math.abs(q.y - f.y) > 2).map(q => [want(q), q]).sort((a, b) => a[0] - b[0]); let q = null; for (const e of c.slice(0, 5)) if (way(api, f, e[1])) { q = e[1]; break; } if (!q) return bye(api, f, by(s, HUSH.rest) * 0.9); B[q.room] = 1; f._go = { x: q.x, y: q.y, z: q.z, why: 'round' }; }
    const r = this.walk(api, f, f._go, f._srch > 0 ? HUSH.search : HUSH.patrol, dt, f._go.why === 'round'); setMode(f, r === 'door' ? 'reach' : 'glide');
    if (r === 'there' || r === 'stuck' || r === 'halt') { f._go = null; f._pause = 1.5 + api.rng() * 2.5; }
  },
  leave(api, f, ps, dt) { // her back to you. She ends where nobody is looking; if you follow her, your light fails for a moment and there is only the hall
    const B = f._bye, s = api.state; B.t += dt; f._stay = 0; f.hurry = 0;
    const p = B.t > 2.5 && ps.find(q => canCatch(api, q) && !barred(api, roomOf(api, q)) && !inLamp(s, q) && near(q, f, 3.2) && clear(api, f, q, 2, 1.2) && Math.abs(wrap(yawTo(f, q) - f.yaw)) < HUSH.cone / 2); // walk into her arms and she is not too busy
    if (p) { f._bye = null; f.tgt = p.pid; f.aware = 0.6; f._srch = 0; f._stay = 12; f._near = 0; f._go = null; f._see = { x: p.x, y: p.y, z: p.z }; setMode(f, 'listen'); return; }
    const r = f._go ? this.walk(api, f, f._go, HUSH.leave, dt, true) : 'stuck'; setMode(f, r === 'door' ? 'reach' : 'glide'); if (dist(B, f) > 0.8) { B.x = f.x; B.z = f.z; B.still = 0; } else B.still += dt;
    const hid = awake(s).every(o => Math.abs(o.y - f.y) > 2 || dist(o, f) > HUSH.gone && !clear(api, o, f, 1.5, 1.8)); if (hid && B.t > 3 || r === 'there' || r === 'stuck' || r === 'halt' || B.t > HUSH.leaveMax || B.still > 5) { if (!hid) api.sfx('lamp_gutter', f.x, f.y + 2, f.z); if (!s.flags.hush_left) { s.flags.hush_left = 1; teach(api, 'host_gone', 'voice', 1.5); } rest(api, f, B.sec); }
  },
  haunt(api, f, p) { // she lost you: she looks first where you like to hide
    const s = api.state, a = p && api.anchors[lastHide(s, p.pid)]; return a && Math.abs(a.y - f.y) < 2 && dist(a, f) < 16 && !barred(api, roomOf(api, a)) ? { x: a.x, y: a.y, z: a.z, why: 'hide', at: a.id } : null;
  },
  start(api, f) { const s = api.state; f.sus = {}; shout(api, s.players[f.tgt]); if (!s.chase) { s.hunts = (s.hunts || 0) + 1; s.chase = { id: 'h' + s.hunts, leg: 0, gap: 9, heat: 0.7, t: 0 }; f._t = 0; } f._seenT = 0; },
  catch(api, f, p) { if (mine(api.state) && grab(api, f, p, 'hush')) { const n = list(api.state).filter(q => q.st !== 'away').length; f._t = n > 2 ? Math.min(f._t, 14) : Math.max(f._t, HUSH.chaseMax - (n > 1 ? 9 : 6)); f._slow = n > 2 ? 0.7 : 0.72 - f._t * 0.025 /* she never gets back to full speed */; f._pre = n > 2 ? 0 : n > 1 ? 0.8 : 1.6; return; } return caught(api, f, p, 'hush'); }, // the hunt goes on after it, whoever is closest is next; but where nobody or only one could help, you tore loose and have a few seconds left to stay ahead of her
  walk(api, f, to, speed, dt, round) { // halts at night-lights and thresholds she will not cross
    const s = api.state, x = f.x, y = f.y, z = f.z, r = go(api, f, to, speed, dt, { path: { avoid: [...(round ? lamps(s, f) : []), ...edges(api, f, to)] } }), L = inLamp(s, f), now = roomOf(api, f);
    if ((L && !inLamp(s, { x, y, z })) || (shut(api, now) && !shut(api, roomOf(api, { x, y, z })))) { f.x = x; f.y = y; f.z = z; f._path = null; return 'halt'; } return r;
  },
  hunt(api, f, ps, best, dt, out) {
    const s = api.state, c = s.chase; f._t += dt; if (c) { const q = s.players[f.tgt]; c.t += dt; c.gap = q ? dist(q, f) : 20; c.heat = clamp(1.05 - c.gap / 16, 0.4, 1); } if (f._pre > 0) { f._pre -= dt; const p = s.players[f.tgt]; if (p) turn(f, face(f, p), 8, dt); return; }
    let p = s.players[f.tgt]; if (best && (!p || p.st !== 'ok' || dist(best, f) < dist(p, f) - 2)) { f.tgt = best.pid; p = best; }
    if (best && best.pid === f.tgt) { f._see = { x: p.x, y: p.y, z: p.z }; f._seenT = 0; } else { f._seenT += dt; if (p && p.st === 'ok' && (p.noise > 0 && dist(p, f) < p.noise || f._seenT < 1.2)) f._see = { x: p.x, y: p.y, z: p.z }; }
    const safe = p && p.st === 'ok' && out(p), quit = f._t > HUSH.chaseMax || f._seenT > HUSH.lose || !p || (p.st !== 'ok' && p.st !== 'hidden');
    if (f._t > HUSH.chaseMax || quit && ++f._hn > 1) return bye(api, f, by(s, HUSH.rest)); // a long hunt, or a second one: she has had her fun, and you are owed some quiet
    if (quit || safe && f._halt > 3) { f._halt = 0; f.aware = 0.3; f._srch = HUSH.searchT; f._go = this.haunt(api, f, p); setMode(f, 'listen'); f._pause = 1.5; over(s); f._stay = 0; f._near = 0; f._spot = null; api.music('calm'); if (safe) bye(api, f, by(s, HUSH.rest)); return; } // one last look where you like to hide, then she goes
    const got = tryReach(api, f, ps.filter(q => !out(q)), HUSH.reach, HUSH.reachT, dt); if (got) return this.catch(api, f, got);
    if (inGap(p) && dist(f, p) < 2.4) { f._gap = p.hide; f._rch = null; setMode(f, 'peer'); atGap(api, f, p.pid); return; }
    // hiding works only if she did not see you climb in
    if (p.st === 'hidden') { if (atHide(f, p)) { if (f._hid === undefined) f._hid = f._seenT < 0.3 ? 1 : 0; if (!f._hid) { const r = listenAt(api, f, p, dt); if (r === 'taken') { f._hid = undefined; return this.catch(api, f, p); } if (r === 'fooled') return elsewhere(api, f, p); return; } if (dist(f, p) < 1.6) { f._hid = undefined; return this.catch(api, f, p); } } }
    else { f._hid = undefined; if (f.ear) stopEar(f); }
    const band = dist(f, p) < 2.2 ? 0.9 : dist(f, p) > 9 ? 1.12 : 1, r = this.walk(api, f, f._see, (f.hurry ? HUSH.hurry : HUSH.chase) * band * Math.min(1, (f._slow ?? 0.8) + f._t * 0.025) * (s.settings.nightmare ? 1.08 : 1), dt);
    if (r === 'halt') { f._halt = (f._halt || 0) + dt; setMode(f, 'still'); f.mode = 'chase'; if (f._halt > 3 && !safe) { f._halt = 0; f._seenT = 99; } return; }
    f._halt = safe ? (f._halt || 0) + dt : 0;
    if (r === 'there' && f._seenT > 1) f._seenT += dt * 3;
    setMode(f, r === 'door' || f._rch ? 'reach' : 'chase');
  },
  // A gap she cannot fit into. She looks in. Then she covers her face and counts, as she always did, and goes away. Whoever is in there is safe, and so is everybody else while she counts.
  gap(api, f, ps, dt) {
    const s = api.state, a = api.anchors[f._gap], m = mouthOf(a, POWER.stand); f._spot = null; f.x += (m.x - f.x) * Math.min(1, dt * 5); f.z += (m.z - f.z) * Math.min(1, dt * 5); turn(f, face(f, a), 6, dt); if (s.chase) { s.chase.gap = 1.5; s.chase.heat = 1; }
    if (f.mode === 'peer') { const p = ps.find(q => canCatch(api, q) && near(q, m, 1.3)); if (p) { f.tgt = p.pid; f._see = { x: p.x, y: p.y, z: p.z }; setMode(f, 'chase'); this.start(api, f); f._pre = 0.5; return; } if (f.modeT > POWER.peer) { setMode(f, 'count'); over(s); api.music('calm'); } return; }
    if (f.modeT > POWER.count) bye(api, f, by(s, HUSH.rest));
  },
  event(api, ev) { const f = api.state.foes.hush; if (ev.t === 'wipe' && f && f._roam) rest(api, f, 25); },
};
