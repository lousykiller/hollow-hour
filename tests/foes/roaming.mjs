// node tests/foes/roaming.mjs : she never camps. She comes, walks a few rooms, goes, and stays gone a while, whether you hide from her or not;
// she never stands still for long; a loud noise or a solved puzzle brings her back early; and while somebody watches the dollhouse she keeps moving.
import assert from 'node:assert/strict'; import { rig, STEP, ANCHORS } from './bots.js';
function sit({ at, hide = 0, from = null, seed, T = 300, step = 'a3_dolls', win = 0, on }) {
  const g = rig(win ? 2 : 1, seed), s = g.s; let A = ANCHORS[at]; s.cp = 'n_foyer'; s.step = step; s.flags.hunt1_done = s.flags.lesson_hide = 1; s.hand_b = { cd: 1e4, in: {} }; if (win) Object.assign(s.puz.dollhouse ||= {}, { win: { left: ['dining', 'piproom'], n: 2, ok: 0, been: [], at: {}, last: 0 } }); for (const d of Object.values(s.doors)) d.locked = 0; g.put(from || A); let near = 0, long = 0, hid = 0, close = 0, camp = 0, vis = 0, visits = 0, was = 0, sp = null, st = 0, still = 0, first = null; const rooms = {};
  if (from) { s.foes.hush = { kind: 'hush', x: from.x + 2.5, y: from.y, z: from.z, yaw: 0, mode: 'chase', modeT: 0, tgt: 'p0', vis: 1, aware: 1, _roam: 1, _rest: 0, _see: { ...from }, _seenT: 0, _t: 0, _tr: [] }; s.hunts = 1; s.chase = { id: 'h1', leg: 0, gap: 9, heat: 0.7, t: 0 }; }
  for (let t = 0; t < T; t += STEP) { g.step((b, p) => { if (!hide) { p.safe = s.t + 1; return {}; } if (win && b.i) A = ANCHORS.wh_hide, at = 'wh_hide'; else if (win) A = ANCHORS.nu_hide, at = 'nu_hide'; if (g.dist(A, p) < 1.9) g.intent(b, { t: 'use', id: 'core:hide:' + at }); return g.walk(b, A, { sprint: true, stop: 0.5 }); }); on?.(g, t);
    const h = s.foes.hush, p = s.players.p0, v = !!(h && h.vis); hid = p.st === 'hidden' ? hid + STEP : 0; close = v && hid > 25 && Math.abs(h.y - p.y) < 2 && g.dist(h, p) < 6 ? close + STEP : 0; camp = Math.max(camp, close); if (v) { vis += STEP; first ??= t; rooms[g.sim.api.world.roomAt(h.x, h.y + 0.3, h.z)] = 1; if (!was) visits++; if (Math.abs(h.y - p.y) < 2 && g.dist(h, p) < 11) long = Math.max(long, near += STEP); else near = 0; if (!sp || g.dist(sp, h) > 1.2 || Math.abs(sp.y - h.y) > 1) { sp = { x: h.x, y: h.y, z: h.z }; st = 0; } still = Math.max(still, st += STEP); } else { near = 0; sp = null; } was = v; if (s.catches.length) break; }
  return { at, seed, camp: Math.round(camp), long: Math.round(long), still: Math.round(still), out: +(vis / T).toFixed(2), visits, rooms: Object.keys(rooms).length, caught: s.catches.length, first: first && +first.toFixed(1) };
}
let bad = 0; const say = (n, r, ok) => { console.log(ok ? 'ok ' : 'BAD', n, JSON.stringify(r)); if (!ok) bad++; };
for (let seed = 1; seed < 9; seed++) {
  for (const [at, from] of [['fo_hide', { x: 0, y: 0, z: 6 }], ['fo_hide_2', { x: 0, y: 0, z: 6 }], ['nu_hide', { x: -9.4, y: 5, z: 3 }]]) { const r = sit({ at, from, hide: 1, seed }); say('hidden', r, !r.caught && r.long < 30 && r.camp <= 11 && r.still < 13 && r.out < 0.6 && r.visits > 1); }
  const d = sit({ at: 'nu_hide', hide: 1, seed }), w = sit({ at: 'nu_hide', hide: 1, seed, win: 1 }); say('at the dollhouse', { ...w, usually: d.out }, w.long < 45 && w.still < 13 && w.out > d.out + 0.1 && w.rooms > 2);
}
let heard = 0; for (let seed = 1; seed < 9; seed++) { // only the nights on which she never found the one standing at the dollhouse
  let last = null, came = null; const r = sit({ at: 'nu_dollhouse', seed, T: 170, on(q, t) { const h = q.s.foes.hush; if (last === null && h && !h.vis && h._off > 30 && h._rest > 20) { last = t; q.intent(q.bots[0], { t: 'emote', k: 'scream' }); } if (last !== null && came === null && h?.vis) came = t - last; } });
  if (last === null || last > 155 || r.caught) continue; heard++; console.log('a loud noise brings her in', came && came.toFixed(1), 's'); assert.ok(came > 5 && came < 13); }
assert.ok(heard);
assert.equal(bad, 0); console.log('roaming ok');
