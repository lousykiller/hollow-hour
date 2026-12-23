// COOK SUET. Blind; he only hears. Sneak past him in act 2, then fight him with his own bells: hot, plated, put away.
import { SUET, BELL_TARGET } from '../../shared/foes.js';
import { list, upright, awake, near, dist, clamp, spawn, drop, dropAll, setMode, go, stepTo, tryReach, trail, caught, blow, by, yawTo, turn, wrap, hear, cast, gagged, later, canCatch } from './util.js';

const HERE = o => o.x > -19.5 && o.x < -9 && o.z > -20.5 && o.z < -7 && o.y > -1.5 && o.y < 3; // the kitchen
const PAT = ['ki_pat_1', 'ki_pat_2', 'ki_pat_3', 'ki_pat_4'];
function charge(api, f, to, why) { f.yaw = yawTo(f, to); f._to2 = { x: to.x, y: f.y, z: to.z }; f._why = why; f._len = Math.min(cast(api, f, 14) - 0.5, 14); f._run = 0; f.dx = -Math.sin(f.yaw); f.dz = -Math.cos(f.yaw); f.tell = 0; setMode(f, 'listen'); f._tell = SUET.tell; api.sfx('suet_roar', f.x, f.y + 2, f.z); }
export default {
  id: 'suet',
  step(api, dt) {
    const s = api.state, st = s.step, boss = st === 'a2_boss' || st === 'a2_soup', stealth = st === 'a2_sneak' || st === 'a2_fuses' || st === 'a2_valve'; let f = s.foes.suet;
    if (!boss && !stealth) { if (f && f._k) drop(s, 'suet'); dropAll(s, 'cleaver_'); if (s.boss?.id === 'suet') s.boss = null; return; }
    if (!f || !f._k) { f = spawn(s, 'suet', 'suet', api.anchors.ki_suet, 'idle', { _k: 1, tell: 0, _pat: 0, _quiet: 4 }); }
    if (boss && s.boss?.id !== 'suet') { s.boss = { id: 'suet', ph: 1, t: 0, prog: s.flags.suet_hits || 0, goal: 3, need: SUET.need[s.flags.suet_hits || 0] || null, cold: 0 }; f._bell = s.puz.bells?.n || 0; api.music('suet'); }
    if (st === 'a2_soup') { if (s.flags.soup_eaten) { if (f.mode !== 'unmasked') { setMode(f, 'unmasked'); s.flags.suet_rest = 1; api.say('a2_suet_rest_1', { who: 'suet' }); later(api, 4.5, 'a2_suet_rest_2', 'suet'); api.music('calm'); } if (s.boss) s.boss.ph = 3; return; } const t = api.anchors.ki_soup, q = { x: t.x - 1.6, y: 0, z: t.z - 1.2 }; if (f.mode !== 'sit') { if (go(api, f, q, 1.3, dt) !== 'there') setMode(f, 'walk'); else { f.yaw = yawTo(f, t); setMode(f, 'sit'); api.say('a2_suet_sit_1', { who: 'suet' }); later(api, 2.5, 'a2_suet_sit_2', 'suet'); } } return; }
    if (s.boss) s.boss.t += dt; trail(f, api.t); this.cleavers(api, dt); const ps = upright(s).filter(HERE);
    if (f.mode === 'grab') { if (f.modeT > 1.6) { setMode(f, 'idle'); f._quiet = 3; } return; }
    if (f.mode === 'stunned') { if (f.modeT > f._stun) { setMode(f, 'shrug'); if (f._warm) { f._warm = 0; } } return; }
    if (f.mode === 'shrug') { if (f.modeT > 1.6) setMode(f, 'idle'); return; }
    if (f.mode === 'throw') { if (f.modeT > SUET.throwT && !f._thr) { f._thr = 1; this.fling(api, f); } if (f.modeT > SUET.throwT + 0.7) { f._thr = 0; setMode(f, 'idle'); f._cd = SUET.throwCd; } return; }
    if (f.mode !== 'charge' && !(f._tell > 0) && gagged(api, f, dt, ['duck', 'colander', 'stockpot', 'certificate', 'petdog', 'roadie'])) { setMode(f, 'shrug'); f.modeT = 0.3; return; }
    if (f._tell > 0) { f._tell -= dt; f.tell = clamp(1 - f._tell / SUET.tell, 0, 1); if (f._tell <= 0) { f.tell = 0; setMode(f, 'charge'); } return; }
    if (f.mode === 'charge') return this.run(api, f, ps, dt);
    // bells: he runs at whatever rings, from anywhere in the room
    const b = s.puz.bells; if (boss && b && b.n !== f._bell) { f._bell = b.n; f._ring = { k: b.last, t: by(s, SUET.bellLag) };  }
    if (f._ring) { f._ring.t -= dt; const t = api.anchors[BELL_TARGET[f._ring.k]]; turn(f, yawTo(f, t), 5, dt); setMode(f, 'listen'); if (f._ring.t <= 0) { const k = f._ring.k; f._ring = null; charge(api, f, t, k); } return; }
    const got = tryReach(api, f, ps.filter(p => !p.sneak || dist(p, f) < 0.8), SUET.reach, 0.5, dt); if (got) return caught(api, f, got, 'suet'); if (f._rch) { setMode(f, 'listen'); return; }
    f._quiet = Math.max(0, f._quiet - dt); f._cd = Math.max(0, (f._cd ?? 4) - dt);
    const n = f._quiet ? null : hear(api, f, SUET.hear, HERE);
    if (n) { f._quiet = 1.2; f._n = (f._n || 0) + 1; const d = dist(f, n); if (d > 4 && !f._cd && boss) { f._aim = { x: n.x, y: n.y, z: n.z }; f.yaw = yawTo(f, n); setMode(f, 'throw'); api.sfx('suet_grunt', f.x, 2, f.z); return; } api.say('a2_suet_hears', { who: 'suet' }); return charge(api, f, n, 'noise'); }
    // walk his rounds, stopping to listen
    f._lis = (f._lis ?? by(s, SUET.listen)) - dt; if (f._lis < 0) { if (f.mode !== 'listen' && api.rng() < 0.4) api.say('a2_suet_mutter', { who: 'suet' }); setMode(f, 'listen'); if (f._lis < -SUET.listenT) f._lis = by(s, SUET.listen); return; }
    const q = api.anchors[PAT[f._pat]], r = go(api, f, q, SUET.walk, dt); setMode(f, 'walk'); if (r !== 'go') f._pat = (f._pat + (r === 'stuck' ? 2 : 1)) % 4;
  },
  run(api, f, ps, dt) {
    const s = api.state, B = s.boss, step = SUET.charge * dt; f.x += f.dx * step; f.z += f.dz * step; f._run += step;
    for (const p of ps) { const ax = p.x - f.x, az = p.z - f.z, al = ax * f.dx + az * f.dz, off = Math.abs(ax * f.dz - az * f.dx); if (canCatch(api, p) && al > -0.3 && al < 0.9 && off < SUET.lane + 0.25 && p.y < 1) return caught(api, f, p, 'suet'); }
    if (s.foes.suet !== f) return; if (f._run < f._len && dist(f, f._to2) > 0.7) return;
    const target = BELL_TARGET[f._why]; if (!target) { if (f._run >= f._len - 0.3) { api.sfx('suet_thud', f.x, 1, f.z); api.shake(0.3); f._stun = 1.2; setMode(f, 'stunned'); } else { setMode(f, 'listen'); f._quiet = 0.8; f._lis = -0.1; } return; }
    api.emit({ t: 'fx', k: 'crash', x: f.x, y: 1, z: f.z, what: f._why }); api.shake(0.7); api.noise(f.x, 0, f.z, 0.1);
    if (B && f._why === B.need) { B.prog++; s.flags.suet_hits = B.prog; B.need = SUET.need[B.prog] || null; api.sfx('crash_' + f._why, f.x, 1, f.z); f._stun = SUET.stun; api.say('a2_suet_' + f._why, { who: 'suet' }); setMode(f, 'stunned'); if (B.prog >= 3) { B.cold = 1; B.ph = 2; s.flags.suet_calm = 1; } }
    else { api.sfx('pot_clang', f.x, 2, f.z); f._stun = 1.6; setMode(f, 'stunned'); api.say('a2_suet_wrong', { who: 'suet' });  }
  },
  fling(api, f) { const s = api.state, i = (f._cl = ((f._cl || 0) + 1) % 4), t = f._aim, d = Math.max(1, dist(f, t)); s.foes['cleaver_' + i] = { kind: 'cleaver', x: f.x, y: 1.5, z: f.z, yaw: yawTo(f, t), mode: 'fly', modeT: 0, tgt: null, vis: 1, _vx: (t.x - f.x) / d * SUET.cleaver, _vz: (t.z - f.z) / d * SUET.cleaver, _l: cast(api, f, 16) - 0.2, _d: 0 }; api.sfx('cleaver', f.x, 1.5, f.z); },
  cleavers(api, dt) { const s = api.state; for (const [id, c] of Object.entries(s.foes)) if (c.kind === 'cleaver') { if (c.mode === 'stuck') { if (c.modeT > 8) delete s.foes[id]; continue; } c.x += c._vx * dt; c.z += c._vz * dt; c._d += SUET.cleaver * dt; for (const p of upright(s)) if (dist(p, c) < 0.5 && Math.abs(p.y) < 1 && !p.sneak) { blow(api, p, { x: c.x - c._vx * 0.1, z: c.z - c._vz * 0.1 }, 'suet', 4); c._d = 99; } if (c._d >= c._l) { c.mode = 'stuck'; c.modeT = 0; api.emit({ t: 'fx', k: 'cleaver_stick', x: c.x, y: c.y, z: c.z }); api.sfx('cleaver_stick', c.x, c.y, c.z); } } },
  event(api, ev) { if (ev.t === 'wipe') { const s = api.state; if (s.foes.suet?._k) drop(s, 'suet'); dropAll(s, 'cleaver_'); if (s.boss?.id === 'suet') s.boss = null; } },
};
