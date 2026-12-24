// node tests/foes/hiding.mjs : at a hiding place (listen.js). While you breathe it comes closer and opens the door. Two seconds of held breath and it goes to look somewhere else.
// In the first hunt, on her rounds, in the cook's kitchen, and in the lesson.
import assert from 'node:assert/strict'; import { rig, STEP, ANCHORS } from './bots.js';
const HAB = n => ({ first: 0, lag: 0, run: 0, looks: 0, hides: { pa_hide: n }, last: 'pa_hide', far: 0, still: 0, on: 0, off: 0, y: null, back: 0 });
function hunt({ known = 0, hold = 0, short = 0 }) { // hold: seconds after she stops to listen; short: lets go again after this long
  const g = rig(1, 3), s = g.s; s.cp = 'n_foyer'; s.step = 'a1_hunt'; for (const d of Object.values(s.doors)) { d.open = 1; d.locked = 0; } s.doors.d_kitchen.locked = 'kitchen_key'; g.put(ANCHORS.c1_s); let near = null, left = 0, least = 9, from = 0; if (known) s.habits.p.p0 = HAB(known);
  for (let t = 0; t < 60; t += STEP) { g.step((b, p) => { if (s.chase?.ph !== 'run') return {}; if (g.dist(ANCHORS.pa_hide, p) < 1.9) g.intent(b, { t: 'use', id: 'core:hide:pa_hide' }); return g.walk(b, ANCHORS.pa_hide, { sprint: true, stop: 1 }); });
    const p = s.players.p0, h = s.foes.hush; if (s.catches.length) break; if (h?.ear === 'p0' && near === null) { near = s.t; from = g.dist(h, p); }
    if (near !== null) { least = Math.min(least, g.dist(h, p)); const u = s.t - near; if (hold && u >= hold && !(short && u > hold + short)) { if (!p.quiet) g.intent(g.bots[0], { t: 'breath', on: true }); } else if (short && p.quiet) g.intent(g.bots[0], { t: 'breath', on: false }); if (s.chase?.fool > 0) { left = 1; break; } } }
  return { from: +from.toFixed(1), least: +least.toFixed(1), left, taken: s.catches.length, after: near && +(s.t - near).toFixed(1) };
}
const R = { breathing: hunt({}), held: hunt({ hold: 0.3 }), late: hunt({ hold: 2.5 }), known: hunt({ hold: 0.3, known: 2 }), short: hunt({ hold: 0.3, short: 1.2 }) }; console.log(R);
assert.ok(R.breathing.taken && R.breathing.after > 3 && R.breathing.after < 7 && R.breathing.least < 1.3, 'breathing: she comes to the door, and opens it'); assert.ok(R.held.left && R.held.after < 2.8 && R.held.least > 2, 'two seconds and she goes');
assert.ok(R.late.left && R.late.least < R.held.least, 'late, she is closer, and it still works'); assert.ok(R.known.left && R.known.after > R.held.after + 1, 'a place she knows costs more breath'); assert.ok(R.short.taken, 'letting go too soon is no good');

function rounds(how) { // she is on her rounds and you were already in there
  const g = rig(1, 5), s = g.s, a = ANCHORS.fo_hide_2; s.cp = 'n_foyer'; s.step = 'a1_cellar'; s.flags.hunt1_done = 1; for (const d of Object.values(s.doors)) { d.open = 1; d.locked = 0; } const p = s.players.p0; g.put(a); g.step(() => ({})); g.sim.api.setSt('p0', 'hidden', { hide: a.id }); Object.assign(p, { x: a.x, y: a.y, z: a.z });
  s.foes.hush = { kind: 'hush', x: a.x + 3, y: 0, z: a.z - 5, yaw: 0, mode: 'glide', modeT: 0, tgt: null, vis: 1, _roam: 1, aware: 0, _hn: 0, _stay: 60, _been: {}, _near: 0, _srch: 0, _pause: 0, _step: s.step, _go: { x: a.x + 0.5, y: 0, z: a.z - 1.5, why: 'round' } };
  let ear = null, end = null, far = 0; for (let t = 0; t < 40; t += STEP) { g.step(() => ({})); const f = s.foes.hush; if (s.catches.length) break; if (f?.ear && ear === null) ear = s.t; if (how === 'hold' && f?.ear && !p.quiet) g.intent(g.bots[0], { t: 'breath', on: true }); if (ear !== null && !f?.ear && end === null) { end = s.t; if (p.quiet) g.intent(g.bots[0], { t: 'breath', on: false }); } if (end !== null) { far = Math.max(far, f?.vis ? g.dist(f, p) : 20); if (s.t - end > 12) break; } }
  return { ear: ear !== null, taken: s.catches.length, held: end && +(end - ear).toFixed(1), far: +far.toFixed(1) };
}
const A = rounds('breathe'), B = rounds('hold'); console.log({ A, B }); assert.ok(A.ear && A.taken, 'she hears a breath on her rounds'); assert.ok(B.ear && !B.taken && B.held < 2.5 && B.far > 6, 'and goes to look elsewhere');
console.log('hiding ok');
