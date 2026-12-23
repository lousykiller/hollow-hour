// node tests/foes/hiding.mjs : hiding in the middle of the first hunt. She comes, listens, and opens the door, unless you hold your breath in a place she does not know.
import assert from 'node:assert/strict'; import { rig, STEP, ANCHORS } from './bots.js';
function go({ known = 0, breath = 0, early = 0 }) {
  const g = rig(1, 3), s = g.s; s.cp = 'n_foyer'; s.step = 'a1_hunt'; for (const d of Object.values(s.doors)) { d.open = 1; d.locked = 0; } s.doors.d_kitchen.locked = 'kitchen_key'; g.put(ANCHORS.c1_s); let hid = null, near = null, left = 0;
  if (known) s.habits.p.p0 = { first: 0, lag: 0, run: 0, looks: 0, hides: { pa_hide: 1 }, last: 'pa_hide', far: 0, still: 0, on: 0, off: 0, y: null, back: 0 };
  for (let t = 0; t < 60; t += STEP) { g.step((b, p) => { if (s.chase?.ph !== 'run') return {}; if (g.dist(ANCHORS.pa_hide, p) < 1.9) g.intent(b, { t: 'use', id: 'core:hide:pa_hide' }); return g.walk(b, ANCHORS.pa_hide, { sprint: true, stop: 1 }); });
    const p = s.players.p0, h = s.foes.hush; if (p.st === 'hidden') { hid ??= s.t; if (h && g.dist(h, p) < 1.7) near ??= s.t; if (breath && !p.quiet && (early ? true : near && s.t - near < 0.3)) g.intent(g.bots[0], { t: 'breath', on: true }); if (near && g.dist(h, p) > 4) { left = 1; break; } }
    if (hid && s.catches.length) break; }
  return { hid, near, left, taken: s.catches.length, after: near && +(s.t - near).toFixed(1), fool: s.chase?.fool };
}
const a = go({}), b = go({ known: 1 }), c = go({ breath: 1 }), d = go({ breath: 1, known: 1 }), e = go({ breath: 1, early: 1 }); console.log({ a, b, c, d, e });
assert.ok(a.taken === 1 && a.after > 3 && a.after < 4.5, 'found when breathing'); assert.ok(b.taken === 1 && b.after < 2, 'a place she knows'); assert.ok(c.left && !c.taken, 'held breath fools her'); assert.ok(d.taken === 1, 'not in a place she knows'); console.log('hiding ok');
