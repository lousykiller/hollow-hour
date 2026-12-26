// COOK SUET. Blind; he only hears. Sneak past him in act 2, then fight him with his own bells: hot, plated, put away.
import { SUET, BELL_TARGET, LAMPS, CLUTTER } from '../../shared/foes.js'; import { SCENES } from '../../shared/scenes.js';
import { ordersOf } from '../../shared/deal.js';
import { pulled } from './pull.js'; import { scatter, treadOn } from './mess.js';
import { clutter, below, hurry, enough, straight, LOW } from './cellar.js';
import { listenAt, breathing, stopEar } from './listen.js';
import { caseOf, released, release, list, upright, awake, near, dist, clamp, clear, spawn, drop, dropAll, setMode, go, stepTo, tryReach, trail, caught, blow, by, yawTo, turn, wrap, suspect, heardYou, cast, gagged, later, canCatch, knows, learn, teach } from './util.js';

const HERE = o => o.x > -19.5 && o.x < -9 && o.z > -20.5 && o.z < -7 && o.y > -1.5 && o.y < 3; // the kitchen
const PAT = ['ki_pat_1', 'ki_pat_2', 'ki_pat_3', 'ki_pat_4'];
const lane = (p, a, b) => { const l = Math.max(0.1, dist(a, b)), dx = (b.x - a.x) / l, dz = (b.z - a.z) / l, k = clamp((p.x - a.x) * dx + (p.z - a.z) * dz, 0, l); return Math.hypot(p.x - a.x - dx * k, p.z - a.z - dz * k); }; // how far p stands from the line a to b
function charge(api, f, to, why) { f.yaw = yawTo(f, to); f._to2 = { x: to.x, y: f.y, z: to.z }; f._why = why; f._len = Math.min(cast(api, f, 14) - 0.5, 14); f._run = 0; Object.assign(f, { lx: +f.x.toFixed(2), lz: +f.z.toFixed(2), lyaw: +f.yaw.toFixed(3), len: +Math.max(1, Math.min(f._len, dist(f, to) + 0.4)).toFixed(1) }); /* what the floor shows */ f.dx = -Math.sin(f.yaw); f.dz = -Math.cos(f.yaw); f.tell = 0; setMode(f, 'listen'); f._tell = f._tl = BELL_TARGET[why] ? SUET.bellTell : SUET.tell; f._v = BELL_TARGET[why] ? SUET.bellCharge : SUET.charge; api.sfx('suet_roar', f.x, f.y + 2, f.z); }
// The lamps over the stove take every crash with him: they stutter and come back lower, down to moonlight and no further. A lost fight begins again with as much light as the bells already rung have left.
const lamps = (api, worse = 0) => { const s = api.state, F = s.flags; if (!F.power_on) return; F.suet_dark = Math.min(9, (F.suet_dark || 0) + worse); const n = Math.min(LAMPS.last, LAMPS.first + F.suet_dark), k = 'fail' + (worse && s.lights.kitchen === 'fail' + n ? n + 1 : n); if (s.lights.kitchen !== k && (worse || !/^fail/.test(s.lights.kitchen))) api.light('kitchen', k); };
export default {
  id: 'suet',
  step(api, dt) {
    const s = api.state, st = s.step, boss = st === 'a2_boss' || st === 'a2_soup', stealth = st === 'a2_sneak' || st === 'a2_fuses' || st === 'a2_valve'; let f = s.foes.suet; clutter(api);
    if (!boss && !stealth) { if (f && f._k) drop(s, 'suet'); dropAll(s, 'cleaver_'); if (s.boss?.id === 'suet') s.boss = null; if (s.mess) delete s.mess; return; }
    if (boss) treadOn(api);
    if (!f || !f._k) { const was = boss && f; /* he has just lost you in the main hall: he goes all the way back to his stove on foot, and you hear him go */ f = spawn(s, 'suet', 'suet', was ? { x: f.x, y: f.y, z: f.z, ry: f.yaw * 180 / Math.PI } : api.anchors.ki_suet, 'idle', { _k: 1, tell: 0, _pat: 0, _quiet: 4 }); }
    const calm = !!s.flags.suet_calm; if (boss && !calm && f.mode === 'sit') { s.flags.suet_hits = 3; s.flags.suet_calm = 0; f._rel = undefined; f._said = 0; setMode(f, 'idle'); f._quiet = 2; s.boss = null; } // a wrong supper: one more charge
    // They come back in: on tiptoe, one pan, a silence, and a stomach (the scene cook_again; Rama, 2026-12-24). Once a night, and the fight is on from the moment it ends.
    if (boss && !calm && !s.boss && st === 'a2_boss' && s.flags.cook_done && SCENES.cook_again) {
      if (!s.flags.cook_again && !s.flags.over_suet && !s.flags.suet_hits && !s.scene && upright(s).some(p => p.room === 'kitchen')) { s.flags.cook_again = 1; f._met = 1; api.music('calm'); api.scene('cook_again'); lamps(api); /* the scene keeps them low until its last second, so they are on already when it ends */ return; }
      if (!s.flags.cook_again && (f._door = (f._door || 0) - dt) <= 0 && api.noises.some(n => n.pid && n.r > 2.5 && s.players[n.pid]?.room === 'dining' && Math.hypot(n.x + 14, n.z + 8) < 7)) { f._door = 4.5; api.sfx('suet_sniff', -14, 1.6, -9); } // they walk up to his door instead of creeping: behind it, somebody sniffs
      if (f._met && s.scene) return;
      if (f._met) { const q = api.anchors.ki_suet; f._met = 0; Object.assign(f, { x: q.x, y: q.y, z: q.z, yaw: 172 * Math.PI / 180, _br: 0, _bell0: s.puz.bells?.n || 0, _quiet: 2.2, _lis: -0.1, _path: null, _tr: [], _idle: 36 }); setMode(f, 'listen'); }
    }
    // a breath between the chase and the fight: he goes back to his stove, and for a while he only mutters. A bell or a racket ends it at once.
    if (boss && !calm && !s.boss && st === 'a2_boss' && f._br === undefined) { f._br = SUET.breath; f._bell0 = s.puz.bells?.n || 0; f._quiet = SUET.breath; f._lis = SUET.breath; f._path = null; api.music('calm'); }
    if (f._br > 0 && boss && !calm && f.mode !== 'grab') { const out = !HERE(f) && (f._out = (f._out || 0) + dt) < 30; f._br -= dt; if (out || st === 'a2_boss' && s.flags.cook_done && !s.flags.cook_again && !s.flags.over_suet && !s.flags.suet_hits) f._br = Math.max(f._br, 3); /* the fight never begins behind a closed door: however long they take to come back, the scene is first */ if ((s.puz.bells?.n || 0) !== f._bell0) f._br = 0; else { learn(s, 'suet'); trail(f, api.t); if (go(api, f, api.anchors.ki_suet, out ? SUET.home : SUET.walk, dt) === 'go') setMode(f, 'walk'); else { turn(f, yawTo(f, api.anchors.ki_soup), 2, dt); setMode(f, 'listen'); if (!f._mut && api.quiet()) { f._mut = 1; api.say('a2_suet_mutter', { who: 'suet' }); } } return; } }
    if (boss && !calm && s.boss?.id !== 'suet') { s.boss = { id: 'suet', ph: 1, t: 0, prog: s.flags.suet_hits || 0, goal: ordersOf(s).length, need: ordersOf(s)[s.flags.suet_hits || 0] || null, cold: 0 }; f._bell = s.puz.bells?.n || 0; api.music('suet'); lamps(api); }
    if (boss && calm && s.lights.kitchen !== 'on' && s.flags.power_on) api.light('kitchen', 'on');
    if (boss && calm && !(f.mode === 'stunned' && f.modeT < f._stun)) { if (s.boss?.id === 'suet') { s.boss = null; dropAll(s, 'cleaver_'); } if (released(s, 'suet', s.flags.soup_eaten)) { if (f.mode !== 'unmasked') setMode(f, 'unmasked'); if (release(api, f, dt, caseOf(s, 'suet') ? [[17, 'a2_suet_rest_1', 'suet'], [21.5, 'a2_suet_rest_2', 'suet']] : [[0, 'a2_suet_rest_1', 'suet'], [4.5, 'a2_suet_rest_2', 'suet']], caseOf(s, 'suet') ? 24 : 0)) s.flags.suet_rest = 1; return; } const t = api.anchors.ki_soup, q = { x: t.x - 1.6, y: 0, z: t.z - 1.2 }; if (f.mode !== 'sit') { if (go(api, f, q, 1.3, dt) !== 'there') setMode(f, 'walk'); else { f.yaw = yawTo(f, t); setMode(f, 'sit'); if (!f._said && !s.flags.over_suet) { f._said = 1; api.say('a2_suet_sit_1', { who: 'suet' }); later(api, 2.5, 'a2_suet_sit_2', 'suet'); } } } return; }
    if (!knows(s, 'suet')) { if (boss) learn(s, 'suet'); else return this.lesson(api, f, dt); }
    if (s.boss?.won) { setMode(f, 'stunned'); s.boss.t += dt; this.cleavers(api, dt); if (f.modeT > 1 && pulled(api, f, dt)) s.flags.suet_calm = 1; return; } // three times shut in: he sits there, and they take the strings off him
    if (s.boss) s.boss.t += dt; trail(f, api.t); if (f.seat) return this.meal(api, f, dt); this.cleavers(api, dt); const here = f.low ? LOW : HERE, ps = upright(s).filter(here);
    if (f.mode === 'grab') { if (f.modeT > 1.6) { setMode(f, 'idle'); f._quiet = 3; } return; }
    if (f.mode === 'stunned') { if (f.modeT > f._stun) { if (f._puff) { f._puff = 0; api.music('suet'); api.sfx('suet_roar', f.x, 2, f.z); api.shake(0.4); } if (f._out2) { f._out2 = 0; api.sfx('door_burst', f.x, 1.2, f.z); api.sfx('suet_roar', f.x, 2, f.z); api.shake(0.8); api.emit({ t: 'fx', k: 'crash', x: f.x, y: 1, z: f.z, what: 'cold' }); lamps(api, 1); scatter(api, 'cold', { ...f, dx: 0, dz: -1 }); } /* put away, and for a moment it is over. The door does not hold him the first time */ setMode(f, 'shrug'); if (f._warm) { f._warm = 0; } } return; }
    if (f.mode === 'shrug') { if (f.modeT > (f._fury > 0 ? 0.9 : 1.6)) setMode(f, 'idle'); return; }
    // hurt, he stops waiting for bells. He goes at whoever makes a sound, two or three times running; creep or stand still and he goes at the last thing he heard
    if (boss && f._fury > 0 && !(f._tell > 0) && f.mode !== 'charge' && f.mode !== 'grab') { f._ring = null; f._thr = 0; /* a bell rung now is not lost: it is what he goes for when he has worn himself out */ const loud = ps.filter(p => api.noises.some(n => n.pid === p.pid && n.r > 2.5)).sort((a, b) => dist(a, f) - dist(b, f))[0], at = loud || (f._last && dist(f._last, f) > 1.6 ? f._last : api.anchors[PAT[Math.floor(api.rng() * 4)]]); if (loud) { heardYou(api, 'suet', loud.pid); f._last = { x: loud.x, y: 0, z: loud.z }; } f._fury--; charge(api, f, at, 'fury'); f._tell = f._tl = SUET.furyTell; f._v = SUET.furyCharge; return; }
    if (f.mode === 'throw') { if (f.modeT > SUET.throwT && !f._thr) { f._thr = 1; this.fling(api, f); } if (f.modeT > SUET.throwT + 0.7) { f._thr = 0; setMode(f, 'idle'); f._cd = SUET.throwCd; } return; }
    if (f.mode !== 'charge' && !(f._tell > 0) && gagged(api, f, dt, ['duck', 'colander', 'stockpot', 'certificate'])) { f._gagT = 0; setMode(f, 'shrug'); f.modeT = -0.6; return; }
    if (f._tell > 0) { f._tell -= dt; f.tell = clamp(1 - f._tell / (f._tl || SUET.tell), 0, 1); if (f._tell <= 0) { f.tell = 0; setMode(f, 'charge'); } return; }
    if (f.mode === 'charge') return this.run(api, f, ps, dt);
    // bells: he runs at whatever rings, from anywhere in the room
    const b = s.puz.bells; if (boss && b && b.n !== f._bell) { f._bell = b.n; f._ring = { k: b.last, t: s.flags.suet_still ? by(s, SUET.bellLag) : SUET.first, by: b.by, w: 0 }; f._idle = 0; f._demo = 0; if (!s.flags.suet_still) { s.flags.suet_still = 1; api.say('a2_still', { who: 'voice', now: 1 }); } }
    // The kitchen shows them once what it is good for: a bell rings by itself, he runs at it, and it hurts. It is the wrong one, and nobody is caught by it. Again if they get nowhere.
    if (boss && s.boss && b && ps.length && !f._ring && !(f._fury > 0) && (b.n && s.boss.t < 1 ? (f._idle = 0) : (f._idle = (f._idle ?? 37.5) + dt) > 40) && api.quiet()) { f._idle = 0; f._demo = 1; const k = s.boss.need === 'cold' ? 'dresser' : 'cold', q = api.anchors[{ dresser: 'ki_bell_2', cold: 'ki_bell_3' }[k]]; b.last = k; b.n++; b.t = api.t; b.by = null; f._bell = b.n; f._ring = { k, t: 1.6 }; api.sfx('bell', q.x, q.y + 2, q.z); s.flags.suet_shown = s.flags.suet_shown || api.t; }
    if (f._ring) { f._ring.t -= dt; const stir = !f._demo && this.stirs(api, f._ring, ps, dt); if (stir) { heardYou(api, 'suet', stir.pid); const first = !s.flags.suet_stir; s.flags.suet_stir = 1; f._ring = null; f._demo = first ? 1 : 0; /* the first time it only knocks them over, and they get up by themselves */ if (!first) api.say('a2_suet_hears', { who: 'suet' }); return charge(api, f, stir, 'noise'); } const t = api.anchors[BELL_TARGET[f._ring.k]]; turn(f, yawTo(f, t), 5, dt); setMode(f, 'listen'); if (f._ring.t <= 0) { const k = f._ring.k; f._ring = null; charge(api, f, t, f._demo ? 'show' : k); } return; }
    const got = tryReach(api, f, ps.filter(p => f.low && p.anim !== 'walk' && p.anim !== 'run' ? dist(p, f) < CLUTTER.touch : !p.sneak || dist(p, f) < 0.8), SUET.reach, 0.5, dt); if (got) return this.take(api, f, got); if (f._rch) { setMode(f, 'listen'); return; }
    f._quiet = Math.max(0, f._quiet - dt); f._cd = Math.max(0, (f._cd ?? 4) - dt);
    // somebody is knocking on the hatch: he goes to it, and only a real racket takes him away
    const knock = stealth && (s.puz.hatch?.until ?? 0) > api.t, { heard: n, notice } = f._quiet ? {} : suspect(api, f, dt, { keep: SUET.wary }); /* a little longer than a moment, unless it is loud (shared/hearing.js) */
    if (n) { f._quiet = 1.2; f._n = (f._n || 0) + 1; const d = dist(f, n); if (d > 4 && !f._cd && boss) { f._aim = { x: n.x, y: n.y, z: n.z }; f.yaw = yawTo(f, n); setMode(f, 'throw'); api.sfx('suet_grunt', f.x, 2, f.z); return; } api.say('a2_suet_hears', { who: 'suet' }); if (f.y < -0.4 && !straight(api, f, n)) { hurry(f, n); return; } return charge(api, f, n, 'noise'); }
    if (notice && !knock && !(f._cock > 6)) { f._cock = (f._cock || 0) + dt; if (f.low) f._spot = { x: notice.x, y: notice.y, z: notice.z }; if (f.mode !== 'listen') { setMode(f, 'listen'); api.sfx('suet_sniff', f.x, 2, f.z); } turn(f, yawTo(f, notice), 3, dt); return; } if (!notice) f._cock = 0; // he has stopped, and his head has come round
    if (knock) { const q = SUET.hatch; if (dist(f, q) > 0.4) { go(api, f, q, SUET.walk * 1.7, dt); setMode(f, 'walk'); if (f.y > -0.5) f.low = 0; f._go = null; } else { turn(f, Math.PI, 5, dt); setMode(f, 'listen'); } f._lis = by(s, SUET.listen); return; }
    // he cannot see a cupboard door, and he can hear what breathes behind it
    const br = !boss && breathing(api, f); if (br && here(br)) { const r = listenAt(api, f, br, dt); if (r === 'taken') return this.take(api, f, br); if (r === 'fooled') { f._quiet = 1; f._lis = by(s, SUET.listen); f._pat = (f._pat + 2) % 4; } return; } if (f.ear) stopEar(f);
    if (stealth && below(api, f, dt)) return; // something fell in the cellar (cellar.js)
    // walk his rounds, stopping to listen
    f._lis = (f._lis ?? by(s, SUET.listen)) - dt; if (f._lis < 0) { if (f.mode !== 'listen' && api.rng() < 0.4) api.say('a2_suet_mutter', { who: 'suet' }); setMode(f, 'listen'); if (f._lis < -SUET.listenT) f._lis = by(s, SUET.listen); return; }
    const q = api.anchors[PAT[f._pat]], r = go(api, f, q, SUET.walk, dt); setMode(f, 'walk'); if (r !== 'go') f._pat = (f._pat + (r === 'stuck' ? 2 : 1)) % 4;
  },
  // The lesson: he cannot see you, and he can hear a pan. One falls at the other end of the kitchen, he flattens it, and he is sorry.
  lesson(api, f, dt) {
    const s = api.state, ps = upright(s).filter(HERE), L = f._les ||= { ph: 0, t: 0 }; L.t += dt; const on = ph => { L.ph = ph; L.t = 0; };
    if (L.ph === 0) { const r = go(api, f, api.anchors[PAT[f._pat]], SUET.walk * 0.8, dt); setMode(f, 'walk'); if (r !== 'go') f._pat = (f._pat + 1) % 4; if (ps.some(p => dist(p, f) < 9 && clear(api, p, f, 1.5, 1.6)) || ps.length && L.t > 40) on(1); return; }
    if (L.ph === 1) { setMode(f, 'listen'); if (L.t < 1.5) return; // where: far from everybody, with a straight run at it
      const spots = [...PAT, ...Object.values(BELL_TARGET)].map(id => api.anchors[id]).filter(q => dist(q, f) > 3.2 && clear(api, f, q, 0.9, 0.9)), far = q => Math.min(...ps.map(p => dist(p, q)), 20) + 3 * Math.min(...ps.map(p => lane(p, f, q)), 2); const q = spots.sort((a, b) => far(b) - far(a))[0] || { x: f.x, y: 0, z: f.z - 2 };
      L.at = { x: q.x, y: 0, z: q.z }; api.emit({ t: 'fx', k: 'crash', x: q.x, y: 1, z: q.z, what: 'pan' }); api.sfx('pot_clang', q.x, 0.4, q.z); on(2); return; }
    if (L.ph === 2) { turn(f, yawTo(f, L.at), 4, dt); if (L.t > 0.7) { charge(api, f, L.at, 'lesson'); on(3); } return; }
    if (L.ph === 3) { if (f._tell > 0) { f._tell -= dt; f.tell = clamp(1 - f._tell / SUET.tell, 0, 1); if (f._tell <= 0) { f.tell = 0; setMode(f, 'charge'); } return; }
      const m = SUET.charge * dt; f.x += f.dx * m; f.z += f.dz * m; f._run += m; for (const p of ps) if (dist(p, f) < 1.1) blow(api, p, f, 'suet', 6, 2);
      if (f._run >= f._len || dist(f, L.at) < 0.6) { api.emit({ t: 'fx', k: 'crash', x: f.x, y: 0.6, z: f.z, what: 'pan' }); api.sfx('pot_clang', f.x, 0.3, f.z); api.sfx('suet_thud', f.x, 1, f.z); api.shake(0.45); f._stun = 1; setMode(f, 'stunned'); on(4); } return; }
    if (L.t > 1.1 && f.mode === 'stunned') { setMode(f, 'shrug'); teach(api, 'teach_suet', 'suet', 0.3); }
    if (L.t > 2.7 && f.mode === 'shrug') setMode(f, 'listen');
    if (L.t > 4.2) { learn(s, 'suet'); f._les = null; f._quiet = 1.5; f._lis = SUET.listen[0]; f._path = null; }
  },
  // The first guest he finds is not hurt. He sits them down in a bib, sets out an empty bowl, and stands behind the chair, listening.
  // While he listens to one spoon, everyone else can walk straight past him. Stop eating, or get up, and he takes you.
  take(api, f, p) {
    const s = api.state; enough(f); if (s.flags.suet_met || s.boss || p.st !== 'ok') return caught(api, f, p, 'suet'); s.flags.suet_met = 1; const c = SUET.seat;
    Object.assign(f, { seat: p.pid, _st: 0, _bad: 0, _warn: 0, _rch: null, _tell: 0, tell: 0 }); setMode(f, 'listen'); api.tp(p.pid, c.x, c.y, c.z, yawTo(c, api.anchors.ki_soup)); api.emit({ t: 'scare', k: 'suet_seat', to: p.pid, x: f.x, y: f.y, z: f.z }); api.say('case_suet_sit', { who: 'suet' }); api.sfx('bib', c.x, 1, c.z);
  },
  meal(api, f, dt) {
    const s = api.state, p = s.players[f.seat], b = s.puz.bowl; if (f.low) { /* he found them in the cellar: they sit upstairs with the bib on, and hear him come up after them. Supper begins when he is there; get up before that, and he only finds an empty chair */ f._go = null; f.low = f.y < -0.5 ? 1 : 0; f._st = 0; f._bad = 0; if (!p || p.st !== 'ok' || f.modeT > 1.5 && dist(p, SUET.seat) > 1.6) { f.seat = null; return; } go(api, f, SUET.behind, 3.2, dt); setMode(f, 'walk'); return; } f._st += dt; const back = SUET.behind; if (dist(f, back) > 0.3) { if (f._st > 1) go(api, f, back, 2.2, dt); setMode(f, 'walk'); } else { setMode(f, 'listen'); turn(f, yawTo(f, SUET.seat), 4, dt); }
    const stop = quiet => { f.seat = null; f.tell = 0; f._quiet = quiet; f._lis = -0.1; };
    if (!p || p.st !== 'ok') return stop(3); const solo = list(s).filter(q => q.st !== 'away').length < 2, good = dist(p, SUET.seat) < 1.2 && (f._st < 6 || !b || b.pid === f.seat && !!b.ok); f._bad = good ? Math.max(0, f._bad - dt * 2) : f._bad + dt; f.tell = clamp(f._bad / 3, 0, 1);
    if (f._bad > 1.5 && !f._warn) { f._warn = 1; api.say('case_suet_listen', { who: 'suet' }); api.sfx('suet_sniff', f.x, 2, f.z); } if (f._bad < 0.2) f._warn = 0;
    if (f._bad > 3) { stop(3); return caught(api, f, p, 'suet'); }
    if (!f._bark && f._st > 7) { f._bark = 1; api.say('case_suet_empty', { who: p.pid }); }
    const past = !solo && list(s).some(q => q.pid !== p.pid && q.st === 'ok' && (q.room === 'cellarstair' || q.room === 'cellar')); if (f._st > SUET.meal[Math.min(3, list(s).length - 1)] + (past || solo ? 0 : 6)) { stop(9); f._pat = 3; api.say('case_suet_seconds', { who: 'suet' }); } // he shuffles off to fetch more
  },
  run(api, f, ps, dt) {
    const s = api.state, B = s.boss, step = (f._v || SUET.charge) * dt; f.x += f.dx * step; f.z += f.dz * step; f._run += step;
    for (const p of ps) { const ax = p.x - f.x, az = p.z - f.z, al = ax * f.dx + az * f.dz, off = Math.abs(ax * f.dz - az * f.dx); if (canCatch(api, p) && al > -0.3 && al < 0.9 && off < SUET.lane + 0.25 && p.y - f.y < 1) { if (!f._demo) return this.take(api, f, p); blow(api, p, f, 'suet', 6, 2); } }
    if (s.foes.suet !== f) return; if (f._run < f._len && dist(f, f._to2) > 0.7) return;
    if (f._why === 'noise') f._demo = 0; const target = f._why === 'show' || BELL_TARGET[f._why]; /* 'show': the bell that rang by itself, right or wrong for nobody */ if (!target) { if (f._run >= f._len - 0.3) { api.sfx('suet_thud', f.x, 1, f.z); api.shake(0.3); f._stun = f._why === 'fury' ? 0.7 : 1.2; setMode(f, 'stunned'); } else { setMode(f, 'listen'); f._quiet = 0.4; f._lis = -0.1; } return; }
    const what = f._why === 'show' ? s.puz.bells?.last : f._why; api.emit({ t: 'fx', k: 'crash', x: f.x, y: 1, z: f.z, what }); scatter(api, what, f); if (f._why !== 'show') lamps(api, 1); api.shake(0.7); api.noise(f.x, 0, f.z, 0.1);
    if (B && f._why === B.need) { B.prog++; s.flags.suet_hits = B.prog; B.need = ordersOf(s)[B.prog] || null; api.sfx('crash_' + f._why, f.x, 1, f.z); f._stun = SUET.stun; f._fury = SUET.fury[B.prog] || 0; api.say('a2_suet_' + f._why, { who: 'suet' }); setMode(f, 'stunned'); if (B.prog === 2 && ordersOf(s).length > 2) { f._stun += SUET.puff; f._puff = 1; api.music('calm'); } /* half way: he slides down and has to get his breath, and so do they. Then he is angrier */ if (B.prog === 3) { f._stun += 1; f._out2 = 1; } if (B.prog >= ordersOf(s).length) { B.cold = 1; B.ph = 2; B.won = 1; f._out2 = 0; f._fury = 0; } }
    else { api.sfx('pot_clang', f.x, 2, f.z); f._stun = 1.6; setMode(f, 'stunned'); api.say('a2_suet_wrong', { who: 'suet' });  }
  },
  // A bell has rung and he is listening. Whoever rang it and takes a step, on tiptoe or not, is what he goes for; so is any friend who walks, runs or talks. (Rama and the kids, 2026-12-24.)
  // `still` seconds first, to take the thumb off the stick. Once he has chosen his line (the mark on the floor) they may run.
  stirs(api, R, ps, dt) { R.w += dt; const p = ps.find(q => q.pid === R.by); if (R.w < SUET.still) return null; if (p) { R.x ??= p.x; R.z ??= p.z; if (Math.hypot(p.x - R.x, p.z - R.z) > SUET.stir) return p; } return ps.find(q => api.noises.some(n => n.pid === q.pid && n.r > 2.5)) || null; },
  fling(api, f) { const s = api.state, i = (f._cl = ((f._cl || 0) + 1) % 4), t = f._aim, d = Math.max(1, dist(f, t)); s.foes['cleaver_' + i] = { kind: 'cleaver', x: f.x, y: 1.5, z: f.z, yaw: yawTo(f, t), mode: 'fly', modeT: 0, tgt: null, vis: 1, _vx: (t.x - f.x) / d * SUET.cleaver, _vz: (t.z - f.z) / d * SUET.cleaver, _l: cast(api, f, 16) - 0.2, _d: 0 }; api.sfx('cleaver', f.x, 1.5, f.z); },
  cleavers(api, dt) { const s = api.state; for (const [id, c] of Object.entries(s.foes)) if (c.kind === 'cleaver') { if (c.mode === 'stuck') { if (c.modeT > 8) delete s.foes[id]; continue; } c.x += c._vx * dt; c.z += c._vz * dt; c._d += SUET.cleaver * dt; for (const p of upright(s)) if (dist(p, c) < 0.5 && Math.abs(p.y) < 1 && !p.sneak) { blow(api, p, { x: c.x - c._vx * 0.1, z: c.z - c._vz * 0.1 }, 'suet', 4); c._d = 99; } if (c._d >= c._l) { c.mode = 'stuck'; c.modeT = 0; api.emit({ t: 'fx', k: 'cleaver_stick', x: c.x, y: c.y, z: c.z }); api.sfx('cleaver_stick', c.x, c.y, c.z); } } },
  event(api, ev) { if (ev.t === 'wipe') { const s = api.state; if (s.flags.suet_dark) s.flags.suet_dark = s.flags.suet_hits || 0; if (s.boss?.id === 'suet' && s.lights.kitchen !== 'on' && s.flags.power_on) api.light('kitchen', 'on'); if (s.foes.suet?._k) drop(s, 'suet'); dropAll(s, 'cleaver_'); if (s.boss?.id === 'suet') s.boss = null; } },
};
