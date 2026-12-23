// node tests/audio/mic.mjs : the loudness meter, with made-up rooms.
import { createMeter } from '../../src/audio/mic.js'; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const run = (m, db, secs, game) => { let r = 0, top = 0; for (let t = 0; t < secs; t += 0.016) { r = m.step(db + (Math.sin(t * 91) + Math.sin(t * 37)) * 1.5, 0.016, game); top = Math.max(top, r); } return { r, top }; };
for (const room of [-70, -50, -38]) { const m = createMeter(); ok(run(m, room, 3).top === 0, room + ' silent while learning'); ok(run(m, room, 10).top === 0, room + ' the room itself is silence'); const t = run(m, room + 20, 0.6); ok(t.top > 5 && t.top < 14, room + ' talking carries ' + t.top); ok(run(m, room, 1).r === 0, room + ' and stops'); ok(run(m, room + 34, 0.4).top === 14, room + ' a scream is a scream'); }
{ const m = createMeter(); run(m, -60, 4); ok(run(m, -44, 1, -14).top === 0, 'the phone does not hear its own scare'); }
{ const m = createMeter(); run(m, -60, 4); run(m, -48, 40); ok(run(m, -48, 1).top === 0, 'a fan is soon just the room'); }
console.log(bad ? bad + ' failed' : 'mic ok'); process.exit(bad ? 1 : 0);
