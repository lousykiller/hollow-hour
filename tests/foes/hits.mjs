// node tests/foes/hits.mjs : every boss leaves an opening, one tap uses it, it buys seconds and never the fight, and Dex buys more of them.
import { rig, STEP } from './bots.js'; import { BOSSES } from './brains.js'; import { HIT } from '../../src/shared/foes.js';
let bad = 0; const say = (ok, ...w) => { if (!ok) bad++; if (!ok || process.argv.includes('-v')) console.log(ok ? 'ok  ' : 'BAD ', ...w); };
function to(id, kind, char, k0 = 1, n = kind === 'push' ? 2 : 1) { // play until that opening is there, then stop playing
  for (let k = k0; k < k0 + 12; k++) { const F = BOSSES[id], g = rig(n, k), s = g.s; for (const d of Object.values(s.doors)) d.locked = 0; Object.assign(s.flags, F.flags); s.cp = F.cp; s.step = F.step; s.act = +F.step[1]; for (const d of F.open || []) s.doors[d].open = 1; g.put(F.start); s.players[g.bots[0].pid].char = char;
    for (let t = 0; t < 300 && !F.done(s); t += STEP) { g.step((b, p) => { b.hk = kind + (s.boss?.hit?.to || ''); b.ht = 99; return F.brain(g, b, p); }); const h = s.boss?.hit; if (h?.k === kind) { const q = h.f ? s.foes[h.f] : h, b = g.bots[0], p = g.me(b); if (!h.to) { g.sim.api.tp(b.pid, q.x + 0.9, q.y ?? p.y, q.z + 0.9, 0); g.flush(); } if (g.prompts(b).some(o => o.id === 'hit:' + kind)) return { g, s, b, p, f: s.foes[id], q }; } } }
  return null;
}
const press = (r, kind) => { r.g.intent(r.b, { t: 'use', id: 'hit:' + kind }); r.g.step(() => ({ yaw: r.b.m.yaw })); };
const LEFT = { bonk: r => r.f._stun - r.was, spin: r => r.f._spin, snow: r => { for (let i = 0; i < 40 && r.f._ball; i++) r.g.step(() => ({ yaw: 0 })); return r.f._wait; }, bow: r => r.f._cour, kick: r => r.s.boss.ow, push: r => r.q._down };
for (const [id, kind] of [['suet', 'bonk'], ['nettle', 'spin'], ['thorne', 'snow'], ['latch', 'bow'], ['keeper', 'kick'], ['keeper', 'push']]) {
  const r = to(id, kind, 'milo'), d = to(id, kind, 'dex'); if (!r || !d) { say(false, id, kind, 'never offered'); continue; }
  const prog = r.s.boss.prog, face = r.f.yaw; r.was = r.f._stun; d.was = d.f._stun; press(r, kind); press(d, kind); const a = LEFT[kind](r), b = LEFT[kind](d);
  say(a > 1 && r.s.players[r.b.pid].stats.hits === 1, id, kind, 'buys', a?.toFixed(1), 's'); say(b > a * 1.2, id, kind, 'and more for Dex:', b?.toFixed(1), 's'); say((r.s.boss?.prog ?? prog) - prog < 0.2, id, kind, 'does not win the fight'); say(!r.g.prompts(r.b).some(o => o.id === 'hit:' + kind), id, kind, 'the button is gone again');
  r.g.intent(r.b, { t: 'use', id: 'hit:' + kind }); r.g.step(() => ({ yaw: 0 })); say(r.s.players[r.b.pid].stats.hits === 1, id, kind, 'cannot be used twice'); say(r.s.catches.length === r.s.catches.filter(c => c.t < r.s.t).length && r.g.sim.errors.length === 0, id, kind, 'no errors', r.g.sim.errors[0] || '');
  if (kind === 'spin') { for (let t = 0; t < 1.2; t += STEP) r.g.step(() => ({ yaw: 0 })); const w = Math.abs(((r.f.yaw - face + Math.PI * 3) % (Math.PI * 2)) - Math.PI); say(w > 2.6, 'nettle is facing the wall', w.toFixed(1)); }
}
console.log(bad ? 'failed' : 'hits ok'); process.exit(bad ? 1 : 0);
