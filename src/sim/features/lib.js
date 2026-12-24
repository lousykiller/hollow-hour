// Shared helpers for puzzle features. No state lives here.
import { DOORS } from '../../shared/mapdata.js';
import { crewOf } from './crew.js';
export { songOf, verse } from '../../shared/deal.js';
export { crewOf, part, open, fresh, turnOf, refuse, patient, share, handOut, awake } from './crew.js';
export const DOOR = Object.fromEntries(DOORS.map(d => [d.id, d]));
export const doorPos = id => ({ x: DOOR[id].x, y: DOOR[id].y, z: DOOR[id].z });
export const pos = (api, a) => (typeof a === 'string' ? api.anchors[a] : a);
export const dist = (p, a) => Math.hypot(p.x - a.x, p.z - a.z, (p.y - a.y) * 0.8);
export const nearP = (api, pid, a, r) => { const p = api.state.players[pid], q = pos(api, a); return !!p && !!q && dist(p, q) <= r; };
// Loud while standing still or creeping can only be a real voice. Feet that quiet make under 4 metres.
export const aloud = p => p.st === 'ok' && p.noise > 4 && (p.anim === 'idle' || p.anim === 'sneak');
export const okP = (api, pid) => api.state.players[pid]?.st === 'ok';
export const is = (api, ...steps) => steps.includes(api.state.step);
export const stepT = api => api.state.stepT;
export const flag = (api, k, v = 1) => { api.state.flags[k] = v; };
export const act = api => api.state.act;
// The house remembers: after somebody on the host's phone has finished a night, a few answers have moved.
export const again = s => (s.settings.again | 0) > 0;

// Push a prompt when the player is close enough. Ids are "feature:key".
export function P(api, pid, out, fid, key, a, label, o = {}) {
  const q = pos(api, a), p = api.state.players[pid]; if (!q || !p || Math.hypot(p.x - q.x, p.z - q.z) > 4) return false; // the core does the exact range check
  out.push({ id: fid + ':' + key, x: q.x, y: q.y + (o.h ?? q.h ?? 1.1), z: q.z, r: o.r ?? 2.2, label, hold: o.hold ?? 0, icon: o.icon ?? 'hand', pri: o.pri ?? 0, ...(o.p !== undefined ? { p: o.p } : {}) }); return true; // p: shared progress 0 to 1, for a hold that never ends by itself
}
export const key = (fid, id) => (id.startsWith(fid + ':') ? id.slice(fid.length + 1) : null);
export const panel = (api, pid, k) => api.emit({ t: 'puzzle', k, open: 1, to: pid });
/** How well the hand of player pid is doing its task: 1 is a steady pace. Below 0 only where turning back undoes it. shared/hands.js */
export const effort = (api, pid) => api.state.players[pid]?.hold?.w ?? 1;
/** Everybody's hands on one thing, up to max. */
export const hands = (api, id, max = 1.6) => Math.min(max, holding(api, id).reduce((n, pid) => n + Math.max(0, effort(api, pid)), 0));
export const holding = (api, id) => Object.keys(api.state.players).filter(pid => okP(api, pid) && api.state.players[pid].hold?.id === id);
export function shuffle(api, list) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(api.rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** How many friends are really playing just now, 1 to 4 (crew.js). Works in prompts too, where api has no present(). */
export const linkedN = api => Math.max(1, crewOf(api.state).length);
/** Somebody other than `not` whose thumb is on this button. */
export const holder = (api, id, not) => Object.entries(api.state.players).find(([q, p]) => q !== not && p.hold?.id === id)?.[0];
export const spawnItem = (api, item, anchor) => { api.state.puz.items[item] = anchor; };
export const foe = (api, k) => api.state.foes[k];
export const foeNear = (api, k, a, r) => { const f = foe(api, k), q = pos(api, a); return !!f && f.vis !== 0 && dist(f, q) <= r; };
export const gag = (api, k, pid) => { const p = api.state.players[pid] ?? { x: 0, y: 0, z: 0 }; api.state.flags.gag = { k, pid, x: p.x, y: p.y, z: p.z, t: api.t }; api.stat(pid, 'gags', 1); };
// True at most once per `every` seconds for a key.
export function cool(api, k, every) { const c = api.state.puz.cool; if (c[k] !== undefined && api.t - c[k] < every) return false; c[k] = api.t; return true; }
export const found = (api, id) => api.state.found.includes(id);
export function find(api, pid, id) { if (found(api, id)) return false; api.state.found.push(id); api.stat(pid, id.startsWith('note_') ? 'notes' : 'finds', 1); return true; }
// A solve() entry that opens a locked door on the way.
export const viaDoors = (api, ...ids) => ids.filter(id => api.state.doors[id]?.locked && api.state.doors[id].locked !== 'story').map(id => ({ go: doorPos(id), hold: 'core:key:' + id, secs: 0.8 }));
// Lines to say later. Lives in state so a host change does not lose them. Entries: [delay, id, opts?]
export const sayLater = (api, ...lines) => { const q = api.state.puz.later ?? (api.state.puz.later = []); for (const [d, id, o, st] of lines) q.push({ at: api.t + d, id, ...(o ? { o } : {}), ...(st ? { st } : {}) }); }; // st: drop the line if the party has moved past that step
// Send a player flying. Their own phone moves the body (same event the foes use); k names the pratfall for the animation.
export function fling(api, pid, vx, vy, vz, stun, k) { api.emit({ t: 'knock', to: pid, vx, vy, vz, stun, k }); api.emit({ t: 'fx', k: 'tumble', pid, why: k, dur: stun }); api.stat(pid, 'falls', 1); }
// Ghost pets walk through doors. n is an npc record; keys starting with _ are bookkeeping.
export function walkTo(api, n, to, speed, dt) {
  const far = Math.hypot(n.x - to.x, n.z - to.z) + Math.abs(n.y - to.y) * 2;
  if (far < 0.35) { n._p = null; return true; }
  if (far > 45) { Object.assign(n, { x: to.x, y: to.y, z: to.z, _p: null }); return true; }
  if (!n._p || !n._g || Math.hypot(n._g[0] - to.x, n._g[1] - to.z) > 1.2 || Math.abs(n._g[2] - to.y) > 1) {
    if (api.t < (n._r ?? 0)) return false; n._r = api.t + 0.7; const p = api.world.path(n, to, () => true); n._g = [to.x, to.z, to.y];
    if (!p) { Object.assign(n, { x: to.x, y: to.y, z: to.z, _p: null }); return true; } n._p = p.map(q => [q.x, q.y ?? n.y, q.z]);
  }
  let left = speed * dt; while (left > 0 && n._p.length) { const [x, y, z] = n._p[0], d = Math.hypot(x - n.x, z - n.z); if (d > 0.02) n.yaw = Math.atan2(-(x - n.x), -(z - n.z)); const k = Math.min(1, left / Math.max(d, 1e-4)); n.x += (x - n.x) * k; n.z += (z - n.z) * k; left -= d; if (k >= 1) n._p.shift(); }
  const g = api.world.groundAt(n.x, n.y + 0.4, n.z); if (g > -Infinity) n.y = g; if (!n._p.length) n._p = null; return false;
}
export const nearest = (api, a, test = () => true) => { let best = null, bd = 1e9; for (const [pid, p] of Object.entries(api.state.players)) if (p.st === 'ok' && test(p, pid)) { const d = dist(p, a); if (d < bd) { bd = d; best = pid; } } return [best, bd]; };
// How close the nearest awake hunter is, up to r.
const HUNT = ['hush', 'suet', 'nettle', 'thorne', 'latch', 'keeper'];
export const calm = f => ['wait', 'sleep', 'rest', 'sit', 'unmasked', 'still'].includes(f.mode);
// Is anything out for this player right now? Hide and Close are only worth a button then.
export function hunted(s, p, r = 24) {
  if (s.chase || s.boss || s.visit || s.lesson || s.arm) return true;
  return HUNT.some(k => { const f = s.foes[k]; return f && f.vis !== 0 && !calm(f) && Math.hypot(f.x - p.x, f.z - p.z) < r && Math.abs(f.y - p.y) < 7; });
}
export const danger = (api, a, r) => { let d = r; for (const k of HUNT) { const f = api.state.foes[k]; if (f && f.vis !== 0 && !calm(f)) d = Math.min(d, dist(f, a)); } return d; };
