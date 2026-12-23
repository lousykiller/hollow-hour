// THE KEEPER, wearing the clock tower. Four phases that recall every boss: SOUND, SIGHT, LIGHT, then her song in the dark.
import { KEEPER as K } from '../../shared/foes.js';
import { list, upright, near, dist, clamp, spawn, drop, dropAll, setMode, go, caught, canCatch, blow, knock, by, sees, lit, yawTo, turn, size, gagged, wrap, later, released } from './util.js';
const PH = { a7_p1: 1, a7_p2: 2, a7_p3: 3, a7_p4: 4, a7_letgo: 5, end_minute: 5 }, BELL = { moon: 'to_bell_moon', star: 'to_bell_star', bird: 'to_bell_bird', door: 'to_bell_door' }, LENS = ['to_lens_1', 'to_lens_2', 'to_lens_3', 'to_lens_4'];
const LINE = { 1: 'a7_keeper_sound', 2: 'a7_keeper_sight', 3: 'a7_keeper_light' };
export default {
  id: 'keeper',
  step(api, dt) {
    const s = api.state, ph = PH[s.step]; let f = s.foes.keeper;
    if (!ph) { if (f && !/^a7_/.test(s.step || '')) drop(s, 'keeper'); dropAll(s, 'face_'); dropAll(s, 'aid_'); if (s.boss?.id === 'keeper') s.boss = null; return; }
    if (!f) f = spawn(s, 'keeper', 'keeper', api.anchors.to_keeper, 'idle', { arm: 'R', prog: 0 });
    if (s.boss?.id !== 'keeper' || s.boss.ph !== ph) { const old = s.boss?.id === 'keeper' ? s.boss.hand : 0; s.boss = { id: 'keeper', ph, t: 0, prog: 0, goal: ph === 1 ? by(s, K.hits) : ph === 3 ? 4 : 1, hand: old, slam: null, lens: s.flags.k_lens ? [...s.flags.k_lens] : [0, 0, 0, 0], shut: 0, jets: [], reg: 0, letgo: ph === 5 ? 1 : 0, hits: 0, scd: 4, bn: s.puz.greatbells?.n || 0, lastBell: null }; dropAll(s, 'face_'); if (ph < 4) drop(s, 'hush'); if (LINE[ph]) api.say(LINE[ph], { who: 'keeper' }); api.music(ph < 4 ? 'keeper' : 'lullaby'); if (ph === 4) { s.flags.keeper_dark = 1; api.light('tower', 'off'); } }
    const B = s.boss, ps = upright(s).filter(p => p.y > 18); B.t += dt; if (ph === 3) B.prog = B.lens.filter(v => v >= 1).length; f.prog = clamp((ph - 1 + (B.prog / B.goal || 0)) / 4, 0, 1); const prey = ps.reduce((a, p) => !a || dist(p, f) < dist(a, f) ? p : a, null); f.tgt = prey?.pid || null;
    if (ph === 5) { this.hush(api); B.hand = 0; if (s.flags.let_go) { f.open = clamp((f.open || 0) + dt / 3, 0, 1); if (f.open >= 1 && !s.flags.keeper_rest) { s.flags.keeper_rest = 1; setMode(f, 'rest'); } } else setMode(f, 'letgo'); if (f.mode !== 'rest') turn(f, 0, 2, dt); return; }
    if (ph === 4) { this.hush(api); B.hand = 0; setMode(f, 'dark'); return; }
    if (gagged(api, f, dt, ['roadie'])) { if (!B.bit) { B.bit = 1; api.say('a7_keeper_bitten', { who: 'keeper' }); later(api, 3, 'a7_roadie', 'wren'); } setMode(f, 'struck'); B.slam = null; return; }
    for (const id of ['aid_suet', 'aid_nettle', 'aid_thorne', 'aid_latch']) if (s.foes[id]?.modeT > 7) delete s.foes[id];
    if (B.t < 2.5) { if (prey) turn(f, yawTo(f, prey), 1.5, dt); return; } // a breath before each phase
    if (ph === 1) this.sound(api, f, B, ps, dt); else if (ph === 2) this.sight(api, f, B, ps, dt); else this.glass(api, f, B, ps, dt);
  },
  // Each freed resident comes back once to help. That is what the kindness was for.
  aid(api, id, at, mode) { const s = api.state, A = s.flags.aided ||= {}; if (A[id] || !released(s, id, s.flags[id + '_rest'])) return false; A[id] = 1; spawn(s, 'aid_' + id, id, { x: at.x, y: at.y ?? K.y, z: at.z }, mode, { ghost: 1, yaw: yawTo(at, { x: K.cx, z: K.cz }) }); api.say('help_' + id, { who: id }); api.sfx('ghost_arrive', at.x, K.y + 1.5, at.z); return true; },
  hush(api) { const s = api.state, h = s.foes.hush; if (!h) spawn(s, 'hush', 'hush', api.anchors.to_hush, 'sing'); else if (h.mode !== 'sing') setMode(h, 'sing'); },
  sweep(api, B, ps, dt, rate = 1) { // the minute hand, knee high: jump it
    B.hand = wrap(B.hand + K.handSpeed * rate * dt); const dx = -Math.sin(B.hand), dz = -Math.cos(B.hand);
    for (const p of ps) { const x = p.x - K.cx, z = p.z - K.cz, al = x * dx + z * dz, off = x * dz - z * dx; if (al > K.inner && al < K.handR && Math.abs(off) < K.handW && p.y - K.y < K.handH) if (blow(api, p, { x: p.x - dz * Math.sign(rate), z: p.z + dx * Math.sign(rate) }, 'keeper', 6, 1)) { api.sfx('brass_hit', p.x, p.y + 0.6, p.z); if (api.state.boss !== B) return false; } }
    return true;
  },
  slam(api, f, B, ps, dt, pick) { // a ring on the floor, a held breath, a fist
    const s = api.state; if (B.slam) { const q = B.slam; q.t += dt; turn(f, yawTo(f, q), 3, dt); setMode(f, 'slam'); if (q.t < q.dur) return null; B.slam = null; B.scd = by(s, K.slamCd); f._rec = 0.9; api.shake(0.8); api.emit({ t: 'fx', k: 'slam_ring', x: q.x, y: K.y, z: q.z }); api.sfx('keeper_slam', q.x, K.y, q.z); for (const p of ps) if (Math.hypot(p.x - q.x, p.z - q.z) < K.slamR && p.y - K.y < 1.4) { blow(api, p, q, 'keeper', 8); if (s.boss !== B) return null; } return q; }
    if (f._rec > 0) { f._rec -= dt; return null; } setMode(f, 'idle'); if (B.scd > 0) { B.scd -= dt; return null; } const t = pick(); if (!t) return null; f.arm = wrap(yawTo(f, t) - f.yaw) > 0 ? 'L' : 'R'; f.modeT = 0; B.slam = { x: t.x, z: t.z, t: 0, dur: K.tell, bell: t.bell || null }; api.sfx('keeper_windup', f.x, K.y + 5, f.z); return null;
  },
  sound(api, f, B, ps, dt) {
    const s = api.state, g = s.puz.greatbells; if (!this.sweep(api, B, ps, dt, 1 + B.hits * 0.12)) return;
    if (g && g.n !== B.bn) { B.bn = g.n; const a = api.anchors[BELL[g.last]]; if (a && g.last !== B.lastBell) { B.slam = { x: a.x, z: a.z, t: 0, dur: K.tell, bell: g.last }; f.arm = wrap(yawTo(f, a) - f.yaw) > 0 ? 'L' : 'R'; setMode(f, 'slam'); f.modeT = 0; api.sfx('keeper_windup', f.x, K.y + 5, f.z); } else api.toast('bell_cracked'); }
    if (B.t > 16 && B.hits < B.goal && !B.slam) { const k = Object.keys(BELL).find(q => q !== B.lastBell && q !== g?.last) || 'moon', a = api.anchors[BELL[k]]; if (this.aid(api, 'suet', { x: a.x * 0.88, z: K.cz + (a.z - K.cz) * 0.88 }, 'listen')) { B.slam = { x: a.x, z: a.z, t: -0.6, dur: K.tell, bell: k }; f.arm = wrap(yawTo(f, a) - f.yaw) > 0 ? 'L' : 'R'; setMode(f, 'slam'); f.modeT = 0; api.sfx('bell_big', a.x, K.y + 2, a.z); } }
    const hit = this.slam(api, f, B, ps, dt, () => ps.length && ps[Math.floor(api.rng() * ps.length)]); if (hit?.bell && s.boss === B) { B.hits++; B.prog = B.hits; B.lastBell = hit.bell; api.sfx('gears_break', hit.x, K.y + 2, hit.z); setMode(f, 'struck'); f._rec = 2.4; if (B.hits >= B.goal) s.flags.keeper_p1 = 1; }
  },
  sight(api, f, B, ps, dt) {
    const s = api.state, N = by(s, K.faces); setMode(f, 'search'); if (ps.length) turn(f, yawTo(f, api.anchors.to_regulator), 0.6, dt);
    if (!B.made) { B.made = 1; for (let i = 0; i < N; i++) { const a = api.anchors['to_face_' + (i % 4 + 1)], k = i > 3 ? 2.4 : 0; spawn(s, 'face_' + i, 'face', { x: a.x - Math.sign(a.x) * k * 0.4, y: a.y, z: a.z + (a.z < -19 ? k : -k) }, 'still', { pose: i % 5 }); } }
    let stare = false; if (size(s) === 1) { const T = 10, on = B.t % T < 6; s.flags.biscuit_busy = 1; const d = s.npcs.biscuit; if (d) { d.x = 2.5; d.y = K.y; d.z = -16; d.mode = on ? 'point' : 'shake'; } stare = on; if (on !== !!B.dog) { B.dog = +on; api.sfx(on ? 'dog_growl' : 'dog_whine', 2.5, K.y, -16); } }
    if (B.t > 9 && Object.values(s.foes).some(q => q.kind === 'face' && q.mode === 'creep' && ps.some(p => dist(p, q) < 3)) && this.aid(api, 'nettle', { x: 3, z: -11.5 }, 'watched')) B.held = 6; if (B.held > 0) { B.held -= dt; stare = true; }
    // the lamp gutters. For one breath nobody can see, and they all come at once
    B.dcd = (B.dcd ?? by(s, K.dark)) - dt; const gut = B.dcd < 0; if (gut && !B.gut) { B.gut = 1; api.light('tower', 'flicker'); api.sfx('lamp_gutter', 0, K.y + 3, K.cz); api.emit({ t: 'scare', k: 'faces_dark', x: K.cx, y: K.y, z: K.cz }); } if (B.dcd < -K.darkT) { B.gut = 0; B.dcd = by(s, K.dark) * (1 - B.reg * 0.35) * (0.85 + api.rng() * 0.3); api.light('tower', 'dim'); } if (gut && !(B.held > 0)) stare = false;
    for (const [id, q] of Object.entries(s.foes)) if (q.kind === 'face') { if (q.mode === 'grab') { if (q.modeT > 1.6) { setMode(q, 'still'); q._cd = 4; } continue; } q._cd = Math.max(0, (q._cd || 0) - dt);
      if (stare || q._cd || !gut && ps.some(p => sees(api, p, q, 0.55, 20))) { if (q.mode !== 'still') { setMode(q, 'still'); q.pose = (q.pose + 1) % 5; api.sfx('ratchet_stop', q.x, q.y + 1, q.z); } q._c = 0; if (!stare && !q._cd && (q._w = (q._w || 0) + dt) > 1) { q._w = 0; q._cd = by(s, K.windDown); api.sfx('winddown', q.x, q.y + 1, q.z); } continue; } // stare one down for a second and its spring runs out for a while
      const p = ps.reduce((a, o) => !a || dist(o, q) < dist(a, q) ? o : a, null); if (!p) continue; if (dist(p, q) < 1.05) { q._c = (q._c || 0) + dt; if (q._c > 0.4) { q._c = 0; caught(api, q, p, 'face'); if (s.boss !== B) return; } continue; } go(api, q, p, K.face * (1 + B.reg * 0.4) * (gut ? 2.4 : 1), dt); setMode(q, 'creep'); }
    const n = Object.values(s.players).filter(p => p.st === 'ok' && p.hold?.id === 'keeper:reg').length; if (n) B.reg = clamp(B.reg + dt / K.reg * (n > 1 ? 1.35 : 1), 0, 1); B.prog = B.reg; if (B.reg >= 1) { s.flags.keeper_p2 = 1; s.flags.biscuit_busy = 0; for (const q of Object.values(s.foes)) if (q.kind === 'face') setMode(q, 'still'); }
  },
  glass(api, f, B, ps, dt) {
    const s = api.state; if (B.t > 12 && ps.length && this.aid(api, 'thorne', { x: -5, z: -13 }, 'listen')) B.bound = 6; f.bound = B.bound > 0 ? 1 : 0; if (B.bound > 0) B.bound -= dt; else if (!this.sweep(api, B, ps, dt, -0.8)) return; const c = B.t % (K.shutEvery + K.shutT); const shut = c > K.shutEvery ? 1 : 0; if (shut !== B.shut) { B.shut = shut; B.open = null; if (shut && B.t > 14) { const i = B.lens.findIndex(v => v < 1), a = api.anchors[LENS[i]]; if (i >= 0 && this.aid(api, 'latch', { x: a.x * 0.8, z: K.cz + (a.z - K.cz) * 0.8 }, 'bow')) B.open = i; } api.sfx(shut ? 'shutters_close' : 'shutters_open', 0, K.y + 3, -19); } setMode(f, B.jets.length ? 'reach' : 'search');
    LENS.forEach((id, i) => { if (B.lens[i] >= 1) return; const a = api.anchors[id], n = shut && B.open !== i ? 0 : ps.filter(p => lit(api, p, a, K.cone, 9, 1.5)).length; if (!n) { B.lens[i] = Math.max(0, B.lens[i] - dt * 0.025); return; } B.lens[i] = Math.min(1, B.lens[i] + dt / K.burn * (1 + (n - 1) * 0.6)); if (B.lens[i] >= 1) { B.prog++; s.flags.k_lens = B.lens.map(v => (v >= 1 ? 1 : 0)); api.sfx('lens_burst', a.x, K.y + 1.5, a.z); api.emit({ t: 'fx', k: 'lens_burst', x: a.x, y: K.y + 1.5, z: a.z }); api.shake(0.5); setMode(f, 'struck'); if (B.prog >= 4) s.flags.keeper_p3 = 1; } });
    // he reaches for whoever holds a light on the glass. The hand closes where you were: move, and start again
    if (B.slam) { const q = B.slam, p = s.players[q.pid]; q.t += dt; f.tgt = q.pid; turn(f, yawTo(f, q), 3, dt); setMode(f, 'reach'); if (p?.st === 'ok' && q.t < q.dur - 0.65) { q.x = p.x; q.z = p.z; } if (q.t >= q.dur) { B.slam = null; B.rcd = by(s, K.reach) * (0.85 + api.rng() * 0.3); api.sfx('brass_close', q.x, K.y + 1, q.z); api.shake(0.4); const got = ps.find(o => Math.hypot(o.x - q.x, o.z - q.z) < K.reachR && o.y - K.y < 1.2 && canCatch(api, o)); if (got) { caught(api, f, got, 'keeper'); if (s.boss !== B) return; setMode(f, 'reach'); } } }
    else if ((B.rcd = (B.rcd ?? 7) - (B.bound > 0 ? 0 : dt)) <= 0 && ps.length) { const p = ps.find(o => LENS.some((id, i) => B.lens[i] < 1 && lit(api, o, api.anchors[id], K.cone, 9, 1.5))) || ps[Math.floor(api.rng() * ps.length)]; B.slam = { x: p.x, z: p.z, t: 0, dur: by(s, K.reachTell), grab: 1, pid: p.pid }; api.sfx('keeper_reach', p.x, K.y + 3, p.z); }
    B.jcd = (B.jcd ?? 2) - (B.bound > 0 ? 0 : dt); if (B.jcd <= 0 && ps.length) { B.jcd = by(s, K.jetEvery); const p = ps[Math.floor(api.rng() * ps.length)]; B.jets.push({ x: +p.x.toFixed(2), z: +p.z.toFixed(2), t: 0 }); api.sfx('steam_hiss', p.x, K.y, p.z); }
    for (const j of B.jets) { j.t += dt; if (j.t > K.jetTell && j.t < K.jetTell + 0.9) for (const p of ps) if (Math.hypot(p.x - j.x, p.z - j.z) < K.jetR) { blow(api, p, j, 'keeper', 5); if (s.boss !== B) return; } } B.jets = B.jets.filter(j => j.t < K.jetTell + 1.2);
  },
  prompts(api, pid, out) { const s = api.state, a = api.anchors.to_regulator; if (s.boss?.id === 'keeper' && s.boss.ph === 2 && s.boss.reg < 1) out.push({ id: 'keeper:reg', x: a.x, y: a.y + 1.2, z: a.z, label: 'Crank the regulator', icon: 'hold', hold: 99, pri: 2 }); },
  event(api, ev) { const s = api.state; if (ev.t === 'wipe' && s.boss?.id === 'keeper') { dropAll(s, 'face_'); s.boss = null; s.flags.biscuit_busy = 0; } },
};
