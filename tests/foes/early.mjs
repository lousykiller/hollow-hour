// node tests/foes/early.mjs : the small scare by the front door comes once, soon, to somebody near it, and never during her visit or a scene.
import { rig, ANCHORS } from './bots.js'; let bad = 0;
for (const n of [1, 2, 4]) for (const how of ['look', 'stand', 'away']) {
  const g = rig(n, n * 5 + how.length), s = g.s; s.step = 'a1_cards'; s.stepT = 0; g.put(how === 'away' ? { x: -14, y: 0, z: 10 } : { x: 0, y: 0, z: 9 }); const a = ANCHORS.fo_hide; let t = 0, at = 0;
  for (; t < 60; t += 0.05) { s.step = 'a1_cards'; g.step((b, p) => how === 'look' && b.i === 0 && t > 8 ? g.walk(b, { x: a.x - 0.6, y: 0, z: a.z - 1.7 }, { stop: 0.2 }) : {}); const e = g.ev.find(e => e.k === 'coats_pile'); if (e && !at) at = t; }
  const E = g.ev.filter(e => e.k === 'coats_fall'), P = g.ev.filter(e => e.k === 'coats_pile'), ok = how === 'away' ? !P.length : P.length === 1 && at < 34 && E.length === (how === 'look' ? 1 : 0); if (!ok) bad++;
  console.log((ok ? 'ok  ' : 'BAD ') + n + 'p ' + how.padEnd(6), P.length ? 'at ' + at.toFixed(0) + ' s, ' + (E.length ? 'falls on ' + E[0].to : 'seen by all') : 'nothing', 'sounds', g.ev.filter(e => e.t === 'sfx' && /rattle|knock/.test(e.k)).length);
}
console.log(bad ? bad + ' failed' : 'early ok'); process.exit(bad ? 1 : 0);
