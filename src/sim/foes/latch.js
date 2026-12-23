// MR. LATCH. Many tailcoats waltz; one of them is him. Light makes the false ones scatter and holds the real one. Two beams pin him.
import { LATCH } from '../../shared/foes.js';
import { list, upright, near, dist, clamp, clear, spawn, drop, dropAll, setMode, caught, by, lit, yawTo, turn, wrap, size, TAU, gagged } from './util.js';
const C = { x: 20, z: -10, y: 0 };
// The waltz is a pure function of time and slot, so nothing about it needs to be synced or can drift.
const orbit = (i, n, t) => { const ring = i % 2, a = i / n * TAU + t * (ring ? -0.36 : 0.3), rx = ring ? 6.6 : 3.7, rz = ring ? 7.4 : 4.2, w = 0.5 * Math.sin(t * 1.7 + i); return { x: C.x + Math.cos(a) * (rx + w), z: C.z + Math.sin(a) * (rz + w), spin: a * 2 + t * 1.5 }; };
export default {
  id: 'latch',
  step(api, dt) {
    const s = api.state, on = s.step === 'a5_latch', night = s.step === 'a5_night'; let f = s.foes.latch;
    if (!on && !night) { if (f) drop(s, 'latch'); dropAll(s, 'dancer_'); if (s.boss?.id === 'latch') s.boss = null; return; }
    if (night) { dropAll(s, 'dancer_'); if (!f) f = spawn(s, 'latch', 'latch', api.anchors.ba_door, 'sit'); const d = api.anchors.ba_door, q = { x: d.x, y: 0, z: d.z + 1.2 }; if (dist(f, q) > 0.2) { const k = Math.min(1, 1.6 * dt / dist(f, q)); f.x += (q.x - f.x) * k; f.z += (q.z - f.z) * k; f.yaw = yawTo({ x: f.x, z: f.z }, q); setMode(f, 'waltz'); } else { f.yaw = Math.PI; setMode(f, s.flags.goodnights ? 'bow' : 'idle'); if (s.flags.goodnights && !s.flags.latch_rest) { s.flags.latch_rest = 1; api.say('latch_goodnight', { who: 'latch' }); api.music('calm'); } } if (s.boss?.id === 'latch') s.boss = null; return; }
    const N = by(s, LATCH.decoys) + 1;
    if (s.boss?.id !== 'latch') { s.boss = { id: 'latch', ph: 1, t: 0, prog: s.flags.latch_pins || 0, goal: 3, pins: s.flags.latch_pins || 0, beams: [], stop: 0 }; f = null; dropAll(s, 'dancer_'); api.music('waltz'); }
    const B = s.boss; if (!f) f = spawn(s, 'latch', 'latch', C, 'waltz', { light: 0, _slot: Math.floor(api.rng() * N) });
    if (s.flags.latch_pinned) return;
    B.t += dt; const ps = upright(s).filter(p => p.x > 11), all = list(s).filter(p => p.st === 'ok'), dance = all.length && all.every(p => p.emote === 'dance' || p.emote?.k === 'dance');
    if (dance && !(B.shy > 0) && !(B.shyCd > 0)) { B.shy = LATCH.shy; B.shyCd = 25; api.say('latch_wait', { who: 'latch' }); } B.shy = Math.max(0, (B.shy || 0) - dt); B.shyCd = Math.max(0, (B.shyCd || 0) - dt);
    if (B.stop > 0) B.stop -= dt; else B.clock = (B.clock || 0) + dt * (1 + B.pins * 0.12);
    // decoys: 1..N, skipping his slot
    for (let i = 0; i < N; i++) { const id = 'dancer_' + i; if (i === f._slot) { if (s.foes[id]) delete s.foes[id]; continue; } const o = orbit(i, N, B.clock), d = s.foes[id] || spawn(s, id, 'latch', { x: o.x, y: 0, z: o.z }, 'waltz', { fake: 1 });
      if (d.mode === 'split') { if (d.modeT > 1.1) { d.vis = 0; if (d.modeT > 3.5) { d.vis = 1; setMode(d, 'waltz'); } } continue; } d.x = o.x; d.z = o.z; d.yaw = wrap(o.spin); setMode(d, B.shy > 0 ? 'bow' : 'waltz');
      if (ps.some(p => lit(api, p, d, LATCH.cone, LATCH.beamR))) { d._l = (d._l || 0) + dt; if (d._l > 0.35) { d._l = 0; setMode(d, 'split'); api.sfx('shadow_split', d.x, 1.4, d.z); } } else d._l = 0; }
    const beams = ps.filter(p => lit(api, p, f, LATCH.cone, LATCH.beamR)); B.beams = beams.map(p => p.pid);
    if (f.mode === 'grab') { if (f.modeT > 1.6) this.swap(api, f, N); return; }
    if (f.mode === 'burning') { if (f.modeT > 2.4) { if (B.pins >= LATCH.pins) { s.flags.latch_pinned = 1; dropAll(s, 'dancer_'); setMode(f, 'sit'); } else this.swap(api, f, N); } return; }
    const need = Math.min(by(s, LATCH.beams), Math.max(1, ps.length));
    if (beams.length) { f._seen = (f._seen || 0) + dt; if (beams.length >= need) { f.light = clamp(f.light + dt / by(s, LATCH.pinT), 0, 1); setMode(f, 'pinned'); if (f.light >= 1) { B.pins++; B.prog = B.pins; s.flags.latch_pins = B.pins; f.light = 0; setMode(f, 'burning'); api.sfx('latch_burn', f.x, 1.5, f.z); api.shake(0.5); api.say('latch_pin_' + B.pins, { who: 'latch' }); } } else { setMode(f, 'pinned'); f.light = Math.max(0, f.light - dt * 0.05); if (f._seen > 1.6 && !f._cry) { f._cry = 1; api.emit({ t: 'toast', id: 'latch_two', text: 'He shivers. One light is not enough!' }); } if (f._seen > 3) { f._seen = 0; this.swap(api, f, N); } } f._tap = null; return; }
    f._seen = 0; f._cry = 0; f.light = Math.max(0, f.light - dt * 0.12);
    if (B.shy > 0) { setMode(f, 'bow'); return; }
    // the tap: he bows at someone, then steps through the shadow at them
    if (f._tap) { const p = s.players[f._tap.pid]; f._tap.t += dt; if (!p || p.st !== 'ok') { f._tap = null; return; } if (f._tap.t < LATCH.tell) { setMode(f, 'bow'); turn(f, yawTo(f, p), 8, dt); return; } setMode(f, 'lunge'); const d = dist(f, p), m = LATCH.lunge * dt; turn(f, yawTo(f, p), 6, dt); f.x -= Math.sin(f.yaw) * m; f.z -= Math.cos(f.yaw) * m; if (d < LATCH.reach) { f._tap = null; return caught(api, f, p, 'latch'); } if (f._tap.t > LATCH.tell + 1.1) { f._tap = null; this.swap(api, f, N); } return; }
    const o = orbit(f._slot, N, B.clock), d = Math.hypot(o.x - f.x, o.z - f.z), k = d > 0.01 ? Math.min(1, (d > 1 ? 4 : 9) * dt / d) : 1; f.x += (o.x - f.x) * k; f.z += (o.z - f.z) * k; f.yaw = wrap(o.spin); setMode(f, 'waltz');
    B.tap = (B.tap ?? 8) - dt; B.swap = (B.swap ?? by(s, LATCH.swap)) - dt;
    if (B.tap <= 0 && ps.length && B.stop <= 0) { B.tap = by(s, LATCH.tapEvery) * (1 - B.pins * 0.12); const p = ps.reduce((a, q) => !a || dist(q, f) < dist(a, f) ? q : a, null); if (dist(p, f) < 6) { f._tap = { pid: p.pid, t: 0 }; api.sfx('latch_ahem', f.x, 1.8, f.z); } }
    if (B.swap <= 0 && !f._tap) { B.swap = by(s, LATCH.swap); this.swap(api, f, N); }
  },
  swap(api, f, N) { const s = api.state; f._slot = (f._slot + 1 + Math.floor(api.rng() * (N - 1))) % N; const o = orbit(f._slot, N, s.boss.clock || 0); delete s.foes['dancer_' + f._slot]; f.x = o.x; f.z = o.z; f._tap = null; f._seen = 0; setMode(f, 'waltz'); s.boss.swap = by(s, LATCH.swap); api.sfx('latch_swap', 20, 2, -10); },
  event(api, ev) { const s = api.state; if (ev.t === 'wipe' && s.boss?.id === 'latch') { drop(s, 'latch'); dropAll(s, 'dancer_'); s.boss = null; s.flags.latch_pins = Math.max(0, s.flags.latch_pins || 0); } },
};
