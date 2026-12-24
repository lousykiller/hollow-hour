// node tests/foes/visit.mjs : her first visit to the hall, with one to four players who hide, dawdle, refuse or wander off. Nobody may be hurt and it must always end.
import { rig, ANCHORS } from './bots.js'; import { VISIT } from '../../src/sim/foes/visit.js'; import { LINE_S } from '../../src/shared/line_s.js';
let bad = 0; const HIDES = Object.values(ANCHORS).filter(a => a.type === 'hide' && !a.small && a.room === 'foyer');
for (const n of [1, 2, 4]) for (const how of ['hide', 'mixed', 'refuse', 'hug']) {
  const g = rig(n, n * 3), s = g.s; s.step = VISIT.step; s.cp = 'n_foyer'; g.put({ x: 0, y: 0, z: 13 }); const out = { said: [], ph: {}, near: {} }; let t = 0;
  for (; t < 90 && !s.flags.lesson_hide; t += 0.05) { s.step = VISIT.step; g.step((b, p) => { const no = how === 'refuse' || how === 'hug' || how === 'mixed' && b.i === n - 1, f = s.foes.hush; if (how === 'hug' && f && s.visit?.ph !== 'fly') return g.walk(b, f, { stop: 0.2 }); if (no || s.visit?.ph === 'gone') return {};
      const a = ANCHORS[s.lesson?.at?.[b.pid]]; if (!a) return {}; const q = g.prompts(b).find(q => q.id === 'core:hide:' + a.id); if (q && g.dist(p, a) < 1.9) { g.intent(b, { t: 'use', id: q.id }); return {}; } return g.walk(b, a, { stop: 0.5 }); });
    if (!out.warn && g.ev.some(e => e.id === 'host_coming')) out.warn = t; if (!out.seen && s.visit?.ph === 'come') out.seen = t;
    const F = s.foes.hush; if (F && s.visit?.ph === 'near') for (const p of Object.values(s.players)) if (p.st === 'hidden') out.near[p.pid] = Math.min(out.near[p.pid] ?? 99, Math.hypot(p.x - F.x, p.z - F.z));
    const L = Object.values(s.lesson?.at || {}); if (new Set(L).size !== L.length) out.twice = 1; if (s.lesson && how === 'refuse') for (const [p, h] of Object.entries(s.lesson.at)) { if (out.at?.[p] && out.at[p] !== h) out.jumps = (out.jumps || 0) + 1; (out.at ||= {})[p] = h; }
    const ph = s.visit?.ph; if (ph) out.ph[ph] ??= +t.toFixed(1); }
  out.said = g.ev.filter(e => e.t === 'say').map(e => e.id); const naps = Object.values(s.players).reduce((a, p) => a + p.stats.naps, 0), hid = Object.values(s.players).filter(p => p.st === 'hidden').length;
  const want = how === 'hide' && n <= HIDES.length ? 'host_found' : how === 'hide' ? null : 'host_missed', far = Object.values(out.near), tail = out.said.slice(-4).join(), ok = !out.twice && !out.jumps && /^host_wall,a1_voice_hello_1,a1_voice_balcony_1,host_(found|missed)$/.test(tail) && far.every(d => d < 4 && d > 1.4) /* she comes to every hiding place with somebody in it */ && s.flags.lesson_hide && !naps && !s.catches.length && (!want || out.said.includes(want)) && !s.foes.hush && !s.lesson && !s.mood && s.flags.wall_gone && out.seen - out.warn >= LINE_S.host_coming; /* the whole warning is heard before she comes in */ if (!ok) bad++;
  console.log((ok ? 'ok  ' : 'BAD ') + n + 'p ' + how.padEnd(7), 'hidden', hid, 'over at', t.toFixed(0) + ' s', JSON.stringify(out.ph), 'nearest', far.map(d => d.toFixed(1)).join() || '-', out.said.join(' '));
}
console.log(HIDES.length, 'hiding places in the hall'); console.log(bad ? bad + ' failed' : 'visit ok'); process.exit(bad ? 1 : 0);
