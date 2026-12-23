// Badges the whole run earns, and the roast at the end. Pure over state: everybody always gets at least one award.
import { AWARDS } from '../../shared/text/puzzles.js';
const M = { loudest: ['loud', 20], naps: ['naps', 2], friend: ['wakes', 2], pinfall: ['strikes', 1], dog: ['pets', 3], brains: ['notes', 4], wrong: ['wrong', 3], dancer: ['dances', 3], hands: ['solves', 4], hat: ['hatsec', 60], finder: ['finds', 4], poker: ['pokes', 2], phone: ['calls', 3], clown: ['gags', 3], gravity: ['falls', 3], dogsitter: ['dogsec', 120], kind: ['kind', 3] };
export function computeAwards(state) {
  const ps = Object.entries(state.players).sort((a, b) => a[1].slot - b[1].slot), v = (p, k) => p.stats[M[k][0]] || 0, out = [], has = {};
  const give = (k, pid) => { out.push({ k, pid, title: AWARDS[k][0], text: AWARDS[k][1] }); has[pid] = (has[pid] || 0) + 1; };
  for (const k in M) { let top = null, n = 0; for (const [pid, p] of ps) { const s = v(p, k); if (s >= M[k][1] && s > n && (has[pid] || 0) < 3) { n = s; top = pid; } } if (top) give(k, top); }   // three each at most, then it goes to the runner-up
  const quiet = ps.filter(([pid]) => !has[pid]).sort((a, b) => (a[1].stats.loud || 0) - (b[1].stats.loud || 0)); quiet.forEach(([pid], i) => give(['sneak', 'brave', 'runner', 'tourist'][i % 4], pid));
  return out;
}
export const awards = {
  id: 'awards',
  event(api, ev) {
    if (ev.t !== 'end') return; const S = api.state, ps = Object.entries(S.players); if (ps.every(([, p]) => !(p.stats.naps > 0))) api.badge('light_sleeper');
    S.puz.awards = { list: computeAwards(S), plates: Object.values(S.puz.kind).filter(Boolean).length, time: Math.round(S.t), keepsakes: S.found.filter(f => f.startsWith('k_')).length, ducks: S.puz.ducks.got.length, deaths: S.deaths, gerald: S.flags.gerald_found ? 1 : 0, wrong: S.flags.stayed ? 1 : 0 };
  },
  step(api) { for (const [pid, p] of Object.entries(api.state.players)) { if (p.stats.naps >= 10) api.badge('most_naps', pid); if (p.stats.wakes >= 5) api.badge('nobody_left_behind', pid); } },
};
