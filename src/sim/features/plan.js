// The old floor plan: found at the foot of the stairs, then a map on every phone. Also how much help the house still gives.
// state.puz.plan = { got, go, rooms: {roomId: 1} }. rooms = where any of them has set foot. go = when the welcome is over.
import { sayLater, is, hunted } from './lib.js'; import { LINE_S } from '../../shared/line_s.js';

/** How much help: 3 at the start, 0 near the end. The lead's state.guide wins when it is there. */
export const guideOf = s => s.guide ?? (s.act <= 1 ? 3 : s.act === 2 ? 2 : s.act <= 5 ? 1 : 0);
export const PLAN_S = 45;
export const plan = {
  id: 'plan',
  init(api) { api.state.puz.plan = { got: api.state.settings.explore ? 1 : 0, go: 0, rooms: {} }; },
  /** She has gone and he has bowed. Now his name, and the plan, or straight on to the story if somebody has it already. */
  welcome(api) { sayLater(api, [0.4, 'host_name', null, 'a1_plan'], ...(api.state.puz.plan.got ? [] : [[4.4, 'host_plan', null, 'a1_plan']])); if (api.state.puz.plan.got) plan.story(api); },
  story(api) {
    const S = api.state, z = S.puz.plan; S.puz.later = S.puz.later.filter(l => l.id !== 'host_plan'); const w = Math.max(1, ...S.puz.later.filter(l => l.st === 'a1_plan').map(l => l.at - api.t + 4)); sayLater(api, [w, 'host_pip_1', null, 'a1_plan'], [w + LINE_S.host_pip_1 + 0.5, 'host_pip_2', null, 'a1_plan']); z.go = api.t + w + LINE_S.host_pip_1 + LINE_S.host_pip_2 + 0.5;
  },
  // Taken. The host tells them why the house is the way it is while they look at it.
  give(api, pid) {
    const S = api.state, z = S.puz.plan; if (z.got) return; z.got = 1; delete S.puz.items.floor_plan; api.emit({ t: 'plan', pid: pid ?? null }); if (is(api, 'a1_plan')) plan.story(api);
  },
  done: api => { const z = api.state.puz.plan; return !!z.got && api.t > z.go && (api.t > z.go + 12 || api.quiet() && !api.state.puz.later.some(l => l.st === 'a1_plan')); },
  step(api) {
    const S = api.state, z = (S.puz.plan ??= { got: 0, go: 0, rooms: {} }); if (S.act > 0) for (const p of Object.values(S.players)) if (p.st === 'ok' && p.room) z.rooms[p.room] = 1;
    if (!z.got && S.act > 0 && !is(api, 'a1_hide') && (!is(api, 'a1_plan') || S.stepT > PLAN_S)) plan.give(api, null);   // nobody bent down for it, or a chapter was skipped: it comes to them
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
    if (!z.in || s.t - z.in < GUEST_S || is(api, 'a1_hide', 'a1_plan') || s.scene || s.puz.later.length || !api.quiet() || here.some(([, p]) => hunted(s, p))) return; z.said = 1; api.say('host_guestroom');
  },
};
