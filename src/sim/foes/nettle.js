// NANNY NETTLE. She moves only when nobody is looking. Someone must watch while others wind three keys and play the song.
import { pulled } from './pull.js';
import { NETTLE } from '../../shared/foes.js';
import { list, caseOf, released, release, upright, dist, clamp, clear, spawn, drop, setMode, go, caught, by, sees, yawTo, turn, size, near, later, canCatch, petWatch, petFree, knows, learn, teach, meet } from './util.js';
const lamps = (api, f) => { if (f?._bk) { f._bk = 0; api.light('nursery', 'dim'); } }; // never leave them guttering
export default {
  id: 'nettle',
  step(api, dt) {
    const s = api.state; let f = s.foes.nettle;
    if (f?._bk && (s.step !== 'a3_nettle' || s.puz.musicbox?.ok || s.flags.nettle_calm)) lamps(api, f);
    if (s.step !== 'a3_nettle') { if (f && f.mode !== 'rest') drop(s, 'nettle'); if (s.boss?.id === 'nettle') s.boss = null; if (f && !/^a3_/.test(s.step || '')) drop(s, 'nettle'); return; }
    if (!f) f = spawn(s, 'nettle', 'nettle', api.anchors.nu_nettle, 'idle', { crack: 0, pose: 0, _wait: 5 });
    if (s.flags.nettle_calm && !s.flags.nettle_rest) { if (s.boss?.id === 'nettle') s.boss = null; petFree(s); f._cy = (f._cy || 0) + dt; if (f._cy < 2.6) { setMode(f, 'curtsy'); return; } if (!released(s, 'nettle', 1)) { setMode(f, 'watched'); return; } if (f.mode !== 'rest') { setMode(f, 'rest'); f._k = caseOf(s, 'nettle') ? 1 : 0; } if (release(api, f, dt, [[f._k ? 1 : 0, 'a3_pip_blink', 'pip'], [f._k ? 5 : 2.6, 'a3_nettle_rest_1', 'nettle'], [f._k ? 8.5 : 5.6, 'a3_nettle_rest_2', 'nettle']], f._k ? 11 : 2.6)) s.flags.nettle_rest = 1; return; }
    if (f._cy) { f._cy = 0; f._wait = 3; s.boss = null; } // a wrong gift: she is awake again, until the box plays once more
    if (s.boss?.id !== 'nettle') { s.boss = { id: 'nettle', ph: 1, t: 0, prog: 0, goal: 3 }; api.music('nettle'); }
    const B = s.boss, box = s.puz.musicbox || {}; B.t += dt; B.prog = box.wound || 0; if (B.prog >= 3) B.ph = 2;
    if (s.flags.nettle_rest) return;
    if (box.ok) { B.won = 1; f._wait = f._spin = 0; setMode(f, 'watched'); if (!pulled(api, f, dt)) return; s.flags.nettle_calm = 1; f._cy = 0; api.music('calm'); return; }
    if (!s.flags.nettle_met && B.t < NETTLE.breath) { B.rest = 1; setMode(f, 'watched'); return; } B.rest = 0; // a doll in a room full of dolls. She lets them find that out
    if (!s.flags.nettle_met) { if (!B.insp && meet(api, 'nettle')) { setMode(f, 'watched'); return; } return this.inspect(api, f, B, dt); }
    if (!knows(s, 'nettle')) return this.lesson(api, f, dt);
    if (f.mode === 'grab') { if (f.modeT > 1.6) { const h = api.anchors.nu_nettle; Object.assign(f, { x: h.x, y: h.y, z: h.z, _path: null, _wait: 4 }); setMode(f, 'watched'); } return; }
    if (f._wait > 0) { f._wait -= dt; return; }
    if (f._spin > 0) { lamps(api, f); f._spin -= dt; turn(f, f._sy, 8, dt); setMode(f, 'watched'); if (f._spin <= 0) f._bl = Math.min(f._bl ?? 9, 1.4); return; } // turned to the wall by somebody brave (hit.js). She does not care for it
    const ps = upright(s); let seen = ps.some(p => sees(api, p, f, NETTLE.view, NETTLE.viewR));
    if ((B.n0 ?? size(s)) === 1 && petWatch(api, 'roadie', NETTLE.pet, f, B.t % (NETTLE.petOn + NETTLE.petOff) < NETTLE.petOn, B)) seen = true; // alone: Roadie holds her for you, for as long as he dares
    if (size(s) > 1 && (f._wd ??= B.prog) !== B.prog) { if (B.prog > f._wd) { f._bl = Math.min(f._bl ?? 9, 0.9); f._long = 1; } f._wd = B.prog; } // a key clicks home, and the lamps go out for longer than a blink
    f._bl = (f._bl ?? by(s, NETTLE.blinkMin) * 0.6) - dt; let blink = false; // the lamps gutter: for a third of a second nobody is looking
    if (f._bl < 0) { if (f._bl > -(f._long ? by(s, NETTLE.keyBlink) : NETTLE.blinkT)) blink = true; else { f._long = 0; f._bl = by(s, NETTLE.blinkMin) * (1 - B.prog * 0.12) + api.rng() * (size(s) > 1 ? 3 : 6); } if (blink && !f._bk) { f._bk = 1; api.emit({ t: 'scare', k: 'nettle_blink', x: f.x, y: f.y, z: f.z }); api.light('nursery', 'flicker'); } } else if (f._bk) { f._bk = 0; api.light('nursery', 'dim'); }
    if (blink && size(s) > 1 && (B.prog === 2 || B.prog > 2 && !box.open) && !f._stole && !box.played?.length) this.steal(api, f, box, ps); if (f._key !== undefined && this.unwind(api, f, box, seen && !blink, dt)) return;
    if (seen && !blink) { if (f.mode !== 'watched') { f.pose = (f.pose + 1 + Math.floor(api.rng() * 5)) % 7; f.crack = clamp(f.crack + 0.045, 0, 1); setMode(f, 'watched'); api.sfx('nettle_stop', f.x, f.y + 1.5, f.z); const g = s.flags.gag; if (g?.k === 'dance' && api.t - g.t < 4) f.pose = 6; } f._creak = 0; return; }
    const prey = ps.filter(p => canCatch(api, p) && p.x < -10.8 && p.y > 3).reduce((a, p) => !a || dist(p, f) < dist(a, f) ? p : a, null); if (!prey) { setMode(f, 'watched'); return; } f.tgt = prey.pid;
    if (dist(prey, f) < NETTLE.reach + 0.15 && clear(api, f, prey, 1.3, 1)) { if (!f._creak) api.sfx('nettle_creak', f.x, f.y + 1.5, f.z); f._creak = (f._creak || 0) + dt; turn(f, yawTo(f, prey), 12, dt); if (f._creak > NETTLE.creak) { f._creak = 0; caught(api, f, prey, 'nettle'); } return; }
    f._creak = 0; const v = by(s, NETTLE.speed) * (blink ? 3 : 1) * (1 + B.prog * 0.08); if (dist(prey, f) > 0.7) go(api, f, prey, v, dt, { every: 0.25 }); setMode(f, 'scuttle');
  },
  // Two keys wound, the lamps go out, and when they come back she is not where you were watching her. She is over by a key, turning it back.
  // You can hear it. Look at her and she stops. Once a fight, and never with only one of you there.
  steal(api, f, box, ps) {
    const s = api.state, T = NETTLE.thief, all = [0, 1, 2].filter(i => box.prog?.[i] >= 1).map(i => ({ i, a: api.anchors['nu_key_' + (i + 1)] })).filter(k => ps.every(p => dist(p, k.a) > T.away)).sort((a, b) => Math.min(...ps.map(p => dist(p, b.a))) - Math.min(...ps.map(p => dist(p, a.a))));
    for (const { i, a } of all) for (const d of [0.8, 1.1]) for (let k = 0; k < 8; k++) { const q = { x: a.x + Math.sin(k * 0.785) * d, y: NETTLE.bedY, z: a.z + Math.cos(k * 0.785) * d }; if (api.world.roomAt?.(q.x, q.y + 0.5, q.z) !== 'nursery' || ps.some(p => sees(api, p, q, NETTLE.view, NETTLE.viewR)) || !api.world.path(f, q, s, {})) continue; f._stole = 1;
      Object.assign(f, { x: q.x, y: q.y, z: q.z, yaw: yawTo(q, a), _path: null, _key: i, _kt: 0, _tr: [] }); f.crack = clamp(f.crack + 0.1, 0, 1); return; }
  },
  unwind(api, f, box, seen, dt) {
    const T = NETTLE.thief, a = api.anchors['nu_key_' + (f._key + 1)], stop = () => { f._key = undefined; f._wait = 0.6; f._bl = Math.max(f._bl || 0, 5); /* one trick at a time: the lamps leave you alone for a moment after it */ setMode(f, 'watched'); };
    if (seen) { api.sfx('nettle_stop', f.x, f.y + 1.5, f.z); stop(); return true; }
    f._kt += dt; turn(f, yawTo(f, a), 9, dt); setMode(f, 'lean'); if (Math.floor(f._kt / 0.45) !== Math.floor((f._kt - dt) / 0.45)) api.sfx('ratchet_stop', a.x, a.y + 1, a.z);
    box.prog[f._key] = Math.max(T.least, box.prog[f._key] - T.undo * dt); if (f._kt > T.t) stop(); return true;
  },
  // "Stand by your beds."  Everyone stands on a cot, still, eyes on her, while she comes down the line. Move or look away and a toy
  // opens its eyes; the third pair and she strikes. She always stops at one bed more than there are children.
  inspect(api, f, B, dt) {
    const s = api.state, I = B.insp ||= { t: 0, ph: 0, i: 0, d: 0, eyes: 0, bad: {}, at: {} }, beds = NETTLE.beds, ps = upright(s).filter(p => p.x < -11 && p.y > 3 && p.z > 2), n = Math.max(3, Math.min(5, size(s) + 1)), bedOf = p => beds.slice(0, n).findIndex(b => Math.hypot(p.x - b[0], p.z - b[1]) < 0.95); B.ph = 0; I.t += dt; s.flags.beds = n;
    const end = () => { s.flags.nettle_met = 1; s.flags.beds = 0; B.ph = 1; B.t = 0; B.insp = null; f._wait = size(s) > 1 ? 2 : 4; setMode(f, 'watched'); };
    if (I.ph === 0) { f.x = beds[0][0] - 1.9; f.z = NETTLE.lineZ; f.y = NETTLE.bedY; f.yaw = -Math.PI / 2; setMode(f, 'watched'); if (!I.said) { I.said = 1; api.light('nursery', 'on'); api.say('case_nettle_beds', { who: 'nettle' }); api.sfx('nettle_stop', f.x, f.y + 1.5, f.z); } if (I.t > 3 && ps.length && new Set(ps.map(bedOf).filter(i => i >= 0)).size >= ps.length || I.t > 15) { I.ph = 1; I.t = 0; } return; }
    for (const p of ps) { const l = I.at[p.pid], v = l ? Math.hypot(p.x - l[0], p.z - l[1]) / dt : 0; I.at[p.pid] = [p.x, p.z]; const ok = bedOf(p) >= 0 && v < 0.5 && sees(api, p, f, 0.8, 16); I.bad[p.pid] = ok ? 0 : (I.bad[p.pid] || 0) + dt; if (I.bad[p.pid] > 1) { I.bad[p.pid] = -2.5; I.eyes++; api.emit({ t: 'scare', k: 'toy_eyes', to: p.pid, n: I.eyes, x: p.x, y: p.y, z: p.z }); api.sfx('toy_eye', p.x + 2, p.y + 1, p.z); if (I.eyes >= NETTLE.eyes + size(s) - 1) { if (!knows(s, 'nettle')) { end(); api.emit({ t: 'scare', k: 'nettle_lean', to: p.pid, soft: 1, x: f.x, y: f.y, z: f.z }); return; } end(); f._wait = 0; Object.assign(f, { x: p.x, z: p.z - 0.9 }); return caught(api, f, p, 'nettle'); } } }
    const b = beds[I.i], q = { x: b[0], y: f.y, z: NETTLE.lineZ }, d = Math.abs(f.x - q.x); if (d > 0.05) { f.x += Math.sign(q.x - f.x) * Math.min(d, 1.5 * dt); f.yaw = -Math.PI / 2; setMode(f, 'inspect'); I.d = 0; return; }
    turn(f, Math.PI, 6, dt); setMode(f, 'lean'); if (!I.d) { const p = ps.find(o => bedOf(o) === I.i); f.tgt = p?.pid || null; if (p) { api.say('case_nettle_inspect', { who: 'nettle' }); api.emit({ t: 'scare', k: 'nettle_lean', to: p.pid, soft: 1, x: f.x, y: f.y, z: f.z }); } else if (I.i === n - 1) { api.say('case_nettle_count', { who: 'nettle' }); if (ps[0]) later(api, 2.5, 'case_nettle_extra', ps[0].pid); } } I.d += dt; if (I.d > NETTLE.look) { I.i++; I.d = 0; if (I.i >= n) end(); }
  },
  // The lesson: she stands quite still. The lamp gutters, once. She is still standing quite still, and she is very much closer. Until it is over she stops short of you.
  lesson(api, f, dt) {
    const s = api.state, L = f._les ||= { t: 0, ph: 0, seen: 0 }, ps = upright(s).filter(p => p.x < -10.8 && p.y > 3); if (!ps.length) return; L.t += dt; const p = ps.reduce((a, q) => dist(q, f) < dist(a, f) ? q : a), seen = ps.some(q => sees(api, q, f, 0.6, 18)); f.tgt = p.pid;
    if (L.ph === 0) { setMode(f, 'watched'); if (L.t > 1.6 && (seen || L.t > 6)) { L.ph = 1; L.t = 0; api.emit({ t: 'scare', k: 'nettle_blink', x: f.x, y: f.y, z: f.z }); api.light('nursery', 'off'); api.sfx('nettle_creak', f.x, f.y + 1.5, f.z); } return; }
    const slip = (v, stop) => { if (dist(p, f) > stop) { go(api, f, p, v, dt, { every: 0.2 }); setMode(f, 'scuttle'); } else { turn(f, yawTo(f, p), 9, dt); setMode(f, 'watched'); } };
    if (L.ph === 1) { slip(9, 2.4); if (L.t > 0.75) { L.ph = 2; L.t = 0; f.yaw = yawTo(f, p); f.pose = (f.pose + 3) % 7; f.crack = clamp(f.crack + 0.12, 0, 1); setMode(f, 'watched'); api.light('nursery', 'dim'); api.sfx('nettle_stop', f.x, f.y + 1.5, f.z); teach(api, 'new_blink', 'wren', 1.1); } return; }
    if (seen) { L.seen += dt; setMode(f, 'watched'); } else if (L.t > 1.5) slip(NETTLE.speed[0] * 0.6, 1.5); // look away and she comes on, and stops
    if (L.t > 6 && L.seen > 1 || L.t > 11) { learn(s, 'nettle'); f._les = null; f._wait = 1.5; setMode(f, 'watched'); }
  },
  event(api, ev) { const s = api.state; if (ev.t === 'wipe' && s.boss?.id === 'nettle') { lamps(api, s.foes.nettle); drop(s, 'nettle'); s.boss = null; petFree(s); } },
};
