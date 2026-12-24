// Everybody plays a part. A puzzle is cut into as many parts as there are friends really playing: one part each, or a fair share when there are more parts than
// friends. Who counts: every phone that is linked and in somebody's hands. Put the phone down for IDLE_S, or lose the line, and the puzzle closes up around the
// rest; pick it up again and there is a part for you. And if a friend is there but will not come, PATIENCE seconds after the first "your turn" anybody may do it.
// Alone every puzzle has its own way through, and none of this shows. state.puz.crew = { idle: { pid: 1 }, wait: { key: t } }.
export const IDLE_S = 75, GONE_S = 8, PATIENCE = 120;
const byId = new WeakMap();   // when each phone last did something. Host only: a new host starts by believing in everybody

/** The friends who are really playing, in the order they sit. Works in prompts and on the phones too. */
export function crewOf(s) {
  const here = Object.keys(s.players).filter(p => s.players[p].st !== 'away').sort((a, b) => s.players[a].slot - s.players[b].slot), up = here.filter(p => !s.puz.crew?.idle?.[p]);
  return (up.length ? up : here).slice(0, 4);
}
const nameOf = (s, p) => s.players[p]?.name || s.players[p]?.char || '';
const list = o => (Array.isArray(o) ? o : Object.values(o ?? {})).filter(Boolean);
export const patient = (s, k) => s.t - (s.puz.crew?.wait?.[k] ?? Infinity) > PATIENCE;

/** May pid take one more of `total` parts? by = who did which part so far (list or map). spare = friends who have another job meanwhile. */
export function part(s, k, by, total, pid, spare = 0) {
  const crew = crewOf(s), n = crew.length - spare, did = list(by), mine = did.filter(p => p === pid).length; if (n < 2 || !mine || patient(s, k)) return true;
  return mine < Math.ceil(total / n) && total - did.length > Math.max(0, open(s, by, pid).length - spare);   // and never take the last ones from friends who have had none
}
/** Friends who have had no part yet. */
export const open = (s, by, not) => { const did = list(by); return crewOf(s).filter(p => p !== not && !did.includes(p)); };
/** For the one job left over: only somebody who has had no part yet, as long as there is somebody like that. */
export const fresh = (s, k, by, pid) => !list(by).includes(pid) || !open(s, by, pid).length || patient(s, k);
/** Whose turn it is, for the button. */
export const next = (s, by, pid) => { const o = open(s, by, pid)[0] ?? crewOf(s).filter(p => p !== pid).sort((a, b) => list(by).filter(p => p === a).length - list(by).filter(p => p === b).length)[0]; return o; };
export const turnOf = (s, by, pid) => `${nameOf(s, next(s, by, pid)).slice(0, 14)}'s turn`;
/** Said no: tell the one who tried and the one who is wanted, and start being patient. */
export function refuse(api, k, by, pid) {
  const s = api.state, w = ((s.puz.crew ??= { idle: {}, wait: {} }).wait ??= {}), who = next(s, by, pid); w[k] ??= s.t; if (!who || s.t - (byId.get(api)?.said?.[pid] ?? -9) < 4) return;
  const m = memo(api); (m.said ??= {})[pid] = s.t; api.say('part_done', { to: pid, vars: { name: nameOf(s, who) } }); if (s.t - (m.called?.[who] ?? -99) > 20) { (m.called ??= {})[who] = s.t; api.say('part_yours', { to: who, vars: { name: nameOf(s, pid) } }); }
}
const memo = api => { let m = byId.get(api); if (!m) byId.set(api, m = { at: {}, sig: {} }); return m; };
/** Cut `count` things (notes, lines of a riddle) between the phones: which of them can pid read? All of them alone, or once the house has been patient. */
export function share(s, k, count, pid) {
  const all = [...Array(count).keys()], crew = crewOf(s), n = crew.length, i = crew.indexOf(pid); if (n < 2 || i < 0 || patient(s, k)) return all;
  return all.filter(j => Math.floor(j * n / count) === i || (n > count && j === i % count));
}
/** For the bots: hand these jobs out so that everybody gets a part. A job with a `part` counts; the others go to whoever is free. */
export function handOut(api, k, by, total, jobs, spare = 0, ps = api.present()) {
  if (!ps.length) return jobs.map(({ part: _, ...j }) => j); const free = [...ps], out = [], did = { ...by };
  for (const j of jobs) {
    if (!free.length) break; const rest = Object.fromEntries(Object.entries(did).filter(([q]) => q !== String(j.part))), many = p => list(rest).filter(q => q === p).length;
    const pid = j.part === undefined ? free[0] : free.filter(p => part(api.state, k, rest, total, p, spare)).sort((a, b) => many(a) - many(b))[0] ?? (out.length ? null : free[0]); if (!pid) continue;
    if (j.part !== undefined) did[j.part] = pid; free.splice(free.indexOf(pid), 1); const { part: _, ...job } = j; out.push({ pid, share: 1, ...job });
  }
  return out;
}

export const crew = {
  id: 'crew',
  init(api) { api.state.puz.crew = { idle: {}, wait: {} }; },
  step(api) {
    const s = api.state, z = (s.puz.crew ??= { idle: {}, wait: {} }), m = memo(api);
    for (const pid in s.players) {
      const p = s.players[pid], sig = `${p.x.toFixed(1)} ${p.z.toFixed(1)} ${p.yaw.toFixed(1)} ${p.st} ${p.emoteT} ${p.torch}`; if (sig !== m.sig[pid] || p.hold || p.st === 'scene' || p.st === 'asleep') { m.sig[pid] = sig; m.at[pid] = s.t; }
      const off = s.t - (m.at[pid] ??= s.t) > IDLE_S || s.t - p.seen > GONE_S; if (off && !z.idle[pid]) z.idle[pid] = 1; else if (!off && z.idle[pid]) delete z.idle[pid];
    }
    for (const pid in z.idle) if (!s.players[pid]) delete z.idle[pid];
  },
};
/** Any tap at all: that phone is in somebody's hands. sim/index.js calls it. */
export const awake = (api, pid) => { memo(api).at[pid] = api.state.t; if (api.state.puz.crew?.idle) delete api.state.puz.crew.idle[pid]; };
