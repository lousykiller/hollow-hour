// MR. LATCH. Many tailcoats waltz; one of them is him. Light makes the false ones scatter and holds the real one. Two beams pin him.
import { few, nearly } from './util.js';
import { pulled } from './pull.js';
import { LATCH } from '../../shared/foes.js';
import { caseOf, released, release, later, list, upright, near, dist, clamp, clear, spawn, drop, dropAll, setMode, caught, by, lit, sees, yawTo, turn, wrap, canCatch, size, TAU, knows, learn, teach, meet } from './util.js';
const C = { x: 20, z: -10, y: 0 };
// The waltz is a pure function of time and slot, so nothing about it needs to be synced or can drift.
const orbit = (i, n, t) => { const ring = i % 2, a = i / n * TAU + t * (ring ? -0.36 : 0.3), rx = ring ? 6.6 : 3.7, rz = ring ? 7.4 : 4.2, w = 0.5 * Math.sin(t * 1.7 + i); return { x: C.x + Math.cos(a) * (rx + w), z: C.z + Math.sin(a) * (rz + w), spin: a * 2 + t * 1.5 }; };
export default {
  id: 'latch',
  step(api, dt) {
    const s = api.state, here = s.step === 'a5_latch' || s.step === 'a5_night', night = here && !!s.flags.latch_pinned && s.foes.latch?.mode !== 'burning', on = here && !night; let f = s.foes.latch; if (on && f?._out) { s.flags.latch_pins = LATCH.duel; drop(s, 'latch'); f = null; s.boss = null; } // a wrong goodbye: the dance again, one more pin
    if (!on && !night) { if (f) drop(s, 'latch'); dropAll(s, 'dancer_'); if (s.boss?.id === 'latch') s.boss = null; return; }
    if (night) { dropAll(s, 'dancer_'); if (!f) f = spawn(s, 'latch', 'latch', api.anchors.ba_door, 'sit'); f._out = 1; const d = api.anchors.ba_door, q = { x: d.x, y: 0, z: d.z + 1.2 }; if (dist(f, q) > 0.2) { const k = Math.min(1, 1.6 * dt / dist(f, q)); f.x += (q.x - f.x) * k; f.z += (q.z - f.z) * k; f.yaw = yawTo({ x: f.x, z: f.z }, q); setMode(f, 'waltz'); } else { f.yaw = Math.PI; const go = released(s, 'latch', s.flags.goodnights), k = caseOf(s, 'latch'); if (go && !s.flags.latch_rest) { setMode(f, k && f._rel < 18 ? 'sit' : 'bow'); if (release(api, f, dt, k ? [[22, 'a5_latch_rest', 'latch']] : [[0, 'a5_latch_rest', 'latch']], k ? 24 : 0)) s.flags.latch_rest = 1; } else setMode(f, s.flags.goodnights ? 'bow' : 'idle'); } if (s.boss?.id === 'latch') s.boss = null; return; }
    const N = by(s, LATCH.decoys) + 1;
    if (s.boss?.id !== 'latch') { s.boss = { id: 'latch', ph: 1, t: 0, prog: s.flags.latch_pins || 0, goal: LATCH.pins, pins: s.flags.latch_pins || 0, beams: [], stop: 0 }; f = null; dropAll(s, 'dancer_'); api.music('waltz'); }
    const B = s.boss; if (!f) f = spawn(s, 'latch', 'latch', C, 'waltz', { light: 0, _slot: Math.floor(api.rng() * N) });
    if (s.flags.latch_pinned && f.mode !== 'burning') return; if (!s.flags.latch_met) return this.coats(api, f, B, dt);
    B.t += dt; B.nice = f._cour > 0 ? 1 : 0; const ps = upright(s).filter(p => p.x > 11), all = list(s).filter(p => p.st === 'ok'), dance = all.length && all.every(p => p.emote === 'dance');
    if (dance && !(B.shy > 0) && !(B.shyCd > 0)) { B.shy = LATCH.shy; B.shyCd = 25;  } B.shy = Math.max(0, (B.shy || 0) - dt); B.shyCd = Math.max(0, (B.shyCd || 0) - dt);
    if (B.stop > 0) B.stop -= dt; else B.clock = (B.clock || 0) + dt * (1 + B.pins * 0.12);
    // decoys: 1..N, skipping his slot
    const duel = B.pins >= LATCH.duel; // the last dance: everybody else has gone home, and he comes for his coat himself
    if (duel && !B.dark) { B.dark = 1; B.was = s.lights.ballroom; api.light('ballroom', 'flicker'); } if (duel && B.dark > 0 && (B.dark += dt) > 2.2) { B.dark = -1; api.light('ballroom', B.was); }
    if (duel) for (const id in s.foes) if (id.startsWith('dancer_')) { const d = s.foes[id]; if (d.mode !== 'split') { setMode(d, 'split'); api.sfx('shadow_split', d.x, 1.4, d.z); } else if (d.modeT > 1.1) delete s.foes[id]; }
    if (f._slot >= N) f._slot %= N; if (!duel) for (const id in s.foes) if (id.startsWith('dancer_') && +id.slice(7) >= N) delete s.foes[id]; // somebody left: a smaller dance
    if (!duel) for (let i = 0; i < N; i++) { const id = 'dancer_' + i; if (i === f._slot) { if (s.foes[id]) delete s.foes[id]; continue; } const o = orbit(i, N, B.clock); this.drift(ps, o); const d = s.foes[id] || spawn(s, id, 'latch', { x: o.x, y: 0, z: o.z }, 'waltz', { fake: 1 });
      if (f._les?.id === id && d.mode !== 'split') continue;
      if (d.mode === 'split') { if (d.modeT > 1.1) { d.vis = 0; if (d.modeT > 3.5) { d.vis = 1; setMode(d, 'waltz'); } } continue; } d.x = o.x; d.z = o.z; d.yaw = wrap(o.spin); setMode(d, B.shy > 0 ? 'bow' : 'waltz');
      if (ps.some(p => lit(api, p, d, LATCH.cone, LATCH.beamR))) { d._l = (d._l || 0) + dt; if (d._l > 0.35) { d._l = 0; setMode(d, 'split'); api.sfx('shadow_split', d.x, 1.4, d.z); } } else d._l = 0; }
    const beams = ps.filter(p => lit(api, p, f, LATCH.cone, LATCH.beamR)); B.beams = beams.map(p => p.pid);
    if (!knows(s, 'latch') && f.mode !== 'burning') { if (!this.lesson(api, f, B, ps, N, dt)) { const o = orbit(f._slot, N, B.clock), d = Math.hypot(o.x - f.x, o.z - f.z), k = d > 0.01 ? Math.min(1, (d > 1 ? 4 : 9) * dt / d) : 1; f.x += (o.x - f.x) * k; f.z += (o.z - f.z) * k; f.yaw = wrap(o.spin); setMode(f, 'waltz'); } return; }
    if (f.mode === 'grab') { if (f.modeT > 1.6) this.swap(api, f, N); return; }
    if (f.mode === 'burning') { if (f.modeT > 2.4) { if (B.pins >= LATCH.pins) { B.won = 1; if (!pulled(api, f, dt)) return; s.flags.latch_pinned = 1; dropAll(s, 'dancer_'); setMode(f, 'sit'); } else { this.swap(api, f, N); B.still = B.stop = LATCH.still; const alone = size(s) === 1; B.tap = alone ? 3.5 : 0.5; B.mad = alone ? 0 : 1; api.music('calm'); } } return; }
    // the music stops. Every dancer turns round and looks at you, and he is one of them. Then it starts again, faster
    if (B.still > 0) { B.still -= dt; const p0 = ps[0]; if (p0) for (const d of [f, ...Object.values(s.foes).filter(q => q.fake && q.mode !== 'split')]) { const p = ps.reduce((a, q) => dist(q, d) < dist(a, d) ? q : a, p0); if (d === f) turn(d, yawTo(d, p), 7, dt); else d.yaw = yawTo(d, p); setMode(d, 'idle'); } if (B.still <= 0) { api.music('waltz'); const c = B.tap; this.swap(api, f, N); B.tap = c; } return; }
    if (f._cour > 0) { f._cour -= dt; if (!beams.length) { setMode(f, 'bow'); const p = ps.reduce((a, q) => !a || dist(q, f) < dist(a, f) ? q : a, null); if (p) turn(f, yawTo(f, p), 5, dt); if (f._cour <= 0) this.swap(api, f, N); return; } } // somebody bowed back (hit.js)
    const need = Math.min(by(s, LATCH.beams), Math.max(1, ps.length));
    if (B.mad && few(s) && (B.near !== B.pins || B.real !== B.pins) && !f._tap && ps.length && (B.tap -= dt) <= 0) { if (B.near === B.pins) B.real = B.pins; /* the second one in a round is not for show */ const p = ps.reduce((a, q) => !a || dist(q, f) < dist(a, f) ? q : a, null); B.mad = 0; B.tap = by(s, LATCH.tapEvery); f._tap = { pid: p.pid, t: 0, bold: 1 }; f.tgt = p.pid; api.sfx('latch_ahem', f.x, 1.8, f.z); }
    const bold = f._tap?.bold; // the once in a round that he comes all the way: a light does not stop him, and he does not stop either
    if (beams.length && !bold) { f._seen = (f._seen || 0) + dt; if (beams.length >= need) { f.light = clamp(f.light + dt / by(s, LATCH.pinT), 0, 1); setMode(f, 'pinned'); const hard = size(s) > 1 && !s.puz.case?.latch?.wrong, cut = (LATCH.slips[hard ? B.pins : Math.min(1, B.pins)] || [])[f._cut || 0]; if (cut && f.light >= cut && f._cour > 0) f.light = cut; /* manners hold him there, but he still means to slip */ else if (cut && f.light >= cut) { f._cut = (f._cut || 0) + 1; f._keep = cut; this.swap(api, f, N); api.sfx('latch_slip', f.x, 1.5, f.z); if (B.pins > 1 && hard || few(s) && B.near !== B.pins) { B.tap = 0.7; B.mad = 1; } return; } // he learns: from the second time on he slips the beam, and the last time he comes for you as he goes
      if (f.light >= 1) { f._cut = 0; f._keep = 0; B.pins++; B.prog = B.pins; s.flags.latch_pins = B.pins; f.light = 0; setMode(f, 'burning'); api.sfx('latch_burn', f.x, 1.5, f.z); api.shake(0.5); api.say('a5_latch_pinned', { who: 'latch' }); } } else { setMode(f, 'pinned'); f.light = Math.max(0, f.light - dt * 0.05); if (f._seen > 1.6 && !f._cry) { f._cry = 1; api.say('a5_latch_second', { who: 'latch' }); } if (f._seen > 3) { f._seen = 0; this.swap(api, f, N); } } f._tap = null; return; }
    f._seen = 0; f._cry = 0; f.light = Math.max(f._keep || 0, f.light - dt * 0.12);
    if (B.shy > 0) { setMode(f, 'bow'); return; }
    // the tap: he bows at someone, then steps through the shadow at them
    if (f._tap) { const p = s.players[f._tap.pid]; f._tap.t += dt; if (!p || p.st !== 'ok') { f._tap = null; return; } if (f._tap.t < LATCH.tell) { setMode(f, 'bow'); turn(f, yawTo(f, p), 8, dt); return; } setMode(f, 'lunge'); const d = dist(f, p), miss = few(s) && B.near !== B.pins, m = LATCH.lunge * dt * (miss ? Math.min(1.4, Math.max(0, d - 1.1) * 4) : 1); turn(f, yawTo(f, p), miss ? 14 : 6, dt); if (miss && d < 1.45) { B.near = B.pins; B.loose ||= p.pid; /* that was the warning, and the only one */ nearly(api, f, p, 'latch'); api.sfx('shadow_tear', p.x, 1.4, p.z); this.swap(api, f, N); B.mad = 1; B.tap = LATCH.again[size(s) - 1]; return; } f.x -= Math.sin(f.yaw) * m; f.z -= Math.cos(f.yaw) * m; if (d < LATCH.reach && canCatch(api, p)) { f._tap = null; return caught(api, f, p, 'latch'); } if (f._tap.t > LATCH.tell + 1.1) { f._tap = null; this.swap(api, f, N); } return; }
    const o = orbit(f._slot, N, B.clock), d = Math.hypot(o.x - f.x, o.z - f.z), k = d > 0.01 ? Math.min(1, (d > 1 ? 4 : 9) * dt / d) : 1; f.x += (o.x - f.x) * k; f.z += (o.z - f.z) * k; f.yaw = wrap(o.spin); setMode(f, 'waltz');
    B.tap = (B.tap ?? 8) - dt; B.swap = (B.swap ?? by(s, LATCH.swap)) - dt;
    if (B.tap <= 0 && ps.length && B.stop <= 0) { B.tap = (duel ? by(s, LATCH.duelTap) : by(s, LATCH.tapEvery) * (1 - B.pins * 0.12)) + 1.5 * Math.min(3, s.flags.latch_tries || 0); const p = ps.reduce((a, q) => !a || dist(q, f) < dist(a, f) ? q : a, null); if (dist(p, f) < (B.mad || duel || few(s) && B.near !== B.pins ? 12 : 6)) { B.mad = 0; f._tap = { pid: p.pid, t: 0 }; f.tgt = p.pid; api.sfx('latch_ahem', f.x, 1.8, f.z); } }
    if (B.swap <= 0 && !f._tap) { B.swap = by(s, LATCH.swap); this.swap(api, f, N); }
  },
  // "May I take your coat?" He meets each guest at the door they came in by, bows, and lifts the shadow off their shoulders.
  coats(api, f, B, dt) {
    const s = api.state, ps = upright(s).filter(p => p.x > 10.2), T = f.took ||= []; B.ph = 0; if (!ps.length && !T.length) { f.vis = 0; return; }
    if (!f._door) { if (meet(api, 'latch')) return; const p = ps[0], z = p.z < -10.5 ? -16 : -5; f._door = z; Object.assign(f, { x: 14, y: 0, z, yaw: Math.PI / 2, vis: 1 }); setMode(f, 'bow'); api.say('case_latch_announce', { who: 'latch' }); later(api, 2.2, 'case_latch_coat', 'latch'); api.sfx('latch_ahem', f.x, 1.8, f.z); f._ct = 0; }
    f._ct += dt; const near1 = ps.filter(p => !T.includes(p.pid)).sort((a, b) => dist(a, f) - dist(b, f))[0]; if (near1) turn(f, yawTo(f, near1), 5, dt); setMode(f, 'bow');
    if (near1 && f._ct > 2.4 && (dist(near1, f) < 4.5 || f._ct > 9)) { T.push(near1.pid); f._ct = 1.4; api.emit({ t: 'scare', k: 'shadow_taken', to: near1.pid, x: near1.x, y: near1.y, z: near1.z }); api.sfx('shadow_tear', near1.x, 1, near1.z); if (T.length === 1) later(api, 4, 'case_latch_shadow', near1.pid); }
    if (T.length && (!near1 && f._ct > 3.2 || f._ct > 12)) { s.flags.latch_met = 1; B.ph = 1; B.t = 0; B.tap = 7; api.music('waltz'); }
  },
  // The lesson: the music catches. He bows to another dancer, politely, and a breath later there is no other dancer.
  lesson(api, f, B, ps, N, dt) {
    const s = api.state, L = f._les ||= { t: 0 }; if (!ps.length) return false; L.t += dt; if (L.t < 3 || L.t < 9 && !ps.some(p => sees(api, p, f, 0.7, 14))) return false;
    if (!L.id) { const p = ps.reduce((a, q) => !a || dist(q, f) < dist(a, f) ? q : a, null), o = Object.entries(s.foes).filter(([id, d]) => id.startsWith('dancer_') && d.vis && d.mode !== 'split' && dist(d, f) > 2.2 && dist(d, f) < 9).sort(([, a], [, b]) => side(a) - side(b))[0]; function side(d) { return Math.abs(wrap(yawTo(p, d) - yawTo(p, f))) + 0.1 * dist(d, f); } if (!o) return false; L.id = o[0]; L.b = 0; api.sfx('latch_ahem', f.x, 1.8, f.z); }
    const d = s.foes[L.id]; L.b += dt; B.stop = 0.3; if (!d) { L.id = null; return false; }
    if (L.b < 1.5) { setMode(f, 'bow'); turn(f, yawTo(f, d), 8, dt); setMode(d, 'bow'); d.yaw = yawTo(d, f); return true; }
    if (!L.hit) { setMode(f, 'lunge'); turn(f, yawTo(f, d), 9, dt); const m = Math.min(LATCH.lunge * dt, Math.max(0, dist(f, d) - 0.7)); f.x -= Math.sin(f.yaw) * m; f.z -= Math.cos(f.yaw) * m; if (dist(f, d) < 0.95 || L.b > 3.2) { L.hit = L.b; setMode(d, 'split'); api.sfx('shadow_tear', d.x, 1, d.z); api.sfx('shadow_split', d.x, 1.4, d.z); teach(api, 'teach_latch', 'pip', 0.9); } return true; }
    if (L.b - L.hit < 1.3) { setMode(f, 'idle'); return true; }
    learn(s, 'latch'); f._les = null; this.swap(api, f, N); B.tap = 4; return true;
  },
  // Dancers have no shadows either. They lean toward anyone who has lost theirs.
  drift(ps, o) { const p = ps.find(q => q.noshadow); if (p) { const d = Math.hypot(p.x - o.x, p.z - o.z); if (d > 1.5) { const k = Math.min(1.8, d - 1.4) / d; o.x += (p.x - o.x) * k; o.z += (p.z - o.z) * k; } } },
  swap(api, f, N) { const s = api.state; f._slot = (f._slot + 1 + Math.floor(api.rng() * (N - 1))) % N; const o = orbit(f._slot, N, s.boss.clock || 0); delete s.foes['dancer_' + f._slot]; f.x = o.x; f.z = o.z; f._tap = null; f._seen = 0; setMode(f, 'waltz'); s.boss.swap = by(s, LATCH.swap); api.sfx('latch_swap', 20, 2, -10); },
  event(api, ev) { const s = api.state; if (ev.t === 'wipe' && s.boss?.id === 'latch') { if (s.boss.dark > 0) api.light('ballroom', s.boss.was); drop(s, 'latch'); dropAll(s, 'dancer_'); s.boss = null; s.flags.latch_tries = (s.flags.latch_tries || 0) + 1; s.flags.latch_pins = Math.max(0, s.flags.latch_pins || 0); } },
};
