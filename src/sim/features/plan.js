// The old floor plan: found at the foot of the stairs, then a map on every phone. Also how much help the house still gives.
// state.puz.plan = { got, go, rooms: {roomId: 1} }. rooms = where any of them has set foot. hi = when the host began to speak. go = when the welcome is over.
import { sayLater, is, hunted } from './lib.js';

/** How much help: 3 at the start, 0 near the end. The lead's state.guide wins when it is there. */
export const guideOf = s => s.guide ?? (s.act <= 1 ? 3 : s.act === 2 ? 2 : s.act <= 5 ? 1 : 0);
export const PLAN_S = 45, HELLO_S = 5.5;
export const plan = {
  id: 'plan',
  init(api) { api.state.puz.plan = { got: api.state.settings.explore ? 1 : 0, go: 0, rooms: {} }; },
  /** He greets them as the title scene ends, however long that is and even if it was skipped. Without one, once the name of the act has gone. */
  greet(api, now) {
    const S = api.state, z = S.puz.plan; if (z.hi || !now && (S.scene || S.stepT < HELLO_S)) return; z.hi = api.t;
    sayLater(api, ...[[0.2, 'a1_voice_hello_1'], [3.5, 'host_name'], [7.5, 'host_plan']].map(([d, k]) => [d, k, null, 'a1_plan']));
  },
  // Taken. The host tells them why the house is the way it is while they look at it.
  give(api, pid) {
    const S = api.state, z = S.puz.plan; if (z.got) return; z.got = 1; delete S.puz.items.floor_plan; api.emit({ t: 'plan', pid: pid ?? null }); if (!is(api, 'a1_plan')) return; plan.greet(api, true);
    S.puz.later = S.puz.later.filter(l => l.id !== 'host_plan'); const w = Math.max(1, ...S.puz.later.filter(l => l.st === 'a1_plan').map(l => l.at - api.t + 3)); sayLater(api, [w, 'host_pip_1', null, 'a1_plan'], [w + 5.5, 'host_pip_2', null, 'a1_plan']); z.go = api.t + w + 11;
  },
  done: api => { const z = api.state.puz.plan; return !!z.got && api.t > z.go && (api.t > z.go + 12 || api.quiet() && !api.state.puz.later.some(l => l.st === 'a1_plan')); },
  step(api) {
    const S = api.state, z = (S.puz.plan ??= { got: 0, go: 0, rooms: {} }); if (S.act > 0) for (const p of Object.values(S.players)) if (p.st === 'ok' && p.room) z.rooms[p.room] = 1;
    if (!z.got && S.act > 0 && (!is(api, 'a1_plan') || S.stepT > PLAN_S)) plan.give(api, null);   // nobody bent down for it, or a chapter was skipped: it comes to them
  },
};

// The guest room beside the front door. The first time somebody walks into it by themselves, in act 1, the host has a word to say about it.
// Waking up in one of its beds is not walking in. If she is about, or he is busy, he waits, as long as anybody is still in there.
export const GUEST_S = 3; // first they look, then he speaks
export const guest = {
  id: 'guest',
  init(api) { api.state.puz.guest = { was: {}, in: 0, said: 0 }; },
  step(api) {
    const s = api.state, z = (s.puz.guest ??= { was: {}, in: 0, said: 0 }); if (z.said || s.act !== 1) return;
    const ps = Object.entries(s.players); for (const [pid, p] of ps) { const now = p.st === 'ok' ? p.room : null; if (now === 'guestroom' && z.was[pid] && z.was[pid] !== now) z.in ||= s.t; z.was[pid] = now; }
    const here = ps.filter(([, p]) => p.st === 'ok' && p.room === 'guestroom'); if (!here.length) z.in = 0;
    if (!z.in || s.t - z.in < GUEST_S || is(api, 'a1_plan') || s.scene || s.puz.later.length || !api.quiet() || here.some(([, p]) => hunted(s, p))) return; z.said = 1; api.say('host_guestroom');
  },
};
