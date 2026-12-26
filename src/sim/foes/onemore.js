// ONE MORE (docs/STORY.md). A clockwork child, still counting to a hundred for a game that ended in 1926. It is playing, never hunting: it hurts nobody,
// blocks nothing and takes nothing. state.foes.onemore, while it is there. mode:
//   count   its face to a wall and its hands over its eyes, counting        peek   walking with its hands over its eyes and its fingers open
//   look    it has finished. It peeks round, and finds nobody               follow it goes with whoever is out in the open. It likes company better than counting
//   bed     tucked in, in the bed next to yours, its hands over its eyes
//   seat    at its own place at the table                                   up     its strings have it. heel: only the red blink of one heel, further off
// 1. The cellar, in the hunt for the fuses: a child facing the wall. Seen, then looked away from, it is gone, and a red light blinks at the far end.
// 2. Act 3 on: somebody hides, and it thinks they are playing. It counts beside them, eighty-one to ninety-nine, and what is in the house can hear it.
//    The first time nothing is near enough to come. Twice a night at most, once if it has been given its place at the table.
// 3. In between it goes to look at something somebody lost, or where Pip used to hide. Following it can pay.
// The false friend (understudy.js) is the same child in a borrowed face.
// flags.onemore_seen: somebody has seen or heard it. flags.onemore_named: Pip has said what it is called. state.fifth: a row in the party list for a second.
import { MORE as M } from '../../shared/foes.js'; import { SCRIPT } from '../../shared/script.js'; import { ANCHORS } from '../../shared/anchors.js';
import { list, upright, awake, dist, near, spawn, drop, setMode, turn, yawTo, roomOf, clear, wrap, go, later, inLamp, relief } from './util.js';
import { cue } from './hush.js'; import { inGap } from '../../shared/powers.js';

const NOT = new Set(['yard', 'odette', 'workshop', 'tower', 'maze', 'den', 'cellar', 'cellarstair', 'kitchen']), QUIET = /boss|chase|rest|carry|give|film|fold|night|letgo|grave|nettle|hunt|latch/, CELL = { spot: 'ce_count_spot', heel: { x: -9.1, y: -5, z: -1.5 } };
const WAKES = ['n_foyer', 'n_library']; // the night-lights whose beds are in the guest room
const act = s => +(/^a(\d)/.exec(s.step || '')?.[1] ?? -1), LINES = ['om_count_1', 'om_count_2', 'om_count_3', 'om_count_4', 'om_count_5'];
const sees = (api, q, o, half = 0.9) => Math.abs(o.y - q.y) < 3 && (dist(q, o) < 1.3 || Math.abs(wrap(yawTo(q, o) - q.yaw)) < half) && clear(api, q, o, 1.5, 1.2);
const watched = (api, o, half) => awake(api.state).some(q => sees(api, q, o, half));
const busy = s => s.scene || s.boss || s.arm || s.chase || s.visit || s.guests || s.hand;
const calm = s => act(s) >= 3 && act(s) <= 5 && !busy(s) && !relief(s) && !QUIET.test(s.step || '');
const hunting = s => !!(s.foes.hush?.vis && s.foes.hush.tgt);
const known = s => { s.flags.onemore_seen = 1; };
const said = (api, k, sec, who) => { const q = api.state.more; if (q.told[k] || !SCRIPT[k]) return false; q.told[k] = 1; later(api, sec, k, who); return true; };
/** its own voice, from where it stands, to whoever is near enough */
function speak(api, f, id, r = M.heard) { let n = 0; for (const p of awake(api.state)) if (Math.abs(p.y - f.y) < 3 && dist(p, f) < r) { n++; api.emit({ t: 'say', id, who: 'onemore', to: p.pid, us: 1, x: f.x, y: f.y, z: f.z, r: 0 }); } if (n) known(api.state); return n; }
const open = (api, x, y, z, r = 0.2) => !api.world.solids.some(q => q.y1 > y + 0.15 && q.y0 < y + 1.5 && x > q.x0 - r && x < q.x1 + r && z > q.z0 - r && z < q.z1 + r) && Math.abs(api.world.groundAt(x, y + 0.6, z) - y) < 0.1;

/** beside the hiding place, never in front of its door, with a wall or something tall to put its face to */
export function wall(api, a) {
  const r = a.ry * Math.PI / 180, fx = -Math.sin(r), fz = -Math.cos(r); let best = null;
  for (const d of [0.95, 1.2, 1.5, 1.9]) for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2, x = a.x + Math.sin(t) * d, z = a.z + Math.cos(t) * d, along = (x - a.x) * fx + (z - a.z) * fz, side = Math.abs((x - a.x) * fz - (z - a.z) * fx); if (side < 0.75 || along < -0.35 || !open(api, x, a.y, z)) continue;
    for (let k = 0; k < 8; k++) { const y = k * Math.PI / 4, o = { x, y: a.y, z }, w = { x: x - Math.sin(y) * 0.75, y: a.y, z: z - Math.cos(y) * 0.75 }; if (clear(api, o, w, 1.3, 1.3)) continue; const v = d + (k & 1 ? 0.5 : 0) + 0.6 * Math.max(0, along - 0.6); if (!best || v < best.v) best = { v, x: +x.toFixed(2), y: a.y, z: +z.toFixed(2), yaw: y }; } }
  return best;
}
/** somewhere in the same room where nobody sees it arrive, and from where it can walk there */
function from(api, to) {
  const s = api.state, room = roomOf(api, to); let far = null;
  for (let i = 0; i < 26; i++) { const t = api.rng() * Math.PI * 2, r = 2.6 + api.rng() * 6, o = { x: to.x + Math.sin(t) * r, y: to.y, z: to.z + Math.cos(t) * r }; if (roomOf(api, o) !== room || !open(api, o.x, o.y, o.z, 0.3) || watched(api, o, 1.2)) continue; const w = api.world.path(o, to, s, {}); if (!w?.length) continue; if (!far || r > far.r) far = { ...o, r }; if (r > 5) break; }
  return far;
}
/** something worth following it to, in the same room or through doors that stand open: a lost thing nobody has found, or a place Pip used to hide */
function errand(api, f) {
  const s = api.state, Q = s.more, can = a => a && Math.abs(a.y - f.y) < 1 && dist(a, f) > 1.5 && dist(a, f) < 18 && !NOT.has(a.room) && api.world.path(f, a, s, {})?.length, by = (a, b) => dist(a, f) - dist(b, f);
  if (!Q.paid) { const k = Object.entries(s.puz.items || {}).filter(([id, at]) => id.startsWith('k_') && id !== 'k_guest' && can(ANCHORS[at])).map(([, at]) => ANCHORS[at]).sort(by)[0]; if (k) { Q.paid = 1; return k; } }
  return Object.values(ANCHORS).filter(a => a.small && can(a)).sort(by)[0] || Object.values(ANCHORS).filter(a => a.type === 'hide' && a.room === roomOf(api, f) && can(a)).sort(by)[0] || null;
}
const leave = (api, f) => { f._go = errand(api, f); f._t = 0; f._path = null; setMode(f, 'peek'); };
/** gone. If somebody is looking its strings take it up, and nobody screams */
function away(api, f) { if (f.mode === 'up') return; if (watched(api, f, 1.1)) { setMode(f, 'up'); api.sfx('strings_up', f.x, f.y + 1.5, f.z); } else drop(api.state, 'onemore'); }

export default {
  id: 'onemore',
  init(api) { api.state.more = { n: 0, cd: M.first, in: {}, told: {}, done: 0 }; },
  step(api, dt) {
    const s = api.state, Q = s.more ||= { n: 0, cd: M.first, in: {}, told: {}, done: 0 }; let f = s.foes.onemore; if (f?._scene) return;
    for (const p of list(s)) { const h = Q.in[p.pid]; if (p.st !== 'hidden' || !p.hide) delete Q.in[p.pid]; else if (h?.id !== p.hide) Q.in[p.pid] = { id: p.hide, t: 0 }; else h.t += dt; }
    // act 1, her first visit: while everybody is hiding there is one more of them in the party list, for a second. Nobody says a word about it
    if (s.visit && !Q.fifth && (s.visit.ph === 'look' || s.visit.ph === 'near') && awake(s).every(p => p.st === 'hidden') && s.visit.t > 1) { Q.fifth = 1; s.fifth = +(s.t + 1).toFixed(2); }
    this.talk(api, Q);
    if (f) { f._t += dt; f.by = f.mode === 'heel' || f.mode === 'up' ? [] : list(s).filter(p => Math.abs(p.y - f.y) < 2 && dist(p, f) < M.row).map(p => p.pid); this[f._as](api, f, Q, dt); return; }
    if (!Q.woke && act(s) >= 3 && act(s) <= 5 && ANCHORS.gu_bed_4 && WAKES.includes(s.cp) && !s.chase && !s.boss && !s.scene) { const p = list(s).find(q => q.st === 'waking'); if (p) { Q.woke = 1; spawn(s, 'onemore', 'onemore', ANCHORS.gu_bed_4, 'bed', { _as: 'bed', _t: 0, _pid: p.pid, y: ANCHORS.gu_bed_4.y + (ANCHORS.gu_bed_4.h || 0.3) }); return; } }
    if (s.step === 'a2_fuses' && !Q.cellar) return this.cellar0(api, Q);
    Q.cd -= dt; if (!calm(s) || hunting(s) || s.foes.understudy) return;
    if (Q.cd <= 0 && Q.n < (s.flags.guest_set ? 1 : M.max)) this.beside0(api, Q); if (!s.foes.onemore && s.flags.guest_set) this.seat0(api, Q);
  },

  // ---- the cellar
  cellar0(api, Q) {
    const s = api.state, a = ANCHORS[CELL.spot], ps = upright(s).filter(p => p.room === 'cellar'); if (!a || busy(s) || s.foes.suet?._go || s.stepT < M.wait || !ps.length || !api.quiet()) return; const d = Math.min(...ps.map(p => dist(p, a)));
    if (d < 4.5 || d > 15 || watched(api, a, 1.25)) return; Q.cellar = 1; spawn(s, 'onemore', 'onemore', a, 'count', { _as: 'cellar', _t: 0, _st: 0, _off: 0, _i: 0, _next: 0.4 });
  },
  cellar(api, f, Q, dt) {
    const s = api.state;
    if (f.mode === 'heel') { if (f.modeT > 0.6 && !f._far) { f._far = 1; speak(api, f, 'om_again', 16); } /* the voice has moved too */ if (f.modeT > M.heel) { drop(s, 'onemore'); known(s); said(api, 'om_saw', 0.6, f._saw); said(api, 'first_count', 6.5, 'house'); } return; }
    const ps = upright(s).filter(p => p.room === 'cellar'); if (!ps.length || busy(s) || s.step !== 'a2_fuses' && s.step !== 'a2_valve') { if (!f._saw) Q.cellar = 0; drop(s, 'onemore'); return; }
    if (f._t > f._next) { speak(api, f, f._i++ % 2 ? 'om_again' : 'om_count_5', 13); f._next = f._t + (f._i % 2 ? 4.6 : 6.5); }
    const eye = ps.filter(p => dist(p, f) < 10 && sees(api, p, f, p.torch ? 0.42 : 0.3) && (p.torch || dist(p, f) < 4)); if (eye.length) { f._st += dt; f._off = 0; if (f._st > 0.7) f._saw ||= eye[0].pid; } else if (f._saw && !ps.some(p => sees(api, p, f, 0.8))) f._off += dt;
    const close = ps.find(p => dist(p, f) < 2.1); if (f._saw && f._off > 0.3 || close || f._st > M.gaze) { // look away and back, or come too near: every light dips for a blink, and it is not there
      f._saw ||= close?.pid; if (close || f._off <= 0.3) for (const p of ps) if (dist(p, f) < 12) api.emit({ t: 'scare', k: 'blink_out', to: p.pid, x: f.x, y: f.y, z: f.z }); f.lx = f.x; Object.assign(f, CELL.heel, { yaw: 0 }); setMode(f, 'heel'); }
  },

  // ---- beside a hiding place
  beside0(api, Q) {
    const s = api.state, first = !Q.n, h = s.foes.hush; if (first && h?.vis || !api.quiet()) return;
    const p = list(s).find(q => q.st === 'hidden' && (Q.in[q.pid]?.t || 0) > M.hid && !inGap(q) && !inLamp(s, q) && ANCHORS[q.hide] && !NOT.has(roomOf(api, ANCHORS[q.hide]))); if (!p) return;
    const a = ANCHORS[p.hide]; if (Q.no === p.hide) return; const w = wall(api, a), o = w && from(api, w); if (!o) { if (!w) Q.no = p.hide; Q.cd = 1.5; return; }
    if (first && h) h._rest = Math.max(h._rest || 0, M.safe); // the first time it is only strange
    Q.n++; Q.cd = M.gap; spawn(s, 'onemore', 'onemore', o, 'peek', { _as: 'beside', _t: 0, _pid: p.pid, _hide: p.hide, _at: w, _first: first ? 1 : 0, _i: 0, _next: 0, yaw: yawTo(o, w) });
  },
  beside(api, f, Q, dt) {
    const s = api.state, p = s.players[f._pid], h = s.foes.hush; if (f.mode === 'up') { if (f.modeT > 1.5) drop(s, 'onemore'); return; }
    if (busy(s) || act(s) > 5 || QUIET.test(s.step || '')) return away(api, f);
    const ps = upright(s), pal = ps.filter(q => near(q, f, M.company) && clear(api, q, f, 1.4, 1.2)).sort((a, b) => dist(a, f) - dist(b, f))[0];
    this.look(api, f, ps, dt);
    if (f.mode === 'follow') { const q = s.players[f._pal]; if (!q || q.st !== 'ok' || f.modeT > M.follow || Math.abs(q.y - f.y) > 1.5) return leave(api, f); const d = dist(q, f); f.walk = d > 1.9 && go(api, f, q, d > 4 ? 2.6 : 1.7, dt) === 'go' ? 1 : 0; if (!f.walk) turn(f, yawTo(f, q), 2, dt); return; }
    if (f._go !== undefined) { // it has finished, and wanders off
      f.walk = 0; if (f._go && f._t < M.wander && !f._there) { const r = go(api, f, f._go, M.walk, dt); f.walk = 1; if (r !== 'go') f._there = f._t; return; } if (f._go) turn(f, yawTo(f, f._go), 2, dt); if (!watched(api, f, 1.2) || f._t - (f._there || 0) > 14) away(api, f); return; }
    if (f.mode === 'peek' && !f._on) { f.walk = 1; const r = go(api, f, f._at, M.walk, dt); if (r === 'there') { f.walk = 0; f._on = 1; f._t = 0; f._next = 0.9; setMode(f, 'count'); } else if (r !== 'go' || f._t > 25) return leave(api, f); if (p?.st !== 'hidden') { f._pal = f._pid; setMode(f, 'follow'); } return; }
    if (f.mode === 'count') { Object.assign(f, { x: f._at.x, z: f._at.z }); turn(f, f._at.yaw, 5, dt);
      if (pal) { f._pal = pal.pid; setMode(f, 'follow'); api.sfx('wood_creak', f.x, f.y, f.z); return; } // somebody is out in the open, whoever it is
      if (p?.st !== 'hidden' || p.hide !== f._hide) return leave(api, f);
      if (h?.vis && dist(h, f) < 5) Q.gave = f._pid;
      if (f._t > f._next) { if (f._i >= LINES.length) { Q.done++; setMode(f, 'look'); return; } const n = speak(api, f, LINES[f._i]); f._i++; f._next = f._t + M.line; if (f._i === 2 && f._first) said(api, 'teach_count', 1.5, 'wren'); if (!f._first && n) { api.noise(f.x, f.y, f.z, M.loud); if (f._i === 2) cue(api, f); } } return; }
    if (f.mode === 'look') { f.yaw = wrap(f._at.yaw + Math.PI * Math.min(1, f.modeT / 1.6) * 0.8); if (f.modeT > 3.4) { if (Q.done > 1) said(api, 'om_never', 5, f._pid); leave(api, f); } return; }
    leave(api, f);
  },
  /** the first good look at it in a light, and Pip, who does not want to be told on */
  look(api, f, ps, dt) {
    const s = api.state, q = ps.find(o => o.torch && dist(o, f) < 5 && sees(api, o, f, 0.3)); if (q) { f._lit = (f._lit || 0) + dt; known(s); if (f._lit > 1 && api.quiet()) said(api, 'om_clothes', 0.8, q.pid); }
    const pip = s.npcs.pip; if (act(s) < 5 && pip?.x !== undefined && pip.vis !== 0 && near(pip, f, 8) && api.quiet()) said(api, 'om_pip_hide', 0.3, 'pip');
  },

  // ---- you wake tucked in, and in the next bed so is it. Once
  bed(api, f, Q) {
    const s = api.state, p = s.players[f._pid]; if (f.mode === 'up') { if (f.modeT > 1.5) drop(s, 'onemore'); return; } if (busy(s)) return away(api, f);
    if (p?.st === 'ok' && !f._up) { f._up = f._t; } if (f._up && f._t - f._up > 1.4 && sees(api, p, f, 1.1)) { known(s); said(api, 'om_wake', 0.2, f._pid); }
    if (f._up && f._t - f._up > 6 && !watched(api, f, 1.2) || f._t > 90) away(api, f);
  },

  // ---- its own place at the table
  seat0(api, Q) {
    const s = api.state, a = ANCHORS.di_guest || ANCHORS.di_seat_3; if (!a || (Q.sat || 0) > s.t || !upright(s).some(p => Math.abs(p.y - a.y) < 2 && dist(p, a) < 17) || watched(api, a, 1.3) || upright(s).some(p => near(p, a, 4))) return;
    Q.sat = s.t + M.sit * 6; spawn(s, 'onemore', 'onemore', a, 'seat', { _as: 'seat', _t: 0 });
  },
  seat(api, f, Q, dt) { const s = api.state; if (f.mode === 'up') { if (f.modeT > 1.5) drop(s, 'onemore'); return; } if (busy(s) || !calm(s)) return away(api, f); this.look(api, f, upright(s), dt); f.cover = watched(api, f, 0.7) ? 0 : 1; if (f._t > M.sit && !watched(api, f, 1.2)) drop(s, 'onemore'); },

  // ---- what they say about it afterwards
  talk(api, Q) {
    const s = api.state, h = s.foes.hush; if (Q.gave && !s.foes.onemore) { const p = s.players[Q.gave]; if (!p || p.st === 'asleep') Q.gave = 0; else if (p.st === 'ok' && !busy(s) && !(h?.vis && dist(h, p) < 12) && api.quiet()) { said(api, 'om_joke', 1, Q.gave); Q.gave = 0; } }
    if (act(s) !== 5 || !s.flags.onemore_seen || s.flags.onemore_named || busy(s) || hunting(s) || QUIET.test(s.step) || s.stepT < 20 || !api.quiet()) return;
    if (!Q.told.om_voice_rules) { said(api, 'om_voice_rules', 0, 'voice'); Q.name = s.t + 14; } else if (s.t > (Q.name || 0) && s.npcs.pip?.x !== undefined) { api.say('om_pip_name', { who: 'pip' }); s.flags.onemore_named = 1; }
  },
  event(api, ev) { if (ev.t === 'wipe') drop(api.state, 'onemore'); },
};
