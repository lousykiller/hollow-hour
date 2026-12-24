// The great clock keeps trying for the next second (shared/clocktry.js). state.second = { t, n, hard, next, shy }: when the last try began, which it was, whether the whole hall felt it, when the next one is due, and 1 while it does not dare.
// It does not dare while the Hush is in the hall, and it is the first thing that moves after she has gone.
import { TRY } from '../../shared/clocktry.js';
const AT = { x: 0, y: 7.2, z: 0.7 }, inHall = o => Math.abs(o.x) < 7.4 && o.z > -0.5 && o.z < 16.4;
export const watched = s => !!(s.visit && s.visit.ph !== 'gone') || Object.values(s.foes).some(f => f.kind === 'hush' && f.vis !== 0 && f.vis !== false && inHall(f));
export const clocktry = {
  id: 'clocktry',
  step(api) {
    const s = api.state; if (s.flags.let_go || s.flags.morning) { if (s.second) delete s.second; return; }
    const M = s.second ||= { t: -99, n: 0, hard: 0, next: s.t + 4, shy: 0 };
    if (watched(s)) { M.shy = 1; return; } if (M.shy) { M.shy = 0; M.next = s.t + 0.8; }
    if (s.scene) { M.next = Math.max(M.next, s.t + 3); return; } if (s.t < M.next) return;
    const n = ++M.n, hard = M.hard = n % 3 === 0 ? 1 : 0; M.t = s.t; M.next = s.t + TRY.gap[0] + n * 0.618 % 1 * (TRY.gap[1] - TRY.gap[0]);
    if (s.chase || s.boss) return; for (const [pid, p] of Object.entries(s.players)) if (p.room === 'foyer' && Math.hypot(p.x - AT.x, p.z - AT.z) < 8.5 && (p.st === 'ok' || p.st === 'hidden')) api.emit({ t: 'sfx', k: 'clock_strain', ...AT, vol: hard ? 0.8 : 0.55, to: pid }); // only for somebody near
  },
};
